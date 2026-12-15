import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { Header } from '../components/Header'
import { RoleSelect } from '../components/Sidebar'
import { MaskIcon } from './ui'
import expandIcon from './assets/expand.svg'
import collapseIcon from './assets/collapse.svg'
import navDashboard from './assets/nav-dashboard.svg'
import navMeetings from './assets/nav-meetings.svg'
import navUsers from './assets/nav-users.svg'
import navPursuits from './assets/nav-pursuits.svg'
import navAudit from './assets/nav-audit.svg'

export type ShellItem = { to: string; label: string; icon: string; disabled?: boolean }

const items: ShellItem[] = [
  { to: '/drp/dashboard', label: 'Leadership Dashboard', icon: navDashboard },
  { to: '/drp/meetings', label: 'Meetings', icon: navMeetings, disabled: true },
  { to: '/drp/users', label: 'Users', icon: navUsers, disabled: true },
  { to: '/drp/pursuits', label: 'Pursuits', icon: navPursuits },
  { to: '/drp/audit-logs', label: 'Audit Logs', icon: navAudit, disabled: true },
]

/** App sidebar (DRP 70:25505, WFO 77:33851): 56px collapsed (icons, active = Accessible Blue) / 280px expanded.
 *  Items without screens yet are shown disabled. */
function AppSidebar({ label, items, expanded, onToggle, mobileOpen, onClose }: { label: string; items: ShellItem[]; expanded: boolean; onToggle: () => void; mobileOpen: boolean; onClose: () => void }) {
  const wide = expanded || mobileOpen
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={onClose} />}
      <nav aria-label={label}
        className={`fixed inset-y-12 left-0 z-40 flex shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-gray-2 bg-white transition-[width,transform] duration-200 md:sticky md:top-12 md:h-[calc(100vh-48px)] md:translate-x-0 md:self-start md:overflow-visible ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${wide ? 'w-[280px]' : 'w-14'}`}>
        <button onClick={onToggle} aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={expanded}
          className={`group hidden h-16 shrink-0 items-center bg-white px-4 shadow-[inset_0_-1px_0_#D0D0CE] md:flex ${wide ? 'justify-end' : 'justify-center'}`}>
          <span className="flex size-6 items-center justify-center rounded-full transition-colors group-hover:bg-outline-hover">
            <MaskIcon src={expanded ? collapseIcon : expandIcon} />
          </span>
        </button>
        {items.map(({ to, label, icon, disabled }) => disabled ? (
          /* No content for this section yet: shown but not clickable */
          <span key={to} role="link" aria-disabled="true" tabIndex={0} aria-label={wide ? undefined : `${label} (not available yet)`}
            className="group relative flex h-12 shrink-0 cursor-not-allowed items-center gap-2 bg-white px-4 py-3 text-gray-6 outline-none">
            <span className="flex size-6 shrink-0 items-center justify-center"><MaskIcon src={icon} /></span>
            <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap text-caption font-semibold transition-opacity ${wide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>{label}</span>
            <span role="tooltip" className="pointer-events-none absolute left-[calc(100%+4px)] top-1/2 z-50 hidden -translate-y-1/2 items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:flex">
              <span className="h-0 w-0 border-y-4 border-r-4 border-y-transparent border-r-black" aria-hidden />
              <span className="whitespace-nowrap rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white">{wide ? 'Not available yet' : `${label} · not available yet`}</span>
            </span>
          </span>
        ) : (
          <NavLink key={to} to={to} aria-label={wide ? undefined : label} onClick={onClose}
            className={({ isActive }) => `group relative flex h-12 shrink-0 items-center gap-2 bg-white px-4 py-3 outline-none ${isActive ? 'text-blue-a' : 'text-black'}`}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors group-hover:bg-outline-hover group-focus-visible:bg-outline-hover">
              <MaskIcon src={icon} />
            </span>
            <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap text-caption font-semibold transition-opacity ${wide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>{label}</span>
            {!wide && (
              <span role="tooltip" className="pointer-events-none absolute left-[calc(100%+4px)] top-1/2 z-50 hidden -translate-y-1/2 items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:flex">
                <span className="h-0 w-0 border-y-4 border-r-4 border-y-transparent border-r-black" aria-hidden />
                <span className="whitespace-nowrap rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white">{label}</span>
              </span>
            )}
          </NavLink>
        ))}
        <RoleSelect wide={wide} />
      </nav>
    </>
  )
}

/** App shell shared by Deal Review Platform and Workforce Optimization: black header, app sidebar, page via <Outlet/>. */
export function AppShell({ label, items }: { label: string; items: ShellItem[] }) {
  const [expanded, setExpanded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="flex min-h-full flex-col bg-page">
      <div className="sticky top-0 z-50"><Header onMenu={() => setMobileOpen(true)} /></div>
      <div className="flex flex-1">
        <AppSidebar label={label} items={items} expanded={expanded} onToggle={() => setExpanded((v) => !v)} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col"><Outlet /></div>
      </div>
    </div>
  )
}

/** Deal Review Platform shell. */
export const DrpLayout = () => <AppShell label="Deal Review Platform" items={items} />
