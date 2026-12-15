import { useState } from 'react'
import { ChartTooltip, arcPath, useChartTip } from './shared'

/* Figma 70:25420 "Deal Review Platform - Account Background" → content 70:25429 "Performance review dashboard". */

const metrics = [
  { label: 'FULL YEAR 2025 REVENUE', value: '$65.2B', delta: '12.1% YoY growth' },
  { label: 'Q1 2026 PERFORMANCE', value: '$16.8B', delta: '2.4% above target' },
]

const businessLines = [
  { name: 'Consulting', share: 45, color: '#95BD45' },
  { name: 'Audit', share: 25, color: '#000000' },
  { name: 'Tax & Legal', share: 15, color: '#3D3D3D' },
  { name: 'Risk Advisory', share: 15, color: '#9F9F9F' },
]

const regions = [
  { name: 'Americas', growth: 9 },
  { name: 'EMEA', growth: 11 },
  { name: 'APAC', growth: 16 },
]

const outlook = [
  { title: 'AI Transformation', text: 'Scaling Generative AI audits across 40+ markets. Expected efficiency gain: 30%.' },
  { title: 'Green Finance', text: 'ESG consulting portfolio increased by 22% in Q1 alone.' },
  { title: 'Risk Mitigation', text: 'Strategic reserves adjusted for FY26 geopolitical volatility.' },
]

function Card({ title, children, className = '' }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`flex min-w-0 flex-col gap-2 rounded border border-gray-2 bg-white p-4 ${className}`}>
      <h2 className="text-subtitle font-semibold">{title}</h2>
      {children}
    </section>
  )
}

function RevenueDonut() {
  const { tip, show, hide } = useChartTip()
  const [active, setActive] = useState<string | null>(null)
  let a = 0
  const segs = businessLines.map((b) => { const s = { ...b, a0: a, a1: a + b.share * 3.6 }; a = s.a1; return s })
  return (
    <div className="flex flex-col items-center gap-4">
      <div data-chart className="relative size-64" onMouseLeave={() => { hide(); setActive(null) }}>
        <svg viewBox="0 0 256 256" width={256} height={256} role="img"
          aria-label={`FY2025 revenue by business line: ${businessLines.map((b) => `${b.name} ${b.share}%`).join(', ')}`}>
          {segs.map((s) => (
            <path key={s.name} d={arcPath(128, 128, 128, 64, s.a0, s.a1)} fill={s.color} stroke="#fff" strokeWidth={2} strokeLinejoin="round"
              className="cursor-pointer transition-opacity duration-150" opacity={active && active !== s.name ? 0.35 : 1}
              onMouseMove={(e) => { show(e, s.name, `${s.share}% of FY2025 revenue`); setActive(s.name) }} />
          ))}
        </svg>
        <ChartTooltip tip={tip} />
      </div>
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-1" aria-label="Legend">
        {businessLines.map((b) => (
          <li key={b.name}>
            <button onMouseEnter={() => setActive(b.name)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(b.name)} onBlur={() => setActive(null)}
              className={`flex items-center gap-1.5 text-caption text-gray-10 transition-opacity ${active && active !== b.name ? 'opacity-40' : ''}`}>
              <span aria-hidden className="h-2 w-3.5" style={{ background: b.color }} />
              {b.name} <span className="sr-only">{b.share}%</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function RegionalGrowth() {
  const { tip, show, hide } = useChartTip()
  const ticks = [16, 14, 12, 10, 8, 6, 4, 2, 0]
  const max = 16
  return (
    <div data-chart className="relative flex h-[286px] w-full flex-col pr-4 pt-1" onMouseLeave={hide}>
      <div className="relative flex min-h-0 flex-1">
        {/* y-axis labels */}
        <div aria-hidden className="relative w-8 shrink-0">
          {ticks.map((t) => (
            <span key={t} className="absolute right-2 -translate-y-1/2 text-caption text-gray-10 tabular-nums" style={{ top: `${((max - t) / max) * 100}%` }}>{t}</span>
          ))}
        </div>
        {/* plot */}
        <div className="relative min-w-0 flex-1" role="img" aria-label={`Regional growth: ${regions.map((r) => `${r.name} ${r.growth}%`).join(', ')}`}>
          {ticks.map((t) => (
            <div key={t} aria-hidden className={`absolute inset-x-0 h-px ${t === 0 ? 'bg-gray-2' : 'bg-[#ECECEB]'}`} style={{ top: `${((max - t) / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 grid grid-cols-3">
            {regions.map((r) => (
              <div key={r.name} className="relative flex items-end justify-center border-l border-[#ECECEB] last:border-r">
                <div className="group flex h-full w-[56%] cursor-pointer items-end"
                  onMouseMove={(e) => show(e, r.name, `${r.growth}% growth`)}>
                  <div className="w-full rounded-t-[4px] bg-[#95BD45] transition-[filter,height] duration-500 group-hover:brightness-90" style={{ height: `${(r.growth / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden className="ml-8 grid h-6 grid-cols-3 pt-2">
        {regions.map((r) => <span key={r.name} className="text-center text-caption text-gray-10">{r.name}</span>)}
      </div>
      <ChartTooltip tip={tip} />
    </div>
  )
}

export function AccountBackground() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex min-h-[72px] items-center gap-4 rounded bg-black p-4">
        <div className="min-w-0 flex-1">
          <p className="text-header font-semibold text-white">Performance Review <span className="text-[#95BD45]">2025-2026</span></p>
          <p className="mt-1 text-tiny font-bold uppercase text-gray-2">Internal Strategy Document | Strictly Confidential</p>
        </div>
        <span className="shrink-0 text-header font-bold text-white">Logo<span className="text-green-d">.</span></span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {metrics.map((m) => (
          <div key={m.label} className="flex h-24 min-w-0 flex-col justify-center gap-1 rounded border border-gray-2 bg-white px-4 py-3">
            <p className="truncate text-tiny font-bold uppercase text-gray-10">{m.label}</p>
            <p className="text-[26px] font-bold leading-8">{m.value}</p>
            <p className="truncate text-caption text-[#267532]"><span aria-label="Up">↑</span> {m.delta}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="FY2025 Revenue by Business Line" className="min-h-[368px]"><RevenueDonut /></Card>
        <Card title="Regional Growth Tracker (%)" className="min-h-[368px]"><RegionalGrowth /></Card>
      </div>

      <Card title="Q1 2026 Strategic Outlook">
        <div className="grid gap-4 md:grid-cols-3">
          {outlook.map((o) => (
            <div key={o.title} className="min-h-20 rounded bg-gray-bg p-3">
              <h3 className="text-body font-semibold text-[#416822]">{o.title}</h3>
              <p className="text-caption">{o.text}</p>
            </div>
          ))}
        </div>
      </Card>

      <p className="text-center text-caption text-gray-10">© 2026 Logo. All rights reserved. For internal use only.</p>
    </div>
  )
}
