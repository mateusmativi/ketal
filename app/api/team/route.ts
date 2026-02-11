import { NextRequest, NextResponse } from 'next/server'
import { setTeamIdCookie, getTeamIdCookie, removeTeamIdCookie } from '@/lib/utils/cookies-server'

/**
 * GET - Obter team_id atual
 */
export async function GET() {
  try {
    const teamId = await getTeamIdCookie()
    return NextResponse.json({ teamId })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao obter team_id' },
      { status: 500 }
    )
  }
}

/**
 * POST - Definir team_id
 */
export async function POST(request: NextRequest) {
  try {
    const { teamId } = await request.json()
    
    if (!teamId || typeof teamId !== 'string') {
      return NextResponse.json(
        { error: 'team_id inválido' },
        { status: 400 }
      )
    }

    await setTeamIdCookie(teamId)
    return NextResponse.json({ success: true, teamId })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao definir team_id' },
      { status: 500 }
    )
  }
}

/**
 * DELETE - Remover team_id
 */
export async function DELETE() {
  try {
    await removeTeamIdCookie()
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao remover team_id' },
      { status: 500 }
    )
  }
}
