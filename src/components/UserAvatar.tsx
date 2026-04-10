import { useState } from 'react'

import { cn } from '@/lib/utils'
import { initials } from '@/lib/user'
import type { SessionUser } from '@/stores/session'

export default function UserAvatar(props: {
  user: SessionUser | null
  className?: string
  ringClassName?: string
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const src = props.user?.photo_url || null
  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt=""
        referrerPolicy="no-referrer"
        className={cn('rounded-full object-cover', props.className)}
        onError={() => setFailedSrc(src)}
      />
    )
  }
  return (
    <div
      className={cn(
        'inline-flex items-center justify-center rounded-full bg-[linear-gradient(135deg,#0098ea,#4f46e5)] text-white font-semibold',
        props.className,
      )}
    >
      {initials(props.user)}
    </div>
  )
}
