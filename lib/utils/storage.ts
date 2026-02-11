import { createClient } from '@/lib/supabase/client'
import { getImageDimensions, ImageDimensions } from './image'

export interface UploadImageResult {
  path: string
  url: string
  dimensions: ImageDimensions
}

/**
 * Faz upload de uma imagem para o Supabase Storage (cliente)
 */
export async function uploadImage(
  file: File,
  bucket: string = 'post-images',
  folder?: string
): Promise<UploadImageResult> {
  const supabase = createClient()

  // Obter dimensões da imagem
  const dimensions = await getImageDimensions(file)

  // Gerar nome único para o arquivo
  const fileExt = file.name.split('.').pop()
  const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
  const filePath = folder ? `${folder}/${fileName}` : fileName

  // Fazer upload
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) {
    throw new Error(`Erro ao fazer upload: ${error.message}`)
  }

  // Obter URL pública
  const { data: urlData } = supabase.storage
    .from(bucket)
    .getPublicUrl(data.path)

  return {
    path: data.path,
    url: urlData.publicUrl,
    dimensions,
  }
}

