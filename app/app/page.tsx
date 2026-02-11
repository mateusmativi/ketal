import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CreatePost } from "@/components/CreatePost"
import { User } from "lucide-react"

export default async function AppPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Bem-vindo</h1>
        <div className="flex items-center gap-2 text-muted-foreground">
          <User className="h-4 w-4" />
          <p className="text-sm">{user?.email}</p>
        </div>
      </div>

      <CreatePost />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Feed Principal</CardTitle>
            <CardDescription>
              Conteúdo principal do feed aqui
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Este é o conteúdo da área principal do feed. Você pode adicionar
              seus componentes e funcionalidades aqui.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Atividades Recentes</CardTitle>
            <CardDescription>
              Últimas atualizações do sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Nenhuma atividade recente para exibir.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Visão Geral</CardTitle>
          <CardDescription>
            Informações gerais do sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-lg border p-4">
              <div className="text-2xl font-bold">0</div>
              <div className="text-sm text-muted-foreground">Total de Registros</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-2xl font-bold">0</div>
              <div className="text-sm text-muted-foreground">Pendentes</div>
            </div>
            <div className="rounded-lg border p-4">
              <div className="text-2xl font-bold">0</div>
              <div className="text-sm text-muted-foreground">Concluídos</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
