import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import heroFallback from '../../.figma/image/mnpcutcd-31dzxtr.png'

import UserAvatar from '@/components/UserAvatar'
import { apiFetch } from '@/lib/api'
import type { GenerationJob, User } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { getInitDataUser, tgHapticImpact } from '@/lib/telegram'
import { displayName, handleText } from '@/lib/user'
import { useSessionStore } from '@/stores/session'
import type { SessionUser } from '@/stores/session'
import BalancePill from '@/components/BalancePill'

function trimPrompt(prompt: string): string {
  const s = prompt.replace(/\s+/g, ' ').trim()
  if (s.length <= 44) return s
  return `${s.slice(0, 44)}…`
}

export default function Main() {
  const navigate = useNavigate()
  const token = useSessionStore((s) => s.token)
  const user = useSessionStore((s) => s.user)
  const credits = useSessionStore((s) => s.credits)
  const setCredits = useSessionStore((s) => s.setCredits)
  const setUser = useSessionStore((s) => s.setUser)

  const [jobs, setJobs] = useState<GenerationJob[]>([])
  const [loading, setLoading] = useState(true)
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

  const latest = useMemo(() => jobs[0] || null, [jobs])
  const latestImage = latest?.result_files?.[0] ? mediaUrl(latest.result_files[0]) : heroFallback

  useEffect(() => {
    if (!token) return
    let cancelled = false
    ;(async () => {
      try {
        const me = await apiFetch<{ user: User; credits: number }>('/api/me')
        if (!cancelled) {
          if (me.user) setUser(me.user as unknown as SessionUser)
          setCredits(Number(me.credits || 0))
        }
      } catch {
        return
      }
    })()
    return () => {
      cancelled = true
    }
  }, [setCredits, setUser, token, user])

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const res = await apiFetch<GenerationJob[]>('/api/generations')
        if (!cancelled) setJobs(res)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [token])

  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserAvatar user={effectiveUser} className="h-7 w-7 rounded-full" />
          <div>
            <div className="text-[11px] leading-4 text-[var(--muted)]">Приветствуем,</div>
            <div className="text-sm font-semibold text-white">{displayName(effectiveUser)}</div>
          </div>
        </div>

        <BalancePill
          credits={credits}
          onClick={() => {
            tgHapticImpact('light')
            navigate('/billing')
          }}
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-[14px] border border-white/10 bg-white/5">
        <div className="relative">
          <img src={latestImage} alt="" className="h-[220px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black" />
          {latest ? (
            <div className="absolute right-3 top-3 rounded-full bg-[var(--danger)] px-3 py-1 text-[11px] font-semibold text-white">
              Последняя
            </div>
          ) : null}

          <div className="absolute bottom-3 left-3 right-3">
            <div className="text-sm font-bold text-white">
              {latest ? 'Последняя генерация' : 'Тестовый текст'}
            </div>
            <div className="mt-1 text-[11px] leading-4 text-white/60">
              {latest ? trimPrompt(latest.prompt) : 'Это тестовый текст для основного баннера'}
            </div>
            <button
              type="button"
              className="mt-3 inline-flex h-[30px] items-center justify-center rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold text-white active:scale-[0.99]"
              onClick={() => {
                tgHapticImpact('medium')
                navigate('/generation')
              }}
            >
              Генерация
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <div className="text-[15px] font-semibold text-white">История генераций</div>
        <button
          type="button"
          className="text-[12px] font-semibold text-[var(--accent)]"
          onClick={() => {
            tgHapticImpact('light')
            navigate('/history')
          }}
        >
          История
        </button>
      </div>

      {loading ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">Загрузка…</div>
      ) : jobs.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">
          История пустая. Запусти первую генерацию.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {jobs.slice(0, 4).map((j) => (
            <button
              key={j.id}
              type="button"
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left active:scale-[0.99]"
              onClick={() => {
                tgHapticImpact('light')
                navigate(`/history/${j.id}`)
              }}
            >
              <div className="h-[110px] w-full bg-black">
                <img
                  src={j.result_files?.[0] ? mediaUrl(j.result_files[0]) : heroFallback}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="text-[11px] font-semibold leading-4 text-white">Запрос: {trimPrompt(j.prompt)}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-[9px] text-white/60">Для студии: {handleText(effectiveUser)}</div>
                  <div className="rounded-full bg-[var(--accent)] px-3 py-1 text-[9px] font-bold text-white">Просмотреть</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
