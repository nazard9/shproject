import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarTable, ClearFilters, DrpCard, DrpSection, DrpSelect } from '../ui'
import clock from '../assets/clock.svg'

/* Figma 70:22198 — Leadership Dashboard › Pipeline Overview. Values are the ones shown in the design. */

const byStatus = [
  { label: 'Admin Review', value: 12 },
  { label: 'Solution Build in Progress', value: 9 },
  { label: 'Architect Review', value: 7 },
  { label: 'Peer Review', value: 5 },
  { label: 'Ready for Commercial Review', value: 22 },
  { label: 'Approved', value: 9 },
]
const bySize = [
  { label: '$1–5M', value: 235 },
  { label: '$5–25M', value: 267 },
  { label: '$25–100M', value: 289 },
  { label: '$100M+', value: 456 },
]
const upcoming = [
  ['Wed, Oct 4, 2025', '11:30 PM EST'],
  ['Thu, Oct 12, 2025', '11:30 PM EST'],
  ['Sun, Oct 13, 2025', '11:30 PM EST'],
  ['Mon, Oct 17, 2025', '11:30 PM EST'],
  ['Mon, Oct 18, 2025', '11:30 PM EST'],
]
const recent = [
  ['Wed, Sep 21, 2026', '10:30 PM EST'],
  ['Thu, Sep 22, 2026', '09:30 PM EST'],
  ['Sun, Sep 23, 2026', '11:00 PM EST'],
  ['Mon, Sep 24, 2026', '10:00 PM EST'],
  ['Mon, Sep 25, 2026', '10:00 PM EST'],
]

const AMOUNTS = ['Total Operate Amount', 'Total Contract Value', 'Annual Revenue']
const OFFERINGS = ['OP', 'All offerings', 'Cloud', 'Cyber', 'Enterprise Apps']

/** Figma "Upcoming meeting": #FAFAFA, 4px Accessible Blue left border, date SB12 + clock + time R12. */
function MeetingList({ items }: { items: string[][] }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map(([date, time]) => (
        <li key={date + time} className="flex flex-col gap-1 rounded border-l-4 border-blue-a bg-page py-2 pl-4 pr-2">
          <span className="text-caption font-semibold">{date}</span>
          <span className="flex items-center gap-1 text-caption"><img src={clock} width={16} height={16} alt="" />{time}</span>
        </li>
      ))}
    </ul>
  )
}

export function PipelineOverview() {
  const navigate = useNavigate()
  const [amount, setAmount] = useState(AMOUNTS[0])
  const [offering, setOffering] = useState(OFFERINGS[0])
  const dirty = amount !== AMOUNTS[0] || offering !== OFFERINGS[0]
  const openList = () => navigate('/drp/pursuits')

  return (
    <DrpSection title="Pipeline Overview" controls={<>
      <DrpSelect label="Amount" value={amount} options={AMOUNTS} onChange={setAmount} />
      <DrpSelect label="Offering" value={offering} options={OFFERINGS} onChange={setOffering} />
      <ClearFilters disabled={!dirty} onClick={() => { setAmount(AMOUNTS[0]); setOffering(OFFERINGS[0]) }} />
    </>}>
      <div className="grid gap-4 p-4 lg:grid-cols-2">
        <DrpCard title="Pursuits by Solution Hub Status" description="Breakdown of active pursuits by their current status in the Solution Hub deal pipeline.">
          <BarTable head={['Statuses', 'Number of Pursuits']} rows={byStatus} onRow={openList} />
        </DrpCard>
        <DrpCard title="Pending Approvals by Size Band" description="Pursuits that are in SH Status is Ready for Commercial Review and ready to be approved (All necessary data complete under pursuit details).">
          <BarTable head={['Range', 'Number of Pursuits']} rows={bySize} firstCol={189} onRow={openList} />
        </DrpCard>
        <DrpCard title="Upcoming Review Meetings" description="Shows the next scheduled review meetings for active pursuits.">
          <MeetingList items={upcoming} />
        </DrpCard>
        <DrpCard title="Most Recent Review Meetings" description="Shows the latest completed or scheduled review meetings.">
          <MeetingList items={recent} />
        </DrpCard>
      </div>
    </DrpSection>
  )
}
