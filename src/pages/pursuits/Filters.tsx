import { useCallback, useState, type ReactNode } from 'react'
import { IconCalendar, IconChevronDown, IconClose, IconPlus } from '../../components/Icons'
import { useDismiss } from './shared'

/* Figma: "Pursuits - Filters" toolbar (53:5102) — filter chips, "+" to add more, "Clear all". */

export type MultiFilter = { key: string; label: string; options: string[]; values: string[]; removable?: boolean }
export type DateFilter = { from: string; to: string }

const chipBase = 'flex h-8 shrink-0 items-center border bg-white pl-3 text-body transition-colors'

function ChipShell({ label, active, count, icon, open, onToggle, onClear, children }: {
  label: string; active: boolean; count?: number; icon: 'chevron' | 'calendar'; open: boolean
  onToggle: () => void; onClear: () => void; children: ReactNode
}) {
  const ref = useDismiss(open, useCallback(() => open && onToggle(), [open, onToggle]))
  return (
    <div ref={ref} className="relative">
      <div className={`${chipBase} ${active || open ? 'border-blue-a' : 'border-gray-6 hover:border-gray-10'}`}>
        <button onClick={onToggle} aria-expanded={open} aria-haspopup="dialog" className="flex h-full items-center gap-1 outline-none">
          <span className="whitespace-nowrap">{label}</span>
          {active && count !== undefined && (
            <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-[2px] bg-blue-pressed px-1 text-caption font-semibold">{count}</span>
          )}
          {!active && (
            <span className="flex size-8 items-center justify-center">
              {icon === 'calendar' ? <IconCalendar /> : <IconChevronDown className={`transition-transform ${open ? 'rotate-180' : ''}`} />}
            </span>
          )}
        </button>
        {active && (
          <button onClick={onClear} aria-label={`Clear ${label} filter`} className="flex size-8 items-center justify-center text-gray-10 hover:text-black">
            <IconClose size={20} />
          </button>
        )}
      </div>
      {open && (
        <div role="dialog" aria-label={`${label} filter`} className="absolute left-0 top-9 z-30 min-w-[220px] rounded-[2px] border border-gray-2 bg-white py-2 shadow-flyout">
          {children}
        </div>
      )}
    </div>
  )
}

function MultiChip({ f, onChange, onRemove }: { f: MultiFilter; onChange: (values: string[]) => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false)
  const toggle = useCallback(() => setOpen((o) => !o), [])
  const flip = (v: string) => onChange(f.values.includes(v) ? f.values.filter((x) => x !== v) : [...f.values, v])
  return (
    <ChipShell label={f.label} active={f.values.length > 0} count={f.values.length} icon="chevron" open={open} onToggle={toggle}
      onClear={() => (f.removable ? onRemove() : onChange([]))}>
      <ul className="max-h-64 overflow-y-auto">
        {f.options.map((o) => (
          <li key={o}>
            <label className="flex cursor-pointer items-center gap-2 whitespace-nowrap px-4 py-1 text-body hover:bg-gray-bg">
              <input type="checkbox" className="size-4 accent-blue-a" checked={f.values.includes(o)} onChange={() => flip(o)} />
              {o}
            </label>
          </li>
        ))}
      </ul>
      {f.removable && (
        <button onClick={onRemove} className="mt-1 w-full border-t border-gray-2 px-4 pt-2 text-left text-caption font-semibold text-blue-a hover:underline">Remove filter</button>
      )}
    </ChipShell>
  )
}

function DateChip({ label, value, onChange }: { label: string; value: DateFilter; onChange: (v: DateFilter) => void }) {
  const [open, setOpen] = useState(false)
  const toggle = useCallback(() => setOpen((o) => !o), [])
  const active = !!(value.from || value.to)
  const n = Number(!!value.from) + Number(!!value.to)
  return (
    <ChipShell label={label} active={active} count={n} icon="calendar" open={open} onToggle={toggle} onClear={() => onChange({ from: '', to: '' })}>
      <div className="flex flex-col gap-3 px-4 py-2">
        {(['from', 'to'] as const).map((k) => (
          <label key={k} className="flex flex-col gap-1 text-caption font-semibold">
            {k === 'from' ? 'From' : 'To'}
            <input type="date" value={value[k]} onChange={(e) => onChange({ ...value, [k]: e.target.value })}
              className="h-8 border border-gray-6 px-2 text-body font-normal outline-none focus:border-blue-a" />
          </label>
        ))}
      </div>
    </ChipShell>
  )
}

export function FiltersBar({ multi, date, extraOptions, onMulti, onDate, onAdd, onRemove, onClearAll }: {
  multi: MultiFilter[]; date: DateFilter; extraOptions: { key: string; label: string }[]
  onMulti: (key: string, values: string[]) => void; onDate: (v: DateFilter) => void
  onAdd: (key: string) => void; onRemove: (key: string) => void; onClearAll: () => void
}) {
  const [addOpen, setAddOpen] = useState(false)
  const addRef = useDismiss(addOpen, useCallback(() => setAddOpen(false), []))
  const anyActive = multi.some((f) => f.values.length) || !!(date.from || date.to) || multi.some((f) => f.removable)

  return (
    <div className="flex items-start gap-4 border-b border-gray-2 px-4 py-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {multi.slice(0, 3).map((f) => <MultiChip key={f.key} f={f} onChange={(v) => onMulti(f.key, v)} onRemove={() => onRemove(f.key)} />)}
        <DateChip label="Expected Close Date" value={date} onChange={onDate} />
        {multi.slice(3).map((f) => <MultiChip key={f.key} f={f} onChange={(v) => onMulti(f.key, v)} onRemove={() => onRemove(f.key)} />)}
        {extraOptions.length > 0 && (
          <div ref={addRef} className="relative">
            <button onClick={() => setAddOpen((o) => !o)} aria-label="Add filter" aria-expanded={addOpen}
              className="flex size-8 items-center justify-center rounded-[2px] transition-colors hover:bg-outline-hover">
              <IconPlus />
            </button>
            {addOpen && (
              <ul role="menu" className="absolute left-0 top-9 z-30 min-w-[200px] rounded-[2px] border border-gray-2 bg-white py-2 shadow-flyout">
                {extraOptions.map((o) => (
                  <li key={o.key}>
                    <button role="menuitem" onClick={() => { onAdd(o.key); setAddOpen(false) }} className="w-full px-4 py-1 text-left text-body hover:bg-gray-bg">{o.label}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      <button onClick={onClearAll} disabled={!anyActive}
        className="flex h-8 shrink-0 items-center rounded-[2px] px-4 text-body font-semibold text-blue-a transition-colors hover:bg-outline-hover disabled:cursor-default disabled:bg-transparent disabled:text-gray-6">
        Clear all
      </button>
    </div>
  )
}
