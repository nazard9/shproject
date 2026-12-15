import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'

/* Small floating-layer helpers for the WFO Pursuits page: overlays are portalled to <body> with fixed
   positioning so they are never clipped by the scrolling table or the details panel. */

/** Tracks an anchor element's viewport rect while `open` (updates on scroll / resize). */
export function useAnchorRect<T extends HTMLElement>(open: boolean) {
  const ref = useRef<T>(null)
  const [rect, setRect] = useState<DOMRect | null>(null)
  useLayoutEffect(() => {
    if (!open) return
    const update = () => ref.current && setRect(ref.current.getBoundingClientRect())
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => { window.removeEventListener('scroll', update, true); window.removeEventListener('resize', update) }
  }, [open])
  return { ref, rect: open ? rect : null }
}

/** Hover intent: opens on enter/focus, closes shortly after leave so the pointer can travel into the overlay. */
export function useHover(delay = 150) {
  const [open, setOpen] = useState(false)
  const timer = useRef<number>()
  const show = useCallback(() => { window.clearTimeout(timer.current); setOpen(true) }, [])
  const hide = useCallback(() => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setOpen(false), delay) }, [delay])
  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return { open, show, hide, setOpen }
}

/** Closes when clicking outside every given element, or on Escape. */
export function useOutside(open: boolean, close: () => void, refs: RefObject<HTMLElement>[]) {
  const latest = useRef({ close, refs })
  latest.current = { close, refs }
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!latest.current.refs.some((r) => r.current?.contains(e.target as Node))) latest.current.close()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && latest.current.close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])
}

export function Layer({ style, children, className = '', ...rest }: { style: CSSProperties; children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>) {
  return createPortal(<div {...rest} style={{ position: 'fixed', ...style }} className={`z-[60] ${className}`}>{children}</div>, document.body)
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

/** Dark tooltip with the full text of a truncated cell (client name hover). */
export function TruncatedText({ text, className = '' }: { text: string; className?: string }) {
  const { open, show, hide } = useHover(0)
  const { ref, rect } = useAnchorRect<HTMLSpanElement>(open)
  return (
    <>
      <span ref={ref} onMouseEnter={(e) => e.currentTarget.scrollWidth > e.currentTarget.clientWidth && show()} onMouseLeave={hide} className={`block truncate ${className}`}>{text}</span>
      {rect && (
        <Layer role="tooltip" style={{ left: clamp(rect.left, 8, window.innerWidth - 328), top: rect.bottom + 4, maxWidth: 320 }}
          className="pointer-events-none animate-fade-up rounded-[2px] bg-black px-2 py-1 text-caption text-white shadow-[0_2px_8px_rgba(0,0,0,0.2)]">
          {text}
        </Layer>
      )}
    </>
  )
}
