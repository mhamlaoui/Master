/**
 * Progression de l'étudiant : réponses aux questions, état des flashcards,
 * leçons lues, activité quotidienne et examens blancs.
 *
 * - Sauvegarde locale (localStorage) systématique.
 * - Si le serveur Docker est là, synchronisation avec /api/progress pour
 *   retrouver sa progression d'un appareil à l'autre.
 */
import { useSyncExternalStore } from 'react'

export interface QuestionStat {
  /** nombre de tentatives */
  n: number
  /** scores des dernières tentatives (0 à 1), le plus récent à la fin */
  hist: number[]
  /** horodatage de la dernière tentative */
  last: number
}

export interface CardState {
  /** boîte de Leitner (0 = jamais vue, 6 = connue sur le bout des doigts) */
  box: number
  /** prochaine révision prévue */
  due: number
  last: number
  n: number
}

export interface ExamRecord {
  subject: string
  date: number
  /** note sur 20 */
  grade: number
  questions: number
  durationSec: number
}

/** Confiance déclarée avant de valider une réponse */
export type Confidence = 'sur' | 'hesitant' | 'hasard'

/** Raison d'une erreur, cochée par l'étudiant après la correction */
export type ErrorReason = 'pas-su' | 'confusion' | 'etourderie' | 'calcul'

/**
 * Entrée du carnet d'erreurs. Une question ratée y reste jusqu'à être réussie
 * trois fois de suite, à intervalles croissants (1 jour, 3 jours, 7 jours).
 */
export interface MistakeEntry {
  /** date d'entrée dans le carnet */
  added: number
  /** prochaine révision prévue */
  due: number
  /** nombre de révisions réussies d'affilée (0 à 3) */
  step: number
  last: number
  reason?: ErrorReason
  /** ratée alors que l'étudiant se disait « sûr » : fausse certitude */
  overconfident?: boolean
  /** date à laquelle la question est sortie du carnet (3 réussites espacées) */
  resolved?: number
}

/**
 * Note personnelle attachée à une leçon. `quote` est le passage surligné (facultatif) ;
 * une note supprimée garde une trace (`deleted`) pour que la fusion entre appareils
 * ne la fasse pas réapparaître.
 */
export interface LessonNote {
  id: string
  quote?: string
  text: string
  created: number
  last: number
  deleted?: boolean
}

/** Exercice pratique (code à trous) : réussi ou non, et quand */
export interface ExerciseState {
  done: boolean
  last: number
}

/** Bilan de calibration : réponses justes selon la confiance annoncée */
export type Calibration = Record<Confidence, { n: number; ok: number }>

export interface Progress {
  version: 1
  questions: Record<string, QuestionStat>
  cards: Record<string, CardState>
  /** "matière/chapitre" -> date de lecture */
  lessons: Record<string, number>
  /** "AAAA-MM-JJ" -> nombre de réponses ce jour-là */
  days: Record<string, number>
  exams: ExamRecord[]
  /** carnet d'erreurs, indexé par identifiant de question */
  mistakes: Record<string, MistakeEntry>
  calibration: Calibration
  /** id de matière -> date d'examen "AAAA-MM-JJ" */
  examDates: Record<string, string>
  /** temps de révision visé par jour, en minutes */
  dailyMinutes: number
  /** demander la confiance avant chaque validation */
  askConfidence: boolean
  /** "matière/chapitre" -> notes personnelles de la leçon */
  notes: Record<string, LessonNote[]>
  /** "matière/exercice" -> état de l'exercice pratique */
  exercises: Record<string, ExerciseState>
  updatedAt: number
}

const STORAGE_KEY = 'revision-m1:progress:v1'
const API_URL = 'api/progress'

const emptyProgress = (): Progress => ({
  version: 1,
  questions: {},
  cards: {},
  lessons: {},
  days: {},
  exams: [],
  mistakes: {},
  calibration: emptyCalibration(),
  examDates: {},
  dailyMinutes: 60,
  askConfidence: true,
  notes: {},
  exercises: {},
  updatedAt: 0,
})

function emptyCalibration(): Calibration {
  return { sur: { n: 0, ok: 0 }, hesitant: { n: 0, ok: 0 }, hasard: { n: 0, ok: 0 } }
}

/**
 * Les progressions enregistrées avant l'arrivée du carnet d'erreurs n'ont pas de
 * champ `mistakes` : on y verse les questions dont la dernière tentative est ratée.
 */
function migrate(p: Progress): Progress {
  if (Object.keys(p.mistakes).length > 0) return p
  const mistakes: Record<string, MistakeEntry> = {}
  for (const [id, stat] of Object.entries(p.questions)) {
    if (id.startsWith('gen:') || stat.hist.length === 0) continue
    if (stat.hist[stat.hist.length - 1] < 0.99) mistakes[id] = { added: stat.last, due: stat.last, step: 0, last: stat.last }
  }
  return { ...p, mistakes }
}

/* ---------- Lecture / écriture locale (protégées : le stockage peut être indisponible) ---------- */

function loadLocal(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return migrate({ ...emptyProgress(), ...JSON.parse(raw) })
  } catch {
    /* navigation privée, stockage bloqué... on repart de zéro */
  }
  return emptyProgress()
}

function saveLocal(p: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    /* quota dépassé ou stockage bloqué : la session continue en mémoire */
  }
}

/* ---------- Store minimaliste (compatible useSyncExternalStore) ---------- */

let state: Progress = loadLocal()
const listeners = new Set<() => void>()

export const getProgress = () => state

function setProgress(next: Progress) {
  state = { ...next, updatedAt: Date.now() }
  saveLocal(state)
  listeners.forEach((l) => l())
  scheduleServerSave()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, getProgress, getProgress)
}

/* ---------- Actions ---------- */

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const DAY = 24 * 60 * 60 * 1000
/** Intervalles du carnet d'erreurs : après 1, 2 puis 3 réussites */
export const MISTAKE_INTERVALS = [1, 3, 7]

/**
 * Score réellement retenu pour une réponse : une bonne réponse donnée « au hasard »
 * ne vaut que 0,5. Elle ne doit pas faire croire que la notion est maîtrisée.
 */
export const effectiveScore = (score: number, confidence?: Confidence) =>
  confidence === 'hasard' && score >= 0.99 ? 0.5 : score

/** Met à jour l'entrée du carnet d'erreurs après une tentative */
function nextMistake(prev: MistakeEntry | undefined, score: number, confidence: Confidence | undefined, now: number): MistakeEntry | undefined {
  if (score < 0.99) {
    // Ratée (ou réussie au hasard) : retour au début du cycle, à revoir tout de suite
    return {
      added: prev && !prev.resolved ? prev.added : now,
      due: now,
      step: 0,
      last: now,
      reason: prev && !prev.resolved ? prev.reason : undefined,
      overconfident: (prev?.overconfident && !prev.resolved) || (confidence === 'sur' && score < 0.5),
    }
  }
  if (!prev || prev.resolved) return prev
  // Réussie : on n'avance que si la révision était due (réussir deux fois dans la même minute ne prouve rien)
  if (prev.due > now) return prev
  const step = prev.step + 1
  if (step >= MISTAKE_INTERVALS.length) return { ...prev, step, last: now, resolved: now }
  return { ...prev, step, last: now, due: now + MISTAKE_INTERVALS[step - 1] * DAY }
}

/** Enregistre une réponse (score entre 0 et 1), avec la confiance éventuellement annoncée */
export function recordAnswer(statId: string, rawScore: number, confidence?: Confidence) {
  const score = effectiveScore(rawScore, confidence)
  const prev = state.questions[statId] ?? { n: 0, hist: [], last: 0 }
  const day = todayKey()
  const now = Date.now()

  // Les exercices générés changent à chaque fois : ils ne vont pas dans le carnet
  const mistakes = { ...state.mistakes }
  if (!statId.startsWith('gen:')) {
    const m = nextMistake(state.mistakes[statId], score, confidence, now)
    if (m) mistakes[statId] = m
  }

  const calibration = { ...state.calibration }
  if (confidence) {
    const c = calibration[confidence]
    calibration[confidence] = { n: c.n + 1, ok: c.ok + (rawScore >= 0.99 ? 1 : 0) }
  }

  setProgress({
    ...state,
    questions: {
      ...state.questions,
      [statId]: { n: prev.n + 1, hist: [...prev.hist, score].slice(-5), last: now },
    },
    days: { ...state.days, [day]: (state.days[day] ?? 0) + 1 },
    mistakes,
    calibration,
  })
}

/** Note la raison d'une erreur (pas su, confusion, étourderie, calcul) */
export function setMistakeReason(statId: string, reason: ErrorReason) {
  const m = state.mistakes[statId]
  if (!m) return
  setProgress({ ...state, mistakes: { ...state.mistakes, [statId]: { ...m, reason, last: Date.now() } } })
}

/** Retire une question du carnet à la main (« je la connais maintenant ») */
export function dismissMistake(statId: string) {
  const m = state.mistakes[statId]
  if (!m) return
  setProgress({ ...state, mistakes: { ...state.mistakes, [statId]: { ...m, resolved: Date.now(), last: Date.now() } } })
}

export function setExamDate(subjectId: string, date: string | null) {
  const examDates = { ...state.examDates }
  if (date) examDates[subjectId] = date
  else delete examDates[subjectId]
  setProgress({ ...state, examDates })
}

export function setPlanSettings(patch: Partial<Pick<Progress, 'dailyMinutes' | 'askConfidence'>>) {
  setProgress({ ...state, ...patch })
}

export function saveCard(cardId: string, card: CardState) {
  const day = todayKey()
  setProgress({
    ...state,
    cards: { ...state.cards, [cardId]: card },
    days: { ...state.days, [day]: (state.days[day] ?? 0) + 1 },
  })
}

export function markLessonRead(subjectId: string, chapterId: string, read = true) {
  const lessons = { ...state.lessons }
  if (read) lessons[`${subjectId}/${chapterId}`] = Date.now()
  else delete lessons[`${subjectId}/${chapterId}`]
  setProgress({ ...state, lessons })
}

/* ---------- Notes personnelles ---------- */

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

/** Ajoute une note à une leçon et renvoie son identifiant */
export function addNote(lessonKey: string, text: string, quote?: string): string {
  const now = Date.now()
  const note: LessonNote = { id: newId(), text, created: now, last: now, ...(quote ? { quote } : {}) }
  setProgress({ ...state, notes: { ...state.notes, [lessonKey]: [...(state.notes[lessonKey] ?? []), note] } })
  return note.id
}

export function updateNote(lessonKey: string, id: string, text: string) {
  const list = (state.notes[lessonKey] ?? []).map((n) => (n.id === id ? { ...n, text, last: Date.now() } : n))
  setProgress({ ...state, notes: { ...state.notes, [lessonKey]: list } })
}

export function deleteNote(lessonKey: string, id: string) {
  // On garde une « pierre tombale » sans contenu, pour la fusion entre appareils
  const list = (state.notes[lessonKey] ?? []).map((n) =>
    n.id === id ? { id: n.id, text: '', created: n.created, last: Date.now(), deleted: true } : n,
  )
  setProgress({ ...state, notes: { ...state.notes, [lessonKey]: list } })
}

/** Notes visibles (non supprimées) d'une leçon */
export const visibleNotes = (p: Progress, lessonKey: string) => (p.notes[lessonKey] ?? []).filter((n) => !n.deleted)

/* ---------- Exercices pratiques ---------- */

export function markExercise(key: string, done: boolean) {
  const prev = state.exercises[key]
  if (prev && prev.done === done) return
  // Une fois réussi, un exercice le reste (même si on le réinitialise pour le refaire)
  if (prev?.done && !done) return
  setProgress({ ...state, exercises: { ...state.exercises, [key]: { done, last: Date.now() } } })
}

export function recordExam(exam: ExamRecord) {
  setProgress({ ...state, exams: [...state.exams, exam].slice(-200) })
}

export function resetProgress(subjectId?: string) {
  if (!subjectId) return setProgress(emptyProgress())
  // Réinitialisation d'une seule matière : les identifiants sont préfixés par l'id de la matière
  const keep = <T,>(rec: Record<string, T>) =>
    Object.fromEntries(Object.entries(rec).filter(([k]) => !k.startsWith(`${subjectId}-`) && !k.startsWith(`gen:${subjectId}-`)))
  setProgress({
    ...state,
    questions: keep(state.questions),
    cards: keep(state.cards),
    mistakes: keep(state.mistakes),
    lessons: Object.fromEntries(Object.entries(state.lessons).filter(([k]) => !k.startsWith(`${subjectId}/`))),
    exercises: Object.fromEntries(Object.entries(state.exercises).filter(([k]) => !k.startsWith(`${subjectId}/`))),
    // les notes personnelles ne sont jamais effacées par une réinitialisation de progression
    exams: state.exams.filter((e) => e.subject !== subjectId),
  })
}

/* ---------- Fusion (import de fichier ou synchro serveur) ---------- */

/** Fusionne deux progressions en gardant, pour chaque élément, la version la plus récente */
export function mergeProgress(a: Progress, b: Progress): Progress {
  const newest = <T extends { last: number }>(x: Record<string, T>, y: Record<string, T>) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y)) if (!out[k] || v.last > out[k].last) out[k] = v
    return out
  }
  const maxRecord = (x: Record<string, number>, y: Record<string, number>) => {
    const out = { ...x }
    for (const [k, v] of Object.entries(y)) out[k] = Math.max(out[k] ?? 0, v)
    return out
  }
  const exams = [...a.exams]
  for (const e of b.exams) if (!exams.some((x) => x.date === e.date && x.subject === e.subject)) exams.push(e)
  exams.sort((x, y) => x.date - y.date)

  // Calibration : compteurs cumulés, on garde le plus avancé des deux appareils
  const calibration = emptyCalibration()
  for (const k of Object.keys(calibration) as Confidence[]) {
    const x = a.calibration[k], y = b.calibration[k]
    calibration[k] = x.n >= y.n ? x : y
  }
  // Notes : fusion note par note (même identifiant -> la plus récente l'emporte)
  const notes: Record<string, LessonNote[]> = {}
  for (const key of new Set([...Object.keys(a.notes), ...Object.keys(b.notes)])) {
    const byId = new Map<string, LessonNote>()
    for (const n of [...(a.notes[key] ?? []), ...(b.notes[key] ?? [])]) {
      const prev = byId.get(n.id)
      if (!prev || n.last > prev.last) byId.set(n.id, n)
    }
    notes[key] = [...byId.values()].sort((x, y) => x.created - y.created)
  }
  // Réglages (dates, minutes...) : ceux de la progression modifiée en dernier
  const recent = a.updatedAt >= b.updatedAt ? a : b

  return {
    version: 1,
    questions: newest(a.questions, b.questions),
    cards: newest(a.cards, b.cards),
    lessons: maxRecord(a.lessons, b.lessons),
    days: maxRecord(a.days, b.days),
    exams,
    mistakes: newest(a.mistakes, b.mistakes),
    calibration,
    examDates: recent.examDates,
    dailyMinutes: recent.dailyMinutes,
    askConfidence: recent.askConfidence,
    notes,
    exercises: newest(a.exercises, b.exercises),
    updatedAt: Math.max(a.updatedAt, b.updatedAt),
  }
}

export function importProgress(json: string): boolean {
  try {
    const incoming = migrate({ ...emptyProgress(), ...JSON.parse(json) } as Progress)
    if (incoming.version !== 1) return false
    setProgress(mergeProgress(state, incoming))
    return true
  } catch {
    return false
  }
}

export const exportProgress = () => JSON.stringify(state, null, 2)

/* ---------- Synchronisation avec le serveur (déploiement Docker) ---------- */

type SyncStatus = 'local' | 'synced' | 'saving' | 'error'
let syncStatus: SyncStatus = 'local'
const syncListeners = new Set<() => void>()
let saveTimer: ReturnType<typeof setTimeout> | undefined

function setSyncStatus(s: SyncStatus) {
  syncStatus = s
  syncListeners.forEach((l) => l())
}

export function useSyncStatus(): SyncStatus {
  return useSyncExternalStore(
    (l) => {
      syncListeners.add(l)
      return () => syncListeners.delete(l)
    },
    () => syncStatus,
  )
}

function scheduleServerSave() {
  if (syncStatus === 'local') return // pas de serveur détecté
  clearTimeout(saveTimer)
  saveTimer = setTimeout(async () => {
    setSyncStatus('saving')
    try {
      const res = await fetch(API_URL, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      })
      setSyncStatus(res.ok ? 'synced' : 'error')
    } catch {
      setSyncStatus('error')
    }
  }, 1500)
}

/** Au démarrage : récupère la progression du serveur s'il existe et la fusionne */
export async function initServerSync() {
  try {
    const res = await fetch(API_URL, { headers: { Accept: 'application/json' } })
    if (!res.ok || !res.headers.get('content-type')?.includes('application/json')) return
    const remote = (await res.json()) as Partial<Progress>
    setSyncStatus('synced')
    if (remote && remote.version === 1) {
      const merged = mergeProgress(state, migrate({ ...emptyProgress(), ...remote } as Progress))
      state = merged
      saveLocal(state)
      listeners.forEach((l) => l())
    }
    scheduleServerSave() // renvoie la version fusionnée au serveur
  } catch {
    /* aucun serveur (aperçu statique) : on reste en mode local */
  }
}
