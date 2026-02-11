"use client"

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { AuthError } from '@supabase/supabase-js'

interface UseAuthReturn {
  loginWithPassword: (email: string, password: string) => Promise<{ error: AuthError | null }>
  loginWithMagicLink: (email: string, redirectTo?: string) => Promise<{ error: AuthError | null }>
  logout: () => Promise<void>
  loading: boolean
  error: AuthError | null
}

/**
 * Hook para gerenciar autenticação (login e logout)
 */
export function useAuth(): UseAuthReturn {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<AuthError | null>(null)

  const loginWithPassword = useCallback(
    async (email: string, password: string) => {
      setLoading(true)
      setError(null)

      try {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) {
          setError(error)
          return { error }
        }

        router.push('/app')
        router.refresh()
        return { error: null }
      } catch (err) {
        const authError = err as AuthError
        setError(authError)
        return { error: authError }
      } finally {
        setLoading(false)
      }
    },
    [router, supabase]
  )

  const loginWithMagicLink = useCallback(
    async (email: string, redirectTo?: string) => {
      setLoading(true)
      setError(null)

      try {
        const redirectUrl = redirectTo || `${window.location.origin}/auth/callback`
        
        const { error } = await supabase.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: redirectUrl,
          },
        })

        if (error) {
          setError(error)
          return { error }
        }

        return { error: null }
      } catch (err) {
        const authError = err as AuthError
        setError(authError)
        return { error: authError }
      } finally {
        setLoading(false)
      }
    },
    [supabase]
  )

  const logout = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        setError(error)
        return
      }

      router.push('/login')
      router.refresh()
    } catch (err) {
      const authError = err as AuthError
      setError(authError)
    } finally {
      setLoading(false)
    }
  }, [router, supabase])

  return {
    loginWithPassword,
    loginWithMagicLink,
    logout,
    loading,
    error,
  }
}
