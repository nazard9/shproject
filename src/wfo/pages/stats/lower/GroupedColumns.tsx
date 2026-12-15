import { useState } from 'react'
import { TooltipCard, fmtTick, niceAxis, type Series } from './chartKit'

export type Group = { label: string; values: Record<string, number> }

const PLOT_H = 152 // Figma "horisontal" block: 8px top pad + 144px grid
const PAD = 8
const GRID_H = PLOT_H - PAD

/** Figma "Pipeline Volume by Portfolio": grouped 16px columns (12px apart), SB12 value above each,
 *  5 horizontal #D0D0CE grid lines, category labels R12 gray-9 below. `mode` switches counts ↔ % of the group total. */
export function GroupedColumns({ groups, series, hidden, highlight, mode, onBar }: {
  groups: Group[]; series: Series[]; hidden: Set<string>; highlight: string | null; mode: 'count' | 'pct'
  onBar?: (group: string, series: string) => void
}) {
  const [hover, setHover] = useState<{ g: number; s: string } | null>(null)
  const visible = series.filter((s) => !hidden.has(s.key))
  const total = (g: Group) => series.reduce((sum, s) => sum + (g.values[s.key] ?? 0), 0) // % of the whole portfolio
  const val = (g: Group, k: string) => (mode === 'pct' ? ((g.values[k] ?? 0) / total(g)) * 100 : g.values[k] ?? 0)
  const axis = niceAxis(Math.max(...groups.flatMap((g) => visible.map((s) => val(g, s.key)))))
  const label = (v: number) => (mode === 'pct' ? `${Math.round(v)}%` : String(v))
  const y = (v: number) => (v / axis.max) * GRID_H

  return (
    <div className="flex gap-2">
      <div aria-hidden className="relative w-7 shrink-0 text-right text-caption text-gray-9" style={{ height: PLOT_H }}>
        {axis.ticks.map((t) => (
          <span key={t} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: PLOT_H - y(t) }}>{fmtTick(t, mode === 'pct')}</span>
        ))}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="relative" style={{ height: PLOT_H }} onMouseLeave={() => setHover(null)}>
          {axis.ticks.map((t) => <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-gray-2" style={{ top: PLOT_H - y(t) - (t === 0 ? 1 : 0) }} />)}

          <div className="absolute inset-0 flex">
            {groups.map((g, gi) => (
              <div key={g.label} role="group" aria-label={g.label} className="relative flex flex-1 items-end justify-center gap-3">
                {visible.map((s) => {
                  const v = val(g, s.key)
                  const on = hover?.g === gi && hover.s === s.key
                  const dim = (highlight && highlight !== s.key) || (hover && !on)
                  return (
                    <button key={s.key} type="button"
                      aria-label={`${g.label}, ${s.label}: ${label(v)}${mode === 'pct' ? ` (${g.values[s.key]} pursuits)` : ' pursuits'}`}
                      onClick={onBar && (() => onBar(g.label, s.key))}
                      onMouseEnter={() => setHover({ g: gi, s: s.key })} onFocus={() => setHover({ g: gi, s: s.key })} onBlur={() => setHover(null)}
                      className="group relative flex h-full w-4 flex-col items-center justify-end outline-none">
                      {/* wider invisible hit target */}
                      <span aria-hidden className="absolute inset-y-0 -inset-x-1.5" />
                      <span className="mb-1 whitespace-nowrap text-caption font-semibold tabular-nums text-black">{label(v)}</span>
                      <span aria-hidden className={`w-4 rounded-t-[2px] transition-[height,opacity] duration-500 ease-out group-focus-visible:outline group-focus-visible:outline-2 group-focus-visible:outline-blue-a ${dim ? 'opacity-30' : ''}`}
                        style={{ height: y(v), background: s.color }} />
                      {on && (
                        <TooltipCard title={g.label}
                          className={`bottom-0 ${gi >= groups.length - 2 ? 'right-full mr-2' : 'left-full ml-2'}`}
                          rows={[
                            { label: s.label, value: String(g.values[s.key]), color: s.color, strong: true },
                            { label: '% of portfolio', value: `${Math.round(((g.values[s.key] ?? 0) / total(g)) * 100)}%` },
                            { label: 'Portfolio total', value: String(total(g)) },
                          ]}
                          footer={onBar ? 'Click to view pursuits' : undefined} />
                      )}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>

        <div aria-hidden className="flex text-center text-caption text-gray-9">
          {groups.map((g, gi) => <span key={g.label} className={`flex-1 px-1 transition-colors ${hover?.g === gi ? 'text-black' : ''}`} title={g.label}>{g.label}</span>)}
        </div>
      </div>
    </div>
  )
}
