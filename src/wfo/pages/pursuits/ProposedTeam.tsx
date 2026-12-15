import { useMemo, useRef, useState } from 'react'
import { WFO_ROLES, newUid, practitionerByName, practitioners, roleEffort, type Team, type TeamMember, type WfoRole } from '../../data'
import { Layer, clamp, useAnchorRect, useHover, useOutside } from './floating'
import caretDown from '../../assets/pursuits/caret-down.svg'
import caretRight from '../../assets/pursuits/caret-right.svg'
import searchIcon from '../../assets/pursuits/search.svg'
import addIcon from '../../assets/pursuits/add.svg'
import teamInfo from '../../assets/pursuits/team-info.svg'
import effortInfo from '../../assets/pursuits/effort-info.svg'
import commentIcon from '../../assets/pursuits/comment.svg'
import trashIcon from '../../assets/pursuits/trash.svg'
import pointer from '../../assets/pursuits/pointer.svg'

/* Figma "Proposed Team" (77:33500): x-small bar, column header, a group row per Solution Hub role
   (caret, role, count badge, + ADD) and one row per practitioner (picker field, figures, comment / delete). */

/** spacer | Name | Portfolio | Commitment | Required Effort | Capacity after Assignment | # of Assignments | Actions */
const GRID = 'grid grid-cols-[56px_minmax(116px,1fr)_120px_109px_130px_113px_132px_96px]'
const head = 'flex items-center px-4 text-caption font-semibold text-gray-9'
const num = 'flex h-full items-center justify-end gap-2 whitespace-nowrap px-4 text-body'

export function ProposedTeam({ portfolios, team, onChange, onInfo, notify, readOnly = false }: {
  portfolios: string
  /** Closed / cancelled pursuits: the team is shown but can't be changed (no ADD, picker or delete). */
  readOnly?: boolean
  team: Team
  onChange: (t: Team) => void
  /** "Icon button" next to the bar title — opens the pursuit details. */
  onInfo: () => void
  notify: (title: string, text?: string) => void
}) {
  const [open, setOpen] = useState<Set<WfoRole>>(new Set())
  const toggle = (r: WfoRole) => setOpen((s) => { const n = new Set(s); if (n.has(r)) n.delete(r); else n.add(r); return n })

  const add = (r: WfoRole) => {
    onChange({ ...team, [r]: [...team[r], { uid: newUid(), name: '', commitment: r === 'Capability Architect' ? 25 : 50, effort: roleEffort[r].hours }] })
    setOpen((s) => new Set(s).add(r))
  }
  const update = (r: WfoRole, uid: string, name: string) => onChange({ ...team, [r]: team[r].map((m) => (m.uid === uid ? { ...m, name } : m)) })
  const remove = (r: WfoRole, m: TeamMember) => {
    onChange({ ...team, [r]: team[r].filter((x) => x.uid !== m.uid) })
    notify('Practitioner removed', `${m.name || 'Empty slot'} was removed from ${r}.`)
  }

  return (
    <div className="border-b border-gray-2 bg-white p-4" onClick={(e) => e.stopPropagation()}>
      <div className="overflow-x-auto border border-gray-2">
        <div className="min-w-[860px]">
          {/* table / x-small / row / bar */}
          <div className="flex h-10 items-center gap-1 px-4 shadow-[0_1px_0_rgba(0,0,0,0.08)]">
            <p className="text-body"><span className="font-semibold">Proposed Team </span>- {portfolios}</p>
            <button onClick={onInfo} aria-label="Open pursuit details" title="Pursuit details"
              className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
              <img src={teamInfo} width={24} height={24} alt="" />
            </button>
          </div>

          <div role="row" className={`${GRID} h-10 border-b border-gray-2`}>
            <span />
            <span role="columnheader" className={head}>Name</span>
            <span role="columnheader" className={head}>Portfolio</span>
            <span role="columnheader" className={head}>Commitment</span>
            <span role="columnheader" className={head}>Required Effort</span>
            <span role="columnheader" className={`${head} leading-4`}>Capacity after Assignment</span>
            <span role="columnheader" className={head}># of Assignments</span>
            <span role="columnheader" className={`${head} border-l border-gray-2`}>Actions</span>
          </div>

          {WFO_ROLES.map((r) => {
            const members = team[r]
            const expanded = open.has(r)
            return (
              <div key={r}>
                <div className="flex h-12 items-center border-b border-gray-2 pr-4 last:border-b-0">
                  <button onClick={() => toggle(r)} aria-expanded={expanded} aria-label={`${expanded ? 'Collapse' : 'Expand'} ${r}`}
                    className="flex h-full w-14 shrink-0 items-center justify-center hover:bg-outline-hover">
                    <img src={expanded ? caretDown : caretRight} width={24} height={24} alt="" />
                  </button>
                  <div className="flex w-[320px] shrink-0 items-center gap-2 px-4">
                    <p className="whitespace-nowrap text-body">Solution Hub Role: <span className="font-semibold">{r}</span></p>
                    <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#757575] px-1 text-tiny font-semibold tracking-normal text-white">{members.length}</span>
                  </div>
                  {!readOnly && <button onClick={() => add(r)}
                    className="flex h-6 items-center rounded-[2px] pr-2 text-btn font-semibold uppercase text-blue-a transition-colors hover:bg-blue-bg">
                    <img src={addIcon} width={24} height={24} alt="" /> Add<span className="sr-only"> {r}</span>
                  </button>}
                </div>
                {expanded && members.map((m) => (
                  <MemberRow key={m.uid} role={r} m={m} taken={members.map((x) => x.name)} readOnly={readOnly}
                    onPick={(name) => update(r, m.uid, name)} onRemove={() => remove(r, m)}
                    onComment={() => notify('Comment', `Comment thread opened for ${m.name || 'this slot'}.`)} />
                ))}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function MemberRow({ role, m, taken, onPick, onRemove, onComment, readOnly }: {
  role: WfoRole; m: TeamMember; taken: string[]; onPick: (name: string) => void; onRemove: () => void; onComment: () => void; readOnly: boolean
}) {
  const p = m.name ? practitionerByName[m.name] : undefined
  const iconBtn = 'flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover'
  return (
    <div className={`${GRID} h-12 border-b border-gray-2 bg-white`}>
      <span />
      <div className="flex h-full min-w-0 items-center px-4">
        {readOnly
          ? <span className="truncate text-body">{m.name || '-'}</span>
          : <PractitionerPicker value={m.name} taken={taken} onPick={onPick} />}
      </div>
      <div className="flex h-full items-center px-4 text-body">{p?.portfolio ?? '-'}</div>
      <div className={num}>{p ? `${m.commitment}%` : '-'}</div>
      <div className={num}>
        {p ? <>{m.effort} hours <EffortInfo role={role} hours={m.effort} /></> : '-'}
      </div>
      <div className={num}>{p ? `${Math.max(0, p.capacity - m.effort)} hours` : '-'}</div>
      <div className={num}>{p ? p.assignments : '-'}</div>
      <div className="flex h-full items-center justify-end gap-4 border-l border-gray-2 px-4">
        <button className={iconBtn} onClick={onComment} aria-label={`Comment on ${m.name || 'empty slot'}`}><img src={commentIcon} width={24} height={24} alt="" /></button>
        {!readOnly && <button className={iconBtn} onClick={onRemove} aria-label={`Remove ${m.name || 'empty slot'}`}><img src={trashIcon} width={24} height={24} alt="" /></button>}
      </div>
    </div>
  )
}

/** Figma "text field" with search icon; click opens a searchable list of practitioners (replaces the name). */
function PractitionerPicker({ value, taken, onPick }: { value: string; taken: string[]; onPick: (name: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const { ref, rect } = useAnchorRect<HTMLButtonElement>(open)
  const pop = useRef<HTMLDivElement>(null)
  useOutside(open, () => setOpen(false), [ref, pop])
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return practitioners.filter((p) => !s || `${p.name} ${p.portfolio} ${p.location}`.toLowerCase().includes(s))
  }, [q])
  const pick = (name: string) => { onPick(name); setOpen(false); setQ('') }

  const w = rect ? Math.max(rect.width, 320) : 0
  return (
    <>
      <button ref={ref} onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}
        className={`relative h-8 w-full min-w-0 border bg-white pl-[7px] pr-[35px] text-left text-body transition-colors ${open ? 'border-blue-a' : 'border-gray-6 hover:border-gray-10'}`}>
        <span className={`block truncate ${value ? 'text-black' : 'text-gray-6'}`}>{value || 'Select practitioner'}</span>
        <img src={searchIcon} width={24} height={24} alt="" className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2" />
      </button>
      {rect && (
        <Layer style={{ left: clamp(rect.left, 8, window.innerWidth - w - 8), top: rect.bottom + 4, width: w }}
          className="animate-fade-up border border-gray-2 bg-white shadow-[0_4px_16px_rgba(0,0,0,0.12)]">
          <div ref={pop}>
            <div className="border-b border-gray-2 p-2">
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search practitioners" aria-label="Search practitioners"
                className="h-8 w-full border border-gray-6 px-[7px] text-body outline-none placeholder:text-gray-6 focus:border-blue-a" />
            </div>
            <ul role="listbox" aria-label="Practitioners" className="max-h-[264px] overflow-y-auto py-1">
              {list.map((p) => {
                const selected = p.name === value
                const busy = !selected && taken.includes(p.name)
                return (
                  <li key={p.name} role="option" aria-selected={selected} aria-disabled={busy}>
                    <button disabled={busy} onClick={() => pick(p.name)}
                      className={`flex w-full items-center gap-3 px-3 py-1.5 text-left transition-colors hover:bg-gray-bg disabled:cursor-default disabled:opacity-50 disabled:hover:bg-transparent ${selected ? 'bg-blue-bg hover:bg-blue-bg' : ''}`}>
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-outline-hover text-caption font-semibold text-gray-11">
                        {p.name.split(' ').map((s) => s[0]).join('')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-body">{p.name}</span>
                        <span className="block truncate text-caption text-gray-10">{p.portfolio} · {p.location} · {p.utilization}% utilized · {p.capacity}h free</span>
                      </span>
                    </button>
                  </li>
                )
              })}
              {!list.length && <li className="px-3 py-2 text-body text-gray-10">No practitioners found</li>}
            </ul>
          </div>
        </Layer>
      )}
    </>
  )
}

/** Info icon button next to Required Effort — hover shows the "Suggested Effort" popover (Figma 77:33823). */
function EffortInfo({ role, hours }: { role: WfoRole; hours: number }) {
  const { open, show, hide } = useHover()
  const { ref, rect } = useAnchorRect<HTMLButtonElement>(open)
  const e = roleEffort[role]
  const rows: [string, string][] = [
    ['Slot', role], ['Solution Hub Role', role], ['Support level', 'Standard'], ['Matrix row', role],
    ['Published cell', `Minimum ${e.min}h • Maximum ${e.max}h`],
  ]
  return (
    <>
      <button ref={ref} onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} aria-label="Suggested effort" aria-expanded={open}
        className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
        <img src={open ? effortInfo : teamInfo} width={24} height={24} alt="" />
      </button>
      {rect && (
        <Layer role="tooltip" onMouseEnter={show} onMouseLeave={hide}
          style={{ left: clamp(rect.left + rect.width / 2 - 24, 8, window.innerWidth - 296), top: rect.bottom + 12, width: 288 }}
          className="flex animate-fade-up flex-col gap-2 border border-gray-2 bg-white px-4 py-3 text-left shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
          <img src={pointer} width={18} height={9} alt="" className="absolute left-[15px] top-[-9px] rotate-180" />
          <div className="flex flex-col gap-0.5">
            <div className="flex justify-between text-caption text-gray-10">
              <span className="font-semibold">Suggested Effort</span><span>{role}</span>
            </div>
            <p className="text-black"><span className="text-stat">{e.hours} </span><span className="text-subtitle">hours/week</span></p>
          </div>
          <span className="flex h-6 w-fit items-center bg-[#EBF5F9] px-2 text-tiny font-bold uppercase text-blue-a">Minimum spend level</span>
          <dl className="flex flex-col gap-1 text-caption text-gray-10">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-2"><dt>{k}</dt><dd className="whitespace-nowrap">{v}</dd></div>)}
          </dl>
          <hr className="border-[#D9D9D9]" />
          <p className="text-caption text-gray-10">The Jupiter × SH status combination sets this level.{hours !== e.hours && ` Assigned effort: ${hours} hours/week.`}</p>
        </Layer>
      )}
    </>
  )
}
