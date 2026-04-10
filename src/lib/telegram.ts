import WebApp from '@twa-dev/sdk'

let backButtonCb: (() => void) | null = null
let mainButtonCb: (() => void) | null = null

export function getTelegramWebApp() {
  return WebApp
}

export function tgReady() {
  try {
    WebApp.ready()
    WebApp.expand()
  } catch {
    return
  }
}

export function tgClose() {
  try {
    WebApp.close()
  } catch {
    return
  }
}

export function tgOpenTelegramLink(url: string) {
  try {
    WebApp.openTelegramLink(url)
  } catch {
    try {
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      return
    }
  }
}

export function tgOpenLink(url: string) {
  try {
    WebApp.openLink(url)
  } catch {
    try {
      window.open(url, '_blank', 'noopener,noreferrer')
    } catch {
      return
    }
  }
}

export function tgSetMainButton(opts: {
  visible: boolean
  text?: string
  enabled?: boolean
  onClick?: () => void
  showProgress?: boolean
}) {
  try {
    if (typeof opts.text === 'string') WebApp.MainButton.setText(opts.text)
    if (typeof opts.enabled === 'boolean') WebApp.MainButton.setParams({ is_active: opts.enabled })
    if (opts.showProgress) WebApp.MainButton.showProgress(false)
    else WebApp.MainButton.hideProgress()

    if (mainButtonCb) {
      WebApp.MainButton.offClick(mainButtonCb)
      mainButtonCb = null
    }
    if (opts.onClick) {
      mainButtonCb = opts.onClick
      WebApp.MainButton.onClick(opts.onClick)
    }

    if (opts.visible) WebApp.MainButton.show()
    else WebApp.MainButton.hide()
  } catch {
    return
  }
}

export function tgHapticImpact(style: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft' = 'medium') {
  try {
    WebApp.HapticFeedback.impactOccurred(style)
  } catch {
    return
  }
}

export function tgSetBackButton(visible: boolean, onClick?: () => void) {
  try {
    if (visible) WebApp.BackButton.show()
    else WebApp.BackButton.hide()

    if (backButtonCb) {
      WebApp.BackButton.offClick(backButtonCb)
      backButtonCb = null
    }
    if (visible && onClick) {
      backButtonCb = onClick
      WebApp.BackButton.onClick(onClick)
    }
  } catch {
    return
  }
}

export type TgTheme = 'light' | 'dark'

export function getTgTheme(): TgTheme {
  try {
    const isDark = WebApp.colorScheme === 'dark'
    return isDark ? 'dark' : 'light'
  } catch {
    return 'dark'
  }
}

export function getInitData(): string {
  try {
    return WebApp.initData || ''
  } catch {
    return ''
  }
}

export type TgInitUser = {
  id: number
  username?: string
  first_name?: string
  last_name?: string
  photo_url?: string
  photoUrl?: string
}

function normalizePhotoUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('http://')) return `https://${trimmed.slice('http://'.length)}`
  return trimmed
}

function parseUserFromInitData(raw: string): TgInitUser | null {
  try {
    if (!raw) return null
    const params = new URLSearchParams(raw)
    const userRaw = params.get('user')
    if (!userRaw) return null
    const parsed = JSON.parse(userRaw) as {
      id?: number
      username?: string
      first_name?: string
      last_name?: string
      photo_url?: string
    }
    if (!parsed.id) return null
    return {
      id: Number(parsed.id),
      username: parsed.username,
      first_name: parsed.first_name,
      last_name: parsed.last_name,
      photo_url: normalizePhotoUrl(parsed.photo_url ?? (parsed as { photoUrl?: string }).photoUrl),
    }
  } catch {
    return null
  }
}

export function getInitDataUser(): TgInitUser | null {
  try {
    const user = WebApp.initDataUnsafe?.user
    if (user && user.id) {
      return {
        id: Number(user.id),
        username: user.username,
        first_name: user.first_name,
        last_name: user.last_name,
        photo_url: normalizePhotoUrl((user as { photo_url?: string; photoUrl?: string }).photo_url ?? (user as { photo_url?: string; photoUrl?: string }).photoUrl),
      }
    }
    return parseUserFromInitData(WebApp.initData || '')
  } catch {
    return parseUserFromInitData(getInitData())
  }
}

