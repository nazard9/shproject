import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { MaskIcon } from '../../../../drp/ui'
import { Widget } from './charts'
import { ASSIGNMENTS, CONTRIBUTORS, type Contributor } from './data'
import sortIcon from '../../../assets/stats/sort.svg'
import justin from '../../../assets/stats/avatar-justin.png'
import anchal from '../../../assets/stats/avatar-anchal.png'
import jamie from '../../../assets/stats/avatar-jamie.png'

/* Figma 77:33896 "New Team Assignments" and 77:34025 "Top Contributors": 40px header (SB12 Cool Gray 9),
   40px+ body rows (R14), scroll area 268px tall inside the 352px widget. */

const TH = 'sticky top-0 z-[1] h-10 whitespace-nowrap border-b border-gray-2 bg-white text-caption font-semibold text-gray-9'

/* ── New Team Assignments ─────────────────────────────────────────────────────────── */

const ASSIGN_COLS = [
  { key: 'name', label: 'Pursuit Name', width: 326, truncate: true },
  { key: 'client', label: 'Client Name', width: 220, truncate: true },
  { key: 'reviewer', label: 'Reviewer', width: 212 },
  { key: 'ca', label: 'Capability Architects', width: 212 },
  { key: 'sa', label: 'Solution Architects', width: 212 },
  { key: 'cma', label: 'Commercial Architects', width: 212 },
  { key: 'leads', label: 'Architects Leads', width: 160 },
] as const

export function NewTeamAssignments({ period }: { period: string }) {
  const navigate = useNavigate()
  return (
    <Widget title="New Team Assignments" description="Pursuits with team assignments in the selected period">
      <div className="max-h-[268px] overflow-auto rounded-[2px] border border-gray-2">
        <table className="w-full min-w-max table-fixed text-left" aria-label={`New team assignments, ${period.toLowerCase()}`}>
          <colgroup>
            <col style={{ width: 120 }} />
            {ASSIGN_COLS.map((c) => <col key={c.key} style={{ width: c.width }} />)}
          </colgroup>
          <thead>
            <tr>
              <th scope="col" className={`${TH} px-4`}>Pursuit ID</th>
              {ASSIGN_COLS.map((c) => <th key={c.key} scope="col" className={`${TH} px-4`}>{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {ASSIGNMENTS.map((a, i) => (
              <tr key={i} className="border-b border-gray-2 bg-white align-top transition-colors last:border-b-0 hover:bg-gray-bg">
                <td className="px-4 py-2 text-body">
                  <button type="button" onClick={() => navigate('/wfo/pursuits')}
                    className="rounded-[2px] text-blue-a underline underline-offset-2 outline-none hover:text-[#006A96] focus-visible:ring-2 focus-visible:ring-blue-a">
                    {a.id}
                  </button>
                </td>
                {ASSIGN_COLS.map((c) => (
                  <td key={c.key} title={'truncate' in c ? a[c.key] : undefined}
                    className={`px-4 py-2 text-body ${'truncate' in c ? 'truncate' : 'whitespace-normal'}`}>{a[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Widget>
  )
}

/* ── Top Contributors ─────────────────────────────────────────────────────────────── */

const PHOTOS = { justin, anchal, jamie }

type SortKey = 'rank' | 'name' | 'op' | 'approved' | 'changed' | 'total'
const TOP_COLS: { key: SortKey; label: string; width?: number; right?: boolean }[] = [
  { key: 'rank', label: 'Rank', width: 100 },
  { key: 'name', label: 'Contributor', width: 350 },
  { key: 'op', label: 'Market Offering Solutions (OP)' },
  { key: 'approved', label: 'Team Approved', width: 200, right: true },
  { key: 'changed', label: 'Team Changed', width: 200, right: true },
  { key: 'total', label: 'Total Actions', width: 200, right: true },
]
const val = (c: Contributor, k: SortKey) => (k === 'total' ? c.approved + c.changed : c[k])

function Avatar({ c }: { c: Contributor }) {
  if (c.photo) return <img src={PHOTOS[c.photo]} width={24} height={24} alt="" className="size-6 shrink-0 object-cover" />
  return <span aria-hidden className="flex size-6 shrink-0 items-center justify-center bg-gray-11 text-caption font-semibold tracking-[0.5px] text-white">{c.initials}</span>
}

export function TopContributors({ offering, allOfferings }: { offering: string; allOfferings: string }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: 'asc' | 'desc' }>({ key: 'rank', dir: 'asc' })
  const rows = useMemo(() => {
    const list = offering === allOfferings ? CONTRIBUTORS : CONTRIBUTORS.filter((c) => c.op === offering)
    const m = sort.dir === 'asc' ? 1 : -1
    return [...list].sort((a, b) => {
      const x = val(a, sort.key), y = val(b, sort.key)
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * m || a.rank - b.rank
    })
  }, [offering, allOfferings, sort])
  const onSort = (key: SortKey) => setSort((s) => (s.key === key
    ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' }
    : { key, dir: key === 'rank' || key === 'name' || key === 'op' ? 'asc' : 'desc' }))

  return (
    <Widget title="Top Contributors" description="Based on Team Approved and Team Changed actions">
      <div className="max-h-[268px] overflow-auto rounded-[2px] border border-gray-2">
        <table className="w-full min-w-[1100px] table-fixed text-left">
          <colgroup>{TOP_COLS.map((c) => <col key={c.key} style={{ width: c.width }} />)}</colgroup>
          <thead>
            <tr>
              {TOP_COLS.map((c) => {
                const active = sort.key === c.key
                return (
                  <th key={c.key} scope="col" className={TH}
                    aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
                    <button type="button" onClick={() => onSort(c.key)}
                      className={`group flex h-10 w-full items-center gap-1 px-4 outline-none hover:text-black focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-a ${c.right ? 'flex-row-reverse' : ''}`}>
                      <span>{c.label}</span>
                      <MaskIcon src={sortIcon} size={16}
                        className={`transition-[opacity,transform] ${active ? 'opacity-100' : 'opacity-0 group-hover:opacity-60 group-focus-visible:opacity-60'} ${active && sort.dir === 'desc' ? 'rotate-180' : ''}`} />
                    </button>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.rank} className="h-10 border-b border-gray-2 bg-white text-body transition-colors last:border-b-0 hover:bg-gray-bg">
                <td className="px-4 tabular-nums">{c.rank}</td>
                <td className="px-4">
                  <span className="flex min-w-0 items-center gap-2"><Avatar c={c} /><span className="truncate">{c.name}</span></span>
                </td>
                <td className="truncate px-4">{c.op}</td>
                <td className="px-4 text-right tabular-nums">{c.approved}</td>
                <td className="px-4 text-right tabular-nums">{c.changed}</td>
                <td className="px-4 text-right tabular-nums">{c.approved + c.changed}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={TOP_COLS.length} className="h-20 text-center text-body text-gray-10">No contributors for this offering in the selected period</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Widget>
  )
}
