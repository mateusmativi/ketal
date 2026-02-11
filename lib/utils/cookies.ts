/**
 * Utilitários para gerenciar cookies seguros no cliente
 */

const TEAM_ID_COOKIE_NAME = 'team_id'

export function setTeamIdCookie(teamId: string) {
  if (typeof window === 'undefined') return
  
  // Cookie seguro com HttpOnly seria ideal, mas no cliente usamos localStorage
  // Para cookies seguros, precisaríamos fazer via API route
  try {
    localStorage.setItem(TEAM_ID_COOKIE_NAME, teamId)
  } catch (error) {
    console.error('Erro ao salvar team_id:', error)
  }
}

export function getTeamIdCookie(): string | null {
  if (typeof window === 'undefined') return null
  
  try {
    return localStorage.getItem(TEAM_ID_COOKIE_NAME)
  } catch (error) {
    console.error('Erro ao ler team_id:', error)
    return null
  }
}

export function removeTeamIdCookie() {
  if (typeof window === 'undefined') return
  
  try {
    localStorage.removeItem(TEAM_ID_COOKIE_NAME)
  } catch (error) {
    console.error('Erro ao remover team_id:', error)
  }
}
