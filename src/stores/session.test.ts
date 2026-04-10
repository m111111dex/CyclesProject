import { describe, expect, it, beforeEach } from 'vitest'

import { useSessionStore } from '@/stores/session'

describe('session store', () => {
  beforeEach(() => {
    localStorage.clear()
    useSessionStore.getState().clear()
  })

  it('persists session to localStorage', () => {
    useSessionStore.getState().setSession({
      token: 't',
      user: {
        id: 'u',
        telegram_user_id: 1,
        username: null,
        first_name: null,
        last_name: null,
        is_admin: false,
      },
      credits: 10,
    })

    const raw = localStorage.getItem('cycles.session')
    expect(raw).toContain('"token"')
    expect(useSessionStore.getState().credits).toBe(10)
  })
})

