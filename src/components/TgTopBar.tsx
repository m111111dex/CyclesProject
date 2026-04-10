import closeIcon from '../../.figma/image/mnpcutc9-2vzpii9.svg'
import menuIcon from '../../.figma/image/mnpcutca-bousxkl.svg'
import dotsIcon from '../../.figma/image/mnpcutca-pe935bm.svg'

import { tgClose, tgHapticImpact } from '@/lib/telegram'

export default function TgTopBar() {
  return (
    <div className="relative px-4 pb-2 pt-[calc(10px+env(safe-area-inset-top))]">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            tgHapticImpact('light')
            tgClose()
          }}
          className="inline-flex items-center gap-1 rounded-full bg-[#413f4066] px-3 py-1 text-sm font-medium text-white backdrop-blur-[5px]"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center">
            <img src={closeIcon} alt="" className="h-6 w-[14px]" />
          </span>
          <span className="px-0.5 text-sm">Close</span>
        </button>
        <div className="inline-flex items-center gap-4 rounded-full bg-[#413f4066] px-3 py-1 backdrop-blur-[5px]">
          <span className="inline-flex h-6 w-6 items-center justify-center">
            <img src={menuIcon} alt="" className="h-6 w-[14px]" />
          </span>
          <span className="inline-flex h-6 w-6 items-center justify-center">
            <img src={dotsIcon} alt="" className="h-6 w-[14px]" />
          </span>
        </div>
      </div>
    </div>
  )
}
