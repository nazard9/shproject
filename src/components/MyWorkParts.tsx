import { type MouseEvent } from 'react'
import { RowIcon } from './ui'
import { TASK_STAGES, type ActionItem } from '../data'
import infoIcon from '../assets/mywork/info.svg'
import searchIcon from '../wfo/assets/pursuits/search.svg'

/* Building blocks of "My Work" (Figma 86:19323), shared by the Solution Architect and Pursuit Owner views. */

/** Figma 24px "icon button" (ⓘ) at the end of a row: opens the Pursuit Details flyout. */
export function InfoButton({ label, active, onClick }: { label: string; active: boolean; onClick: (e: MouseEvent) => void }) {
  return (
    <button aria-label={`Show details: ${label}`} aria-expanded={active} onClick={onClick} onKeyDown={(e) => e.stopPropagation()}
      className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-outline-hover focus-visible:bg-outline-hover focus-visible:outline-none ${active ? 'bg-outline-hover' : ''}`}>
      <img src={infoIcon} width={24} height={24} alt="" />
    </button>
  )
}

/** Figma "Needs your action" stage filter (86:19374): equal-width segments with label + count; the selected one is Accessible Blue.
 *  Stages with zero tasks are not shown. */
export function StageFilter({ value, counts, onChange }: { value: string; counts: Record<string, number>; onChange: (v: string) => void }) {
  // Stages with no tasks are hidden; "All" and the selected stage always stay
  const items = ['All', ...TASK_STAGES.filter((k) => (counts[k] ?? 0) > 0 || k === value)]
  return (
    <div role="group" aria-label="Filter by stage" className="flex border-b border-gray-2 p-4">
      <div className="flex min-w-0 flex-1 overflow-x-auto">
        {items.map((k, i) => {
          const on = k === value
          return (
            <button key={k} aria-pressed={on} onClick={() => onChange(k)} title={k}
              className={`relative flex min-w-[120px] flex-1 items-center gap-4 border px-4 py-3 text-left text-caption font-semibold transition-colors ${i > 0 ? '-ml-px' : ''} ${i === 0 ? 'rounded-l' : ''} ${i === items.length - 1 ? 'rounded-r' : ''} ${on ? 'z-10 border-blue-a bg-[#F0F9FD]' : 'border-gray-2 bg-white hover:bg-gray-bg'} focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-a`}>
              <span className="min-w-0 flex-1 truncate text-gray-10">{k}</span>
              <span className="shrink-0 text-black">{counts[k] ?? 0}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Figma 86:19373 "text field": 300px search with the magnifier on the right; Esc clears. */
export function TaskSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="relative block h-8 w-[300px] max-w-[50%] text-body font-normal">
      <span className="sr-only">Search pursuit by name or ID</span>
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Search pursuit by name or ID"
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
        className="h-8 w-full border border-gray-6 bg-white pl-[7px] pr-[35px] outline-none transition-colors placeholder:text-gray-6 hover:border-gray-9 focus:border-blue-a [&::-webkit-search-cancel-button]:hidden" />
      <img src={searchIcon} width={24} height={24} alt="" className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2" />
    </label>
  )
}

type Task = ActionItem & { stage: string }

/** Search + stage filter over a task list. Snoozed tasks stay in the list, below everything still waiting on you. */
export function filterTasks<T extends Task>(tasks: T[], query: string, stage: string, snoozed: Set<string>, keyOf: (t: T) => string) {
  const q = query.trim().toLowerCase()
  const found = q ? tasks.filter((a) => `${a.action} ${a.context} ${a.meta}`.toLowerCase().includes(q)) : tasks
  const visible = found.filter((a) => stage === 'All' || a.stage === stage)
    .sort((x, y) => Number(snoozed.has(keyOf(x))) - Number(snoozed.has(keyOf(y))))
  const counts: Record<string, number> = { All: found.length }
  found.forEach((a) => { counts[a.stage] = (counts[a.stage] ?? 0) + 1 })
  return { visible, counts, searching: q.length > 0 }
}

/** Empty state for the filtered list. */
export function NoTasks({ query, stage, onClear }: { query: string; stage: string; onClear: () => void }) {
  return (
    <p className="px-4 py-6 text-center text-body text-gray-10">
      {query.trim() ? <>No tasks match “{query.trim()}”{stage !== 'All' && ` in ${stage}`}. <button className="font-semibold text-blue-a hover:underline" onClick={onClear}>Clear search</button></> : `Nothing in ${stage} needs your action.`}
    </p>
  )
}

/** One "Needs your action" row: icon, task, days / SLA, SNOOZE, OPEN, ⓘ. A snoozed row is greyed with a disabled "Snoozed" button. */
export function TaskRow({ task: a, active, snoozed: off, onShow, onSnooze, onOpen }: {
  task: ActionItem; active: boolean; snoozed: boolean; onShow: () => void; onSnooze: () => void; onOpen: () => void
}) {
  return (
    <div role="button" tabIndex={0} onClick={onShow}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onShow())}
      className={`row row-interactive ${active ? 'bg-blue-pressed hover:bg-blue-pressed focus-visible:bg-blue-pressed' : ''}`}>
      <span className={off ? 'opacity-40' : ''}><RowIcon icon={a.icon} /></span>
      <div className={`min-w-0 flex-1 ${off ? 'text-gray-6' : ''}`}>
        <p className="truncate text-body"><span className="font-semibold">{a.action}</span> · {a.context}{off && <span className="sr-only"> (snoozed)</span>}</p>
        <p className={`truncate text-caption ${off ? 'text-gray-6' : 'text-gray-10'}`}>{a.meta}</p>
      </div>
      <span className="hidden min-w-12 shrink-0 whitespace-nowrap text-right text-caption sm:inline">
        <span className={off ? 'text-gray-6' : 'text-red'}>{a.spent} </span>
        <span className={off ? 'text-gray-6' : 'text-gray-10'}>/ {a.sla}</span>
      </span>
      <button className="btn-neutral w-[76px] shrink-0" disabled={off} onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onSnooze() }}>{off ? 'Snoozed' : 'Snooze'}</button>
      <button className="btn-outline shrink-0" onKeyDown={(e) => e.stopPropagation()}
        onClick={(e) => { e.stopPropagation(); onOpen() }}>Open</button>
      <InfoButton label={a.action} active={active} onClick={(e) => { e.stopPropagation(); onShow() }} />
    </div>
  )
}
