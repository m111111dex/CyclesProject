import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import bg from '../../.figma/image/mnpcuqo2-ctopfay.png'

import { tgHapticImpact, tgReady } from '@/lib/telegram'
import TgTopBar from '@/components/TgTopBar'

const storageKey = 'cycles.onboardingSeen'

export default function Welcome() {
  const navigate = useNavigate()

  useEffect(() => {
    tgReady()
  }, [])

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-white">
      <div className="mx-auto min-h-[100dvh] w-full max-w-[393px]">
        <div className="relative min-h-[100dvh] w-full overflow-hidden pb-[calc(24px+env(safe-area-inset-bottom))]">
          <div className="pointer-events-none absolute left-[82px] top-[-35px] h-[135px] w-[229px] rounded-[68px] bg-[#d9d9d9] opacity-[0.15] blur-[75px]" />
          <img
            src={bg}
            alt=""
            className="absolute inset-0 h-full w-full rotate-180 object-cover"
          />
          <div
            className="absolute inset-0 rotate-180"
            style={{
              backgroundImage: 'linear-gradient(2.64deg, rgba(0,0,0,0) 52.66%, #000000 98.96%)',
            }}
          />

          <div className="relative">
            <TgTopBar />
          </div>

          <div className="relative z-10 flex min-h-[calc(100dvh-56px)] flex-col justify-end px-4 pb-[calc(28px+env(safe-area-inset-bottom))] pt-6">
            <h1 className="w-full max-w-[293px] text-[42px] font-semibold leading-[40px] sm:text-[50px] sm:leading-[48px]">
              Добро
              <br />
              пожаловать.
            </h1>
            <p className="mt-4 w-full max-w-[351px] text-[15px] leading-[18px] text-[#8d8d8d] sm:text-[16px] sm:leading-[17px]">
              Тестовый текст для подзаголовка
              <br />в приветственном сообщении
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="h-[6px] w-[34px] rounded-[18px] bg-[var(--accent)]" />
              <div className="h-[6px] w-[6px] rounded-full bg-[#ffffff47]" />
              <div className="h-[6px] w-[6px] rounded-full bg-[#ffffff47]" />
              <div className="h-[6px] w-[6px] rounded-full bg-[#ffffff47]" />
            </div>
            <div className="mt-6">
              <button
                type="button"
                className="flex h-[53px] w-full items-center justify-center rounded-[19px] bg-[var(--accent)] text-[20px] leading-[14px] text-white active:scale-[0.99]"
                onClick={() => {
                  tgHapticImpact('medium')
                  try {
                    localStorage.setItem(storageKey, '1')
                  } catch {
                    return
                  }
                  navigate('/', { replace: true })
                }}
              >
                Продолжить
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
