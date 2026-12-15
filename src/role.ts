import { useSyncExternalStore } from 'react'

/** Current user role (Figma: "Role selection", 53:6255). Shared across pages and remembered in this browser. */
export const roles = ['Solution Architect', 'Pursuit Owner'] as const
export type Role = (typeof roles)[number]

const KEY = 'solution-hub-role'
const read = (): Role => {
  try { const v = localStorage.getItem(KEY); return (roles as readonly string[]).includes(v ?? '') ? (v as Role) : roles[0] } catch { return roles[0] }
}
let current: Role = read()
const listeners = new Set<() => void>()

export function setRole(r: Role) {
  current = r
  try { localStorage.setItem(KEY, r) } catch { /* storage unavailable (e.g. sandboxed preview) */ }
  listeners.forEach((l) => l())
}

export function useRole(): [Role, (r: Role) => void] {
  const role = useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => current)
  return [role, setRole]
}
