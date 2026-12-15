import { type ReactNode, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClearFilters, DrpCard, DrpSection, DrpSelect, MaskIcon } from '../ui'
import { drpPursuitUrl } from '../data'
import fullscreenIcon from '../assets/profitability/fullscreen.svg'
import minusIcon from '../assets/profitability/minus.svg'
import plusIcon from '../assets/profitability/plus.svg'

/* Figma 70:23139 — Leadership Dashboard › Pursuit Profitability. Values are the ones shown in the design;
   scatter coordinates are read off the dot positions in the Figma chart. */

const AMOUNTS = ['Total Operate Amount', 'Total Contract Value', 'Annual Revenue']
const OFFERINGS = ['OP', 'All offerings', 'Cloud', 'Cyber', 'Enterprise Apps']

const GREEN = '#009A44' // Secondary / Green 5
const RED = '#DA291C'   // Functional / Red
const BLUE = '#007CB0'  // Primary / Accessible Blue
const GRID = '#D0D0CE'
const INK2 = '#63666A'

/* ── Largest variances ─────────────────────────────────────────────────────────────── */

const variances: [id: string, jupiter: string, model: string, diff: string][] = [
  ['JO-8160118', '$0.9M', '$8.2M', '+811%'],
  ['JO-8160119', '$0.9M', '$3.4M', '+258%'],
  ['JO-8160120', '$0.8M', '$2.1M', '+163%'],
  ['JO-8160121', '$4.5M', '$11.2M', '+149%'],
  ['JO-8160122', '$12.0M', '$19.6M', '+63%'],
  ['JO-8160123', '$2.2M', '$3.1M', '+41%'],
  ['JO-8160124', '$2.2M', '$3.0M', '+39%'],
  ['JO-8160124', '$2.2M', '$3.0M', '+39%'],
  ['JO-8160124', '$2.2M', '$3.0M', '+39%'],
  ['JO-8160124', '$2.2M', '$3.0M', '+39%'],
]

function VarianceTable() {
  const navigate = useNavigate()
  return (
    <div className="overflow-x-auto border border-gray-2">
      <table className="w-full whitespace-nowrap text-left">
        <thead>
          <tr className="h-10 border-b border-gray-2">
            <th scope="col" className="px-4 text-caption font-semibold text-gray-9">Pursuit ID</th>
            <th scope="col" className="px-4 text-right text-caption font-semibold text-gray-9">Jupiter TOV</th>
            <th scope="col" className="px-4 text-right text-caption font-semibold text-gray-9">Pricing Model TOV</th>
            <th scope="col" className="px-4 text-right text-caption font-semibold text-gray-9">% Diff.</th>
          </tr>
        </thead>
        <tbody>
          {variances.map(([id, j, m, d], i) => (
            <tr key={i} onClick={() => navigate(drpPursuitUrl(id))}
              className="h-8 cursor-pointer border-b border-gray-2 text-caption transition-colors last:border-b-0 hover:bg-gray-bg">
              <td className="px-4">
                <a href={drpPursuitUrl(id)} onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(drpPursuitUrl(id)) }}
                  className="text-blue-a hover:underline">{id}</a>
              </td>
              <td className="px-4 text-right tabular-nums">{j}</td>
              <td className="px-4 text-right tabular-nums">{m}</td>
              <td className="px-4 text-right tabular-nums">{d}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Jupiter vs Pricing Model scatter ──────────────────────────────────────────────── */

type Pt = { id: string; j: number; m: number }
// [Jupiter $M, Pricing Model $M] read from the Figma plot, sorted by Jupiter value.
const raw: [number, number][] = [
  [0.2, 13.6], [0.2, 18.1], [0.2, 19.5], [0.9, 1.1], [1, 5.3], [1, 10.5], [1.2, 8.6], [1.3, 1], [1.5, 6.6],
  [1.9, 2], [2.3, 1.8], [2.8, 3.1], [3.3, 2.6], [3.9, 4], [4.5, 11.9], [4.6, 3.6], [5.3, 4.5], [6.5, 6.7],
  [7.5, 6.5], [8.5, 9.1], [9.6, 8.9], [10.3, 9.2], [10.8, 17.8], [11.3, 5.9], [11.6, 11.3], [13.2, 13.3],
  [14, 13.8], [14.1, 4.1], [15.3, 20.4], [15.6, 14.9], [16.5, 11.9], [16.7, 16], [17.1, 12.6], [17.9, 17.3],
  [19.1, 18.7], [20.8, 19.6], [21.7, 21.4], [21.9, 14], [23, 21.8], [23.6, 23.1],
]
const points: Pt[] = raw.map(([j, m], i) => ({ id: `JO-18300${String(i + 7).padStart(2, '0')}`, j, m }))
const diffPct = (p: Pt) => Math.round(((p.m - p.j) / p.j) * 100)
const isVariance = (p: Pt) => Math.abs(diffPct(p)) > 25
const money = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(1)}M`

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, width] as const
}

const ZOOMS = [1, 2, 4]
const PLOT_LEFT = 72
const PLOT_TOP = 8
const PLOT_H = 224

function IconBtn({ icon, label, onClick, disabled, className = '' }: { icon: string; label: string; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className={`flex size-6 items-center justify-center border border-gray-2 bg-white text-black transition-colors hover:bg-gray-bg disabled:cursor-default disabled:text-gray-6 disabled:hover:bg-white ${className}`}>
      <MaskIcon src={icon} size={24} />
    </button>
  )
}

function LegendDot({ color, children }: { color: string; children: string }) {
  return (
    <span className="flex items-center gap-2 text-caption text-gray-10">
      <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />{children}
    </span>
  )
}

function LegendDash({ color, children, dash = '3 3' }: { color: string; children: ReactNode; dash?: string }) {
  return (
    <span className="flex items-center gap-2 text-caption text-gray-10">
      <svg aria-hidden width="16" height="4"><line x1="0" y1="2" x2="16" y2="2" stroke={color} strokeWidth="2" strokeDasharray={dash} /></svg>{children}
    </span>
  )
}

function ScatterChart() {
  const navigate = useNavigate()
  const wrapRef = useRef<HTMLDivElement>(null)
  const [ref, width] = useWidth<HTMLDivElement>()
  const [zoom, setZoom] = useState(0)
  const [hover, setHover] = useState<number | null>(null)

  const D = 24 / ZOOMS[zoom]
  const plotW = Math.max(0, width - PLOT_LEFT - 16)
  const sx = (v: number) => PLOT_LEFT + (v / D) * plotW
  const sy = (v: number) => PLOT_TOP + PLOT_H - (v / D) * PLOT_H
  const ticks = [0, 1, 2, 3, 4].map((i) => (D / 4) * i)
  const band = 1.5 // half-width of the shaded agreement zone, in $M
  const bandPts = [[0, band], [D, D + band], [D, D - band], [0, -band]].map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')
  const visible = points.map((p, i) => ({ p, i })).filter(({ p }) => p.j <= D && p.m <= D)
  const hp = hover !== null ? points[hover] : null

  const toggleFullscreen = () => {
    const el = wrapRef.current
    if (!el) return
    if (document.fullscreenElement) void document.exitFullscreen()
    else void el.requestFullscreen?.()
  }

  return (
    <div ref={wrapRef} className="flex flex-col gap-4 bg-white [&:fullscreen]:p-8">
      <div ref={ref} className="relative h-[256px] w-full" onMouseLeave={() => setHover(null)}>
        {width > 0 && (
          <svg width={width} height={256} role="img" aria-label={`Scatter plot of ${points.length} pursuits: Jupiter value against Pricing Model value, $0M to ${money(D)}`} className="block overflow-visible">
            <defs>
              <clipPath id="pp-plot"><rect x={PLOT_LEFT} y={PLOT_TOP} width={plotW} height={PLOT_H} /></clipPath>
              <clipPath id="pp-dots"><rect x={PLOT_LEFT - 6} y={PLOT_TOP - 6} width={plotW + 12} height={PLOT_H + 12} /></clipPath>
            </defs>
            <text transform={`translate(12 ${PLOT_TOP + PLOT_H / 2}) rotate(-90)`} textAnchor="middle" dominantBaseline="middle" fontSize="12" fill="#000">Pricing Model Value</text>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PLOT_LEFT} x2={PLOT_LEFT + plotW} y1={Math.round(sy(t)) + 0.5} y2={Math.round(sy(t)) + 0.5} stroke={GRID} />
                <line y1={PLOT_TOP} y2={PLOT_TOP + PLOT_H} x1={Math.round(sx(t)) + 0.5} x2={Math.round(sx(t)) + 0.5} stroke={GRID} />
                <text x={24} y={sy(t)} dominantBaseline="middle" fontSize="12" fill={INK2}>{money(t)}</text>
                <text x={sx(t)} y={252} textAnchor="middle" fontSize="12" fill={INK2}>{money(t)}</text>
              </g>
            ))}
            <polygon points={bandPts} fill={GREEN} fillOpacity={0.08} clipPath="url(#pp-plot)" />
            <line x1={sx(0)} y1={sy(0)} x2={sx(D)} y2={sy(D)} stroke="#A7A8AA" strokeDasharray="4 4" clipPath="url(#pp-plot)" />
            <g clipPath="url(#pp-dots)">
              {visible.map(({ p, i }) => (
                <circle key={p.id} cx={sx(p.j)} cy={sy(p.m)} r={hover === i ? 6 : 4} fill={isVariance(p) ? RED : GREEN}
                  stroke="#fff" strokeWidth={1} className="pointer-events-none transition-[r] duration-150" />
              ))}
              {visible.map(({ p, i }) => (
                <circle key={`hit-${p.id}`} cx={sx(p.j)} cy={sy(p.m)} r={12} fill="transparent" className="cursor-pointer outline-none"
                  tabIndex={0} role="button"
                  aria-label={`${p.id}: Jupiter ${money(p.j)}, Pricing Model ${money(p.m)}, difference ${diffPct(p) > 0 ? '+' : ''}${diffPct(p)}%`}
                  onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                  onClick={() => navigate('/drp/pursuits')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('/drp/pursuits') } }} />
              ))}
            </g>
          </svg>
        )}

        {hp && hover !== null && (() => {
          const x = sx(hp.j), y = sy(hp.m)
          const flip = x + 16 + 200 > width
          const d = diffPct(hp)
          return (
            <div role="tooltip" className="pointer-events-none absolute z-10 whitespace-nowrap border border-gray-2 bg-white p-4 text-caption shadow-[0_8px_16px_rgba(0,0,0,0.1)]"
              style={{ left: flip ? undefined : x + 14, right: flip ? width - x + 14 : undefined, top: Math.min(Math.max(y - 30, 0), 256 - 96) }}>
              <span aria-hidden className={`absolute size-2.5 rotate-45 border-gray-2 bg-white ${flip ? '-right-[6px] border-r border-t' : '-left-[6px] border-b border-l'}`}
                style={{ top: Math.min(Math.max(y - Math.min(Math.max(y - 30, 0), 256 - 96) - 5, 8), 80) }} />
              <p><b className="font-semibold">Pursuite ID:</b> {hp.id}</p>
              <p><b className="font-semibold">Jupiter Value:</b> {money(hp.j)}</p>
              <p><b className="font-semibold">Pricing Model Value:</b> {money(hp.m)}</p>
              <p><b className="font-semibold">% Difference :</b> <span className={isVariance(hp) ? 'text-red' : 'text-green-a'}>{d > 0 ? '+' : ''}{d}%</span></p>
            </div>
          )
        })()}

        {/* Figma "Zoom in-out": sits in the plot's bottom-right corner, 16px inset */}
        <div className="absolute flex gap-4 drop-shadow-[0_0_0.5px_rgba(9,30,66,0.31)]" style={{ right: 32, top: PLOT_TOP + PLOT_H - 40 }}>
          <IconBtn icon={fullscreenIcon} label="Toggle full screen" onClick={toggleFullscreen} className="rounded" />
          <div className="flex">
            <IconBtn icon={minusIcon} label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))} className="rounded-l" />
            <IconBtn icon={plusIcon} label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))} className="-ml-px rounded-r" />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4" style={{ paddingLeft: PLOT_LEFT }}>
        <p className="-mt-2 text-center text-caption text-black">Jupiter Value</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <LegendDot color={GREEN}>Diff. is less than 25%</LegendDot>
          <LegendDot color={RED}>High variance</LegendDot>
          <LegendDash color="#A7A8AA">Agreement line¹</LegendDash>
        </div>
      </div>
    </div>
  )
}

/* ── Margin distribution ───────────────────────────────────────────────────────────── */

type Bin = { label: string; value: number }
const emBins: Bin[] = [
  { label: '<30%', value: 9 }, { label: '30-35%', value: 12 }, { label: '35-40%', value: 15 },
  { label: '40-45%', value: 17 }, { label: '45-50%', value: 19 }, { label: '50-55%', value: 16 }, { label: '>55%', value: 14 },
]
const neBins: Bin[] = [
  { label: '<3%', value: 8 }, { label: '3-5.5%', value: 15 },
  { label: '5.5-8%', value: 21 }, { label: '8-11%', value: 18 }, { label: '>11%', value: 15 },
]
const Y_MAX = 35
const Y_TICKS = [35, 20, 0]
const BAR_H = 83

function Histogram({ title, bins, floorAt, metric }: { title: string; bins: Bin[]; floorAt: number; metric: string }) {
  const [hover, setHover] = useState<number | null>(null)
  return (
    <figure className="flex flex-col gap-4">
      <figcaption className="text-body">{title}</figcaption>
      <div className="flex gap-2">
        <div aria-hidden className="relative w-5 shrink-0 text-right text-caption text-gray-10" style={{ height: 92 }}>
          {Y_TICKS.map((t) => (
            <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: 8 + BAR_H * (1 - t / Y_MAX) + 0.5 }}>{t}</span>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="relative" style={{ height: 92 }}>
            {Y_TICKS.map((t) => (
              <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-gray-2" style={{ top: 8 + BAR_H * (1 - t / Y_MAX) }} />
            ))}
            <div className="absolute inset-x-0 flex items-end" style={{ top: 8, height: BAR_H }} role="list" aria-label={title}>
              {bins.map((b, i) => {
                const met = i >= floorAt
                return (
                  <div key={b.label} role="listitem" className="relative flex h-full min-w-0 flex-1 flex-col items-stretch justify-end px-1"
                    onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                    tabIndex={0} aria-label={`${metric} ${b.label}: ${b.value} deals, ${met ? 'threshold met' : 'below threshold'}`}>
                    <span className="text-center text-[10px] font-semibold leading-4">{b.value}</span>
                    <span className="rounded-t-[2px] transition-[height,opacity] duration-700 ease-out"
                      style={{ height: (b.value / Y_MAX) * BAR_H, background: met ? GREEN : RED, opacity: hover === null || hover === i ? 1 : 0.6 }} />
                    {hover === i && (
                      <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap border border-gray-2 bg-white px-3 py-2 text-caption shadow-[0_8px_16px_rgba(0,0,0,0.1)]">
                        <b className="font-semibold">{b.value} deals</b> <span className="text-gray-10">· {metric} {b.label}</span>
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
            <div aria-hidden className="absolute border-l border-dashed border-blue-a"
              style={{ left: `${(floorAt / bins.length) * 100}%`, top: 9, height: BAR_H - 1 }} />
          </div>
          <div aria-hidden className="flex text-center text-caption text-gray-10">
            {bins.map((b) => <span key={b.label} className="min-w-0 flex-1 truncate">{b.label}</span>)}
          </div>
        </div>
      </div>
    </figure>
  )
}

export function PursuitProfitability() {
  const [amount, setAmount] = useState(AMOUNTS[0])
  const [offering, setOffering] = useState(OFFERINGS[0])
  const dirty = amount !== AMOUNTS[0] || offering !== OFFERINGS[0]

  return (
    <DrpSection title="Pursuit Profitability" controls={<>
      <DrpSelect label="Amount" value={amount} options={AMOUNTS} onChange={setAmount} />
      <DrpSelect label="Offering" value={offering} options={OFFERINGS} onChange={setOffering} />
      <ClearFilters disabled={!dirty} onClick={() => { setAmount(AMOUNTS[0]); setOffering(OFFERINGS[0]) }} />
    </>}>
      <div className="flex flex-col gap-4 p-4">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,424fr)_minmax(0,880fr)]">
          <DrpCard title="Largest Variances" description="All variances greater 25%">
            <VarianceTable />
          </DrpCard>
          <DrpCard title="Jupiter Value vs Pricing Model Value"
            description="This chart displays how the Jupiter Engagement Values (TOV) compare with Pricing Model Engagement Values (TOV).  Differences in the two values that are greater than 25% are highlighted in red.">
            <ScatterChart />
            <p className="flex gap-1 text-caption text-gray-10">
              <span>¹</span>
              <span>Agreement line - this line is where Jupiter Values and Pricing Model Values are equal. Dots above and below it demonstrate variances.</span>
            </p>
          </DrpCard>
        </div>
        <DrpCard title="Margin Distribution">
          <Histogram title="Deals by as-priced EM% · dashed line = 40% floor" metric="EM%" bins={emBins} floorAt={3} />
          <Histogram title="Deals by net earnings % · dashed line = 5.5% floor" metric="NE%" bins={neBins} floorAt={2} />
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <LegendDot color={RED}>Below threshold</LegendDot>
            <LegendDot color={GREEN}>Threshold met</LegendDot>
            <LegendDash color={BLUE} dash="2 2">Metric floor</LegendDash>
          </div>
        </DrpCard>
      </div>
    </DrpSection>
  )
}
