/**
 * Tipos TypeScript para as entidades do banco de dados
 * 
 * Todos os timestamps estão em UTC (timestamptz) e devem ser convertidos
 * para America/Sao_Paulo quando necessário na aplicação.
 * Os campos day_key e week_key são calculados automaticamente pelo banco
 * usando o timezone America/Sao_Paulo.
 */

export type TeamRole = 'admin' | 'member'
export type EventType = 'post' | 'comment' | 'reaction'

/**
 * Tabela: teams
 */
export interface Team {
  id: string // uuid
  name: string
  created_by: string // uuid (auth.users.id)
  created_at: string // ISO 8601 timestamptz (UTC)
}

/**
 * Tabela: team_members
 */
export interface TeamMember {
  team_id: string // uuid
  user_id: string // uuid (auth.users.id)
  role: TeamRole
  joined_at: string // ISO 8601 timestamptz (UTC)
}

/**
 * Tabela: invites
 */
export interface Invite {
  id: string // uuid
  team_id: string // uuid
  email: string | null
  token: string
  role: TeamRole
  created_by: string // uuid (auth.users.id)
  expires_at: string | null // ISO 8601 timestamptz (UTC)
  accepted_at: string | null // ISO 8601 timestamptz (UTC)
  created_at: string // ISO 8601 timestamptz (UTC)
}

/**
 * Tabela: posts
 */
export interface Post {
  id: string // uuid
  team_id: string // uuid
  author_id: string // uuid (auth.users.id)
  caption: string | null
  created_at: string // ISO 8601 timestamptz (UTC)
  day_key: string // YYYY-MM-DD (calculado em America/Sao_Paulo)
  week_key: string // YYYY-MM-DD (segunda-feira da semana, calculado em America/Sao_Paulo)
}

/**
 * Tabela: post_images
 */
export interface PostImage {
  id: string // uuid
  post_id: string // uuid
  path: string // Supabase Storage path
  width: number | null
  height: number | null
  created_at: string // ISO 8601 timestamptz (UTC)
}

/**
 * Tabela: comments
 */
export interface Comment {
  id: string // uuid
  team_id: string // uuid
  post_id: string // uuid
  author_id: string // uuid (auth.users.id)
  body: string
  parent_comment_id: string | null // uuid (null = top-level comment)
  pin_x: number | null // 0..1 (coordenada relativa à imagem)
  pin_y: number | null // 0..1 (coordenada relativa à imagem)
  created_at: string // ISO 8601 timestamptz (UTC)
  day_key: string // YYYY-MM-DD (calculado em America/Sao_Paulo)
  week_key: string // YYYY-MM-DD (segunda-feira da semana, calculado em America/Sao_Paulo)
}

/**
 * Tabela: stickers
 */
export interface Sticker {
  id: string // uuid
  team_id: string // uuid
  name: string
  image_path: string // Supabase Storage path
  created_by: string // uuid (auth.users.id)
  created_at: string // ISO 8601 timestamptz (UTC)
}

/**
 * Tabela: reactions
 */
export interface Reaction {
  id: string // uuid
  team_id: string // uuid
  post_id: string // uuid
  user_id: string // uuid (auth.users.id)
  sticker_id: string | null // uuid (null se for emoji)
  emoji: string | null // null se for sticker
  created_at: string // ISO 8601 timestamptz (UTC)
  day_key: string // YYYY-MM-DD (calculado em America/Sao_Paulo)
  week_key: string // YYYY-MM-DD (segunda-feira da semana, calculado em America/Sao_Paulo)
}

/**
 * Tabela: activity_events
 */
export interface ActivityEvent {
  id: string // uuid
  team_id: string // uuid
  user_id: string // uuid (auth.users.id)
  event_type: EventType
  ref_id: string // uuid (id da entidade referenciada)
  created_at: string // ISO 8601 timestamptz (UTC)
  day_key: string // YYYY-MM-DD (calculado em America/Sao_Paulo)
  week_key: string // YYYY-MM-DD (segunda-feira da semana, calculado em America/Sao_Paulo)
}

/**
 * Tipos para inserção (sem campos gerados automaticamente)
 */
export type TeamInsert = Omit<Team, 'id' | 'created_at'>
export type TeamMemberInsert = Omit<TeamMember, 'joined_at'>
export type InviteInsert = Omit<Invite, 'id' | 'created_at' | 'accepted_at'>
export type PostInsert = Omit<Post, 'id' | 'created_at' | 'day_key' | 'week_key'>
export type PostImageInsert = Omit<PostImage, 'id' | 'created_at'>
export type CommentInsert = Omit<Comment, 'id' | 'created_at' | 'day_key' | 'week_key'>
export type StickerInsert = Omit<Sticker, 'id' | 'created_at'>
export type ReactionInsert = Omit<Reaction, 'id' | 'created_at' | 'day_key' | 'week_key'>
export type ActivityEventInsert = Omit<ActivityEvent, 'id' | 'created_at' | 'day_key' | 'week_key'>

/**
 * Tipos para atualização (campos opcionais)
 */
export type TeamUpdate = Partial<Omit<Team, 'id' | 'created_by' | 'created_at'>>
export type InviteUpdate = Partial<Omit<Invite, 'id' | 'team_id' | 'token' | 'created_by' | 'created_at'>>
export type PostUpdate = Partial<Omit<Post, 'id' | 'team_id' | 'author_id' | 'created_at' | 'day_key' | 'week_key'>>
export type PostImageUpdate = Partial<Omit<PostImage, 'id' | 'post_id' | 'created_at'>>
export type CommentUpdate = Partial<Omit<Comment, 'id' | 'team_id' | 'post_id' | 'author_id' | 'created_at' | 'day_key' | 'week_key'>>
export type StickerUpdate = Partial<Omit<Sticker, 'id' | 'team_id' | 'created_by' | 'created_at'>>
export type ReactionUpdate = Partial<Omit<Reaction, 'id' | 'team_id' | 'post_id' | 'user_id' | 'created_at' | 'day_key' | 'week_key'>>
export type ActivityEventUpdate = Partial<Omit<ActivityEvent, 'id' | 'team_id' | 'user_id' | 'created_at' | 'day_key' | 'week_key'>>

/**
 * Utilitários para trabalhar com timezone America/Sao_Paulo
 */
export const TIMEZONE_SAO_PAULO = 'America/Sao_Paulo'

/**
 * Converte uma data UTC para America/Sao_Paulo
 * @param utcDate - Data em formato ISO 8601 (UTC)
 * @returns Data formatada em America/Sao_Paulo
 */
export function toSaoPauloTime(utcDate: string): Date {
  return new Date(utcDate)
}

/**
 * Obtém a data (sem hora) em America/Sao_Paulo
 * @param utcDate - Data em formato ISO 8601 (UTC)
 * @returns String no formato YYYY-MM-DD
 */
export function getDayKey(utcDate: string): string {
  const date = new Date(utcDate)
  
  // Usa Intl.DateTimeFormat para obter os componentes da data em America/Sao_Paulo
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIMEZONE_SAO_PAULO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  
  // Formato 'en-CA' retorna YYYY-MM-DD
  return formatter.format(date)
}

/**
 * Obtém a segunda-feira da semana (ISO) em America/Sao_Paulo
 * @param utcDate - Data em formato ISO 8601 (UTC)
 * @returns String no formato YYYY-MM-DD (segunda-feira)
 */
export function getWeekKey(utcDate: string): string {
  const date = new Date(utcDate)
  
  // Obtém os componentes da data em America/Sao_Paulo
  const partsFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: TIMEZONE_SAO_PAULO,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  })
  
  const parts = partsFormatter.formatToParts(date)
  const year = parseInt(parts.find(p => p.type === 'year')!.value)
  const month = parseInt(parts.find(p => p.type === 'month')!.value) - 1 // month é 0-indexed
  const day = parseInt(parts.find(p => p.type === 'day')!.value)
  
  // Cria uma data local representando a data em America/Sao_Paulo
  const saoPauloDate = new Date(year, month, day)
  
  // Obtém o dia da semana (0 = domingo, 1 = segunda, etc.)
  const dayOfWeek = saoPauloDate.getDay()
  
  // Calcula quantos dias subtrair para chegar na segunda-feira (ISO week)
  // Se for domingo (0), subtrai 6 dias. Caso contrário, subtrai (dayOfWeek - 1)
  const daysToSubtract = dayOfWeek === 0 ? 6 : dayOfWeek - 1
  
  const monday = new Date(saoPauloDate)
  monday.setDate(saoPauloDate.getDate() - daysToSubtract)
  
  // Formata como YYYY-MM-DD
  const mondayFormatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  
  return mondayFormatter.format(monday)
}

/**
 * Formata uma data UTC para exibição em America/Sao_Paulo
 * @param utcDate - Data em formato ISO 8601 (UTC)
 * @param options - Opções de formatação do Intl.DateTimeFormat
 * @returns String formatada
 */
export function formatSaoPauloDate(
  utcDate: string,
  options?: Intl.DateTimeFormatOptions
): string {
  const date = new Date(utcDate)
  return date.toLocaleString('pt-BR', {
    timeZone: TIMEZONE_SAO_PAULO,
    ...options,
  })
}
