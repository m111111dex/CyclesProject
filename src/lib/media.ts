import { apiBaseUrl } from '@/lib/api'

export function mediaUrl(path: string): string {
  const clean = path.startsWith('/') ? path.slice(1) : path
  return `${apiBaseUrl}/media/${clean}`
}

