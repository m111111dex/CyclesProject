import { useSessionStore } from '@/stores/session'

const baseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000'

export const apiBaseUrl = baseUrl

export type ApiError = {
  status: number
  message: string
}

async function readError(res: Response): Promise<ApiError> {
  const status = res.status
  try {
    const data = (await res.json()) as { detail?: string }
    return { status, message: data?.detail || res.statusText }
  } catch {
    return { status, message: res.statusText }
  }
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = useSessionStore.getState().token
  const headers = new Headers(init?.headers || {})
  headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const res = await fetch(`${baseUrl}${path}`, { ...init, headers })
  if (!res.ok) throw await readError(res)
  return (await res.json()) as T
}

