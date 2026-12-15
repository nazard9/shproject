import { useState } from 'react'
import { StatusTag } from '../../../components/ui'
import type { Tone } from '../../../data'
import { Caret, type TabProps } from './shared'

/* Figma 70:22781 "Deal Review Platform - Account" (Approvers tab). */

type Status = 'Approved' | 'Pending' | 'Rejected with Rework' | 'Approved by Proxy'
const tone: Record<Status, Tone> = { Approved: 'green', Pending: 'red', 'Rejected with Rework': 'orange', 'Approved by Proxy': 'green' }

const approvers: { fn: string; name: string; email: string; status: Status }[] = [
  { fn: 'Industry Leader', name: 'Priya Menon', email: 'pmenon@solutionhub.com', status: 'Approved' },
  { fn: 'OP', name: 'Angela Cruz', email: 'ancruz@solutionhub.com', status: 'Pending' },
  { fn: 'Head of Operate', name: 'Srivats Srinivasan', email: 'srisrinivaasan@solutionhub.com', status: 'Approved' },
  { fn: 'OGC', name: 'Laura Chen', email: 'lauchen@solutionhub.com', status: 'Pending' },
  { fn: 'QRM', name: 'Michael Patel', email: 'mipatel@solutionhub.com', status: 'Pending' },
  { fn: 'Talent', name: 'Jasmine Roberts', email: 'jaroberts@solutionhub.com', status: 'Rejected with Rework' },
  { fn: 'EPM/ICN Team', name: 'Daniel Hughes', email: 'dahughes@solutionhub.com', status: 'Approved by Proxy' },
]

export function Approvers({ notify }: TabProps) {
  const [open, setOpen] = useState(true)
  return (
    <section className="overflow-hidden rounded-sm border border-gray-2 bg-white lg:mt-2">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="approvers-table"
        className="flex h-10 w-full items-center gap-1 pl-2 pr-4 text-left text-body font-semibold shadow-[inset_0_-1px_0_#D0D0CE] transition-colors hover:bg-gray-bg">
        <Caret open={open} />Approvers
      </button>
      {open && (
        <div id="approvers-table" className="overflow-x-auto">
          <table className="w-full min-w-[760px] table-fixed text-left text-body">
            <thead>
              <tr className="h-10 shadow-[inset_0_-1px_0_#D0D0CE]">
                {['Function', 'Contact Name', 'Contact Email', 'Approval Status'].map((h) => (
                  <th key={h} scope="col" className="px-4 text-caption font-semibold text-gray-9">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {approvers.map((a) => (
                <tr key={a.email} tabIndex={0} onClick={() => notify('info', `${a.name} · ${a.fn}`, `Approval status: ${a.status}`)}
                  onKeyDown={(e) => { if (e.key === 'Enter') notify('info', `${a.name} · ${a.fn}`, `Approval status: ${a.status}`) }}
                  className="h-12 cursor-pointer border-b border-gray-2 outline-none transition-colors last:border-b-0 hover:bg-gray-bg focus-visible:bg-blue-bg">
                  <td className="truncate px-4">{a.fn}</td>
                  <td className="truncate px-4">{a.name}</td>
                  <td className="truncate px-4">
                    <a href={`mailto:${a.email}`} onClick={(e) => e.stopPropagation()} className="hover:text-blue-a hover:underline">{a.email}</a>
                  </td>
                  <td className="px-4"><StatusTag tone={tone[a.status]}>{a.status}</StatusTag></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
