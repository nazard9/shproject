import { AppShell, type ShellItem } from '../drp/DrpLayout'
import navDashboard from '../drp/assets/nav-dashboard.svg'
import navAudit from '../drp/assets/nav-audit.svg'
import navPractitioners from './assets/nav-practitioners.svg'
import navPursuits from './assets/nav-pursuits.svg'
import navMyAssignments from './assets/nav-my-assignments.svg'
import navActive from './assets/nav-active-assignments.svg'
import navAdmin from './assets/nav-admin.svg'
import navEffort from './assets/nav-effort.svg'

/** Workforce Optimization sidebar (Figma 77:33851). Only Dashboard and Pursuits have screens; the rest are disabled. */
const items: ShellItem[] = [
  { to: '/wfo/dashboard', label: 'Dashboard', icon: navDashboard },
  { to: '/wfo/practitioners', label: 'Practitioners', icon: navPractitioners, disabled: true },
  { to: '/wfo/pursuits', label: 'Pursuits', icon: navPursuits },
  { to: '/wfo/my-assignments', label: 'My Assignments', icon: navMyAssignments, disabled: true },
  { to: '/wfo/active-assignments', label: 'Active Assignments View', icon: navActive, disabled: true },
  { to: '/wfo/admin', label: 'Admin Management', icon: navAdmin, disabled: true },
  { to: '/wfo/effort-algorithms', label: 'Effort Algorithms', icon: navEffort, disabled: true },
  { to: '/wfo/audit-log', label: 'Audit Log', icon: navAudit, disabled: true },
]

export const WfoLayout = () => <AppShell label="Workforce Optimization" items={items} />
