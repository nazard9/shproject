import { useMemo, useState } from 'react'
import { DrpSelect } from '../../ui'
import infoIcon from '../../assets/account/info-24.svg'
import arrowUpIcon from '../../assets/account/arrow-up.svg'
import externalIcon from '../../assets/account/external-link.svg'
import winIcon from '../../assets/account/win.svg'
import lossIcon from '../../assets/account/loss.svg'
import { ChartTooltip, EmptyState, SortHeader, SubTabs, Widget, arcPath, sortRows, useChartTip, type Sort, type TabProps } from './shared'

/* Figma 70:22317 "Deal Review Platform - Account" (Account tab). */

/* ---------- Account Intro (70:22332) ---------- */

const products = [
  { platform: 'Siemens', product: 'SIEMENS PLM', deals: 11, value: 51.69 },
  { platform: 'SAP*', product: 'SAP', deals: 18, value: 36.12 },
  { platform: 'Google*', product: 'GOOGLE CLOUD PLATFORM', deals: 65, value: 35.08 },
  { platform: 'SAP*', product: 'SAP S/4HANA ON PREMISE', deals: 9, value: 29.71 },
]
type ProductKey = 'platform' | 'product' | 'deals' | 'value'
const introTabs = ['Summary', 'Product', 'Offering'] as const
const money = (m: number) => `$${m.toFixed(2)}M`

function ValueCell({ value, max }: { value: number; max: number }) {
  return (
    <td className="relative p-0">
      <span aria-hidden className="absolute inset-y-0 left-0 bg-blue-pressed transition-[width] duration-700" style={{ width: `${(value / max) * 59}%` }} />
      <span className="relative block px-4 tabular-nums">{money(value)}</span>
    </td>
  )
}

function AccountIntro() {
  const [tab, setTab] = useState<(typeof introTabs)[number]>('Product')
  const [platform, setPlatform] = useState('All')
  const [sort, setSort] = useState<Sort<ProductKey>>({ key: 'value', dir: 'desc' })
  const filtered = products.filter((p) => platform === 'All' || p.platform === platform)
  const rows = sortRows(filtered, sort, (r, k) => r[k])
  const summary = useMemo(() => {
    const m = new Map<string, { platform: string; product: string; deals: number; value: number }>()
    filtered.forEach((p) => {
      const s = m.get(p.platform) ?? { platform: p.platform, product: '', deals: 0, value: 0 }
      m.set(p.platform, { ...s, deals: s.deals + p.deals, value: s.value + p.value })
    })
    return sortRows([...m.values()], sort?.key === 'product' ? null : (sort as Sort<'platform' | 'deals' | 'value'>), (r, k) => r[k])
  }, [filtered, sort])
  const max = Math.max(...products.map((p) => p.value))
  return (
    <Widget title="Account Intro" right={<DrpSelect label="Growth platform" value={platform} onChange={setPlatform} width={261} options={['All', ...new Set(products.map((p) => p.platform))]} />}>
      <div className="flex h-[261px] flex-col overflow-hidden rounded-sm border border-gray-2">
        <SubTabs tabs={introTabs} value={tab} onChange={setTab} label="Account intro view" className="border-b border-gray-2" />
        <div className="min-h-0 flex-1 overflow-auto">
          {tab === 'Offering' ? <EmptyState>No offerings recorded for this account yet.</EmptyState> : (
            <table className="w-full min-w-[560px] table-fixed text-left text-body">
              <thead className="sticky top-0 z-[1] bg-white shadow-[inset_0_-1px_0_#D0D0CE]">
                <tr>
                  <SortHeader label="Growth Platforms" k="platform" sort={sort} onSort={setSort} width="30%" />
                  {tab === 'Product' && <SortHeader label="Growth Platforms Product" k="product" sort={sort} onSort={setSort} width="29%" />}
                  <SortHeader label="Deal Count" k="deals" sort={sort} onSort={setSort} width="19%" />
                  <SortHeader label="Value" k="value" sort={sort} onSort={setSort} />
                </tr>
              </thead>
              <tbody>
                {(tab === 'Product' ? rows : summary).map((r, i) => (
                  <tr key={i} className="h-12 border-b border-gray-2 last:border-b-0 hover:bg-gray-bg">
                    <td className="truncate px-4">{r.platform}</td>
                    {tab === 'Product' && <td className="truncate px-4" title={r.product}>{r.product}</td>}
                    <td className="px-4 tabular-nums">{r.deals}</td>
                    <ValueCell value={r.value} max={max} />
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Widget>
  )
}

/* ---------- Win/Loss History Summary (70:22438) ---------- */

const pursuits = [
  { name: 'Pursuit 1', result: 'Win', date: '2025-10-17' },
  { name: 'Pursuit 2', result: 'Loss', date: '2025-09-09' },
  { name: 'Pursuit 3', result: 'Loss', date: '2025-11-12' },
  { name: 'Pursuit 4', result: 'Win', date: '2025-12-21' },
] as const
type PursuitKey = 'name' | 'result' | 'date'
const wlTabs = ['All', 'Win', 'Loss'] as const
const periods = ['All', 'Q3 2025', 'Q4 2025']
const fmtDate = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
const quarter = (d: string) => `Q${Math.ceil(Number(d.slice(5, 7)) / 3)} ${d.slice(0, 4)}`
const totals = [
  { name: 'Win', value: 3168, color: '#43B02A' },
  { name: 'Loss', value: 1819, color: '#FFCD00' },
]

function WinLossDonut() {
  const { tip, show, hide } = useChartTip()
  const total = totals.reduce((s, t) => s + t.value, 0)
  let a = 0
  const segs = totals.map((t) => { const s = { ...t, a0: a, a1: a + (t.value / total) * 360 }; a = s.a1; return s })
  return (
    <div className="flex w-[180px] shrink-0 flex-col items-center gap-6 self-center sm:self-start">
      <div data-chart className="relative size-[180px]" onMouseLeave={hide}>
        <svg viewBox="0 0 180 180" width={180} height={180} role="img" aria-label={`${total} pursuits: ${totals.map((t) => `${t.name} ${t.value}`).join(', ')}`}>
          <circle cx={90} cy={90} r={90} fill="#F5F5F5" />
          {segs.map((s) => (
            <path key={s.name} d={arcPath(90, 90, 81, 65, s.a0, s.a1)} fill={s.color} stroke="#F5F5F5" strokeWidth={2}
              className="cursor-pointer transition-[filter] hover:brightness-95"
              onMouseMove={(e) => show(e, s.name, `${s.value.toLocaleString('en-US')} pursuits · ${Math.round((s.value / total) * 100)}%`)} />
          ))}
          <circle cx={90} cy={90} r={65} fill="#fff" />
        </svg>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[24px] leading-7 tabular-nums">{String(total).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}</span>
          <span className="text-[10px] uppercase leading-[14px] text-gray-9">Pursuits</span>
        </div>
        <ChartTooltip tip={tip} />
      </div>
      <ul className="flex w-[164px] flex-col gap-4" aria-label="Legend">
        {totals.map((t) => (
          <li key={t.name} className="flex items-center gap-4 text-caption">
            <span className="flex flex-1 items-center gap-2 text-gray-11"><span aria-hidden className="size-2 rounded-full" style={{ background: t.color }} />{t.name}</span>
            <span className="font-semibold tabular-nums">{t.value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function WinLoss() {
  const [tab, setTab] = useState<(typeof wlTabs)[number]>('All')
  const [period, setPeriod] = useState('All')
  const [sort, setSort] = useState<Sort<PursuitKey>>(null)
  const rows = sortRows(pursuits.filter((p) => (tab === 'All' || p.result === tab) && (period === 'All' || quarter(p.date) === period)), sort, (r, k) => r[k])
  return (
    <Widget title="Win/Loss History Summary" right={<DrpSelect label="Period" value={period} onChange={setPeriod} width={261} options={periods} />} className="flex-1">
      <div className="flex flex-col gap-5 sm:flex-row">
        <div className="flex h-[261px] min-w-0 flex-1 flex-col overflow-hidden rounded-sm border border-gray-2">
          <SubTabs tabs={wlTabs} value={tab} onChange={setTab} label="Win/loss filter" className="border-b border-gray-2" />
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[380px] table-fixed text-left text-body">
              <thead className="sticky top-0 z-[1] bg-white shadow-[inset_0_-1px_0_#D0D0CE]">
                <tr>
                  <SortHeader label="Pursuit" k="name" sort={sort} onSort={setSort} />
                  <SortHeader label="Win/Loss" k="result" sort={sort} onSort={setSort} width={124} />
                  <SortHeader label="Date" k="date" sort={sort} onSort={setSort} width={124} />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.name} className="h-12 border-b border-gray-2 last:border-b-0 hover:bg-gray-bg">
                    <td className="truncate px-4">{p.name}</td>
                    <td className="px-4"><span className="flex items-center gap-2"><img src={p.result === 'Win' ? winIcon : lossIcon} width={24} height={24} alt="" />{p.result}</span></td>
                    <td className="whitespace-nowrap px-4">{fmtDate(p.date)}</td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={3}><EmptyState>No pursuits match these filters.</EmptyState></td></tr>}
              </tbody>
            </table>
          </div>
        </div>
        <WinLossDonut />
      </div>
    </Widget>
  )
}

/* ---------- Revenue and Earnings (70:22560) ---------- */

function Kpi({ label, value, deltas, className = '' }: { label: string; value: string; deltas: string[]; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col justify-center gap-2 rounded bg-gray-bg p-3 ${className}`}>
      <p className="text-caption font-semibold">{label}</p>
      <p className="text-stat font-semibold text-[#007680]">{value}</p>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption">
        {deltas.length > 1 && <><span>{deltas[0]}</span><span aria-hidden className="h-3.5 w-px bg-[#BBBCBC]" /></>}
        <span className="flex items-center gap-2 whitespace-nowrap">{deltas[deltas.length - 1]}<img src={arrowUpIcon} width={24} height={24} alt="increase" /></span>
      </div>
    </div>
  )
}

function RevenueEarnings() {
  return (
    <Widget title="Revenue and Earnings" right={
      <span className="flex items-center gap-1 text-body">FY26 Periods 1-7
        <img src={infoIcon} width={24} height={24} alt="Fiscal year 2026, periods 1 to 7" title="Figures cover FY26 periods 1–7" />
      </span>}>
      <div className="grid gap-4 sm:grid-cols-[minmax(0,300fr)_minmax(0,143fr)_minmax(0,143fr)]">
        <Kpi label="Revenue" value="$1.1B" deltas={['16% of Business Revenue', '14% vs Prior']} />
        <Kpi label="EM$" value="$446M" deltas={['21% vs Prior']} />
        <Kpi label="EM%" value="41%" deltas={['23% vs Prior']} />
      </div>
    </Widget>
  )
}

/* ---------- Key Decision Makers & Relationships (70:22593) ---------- */

const people = [
  { name: 'Kyle Crocket', title: 'CAO (Chief Accounting Officer)', strength: 91 },
  { name: 'Marin Gjaja', title: 'CSO (Chief Strategy Officer)', strength: 65 },
  { name: 'Sherry House', title: 'CFO (Chief Financial Officer)', strength: 83 },
  { name: 'Patrick Milligan', title: 'PMO Director', strength: 29 },
  { name: 'Janiffer Waldo', title: 'CHRO (Chief Human Resources Officer)', strength: null },
]
const kdmTabs = ['C-suit', 'Executives', 'Our Firm', 'Key Decision Maker'] as const

function DecisionMakers({ notify }: { notify: TabProps['notify'] }) {
  const [tab, setTab] = useState<(typeof kdmTabs)[number]>('C-suit')
  const [sort, setSort] = useState<Sort<'title'>>(null)
  const rows = sortRows(people, sort, (r) => r.title)
  return (
    <Widget title="Key Decision Makers & Relationships" className="flex-1">
      <div className="overflow-hidden rounded-sm border border-gray-2">
        <div className="flex items-center gap-4 border-b border-gray-2 pr-4">
          <SubTabs tabs={kdmTabs} value={tab} onChange={setTab} label="Decision maker group" className="flex-1" />
          <a href="#" onClick={(e) => { e.preventDefault(); notify('info', 'Opens in IQ', 'Relationship data would open in the IQ tool.') }}
            className="flex shrink-0 items-center gap-1 rounded-sm text-btn font-semibold text-blue-a hover:underline">
            View in IQ <img src={externalIcon} width={20} height={20} alt="" />
          </a>
        </div>
        {tab !== 'C-suit' ? <EmptyState>No {tab.toLowerCase()} contacts recorded for this account.</EmptyState> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] table-fixed text-left text-body">
              <thead className="shadow-[inset_0_-1px_0_#D0D0CE]">
                <tr>
                  <th scope="col" className="h-10 w-[40%] px-4 text-caption font-semibold text-gray-9">Name</th>
                  <SortHeader label="Title" k="title" sort={sort} onSort={setSort} />
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.name} className="border-b border-gray-2 last:border-b-0 hover:bg-gray-bg">
                    <td className="px-4 py-3 align-top">
                      {p.strength == null ? <span className="leading-6">{p.name}</span> : (
                        <div className="flex w-fit flex-col gap-1">
                          <a href="#" onClick={(e) => { e.preventDefault(); notify('info', p.name, p.title) }} className="text-blue-a hover:underline">{p.name}</a>
                          <span role="meter" aria-label={`Relationship strength with ${p.name}`} aria-valuenow={p.strength} aria-valuemin={0} aria-valuemax={100}
                            title={`Relationship strength ${p.strength}%`} className="relative h-1.5 w-[103px] overflow-hidden rounded-full bg-gray-bg">
                            <span className="absolute inset-y-0 left-0 rounded-full bg-green-a transition-[width] duration-700" style={{ width: `${p.strength}%` }} />
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-middle">{p.title}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Widget>
  )
}

export function AccountDeepDive({ notify }: TabProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-subtitle">Account Deep Dive <span className="mx-1">/</span> Ford Motor Company</p>
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
          <AccountIntro />
          <WinLoss />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <RevenueEarnings />
          <DecisionMakers notify={notify} />
        </div>
      </div>
    </div>
  )
}
