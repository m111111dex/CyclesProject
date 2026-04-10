import { apiFetch } from '@/lib/api'
import { getInitData, getInitDataUser } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

type AuthResponse = {
  token: string
  user: {
    id: string
    telegram_user_id: number
    username: string | null
    first_name: string | null
    last_name: string | null
    photo_url?: string | null
    is_admin: boolean
  }
  credits: number
}

function mergeWithTelegramUser<T extends AuthResponse['user']>(user: T): T {
  const tg = getInitDataUser()
  if (!tg) return user
  return {
    ...user,
    telegram_user_id: user.telegram_user_id || tg.id,
    username: user.username || tg.username || null,
    first_name: user.first_name || tg.first_name || null,
    last_name: user.last_name || tg.last_name || null,
    photo_url: user.photo_url || tg.photo_url || null,
  }
}

export async function bootstrapSession(): Promise<void> {
  const { token, setSession, setUser, user } = useSessionStore.getState()
  if (token) {
    const tg = getInitDataUser()
    if (tg && user) {
      setUser({
        ...user,
        telegram_user_id: user.telegram_user_id || tg.id,
        username: user.username || tg.username || null,
        first_name: user.first_name || tg.first_name || null,
        last_name: user.last_name || tg.last_name || null,
        photo_url: user.photo_url || tg.photo_url || null,
      })
    }
    return
  }

  const initData = getInitData()
  const devTgIdRaw = import.meta.env.VITE_DEV_TG_ID as string | undefined
  const devSecret = import.meta.env.VITE_DEV_AUTH_SECRET as string | undefined
  const devUsername = (import.meta.env.VITE_DEV_USERNAME as string | undefined) || 'dev'

  if (!initData) {
    if (!devTgIdRaw || !devSecret) return
    const devTgId = Number(devTgIdRaw)
    if (!Number.isFinite(devTgId) || devTgId <= 0) return
    const res = await apiFetch<AuthResponse>('/api/auth/dev', {
      method: 'POST',
      headers: { 'X-Dev-Secret': devSecret },
      body: JSON.stringify({ telegram_user_id: devTgId, username: devUsername }),
    })
    setSession({ token: res.token, user: mergeWithTelegramUser(res.user), credits: res.credits })
    return
  }

  const res = await apiFetch<AuthResponse>('/api/auth/telegram', {
    method: 'POST',
    body: JSON.stringify({ initData }),
  })

  setSession({ token: res.token, user: mergeWithTelegramUser(res.user), credits: res.credits })
}

