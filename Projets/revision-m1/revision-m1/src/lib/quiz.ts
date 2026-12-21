/**
 * Logique des quiz : sélection des questions, correction automatique.
 */
import type { InputQuestion, McqQuestion, Question, QuestionType } from './types'
import type { Progress } from './store'
import { questionScore } from './content'
import { shuffle, weightedSample } from './random'

/** Réponse donnée par l'étudiant, selon le type de question */
export type UserAnswer =
  | { type: 'mcq'; selected: number[] }
  | { type: 'tf'; value: boolean }
  | { type: 'input'; text: string }
  | { type: 'open'; text: string; selfScore?: number }

/* ---------- Correction ---------- */

/** Normalise une réponse texte : minuscules, sans accents, sans espaces superflus */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[\s_]+/g, '')
    .replace(/[«»"'`’.;:!?]/g, '')
    .replace(/,$/, '')
}

/** Lit un nombre tapé à la française ou en hexadécimal / binaire */
function parseNumber(s: string): number | null {
  const t = s.trim().replace(/\s/g, '').replace(',', '.').toLowerCase()
  if (/^0x[0-9a-f]+$/.test(t)) return parseInt(t, 16)
  if (/^0b[01]+$/.test(t)) return parseInt(t.slice(2), 2)
  const n = Number(t)
  return t !== '' && Number.isFinite(n) ? n : null
}

function gradeInput(q: InputQuestion, text: string): boolean {
  if (q.numeric) {
    const given = parseNumber(text)
    if (given === null) return false
    return q.accept.some((a) => {
      const expected = parseNumber(a)
      if (expected === null) return normalize(a) === normalize(text)
      const tol = q.tolerance ?? Math.max(1e-9, Math.abs(expected) * 1e-6)
      return Math.abs(given - expected) <= tol
    })
  }
  const given = normalize(text)
  return given !== '' && q.accept.some((a) => normalize(a) === given)
}

/**
 * Score entre 0 et 1, ou null si la question attend une auto-évaluation
 * (question ouverte pas encore évaluée).
 */
export function grade(q: Question, a: UserAnswer | undefined): number | null {
  if (!a) return 0
  switch (q.type) {
    case 'mcq': {
      if (a.type !== 'mcq') return 0
      const expected = [...q.answer].sort().join(',')
      return [...a.selected].sort().join(',') === expected ? 1 : 0
    }
    case 'tf':
      return a.type === 'tf' && a.value === q.answer ? 1 : 0
    case 'input':
      return a.type === 'input' && gradeInput(q, a.text) ? 1 : 0
    case 'open':
      return a.type === 'open' && a.selfScore !== undefined ? a.selfScore : null
  }
}

/** Un QCM avec plusieurs bonnes réponses s'affiche avec des cases à cocher */
export const isMultiple = (q: McqQuestion) => q.answer.length > 1

/** Ordre d'affichage des choix d'un QCM, mélangé une fois par session */
export function choiceOrder(q: McqQuestion): number[] {
  const indices = q.choices.map((_, i) => i)
  // On ne mélange pas les QCM dont les choix se réfèrent les uns aux autres
  const keepOrder = q.ordered || q.choices.some((c) => /toutes? les|aucune des|les deux/i.test(c))
  return keepOrder ? indices : shuffle(indices)
}

/* ---------- Sélection ---------- */

export interface SelectionOptions {
  chapters?: string[]
  types?: QuestionType[]
  levels?: number[]
  count: number
  /** privilégier les questions jamais vues ou ratées */
  focusWeak: boolean
}

export function selectQuestions(pool: Question[], p: Progress, opt: SelectionOptions): Question[] {
  const filtered = pool.filter(
    (q) =>
      (!opt.chapters?.length || opt.chapters.includes(q.chapter)) &&
      (!opt.types?.length || opt.types.includes(q.type)) &&
      (!opt.levels?.length || opt.levels.includes(q.level)),
  )
  const count = Math.min(opt.count, filtered.length)
  if (!opt.focusWeak) return shuffle(filtered).slice(0, count)

  // Poids : jamais vue = 3, ratée = 4, fragile = 2, maîtrisée = 0.5
  return weightedSample(
    filtered,
    (q) => {
      const stat = p.questions[q.id]
      if (!stat) return 3
      const score = questionScore(stat)
      return score < 0.5 ? 4 : score < 0.99 ? 2 : 0.5
    },
    count,
  )
}

export const TYPE_LABELS: Record<QuestionType, string> = {
  mcq: 'QCM',
  tf: 'Vrai / Faux',
  input: 'Réponse courte',
  open: 'Question ouverte',
}

export const LEVEL_LABELS: Record<number, string> = {
  1: 'Essentiel',
  2: 'Intermédiaire',
  3: 'Approfondi',
}
