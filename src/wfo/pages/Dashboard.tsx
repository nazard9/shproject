import { useState } from 'react'
import { NavLink, Navigate, useParams } from 'react-router-dom'
import { DrpSelect } from '../../drp/ui'
import { PursuitStatistics } from './PursuitStatistics'
import { ResourcesUtilization, OP_OPTIONS } from './ResourcesUtilization'

const tabs = [
  { key: 'resources-utilization', label: 'Resources Utilization' },
  { key: 'pursuit-statistics', label: 'Pursuit Statistics' },
].map((t) => ({ ...t, to: `/wfo/dashboard/${t.key}` }))

import { LOCATIONS } from '../filters'

/** Figma "Workforce Optimization - Dashboard" (77:32886 Resources Utilization, 77:33852 Pursuit Statistics).
    Subheader = title + 64px green-underline tabs on one row, location / OP filters on the right. */
export function Dashboard() {
  const { tab } = useParams()
  const [location, setLocation] = useState(LOCATIONS[0])
  const [op, setOp] = useState(OP_OPTIONS[0])
  const current = tabs.find((t) => t.key === tab)
  if (!current) return <Navigate to={tabs[0].to} replace />

  return (
    <>
      <div className="sticky top-12 z-30">
        <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-gray-2 bg-white px-4">
          <div className="flex h-full shrink-0 items-center gap-5">
            <h1 className="whitespace-nowrap text-header font-semibold">Dashboard</h1>
            <nav aria-label="Dashboard sections" className="flex h-16 items-center shadow-[inset_0_-1px_0_#D0D0CE]">
              {tabs.map((t) => (
                <NavLink key={t.key} to={t.to} replace
                  className={({ isActive }) => `flex h-16 shrink-0 items-center whitespace-nowrap px-4 text-body font-semibold transition-colors ${isActive
                    ? 'text-black shadow-[inset_0_-4px_0_#86BC25]'
                    : 'text-gray-9 shadow-[inset_0_-1px_0_#D0D0CE] hover:text-black hover:shadow-[inset_0_-4px_0_#D0D0CE]'}`}>
                  {t.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="flex shrink-0 items-center gap-4">
            <DrpSelect label="Location" value={location} options={LOCATIONS} onChange={setLocation} width={150} />
            <DrpSelect label="Market Offering Solution (OP)" value={op} options={OP_OPTIONS} onChange={setOp} width={270} />
          </div>
        </div>
      </div>
      <main className="min-w-0 flex-1 p-4">
        {current.key === 'pursuit-statistics' ? <PursuitStatistics /> : <ResourcesUtilization op={op} />}
      </main>
    </>
  )
}
