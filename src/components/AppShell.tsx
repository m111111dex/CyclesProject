import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

import TgTopBar from '@/components/TgTopBar'
import TgTabBar from '@/components/TgTabBar'
import { cn } from '@/lib/utils'
import { apiFetch } from '@/lib/api'
import type { User } from '@/lib/models'
import { getInitDataUser } from '@/lib/telegram'
import type { SessionUser } from '@/stores/session'
import { useSessionStore } from '@/stores/session'

export default function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const hideTabs = location.pathname === '/admin'
  const token = useSessionStore((s) => s.token)
  const setCredits = useSessionStore((s) => s.setCredits)
  const setUser = useSessionStore((s) => s.setUser)

  useEffect(() => {
    try {
      if (location.pathname.startsWith('/admin')) return
      const seen = localStorage.getItem('cycles.onboardingSeen')
      if (!seen) navigate('/welcome', { replace: true })
    } catch {
      return
    }
  }, [location.pathname, navigate])

  function mergeWithTelegramUser(user: User): SessionUser {
    const tg = getInitDataUser()
    if (!tg) return user as unknown as SessionUser
    return {
      ...(user as unknown as SessionUser),
      telegram_user_id: user.telegram_user_id || tg.id,
      username: user.username || tg.username || null,
      first_name: user.first_name || tg.first_name || null,
      last_name: user.last_name || tg.last_name || null,
      photo_url: user.photo_url || tg.photo_url || null,
    }
  }

  useEffect(() => {
    if (!token) return
    let cancelled = false
    ;(async () => {
      try {
        const me = await apiFetch<{ user: User; credits: number }>('/api/me')
        if (cancelled) return
        setCredits(Number(me.credits || 0))
        setUser(mergeWithTelegramUser(me.user))
      } catch {
        return
      }
    })()
    return () => {
      cancelled = true
    }
  }, [setCredits, setUser, token])

  return (
    <div className="min-h-screen bg-[radial-gradient(120%_60%_at_50%_0%,rgba(255,255,255,0.08)_0%,rgba(9,9,9,0)_60%),#090909] text-[var(--text)]">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[393px] flex-col overflow-hidden">
        <div className="pointer-events-none absolute left-[82px] top-[-35px] h-[135px] w-[229px] rounded-[68px] bg-[#d9d9d9] opacity-[0.15] blur-[75px]" />
        <TgTopBar />
        <main
          className={cn(
            'flex-1 overflow-y-auto px-4 pb-[calc(112px+env(safe-area-inset-bottom))] pt-3',
            'animate-page-in',
          )}
        >
          <Outlet />
        </main>
        {hideTabs ? null : <TgTabBar />}
      </div>
    </div>
  )
}
