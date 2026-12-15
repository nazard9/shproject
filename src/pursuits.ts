/** Pursuits list data — mirrors the Figma "Pursuits" section (53:5021, "Pursuits List | Row"). */
import type { Tone } from './data'

export type ShStatus = 'Solution Build in progress' | 'Ready for commercial review' | 'Admin Review' | 'Draft' | 'No Review Required'
export type JupiterStatus = 'Request to propose' | 'Proposal Submitted' | 'Qualified'

export const shTone: Record<ShStatus, Tone> = {
  'Solution Build in progress': 'orange',
  'Ready for commercial review': 'orange',
  'Admin Review': 'green',
  Draft: 'gray',
  'No Review Required': 'orange',
}
export const jupiterTone: Record<JupiterStatus, Tone> = {
  'Request to propose': 'blue',
  'Proposal Submitted': 'orange',
  Qualified: 'green',
}

export interface PursuitRow {
  id: string
  name: string
  shStatus: ShStatus
  jupiter: JupiterStatus
  solutionArchitect: string
  dealDesk: string
  created: string // "YYYY-MM-DD HH:mm:ss"
  expectedClose: string // "YYYY-MM-DD"
  // Optional columns (Manage Columns)
  a4oNewRecord: string
  activityStage: string
  actualClosedDate: string
  admin: string
  archetype: string
  amount: number
}

const names = [
  'Kenvue IT Digital Quality 2026 extension', 'S&C Electric: Oracle EBS Operate - Renewal', 'GMF Service Desk Modernization',
  'Efficiency Enhancement Program', 'GMF T&M Operate Year', 'GMF Service Desk Modernization 2',
  'Braze - Snowflake data governance', 'D&T_IT RFP', 'Hyperion AMS extension', 'IT Managed Services',
  'Principal: Project Marshall Wave 1', 'Contoso Retail Customer Care renewal', 'Blue Yonder Air Revenue Accounting',
  'Fabrikam Cloud Migration', 'Northwind Finance Operate', 'Tailspin HR Shared Services', 'Litware Cyber Managed SOC',
  'Adventure Works SAP AMS', 'Wingtip Data Platform Operate', 'Woodgrove Bank Payments Ops', 'Proseware Claims Automation',
  'Lucerne Publishing Content Ops', 'Margie Travel Contact Center', 'Alpine Ski House Digital Ops', 'Coho Winery ERP Support',
  'Humongous Insurance Policy Admin', 'Trey Research Lab Systems', 'Relecloud Network Operate', 'VanArsdel Supply Chain Run',
  'Southridge Video Media Ops', 'Fourth Coffee POS Managed Service', 'Graphic Design Institute LMS', 'Wide World Importers Logistics',
  'School of Fine Art Admissions', 'Consolidated Messenger Fleet Ops', 'Datum Corp Analytics Operate', 'City Power & Light Grid Ops',
  'Bellows College Student Services', 'Munson Pickles Quality Systems', 'Lamna Healthcare Revenue Cycle', 'Nod Publishers Rights Mgmt',
  'Olympia Sports Fan Engagement', 'Contoso Pharma Pharmacovigilance', 'Fabrikam Residences Facilities', 'Northwind Traders Tax Ops',
  'Tailwind Traders Ecommerce Run', 'Woodgrove Wealth Advisory Ops',
]

// First page follows the Figma row pattern exactly
const shPattern: ShStatus[] = ['Solution Build in progress', 'Solution Build in progress', 'Ready for commercial review', 'Admin Review', 'Admin Review', 'Draft', 'Solution Build in progress', 'No Review Required', 'Solution Build in progress', 'Solution Build in progress', 'Ready for commercial review']
const jupPattern: JupiterStatus[] = ['Request to propose', 'Request to propose', 'Proposal Submitted', 'Request to propose', 'Proposal Submitted', 'Qualified', 'Request to propose', 'Request to propose', 'Request to propose', 'Request to propose', 'Qualified']
const architects = ['John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'John Johnson', 'Priya Nair', 'Leland Hessel', 'Sofia Rossi', 'Jonas Weber']
const dealDesks = ['-', '-', '-', '-', '-', '-', '-', '-', '-', '-', 'Anna Wilson', '-', 'Brian Wright', '-']
const stages = ['Qualify', 'Develop', 'Propose', 'Negotiate']
const archetypes = ['Managed Services', 'Staff Augmentation', 'Transformation', 'Run & Maintain']
const admins = ['Karen Hughes', 'Henry Martinez', 'Alice Davis']

const pad = (n: number) => String(n).padStart(2, '0')
const fmt = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const base = new Date(2026, 11, 2, 14, 45, 34)

export const pursuits: PursuitRow[] = names.map((name, i) => {
  const k = i % 11
  const created = new Date(base.getTime() - (i < 10 ? 0 : i * 7.5 * 3600_000))
  const close = new Date(2026, 0, 15 + i * 6)
  return {
    id: `JO-${857476 + i}`,
    name,
    shStatus: shPattern[k],
    jupiter: jupPattern[k],
    solutionArchitect: architects[i % architects.length],
    dealDesk: dealDesks[i % dealDesks.length],
    created: `${fmt(created)} ${pad(created.getHours())}:${pad(created.getMinutes())}:${pad(created.getSeconds())}`,
    expectedClose: fmt(close),
    a4oNewRecord: i % 3 === 0 ? 'Yes' : 'No',
    activityStage: stages[i % stages.length],
    actualClosedDate: i % 4 === 3 ? fmt(new Date(2026, 9, 1 + i)) : '-',
    admin: admins[i % admins.length],
    archetype: archetypes[i % archetypes.length],
    amount: 900000 + ((i * 137000) % 4100000),
  }
})

export const shStatuses = Object.keys(shTone) as ShStatus[]
export const jupiterStatuses = Object.keys(jupiterTone) as JupiterStatus[]

export const findPursuit = (id: string) => pursuits.find((p) => p.id === id)
