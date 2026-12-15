import { useEffect, useRef, type ReactNode } from 'react'
import { IconChevronDown } from '../../components/Icons'

/** Closes a popover when clicking outside of it or pressing Escape. */
export function useDismiss<T extends HTMLElement = HTMLDivElement>(open: boolean, close: () => void) {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open, close])
  return ref
}

/** Figma "input" — 32px, Cool Gray 6 border */
export const inputCls = 'h-8 w-full border border-gray-6 bg-white px-[7px] text-body outline-none transition-colors placeholder:text-gray-6 focus:border-blue-a'

/** Figma "dropdown": label + 32px select with chevron */
export function SelectField({ label, value, options, onChange, id }: { label: string; value: string; options: string[]; onChange: (v: string) => void; id: string }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[14px] font-semibold leading-6">{label}</label>
      <span className="relative block">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} cursor-pointer appearance-none pr-[35px]`}>
          {options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <IconChevronDown className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2 text-gray-6" />
      </span>
    </div>
  )
}

/** Buttons used across the Pursuits page (Figma "button" / "primary button", 32px) */
export const btnOutline = 'flex h-8 items-center justify-center rounded-[2px] border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-a hover:text-white disabled:cursor-default disabled:border-gray-6 disabled:bg-transparent disabled:text-gray-6'
export const btnPrimary = 'flex h-8 items-center justify-center rounded-[2px] bg-blue-a px-4 text-btn-md font-semibold uppercase text-white transition-colors hover:bg-[#006a96] active:bg-[#005f87] disabled:cursor-default disabled:bg-gray-6'

export const Counter = ({ children }: { children: ReactNode }) => (
  <span className="flex h-6 min-w-6 items-center justify-center rounded-[2px] bg-blue-pressed px-1 text-btn font-semibold text-black">{children}</span>
)
