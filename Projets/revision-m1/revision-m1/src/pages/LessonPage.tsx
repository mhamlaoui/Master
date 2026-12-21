/**
 * Lecture d'une leçon (fiche de cours d'un chapitre) avec sommaire,
 * puis accès direct au quiz et aux flashcards du chapitre.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookCheck, BookOpen, Brain, Layers, ListChecks, NotebookPen, PenLine } from 'lucide-react'
import { cn } from '@/lib/utils'
import { chapterMastery, getSubject } from '@/lib/content'
import { addNote, markLessonRead, useProgress, visibleNotes } from '@/lib/store'
import { navigate, startCards, startQuiz } from '@/lib/router'
import { selectQuestions } from '@/lib/quiz'
import { shuffle } from '@/lib/random'
import { Markdown, slugify } from '@/components/Markdown'
import { MasteryBar, SubjectCode, subjectStyle } from '@/components/bits'
import { Button } from '@/components/ui/button'
import { hasEnonces, LessonBody, type LessonMode } from '@/components/LessonModes'
import { SelectionTools } from '@/components/SelectionTools'
import { useCapability } from '@/lib/claude'
import { LessonNotes, useNoteHighlights } from '@/components/LessonNotes'

export function LessonPage({ subjectId, chapterId }: { subjectId: string; chapterId: string }) {
  const progress = useProgress()
  const subject = getSubject(subjectId)
  const chapterIndex = subject?.chapters.findIndex((c) => c.id === chapterId) ?? -1
  const chapter = subject?.chapters[chapterIndex]
  const [mode, setMode] = useState<LessonMode>('lecture')
  // Nouveau chapitre : on revient en lecture simple
  useEffect(() => setMode('lecture'), [subjectId, chapterId])

  // Notes personnelles : la leçon est la zone surveillée pour les sélections et le surlignage
  const lessonRef = useRef<HTMLDivElement>(null)
  const lessonKey = `${subjectId}/${chapterId}`
  const notes = visibleNotes(progress, lessonKey)
  const [editNoteId, setEditNoteId] = useState<string | null>(null)
  const canExplain = useCapability('sample')
  useNoteHighlights(lessonRef, notes, [mode, chapterId])
  const createNote = (quote: string, text?: string) => {
    setEditNoteId(addNote(lessonKey, text ?? '', quote))
  }

  // Sommaire construit à partir des titres ## et ### de la leçon
  const toc = useMemo(() => {
    if (!chapter) return []
    const items: { level: number; text: string; id: string }[] = []
    let inCode = false
    for (const line of chapter.lesson.split('\n')) {
      if (line.startsWith('```')) inCode = !inCode
      const m = !inCode && /^(##|###)\s+(.+)$/.exec(line)
      if (m) {
        const text = m[2].replace(/[*`$]/g, '').trim()
        items.push({ level: m[1].length, text, id: slugify(text) })
      }
    }
    return items
  }, [chapter])

  // Titre actif dans le sommaire, suivi au défilement
  const [active, setActive] = useState<string>('')
  useEffect(() => {
    const headings = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[]
    if (!headings.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -70% 0px' },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [toc])

  if (!subject || !chapter) {
    return <p className="py-16 text-center">Chapitre introuvable.</p>
  }

  const read = !!progress.lessons[`${subject.id}/${chapter.id}`]
  const questions = subject.questions.filter((q) => q.chapter === chapter.id)
  const cards = subject.flashcards.filter((c) => c.chapter === chapter.id)
  const m = chapterMastery(subject, chapter.id, progress)
  const prev = subject.chapters[chapterIndex - 1]
  const next = subject.chapters[chapterIndex + 1]

  const quiz = () =>
    startQuiz({
      title: chapter.title,
      subjectId: subject.id,
      mode: 'train',
      questions: selectQuestions(questions, progress, { chapters: [chapter.id], count: 15, focusWeak: true }),
    })

  return (
    <div style={subjectStyle(subject)}>
      <button
        onClick={() => navigate({ name: 'subject', id: subject.id, tab: 'chapitres' })}
        className="mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> <SubjectCode subject={subject} /> {subject.name}
      </button>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_15rem]">
        <article className="paper-grid paper-margin min-w-0 rounded-md border px-5 py-8 sm:pl-14 sm:pr-10">
          <header className="mb-8">
            <p className="label-caps subject-ink">Chapitre {chapterIndex + 1} / {subject.chapters.length}</p>
            <h1 className="mt-1 font-display text-3xl font-bold leading-tight sm:text-4xl">{chapter.title}</h1>
            <p className="mt-3 max-w-2xl text-muted-foreground">{chapter.summary}</p>
            <ModeSwitch mode={mode} onChange={setMode} canRedo={hasEnonces(chapter.lesson)} />
            <p className="mt-3 text-xs text-muted-foreground">
              Astuce : sélectionne un passage pour {canExplain ? 'te le faire expliquer par Claude ou ' : ''}l’annoter.
              {notes.length > 0 && (
                <>
                  {' '}
                  <button
                    className="inline-flex items-center gap-1 font-semibold text-foreground underline-offset-2 hover:underline"
                    onClick={() => document.getElementById('mes-notes')?.scrollIntoView({ behavior: 'smooth' })}
                  >
                    <NotebookPen className="h-3.5 w-3.5" /> {notes.length} note{notes.length > 1 ? 's' : ''}
                  </button>
                </>
              )}
            </p>
          </header>

          <div ref={lessonRef}>
            {mode === 'lecture' ? (
              <Markdown className="max-w-[72ch]" glossarySubject={subject.id}>{chapter.lesson}</Markdown>
            ) : (
              <LessonBody key={`${chapter.id}-${mode}`} markdown={chapter.lesson} mode={mode} />
            )}
          </div>
          <SelectionTools rootRef={lessonRef} subject={subject.name} chapter={chapter.title} onNote={createNote} />

          <LessonNotes lessonKey={lessonKey} rootRef={lessonRef} editId={editNoteId} onEdited={() => setEditNoteId(null)} />

          {/* Passage à l'action en fin de leçon */}
          <section className="mt-12 rounded-md border bg-card p-5">
            <p className="font-display text-lg font-semibold">Et maintenant, vérifie que c’est acquis</p>
            <MasteryBar value={m.value} className="mt-3 max-w-sm" />
            <div className="mt-4 flex flex-wrap gap-2">
              {questions.length > 0 && (
                <Button onClick={quiz}>
                  <ListChecks /> Quiz du chapitre ({Math.min(15, questions.length)} questions)
                </Button>
              )}
              {cards.length > 0 && (
                <Button variant="outline" onClick={() => startCards({ title: chapter.title, subjectId: subject.id, cards: shuffle(cards) })}>
                  <Layers /> {cards.length} flashcards
                </Button>
              )}
              <Button variant={read ? 'secondary' : 'ghost'} onClick={() => markLessonRead(subject.id, chapter.id, !read)}>
                <BookCheck /> {read ? 'Leçon lue' : 'Marquer comme lue'}
              </Button>
            </div>
          </section>

          <nav className="mt-8 flex flex-wrap justify-between gap-3">
            {prev ? (
              <Button variant="ghost" onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: prev.id })}>
                <ArrowLeft /> {prev.title}
              </Button>
            ) : <span />}
            {next && (
              <Button variant="ghost" onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: next.id })}>
                {next.title} <ArrowRight />
              </Button>
            )}
          </nav>
        </article>

        {toc.length > 2 && (
          <aside className="hidden xl:block">
            <div className="sticky top-6">
              <p className="label-caps mb-2">Dans ce chapitre</p>
              <ul className="space-y-1 border-l text-sm">
                {toc.map((t) => (
                  <li key={t.id}>
                    <a
                      href={`#${t.id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(t.id)?.scrollIntoView({ behavior: 'smooth' })
                      }}
                      className={cn(
                        '-ml-px block border-l-2 border-transparent py-0.5 text-muted-foreground hover:text-foreground',
                        t.level === 3 ? 'pl-6 text-[13px]' : 'pl-3',
                        active === t.id && 'border-[var(--subject)] font-semibold text-foreground',
                      )}
                    >
                      {t.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

/** Choix de la façon de travailler la leçon */
function ModeSwitch({ mode, onChange, canRedo }: { mode: LessonMode; onChange: (m: LessonMode) => void; canRedo: boolean }) {
  const modes: { id: LessonMode; label: string; icon: typeof BookOpen; hint: string }[] = [
    { id: 'lecture', label: 'Lire', icon: BookOpen, hint: 'Toute la leçon visible' },
    { id: 'rappel', label: 'Mode rappel', icon: Brain, hint: 'Chaque section est cachée : rappelle-toi son contenu avant de la dévoiler' },
    ...(canRedo ? [{ id: 'refaire' as LessonMode, label: 'Refaire les exercices', icon: PenLine, hint: 'Énoncés visibles, corrections cachées tant que tu n’as pas fait ta version' }] : []),
  ]
  const current = modes.find((m) => m.id === mode)
  return (
    <div className="mt-5">
      <div className="inline-flex flex-wrap rounded-md border bg-card p-1" role="group" aria-label="Façon de travailler la leçon">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => onChange(m.id)}
            aria-pressed={mode === m.id}
            className={cn(
              'inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm',
              mode === m.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <m.icon className="h-4 w-4" /> {m.label}
          </button>
        ))}
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{current?.hint}</p>
    </div>
  )
}
