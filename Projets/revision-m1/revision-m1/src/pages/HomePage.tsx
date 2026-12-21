/**
 * Tableau de bord : où j'en suis, quoi réviser aujourd'hui, par où continuer.
 */
import { ArrowRight, CalendarDays, Flame, GraduationCap, Layers, ListChecks, NotebookPen, Play, Shuffle, Target } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  allFlashcards, allQuestions, chapterMastery, dueCards, dueMistakes, isMastered, streak, subjectMastery, subjects, weakestChapters,
} from '@/lib/content'
import type { Question, Subject } from '@/lib/types'
import { buildPlan, upcomingExams, type PlanItem } from '@/lib/plan'
import { CalibrationTable } from '@/components/Metacognition'
import { Button } from '@/components/ui/button'
import { todayKey, useProgress, type Progress } from '@/lib/store'
import { navigate, startCards, startQuiz } from '@/lib/router'
import { selectQuestions } from '@/lib/quiz'
import { shuffle } from '@/lib/random'
import { MasteryBar, Stat, SubjectCode, subjectStyle } from '@/components/bits'

export function HomePage() {
  const progress = useProgress()
  const questions = allQuestions()
  const due = dueCards(allFlashcards(), progress)
  const mastered = questions.filter((q) => isMastered(progress.questions[q.id])).length
  const weak = weakestChapters(progress)
  const today = progress.days[todayKey()] ?? 0
  const totalCards = subjects.reduce((n, s) => n + s.flashcards.length, 0)
  const mistakesDue = dueMistakes(questions, progress)

  return (
    <div className="space-y-10">
      <header>
        <p className="label-caps">Master 1 CRYPTIS · Semestre 1</p>
        <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">Tableau de révision</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {subjects.length} matières, {questions.length} questions et {totalCards} flashcards tirées de tes cours, TD et annales.
        </p>
      </header>

      {/* Chiffres clés */}
      <section className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-md border bg-card p-5 md:grid-cols-4">
        <Stat label="Série en cours" value={<span className="inline-flex items-center gap-1.5"><Flame className={cn('h-5 w-5', streak(progress) ? 'text-warning' : 'text-muted-foreground')} />{streak(progress)} j</span>} />
        <Stat label="Réponses aujourd’hui" value={today} />
        <Stat label="Questions maîtrisées" value={`${mastered}`} hint={`sur ${questions.length}`} />
        <Stat label="À revoir" value={due.length + mistakesDue.length} hint={`${due.length} cartes · ${mistakesDue.length} erreurs`} />
      </section>

      <DailyPlan progress={progress} />

      {/* Session du jour */}
      <section>
        <h2 className="mb-3 font-display text-xl font-semibold">Session du jour</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <QuickAction
            icon={NotebookPen}
            title={mistakesDue.length ? `${mistakesDue.length} erreur${mistakesDue.length > 1 ? 's' : ''} à revoir` : 'Aucune erreur due'}
            text="Ton carnet d’erreurs : chaque question ratée revient à 1, 3 puis 7 jours."
            disabled={!mistakesDue.length}
            onClick={() => startQuiz({ title: 'Carnet d’erreurs · toutes matières', mode: 'train', questions: shuffle(mistakesDue).slice(0, 40) })}
          />
          <QuickAction
            icon={Layers}
            title={due.length ? `Revoir ${due.length} carte${due.length > 1 ? 's' : ''}` : 'Aucune carte due'}
            text="La répétition espacée choisit ce que tu risques d’oublier."
            disabled={!due.length}
            onClick={() => startCards({ title: 'Révision du jour · toutes matières', cards: shuffle(due).slice(0, 60) })}
          />
          <QuickAction
            icon={Target}
            title="Quiz points faibles"
            text="20 questions jamais vues ou ratées, toutes matières confondues."
            onClick={() =>
              startQuiz({
                title: 'Points faibles · toutes matières',
                mode: 'train',
                questions: selectQuestions(questions, progress, { count: 20, focusWeak: true, types: ['mcq', 'tf', 'input'] }),
              })
            }
          />
          <QuickAction
            icon={Shuffle}
            title="Grand mélange"
            text="30 questions au hasard sur tout le semestre, corrigées à la fin."
            onClick={() =>
              startQuiz({
                title: 'Grand mélange du semestre',
                mode: 'exam',
                durationMin: 40,
                questions: selectQuestions(questions, progress, { count: 30, focusWeak: false }),
              })
            }
          />
        </div>
      </section>

      {/* Matières */}
      <section>
        <h2 className="mb-3 font-display text-xl font-semibold">Matières</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {subjects.map((s) => {
            const m = subjectMastery(s, progress)
            const sDue = dueCards(s.flashcards, progress).length
            return (
              <button
                key={s.id}
                style={subjectStyle(s)}
                onClick={() => navigate({ name: 'subject', id: s.id, tab: 'chapitres' })}
                className="group relative flex flex-col overflow-hidden rounded-md border bg-card p-4 pt-5 text-left transition-colors hover:border-[var(--subject)]"
              >
                <span className="subject-tab absolute inset-x-0 top-0 h-1" aria-hidden />
                <div className="flex items-center justify-between gap-2">
                  <SubjectCode subject={s} />
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </div>
                <p className="mt-2 font-display text-lg font-semibold leading-snug">{s.name}</p>
                <p className="tabular mt-1 text-xs text-muted-foreground">
                  {s.chapters.length} chapitres · {s.questions.length} questions · {s.flashcards.length} cartes
                  {sDue > 0 && <span className="font-semibold text-foreground"> · {sDue} à revoir</span>}
                </p>
                <MasteryBar value={m.value} className="mt-auto pt-4" />
              </button>
            )
          })}
        </div>
      </section>

      <MasteryMap progress={progress} />

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Chapitres à retravailler */}
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">À retravailler en priorité</h2>
          {weak.length === 0 ? (
            <p className="rounded-md border border-dashed px-4 py-6 text-sm text-muted-foreground">
              Les chapitres où tu fais des erreurs apparaîtront ici dès tes premiers quiz.
            </p>
          ) : (
            <ul className="divide-y rounded-md border bg-card">
              {weak.map(({ subject, chapter, m }) => (
                <li key={`${subject.id}/${chapter.id}`}>
                  <button
                    className="grid w-full grid-cols-[auto_minmax(0,1fr)_7rem] items-center gap-3 px-4 py-3 text-left hover:bg-muted/50"
                    onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: chapter.id })}
                  >
                    <SubjectCode subject={subject} />
                    <span className="truncate text-sm font-semibold">{chapter.title}</span>
                    <MasteryBar value={m.value} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Activité */}
        <section>
          <h2 className="mb-3 font-display text-xl font-semibold">Régularité</h2>
          <ActivityGrid progress={progress} />
          {progress.calibration.sur.n + progress.calibration.hesitant.n + progress.calibration.hasard.n > 0 && (
            <div className="mt-4 rounded-md border bg-card p-4">
              <p className="label-caps mb-2">Calibration : tes certitudes sont-elles fiables ?</p>
              <CalibrationTable calib={progress.calibration} />
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function QuickAction({ icon: Icon, title, text, onClick, disabled }: {
  icon: typeof Layers; title: string; text: string; onClick: () => void; disabled?: boolean
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="group flex items-start gap-3 rounded-md border bg-card p-4 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-border"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground">
        <Icon className="h-4.5 w-4.5" />
      </span>
      <span className="min-w-0">
        <span className="block font-display font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
      </span>
    </button>
  )
}

/** Grille d'activité des 15 dernières semaines (une case par jour) */
function ActivityGrid({ progress }: { progress: Progress }) {
  const weeks = 15
  const end = new Date()
  // On aligne la grille sur des semaines du lundi au dimanche : la dernière colonne est la semaine en cours
  const sunday = new Date(end)
  sunday.setDate(end.getDate() + (6 - ((end.getDay() + 6) % 7)))
  const start = new Date(sunday)
  start.setDate(sunday.getDate() - (weeks * 7 - 1))
  const days: { key: string; count: number; future: boolean }[] = []
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const key = todayKey(d)
    days.push({ key, count: progress.days[key] ?? 0, future: d > end })
  }
  const max = Math.max(10, ...days.map((d) => d.count))
  const total = days.reduce((n, d) => n + d.count, 0)

  return (
    <div className="rounded-md border bg-card p-4">
      <div className="overflow-x-auto">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[3px]">
          {days.map((d) => (
            <span
              key={d.key}
              title={`${d.key} : ${d.count} réponse${d.count > 1 ? 's' : ''}`}
              className={cn('h-3 w-3 rounded-[2px]', d.future ? 'bg-transparent' : d.count === 0 ? 'bg-muted' : 'bg-primary')}
              style={d.count ? { opacity: 0.25 + 0.75 * Math.min(1, d.count / max) } : undefined}
            />
          ))}
        </div>
      </div>
      <p className="tabular mt-3 text-xs text-muted-foreground">
        {total} réponses et révisions sur les {weeks} dernières semaines
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------------- */
/* Plan du jour                                                               */
/* ------------------------------------------------------------------------- */

/** Quiz de 15 questions sur un chapitre, en privilégiant les questions faibles */
function chapterQuiz(subject: Subject, chapterId: string, title: string, progress: Progress) {
  startQuiz({
    title,
    subjectId: subject.id,
    mode: 'train',
    questions: selectQuestions(subject.questions, progress, { chapters: [chapterId], count: 15, focusWeak: true }),
  })
}

function DailyPlan({ progress }: { progress: Progress }) {
  const plan = buildPlan(progress)
  const exams = upcomingExams(progress)
  const totalMin = plan.reduce((n, x) => n + x.minutes, 0)

  // Session mixte : les erreurs dues puis le chapitre faible de chaque matière du plan,
  // à raison d'environ une question par minute et demie prévue
  const startMixed = () => {
    const picked: Question[] = []
    for (const item of plan) {
      const budget = Math.max(5, Math.round(item.minutes / 1.5))
      const mistakes = shuffle(dueMistakes(item.subject.questions, progress)).slice(0, Math.ceil(budget / 2))
      const weak = item.weakChapter
        ? selectQuestions(item.subject.questions, progress, { chapters: [item.weakChapter.id], count: budget - mistakes.length, focusWeak: true })
        : []
      picked.push(...mistakes, ...weak.filter((q) => !mistakes.includes(q)))
    }
    startQuiz({ title: 'Plan du jour', mode: 'train', questions: shuffle(picked).slice(0, 60) })
  }

  return (
    <section>
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold">Ton plan du jour</h2>
          <p className="text-sm text-muted-foreground">
            Environ {totalMin} min, réparties selon l’approche des examens et ta maîtrise.{' '}
            <button className="text-primary hover:underline" onClick={() => navigate({ name: 'settings' })}>
              {exams.length ? 'Modifier les dates' : 'Ajoute tes dates d’examen'}
            </button>
          </p>
        </div>
        <Button onClick={startMixed} disabled={!plan.length}><Play /> Lancer la session mixte</Button>
      </div>

      {exams.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-2">
          {exams.map((e) => (
            <span key={e.subject.id} className={cn('inline-flex items-center gap-2 rounded-md border bg-card px-2.5 py-1 text-sm', e.days <= 7 && 'border-destructive/60')}>
              <CalendarDays className="h-3.5 w-3.5 text-muted-foreground" />
              <SubjectCode subject={e.subject} className="h-5 min-w-0" />
              <span className="tabular font-semibold">{e.days === 0 ? 'aujourd’hui' : `J-${e.days}`}</span>
            </span>
          ))}
        </div>
      )}

      <ul className="divide-y rounded-md border bg-card">
        {plan.map((item) => <PlanRow key={item.subject.id} item={item} progress={progress} />)}
      </ul>
    </section>
  )
}

function PlanRow({ item, progress }: { item: PlanItem; progress: Progress }) {
  const { subject } = item
  return (
    <li style={subjectStyle(subject)} className="grid gap-3 px-4 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="flex min-w-0 items-center gap-3">
        <span className="tabular w-14 shrink-0 font-display text-lg font-bold">{item.minutes}′</span>
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-semibold">
            <SubjectCode subject={subject} />
            <span className="truncate">{subject.name}</span>
          </p>
          <p className="tabular text-xs text-muted-foreground">
            {item.days !== undefined ? (item.days === 0 ? 'examen aujourd’hui · ' : `examen dans ${item.days} j · `) : ''}
            maîtrise {Math.round(item.mastery * 100)} %
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {item.dueMistakes > 0 && (
          <Button size="sm" variant="outline" onClick={() => navigate({ name: 'subject', id: subject.id, tab: 'erreurs' })}>
            <NotebookPen /> {item.dueMistakes} erreur{item.dueMistakes > 1 ? 's' : ''}
          </Button>
        )}
        {item.dueCards > 0 && (
          <Button size="sm" variant="outline" onClick={() => startCards({ title: `${subject.code} · révision du jour`, subjectId: subject.id, cards: shuffle(dueCards(subject.flashcards, progress)) })}>
            <Layers /> {item.dueCards} carte{item.dueCards > 1 ? 's' : ''}
          </Button>
        )}
        {item.weakChapter && (
          <Button size="sm" variant="outline" onClick={() => chapterQuiz(subject, item.weakChapter!.id, item.weakChapter!.title, progress)}>
            <ListChecks /> <span className="max-w-[14rem] truncate">{item.weakChapter.title}</span>
          </Button>
        )}
        {item.suggestExam && (
          <Button size="sm" onClick={() => navigate({ name: 'subject', id: subject.id, tab: 'examen' })}>
            <GraduationCap /> Examen blanc
          </Button>
        )}
      </div>
    </li>
  )
}

/* ------------------------------------------------------------------------- */
/* Carte de maîtrise : une case par chapitre                                  */
/* ------------------------------------------------------------------------- */

/** Couleur d'une case : gris = pas commencé, puis rouge → orange → bleu → vert */
function cellTone(value: number, started: boolean) {
  if (!started) return 'bg-muted'
  if (value >= 0.8) return 'bg-success'
  if (value >= 0.5) return 'bg-primary'
  if (value >= 0.25) return 'bg-warning'
  return 'bg-destructive'
}

function MasteryMap({ progress }: { progress: Progress }) {
  return (
    <section>
      <h2 className="font-display text-xl font-semibold">Carte de maîtrise</h2>
      <p className="mb-3 text-sm text-muted-foreground">Une case par chapitre. Clique sur une case pour lancer un quiz ciblé sur ce chapitre.</p>
      <div className="rounded-md border bg-card p-4">
        <div className="space-y-2">
          {subjects.map((s) => (
            <div key={s.id} className="grid grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3">
              <button onClick={() => navigate({ name: 'subject', id: s.id, tab: 'chapitres' })} title={s.name}>
                <SubjectCode subject={s} className="w-full" />
              </button>
              <div className="flex flex-wrap gap-1">
                {s.chapters.map((ch, i) => {
                  const m = chapterMastery(s, ch.id, progress)
                  const started = m.questionsSeen + m.cardsSeen > 0
                  const hasQuestions = m.questionsTotal > 0
                  return (
                    <button
                      key={ch.id}
                      disabled={!hasQuestions}
                      title={`${s.code} · ${ch.title} : ${started ? `${Math.round(m.value * 100)} %` : 'pas commencé'}`}
                      aria-label={`${ch.title}, ${started ? `${Math.round(m.value * 100)} pour cent` : 'pas commencé'}`}
                      onClick={() => chapterQuiz(s, ch.id, ch.title, progress)}
                      className={cn(
                        'tabular flex h-7 w-7 items-center justify-center rounded-[3px] font-mono text-[10px] font-bold transition-transform hover:scale-110 disabled:cursor-default disabled:opacity-40 disabled:hover:scale-100',
                        cellTone(m.value, started),
                        started ? 'text-white' : 'text-muted-foreground',
                      )}
                    >
                      {i + 1}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {[['bg-muted', 'pas commencé'], ['bg-destructive', '< 25 %'], ['bg-warning', '25–50 %'], ['bg-primary', '50–80 %'], ['bg-success', '≥ 80 %']].map(([c, l]) => (
            <span key={l} className="inline-flex items-center gap-1.5"><span className={cn('h-3 w-3 rounded-[2px]', c)} />{l}</span>
          ))}
        </div>
      </div>
    </section>
  )
}
