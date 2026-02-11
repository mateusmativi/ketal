/**
 * Utilitários para manipulação de imagens
 */

export interface ImageDimensions {
  width: number
  height: number
}

/**
 * Obtém as dimensões de uma imagem a partir de um arquivo
 */
export function getImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
      })
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Erro ao carregar imagem'))
    }

    img.src = objectUrl
  })
}

/**
 * Valida se o arquivo é uma imagem
 */
export function isValidImageFile(file: File): boolean {
  return file.type.startsWith('image/')
}

/**
 * Valida o tamanho do arquivo (máximo 10MB)
 */
export function isValidImageSize(file: File, maxSizeMB: number = 10): boolean {
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  return file.size <= maxSizeBytes
}
