import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import chevron from '../assets/header/chevron.svg'
import bellRing from '../assets/header/bell-ring.svg'
import bell from '../assets/header/bell.svg'
import badgeBg from '../assets/header/badge-bg.svg'

/** Apps in the switcher (Figma 70:17553 "menu dropdown"). The current app is shown pressed. */
const apps = [
  { name: 'Solution Hub', to: '/my-work' },
  { name: 'Deal Review Platform', to: '/drp' },
  { name: 'Workforce Optimization', to: '/wfo' },
] as const

/** Figma: "Header" (70:17552) — 48px black bar: Logo. | app name + switcher · notifications · avatar. */
export function Header({ onMenu }: { onMenu: () => void }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const current = pathname.startsWith('/drp') ? apps[1] : pathname.startsWith('/wfo') ? apps[2] : apps[0]
  const wrap = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    window.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); window.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <header className="relative z-50 flex h-12 shrink-0 items-center justify-between bg-black pl-4 pr-4 text-white md:pl-6">
      <div className="flex items-center gap-4">
        <button className="-ml-1 rounded p-1 md:hidden hover:bg-white/10" onClick={onMenu} aria-label="Open navigation">
          <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5"><path d="M3 5h14M3 10h14M3 15h14" /></svg>
        </button>
        {/* Logo | Project name */}
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(current.to)} aria-label={`${current.name} home`} className="rounded-[2px] text-[20px] font-extrabold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">Logo<span className="text-[#86BC25]">.</span></button>
          <span aria-hidden className="h-4 w-px bg-gray-11" />
          <div ref={wrap} className="relative">
            <button onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
              className="flex items-center gap-1 rounded-[2px] text-[16px] font-bold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              {current.name}
              <img src={chevron} width={24} height={24} alt="" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
              <ul role="menu" aria-label="Switch application"
                className="absolute left-[calc(100%-46px)] top-full flex w-[240px] flex-col border border-outline-hover bg-white py-2 text-black shadow-[0_8px_16px_rgba(0,0,0,0.04)]">
                {apps.map((a) => {
                  const cls = 'flex h-10 w-full items-center gap-2 px-4 py-2 text-left text-[14px] leading-6'
                  const inner = <span className="min-w-0 flex-1 truncate">{a.name}</span>
                  return (
                    <li key={a.name} role="none">
                      <button role="menuitem" aria-current={a === current || undefined}
                        onClick={() => { setOpen(false); if (a !== current) navigate(a.to) }}
                        className={`${cls} ${a === current ? 'bg-blue-pressed' : 'bg-white hover:bg-outline-hover'}`}>{inner}</button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Right part */}
      <div className="flex h-12 items-center gap-2">
        <button className="relative size-8 rounded-full transition hover:bg-white/10" aria-label="Notifications, 3 unread">
          <img src={bellRing} width={32} height={32} alt="" className="absolute inset-0" />
          <img src={bell} width={24} height={24} alt="" className="absolute left-1 top-1" />
          <span aria-hidden className="absolute left-4 top-0 size-4">
            <img src={badgeBg} width={16} height={16} alt="" className="absolute inset-0" />
            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-semibold leading-4 text-white">3</span>
          </span>
        </button>
        <div className="flex h-12 items-center px-2">
          <button className="flex size-8 items-center justify-center bg-gray-11 text-[14px] font-semibold leading-6 transition hover:bg-gray-10" aria-label="Account">MO</button>
        </div>
      </div>
    </header>
  )
}
