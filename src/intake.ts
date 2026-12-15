import { useSyncExternalStore } from 'react'
import { pursuits, type PursuitRow } from './pursuits'

/* Pursuit Owner (POC) intake data — Figma "POC" section (57:13878).
   Kept in memory for the session so the intake list, My Work and Pursuit Details agree. */

export type IntakeAnswers = {
  sourcing?: string
  competitor?: string
  rebadging?: string
  immigration?: string
  towers?: string
  adviser?: string
  rfp?: string // uploaded file name
}
export type IntakeStatus = 'draft' | 'submitted'
export type Intake = PursuitRow & {
  client: string
  value: string
  due: string
  facts: string[] // "From Jupiter" facts
  status: IntakeStatus
  answers: IntakeAnswers
}

export const QUESTION_COUNT = 7
export const answeredCount = (a: IntakeAnswers) =>
  [a.sourcing, a.competitor, a.rebadging, a.immigration, a.towers, a.adviser, a.rfp].filter(Boolean).length

/** Every intake starts empty — nothing is pre-selected; the Pursuit Owner answers each question. */
const empty = (): IntakeAnswers => ({})

const money = (n: number) => `$${(n / 1_000_000).toFixed(1)}M`
const clientOf = (name: string) => name.split(/ — |: | /)[0]

const contoso: Intake = {
  ...pursuits[1], id: 'JO-9531140', name: 'Contoso Retail — Customer care BPO renewal', client: 'Contoso Retail', value: '$6.8M', due: 'Nov 26',
  facts: ['Renew', '$6.8M', 'Customer', 'Expected close Feb 2027', 'Predecessor JO-8120339'],
  status: 'draft', answers: empty(),
}

// Row order follows the Figma "Intake" list: Kenvue first, Contoso second. All intakes start as empty drafts.
let intakes: Intake[] = [
  { ...pursuits[0], client: 'Kenvue', value: money(pursuits[0].amount), due: 'Nov 24', facts: ['New', money(pursuits[0].amount), 'Customer', 'Expected close Jan 2027'], status: 'draft', answers: empty() },
  contoso,
  ...pursuits.slice(1).map((p, i): Intake => ({
    ...p, client: clientOf(p.name), value: money(p.amount), due: ['Nov 26', 'Nov 28', 'Dec 1', 'Dec 3'][i % 4],
    facts: [i % 2 ? 'Renew' : 'New', money(p.amount), 'Customer', `Expected close ${['Jan', 'Feb', 'Mar', 'Apr'][i % 4]} 2027`],
    status: 'draft',
    answers: empty(),
  })),
]

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => { listeners.add(l); return () => listeners.delete(l) }

export const useIntakes = () => useSyncExternalStore(subscribe, () => intakes)
export const findIntake = (id: string) => intakes.find((i) => i.id === id)

export function saveIntake(id: string, answers: IntakeAnswers, status?: IntakeStatus) {
  intakes = intakes.map((i) => (i.id === id ? { ...i, answers, status: status ?? i.status } : i))
  emit()
}

export const intakeUrl = (id: string) => `/pursuits/${id}/intake`
