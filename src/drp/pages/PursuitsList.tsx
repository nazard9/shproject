import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusTag, Tag } from '../../components/ui'
import { IconSearch, IconSettings, IconSort } from '../../components/Icons'
import type { Tone } from '../../data'
import { FiltersBar, type DateFilter, type MultiFilter } from '../../pages/pursuits/Filters'
import { ManageColumns, type ColumnState } from '../../pages/pursuits/ManageColumns'
import { Counter } from '../../pages/pursuits/shared'
import { DrpPageHeader, MaskIcon } from '../ui'
import { drpPursuits, drpPursuitUrl, type DrpApprovalStatus, type DrpPerson, type DrpPursuit } from '../data'
import completeIcon from '../assets/pursuits/complete.svg'
import incompleteIcon from '../assets/pursuits/incomplete.png'
import actionIcon from '../assets/pursuits/action.svg'
import pageFirst from '../assets/pursuits/page-first.svg'
import pagePrev from '../assets/pursuits/page-prev.svg'
import pageNext from '../assets/pursuits/page-next.svg'
import pageLast from '../assets/pursuits/page-last.svg'

/* Figma: "Deal Review Platform - Pursuits List" (70:22260) — search, Manage Columns, Expand Filters,
   wide horizontally-scrolling table with a pinned Actions column, pagination. */

const PAGE_SIZE = 20

const approvalTone: Record<DrpApprovalStatus, Tone> = {
  Pending: 'red', Approved: 'green', Rejected: 'gray', 'Rejected with Rework': 'orange',
}

const fmtDate = (iso: string) => (iso
  ? new Date(`${iso}T00:00`).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
  : '-')
const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const text = (v: string) => <span className="block truncate" title={v}>{v}</span>

/** Figma "User list column": name (+ ALL badge) / email line, optional "+N" tag counter. */
function PersonCell({ p }: { p: DrpPerson }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <div className="flex min-w-0 flex-col">
        <div className="flex min-w-0 items-center">
          <span className="truncate">{p.name}</span>
          {p.all && (
            <span className="flex h-6 shrink-0 items-center p-1">
              <span className="rounded-[2px] bg-blue-bg px-0.5 text-tiny font-bold uppercase text-blue-a">all</span>
            </span>
          )}
        </div>
        {p.email && <span className="truncate text-caption text-gray-10">{p.email}</span>}
      </div>
      {!!p.more && <Tag>+{p.more}</Tag>}
    </div>
  )
}
const personText = (p: DrpPerson) => [p.name, p.email].filter(Boolean).join(' ')

/** Figma "Pagination" (first / previous / pages / next / last); disabled arrows = Cool Gray 6. */
function DrpPagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const btn = 'flex size-6 items-center justify-center rounded-[2px] text-black transition-colors hover:bg-outline-hover disabled:text-gray-6 disabled:hover:bg-transparent'
  return (
    <nav aria-label="Pagination" className="flex h-12 items-center gap-4 px-4 py-2">
      <button className={btn} disabled={page === 1} onClick={() => onChange(1)} aria-label="First page"><MaskIcon src={pageFirst} /></button>
      <button className={btn} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><MaskIcon src={pagePrev} /></button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined}
          className={`h-6 w-[23px] rounded-[2px] text-btn font-semibold ${n === page ? 'bg-blue-a text-white' : 'hover:bg-outline-hover'}`}>{n}</button>
      ))}
      <button className={btn} disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page"><MaskIcon src={pageNext} /></button>
      <button className={btn} disabled={page === pages} onClick={() => onChange(pages)} aria-label="Last page"><MaskIcon src={pageLast} /></button>
    </nav>
  )
}

type Col = {
  key: string
  label: string
  /** Header label split over two lines, as in the design. */
  lines?: [string, string]
  width: number
  align?: 'right'
  sort?: (r: DrpPursuit) => string | number
  render: (r: DrpPursuit) => ReactNode
  value: (r: DrpPursuit) => string
}

const columns: Col[] = [
  { key: 'name', label: 'Pursuit Name', width: 260, render: (r) => text(r.name), value: (r) => r.name },
  { key: 'id', label: 'Pursuit ID', width: 120, render: (r) => text(r.id), value: (r) => r.id },
  { key: 'op', label: 'OP', width: 180, render: (r) => text(r.op), value: (r) => r.op },
  { key: 'subType', label: 'Opportunity Sub-type', lines: ['Opportunity', 'Sub-type'], width: 164, sort: (r) => r.subType, render: (r) => text(r.subType), value: (r) => r.subType },
  { key: 'shStatus', label: 'SH Status', width: 200, sort: (r) => r.shStatus, render: (r) => text(r.shStatus), value: (r) => r.shStatus },
  { key: 'duns', label: 'DUNS', width: 105, render: (r) => text(r.duns), value: (r) => r.duns },
  { key: 'approval', label: 'Approval Status', width: 170, sort: (r) => r.approval, render: (r) => <StatusTag tone={approvalTone[r.approval]}>{r.approval}</StatusTag>, value: (r) => r.approval },
  { key: 'jupiter', label: 'Jupiter Status', width: 164, render: (r) => text(r.jupiter), value: (r) => r.jupiter },
  { key: 'complete', label: 'Complete', width: 148, sort: (r) => Number(r.complete),
    render: (r) => (r.complete
      ? <img src={completeIcon} width={24} height={24} alt="Complete" />
      : <span className="flex size-6 items-center justify-center"><span className="flex size-5 items-center justify-center rounded-full bg-white"><img src={incompleteIcon} width={16} height={16} alt="Not complete" /></span></span>),
    value: (r) => (r.complete ? 'Complete' : 'Incomplete') },
  { key: 'expectedClose', label: 'Expected Close Date', lines: ['Expected', 'Close Date'], width: 140, sort: (r) => r.expectedClose, render: (r) => text(fmtDate(r.expectedClose)), value: (r) => fmtDate(r.expectedClose) },
  { key: 'decisionDate', label: 'Decision Date', width: 132, sort: (r) => r.decisionDate, render: (r) => text(fmtDate(r.decisionDate)), value: (r) => fmtDate(r.decisionDate) },
  { key: 'accountLeader', label: 'Account Leader', width: 160, sort: (r) => r.accountLeader.name, render: (r) => <PersonCell p={r.accountLeader} />, value: (r) => personText(r.accountLeader) },
  { key: 'delegates', label: 'Delegate(s)', width: 220, render: (r) => <PersonCell p={r.delegates} />, value: (r) => personText(r.delegates) },
  { key: 'solutionArchitect', label: 'Solution Architect', width: 160, sort: (r) => r.solutionArchitect.name, render: (r) => <PersonCell p={r.solutionArchitect} />, value: (r) => personText(r.solutionArchitect) },
  { key: 'mainPoc', label: 'Main POC', width: 180, render: (r) => <PersonCell p={r.mainPoc} />, value: (r) => personText(r.mainPoc) },
  { key: 'meeting', label: 'Assigned to Meeting', width: 170, sort: (r) => r.meeting?.iso ?? '',
    render: (r) => (r.meeting
      ? <div className="flex min-w-0 flex-col"><span className="truncate">{r.meeting.label}</span><span className="text-caption text-gray-10">{r.meeting.time}</span></div>
      : '-'),
    value: (r) => (r.meeting ? `${r.meeting.label} ${r.meeting.time}` : '') },
  { key: 'totalOperate', label: 'Total Operate Amount', lines: ['Total Operate', 'Amount'], width: 140, align: 'right', sort: (r) => r.totalOperate, render: (r) => money(r.totalOperate), value: (r) => money(r.totalOperate) },
]
const colByKey = Object.fromEntries(columns.map((c) => [c.key, c])) as Record<string, Col>
const labels = Object.fromEntries(columns.map((c) => [c.key, c.label]))
const DEFAULT_COLS: ColumnState = { order: columns.map((c) => c.key), visible: columns.map((c) => c.key) }

/* ---------- Filters (Expand Filters toolbar, reused from Solution Hub) ---------- */
const uniq = (f: (r: DrpPursuit) => string) => [...new Set(drpPursuits.map(f))].sort()
const filterValue: Record<string, (r: DrpPursuit) => string> = {
  approval: (r) => r.approval, shStatus: (r) => r.shStatus, subType: (r) => r.subType, jupiter: (r) => r.jupiter,
  solutionArchitect: (r) => r.solutionArchitect.name, accountLeader: (r) => r.accountLeader.name, op: (r) => r.op,
}
const BASE_FILTERS: MultiFilter[] = [
  { key: 'approval', label: 'Approval Status', options: uniq(filterValue.approval), values: [] },
  { key: 'shStatus', label: 'SH Status', options: uniq(filterValue.shStatus), values: [] },
  { key: 'subType', label: 'Opportunity Sub-type', options: uniq(filterValue.subType), values: [] },
]
const EXTRA_FILTERS: MultiFilter[] = [
  { key: 'jupiter', label: 'Jupiter Status', options: uniq(filterValue.jupiter), values: [], removable: true },
  { key: 'solutionArchitect', label: 'Solution Architect', options: uniq(filterValue.solutionArchitect), values: [], removable: true },
  { key: 'accountLeader', label: 'Account Leader', options: uniq(filterValue.accountLeader), values: [], removable: true },
  { key: 'op', label: 'OP', options: uniq(filterValue.op), values: [], removable: true },
]

const linkBtn = 'flex h-8 items-center gap-1 rounded-[2px] text-body font-semibold text-blue-a transition-colors hover:bg-outline-hover'
const cellBase = 'h-[55px] border-b border-gray-2 group-last:border-b-0 bg-white px-4 py-0 align-middle transition-colors group-hover:bg-gray-bg group-focus-visible:bg-blue-bg'
/** Pinned Actions column (75px, left divider). */
const PINNED = ['name', 'id']
const actionsCell = 'sticky right-0 w-[75px] border-l border-gray-2 pl-3 pr-4'

export function PursuitsList() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [page, setPage] = useState(1)
  const [cols, setCols] = useState<ColumnState>(DEFAULT_COLS)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<MultiFilter[]>(BASE_FILTERS)
  const [closeRange, setCloseRange] = useState<DateFilter>({ from: '', to: '' })

  const shown = cols.visible.map((k) => colByKey[k]).filter(Boolean)
  // Pursuit Name + Pursuit ID stay frozen on the left while the table scrolls sideways.
  const pinned = shown.filter((c) => PINNED.includes(c.key))
  const visible = [...pinned, ...shown.filter((c) => !PINNED.includes(c.key))]
  const pinLeft = (key: string) => { let x = 0; for (const c of pinned) { if (c.key === key) return x; x += c.width } return undefined }
  const pinCls = (key: string) => pinLeft(key) === undefined ? '' : `sticky z-[5] ${key === pinned[pinned.length - 1]?.key ? 'shadow-[inset_-1px_0_0_#D0D0CE]' : ''}`
  const activeCount = filters.filter((f) => f.values.length).length + Number(!!(closeRange.from || closeRange.to))

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = drpPursuits.filter((r) =>
      (!q || columns.some((c) => c.value(r).toLowerCase().includes(q))) &&
      filters.every((f) => !f.values.length || f.values.includes(filterValue[f.key](r))) &&
      (!closeRange.from || (!!r.expectedClose && r.expectedClose >= closeRange.from)) &&
      (!closeRange.to || (!!r.expectedClose && r.expectedClose <= closeRange.to)))
    const get = sort && colByKey[sort.key]?.sort
    if (get && sort) list = [...list].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir)
    return list
  }, [query, sort, filters, closeRange])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  useEffect(() => setPage(1), [query, sort, filters, closeRange])
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const toggleSort = (key: string) => setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null))
  const open = (r: DrpPursuit) => navigate(drpPursuitUrl(r.id))
  const closeColumns = useCallback(() => setColumnsOpen(false), [])
  const tableWidth = visible.reduce((w, c) => w + c.width, 0) + 75

  return (
    <>
      <div className="sticky top-12 z-30">
        <DrpPageHeader title="Pursuits List" />
      </div>
      <div className="flex min-w-0 flex-1">
        <main className="min-w-0 flex-1 p-6">
          <section className="flex flex-col overflow-hidden rounded border border-gray-2 bg-white">
            {/* Figma: "Pursuits List | Bar" */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-2 px-4 py-3">
              <label className="relative block h-8 w-full max-w-[300px]">
                <span className="sr-only">Search pursuits</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by all available columns"
                  className="h-8 w-full border border-gray-6 bg-white pl-[7px] pr-9 text-body outline-none placeholder:text-gray-6 focus:border-blue-a" />
                <IconSearch className="pointer-events-none absolute right-[3px] top-1 text-gray-6" />
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <button className={`${linkBtn} pl-2 pr-4 ${columnsOpen ? 'bg-blue-pressed hover:bg-blue-pressed' : ''}`}
                  aria-expanded={columnsOpen} onClick={() => setColumnsOpen((v) => !v)}>
                  <IconSettings /> Manage Columns
                </button>
                <button className={`${linkBtn} pl-4 pr-2`} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((v) => !v)}>
                  {filtersOpen ? 'Collapse Filters' : 'Expand Filters'}
                  <Counter>{activeCount}</Counter>
                </button>
              </div>
            </div>

            {filtersOpen && (
              <FiltersBar multi={filters} date={closeRange}
                extraOptions={EXTRA_FILTERS.filter((e) => !filters.some((f) => f.key === e.key))}
                onMulti={(key, values) => setFilters((fs) => fs.map((f) => (f.key === key ? { ...f, values } : f)))}
                onDate={setCloseRange}
                onAdd={(key) => setFilters((fs) => [...fs, EXTRA_FILTERS.find((e) => e.key === key)!])}
                onRemove={(key) => setFilters((fs) => fs.filter((f) => f.key !== key))}
                onClearAll={() => { setFilters(BASE_FILTERS); setCloseRange({ from: '', to: '' }) }} />
            )}

            <div className="overflow-x-auto">
              <table style={{ minWidth: tableWidth }} className="w-full table-fixed border-separate border-spacing-0 text-left text-body">
                <colgroup>
                  {visible.map((c) => <col key={c.key} style={{ width: c.width }} />)}
                  <col style={{ width: 75 }} />
                </colgroup>
                <thead>
                  <tr>
                    {visible.map((c) => {
                      const label = c.lines ? <span className="flex flex-col">{c.lines.map((l) => <span key={l} className="whitespace-nowrap">{l}</span>)}</span> : <span className="truncate">{c.label}</span>
                      return (
                        <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                          style={{ left: pinLeft(c.key) }}
                          className={`h-[39px] border-b border-gray-2 bg-white px-4 align-middle text-caption font-semibold text-gray-9 ${pinCls(c.key)}`}>
                          {c.sort ? (
                            <button onClick={() => toggleSort(c.key)} aria-label={`Sort by ${c.label}`}
                              className={`flex items-center gap-1 text-left hover:text-black ${sort?.key === c.key ? 'text-black' : ''}`}>
                              {label}
                              <IconSort className={`shrink-0 transition-transform ${sort?.key === c.key && sort.dir === -1 ? 'rotate-180' : ''}`} />
                            </button>
                          ) : <span className={`flex ${c.align === 'right' ? 'justify-end' : ''}`}>{label}</span>}
                        </th>
                      )
                    })}
                    <th scope="col" className={`${actionsCell} z-10 h-[39px] border-b bg-white text-right text-caption font-semibold text-gray-9`}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((r) => (
                    <tr key={r.id} tabIndex={0} aria-label={`Open ${r.name}`} className="group cursor-pointer outline-none"
                      onClick={() => open(r)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && open(r)}>
                      {visible.map((c) => (
                        <td key={c.key} style={{ left: pinLeft(c.key) }} className={`${cellBase} ${pinCls(c.key)} ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}>{c.render(r)}</td>
                      ))}
                      <td className={`${cellBase} ${actionsCell}`}>
                        <div className="flex justify-end">
                          <button aria-label={`Pursuit team for ${r.name}`} title="Pursuit team"
                            onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}
                            className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
                            <img src={actionIcon} width={24} height={24} alt="" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!pageRows.length && (
                    <tr><td colSpan={visible.length + 1} className="h-24 px-4 text-center text-gray-10">No pursuits match your search or filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-2">
              <DrpPagination page={page} pages={pages} onChange={setPage} />
            </div>
          </section>
        </main>
        {columnsOpen && (
          <ManageColumns labels={labels} value={cols} defaults={DEFAULT_COLS} onClose={closeColumns}
            onApply={(v) => { setCols(v); setColumnsOpen(false); if (sort && !v.visible.includes(sort.key)) setSort(null) }} />
        )}
      </div>
    </>
  )
}
