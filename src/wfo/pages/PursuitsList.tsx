import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { NavLink, Navigate, useParams } from 'react-router-dom'
import { DrpPageHeader } from '../../drp/ui'
import { Toasts, useToasts } from '../../components/Toast'
import { wfoPursuits, type Team, type WfoPursuit, type WfoTab } from '../data'
import { ProposedTeam } from './pursuits/ProposedTeam'
import { DetailsPanel, DetailsRail } from './pursuits/DetailsPanel'
import { StatusProgress } from './pursuits/StatusProgress'
import { TruncatedText, useOutside } from './pursuits/floating'
import caretDown from '../assets/pursuits/caret-down.svg'
import caretRight from '../assets/pursuits/caret-right.svg'
import searchIcon from '../assets/pursuits/search.svg'
import selectChevron from '../assets/pursuits/select-chevron.svg'
import sortIcon from '../assets/pursuits/sort.svg'

/* Figma: "Workforce Optimization - Pursuits List" (77:33027 / 77:33386), "… with Details" (77:34401)
   and "… Progress on Hover" (77:34973). Tabs Draft Team / Active / Closed, search + client filter,
   expandable rows with the Proposed Team editor, and the Pursuit Details flyout on the right. */

const TABS: { key: WfoTab; label: string }[] = [
  { key: 'draft-team', label: 'Draft Team' },
  { key: 'active', label: 'Active' },
  { key: 'closed', label: 'Closed' },
]
const isTab = (t?: string): t is WfoTab => TABS.some((x) => x.key === t)

type SortKey = 'name' | 'client' | 'id' | 'value'
const sortGet: Record<SortKey, (p: WfoPursuit) => string | number> = {
  name: (p) => p.name, client: (p) => p.client, id: (p) => p.id, value: (p) => p.value,
}

/** Figma "tabs / medium / green" with counters (77:33412). */
function WfoTabs() {
  return (
    <nav aria-label="Pursuit lists" className="flex h-12 shrink-0 items-center overflow-x-auto border-b border-gray-2 bg-white">
      {TABS.map((t) => {
        const count = wfoPursuits.filter((p) => p.tab === t.key).length
        return (
          <NavLink key={t.key} to={`/wfo/pursuits/${t.key}`} replace
            className={({ isActive }) => `group flex h-12 shrink-0 items-center gap-2 whitespace-nowrap px-4 text-body font-semibold transition-colors ${isActive
              ? 'is-active text-black shadow-[inset_0_-4px_0_#86BC25]'
              : 'text-gray-9 hover:text-black hover:shadow-[inset_0_-4px_0_#D0D0CE]'}`}>
            {t.label}
            <span className="rounded-[2px] bg-outline-hover px-0.5 text-caption font-semibold tracking-[0.5px]">{count}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}

/** "All Values" dropdown — multi-select of client names (filters the table). */
function ClientFilter({ options, value, onChange }: { options: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useOutside(open, () => setOpen(false), [ref])
  const label = !value.length ? 'All Values' : value.length === 1 ? value[0] : `${value.length} clients selected`
  const flip = (o: string) => onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o])
  return (
    <div ref={ref} className="relative w-[300px] shrink-0">
      <button onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open} aria-label={`Client filter: ${label}`}
        className={`relative h-8 w-full border bg-white pl-[7px] pr-[35px] text-left text-body transition-colors ${open ? 'border-blue-a' : 'border-gray-6 hover:border-gray-10'}`}>
        <span className="block truncate">{label}</span>
        <img src={selectChevron} width={24} height={24} alt="" className={`pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-40 animate-fade-up border border-gray-2 bg-white py-1 shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
          <button onClick={() => onChange([])} className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-body hover:bg-gray-bg ${!value.length ? 'font-semibold' : ''}`}>
            All Values
          </button>
          <ul role="listbox" aria-multiselectable aria-label="Clients" className="max-h-64 overflow-y-auto border-t border-gray-2 pt-1">
            {options.map((o) => (
              <li key={o} role="option" aria-selected={value.includes(o)}>
                <label className="flex cursor-pointer items-center gap-2 px-3 py-1.5 text-body hover:bg-gray-bg">
                  <input type="checkbox" checked={value.includes(o)} onChange={() => flip(o)} className="size-4 accent-blue-a" />
                  <span className="truncate">{o}</span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const th = 'h-10 border-b border-gray-2 px-4 py-0 text-left align-middle text-caption font-semibold text-gray-9'
const td = 'h-12 border-b border-gray-2 px-4 py-0 align-middle text-body'

export function PursuitsList() {
  const { tab } = useParams()
  if (!isTab(tab)) return <Navigate to="/wfo/pursuits/active" replace />
  return <PursuitsPage key={tab} tab={tab} />
}

function PursuitsPage({ tab }: { tab: WfoTab }) {
  const { toasts, notify, dismiss } = useToasts()
  const [query, setQuery] = useState('')
  const [clients, setClients] = useState<string[]>([])
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null)
  const inTab = useMemo(() => wfoPursuits.filter((p) => p.tab === tab), [tab])
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(inTab[0] && tab === 'active' ? [inTab[0].id] : []))
  const [teams, setTeams] = useState<Record<string, Team>>(() => Object.fromEntries(wfoPursuits.map((p) => [p.id, p.team])))
  const [detailsId, setDetailsId] = useState<string | null>(null)

  const clientOptions = useMemo(() => [...new Set(inTab.map((p) => p.client))].sort(), [inTab])
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = inTab.filter((p) =>
      (!q || `${p.name} ${p.id} ${p.client}`.toLowerCase().includes(q)) && (!clients.length || clients.includes(p.client)))
    if (sort) {
      const get = sortGet[sort.key]
      list = [...list].sort((a, b) => (get(a) > get(b) ? 1 : get(a) < get(b) ? -1 : 0) * sort.dir)
    }
    return list
  }, [inTab, query, clients, sort])

  const details = detailsId ? wfoPursuits.find((p) => p.id === detailsId) : undefined
  useEffect(() => { if (detailsId && !details) setDetailsId(null) }, [detailsId, details])

  const toggleRow = (id: string) => setExpanded((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const toggleSort = (key: SortKey) => setSort((s) => (s?.key !== key ? { key, dir: 1 } : s.dir === 1 ? { key, dir: -1 } : null))
  const filtered = !!query || clients.length > 0

  const sortHead = (key: SortKey, label: string) => (
    <th scope="col" className={th} aria-sort={sort?.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
      <button onClick={() => toggleSort(key)} aria-label={`Sort by ${label}`}
        className={`flex items-center gap-1 whitespace-nowrap hover:text-black ${sort?.key === key ? 'text-black' : ''}`}>
        {label}
        <img src={sortIcon} width={16} height={16} alt="" className={`transition-transform ${sort?.key === key && sort.dir === -1 ? 'rotate-180' : ''}`} />
      </button>
    </th>
  )

  return (
    <>
      <div className="sticky top-12 z-30">
        <DrpPageHeader title="Pursuits List" />
        <WfoTabs />
      </div>

      <div className="flex min-w-0 flex-1">
        <main className={`min-w-0 flex-1 ${details ? 'p-6' : 'p-4'}`}>
          <section aria-label="Pursuits" className="border border-gray-2 bg-white">
            {/* Figma "Main header": search, All Values filter, Clear all */}
            <div className="flex flex-wrap items-center gap-6 border-b border-gray-2 px-4 py-3">
              <label className="relative block h-8 w-[300px] max-w-full">
                <span className="sr-only">Search pursuit by name or ID</span>
                <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search pursuit by name or ID"
                  className="h-8 w-full border border-gray-6 bg-white pl-[7px] pr-[35px] text-body outline-none transition-colors placeholder:text-gray-6 focus:border-blue-a [&::-webkit-search-cancel-button]:hidden" />
                <img src={searchIcon} width={24} height={24} alt="" className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2" />
              </label>
              <ClientFilter options={clientOptions} value={clients} onChange={setClients} />
              <button disabled={!filtered} onClick={() => { setQuery(''); setClients([]) }}
                className="h-8 rounded-[2px] px-4 text-body font-semibold text-blue-a transition-colors hover:bg-blue-bg disabled:cursor-default disabled:bg-transparent disabled:text-gray-6">
                Clear all
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] table-fixed border-collapse">
                <colgroup>
                  <col style={{ width: 56 }} />
                  <col />
                  <col style={{ width: 300 }} />
                  <col style={{ width: 238 }} />
                  <col style={{ width: 110 }} />
                  <col style={{ width: 85 }} />
                </colgroup>
                <thead>
                  <tr>
                    <th scope="col" className={th}><span className="sr-only">Expand</span></th>
                    {sortHead('name', 'Pursuit Name')}
                    {sortHead('client', 'Client Name')}
                    <th scope="col" className={th}>Solution Hub Status</th>
                    {sortHead('id', 'Pursuit ID')}
                    {sortHead('value', 'Value')}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => {
                    const open = expanded.has(p.id)
                    const selected = details?.id === p.id
                    return (
                      <Fragment key={p.id}>
                        <tr tabIndex={0} aria-label={`${p.name} — open details`} aria-selected={selected}
                          onClick={() => setDetailsId(p.id)} onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && setDetailsId(p.id)}
                          className={`cursor-pointer outline-none transition-colors focus-visible:bg-blue-bg ${open || selected ? 'bg-[#F0F9FD]' : 'bg-white hover:bg-gray-bg'}`}>
                          <td className={`${td} px-0`}>
                            <button onClick={(e) => { e.stopPropagation(); toggleRow(p.id) }} aria-expanded={open} aria-label={`${open ? 'Collapse' : 'Expand'} proposed team for ${p.name}`}
                              className="flex h-12 w-14 items-center justify-center transition-colors hover:bg-black/5">
                              <img src={open ? caretDown : caretRight} width={24} height={24} alt="" />
                            </button>
                          </td>
                          <td className={td}><span className="block truncate">{p.name}</span></td>
                          <td className={td}><TruncatedText text={p.client} /></td>
                          <td className={td}><StatusProgress label={p.status} stage={p.stage} color={p.statusColor} /></td>
                          <td className={`${td} whitespace-nowrap`}>{p.id}</td>
                          <td className={`${td} whitespace-nowrap`}>${p.value}M</td>
                        </tr>
                        {open && (
                          <tr>
                            <td colSpan={6} className="p-0 align-top">
                              <ProposedTeam portfolios={p.portfolios} team={teams[p.id]} readOnly={tab === 'closed'}
                                onChange={(t) => setTeams((all) => ({ ...all, [p.id]: t }))}
                                onInfo={() => setDetailsId(p.id)}
                                notify={(title, text) => notify('info', title, text)} />
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    )
                  })}
                  {!rows.length && (
                    <tr><td colSpan={6} className="h-24 px-4 text-center text-body text-gray-10">No pursuits match your search or filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>

        {details
          ? <DetailsPanel p={details} team={teams[details.id]} onClose={() => setDetailsId(null)} />
          : <DetailsRail onOpen={() => setDetailsId(rows.find((r) => expanded.has(r.id))?.id ?? (rows[0] ?? inTab[0])?.id ?? null)} />}
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </>
  )
}
