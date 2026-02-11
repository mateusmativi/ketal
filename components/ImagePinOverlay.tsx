"use client"

import { useState, useRef, useEffect } from "react"
import { CommentComposer } from "./CommentComposer"
import { CommentThread } from "./CommentThread"
import { MessageCircle } from "lucide-react"
import type { Comment } from "@/types/database"

interface ImagePinOverlayProps {
  imageUrl: string
  imageWidth?: number
  imageHeight?: number
  postId: string
  teamId: string
  className?: string
}

interface PinPosition {
  x: number
  y: number
  commentId?: string
  commentCount?: number
}

export function ImagePinOverlay({
  imageUrl,
  imageWidth,
  imageHeight,
  postId,
  teamId,
  className = "",
}: ImagePinOverlayProps) {
  const [pins, setPins] = useState<PinPosition[]>([])
  const [showComposer, setShowComposer] = useState(false)
  const [composerPosition, setComposerPosition] = useState<{ x: number; y: number } | null>(null)
  const [composerPinCoords, setComposerPinCoords] = useState<{ x: number; y: number } | null>(null)
  const [selectedPin, setSelectedPin] = useState<PinPosition | null>(null)
  const [showThread, setShowThread] = useState(false)
  const [threadPosition, setThreadPosition] = useState<{ x: number; y: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const imageRef = useRef<HTMLDivElement>(null)

  // Carregar pins existentes
  useEffect(() => {
    const fetchPins = async () => {
      try {
        const response = await fetch(`/api/comments?post_id=${postId}`)
        const data = await response.json()

        if (data.success && data.comments) {
          // Agrupar comentários por coordenadas de pin
          // Um pin representa o primeiro comentário criado em uma coordenada específica
          const pinMap = new Map<string, { x: number; y: number; firstCommentId: string }>()

          // Primeiro, encontrar o primeiro comentário de cada pin (sem parent)
          data.comments.forEach((comment: Comment) => {
            if (comment.pin_x !== null && comment.pin_y !== null && !comment.parent_comment_id) {
              const key = `${comment.pin_x},${comment.pin_y}`
              if (!pinMap.has(key)) {
                pinMap.set(key, {
                  x: comment.pin_x,
                  y: comment.pin_y,
                  firstCommentId: comment.id,
                })
              }
            }
          })

          // Agora contar todos os comentários relacionados a cada pin
          const pinsArray: PinPosition[] = Array.from(pinMap.values()).map((pin) => {
            // Contar o primeiro comentário + todas as respostas diretas ou indiretas
            let count = 0
            const countComments = (commentId: string): void => {
              const comment = data.comments.find((c: Comment) => c.id === commentId)
              if (comment) {
                count++
                // Contar todas as respostas a este comentário
                data.comments
                  .filter((c: Comment) => c.parent_comment_id === commentId)
                  .forEach((reply) => countComments(reply.id))
              }
            }
            countComments(pin.firstCommentId)

            return {
              x: pin.x,
              y: pin.y,
              commentId: pin.firstCommentId,
              commentCount: count,
            }
          })

          setPins(pinsArray)
        }
      } catch (err) {
        console.error("Erro ao carregar pins:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchPins()
  }, [postId])

  // Calcular coordenadas relativas (0..1) a partir do clique
  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!imageRef.current) return

    const rect = imageRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width
    const y = (e.clientY - rect.top) / rect.height

    // Verificar se clicou em um pin existente
    const clickedPin = pins.find((pin) => {
      const pinX = pin.x * rect.width
      const pinY = pin.y * rect.height
      const clickX = e.clientX - rect.left
      const clickY = e.clientY - rect.top
      const distance = Math.sqrt(
        Math.pow(clickX - pinX, 2) + Math.pow(clickY - pinY, 2)
      )
      return distance < 20 // 20px de tolerância
    })

    if (clickedPin) {
      // Abrir thread do pin
      setSelectedPin(clickedPin)
      setThreadPosition({ x: e.clientX, y: e.clientY })
      setShowThread(true)
      setShowComposer(false)
    } else {
      // Abrir composer para novo pin
      setComposerPinCoords({ x, y })
      setComposerPosition({ x: e.clientX, y: e.clientY })
      setShowComposer(true)
      setShowThread(false)
    }
  }

  const handleCommentCreated = () => {
    // Recarregar pins
    const fetchPins = async () => {
      try {
        const response = await fetch(`/api/comments?post_id=${postId}`)
        const data = await response.json()

        if (data.success && data.comments) {
          // Agrupar comentários por coordenadas de pin
          const pinMap = new Map<string, { x: number; y: number; firstCommentId: string }>()

          // Primeiro, encontrar o primeiro comentário de cada pin (sem parent)
          data.comments.forEach((comment: Comment) => {
            if (comment.pin_x !== null && comment.pin_y !== null && !comment.parent_comment_id) {
              const key = `${comment.pin_x},${comment.pin_y}`
              if (!pinMap.has(key)) {
                pinMap.set(key, {
                  x: comment.pin_x,
                  y: comment.pin_y,
                  firstCommentId: comment.id,
                })
              }
            }
          })

          // Contar todos os comentários relacionados a cada pin
          const pinsArray: PinPosition[] = Array.from(pinMap.values()).map((pin) => {
            // Contar o primeiro comentário + todas as respostas (diretas ou indiretas)
            const countComments = (commentId: string): number => {
              const comment = data.comments.find((c: Comment) => c.id === commentId)
              if (!comment) return 0
              
              // Contar este comentário + todas as respostas
              const replies = data.comments.filter((c: Comment) => c.parent_comment_id === commentId)
              return 1 + replies.reduce((sum, reply) => sum + countComments(reply.id), 0)
            }

            return {
              x: pin.x,
              y: pin.y,
              commentId: pin.firstCommentId,
              commentCount: countComments(pin.firstCommentId),
            }
          })

          setPins(pinsArray)
        }
      } catch (err) {
        console.error("Erro ao recarregar pins:", err)
      }
    }

    fetchPins()
    setShowComposer(false)
    setComposerPosition(null)
  }

  const handlePinClick = (pin: PinPosition, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedPin(pin)
    setThreadPosition({ x: e.clientX, y: e.clientY })
    setShowThread(true)
    setShowComposer(false)
  }

  return (
    <div className={`relative ${className}`}>
      {/* Container da imagem */}
      <div
        ref={imageRef}
        className="relative cursor-crosshair select-none"
        onClick={handleImageClick}
      >
        <img
          src={imageUrl}
          alt="Post"
          className="w-full h-auto"
          style={{
            maxWidth: imageWidth ? `${imageWidth}px` : undefined,
            maxHeight: imageHeight ? `${imageHeight}px` : undefined,
          }}
          draggable={false}
        />

        {/* Renderizar pins */}
        {!loading && pins.map((pin, index) => (
          <div
            key={index}
            className="absolute cursor-pointer group"
            style={{
              left: `${pin.x * 100}%`,
              top: `${pin.y * 100}%`,
              transform: "translate(-50%, -50%)",
            }}
            onClick={(e) => handlePinClick(pin, e)}
          >
            <div className="relative">
              <div className="w-6 h-6 bg-primary rounded-full border-2 border-background shadow-lg flex items-center justify-center">
                <MessageCircle className="h-3 w-3 text-primary-foreground" />
              </div>
              {pin.commentCount && pin.commentCount > 0 && (
                <div className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold">
                  {pin.commentCount}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Composer flutuante */}
      {showComposer && composerPosition && composerPinCoords && (
        <div
          className="fixed z-50"
          style={{
            left: `${composerPosition.x}px`,
            top: `${composerPosition.y}px`,
            transform: "translate(-50%, 20px)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <CommentComposer
            postId={postId}
            teamId={teamId}
            pinX={composerPinCoords.x}
            pinY={composerPinCoords.y}
            onSuccess={handleCommentCreated}
            onCancel={() => {
              setShowComposer(false)
              setComposerPosition(null)
              setComposerPinCoords(null)
            }}
            placeholder="Adicione um comentário neste ponto..."
          />
        </div>
      )}

      {/* Thread flutuante */}
      {showThread && selectedPin && threadPosition && (
        <div
          className="fixed z-50"
          style={{
            left: `${threadPosition.x}px`,
            top: `${threadPosition.y}px`,
            transform: "translate(-50%, 20px)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <CommentThread
            postId={postId}
            teamId={teamId}
            parentCommentId={selectedPin.commentId || null}
            pinX={selectedPin.x}
            pinY={selectedPin.y}
            onClose={() => {
              setShowThread(false)
              setSelectedPin(null)
              setThreadPosition(null)
            }}
          />
        </div>
      )}
    </div>
  )
}
