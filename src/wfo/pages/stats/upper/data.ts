import type { Group, Series } from './charts'

/* Values for Figma 77:33852 (Pursuit Statistics, upper half). "Last 7 days" is the design's data;
   the other periods are illustrative so the segmented control visibly changes the charts. */

export const PERIODS = ['Last 7 days', 'Last 30 days', 'Last 90 days', 'Last 12 months'] as const
export type Period = (typeof PERIODS)[number]

export const PERIOD_RANGE: Record<Period, string> = {
  'Last 7 days': 'Aug 1 – Aug 7, 2026',
  'Last 30 days': 'Jul 9 – Aug 7, 2026',
  'Last 90 days': 'May 10 – Aug 7, 2026',
  'Last 12 months': 'Sep 2025 – Aug 2026',
}

import { ALL_OFFERINGS, OFFERINGS } from '../../../filters'
export { ALL_OFFERINGS, OFFERINGS }
/** Share of the firm-wide numbers attributed to each offering (charts scale by it). */
const OFFERING_SHARE: Record<string, number> = { [ALL_OFFERINGS]: 1, 'AI & Engineering': 0.3, 'Core team': 0.12, Customer: 0.21, Cyber: 0.16, 'Enterprise Performance': 0.13, 'Finance Transformation': 0.08 }

export const COUNT_SERIES: Series[] = [
  { key: 'new', label: 'New Assignment', color: '#ED8B00' },      // Functional / Orange
  { key: 'update', label: 'Update Assignment', color: '#00A3E0' }, // Secondary / Blue 3
  { key: 'imported', label: 'Imported from SH', color: '#43B02A' },// Primary / Green 4
]
export const ROLE_SERIES: Series[] = [
  { key: 'ca', label: 'Capability Architects', color: '#00ABAB' }, // Secondary / Teal 4
  { key: 'sa', label: 'Solution Architects', color: '#0043CE' },   // wo-dashboard-visualization / role-2
  { key: 'cma', label: 'Commercial Architect', color: '#A56EFF' }, // wo-dashboard-visualization / role-3
]

const DAYS = ['Aug 1', 'Aug 2', 'Aug 3', 'Aug 4', 'Aug 5', 'Aug 6', 'Aug 7']
const WEEKS = ['Jul 9 – 15', 'Jul 16 – 22', 'Jul 23 – 29', 'Jul 30 – Aug 7']
const MONTHS3 = ['May 10 – Jun 8', 'Jun 9 – Jul 8', 'Jul 9 – Aug 7']
const MONTHS12 = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']

type PeriodData = { groups: Group[]; donut: number[] }
const zip = (labels: string[], rows: number[][]): Group[] => labels.map((label, i) => ({ label, values: rows[i] }))
/** Deterministic wobble so generated periods look like real data. */
const wobble = (i: number, j: number) => 0.75 + ((Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1 + 1) % 1 * 0.5

const COUNT: Record<Period, PeriodData> = {
  'Last 7 days': {
    groups: zip(DAYS, [[190, 112, 198], [120, 63, 290], [182, 112, 279], [190, 50, 341], [120, 63, 290], [190, 112, 198], [190, 50, 341]]),
    donut: [268, 134, 268], // 670 total, as in the design
  },
  'Last 30 days': { groups: zip(WEEKS, [[842, 410, 1290], [910, 388, 1405], [776, 452, 1210], [1104, 562, 1937]]), donut: [] },
  'Last 90 days': { groups: zip(MONTHS3, [[3410, 1622, 5120], [3688, 1790, 5404], [3632, 1812, 5842]]), donut: [] },
  'Last 12 months': { groups: zip(MONTHS12, MONTHS12.map((_, i) => [3200, 1600, 5000].map((b, j) => Math.round(b * wobble(i, j))))), donut: [] },
}
const ROLES: Record<Period, PeriodData> = {
  'Last 7 days': {
    groups: zip(DAYS, [[12, 9, 15], [17, 10, 5], [16, 17, 7], [12, 9, 15], [18, 10, 5], [3, 2, 2], [3, 2, 4]]),
    donut: [30, 14, 28], // 72 total, as in the design
  },
  'Last 30 days': { groups: zip(WEEKS, [[48, 31, 37], [55, 40, 29], [41, 36, 33], [81, 59, 53]]), donut: [] },
  'Last 90 days': { groups: zip(MONTHS3, [[204, 141, 150], [221, 160, 138], [225, 166, 152]]), donut: [] },
  'Last 12 months': { groups: zip(MONTHS12, MONTHS12.map((_, i) => [210, 150, 140].map((b, j) => Math.round(b * wobble(i + 3, j))))), donut: [] },
}

function select(src: Record<Period, PeriodData>, period: Period, offering: string): PeriodData {
  const d = src[period]
  const f = OFFERING_SHARE[offering] ?? 1
  const groups = d.groups.map((g) => ({ label: g.label, values: g.values.map((v) => Math.max(0, Math.round(v * f))) }))
  const donut = d.donut.length
    ? d.donut.map((v) => Math.round(v * f))
    : groups[0].values.map((_, i) => groups.reduce((a, g) => a + g.values[i], 0))
  return { groups, donut }
}
export const pursuitsCount = (p: Period, o: string) => select(COUNT, p, o)
export const siteVisits = (p: Period, o: string) => select(ROLES, p, o)

export type Assignment = { id: string; name: string; client: string; reviewer: string; ca: string; sa: string; cma: string; leads: string }
export const ASSIGNMENTS: Assignment[] = [
  { id: 'JO-8160117', name: 'Creative/UX Contracting Capacity', client: 'JP Morgan Asset Management Holdings Inc', reviewer: 'Robert Williams', ca: 'Anchal Verma; Jamie Estrin', sa: 'Robert Williams', cma: 'Robert Williams', leads: 'Robert Williams' },
  { id: 'JO-8160117', name: 'HR Cloud Technology Transformation (Oracle) - Oracle HCM AMS', client: 'GGT Group Inc', reviewer: 'Emily Torn; Nick Miller', ca: 'Emily Torn', sa: 'Jamie Estrin', cma: 'William Bronks', leads: 'Emily Torn' },
  { id: 'JO-8160117', name: 'Scout Order fulfillment transformation', client: 'AMS Inc', reviewer: 'John Johnson', ca: 'William Bronks; Nick Miller; John Johnson; Tyler Lopez', sa: 'Niall Cameron', cma: 'Niall Cameron', leads: 'Niall Cameron' },
  { id: 'JO-8160117', name: 'Creative/UX Contracting Capacity', client: 'Citigroup Inc.', reviewer: 'Tyler Lopez', ca: 'Robert Williams', sa: 'John Johnson; Tyler Lopez.', cma: 'William Bronks', leads: 'Robert Williams' },
  { id: 'JO-8160117', name: 'HR Cloud Technology Transformation (Oracle) - Oracle HCM AMS', client: 'GGT Group Inc', reviewer: 'Emily Torn', ca: 'Emily Torn', sa: 'Emily Torn', cma: 'Emily Torn', leads: 'Emily Torn' },
  { id: 'JO-8160117', name: 'Scout Order fulfillment transformation', client: 'AMS Inc', reviewer: 'Niall Cameron', ca: 'Niall Cameron', sa: 'Niall Cameron', cma: 'Niall Cameron', leads: 'Niall Cameron' },
]

export type Contributor = { rank: number; name: string; initials: string; photo?: 'justin' | 'anchal' | 'jamie'; op: string; approved: number; changed: number }
export const CONTRIBUTORS: Contributor[] = [
  { rank: 1, name: 'Justin Leppa', initials: 'JL', photo: 'justin', op: 'AI & Engineering', approved: 12, changed: 9 },
  { rank: 2, name: 'Anshut Sawai', initials: 'AS', op: 'Cyber', approved: 11, changed: 10 },
  { rank: 3, name: 'Anchal Verma', initials: 'AV', photo: 'anchal', op: 'Customer', approved: 7, changed: 9 },
  { rank: 4, name: 'Stephen Meganathan', initials: 'SM', op: 'Enterprise Performance', approved: 5, changed: 5 },
  { rank: 5, name: 'Jamie Estrin', initials: 'JE', photo: 'jamie', op: 'AI & Engineering', approved: 4, changed: 3 },
  { rank: 6, name: 'Jordan McAllister', initials: 'JM', op: 'Customer', approved: 2, changed: 3 },
  { rank: 7, name: 'Taylor Jennings', initials: 'TJ', op: 'Finance Transformation', approved: 3, changed: 2 },
]
