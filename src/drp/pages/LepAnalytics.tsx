import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClearFilters, DrpCard, DrpSection, DrpSelect } from '../ui'

/* Figma 70:25022 — Leadership Dashboard › Opportunity LEP Analytics. Values are the ones shown in the design. */

const AMOUNTS = ['Total Operate Amount', 'Total Contract Value', 'Annual Revenue']
const OFFERINGS = ['OP', 'All offerings', 'Cloud', 'Cyber', 'Enterprise Apps']

type LepRow = { lep: string; activeN: number; activeTov: string; allN: number; allTov: string; approval: string; cycle: number }
const rows: LepRow[] = [
  { lep: 'Richard Novak', activeN: 14, activeTov: '$42.6M', allN: 34, allTov: '$47.8M', approval: '82%', cycle: 12 },
  { lep: 'Lee Chen', activeN: 11, activeTov: '$43.2M', allN: 6, allTov: '$44.2M', approval: '90%', cycle: 23 },
  { lep: 'Martha Duarte', activeN: 9, activeTov: '$52.6M', allN: 3, allTov: '$62.8M', approval: '82%', cycle: 14 },
  { lep: 'Peter Singh', activeN: 8, activeTov: '$42.6M', allN: 6, allTov: '$42.7M', approval: '86%', cycle: 4 },
  { lep: 'John Ferraro', activeN: 7, activeTov: '$22.5M', allN: 2, allTov: '$22.5M', approval: '45%', cycle: 24 },
  { lep: 'Ken Osei', activeN: 8, activeTov: '$42.8M', allN: 6, allTov: '$42.8M', approval: '82%', cycle: 12 },
  { lep: 'John Ferraro', activeN: 3, activeTov: '$42.6M', allN: 23, allTov: '$43.6M', approval: '79%', cycle: 16 },
  { lep: 'Peter Singh', activeN: 34, activeTov: '$12.6M', allN: 14, allTov: '$42.8M', approval: '81%', cycle: 12 },
  { lep: 'Ronald Novak', activeN: 12, activeTov: '$43.6M', allN: 12, allTov: '$53.9M', approval: '82%', cycle: 13 },
  { lep: 'John Ferraro', activeN: 8, activeTov: '$32.4M', allN: 6, allTov: '$42.8M', approval: '76%', cycle: 21 },
]

const th = 'whitespace-nowrap px-4 text-caption font-semibold text-gray-9'
const td = 'border-r border-gray-2 px-4 text-body last:border-r-0'

export function LepAnalytics() {
  const navigate = useNavigate()
  const [amount, setAmount] = useState(AMOUNTS[0])
  const [offering, setOffering] = useState(OFFERINGS[0])
  const dirty = amount !== AMOUNTS[0] || offering !== OFFERINGS[0]

  return (
    <DrpSection title="Opportunity LEP Analytics" controls={<>
      <DrpSelect label="Amount" value={amount} options={AMOUNTS} onChange={setAmount} />
      <DrpSelect label="Offering" value={offering} options={OFFERINGS} onChange={setOffering} />
      <ClearFilters disabled={!dirty} onClick={() => { setAmount(AMOUNTS[0]); setOffering(OFFERINGS[0]) }} />
    </>}>
      <div className="p-4">
        <DrpCard title="Pursuits by Opportunity LEP" description="This chart provides high level stats on each opportunity owner's current and historical pursuit history.">
          <div className="flex flex-col gap-4">
            <div className="overflow-x-auto border border-gray-2">
              <table className="w-full min-w-[864px] table-fixed border-collapse text-left">
                <colgroup>
                  <col className="w-[160px] xl:w-[200px]" />
                  <col className="w-[96px] xl:w-[120px]" /><col className="w-[96px] xl:w-[120px]" />
                  <col className="w-[96px] xl:w-[120px]" /><col className="w-[96px] xl:w-[120px]" />
                  <col /><col />
                </colgroup>
                <thead>
                  <tr className="h-5">
                    <th scope="col" rowSpan={2} className={`${th} border-b border-gray-2`}>LEP</th>
                    <th scope="colgroup" colSpan={2} className={`${th} border-x border-b border-gray-2 text-center`}>Active Pursuits</th>
                    <th scope="colgroup" colSpan={2} className={`${th} border-x border-b border-gray-2 text-center`}>All Pursuits</th>
                    <th scope="col" rowSpan={2} className={`${th} border-x border-b border-gray-2`}>Pursuit Approval Rate¹</th>
                    <th scope="col" rowSpan={2} className={`${th} border-b border-gray-2`}>Average Cycle Time²</th>
                  </tr>
                  <tr className="h-5 border-b border-gray-2">
                    {['#', 'TOV', '#', 'TOV'].map((h, i) => (
                      <th key={i} scope="col" className={`${th} border-x border-gray-2 text-center`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} onClick={() => navigate('/drp/pursuits')}
                      className="h-10 cursor-pointer border-b border-gray-2 bg-white last:border-b-0 hover:bg-gray-bg">
                      <th scope="row" className={`${td} truncate font-normal`}>{r.lep}</th>
                      <td className={`${td} tabular-nums`}>{r.activeN}</td>
                      <td className={`${td} tabular-nums`}>{r.activeTov}</td>
                      <td className={`${td} tabular-nums`}>{r.allN}</td>
                      <td className={`${td} tabular-nums`}>{r.allTov}</td>
                      <td className={`${td} tabular-nums`}>{r.approval}</td>
                      <td className={`${td} tabular-nums`}>{r.cycle}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="flex flex-col gap-1 text-caption text-gray-10">
              <div className="flex gap-1"><dt>¹</dt><dd>% of pursuits that terminate in an approved status in Deal Review.</dd></div>
              <div className="flex gap-1"><dt>²</dt><dd>Average number of days this opportunity owner's pursuits take to traverse all stages of Solution Hub and Deal Review.</dd></div>
            </dl>
          </div>
        </DrpCard>
      </div>
    </DrpSection>
  )
}
