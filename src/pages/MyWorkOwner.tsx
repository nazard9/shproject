import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { Flyout } from '../components/Flyout'
import { useSelectedPursuit } from '../hooks/useSelectedPursuit'
import { Appear, Panel, RowIcon, StatusTag } from '../components/ui'
import { IconAlertSmall, IconUpSmall } from '../components/Icons'
import { Toasts, useToasts } from '../components/Toast'
import { InfoButton, NoTasks, StageFilter, TaskRow, TaskSearch, filterTasks } from '../components/MyWorkParts'
import { ownerActions, ownerSummary, ownerWaiting as waiting } from '../data'
import { QUESTION_COUNT, answeredCount, useIntakes } from '../intake'

/* Figma: POC "My Work" (57:13879) — Pursuit Owner sees intakes to confirm + who they're waiting on.
   No "Out of sync with Jupiter" panel for this role. Search, stage filter, snooze and ⓘ match the
   Solution Architect view (Figma 86:19323) via components/MyWorkParts. */
export function MyWorkOwner() {
  const navigate = useNavigate()
  const sel = useSelectedPursuit()
  const { toasts, notify, dismiss } = useToasts()
  const [stage, setStage] = useState('All')
  const [query, setQuery] = useState('')
  const [snoozed, setSnoozed] = useState<Set<string>>(new Set())
  const [nudged, setNudged] = useState<Set<number>>(new Set())

  // "Complete intake" rows come from the POC's draft intakes (live answered count); other POC tasks follow.
  const drafts = useIntakes().filter((i) => i.status === 'draft').slice(0, 3)
  type Row = (typeof ownerActions)[number]
  const rows: Row[] = [
    ...drafts.map((d, i): Row => ({
      icon: 'check', action: 'Complete intake', context: d.name, pursuitId: d.id, stage: 'Intake',
      meta: `${d.id} · ${answeredCount(d.answers)} of ${QUESTION_COUNT} answered · due ${d.due} · rebadging, GCC/BOTT and risk questions`,
      spent: ['9d', '3d', '1d'][i] ?? '1d', sla: '7d',
    })),
    ...ownerActions,
  ]
  const keyOf = (r: Row) => r.action + r.pursuitId
  const snooze = (r: Row) => {
    setSnoozed((s) => new Set(s).add(keyOf(r)))
    notify('info', 'Snoozed until tomorrow', `${r.action} · ${r.context}`)
  }
  const { visible, counts } = filterTasks(rows, query, stage, snoozed, keyOf)
  const open = rows.filter((r) => !snoozed.has(keyOf(r)))
  const nudgeAll = () => setNudged(new Set(waiting.map((_, i) => i)))

  const intakeLeft = open.filter((r) => r.action === 'Complete intake').length
  const cards = ownerSummary.map((c) => (c.label === 'Intake to complete' ? { ...c, value: String(intakeLeft) } : c))

  return (
    <Layout title="My Work" aside={sel.id && <Flyout id={sel.id} title={sel.title} onClose={sel.close} />}>
      <div className="flex flex-col gap-4">
        <Appear>
          <section className="panel grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Summary">
            {cards.map((c) => (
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

        <Appear delay={80}>
          <Panel title="Needs your action" action={<TaskSearch value={query} onChange={setQuery} />}>
            <StageFilter value={stage} counts={counts} onChange={setStage} />
            {visible.length === 0 ? (
              <NoTasks query={query} stage={stage} onClear={() => setQuery('')} />
            ) : (
              <ul aria-label={`${stage} tasks`} className="max-h-[560px] overflow-y-auto [&>li:last-child_.row]:border-b-0">
                {visible.map((r) => {
                  const active = sel.id === r.pursuitId && sel.title === r.action
                  return (
                    <li key={keyOf(r)}>
                      {/* Row / ⓘ → details flyout; OPEN → Pursuit Details page (the intake form opens from there via COMPLETE) */}
                      <TaskRow task={r} active={active} snoozed={snoozed.has(keyOf(r))}
                        onShow={() => (active ? sel.close() : sel.open(r.pursuitId, r.action))}
                        onSnooze={() => { if (active) sel.close(); snooze(r) }}
                        onOpen={() => navigate(r.href ?? `/pursuits/${r.pursuitId}`)} />
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </Appear>

        <Appear delay={160}>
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
                    <button className="btn-outline w-[72px] shrink-0" onClick={() => setNudged((s) => new Set(s).add(i))} disabled={nudged.has(i)}>
                      {nudged.has(i) ? 'Sent ✓' : 'Nudge'}
                    </button>
                    <InfoButton label={`${w.who} · ${w.detail}`} active={active} onClick={() => (active ? sel.close() : sel.open(w.pursuitId, title))} />
                  </li>
                )
              })}
            </ul>
          </Panel>
        </Appear>
      </div>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </Layout>
  )
}
