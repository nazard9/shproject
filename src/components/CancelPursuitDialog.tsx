import { useEffect, useRef, useState } from 'react'
import { IconClose, IconWarningTriangle } from './Icons'
import { SelectField, inputCls } from '../pages/pursuits/shared'

/* Confirmation modal for "Cancel Pursuit" — same shell as the Figma "Export" modal (640px, 24px padding, divider header/footer). */

export const cancelReasons = ['Client cancelled the RFP', 'Lost to competitor', 'No-bid decision', 'Duplicate pursuit', 'Other'] as const

export function CancelPursuitDialog({ title, onClose, onConfirm }: {
  title: string
  onClose: () => void
  onConfirm: (o: { reason: string; comment: string }) => void
}) {
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const needsComment = reason === 'Other'
  const valid = !!reason && (!needsComment || comment.trim().length > 0)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    dialogRef.current?.querySelector<HTMLElement>('select')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && dialogRef.current) { // keep focus inside the dialog
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), select, textarea')
        const first = f[0], last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; prev?.focus() }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="cancel-title"
        className="flex max-h-full w-full max-w-[640px] animate-fade-up flex-col overflow-hidden rounded-[2px] bg-white shadow-[0_8px_16px_rgba(0,0,0,0.1)]">
        <header className="flex shrink-0 items-start gap-6 p-6 shadow-[inset_0_-1px_0_#EBEBEB]">
          <h2 id="cancel-title" className="flex-1 text-header font-semibold">Cancel Pursuit</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full transition-colors hover:bg-outline-hover"><IconClose /></button>
        </header>

        <form id="cancel-form" className="flex flex-col gap-6 overflow-y-auto p-6" noValidate
          onSubmit={(e) => { e.preventDefault(); if (valid) onConfirm({ reason, comment: comment.trim() }) }}>
          <div className="flex items-start gap-4 border border-red p-4">
            <span className="text-red"><IconWarningTriangle size={32} /></span>
            <p className="flex-1 py-1 text-body">
              <span className="font-semibold">{title}</span> will be cancelled. The pursuit team will be notified and it can no longer be sent to Deal Review.
            </p>
          </div>
          <SelectField id="cancel-reason" label="Reason" value={reason || 'Select a reason'}
            options={reason ? [...cancelReasons] : ['Select a reason', ...cancelReasons]}
            onChange={(v) => setReason(v === 'Select a reason' ? '' : v)} />
          <div className="flex flex-col gap-2">
            <label htmlFor="cancel-comment" className="flex gap-1 text-[14px] font-semibold leading-6">
              Comment {needsComment ? <span className="text-red" aria-hidden>*</span> : <span className="font-normal text-gray-10">(optional)</span>}
            </label>
            <textarea id="cancel-comment" value={comment} onChange={(e) => setComment(e.target.value)} required={needsComment}
              placeholder="Add details for the pursuit team" className={`${inputCls} h-24 resize-none py-[3px]`} />
          </div>
        </form>

        <footer className="flex shrink-0 justify-end gap-4 p-6 shadow-[inset_0_1px_0_#EBEBEB]">
          <button type="button" onClick={onClose}
            className="flex h-10 items-center rounded-[2px] border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-a hover:text-white">Keep Pursuit</button>
          <button type="submit" form="cancel-form" disabled={!valid}
            className="flex h-10 items-center rounded-[2px] bg-red px-4 text-btn-md font-semibold uppercase text-white transition-colors hover:bg-[#B52217] disabled:cursor-default disabled:bg-gray-6">Cancel Pursuit</button>
        </footer>
      </div>
    </div>
  )
}
