import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import bannerImg from '../../.figma/image/mnpcutky-8ftg7tm.png'

import { apiFetch } from '@/lib/api'
import type { NewsItem } from '@/lib/models'
import { mediaUrl } from '@/lib/media'
import { tgHapticImpact, tgOpenTelegramLink } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

const tgNewsUrl = (import.meta.env.VITE_TELEGRAM_NEWS_CHANNEL as string | undefined) || 'https://t.me/'

export default function News() {
  const navigate = useNavigate()
  const token = useSessionStore((s) => s.token)
  const [items, setItems] = useState<NewsItem[]>([])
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
        const res = await apiFetch<NewsItem[]>('/api/news')
        if (!cancelled) setItems(res)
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
      <div className="overflow-hidden rounded-[14px] border border-white/10 bg-white/5">
        <div className="relative">
          <img src={bannerImg} alt="" className="h-[190px] w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black" />
          <div className="absolute bottom-4 left-4 right-4">
            <div className="text-[13px] font-bold text-white">Оставайтесь всегда в курсе новостей!</div>
            <div className="mt-1 text-[11px] text-white/60">Подпишитесь на наш телеграм канал с новостями.</div>
            <button
              type="button"
              className="mt-3 inline-flex h-[30px] items-center justify-center rounded-full bg-[var(--accent)] px-4 text-[11px] font-bold text-white active:scale-[0.99]"
              onClick={() => {
                tgHapticImpact('medium')
                tgOpenTelegramLink(tgNewsUrl)
              }}
            >
              Подписаться
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 text-[15px] font-semibold text-white">Последние новости</div>

      {loading ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">Загрузка…</div>
      ) : items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-[var(--muted)]">
          Пока нет опубликованных новостей.
        </div>
      ) : (
        <div className="mt-4 grid gap-3">
          {items.map((n) => (
            <div key={n.id} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="h-[72px] w-[148px] overflow-hidden rounded-xl bg-black">
                {n.cover_path ? <img src={mediaUrl(n.cover_path)} alt="" className="h-full w-full object-cover" /> : null}
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold leading-5 text-white">{n.title}</div>
                <div className="mt-1 text-[11px] leading-4 text-white/30">{n.teaser}</div>
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-full bg-white/10" />
                    <div className="text-[11px] text-white/70">Администратор</div>
                  </div>
                  <button
                    type="button"
                    className="rounded-full bg-[var(--accent)] px-4 py-2 text-[9px] font-bold text-white active:scale-[0.99]"
                    onClick={() => {
                      tgHapticImpact('light')
                      navigate(`/news/${n.id}`)
                    }}
                  >
                    Прочитать
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
