"use client"

import { useState, useRef } from "react"
import { useTeam } from "@/hooks/useTeam"
import { useSession } from "@/hooks/useSession"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react"
import { isValidImageFile, isValidImageSize, getImageDimensions } from "@/lib/utils/image"

interface CreatePostProps {
  onSuccess?: () => void
  onError?: (error: string) => void
}

export function CreatePost({ onSuccess, onError }: CreatePostProps) {
  const { teamId } = useTeam()
  const { user } = useSession()
  const [caption, setCaption] = useState("")
  const [selectedImage, setSelectedImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isDuplicate, setIsDuplicate] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validar tipo de arquivo
    if (!isValidImageFile(file)) {
      setError("Por favor, selecione um arquivo de imagem válido")
      return
    }

    // Validar tamanho (máximo 10MB)
    if (!isValidImageSize(file, 10)) {
      setError("A imagem deve ter no máximo 10MB")
      return
    }

    setSelectedImage(file)
    setError(null)
    setIsDuplicate(false)

    // Criar preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setSelectedImage(null)
    setPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsDuplicate(false)

    if (!teamId) {
      setError("Por favor, selecione uma equipe primeiro")
      return
    }

    if (!selectedImage) {
      setError("Por favor, selecione uma imagem")
      return
    }

    setLoading(true)

    try {
      // Obter dimensões da imagem
      const dimensions = await getImageDimensions(selectedImage)

      // Converter imagem para base64
      const reader = new FileReader()
      reader.readAsDataURL(selectedImage)
      
      reader.onloadend = async () => {
        const base64Data = reader.result as string

        const response = await fetch("/api/posts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            teamId,
            imageFile: {
              name: selectedImage.name,
              type: selectedImage.type,
              data: base64Data,
              width: dimensions.width,
              height: dimensions.height,
            },
            caption: caption.trim() || undefined,
          }),
        })

        const data = await response.json()

        if (!response.ok) {
          if (response.status === 409 && data.error === "DUPLICATE") {
            setIsDuplicate(true)
            setError(data.message || "Já existe um post para hoje. Você só pode criar um post por dia.")
            onError?.(data.message)
          } else {
            setError(data.error || data.message || "Erro ao criar post")
            onError?.(data.error || data.message)
          }
          setLoading(false)
          return
        }

        // Sucesso
        setCaption("")
        setSelectedImage(null)
        setPreview(null)
        setError(null)
        setIsDuplicate(false)
        if (fileInputRef.current) {
          fileInputRef.current.value = ""
        }

        onSuccess?.()
        setLoading(false)
      }

      reader.onerror = () => {
        setError("Erro ao processar imagem")
        setLoading(false)
      }
    } catch (err) {
      setError("Erro ao criar post. Tente novamente.")
      onError?.("Erro ao criar post")
      setLoading(false)
    }
  }

  if (!user) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Criar Post</CardTitle>
        <CardDescription>
          Compartilhe uma imagem do seu dia
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Seleção de imagem */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Imagem</label>
            {!selectedImage ? (
              <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center gap-2"
                >
                  <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Clique para selecionar uma imagem
                  </span>
                  <span className="text-xs text-muted-foreground">
                    PNG, JPG, GIF até 10MB
                  </span>
                </label>
              </div>
            ) : (
              <div className="relative">
                <div className="relative rounded-lg overflow-hidden border">
                  <img
                    src={preview || ""}
                    alt="Preview"
                    className="w-full h-64 object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2"
                    onClick={handleRemoveImage}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {selectedImage.name} ({(selectedImage.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}
          </div>

          {/* Caption */}
          <div className="space-y-2">
            <label htmlFor="caption" className="text-sm font-medium">
              Legenda (opcional)
            </label>
            <Textarea
              id="caption"
              placeholder="Adicione uma legenda ao seu post..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows={3}
            />
          </div>

          {/* Erro de duplicado */}
          {isDuplicate && (
            <div className="rounded-md bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg
                    className="h-5 w-5 text-yellow-400"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                    Post duplicado
                  </h3>
                  <div className="mt-2 text-sm text-yellow-700 dark:text-yellow-300">
                    <p>
                      Você já criou um post hoje. Você só pode criar um post por dia.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Erro geral */}
          {error && !isDuplicate && (
            <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {/* Botão de submit */}
          <Button
            type="submit"
            className="w-full"
            disabled={loading || !selectedImage || !teamId}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Criando post...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                Criar Post
              </>
            )}
          </Button>

          {!teamId && (
            <p className="text-xs text-muted-foreground text-center">
              Por favor, selecione uma equipe na sidebar para criar um post
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
