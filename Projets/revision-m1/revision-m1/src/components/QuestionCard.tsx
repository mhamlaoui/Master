/**
 * Affichage d'une question et saisie de la réponse, pour les 4 types :
 * QCM, Vrai/Faux, réponse courte, question ouverte (auto-évaluée).
 * Quand `revealed` est vrai, on affiche la correction et l'explication.
 */
import { useRef, useState } from 'react'
import { Check, X, Lightbulb, Sparkles, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Question } from '@/lib/types'
import { grade, isMultiple, TYPE_LABELS, type UserAnswer } from '@/lib/quiz'
import { getSubject } from '@/lib/content'
import { errorCode, reviewOpenAnswer, useCapability, type ClaudeReview } from '@/lib/claude'
import { Markdown } from './Markdown'
import { Kbd, LevelPips } from './bits'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Button } from './ui/button'

interface Props {
  question: Question
  /** ordre d'affichage des choix (QCM) */
  order?: number[]
  answer?: UserAnswer
  onChange: (a: UserAnswer) => void
  revealed: boolean
  /** auto-évaluation d'une question ouverte (0, 0.5 ou 1) */
  onSelfScore?: (score: number) => void
  /** validation au clavier (touche Entrée dans le champ texte) */
  onSubmit?: () => void
  compact?: boolean
}

const LETTERS = 'ABCDEFGHIJ'

export function QuestionCard({ question: q, order, answer, onChange, revealed, onSelfScore, onSubmit, compact }: Props) {
  const subject = getSubject(q.subject)
  const chapter = subject?.chapters.find((c) => c.id === q.chapter)
  const score = revealed ? grade(q, answer) : null

  return (
    <article className="min-w-0">
      {!compact && (
        <header className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="font-bold text-foreground/80">{TYPE_LABELS[q.type]}</span>
          <span aria-hidden>·</span>
          <span className="truncate">{chapter?.title}</span>
          <span aria-hidden>·</span>
          <LevelPips level={q.level} />
          {q.src && (
            <span className="rounded-sm border px-1.5 py-px text-[11px] font-semibold text-foreground/70">{q.src}</span>
          )}
        </header>
      )}

      {q.context && subject?.contexts?.[q.context] && <ContextPanel ctx={subject.contexts[q.context]} />}

      <Markdown className="text-[1.06rem] font-medium leading-relaxed">{q.q}</Markdown>

      <div className="mt-5">
        {q.type === 'mcq' && <McqInput q={q} order={order} answer={answer} onChange={onChange} revealed={revealed} />}
        {q.type === 'tf' && <TfInput q={q} answer={answer} onChange={onChange} revealed={revealed} />}
        {q.type === 'input' && (
          <TextInput q={q} answer={answer} onChange={onChange} revealed={revealed} correct={score === 1} onSubmit={onSubmit} />
        )}
        {q.type === 'open' && (
          <OpenInput q={q} answer={answer} onChange={onChange} revealed={revealed} onSelfScore={onSelfScore} />
        )}
      </div>

      {revealed && (q.type !== 'open' || answer?.type === 'open' && answer.selfScore !== undefined) && (
        <Verdict score={score} />
      )}

      {revealed && q.explain && (
        <div className="mt-4 rounded-md border bg-muted/50 px-4 py-3">
          <div className="label-caps mb-1.5 flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" /> Explication
          </div>
          <Markdown className="text-[0.95rem]">{q.explain}</Markdown>
        </div>
      )}
    </article>
  )
}

function Verdict({ score }: { score: number | null }) {
  if (score === null) return null
  const ok = score >= 0.99
  const partial = !ok && score > 0
  return (
    <div
      className={cn(
        'mt-4 flex items-center gap-2 font-display text-base font-semibold',
        ok ? 'text-success' : partial ? 'text-warning' : 'text-destructive',
      )}
      role="status"
    >
      {ok ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
      {ok ? 'Bonne réponse' : partial ? 'Réponse partielle' : 'Ce n’est pas ça'}
    </div>
  )
}

/* ---------- QCM ---------- */

function McqInput({ q, order, answer, onChange, revealed }: {
  q: Extract<Question, { type: 'mcq' }>
  order?: number[]
  answer?: UserAnswer
  onChange: (a: UserAnswer) => void
  revealed: boolean
}) {
  const multiple = isMultiple(q)
  const selected = answer?.type === 'mcq' ? answer.selected : []
  const indices = order ?? q.choices.map((_, i) => i)

  const toggle = (i: number) => {
    if (revealed) return
    if (!multiple) return onChange({ type: 'mcq', selected: [i] })
    onChange({ type: 'mcq', selected: selected.includes(i) ? selected.filter((x) => x !== i) : [...selected, i] })
  }

  return (
    <div className="space-y-2">
      {multiple && <p className="text-sm font-semibold text-muted-foreground">Plusieurs réponses possibles ({q.answer.length} bonnes réponses)</p>}
      <div className="grid gap-2" role={multiple ? 'group' : 'radiogroup'}>
        {indices.map((i, pos) => {
          const isSel = selected.includes(i)
          const isRight = q.answer.includes(i)
          return (
            <button
              key={i}
              type="button"
              role={multiple ? 'checkbox' : 'radio'}
              aria-checked={isSel}
              onClick={() => toggle(i)}
              disabled={revealed}
              className={cn(
                'group flex w-full items-start gap-3 rounded-md border bg-card px-3.5 py-3 text-left transition-colors',
                !revealed && 'hover:border-primary/60 hover:bg-accent/50',
                !revealed && isSel && 'border-primary bg-accent ring-1 ring-primary',
                revealed && isRight && 'border-success bg-success/10',
                revealed && isSel && !isRight && 'border-destructive bg-destructive/10',
                revealed && !isRight && !isSel && 'opacity-60',
              )}
            >
              <span
                className={cn(
                  'mt-px flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-bold',
                  multiple ? 'rounded-[4px]' : 'rounded-full',
                  isSel && !revealed && 'border-primary bg-primary text-primary-foreground',
                  revealed && isRight && 'border-success bg-success text-success-foreground',
                  revealed && isSel && !isRight && 'border-destructive bg-destructive text-destructive-foreground',
                )}
              >
                {revealed && isRight ? <Check className="h-3.5 w-3.5" /> : revealed && isSel ? <X className="h-3.5 w-3.5" /> : LETTERS[pos]}
              </span>
              <Markdown inline className="min-w-0 flex-1 pt-0.5 leading-snug">{q.choices[i]}</Markdown>
              {!revealed && pos < 9 && (
                <span className="hidden opacity-0 transition-opacity group-hover:opacity-100 sm:inline">
                  <Kbd>{pos + 1}</Kbd>
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/* ---------- Vrai / Faux ---------- */

function TfInput({ q, answer, onChange, revealed }: {
  q: Extract<Question, { type: 'tf' }>
  answer?: UserAnswer
  onChange: (a: UserAnswer) => void
  revealed: boolean
}) {
  const value = answer?.type === 'tf' ? answer.value : undefined
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup">
      {[true, false].map((v) => {
        const isSel = value === v
        const isRight = q.answer === v
        return (
          <button
            key={String(v)}
            type="button"
            role="radio"
            aria-checked={isSel}
            disabled={revealed}
            onClick={() => onChange({ type: 'tf', value: v })}
            className={cn(
              'flex items-center justify-center gap-2 rounded-md border bg-card px-4 py-4 font-display text-lg font-semibold transition-colors',
              !revealed && 'hover:border-primary/60 hover:bg-accent/50',
              !revealed && isSel && 'border-primary bg-accent ring-1 ring-primary',
              revealed && isRight && 'border-success bg-success/10 text-success',
              revealed && isSel && !isRight && 'border-destructive bg-destructive/10 text-destructive',
              revealed && !isRight && !isSel && 'opacity-50',
            )}
          >
            {v ? 'Vrai' : 'Faux'}
            {!revealed && <Kbd>{v ? 'V' : 'F'}</Kbd>}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Réponse courte ---------- */

function TextInput({ q, answer, onChange, revealed, correct, onSubmit }: {
  q: Extract<Question, { type: 'input' }>
  answer?: UserAnswer
  onChange: (a: UserAnswer) => void
  revealed: boolean
  correct: boolean
  onSubmit?: () => void
}) {
  const text = answer?.type === 'input' ? answer.text : ''
  return (
    <div className="space-y-3">
      <Input
        id={`answer-${q.id}`}
        autoFocus
        autoComplete="off"
        spellCheck={false}
        value={text}
        disabled={revealed}
        placeholder={q.numeric ? 'Ta réponse (nombre)…' : 'Ta réponse…'}
        onChange={(e) => onChange({ type: 'input', text: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            e.stopPropagation()
            onSubmit?.()
          }
        }}
        className={cn(
          'h-11 max-w-md font-mono text-base',
          revealed && (correct ? 'border-success' : 'border-destructive'),
        )}
      />
      {revealed && !correct && (
        <p className="text-sm">
          Réponse attendue : <code className="rounded bg-success/15 px-1.5 py-0.5 font-mono font-bold text-success">{q.accept[0]}</code>
          {q.accept.length > 1 && (
            <span className="text-muted-foreground"> (aussi accepté : {q.accept.slice(1, 4).join(' · ')})</span>
          )}
        </p>
      )}
    </div>
  )
}

/* ---------- Question ouverte ---------- */

function OpenInput({ q, answer, onChange, revealed, onSelfScore }: {
  q: Extract<Question, { type: 'open' }>
  answer?: UserAnswer
  onChange: (a: UserAnswer) => void
  revealed: boolean
  onSelfScore?: (score: number) => void
}) {
  const text = answer?.type === 'open' ? answer.text : ''
  const selfScore = answer?.type === 'open' ? answer.selfScore : undefined
  const canReview = useCapability('sample')
  return (
    <div className="space-y-4">
      {(!revealed || text) && (
        <Textarea
          id={`answer-${q.id}`}
          value={text}
          disabled={revealed}
          rows={revealed ? Math.min(8, text.split('\n').length + 1) : 4}
          placeholder={canReview
            ? 'Rédige ta réponse comme à l’examen : Claude pourra la corriger après la correction.'
            : 'Rédige ta réponse comme à l’examen (facultatif), puis compare avec la correction.'}
          onChange={(e) => onChange({ type: 'open', text: e.target.value })}
          className="text-[0.95rem]"
        />
      )}
      {revealed && (
        <>
          <div className="rounded-md border-2 border-success/40 bg-success/5 px-4 py-3">
            <div className="label-caps mb-1.5 text-success">Réponse attendue</div>
            <Markdown className="text-[0.95rem]">{q.answer}</Markdown>
          </div>
          {canReview && onSelfScore && text.trim().length > 0 && (
            <ClaudeReviewPanel q={q} text={text} onApply={onSelfScore} />
          )}
          {onSelfScore && (
            <div>
              <p className="mb-2 text-sm font-semibold">Sois honnête : ta réponse contenait l’essentiel ?</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { s: 1, label: 'Oui, je savais', key: '1' },
                  { s: 0.5, label: 'En partie', key: '2' },
                  { s: 0, label: 'Non', key: '3' },
                ].map(({ s, label, key }) => (
                  <Button
                    key={s}
                    type="button"
                    size="sm"
                    variant={selfScore === s ? 'default' : 'outline'}
                    onClick={() => onSelfScore(s)}
                    className="gap-2"
                  >
                    {label} <Kbd>{key}</Kbd>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

/* ---------- Correction par Claude (uniquement sur claude.ai) ---------- */

const SCORE_LABELS: Record<number, string> = { 1: 'Juste', 0.5: 'Partiel', 0: 'Faux' }

function ClaudeReviewPanel({ q, text, onApply }: {
  q: Extract<Question, { type: 'open' }>
  text: string
  onApply: (score: number) => void
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [review, setReview] = useState<ClaudeReview | null>(null)
  const [error, setError] = useState('')
  const ctl = useRef<AbortController | null>(null)

  const ask = async () => {
    ctl.current = new AbortController()
    setState('loading')
    try {
      const r = await reviewOpenAnswer({
        question: q.q,
        expected: q.answer,
        answer: text,
        subject: getSubject(q.subject)?.name ?? q.subject,
        signal: ctl.current.signal,
      })
      setReview(r)
      setState('done')
    } catch (e) {
      const code = errorCode(e)
      if (code === 'aborted') return setState('idle')
      setError(
        code === 'not_granted' ? 'Correction par Claude refusée : auto-évalue-toi ci-dessous.'
          : code === 'rate_limited' ? 'Trop de demandes d’un coup : réessaie dans un instant.'
            : 'La correction n’a pas abouti : auto-évalue-toi ci-dessous.',
      )
      setState('error')
    }
  }

  return (
    <div className="rounded-md border border-primary/40 bg-accent/40 px-4 py-3">
      <div className="label-caps mb-2 flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Correction par Claude</div>

      {state === 'idle' && (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" size="sm" onClick={ask}><Sparkles /> Faire corriger ma réponse</Button>
          <span className="text-xs text-muted-foreground">Claude compare ta copie au corrigé et te dit ce qui manque.</span>
        </div>
      )}

      {state === 'loading' && (
        <div className="flex items-center gap-3 text-sm">
          <span className="animate-pulse">Claude relit ta copie…</span>
          <Button type="button" size="sm" variant="ghost" onClick={() => ctl.current?.abort()}><Square className="h-3.5 w-3.5" /> Arrêter</Button>
        </div>
      )}

      {state === 'error' && <p className="text-sm text-muted-foreground">{error}</p>}

      {state === 'done' && review && (
        <div className="space-y-3 text-sm">
          <p className="font-display text-base font-semibold">
            Note proposée : <span className={review.score === 1 ? 'text-success' : review.score === 0.5 ? 'text-warning' : 'text-destructive'}>{SCORE_LABELS[review.score]}</span>
          </p>
          <ReviewList title="Ce qui est juste" items={review.acquis} tone="text-success" />
          <ReviewList title="Ce qui manque" items={review.manques} tone="text-warning" />
          <ReviewList title="Ce qui est faux ou imprécis" items={review.erreurs} tone="text-destructive" />
          {review.conseil && <p><strong>Conseil :</strong> {review.conseil}</p>}
          <Button type="button" size="sm" onClick={() => onApply(review.score)}>Retenir cette note</Button>
        </div>
      )}
    </div>
  )
}

function ReviewList({ title, items, tone }: { title: string; items: string[]; tone: string }) {
  if (!items.length) return null
  return (
    <div>
      <p className={cn('font-semibold', tone)}>{title}</p>
      <ul className="ml-5 list-disc space-y-0.5">
        {items.map((it, i) => <li key={i}>{it}</li>)}
      </ul>
    </div>
  )
}

/* ---------- Contexte partagé (schéma, tableau, énoncé de TD) ---------- */

function ContextPanel({ ctx }: { ctx: { title: string; body: string } }) {
  return (
    <details open className="group mb-4 rounded-md border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-sm font-semibold">
        <span className="label-caps">Contexte</span>
        <span className="min-w-0 flex-1 truncate">{ctx.title}</span>
        <span className="text-xs font-normal text-muted-foreground group-open:hidden">afficher</span>
        <span className="hidden text-xs font-normal text-muted-foreground group-open:inline">masquer</span>
      </summary>
      <div className="border-t px-4 py-3">
        <Markdown className="text-[0.95rem]">{ctx.body}</Markdown>
      </div>
    </details>
  )
}
