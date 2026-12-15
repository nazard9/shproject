import { useState, type ReactNode, type MouseEvent } from 'react'
import sortIcon from '../../assets/account/sort.svg'
import sortDescIcon from '../../assets/account/sort-desc.svg'
import caretIcon from '../../assets/account/caret.svg'

/* Building blocks shared by the Account page tabs (Figma 70:25420 / 70:22317 / 70:22686 / 70:22738 / 70:22781). */

export type Notify = (kind: 'info' | 'success', title: string, text?: string) => void
export type TabProps = { id: string; notify: Notify }

/** In-card "tabs / medium / green" driven by local state (Account Intro, Win/Loss, Decision Makers, Pricing Model). */
export function SubTabs<T extends string>({ tabs, value, onChange, label, className = '' }: { tabs: readonly T[]; value: T; onChange: (v: T) => void; label: string; className?: string }) {
  return (
    <div role="tablist" aria-label={label} className={`flex h-12 min-w-0 shrink-0 items-center overflow-x-auto ${className}`}>
      {tabs.map((t) => {
        const active = t === value
        return (
          <button key={t} role="tab" aria-selected={active} onClick={() => onChange(t)}
            className={`flex h-12 shrink-0 items-center whitespace-nowrap px-4 text-body font-semibold transition-colors ${active
              ? 'text-black shadow-[inset_0_-4px_0_#86BC25]'
              : 'text-gray-9 hover:text-black hover:shadow-[inset_0_-4px_0_#D0D0CE]'}`}>
            {t}
          </button>
        )
      })}
    </div>
  )
}

/** Dashboard "Widget": white, 1px Cool Gray 2, radius 8, soft shadow. */
export function Widget({ title, right, children, className = '' }: { title: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col gap-4 rounded-lg border border-gray-2 bg-white px-4 pb-4 pt-3 shadow-[0_4px_8px_rgba(238,240,241,0.48)] ${className}`}>
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-subtitle font-semibold">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  )
}

export type SortDir = 'asc' | 'desc'
export type Sort<K extends string> = { key: K; dir: SortDir } | null

/** Column header cell with the Figma "icon sort" affordance: neutral lines, or an arrow when sorted. */
export function SortHeader<K extends string>({ label, k, sort, onSort, width }: { label: string; k: K; sort: Sort<K>; onSort: (s: Sort<K>) => void; width?: number | string }) {
  const active = sort?.key === k
  const next: Sort<K> = !active ? { key: k, dir: 'desc' } : sort.dir === 'desc' ? { key: k, dir: 'asc' } : null
  return (
    <th scope="col" style={{ width }} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="h-10 p-0 text-left">
      <button onClick={() => onSort(next)} title={label}
        className="flex h-10 w-full items-center gap-1 overflow-hidden px-4 text-caption font-semibold text-gray-9 transition-colors hover:bg-gray-bg hover:text-black">
        <span className="truncate">{label}</span>
        <img src={active ? sortDescIcon : sortIcon} width={16} height={16} alt="" className={`shrink-0 ${active && sort.dir === 'asc' ? 'rotate-180' : ''}`} />
      </button>
    </th>
  )
}

export function sortRows<T, K extends string>(rows: T[], sort: Sort<K>, get: (r: T, k: K) => string | number) {
  if (!sort) return rows
  const m = sort.dir === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = get(a, sort.key), y = get(b, sort.key)
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * m
  })
}

/** Empty state for sub-tabs whose content the design does not show. */
export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="px-4 py-8 text-center text-body text-gray-10">{children}</p>
}

/** Right-pointing caret that rotates when expanded (Figma table "bar" rows). */
export function Caret({ open }: { open: boolean }) {
  return <img src={caretIcon} width={24} height={24} alt="" className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
}

/** Hover tooltip for charts: follows the pointer inside a `relative` chart container. */
export type Tip = { x: number; y: number; title: string; value: string } | null

export function useChartTip() {
  const [tip, setTip] = useState<Tip>(null)
  const show = (e: MouseEvent, title: string, value: string) => {
    const box = (e.currentTarget as Element).closest('[data-chart]')!.getBoundingClientRect()
    setTip({ x: e.clientX - box.left, y: e.clientY - box.top, title, value })
  }
  return { tip, show, hide: () => setTip(null), setTip }
}

export function ChartTooltip({ tip }: { tip: Tip }) {
  if (!tip) return null
  return (
    <div role="status" className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded bg-black px-3 py-2 text-caption text-white shadow-lg"
      style={{ left: tip.x, top: tip.y }}>
      <p className="text-gray-2">{tip.title}</p>
      <p className="font-semibold tabular-nums">{tip.value}</p>
    </div>
  )
}

/** SVG arc path for a donut segment (angles in degrees, 0 = 12 o'clock, clockwise). */
export function arcPath(cx: number, cy: number, r: number, inner: number, a0: number, a1: number) {
  const p = (rad: number, a: number) => {
    const t = ((a - 90) * Math.PI) / 180
    return `${cx + rad * Math.cos(t)} ${cy + rad * Math.sin(t)}`
  }
  const large = a1 - a0 > 180 ? 1 : 0
  return `M ${p(r, a0)} A ${r} ${r} 0 ${large} 1 ${p(r, a1)} L ${p(inner, a1)} A ${inner} ${inner} 0 ${large} 0 ${p(inner, a0)} Z`
}
