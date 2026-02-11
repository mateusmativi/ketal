import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { CommentInsert } from '@/types/database'

/**
 * POST - Criar um novo comentário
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

    const body = await request.json()
    const { post_id, team_id, body: commentBody, parent_comment_id, pin_x, pin_y } = body

    if (!post_id || !team_id || !commentBody) {
      return NextResponse.json(
        { error: 'post_id, team_id e body são obrigatórios' },
        { status: 400 }
      )
    }

    // Validar coordenadas do pin se fornecidas
    if (pin_x !== undefined && (pin_x < 0 || pin_x > 1)) {
      return NextResponse.json(
        { error: 'pin_x deve estar entre 0 e 1' },
        { status: 400 }
      )
    }

    if (pin_y !== undefined && (pin_y < 0 || pin_y > 1)) {
      return NextResponse.json(
        { error: 'pin_y deve estar entre 0 e 1' },
        { status: 400 }
      )
    }

    // Criar o comentário
    const commentData: CommentInsert = {
      post_id,
      team_id,
      author_id: user.id,
      body: commentBody.trim(),
      parent_comment_id: parent_comment_id || null,
      pin_x: pin_x !== undefined ? pin_x : null,
      pin_y: pin_y !== undefined ? pin_y : null,
    }

    const { data: comment, error: commentError } = await supabase
      .from('comments')
      .insert(commentData)
      .select()
      .single()

    if (commentError) {
      return NextResponse.json(
        { error: `Erro ao criar comentário: ${commentError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, comment })
  } catch (error) {
    console.error('Erro ao criar comentário:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}

/**
 * GET - Buscar comentários de um post
 */
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url)
    const postId = searchParams.get('post_id')
    const parentCommentId = searchParams.get('parent_comment_id')

    if (!postId) {
      return NextResponse.json(
        { error: 'post_id é obrigatório' },
        { status: 400 }
      )
    }

    let query = supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)

    // Se parent_comment_id for fornecido, buscar apenas comentários dessa thread
    if (parentCommentId) {
      query = query.eq('parent_comment_id', parentCommentId)
    } else {
      // Se não, buscar apenas comentários top-level (sem parent) ou com pins
      query = query.or('parent_comment_id.is.null,and(pin_x.not.is.null,pin_y.not.is.null)')
    }

    query = query.order('created_at', { ascending: true })

    const { data: comments, error: commentsError } = await query

    if (commentsError) {
      return NextResponse.json(
        { error: `Erro ao buscar comentários: ${commentsError.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, comments: comments || [] })
  } catch (error) {
    console.error('Erro ao buscar comentários:', error)
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
