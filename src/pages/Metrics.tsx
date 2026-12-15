import { useState, type ReactNode } from 'react'
import { PURSUIT_STAGES } from '../components/PursuitProgress'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Appear, Panel } from '../components/ui'
import { IconAlertSmall } from '../components/Icons'

/* Metrics Dashboard — data taken only from the provided screenshot. Styling reuses the app's
   summary cards, panels, tokens (blue-a, green-a, orange, red, gray tracks) and type scale. */

const tiles = [
  { label: 'Median days, intake → Deal Review', value: '27', note: '4 days vs prior 6 months', tone: 'good' as const },
  { label: 'Pursuits past stage target', value: '412', note: '38% of active · most in Solution Build', tone: 'alert' as const },
  { label: 'Intake completion within 7 days', value: '61%', note: 'target 85%', tone: 'neutral' as const },
  { label: 'Out of sync with Jupiter', value: '583', note: 'open here, closed in Jupiter', tone: 'alert' as const },
]

const throughput = [
  { month: 'Jun', ingested: 690, sent: 115 },
  { month: 'Jul', ingested: 725, sent: 130 },
  { month: 'Aug', ingested: 780, sent: 125 },
  { month: 'Sep', ingested: 735, sent: 140 },
  { month: 'Oct', ingested: 720, sent: 150 },
  { month: 'Nov', ingested: 700, sent: 148 },
]
const Y_MAX = 900
const Y_TICKS = [900, 600, 300, 0]

/** Same stages as My Work's stage filter and the Board (Ingested → Outcome). */
/** Median days per pursuit stage — same stages as the pursuit progress bar (PURSUIT_STAGES). */
const STAGE_DAYS: Record<(typeof PURSUIT_STAGES)[number], { days: number; target: number }> = {
  Ingested: { days: 1, target: 2 },
  Intake: { days: 9, target: 7 },
  'Team Assignment': { days: 2, target: 3 },
  'Solution Build': { days: 24, target: 21 },
  'Commercial Review': { days: 8, target: 10 },
  Outcome: { days: 4, target: 5 },
}
const stageTime = PURSUIT_STAGES.map((stage) => ({ stage, ...STAGE_DAYS[stage] }))
const STAGE_MAX = 30

const ageing = [
  { band: '0–7 days', count: 1180, color: 'bg-green-a' },
  { band: '8–30 days', count: 1210, color: 'bg-blue-a' },
  { band: '31–90 days', count: 640, color: 'bg-orange' },
  { band: '90+ days', count: 204, color: 'bg-red' },
]
const AGE_MAX = 1300

const capacity = [
  { week: 'Week of Nov 23', pct: 78 },
  { week: 'Week of Nov 30', pct: 96 },
  { week: 'Week of Dec 7', pct: 112 },
  { week: 'Week of Dec 14', pct: 71 },
]
const CAP_MAX = 120

/* ---------- Building blocks ---------- */

/** Horizontal bar row: label · track (optional target tick) · value. Text stays in text inks. */
function BarRow({ label, value, fraction, color, tick, title, onClick }: {
  label: string; value: string; fraction: number; color: string; tick?: number; title: string; onClick?: () => void
}) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag onClick={onClick} title={title} aria-label={title}
      className={`group grid w-full grid-cols-[minmax(96px,200px)_1fr_48px] items-center gap-3 rounded-[2px] py-1 text-left text-label ${onClick ? 'cursor-pointer hover:bg-gray-bg focus-visible:bg-gray-bg focus-visible:outline-none' : ''}`}>
      <span className="truncate">{label}</span>
      <span className="relative h-3 rounded-[2px] bg-outline-hover">
        <span className={`absolute inset-y-0 left-0 rounded-r-[4px] transition-[width] duration-700 ease-out ${color}`} style={{ width: `${Math.min(fraction, 1) * 100}%` }} />
        {tick !== undefined && <span aria-hidden className="absolute -inset-y-1 w-0.5 bg-black" style={{ left: `calc(${tick * 100}% - 1px)` }} />}
      </span>
      <span className="text-right tabular-nums">{value}</span>
    </Tag>
  )
}

const Footnote = ({ children }: { children: ReactNode }) => <p className="text-caption italic text-gray-10">{children}</p>

function Throughput() {
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="relative h-[280px] pl-10" role="img" aria-label="Throughput by month: pursuits ingested from Jupiter and sent to Deal Review, June to November">
        {/* grid + y axis */}
        {Y_TICKS.map((t) => (
          <div key={t} className="absolute left-10 right-0 flex items-center" style={{ bottom: `${(t / Y_MAX) * 100}%`, transform: 'translateY(50%)' }}>
            <span className="absolute -left-10 w-8 text-right text-caption tabular-nums text-gray-10">{t}</span>
            <span className={`h-px w-full ${t === 0 ? 'bg-gray-6' : 'bg-gray-2'}`} />
          </div>
        ))}
        {/* bars */}
        <div className="absolute inset-0 left-10 flex items-end justify-around px-2">
          {throughput.map((m, i) => (
            <div key={m.month} className="relative flex h-full w-[16%] items-end justify-center gap-0.5"
              onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}
              aria-label={`${m.month}: ${m.ingested} ingested, ${m.sent} sent to Deal Review`}>
              <span className={`w-[42%] rounded-t-[4px] bg-gray-6 transition-opacity ${hover !== null && hover !== i ? 'opacity-40' : ''}`} style={{ height: `${(m.ingested / Y_MAX) * 100}%` }} />
              <span className={`w-[42%] rounded-t-[4px] bg-blue-a transition-opacity ${hover !== null && hover !== i ? 'opacity-40' : ''}`} style={{ height: `${(m.sent / Y_MAX) * 100}%` }} />
              {hover === i && (
                <div role="tooltip" className="pointer-events-none absolute bottom-[calc(100%-8px)] z-10 w-max rounded-[2px] bg-black px-2 py-1 text-[12px] leading-4 text-white"
                  style={{ bottom: `calc(${(m.ingested / Y_MAX) * 100}% + 8px)` }}>
                  <p className="font-semibold">{m.month}</p>
                  <p className="tabular-nums">Ingested {m.ingested} · Sent {m.sent}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      {/* x axis */}
      <div className="flex justify-around pl-12 pr-2 text-label text-gray-10">
        {throughput.map((m) => <span key={m.month} className="w-[16%] text-center">{m.month}</span>)}
      </div>
      {/* legend */}
      <div className="flex flex-wrap gap-4 text-caption text-gray-10">
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-gray-6" />Ingested from Jupiter</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[2px] bg-blue-a" />Sent to Deal Review</span>
      </div>
      <table className="sr-only">
        <caption>Throughput by month</caption>
        <thead><tr><th>Month</th><th>Ingested from Jupiter</th><th>Sent to Deal Review</th></tr></thead>
        <tbody>{throughput.map((m) => <tr key={m.month}><td>{m.month}</td><td>{m.ingested}</td><td>{m.sent}</td></tr>)}</tbody>
      </table>
    </div>
  )
}

/* ---------- Page ---------- */

export function Metrics() {
  const navigate = useNavigate()
  const capColor = (p: number) => (p > 100 ? 'bg-red' : p >= 90 ? 'bg-orange' : 'bg-blue-a')

  return (
    <Layout title="Metrics Dashboard">
      <div className="flex flex-col gap-4">
        <Appear>
          <section aria-label="Key metrics" className="panel grid gap-4 p-4 sm:grid-cols-2 xl:grid-cols-4">
            {tiles.map((t) => (
              <div key={t.label} className="flex min-w-0 flex-col gap-0.5 rounded bg-gray-bg px-4 py-3">
                <span className="truncate text-caption font-semibold text-gray-10">{t.label}</span>
                <span className="text-stat tabular-nums">{t.value}</span>
                <span className={`flex items-center gap-1 truncate text-caption ${t.tone === 'good' ? 'text-green-a' : t.tone === 'alert' ? 'text-red' : 'text-gray-10'}`}>
                  {t.tone === 'good' && <span aria-hidden>▼</span>}
                  {t.tone === 'alert' && <IconAlertSmall />}
                  {t.tone === 'good' && <span className="sr-only">Down</span>}
                  {t.note}
                </span>
              </div>
            ))}
          </section>
        </Appear>

        <div className="grid gap-4 xl:grid-cols-2">
          <Appear delay={80} className="h-full">
            <Panel title="Throughput by month" className="h-full"><Throughput /></Panel>
          </Appear>

          <Appear delay={160} className="h-full">
            <Panel title="Where time goes (median days in stage)" className="h-full">
              <div className="flex flex-col gap-2 p-4">
                {stageTime.map((s) => {
                  const over = s.days > s.target
                  return (
                    <BarRow key={s.stage} label={s.stage} value={`${s.days} d`} fraction={s.days / STAGE_MAX} tick={s.target / STAGE_MAX}
                      color={over ? 'bg-red' : 'bg-blue-a'} onClick={() => navigate('/pursuits')}
                      title={`${s.stage}: median ${s.days} days, target ${s.target} days${over ? ' — over target' : ''}. Open pursuits.`} />
                  )
                })}
                <Footnote>Bars past the tick mark are over that stage's target. Click a bar for the pursuits in it.</Footnote>
              </div>
            </Panel>
          </Appear>

          <Appear delay={240} className="h-full">
            <Panel title="Ageing of active pursuits" className="h-full">
              <div className="flex flex-col gap-2 p-4">
                {ageing.map((a) => (
                  <BarRow key={a.band} label={a.band} value={String(a.count)} fraction={a.count / AGE_MAX} color={a.color}
                    title={`${a.band}: ${a.count} pursuits`} />
                ))}
                <Footnote>By days since last meaningful change, not since creation.</Footnote>
              </div>
            </Panel>
          </Appear>

          <Appear delay={320} className="h-full">
            <Panel title="Architect time for solutioning, next 4 weeks" className="h-full">
              <div className="flex flex-col gap-2 p-4">
                <p className="pb-1 text-caption text-gray-10">Pitch-building load from Workforce Optimization against pursuits arriving by expected RFP date. This is the pursuit team, not delivery staffing.</p>
                {capacity.map((c) => (
                  <BarRow key={c.week} label={c.week} value={`${c.pct}%`} fraction={c.pct / CAP_MAX} tick={100 / CAP_MAX} color={capColor(c.pct)}
                    title={`${c.week}: ${c.pct}% of available architect time${c.pct > 100 ? ' — over-committed' : ''}`} />
                ))}
                <Footnote>Tick = 100% of available architect time. Week of Dec 7 is over-committed: 6 RFPs due.</Footnote>
              </div>
            </Panel>
          </Appear>
        </div>
      </div>
    </Layout>
  )
}
