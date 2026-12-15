import { useEffect, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { roles, useRole } from '../role'
import { IconDoubleRight, IconDoubleLeft, IconBulkSelect, IconKanban, IconBriefcase, IconLineGraph, IconHdd, IconSliders, IconEditProfile } from './Icons'

const items = [
  { to: '/my-work', label: 'My Work', Icon: IconBulkSelect },
  { to: '/board', label: 'Board', Icon: IconKanban },
  { to: '/pursuits', label: 'Pursuits', Icon: IconBriefcase },
  { to: '/metrics', label: 'Metrics Dashboard', Icon: IconLineGraph },
  // No content yet: shown but not clickable (same pattern as the DRP / WFO sidebars)
  { to: '/data', label: 'Data', Icon: IconHdd, disabled: true },
  { to: '/settings', label: 'Settings', Icon: IconSliders, disabled: true },
]

/** Figma: "Sidebar" (state=Collapsed, 56px). Expands to show labels. */
export function Sidebar({ expanded, onToggle, mobileOpen, onClose }: { expanded: boolean; onToggle: () => void; mobileOpen: boolean; onClose: () => void }) {
  const wide = expanded || mobileOpen
  const [role] = useRole()
  // Pursuit Owner (Figma "POC" 57:13878): no Board. The Pursuits item opens their "Intake" list.
  const nav = role === 'Pursuit Owner'
    ? items.filter((i) => i.to !== '/board')
    : items
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={onClose} />}
      <nav aria-label="Main"
        className={`z-40 flex shrink-0 flex-col border-r border-gray-2 bg-white transition-[width,transform] duration-200
          fixed inset-y-12 left-0 overflow-y-auto overflow-x-hidden md:sticky md:overflow-visible md:top-12 md:h-[calc(100vh-48px)] md:self-start md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} ${wide ? 'w-[280px]' : 'w-14'}`}>
        <button onClick={onToggle} aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={expanded}
          className={`group hidden h-16 shrink-0 items-center bg-white px-4 shadow-[inset_0_-1px_0_#D0D0CE] md:flex ${wide ? 'justify-end' : 'justify-center'}`}>
          <span className="flex size-6 items-center justify-center rounded-full transition-colors group-hover:bg-outline-hover">
            {expanded ? <IconDoubleLeft /> : <IconDoubleRight />}
          </span>
        </button>
        {nav.map(({ to, label, Icon, disabled }) => disabled ? (
          <span key={to} role="link" aria-disabled="true" tabIndex={0} aria-label={wide ? undefined : `${label} (not available yet)`}
            className="group relative flex h-12 shrink-0 cursor-not-allowed items-center gap-2 bg-white px-4 py-3 text-caption font-semibold text-gray-6 outline-none">
            <span className="flex size-6 shrink-0 items-center justify-center"><Icon /></span>
            <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-opacity ${wide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>{label}</span>
            <span role="tooltip" className="pointer-events-none absolute left-[calc(100%+4px)] top-1/2 z-50 hidden -translate-y-1/2 items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:flex">
              <span className="h-0 w-0 border-y-4 border-r-4 border-y-transparent border-r-black" aria-hidden />
              <span className="whitespace-nowrap rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white">{wide ? 'Not available yet' : `${label} · not available yet`}</span>
            </span>
          </span>
        ) : (
          <NavLink key={to} to={to} aria-label={wide ? undefined : label} onClick={onClose}
            className={({ isActive }) => `group relative flex h-12 shrink-0 items-center gap-2 bg-white px-4 py-3 text-caption font-semibold outline-none transition-colors
              ${isActive ? 'text-blue-a' : 'text-black'}`}>
            {/* Figma "Sidebar menu item": hover = 24px #EBEBEB circle behind the icon */}
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors group-hover:bg-outline-hover group-focus-visible:bg-outline-hover">
              <Icon />
            </span>
            <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-opacity ${wide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>{label}</span>
            {/* Figma "tooltip" — collapsed view only, just past the sidebar edge */}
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

/** Figma "Role selection" (53:6255): person-edit icon pinned to the bottom of the sidebar, opens a radio menu.
 *  Shared by Solution Hub, Deal Review Platform and Workforce Optimization (one role across all three apps). */
export function RoleSelect({ wide }: { wide: boolean }) {
  const [role, setRole] = useRole()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btnRef.current?.focus() } }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    ref.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const i = items.indexOf(document.activeElement as HTMLElement)
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
  }

  return (
    <div ref={ref} className="relative mt-auto shrink-0">
      <button ref={btnRef} onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}
        aria-label={wide ? undefined : `Role: ${role}`}
        className="group relative flex h-12 w-full items-center gap-2 bg-white px-4 py-3 text-left text-caption font-semibold outline-none">
        <span className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors group-hover:bg-outline-hover group-focus-visible:bg-outline-hover ${open ? 'bg-outline-hover' : ''}`}>
          <IconEditProfile />
        </span>
        <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-opacity ${wide ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
          <span className="block truncate">{role}</span>
        </span>
        {!wide && !open && (
          <span role="tooltip" className="pointer-events-none absolute left-[calc(100%+4px)] top-1/2 z-50 hidden -translate-y-1/2 items-center opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 md:flex">
            <span className="h-0 w-0 border-y-4 border-r-4 border-y-transparent border-r-black" aria-hidden />
            <span className="whitespace-nowrap rounded-[2px] bg-black px-2 py-1 text-[12px] font-semibold leading-4 text-white">Role: {role}</span>
          </span>
        )}
      </button>

      {open && (
        <div role="menu" aria-label="Select role" onKeyDown={onMenuKey}
          className="absolute bottom-3 left-10 z-50 w-[200px] animate-fade-up border border-gray-2 bg-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]">
          {roles.map((r) => {
            const on = r === role
            return (
              <button key={r} role="menuitemradio" aria-checked={on}
                onClick={() => { setRole(r); setOpen(false); btnRef.current?.focus() }}
                className="flex h-10 w-full items-center gap-2 px-4 py-2 text-left text-body outline-none transition-colors hover:bg-gray-bg focus-visible:bg-gray-bg">
                <span aria-hidden className={`size-4 shrink-0 rounded-full bg-white ${on ? 'border-[5px] border-blue-a' : 'border border-gray-6'}`} />
                {r}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
