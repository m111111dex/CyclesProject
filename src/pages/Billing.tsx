import { useEffect, useMemo, useState } from 'react'

import { apiFetch } from '@/lib/api'
import { tgHapticImpact, tgOpenLink } from '@/lib/telegram'
import { useSessionStore } from '@/stores/session'

type Package = {
  id: string
  title: string
  price_usd: number
  credits: number
  is_active: boolean
  sort_order: number
}

function errorMessage(e: unknown, fallback: string): string {
  if (typeof e === 'object' && e && 'message' in e) {
    const msg = (e as { message?: unknown }).message
    if (typeof msg === 'string' && msg) return msg
  }
  return fallback
}

export default function Billing() {
  const credits = useSessionStore((s) => s.credits)
  const [packages, setPackages] = useState<Package[]>([])
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const sorted = useMemo(() => {
    return [...packages].sort((a, b) => (a.sort_order - b.sort_order) || a.title.localeCompare(b.title))
  }, [packages])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await apiFetch<Package[]>('/api/billing/packages')
        if (!cancelled) setPackages(res)
      } catch (e) {
        if (!cancelled) setError(errorMessage(e, 'Ошибка загрузки пакетов'))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  async function buy(pkg: Package) {
    tgHapticImpact()
    setError(null)
    setBusyId(pkg.id)
    try {
      const res = await apiFetch<{ invoice_id: string; pay_url: string }>('/api/billing/invoice', {
        method: 'POST',
        body: JSON.stringify({ package_id: pkg.id }),
      })
      tgOpenLink(res.pay_url)
    } catch (e) {
      setError(errorMessage(e, 'Ошибка создания инвойса'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-50">
      <div className="mx-auto w-full max-w-md px-4 pb-24 pt-6">
        <div className="flex items-center justify-between">
          <h1 className="text-base font-semibold">Тарифы и оплата</h1>
          <div className="rounded-full bg-zinc-800/60 px-3 py-1 text-xs text-zinc-100">
            Кредиты: {credits}
          </div>
        </div>

        <p className="mt-2 text-sm text-zinc-400">
          Выбери пакет — я создам инвойс в CryptoBot на нужную сумму.
        </p>

        {error ? <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm">{error}</div> : null}

        <div className="mt-4 grid gap-3">
          {sorted.map((p) => (
            <div key={p.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-sm font-semibold">{p.title}</div>
                  <div className="mt-1 text-xs text-zinc-400">{p.credits} кредитов</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">${Number(p.price_usd).toFixed(2)}</div>
                </div>
              </div>

              <button
                type="button"
                className="mt-3 w-full rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                disabled={busyId === p.id}
                onClick={() => buy(p)}
              >
                {busyId === p.id ? 'Создаём счёт…' : 'Купить'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
