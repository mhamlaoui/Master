/**
 * Types partagés de la plateforme.
 * Le contenu (leçons, questions, flashcards) est écrit en YAML/Markdown dans /content,
 * puis compilé en JSON par scripts/build-content.mjs : ces types décrivent ce JSON.
 */

export type Level = 1 | 2 | 3

export interface Chapter {
  id: string
  title: string
  summary: string
  /** Leçon au format Markdown (maths KaTeX, code, encadrés [!def], [!warn]...) */
  lesson: string
}

interface QuestionBase {
  id: string
  subject: string
  chapter: string
  level: Level
  /** Énoncé (Markdown) */
  q: string
  /** Explication affichée après la réponse (Markdown) */
  explain?: string
  /** Provenance éventuelle : "Annale 2022", "TD3"... */
  src?: string
  /** Vrai pour les questions fabriquées par un générateur */
  generated?: boolean
  /** Contexte partagé (schéma, tableau, énoncé de TD) affiché au-dessus de l'énoncé */
  context?: string
}

/** QCM : une ou plusieurs bonnes réponses (indices dans `choices`) */
export interface McqQuestion extends QuestionBase {
  type: 'mcq'
  choices: string[]
  answer: number[]
  /** vrai = ne pas mélanger les choix (ordre significatif) */
  ordered?: boolean
}

/** Vrai / Faux */
export interface TfQuestion extends QuestionBase {
  type: 'tf'
  answer: boolean
}

/** Réponse courte saisie au clavier, comparée à une liste de réponses acceptées */
export interface InputQuestion extends QuestionBase {
  type: 'input'
  accept: string[]
  numeric?: boolean
  tolerance?: number
}

/** Question ouverte : on compare soi-même avec la réponse modèle (auto-évaluation) */
export interface OpenQuestion extends QuestionBase {
  type: 'open'
  answer: string
}

export type Question = McqQuestion | TfQuestion | InputQuestion | OpenQuestion
export type QuestionType = Question['type']

export interface Flashcard {
  id: string
  subject: string
  chapter: string
  front: string
  back: string
}

export interface Subject {
  id: string
  code: string
  name: string
  teacher?: string
  /** Couleur d'intercalaire (hex) */
  color: string
  description: string
  /** Infos pratiques sur l'examen (format, durée, documents...) */
  exam?: string
  chapters: Chapter[]
  questions: Question[]
  flashcards: Flashcard[]
  /** Contextes cités par les questions (id -> titre et contenu Markdown) */
  contexts?: Record<string, { title: string; body: string }>
  /** Exercices pratiques : code à trous, cellules Python exécutables */
  exercises: Exercise[]
  /** Formulaire de la fiche de synthèse (Markdown), s'il existe */
  fiche?: string
}

/** Exercice pratique (content/<matière>/pratique.md) */
export interface Exercise {
  id: string
  chapter: string
  title: string
  /** Énoncé et blocs ```trou-… / ```exec-python (Markdown) */
  body: string
}

/** Entrée du glossaire commun (content/glossaire.md) */
export interface GlossaryEntry {
  term: string
  aliases: string[]
  /** Définition courte (Markdown) */
  def: string
  subject?: string
  chapter?: string
}

/** Générateur d'exercices : fabrique une question différente à chaque appel */
export interface Generator {
  id: string
  subject: string
  chapter: string
  title: string
  description: string
  make: (rand: () => number) => Question
}
