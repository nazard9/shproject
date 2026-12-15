import type { ReactNode } from 'react'
import externalIcon from '../../assets/account/external-link.svg'
import fileDocIcon from '../../assets/account/file-doc.svg'
import fileXlsIcon from '../../assets/account/file-xls.svg'
import targetIcon from '../../assets/account/target.svg'
import checklistIcon from '../../assets/account/checklist.svg'
import clipboardIcon from '../../assets/account/clipboard.svg'
import workflowIcon from '../../assets/account/workflow.svg'
import barDownIcon from '../../assets/account/bar-down.svg'
import type { TabProps } from './shared'

/* Figma 70:22686 "Deal Review Platform - Account" (RFP Summary tab). */

function SummaryCard({ icon, color, title, rotate, children }: { icon: string; color: string; title: string; rotate?: boolean; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded border border-gray-2 bg-white p-6">
      <div className="flex items-center gap-4">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ background: color }}>
          <img src={icon} width={24} height={24} alt="" className={rotate ? '-rotate-90' : ''} />
        </span>
        <h2 className="text-subtitle font-semibold text-[#212121]">{title}</h2>
      </div>
      <div className="text-body [&_li]:ml-[21px] [&_ol]:list-decimal [&_ul]:list-disc">{children}</div>
    </section>
  )
}

const files = [
  { name: 'RFP_file1.docx', icon: fileDocIcon },
  { name: 'RFP_file2.xls', icon: fileXlsIcon },
]

export function RfpSummary({ notify }: TabProps) {
  return (
    <div className="flex flex-col gap-6 pt-2">
      <div className="flex flex-wrap items-center gap-6">
        <a href="#" onClick={(e) => { e.preventDefault(); notify('info', 'Opens in GIA', 'The GIA record would open in a new tab.') }}
          className="flex items-center gap-1 text-body text-blue-a hover:underline">
          GIA link <img src={externalIcon} width={24} height={24} alt="(opens externally)" />
        </a>
        <div className="flex flex-wrap gap-4">
          {files.map((f) => (
            <button key={f.name} onClick={() => notify('success', 'Download started', f.name)} title={`Download ${f.name}`}
              className="flex items-center gap-1 rounded-sm bg-gray-bg py-2 pl-1 pr-2 text-body transition-colors hover:bg-outline-hover">
              <img src={f.icon} width={24} height={24} alt="" />{f.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SummaryCard icon={targetIcon} color="#009A44" title="Background & Objectives">
          <p>ExxonMobil seeks ADM service providers to support enterprise applications across three Business IT Organizations. Goals include establishing strategic partnerships, optimizing supplier ecosystem, driving transformational outcomes through DevSecOps, and achieving cost savings via automation. Primary focus on improving delivery quality, enabling scalable innovation, and establishing flexible outcome-based pricing while maintaining operational reliability.</p>
        </SummaryCard>
        <SummaryCard icon={checklistIcon} color="#F4706D" title="Scope of Services">
          <p>Comprehensive ADM services for custom applications, COTS, and SaaS platforms organized by business capabilities (Finance, HR, Supply Chain, Trading, Operations).</p>
          <p>Includes Run activities (incident management, maintenance, AIOps) and Change activities (enhancements, development, testing). Primary Service Providers manage persistent DevSecOps teams; Collaborative Providers handle major projects that transition back.</p>
        </SummaryCard>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <SummaryCard icon={clipboardIcon} color="#005587" title="Key Requirements/Expectations">
          <p>The selected Supplier will be expected to demonstrate strong product engineering maturity, a proven Agile delivery framework, and the ability to rapidly mobilize blended teams across onshore and nearshore locations.</p>
          <p>Key expectations include:</p>
          <ul>
            <li>Establishing a cross-functional team structure aligned to product lines</li>
            <li>Delivering measurable business outcomes within the first 90 days</li>
            <li>Enabling knowledge transfer and capability uplift within ATA and AZL teams</li>
            <li>Ensuring transparency through data-driven performance reporting and governance.</li>
          </ul>
        </SummaryCard>
        <SummaryCard icon={workflowIcon} color="#ED8B00" title="Proposal Instructions & Process" rotate>
          <p>Vendors are requested to submit a comprehensive proposal addressing the scope, delivery approach, governance model, and commercial structure. Proposals should also include:</p>
          <ul>
            <li>Detailed staffing plan and indicative team composition</li>
            <li>Proposed transition timeline and ramp-up approach</li>
            <li>Case studies of similar engagements</li>
            <li>Pricing model with flexibility for outcome-based elements.</li>
          </ul>
          <p>ATA will conduct a two-stage evaluation process:</p>
          <ol>
            <li><strong className="font-semibold">Written Submission Review</strong> – assessing alignment to technical and strategic objectives.</li>
            <li><strong className="font-semibold">Presentation &amp; Q&amp;A Session</strong> – allowing shortlisted vendors to demonstrate capabilities, tooling, and leadership approach.</li>
          </ol>
        </SummaryCard>
        <SummaryCard icon={barDownIcon} color="#0097A9" title="Notable Risks/Challenges">
          <p>Key challenges identified in the current landscape include fragmented delivery ownership, inconsistent Agile adoption across teams, and limited visibility into vendor performance metrics.</p>
          <p>Transitioning to a single accountable partner presents inherent risks related to:</p>
          <ul>
            <li>Knowledge retention and continuity across legacy teams</li>
            <li>Change management for existing internal and vendor resources</li>
            <li>Integration of multiple delivery models into a unified product framework.</li>
          </ul>
          <p>ATA expects bidders to proactively identify additional risks and propose mitigation strategies to ensure a seamless.</p>
        </SummaryCard>
      </div>
    </div>
  )
}
