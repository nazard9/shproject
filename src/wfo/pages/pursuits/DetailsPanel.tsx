import { useEffect, useRef, useState, type ReactNode } from 'react'
import { WFO_ROLES, clientExtras, marketOfferings, opportunityContacts, opportunityDetails, practitionerByName, pursuitAdmin, type Team, type WfoPursuit } from '../../data'
import { StatusProgress } from './StatusProgress'
import doubleLeft from '../../assets/pursuits/double-left.svg'
import doubleRight from '../../assets/pursuits/double-right.svg'
import flagIcon from '../../assets/pursuits/flag.svg'
import calendarIcon from '../../assets/pursuits/calendar.svg'
import banknoteIcon from '../../assets/pursuits/banknote.svg'
import bulbIcon from '../../assets/pursuits/bulb.svg'
import caretDown from '../../assets/pursuits/caret-down.svg'
import caretRight from '../../assets/pursuits/caret-right.svg'
import treeElbow from '../../assets/pursuits/tree-elbow.svg'
import treeLine from '../../assets/pursuits/tree-line.svg'
import avatarAdmin from '../../assets/pursuits/avatar-admin.png'
import avatarPoc from '../../assets/pursuits/avatar-poc.png'
import avatarOther from '../../assets/pursuits/avatar-other.png'

/* Figma "Pursuit Details flyout" (77:34818): 400px right panel under the title bar, and its collapsed
   56px rail ("Flyout / 02. Parts / 04. Collapsed", 77:33850). */

const PANEL = 'sticky top-[160px] h-[calc(100vh-160px)] shrink-0 self-start'

export function DetailsRail({ onOpen }: { onOpen: () => void }) {
  return (
    <aside aria-label="Pursuit Details" className={`${PANEL} relative w-14 bg-white shadow-[inset_1px_0_0_#D0D0CE]`}>
      <button onClick={onOpen} aria-label="Expand Pursuit Details"
        className="absolute left-4 top-4 flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
        <img src={doubleLeft} width={24} height={24} alt="" />
      </button>
      <button onClick={onOpen} tabIndex={-1} aria-hidden
        className="absolute left-4 top-14 flex w-6 justify-center text-subtitle [writing-mode:vertical-rl] hover:text-blue-a">
        Pursuit Details
      </button>
    </aside>
  )
}

function Person({ photo, initials, name, role, email }: { photo?: string; initials?: string; name: string; role?: string; email?: string }) {
  return (
    <div className="flex items-start gap-3 py-1">
      {photo
        ? <img src={photo} width={40} height={40} alt="" className="size-10 shrink-0 object-cover" />
        : <span className="flex size-10 shrink-0 items-center justify-center bg-outline-hover text-caption font-semibold text-gray-11">{initials}</span>}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-body font-semibold">{name}</p>
        {role && <p className="text-caption text-gray-10">{role}</p>}
        {email && <p className="mt-1 flex h-5 items-center truncate text-caption">{email}</p>}
      </div>
    </div>
  )
}

function Section({ title, open, onToggle, children }: { title: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <>
      <button onClick={onToggle} aria-expanded={open}
        className="flex w-full items-center gap-2 border-b border-gray-2 bg-white px-4 py-3 text-left text-body font-semibold transition-colors hover:bg-gray-bg">
        <img src={open ? caretDown : caretRight} width={24} height={24} alt="" />
        <span className="flex-1">{title}</span>
      </button>
      {open && <div className="flex flex-col gap-4 border-b border-gray-2 bg-white p-4">{children}</div>}
    </>
  )
}

const Field = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
  <div className="flex flex-col gap-2">
    <p className="text-body font-semibold">{label}</p>
    <div className="text-body">{children}</div>
  </div>
)

const money = (v: number) => `$${v}M`

export function DetailsPanel({ p, team, onClose }: { p: WfoPursuit; team: Team; onClose: () => void }) {
  const [open, setOpen] = useState({ team: false, client: true, opp: false, contacts: false })
  const toggle = (k: keyof typeof open) => setOpen((o) => ({ ...o, [k]: !o[k] }))
  const body = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  useEffect(() => { body.current?.scrollTo({ top: 0 }) }, [p.id])
  useEffect(() => { closeBtn.current?.focus({ preventScroll: true }) }, [])

  const members = WFO_ROLES.flatMap((r) => team[r].filter((m) => m.name).map((m) => ({ ...m, role: r })))

  return (
    <aside aria-label={`Pursuit Details – ${p.id}`} className={`${PANEL} flex w-[400px] max-w-[45vw] animate-slide-in flex-col border-l border-gray-2 bg-gray-bg`}>
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-2 bg-white p-4">
        <button ref={closeBtn} onClick={onClose} aria-label="Collapse Pursuit Details"
          className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
          <img src={doubleRight} width={24} height={24} alt="" />
        </button>
        <h2 className="min-w-0 flex-1 truncate text-subtitle">Pursuit Details – {p.id}</h2>
      </header>

      <div ref={body} className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden">
        <section className="flex flex-col gap-2 border-b border-gray-2 bg-white p-4">
          <h3 className="text-subtitle font-semibold">{p.name}</h3>
          <div className="flex items-center gap-2">
            <img src={flagIcon} width={24} height={24} alt="" />
            <StatusProgress label={p.status} stage={p.stage} color={p.statusColor} placement="above" />
          </div>
          <div className="flex items-center gap-2 text-body"><img src={calendarIcon} width={24} height={24} alt="" />til {p.dueDate}</div>
          <div className="flex items-center gap-2 text-body"><img src={banknoteIcon} width={24} height={24} alt="" />{money(p.value)}</div>
          <Person photo={avatarAdmin} {...pursuitAdmin} />
        </section>

        <Section title="Team Members" open={open.team} onToggle={() => toggle('team')}>
          {members.length
            ? members.map((m) => (
              <Person key={m.uid} name={m.name} initials={m.name.split(' ').map((s) => s[0]).join('')}
                role={`${m.role} · ${practitionerByName[m.name]?.portfolio ?? ''} · ${m.commitment}%`} />
            ))
            : <p className="text-body text-gray-10">No practitioners assigned yet.</p>}
        </Section>

        <Section title="Client Details" open={open.client} onToggle={() => toggle('client')}>
          <Field label="Client Name">{p.client}</Field>
          <Field label="Industry Sector">{p.industry}</Field>
          <Field label="Sub Sector">{p.subSector}</Field>
          <MarketOfferings />
          {clientExtras.map((f) => <Field key={f.label} label={f.label}>{f.value}</Field>)}
        </Section>

        <Section title="Opportunity Details" open={open.opp} onToggle={() => toggle('opp')}>
          {opportunityDetails.map((f) => <Field key={f.label} label={f.label}>{f.value}</Field>)}
        </Section>

        <Section title="Opportunity Contact Information" open={open.contacts} onToggle={() => toggle('contacts')}>
          {opportunityContacts.map((c) => (
            <div key={c.title} className="flex flex-col gap-2">
              <p className="text-body font-semibold">{c.title}</p>
              <Person photo={c.photo === 'poc' ? avatarPoc : avatarOther} name={c.name} email={c.email} />
            </div>
          ))}
        </Section>
      </div>
    </aside>
  )
}

/** "Market Offering Structure" tree with the Figma connector vectors (elbows at 38px / 62px). */
function MarketOfferings() {
  const row = 'relative flex h-6 items-center text-body'
  const elbow = (left: number) => <img src={treeElbow} width={12.5} height={20.5} alt="" className="pointer-events-none absolute -top-2" style={{ left: left - 0.5 }} />
  return (
    <div className="flex flex-col gap-2">
      <p className="flex items-center gap-1 text-body font-semibold">
        Market Offering Structure <img src={bulbIcon} width={24} height={24} alt="" />
      </p>
      {marketOfferings.map((g) => (
        <ul key={g.name} className="flex flex-col gap-2">
          <li className={`${row} gap-2`}>
            <img src={caretDown} width={24} height={24} alt="" />
            <span className="flex items-center gap-1">
              {g.name}
              <span className="flex min-w-4 items-center justify-center rounded-[20px] border-2 border-white bg-gray-9 px-0.5 text-caption font-semibold tracking-[0.5px] text-white">{g.count}</span>
            </span>
          </li>
          {g.items.map((it, i) => (
            <li key={it.name} className="contents">
              <div className={`${row} pl-14`}>
                {elbow(38)}
                {i === 0 && g.items.length > 1 && <img src={treeLine} width={12.5} height={84.5} alt="" className="pointer-events-none absolute -top-2 left-[37.5px]" />}
                {it.name}
              </div>
              <div className={`${row} pl-20`}>{elbow(62)}{it.sub}</div>
            </li>
          ))}
        </ul>
      ))}
    </div>
  )
}
