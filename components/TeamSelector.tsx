"use client"

import { useTeam } from "@/hooks/useTeam"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users } from "lucide-react"

/**
 * Componente de exemplo para seleção de team
 * Você pode adaptar isso para buscar teams do Supabase
 */
export function TeamSelector() {
  const { teamId, setTeamId, loading } = useTeam()

  // Exemplo: lista de teams (substitua por busca no Supabase)
  const teams = [
    { id: "team-1", name: "Equipe 1" },
    { id: "team-2", name: "Equipe 2" },
    { id: "team-3", name: "Equipe 3" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Selecionar Equipe
        </CardTitle>
        <CardDescription>
          Escolha a equipe atual para trabalhar
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {teams.map((team) => (
            <Button
              key={team.id}
              variant={teamId === team.id ? "default" : "outline"}
              className="w-full justify-start"
              onClick={() => setTeamId(team.id)}
              disabled={loading}
            >
              {team.name}
              {teamId === team.id && " ✓"}
            </Button>
          ))}
          {teamId && (
            <Button
              variant="ghost"
              className="w-full mt-2"
              onClick={() => setTeamId(null)}
              disabled={loading}
            >
              Limpar seleção
            </Button>
          )}
        </div>
        {teamId && (
          <p className="text-xs text-muted-foreground mt-4">
            Team ID atual: <code className="bg-muted px-1 rounded">{teamId}</code>
          </p>
        )}
      </CardContent>
    </Card>
  )
}
