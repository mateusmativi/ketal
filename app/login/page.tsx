"use client"

import { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export default function LoginPage() {
  const { loginWithPassword, loginWithMagicLink, loading, error } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loginMethod, setLoginMethod] = useState<"password" | "magic-link">("password")
  const [magicLinkSent, setMagicLinkSent] = useState(false)

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await loginWithPassword(email, password)
    if (error) {
      setMagicLinkSent(false)
    }
  }

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    const { error } = await loginWithMagicLink(email)
    if (!error) {
      setMagicLinkSent(true)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold">C-Ketal</CardTitle>
          <CardDescription className="text-base">
            Entre com suas credenciais para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {magicLinkSent ? (
            <div className="space-y-4 text-center">
              <div className="rounded-md bg-primary/15 p-4">
                <p className="text-sm text-primary font-medium">
                  Link de acesso enviado!
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Verifique seu email e clique no link para fazer login.
                </p>
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  setMagicLinkSent(false)
                  setEmail("")
                }}
              >
                Enviar novo link
              </Button>
            </div>
          ) : (
            <>
              <div className="flex gap-2 mb-4">
                <Button
                  variant={loginMethod === "password" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setLoginMethod("password")}
                >
                  Senha
                </Button>
                <Button
                  variant={loginMethod === "magic-link" ? "default" : "outline"}
                  size="sm"
                  className="flex-1"
                  onClick={() => setLoginMethod("magic-link")}
                >
                  Magic Link
                </Button>
              </div>

              <form
                onSubmit={loginMethod === "password" ? handlePasswordLogin : handleMagicLinkLogin}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <label htmlFor="email" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="seu@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-10"
                  />
                </div>

                {loginMethod === "password" && (
                  <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Senha
                    </label>
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-10"
                    />
                  </div>
                )}

                {error && (
                  <div className="rounded-md bg-destructive/15 p-3 text-sm text-destructive">
                    {error.message}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading
                    ? "Processando..."
                    : loginMethod === "password"
                    ? "Entrar"
                    : "Enviar link de acesso"}
                </Button>
              </form>
            </>
          )}

          <Separator className="my-4" />

          <div className="text-center text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <Link href="/register" className="text-primary hover:underline font-medium">
              Criar conta
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
