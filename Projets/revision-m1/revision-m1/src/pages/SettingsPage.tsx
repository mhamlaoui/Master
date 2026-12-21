/**
 * Réglages : thème, sauvegarde / restauration de la progression, remise à zéro.
 */
import { useRef, useState } from 'react'
import { Check, ClipboardCopy, Download, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'
import { subjects } from '@/lib/content'
import { exportProgress, importProgress, resetProgress, setExamDate, setPlanSettings, useProgress, useSyncStatus } from '@/lib/store'
import { daysUntil } from '@/lib/plan'
import { Switch } from '@/components/ui/switch'
import { SubjectCode } from '@/components/bits'
import { setThemePref, useThemePref, type ThemePref } from '@/lib/theme'
import { Button } from '@/components/ui/button'
import { getDownloads } from '@/lib/claude'
import { Textarea } from '@/components/ui/textarea'

const SYNC_TEXT = {
  local: 'Progression enregistrée dans ce navigateur uniquement (aucun serveur détecté).',
  synced: 'Progression synchronisée avec le serveur : tu la retrouves sur tous tes appareils.',
  saving: 'Synchronisation en cours…',
  error: 'Le serveur ne répond pas : la progression reste enregistrée localement et sera renvoyée plus tard.',
}

export function SettingsPage() {
  const theme = useThemePref()
  const sync = useSyncStatus()
  const progress = useProgress()
  const [message, setMessage] = useState<string | null>(null)
  const [pasted, setPasted] = useState('')
  const [confirmReset, setConfirmReset] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const flash = (m: string) => {
    setMessage(m)
    setTimeout(() => setMessage(null), 3500)
  }

  const download = async () => {
    const filename = `revision-m1-progression-${new Date().toISOString().slice(0, 10)}.json`
    // Sur claude.ai, la page n'a pas le droit de télécharger directement : on passe par la capacité dédiée
    const downloads = await getDownloads()
    if (downloads) {
      try {
        await downloads.save({ filename, data: exportProgress() })
      } catch {
        flash('Enregistrement annulé ou impossible ici : utilise « Copier » à la place.')
      }
      return
    }
    const blob = new Blob([exportProgress()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(exportProgress())
      flash('Progression copiée dans le presse-papiers.')
    } catch {
      setPasted(exportProgress())
      flash('Copie impossible ici : le contenu est affiché ci-dessous, sélectionne-le.')
    }
  }

  const doImport = (json: string) => flash(importProgress(json) ? 'Progression importée et fusionnée.' : 'Fichier non reconnu : vérifie qu’il vient bien de cette plateforme.')

  return (
    <div className="max-w-3xl space-y-10">
      <header>
        <h1 className="font-display text-3xl font-bold">Réglages</h1>
      </header>

      {message && (
        <p className="flex items-center gap-2 rounded-md border border-success/40 bg-success/10 px-4 py-2 text-sm" role="status">
          <Check className="h-4 w-4 text-success" /> {message}
        </p>
      )}

      <section>
        <h2 className="font-display text-xl font-semibold">Apparence</h2>
        <div className="mt-3 inline-flex rounded-md border bg-card p-1">
          {([['system', 'Système'], ['light', 'Cahier (clair)'], ['dark', 'Tableau (sombre)']] as [ThemePref, string][]).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setThemePref(v)}
              className={cn('rounded px-3 py-1.5 text-sm', theme === v ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section id="examens">
        <h2 className="font-display text-xl font-semibold">Examens et planning</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Indique tes dates d’examen : le plan du jour (sur l’accueil) donnera plus de temps aux matières dont l’examen approche et que tu maîtrises le moins.
        </p>
        <ul className="mt-4 divide-y rounded-md border bg-card">
          {subjects.map((s) => {
            const date = progress.examDates[s.id] ?? ''
            const days = date ? daysUntil(date) : null
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                <SubjectCode subject={s} />
                <label htmlFor={`exam-${s.id}`} className="min-w-0 flex-1 truncate text-sm">{s.name}</label>
                <input
                  id={`exam-${s.id}`}
                  type="date"
                  value={date}
                  onChange={(e) => setExamDate(s.id, e.target.value || null)}
                  className="h-9 rounded-md border bg-background px-2 font-mono text-sm"
                />
                <span className="tabular w-20 text-right text-xs text-muted-foreground">
                  {days === null ? '' : days < 0 ? 'passé' : days === 0 ? 'aujourd’hui' : `J-${days}`}
                </span>
              </li>
            )
          })}
        </ul>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">Temps de révision par jour</span>
          <div className="inline-flex rounded-md border bg-card p-1">
            {([[30, '30 min'], [60, '1 h'], [90, '1 h 30'], [120, '2 h'], [180, '3 h']] as const).map(([m, label]) => (
              <button
                key={m}
                onClick={() => setPlanSettings({ dailyMinutes: m })}
                className={cn('tabular rounded px-3 py-1.5 text-sm', progress.dailyMinutes === m ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground')}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Quiz</h2>
        <div className="mt-3 flex items-start gap-3">
          <Switch id="ask-confidence" checked={progress.askConfidence} onCheckedChange={(v) => setPlanSettings({ askConfidence: v })} />
          <label htmlFor="ask-confidence" className="cursor-pointer text-sm">
            <span className="font-semibold">Annoncer ma confiance avant de valider</span>
            <span className="block text-muted-foreground">
              Sûr, hésitant ou au hasard. Une bonne réponse « au hasard » compte comme à revoir, et une erreur « sûre » est signalée comme fausse certitude.
            </span>
          </label>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Sauvegarde</h2>
        <p className="mt-2 text-sm text-muted-foreground">{SYNC_TEXT[sync]}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="outline" onClick={download}><Download /> Exporter (.json)</Button>
          <Button variant="outline" onClick={copy}><ClipboardCopy /> Copier</Button>
          <Button variant="outline" onClick={() => fileInput.current?.click()}><Upload /> Importer un fichier</Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (file) doImport(await file.text())
              e.target.value = ''
            }}
          />
        </div>
        <div className="mt-4 space-y-2">
          <label htmlFor="paste-progress" className="text-sm font-semibold">Ou colle une progression exportée :</label>
          <Textarea id="paste-progress" rows={3} value={pasted} onChange={(e) => setPasted(e.target.value)} className="font-mono text-xs" />
          <Button size="sm" disabled={!pasted.trim()} onClick={() => doImport(pasted)}>Importer le texte collé</Button>
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-semibold">Remise à zéro</h2>
        <p className="mt-2 text-sm text-muted-foreground">Efface les réponses, les cartes et les notes d’examen. Irréversible.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {[{ id: 'ALL', label: 'Tout effacer' }, ...subjects.map((s) => ({ id: s.id, label: s.code }))].map((t) =>
            confirmReset === t.id ? (
              <span key={t.id} className="inline-flex items-center gap-1 rounded-md border border-destructive/50 p-1">
                <span className="px-2 text-sm">Sûr ?</span>
                <Button size="sm" variant="destructive" onClick={() => { resetProgress(t.id === 'ALL' ? undefined : t.id); setConfirmReset(null); flash('Progression effacée.') }}>Effacer</Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmReset(null)}>Annuler</Button>
              </span>
            ) : (
              <Button key={t.id} size="sm" variant={t.id === 'ALL' ? 'destructive' : 'outline'} onClick={() => setConfirmReset(t.id)}>
                {t.label}
              </Button>
            ),
          )}
        </div>
      </section>
    </div>
  )
}
