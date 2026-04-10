import { NavLink } from 'react-router-dom'

import houseSvg from '../../.figma/image/mnpcutca-uxmmfsr.svg?raw'
import rocketSvg from '../../.figma/image/mnpcus6y-zdgol8u.svg?raw'
import profileSvg from '../../.figma/image/mnpcutca-h8s2wxa.svg?raw'
import inventorySvg from '../../.figma/image/mnpcutkv-2iqzjww.svg?raw'

import { cn } from '@/lib/utils'
import InlineSvg from '@/components/InlineSvg'

function TabItem(props: { to: string; label: string; iconSvg: string; badge?: boolean }) {
  return (
    <NavLink
      to={props.to}
      className={({ isActive }) =>
        cn(
          'relative flex flex-1 flex-col items-center justify-center',
          'max-w-[90px]',
          'pt-2 pb-1',
          'gap-1',
          'text-xs font-semibold',
          isActive ? 'text-[var(--accent)]' : 'text-[#696969]',
        )
      }
    >
      <div className="relative">
        <InlineSvg svg={props.iconSvg} className="h-7 w-7" />
        {props.badge ? <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[var(--danger)]" /> : null}
      </div>
      <span>{props.label}</span>
    </NavLink>
  )
}

export default function TgTabBar() {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20">
      <div className="mx-auto w-full max-w-[393px]">
        <div className="relative h-[116px] overflow-hidden">
          <div className="absolute inset-x-0 bottom-0 h-[104px] rounded-t-[35px] border-t border-white/10 bg-[rgba(16,16,16,0.77)] backdrop-blur-[44px]" />
          <div className="absolute left-[39px] top-[59px] h-[163px] w-[315px] rounded-full bg-[#d9d9d9] opacity-[0.12] blur-[39px]" />
          <div className="absolute left-4 top-[23px] flex h-[63px] w-[min(360px,calc(100%-32px))] items-center justify-between">
            <TabItem to="/" label="Главная" iconSvg={houseSvg} />
            <TabItem to="/news" label="Новости" iconSvg={rocketSvg} />
            <TabItem to="/history" label="История" iconSvg={inventorySvg} badge />
            <TabItem to="/profile" label="Профиль" iconSvg={profileSvg} />
          </div>
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </div>
    </div>
  )
}
