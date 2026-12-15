import { Navigate, useParams } from 'react-router-dom'
import { DrpPageHeader, DrpTabs, type DrpTab } from '../ui'
import { PipelineOverview } from './PipelineOverview'
import { PursuitProfitability } from './PursuitProfitability'
import { AutoApproval } from './AutoApproval'
import { ProcessHealth } from './ProcessHealth'
import { LepAnalytics } from './LepAnalytics'

const tabs: (DrpTab & { Page: () => JSX.Element })[] = [
  { key: 'pipeline-overview', label: 'Pipeline Overview', Page: PipelineOverview },
  { key: 'pursuit-profitability', label: 'Pursuit Profitability', Page: PursuitProfitability },
  { key: 'auto-approval', label: 'Auto Approval', Page: AutoApproval },
  { key: 'process-health', label: 'Process Health', Page: ProcessHealth },
  { key: 'opportunity-lep-analytics', label: 'Opportunity LEP Analytics', Page: LepAnalytics },
].map((t) => ({ ...t, to: `/drp/dashboard/${t.key}` }))

/** Figma "Deal Review Platform - Leadership Dashboard" (70:22198 + tab variants). */
export function Dashboard() {
  const { tab } = useParams()
  const current = tabs.find((t) => t.key === tab)
  if (!current) return <Navigate to={tabs[0].to} replace />
  const { Page } = current
  return (
    <>
      <div className="sticky top-12 z-30">
        <DrpPageHeader title="Leadership Dashboard" subtitle="Data is updated every hour from Solution Hub" />
        <DrpTabs tabs={tabs} label="Leadership Dashboard sections" />
      </div>
      <main className="min-w-0 flex-1 p-4"><Page /></main>
    </>
  )
}
