import type { ReactNode } from 'react'
import type { Tone, ActionIcon } from '../data'
import {
  IconUserPlus, IconCheckCircle, IconSend, IconQuestion, IconUpload, IconWarningTriangle,
  IconEye, IconCalendar, IconInbox, IconSplit, IconDoubleLeft, IconDoubleRight, IconChevronLeft, IconChevronRight,
} from './Icons'

const toneClass: Record<Tone, string> = {
  gray: 'bg-outline-hover text-gray-10',
  blue: 'bg-blue-bg text-blue-a',
  green: 'bg-green-bg text-green-a',
  red: 'bg-[#FBE5E4] text-red',       // Figma status: Pending
  orange: 'bg-[#FDF1E0] text-orange', // Figma status: Rejected with Rework
}

/** Figma: "status" — uppercase 10px bold pill */
export function StatusTag({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={`inline-flex h-6 shrink-0 items-center whitespace-nowrap px-2 text-tiny font-bold uppercase ${toneClass[tone]}`}>{children}</span>
}

/** Figma: "tag" — neutral 12px semibold chip */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="inline-flex h-6 items-center bg-outline-hover px-2 text-caption font-semibold whitespace-nowrap">{children}</span>
}

const barColor = { green: 'bg-green-a', orange: 'bg-orange', red: 'bg-red', blue: 'bg-blue-a' }

/** Figma: "Progress" — 4px track, 12% black background */
export function Progress({ value, color }: { value: number; color: keyof typeof barColor }) {
  return (
    <div className="w-full pt-2" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="relative h-1 overflow-hidden rounded-sm bg-black/[.12]">
        <div className={`absolute inset-y-0 left-0 rounded-sm ${barColor[color]} transition-[width] duration-700 ease-out`} style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

const actionIcons: Record<ActionIcon, (p: { size?: number }) => JSX.Element> = {
  userPlus: IconUserPlus, check: IconCheckCircle, send: IconSend, question: IconQuestion, upload: IconUpload,
  warning: IconWarningTriangle, eye: IconEye, calendar: IconCalendar, inbox: IconInbox, split: IconSplit,
}

/** 32px tinted square holding a 24px icon (rows) */
export function RowIcon({ icon }: { icon: ActionIcon }) {
  const I = actionIcons[icon]
  return <span className="flex size-8 shrink-0 items-center justify-center bg-black/[.03]"><I size={24} /></span>
}

export function Panel({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel flex flex-col overflow-hidden ${className}`}>
      <header className="panel-header"><h2 className="flex-1 truncate">{title}</h2>{action}</header>
      {children}
    </section>
  )
}

/** Figma: "Pagination" — first / prev / page / next / last */
export function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const btn = 'flex h-6 items-center rounded-[2px] transition-colors hover:bg-outline-hover disabled:text-gray-6 disabled:hover:bg-transparent'
  return (
    <nav aria-label="Pagination" className="flex h-12 items-center gap-4 px-4 py-2">
      <button className={btn} disabled={page === 1} onClick={() => onChange(1)} aria-label="First page"><IconDoubleLeft /></button>
      <button className={btn} disabled={page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page"><IconChevronLeft /></button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button key={n} onClick={() => onChange(n)} aria-current={n === page ? 'page' : undefined}
          className={`h-6 w-6 rounded-[2px] text-btn font-semibold ${n === page ? 'bg-blue-a text-white' : 'hover:bg-outline-hover'}`}>{n}</button>
      ))}
      <button className={btn} disabled={page === pages} onClick={() => onChange(page + 1)} aria-label="Next page"><IconChevronRight /></button>
      <button className={btn} disabled={page === pages} onClick={() => onChange(pages)} aria-label="Last page"><IconDoubleRight /></button>
    </nav>
  )
}

/** Staggered entrance animation wrapper */
export function Appear({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return <div className={`animate-fade-up ${className}`} style={{ animationDelay: `${delay}ms` }}>{children}</div>
}
