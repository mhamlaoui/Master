/**
 * Session de flashcards avec répétition espacée.
 * Espace (ou clic) pour retourner la carte, puis 1-4 pour dire si on la connaissait.
 * Une carte « à revoir » revient à la fin de la session.
 */
import { useEffect, useState } from 'react'
import { ArrowLeft, RotateCcw, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Flashcard } from '@/lib/types'
import { getSubject } from '@/lib/content'
import { getProgress, saveCard } from '@/lib/store'
import { nextCardState, previewDelay, RATING_LABELS, type Rating } from '@/lib/srs'
import { navigate, startCards, type CardSession } from '@/lib/router'
import { Markdown } from '@/components/Markdown'
import { Kbd, MasteryBar, SubjectCode } from '@/components/bits'
import { Button } from '@/components/ui/button'

const RATING_STYLE: Record<Rating, string> = {
  1: 'border-destructive/50 hover:bg-destructive/10 text-destructive',
  2: 'border-warning/50 hover:bg-warning/10 text-warning',
  3: 'border-primary/50 hover:bg-primary/10 text-primary',
  4: 'border-success/50 hover:bg-success/10 text-success',
}

export function CardsPage({ session }: { session: CardSession }) {
  const [queue, setQueue] = useState<Flashcard[]>(session.cards)
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState<{ card: Flashcard; rating: Rating }[]>([])
  const card = queue[0]
  const total = session.cards.length
  const known = new Set(done.filter((d) => d.rating >= 3).map((d) => d.card.id)).size

  const rate = (rating: Rating) => {
    if (!card || !flipped) return
    saveCard(card.id, nextCardState(getProgress().cards[card.id], rating))
    setDone((d) => [...d, { card, rating }])
    // Carte oubliée : on la remet en fin de file pour la revoir pendant la session
    setQueue((q) => (rating === 1 ? [...q.slice(1), card] : q.slice(1)))
    setFlipped(false)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
      const n = Number(e.key)
      if (n >= 1 && n <= 4) rate(n as Rating)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const goBack = () => navigate(session.subjectId ? { name: 'subject', id: session.subjectId, tab: 'cartes' } : { name: 'home' })

  /* Fin de session */
  if (!card) {
    const forgotten = [...new Map(done.filter((d) => d.rating <= 2).map((d) => [d.card.id, d.card])).values()]
    return (
      <div className="mx-auto max-w-2xl">
        <p className="label-caps">Session terminée</p>
        <h1 className="font-display text-2xl font-semibold">{session.title}</h1>
        <div className="mt-6 rounded-md border bg-card p-6">
          <p className="tabular font-display text-5xl font-bold">
            {known}<span className="text-2xl text-muted-foreground">/{total}</span>
          </p>
          <p className="mt-2 text-muted-foreground">cartes sues du premier coup ou après révision. Les cartes difficiles reviendront plus tôt.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {forgotten.length > 0 && (
            <Button onClick={() => startCards({ ...session, title: `À retravailler · ${session.title}`, cards: forgotten })}>
              <RotateCcw /> Revoir les {forgotten.length} cartes difficiles
            </Button>
          )}
          <Button variant="outline" onClick={goBack}><ArrowLeft /> Retour</Button>
        </div>
      </div>
    )
  }

  const subject = getSubject(card.subject)
  const chapter = subject?.chapters.find((c) => c.id === card.chapter)
  const state = getProgress().cards[card.id]

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="label-caps">Flashcards</p>
          <h1 className="truncate font-display text-xl font-semibold">{session.title}</h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => setQueue([])}>
          <Square className="h-3.5 w-3.5" /> Terminer
        </Button>
      </div>

      <div className="mb-5">
        <div className="tabular mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span>{done.length} révisées · {queue.length} restantes</span>
          <span>{known} sues</span>
        </div>
        <MasteryBar value={Math.min(1, done.length / Math.max(total, done.length + queue.length))} showLabel={false} />
      </div>

      <div className="flip-scene">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className={cn('flip-card w-full text-left', flipped && 'flipped')}
          aria-label={flipped ? 'Voir le recto' : 'Retourner la carte'}
        >
          {/* Recto */}
          <div className="flip-face paper-grid paper-margin flex min-h-[18rem] flex-col rounded-md border px-6 py-5 shadow-sm sm:pl-14">
            <CardHeader subjectCode={subject} chapterTitle={chapter?.title} side="Question" />
            <div className="flex flex-1 items-center py-6">
              <Markdown className="w-full text-xl font-medium leading-relaxed">{card.front}</Markdown>
            </div>
            <p className="text-center text-xs text-muted-foreground">
              Clique ou appuie sur <Kbd>Espace</Kbd> pour voir la réponse
            </p>
          </div>
          {/* Verso */}
          <div className="flip-face flip-back paper-grid paper-margin flex min-h-[18rem] flex-col rounded-md border-2 border-primary/40 px-6 py-5 shadow-sm sm:pl-14">
            <CardHeader subjectCode={subject} chapterTitle={chapter?.title} side="Réponse" />
            <div className="flex flex-1 items-center py-5">
              <Markdown className="w-full text-[1.05rem]">{card.back}</Markdown>
            </div>
          </div>
        </button>
      </div>

      <div className={cn('mt-5 grid grid-cols-2 gap-2 transition-opacity sm:grid-cols-4', !flipped && 'pointer-events-none opacity-30')}>
        {([1, 2, 3, 4] as Rating[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => rate(r)}
            disabled={!flipped}
            className={cn('flex flex-col items-center gap-0.5 rounded-md border bg-card px-3 py-2.5 transition-colors', RATING_STYLE[r])}
          >
            <span className="flex items-center gap-1.5 font-display font-semibold">
              {RATING_LABELS[r]} <Kbd>{r}</Kbd>
            </span>
            <span className="tabular text-[11px] text-muted-foreground">revoir dans {previewDelay(state, r)}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function CardHeader({ subjectCode, chapterTitle, side }: { subjectCode?: ReturnType<typeof getSubject>; chapterTitle?: string; side: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2">
        {subjectCode && <SubjectCode subject={subjectCode} />}
        <span className="truncate text-xs text-muted-foreground">{chapterTitle}</span>
      </div>
      <span className="label-caps">{side}</span>
    </div>
  )
}
