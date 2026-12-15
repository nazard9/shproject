import { useState } from 'react'
import { TooltipCard, fmtTick, niceAxis, type Series } from './chartKit'

export type HRow = { label: string; values: Record<string, number> }

/** Figma horizontal bar chart: y labels (R12 gray-10, right-aligned), vertical #D0D0CE grid at 5 ticks,
 *  16px bars with 2px rounded end, bold total 8px after the bar. With >1 series the bar is stacked and
 *  each segment carries its own R12 value. Plot is inset 13px/12px so tick labels centre on the grid lines. */
export function HBarChart({ rows, series, hidden = new Set(), highlight = null, height, onRow, unit = 'pursuits' }: {
  rows: HRow[]; series: Series[]; hidden?: Set<string>; highlight?: string | null; height: number
  onRow?: (label: string) => void; unit?: string
}) {
  const [hover, setHover] = useState<{ row: number; seg: string | null } | null>(null)
  const visible = series.filter((s) => !hidden.has(s.key))
  const totals = rows.map((r) => visible.reduce((sum, s) => sum + (r.values[s.key] ?? 0), 0))
  const axis = niceAxis(Math.max(...totals))
  const stacked = series.length > 1
  const pos = (v: number) => `${(v / axis.max) * 100}%`

  return (
    <div className="flex gap-2" style={{ height }}>
      {/* y labels */}
      <div aria-hidden className="flex shrink-0 flex-col pb-4 text-right text-caption text-gray-10">
        {rows.map((r, i) => (
          <div key={r.label} className={`flex flex-1 items-center justify-end whitespace-nowrap transition-colors ${hover?.row === i ? 'text-black' : ''}`}>{r.label}</div>
        ))}
      </div>

      <div className="relative flex min-w-0 flex-1 flex-col">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-[13px] right-[12px]">
            {axis.ticks.map((t) => <div key={t} aria-hidden className="absolute inset-y-0 w-px bg-gray-2" style={{ left: pos(t) }} />)}

            <ul className="absolute inset-0 flex flex-col" onMouseLeave={() => setHover(null)}>
              {rows.map((r, i) => {
                const total = totals[i]
                const isHover = hover?.row === i
                const segs = visible.map((s) => ({ s, v: r.values[s.key] ?? 0 })).filter((x) => x.v > 0)
                const end = total / axis.max
                return (
                  <li key={r.label} className="relative flex flex-1 items-center">
                    <button type="button" aria-label={`${r.label}: ${total} ${unit}${stacked ? ` (${segs.map((x) => `${x.s.label} ${x.v}`).join(', ')})` : ''}`}
                      onClick={onRow && (() => onRow(r.label))}
                      onMouseEnter={() => setHover({ row: i, seg: null })} onFocus={() => setHover({ row: i, seg: null })} onBlur={() => setHover(null)}
                      className={`absolute inset-x-[-13px] inset-y-0 z-0 outline-none focus-visible:bg-blue-bg ${onRow ? 'cursor-pointer' : 'cursor-default'} ${isHover ? 'bg-gray-bg/70' : ''}`} />
                    <div className="pointer-events-none relative z-[1] flex h-4 transition-[width] duration-500 ease-out" style={{ width: pos(total) }}>
                      {segs.map(({ s, v }, k) => {
                        const dim = (highlight && highlight !== s.key) || (isHover && hover?.seg && hover.seg !== s.key)
                        return (
                          <div key={s.key} onMouseEnter={() => setHover({ row: i, seg: s.key })}
                            className={`pointer-events-auto relative flex h-4 items-center justify-center overflow-hidden text-caption text-black transition-opacity ${k === segs.length - 1 ? 'rounded-r-[2px]' : ''} ${dim ? 'opacity-30' : ''}`}
                            style={{ width: `${(v / total) * 100}%`, background: s.color }}
                            onClick={onRow && (() => onRow(r.label))}>
                            {stacked && v / axis.max >= 0.018 && <span className="tabular-nums">{v}</span>}
                          </div>
                        )
                      })}
                      <span className="absolute left-[calc(100%+8px)] top-0 whitespace-nowrap text-caption font-semibold tabular-nums text-black">{total}</span>
                    </div>
                    {isHover && (
                      <TooltipCard title={r.label}
                        style={{
                          ...(end > 0.62 ? { right: `calc(${100 - end * 100}% + 8px)` } : { left: `calc(${end * 100}% + 48px)` }),
                          ...(rows.length > 4 ? (i < rows.length / 2 ? { top: 0 } : { bottom: 0 }) : { top: '50%', transform: 'translateY(-50%)' }),
                        }}
                        rows={stacked
                          ? [...segs.map(({ s, v }) => ({ label: s.label, value: `${v} · ${Math.round((v / total) * 100)}%`, color: s.color, strong: hover?.seg === s.key })), { label: 'Total', value: String(total), strong: !hover?.seg }]
                          : [{ label: unit[0].toUpperCase() + unit.slice(1), value: String(total), color: segs[0]?.s.color, strong: true }]}
                        footer={onRow ? 'Click to view pursuits' : undefined} />
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        {/* x ticks */}
        <div aria-hidden className="relative h-4 shrink-0 text-caption text-gray-10" style={{ marginLeft: 13, marginRight: 12 }}>
          {axis.ticks.map((t) => <span key={t} className="absolute top-0 -translate-x-1/2 whitespace-nowrap" style={{ left: pos(t) }}>{fmtTick(t)}</span>)}
        </div>
      </div>
    </div>
  )
}
