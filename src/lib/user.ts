import type { SessionUser } from '@/stores/session'

export function displayName(user: SessionUser | null): string {
  if (!user) return 'Пользователь'
  const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim()
  if (full) return full
  if (user.username) return `@${user.username}`
  return `ID ${user.telegram_user_id}`
}

export function handleText(user: SessionUser | null): string {
  if (!user) return '@UserName'
  if (user.username) return `@${user.username}`
  return `ID ${user.telegram_user_id}`
}

export function initials(user: SessionUser | null): string {
  const name = displayName(user)
  const parts = name.replace('@', '').split(/\s+/).filter(Boolean)
  if (!parts.length) return 'U'
  if (parts.length === 1) return parts[0][0]?.toUpperCase() || 'U'
  return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase()
}

