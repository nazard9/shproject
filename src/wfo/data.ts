/* Workforce Optimization — Pursuits list data (Figma 77:33027 / 77:33386 / 77:34401 / 77:34973). */

export type WfoTab = 'draft-team' | 'active' | 'closed'

/** Solution Hub roles that make up a proposed team (Figma "Solution Hub Role: …" group rows). */
export const WFO_ROLES = ['Capability Architect', 'Solution Architect', 'Commercial Architect'] as const
export type WfoRole = (typeof WFO_ROLES)[number]

/** Practitioner that can be staffed on a pursuit (picker list). */
export type Practitioner = {
  name: string
  portfolio: string
  location: string
  /** Current utilization, % */
  utilization: number
  /** Free hours per week before this assignment */
  capacity: number
  /** Active assignments */
  assignments: number
}

export const practitioners: Practitioner[] = [
  { name: 'Anchal Verma', portfolio: 'AI&D', location: 'Hyderabad', utilization: 75, capacity: 14, assignments: 1 },
  { name: 'Jamie Estrin', portfolio: 'AI&D', location: 'Chicago', utilization: 50, capacity: 24, assignments: 2 },
  { name: 'Siddharth Biswas', portfolio: 'AI&D', location: 'Bengaluru', utilization: 50, capacity: 30, assignments: 1 },
  { name: 'Luke Fox', portfolio: 'AI&D', location: 'Atlanta', utilization: 50, capacity: 30, assignments: 1 },
  { name: 'Alice Wonder', portfolio: 'AI&D', location: 'New York', utilization: 50, capacity: 30, assignments: 1 },
  { name: 'Priya Nair', portfolio: 'Cyber', location: 'Toronto', utilization: 40, capacity: 24, assignments: 1 },
  { name: 'Marcus Lee', portfolio: 'Cyber', location: 'Austin', utilization: 60, capacity: 16, assignments: 2 },
  { name: 'Elena Petrova', portfolio: 'ET&P', location: 'London', utilization: 30, capacity: 28, assignments: 1 },
  { name: 'Omar Haddad', portfolio: 'ET&P', location: 'Dallas', utilization: 80, capacity: 8, assignments: 3 },
  { name: 'Grace Kim', portfolio: 'AI&D', location: 'Seattle', utilization: 20, capacity: 32, assignments: 0 },
  { name: 'Daniel Ortiz', portfolio: 'HC', location: 'Denver', utilization: 55, capacity: 18, assignments: 2 },
  { name: 'Sofia Rossi', portfolio: 'Cyber', location: 'Milan', utilization: 45, capacity: 22, assignments: 1 },
]
export const practitionerByName = Object.fromEntries(practitioners.map((p) => [p.name, p])) as Record<string, Practitioner>

/** Suggested effort per role (Figma "Suggested Effort" popover, 77:33823). */
export const roleEffort: Record<WfoRole, { hours: number; min: number; max: number }> = {
  'Capability Architect': { hours: 4, min: 4, max: 8 },
  'Solution Architect': { hours: 15, min: 10, max: 20 },
  'Commercial Architect': { hours: 6, min: 4, max: 10 },
}

/** One staffed slot in the Proposed Team table. `name` is empty for a freshly added row. */
export type TeamMember = {
  uid: string
  name: string
  /** Commitment, % */
  commitment: number
  /** Required effort, hours / week */
  effort: number
}
export type Team = Record<WfoRole, TeamMember[]>

export type WfoPursuit = {
  id: string
  name: string
  client: string
  tab: WfoTab
  /** Solution Hub status chip text */
  status: string
  /** Active pursuit stage, index into PURSUIT_STAGES (0 Ingested … 5 Outcome) */
  stage: number
  statusColor: 'blue' | 'green' | 'gray'
  /** Value, $M */
  value: number
  /** Portfolios shown in the "Proposed Team - …" bar */
  portfolios: string
  dueDate: string
  industry: string
  subSector: string
  team: Team
}

let uidSeq = 0
export const newUid = () => `m${++uidSeq}`
const m = (name: string, commitment: number, effort: number): TeamMember => ({ uid: newUid(), name, commitment, effort })
const team = (cap: TeamMember[] = [], sol: TeamMember[] = [], com: TeamMember[] = []): Team => ({
  'Capability Architect': cap, 'Solution Architect': sol, 'Commercial Architect': com,
})

const active = (id: string, name: string, client: string, value: number, t: Team, extra: Partial<WfoPursuit> = {}): WfoPursuit => ({
  id, name, client, value, tab: 'active', status: 'Solution Build In Progress', stage: 3, statusColor: 'blue',
  portfolios: 'AI & Engineering, Cyber', dueDate: 'Mar 1, 2026', industry: 'Manufacturing', subSector: 'Automotive', team: t, ...extra,
})

const activePursuits: WfoPursuit[] = [
  active('JO-8160113', 'Delta - Salesforce Loyalty Cloud', 'JP Morgan Asset Management Holdings Inc', 15,
    team([m('Anchal Verma', 25, 4), m('Jamie Estrin', 50, 4)], [m('Siddharth Biswas', 50, 15), m('Luke Fox', 50, 15), m('Alice Wonder', 50, 15)]),
    { industry: 'Financial Services', subSector: 'Asset Management' }),
  active('JO-8160114', 'Google Fiber - ERP Operate', 'Google Fiber', 20,
    team([m('Priya Nair', 25, 4)], [m('Marcus Lee', 50, 15)]), { industry: 'Technology, Media & Telecom', subSector: 'Telecommunications' }),
  active('JO-8160116', 'Google Fiber - Data Platform Operate', 'Google Fiber', 20,
    team([m('Grace Kim', 25, 4)], [m('Elena Petrova', 50, 15)]), { industry: 'Technology, Media & Telecom', subSector: 'Telecommunications' }),
  active('JO-8160115', 'BISSELL AMS Matillion to IICS', 'BISSELL', 10, team([m('Omar Haddad', 25, 4)], [m('Luke Fox', 50, 15)])),
  active('JO-8160120', 'BISSELL Product X to IICS', 'BISSELL', 7, team([], [m('Daniel Ortiz', 50, 15)])),
  active('JO-8160125', 'BISSELL Product Y to IICS', 'BISSELL', 5, team([m('Sofia Rossi', 25, 4)])),
  active('JO-8160130', 'BISSELL Product Z to IICS', 'BISSELL', 15, team([m('Anchal Verma', 25, 4)], [m('Alice Wonder', 50, 15)])),
]

const draftPursuits: WfoPursuit[] = [
  { ...active('JO-8160112', 'Dell - AA - Renewal - Enterprise Pack - 1 Year', 'Acme Corp', 10, team([m('', 25, 4)])),
    tab: 'draft-team', status: 'Admin Review', stage: 1 },
  { ...active('JO-8160109', 'Acme Corp - HR BPO Operate', 'Acme Corp', 8, team()),
    tab: 'draft-team', status: 'Team Assignment In Progress', stage: 2, portfolios: 'Human Capital' },
]

const closedNames: [string, string, number][] = [
  ['Contoso - SAP S/4HANA Operate', 'Contoso Ltd', 12], ['Northwind - Managed Cloud', 'Northwind Traders', 9],
  ['Fabrikam - Cyber Operate', 'Fabrikam Inc', 6], ['Tailspin - AMS Renewal', 'Tailspin Toys', 4],
  ['Globex - Data Lake Operate', 'Globex Corporation', 18], ['Initech - Payroll BPO', 'Initech', 3],
  ['Umbrella - SOC Managed Services', 'Umbrella Health', 11], ['Wayne - ERP Hypercare', 'Wayne Enterprises', 7],
  ['Stark - Engineering as-a-Service', 'Stark Industries', 25], ['Hooli - Application Ops', 'Hooli', 8],
  ['Vandelay - Supply Chain Operate', 'Vandelay Industries', 5], ['Soylent - HR Transformation', 'Soylent Corp', 6],
  ['Cyberdyne - Hybrid Cloud', 'Cyberdyne Systems', 14], ['Massive Dynamic - IAM Operate', 'Massive Dynamic', 9],
  ['Oscorp - Salesforce AMS', 'Oscorp', 4], ['Wonka - Finance BPO', 'Wonka Industries', 7],
  ['Gringotts - Cyber Resilience', 'Gringotts Bank', 13], ['Monarch - Workday Operate', 'Monarch Solutions', 5],
  ['Pied Piper - Platform Engineering', 'Pied Piper', 10], ['Aperture - Lab Systems AMS', 'Aperture Science', 6],
  ['Dunder Mifflin - ServiceNow AMS', 'Dunder Mifflin', 3], ['Prestige - Data Migration', 'Prestige Worldwide', 4],
  ['Blue Sun - Cloud Operate', 'Blue Sun Corp', 16], ['Bluth - Finance Operate', 'Bluth Company', 2],
]
const closedPursuits: WfoPursuit[] = closedNames.map(([name, client, value], i) => ({
  ...active(`JO-81500${String(40 + i)}`, name, client, value, team([m(practitioners[i % 10].name, 25, 4)], [m(practitioners[(i + 3) % 10].name, 50, 15)])),
  tab: 'closed', stage: 5, ...(i % 4 === 3 ? { status: 'Lost', statusColor: 'gray' as const } : { status: 'Won', statusColor: 'green' as const }),
}))

export const wfoPursuits: WfoPursuit[] = [...draftPursuits, ...activePursuits, ...closedPursuits]

/** Static details shown in the Pursuit Details flyout (Figma 77:34818). */
export const pursuitAdmin = { name: 'Manita Bayyapu', role: 'Pursuit Admin', email: 'mbayyapu@solutionhub.com' }
export const marketOfferings = [
  { name: 'AI & Engineering', count: 2, items: [{ name: 'Hybrid Cloud Infrastructure', sub: 'Hybrid Managed Services' }, { name: 'Engineering as-a-Service', sub: 'Application Ops' }] },
  { name: 'Cyber', count: 1, items: [{ name: 'Cyber Operate', sub: 'Managed Application Security' }] },
]
export const clientExtras = [
  { label: 'Primary Market Offering Solution (OP)', value: 'Human capital' },
  { label: 'Primary Offering', value: 'Cyber Defense & Resilience' },
]
export const opportunityDetails = [
  { label: 'Opportunity Type', value: 'Expand' },
  { label: 'Sourcing Model', value: 'Asset Resell' },
  { label: 'Sub Towers in Scope', value: 'BPO - HR' },
  { label: 'Talent Model', value: 'Propel' },
  { label: 'Rebadging Required?', value: 'No' },
  { label: 'Tech Select Rate Card', value: 'No' },
  { label: 'Attributable to Technology Provider Program?', value: 'No' },
]
export const opportunityContacts = [
  { title: 'Main POC', name: 'Jane Doe', email: 'jdoe@solutionhub.com', photo: 'poc' as const },
  { title: 'Other POCs', name: 'John Smith', email: 'jsmith@solutionhub.com', photo: 'other' as const },
]
