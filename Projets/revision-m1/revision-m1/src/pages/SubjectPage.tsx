/**
 * Page d'une matière : chapitres, entraînement personnalisé, flashcards,
 * examen blanc, exercices générés et carnet d'erreurs.
 */
import { useState } from 'react'
import { BookOpen, BookCheck, CheckCircle2, Circle, Code2, Dices, FileText, GraduationCap, Layers, ListChecks, NotebookPen, Play, RotateCcw, Sparkles, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Question, QuestionType, Subject } from '@/lib/types'
import {
  chapterMastery, dueCards, generatorsOf, getSubject, isExamQuestion, newCards, openMistakes, subjectMastery,
} from '@/lib/content'
import { dismissMistake, markExercise, useProgress, type ErrorReason, type Progress } from '@/lib/store'
import { REASON_LABELS } from '@/components/Metacognition'
import { navigate, startCards, startQuiz, type SubjectTab } from '@/lib/router'
import { LEVEL_LABELS, selectQuestions, TYPE_LABELS } from '@/lib/quiz'
import { shuffle } from '@/lib/random'
import { EmptyState, MasteryBar, Stat, SubjectCode, subjectStyle } from '@/components/bits'
import { Markdown } from '@/components/Markdown'
import { ExerciseContext } from '@/components/CodeTrous'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

const TABS: { id: SubjectTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'chapitres', label: 'Chapitres', icon: BookOpen },
  { id: 'entrainement', label: 'S’entraîner', icon: ListChecks },
  { id: 'cartes', label: 'Flashcards', icon: Layers },
  { id: 'examen', label: 'Examen blanc', icon: GraduationCap },
  { id: 'exercices', label: 'Exercices à volonté', icon: Dices },
  { id: 'pratique', label: 'Pratique (code)', icon: Code2 },
  { id: 'erreurs', label: 'Mes erreurs', icon: NotebookPen },
]

export function SubjectPage({ id, tab }: { id: string; tab: SubjectTab }) {
  const progress = useProgress()
  const subject = getSubject(id)
  if (!subject) return <EmptyState title="Matière introuvable" />

  const m = subjectMastery(subject, progress)
  const lessonsRead = subject.chapters.filter((c) => progress.lessons[`${subject.id}/${c.id}`]).length
  const due = dueCards(subject.flashcards, progress).length
  const hasGenerators = generatorsOf(subject.id).length > 0
  const tabs = TABS.filter((t) => (t.id !== 'exercices' || hasGenerators) && (t.id !== 'pratique' || subject.exercises.length > 0))

  return (
    <div style={subjectStyle(subject)}>
      {/* En-tête de la matière */}
      <header className="mb-6">
        <div className="flex items-center gap-2">
          <SubjectCode subject={subject} />
          {subject.teacher && <span className="text-sm text-muted-foreground">{subject.teacher}</span>}
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-4xl">{subject.name}</h1>
        <p className="mt-2 max-w-3xl text-muted-foreground">{subject.description}</p>

        <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4 lg:max-w-3xl">
          <Stat label="Maîtrise" value={`${Math.round(m.value * 100)} %`} />
          <Stat label="Questions vues" value={`${m.questionsSeen}/${m.questionsTotal}`} />
          <Stat label="Leçons lues" value={`${lessonsRead}/${subject.chapters.length}`} />
          <Stat label="Cartes à revoir" value={due} hint={`${m.cardsTotal} cartes au total`} />
        </div>
        <MasteryBar value={m.value} className="mt-4 max-w-3xl" showLabel={false} />
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate({ name: 'fiche', subjectId: subject.id })}>
            <FileText /> Fiche de synthèse A4
          </Button>
        </div>
      </header>

      {/* Onglets façon intercalaires */}
      <nav className="-mx-4 mb-6 overflow-x-auto border-b px-4 sm:mx-0 sm:px-0" aria-label="Sections de la matière">
        <div className="flex min-w-max gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => navigate({ name: 'subject', id: subject.id, tab: t.id })}
              className={cn(
                '-mb-px inline-flex items-center gap-2 rounded-t-md border border-transparent px-3.5 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground',
                tab === t.id && 'border-border border-b-background bg-background text-foreground',
              )}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              <t.icon className={cn('h-4 w-4', tab === t.id && 'subject-ink')} />
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {tab === 'chapitres' && <ChaptersTab subject={subject} progress={progress} />}
      {tab === 'entrainement' && <TrainingTab subject={subject} progress={progress} />}
      {tab === 'cartes' && <CardsTab subject={subject} progress={progress} />}
      {tab === 'examen' && <ExamTab subject={subject} progress={progress} />}
      {tab === 'exercices' && <GeneratorsTab subject={subject} progress={progress} />}
      {tab === 'pratique' && <PracticeTab subject={subject} progress={progress} />}
      {tab === 'erreurs' && <MistakesTab subject={subject} progress={progress} />}
    </div>
  )
}

/* ------------------------------------------------------------------------- */

function ChaptersTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  return (
    <div className="space-y-6">
      {subject.exam && (
        <div className="rounded-md border border-dashed px-4 py-3 text-sm">
          <span className="label-caps mr-2">L’examen</span>
          <Markdown inline>{subject.exam}</Markdown>
        </div>
      )}
      <ol className="grid gap-3 lg:grid-cols-2">
        {subject.chapters.map((ch, i) => {
          const m = chapterMastery(subject, ch.id, progress)
          const read = !!progress.lessons[`${subject.id}/${ch.id}`]
          const questions = subject.questions.filter((q) => q.chapter === ch.id)
          const cards = subject.flashcards.filter((c) => c.chapter === ch.id)
          return (
            <li key={ch.id} className="flex flex-col rounded-md border bg-card p-4">
              <button
                className="group flex items-start gap-3 text-left"
                onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: ch.id })}
              >
                <span className="tabular mt-0.5 font-mono text-sm font-bold subject-ink">{String(i + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-display text-lg font-semibold leading-snug group-hover:underline">
                    {ch.title}
                    {read && <BookCheck className="h-4 w-4 shrink-0 text-success" aria-label="Leçon lue" />}
                  </span>
                  <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">{ch.summary}</span>
                </span>
              </button>
              <div className="mt-auto pt-4">
                <MasteryBar value={m.value} />
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: ch.id })}>
                    <BookOpen /> Leçon
                  </Button>
                  {questions.length > 0 && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        startQuiz({
                          title: ch.title,
                          subjectId: subject.id,
                          mode: 'train',
                          questions: selectQuestions(questions, progress, { count: 15, focusWeak: true }),
                        })
                      }
                    >
                      <ListChecks /> Quiz · {questions.length}
                    </Button>
                  )}
                  {cards.length > 0 && (
                    <Button size="sm" variant="outline" onClick={() => startCards({ title: ch.title, subjectId: subject.id, cards: shuffle(cards) })}>
                      <Layers /> Cartes · {cards.length}
                    </Button>
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/* ------------------------------------------------------------------------- */

/** Pastille sélectionnable (filtres) */
function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        'rounded-[4px] border px-2.5 py-1.5 text-sm transition-colors',
        on ? 'border-foreground/70 bg-foreground text-background' : 'bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function TrainingTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const [chapters, setChapters] = useState<string[]>(subject.chapters.map((c) => c.id))
  const [types, setTypes] = useState<QuestionType[]>(['mcq', 'tf', 'input', 'open'])
  const [levels, setLevels] = useState<number[]>([1, 2, 3])
  const [count, setCount] = useState(20)
  const [focusWeak, setFocusWeak] = useState(true)
  const [mode, setMode] = useState<'train' | 'exam'>('train')

  const toggle = <T,>(list: T[], v: T, set: (l: T[]) => void) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  const matching = subject.questions.filter(
    (q) => chapters.includes(q.chapter) && types.includes(q.type) && levels.includes(q.level),
  )
  const countByType = (t: QuestionType) => subject.questions.filter((q) => q.type === t && chapters.includes(q.chapter)).length

  const start = () =>
    startQuiz({
      title: chapters.length === subject.chapters.length ? `${subject.name} · série personnalisée` : `${subject.code} · ${chapters.length} chapitre(s)`,
      subjectId: subject.id,
      mode,
      questions: selectQuestions(subject.questions, progress, { chapters, types, levels, count, focusWeak }),
    })

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="space-y-7">
        <fieldset>
          <div className="mb-2 flex items-center justify-between">
            <legend className="label-caps">Chapitres</legend>
            <div className="flex gap-3 text-xs">
              <button className="text-primary hover:underline" onClick={() => setChapters(subject.chapters.map((c) => c.id))}>Tous</button>
              <button className="text-primary hover:underline" onClick={() => setChapters([])}>Aucun</button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {subject.chapters.map((c, i) => (
              <Chip key={c.id} on={chapters.includes(c.id)} onClick={() => toggle(chapters, c.id, setChapters)}>
                <span className="font-mono text-xs opacity-60">{i + 1}.</span> {c.title}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label-caps mb-2">Types de questions</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TYPE_LABELS) as QuestionType[]).map((t) => (
              <Chip key={t} on={types.includes(t)} onClick={() => toggle(types, t, setTypes)}>
                {TYPE_LABELS[t]} <span className="tabular opacity-60">· {countByType(t)}</span>
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label-caps mb-2">Difficulté</legend>
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3].map((l) => (
              <Chip key={l} on={levels.includes(l)} onClick={() => toggle(levels, l, setLevels)}>{LEVEL_LABELS[l]}</Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label-caps mb-2">Nombre de questions</legend>
          <div className="flex flex-wrap gap-2">
            {[10, 20, 40, 9999].map((n) => (
              <Chip key={n} on={count === n} onClick={() => setCount(n)}>{n === 9999 ? 'Toutes' : n}</Chip>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="label-caps mb-2">Correction</legend>
          <div className="flex flex-wrap gap-2">
            <Chip on={mode === 'train'} onClick={() => setMode('train')}>Immédiate, question par question</Chip>
            <Chip on={mode === 'exam'} onClick={() => setMode('exam')}>À la fin, comme une copie</Chip>
          </div>
        </fieldset>

        <div className="flex items-center gap-3">
          <Switch id="focus-weak" checked={focusWeak} onCheckedChange={setFocusWeak} />
          <Label htmlFor="focus-weak" className="cursor-pointer text-sm">
            Priorité aux questions jamais vues ou ratées
          </Label>
        </div>
      </div>

      <aside className="h-fit rounded-md border bg-card p-5 lg:sticky lg:top-6">
        <p className="label-caps">Ta série</p>
        <p className="tabular mt-2 font-display text-4xl font-bold">{Math.min(count, matching.length)}</p>
        <p className="text-sm text-muted-foreground">questions parmi {matching.length} disponibles</p>
        <Button className="mt-5 w-full" size="lg" onClick={start} disabled={!matching.length}>
          <Play /> Commencer
        </Button>
      </aside>
    </div>
  )
}

/* ------------------------------------------------------------------------- */

function CardsTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const due = dueCards(subject.flashcards, progress)
  const fresh = newCards(subject.flashcards, progress)
  const [browse, setBrowse] = useState<string | null>(null)

  return (
    <div className="space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <ActionTile
          title="Cartes à revoir"
          count={due.length}
          text="Celles que la répétition espacée te repropose aujourd’hui."
          action="Réviser"
          disabled={!due.length}
          onClick={() => startCards({ title: `${subject.code} · révision du jour`, subjectId: subject.id, cards: shuffle(due) })}
        />
        <ActionTile
          title="Nouvelles cartes"
          count={fresh.length}
          text="Jamais vues. On les apprend par paquets de 20."
          action="Apprendre 20 cartes"
          disabled={!fresh.length}
          onClick={() => startCards({ title: `${subject.code} · nouvelles cartes`, subjectId: subject.id, cards: fresh.slice(0, 20) })}
        />
        <ActionTile
          title="Tout le paquet"
          count={subject.flashcards.length}
          text="Bachotage complet, dans le désordre."
          action="Tout réviser"
          disabled={!subject.flashcards.length}
          onClick={() => startCards({ title: `${subject.code} · paquet complet`, subjectId: subject.id, cards: shuffle(subject.flashcards) })}
        />
      </div>

      <section>
        <h2 className="mb-3 font-display text-lg font-semibold">Parcourir par chapitre</h2>
        <div className="space-y-2">
          {subject.chapters.map((ch) => {
            const cards = subject.flashcards.filter((c) => c.chapter === ch.id)
            if (!cards.length) return null
            const open = browse === ch.id
            return (
              <div key={ch.id} className="rounded-md border bg-card">
                <div className="flex items-center justify-between gap-3 px-4 py-3">
                  <button className="min-w-0 flex-1 text-left font-semibold hover:underline" onClick={() => setBrowse(open ? null : ch.id)} aria-expanded={open}>
                    {ch.title} <span className="tabular font-normal text-muted-foreground">· {cards.length}</span>
                  </button>
                  <Button size="sm" variant="outline" onClick={() => startCards({ title: ch.title, subjectId: subject.id, cards: shuffle(cards) })}>
                    <Play /> Réviser
                  </Button>
                </div>
                {open && (
                  <dl className="divide-y border-t">
                    {cards.map((c) => (
                      <div key={c.id} className="grid gap-2 px-4 py-3 sm:grid-cols-2 sm:gap-6">
                        <dt><Markdown className="text-sm font-semibold">{c.front}</Markdown></dt>
                        <dd><Markdown className="text-sm text-muted-foreground">{c.back}</Markdown></dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

function ActionTile({ title, count, text, action, onClick, disabled }: {
  title: string; count: number; text: string; action: string; onClick: () => void; disabled?: boolean
}) {
  return (
    <div className="flex flex-col rounded-md border bg-card p-4">
      <p className="label-caps">{title}</p>
      <p className="tabular mt-1 font-display text-3xl font-bold">{count}</p>
      <p className="mt-1 flex-1 text-sm text-muted-foreground">{text}</p>
      <Button className="mt-4" variant={disabled ? 'outline' : 'default'} onClick={onClick} disabled={disabled}>{action}</Button>
    </div>
  )
}

/* ------------------------------------------------------------------------- */

function ExamTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const [size, setSize] = useState(30)
  const [withOpen, setWithOpen] = useState(true)
  const [onlyAnnales, setOnlyAnnales] = useState(false)
  const history = progress.exams.filter((e) => e.subject === subject.id).slice(-12)
  const annalesCount = subject.questions.filter(isExamQuestion).length
  const pool = subject.questions.filter((q) => (withOpen || q.type !== 'open') && (!onlyAnnales || isExamQuestion(q)))

  // Tirage équilibré : on pioche à tour de rôle dans chaque chapitre jusqu'à avoir le compte
  const start = () => {
    const piles = subject.chapters.map((ch) => shuffle(pool.filter((q) => q.chapter === ch.id))).filter((p) => p.length)
    const picked: Question[] = []
    while (picked.length < size && piles.some((p) => p.length)) {
      for (const pile of shuffle(piles)) {
        const q = pile.pop()
        if (q && picked.length < size) picked.push(q)
      }
    }
    startQuiz({
      title: `Examen blanc · ${subject.name}${onlyAnnales ? ' (annales)' : ''}`,
      subjectId: subject.id,
      mode: 'exam',
      questions: picked,
      durationMin: Math.round(picked.length * 1.5),
    })
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <p className="max-w-2xl text-muted-foreground">
          Des questions tirées dans tous les chapitres, un chronomètre, pas de correction avant d’avoir rendu ta copie.
          Les questions ouvertes s’auto-corrigent à la fin, en comparant avec la réponse attendue.
        </p>
        <div className="mt-6 space-y-6">
          <fieldset>
            <legend className="label-caps mb-2">Format</legend>
            <div className="flex flex-wrap gap-2">
              {[15, 30, 50].map((n) => (
                <Chip key={n} on={size === n} onClick={() => setSize(n)}>
                  {n} questions · {Math.round(n * 1.5)} min
                </Chip>
              ))}
            </div>
          </fieldset>
          {annalesCount > 0 && (
            <fieldset>
              <legend className="label-caps mb-2">Questions</legend>
              <div className="flex flex-wrap gap-2">
                <Chip on={!onlyAnnales} onClick={() => setOnlyAnnales(false)}>Tout le cours · {subject.questions.length}</Chip>
                <Chip on={onlyAnnales} onClick={() => setOnlyAnnales(true)}>Annales uniquement · {annalesCount}</Chip>
              </div>
              {onlyAnnales && annalesCount < size && (
                <p className="mt-2 text-xs text-muted-foreground">Seulement {annalesCount} questions d’annales : l’examen sera plus court.</p>
              )}
            </fieldset>
          )}
          <div className="flex items-center gap-3">
            <Switch id="with-open" checked={withOpen} onCheckedChange={setWithOpen} />
            <Label htmlFor="with-open" className="cursor-pointer text-sm">Inclure les questions ouvertes (type annale)</Label>
          </div>
          <Button size="lg" onClick={start} disabled={!pool.length}>
            <Timer /> Lancer l’examen blanc
          </Button>
        </div>
      </div>

      <aside className="rounded-md border bg-card p-5">
        <p className="label-caps">Mes notes</p>
        {history.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Aucun examen blanc pour l’instant.</p>
        ) : (
          <>
            <GradeChart grades={history.map((h) => h.grade)} />
            <ul className="mt-3 divide-y text-sm">
              {[...history].reverse().slice(0, 6).map((h) => (
                <li key={h.date} className="tabular flex justify-between py-1.5">
                  <span className="text-muted-foreground">{new Date(h.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · {h.questions} q.</span>
                  <span className={cn('font-bold', h.grade >= 10 ? 'text-success' : 'text-destructive')}>{h.grade.toLocaleString('fr-FR')}/20</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>
    </div>
  )
}

/** Mini-courbe des notes d'examen blanc, avec la ligne des 10/20 */
function GradeChart({ grades }: { grades: number[] }) {
  const W = 260, H = 90, pad = 8
  const x = (i: number) => (grades.length === 1 ? W / 2 : pad + (i * (W - 2 * pad)) / (grades.length - 1))
  const y = (g: number) => H - pad - (g / 20) * (H - 2 * pad)
  const path = grades.map((g, i) => `${i ? 'L' : 'M'}${x(i)},${y(g)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label="Évolution des notes">
      <line x1={pad} x2={W - pad} y1={y(10)} y2={y(10)} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" strokeWidth={1} opacity={0.5} />
      <text x={W - pad} y={y(10) - 3} textAnchor="end" fontSize="9" fill="hsl(var(--muted-foreground))">10/20</text>
      <path d={path} fill="none" stroke="var(--subject)" strokeWidth={2} />
      {grades.map((g, i) => (
        <circle key={i} cx={x(i)} cy={y(g)} r={i === grades.length - 1 ? 4 : 2.5} fill="var(--subject)" />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------------- */

function GeneratorsTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const gens = generatorsOf(subject.id)
  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-muted-foreground">
        Ces exercices sont fabriqués à la volée avec des valeurs aléatoires : tu peux t’entraîner autant que tu veux
        sur les calculs qui tombent à l’examen. Chaque réponse est accompagnée de la démarche complète.
      </p>
      <Button onClick={() => startQuiz({ title: `${subject.code} · tous les exercices mélangés`, subjectId: subject.id, mode: 'train', generatorIds: gens.map((g) => g.id) })}>
        <Sparkles /> Tout mélanger
      </Button>
      <div className="grid gap-3 md:grid-cols-2">
        {gens.map((g) => {
          const stat = progress.questions[`gen:${g.id}`]
          const ch = subject.chapters.find((c) => c.id === g.chapter)
          const recent = stat?.hist ?? []
          return (
            <div key={g.id} className="flex flex-col rounded-md border bg-card p-4">
              <p className="label-caps">{ch?.title}</p>
              <p className="mt-1 font-display text-lg font-semibold">{g.title}</p>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{g.description}</p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="tabular text-xs text-muted-foreground">
                  {stat ? `${stat.n} tentative${stat.n > 1 ? 's' : ''} · ${recent.filter((s) => s >= 0.99).length}/${recent.length} récentes justes` : 'Jamais tenté'}
                </span>
                <Button size="sm" onClick={() => startQuiz({ title: g.title, subjectId: subject.id, mode: 'train', generatorIds: [g.id] })}>
                  <Play /> S’entraîner
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------------- */

/**
 * Exercices pratiques : la liste à gauche (cochée quand l'exercice est réussi),
 * l'exercice choisi à droite. Un exercice est réussi quand toutes ses cases sont
 * justes, ou quand ses tests passent à l'exécution.
 */
function PracticeTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const key = (exId: string) => `${subject.id}/${exId}`
  const isDone = (exId: string) => !!progress.exercises[key(exId)]?.done
  // Par défaut : le premier exercice pas encore réussi
  const [currentId, setCurrentId] = useState(
    () => subject.exercises.find((e) => !isDone(e.id))?.id ?? subject.exercises[0]?.id,
  )
  const current = subject.exercises.find((e) => e.id === currentId) ?? subject.exercises[0]
  const done = subject.exercises.filter((e) => isDone(e.id)).length
  const chapterTitle = (id: string) => subject.chapters.find((c) => c.id === id)?.title ?? id

  return (
    <div className="grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <p className="text-sm text-muted-foreground">
          Complète le code, puis <strong>Vérifier</strong>. Les exercices Python peuvent aussi être <strong>exécutés</strong> dans
          le navigateur, avec des tests cachés.
        </p>
        <p className="tabular mt-3 text-sm font-semibold">{done} / {subject.exercises.length} réussis</p>
        <MasteryBar value={done / subject.exercises.length} className="mt-1" showLabel={false} />
        <ul className="mt-4 space-y-1">
          {subject.exercises.map((e) => (
            <li key={e.id}>
              <button
                onClick={() => setCurrentId(e.id)}
                className={cn(
                  'flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left text-sm',
                  e.id === current?.id ? 'bg-accent font-semibold text-accent-foreground' : 'hover:bg-muted',
                )}
              >
                {isDone(e.id) ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground/50" />}
                <span>{e.title}</span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {current && (
        <article key={current.id} className="min-w-0">
          <p className="label-caps">{chapterTitle(current.chapter)}</p>
          <h2 className="mt-1 flex items-center gap-2 font-display text-2xl font-bold">
            {current.title}
            {isDone(current.id) && <CheckCircle2 className="h-5 w-5 text-success" aria-label="réussi" />}
          </h2>
          <ExerciseContext.Provider value={{ onSolved: () => markExercise(key(current.id), true) }}>
            <Markdown className="mt-4">{current.body}</Markdown>
          </ExerciseContext.Provider>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: current.chapter })}>
              <BookOpen /> Revoir la leçon
            </Button>
            {(() => {
              const i = subject.exercises.findIndex((e) => e.id === current.id)
              const next = subject.exercises[i + 1]
              return next ? (
                <Button size="sm" onClick={() => { setCurrentId(next.id); window.scrollTo({ top: 0 }) }}>
                  Exercice suivant : {next.title}
                </Button>
              ) : null
            })()}
          </div>
        </article>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------------- */

type MistakeFilter = ErrorReason | 'certitude' | 'sans' | 'tout'

function MistakesTab({ subject, progress }: { subject: Subject; progress: Progress }) {
  const [filter, setFilter] = useState<MistakeFilter>('tout')
  const now = Date.now()
  const open = openMistakes(subject.questions, progress)
  const due = open.filter((q) => progress.mistakes[q.id].due <= now)
  const resolved = subject.questions.filter((q) => progress.mistakes[q.id]?.resolved).length

  if (!open.length) {
    return (
      <EmptyState title="Carnet d’erreurs vide">
        Chaque question ratée (ou réussie au hasard) arrive ici. Elle en sort après trois réussites espacées : le lendemain, 3 jours après, puis une semaine après.
        {resolved > 0 && ` ${resolved} question${resolved > 1 ? 's' : ''} déjà sortie${resolved > 1 ? 's' : ''} du carnet.`}
      </EmptyState>
    )
  }

  // Filtres par raison : on n'affiche que ceux qui ont au moins une entrée
  const matches = (q: Question, f: MistakeFilter) => {
    const m = progress.mistakes[q.id]
    return f === 'tout' || (f === 'certitude' ? !!m.overconfident : f === 'sans' ? !m.reason : m.reason === f)
  }
  const filters: { id: MistakeFilter; label: string }[] = [
    { id: 'tout' as MistakeFilter, label: 'Toutes' },
    { id: 'certitude' as MistakeFilter, label: 'Fausses certitudes' },
    ...(Object.keys(REASON_LABELS) as ErrorReason[]).map((r) => ({ id: r as MistakeFilter, label: REASON_LABELS[r] })),
    { id: 'sans' as MistakeFilter, label: 'Raison non notée' },
  ].filter((f) => f.id === 'tout' || open.some((q) => matches(q, f.id)))
  const shown = open
    .filter((q) => matches(q, filter))
    .sort((a, b) => progress.mistakes[a.id].due - progress.mistakes[b.id].due)

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-x-6 rounded-md border bg-card p-4 sm:max-w-xl">
        <Stat label="À revoir aujourd’hui" value={due.length} />
        <Stat label="En attente" value={open.length - due.length} hint="pas encore dues" />
        <Stat label="Sorties du carnet" value={resolved} hint="3 réussites espacées" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button disabled={!due.length} onClick={() => startQuiz({ title: `${subject.code} · erreurs du jour`, subjectId: subject.id, mode: 'train', questions: shuffle(due) })}>
          <RotateCcw /> Revoir les {due.length} erreur{due.length > 1 ? 's' : ''} du jour
        </Button>
        <Button variant="outline" onClick={() => startQuiz({ title: `${subject.code} · tout le carnet`, subjectId: subject.id, mode: 'train', questions: shuffle(open) })}>
          Tout le carnet ({open.length})
        </Button>
      </div>

      {filters.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <Chip key={f.id} on={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label} <span className="tabular opacity-60">· {open.filter((q) => matches(q, f.id)).length}</span>
            </Chip>
          ))}
        </div>
      )}

      <ul className="divide-y rounded-md border bg-card">
        {shown.map((q) => {
          const m = progress.mistakes[q.id]
          const chapter = subject.chapters.find((c) => c.id === q.chapter)
          const isDue = m.due <= now
          return (
            <li key={q.id} className="flex items-start gap-3 px-4 py-3 text-sm">
              <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', isDue ? 'bg-destructive' : 'bg-muted-foreground/40')} />
              <span className="min-w-0 flex-1">
                <Markdown inline className="line-clamp-2">{q.q.split('\n')[0]}</Markdown>
                <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <button className="hover:text-foreground hover:underline" onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: q.chapter })}>
                    {chapter?.title}
                  </button>
                  <span>{isDue ? 'à revoir aujourd’hui' : `prochaine révision ${formatDue(m.due - now)}`}</span>
                  <span className="tabular" title="Réussites espacées">{m.step}/3 ✓</span>
                  {m.overconfident && <span className="font-semibold text-destructive">fausse certitude</span>}
                  {m.reason && <span className="font-semibold text-warning">{REASON_LABELS[m.reason]}</span>}
                </span>
              </span>
              <Button size="sm" variant="ghost" className="shrink-0 text-xs" onClick={() => dismissMistake(q.id)} title="Retirer du carnet">
                Je la connais
              </Button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

/** « dans 3 j », « demain »... pour la prochaine révision d'une erreur */
function formatDue(ms: number): string {
  const days = Math.ceil(ms / (24 * 60 * 60 * 1000))
  return days <= 1 ? 'demain' : `dans ${days} j`
}
