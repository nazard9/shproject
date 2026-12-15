import { DRP_URL, WFO_URL } from './links'
/** Content copied from the Figma frames "My Work" and "Board". Replace with API data later. */
export type Tone = 'gray' | 'blue' | 'green' | 'red' | 'orange'
export type ActionIcon = 'userPlus' | 'check' | 'send' | 'question' | 'upload' | 'warning' | 'eye' | 'calendar' | 'inbox' | 'split'

export interface Pursuit {
  id: string; title: string; client: string; value: string; tier: string
  age: string; overdue?: boolean; progress: number; progressColor: 'green' | 'orange' | 'red'
}

/* ── Role rules ("Solution Hub — Role rules for statuses and Needs your action", Dec 4 2026) ──────────────
   • Tasks are verb phrases, one row = one open task of the current role on one pursuit, no duplicates.
   • Stages keep the app's names: Staffing → "Team Assignment"; Build / Peer review / Build review →
     "Solution Build"; Commercial review → "Deal Review" (the stepper calls it "Commercial Review").
   • Solution Architect: no Intake tasks (no team yet); ST-2, BU-1…6, BR-1…6, CR-2…4, SY-2.
   • Pursuit Owner (POC): one "Complete intake" row per pursuit (IN-2…IN-7 are its sub-items), CR-1, CR-4.
   • Stage moves and the hand-over to Deal Review are automatic, never a task. Everything stays in this app. */

/** Summary tiles — Solution Architect (rules §7). "Waiting on me" and "Waiting on others" are computed on the page. */
export const summary = [
  { label: 'Waiting on me', value: '0', note: '0 overdue', kind: 'alert' as const },
  { label: 'My active pursuits', value: '34', note: '$212M total Operate value' },
  { label: 'Waiting on others', value: '0', note: '' },
  { label: 'Reached Commercial Review this month', value: '9', note: '+3 vs last month', kind: 'up' as const },
]

/** Summary tiles — Pursuit Owner (rules §7). "Intake to complete" is computed on the page. */
export const ownerSummary = [
  { label: 'Intake to complete', value: '0', note: 'answers needed from you' },
  { label: 'My opportunities', value: '11', note: '$64M total Operate value', kind: undefined as 'alert' | 'up' | undefined },
  { label: 'In build', value: '4', note: 'pursuit team is building the solution' },
  { label: 'Awaiting approval', value: '3', note: '1 blocked', kind: 'alert' as const },
]

/** A row in "Needs your action". `href` = the task lives in another tool (opens in a new tab). */
export type ActionItem = { icon: ActionIcon; action: string; context: string; meta: string; spent: string; sla: string; pursuitId: string; href?: string }

/** Overdue when time spent exceeds the SLA (both like "4d"). */
export const isOverdue = (a: Pick<ActionItem, 'spent' | 'sla'>) => parseInt(a.spent) > parseInt(a.sla)

/** Pursuit stages a task can sit in (Figma "Needs your action" stage filter, 86:19374). */
export const TASK_STAGES = ['Ingested', 'Intake', 'Team Assignment', 'Solution Build', 'Deal Review', 'Outcome'] as const
export type TaskStage = (typeof TASK_STAGES)[number]

/** Solution Architect — open tasks on the pursuits their team is assigned to (13 pursuits, rules §3–4). */
export const actions: (ActionItem & { stage: TaskStage })[] = [
  // Team Assignment — ST-2 (SA already on the team, amount changed in Jupiter)
  { icon: 'eye', action: 'Review support model change', context: 'Coho Winery — ServiceNow AMS', meta: 'JO-9520460 · $12.4M · Amount changed $9.8M → $12.4M · Basic → Standard', spent: '1d', sla: '2d', pursuitId: 'JO-9520460', stage: 'Team Assignment' },
  // Solution Build — Build (BU)
  { icon: 'check', action: 'Complete build questionnaire', context: 'Contoso Retail — SAP AMS Operate', meta: 'JO-9450301 · $5.6M · 6 of 13 answered', spent: '6d', sla: '10d', pursuitId: 'JO-9450301', stage: 'Solution Build' },
  { icon: 'question', action: 'Answer EPM/ICN risk questions', context: 'Proseware — Data platform Operate', meta: 'JO-9433051 · $11.5M · 3 of 4 answered · client-sold product still open', spent: '3d', sla: '5d', pursuitId: 'JO-9433051', stage: 'Solution Build' },
  { icon: 'question', action: 'Decide on peer review', context: 'Proseware — Data platform Operate', meta: 'JO-9433051 · $11.5M · Recommended for Standard and Enhanced deals', spent: '3d', sla: '5d', pursuitId: 'JO-9433051', stage: 'Solution Build' },
  { icon: 'question', action: 'Confirm severance is included', context: 'Blue Yonder Air — SuccessFactors Operate', meta: 'JO-9477703 · $1.4M · Client staff move to us (rebadging = Yes)', spent: '4d', sla: '5d', pursuitId: 'JO-9477703', stage: 'Solution Build' },
  { icon: 'inbox', action: 'Name the third-party adviser', context: 'Alpine Ski House — Customer care BPO renewal', meta: 'JO-9450304 · $6.8M · Adviser set to "Other", name missing', spent: '9d', sla: '5d', pursuitId: 'JO-9450304', stage: 'Solution Build' },
  { icon: 'userPlus', action: 'Assign peer reviewer', context: 'Tailspin Air — Cyber managed SOC', meta: 'JO-9450918 · $24.0M · Peer review: Yes · no reviewer named yet', spent: '4d', sla: '3d', pursuitId: 'JO-9450918', stage: 'Solution Build' },
  // Solution Build — Build review (BR)
  { icon: 'upload', action: 'Upload pricing model', context: 'Northwind Utilities — SAP AMS Operate', meta: 'JO-9412207 · $18.4M · Required · Build review', spent: '12d', sla: '10d', pursuitId: 'JO-9412207', stage: 'Solution Build' },
  { icon: 'calendar', action: 'Add RFP submission date', context: 'Northwind Utilities — SAP AMS Operate', meta: 'JO-9412207 · $18.4M · Build review', spent: '12d', sla: '10d', pursuitId: 'JO-9412207', stage: 'Solution Build' },
  { icon: 'upload', action: 'Add number of towers and tower pricing', context: 'Northwind Utilities — SAP AMS Operate', meta: 'JO-9412207 · $18.4M · 3 towers · 1 of 3 tower files uploaded', spent: '12d', sla: '10d', pursuitId: 'JO-9412207', stage: 'Solution Build' },
  { icon: 'upload', action: 'Upload solution estimate', context: 'Humongous Insurance — Policy admin AMS', meta: 'JO-9471215 · $8.6M · Build review', spent: '3d', sla: '10d', pursuitId: 'JO-9471215', stage: 'Solution Build' },
  { icon: 'question', action: 'Answer margin questions', context: 'Humongous Insurance — Policy admin AMS', meta: 'JO-9471215 · $8.6M · Margin above 33%? · Net earnings above 0?', spent: '3d', sla: '10d', pursuitId: 'JO-9471215', stage: 'Solution Build' },
  { icon: 'upload', action: 'Upload RFP and main RFP document', context: 'Wide World Importers — Oracle AMS', meta: 'JO-9466021 · $5.1M · RFP uploaded · main RFP document missing', spent: '2d', sla: '10d', pursuitId: 'JO-9466021', stage: 'Solution Build' },
  // Deal Review — Commercial review (CR) + route change (SY-2)
  { icon: 'check', action: 'Complete pricing details', context: 'Litware Bank — Finance close Operate', meta: "JO-9488102 · $3.9M · Year-1 transition cost can't be read from the pricing model", spent: '2d', sla: '3d', pursuitId: 'JO-9488102', stage: 'Deal Review' },
  { icon: 'userPlus', action: 'Confirm reviewers', context: 'Contoso Retail — Finance close Operate', meta: 'JO-9450401 · $5.6M · 5 reviewers suggested, not confirmed', spent: '4d', sla: '3d', pursuitId: 'JO-9450401', stage: 'Deal Review' },
  { icon: 'question', action: 'Respond to approver question', context: 'Blue Yonder Air — Revenue accounting Operate', meta: 'JO-9450402 · $1.4M · Finance approver: "Why is the offshore ratio 70%?"', spent: '1d', sla: '2d', pursuitId: 'JO-9450402', stage: 'Deal Review' },
  { icon: 'warning', action: 'Review route change', context: 'Adatum Foods — Workday AMS renewal', meta: 'JO-9501337 · $0.4M · Amount changed $2.1M → $0.4M · route changed to auto-approval', spent: '0d', sla: '1d', pursuitId: 'JO-9501337', stage: 'Deal Review' },
]

/** Pursuit Owner (POC) — tasks besides the intake drafts' "Complete intake" rows (rules §3 IN-1, CR-1, CR-4). */
export const ownerActions: (ActionItem & { stage: TaskStage })[] = [
  { icon: 'check', action: 'Complete intake', context: 'Fourth Coffee — SuccessFactors Operate', meta: "JO-9502118 · $3.1M · Confirm main point of contact · Jupiter didn't send a Main POC email", spent: '3d', sla: '7d', pursuitId: 'JO-9502118', stage: 'Intake' },
  { icon: 'userPlus', action: 'Add business point of contact', context: 'Litware Bank — Finance close Operate', meta: 'JO-9488102 · $3.9M · Business contact missing for Deal Review', spent: '2d', sla: '3d', pursuitId: 'JO-9488102', stage: 'Deal Review' },
  { icon: 'question', action: 'Respond to approver question', context: 'Contoso Retail — Finance close Operate', meta: 'JO-9450401 · $5.6M · Risk approver: "Is the client relationship holder confirmed?"', spent: '1d', sla: '2d', pursuitId: 'JO-9450401', stage: 'Deal Review' },
]


export const comingUp = [
  { title: 'Peer Review Due', client: 'Northwind Utilities', date: 'Nov 24' },
  { title: 'Intake Due', client: 'Contoso Retail', date: 'Nov 26' },
  { title: 'Solution Review Meeting', client: 'Wide World Importers', date: 'Dec 1' },
  { title: 'RFP Submission', client: 'Northwind Utilities', date: 'Dec 4' },
  { title: 'Peer Review Due', client: 'Northwind Utilities', date: 'Nov 24' },
]

/** A row in "Waiting on someone else": one per pursuit whose next step belongs to another person (rules §6).
    `tag` is the owner chip (POC · Staffing lead · Peer reviewer · Approvers · Pursuit team · SH Admin). */
export type WaitingItem = { icon: ActionIcon; who: string; tag: string; tone: Tone; detail: string; age: string; late: boolean; pursuitId: string; stage: TaskStage }

/** Solution Architect — pursuits on their team waiting on the POC, a peer reviewer, approvers or the staffing lead. */
export const waiting: WaitingItem[] = [
  { icon: 'userPlus', who: 'Add business point of contact', tag: 'POC', tone: 'gray', detail: 'Litware Bank — Finance close Operate', age: '2d', late: false, pursuitId: 'JO-9488102', stage: 'Deal Review' },
  { icon: 'eye', who: 'Complete peer review', tag: 'Peer reviewer', tone: 'orange', detail: 'Lucerne Publishing — Content ops BPO', age: '12d', late: true, pursuitId: 'JO-9460287', stage: 'Solution Build' },
  { icon: 'check', who: 'Approvals · 3 of 5', tag: 'Approvers', tone: 'green', detail: 'Trey Research — Lab systems AMS', age: '4d', late: false, pursuitId: 'JO-9505233', stage: 'Deal Review' },
  { icon: 'warning', who: 'Approvals · 4 of 6 · blocked: risk approver said No (margin below 33%)', tag: 'Approvers', tone: 'green', detail: 'Wingtip Toys — Payroll Operate', age: '6d', late: true, pursuitId: 'JO-9505120', stage: 'Deal Review' },
  { icon: 'userPlus', who: 'Team change', tag: 'Staffing lead', tone: 'blue', detail: 'VanArsdel — Guidewire AMS', age: '3d', late: true, pursuitId: 'JO-9450511', stage: 'Team Assignment' },
]

/** Pursuit Owner — pursuits they own waiting on the staffing lead, the pursuit team or approvers. */
export const ownerWaiting: WaitingItem[] = [
  { icon: 'userPlus', who: 'Assign pursuit team', tag: 'Staffing lead', tone: 'blue', detail: 'Relecloud — Network Operate', age: '4d', late: true, pursuitId: 'JO-9504410', stage: 'Team Assignment' },
  { icon: 'upload', who: 'Pursuit team · Build', tag: 'Pursuit team', tone: 'blue', detail: 'Northwind Utilities — SAP AMS Operate', age: '12d', late: true, pursuitId: 'JO-9412207', stage: 'Solution Build' },
  { icon: 'check', who: 'Approvals · 3 of 5', tag: 'Approvers', tone: 'green', detail: 'Trey Research — Lab systems AMS', age: '4d', late: false, pursuitId: 'JO-9505233', stage: 'Deal Review' },
  { icon: 'check', who: 'Approvals · Auto-approval', tag: 'Approvers', tone: 'green', detail: 'Adatum Foods — Workday AMS renewal', age: '1d', late: false, pursuitId: 'JO-9501337', stage: 'Deal Review' },
  { icon: 'warning', who: 'Approvals · 4 of 6 · blocked: risk approver said No (margin below 33%)', tag: 'Approvers', tone: 'green', detail: 'Wingtip Toys — Payroll Operate', age: '6d', late: true, pursuitId: 'JO-9505120', stage: 'Deal Review' },
]

const p = (id: string, client: string, title: string, value: string, age: string, progress: number, progressColor: Pursuit['progressColor'], overdue = false): Pursuit =>
  ({ id, client, title, value, tier: 'Basic', age, progress, progressColor, overdue })

/** Board columns (Figma: "Board" section 53:6823). Intake & Team Assignment show counts + an empty state. */
export type BoardColumn = {
  stage: string
  count: number
  cards: Pursuit[]
  /** Optional header link (e.g. DRP), opens an external tool in a new tab */
  link?: { label: string; href: string }
  /** Shown instead of cards for columns that live in other tools */
  empty?: { text: string; action: string; to?: string; href?: string }
}

export const board: BoardColumn[] = [
  { stage: 'Intake', count: 2455, cards: [],
    empty: { text: 'Not assigned yet. These pursuits move to team assignment once intake is done.', action: 'Review Pursuits', to: '/pursuits' } },
  { stage: 'Team Assignment', count: 580, cards: [],
    empty: { text: 'Team builders are staffing these in WFO. Assigned pursuits move to Solution Build.', action: 'Review Pursuits in WFO', href: WFO_URL } },
  { stage: 'Solution Build', count: 4, cards: [
    p('JO-9450301', 'Contoso Retail', 'SAP AMS Operate', '$5.6M', '6d', 60, 'green'),
    p('JO-9477703', 'Blue Yonder Air', 'SuccessFactors Operate', '$1.4M', '4d', 89, 'orange'),
    p('JO-9450303', 'Contoso Retail', 'Cloud ops renewal', '$2.3M', '5d', 60, 'green'),
    p('JO-9450304', 'Alpine Ski House', 'Customer care BPO renewal', '$6.8M', '9d', 100, 'red', true),
  ]},
  { stage: 'Deal Review', count: 2, link: { label: 'DRP', href: DRP_URL }, cards: [
    p('JO-9450401', 'Contoso Retail', 'Finance close Operate', '$5.6M', '6d', 60, 'green'),
    p('JO-9450402', 'Blue Yonder Air', 'Revenue accounting Operate', '$1.4M', '4d', 89, 'orange'),
  ]},
  { stage: 'Outcome', count: 3, cards: [
    p('JO-9450501', 'Contoso Retail', 'SuccessFactors Operate', '$5.6M', '6d', 60, 'green'),
    p('JO-9450502', 'Contoso Retail', 'Cloud ops renewal', '$2.3M', '5d', 60, 'green'),
    p('JO-9450503', 'VanArsdel', 'Guidewire AMS', '$3.2M', '7d', 60, 'green'),
  ]},
]

/** Flyout content (Figma: "Pursuit Details flyout"). Same detail shown for every pursuit in the prototype. */
export const pursuitDetail = {
  nextStep: 'Next step → Commercial Review',
  status: 'Solution Build In Progress', due: 'til Mar 1, 2026', value: '$10M',
  checklistDone: 4, checklistTotal: 6, checklistPct: 89,
  team: ['Solution Architect', 'Capability Architect', 'Commercial Architect'],
  latest: 'Solution v3 uploaded 2 days ago',
}
