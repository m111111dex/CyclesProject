import { create } from 'zustand'

export type SessionUser = {
  id: string
  telegram_user_id: number
  username: string | null
  first_name: string | null
  last_name: string | null
  photo_url?: string | null
  is_admin: boolean
}

type SessionState = {
  token: string | null
  user: SessionUser | null
  credits: number
  setSession: (next: { token: string; user: SessionUser; credits: number }) => void
  setCredits: (credits: number) => void
  setUser: (user: SessionUser) => void
  clear: () => void
}

const storageKey = 'cycles.session'

function loadInitial(): Pick<SessionState, 'token' | 'user' | 'credits'> {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return { token: null, user: null, credits: 0 }
    const parsed = JSON.parse(raw) as { token: string; user: SessionUser; credits: number }
    return {
      token: parsed.token,
      user: parsed.user,
      credits: Number(parsed.credits || 0),
    }
  } catch {
    return { token: null, user: null, credits: 0 }
  }
}

export const useSessionStore = create<SessionState>((set) => ({
  ...loadInitial(),
  setSession: (next) => {
    set({ token: next.token, user: next.user, credits: next.credits })
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
    } catch {
      return
    }
  },
  setCredits: (credits) => {
    set({ credits })
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as { token: string; user: SessionUser; credits: number }
      localStorage.setItem(storageKey, JSON.stringify({ ...parsed, credits }))
    } catch {
      return
    }
  },
  setUser: (user) => {
    set({ user })
    try {
      const raw = localStorage.getItem(storageKey)
      if (!raw) return
      const parsed = JSON.parse(raw) as { token: string; user: SessionUser; credits: number }
      localStorage.setItem(storageKey, JSON.stringify({ ...parsed, user }))
    } catch {
      return
    }
  },
  clear: () => {
    set({ token: null, user: null, credits: 0 })
    try {
      localStorage.removeItem(storageKey)
    } catch {
      return
    }
  },
}))

