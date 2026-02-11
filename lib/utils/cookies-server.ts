import { cookies } from 'next/headers'

const TEAM_ID_COOKIE_NAME = 'team_id'
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365 // 1 ano

/**
 * Utilitários para gerenciar cookies seguros no servidor
 */
export async function setTeamIdCookie(teamId: string) {
  const cookieStore = await cookies()
  
  cookieStore.set(TEAM_ID_COOKIE_NAME, teamId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: COOKIE_MAX_AGE,
    path: '/',
  })
}

export async function getTeamIdCookie(): Promise<string | null> {
  const cookieStore = await cookies()
  const teamId = cookieStore.get(TEAM_ID_COOKIE_NAME)
  return teamId?.value || null
}

export async function removeTeamIdCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(TEAM_ID_COOKIE_NAME)
}
