import { useState, type ReactNode } from 'react'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { IconChevronLeft } from './Icons'

/** App shell: header + sidebar + "Subheader" title bar */
export function Layout({ title, meta, caption, titleAfter, actions, children, aside, onBack }: {
  title: string; meta?: string; actions?: ReactNode; children: ReactNode; aside?: ReactNode; onBack?: () => void
  /** Figma "Pursuit Header" (70:29913): small caption above the title (e.g. id · created date) and a slot after the title (status chip). */
  caption?: ReactNode; titleAfter?: ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-50"><Header onMenu={() => setMobileOpen(true)} /></div>
      <div className="flex flex-1">
        <Sidebar expanded={expanded} onToggle={() => setExpanded((v) => !v)} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Figma: "Subheader" / "Preview Pursuit Header" — title, optional ID and actions */}
          <div className={`sticky top-12 z-30 flex shrink-0 items-center justify-between gap-4 border-b border-gray-2 bg-white px-4 h-16`}>
            <div className="flex min-w-0 items-center gap-4 text-header">
              {/* Figma "Preview Pursuit Header": 24px chevron back button, 16px before the title */}
              {onBack && (
                <button onClick={onBack} aria-label="Back" className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-outline-hover focus-visible:bg-outline-hover focus-visible:outline-none">
                  <IconChevronLeft />
                </button>
              )}
              {caption ? (
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="truncate text-caption text-gray-10">{caption}</p>
                  <div className="flex min-w-0 items-center gap-4">
                    <h1 className="truncate font-semibold">{title}</h1>
                    {titleAfter}
                  </div>
                </div>
              ) : (
                <>
                  <h1 className="truncate font-semibold">{title}</h1>
                  {meta && <span className="shrink-0 text-gray-10">{meta}</span>}
                  {titleAfter}
                </>
              )}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-4">{actions}</div>}
          </div>
          <div className="flex min-w-0 flex-1">
            <main className="min-w-0 flex-1 p-4">{children}</main>
            {aside}
          </div>
        </div>
      </div>
    </div>
  )
}
