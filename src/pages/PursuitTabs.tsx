import { Link } from 'react-router-dom'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { StatusTag, Tag } from '../components/ui'
import { WFO_URL } from '../links'
import checkDone from '../assets/pursuit/check-done.svg'
import pendingShape from '../assets/pursuit/pending-shape.png'
import externalIcon from '../assets/pursuit/external.svg'
import chevronDown from '../assets/pursuit/chevron-down.svg'
import filePdf from '../assets/pursuit/file-pdf.svg'
import fileXls from '../assets/pursuit/file-xls.svg'
import filePpt from '../assets/pursuit/file-ppt.svg'
import fileEmpty from '../assets/pursuit/file-empty.svg'
import avatar1 from '../assets/pursuit/avatar-1.png'
import avatar2 from '../assets/pursuit/avatar-2.png'
import avatar4 from '../assets/pursuit/avatar-4.png'

/* Figma: "Pursuit Details" section (53:5220) — tab contents for Overview, Files, Split & Approvals, Details, Activity & Notes. */

export const tabs = [
  { key: 'overview', label: 'Overview' },
  { key: 'files', label: 'Files' },
  { key: 'approvals', label: 'Split & Approvals' },
  { key: 'details', label: 'Details' },
  { key: 'activity', label: 'Activity & Notes' },
] as const
export type TabKey = (typeof tabs)[number]['key']

const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const nowStamp = () => {
  const d = new Date()
  const date = d.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
  const time = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  return `${date} ${time}`
}

/* ---------- Shared pieces ---------- */

/** Figma "Heatmap" card: 8px radius, subheader (48px, or 56px when tall) with bottom divider. */
function Panel({ title, action, tall, className = '', children }: { title: string; action?: ReactNode; tall?: boolean; className?: string; children?: ReactNode }) {
  return (
    <section aria-label={title} className={`flex min-w-0 flex-col overflow-hidden rounded-lg border border-gray-2 bg-white ${className}`}>
      <div className={`flex shrink-0 items-center justify-between gap-2 border-b border-gray-2 px-4 ${tall ? 'h-14' : 'h-12'}`}>
        <h3 className="truncate text-subtitle font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Hidden file input behind a visible button. */
export function FilePicker({ label, multiple, onFiles }: { label: string; multiple?: boolean; onFiles: (files: File[]) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <>
      <button className="btn-outline shrink-0" onClick={() => ref.current?.click()}>{label}</button>
      <input ref={ref} type="file" multiple={multiple} hidden
        onChange={(e) => { const f = Array.from(e.target.files ?? []); if (f.length) onFiles(f); e.target.value = '' }} />
    </>
  )
}

/** 24px square initials avatar (Figma "avatar", Cool Gray 11). */
export const Initials = ({ text, size = 24 }: { text: string; size?: 24 | 40 }) => (
  <span aria-hidden className={`flex shrink-0 items-center justify-center bg-gray-11 font-semibold text-white ${size === 40 ? 'size-10 text-[14px] leading-6' : 'size-6 text-[12px] leading-4 tracking-[0.5px]'}`}>{text}</span>
)

/* ---------- Shared workspace state (lives on the page, so it survives tab switches) ---------- */

export type FileRow = { name: string; meta: string; kind: FileKind }
export type Workspace = {
  pricing: { fileName: string; kind: FileKind; when: string } | null
  uploadPricing: (f: File) => void
  files: FileRow[]
  addFiles: (list: File[]) => void
  /** Peer Review: pending → reminded (waiting for reviewer) → done */
  peerReview: 'pending' | 'reminded' | 'done'
  remind: () => void
}

/** Treat an upload as the pricing model when its name says so (e.g. "Pricing_Model_v2.xlsx"). */
const isPricing = (name: string) => /pric/i.test(name)

export const PEER_REVIEWER = 'Marcus Lee'
/** Prototype: how long the reviewer "takes" before Peer Review completes after a reminder */
const PEER_REVIEW_DELAY_MS = 5000

export function useWorkspace(notify: (kind: 'info' | 'success', title: string, text?: string) => void): Workspace {
  const [pricing, setPricing] = useState<Workspace['pricing']>(null)
  const [files, setFiles] = useState<FileRow[]>(initialFiles)
  const [peerReview, setPeerReview] = useState<Workspace['peerReview']>('pending')
  const timer = useRef<ReturnType<typeof setTimeout>>()
  useEffect(() => () => clearTimeout(timer.current), [])

  const uploadPricing = (f: File) => setPricing({ fileName: f.name, kind: kindOf(f.name), when: today() })
  const addFiles = (list: File[]) => {
    let rest = list
    if (!pricing) {
      const p = list.find((f) => isPricing(f.name))
      if (p) { uploadPricing(p); rest = list.filter((f) => f !== p) }
    }
    if (rest.length) setFiles((cur) => [...rest.map((f) => ({ name: f.name.replace(/\.[^.]+$/, ''), meta: `${f.name} · You · ${today()}`, kind: kindOf(f.name) })), ...cur])
  }
  const remind = () => {
    if (peerReview !== 'pending') return
    setPeerReview('reminded')
    notify('info', 'Reminder sent', `${PEER_REVIEWER} was asked to complete the Peer Review.`)
    timer.current = setTimeout(() => {
      setPeerReview('done')
      notify('success', 'Peer Review is ready', `${PEER_REVIEWER} completed the Peer Review.`)
    }, PEER_REVIEW_DELAY_MS)
  }
  return { pricing, uploadPricing, files, addFiles, peerReview, remind }
}

/** Checklist progress for the "Ready for Deal Review" stat card */
export const readiness = (ws: Workspace) => {
  const done = initialChecklist.filter((c) => c.done).length + (ws.pricing ? 1 : 0) + (ws.peerReview === 'done' ? 1 : 0)
  return { done, total: initialChecklist.length }
}

/* ---------- Overview ---------- */

type Check = { title: string; note: string; done: boolean; action?: 'upload' | 'remind' }
const initialChecklist: Check[] = [
  { title: 'Intake Complete', note: 'Competition, sourcing model, rebadging, immigration and sub-towers answered', done: true },
  { title: 'Pursuit team confirmed', note: 'From Workforce Optimization, Nov 5', done: true },
  { title: 'Risk & independence questions answered', note: 'No EPM/ICN flags', done: true },
  { title: 'Solution file uploaded', note: 'Solution v3 · Nov 17', done: true },
  { title: 'Pricing Model Uploaded', note: 'Required at every value — Deal Review evaluates it on arrival', done: false, action: 'upload' },
  { title: 'Peer Review', note: 'SH team marked peer review required · assigned to Marcus Lee, due Nov 24', done: false, action: 'remind' },
]

export const team = [
  { name: 'Anshut Sawai', role: 'Capability Architect', email: 'ansawai@solutionhub.com', photo: avatar1 },
  { name: 'Anchal Verma', role: 'Capability Architect', email: 'anverma@solutionhub.com', photo: avatar2 },
  { name: 'Stephen Meganathan', role: 'Commercial Architect', email: 'smeganathan@solutionhub.com', initials: 'SM' },
  { name: 'Jamie Estrin', role: 'Solution Architect', email: 'jestrin@solutionhub.com', photo: avatar4 },
]

const summary = {
  text: "Three-year SAP application management for the client's ECC-to-S/4 estate across finance, supply chain and plant maintenance. The client wants a managed service with outcome-based SLAs and a 20% run-cost reduction by year 2.",
  tags: ['Managed services', 'Talent: USI · USCore', 'TPA: ISG', 'Competition: 2 named', '3 towers'],
}

/** Pursuit Owner context (Figma POC "Porsuit Details - Overview" 57:14161) */
export type OwnerView = { intakeSubmitted: boolean; teamAssigned: boolean; openIntake: () => void }

/** Pursuit Owner checklist: only the intake is theirs to complete; the rest is tracked, not actionable. */
export const ownerChecklist = (submitted: boolean, teamAssigned = false): Check[] =>
  initialChecklist.map((it, i) => ({ title: it.title, note: it.note, done: (i === 0 && submitted) || (i === 1 && teamAssigned), action: undefined }))

function Overview({ ws, owner }: { ws: Workspace; owner?: OwnerView }) {
  const items = owner ? ownerChecklist(owner.intakeSubmitted, owner.teamAssigned) : initialChecklist.map((it) => {
    if (it.action === 'upload' && ws.pricing) return { ...it, done: true, note: `${ws.pricing.fileName} · ${ws.pricing.when}`, action: undefined }
    if (it.action === 'remind' && ws.peerReview === 'done') return { ...it, done: true, note: `Completed by ${PEER_REVIEWER} · ${today()}`, action: undefined }
    if (it.action === 'remind' && ws.peerReview === 'reminded') return { ...it, note: `Reminder sent to ${PEER_REVIEWER} · waiting for review` }
    return it
  })

  return (
    <>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
        <Panel title="Ready for Deal Review" tall className="flex-1">
          <ul>
            {items.map((it) => (
              <li key={it.title} className="flex h-16 items-center gap-4 border-b border-gray-2 px-4 py-2 last:border-b-0">
                <span className="flex size-8 shrink-0 items-center justify-center">
                  {it.done
                    ? <img src={checkDone} width={24} height={24} alt="Done" />
                    : <span className="relative size-6"><span className="absolute inset-[8.33%] rounded-full bg-white" /><img src={pendingShape} width={16} height={16} alt="Not done" className="absolute inset-1" /></span>}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body font-semibold">{it.title}</p>
                  <p className="truncate text-caption text-gray-10">{it.note}</p>
                </div>
                {owner && it.title === 'Intake Complete' && (
                  <button className="btn-outline shrink-0" onClick={owner.openIntake}>Complete</button>
                )}
                {it.action === 'upload' && <FilePicker label="Upload" onFiles={([f]) => ws.uploadPricing(f)} />}
                {it.action === 'remind' && (
                  <button className="btn-outline shrink-0" disabled={ws.peerReview !== 'pending'} onClick={ws.remind}>{ws.peerReview === 'reminded' ? 'Reminded' : 'Remind'}</button>
                )}
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Pursuit Team" tall className="lg:w-[334px] lg:shrink-0"
          action={
            <Link to={WFO_URL}
              className="flex shrink-0 items-center rounded-[2px] pl-2 text-btn font-semibold uppercase text-blue-a transition-colors hover:bg-blue-bg" aria-label="Open team in Workforce Optimization (WFO)">
              WFO<img src={externalIcon} width={24} height={24} alt="" />
            </Link>
          }>
          <ul className="flex flex-col gap-2 p-4">
            {team.map((m) => (
              <li key={m.email} className="flex items-start gap-3 py-1">
                {m.photo ? <img src={m.photo} width={40} height={40} alt="" className="size-10 shrink-0 object-cover" /> : <Initials text={m.initials!} size={40} />}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div>
                    <p className="truncate text-body font-semibold">{m.name}</p>
                    <p className="truncate text-caption text-gray-10">{m.role}</p>
                  </div>
                  <a href={`mailto:${m.email}`} className="flex h-5 items-center truncate text-caption hover:text-blue-a hover:underline">{m.email}</a>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Opportunity summary" tall>
        <div className="flex flex-col gap-2 p-4">
          <p className="text-body">{summary.text}</p>
          <div className="flex flex-wrap gap-2">{summary.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
        </div>
      </Panel>
    </>
  )
}

/* ---------- Files ---------- */

type FileKind = 'pdf' | 'xls' | 'ppt'
const fileIcon: Record<FileKind, { src: string; bg: string }> = {
  pdf: { src: filePdf, bg: 'bg-[#FCEEED]' },
  xls: { src: fileXls, bg: 'bg-[#F4FAF2]' },
  ppt: { src: filePpt, bg: 'bg-[#FFFCF0]' },
}
const kindOf = (name: string): FileKind => (/\.pdf$/i.test(name) ? 'pdf' : /\.pptx?$/i.test(name) ? 'ppt' : 'xls')

const initialFiles: { name: string; meta: string; kind: FileKind }[] = [
  { name: 'Client RFP', meta: 'Northwind_AMS_RFP_2026.pdf · from POC · Oct 28', kind: 'pdf' },
  { name: 'Solution — v3', meta: 'Anita Kumar · Nov 17 · v1 Nov 9, v2 Nov 13', kind: 'xls' },
  { name: 'Tower 1 — Finance AMS staffing', meta: 'Daniel Ruiz · Nov 12', kind: 'ppt' },
  { name: 'Tower 2 — Supply chain', meta: 'Anita Kumar · Nov 17 · v1 Nov 9, v2 Nov 13', kind: 'xls' },
  { name: 'Tower 3 — Plant Maintenance', meta: 'Anita Kumar · Nov 17 · v1 Nov 9, v2 Nov 13', kind: 'xls' },
]

function Files({ ws }: { ws: Workspace }) {
  const row = (f: FileRow, key: string, status?: ReactNode) => (
    <li key={key} className="row">
      <span className={`flex size-8 shrink-0 items-center justify-center ${fileIcon[f.kind].bg}`}>
        <img src={fileIcon[f.kind].src} width={24} height={24} alt={`${f.kind.toUpperCase()} file`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-semibold">{f.name}</p>
        <p className="truncate text-caption text-gray-10">{f.meta}</p>
      </div>
      {status}
    </li>
  )

  return (
    <Panel title="All Files" tall action={<FilePicker label="Upload Files" multiple onFiles={ws.addFiles} />}>
      <ul className="[&>li:last-child]:border-b-0">
        {ws.files.map((f, i) => row(f, `${f.name}-${i}`))}
        {ws.pricing
          ? row({ name: 'Pricing model', meta: `${ws.pricing.fileName} · You · ${ws.pricing.when}`, kind: ws.pricing.kind }, 'pricing',
              <StatusTag tone="green">Done</StatusTag>)
          : (
            /* Required file that hasn't been provided */
            <li className="flex h-14 items-center gap-4 rounded-b-lg bg-[#FCEEED] px-4 py-2">
              <span className="flex size-8 shrink-0 items-center justify-center border border-dashed border-[#97999B] bg-[#F7F7F7]">
                <img src={fileEmpty} width={24} height={24} alt="" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-body font-semibold">Pricing model</p>
                <p className="truncate text-caption text-gray-10">Required before Deal Review</p>
              </div>
              <FilePicker label="Upload" onFiles={([f]) => ws.uploadPricing(f)} />
              <StatusTag tone="red">Missed</StatusTag>
            </li>
          )}
      </ul>
    </Panel>
  )
}

/* ---------- Split & Approvals ---------- */

const splits = Array.from({ length: 4 }, () => ({ split: 'JO-857476', offering: 'GMF T&M Operate Year', amount: '$12.1M', status: 'Approved' }))
const approvers = [
  { department: 'Enterprise Performance US Operate Offering', name: 'Jishnu Mullick', email: 'jmullick@solutionhub.com' },
  { department: 'Enterprise Performance US Operate Offering', name: 'John Johnson', email: 'jjohn@solutionhub.com' },
]

const th = 'h-10 border-b border-gray-2 px-4 text-left align-middle text-caption font-semibold text-gray-9'
const td = 'h-12 truncate border-b border-gray-2 px-4 align-middle text-body'

function Approvals() {
  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
      <Panel title="Opportunity Splits">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[540px] table-fixed border-separate border-spacing-0">
            <colgroup><col className="w-[120px]" /><col /><col className="w-[160px]" /><col className="w-[140px]" /></colgroup>
            <thead><tr><th className={th}>Split</th><th className={th}>Offering</th><th className={th}>Amount</th><th className={th}>Offering Leader</th></tr></thead>
            <tbody className="[&>tr:last-child>td]:border-b-0">
              {splits.map((s, i) => (
                <tr key={i}>
                  <td className={td}>{s.split}</td>
                  <td className={td} title={s.offering}>{s.offering}</td>
                  <td className={td}>{s.amount}</td>
                  <td className={td}><StatusTag tone="green">{s.status}</StatusTag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Pursuit Approvals">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] table-fixed border-separate border-spacing-0">
            <colgroup><col /><col className="w-[130px]" /><col className="w-[190px]" /><col className="w-[200px]" /></colgroup>
            <thead><tr><th className={th}>Department</th><th className={th}>Contact Name</th><th className={th}>Contact Email</th><th className={th}>Approval Complete (Yes/No)</th></tr></thead>
            <tbody>
              {approvers.map((a) => (
                <tr key={a.email}>
                  <td className={td} title={a.department}>{a.department}</td>
                  <td className={td}>{a.name}</td>
                  <td className={td}><a href={`mailto:${a.email}`} className="hover:text-blue-a hover:underline">{a.email}</a></td>
                  <td className={td} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

/* ---------- Details ---------- */

const inputBase = 'h-8 w-full border border-gray-6 px-[7px] text-body outline-none transition-colors focus:border-blue-a'

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[14px] font-semibold leading-6">{label}</span>
      {children}
    </label>
  )
}

const jupiterOptions = ['S&C Electric: Oracle EBS Operate - Renewal', 'Qualified', 'Proposal Submitted', 'Closed Won', 'Closed Lost']

function Details() {
  const [oppName, setOppName] = useState('S&C Electric: Oracle EBS Operate - Renewal')
  const [oppId, setOppId] = useState('JO-53868110')
  const [noReminder, setNoReminder] = useState(false)
  const [jupiter, setJupiter] = useState(jupiterOptions[0])

  return (
    <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch">
      <Panel title="General">
        <div className="flex flex-col gap-4 p-4">
          <Field label="Project Name">
            <input className={`${inputBase} cursor-not-allowed bg-gray-bg`} value={`${oppId}-${oppName}`} readOnly aria-readonly />
          </Field>
          <Field label="Opportunity Name">
            <input className={`${inputBase} bg-white`} value={oppName} onChange={(e) => setOppName(e.target.value)} />
          </Field>
          <Field label="Opportunity ID">
            <input className={`${inputBase} bg-white`} value={oppId} onChange={(e) => setOppId(e.target.value)} />
          </Field>
          <label className="flex cursor-pointer items-center gap-4 p-4">
            <input type="checkbox" checked={noReminder} onChange={(e) => setNoReminder(e.target.checked)}
              className="size-4 cursor-pointer rounded-[2px] border-gray-6 accent-blue-a" />
            <span className="text-body">Do Not Send Reminder</span>
          </label>
        </div>
      </Panel>

      <Panel title="Statuses">
        <div className="flex flex-col gap-4 p-4">
          <Field label="Solution Hub Status">
            <input className={`${inputBase} cursor-not-allowed bg-gray-bg`} value="Ready for Commercial Review" readOnly aria-readonly />
          </Field>
          <Field label="Jupiter Status">
            <span className="relative block">
              <select className={`${inputBase} cursor-pointer appearance-none bg-white pr-[35px]`} value={jupiter} onChange={(e) => setJupiter(e.target.value)}>
                {jupiterOptions.map((o) => <option key={o}>{o}</option>)}
              </select>
              <img src={chevronDown} width={24} height={24} alt="" className="pointer-events-none absolute right-[3px] top-1/2 -translate-y-1/2" />
            </span>
          </Field>
        </div>
      </Panel>
    </div>
  )
}

/* ---------- Activity & Notes ---------- */

type Entry = { initials: string; who: string; when: string; action: string; detail: string }
export const activity: Entry[] = [
  { initials: 'AW', who: 'Anna Wilson', when: '10/13/2026 04:43 PM', action: 'Approve made:', detail: 'Approved' },
  { initials: 'BW', who: 'Brian Wright', when: '10/14/2026 09:10 AM', action: 'Reviewer removed:', detail: 'olenadrinkwater@solutionhub.com' },
  { initials: 'CW', who: 'Catherine Smith', when: '10/15/2026 11:25 AM', action: 'Reviewer added:', detail: 'jamesjohnson@solutionhub.com' },
  { initials: 'SH', who: 'Solution Hub Sync', when: '10/16/2026 03:15 PM', action: 'Pricing file updated:', detail: 'WorkstreamModel_Client_LEP_OfferingPortfolio_MarketOffering_Engagement_v2026_5A (2).xlsm' },
  { initials: 'EW', who: 'Emily Davis', when: '10/17/2026 02:30 PM', action: 'Approve made:', detail: 'Approved' },
  { initials: 'FW', who: 'Frank Miller', when: '10/18/2026 12:05 PM', action: 'Pricing file updated:', detail: 'Micron S2D_6Oct25_V2_Annualy_16.4M_3' },
  { initials: 'GW', who: 'Grace Lee', when: '10/19/2026 10:50 AM', action: 'Pricing file updated:', detail: 'Teva Consolidated Pricing View.xlsx' },
  { initials: 'HW', who: 'Henry Martinez', when: '10/20/2026 01:15 PM', action: 'User updated:', detail: 'Role changed from ADMIN to RoleType.APPROVER' },
  { initials: 'SH', who: 'Solution Hub Sync', when: '10/21/2026 04:00 PM', action: 'Competitor linked:', detail: 'TCS' },
  { initials: 'SH', who: 'Solution Hub Sync', when: '10/22/2026 08:45 AM', action: 'Pricing file updated:', detail: 'Micron S2D_6Oct25_V2_Annualy_16.4M_3+60 monhts_1% Net Earnings_v1.xlsm' },
  { initials: 'AD', who: 'Alice Davis', when: '10/23/2026 09:15 AM', action: 'User updated:', detail: 'Status: Open → Submitted' },
  { initials: 'RM', who: 'Robert Martinez', when: '10/24/2026 10:30 AM', action: 'Approve made:', detail: 'Approved' },
  { initials: 'KH', who: 'Karen Hughes', when: '10/25/2026 11:00 AM', action: 'Approve made:', detail: 'Pending' },
]

function EntryItem({ e }: { e: Pick<Entry, 'initials' | 'who' | 'when'> & { body: ReactNode } }) {
  return (
    <li className="flex items-start gap-2">
      <Initials text={e.initials} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex gap-1 text-caption"><span className="font-semibold">{e.who}</span><span className="text-gray-10">{e.when}</span></p>
        {e.body}
      </div>
    </li>
  )
}

function Activity() {
  const [draft, setDraft] = useState('')
  const [notes, setNotes] = useState<{ when: string; text: string }[]>([])
  const post = () => {
    const text = draft.trim()
    if (!text) return
    setNotes((n) => [{ when: nowStamp(), text }, ...n])
    setDraft('')
  }

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch">
      <Panel title="Activity" className="flex-1">
        <ul className="flex max-h-[780px] flex-col gap-4 overflow-y-auto p-4">
          {activity.map((a, i) => (
            <EntryItem key={i} e={{ ...a, body: (
              <p className="flex min-w-0 gap-1 text-body" title={`${a.action} ${a.detail}`}>
                <span className="shrink-0">{a.action}</span><span className="min-w-0 truncate">{a.detail}</span>
              </p>
            ) }} />
          ))}
        </ul>
      </Panel>

      <Panel title="Notes" className="lg:w-[334px] lg:shrink-0">
        <div className="flex flex-col items-end gap-2.5 p-4">
          <textarea value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Enter text" aria-label="New note"
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) post() }}
            className="h-[120px] w-full resize-none border border-gray-6 px-[7px] py-[3px] text-body outline-none transition-colors placeholder:text-gray-6 focus:border-blue-a" />
          <button onClick={post} disabled={!draft.trim()}
            className="flex h-8 items-center rounded-[2px] border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-a hover:text-white disabled:cursor-default disabled:border-gray-6 disabled:bg-transparent disabled:text-gray-6">
            Post
          </button>
        </div>
        {notes.length > 0 && (
          <ul className="flex flex-col gap-4 px-4 pb-4">
            {notes.map((n, i) => (
              <EntryItem key={i} e={{ initials: 'MO', who: 'You', when: n.when, body: <p className="whitespace-pre-wrap break-words text-body">{n.text}</p> }} />
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

/* ---------- Router ---------- */

export function TabContent({ tab, ws, owner }: { tab: TabKey; ws: Workspace; owner?: OwnerView }) {
  switch (tab) {
    case 'overview': return <Overview ws={ws} owner={owner} />
    case 'files': return <Files ws={ws} />
    case 'approvals': return <Approvals />
    case 'details': return <Details />
    case 'activity': return <Activity />
  }
}
