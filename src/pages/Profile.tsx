import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import BalancePill from '@/components/BalancePill'
import UserAvatar from '@/components/UserAvatar'
import { apiFetch } from '@/lib/api'
import type { GenerationJob } from '@/lib/models'
import { getInitDataUser, tgHapticImpact } from '@/lib/telegram'
import { displayName, handleText } from '@/lib/user'
import { useSessionStore } from '@/stores/session'
import type { SessionUser } from '@/stores/session'

export default function Profile() {
  const navigate = useNavigate()
  const user = useSessionStore((s) => s.user)
  const credits = useSessionStore((s) => s.credits)
  const isAdmin = Boolean(user?.is_admin)
  const token = useSessionStore((s) => s.token)
  const tgUser = getInitDataUser()
  const effectiveUser: SessionUser | null = user
    ? {
        ...user,
        username: user.username || tgUser?.username || null,
        first_name: user.first_name || tgUser?.first_name || null,
        last_name: user.last_name || tgUser?.last_name || null,
        photo_url: user.photo_url || tgUser?.photo_url || null,
      }
    : tgUser
      ? {
          id: `tg-${tgUser.id}`,
          telegram_user_id: tgUser.id,
          username: tgUser.username || null,
          first_name: tgUser.first_name || null,
          last_name: tgUser.last_name || null,
          photo_url: tgUser.photo_url || null,
          is_admin: false,
        }
      : null

  const [jobs, setJobs] = useState<GenerationJob[]>([])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    ;(async () => {
      try {
        const res = await apiFetch<GenerationJob[]>('/api/generations')
        if (!cancelled) setJobs(res)
      } catch {
        return
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  const stats = useMemo(() => {
    const total = jobs.length
    const ok = jobs.filter((j) => j.status === 'succeeded').length
    const failed = jobs.filter((j) => j.status === 'failed').length
    return { total, ok, failed }
  }, [jobs])

  return (
    <div>
      <div className="flex justify-end">
        <BalancePill
          credits={credits}
          onClick={() => {
            tgHapticImpact('light')
            navigate('/billing')
          }}
        />
      </div>

      <div className="mt-6 flex flex-col items-center">
        <div className="relative">
          <div className="absolute inset-[-10px] rounded-full border-2 border-dashed border-[var(--accent)]/60" />
          <UserAvatar user={effectiveUser} className="h-[78px] w-[78px] rounded-full border border-white/50" />
        </div>
        <div className="mt-6 text-xl font-medium text-white">{displayName(effectiveUser)}</div>
        <div className="mt-2 text-sm text-white/50">{handleText(effectiveUser)}</div>
        {isAdmin ? (
          <button
            type="button"
            className="mt-4 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              tgHapticImpact('light')
              navigate('/admin')
            }}
          >
            Открыть админку
          </button>
        ) : null}
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-xs text-white/40">Генерации</div>
          <div className="mt-1 text-sm font-semibold text-white">{stats.total}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-xs text-white/40">Успешно</div>
          <div className="mt-1 text-sm font-semibold text-white">{stats.ok}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-3 text-center">
          <div className="text-xs text-white/40">Ошибки</div>
          <div className="mt-1 text-sm font-semibold text-white">{stats.failed}</div>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm text-white active:scale-[0.99]"
          onClick={() => {
            tgHapticImpact('light')
            navigate('/history')
          }}
        >
          История генераций
        </button>
        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm text-white active:scale-[0.99]"
          onClick={() => {
            tgHapticImpact('light')
            navigate('/billing')
          }}
        >
          Тарифы и оплата
        </button>
        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm text-white active:scale-[0.99]"
          onClick={() => tgHapticImpact('light')}
        >
          Настройки
        </button>
        <button
          type="button"
          className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm text-white active:scale-[0.99]"
          onClick={() => tgHapticImpact('light')}
        >
          Поддержка
        </button>
        {isAdmin ? (
          <button
            type="button"
            className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm text-white active:scale-[0.99]"
            onClick={() => {
              tgHapticImpact('light')
              navigate('/admin')
            }}
          >
            Админка
          </button>
        ) : null}
      </div>
    </div>
  )
}
