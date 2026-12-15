import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { NavLink } from 'react-router-dom'
import selectChevron from './assets/select-chevron.svg'

/* Shared building blocks for the Deal Review Platform (Figma section 70:22197).
   Pages compose these so every DRP screen shares the same chrome. */

/** Icon from a single-colour SVG asset, painted with currentColor via CSS mask (keeps the asset untouched). */
export function MaskIcon({ src, size = 24, className = '' }: { src: string; size?: number; className?: string }) {
  return (
    <span aria-hidden className={`inline-block shrink-0 bg-current ${className}`}
      style={{ width: size, height: size, WebkitMask: `url("${src}") center / contain no-repeat`, mask: `url("${src}") center / contain no-repeat` }} />
  )
}

/** Figma "Subheader" (64px): page title (SB20-24) + optional caption, optional left back button and right actions. */
export function DrpPageHeader({ title, subtitle, before, after, actions }: { title: ReactNode; subtitle?: ReactNode; before?: ReactNode; after?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex min-h-16 shrink-0 items-center gap-4 border-b border-gray-2 bg-white px-4 py-2">
      {before}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-header font-semibold">{title}</h1>
          {after}
        </div>
        {subtitle && <p className="truncate text-caption text-gray-10">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-4">{actions}</div>}
    </div>
  )
}

export type DrpTab = { key: string; label: string; to: string }

/** Figma "tabs / medium / green": 48px, SB14-24, selected = black + 4px #86BC25 underline, default = gray-9. */
export function DrpTabs({ tabs, label }: { tabs: DrpTab[]; label: string }) {
  return (
    <nav aria-label={label} className="flex h-12 shrink-0 items-center overflow-x-auto border-b border-gray-2 bg-white">
      {tabs.map((t) => (
        <NavLink key={t.key} to={t.to} replace
          className={({ isActive }) => `flex h-12 shrink-0 items-center whitespace-nowrap px-4 text-body font-semibold transition-colors ${isActive
            ? 'text-black shadow-[inset_0_-4px_0_#86BC25]'
            : 'text-gray-9 hover:text-black hover:shadow-[inset_0_-4px_0_#D0D0CE]'}`}>
          {t.label}
        </NavLink>
      ))}
    </nav>
  )
}

/** Large white container with a 48px subheader (title + controls), radius 8 — Figma "Heatmap" wrapper. */
export function DrpSection({ title, controls, children, className = '' }: { title: ReactNode; controls?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col rounded-lg border border-gray-2 bg-white ${className}`}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-gray-2 px-4 py-2">
        <h2 className="text-subtitle font-semibold">{title}</h2>
        {controls && <div className="flex flex-wrap items-center gap-4">{controls}</div>}
      </div>
      {children}
    </section>
  )
}

/** Figma "Card": white, radius 4, 16px padding, title SB14-24 + caption R12-16. */
export function DrpCard({ title, description, actions, children, className = '' }: { title?: ReactNode; description?: ReactNode; actions?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col gap-4 overflow-hidden rounded border border-gray-2 bg-white p-4 ${className}`}>
      {(title || actions) && (
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            {title && <h3 className="text-body font-semibold">{title}</h3>}
            {description && <p className="text-caption text-gray-10">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </div>
  )
}

/** Figma "text field" dropdown: 32px, border Cool Gray 6, chevron right. Native select for accessibility. */
/** Dropdown (single select): 32px field, Cool Gray 6 border → Accessible Blue + flipped chevron while open;
 *  white menu with 40px options, the selected one on Accessible Blue Pressed. Keyboard: ↑↓ Home End Enter Esc, type-ahead. */
export function DrpSelect({ value, options, onChange, label, width = 200 }: { value: string; options: string[]; onChange: (v: string) => void; label: string; width?: number }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const id = useId()
  const selected = Math.max(0, options.indexOf(value))

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])
  // Keep the active option visible by scrolling the menu itself only (scrollIntoView would also scroll the page).
  useEffect(() => {
    const ul = list.current, li = ul?.children[active] as HTMLElement | undefined
    if (!open || !ul || !li) return
    if (li.offsetTop < ul.scrollTop) ul.scrollTop = li.offsetTop
    else if (li.offsetTop + li.offsetHeight > ul.scrollTop + ul.clientHeight) ul.scrollTop = li.offsetTop + li.offsetHeight - ul.clientHeight
  }, [open, active])

  const openAt = (i: number) => { setActive(i); setOpen(true) }
  const pick = (i: number) => { onChange(options[i]); setOpen(false) }
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = options.length - 1
    const keys: Record<string, () => void> = {
      ArrowDown: () => (open ? setActive((a) => Math.min(last, a + 1)) : openAt(selected)),
      ArrowUp: () => (open ? setActive((a) => Math.max(0, a - 1)) : openAt(selected)),
      Home: () => open && setActive(0),
      End: () => open && setActive(last),
      Enter: () => (open ? pick(active) : openAt(selected)),
      ' ': () => (open ? pick(active) : openAt(selected)),
      Escape: () => setOpen(false),
      Tab: () => setOpen(false),
    }
    if (keys[e.key]) { if (e.key !== 'Tab') e.preventDefault(); keys[e.key](); return }
    if (e.key.length === 1) {
      const i = options.findIndex((o) => o.toLowerCase().startsWith(e.key.toLowerCase()))
      if (i >= 0) (open ? setActive(i) : onChange(options[i]))
    }
  }

  return (
    <div ref={root} className="relative h-8 shrink-0" style={{ width }}>
      <button type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={id}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : openAt(selected))} onKeyDown={onKey}
        className={`flex h-8 w-full items-center border bg-white pl-[7px] pr-[3px] text-left text-body text-black outline-none transition-colors ${open ? 'border-blue-a' : 'border-gray-6 hover:border-gray-9 focus-visible:border-blue-a'}`}>
        <span className="min-w-0 flex-1 truncate">{value}</span>
        <MaskIcon src={selectChevron} className={`transition-transform duration-150 ${open ? 'rotate-180 text-blue-a' : 'text-gray-6'}`} />
      </button>
      {open && (
        <ul ref={list} id={id} role="listbox" aria-label={label}
          className="absolute left-0 top-[calc(100%+4px)] z-50 max-h-[320px] w-max min-w-full max-w-[360px] animate-fade-up overflow-y-auto rounded bg-white py-1 shadow-[0_2px_8px_rgba(0,0,0,0.16)]">
          {options.map((o, i) => (
            <li key={o} id={`${id}-${i}`} role="option" aria-selected={i === selected}
              onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(i)}
              className={`flex h-10 cursor-pointer items-center truncate px-4 text-body text-black ${i === selected ? 'bg-blue-pressed' : i === active ? 'bg-outline-hover' : ''}`}>
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** Figma text button "Clear Filters": disabled = Cool Gray 6, enabled = Accessible Blue. */
export function ClearFilters({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <button disabled={disabled} onClick={onClick}
      className="h-8 rounded-[2px] px-4 text-body font-semibold text-blue-a transition-colors hover:bg-blue-bg disabled:cursor-default disabled:bg-transparent disabled:text-gray-6">
      Clear Filters
    </button>
  )
}

/** Table where the value column carries a #D6EAF2 bar sized to the value (Figma "Pursuits by Solution Hub Status"). */
export function BarTable({ head, rows, firstCol = 240, onRow }: { head: [string, string]; rows: { label: string; value: number }[]; firstCol?: number; onRow?: (label: string) => void }) {
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <table className="w-full table-fixed border border-gray-2 text-left">
      <thead>
        <tr className="h-10 border-b border-gray-2">
          <th scope="col" className="px-4 text-caption font-semibold text-gray-9" style={{ width: firstCol }}>{head[0]}</th>
          <th scope="col" className="px-4 text-caption font-semibold text-gray-9">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} onClick={onRow && (() => onRow(r.label))}
            className={`h-10 border-b border-gray-2 last:border-b-0 ${onRow ? 'cursor-pointer hover:bg-gray-bg' : ''}`}>
            <th scope="row" className="truncate px-4 text-body font-normal">{r.label}</th>
            <td className="relative p-0 text-body">
              <span aria-hidden className="absolute inset-y-0 left-0 bg-blue-pressed transition-[width] duration-700 ease-out" style={{ width: `${(r.value / max) * 82}%` }} />
              <span className="relative px-4 tabular-nums">{r.value}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Plain data table matching the DRP table cells: 40px header (SB12 gray-9), 40px rows R14. */
export function DrpTable({ columns, rows, className = '' }: {
  columns: { key: string; label: string; width?: number; align?: 'left' | 'right' }[]
  rows: Record<string, ReactNode>[]
  className?: string
}) {
  return (
    <div className={`overflow-x-auto border border-gray-2 ${className}`}>
      <table className="w-full min-w-max text-left">
        <thead>
          <tr className="h-10 border-b border-gray-2 bg-white">
            {columns.map((c) => (
              <th key={c.key} scope="col" className={`whitespace-nowrap px-4 text-caption font-semibold text-gray-9 ${c.align === 'right' ? 'text-right' : ''}`} style={{ width: c.width }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="h-10 border-b border-gray-2 bg-white last:border-b-0">
              {columns.map((c) => <td key={c.key} className={`whitespace-nowrap px-4 text-body ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}>{r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
