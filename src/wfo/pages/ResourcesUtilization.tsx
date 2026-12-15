import { useState, type FocusEvent, type PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import infoIcon from '../assets/dashboard/info.svg'
import caretDown from '../assets/dashboard/caret-down.svg'
import collapseAllIcon from '../assets/dashboard/collapse-all.svg'
import sortIcon from '../assets/dashboard/sort.svg'
import areaCapability from '../assets/dashboard/area-capability.svg'
import areaSolution from '../assets/dashboard/area-solution.svg'
import areaCommercial from '../assets/dashboard/area-commercial.svg'

/* Figma 77:32886 — "Resources Utilization" tab of the WFO Dashboard.
   Three KPI cards (segmented bar + legend) and a utilization heatmap by role group / OP × week. */

import { OP_OPTIONS } from '../filters'
export { OP_OPTIONS }

/* ---------- load status (Figma "wo-dashboard-visualization" tokens) ---------- */
type Status = 'normal' | 'under' | 'over' | 'bench'
const STATUS: Record<Status, { color: string; label: string; range: string }> = {
  normal: { color: '#47B678', label: 'Normal load', range: '51-100%' },
  under: { color: '#E89725', label: 'Underutilized', range: '1-50%' },
  over: { color: '#E5645B', label: 'Overloaded', range: '>100%' },
  bench: { color: '#D0D0CE', label: 'On bench', range: '0%' },
}
const statusOf = (v: number): Status => (v === 0 ? 'bench' : v <= 50 ? 'under' : v <= 100 ? 'normal' : 'over')

/* ---------- roles ---------- */
type Role = 'leads' | 'capability' | 'solution' | 'commercial'
const ROLE: Record<Role, { color: string; label: string }> = {
  leads: { color: '#C4D600', label: 'Capability Architect Leads' },
  capability: { color: '#00ABAB', label: 'Capability Architects' },
  solution: { color: '#0043CE', label: 'Solution Architects' },
  commercial: { color: '#A56EFF', label: 'Commercial Architect' },
}

/* ---------- data (all values from the Figma frame) ---------- */
type Segment<K extends string> = { key: K; value: string; weight: number }
type CardData<K extends string> = { title: string; info: string; total: string; caption: string; segments: Segment<K>[] }

const utilizationCard: CardData<Status> = {
  title: 'Resource Utilization', total: '97%', caption: 'total resource utilization',
  info: 'Number of architects by load status for the selected period. Normal load is 51-100% of available hours assigned.',
  segments: [
    { key: 'normal', value: '10', weight: 223.07 },
    { key: 'under', value: '2', weight: 96.72 },
    { key: 'over', value: '3', weight: 56.16 },
    { key: 'bench', value: '1', weight: 18.72 },
  ],
}
const hoursCard: CardData<Role> = {
  title: 'Utilization by Hours', total: '65%', caption: 'total hours assigned',
  info: 'Hours assigned to pursuits as a share of total capacity, broken down by role.',
  segments: [
    { key: 'leads', value: '280h', weight: 98 },
    { key: 'capability', value: '350h', weight: 130 },
    { key: 'solution', value: '118h', weight: 68.67 },
    { key: 'commercial', value: '280h', weight: 98 },
  ],
}
const availabilityCard: CardData<Role> = {
  title: 'Total Availability', total: '157h', caption: 'total hours available',
  info: 'Unassigned hours still available for new pursuits, broken down by role.',
  segments: [
    { key: 'leads', value: '50h', weight: 110 },
    { key: 'capability', value: '32h', weight: 96 },
    { key: 'solution', value: '28h', weight: 86.67 },
    { key: 'commercial', value: '47h', weight: 102 },
  ],
}

const WEEKS: [string, string][] = [
  ['Week 1', 'Jan 1-7'], ['Week 2', 'Jan 8-14'], ['Week 3', 'Jan 15-21'], ['Week 4', 'Jan 22-28'],
  ['Week 5', 'Jan 29 - Feb 4'], ['Week 6', 'Feb 5-11'], ['Week 7', 'Feb 12-18'], ['Week 8', 'Feb 19-25'],
  ['Week 9', 'Feb 26 - Mar 3'], ['Week 10', 'Mar 4-10'], ['Week 11', 'Mar 11-17'], ['Week 12', 'Mar 18-24'],
  ['Week 13', 'Mar 25-31'],
]
const pad = (v: number[]) => [...v, ...Array(WEEKS.length - v.length).fill(0)] as number[]

type Row = { op: string; hours: string; weeks: number[] }
type Group = { role: Exclude<Role, 'leads'>; pct: number; count: number; chart: string; rows: Row[] }
const GROUPS: Group[] = [
  { role: 'capability', pct: 85, count: 15, chart: areaCapability, rows: [
    { op: 'AI & Engineering', hours: '123/154h', weeks: pad([100, 100, 80, 100, 100, 35]) },
    { op: 'Customer', hours: '87/87h', weeks: pad([100, 100, 80, 60, 60, 35]) },
    { op: 'Cyber', hours: '70/101h', weeks: pad([80, 100, 100, 80, 80, 35, 20, 10]) },
    { op: 'Enterprise Performance', hours: '70/78h', weeks: pad([80, 110, 100, 100, 100, 40, 25, 20]) },
  ] },
  { role: 'solution', pct: 35, count: 5, chart: areaSolution, rows: [
    { op: 'Cyber', hours: '48/68h', weeks: pad([35, 40, 60, 80, 80, 35, 25, 20]) },
    { op: 'Enterprise Performance', hours: '70/100h', weeks: pad([35, 40, 60, 80, 80, 35, 20, 20]) },
  ] },
  { role: 'commercial', pct: 75, count: 12, chart: areaCommercial, rows: [
    { op: 'AI & Engineering', hours: '108/154h', weeks: pad([70, 80, 80, 90, 90, 60, 20, 20]) },
    { op: 'Customer', hours: '71/87h', weeks: pad([70, 80, 80, 50, 50, 40, 25, 15]) },
    { op: 'Cyber', hours: '80/100h', weeks: pad([80, 80, 80, 20, 20, 20]) },
    { op: 'Enterprise Performance', hours: '70/78h', weeks: pad([80, 80, 80, 20, 20, 20]) },
  ] },
]

/* ---------- hover tooltip (one floating readout shared by every mark) ---------- */
type Tip = { x: number; y: number; value: string; label: string } | null
function useTip() {
  const [tip, setTip] = useState<Tip>(null)
  const bind = (value: string, label: string) => ({
    onPointerMove: (e: PointerEvent) => setTip({ x: e.clientX, y: e.clientY, value, label }),
    onPointerLeave: () => setTip(null),
    onFocus: (e: FocusEvent<HTMLElement>) => { const r = e.currentTarget.getBoundingClientRect(); setTip({ x: r.left + r.width / 2, y: r.top, value, label }) },
    onBlur: () => setTip(null),
  })
  const el = tip && (
    <div role="tooltip" className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-black px-2 py-1 text-white shadow-lg"
      style={{ left: tip.x, top: tip.y - 10 }}>
      <div className="text-caption font-semibold tabular-nums">{tip.value}</div>
      <div className="text-tiny text-gray-2">{tip.label}</div>
    </div>
  )
  return { el, bind }
}
type Bind = ReturnType<typeof useTip>['bind']

/* ---------- pieces ---------- */
function InfoButton({ label, text }: { label: string; text: string }) {
  return (
    <span className="group relative inline-flex">
      <button type="button" aria-label={`About ${label}`} aria-describedby={`info-${label}`} className="flex size-6 items-center justify-center rounded-sm hover:bg-outline-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-a">
        <img src={infoIcon} width={24} height={24} alt="" />
      </button>
      <span id={`info-${label}`} role="tooltip"
        className="pointer-events-none invisible absolute left-1/2 top-full z-40 mt-1 w-64 -translate-x-1/2 rounded bg-black px-3 py-2 text-caption text-white opacity-0 shadow-lg transition-opacity group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
        {text}
      </span>
    </span>
  )
}

function KpiCard<K extends string>({ data, meta, hidden, onToggle, bind }: {
  data: CardData<K>; meta: Record<K, { color: string; label: string }>; hidden: Set<K>; onToggle: (k: K) => void; bind: Bind
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2 rounded border border-gray-2 bg-white p-4">
      <div className="flex items-start gap-1">
        <h3 className="whitespace-nowrap text-body font-semibold">{data.title}</h3>
        <InfoButton label={data.title} text={data.info} />
      </div>
      <div className="flex flex-col items-center rounded bg-gray-bg p-2 text-center">
        <p className="text-stat text-black">{data.total}</p>
        <p className="text-caption text-gray-10">{data.caption}</p>
      </div>
      <div className="flex flex-col gap-4">
        <div role="img" aria-label={`${data.title}: ${data.segments.map((s) => `${meta[s.key].label} ${s.value}`).join(', ')}`}
          className="flex h-2 w-full overflow-hidden rounded-[10px]">
          {data.segments.map((s) => (
            <span key={s.key} {...bind(s.value, meta[s.key].label)}
              className={`h-2 min-w-px transition-opacity hover:brightness-110 ${hidden.has(s.key) ? 'opacity-20' : ''}`}
              style={{ flex: `${s.weight} 1 0`, background: meta[s.key].color }} />
          ))}
        </div>
        <ul className="flex flex-col gap-2">
          {data.segments.map((s) => {
            const off = hidden.has(s.key)
            return (
              <li key={s.key}>
                <button type="button" aria-pressed={!off} onClick={() => onToggle(s.key)}
                  title={off ? `Show ${meta[s.key].label}` : `Hide ${meta[s.key].label}`}
                  className={`flex h-4 w-full items-center gap-2 rounded-sm px-1 text-left text-caption transition-opacity hover:bg-gray-bg ${off ? 'opacity-40' : ''}`}>
                  <span className="size-2 shrink-0 rounded-[10px]" style={{ background: meta[s.key].color }} />
                  <span className={`min-w-0 flex-1 truncate text-gray-10 ${off ? 'line-through' : ''}`}>{meta[s.key].label}</span>
                  <span className="shrink-0 text-black tabular-nums">{s.value}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

function Donut({ pct }: { pct: number }) {
  const r = 17.8, c = 2 * Math.PI * r
  return (
    <span className="relative inline-flex size-10 shrink-0 items-center justify-center">
      <svg width={40} height={40} viewBox="0 0 40 40" aria-hidden className="absolute inset-0 -rotate-90">
        <circle cx={20} cy={20} r={r} fill="none" stroke="#D0D0CE" strokeWidth={4.4} />
        <circle cx={20} cy={20} r={r} fill="none" stroke={STATUS[statusOf(pct)].color} strokeWidth={4.4} strokeLinecap="round"
          strokeDasharray={`${(Math.min(pct, 100) / 100) * c - 4} ${c}`} />
      </svg>
      <span className="relative text-caption font-semibold">{pct}%</span>
    </span>
  )
}

const Badge = ({ n }: { n: number }) => (
  <span className="flex min-w-4 items-center justify-center rounded-[20px] border-2 border-white bg-gray-9 px-0.5 text-caption font-semibold tracking-[0.5px] text-white">{n}</span>
)

const LEFT = 'sticky left-0 z-10 w-[300px] shrink-0 border-r border-gray-2 bg-white'

/* ---------- page ---------- */
export function ResourcesUtilization({ op = OP_OPTIONS[0] }: { op?: string }) {
  const navigate = useNavigate()
  const { el: tipEl, bind } = useTip()
  const [hiddenStatus, setHiddenStatus] = useState<Set<Status>>(new Set())
  const [hiddenRoles, setHiddenRoles] = useState<Set<Role>>(new Set())
  const [collapsed, setCollapsed] = useState<Set<Role>>(new Set())
  const [sort, setSort] = useState<'none' | 'asc' | 'desc'>('none')

  const toggle = <T,>(set: Set<T>, k: T) => { const n = new Set(set); if (n.has(k)) n.delete(k); else n.add(k); return n }
  const toggleStatus = (k: Status) => setHiddenStatus((s) => toggle(s, k))
  const toggleRole = (k: Role) => setHiddenRoles((s) => toggle(s, k))

  const allOps = op === OP_OPTIONS[0]
  const groups = GROUPS.filter((g) => !hiddenRoles.has(g.role)).map((g) => {
    let rows = g.rows.filter((r) => allOps || r.op === op)
    if (sort !== 'none') rows = [...rows].sort((a, b) => (sort === 'asc' ? 1 : -1) * a.op.localeCompare(b.op))
    return { ...g, rows }
  }).filter((g) => g.rows.length > 0)
  const allCollapsed = groups.length > 0 && groups.every((g) => collapsed.has(g.role))

  return (
    <div className="flex flex-col gap-5 rounded-lg border border-gray-2 bg-white p-4">
      {tipEl}
      <div className="grid grid-cols-3 gap-5">
        <KpiCard data={utilizationCard} meta={STATUS} hidden={hiddenStatus} onToggle={toggleStatus} bind={bind} />
        <KpiCard data={hoursCard} meta={ROLE} hidden={hiddenRoles} onToggle={toggleRole} bind={bind} />
        <KpiCard data={availabilityCard} meta={ROLE} hidden={hiddenRoles} onToggle={toggleRole} bind={bind} />
      </div>

      <div className="overflow-hidden rounded border border-gray-2">
        <div className="max-h-[440px] overflow-auto" role="table" aria-label="Resource utilization by role, market offering solution and week">
          <div className="w-max min-w-full">
            {/* header */}
            <div role="row" className="sticky top-0 z-20 flex h-10 border-b border-gray-2 bg-white">
              <div role="columnheader" className={`${LEFT} z-30 flex items-center`}>
                <button type="button" onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(groups.map((g) => g.role)))}
                  aria-label={allCollapsed ? 'Expand all groups' : 'Collapse all groups'} title={allCollapsed ? 'Expand all' : 'Collapse all'}
                  className="flex h-10 w-12 shrink-0 items-center justify-center hover:bg-gray-bg">
                  <img src={collapseAllIcon} width={24} height={24} alt="" />
                </button>
                <button type="button" onClick={() => setSort((s) => (s === 'none' ? 'asc' : s === 'asc' ? 'desc' : 'none'))}
                  aria-label={`Sort by Market Offering Solution (${sort === 'none' ? 'unsorted' : sort === 'asc' ? 'A to Z' : 'Z to A'})`}
                  className="flex h-10 flex-1 items-center gap-1 px-4 text-caption font-semibold text-gray-9 hover:text-black">
                  Market Offering Solution (OP)
                  <img src={sortIcon} width={16} height={16} alt="" className={sort === 'desc' ? 'rotate-180' : ''} style={{ opacity: sort === 'none' ? 0.6 : 1 }} />
                </button>
              </div>
              {WEEKS.map(([w, d]) => (
                <div key={w} role="columnheader" className="flex w-40 shrink-0 flex-col items-center justify-center px-4 py-1 text-caption">
                  <span className="text-gray-9">{w}</span>
                  <span className="font-semibold">{d}</span>
                </div>
              ))}
            </div>

            {groups.length === 0 && (
              <div className={`${LEFT} px-4 py-6 text-body text-gray-10`}>No resources match the selected filters.</div>
            )}

            {groups.map((g) => {
              const open = !collapsed.has(g.role)
              return (
                <div key={g.role} role="rowgroup" className="border-b-2 border-gray-2 last:border-b-0">
                  <div role="row" className="flex h-14 border-b border-gray-2">
                    <div role="rowheader" className={LEFT}>
                      <button type="button" aria-expanded={open} onClick={() => setCollapsed((s) => toggle(s, g.role))}
                        className="flex h-full w-full items-center text-left hover:bg-gray-bg">
                        <span className="flex w-12 shrink-0 justify-center">
                          <img src={caretDown} width={24} height={24} alt="" className={`transition-transform ${open ? '' : '-rotate-90'}`} />
                        </span>
                        <span className="flex min-w-0 items-center gap-2 whitespace-nowrap py-2 pl-4 pr-2">
                          <Donut pct={g.pct} />
                          <span className="text-body font-semibold">{ROLE[g.role].label}</span>
                          <Badge n={g.count} />
                        </span>
                      </button>
                    </div>
                    <div role="cell" className="relative h-14 w-[2080px] shrink-0 overflow-hidden" {...bind(`${g.pct}%`, `${ROLE[g.role].label} utilization trend`)}>
                      <img src={g.chart} width={2080} height={56} alt="" className="absolute inset-0 -scale-x-100" />
                    </div>
                  </div>
                  {open && g.rows.map((r) => (
                    <div key={r.op} role="row" className="flex h-8 border-b border-gray-2">
                      <div role="rowheader" className={LEFT}>
                        <button type="button" onClick={() => navigate('/wfo/pursuits')} title={`Open ${r.op} pursuits`}
                          className="flex h-8 w-full items-center justify-between pl-14 pr-4 text-caption hover:bg-gray-bg">
                          <span>{r.op}</span>
                          <span className="text-gray-10 tabular-nums">{r.hours}</span>
                        </button>
                      </div>
                      {r.weeks.map((v, i) => {
                        const s = statusOf(v)
                        const off = hiddenStatus.has(s)
                        return (
                          <div key={i} role="cell" className="h-8 w-40 shrink-0 p-1" aria-label={`${WEEKS[i][0]}: ${v}% (${STATUS[s].label})`}
                            {...bind(`${v}%`, `${ROLE[g.role].label} · ${r.op} · ${WEEKS[i][0]} (${WEEKS[i][1]})`)}>
                            <div className={`flex h-full items-center justify-center rounded text-caption font-semibold text-white transition-opacity hover:brightness-110 ${off ? 'opacity-15' : ''}`}
                              style={{ background: STATUS[s].color }}>{v}%</div>
                          </div>
                        )
                      })}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
        {/* heatmap legend — toggles the same load statuses as the Resource Utilization card */}
        <div className="flex h-8 items-center justify-end gap-5 border-t border-gray-2 px-4">
          {(['bench', 'under', 'normal', 'over'] as Status[]).map((k) => {
            const off = hiddenStatus.has(k)
            return (
              <button key={k} type="button" aria-pressed={!off} onClick={() => toggleStatus(k)} title={`${off ? 'Show' : 'Hide'} ${STATUS[k].label}`}
                className={`flex items-center gap-2 text-caption transition-opacity ${off ? 'opacity-40 line-through' : ''}`}>
                <span className="size-2 rounded-[10px]" style={{ background: STATUS[k].color }} />
                {STATUS[k].range}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

