import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Download, RotateCcw, Wallet } from 'lucide-react'

import { apiFetch } from '@/lib/api'
import type { GenerationJob } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { tgHapticImpact } from '@/lib/telegram'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/stores/session'

function formatRuDate(value: string | null): string {
  if (!value) return '—'
  const d = new Date(value)
  const day = d.toLocaleString('ru-RU', { day: '2-digit' })
  const month = d.toLocaleString('ru-RU', { month: 'long' })
  const year = d.toLocaleString('ru-RU', { year: 'numeric' })
  const time = d.toLocaleString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  const m = month.charAt(0).toUpperCase() + month.slice(1)
  return `${day} ${m} ${year} в ${time}`
}

function errorMessage(e: unknown, fallback: string): string {
  if (e instanceof Error && e.message) return e.message
  if (typeof e === 'object' && e && 'message' in e) {
    const msg = (e as { message?: unknown }).message
    if (typeof msg === 'string' && msg) return msg
  }
  return fallback
}

export default function HistoryJob() {
  const navigate = useNavigate()
  const { jobId } = useParams()
  const token = useSessionStore((s) => s.token)

  const [job, setJob] = useState<GenerationJob | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!token || !jobId) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    setError(null)
    ;(async () => {
      try {
        const res = await apiFetch<GenerationJob>(`/api/generations/${jobId}`)
        if (!cancelled) setJob(res)
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, 'Ошибка загрузки'))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [jobId, token])

  const cover = useMemo(() => {
    const first = job?.result_files?.[0]
    return first ? mediaUrl(first) : null
  }, [job?.result_files])

  if (loading) {
    return <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">Загрузка…</div>
  }

  if (error || !job) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="text-sm font-semibold text-white">Не удалось загрузить</div>
        <div className="mt-1 text-sm text-white/60">{error || 'Задача не найдена.'}</div>
        <button
          type="button"
          className="mt-4 inline-flex rounded-xl bg-white/10 px-4 py-2 text-sm text-white"
          onClick={() => navigate('/history')}
        >
          Назад
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="h-[210px] w-full bg-black">
          {cover ? <img src={cover} alt="" className="h-full w-full object-cover" /> : null}
        </div>
        <div className="p-4">
          <div className="text-[11px] font-semibold leading-4 text-white">Запрос: {job.prompt}</div>
          <div className="mt-3 text-[8px] font-medium text-white/80">Дата генерации:</div>
          <div className="mt-1 text-[11px] text-white/80">{formatRuDate(job.created_at)}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            <span
              className={cn(
                'rounded-full px-3 py-1 text-[11px] font-semibold',
                job.status === 'succeeded'
                  ? 'bg-emerald-500/20 text-emerald-200'
                  : job.status === 'failed'
                    ? 'bg-red-500/20 text-red-200'
                    : job.status === 'running'
                      ? 'bg-sky-500/20 text-sky-200'
                      : 'bg-white/10 text-white/70',
              )}
            >
              {job.status}
            </span>
          </div>
          {job.error_text ? <div className="mt-3 text-xs text-red-200">{job.error_text}</div> : null}
        </div>
      </div>

      {job.result_files?.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {job.result_files.map((f) => (
            <button
              key={f}
              type="button"
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-black active:scale-[0.99]"
              onClick={() => {
                tgHapticImpact('light')
                window.open(mediaUrl(f), '_blank', 'noopener,noreferrer')
              }}
            >
              <img src={mediaUrl(f)} alt="" className="h-[150px] w-full object-cover" />
              <div className="absolute right-2 top-2 rounded-full bg-black/60 p-2 text-white">
                <Download className="h-4 w-4" />
              </div>
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-4 grid gap-3">
        <button
          type="button"
          className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left active:scale-[0.99]"
          onClick={() => {
            tgHapticImpact('light')
            navigate(`/generation?prompt=${encodeURIComponent(job.prompt)}`)
          }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div className="text-sm text-white">Повторить генерацию</div>
          </div>
          <div className="text-xs text-white/40">→</div>
        </button>
        <button
          type="button"
          className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left active:scale-[0.99]"
          onClick={() => {
            tgHapticImpact('light')
            navigate('/billing')
          }}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div className="text-sm text-white">Пополнить кредиты</div>
          </div>
          <div className="text-xs text-white/40">→</div>
        </button>
      </div>
    </div>
  )
}
