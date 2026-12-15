import { useState } from 'react'
import { DrpSelect } from '../../drp/ui'
import { StatsLower } from './stats/StatsLower'
import { DonutBarsWidget } from './stats/upper/charts'
import { NewTeamAssignments, TopContributors } from './stats/upper/tables'
import {
  ALL_OFFERINGS, COUNT_SERIES, OFFERINGS, PERIODS, PERIOD_RANGE, ROLE_SERIES, pursuitsCount, siteVisits, type Period,
} from './stats/upper/data'

/* Figma 77:33852 — WFO Dashboard › Pursuit Statistics. This file renders section 77:33877
   (subheader with offering select + period segment control, then four widgets); the rest is StatsLower. */

/** Figma "segment control" (Middle / Text Grey): 32px segments, SB14-24, selected = black fill + white label. */
function PeriodControl({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  return (
    <div role="radiogroup" aria-label="Period" className="flex shrink-0">
      {PERIODS.map((p) => {
        const on = p === value
        return (
          <button key={p} type="button" role="radio" aria-checked={on} onClick={() => onChange(p)}
            className={`relative -ml-px flex h-8 items-center whitespace-nowrap border px-4 text-body font-semibold outline-none transition-colors first:ml-0 first:rounded-l-[2px] last:rounded-r-[2px] focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-blue-a ${on
              ? 'z-[1] border-black bg-black text-white'
              : 'border-gray-6 bg-white text-black hover:bg-gray-bg'}`}>
            {p}
          </button>
        )
      })}
    </div>
  )
}

export function PursuitStatistics() {
  const [period, setPeriod] = useState<Period>('Last 7 days')
  const [offering, setOffering] = useState(ALL_OFFERINGS)
  const count = pursuitsCount(period, offering)
  const roles = siteVisits(period, offering)
  const range = PERIOD_RANGE[period]

  return (
    <div className="flex flex-col gap-4">
      <section aria-labelledby="ps-title" className="flex min-w-0 flex-col rounded border border-gray-2 bg-white">
        <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-t border-b border-gray-2 bg-white px-6 py-2">
          <div className="flex min-w-0 items-baseline gap-3">
            <h2 id="ps-title" className="text-subtitle font-semibold">Pursuit Statistics</h2>
            <p aria-live="polite" className="truncate text-caption text-gray-10">
              {offering === ALL_OFFERINGS ? '' : `${offering} · `}{range}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <DrpSelect label="Market Offering Solutions" value={offering} options={OFFERINGS} onChange={setOffering} width={270} />
            <PeriodControl value={period} onChange={setPeriod} />
          </div>
        </div>
        <div className="flex flex-col gap-4 p-4">
          <DonutBarsWidget title="Pursuits Count" series={COUNT_SERIES} donut={count.donut} groups={count.groups}
            ticks={period === 'Last 7 days' ? [400, 300, 200, 100, 0] : undefined} />
          <NewTeamAssignments period={period} />
          <DonutBarsWidget title="Site Visit by Roles" series={ROLE_SERIES} donut={roles.donut} groups={roles.groups}
            ticks={period === 'Last 7 days' ? [20, 15, 10, 5, 0] : undefined} />
          <TopContributors offering={offering} allOfferings={ALL_OFFERINGS} />
        </div>
      </section>
      <StatsLower />
    </div>
  )
}
