import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'

import thumbFallback from '../../.figma/image/mnpcus72-88yho66.png'

import { apiFetch } from '@/lib/api'
import type { GenerationJob } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { tgHapticImpact } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

function normalize(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim()
}

export default function History() {
  const navigate = useNavigate()
  const token = useSessionStore((s) => s.token)
  const user = useSessionStore((s) => s.user)
  const [query, setQuery] = useState('')
  const [jobs, setJobs] = useState<GenerationJob[]>([])
  const [loading, setLoading] = useState(true)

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

  const filtered = useMemo(() => {
    const q = normalize(query)
    if (!q) return jobs
    return jobs.filter((j) => normalize(j.prompt).includes(q))
  }, [jobs, query])

  return (
    <div>
      <div className="relative">
        <div className="absolute -left-4 -right-4 top-0 h-14 rounded-[18px] bg-white/5 blur-2xl" />
        <div className="relative flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по ключевым словам"
            className="w-full bg-transparent text-sm text-white/80 placeholder:text-white/25 outline-none"
          />
          <Search className="h-5 w-5 text-white/40" />
        </div>
      </div>

      <div className="mt-5 text-[15px] font-semibold text-white">История генераций</div>

      {loading ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">Загрузка…</div>
      ) : filtered.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">
          Ничего не найдено.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {filtered.map((j) => (
            <button
              key={j.id}
              type="button"
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/5 text-left active:scale-[0.99]"
              onClick={() => {
                tgHapticImpact('light')
                navigate(`/history/${j.id}`)
              }}
            >
              <div className="h-[120px] w-full bg-black">
                <img
                  src={j.result_files?.[0] ? mediaUrl(j.result_files[0]) : thumbFallback}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3">
                <div className="text-[11px] font-semibold leading-4 text-white">Запрос: {j.prompt}</div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="text-[9px] text-white/60">Для студии: @{user?.username || 'StudioName'}</div>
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

