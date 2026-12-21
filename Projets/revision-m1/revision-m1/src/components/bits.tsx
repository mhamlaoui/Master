/**
 * Petits composants d'affichage réutilisés un peu partout.
 */
import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Subject } from '@/lib/types'
import { LEVEL_LABELS } from '@/lib/quiz'

/** Variable CSS --subject pour colorer un bloc avec la couleur de la matière */
export const subjectStyle = (s: Pick<Subject, 'color'>) => ({ '--subject': s.color }) as CSSProperties

/** Étiquette « code matière » façon intercalaire de classeur */
export function SubjectCode({ subject, className }: { subject: Subject; className?: string }) {
  return (
    <span
      style={subjectStyle(subject)}
      className={cn(
        'subject-tab inline-flex h-6 min-w-[2.75rem] items-center justify-center rounded-[3px] px-1.5 font-mono text-[11px] font-bold tracking-wide text-white',
        className,
      )}
    >
      {subject.code}
    </span>
  )
}

/** Barre de maîtrise : couleur sémantique selon le niveau atteint */
export function MasteryBar({ value, className, showLabel = true }: { value: number; className?: string; showLabel?: boolean }) {
  const pct = Math.round(value * 100)
  const tone = value >= 0.8 ? 'bg-success' : value >= 0.5 ? 'bg-primary' : value > 0 ? 'bg-warning' : 'bg-muted-foreground/30'
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={cn('h-full rounded-full transition-all duration-500', tone)} style={{ width: `${Math.max(pct, value > 0 ? 3 : 0)}%` }} />
      </div>
      {showLabel && <span className="tabular w-9 text-right text-xs font-bold text-muted-foreground">{pct}%</span>}
    </div>
  )
}

/** Pastille de difficulté : 1 à 3 crans */
export function LevelPips({ level }: { level: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground" title={LEVEL_LABELS[level]}>
      <span className="inline-flex gap-[3px]">
        {[1, 2, 3].map((i) => (
          <span key={i} className={cn('h-2.5 w-1 rounded-[1px]', i <= level ? 'bg-foreground/70' : 'bg-foreground/15')} />
        ))}
      </span>
      {LEVEL_LABELS[level]}
    </span>
  )
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="label-caps">{label}</div>
      <div className="tabular mt-1 font-display text-2xl font-semibold leading-none">{value}</div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}

/** Raccourci clavier affiché */
export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-b-2 bg-background px-1 font-mono text-[10px] font-semibold text-muted-foreground">
      {children}
    </kbd>
  )
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-dashed px-6 py-10 text-center">
      <p className="font-display text-lg font-semibold">{title}</p>
      {children && <div className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{children}</div>}
    </div>
  )
}
