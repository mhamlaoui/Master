/**
 * Répétition espacée des flashcards (système de Leitner à 6 boîtes).
 * Plus une carte est connue, plus elle monte de boîte et plus on l'espace.
 */
import type { CardState } from './store'

export type Rating = 1 | 2 | 3 | 4 // 1 = à revoir, 2 = difficile, 3 = bien, 4 = facile

const DAY = 24 * 60 * 60 * 1000
/** Intervalle (en jours) associé à chaque boîte */
const INTERVALS = [0, 1, 2, 4, 8, 16, 32]

export const RATING_LABELS: Record<Rating, string> = {
  1: 'À revoir',
  2: 'Difficile',
  3: 'Bien',
  4: 'Facile',
}

export function nextCardState(prev: CardState | undefined, rating: Rating, now = Date.now()): CardState {
  const box = prev?.box ?? 0
  let newBox: number
  let delay: number

  switch (rating) {
    case 1: // oubliée : retour en boîte 1, on la revoit dans 10 minutes
      newBox = 1
      delay = 10 * 60 * 1000
      break
    case 2: // laborieuse : on reste dans la même boîte, intervalle réduit de moitié
      newBox = Math.max(1, box)
      delay = (INTERVALS[newBox] * DAY) / 2
      break
    case 3:
      newBox = Math.min(box + 1, 6)
      delay = INTERVALS[newBox] * DAY
      break
    case 4: // évidente : on saute une boîte
      newBox = Math.min(box + 2, 6)
      delay = INTERVALS[newBox] * DAY * 1.3
      break
  }

  return { box: newBox, due: now + delay, last: now, n: (prev?.n ?? 0) + 1 }
}

/** Texte lisible pour « prochaine révision dans... » */
export function formatDelay(ms: number): string {
  if (ms < 60 * 60 * 1000) return `${Math.max(1, Math.round(ms / 60000))} min`
  if (ms < DAY) return `${Math.round(ms / 3600000)} h`
  return `${Math.round(ms / DAY)} j`
}

export const previewDelay = (prev: CardState | undefined, rating: Rating) =>
  formatDelay(nextCardState(prev, rating, 0).due)
