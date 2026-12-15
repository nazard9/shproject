import { useState, type KeyboardEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { IconAlertSmall, IconArrowRight } from '../components/Icons'
import { findPursuit } from '../pursuits'
import { pursuitName } from '../lookup'
import { intakeUrl, useIntakes } from '../intake'
import { useRole } from '../role'
import { useEffect, useRef } from 'react'
import { TabContent, ownerChecklist, readiness, tabs, useWorkspace, type TabKey } from './PursuitTabs'
import { Toasts, useToasts } from '../components/Toast'
import { CancelPursuitDialog } from '../components/CancelPursuitDialog'
import { StatusTag } from '../components/ui'
import { StatusWithProgress, stepsAt, type Step, type StepState } from '../components/PursuitProgress'

/* ---------- Figma: "Porsuit Details - Overview / Files / Split & Approvals / Details / Activity Notes" (44:6565…44:7083) ---------- */

const stats: { label: string; value: string; note: string; alert?: boolean }[] = [
  { label: 'Total Operate value', value: '$18.4M', note: 'Medium Deal · 3 Splits' },
  { label: 'RFP Due', value: 'Dec 4', note: '15 days left', alert: true },
  { label: 'In Build for', value: '12 Days', note: 'Target 21 day' },
  { label: 'Ready for Deal Review', value: '4 / 6', note: '2 items left' },
]

const baseSteps: Step[] = stepsAt(3) // Solution Build is the current stage for the Solution Architect demo pursuit

/** Stage states follow the workspace: Build completes once every "Ready for Deal Review" item is done,
 *  and Commercial Review becomes the current stage after the "Commercial Review" button is pressed. */
function pursuitSteps({ buildDone, sent, owner, intakeDone, teamAssigned }: { buildDone: boolean; sent: boolean; owner?: boolean; intakeDone?: boolean; teamAssigned?: boolean }): Step[] {
  const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).replace(' ', ', ')
  // Pursuit Owner (Figma 57:14161): sits at "Intake Complete" (POC · Now) until the intake is submitted,
  // then Intake Complete is done; "Pursuit Team Assigned" (WFO) becomes current when its header button is clicked.
  const ownerSteps = baseSteps.map((s, i): typeof s => {
    if (i === 0) return s
    if (i === 1) return intakeDone ? { ...s, state: 'done', meta: `POC · ${today}` } : { ...s, state: 'active', meta: 'POC · Now' }
    // Clicking "Pursuit Team Assigned" (enabled once the intake is done) makes that stage the current one.
    if (i === 2 && intakeDone && teamAssigned) return { ...s, state: 'active', meta: 'WFO · Now' }
    return { ...s, state: 'empty', meta: `${s.owner} · Not Started` }
  })
  const steps = owner ? ownerSteps : baseSteps.map((s) => {
    if (s.label === 'Solution Build' && buildDone) return { ...s, state: 'done' as StepState, meta: `Solution Team · ${today}` }
    if (s.label === 'Commercial Review' && buildDone && sent) return { ...s, state: 'active' as StepState, meta: 'Deal Review · Now' }
    return s
  })
  return steps
}

/* ---------- Page ---------- */

export function PursuitDetails() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const pursuit = findPursuit(id)
  const intake = useIntakes().find((i) => i.id === id)
  const [role] = useRole()
  const owner = role === 'Pursuit Owner'
  const intakeSubmitted = intake ? intake.status === 'submitted' : true
  const title = pursuit?.name ?? intake?.name ?? params.get('title') ?? pursuitName(id) ?? 'Pursuit not found'
  const [sent, setSent] = useState(false)
  const [teamAssigned, setTeamAssigned] = useState(false)
  const [cancelled, setCancelled] = useState<{ reason: string } | null>(null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const { toasts, notify, dismiss } = useToasts()
  const ws = useWorkspace(notify)
  const ready = owner
    ? { done: ownerChecklist(intakeSubmitted).filter((c) => c.done).length, total: 6 }
    : readiness(ws)
  const left = ready.total - ready.done
  const canSend = left === 0
  const steps = pursuitSteps({ buildDone: canSend, sent, owner, intakeDone: intakeSubmitted, teamAssigned })
  const statusLabel = cancelled ? 'Cancelled'
    : owner ? (!intakeSubmitted ? 'Intake in progress' : teamAssigned ? 'Team assignment in progress' : 'Intake complete')
    : sent ? 'In Commercial Review' : canSend ? 'Ready for Commercial Review' : 'Solution Build in progress'
  const liveStats = stats.map((st) => st.label === 'Ready for Deal Review'
    ? { ...st, value: `${ready.done} / ${ready.total}`, note: left ? `${left} item${left === 1 ? '' : 's'} left` : 'All items complete' } : st)
  const navigate = useNavigate()
  // Go back to wherever the user came from (My Work, Board, Pursuits); fall back to the Pursuits list on a direct visit.
  const location = useLocation()
  // location.key is 'default' only on the first entry (direct visit) — works with every router type.
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate('/pursuits'))
  const found = !!pursuit || !!intake || !!params.get('title') || !!pursuitName(id)

  // Arriving from "Submit intake" on the intake form
  const handledArrival = useRef<string | null>(null)
  useEffect(() => {
    if ((location.state as { toast?: string } | null)?.toast === 'intake-submitted' && handledArrival.current !== location.key) {
      handledArrival.current = location.key
      notify('success', 'Intake submitted', 'The pursuit moves to Team Assignment.')
      navigate(location.pathname + location.search, { replace: true, state: null })
    }
  }, [location, navigate, notify])

  const requested = params.get('tab')
  const tab: TabKey = tabs.some((t) => t.key === requested) ? (requested as TabKey) : 'overview'
  const selectTab = (key: TabKey) => {
    const next = new URLSearchParams(params)
    if (key === 'overview') next.delete('tab'); else next.set('tab', key)
    setParams(next, { replace: true })
  }
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = tabs.findIndex((t) => t.key === tab)
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const k = tabs[(i + d + tabs.length) % tabs.length].key
    selectTab(k)
    document.getElementById(`tab-${k}`)?.focus()
  }

  return (
    <Layout title={title} caption={`${id} · Created Feb 27, 2026, 9:09 PM`} onBack={goBack}
      titleAfter={found && <StatusWithProgress label={statusLabel} color={cancelled ? 'gray' : sent ? 'green' : 'blue'} steps={steps} />}
      actions={found && (cancelled ? (
        <StatusTag tone="gray">Cancelled · {cancelled.reason}</StatusTag>
      ) : (
        <>
          {!sent && (
            <button onClick={() => setCancelOpen(true)}
              className="flex h-8 items-center rounded-[2px] border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-a hover:text-white">
              Cancel Pursuit
            </button>
          )}
          {owner ? (
            <span className="group relative">
              <button disabled={!intakeSubmitted || teamAssigned} aria-describedby={!intakeSubmitted ? 'team-hint' : undefined}
                onClick={() => { setTeamAssigned(true); notify('success', 'Pursuit team assignment started', `${title} is now in Pursuit Team Assigned (WFO).`) }}
                className="flex h-8 items-center gap-1 rounded-[2px] bg-blue-a pl-4 pr-2 text-btn-md font-semibold uppercase text-white transition-colors hover:bg-[#006a96] active:bg-[#005f87] disabled:cursor-not-allowed disabled:bg-gray-6">
                {teamAssigned ? 'Team Assigned' : 'Pursuit Team Assigned'}
                <IconArrowRight />
              </button>
              {!intakeSubmitted && (
                <span id="team-hint" role="tooltip"
                  className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-40 w-max max-w-[260px] rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  Complete the intake first
                </span>
              )}
            </span>
          ) : (
          <span className="group relative">
            <button onClick={() => { setSent(true); notify('success', 'Sent to Commercial Review', `${title} was sent to Commercial Review.`) }} disabled={sent || !canSend}
              aria-describedby={!canSend && !sent ? 'drp-hint' : undefined}
              className="flex h-8 items-center gap-1 rounded-[2px] bg-blue-a pl-4 pr-2 text-btn-md font-semibold uppercase text-white transition-colors hover:bg-[#006a96] active:bg-[#005f87] disabled:cursor-not-allowed disabled:bg-gray-6">
              {sent ? 'In Commercial Review' : 'Commercial Review'}
              <IconArrowRight />
            </button>
            {!canSend && !sent && (
              <span id="drp-hint" role="tooltip"
                className="pointer-events-none absolute right-0 top-[calc(100%+8px)] z-40 w-max max-w-[260px] rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                Complete all Ready for Deal Review items first ({left} left)
              </span>
            )}
          </span>
          )}
        </>
      ))}>
      {!found ? (
        <section className="flex min-h-[calc(100vh-48px-56px-32px)] rounded-lg border border-gray-2 bg-white">
          <p className="m-auto text-body text-gray-10">
            We couldn't find pursuit {id}. <Link to="/pursuits" className="font-semibold text-blue-a hover:underline">Back to Pursuits</Link>
          </p>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          {/* Summary: stat cards + stage stepper */}
          <section aria-label="Pursuit summary" className="flex flex-col gap-4 rounded-lg border border-gray-2 bg-white p-4">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {liveStats.map((s) => (
                <div key={s.label} className="flex min-w-0 flex-col gap-0.5 rounded bg-gray-bg px-4 py-3">
                  <span className="truncate text-caption font-semibold text-gray-10">{s.label}</span>
                  <span className="truncate text-stat">{s.value}</span>
                  {s.alert ? (
                    <span className="flex items-center gap-0.5 text-caption text-red"><IconAlertSmall />{s.note}</span>
                  ) : (
                    <span className="truncate text-caption text-gray-10">{s.note}</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Tabs */}
          <section className="flex flex-col rounded-lg border border-gray-2 bg-white">
            <div role="tablist" aria-label="Pursuit sections" className="flex h-12 shrink-0 overflow-x-auto rounded-t-lg shadow-[inset_0_-1px_0_#D0D0CE]">
              {tabs.map((t) => {
                const active = t.key === tab
                return (
                  <button key={t.key} id={`tab-${t.key}`} role="tab" aria-selected={active} aria-controls="pursuit-tabpanel"
                    tabIndex={active ? 0 : -1} onClick={() => selectTab(t.key)} onKeyDown={onTabKey}
                    className={`flex h-12 shrink-0 items-center whitespace-nowrap px-4 text-[14px] font-semibold leading-6 outline-none transition-[color,box-shadow] focus-visible:bg-outline-hover
                      ${active ? 'text-black shadow-[inset_0_-4px_0_#86BC25]' : 'text-gray-9 shadow-[inset_0_-1px_0_#D0D0CE] hover:text-black'}`}>
                    {t.label}
                  </button>
                )
              })}
            </div>
            <div id="pursuit-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`} key={tab}
              className="flex animate-fade-up flex-col gap-4 p-4">
              <TabContent tab={tab} ws={ws} owner={owner ? { intakeSubmitted, teamAssigned: false, openIntake: () => navigate(intakeUrl(id)) } : undefined} />
            </div>
          </section>
        </div>
      )}
      {cancelOpen && (
        <CancelPursuitDialog title={title} onClose={() => setCancelOpen(false)}
          onConfirm={({ reason }) => { setCancelled({ reason }); setCancelOpen(false); notify('info', 'Pursuit cancelled', `${title} was cancelled. The pursuit team has been notified.`) }} />
      )}
      <Toasts toasts={toasts} dismiss={dismiss} />
    </Layout>
  )
}
