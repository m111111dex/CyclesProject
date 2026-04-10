import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'

import { apiFetch } from '@/lib/api'
import type { NewsItem } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { tgHapticImpact } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

export default function NewsItemPage() {
  const navigate = useNavigate()
  const { newsId } = useParams()
  const token = useSessionStore((s) => s.token)

  const [item, setItem] = useState<NewsItem | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token || !newsId) {
      setLoading(false)
      return
    }
    let cancelled = false
    setLoading(true)
    ;(async () => {
      try {
        const res = await apiFetch<NewsItem>(`/api/news/${newsId}`)
        if (!cancelled) setItem(res)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [newsId, token])

  if (loading) {
    return <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">Загрузка…</div>
  }

  if (!item) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="text-sm font-semibold text-white">Новость не найдена</div>
        <button
          type="button"
          className="mt-4 inline-flex rounded-xl bg-white/10 px-4 py-2 text-sm text-white"
          onClick={() => navigate('/news')}
        >
          Назад
        </button>
      </div>
    )
  }

  return (
    <div>
      <button
        type="button"
        className="mb-3 inline-flex rounded-xl bg-white/10 px-4 py-2 text-sm text-white"
        onClick={() => {
          tgHapticImpact('light')
          navigate(-1)
        }}
      >
        Назад
      </button>

      <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        {item.cover_path ? (
          <div className="h-[210px] w-full bg-black">
            <img src={mediaUrl(item.cover_path)} alt="" className="h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="p-4">
          <div className="text-lg font-semibold text-white">{item.title}</div>
          <div className="mt-2 text-sm leading-6 text-white/70 whitespace-pre-wrap">{item.body}</div>
        </div>
      </div>
    </div>
  )
}

