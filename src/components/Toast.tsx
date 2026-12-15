import { useCallback, useEffect, useRef, useState } from 'react'
import { IconCheckCircle, IconClose } from './Icons'

/* Toast notifications — styled like the Figma "inline message" (white card, coloured border + icon). */

export type ToastKind = 'info' | 'success'
export type Toast = { id: number; kind: ToastKind; title: string; text?: string }

const AUTO_HIDE_MS = 5000

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)
  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const notify = useCallback((kind: ToastKind, title: string, text?: string) => {
    const id = nextId.current++
    // Ignore an exact duplicate that is already on screen (e.g. the same event reported twice)
    setToasts((t) => (t.some((x) => x.title === title && x.text === text) ? t : [...t, { id, kind, title, text }]))
  }, [])
  return { toasts, notify, dismiss }
}

function ToastItem({ t, onClose }: { t: Toast; onClose: () => void }) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => { const h = setTimeout(() => close.current(), AUTO_HIDE_MS); return () => clearTimeout(h) }, [])
  const success = t.kind === 'success'
  return (
    <div role="status" className={`pointer-events-auto flex w-[360px] max-w-full animate-fade-up items-start gap-3 border bg-white p-4 shadow-[0_8px_16px_rgba(0,0,0,0.1)] ${success ? 'border-green-a' : 'border-blue-a'}`}>
      <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ${success ? 'text-green-a' : 'text-blue-a'}`}>
        {success ? <IconCheckCircle /> : <svg width={24} height={24} viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="10" fill="currentColor" /><path d="M12 10.5v6M12 7.5v.01" stroke="white" strokeWidth="2" strokeLinecap="round" /></svg>}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-body font-semibold">{t.title}</p>
        {t.text && <p className="text-caption text-gray-10">{t.text}</p>}
      </div>
      <button onClick={onClose} aria-label="Dismiss notification" className="rounded-full text-gray-10 transition-colors hover:bg-outline-hover hover:text-black"><IconClose size={20} /></button>
    </div>
  )
}

/** Fixed stack in the top-right corner, below the header + title bar; announced to screen readers via role="status". */
export function Toasts({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id: number) => void }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 top-[120px] z-[70] flex flex-col items-end gap-2 pl-4">
      {toasts.map((t) => <ToastItem key={t.id} t={t} onClose={() => dismiss(t.id)} />)}
    </div>
  )
}
