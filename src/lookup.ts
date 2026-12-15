import { actions, board, ownerActions, ownerWaiting, waiting } from './data'
import { pursuits } from './pursuits'

/**
 * Every pursuit the prototype mentions anywhere (Pursuits list, My Work tasks for both roles,
 * Board cards), keyed by ID → display name. Lets Pursuit Details open any of them.
 */
const names = new Map<string, string>()
pursuits.forEach((p) => names.set(p.id, p.name))
;[...actions, ...ownerActions].forEach((a) => { if (!names.has(a.pursuitId)) names.set(a.pursuitId, a.context) })
;[...waiting, ...ownerWaiting].forEach((w) => { if (!names.has(w.pursuitId)) names.set(w.pursuitId, w.detail) })
board.forEach((col) => col.cards.forEach((c) => { if (!names.has(c.id)) names.set(c.id, `${c.client} — ${c.title}`) }))

export const pursuitName = (id: string) => names.get(id)
