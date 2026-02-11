"use client"

import { useState, useEffect, useCallback } from 'react'
import { setTeamIdCookie, getTeamIdCookie, removeTeamIdCookie } from '@/lib/utils/cookies'

interface UseTeamReturn {
  teamId: string | null
  setTeamId: (teamId: string | null) => Promise<void>
  loading: boolean
  error: Error | null
}

/**
 * Hook para gerenciar o team_id atual
 * Armazena em localStorage (cliente) e sincroniza com cookie seguro (servidor) via API
 */
export function useTeam(): UseTeamReturn {
  const [teamId, setTeamIdState] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Carregar team_id do localStorage na inicialização
  useEffect(() => {
    const loadTeamId = async () => {
      try {
        // Primeiro tenta carregar do localStorage (rápido)
        const localTeamId = getTeamIdCookie()
        setTeamIdState(localTeamId)

        // Depois sincroniza com o servidor (cookie seguro)
        if (localTeamId) {
          const response = await fetch('/api/team')
          if (response.ok) {
            const { teamId: serverTeamId } = await response.json()
            if (serverTeamId && serverTeamId !== localTeamId) {
              // Se o servidor tem um team_id diferente, atualiza o local
              setTeamIdCookie(serverTeamId)
              setTeamIdState(serverTeamId)
            }
          }
        }
      } catch (err) {
        console.error('Erro ao carregar team_id:', err)
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    loadTeamId()
  }, [])

  const setTeamId = useCallback(async (newTeamId: string | null) => {
    setLoading(true)
    setError(null)

    try {
      if (newTeamId) {
        // Salva localmente (rápido)
        setTeamIdCookie(newTeamId)
        setTeamIdState(newTeamId)

        // Sincroniza com servidor (cookie seguro)
        const response = await fetch('/api/team', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ teamId: newTeamId }),
        })

        if (!response.ok) {
          throw new Error('Erro ao salvar team_id no servidor')
        }
      } else {
        // Remove localmente
        removeTeamIdCookie()
        setTeamIdState(null)

        // Remove do servidor
        await fetch('/api/team', {
          method: 'DELETE',
        })
      }
    } catch (err) {
      const error = err as Error
      setError(error)
      console.error('Erro ao definir team_id:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  return {
    teamId,
    setTeamId,
    loading,
    error,
  }
}
