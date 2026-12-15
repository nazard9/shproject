import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Pagination, StatusTag } from '../components/ui'
import { IconSearch, IconSettings, IconSort } from '../components/Icons'
import { jupiterStatuses, jupiterTone, pursuits, shStatuses, shTone, type PursuitRow } from '../pursuits'
import { useIntakes } from '../intake'
import { FiltersBar, type DateFilter, type MultiFilter } from './pursuits/Filters'
import { ManageColumns, type ColumnState } from './pursuits/ManageColumns'
import { ExportDialog } from './pursuits/ExportDialog'
import { Counter, btnOutline } from './pursuits/shared'

/* Figma: "Pursuits" section (53:5021) — list, Manage Columns panel, filters toolbar, Export modal. */

const PAGE_SIZE = 10

type Col = {
  key: string
  label: string
  width?: number // undefined = flexible (Pursuit Name)
  sort?: (r: PursuitRow) => string | number
  render: (r: PursuitRow) => ReactNode
  value: (r: PursuitRow) => string // plain value for search + export
}

const text = (v: string) => <span className="block truncate" title={v}>{v}</span>
const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

const columns: Col[] = [
  { key: 'id', label: 'Pursuit ID', width: 120, render: (r) => text(r.id), value: (r) => r.id },
  { key: 'name', label: 'Pursuit Name', render: (r) => text(r.name), value: (r) => r.name },
  { key: 'shStatus', label: 'SH Status', width: 220, render: (r) => <StatusTag tone={shTone[r.shStatus]}>{r.shStatus}</StatusTag>, value: (r) => r.shStatus },
  { key: 'jupiter', label: 'Jupiter Status', width: 180, render: (r) => <StatusTag tone={jupiterTone[r.jupiter]}>{r.jupiter}</StatusTag>, value: (r) => r.jupiter },
  { key: 'solutionArchitect', label: 'Solution Architect', width: 160, sort: (r) => r.solutionArchitect, render: (r) => text(r.solutionArchitect), value: (r) => r.solutionArchitect },
  { key: 'dealDesk', label: 'Deal Desk Selector', width: 160, render: (r) => text(r.dealDesk), value: (r) => r.dealDesk },
  { key: 'created', label: 'Created', width: 172, sort: (r) => r.created, render: (r) => text(r.created), value: (r) => r.created },
  // Hidden by default — enable in Manage Columns
  { key: 'a4oNewRecord', label: 'A4O New Record', width: 150, render: (r) => text(r.a4oNewRecord), value: (r) => r.a4oNewRecord },
  { key: 'activityStage', label: 'Activity Stage', width: 150, sort: (r) => r.activityStage, render: (r) => text(r.activityStage), value: (r) => r.activityStage },
  { key: 'actualClosedDate', label: 'Actual Closed Date', width: 160, sort: (r) => r.actualClosedDate, render: (r) => text(r.actualClosedDate), value: (r) => r.actualClosedDate },
  { key: 'admin', label: 'Admin', width: 160, sort: (r) => r.admin, render: (r) => text(r.admin), value: (r) => r.admin },
  { key: 'archetype', label: 'Archetype', width: 170, render: (r) => text(r.archetype), value: (r) => r.archetype },
  { key: 'amount', label: 'Amount', width: 140, sort: (r) => r.amount, render: (r) => text(money(r.amount)), value: (r) => money(r.amount) },
]
const colByKey = Object.fromEntries(columns.map((c) => [c.key, c])) as Record<string, Col>
const labels = Object.fromEntries(columns.map((c) => [c.key, c.label]))
const DEFAULT_COLS: ColumnState = {
  order: columns.map((c) => c.key),
  visible: ['id', 'name', 'shStatus', 'jupiter', 'solutionArchitect', 'dealDesk', 'created'],
}
/** Pursuit Owner "Intake" list (Figma 57:14003): ID, name, created */
const INTAKE_COLS: ColumnState = { order: DEFAULT_COLS.order, visible: ['id', 'name', 'created'] }

/* ---------- Filters ---------- */
const uniq = (f: (r: PursuitRow) => string) => [...new Set(pursuits.map(f))].sort()
const BASE_FILTERS: MultiFilter[] = [
  { key: 'shStatus', label: 'SH Status', options: shStatuses, values: [] },
  { key: 'jupiter', label: 'Jupiter Status', options: jupiterStatuses, values: [] },
  { key: 'solutionArchitect', label: 'Solution Architect', options: uniq((r) => r.solutionArchitect), values: [] },
]
const EXTRA_FILTERS: MultiFilter[] = [
  { key: 'activityStage', label: 'Activity Stage', options: uniq((r) => r.activityStage), values: [], removable: true },
  { key: 'archetype', label: 'Archetype', options: uniq((r) => r.archetype), values: [], removable: true },
  { key: 'admin', label: 'Admin', options: uniq((r) => r.admin), values: [], removable: true },
  { key: 'dealDesk', label: 'Deal Desk Selector', options: uniq((r) => r.dealDesk), values: [], removable: true },
]
const field = (r: PursuitRow, key: string) => String(r[key as keyof PursuitRow])

/* ---------- Export ---------- */
function downloadCsv(rows: PursuitRow[], cols: Col[]) {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)
  const csv = [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(c.value(r))).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'pursuits.csv' })
  document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const linkBtn = 'flex h-8 items-center gap-1 rounded-[2px] text-body font-semibold text-blue-a transition-colors hover:bg-outline-hover'

/** `variant="intake"` = Pursuit Owner view (intakes data, fewer default columns). */
export function Pursuits({ variant }: { variant?: 'intake' }) {
  const navigate = useNavigate()
  const isIntake = variant === 'intake'
  const intakes = useIntakes()
  const data: PursuitRow[] = isIntake ? intakes : pursuits
  const defaults = isIntake ? INTAKE_COLS : DEFAULT_COLS
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null)
  const [page, setPage] = useState(1)
  const [cols, setCols] = useState<ColumnState>(defaults)
  const [columnsOpen, setColumnsOpen] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [filters, setFilters] = useState<MultiFilter[]>(BASE_FILTERS)
  const [closeRange, setCloseRange] = useState<DateFilter>({ from: '', to: '' })
  const [exportOpen, setExportOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const visible = cols.visible.map((k) => colByKey[k])
  const activeCount = filters.filter((f) => f.values.length).length + Number(!!(closeRange.from || closeRange.to))

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = data.filter((r) =>
      (!q || columns.some((c) => c.value(r).toLowerCase().includes(q))) &&
      filters.every((f) => !f.values.length || f.values.includes(field(r, f.key))) &&
      (!closeRange.from || r.expectedClose >= closeRange.from) &&
      (!closeRange.to || r.expectedClose <= closeRange.to))
    const get = sort && colByKey[sort.key]?.sort
    if (get && sort) list = [...list].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir)
    return list
  }, [query, sort, filters, closeRange, data])

  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  useEffect(() => setPage(1), [query, sort, filters, closeRange])
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 5000); return () => clearTimeout(t) }, [notice])

  const toggleSort = (key: string) => setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null))
  // Rows always open Pursuit Details; the intake form opens from there (COMPLETE on "Intake Complete").
  const open = (r: PursuitRow) => navigate(`/pursuits/${r.id}`)
  const closeColumns = useCallback(() => setColumnsOpen(false), [])
  const fixedWidth = visible.reduce((w, c) => w + (c.width ?? 0), 0)
  const hasFlex = visible.some((c) => !c.width)

  return (
    <Layout title="Pursuits"
      aside={columnsOpen && (
        <ManageColumns labels={labels} value={cols} defaults={defaults} onClose={closeColumns}
          onApply={(v) => { setCols(v); setColumnsOpen(false); if (sort && !v.visible.includes(sort.key)) setSort(null) }} />
      )}>
      <section className="flex flex-col overflow-hidden rounded border border-gray-2 bg-white">
        {/* Figma: "Pursuits List | Bar" */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-2 px-4 py-3">
          <label className="relative block h-8 w-full max-w-[300px]">
            <span className="sr-only">Search pursuits</span>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by all data"
              className="h-8 w-full border border-gray-6 bg-white pl-2 pr-9 text-body outline-none placeholder:text-gray-6 focus:border-blue-a" />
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
            <button className={btnOutline} onClick={() => setExportOpen(true)}>Export</button>
          </div>
        </div>

        {notice && (
          <p role="status" className="flex items-center justify-between gap-4 border-b border-gray-2 bg-green-bg px-4 py-2 text-body text-green-a">
            {notice}
            <button onClick={() => setNotice('')} className="text-caption font-semibold hover:underline">Dismiss</button>
          </p>
        )}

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
          <table style={{ minWidth: fixedWidth + (hasFlex ? 260 : 0) }} className="w-full table-fixed border-separate border-spacing-0 text-left text-body">
            <colgroup>{visible.map((c) => <col key={c.key} style={c.width ? { width: c.width } : undefined} />)}</colgroup>
            <thead>
              <tr>
                {visible.map((c) => (
                  <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                    className="h-10 border-b border-gray-2 bg-white px-4 align-middle text-caption font-semibold text-gray-9">
                    {c.sort ? (
                      <button onClick={() => toggleSort(c.key)} className={`flex items-center gap-1 text-left hover:text-black ${sort?.key === c.key ? 'text-black' : ''}`}>
                        <span className="truncate">{c.label}</span>
                        <IconSort className={`shrink-0 transition-transform ${sort?.key === c.key && sort.dir === -1 ? 'rotate-180' : ''}`} />
                      </button>
                    ) : <span className="block truncate">{c.label}</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={r.id} tabIndex={0} aria-label={`Open ${r.name}`} className="group cursor-pointer outline-none" onClick={() => open(r)}
                  onKeyDown={(e) => e.key === 'Enter' && open(r)}>
                  {visible.map((c) => (
                    <td key={c.key} className="h-12 border-b border-gray-2 bg-white px-4 align-middle transition-colors group-last:border-b-0 group-hover:bg-gray-bg group-focus-visible:bg-blue-bg">
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              ))}
              {!pageRows.length && (
                <tr><td colSpan={visible.length} className="h-24 px-4 text-center text-gray-10">No pursuits match your search or filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-gray-2">
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      </section>

      {exportOpen && (
        <ExportDialog rowCount={rows.length} onClose={() => setExportOpen(false)}
          onExport={({ delivery, email, fileType }) => {
            setExportOpen(false)
            if (delivery === 'Download') { downloadCsv(rows, visible); setNotice(`Downloaded ${rows.length} rows (${fileType}-compatible CSV).`) }
            else setNotice(`Export of ${rows.length} rows (${fileType}) will be emailed to ${email}.`)
          }} />
      )}
    </Layout>
  )
}
