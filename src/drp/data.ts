/* Deal Review Platform shared data. The Pursuits List (Figma 70:22260) fills `drpPursuits`
   with the rows shown in the design; the Account page looks pursuits up by id. */

export type DrpApprovalStatus = 'Pending' | 'Approved' | 'Rejected' | 'Rejected with Rework'

/** Person cell: name, optional email line, optional "ALL" pursuits badge, optional "+N" counter. */
export type DrpPerson = { name: string; email?: string; all?: boolean; more?: number }

export type DrpPursuit = {
  /** Pursuit ID, e.g. "JO-857476" (also the URL segment). */
  id: string
  /** Pursuit / opportunity name. */
  name: string
  op: string
  subType: string
  shStatus: string
  duns: string
  approval: DrpApprovalStatus
  jupiter: string
  complete: boolean
  /** ISO dates (YYYY-MM-DD) or '' when empty ("-"). */
  expectedClose: string
  decisionDate: string
  accountLeader: DrpPerson
  delegates: DrpPerson
  solutionArchitect: DrpPerson
  mainPoc: DrpPerson
  /** Assigned meeting: label/time as shown, iso for sorting. null = "-". */
  meeting: { label: string; time: string; iso: string } | null
  totalOperate: number
}

const NEW_SCOPE = 'New/Additional Scope e.g., Change Order'
const RCR = 'Ready for Commercial Review'
const SAIP = 'Solution Approval In Progress'
const DEFEND = 'Defend: Recompete'

const maryJane: DrpPerson = { name: 'Mary Jane' }
const manita = (p: Partial<DrpPerson> = {}): DrpPerson => ({ name: 'Manita Bayyapu', email: 'mbayyapu@solutionhub.com', ...p })
const leland = (p: Partial<DrpPerson> = {}): DrpPerson => ({ name: 'Leland Hessel', ...p })
const maryPoc = (p: Partial<DrpPerson> = {}): DrpPerson => ({ name: 'Mary Jane', email: 'mjane@solutionhub.com', ...p })

/* The five column patterns used by the design's rows (Figma rows 70:22291–70:22295, repeated below). */
type Pattern = Omit<DrpPursuit, 'id' | 'name' | 'op' | 'subType' | 'shStatus' | 'duns' | 'approval' | 'jupiter'>
const P: Pattern[] = [
  { complete: true, expectedClose: '2025-10-15', decisionDate: '', accountLeader: maryJane, delegates: manita({ all: true, more: 2 }),
    solutionArchitect: leland(), mainPoc: maryPoc({ more: 2 }), meeting: { label: 'Wed, Sep 15, 2025', time: '11:30 PM EST', iso: '2025-09-15T23:30' }, totalOperate: 900000 },
  { complete: true, expectedClose: '2025-11-15', decisionDate: '', accountLeader: maryJane, delegates: manita(),
    solutionArchitect: leland({ more: 2 }), mainPoc: maryPoc(), meeting: { label: 'Fri, Sep 26, 2025', time: '01:30 PM JST', iso: '2025-09-26T13:30' }, totalOperate: 1500000 },
  { complete: true, expectedClose: '', decisionDate: '2025-10-15', accountLeader: maryJane, delegates: manita({ all: true, more: 2 }),
    solutionArchitect: leland(), mainPoc: maryPoc(), meeting: { label: 'Wed, Oct 08, 2025', time: '10:00 AM GMT', iso: '2025-10-08T10:00' }, totalOperate: 900000 },
  { complete: false, expectedClose: '2025-10-17', decisionDate: '', accountLeader: maryJane, delegates: manita(),
    solutionArchitect: leland(), mainPoc: maryPoc(), meeting: { label: 'Thu, Oct 16, 2025', time: '07:45 PM CET', iso: '2025-10-16T19:45' }, totalOperate: 1500000 },
  { complete: false, expectedClose: '2025-11-05', decisionDate: '', accountLeader: maryJane, delegates: manita(),
    solutionArchitect: leland(), mainPoc: maryPoc(), meeting: null, totalOperate: 1500000 },
]

const row = (id: string, name: string, subType: string, shStatus: string, approval: DrpApprovalStatus, jupiter: string, p: number): DrpPursuit =>
  ({ id, name, op: 'Human Capital', subType, shStatus, duns: '123857476', approval, jupiter, ...P[p] })

export const drpPursuits: DrpPursuit[] = [
  row('JO-857476', 'Kenvue IT Digital Quality 2026 extension', NEW_SCOPE, RCR, 'Pending', 'Verbal Commit', 0),
  row('JO-857477', 'NextGen Transformation Project', 'Sole Source', 'Approved', 'Approved', 'Request to Propose', 1),
  row('JO-857478', 'Client Success Optimization', NEW_SCOPE, SAIP, 'Rejected', 'Closed', 2),
  row('JO-857479', 'Efficiency Enhancement Program', DEFEND, 'Architect Review', 'Rejected with Rework', 'Identified', 3),
  row('JO-857480', 'Project Phoenix Initiative', NEW_SCOPE, RCR, 'Pending', 'Orals', 4),
  row('JO-857481', 'AXFC FY25 Development', 'Sole Source', RCR, 'Pending', 'Verbal Commit', 0),
  row('JO-857482', 'Braze - Snowflake data governance', NEW_SCOPE, 'Approved', 'Approved', 'Request to Propose', 1),
  row('JO-857483', 'D&T_IT RFP', NEW_SCOPE, SAIP, 'Rejected', 'Closed', 2),
  row('JO-857484', 'Hyperion AMS extension', DEFEND, 'Architect Review', 'Rejected with Rework', 'Identified', 3),
  row('JO-857485', 'IT Managed Services', 'Sole Source', RCR, 'Pending', 'Orals', 4),
  row('JO-857486', 'Principal: Project Marshall Wave 1', NEW_SCOPE, SAIP, 'Rejected', 'Closed', 2),
]

export const findDrpPursuit = (id: string | undefined) => drpPursuits.find((p) => p.id === id)

/** URL of a pursuit's Account page in DRP. */
export const drpPursuitUrl = (id: string, tab?: string) => `/drp/pursuits/${id}${tab ? `/${tab}` : ''}`
