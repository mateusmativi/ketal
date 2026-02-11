"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { X, Send, Loader2 } from "lucide-react"

interface CommentComposerProps {
  pinX?: number
  pinY?: number
  parentCommentId?: string | null
  postId: string
  teamId: string
  onSuccess?: () => void
  onCancel?: () => void
  placeholder?: string
}

export function CommentComposer({
  pinX,
  pinY,
  parentCommentId,
  postId,
  teamId,
  onSuccess,
  onCancel,
  placeholder = "Escreva um comentário...",
}: CommentComposerProps) {
  const [body, setBody] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!body.trim()) {
      setError("O comentário não pode estar vazio")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          post_id: postId,
          team_id: teamId,
          body: body.trim(),
          parent_comment_id: parentCommentId || null,
          pin_x: pinX,
          pin_y: pinY,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Erro ao criar comentário")
        setLoading(false)
        return
      }

      // Sucesso
      setBody("")
      setError(null)
      onSuccess?.()
    } catch (err) {
      setError("Erro ao criar comentário. Tente novamente.")
      setLoading(false)
    }
  }

  return (
    <div className="bg-background border rounded-lg p-4 shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-3">
        <Textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="resize-none"
          disabled={loading}
        />

        {error && (
          <div className="text-sm text-destructive">{error}</div>
        )}

        <div className="flex items-center justify-end gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancel}
              disabled={loading}
            >
              <X className="h-4 w-4 mr-2" />
              Cancelar
            </Button>
          )}
          <Button
            type="submit"
            size="sm"
            disabled={loading || !body.trim()}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Enviar
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
