import { type ReactNode } from 'react'

/* Shared pieces for the lower Pursuit Statistics cards (Figma 77:33852, cards 77:34221–77:34224). */

export type Series = { key: string; label: string; color: string }

/** 4-interval axis: smallest "nice" step (1 / 1.25 / 2.5 / 5 × 10ⁿ) whose 4 steps cover the max. 780 → 1000, 450 → 500. */
export function niceAxis(max: number, intervals = 4) {
  const raw = Math.max(max, 1) / intervals
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 1.25, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow
  return { max: step * intervals, ticks: Array.from({ length: intervals + 1 }, (_, i) => i * step) }
}

export const fmtTick = (v: number, pct = false) => (pct ? `${+v.toFixed(1)}%` : `${+v.toFixed(1)}`)

/** Figma legend: 8px round swatch + R12-16 gray label. Click toggles a series, hover highlights it. */
export function ChartLegend({ series, hidden, onToggle, onHover }: {
  series: Series[]; hidden: Set<string>; onToggle: (key: string) => void; onHover: (key: string | null) => void
}) {
  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2" onMouseLeave={() => onHover(null)}>
      {series.map((s) => {
        const off = hidden.has(s.key)
        return (
          <button key={s.key} type="button" aria-pressed={!off} onClick={() => onToggle(s.key)}
            onMouseEnter={() => onHover(off ? null : s.key)} onFocus={() => onHover(off ? null : s.key)} onBlur={() => onHover(null)}
            title={off ? `Show ${s.label}` : `Hide ${s.label}`}
            className={`flex items-center gap-2 text-caption transition-opacity hover:text-black ${off ? 'text-gray-6' : 'text-gray-10'}`}>
            <span aria-hidden className={`size-2 rounded-full ${off ? 'border border-gray-6 bg-white' : ''}`} style={off ? undefined : { background: s.color }} />
            <span className={off ? 'line-through' : ''}>{s.label}</span>
          </button>
        )
      })}
    </div>
  )
}

/** Toggle helper for legend state. */
export function toggled(set: Set<string>, key: string, total: number) {
  const next = new Set(set)
  if (next.has(key)) next.delete(key)
  else if (next.size < total - 1) next.add(key) // keep at least one series visible
  return next
}

/** White tooltip card used across the prototype's charts. */
export function TooltipCard({ title, rows, footer, className = '', style }: {
  title: string; rows: { label: string; value: string; color?: string; strong?: boolean }[]; footer?: ReactNode; className?: string; style?: React.CSSProperties
}) {
  return (
    <span role="tooltip" style={style}
      className={`pointer-events-none absolute z-20 flex min-w-[160px] flex-col gap-1 whitespace-nowrap border border-gray-2 bg-white px-3 py-2 text-left text-caption shadow-[0_8px_16px_rgba(0,0,0,0.1)] ${className}`}>
      <span className="font-semibold text-black">{title}</span>
      {rows.map((r) => (
        <span key={r.label} className={`flex items-center gap-2 ${r.strong ? 'font-semibold text-black' : 'text-gray-10'}`}>
          {r.color && <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ background: r.color }} />}
          <span className="flex-1">{r.label}</span>
          <span className="tabular-nums text-black">{r.value}</span>
        </span>
      ))}
      {footer && <span className="mt-1 text-gray-9">{footer}</span>}
    </span>
  )
}

/** Figma "Selection controls / Segment control" (32px, selected = black). */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex shrink-0">
      {options.map((o) => {
        const on = o === value
        return (
          <button key={o} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)}
            className={`-ml-px h-8 whitespace-nowrap border px-4 text-body font-semibold transition-colors first:ml-0 first:rounded-l-[2px] last:rounded-r-[2px] ${on
              ? 'relative z-10 border-black bg-black text-white'
              : 'border-gray-6 bg-white text-black hover:bg-gray-bg'}`}>
            {o}
          </button>
        )
      })}
    </div>
  )
}
