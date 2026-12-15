import { useState, type ReactNode } from 'react'

/* Chart pieces for the WFO "Pursuit Statistics" widgets (Figma 77:33895 / 77:34024):
   176px donut (24.64px #F5F5F5 track, 16px coloured ring) + grouped 16px bars with value labels. */

export type Series = { key: string; label: string; color: string }
export type Group = { label: string; values: number[] }

const TIP = 'pointer-events-none absolute z-20 whitespace-nowrap border border-gray-2 bg-white px-3 py-2 text-caption shadow-[0_8px_16px_rgba(0,0,0,0.1)]'

function TipBody({ title, color, value, label }: { title: string; color: string; value: number; label: string }) {
  return (
    <>
      <span className="block text-gray-10">{title}</span>
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
        <b className="font-semibold tabular-nums">{value.toLocaleString('en-US')}</b> {label}
      </span>
    </>
  )
}

/** Figma "legend": 8px dots, R12-16 Cool Gray 10, 24px gaps. Click toggles a series, hover highlights it. */
export function Legend({ series, hidden, onToggle, onHover }: {
  series: Series[]; hidden: Set<string>; onToggle: (k: string) => void; onHover: (k: string | null) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2" role="group" aria-label="Chart legend">
      {series.map((s) => {
        const off = hidden.has(s.key)
        return (
          <button key={s.key} type="button" aria-pressed={!off} onClick={() => onToggle(s.key)}
            onMouseEnter={() => onHover(s.key)} onMouseLeave={() => onHover(null)} onFocus={() => onHover(s.key)} onBlur={() => onHover(null)}
            title={off ? `Show ${s.label}` : `Hide ${s.label}`}
            className={`flex items-center gap-2 rounded-[2px] text-caption outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-a ${off ? 'text-gray-6 line-through' : 'text-gray-10 hover:text-black'}`}>
            <span aria-hidden className="size-2 rounded-full border transition-colors"
              style={{ background: off ? 'transparent' : s.color, borderColor: s.color }} />
            {s.label}
          </button>
        )
      })}
    </div>
  )
}

/** 176px donut; segments start at 12 o'clock and run clockwise. Hover shows a tooltip + the slice value in the centre. */
export function Donut({ series, values, hidden, focus, caption = 'Total' }: {
  series: Series[]; values: number[]; hidden: Set<string>; focus: string | null; caption?: string
}) {
  const [tip, setTip] = useState<{ i: number; x: number; y: number } | null>(null)
  const S = 176, R = 72, W = 16, C = 2 * Math.PI * R
  const shown = series.map((s, i) => ({ s, i, v: hidden.has(s.key) ? 0 : values[i] }))
  const total = shown.reduce((a, b) => a + b.v, 0)
  const count = shown.filter((d) => d.v > 0).length
  const gap = count > 1 ? 2 : 0
  let acc = 0
  const active = tip ? shown[tip.i] : null
  return (
    <div className="relative size-[176px] shrink-0" onMouseLeave={() => setTip(null)}>
      <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} role="img"
        aria-label={`${caption}: ${total}. ${shown.filter((d) => d.v > 0).map((d) => `${d.s.label} ${d.v}`).join(', ')}`}>
        <circle cx={88} cy={88} r={75.68} fill="none" stroke="#F5F5F5" strokeWidth={24.64} />
        <g transform="rotate(-90 88 88)">
          {shown.map((d) => {
            if (!d.v) return null
            const len = (d.v / total) * C
            const off = acc
            acc += len
            const dim = focus !== null && focus !== d.s.key
            return (
              <circle key={d.s.key} cx={88} cy={88} r={R} fill="none" stroke={d.s.color} strokeWidth={W}
                strokeDasharray={`${Math.max(len - gap, 0.5)} ${C}`} strokeDashoffset={-off}
                className="cursor-default transition-[opacity,stroke-dasharray,stroke-dashoffset] duration-500 ease-out"
                style={{ opacity: dim ? 0.3 : 1 }}
                onMouseMove={(e) => {
                  const r = (e.currentTarget.ownerSVGElement as SVGSVGElement).getBoundingClientRect()
                  setTip({ i: d.i, x: e.clientX - r.left, y: e.clientY - r.top })
                }} />
            )
          })}
        </g>
      </svg>
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 flex w-[100px] -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center">
        <span className="text-[24px] leading-7 tabular-nums">{(active ? active.v : total).toLocaleString('en-US')}</span>
        <span className="truncate text-[10px] uppercase leading-[14px] text-gray-9" style={{ maxWidth: 96 }}>{active ? active.s.label : caption}</span>
      </div>
      {tip && active && (
        <span role="tooltip" className={TIP} style={{ left: tip.x + 12, top: tip.y + 12 }}>
          <TipBody title={`${Math.round((active.v / total) * 100)}% of ${caption.toLowerCase()}`} color={active.s.color} value={active.v} label={active.s.label} />
        </span>
      )}
    </div>
  )
}

/** "Nice" y-axis: 4 equal steps, keeping ~10% headroom above the tallest bar for its value label. */
export function niceTicks(max: number) {
  const raw = Math.max(max / 0.9, 1) / 4
  const p = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw) ?? 10 * p
  return [4, 3, 2, 1, 0].map((i) => +(i * step).toFixed(6))
}

/** Grouped bars (value labels on top; dense periods > 8 groups rely on the hover tooltip instead): plot 176px tall — 8px top inset, 144px between top and zero gridline, 8px + 16px x labels. */
export function GroupedBars({ series, groups, hidden, focus, ticks, ariaLabel }: {
  series: Series[]; groups: Group[]; hidden: Set<string>; focus: string | null; ticks: number[]; ariaLabel: string
}) {
  const [hover, setHover] = useState<string | null>(null)
  const top = ticks[0]
  const H = 144
  const y = (v: number) => 8 + H * (1 - v / top)
  const visible = series.map((s, i) => ({ s, i })).filter(({ s }) => !hidden.has(s.key))
  const many = groups.length > 8
  return (
    <div className="flex h-[176px] min-w-0 flex-1 gap-2">
      <div aria-hidden className="relative w-7 shrink-0 text-right text-caption text-gray-10">
        {ticks.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: y(t) }}>{t.toLocaleString('en-US')}</span>)}
      </div>
      <div className="relative min-w-0 flex-1">
        {ticks.map((t) => <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-gray-2" style={{ top: t === 0 ? y(t) - 1 : y(t) }} />)}
        <div className="absolute inset-x-0 top-0 flex items-end" style={{ height: 8 + H - 1 }} role="list" aria-label={ariaLabel}>
          {groups.map((g, gi) => (
            <div key={g.label} role="listitem" aria-label={`${g.label}: ${visible.map(({ s, i }) => `${s.label} ${g.values[i]}`).join(', ')}`}
              className={`flex h-full min-w-0 flex-1 items-end justify-center ${many ? 'gap-1' : 'gap-3'}`}>
              {visible.map(({ s, i }) => {
                const id = `${gi}-${s.key}`
                const v = g.values[i]
                const dim = (focus !== null && focus !== s.key) || (hover !== null && hover !== id)
                return (
                  <div key={s.key} tabIndex={0} aria-label={`${g.label}, ${s.label}: ${v}`}
                    onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
                    className={`relative flex h-full shrink-0 cursor-default flex-col items-center justify-end gap-1 outline-none focus-visible:ring-2 focus-visible:ring-blue-a ${many ? 'w-3' : 'w-4'}`}>
                    {!many && <span className="whitespace-nowrap text-caption font-semibold tabular-nums">{v.toLocaleString('en-US')}</span>}
                    <span className="w-full rounded-t-[2px] transition-[height,opacity] duration-500 ease-out"
                      style={{ height: (v / top) * H, background: s.color, opacity: dim ? 0.35 : 1 }} />
                    {hover === id && (
                      <span role="tooltip" className={`${TIP} bottom-full left-1/2 mb-1 -translate-x-1/2`}>
                        <TipBody title={g.label} color={s.color} value={v} label={s.label} />
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <div aria-hidden className="absolute inset-x-0 bottom-0 flex text-center text-caption text-gray-10">
          {groups.map((g) => <span key={g.label} className="min-w-0 flex-1 truncate">{g.label}</span>)}
        </div>
      </div>
    </div>
  )
}

/** Figma widget card: white, 1px Cool Gray 2, radius 4, 16px padding, title SB14-24 (+ optional caption). */
export function Widget({ title, description, aside, children, className = '' }: {
  title: ReactNode; description?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string
}) {
  return (
    <section className={`flex min-w-0 flex-col gap-4 rounded border border-gray-2 bg-white px-4 pb-4 ${description ? 'pt-3' : 'pt-4'} ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-body font-semibold">{title}</h3>
          {description && <p className="text-caption text-gray-10">{description}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

/** Donut + grouped bars + legend — "Pursuits Count" and "Site Visit by Roles". */
export function DonutBarsWidget({ title, series, donut, groups, ticks, caption }: {
  title: string; series: Series[]; donut: number[]; groups: Group[]; ticks?: number[]; caption?: ReactNode
}) {
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [focus, setFocus] = useState<string | null>(null)
  const toggle = (k: string) => setHidden((h) => {
    const n = new Set(h)
    if (n.has(k)) n.delete(k)
    else if (n.size < series.length - 1) n.add(k) // keep at least one series visible
    return n
  })
  const visMax = Math.max(0, ...groups.flatMap((g) => g.values.filter((_, i) => !hidden.has(series[i].key))))
  const t = ticks && visMax <= ticks[0] * 0.92 ? ticks : niceTicks(visMax)
  return (
    <Widget title={title} aside={caption && <span className="text-caption text-gray-10">{caption}</span>}>
      <div className="flex min-w-0 items-start gap-5">
        <Donut series={series} values={donut} hidden={hidden} focus={focus} />
        <GroupedBars series={series} groups={groups} hidden={hidden} focus={focus} ticks={t} ariaLabel={title} />
      </div>
      <Legend series={series} hidden={hidden} onToggle={toggle} onHover={setFocus} />
    </Widget>
  )
}
