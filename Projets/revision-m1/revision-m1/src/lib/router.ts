/**
 * Routeur minimal.
 * Les pages « stables » (accueil, matière, leçon, réglages) sont reflétées dans l'URL (#/...)
 * pour pouvoir être mises en favori ; les sessions (quiz, cartes) vivent seulement en mémoire.
 */
import { useSyncExternalStore } from 'react'
import type { Flashcard, Question } from './types'

export type SubjectTab = 'chapitres' | 'entrainement' | 'cartes' | 'examen' | 'exercices' | 'pratique' | 'erreurs'

export interface QuizSession {
  title: string
  subjectId?: string
  mode: 'train' | 'exam'
  /** liste fixe de questions... */
  questions?: Question[]
  /** ...ou générateurs pour une série illimitée */
  generatorIds?: string[]
  durationMin?: number
}

export interface CardSession {
  title: string
  subjectId?: string
  cards: Flashcard[]
}

export type Route =
  | { name: 'home' }
  | { name: 'subject'; id: string; tab: SubjectTab }
  | { name: 'lesson'; subjectId: string; chapterId: string }
  | { name: 'settings' }
  | { name: 'fiche'; subjectId: string }
  | { name: 'glossary'; term?: string }
  | { name: 'quiz'; session: QuizSession; key: number }
  | { name: 'cards'; session: CardSession; key: number }

const TABS: SubjectTab[] = ['chapitres', 'entrainement', 'cartes', 'examen', 'exercices', 'pratique', 'erreurs']

function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  if (parts[0] === 'reglages') return { name: 'settings' }
  if (parts[0] === 'fiche' && parts[1]) return { name: 'fiche', subjectId: parts[1] }
  if (parts[0] === 'glossaire') return { name: 'glossary', ...(parts[1] ? { term: parts[1] } : {}) }
  if (parts[0] === 'matiere' && parts[1]) {
    if (parts[2] === 'lecon' && parts[3]) return { name: 'lesson', subjectId: parts[1], chapterId: parts[3] }
    const tab = TABS.includes(parts[2] as SubjectTab) ? (parts[2] as SubjectTab) : 'chapitres'
    return { name: 'subject', id: parts[1], tab }
  }
  return { name: 'home' }
}

function toHash(r: Route): string | null {
  switch (r.name) {
    case 'home': return '#/'
    case 'settings': return '#/reglages'
    case 'fiche': return `#/fiche/${r.subjectId}`
    case 'glossary': return r.term ? `#/glossaire/${encodeURIComponent(r.term)}` : '#/glossaire'
    case 'subject': return `#/matiere/${r.id}/${r.tab}`
    case 'lesson': return `#/matiere/${r.subjectId}/lecon/${r.chapterId}`
    default: return null // sessions : pas d'URL
  }
}

let current: Route = (() => {
  try {
    return parseHash(window.location.hash)
  } catch {
    return { name: 'home' }
  }
})()
const listeners = new Set<() => void>()

function emit() {
  listeners.forEach((l) => l())
}

export function navigate(route: Route) {
  current = route
  const hash = toHash(route)
  try {
    if (hash && window.location.hash !== hash) window.history.pushState(null, '', hash)
  } catch {
    /* certains cadres (aperçu) interdisent la modification de l'URL : sans importance */
  }
  window.scrollTo({ top: 0 })
  emit()
}

/** Raccourcis pratiques */
let sessionKey = 0
export const startQuiz = (session: QuizSession) => navigate({ name: 'quiz', session, key: ++sessionKey })
export const startCards = (session: CardSession) => navigate({ name: 'cards', session, key: ++sessionKey })

window.addEventListener('popstate', () => {
  current = parseHash(window.location.hash)
  emit()
})

export function useRoute(): Route {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
  )
}
