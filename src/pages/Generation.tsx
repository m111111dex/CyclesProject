import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { apiFetch } from '@/lib/api'
import type { GenerationJob } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { tgHapticImpact } from '@/lib/telegram'
import { cn } from '@/lib/utils'
import { useSessionStore } from '@/stores/session'

type CreateGenerationResponse = {
  job: GenerationJob
  credits: number
}

function statusLabel(status: string): string {
  if (status === 'queued') return 'В очереди'
  if (status === 'running') return 'Рендер'
  if (status === 'succeeded') return 'Готово'
  if (status === 'failed') return 'Ошибка'
  if (status === 'canceled') return 'Отменено'
  return status
}

function errorMessage(e: unknown, fallback: string): string {
  if (e instanceof Error && e.message) return e.message
  if (typeof e === 'object' && e && 'message' in e) {
    const msg = (e as { message?: unknown }).message
    if (typeof msg === 'string' && msg) return msg
  }
  return fallback
}

export default function Generation() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = useSessionStore((s) => s.token)
  const credits = useSessionStore((s) => s.credits)
  const setCredits = useSessionStore((s) => s.setCredits)

  const [prompt, setPrompt] = useState(() => searchParams.get('prompt') || '')
  const [busy, setBusy] = useState(false)
  const [job, setJob] = useState<GenerationJob | null>(null)
  const [error, setError] = useState<string | null>(null)

  const pollRef = useRef<number | null>(null)

  const canSubmit = Boolean(prompt.trim()) && credits > 0 && !busy
  const images = useMemo(() => (job?.result_files || []).map(mediaUrl), [job?.result_files])

  useEffect(() => {
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current)
    }
  }, [])

  function startPolling(jobId: string) {
    if (pollRef.current) window.clearInterval(pollRef.current)
    pollRef.current = window.setInterval(async () => {
      try {
        const updated = await apiFetch<GenerationJob>(`/api/generations/${jobId}`)
        setJob(updated)
        if (updated.status === 'succeeded' || updated.status === 'failed' || updated.status === 'canceled') {
          if (pollRef.current) window.clearInterval(pollRef.current)
          pollRef.current = null
        }
      } catch {
        return
      }
    }, 1200)
  }

  async function submit() {
    if (!token) {
      setError('Открой Mini App внутри Telegram, чтобы авторизоваться.')
      return
    }
    if (!canSubmit) return

    tgHapticImpact('medium')
    setBusy(true)
    setError(null)
    setJob(null)
    try {
      const res = await apiFetch<CreateGenerationResponse>('/api/generations', {
        method: 'POST',
        body: JSON.stringify({ prompt: prompt.trim(), params: {} }),
      })
      setCredits(Number(res.credits || 0))
      setJob(res.job)
      startPolling(res.job.id)
    } catch (e) {
      setError(errorMessage(e, 'Ошибка запуска генерации'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="text-sm font-semibold text-white">Детальное описание того, что вы хотите видеть на аватарке</div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={5}
          className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-black/30 p-3 text-sm text-white placeholder:text-white/25 outline-none"
          placeholder="Например: Обезьяны держат сигареты в руках…"
        />

        <div className="mt-3 flex items-center justify-between">
          <div className="text-xs text-white/50">Кредиты: {credits}</div>
          <button
            type="button"
            className={cn(
              'rounded-full bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-white transition active:scale-[0.99]',
              !canSubmit ? 'opacity-60' : '',
            )}
            disabled={!canSubmit}
            onClick={submit}
          >
            {busy ? 'Запускаем…' : 'Сгенерировать'}
          </button>
        </div>
        {error ? <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</div> : null}
      </div>

      {job ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-white/50">Статус</div>
              <div className="text-sm font-semibold text-white">{statusLabel(job.status)}</div>
            </div>
            <button
              type="button"
              className="rounded-xl bg-white/10 px-4 py-2 text-sm text-white"
              onClick={() => navigate(`/history/${job.id}`)}
            >
              Детали
            </button>
          </div>
          {job.error_text ? <div className="mt-3 text-sm text-red-200">{job.error_text}</div> : null}
          {images.length ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {images.map((src) => (
                <button
                  key={src}
                  type="button"
                  className="overflow-hidden rounded-2xl border border-white/10 bg-black active:scale-[0.99]"
                  onClick={() => window.open(src, '_blank', 'noopener,noreferrer')}
                >
                  <img src={src} alt="" className="h-[150px] w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
