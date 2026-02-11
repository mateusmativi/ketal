import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { ImageDimensions } from '@/lib/utils/image'

/**
 * Função auxiliar para obter dimensões de imagem a partir de um buffer
 * Nota: Esta é uma implementação simplificada. Para produção, considere usar 'sharp' ou 'jimp'
 */
async function getImageDimensionsFromBuffer(buffer: Buffer): Promise<ImageDimensions> {
  // Implementação simplificada - em produção, use uma biblioteca adequada
  // Por enquanto, retornamos valores padrão
  // Você pode instalar 'sharp' ou 'jimp' para obter dimensões reais
  return { width: 1920, height: 1080 }
}

interface CreatePostRequest {
  teamId: string
  imageFile?: {
    name: string
    type: string
    data: string // base64
    width?: number
    height?: number
  }
  caption?: string
}

/**
 * POST - Criar um novo post
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Verificar autenticação
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    const body: CreatePostRequest = await request.json()
    const { teamId, imageFile, caption } = body

    if (!teamId) {
      return NextResponse.json(
        { error: 'team_id é obrigatório' },
        { status: 400 }
      )
    }

    // Obter team_id do cookie (fallback)
    const teamIdCookie = request.cookies.get('team_id')?.value || teamId

    // Calcular day_key (data local no formato YYYY-MM-DD)
    const now = new Date()
    const dayKey = now.toISOString().split('T')[0] // YYYY-MM-DD

    // Verificar se já existe um post para este team_id, author_id e day_key
    const { data: existingPost, error: checkError } = await supabase
      .from('posts')
      .select('id')
      .eq('team_id', teamIdCookie)
      .eq('author_id', user.id)
      .eq('day_key', dayKey)
      .single()

    if (existingPost) {
      return NextResponse.json(
        { 
          error: 'DUPLICATE',
          message: 'Já existe um post para hoje. Você só pode criar um post por dia.',
          existingPostId: existingPost.id
        },
        { status: 409 }
      )
    }

    // Fazer upload da imagem se fornecida
    let imagePath: string | null = null
    let imageUrl: string | null = null
    let imageWidth: number | null = null
    let imageHeight: number | null = null

    if (imageFile) {
      // Converter base64 para Buffer
      const base64Data = imageFile.data.split(',')[1] || imageFile.data
      const buffer = Buffer.from(base64Data, 'base64')

      // Gerar nome único para o arquivo
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `${teamIdCookie}/${fileName}`

      try {
        // Fazer upload para Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('post-images')
          .upload(filePath, buffer, {
            contentType: imageFile.type,
            cacheControl: '3600',
            upsert: false,
          })

        if (uploadError) {
          return NextResponse.json(
            { error: `Erro ao fazer upload da imagem: ${uploadError.message}` },
            { status: 500 }
          )
        }

        // Obter URL pública
        const { data: urlData } = supabase.storage
          .from('post-images')
          .getPublicUrl(uploadData.path)

        imagePath = uploadData.path
        imageUrl = urlData.publicUrl

        // Usar dimensões enviadas do cliente ou tentar obter do buffer
        if (imageFile.width && imageFile.height) {
          imageWidth = imageFile.width
          imageHeight = imageFile.height
        } else {
          try {
            const dimensions = await getImageDimensionsFromBuffer(buffer)
            imageWidth = dimensions.width
            imageHeight = dimensions.height
          } catch (dimError) {
            imageWidth = null
            imageHeight = null
          }
        }
      } catch (uploadError: any) {
        return NextResponse.json(
          { error: `Erro ao fazer upload da imagem: ${uploadError.message || uploadError}` },
          { status: 500 }
        )
      }
    }

    // Criar o post
    const { data: post, error: postError } = await supabase
      .from('posts')
      .insert({
        team_id: teamIdCookie,
        author_id: user.id,
        day_key: dayKey,
        caption: caption || null,
      })
      .select()
      .single()

    if (postError) {
      // Se for erro de constraint única, retornar erro específico
      if (postError.code === '23505') {
        return NextResponse.json(
          { 
            error: 'DUPLICATE',
            message: 'Já existe um post para hoje. Você só pode criar um post por dia.'
          },
          { status: 409 }
        )
      }

      return NextResponse.json(
        { error: `Erro ao criar post: ${postError.message}` },
        { status: 500 }
      )
    }

    // Criar registro em post_images se houver imagem
    if (imagePath && post) {
      const { error: imageError } = await supabase
        .from('post_images')
        .insert({
          post_id: post.id,
          image_path: imagePath,
          image_url: imageUrl,
          width: imageWidth,
          height: imageHeight,
        })

      if (imageError) {
        // Se falhar ao criar post_images, tentar remover o post criado
        await supabase.from('posts').delete().eq('id', post.id)
        
        return NextResponse.json(
          { error: `Erro ao salvar imagem: ${imageError.message}` },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({ 
      success: true, 
      post,
      image: imagePath ? { path: imagePath, url: imageUrl, width: imageWidth, height: imageHeight } : null
    })
  } catch (error) {
    console.error('Erro ao criar post:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
