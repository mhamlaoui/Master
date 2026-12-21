/**
 * Accès au contenu compilé (src/data/content.json) et calculs de maîtrise.
 */
import rawContent from '@/data/content.json'
import { generators } from '@/generators'
import type { Flashcard, Generator, Question, Subject } from './types'
import type { Progress, QuestionStat } from './store'

export const subjects = rawContent as unknown as Subject[]

const subjectById = new Map(subjects.map((s) => [s.id, s]))
export const getSubject = (id: string) => subjectById.get(id)

export const generatorsOf = (subjectId: string): Generator[] =>
  generators.filter((g) => g.subject === subjectId)

export const getGenerator = (id: string) => generators.find((g) => g.id === id)

/** Identifiant de suivi : les questions générées sont suivies par générateur */
export const statIdOf = (q: Question) => (q.generated ? `gen:${q.id.split('#')[0]}` : q.id)

export const allQuestions = (): Question[] => subjects.flatMap((s) => s.questions)
export const allFlashcards = (): Flashcard[] => subjects.flatMap((s) => s.flashcards)

/* ---------- Maîtrise ---------- */

/** Score d'une question : moyenne des 3 dernières tentatives (0 si jamais tentée) */
export function questionScore(stat?: QuestionStat): number {
  if (!stat || stat.hist.length === 0) return 0
  const recent = stat.hist.slice(-3)
  return recent.reduce((a, b) => a + b, 0) / recent.length
}

/** Une question est « maîtrisée » quand ses 2 dernières tentatives sont réussies */
export const isMastered = (stat?: QuestionStat) =>
  !!stat && stat.hist.length >= 1 && stat.hist.slice(-2).every((s) => s >= 0.99)

export const isFailedRecently = (stat?: QuestionStat) =>
  !!stat && stat.hist.length > 0 && stat.hist[stat.hist.length - 1] < 0.99

/** Score d'une carte : sa boîte de Leitner ramenée entre 0 et 1 */
const cardScore = (box = 0) => Math.min(box, 5) / 5

export interface MasteryInfo {
  /** maîtrise globale entre 0 et 1 */
  value: number
  questionsSeen: number
  questionsTotal: number
  cardsSeen: number
  cardsTotal: number
}

function mastery(questions: Question[], cards: Flashcard[], p: Progress): MasteryInfo {
  const qScores = questions.map((q) => questionScore(p.questions[q.id]))
  const cScores = cards.map((c) => cardScore(p.cards[c.id]?.box))
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)
  // Les questions pèsent plus lourd que les cartes : elles testent la compréhension
  const value =
    questions.length && cards.length ? 0.7 * avg(qScores) + 0.3 * avg(cScores)
      : questions.length ? avg(qScores) : avg(cScores)
  return {
    value,
    questionsSeen: questions.filter((q) => p.questions[q.id]).length,
    questionsTotal: questions.length,
    cardsSeen: cards.filter((c) => p.cards[c.id]).length,
    cardsTotal: cards.length,
  }
}

export const subjectMastery = (s: Subject, p: Progress) => mastery(s.questions, s.flashcards, p)

export const chapterMastery = (s: Subject, chapterId: string, p: Progress) =>
  mastery(
    s.questions.filter((q) => q.chapter === chapterId),
    s.flashcards.filter((c) => c.chapter === chapterId),
    p,
  )

/** Cartes à réviser maintenant (jamais vues exclues : elles ne sont pas « dues ») */
export const dueCards = (cards: Flashcard[], p: Progress, now = Date.now()) =>
  cards.filter((c) => p.cards[c.id] && p.cards[c.id].due <= now)

export const newCards = (cards: Flashcard[], p: Progress) => cards.filter((c) => !p.cards[c.id])

/** Chapitres commencés les plus faibles, toutes matières confondues */
export function weakestChapters(p: Progress, limit = 5) {
  return subjects
    .flatMap((s) =>
      s.chapters.map((ch) => ({ subject: s, chapter: ch, m: chapterMastery(s, ch.id, p) })),
    )
    .filter((x) => x.m.questionsSeen + x.m.cardsSeen > 0 && x.m.value < 0.8)
    .sort((a, b) => a.m.value - b.m.value)
    .slice(0, limit)
}

/** Nombre de jours consécutifs d'activité (jusqu'à aujourd'hui ou hier) */
export function streak(p: Progress): number {
  let count = 0
  const d = new Date()
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`
  if (!p.days[key(d)]) d.setDate(d.getDate() - 1) // la série n'est pas cassée si on n'a pas encore révisé aujourd'hui
  while (p.days[key(d)]) {
    count++
    d.setDate(d.getDate() - 1)
  }
  return count
}

/* ---------- Carnet d'erreurs ---------- */

/** Questions encore dans le carnet d'erreurs (pas encore réussies 3 fois espacées) */
export const openMistakes = (questions: Question[], p: Progress) =>
  questions.filter((q) => {
    const m = p.mistakes[q.id]
    return !!m && !m.resolved
  })

/** Questions du carnet à revoir maintenant */
export const dueMistakes = (questions: Question[], p: Progress, now = Date.now()) =>
  openMistakes(questions, p).filter((q) => p.mistakes[q.id].due <= now)

/* ---------- Annales ---------- */

/** Question tirée d'un sujet d'examen (annale, session 2) ou d'un chapitre « annales » */
export const isExamQuestion = (q: Question) =>
  /annale|session|examen|partiel/i.test(q.src ?? '') || /^annales?$/.test(q.chapter)
