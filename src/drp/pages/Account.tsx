import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { DrpTabs, type DrpTab } from '../ui'
import { drpPursuitUrl, findDrpPursuit } from '../data'
import { Toasts, useToasts } from '../../components/Toast'
import backIcon from '../assets/account/back.svg'
import { StatusWithProgress, stepsAt } from '../../components/PursuitProgress'
import mailIcon from '../assets/account/mail.svg'
import headsetIcon from '../assets/account/headset.svg'
import archiveIcon from '../assets/account/archive.svg'
import commentIcon from '../assets/account/comment.svg'
import type { TabProps } from './account/shared'
import { AccountBackground } from './account/AccountBackground'
import { AccountDeepDive } from './account/AccountDeepDive'
import { RfpSummary } from './account/RfpSummary'
import { PricingDocumentation } from './account/PricingDocumentation'
import { Approvers } from './account/Approvers'

/* Figma DRP pursuit "Account" page: 70:25420 (Account Background) + 70:22317 / 70:22686 / 70:22738 / 70:22781. */

const tabDefs: { key: string; label: string; Page: (p: TabProps) => JSX.Element }[] = [
  { key: 'account-background', label: 'Account Background', Page: AccountBackground },
  { key: 'account', label: 'Account', Page: AccountDeepDive },
  { key: 'rfp-summary', label: 'RFP Summary', Page: RfpSummary },
  { key: 'pricing-documentation', label: 'Pricing & Documentation', Page: PricingDocumentation },
  { key: 'approvers', label: 'Approvers', Page: Approvers },
]

const DESIGN_TITLE = 'Kenvue IT Digital Quality 2026 extension'

/** Figma "Pursuit Header" (64px): back button, id + created caption above the title, status tag, Close Preview. */
function PursuitHeader({ id, onBack }: { id: string; onBack: () => void }) {
  const title = findDrpPursuit(id)?.name ?? DESIGN_TITLE
  return (
    <div className="relative flex min-h-16 shrink-0 items-center gap-4 border-b border-gray-2 bg-white px-4 py-2">
      <button onClick={onBack} aria-label="Back to pursuits" className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
        <img src={backIcon} width={24} height={24} alt="" />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate text-caption text-gray-10">{id} · Created Feb 27, 2026, 9:09 PM</p>
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          <h1 className="min-w-0 truncate text-header font-semibold">{title}</h1>
          {/* Same pursuit header pattern as Solution Hub (Figma 70:29912): info icon opens the progress popover */}
          <StatusWithProgress label="Solution Build In Progress" steps={stepsAt(3)} />
        </div>
      </div>
      <button onClick={onBack}
        className="h-8 shrink-0 rounded-sm border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-bg">
        Close Preview
      </button>
    </div>
  )
}

export function Account() {
  const { id = '', tab } = useParams()
  const navigate = useNavigate()
  const { toasts, notify, dismiss } = useToasts()
  const current = tabDefs.find((t) => t.key === tab)
  if (!current) return <Navigate to={drpPursuitUrl(id, tabDefs[0].key)} replace />
  const tabs: DrpTab[] = tabDefs.map((t) => ({ key: t.key, label: t.label, to: drpPursuitUrl(id, t.key) }))
  const back = () => navigate('/drp/pursuits')
  const tools = [
    { icon: mailIcon, label: 'Email pursuit team', msg: 'Email draft opened for the pursuit team' },
    { icon: headsetIcon, label: 'Contact support', msg: 'Support request started' },
    { icon: archiveIcon, label: 'Archive pursuit', msg: 'Pursuit archived' },
    { icon: commentIcon, label: 'Comments', msg: 'Comments panel opened' },
  ]
  const { Page } = current
  return (
    <>
      <div className="sticky top-12 z-30">
        <PursuitHeader id={id} onBack={back} />
        <div className="flex items-center gap-4 bg-white pr-6 shadow-[inset_0_-1px_0_#D0D0CE]">
          <div className="min-w-0 flex-1"><DrpTabs tabs={tabs} label="Pursuit sections" /></div>
          {tools.map((t) => (
            <button key={t.label} aria-label={t.label} title={t.label} onClick={() => notify('info', t.msg, findDrpPursuit(id)?.name ?? DESIGN_TITLE)}
              className="flex size-6 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
              <img src={t.icon} width={24} height={24} alt="" />
            </button>
          ))}
        </div>
      </div>
      <main className="min-w-0 flex-1 px-6 py-4">
        <Page id={id} notify={notify} />
      </main>
      <Toasts toasts={toasts} dismiss={dismiss} />
    </>
  )
}
