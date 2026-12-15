import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import infoShape from '../assets/pursuit/info-shape.svg'
import stageLink from '../assets/pursuit/stage-link.svg'

/* Figma "Pursuit Header" pattern (70:29912): status chip with an info icon in the pursuit title row.
   Hovering the icon opens the "Progress" popover (83:7079) with the pursuit's stage cards. */

export type StepState = 'done' | 'active' | 'empty'

/** The pursuit lifecycle shared by Solution Hub, Deal Review Platform and Workforce Optimization (Figma 70:29941). */
export const PURSUIT_STAGES = ['Ingested', 'Intake', 'Team Assignment', 'Solution Build', 'Commercial Review', 'Outcome'] as const
export const STAGE_OWNER = ['Jupiter', 'POC', 'WFO', 'Solution Team', 'Deal Review', 'Deal Review']

/** Where each stage's owner works: the card's link icon opens that app. */
const OWNER_LINK: Record<string, { to: string; app: string }> = {
  Jupiter: { to: '/pursuits', app: 'Solution Hub' },
  POC: { to: '/pursuits', app: 'Solution Hub' },
  'Solution Team': { to: '/pursuits', app: 'Solution Hub' },
  WFO: { to: '/wfo/pursuits', app: 'Workforce Optimization' },
  'Deal Review': { to: '/drp/pursuits', app: 'Deal Review Platform' },
}

export type Step = { label: string; meta: string; state: StepState; owner?: string }

/** Steps with every stage before `current` done (Oct, 28), `current` active (· Now), the rest not started. */
export function stepsAt(current: number): Step[] {
  return PURSUIT_STAGES.map((label, i) => ({
    label,
    owner: STAGE_OWNER[i],
    state: i < current ? 'done' : i === current ? 'active' : 'empty',
    meta: `${STAGE_OWNER[i]} · ${i < current ? 'Oct, 28' : i === current ? 'Now' : 'Not Started'}`,
  }))
}

export function StepDot({ state }: { state: StepState }) {
  if (state === 'done')
    return (
      <svg width={20} height={20} viewBox="0 0 20 20" fill="none" aria-hidden>
        <rect x="1" y="1" width="18" height="18" rx="9" fill="#43B02A" stroke="#43B02A" strokeWidth="2" />
        <path d="M10 3.33333C13.6819 3.33333 16.6667 6.3181 16.6667 10C16.6667 13.6819 13.6819 16.6667 10 16.6667C6.3181 16.6667 3.33333 13.6819 3.33333 10C3.33333 6.3181 6.3181 3.33333 10 3.33333ZM10 4.16667C6.77834 4.16667 4.16667 6.77834 4.16667 10C4.16667 13.2217 6.77834 15.8333 10 15.8333C13.2217 15.8333 15.8333 13.2217 15.8333 10C15.8333 6.77834 13.2217 4.16667 10 4.16667ZM9.15075 11.4782L12.607 7.63793C12.7609 7.46689 13.0244 7.45302 13.1954 7.60696C13.3474 7.7438 13.3753 7.96716 13.2715 8.13524L13.2264 8.1954L9.47637 12.3621C9.33442 12.5198 9.1007 12.5431 8.93196 12.4277L8.87204 12.378L7.20537 10.7113C7.04265 10.5486 7.04265 10.2848 7.20537 10.122C7.35001 9.9774 7.57453 9.96133 7.73692 10.0738L7.79463 10.122L9.15075 11.4782Z" fillRule="evenodd" clipRule="evenodd" fill="white" />
      </svg>
    )
  if (state === 'active')
    return (
      <svg width={20} height={20} viewBox="0 0 20 20" fill="none" aria-hidden>
        <rect x="1" y="1" width="18" height="18" rx="9" stroke="#007CB0" strokeWidth="2" />
        <circle cx="10" cy="10" r="6" fill="#007CB0" />
      </svg>
    )
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="9" stroke="#D0D0CE" strokeWidth="2" />
    </svg>
  )
}

/* Figma "Steps" (83:7096): Completed = Accessible Green Hovered fill + Green 4 border, Now = selected fill + Blue 4 border,
   Not started = white + Cool Gray 2 border. */
const card: Record<StepState, string> = {
  done: 'border-[#43B02A] bg-[#EEF6EC]',
  active: 'border-[#0076A8] bg-[#F0F9FD]',
  empty: 'border-gray-2 bg-white',
}
/** 16px connector: blue next to the current stage, green between completed ones, grey otherwise. */
const connector = (a: StepState, b: StepState) =>
  a === 'active' || b === 'active' ? 'bg-blue-a' : a === 'done' && b === 'done' ? 'bg-[#43B02A]' : 'bg-gray-2'

/** Stage stepper (Figma "Progress" 83:7079): 200px stage cards joined by 16px lines, each with a link to the owning app. */
export function ProgressSteps({ steps }: { steps: Step[] }) {
  return (
    <ol aria-label="Pursuit progress" className="flex items-center">
      {steps.map((s, i) => {
        const link = s.owner ? OWNER_LINK[s.owner] : undefined
        return (
          <li key={s.label} aria-current={s.state === 'active' ? 'step' : undefined} className="flex shrink-0 items-center">
            {i > 0 && <span aria-hidden className={`h-px w-4 ${connector(steps[i - 1].state, s.state)}`} />}
            <div className={`relative flex w-[200px] flex-col items-center gap-1 rounded border py-6 ${card[s.state]}`}>
              <StepDot state={s.state} />
              <div className="flex w-full flex-col items-center px-2 text-center">
                <span className="w-full truncate text-label font-semibold text-black">{s.label}</span>
                <span className="w-full truncate text-caption text-gray-10">
                  {s.meta}
                  <span className="sr-only"> — {s.state === 'done' ? 'completed' : s.state === 'active' ? 'in progress' : 'not started'}</span>
                </span>
              </div>
              {link && (
                <Link to={link.to} aria-label={`Open ${s.label} in ${link.app}`} title={`Open in ${link.app}`}
                  className="absolute right-[9px] top-[7px] flex size-6 items-center justify-center rounded-full transition-colors hover:bg-black/5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-blue-a">
                  <img src={stageLink} width={24} height={24} alt="" />
                </Link>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

const tone = {
  blue: 'bg-blue-bg text-blue-a',
  green: 'bg-green-bg text-green-a',
  gray: 'bg-gray-bg text-gray-10',
}

/**
 * Status chip (TINY B10-16 uppercase, 24px) with an info icon. Hovering the info icon (or focusing it
 * with the keyboard) shows the Progress popover; it stays open while the pointer is over the popover.
 * The popover is positioned against the nearest positioned ancestor (the pursuit header bar):
 * 76px in from the left, just under the header, like the Figma "After click on Status-Info" frame.
 */
export function StatusWithProgress({ label, steps, color = 'blue' }: { label: string; steps: Step[]; color?: keyof typeof tone }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const hideTimer = useRef<number>()
  const popId = useId()

  const show = () => { window.clearTimeout(hideTimer.current); setOpen(true) }
  // Short delay so the pointer can travel from the chip down into the popover without it closing.
  const hide = () => { window.clearTimeout(hideTimer.current); hideTimer.current = window.setTimeout(() => setOpen(false), 150) }
  useEffect(() => () => window.clearTimeout(hideTimer.current), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <span
        className={`inline-flex h-6 shrink-0 cursor-default items-center gap-1 px-2 text-tiny font-bold uppercase ${tone[color]}`}>
        {label}
        <button ref={btn} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} onClick={show} aria-expanded={open} aria-controls={open ? popId : undefined} aria-label="Pursuit progress"
          className={`flex size-5 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-current ${open ? 'bg-white' : 'hover:bg-white'}`}>
          <img src={infoShape} width={13.33} height={13.33} alt="" />
        </button>
      </span>
      {open && (
        <div id={popId} role="group" aria-label="Pursuit progress" onMouseEnter={show} onMouseLeave={hide}
          className="absolute left-4 top-[calc(100%-8px)] z-40 w-max max-w-[calc(100%-32px)] animate-fade-up overflow-x-auto rounded-lg border border-gray-2 bg-white p-4 shadow-[0_1px_4px_rgba(0,0,0,0.12)] md:left-9 md:max-w-[calc(100%-72px)]">
          <ProgressSteps steps={steps} />
        </div>
      )}
    </>
  )
}
