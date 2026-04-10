import stars from '../../.figma/image/mnpcutca-8b0dth9.svg'
import plus from '../../.figma/image/mnpcutca-l0yo3ye.svg'

import { cn } from '@/lib/utils'

export default function BalancePill(props: {
  credits: number
  onClick?: () => void
  className?: string
  showPlus?: boolean
}) {
  const showPlus = props.showPlus ?? true
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={cn(
        'relative flex h-[22px] flex-col items-center justify-center',
        'rounded-[25px] border border-white/10 bg-white/5',
        'pl-[7px] pr-2 pt-1',
        'backdrop-blur-[33px]',
        props.className,
      )}
    >
      <div className="pointer-events-none absolute left-[21px] top-[-13px] h-[28px] w-[40px] rounded-full bg-[var(--accent)] opacity-[0.12] blur-[11px]" />
      <div className="flex w-full items-center justify-between gap-2">
        <img src={stars} alt="" className="h-3 w-3" />
        <div className="text-[10px] font-medium leading-[13px] text-white">{props.credits}</div>
        {showPlus ? <img src={plus} alt="" className="h-[15px] w-[15px]" /> : <div className="h-[15px] w-[15px]" />}
      </div>
      <div
        className="ml-2 mt-[3px] h-px w-[53px] opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(0,152,234,0) 0%, rgba(0,152,234,1) 50%, rgba(0,152,234,0) 100%)',
        }}
      />
    </button>
  )
}

