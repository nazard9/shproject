import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { actions, board, ownerActions, ownerWaiting, pursuitDetail as d, waiting, type TaskStage } from '../data'
import { IconClose, IconInfo32 } from './Icons'
import { StatusProgress } from '../wfo/pages/pursuits/StatusProgress'
import flagIcon from '../assets/mywork/flag.svg'
import calendarIcon from '../assets/mywork/calendar.svg'
import banknoteIcon from '../assets/mywork/banknote.svg'
import { Toasts, useToasts } from './Toast'
import { FilePicker, activity, team } from '../pages/PursuitTabs'
import { useRole } from '../role'
import { QUESTION_COUNT, answeredCount, useIntakes } from '../intake'
import pendingShape from '../assets/pursuit/pending-shape.png'

/** URL of the full Pursuit Details page ("Open Workspace"). */
export const workspaceUrl = (id: string, title: string) => `/pursuits/${id}?title=${encodeURIComponent(title)}`

/** Stage → stepper position (PURSUIT_STAGES), status chip and next step, in the app's own stage names. */
const STAGE: Record<TaskStage, { step: number; status: string; next: string }> = {
  Ingested: { step: 0, status: 'Ingested', next: 'Next step → Intake' },
  Intake: { step: 1, status: 'Intake in progress', next: 'Next step → Team Assignment' },
  'Team Assignment': { step: 2, status: 'Team Assignment In Progress', next: 'Next step → Solution Build' },
  'Solution Build': { step: 3, status: 'Solution Build In Progress', next: 'Next step → Commercial Review' },
  'Deal Review': { step: 4, status: 'Commercial Review In Progress', next: 'Next step → Outcome' },
  Outcome: { step: 5, status: 'Outcome', next: 'Pursuit has ended' },
}

type NextItem = { key: string; title: string; note: string; action?: 'upload' | 'remind'; owner?: string }

/** Drop the "JO-… · $…" prefix of a task's meta line — the flyout already shows ID and value. */
const noteOf = (meta: string) => meta.split(' · ').filter((x) => !/^JO-|^\$[\d.]+[KM]$/.test(x)).join(' · ')
const valueOf = (meta: string) => meta.match(/\$[\d.]+[KM]/)?.[0]

/** Board card stage (pursuits that have no task for the current role). */
const boardStage = (id: string): TaskStage | undefined => {
  const col = board.find((c) => c.cards.some((p) => p.id === id))?.stage
  return col === 'Intake' || col === 'Team Assignment' || col === 'Solution Build' || col === 'Deal Review' || col === 'Outcome' ? col : undefined
}

/** Figma: "Pursuit Details flyout" (84:17562): 440px panel over the page's right side, opened from My Work rows and Board cards. */
export function Flyout({ title, id, onClose }: { title: string; id: string; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const navigate = useNavigate()
  const { toasts, notify, dismiss } = useToasts()
  const [done, setDone] = useState<Set<string>>(new Set())
  const [reminded, setReminded] = useState<Set<string>>(new Set())

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Each pursuit starts fresh when the flyout switches to another row/card
  useEffect(() => { setDone(new Set()); setReminded(new Set()) }, [id])

  // "Needed for Next step" = this pursuit's open tasks for the current role, then what it waits on from others
  // (role rules: tasks only for the role that owns them; tasks inside a stage can be done in any order).
  const [role] = useRole()
  const owner = role === 'Pursuit Owner'
  const tasks = (owner ? ownerActions : actions).filter((t) => t.pursuitId === id)
  const waits = (owner ? ownerWaiting : waiting).filter((w) => w.pursuitId === id)
  const intake = useIntakes().find((i) => i.id === id && i.status === 'draft')
  const stage: TaskStage = intake ? 'Intake' : tasks[0]?.stage ?? waits[0]?.stage ?? boardStage(id) ?? 'Solution Build'
  const items: NextItem[] = [
    ...(intake ? [{ key: 'intake', title: 'Complete intake', note: `${answeredCount(intake.answers)} of ${QUESTION_COUNT} answered · due ${intake.due} · complete it from the workspace` }] : []),
    ...tasks.map((t): NextItem => ({ key: t.action, title: t.action, note: noteOf(t.meta), action: t.icon === 'upload' ? 'upload' : undefined })),
    ...waits.map((w): NextItem => ({ key: `wait-${w.who}`, title: w.who, note: `Waiting on ${w.tag} · ${w.age}`, action: 'remind', owner: w.tag })),
  ]
  const pending = items.filter((i) => !done.has(i.key))
  const nextStep = STAGE[stage].next
  const value = tasks.map((t) => valueOf(t.meta)).find(Boolean) ?? d.value

  return (
    <aside role="dialog" aria-label={`${title} details`}
      className="fixed bottom-0 right-0 top-[112px] z-40 flex w-full max-w-[440px] animate-slide-in flex-col border-l border-gray-2 bg-white shadow-[0_2px_5px_rgba(0,0,0,0.26)]">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-2 p-4">
        <div className="flex min-w-0 flex-1 items-center gap-4 text-subtitle">
          <h2 className="truncate font-semibold">{title}</h2>
          <span className="shrink-0 text-gray-10">{id}</span>
        </div>
        <button ref={closeRef} onClick={onClose} aria-label="Close details" className="rounded p-0.5 transition hover:bg-outline-hover"><IconClose /></button>
      </header>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        {/* Main info: status (hover ⓘ for progress), due date, value */}
        <ul className="flex flex-col gap-2">
          <li className="flex items-center gap-2">
            <img src={flagIcon} width={24} height={24} alt="Status" />
            <StatusProgress label={STAGE[stage].status} stage={STAGE[stage].step} />
          </li>
          <li className="flex items-center gap-2 text-body"><img src={calendarIcon} width={24} height={24} alt="Due" />{d.due}</li>
          <li className="flex items-center gap-2 text-body"><img src={banknoteIcon} width={24} height={24} alt="Value" />{value}</li>
        </ul>

        {/* Needed for next step */}
        <section aria-label="Needed for next step" className="flex flex-col gap-4">
          <div className="flex items-center gap-1">
            <h3 className="flex-1 text-label font-semibold">Needed for Next step</h3>
            <span className="text-caption text-gray-10">{pending.length} {pending.length === 1 ? 'Item' : 'Items'}</span>
          </div>
          <div className="flex h-16 shrink-0 items-center gap-4 border border-blue-a p-4">
            <IconInfo32 />
            <p className="text-body font-semibold">{nextStep}</p>
          </div>
          {pending.length === 0 ? (
            <p className="rounded-lg border border-green-a bg-green-bg px-4 py-3 text-body text-green-a">All set — ready for the next step.</p>
          ) : (
            <ul className="overflow-hidden rounded-lg border border-gray-2">
              {pending.map((it) => {
                const wasReminded = reminded.has(it.key)
                return (
                  <li key={it.key} className="flex h-16 items-center gap-4 border-b border-gray-2 px-4 py-2 last:border-b-0">
                    <span className="flex size-8 shrink-0 items-center justify-center">
                      <span className="relative size-6"><span className="absolute inset-[8.33%] rounded-full bg-white" /><img src={pendingShape} width={16} height={16} alt="Not done" className="absolute inset-1" /></span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-body font-semibold">{it.title}</p>
                      <p className="truncate text-caption text-gray-10" title={it.note}>{wasReminded ? `Reminder sent · waiting on ${it.owner}` : it.note}</p>
                    </div>
                    {!it.action ? null : it.action === 'upload' ? (
                      <FilePicker label="Upload" onFiles={([f]) => { setDone((s) => new Set(s).add(it.key)); notify('success', `${it.title} — done`, f.name) }} />
                    ) : (
                      <button className="btn-outline shrink-0" disabled={wasReminded}
                        onClick={() => { setReminded((s) => new Set(s).add(it.key)); notify('info', 'Reminder sent', `${it.owner} was reminded: ${it.title}.`) }}>
                        {wasReminded ? 'Reminded' : 'Remind'}
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {/* Team */}
        <section aria-label="Team" className="flex flex-col">
          <h3 className="text-label font-semibold">Team</h3>
          <ul className="flex flex-col gap-2 py-4">
            {team.map((m) => (
              <li key={m.email} className="flex items-start gap-3 py-1">
                {m.photo
                  ? <img src={m.photo} width={40} height={40} alt="" className="size-10 shrink-0 object-cover" />
                  : <span aria-hidden className="flex size-10 shrink-0 items-center justify-center bg-gray-11 text-[14px] font-semibold leading-6 text-white">{m.initials}</span>}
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
        </section>

        {/* Latest activity */}
        <section aria-label="Latest activity" className="flex flex-col gap-4">
          <h3 className="text-label font-semibold">Latest Activity</h3>
          <ul className="flex flex-col gap-4">
            {activity.slice(0, 3).map((a, i) => (
              <li key={i} className="flex items-start gap-2">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center bg-gray-11 text-[12px] font-semibold leading-4 tracking-[0.5px] text-white">{a.initials}</span>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <p className="flex gap-1 text-caption"><span className="font-semibold">{a.who}</span><span className="text-gray-10">{a.when}</span></p>
                  <p className="flex min-w-0 gap-1 text-body" title={`${a.action} ${a.detail}`}><span className="shrink-0">{a.action}</span><span className="min-w-0 truncate">{a.detail}</span></p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="flex h-20 shrink-0 items-center p-4">
        <button className="btn-outline h-8 w-full text-btn-md" onClick={() => navigate(workspaceUrl(id, title))}>Open Pursuit Workspace</button>
      </footer>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </aside>
  )
}
