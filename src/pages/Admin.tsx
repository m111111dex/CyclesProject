import { useEffect, useMemo, useState } from 'react'

import { apiFetch } from '@/lib/api'
import { tgHapticImpact } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

type Package = {
  id: string
  title: string
  price_usd: number
  credits: number
  is_active: boolean
  sort_order: number
}

type Plan = {
  id: string
  title: string
  price_usd: number
  credits_per_period: number
  period_days: number
  is_active: boolean
  sort_order: number
}

type Job = {
  id: string
  user_id: string
  status: string
  prompt: string
  error_text: string | null
  created_at: string | null
}

type News = {
  id: string
  title: string
  teaser: string
  body: string
  cover_path: string | null
  is_published: boolean
  published_at: string | null
}

type AdminLookupUser = {
  id: string
  telegram_user_id: number
  username: string | null
  first_name: string | null
  last_name: string | null
}

type AdminLookupResponse = {
  candidates: AdminLookupUser[]
}

type AdminTopupResponse = {
  user: AdminLookupUser
  delta_credits: number
  balance_after: number
}

function errorMessage(e: unknown, fallback: string): string {
  if (typeof e === 'object' && e && 'message' in e) {
    const msg = (e as { message?: unknown }).message
    if (typeof msg === 'string' && msg) return msg
  }
  return fallback
}

export default function Admin() {
  const user = useSessionStore((s) => s.user)
  const isAdmin = Boolean(user?.is_admin)

  const [packages, setPackages] = useState<Package[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [jobs, setJobs] = useState<Job[]>([])
  const [news, setNews] = useState<News[]>([])
  const [stats, setStats] = useState<{ users: number; jobs: number; revenue_usd: number } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [topupUsername, setTopupUsername] = useState('')
  const [topupCredits, setTopupCredits] = useState(10)
  const [topupComment, setTopupComment] = useState('')
  const [topupCandidates, setTopupCandidates] = useState<AdminLookupUser[]>([])
  const [selectedTopupUserId, setSelectedTopupUserId] = useState('')
  const [topupResult, setTopupResult] = useState<string | null>(null)

  const sortedPackages = useMemo(() => [...packages].sort((a, b) => a.sort_order - b.sort_order), [packages])
  const sortedPlans = useMemo(() => [...plans].sort((a, b) => a.sort_order - b.sort_order), [plans])

  useEffect(() => {
    if (!isAdmin) return
    let cancelled = false
    ;(async () => {
      try {
        const [s, pkgs, pls] = await Promise.all([
          apiFetch<{ users: number; jobs: number; revenue_usd: number }>('/api/admin/stats'),
          apiFetch<Package[]>('/api/admin/packages'),
          apiFetch<Plan[]>('/api/admin/plans'),
        ])
        if (cancelled) return
        setStats(s)
        setPackages(pkgs)
        setPlans(pls)
        setJobs(await apiFetch<Job[]>('/api/admin/jobs'))
        setNews(await apiFetch<News[]>('/api/admin/news'))
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, 'Ошибка загрузки админки'))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [isAdmin])

  async function savePackage(p: Package) {
    tgHapticImpact()
    setError(null)
    try {
      const updated = await apiFetch<Package>(`/api/admin/packages/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: p.title,
          price_usd: Number(p.price_usd),
          credits: Number(p.credits),
          is_active: Boolean(p.is_active),
          sort_order: Number(p.sort_order),
        }),
      })
      setPackages((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    } catch (e) {
      setError(errorMessage(e, 'Ошибка сохранения пакета'))
    }
  }

  async function createPackage() {
    tgHapticImpact()
    setError(null)
    try {
      const created = await apiFetch<Package>('/api/admin/packages', {
        method: 'POST',
        body: JSON.stringify({ title: 'Новый пакет', price_usd: 10, credits: 100, is_active: true, sort_order: 0 }),
      })
      setPackages((prev) => [created, ...prev])
    } catch (e) {
      setError(errorMessage(e, 'Ошибка создания пакета'))
    }
  }

  async function savePlan(p: Plan) {
    tgHapticImpact()
    setError(null)
    try {
      const updated = await apiFetch<Plan>(`/api/admin/plans/${p.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: p.title,
          price_usd: Number(p.price_usd),
          credits_per_period: Number(p.credits_per_period),
          period_days: Number(p.period_days),
          is_active: Boolean(p.is_active),
          sort_order: Number(p.sort_order),
        }),
      })
      setPlans((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    } catch (e) {
      setError(errorMessage(e, 'Ошибка сохранения тарифа'))
    }
  }

  async function createPlan() {
    tgHapticImpact()
    setError(null)
    try {
      const created = await apiFetch<Plan>('/api/admin/plans', {
        method: 'POST',
        body: JSON.stringify({
          title: 'Новый тариф',
          price_usd: 10,
          credits_per_period: 100,
          period_days: 30,
          is_active: true,
          sort_order: 0,
        }),
      })
      setPlans((prev) => [created, ...prev])
    } catch (e) {
      setError(errorMessage(e, 'Ошибка создания тарифа'))
    }
  }

  async function findTopupCandidates() {
    tgHapticImpact('light')
    setError(null)
    setTopupResult(null)
    const normalized = topupUsername.trim()
    if (!normalized) {
      setError('Укажи @username для поиска')
      return
    }
    try {
      const res = await apiFetch<AdminLookupResponse>(`/api/admin/users/by-username?username=${encodeURIComponent(normalized)}`)
      setTopupCandidates(res.candidates || [])
      if ((res.candidates || []).length === 1) {
        setSelectedTopupUserId(res.candidates[0].id)
      } else {
        setSelectedTopupUserId('')
      }
      if (!(res.candidates || []).length) {
        setError('Пользователь с таким username не найден')
      }
    } catch (e) {
      setError(errorMessage(e, 'Ошибка поиска пользователя'))
    }
  }

  async function topupByUsername() {
    tgHapticImpact('medium')
    setError(null)
    setTopupResult(null)
    if (!selectedTopupUserId) {
      setError('Выбери пользователя из списка')
      return
    }
    const delta = Number(topupCredits)
    if (!Number.isFinite(delta) || delta <= 0) {
      setError('Количество кредитов должно быть больше 0')
      return
    }
    try {
      const res = await apiFetch<AdminTopupResponse>('/api/admin/credits/topup', {
        method: 'POST',
        body: JSON.stringify({
          user_id: selectedTopupUserId,
          delta_credits: Math.trunc(delta),
          source_username: topupUsername.trim(),
          comment: topupComment.trim() || null,
        }),
      })
      setTopupResult(
        `Начислено +${res.delta_credits} пользователю @${res.user.username || 'без username'}, баланс: ${res.balance_after}`,
      )
    } catch (e) {
      setError(errorMessage(e, 'Ошибка пополнения баланса'))
    }
  }

  async function cancelJob(jobId: string) {
    tgHapticImpact()
    setError(null)
    try {
      const updated = await apiFetch<Job>(`/api/admin/jobs/${jobId}/cancel`, { method: 'POST' })
      setJobs((prev) => prev.map((j) => (j.id === updated.id ? updated : j)))
    } catch (e) {
      setError(errorMessage(e, 'Ошибка отмены задачи'))
    }
  }

  async function createNews() {
    tgHapticImpact()
    setError(null)
    try {
      const created = await apiFetch<News>('/api/admin/news', {
        method: 'POST',
        body: JSON.stringify({ title: 'Новая новость', teaser: '', body: '', cover_path: null, is_published: false }),
      })
      setNews((prev) => [created, ...prev])
    } catch (e) {
      setError(errorMessage(e, 'Ошибка создания новости'))
    }
  }

  async function saveNews(n: News) {
    tgHapticImpact()
    setError(null)
    try {
      const updated = await apiFetch<News>(`/api/admin/news/${n.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: n.title,
          teaser: n.teaser,
          body: n.body,
          cover_path: n.cover_path,
          is_published: Boolean(n.is_published),
        }),
      })
      setNews((prev) => prev.map((x) => (x.id === updated.id ? updated : x)))
    } catch (e) {
      setError(errorMessage(e, 'Ошибка сохранения новости'))
    }
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-50">
        <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
          <h1 className="text-base font-semibold">Админка</h1>
          <div className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-zinc-300">
            Нет доступа.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 pt-6">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-base font-semibold">Админка</h1>
          {stats ? (
            <div className="flex gap-2 text-xs text-zinc-300">
              <div className="rounded-full bg-white/5 px-3 py-1">Юзеры: {stats.users}</div>
              <div className="rounded-full bg-white/5 px-3 py-1">Генерации: {stats.jobs}</div>
              <div className="rounded-full bg-white/5 px-3 py-1">Доход: ${stats.revenue_usd.toFixed(2)}</div>
            </div>
          ) : null}
        </div>

        {error ? <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">{error}</div> : null}
        {topupResult ? <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">{topupResult}</div> : null}

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <h2 className="text-sm font-semibold">Пополнение по @username</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
            <input
              className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-2"
              value={topupUsername}
              placeholder="@username"
              onChange={(e) => setTopupUsername(e.target.value)}
            />
            <input
              className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm"
              value={topupCredits}
              onChange={(e) => setTopupCredits(Number(e.target.value))}
            />
            <button type="button" className="rounded-xl bg-white/10 px-3 py-2 text-sm" onClick={findTopupCandidates}>
              Найти
            </button>
          </div>
          <input
            className="mt-3 w-full rounded-xl bg-zinc-900/60 px-3 py-2 text-sm"
            value={topupComment}
            placeholder="Комментарий (опционально)"
            onChange={(e) => setTopupComment(e.target.value)}
          />
          {topupCandidates.length ? (
            <div className="mt-3 grid gap-2">
              {topupCandidates.map((candidate) => (
                <label
                  key={candidate.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-zinc-900/40 px-3 py-2 text-sm"
                >
                  <div>
                    <div className="font-medium text-white">
                      @{candidate.username || 'без_username'} · tg:{candidate.telegram_user_id}
                    </div>
                    <div className="text-xs text-zinc-400">
                      {[candidate.first_name, candidate.last_name].filter(Boolean).join(' ') || 'Без имени'}
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="topup-user"
                    checked={selectedTopupUserId === candidate.id}
                    onChange={() => setSelectedTopupUserId(candidate.id)}
                  />
                </label>
              ))}
            </div>
          ) : null}
          <button
            type="button"
            className="mt-3 rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold"
            onClick={topupByUsername}
          >
            Начислить баланс
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Пакеты</h2>
          <button type="button" className="rounded-lg bg-white/10 px-3 py-1.5 text-xs" onClick={createPackage}>
            Создать
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {sortedPackages.map((p) => (
            <div key={p.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-5">
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.title} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.price_usd} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, price_usd: Number(e.target.value) } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.credits} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, credits: Number(e.target.value) } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.sort_order} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, sort_order: Number(e.target.value) } : x)))} />
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <input type="checkbox" checked={p.is_active} onChange={(e) => setPackages((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: e.target.checked } : x)))} />
                    active
                  </label>
                  <button type="button" className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold" onClick={() => savePackage(p)}>
                    Сохранить
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Тарифы</h2>
          <button type="button" className="rounded-lg bg-white/10 px-3 py-1.5 text-xs" onClick={createPlan}>
            Создать
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {sortedPlans.map((p) => (
            <div key={p.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-2" value={p.title} onChange={(e) => setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.price_usd} onChange={(e) => setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, price_usd: Number(e.target.value) } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.credits_per_period} onChange={(e) => setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, credits_per_period: Number(e.target.value) } : x)))} />
                <input className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm" value={p.period_days} onChange={(e) => setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, period_days: Number(e.target.value) } : x)))} />
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs text-zinc-300">
                    <input type="checkbox" checked={p.is_active} onChange={(e) => setPlans((prev) => prev.map((x) => (x.id === p.id ? { ...x, is_active: e.target.checked } : x)))} />
                    active
                  </label>
                  <button type="button" className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold" onClick={() => savePlan(p)}>
                    Сохранить
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="text-sm font-semibold">Последние генерации</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/10">
            <div className="grid grid-cols-12 gap-2 bg-white/5 px-3 py-2 text-xs text-zinc-300">
              <div className="col-span-4">ID</div>
              <div className="col-span-3">Статус</div>
              <div className="col-span-3">Дата</div>
              <div className="col-span-2">Действие</div>
            </div>
            {jobs.map((j) => (
              <div key={j.id} className="grid grid-cols-12 gap-2 border-t border-white/10 px-3 py-2 text-xs">
                <div className="col-span-4 truncate text-zinc-200">{j.id}</div>
                <div className="col-span-3 text-zinc-200">{j.status}</div>
                <div className="col-span-3 text-zinc-400">{j.created_at ? new Date(j.created_at).toLocaleString('ru-RU') : '—'}</div>
                <div className="col-span-2">
                  <button
                    type="button"
                    className="rounded-lg bg-white/10 px-2 py-1 disabled:opacity-50"
                    disabled={j.status !== 'queued' && j.status !== 'running'}
                    onClick={() => cancelJob(j.id)}
                  >
                    Cancel
                  </button>
                </div>
                {j.error_text ? <div className="col-span-12 mt-1 text-red-300">{j.error_text}</div> : null}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Новости</h2>
            <button type="button" className="rounded-lg bg-white/10 px-3 py-1.5 text-xs" onClick={createNews}>
              Создать
            </button>
          </div>
          <div className="mt-3 grid gap-3">
            {news.map((n) => (
              <div key={n.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-6">
                  <input
                    className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-2"
                    value={n.title}
                    onChange={(e) => setNews((prev) => prev.map((x) => (x.id === n.id ? { ...x, title: e.target.value } : x)))}
                  />
                  <input
                    className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-2"
                    value={n.teaser}
                    onChange={(e) => setNews((prev) => prev.map((x) => (x.id === n.id ? { ...x, teaser: e.target.value } : x)))}
                  />
                  <input
                    className="rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-1"
                    value={n.cover_path || ''}
                    placeholder="cover_path"
                    onChange={(e) => setNews((prev) => prev.map((x) => (x.id === n.id ? { ...x, cover_path: e.target.value || null } : x)))}
                  />
                  <div className="flex items-center justify-between gap-2 md:col-span-1">
                    <label className="flex items-center gap-2 text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={Boolean(n.is_published)}
                        onChange={(e) => setNews((prev) => prev.map((x) => (x.id === n.id ? { ...x, is_published: e.target.checked } : x)))}
                      />
                      published
                    </label>
                    <button type="button" className="rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold" onClick={() => saveNews(n)}>
                      Сохранить
                    </button>
                  </div>
                  <textarea
                    className="min-h-24 rounded-xl bg-zinc-900/60 px-3 py-2 text-sm md:col-span-6"
                    value={n.body}
                    onChange={(e) => setNews((prev) => prev.map((x) => (x.id === n.id ? { ...x, body: e.target.value } : x)))}
                  />
                  <div className="text-xs text-zinc-400 md:col-span-6">
                    {n.published_at ? `Опубликовано: ${new Date(n.published_at).toLocaleString('ru-RU')}` : 'Не опубликовано'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
