import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClearFilters, DrpCard, DrpSection, DrpSelect } from '../ui'
import sortDown from '../assets/process-health/sort-down.svg'

/* Figma 70:24550 — Leadership Dashboard › Process Health. Values are the ones shown in the design. */

const OFFERINGS = ['OP', 'All offerings', 'Cloud', 'Cyber', 'Enterprise Apps']
const STAGES = ['DRP Approval', 'Solution Hub', 'Jupiter'] as const

type StatusRow = { label: string; value: number; tone?: 'red' }
// Only the DRP Approval breakdown is shown in the design; the other segments reuse it.
const daysInStatus: StatusRow[] = [
  { label: 'Pending approval - initial review', value: 6 },
  { label: 'Pending approval - commercial review', value: 9 },
  { label: 'Rejected with rework', value: 14, tone: 'red' },
]

const latency = [
  { name: 'Ronald Okafor', days: 2.1 },
  { name: 'John Whitfield', days: 3.4 },
  { name: 'Tom Lindqvist', days: 4 },
  { name: 'Sean Patel', days: 6.2 },
  { name: 'Donald Marchetti', days: 8.8 },
  { name: 'Kim Yamada', days: 11.5 },
]

const aging = [
  { id: 'JO-8160118', status: 'Rework', days: 38 },
  { id: 'JO-8160118', status: 'Peer Review', days: 31 },
  { id: 'JO-8160118', status: 'Awaiting Pricing Model', days: 27 },
  { id: 'JO-8160118', status: 'Solution Review', days: 24 },
  { id: 'JO-8160118', status: 'Awaiting Pricing Model', days: 22 },
  { id: 'JO-8160118', status: 'Peer Review', days: 21 },
  { id: 'JO-8160118', status: 'Peer Review', days: 25 },
  { id: 'JO-8160118', status: 'Awaiting Pricing Model', days: 32 },
  { id: 'JO-8160118', status: 'Rework', days: 23 },
  { id: 'JO-8160118', status: 'Peer Review', days: 14 },
]

type Sort = 'none' | 'desc' | 'asc'
const nextSort = (s: Sort): Sort => (s === 'none' ? 'desc' : s === 'desc' ? 'asc' : 'none')
function sortBy<T>(rows: T[], sort: Sort, key: (r: T) => number) {
  if (sort === 'none') return rows
  return [...rows].sort((a, b) => (sort === 'desc' ? key(b) - key(a) : key(a) - key(b)))
}

/** Header cell with the Figma "icon sort" arrow; click cycles default → desc → asc. */
function SortHeader({ label, sort, onSort, className = '' }: { label: string; sort: Sort; onSort: () => void; className?: string }) {
  return (
    <th scope="col" aria-sort={sort === 'none' ? 'none' : sort === 'desc' ? 'descending' : 'ascending'} className={`p-0 ${className}`}>
      <button onClick={onSort} className="flex h-10 w-full items-center gap-1 px-4 text-left text-caption font-semibold text-gray-9 hover:text-black">
        {label}
        <img src={sortDown} width={16} height={16} alt="" className={`transition-transform ${sort === 'asc' ? 'rotate-180' : ''}`} />
      </button>
    </th>
  )
}

/** Figma "Selection controls / Segment control": 32px, selected = black fill, others white with Cool Gray 6 outline. */
function Segmented<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex self-start">
      {options.map((o) => {
        const on = o === value
        return (
          <button key={o} role="radio" aria-checked={on} onClick={() => onChange(o)}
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

/** Value cell with a horizontal bar behind the number (Figma #D6EAF2 / #F9DDDA fills). */
function BarCell({ value, pct, tone, suffix }: { value: number; pct: number; tone?: 'red'; suffix: string }) {
  return (
    <td className="relative p-0 text-body" title={`${value} ${suffix}`}>
      <span aria-hidden className={`absolute inset-y-0 left-0 transition-[width] duration-700 ease-out ${tone === 'red' ? 'bg-[#F9DDDA]' : 'bg-blue-pressed'}`} style={{ width: `${pct}%` }} />
      <span className="relative px-4 tabular-nums">{value}</span>
    </td>
  )
}

function DaysInStatusTable({ rows, onRow }: { rows: StatusRow[]; onRow: () => void }) {
  const max = Math.max(...rows.map((r) => r.value))
  return (
    <table className="w-full table-fixed border border-gray-2 text-left">
      <thead>
        <tr className="h-10 border-b border-gray-2">
          <th scope="col" className="w-[189px] px-4 text-caption font-semibold text-gray-9 max-[1279px]:w-[45%]">Statuses</th>
          <th scope="col" className="px-4 text-caption font-semibold text-gray-9">Days in Status</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.label} onClick={onRow} className="h-10 cursor-pointer border-b border-gray-2 last:border-b-0 hover:bg-gray-bg">
            <th scope="row" className="truncate px-4 text-body font-normal" title={r.label}>{r.label}</th>
            <BarCell value={r.value} pct={(r.value / max) * 79} tone={r.tone} suffix="days" />
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ProcessHealth() {
  const navigate = useNavigate()
  const [offering, setOffering] = useState(OFFERINGS[0])
  const [stage, setStage] = useState<(typeof STAGES)[number]>(STAGES[0])
  const [latencySort, setLatencySort] = useState<Sort>('none')
  const [agingSort, setAgingSort] = useState<Sort>('none')
  const dirty = offering !== OFFERINGS[0]

  const latencyRows = useMemo(() => sortBy(latency, latencySort, (r) => r.days), [latencySort])
  const agingRows = useMemo(() => sortBy(aging, agingSort, (r) => r.days), [agingSort])
  const maxLatency = Math.max(...latency.map((r) => r.days))

  return (
    <DrpSection title="Process Health" controls={<>
      <DrpSelect label="Offering" value={offering} options={OFFERINGS} onChange={setOffering} />
      <ClearFilters disabled={!dirty} onClick={() => setOffering(OFFERINGS[0])} />
    </>}>
      <div className="grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-[418fr_418fr_452fr]">
        <DrpCard title="Pending Approvals by Size Band" description="This chart shows the average number of days a pursuit spends in each status across Deal Review, Solution Hub, and Jupiter.">
          <Segmented label="Process stage" options={STAGES} value={stage} onChange={setStage} />
          <DaysInStatusTable rows={daysInStatus} onRow={() => navigate('/drp/pursuits')} />
        </DrpCard>

        <DrpCard title="Approver Latency" description="Average # of days it takes each approver to complete their approvals from the point of notification.">
          <table className="w-full table-fixed border border-gray-2 text-left">
            <thead>
              <tr className="border-b border-gray-2">
                <th scope="col" className="h-10 w-[189px] px-4 text-caption font-semibold text-gray-9 max-[1279px]:w-[50%]">Approvers</th>
                <SortHeader label="Days" sort={latencySort} onSort={() => setLatencySort(nextSort)} />
              </tr>
            </thead>
            <tbody>
              {latencyRows.map((r) => (
                <tr key={r.name} className="h-10 border-b border-gray-2 last:border-b-0 hover:bg-gray-bg">
                  <th scope="row" className="truncate px-4 text-body font-normal">{r.name}</th>
                  <BarCell value={r.days} pct={(r.days / maxLatency) * 99} suffix="days on average" />
                </tr>
              ))}
            </tbody>
          </table>
        </DrpCard>

        <DrpCard title="Aging Pursuits" description="This chart shows pursuits that have been pending action for more than 1 week." className="md:col-span-2 xl:col-span-1">
          <div className="overflow-hidden rounded-[2px] border border-gray-2">
            <table className="w-full table-fixed text-left">
              <thead>
                <tr className="border-b border-gray-2">
                  <th scope="col" className="h-10 px-4 text-caption font-semibold text-gray-9">Pursuit ID</th>
                  <th scope="col" className="h-10 px-4 text-caption font-semibold text-gray-9">SH Status</th>
                  <SortHeader label="Days" sort={agingSort} onSort={() => setAgingSort(nextSort)} className="w-[100px]" />
                </tr>
              </thead>
              <tbody>
                {agingRows.map((r, i) => (
                  <tr key={i} onClick={() => navigate(`/drp/pursuits/${r.id}`)}
                    className="h-8 cursor-pointer border-b border-gray-2 text-caption last:border-b-0 hover:bg-gray-bg">
                    <td className="truncate px-4">
                      <a href={`/drp/pursuits/${r.id}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); navigate(`/drp/pursuits/${r.id}`) }}
                        className="text-blue-a underline hover:no-underline">{r.id}</a>
                    </td>
                    <td className="whitespace-nowrap px-4 xl:pr-0">{r.status}</td>
                    <td className="px-4 tabular-nums">{r.days}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DrpCard>
      </div>
    </DrpSection>
  )
}
