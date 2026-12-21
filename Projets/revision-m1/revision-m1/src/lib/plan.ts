/**
 * Planning de révision : à partir des dates d'examen et de la maîtrise de chaque
 * matière, répartit le temps du jour et propose quoi faire concrètement.
 *
 * Principe : une matière est d'autant plus prioritaire que
 *  - l'examen approche (urgence),
 *  - elle est mal maîtrisée (besoin),
 * et elle a du travail « dû » aujourd'hui (cartes et erreurs à revoir).
 */
import type { Chapter, Subject } from './types'
import type { Progress } from './store'
import { chapterMastery, dueCards, dueMistakes, subjectMastery, subjects } from './content'

const DAY = 24 * 60 * 60 * 1000

/** Nombre de jours (entiers) entre aujourd'hui et une date "AAAA-MM-JJ" ; négatif si passée */
export function daysUntil(date: string, now = new Date()): number {
  const [y, m, d] = date.split('-').map(Number)
  const target = new Date(y, m - 1, d).getTime()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  return Math.round((target - today) / DAY)
}

export interface PlanItem {
  subject: Subject
  /** jours avant l'examen (undefined si pas de date) */
  days?: number
  minutes: number
  mastery: number
  dueCards: number
  dueMistakes: number
  /** chapitre le plus faible, à travailler en quiz */
  weakChapter?: Chapter
  /** examen dans moins d'une semaine : on conseille un examen blanc */
  suggestExam: boolean
}

/** Priorité d'une matière (plus c'est grand, plus elle passe en premier) */
function priority(mastery: number, days: number | undefined, dueWork: number): number {
  const need = 1 - mastery * 0.85 // une matière maîtrisée garde un peu d'entretien
  const urgency = days === undefined ? 0.6 : days < 0 ? 0 : 1 + 20 / (days + 2)
  return need * urgency + Math.min(dueWork, 30) / 60
}

/** Chapitre de cours le plus faible (on ignore ceux sans aucune question) */
function weakestChapter(s: Subject, p: Progress): Chapter | undefined {
  return s.chapters
    .filter((c) => s.questions.some((q) => q.chapter === c.id))
    .map((c) => {
      const m = chapterMastery(s, c.id, p)
      return { c, v: m.value, started: m.questionsSeen + m.cardsSeen > 0 }
    })
    // à maîtrise égale, un chapitre commencé (où l'on a déjà fait des erreurs) passe avant un chapitre neuf
    .sort((a, b) => a.v - b.v || Number(b.started) - Number(a.started))[0]?.c
}

export function buildPlan(p: Progress, maxSubjects = 4): PlanItem[] {
  const candidates = subjects
    .map((s) => {
      const days = p.examDates[s.id] ? daysUntil(p.examDates[s.id]) : undefined
      const mastery = subjectMastery(s, p).value
      const cards = dueCards(s.flashcards, p).length
      const mistakes = dueMistakes(s.questions, p).length
      return { s, days, mastery, cards, mistakes, prio: priority(mastery, days, cards + mistakes) }
    })
    // examen déjà passé : la matière sort du planning
    .filter((x) => x.days === undefined || x.days >= 0)
    .sort((a, b) => b.prio - a.prio)
    .slice(0, maxSubjects)

  const total = candidates.reduce((n, x) => n + x.prio, 0) || 1
  return candidates.map((x) => ({
    subject: x.s,
    days: x.days,
    // au moins 10 minutes, arrondi à 5 minutes
    minutes: Math.max(10, Math.round(((p.dailyMinutes * x.prio) / total) / 5) * 5),
    mastery: x.mastery,
    dueCards: x.cards,
    dueMistakes: x.mistakes,
    weakChapter: weakestChapter(x.s, p),
    suggestExam: x.days !== undefined && x.days <= 7,
  }))
}

/** Examens à venir, du plus proche au plus lointain */
export function upcomingExams(p: Progress) {
  return Object.entries(p.examDates)
    .map(([id, date]) => ({ subject: subjects.find((s) => s.id === id), date, days: daysUntil(date) }))
    .filter((x): x is { subject: Subject; date: string; days: number } => !!x.subject && x.days >= 0)
    .sort((a, b) => a.days - b.days)
}
