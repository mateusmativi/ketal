"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { CommentComposer } from "./CommentComposer"
import { Button } from "@/components/ui/button"
import { X, MessageSquare } from "lucide-react"
import type { Comment } from "@/types/database"
import { formatSaoPauloDate } from "@/types/database"

interface CommentThreadProps {
  postId: string
  teamId: string
  parentCommentId: string | null
  pinX?: number
  pinY?: number
  onClose?: () => void
}

export function CommentThread({
  postId,
  teamId,
  parentCommentId,
  pinX,
  pinY,
  onClose,
}: CommentThreadProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showComposer, setShowComposer] = useState(false)

  const fetchComments = async () => {
    setLoading(true)
    setError(null)

    try {
      // Usar a API route em vez de chamar Supabase diretamente
      const params = new URLSearchParams({
        post_id: postId,
      })

      if (parentCommentId) {
        params.append('parent_comment_id', parentCommentId)
      }

      const response = await fetch(`/api/comments?${params.toString()}`)
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Erro ao carregar comentários")
        return
      }

      let commentsToShow = data.comments || []

      // Se for um pin, filtrar comentários com as mesmas coordenadas e suas respostas
      if (pinX !== undefined && pinY !== undefined && !parentCommentId) {
        // Encontrar o primeiro comentário com essas coordenadas
        const firstPinComment = commentsToShow.find(
          (c: Comment) => c.pin_x === pinX && c.pin_y === pinY && !c.parent_comment_id
        )

        if (firstPinComment) {
          // Incluir o primeiro comentário e todas as respostas a ele
          commentsToShow = commentsToShow.filter(
            (c: Comment) => c.id === firstPinComment.id || c.parent_comment_id === firstPinComment.id
          )
        } else {
          // Se não encontrou, mostrar apenas comentários com essas coordenadas
          commentsToShow = commentsToShow.filter(
            (c: Comment) => c.pin_x === pinX && c.pin_y === pinY
          )
        }
      }

      setComments(commentsToShow)
    } catch (err) {
      setError("Erro ao carregar comentários")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [postId, parentCommentId, pinX, pinY])

  const handleCommentCreated = () => {
    fetchComments()
    setShowComposer(false)
  }

  if (loading) {
    return (
      <div className="bg-background border rounded-lg p-4 shadow-lg min-w-[300px] max-w-[400px]">
        <div className="text-sm text-muted-foreground">Carregando comentários...</div>
      </div>
    )
  }

  return (
    <div className="bg-background border rounded-lg shadow-lg min-w-[300px] max-w-[400px] max-h-[500px] flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          <h3 className="font-semibold text-sm">
            {comments.length} {comments.length === 1 ? 'comentário' : 'comentários'}
          </h3>
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {error && (
          <div className="text-sm text-destructive">{error}</div>
        )}

        {comments.length === 0 && !error && (
          <div className="text-sm text-muted-foreground text-center py-8">
            Nenhum comentário ainda. Seja o primeiro a comentar!
          </div>
        )}

        {comments.map((comment) => (
          <div key={comment.id} className="space-y-1">
            <div className="text-sm font-medium">
              {comment.author_id.slice(0, 8)}...
            </div>
            <div className="text-sm text-foreground whitespace-pre-wrap">
              {comment.body}
            </div>
            <div className="text-xs text-muted-foreground">
              {formatSaoPauloDate(comment.created_at, {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Composer */}
      <div className="border-t p-4">
        {showComposer ? (
          <CommentComposer
            postId={postId}
            teamId={teamId}
            parentCommentId={parentCommentId}
            pinX={pinX}
            pinY={pinY}
            onSuccess={handleCommentCreated}
            onCancel={() => setShowComposer(false)}
            placeholder="Escreva uma resposta..."
          />
        ) : (
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={() => setShowComposer(true)}
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Adicionar comentário
          </Button>
        )}
      </div>
    </div>
  )
}
