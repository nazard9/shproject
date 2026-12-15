import { useEffect, useRef, useState } from 'react'
import { IconClose, IconInfo32 } from '../../components/Icons'
import { SelectField, inputCls } from './shared'

/* Figma: "Export" modal (53:5069) — 640px, info message, File Type / Delivery Type / Email Address. */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function ExportDialog({ rowCount, onClose, onExport }: {
  rowCount: number
  onClose: () => void
  onExport: (o: { fileType: string; delivery: string; email: string }) => void
}) {
  const [fileType, setFileType] = useState('Excel')
  const [delivery, setDelivery] = useState('Email')
  const [email, setEmail] = useState('')
  const [touched, setTouched] = useState(false)
  const dialogRef = useRef<HTMLDivElement>(null)

  const needsEmail = delivery === 'Email'
  const emailOk = EMAIL.test(email.trim())
  const valid = !needsEmail || emailOk

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    dialogRef.current?.querySelector<HTMLElement>('select')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && dialogRef.current) { // keep focus inside the dialog
        const f = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), select, input')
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
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="export-title"
        className="flex max-h-full w-full max-w-[640px] animate-fade-up flex-col overflow-hidden rounded-[2px] bg-white shadow-[0_8px_16px_rgba(0,0,0,0.1)]">
        <header className="flex shrink-0 items-start gap-6 p-6 shadow-[inset_0_-1px_0_#EBEBEB]">
          <h2 id="export-title" className="flex-1 text-header font-semibold">Export</h2>
          <button onClick={onClose} aria-label="Close" className="rounded-full transition-colors hover:bg-outline-hover"><IconClose /></button>
        </header>

        <form id="export-form" className="flex flex-col gap-6 overflow-y-auto p-6" noValidate
          onSubmit={(e) => { e.preventDefault(); setTouched(true); if (valid) onExport({ fileType, delivery, email: email.trim() }) }}>
          <div className="flex items-start gap-4 border border-blue-a p-4">
            <IconInfo32 />
            <p className="flex-1 py-1 text-body">
              The export you requested contains {rowCount.toLocaleString('en-US')} rows which may take a long time to return. It is recommended that you select Email as the delivery instead of waiting.
            </p>
          </div>
          <SelectField id="export-type" label="File Type" value={fileType} options={['Excel', 'CSV']} onChange={setFileType} />
          <SelectField id="export-delivery" label="Delivery Type" value={delivery} options={['Email', 'Download']} onChange={setDelivery} />
          {needsEmail && (
            <div className="flex flex-col gap-2">
              <label htmlFor="export-email" className="flex gap-1 text-[14px] font-semibold leading-6">Email Address <span className="text-red" aria-hidden>*</span></label>
              <input id="export-email" type="email" required aria-required value={email} placeholder="email@email.com"
                onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)}
                aria-invalid={touched && !emailOk} aria-describedby={touched && !emailOk ? 'export-email-err' : undefined}
                className={`${inputCls} ${touched && !emailOk ? 'border-red focus:border-red' : ''}`} />
              {touched && !emailOk && <p id="export-email-err" className="text-caption text-red">Enter a valid email address.</p>}
            </div>
          )}
        </form>

        <footer className="flex shrink-0 justify-end gap-4 p-6 shadow-[inset_0_1px_0_#EBEBEB]">
          <button type="button" onClick={onClose}
            className="flex h-10 items-center rounded-[2px] border border-blue-a px-4 text-btn-md font-semibold uppercase text-blue-a transition-colors hover:bg-blue-a hover:text-white">Cancel</button>
          <button type="submit" form="export-form" disabled={!valid}
            className="flex h-10 items-center rounded-[2px] bg-blue-a px-4 text-btn-md font-semibold uppercase text-white transition-colors hover:bg-[#006a96] disabled:cursor-default disabled:bg-gray-6">Export</button>
        </footer>
      </div>
    </div>
  )
}
