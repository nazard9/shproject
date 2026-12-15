import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClearFilters, DrpCard, DrpSection, DrpSelect, DrpTable, MaskIcon } from '../ui'
import { drpPursuitUrl } from '../data'
import calendarIcon from '../assets/auto-approval/calendar.svg'
import chartIcon from '../assets/auto-approval/chart.svg'
import tableIcon from '../assets/auto-approval/table.svg'

/* Figma 70:23899 — Leadership Dashboard › Auto Approval. Values are the ones shown in the design. */

const OFFERINGS = ['OP', 'All offerings', 'Cloud', 'Cyber', 'Enterprise Apps']

/* ── Date range filter (Figma "date picker", 240px) ────────────────────────────────── */

const fmtDate = (iso: string) => {
  const [y, m, d] = iso.split('-')
  return `${m}/${d}/${y}`
}

function DateRange({ from, to, onChange }: { from: string; to: string; onChange: (from: string, to: string) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc) }
  }, [open])
  const text = from || to ? `${from ? fmtDate(from) : 'MM/DD/YYYY'} - ${to ? fmtDate(to) : 'MM/DD/YYYY'}` : ''

  return (
    <div ref={ref} className="relative h-8 w-[240px] shrink-0">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label="Date range" onClick={() => setOpen((o) => !o)}
        className={`flex h-8 w-full items-center border bg-white pl-[7px] pr-[3px] text-left text-body outline-none ${open ? 'border-blue-a' : 'border-gray-6'}`}>
        <span className={`min-w-0 flex-1 truncate ${text ? 'text-black' : 'text-gray-6'}`}>{text || 'MM/DD/YYYY - MM/DD/YYYY'}</span>
        <MaskIcon src={calendarIcon} size={24} className="text-gray-6" />
      </button>
      {open && (
        <div role="dialog" aria-label="Choose date range"
          className="absolute right-0 top-9 z-40 flex w-[240px] flex-col gap-3 border border-gray-2 bg-white p-4 shadow-[0_8px_16px_rgba(0,0,0,0.1)]">
          <label className="flex flex-col gap-1 text-caption text-gray-10">From
            <input type="date" value={from} max={to || undefined} onChange={(e) => onChange(e.target.value, to)}
              className="h-8 border border-gray-6 px-2 text-body text-black outline-none focus:border-blue-a" />
          </label>
          <label className="flex flex-col gap-1 text-caption text-gray-10">To
            <input type="date" value={to} min={from || undefined} onChange={(e) => onChange(from, e.target.value)}
              className="h-8 border border-gray-6 px-2 text-body text-black outline-none focus:border-blue-a" />
          </label>
          <button type="button" onClick={() => setOpen(false)}
            className="h-8 self-end rounded-[2px] bg-blue-a px-4 text-btn-md font-semibold text-white hover:bg-[#006A96]">Apply</button>
        </div>
      )}
    </div>
  )
}

/* ── Auto Approval Funnel ──────────────────────────────────────────────────────────── */

const funnel = [
  { status: 'Pending Pricing Model Upload', count: 40, fees: '$24M', eligible: '59%' },
  { status: 'Auto approved', count: 64, fees: '$38.5M', eligible: '100%' },
  { status: 'Exception approved', count: 14, fees: '$36.5M', eligible: '98%' },
  { status: 'Ineligible for auto approval', count: 39, fees: '$24M', eligible: '59%' },
  { status: 'Failed threshold', count: 34, fees: '$22.8M', eligible: '56%' },
]

function FunnelTable() {
  const navigate = useNavigate()
  const max = Math.max(...funnel.map((f) => f.count))
  return (
    <div className="overflow-x-auto border border-gray-2">
      <table className="w-full min-w-[720px] table-fixed text-left">
        <thead>
          <tr className="h-10 border-b border-gray-2">
            <th scope="col" className="w-[300px] px-4 text-caption font-semibold text-gray-9">Statuses</th>
            <th scope="col" className="px-4 text-caption font-semibold text-gray-9">Number of Pursuits</th>
            <th scope="col" className="w-[180px] px-4 text-caption font-semibold text-gray-9">Engagement Fees (TOV)</th>
            <th scope="col" className="w-[165px] px-4 text-caption font-semibold text-gray-9">% of Eligible</th>
          </tr>
        </thead>
        <tbody>
          {funnel.map((f) => (
            <tr key={f.status} onClick={() => navigate('/drp/pursuits')}
              className="h-10 cursor-pointer border-b border-gray-2 text-body transition-colors last:border-b-0 hover:bg-gray-bg">
              <th scope="row" className="truncate px-4 font-normal">{f.status}</th>
              <td className="relative p-0">
                <span aria-hidden className="absolute inset-y-0 left-0 bg-blue-pressed transition-[width] duration-700 ease-out" style={{ width: `${(f.count / max) * 46}%` }} />
                <span className="relative px-4 tabular-nums">{f.count}</span>
              </td>
              <td className="px-4 tabular-nums">{f.fees}</td>
              <td className="px-4 tabular-nums">{f.eligible}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ── Auto Approval Outcomes (grouped bars per week) ────────────────────────────────── */

const SERIES = [
  { key: 'auto', label: 'Auto Approved', color: '#009A44' },        // Secondary / Green 5
  { key: 'exception', label: 'Exception Approved', color: '#00A3E0' }, // Secondary / Blue 3
  { key: 'failed', label: 'Failed Threshold', color: '#FFCD00' },    // Functional / Yellow
  { key: 'ineligible', label: 'Ineligible for Auto Approval', color: '#DA291C' }, // Functional / Red
] as const
const weeks: { week: string; values: [number, number, number, number] }[] = [
  { week: 'Oct 15 - Nov 2, 2026', values: [9, 7, 12, 13] },
  { week: 'Oct 15 - Nov 2, 2026', values: [19, 12, 20, 23] },
  { week: 'Nov 3 - Nov 10, 2026', values: [10, 10, 14, 11] },
  { week: 'Oct 17 - Oct 24, 2026', values: [19, 10, 21, 22] },
  { week: 'Oct 17 - Oct 24, 2026', values: [20, 9, 16, 17] },
  { week: 'Oct 17 - Oct 24, 2026', values: [17, 15, 8, 16] },
]
const O_TICKS = [21, 14, 7, 0]
const O_MAX = 24.5 // half a step of headroom above the top tick so the tallest bars (23) fit, as in the design
const O_H = 132

function OutcomesChart() {
  const [hover, setHover] = useState<string | null>(null)
  const y = (v: number) => O_H * (1 - v / O_MAX)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <div className="flex w-4 shrink-0 items-center justify-center" style={{ height: O_H + 24 }}>
          <span className="-rotate-90 whitespace-nowrap text-caption">#&nbsp;of Pursuits</span>
        </div>
        <div aria-hidden className="relative w-5 shrink-0 text-right text-caption text-gray-10" style={{ height: O_H + 24 }}>
          {O_TICKS.map((t) => <span key={t} className="absolute right-0 -translate-y-1/2" style={{ top: 16 + y(t) }}>{t}</span>)}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="relative" style={{ height: O_H + 16 }}>
            {O_TICKS.map((t) => <div key={t} aria-hidden className="absolute inset-x-0 h-px bg-gray-2" style={{ top: 16 + y(t) }} />)}
            <div className="absolute inset-x-0 bottom-0 flex items-end" style={{ height: O_H + 16 }} role="list" aria-label="Auto approval outcomes by week">
              {weeks.map((w, wi) => (
                <div key={wi} role="listitem" aria-label={`${w.week}: ${SERIES.map((s, si) => `${s.label} ${w.values[si]}`).join(', ')}`}
                  className="flex h-full min-w-0 flex-1 items-end justify-center gap-4 px-1">
                  {SERIES.map((s, si) => {
                    const id = `${wi}-${si}`
                    const v = w.values[si]
                    return (
                      <div key={s.key} tabIndex={0} aria-label={`${w.week}, ${s.label}: ${v}`}
                        onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(id)} onBlur={() => setHover(null)}
                        className="relative -mx-1.5 flex w-[22px] shrink-0 cursor-default flex-col items-center justify-end px-1.5 outline-none" style={{ height: '100%' }}>
                        <span className="text-[10px] font-semibold leading-4">{v}</span>
                        <span className="w-2.5 rounded-t-[2px] transition-[height,opacity] duration-700 ease-out"
                          style={{ height: (v / O_MAX) * O_H, background: s.color, opacity: hover === null || hover === id ? 1 : 0.55 }} />
                        {hover === id && (
                          <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 whitespace-nowrap border border-gray-2 bg-white px-3 py-2 text-caption shadow-[0_8px_16px_rgba(0,0,0,0.1)]">
                            <span className="block text-gray-10">{w.week}</span>
                            <span className="flex items-center gap-2">
                              <span aria-hidden className="h-0.5 w-3" style={{ background: s.color }} />
                              <b className="font-semibold">{v}</b> {s.label}
                            </span>
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div aria-hidden className="flex text-center text-caption text-gray-10">
            {weeks.map((w, i) => <span key={i} className="min-w-0 flex-1 truncate">{w.week}</span>)}
          </div>
          <p className="text-center text-caption">Weeks</p>
        </div>
      </div>
      <Legend />
    </div>
  )
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {SERIES.map((s) => (
        <span key={s.key} className="flex items-center gap-2 text-caption text-gray-10">
          <span aria-hidden className="size-2 rounded-full" style={{ background: s.color }} />{s.label}
        </span>
      ))}
    </div>
  )
}

function OutcomesTable() {
  return (
    <DrpTable
      columns={[{ key: 'week', label: 'Week' }, ...SERIES.map((s) => ({ key: s.key, label: s.label, align: 'right' as const }))]}
      rows={weeks.map((w) => ({ week: w.week, ...Object.fromEntries(SERIES.map((s, i) => [s.key, w.values[i]])) }))}
    />
  )
}

/** Figma "segment control": two 40×32 icon segments, selected = black fill + white icon. */
function ViewToggle({ value, onChange }: { value: 'chart' | 'table'; onChange: (v: 'chart' | 'table') => void }) {
  const seg = (v: 'chart' | 'table', icon: string, label: string, cls: string) => (
    <button type="button" aria-label={label} aria-pressed={value === v} onClick={() => onChange(v)}
      className={`flex h-8 w-10 items-center justify-center border border-gray-6 transition-colors ${cls} ${value === v ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-bg'}`}>
      <MaskIcon src={icon} size={24} />
    </button>
  )
  return (
    <div role="group" aria-label="Display as" className="-my-1 flex">
      {seg('chart', chartIcon, 'Chart view', 'rounded-l-[2px]')}
      {seg('table', tableIcon, 'Table view', '-ml-px rounded-r-[2px]')}
    </div>
  )
}

/* ── Auto Approval Exceptions ──────────────────────────────────────────────────────── */

type Exception = {
  id: string; name: string; client: string
  em: number; emDiff?: number; ne: number; neDiff?: number
  approver: string; requester: string; date: string
}
const exceptions: Exception[] = [
  { id: 'JO-8160117', name: 'Creative/UX Contracting Capacity', client: 'Amazon', em: 41, ne: 0.2, neDiff: -5.3, approver: 'T. Lindqvist', requester: 'S. Patel', date: 'Oct 17, 2025' },
  { id: 'JO-8160118', name: 'HR Cloud Technology Transformation (Oracle) - Oracle HCM', client: 'Oracle', em: 34, emDiff: -6, ne: 8.2, approver: 'T. Lindqvist', requester: 'E. Johnson', date: 'Sep 09, 2025' },
  { id: 'JO-8160119', name: 'Scout Order fulfilment transformation', client: 'Microsoft', em: 43, ne: 1.4, neDiff: -4.1, approver: 'S. Patel', requester: 'E. Johnson', date: 'Nov 12, 2025' },
  { id: 'JO-8160120', name: 'Creative/UX Contracting Capacity', client: 'Oracle', em: 45, ne: 1.5, neDiff: -4.0, approver: 'J. Whitfield (Proxy)', requester: 'S. Patel', date: 'Dec 21, 2025' },
  { id: 'JO-8160121', name: 'HR Cloud Technology Transformation (Oracle)', client: 'Oracle', em: 55, ne: 2.0, neDiff: -3.5, approver: 'S. Patel', requester: 'T. Lindqvist', date: 'Oct 17, 2025' },
  { id: 'JO-8160122', name: 'Scout Order fulfilment transformation', client: 'Amazon', em: 46, ne: 2.6, neDiff: -2.9, approver: 'T. Lindqvist', requester: 'E. Johnson', date: 'Dec 21, 2025' },
  { id: 'JO-8160123', name: 'Creative/UX Contracting Capacity', client: 'Amazon', em: 56, ne: 1.3, neDiff: -4.2, approver: 'J. Whitfield', requester: 'E. Johnson', date: 'Nov 12, 2025' },
  { id: 'JO-8160124', name: 'HR Cloud Technology Transformation (Oracle)', client: 'Apple', em: 32, emDiff: -8, ne: 8.2, approver: 'T. Lindqvist', requester: 'T. Lindqvist', date: 'Dec 21, 2025' },
  { id: 'JO-8160125', name: 'Scout Order fulfilment transformation', client: 'Microsoft', em: 29, emDiff: -11, ne: 5.2, neDiff: -0.3, approver: 'J. Whitfield', requester: 'T. Lindqvist', date: 'Sep 09, 2025' },
  { id: 'JO-8160126', name: 'HR Cloud Technology Transformation (Oracle)', client: 'Oracle', em: 41, ne: 3.2, neDiff: -2.3, approver: 'S. Patel (Proxy)', requester: 'S. Patel', date: 'Nov 12, 2025' },
]

/** Value + shortfall vs. floor; red when the metric missed its floor (a diff is present). */
function Metric({ value, diff, decimals }: { value: number; diff?: number; decimals: number }) {
  const f = (n: number) => `${n.toFixed(decimals)}%`
  if (diff === undefined) return <>{f(value)}</>
  return <span className="text-red">{f(value)} ({f(diff)})</span>
}

function ExceptionsTable() {
  const navigate = useNavigate()
  const th = 'whitespace-nowrap px-4 text-caption font-semibold text-gray-9'
  return (
    <div className="overflow-x-auto border border-gray-2">
      <table className="w-full min-w-[1240px] table-fixed text-left text-caption">
        <thead>
          <tr className="h-10 border-b border-gray-2">
            <th scope="col" className={`${th} w-[100px]`}>Pursuit ID</th>
            <th scope="col" className={th}>Pursuit name</th>
            <th scope="col" className={`${th} w-[180px]`}>Client name</th>
            <th scope="col" className={`${th} w-[120px]`}>EM% (Diff.)</th>
            <th scope="col" className={`${th} w-[120px]`}>NE% (Diff.)</th>
            <th scope="col" className={`${th} w-[160px]`}>Exception Approver</th>
            <th scope="col" className={`${th} w-[160px]`}>Exception Requester</th>
            <th scope="col" className={`${th} w-[124px]`}>Approval Date</th>
          </tr>
        </thead>
        <tbody>
          {exceptions.map((r) => (
            <tr key={r.id} onClick={() => navigate(drpPursuitUrl(r.id))}
              className="h-8 cursor-pointer border-b border-gray-2 transition-colors last:border-b-0 hover:bg-gray-bg">
              <td className="px-4">
                <a href={drpPursuitUrl(r.id)} onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(drpPursuitUrl(r.id)) }}
                  className="text-blue-a hover:underline">{r.id}</a>
              </td>
              <td className="truncate px-4" title={r.name}>{r.name}</td>
              <td className="truncate px-4">{r.client}</td>
              <td className="px-4 tabular-nums"><Metric value={r.em} diff={r.emDiff} decimals={0} /></td>
              <td className="px-4 tabular-nums"><Metric value={r.ne} diff={r.neDiff} decimals={1} /></td>
              <td className="truncate px-4">{r.approver}</td>
              <td className="truncate px-4">{r.requester}</td>
              <td className="whitespace-nowrap px-4">{r.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function AutoApproval() {
  const [offering, setOffering] = useState(OFFERINGS[0])
  const [range, setRange] = useState({ from: '', to: '' })
  const [view, setView] = useState<'chart' | 'table'>('chart')
  const dirty = offering !== OFFERINGS[0] || !!range.from || !!range.to

  return (
    <DrpSection title="Auto Approval" controls={<>
      <DrpSelect label="Offering" value={offering} options={OFFERINGS} onChange={setOffering} />
      <DateRange from={range.from} to={range.to} onChange={(from, to) => setRange({ from, to })} />
      <ClearFilters disabled={!dirty} onClick={() => { setOffering(OFFERINGS[0]); setRange({ from: '', to: '' }) }} />
    </>}>
      <div className="flex flex-col gap-4 p-4">
        <DrpCard title="Auto Approval Funnel">
          <FunnelTable />
        </DrpCard>
        <DrpCard title="Auto Approval Outcomes" actions={<ViewToggle value={view} onChange={setView} />}>
          {view === 'chart' ? <OutcomesChart /> : <OutcomesTable />}
        </DrpCard>
        <DrpCard title="Auto Approval Exceptions">
          <ExceptionsTable />
        </DrpCard>
      </div>
    </DrpSection>
  )
}
