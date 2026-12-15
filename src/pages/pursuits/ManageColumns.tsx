import { useEffect, useRef, useState } from 'react'
import { IconClose, IconDrag } from '../../components/Icons'
import { btnOutline, btnPrimary } from './shared'

/* Figma: "Pursuits - Manage Columns" side panel (53:5163) — 320px, reorder by drag, show/hide, Reset to default / Apply. */

export type ColumnState = { order: string[]; visible: string[] }

export function ManageColumns({ labels, value, defaults, onApply, onClose }: {
  labels: Record<string, string>; value: ColumnState; defaults: ColumnState
  onApply: (v: ColumnState) => void; onClose: () => void
}) {
  const [order, setOrder] = useState(value.order)
  const [visible, setVisible] = useState(new Set(value.visible))
  const [dragKey, setDragKey] = useState<string | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const move = (key: string, to: number) => setOrder((o) => {
    const from = o.indexOf(key)
    if (from < 0 || to < 0 || to >= o.length || from === to) return o
    const next = [...o]; next.splice(from, 1); next.splice(to, 0, key); return next
  })
  const flip = (k: string) => setVisible((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })

  return (
    <aside aria-label="Manage Columns"
      className="fixed bottom-0 right-0 top-[104px] z-40 flex w-full max-w-[320px] shrink-0 animate-slide-in flex-col border-l border-gray-2 bg-white shadow-flyout md:sticky md:bottom-auto md:z-20 md:h-[calc(100vh-104px)] md:w-[320px] md:self-start md:shadow-none">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-gray-2 p-4">
        <h2 className="flex-1 text-[16px] leading-6">Manage Columns</h2>
        <button ref={closeRef} onClick={onClose} aria-label="Close Manage Columns" className="rounded-full transition-colors hover:bg-outline-hover"><IconClose /></button>
      </header>

      <ul className="flex-1 overflow-y-auto" aria-describedby="mc-hint">
        <li id="mc-hint" className="sr-only">Drag the handle or use arrow keys on it to reorder columns.</li>
        {order.map((k, i) => (
          <li key={k} draggable onDragStart={() => setDragKey(k)} onDragEnd={() => setDragKey(null)}
            onDragOver={(e) => { e.preventDefault(); if (dragKey && dragKey !== k) move(dragKey, i) }}
            className={`flex items-center gap-4 bg-white px-4 py-3 transition-colors ${dragKey === k ? 'bg-blue-bg opacity-70' : 'hover:bg-gray-bg'}`}>
            <button aria-label={`Move ${labels[k]} (position ${i + 1} of ${order.length})`}
              onKeyDown={(e) => {
                if (e.key === 'ArrowUp') { e.preventDefault(); move(k, i - 1) }
                if (e.key === 'ArrowDown') { e.preventDefault(); move(k, i + 1) }
              }}
              className="flex cursor-grab text-gray-9 outline-none focus-visible:ring-2 focus-visible:ring-blue-a active:cursor-grabbing">
              <IconDrag />
            </button>
            <label className="flex flex-1 cursor-pointer items-center gap-2 text-body">
              <input type="checkbox" className="size-4 cursor-pointer accent-blue-a" checked={visible.has(k)} onChange={() => flip(k)} />
              {labels[k]}
            </label>
          </li>
        ))}
      </ul>

      <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-gray-2 p-4">
        <button className={btnOutline} onClick={() => { setOrder(defaults.order); setVisible(new Set(defaults.visible)) }}>Reset to default</button>
        <button className={btnPrimary} disabled={visible.size === 0}
          onClick={() => onApply({ order, visible: order.filter((k) => visible.has(k)) })}>Apply</button>
      </footer>
    </aside>
  )
}
