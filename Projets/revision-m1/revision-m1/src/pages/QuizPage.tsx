/**
 * Déroulé d'une série de questions.
 * - Mode entraînement : correction immédiate après chaque réponse.
 * - Mode examen : chronomètre, navigation libre, correction à la fin, note sur 20.
 * - Série « à volonté » : questions fabriquées par des générateurs, sans fin.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Clock, Flag, RotateCcw, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SelectionTools } from '@/components/SelectionTools'
import type { Question } from '@/lib/types'
import { choiceOrder, grade, type UserAnswer } from '@/lib/quiz'
import { getGenerator, getSubject, statIdOf } from '@/lib/content'
import { recordAnswer, recordExam, setMistakeReason, useProgress, type Calibration, type Confidence } from '@/lib/store'
import { navigate, startQuiz, type QuizSession } from '@/lib/router'
import { pick } from '@/lib/random'
import { QuestionCard } from '@/components/QuestionCard'
import { Kbd, MasteryBar } from '@/components/bits'
import { Button } from '@/components/ui/button'
import { CalibrationTable, ConfidencePicker, ReasonPicker } from '@/components/Metacognition'

/* Fabrique une nouvelle question à partir d'un des générateurs de la session */
let generatedCount = 0
function generateQuestion(generatorIds: string[]): Question {
  const gen = getGenerator(pick(Math.random, generatorIds))!
  const q = gen.make(Math.random)
  return { ...q, id: `${gen.id}#${++generatedCount}`, subject: gen.subject, chapter: gen.chapter, generated: true }
}

const formatTime = (sec: number) =>
  `${Math.floor(sec / 60)}:${String(Math.max(0, Math.floor(sec % 60))).padStart(2, '0')}`

export function QuizPage({ session }: { session: QuizSession }) {
  const infinite = !!session.generatorIds?.length
  const exam = session.mode === 'exam'

  const [items, setItems] = useState<Question[]>(() =>
    infinite ? [generateQuestion(session.generatorIds!)] : session.questions ?? [],
  )
  // Ordre des choix des QCM, tiré une seule fois par question
  const orders = useRef(new Map<string, number[]>())
  const orderOf = (q: Question) => {
    if (q.type !== 'mcq') return undefined
    if (!orders.current.has(q.id)) orders.current.set(q.id, choiceOrder(q))
    return orders.current.get(q.id)
  }

  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, UserAnswer>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [finished, setFinished] = useState(false)
  // Confiance annoncée pour chaque question (mode entraînement)
  const [confidences, setConfidences] = useState<Record<string, Confidence>>({})
  const [needConfidence, setNeedConfidence] = useState(false)
  const progress = useProgress()
  const startedAt = useRef(Date.now())
  const [elapsed, setElapsed] = useState(0)
  const recorded = useRef(new Set<string>())
  // Zone où l'on peut sélectionner un passage pour se le faire expliquer
  const quizRef = useRef<HTMLDivElement>(null)

  const current = items[index]
  const subject = session.subjectId ? getSubject(session.subjectId) : undefined

  /* Chronomètre (affiché dans les deux modes, bloquant seulement en examen) */
  useEffect(() => {
    if (finished) return
    const t = setInterval(() => setElapsed((Date.now() - startedAt.current) / 1000), 500)
    return () => clearInterval(t)
  }, [finished])
  const remaining = exam && session.durationMin ? session.durationMin * 60 - elapsed : null

  const record = useCallback((q: Question, score: number, confidence?: Confidence) => {
    if (recorded.current.has(q.id)) return
    recorded.current.add(q.id)
    recordAnswer(statIdOf(q), score, confidence)
  }, [])

  /* La confiance n'est demandée qu'en entraînement, et pas pour les questions ouvertes */
  const asksConfidence = (q: Question) => !exam && progress.askConfidence && q.type !== 'open'
  const setConfidence = (c: Confidence) => {
    setConfidences((prev) => ({ ...prev, [current.id]: c }))
    setNeedConfidence(false)
  }

  const setAnswer = (a: UserAnswer) => setAnswers((prev) => ({ ...prev, [current.id]: a }))

  /* Fin de série : en examen, on corrige tout d'un coup */
  const finish = useCallback(() => {
    if (exam) {
      for (const q of items) {
        const s = grade(q, answers[q.id])
        if (s !== null && q.type !== 'open') record(q, s)
      }
    }
    setFinished(true)
    window.scrollTo({ top: 0 })
  }, [exam, items, answers, record])

  useEffect(() => {
    if (remaining !== null && remaining <= 0 && !finished) finish()
  }, [remaining, finished, finish])

  /* Entraînement : valider la réponse courante */
  const validate = () => {
    if (!current || revealed[current.id]) return
    if (asksConfidence(current) && !confidences[current.id]) {
      setNeedConfidence(true) // on ne corrige pas tant que la confiance n'est pas annoncée
      return
    }
    if (current.type !== 'open') {
      const s = grade(current, answers[current.id])
      record(current, s ?? 0, confidences[current.id])
    }
    setRevealed((r) => ({ ...r, [current.id]: true }))
  }

  const giveUp = () => {
    if (!current) return
    if (current.type !== 'open') record(current, 0)
    setRevealed((r) => ({ ...r, [current.id]: true }))
  }

  const selfScore = (q: Question, s: number) => {
    setAnswers((prev) => ({ ...prev, [q.id]: { type: 'open', text: prev[q.id]?.type === 'open' ? (prev[q.id] as { text: string }).text : '', selfScore: s } }))
    record(q, s)
  }

  const next = () => {
    setNeedConfidence(false)
    if (index < items.length - 1) setIndex(index + 1)
    else if (infinite) {
      setItems((prev) => [...prev, generateQuestion(session.generatorIds!)])
      setIndex(index + 1)
    } else finish()
  }

  /* Raccourcis clavier */
  useEffect(() => {
    if (finished || !current) return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return
      const isRevealed = !exam && revealed[current.id]

      if (e.key === 'Enter') {
        e.preventDefault()
        if (exam) next()
        else if (isRevealed) {
          // une question ouverte doit être auto-évaluée avant de passer à la suite
          if (current.type === 'open' && (answers[current.id] as { selfScore?: number } | undefined)?.selfScore === undefined) return
          next()
        } else validate()
        return
      }
      if (exam && e.key === 'ArrowRight') return setIndex((i) => Math.min(i + 1, items.length - 1))
      if (exam && e.key === 'ArrowLeft') return setIndex((i) => Math.max(i - 1, 0))

      const digit = Number(e.key)
      if (current.type === 'mcq' && !isRevealed && digit >= 1 && digit <= current.choices.length) {
        const choice = orderOf(current)![digit - 1]
        const prev = answers[current.id]?.type === 'mcq' ? (answers[current.id] as { selected: number[] }).selected : []
        const multiple = current.answer.length > 1
        setAnswer({
          type: 'mcq',
          selected: multiple ? (prev.includes(choice) ? prev.filter((x) => x !== choice) : [...prev, choice]) : [choice],
        })
      }
      if (!isRevealed && asksConfidence(current)) {
        const c = ({ s: 'sur', h: 'hesitant', a: 'hasard' } as Record<string, Confidence>)[e.key.toLowerCase()]
        if (c) return setConfidence(c)
      }
      if (current.type === 'tf' && !isRevealed) {
        if (e.key.toLowerCase() === 'v') setAnswer({ type: 'tf', value: true })
        if (e.key.toLowerCase() === 'f') setAnswer({ type: 'tf', value: false })
      }
      if (current.type === 'open' && isRevealed && digit >= 1 && digit <= 3) selfScore(current, [1, 0.5, 0][digit - 1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const goBack = () => navigate(session.subjectId ? { name: 'subject', id: session.subjectId, tab: 'chapitres' } : { name: 'home' })

  if (!items.length) {
    return (
      <div className="mx-auto max-w-2xl py-16 text-center">
        <p className="font-display text-xl font-semibold">Aucune question ne correspond à ces critères.</p>
        <Button className="mt-6" onClick={goBack}>Revenir</Button>
      </div>
    )
  }

  if (finished) {
    return (
      <Results
        session={session}
        // en entraînement, le bilan ne porte que sur les questions réellement corrigées
        items={exam ? items : items.filter((q) => revealed[q.id])}
        answers={answers}
        orderOf={orderOf}
        elapsed={elapsed}
        onSelfScore={selfScore}
        onBack={goBack}
        confidences={confidences}
      />
    )
  }

  const isRevealed = !exam && !!revealed[current.id]
  const hasAnswer = !!answers[current.id] && (answers[current.id].type !== 'input' || (answers[current.id] as { text: string }).text.trim() !== '')
  const answeredCount = exam ? items.filter((q) => answers[q.id]).length : Object.keys(revealed).length
  const correctSoFar = items.filter((q) => revealed[q.id] && grade(q, answers[q.id]) === 1).length
  const openNeedsScore = isRevealed && current.type === 'open' && (answers[current.id] as { selfScore?: number } | undefined)?.selfScore === undefined

  const currentSubject = getSubject(current.subject)
  return (
    <div ref={quizRef} className="mx-auto max-w-3xl">
      {/* Explications à la demande (pas pendant un examen blanc) */}
      {!exam && currentSubject && (
        <SelectionTools
          rootRef={quizRef}
          subject={currentSubject.name}
          chapter={currentSubject.chapters.find((c) => c.id === current.chapter)?.title ?? ''}
        />
      )}
      {/* En-tête de session */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="label-caps">{exam ? 'Examen blanc' : infinite ? 'Exercices à volonté' : 'Entraînement'}{subject ? ` · ${subject.code}` : ''}</p>
          <h1 className="truncate font-display text-xl font-semibold">{session.title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'tabular inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-sm',
              remaining !== null && remaining < 120 && 'border-destructive text-destructive',
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            {remaining !== null ? formatTime(remaining) : formatTime(elapsed)}
          </span>
          <Button variant="outline" size="sm" onClick={finish}>
            <Square className="h-3.5 w-3.5" /> Terminer
          </Button>
        </div>
      </div>

      {/* Progression */}
      <div className="mb-6">
        <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span className="tabular">
            Question {index + 1}{infinite ? '' : ` / ${items.length}`}
          </span>
          {!exam && answeredCount > 0 && (
            <span className="tabular">{correctSoFar} / {answeredCount} justes</span>
          )}
        </div>
        {!infinite && <MasteryBar value={(exam ? answeredCount : index + (isRevealed ? 1 : 0)) / items.length} showLabel={false} />}
      </div>

      {exam && (
        <div className="mb-6 flex flex-wrap gap-1.5" aria-label="Navigation entre les questions">
          {items.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setIndex(i)}
              className={cn(
                'tabular h-7 w-7 rounded-[4px] border font-mono text-[11px] font-bold',
                i === index && 'ring-2 ring-primary ring-offset-1 ring-offset-background',
                answers[q.id] ? 'border-primary bg-primary text-primary-foreground' : 'bg-card text-muted-foreground',
              )}
              aria-label={`Question ${i + 1}${answers[q.id] ? ' (répondue)' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      <div key={current.id} className="paper-grid paper-margin animate-in fade-in-0 slide-in-from-bottom-1 rounded-md border px-5 py-6 duration-300 sm:pl-14 sm:pr-8">
        <QuestionCard
          question={current}
          order={orderOf(current)}
          answer={answers[current.id]}
          onChange={setAnswer}
          revealed={isRevealed}
          onSelfScore={(s) => selfScore(current, s)}
          onSubmit={() => (exam ? next() : isRevealed ? next() : validate())}
        />
      </div>

      {/* Avant correction : annoncer sa confiance */}
      {!isRevealed && asksConfidence(current) && (
        <div className="mt-4">
          <ConfidencePicker value={confidences[current.id]} onChange={setConfidence} highlight={needConfidence} />
        </div>
      )}

      {/* Après correction : retour sur l'erreur */}
      {isRevealed && <AfterCorrection question={current} score={grade(current, answers[current.id])} confidence={confidences[current.id]} reason={progress.mistakes[current.id]?.reason} />}

      {/* Actions */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {exam && (
            <Button variant="ghost" onClick={() => setIndex(Math.max(0, index - 1))} disabled={index === 0}>
              <ArrowLeft /> Précédente
            </Button>
          )}
          {!exam && !isRevealed && current.type !== 'open' && (
            <Button variant="ghost" onClick={giveUp}>Je ne sais pas</Button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:inline-flex sm:items-center sm:gap-1">
            <Kbd>Entrée</Kbd> pour continuer
          </span>
          {exam ? (
            index < items.length - 1 ? (
              <Button onClick={next}>Suivante <ArrowRight /></Button>
            ) : (
              <Button onClick={finish}><Flag /> Rendre la copie</Button>
            )
          ) : isRevealed ? (
            <Button onClick={next} disabled={openNeedsScore}>
              {index < items.length - 1 || infinite ? 'Question suivante' : 'Voir le bilan'} <ArrowRight />
            </Button>
          ) : (
            <Button onClick={validate} disabled={current.type !== 'open' && !hasAnswer}>
              {current.type === 'open' ? 'Voir la correction' : 'Valider'}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------- */
/* Bilan de fin de série                                                      */
/* ------------------------------------------------------------------------- */

function Results({ session, items, answers, orderOf, elapsed, onSelfScore, onBack, confidences }: {
  session: QuizSession
  items: Question[]
  answers: Record<string, UserAnswer>
  orderOf: (q: Question) => number[] | undefined
  elapsed: number
  onSelfScore: (q: Question, s: number) => void
  onBack: () => void
  confidences: Record<string, Confidence>
}) {
  const calib = sessionCalibration(items, answers, confidences)
  const scores = items.map((q) => grade(q, answers[q.id]))
  const pendingOpen = scores.filter((s) => s === null).length
  const total = scores.reduce<number>((acc, s) => acc + (s ?? 0), 0)
  const ratio = items.length ? total / items.length : 0
  const grade20 = Math.round(ratio * 200) / 10
  const failed = items.filter((_, i) => (scores[i] ?? 0) < 0.99)
  const [openId, setOpenId] = useState<string | null>(null)

  // Examen blanc : on archive la note une fois les questions ouvertes auto-corrigées
  const examSaved = useRef(false)
  useEffect(() => {
    if (session.mode !== 'exam' || examSaved.current || pendingOpen > 0 || !session.subjectId) return
    examSaved.current = true
    recordExam({ subject: session.subjectId, date: Date.now(), grade: grade20, questions: items.length, durationSec: Math.round(elapsed) })
  }, [session, pendingOpen, grade20, items.length, elapsed])

  // Répartition par chapitre
  const subject = session.subjectId ? getSubject(session.subjectId) : undefined
  const byChapter = useMemo(() => {
    const map = new Map<string, { title: string; ok: number; n: number; subjectId: string; chapterId: string }>()
    items.forEach((q, i) => {
      const s = getSubject(q.subject)
      const key = `${q.subject}/${q.chapter}`
      const title = `${subject ? '' : `${s?.code} · `}${s?.chapters.find((c) => c.id === q.chapter)?.title ?? q.chapter}`
      const entry = map.get(key) ?? { title, ok: 0, n: 0, subjectId: q.subject, chapterId: q.chapter }
      entry.n++
      entry.ok += scores[i] ?? 0
      map.set(key, entry)
    })
    return [...map.values()].sort((a, b) => a.ok / a.n - b.ok / b.n)
  }, [items, scores, subject])

  const verdict =
    ratio >= 0.85 ? 'Excellent, c’est maîtrisé.' : ratio >= 0.65 ? 'Solide, encore quelques points à consolider.'
      : ratio >= 0.4 ? 'Des bases, mais il faut retravailler ces chapitres.' : 'Reprends la leçon avant de retenter.'

  return (
    <div className="mx-auto max-w-3xl">
      <p className="label-caps">{session.mode === 'exam' ? 'Copie corrigée' : 'Bilan de la série'}</p>
      <h1 className="font-display text-2xl font-semibold">{session.title}</h1>

      <section className="mt-6 grid gap-6 rounded-md border bg-card p-6 sm:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-start">
          <div className="tabular font-display text-6xl font-bold leading-none">
            {grade20.toLocaleString('fr-FR')}
            <span className="text-2xl font-semibold text-muted-foreground">/20</span>
          </div>
          <div className="tabular mt-2 text-sm text-muted-foreground">
            {Math.round(total * 10) / 10} / {items.length} points · {formatTime(elapsed)}
          </div>
        </div>
        <div className="min-w-0 space-y-3">
          <p className="font-display text-lg font-semibold">{items.length ? verdict : 'Aucune question traitée.'}</p>
          {pendingOpen > 0 && (
            <p className="rounded-md bg-warning/10 px-3 py-2 text-sm text-warning">
              {pendingOpen} question{pendingOpen > 1 ? 's' : ''} ouverte{pendingOpen > 1 ? 's' : ''} à auto-corriger ci-dessous : la note se mettra à jour.
            </p>
          )}
          <div className="space-y-2">
            {byChapter.map((c) => (
              <div key={c.title} className="grid grid-cols-[minmax(0,1fr)_8rem] items-center gap-3 text-sm">
                <button
                  className="truncate text-left hover:underline"
                  title="Revoir la leçon de ce chapitre"
                  onClick={() => navigate({ name: 'lesson', subjectId: c.subjectId, chapterId: c.chapterId })}
                >
                  {c.title}
                </button>
                <MasteryBar value={c.ok / c.n} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {calib.sur.n + calib.hesitant.n + calib.hasard.n > 0 && (
        <section className="mt-5 rounded-md border bg-card p-5">
          <p className="label-caps mb-2">Ta confiance sur cette série</p>
          <CalibrationTable calib={calib} />
        </section>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        {failed.length > 0 && !session.generatorIds && (
          <Button onClick={() => startQuiz({ ...session, mode: 'train', title: `Erreurs · ${session.title}`, questions: failed })}>
            <RotateCcw /> Retravailler mes {failed.length} erreur{failed.length > 1 ? 's' : ''}
          </Button>
        )}
        {session.generatorIds && (
          <Button onClick={() => startQuiz({ ...session })}>
            <RotateCcw /> Nouvelle série
          </Button>
        )}
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft /> {session.subjectId ? 'Retour à la matière' : 'Retour à l’accueil'}
        </Button>
      </div>

      <h2 className="mt-10 font-display text-lg font-semibold">Correction détaillée</h2>
      <ol className="mt-3 space-y-2">
        {items.map((q, i) => {
          const s = scores[i]
          const open = openId === q.id || (s === null)
          return (
            <li key={q.id} className="rounded-md border bg-card">
              <button
                className="flex w-full items-start gap-3 px-4 py-3 text-left"
                onClick={() => setOpenId(open && s !== null ? null : q.id)}
                aria-expanded={open}
              >
                <span
                  className={cn(
                    'tabular mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold',
                    s === null ? 'bg-warning text-warning-foreground' : s >= 0.99 ? 'bg-success text-success-foreground'
                      : s > 0 ? 'bg-warning text-warning-foreground' : 'bg-destructive text-destructive-foreground',
                  )}
                >
                  {i + 1}
                </span>
                <span className="line-clamp-2 min-w-0 flex-1 text-sm">{q.q.replace(/[`*$#>]/g, '').slice(0, 220)}</span>
              </button>
              {open && (
                <div className="border-t px-4 py-4 sm:pl-[3.25rem]">
                  <QuestionCard
                    question={q}
                    order={orderOf(q)}
                    answer={answers[q.id]}
                    onChange={() => {}}
                    revealed
                    onSelfScore={q.type === 'open' ? (sc) => onSelfScore(q, sc) : undefined}
                  />
                </div>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------------- */
/* Retour sur une réponse corrigée                                            */
/* ------------------------------------------------------------------------- */

/**
 * Sous la correction : signale une bonne réponse « au hasard », demande la raison
 * d'une erreur (pour le carnet) et propose de revoir la leçon du chapitre.
 */
function AfterCorrection({ question: q, score, confidence, reason }: {
  question: Question
  score: number | null
  confidence?: Confidence
  reason?: Parameters<typeof setMistakeReason>[1]
}) {
  if (score === null) return null // question ouverte pas encore évaluée
  const guessed = score >= 0.99 && confidence === 'hasard'
  const wrong = score < 0.99
  const overconfident = wrong && confidence === 'sur'
  if (!guessed && !wrong) return null

  const chapter = getSubject(q.subject)?.chapters.find((c) => c.id === q.chapter)
  return (
    <div className="mt-4 space-y-4 rounded-md border bg-card px-4 py-3">
      {guessed && (
        <p className="text-sm">
          <strong>Juste, mais au hasard.</strong> Elle compte comme « à revoir » et part dans ton carnet d’erreurs : tu la reverras demain.
        </p>
      )}
      {overconfident && (
        <p className="text-sm text-destructive">
          <strong>Fausse certitude :</strong> tu étais sûr de toi. C’est le type d’erreur à corriger en priorité.
        </p>
      )}
      {wrong && !q.generated && <ReasonPicker value={reason} onChange={(r) => setMistakeReason(q.id, r)} />}
      {chapter && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate({ name: 'lesson', subjectId: q.subject, chapterId: q.chapter })}
        >
          <BookOpen /> Revoir la leçon : {chapter.title}
        </Button>
      )}
    </div>
  )
}

/** Calibration de la série : uniquement les questions dont la confiance a été annoncée */
function sessionCalibration(items: Question[], answers: Record<string, UserAnswer>, confidences: Record<string, Confidence>): Calibration {
  const calib: Calibration = { sur: { n: 0, ok: 0 }, hesitant: { n: 0, ok: 0 }, hasard: { n: 0, ok: 0 } }
  for (const q of items) {
    const c = confidences[q.id]
    if (!c) continue
    calib[c].n++
    if ((grade(q, answers[q.id]) ?? 0) >= 0.99) calib[c].ok++
  }
  return calib
}
