/**
 * Thème clair (« cahier ») / sombre (« tableau noir »).
 * Préférence : système, clair ou sombre. En mode système on suit aussi
 * l'attribut data-theme posé par l'hôte quand la page est intégrée.
 */
import { useEffect, useSyncExternalStore } from 'react'

export type ThemePref = 'system' | 'light' | 'dark'
const KEY = 'revision-m1:theme'

let pref: ThemePref = (() => {
  try {
    return (localStorage.getItem(KEY) as ThemePref) || 'system'
  } catch {
    return 'system'
  }
})()
const listeners = new Set<() => void>()

export function setThemePref(p: ThemePref) {
  pref = p
  try {
    localStorage.setItem(KEY, p)
  } catch {
    /* rien de grave */
  }
  listeners.forEach((l) => l())
}

export const useThemePref = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => pref,
  )

function resolveDark(p: ThemePref): boolean {
  if (p !== 'system') return p === 'dark'
  const hostTheme = document.documentElement.getAttribute('data-theme')
  if (hostTheme === 'dark' || hostTheme === 'light') return hostTheme === 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

/** À appeler une fois dans l'App : applique la classe .dark sur <html> */
export function useApplyTheme() {
  const p = useThemePref()
  useEffect(() => {
    const apply = () => document.documentElement.classList.toggle('dark', resolveDark(p))
    apply()
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', apply)
    const observer = new MutationObserver(apply)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => {
      media.removeEventListener('change', apply)
      observer.disconnect()
    }
  }, [p])
}
