import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DrpCard, DrpSelect } from '../../../drp/ui'
import { ChartLegend, Segmented, toggled, type Series } from './lower/chartKit'
import { HBarChart, type HRow } from './lower/HBarChart'
import { GroupedColumns, type Group } from './lower/GroupedColumns'

/* Lower half of Figma 77:33852 (Workforce Optimization › Pursuit Statistics):
   77:34221 Pursuits Pending Assignments · 77:34222 Pipeline Volume by Portfolio ·
   77:34223 Pursuits by SH Statuses · 77:34224 Active Pursuits by Jupiter Status.
   Values for the default filter are the ones shown in the design; other filter options scale them. */

// Figma colour styles
const GREEN_4 = '#43B02A'
const GREEN_5 = '#009A44'
const GREEN_2 = '#C4D600'
const BLUE_3 = '#00A3E0'
const ORANGE = '#ED8B00'
const YELLOW = '#FFCD00'
import { OFFERINGS } from '../../filters'
const GRAY_9 = '#75787B'

// Deterministic per-option weights so switching the filter visibly changes the data.
const WEIGHTS: Record<string, number[]> = {
  [OFFERINGS[1]]: [0.42, 0.31, 0.5, 0.36],
  [OFFERINGS[2]]: [0.18, 0.27, 0.22, 0.3],
  [OFFERINGS[3]]: [0.33, 0.4, 0.26, 0.21],
  [OFFERINGS[4]]: [0.12, 0.09, 0.17, 0.14],
  [OFFERINGS[5]]: [0.21, 0.16, 0.12, 0.19],
  [OFFERINGS[6]]: [0.08, 0.11, 0.06, 0.1],
}
function filterRows(rows: HRow[], offering: string): HRow[] {
  const w = WEIGHTS[offering]
  if (!w) return rows
  return rows.map((r, i) => ({
    label: r.label,
    values: Object.fromEntries(Object.entries(r.values).map(([k, v], j) => [k, Math.round(v * w[(i + j) % w.length])])),
  }))
}

const SUPPORT_MODELS: Series[] = [
  { key: 'basicAgent', label: 'Basic Agent', color: ORANGE },
  { key: 'basic', label: 'Basic', color: BLUE_3 },
  { key: 'standard', label: 'Standard', color: GREEN_4 },
  { key: 'enhanced', label: 'Enhanced', color: GREEN_2 },
]

const one = (label: string, v: number): HRow => ({ label, values: { v } })

const PENDING: HRow[] = [one('Basic Agent', 675), one('Basic', 610), one('Standard', 314), one('Enhanced', 210)]

const SH_STATUSES: HRow[] = [
  one('Admin Review', 761), one('Solution Build', 726), one('Architect Review', 314), one('Peer Review', 210),
  one('Solution Review', 185), one('Ready for Commercial Review', 690), one('Approved', 780),
]

const jup = (label: string, basicAgent: number, basic: number, standard: number, enhanced: number): HRow =>
  ({ label, values: { basicAgent, basic, standard, enhanced } })
const JUPITER: HRow[] = [
  jup('Open', 187, 346, 148, 80),
  jup('Identified', 58, 421, 91, 156),
  jup('Qualified', 284, 30, 0, 0),
  jup('Proposal Submitted', 10, 124, 18, 58),
  jup('Orals', 126, 13, 12, 34),
  jup('Request To Propose', 155, 239, 97, 199),
  jup('Contacted', 71, 257, 112, 80),
  jup('Verbal Commit', 211, 32, 160, 14),
  jup('Closed Won', 269, 270, 49, 51),
]

const PIPELINE_SERIES: Series[] = [
  { key: 'active', label: 'Active', color: GREEN_5 },
  { key: 'admin', label: 'Admin Review', color: YELLOW },
  { key: 'closed', label: 'Closed', color: GRAY_9 },
]
const pg = (label: string, active: number, admin: number, closed: number): Group => ({ label, values: { active, admin, closed } })
const PIPELINE: Group[] = [
  pg('AI & Engineering', 390, 320, 310),
  pg('Enterprise Performance', 300, 253, 253),
  pg('Human Capital', 196, 160, 100),
  pg('Customer', 450, 390, 440),
  pg('Cyber', 350, 201, 300),
  pg('Regulatory Risks & Forensic', 197, 310, 400),
  pg('Finance Transformation', 300, 152, 250),
  pg('Strategy & Transactions', 400, 449, 449),
]
const MODES = ['Count', '% of portfolio'] as const

function OfferingSelect({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return <DrpSelect label={label} value={value} options={OFFERINGS} onChange={onChange} width={270} />
}

function SingleBarCard({ title, description, rows, color, height, selectLabel }: {
  title: string; description: string; rows: HRow[]; color: string; height: number; selectLabel: string
}) {
  const navigate = useNavigate()
  const [offering, setOffering] = useState(OFFERINGS[0])
  const data = useMemo(() => filterRows(rows, offering), [rows, offering])
  return (
    <DrpCard title={title} description={description} actions={<OfferingSelect label={selectLabel} value={offering} onChange={setOffering} />}>
      <HBarChart rows={data} series={[{ key: 'v', label: 'Pursuits', color }]} height={height} onRow={() => navigate('/wfo/pursuits')} />
    </DrpCard>
  )
}

function PipelineVolumeCard() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<(typeof MODES)[number]>('Count')
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [highlight, setHighlight] = useState<string | null>(null)
  return (
    <DrpCard title="Pipeline Volume by Portfolio" description="Pursuits by primary offering portfolio as of the current point in time"
      actions={<Segmented label="Pipeline volume measure" options={MODES} value={mode} onChange={setMode} />}>
      <GroupedColumns groups={PIPELINE} series={PIPELINE_SERIES} hidden={hidden} highlight={highlight}
        mode={mode === 'Count' ? 'count' : 'pct'} onBar={() => navigate('/wfo/pursuits')} />
      <ChartLegend series={PIPELINE_SERIES} hidden={hidden} onHover={setHighlight}
        onToggle={(k) => { setHidden((h) => toggled(h, k, PIPELINE_SERIES.length)); setHighlight(null) }} />
    </DrpCard>
  )
}

function JupiterStatusCard() {
  const navigate = useNavigate()
  const [offering, setOffering] = useState(OFFERINGS[0])
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [highlight, setHighlight] = useState<string | null>(null)
  const data = useMemo(() => filterRows(JUPITER, offering), [offering])
  return (
    <DrpCard title="Active Pursuits by Jupiter Status" description="Active pursuits by Jupiter status and support model as of the current point in time"
      actions={<OfferingSelect label="Jupiter status offering filter" value={offering} onChange={setOffering} />}>
      <HBarChart rows={data} series={SUPPORT_MODELS} hidden={hidden} highlight={highlight} height={344} onRow={() => navigate('/wfo/pursuits')} />
      <ChartLegend series={SUPPORT_MODELS} hidden={hidden} onHover={setHighlight}
        onToggle={(k) => { setHidden((h) => toggled(h, k, SUPPORT_MODELS.length)); setHighlight(null) }} />
    </DrpCard>
  )
}

export function StatsLower() {
  return (
    <div className="flex flex-col gap-4">
      <SingleBarCard title="Pursuits Pending Assignments" description="Pursuits awaiting an approved team, broken down by support model"
        rows={PENDING} color={GREEN_4} height={208} selectLabel="Pending assignments offering filter" />
      <PipelineVolumeCard />
      <SingleBarCard title="Pursuits by SH Statuses" description="Pursuits count by SH Status as of the current point in time"
        rows={SH_STATUSES} color={BLUE_3} height={264} selectLabel="SH statuses offering filter" />
      <JupiterStatusCard />
    </div>
  )
}
