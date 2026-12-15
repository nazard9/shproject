import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Flyout, workspaceUrl } from '../components/Flyout'
import { Appear, Panel, RowIcon, StatusTag } from '../components/ui'
import { IconAlertSmall, IconExclamation32, IconUpSmall } from '../components/Icons'
import { Toasts, useToasts } from '../components/Toast'
import { InfoButton, NoTasks, StageFilter, TaskRow, TaskSearch, filterTasks } from '../components/MyWorkParts'
import { actions, isOverdue, summary, waiting } from '../data'
import { useSelectedPursuit } from '../hooks/useSelectedPursuit'

/** Figma "My Work" (86:19323) and the same frame with the Pursuit Details flyout (86:19628). */
export function MyWork() {
  const sel = useSelectedPursuit()
  const navigate = useNavigate()
  const { toasts, notify, dismiss } = useToasts()
  const [stage, setStage] = useState('All')
  const [query, setQuery] = useState('')
  const [snoozed, setSnoozed] = useState<Set<string>>(new Set())
  const [nudged, setNudged] = useState<Set<number>>(new Set())
  const [syncResolved, setSyncResolved] = useState(false)

  const nudge = (i: number) => setNudged((s) => new Set(s).add(i))
  const nudgeAll = () => setNudged(new Set(waiting.map((_, i) => i)))
  const keyOf = (a: (typeof actions)[number]) => a.action + a.pursuitId
  const snooze = (a: (typeof actions)[number]) => {
    setSnoozed((s) => new Set(s).add(keyOf(a)))
    notify('info', 'Snoozed until tomorrow', `${a.action} · ${a.context}`)
  }

  // Search by task, client / pursuit name or JO ID; the stage counts follow the search
  const { visible, counts } = filterTasks(actions, query, stage, snoozed, keyOf)
  const open = actions.filter((a) => !snoozed.has(keyOf(a)))
  const overdue = open.filter(isOverdue).length
  // "Waiting on others" is broken down by owner chip (rules §6–7), e.g. "1 on POC · 2 on Approvers"
  const byOwner = waiting.reduce<Record<string, number>>((m, w) => ({ ...m, [w.tag]: (m[w.tag] ?? 0) + 1 }), {})
  const waitingNote = Object.entries(byOwner).map(([k, n]) => `${n} on ${k}`).join(' · ')

  return (
    <Layout title="My Work" aside={sel.id && <Flyout id={sel.id} title={sel.title} onClose={sel.close} />}>
      <div className="flex flex-col gap-4">
        {/* Dashboard summary */}
        <Appear>
          <section className="panel grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary">
            {summary.map((c) => (c.label === 'Waiting on me' ? { ...c, value: String(open.length), note: `${overdue} overdue` }
              : c.label === 'Waiting on others' ? { ...c, value: String(waiting.length), note: waitingNote } : c)).map((c) => (
              <div key={c.label} className="flex min-w-0 flex-col gap-0.5 rounded bg-gray-bg px-4 py-3">
                <span className="truncate text-caption font-semibold text-gray-10">{c.label}</span>
                <span className="text-stat">{c.value}</span>
                <span className={`flex items-center gap-1 truncate text-caption ${c.kind === 'alert' ? 'text-red' : 'text-gray-10'}`}>
                  {c.kind === 'alert' && <IconAlertSmall />}
                  {c.kind === 'up' && <IconUpSmall />}
                  {c.note}
                </span>
              </div>
            ))}
          </section>
        </Appear>

        {/* Needs your action — full width, module filter in the header (Figma 86:19363) */}
        <Appear delay={80}>
          <Panel title="Needs your action"
            action={<TaskSearch value={query} onChange={setQuery} />}>
            <StageFilter value={stage} counts={counts} onChange={setStage} />
            {visible.length === 0 ? (
              <NoTasks query={query} stage={stage} onClear={() => setQuery('')} />
            ) : (
              /* Ten 56px rows are visible (Figma panel height); the rest scroll */
              <ul aria-label={`${stage} tasks`} className="max-h-[560px] overflow-y-auto [&>li:last-child_.row]:border-b-0">
                {visible.map((a) => {
                  const active = sel.id === a.pursuitId && sel.title === a.action
                  return (
                    <li key={keyOf(a)}>
                      <TaskRow task={a} active={active} snoozed={snoozed.has(keyOf(a))}
                        onShow={() => (active ? sel.close() : sel.open(a.pursuitId, a.action))}
                        onSnooze={() => { if (active) sel.close(); snooze(a) }}
                        onOpen={() => navigate(a.href ?? workspaceUrl(a.pursuitId, a.context))} />
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </Appear>

        {/* Waiting on someone else + Out of sync with Jupiter */}
        <div className="flex flex-col gap-4 lg:flex-row">
          <Appear delay={160} className="min-w-0 flex-1">
            <Panel title="Waiting on someone else"
              action={<button className="btn-outline" onClick={nudgeAll} disabled={nudged.size === waiting.length}>{nudged.size === waiting.length ? 'All nudged' : 'Nudge all'}</button>}>
              <ul>
                {waiting.map((w, i) => {
                  const title = w.detail.split(' — ').pop() ?? w.who
                  const active = sel.id === w.pursuitId && sel.title === title
                  return (
                    <li key={i} className={`row ${active ? 'bg-blue-pressed' : ''} ${i === waiting.length - 1 ? 'border-b-0' : ''}`}>
                      <RowIcon icon={w.icon} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-body font-semibold">{w.who}</p>
                        <p className="truncate text-caption text-gray-10">{w.detail}</p>
                      </div>
                      <StatusTag tone={w.tone}>{w.tag}</StatusTag>
                      <span className={`w-12 shrink-0 text-right text-caption ${w.late ? 'text-red' : 'text-gray-10'}`}>{w.age}</span>
                      <button className="btn-outline w-[72px] shrink-0" onClick={() => nudge(i)} disabled={nudged.has(i)}>
                        {nudged.has(i) ? 'Sent ✓' : 'Nudge'}
                      </button>
                      <InfoButton label={`${w.who} · ${w.detail}`} active={active} onClick={() => (active ? sel.close() : sel.open(w.pursuitId, title))} />
                    </li>
                  )
                })}
              </ul>
            </Panel>
          </Appear>
          <Appear delay={240} className="w-full shrink-0 lg:w-[334px]">
            <Panel title="Out of sync with Jupiter" className="h-full">
              <div className="flex flex-col gap-2.5 p-4">
                {syncResolved ? (
                  <div className="animate-fade-up border border-green-a p-4 text-body">
                    <span className="font-semibold text-green-a">Done.</span> 4 pursuits closed as won to match Jupiter.
                  </div>
                ) : (
                  <div className="flex flex-col items-end gap-2 border border-yellow p-4">
                    <div className="flex w-full items-start gap-4">
                      <IconExclamation32 />
                      <div className="min-w-0 flex-1 text-body">
                        <p className="font-semibold">Warning Message</p>
                        <p>4 of your pursuits are <b className="font-semibold">Won</b> in <b className="font-semibold">Jupiter</b> but still open here.</p>
                      </div>
                    </div>
                    <div className="w-full pl-12"><button className="btn-outline" onClick={() => setSyncResolved(true)}>Review &amp; Close</button></div>
                  </div>
                )}
                <p className="text-caption text-gray-10">Lost or abandoned opportunities close here automatically; won ones need you to close them as won.</p>
              </div>
            </Panel>
          </Appear>
        </div>
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </Layout>
  )
}
