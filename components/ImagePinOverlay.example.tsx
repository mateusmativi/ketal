/**
 * Exemplo de uso do componente ImagePinOverlay
 * 
 * Este componente permite:
 * 1. Clicar na imagem para criar um novo pin com comentário
 * 2. Ver pins existentes na imagem
 * 3. Clicar em um pin para ver a thread de comentários
 */

"use client"

import { ImagePinOverlay } from "./ImagePinOverlay"
import { useTeam } from "@/hooks/useTeam"

// Exemplo: Exibir uma imagem de post com pins
export function PostImageExample({ postId, imageUrl }: { postId: string; imageUrl: string }) {
  const { teamId } = useTeam()

  if (!teamId) {
    return <div>Selecione uma equipe primeiro</div>
  }

  return (
    <div className="max-w-4xl mx-auto">
      <ImagePinOverlay
        imageUrl={imageUrl}
        postId={postId}
        teamId={teamId}
        className="rounded-lg overflow-hidden border"
      />
    </div>
  )
}

/**
 * Como usar:
 * 
 * 1. Importe o componente:
 *    import { ImagePinOverlay } from "@/components/ImagePinOverlay"
 * 
 * 2. Use o componente com os props necessários:
 *    <ImagePinOverlay
 *      imageUrl="https://..."
 *      postId="uuid-do-post"
 *      teamId="uuid-do-team"
 *      imageWidth={1920}  // opcional
 *      imageHeight={1080} // opcional
 *    />
 * 
 * 3. Funcionalidades:
 *    - Clique na imagem para criar um novo pin
 *    - Pins existentes são exibidos como ícones
 *    - Clique em um pin para ver a thread de comentários
 *    - Cada pin mostra o número de comentários
 */
