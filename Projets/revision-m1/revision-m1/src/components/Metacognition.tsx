/**
 * Outils de « métacognition » : savoir ce que l'on sait vraiment.
 * - ConfidencePicker : avant de valider, on annonce sa confiance.
 * - ReasonPicker : après une erreur, on note pourquoi on s'est trompé.
 * - CalibrationTable : taux de réussite selon la confiance annoncée.
 */
import { cn } from '@/lib/utils'
import type { Calibration, Confidence, ErrorReason } from '@/lib/store'
import { Kbd } from './bits'

export const CONFIDENCE_LABELS: Record<Confidence, { label: string; key: string; hint: string }> = {
  sur: { label: 'Sûr', key: 'S', hint: 'je saurais le justifier' },
  hesitant: { label: 'Hésitant', key: 'H', hint: 'j’ai un doute' },
  hasard: { label: 'Au hasard', key: 'A', hint: 'je devine' },
}

export const REASON_LABELS: Record<ErrorReason, string> = {
  'pas-su': 'Je ne savais pas',
  confusion: 'Confusion entre deux notions',
  etourderie: 'Étourderie / lecture trop rapide',
  calcul: 'Erreur de calcul',
}

/** Petit bouton-pastille commun aux deux sélecteurs */
function Pill({ on, onClick, children, tone = 'default' }: {
  on: boolean; onClick: () => void; children: React.ReactNode; tone?: 'default' | 'warn'
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 rounded-[4px] border px-2.5 py-1.5 text-sm transition-colors',
        on
          ? tone === 'warn' ? 'border-warning bg-warning/15 font-semibold text-foreground' : 'border-foreground/70 bg-foreground text-background'
          : 'bg-card text-muted-foreground hover:border-foreground/40 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

export function ConfidencePicker({ value, onChange, highlight }: {
  value?: Confidence
  onChange: (c: Confidence) => void
  /** vrai quand on a tenté de valider sans choisir : on attire l'œil */
  highlight?: boolean
}) {
  return (
    <div className={cn('rounded-md border border-dashed px-3 py-2.5', highlight && !value && 'border-warning bg-warning/10')}>
      <p className="mb-2 text-sm font-semibold">
        Avant de valider : à quel point es-tu sûr de toi ?
        {highlight && !value && <span className="ml-2 font-normal text-warning">choisis une option pour continuer</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(CONFIDENCE_LABELS) as Confidence[]).map((c) => (
          <Pill key={c} on={value === c} onClick={() => onChange(c)}>
            {CONFIDENCE_LABELS[c].label}
            <span className="hidden text-xs opacity-70 sm:inline">· {CONFIDENCE_LABELS[c].hint}</span>
            <Kbd>{CONFIDENCE_LABELS[c].key}</Kbd>
          </Pill>
        ))}
      </div>
    </div>
  )
}

export function ReasonPicker({ value, onChange }: { value?: ErrorReason; onChange: (r: ErrorReason) => void }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">Pourquoi cette erreur ? <span className="font-normal text-muted-foreground">(rangée dans ton carnet)</span></p>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(REASON_LABELS) as ErrorReason[]).map((r) => (
          <Pill key={r} on={value === r} onClick={() => onChange(r)} tone="warn">{REASON_LABELS[r]}</Pill>
        ))}
      </div>
    </div>
  )
}

/**
 * Tableau de calibration. Un étudiant bien calibré réussit presque tout ce dont il
 * se dit sûr ; s'il rate beaucoup de questions « sûres », ce sont des fausses certitudes.
 */
export function CalibrationTable({ calib, className }: { calib: Calibration; className?: string }) {
  const rows = (Object.keys(CONFIDENCE_LABELS) as Confidence[]).filter((c) => calib[c].n > 0)
  if (!rows.length) return null
  const sure = calib.sur
  const sureRate = sure.n ? sure.ok / sure.n : 1
  return (
    <div className={className}>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            <th className="py-1 font-semibold">Confiance annoncée</th>
            <th className="py-1 text-right font-semibold">Réponses</th>
            <th className="py-1 text-right font-semibold">Justes</th>
          </tr>
        </thead>
        <tbody className="tabular">
          {rows.map((c) => (
            <tr key={c} className="border-t">
              <td className="py-1.5">{CONFIDENCE_LABELS[c].label}</td>
              <td className="py-1.5 text-right">{calib[c].n}</td>
              <td className="py-1.5 text-right font-bold">{Math.round((calib[c].ok / calib[c].n) * 100)} %</td>
            </tr>
          ))}
        </tbody>
      </table>
      {sure.n >= 5 && (
        <p className="mt-2 text-xs text-muted-foreground">
          {sureRate >= 0.9
            ? 'Bien calibré : quand tu te dis sûr, tu as presque toujours raison.'
            : `Attention : ${sure.n - sure.ok} réponse${sure.n - sure.ok > 1 ? 's' : ''} « sûre${sure.n - sure.ok > 1 ? 's' : ''} » fausse${sure.n - sure.ok > 1 ? 's' : ''}. Ce sont des fausses certitudes, les erreurs les plus dangereuses à l’examen.`}
        </p>
      )}
    </div>
  )
}
