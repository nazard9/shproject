import { useRef, useState, type ReactNode } from 'react'
import warningIcon from '../../assets/account/warning.svg'
import fileXlsIcon from '../../assets/account/file-xls.svg'
import removeIcon from '../../assets/account/remove.svg'
import uploadIcon from '../../assets/account/upload.svg'
import { Caret, EmptyState, SubTabs, type TabProps } from './shared'

/* Figma 70:22738 "Deal Review Platform - Account" (Pricing & Documentation tab). */

const pricingTabs = ['Pricing Data', 'Engagement Metrics', 'Evaluation', 'Products & Platforms'] as const
const summarySections = ['Financial Metrics over Time', 'Key Metrics', 'Governance/Contingencies', 'Helth Check Metrics', 'Cohort Mix (including PMO)', 'Entity Wise EM %']

function TextField({ label, value, onChange, className = '' }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={`flex flex-col gap-2 ${className}`}>
      <span className="text-body font-semibold">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)}
        className="h-8 w-full border border-gray-6 bg-white px-2 text-body outline-none transition-colors hover:border-gray-10 focus:border-blue-a" />
    </label>
  )
}

function Expandable({ title, bold, children, className = '' }: { title: string; bold?: boolean; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={`border-b border-gray-2 last:border-b-0 ${className}`}>
      <button onClick={() => setOpen(!open)} aria-expanded={open}
        className={`flex min-h-10 w-full items-center gap-2 bg-white py-2 pl-3 pr-4 text-left text-body transition-colors hover:bg-gray-bg ${bold ? 'font-semibold' : ''}`}>
        <Caret open={open} /><span className={bold ? 'pl-4' : ''}>{title}</span>
      </button>
      {open && <div className="border-t border-gray-2 bg-white">{children}</div>}
    </div>
  )
}

function PricingData({ notify }: TabProps) {
  const [file, setFile] = useState<string | null>('Pricing_Workbook.xls')
  const [margin, setMargin] = useState('23%')
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-4 p-4">
      <Expandable title="Pricing Revision History" bold className="border !border-b border-gray-2">
        <EmptyState>No previous revisions of this pricing model.</EmptyState>
      </Expandable>

      <div className="flex flex-col gap-6">
        <div className="flex w-full max-w-[640px] flex-col gap-2">
          <p className="text-body font-semibold">Pricing Model File</p>
          {file ? (
            <div className="flex items-start gap-1 rounded-sm bg-gray-bg py-2 pl-1 pr-2">
              <img src={fileXlsIcon} width={24} height={24} alt="" />
              <span className="min-w-0 flex-1 truncate text-body">{file}</span>
              <button onClick={() => { setFile(null); notify('info', 'File removed', file) }} aria-label={`Remove ${file}`}
                className="flex size-6 items-center justify-center rounded-full transition-colors hover:bg-outline-hover">
                <img src={removeIcon} width={24} height={24} alt="" />
              </button>
            </div>
          ) : <p className="text-body text-gray-10">No pricing model file uploaded.</p>}
          <input ref={input} type="file" accept=".xlsx,.xls" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFile(f.name); notify('success', 'File uploaded', f.name) } e.target.value = '' }} />
          <button onClick={() => input.current?.click()}
            className="flex h-8 w-fit items-center gap-1 rounded-sm pl-2 pr-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-bg">
            <img src={uploadIcon} width={24} height={24} alt="" />{file ? 'Re-upload file' : 'Upload file'}
          </button>
          <p className="text-caption text-gray-10">Only <b className="font-semibold">.XLSX</b> and <b className="font-semibold">.XLS</b> file formats are allowed.</p>
        </div>
        <TextField label="As Delivered Margin" value={margin} onChange={setMargin} className="w-full max-w-[300px]" />
      </div>

      <div className="overflow-hidden rounded border border-gray-2">
        {summarySections.map((s) => (
          <Expandable key={s} title={s}><EmptyState>No {s.toLowerCase()} available for this pricing model yet.</EmptyState></Expandable>
        ))}
      </div>
    </div>
  )
}

export function PricingDocumentation(props: TabProps) {
  const [name, setName] = useState('Pricing Model 1')
  const [tab, setTab] = useState<(typeof pricingTabs)[number]>('Pricing Data')
  return (
    <div className="flex flex-col gap-4 rounded border border-gray-2 bg-white p-6 lg:mt-2">
      <div role="alert" className="flex items-start gap-2 bg-[#FDF2F1] px-4 py-2 shadow-[inset_0_-1px_0_#F1C7C4]">
        <img src={warningIcon} width={24} height={24} alt="Warning" />
        <div className="text-body">
          <p>Total Engagement Fees ($) exceeds the maximum recommended threshold of $1M.</p>
          <p>Net Earnings % is below the minimum recommended threshold of 7%.</p>
        </div>
      </div>
      <TextField label="Pricing Model Name" value={name} onChange={setName} className="w-full max-w-[450px]" />
      <section className="overflow-hidden rounded border border-gray-2 bg-white shadow-[0_4px_8px_rgba(238,240,241,0.48)]">
        <SubTabs tabs={pricingTabs} value={tab} onChange={setTab} label="Pricing model sections" className="border-b border-gray-2" />
        {tab === 'Pricing Data' ? <PricingData {...props} /> : <EmptyState>No {tab.toLowerCase()} captured for “{name || 'this pricing model'}” yet.</EmptyState>}
      </section>
    </div>
  )
}
