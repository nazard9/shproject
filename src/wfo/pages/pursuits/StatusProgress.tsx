import { useId, type CSSProperties } from 'react'
import { ProgressSteps, stepsAt } from '../../../components/PursuitProgress'
import infoShape from '../../../assets/pursuit/info-shape.svg'
import { Layer, clamp, useAnchorRect, useHover } from './floating'

const tone = {
  blue: 'bg-blue-bg text-blue-a',
  green: 'bg-green-bg text-green-a',
  gray: 'bg-gray-bg text-gray-10',
}

/** Progress popover width: six 200px stage columns + 16px padding each side (Figma 77:34973). */
const POP_W = 1314

/**
 * Solution Hub status chip (TINY B10-16, 24px) with an info icon. Hovering the chip (or focusing the icon)
 * shows the pursuit Progress stepper — the shared <ProgressSteps> in a fixed popover, so it isn't clipped by
 * the scrolling table / narrow details panel. `placement="above"` reproduces Figma 77:34973, where the popover
 * sits above the flyout's chip, right-aligned to the page.
 */
export function StatusProgress({ label, stage, color = 'blue', placement = 'below' }: {
  label: string; stage: number; color?: keyof typeof tone; placement?: 'above' | 'below'
}) {
  const { open, show, hide } = useHover()
  const { ref, rect } = useAnchorRect<HTMLSpanElement>(open)
  const popId = useId()

  let style: CSSProperties | undefined
  if (rect) {
    const vw = document.documentElement.clientWidth
    const w = Math.min(POP_W, vw - 48)
    const left = placement === 'above' ? vw - 24 - w : clamp(rect.left + rect.width / 2 - w / 2, 24, vw - 24 - w)
    style = placement === 'above'
      ? { left, width: w, bottom: window.innerHeight - rect.top + 2 }
      : { left, width: w, top: rect.bottom + 6 }
  }

  return (
    <>
      <span ref={ref} onClick={(e) => e.stopPropagation()}
        className={`inline-flex h-6 shrink-0 cursor-default items-center gap-1 whitespace-nowrap px-2 text-tiny font-bold uppercase ${tone[color]}`}>
        {label}
        <button onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} onClick={show} aria-expanded={open} aria-controls={open ? popId : undefined} aria-label="Pursuit progress"
          className={`flex size-5 items-center justify-center rounded-full transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-current ${open ? 'bg-white' : 'hover:bg-white'}`}>
          <img src={infoShape} width={13.33} height={13.33} alt="" />
        </button>
      </span>
      {style && (
        <Layer id={popId} role="group" aria-label="Pursuit progress" style={style} onMouseEnter={show} onMouseLeave={hide}
          className="animate-fade-up overflow-x-auto rounded-lg border border-gray-2 bg-white p-4 shadow-[0_1px_4px_rgba(0,0,0,0.12)]">
          <ProgressSteps steps={stepsAt(stage)} />
        </Layer>
      )}
    </>
  )
}
