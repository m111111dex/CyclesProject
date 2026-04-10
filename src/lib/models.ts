export type User = {
  id: string
  telegram_user_id: number
  username: string | null
  first_name: string | null
  last_name: string | null
  photo_url?: string | null
  is_admin: boolean
}

export type GenerationJob = {
  id: string
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled' | string
  prompt: string
  params: Record<string, unknown>
  result_files: string[]
  error_text: string | null
  created_at: string | null
}

export type NewsItem = {
  id: string
  title: string
  teaser: string
  body: string
  cover_path: string | null
  is_published?: boolean
  published_at: string | null
}
