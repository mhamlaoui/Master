/**
 * Fiche de synthèse d'une matière, pensée pour être imprimée en A4 (recto-verso).
 *
 * Deux parties :
 *  1. le « formulaire » écrit à la main dans content/<matière>/fiche.md
 *     (tables, formules, commandes à connaître par cœur) ;
 *  2. « l'essentiel par chapitre », assemblé automatiquement à partir des encadrés
 *     [!exam] « À retenir pour l'examen » de chaque leçon.
 *
 * L'impression utilise une mise en page dédiée (deux colonnes, petite police) :
 * voir la section @media print de index.css.
 */
import { ArrowLeft, Printer } from 'lucide-react'
import { getSubject } from '@/lib/content'
import { navigate } from '@/lib/router'
import type { Chapter } from '@/lib/types'
import { EmptyState, SubjectCode, subjectStyle } from '@/components/bits'
import { Markdown } from '@/components/Markdown'
import { Button } from '@/components/ui/button'

/**
 * Extrait les encadrés « > [!exam] … » d'une leçon.
 * Un encadré, c'est la ligne du marqueur puis toutes les lignes qui commencent par « > ».
 * On renvoie leur contenu sans les « > », prêt à être affiché en Markdown.
 */
export function examCallouts(lesson: string): string[] {
  const lines = lesson.split('\n')
  const out: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const m = /^>\s*\[!exam\][ \t]*(.*)$/.exec(lines[i])
    if (!m) continue
    const body: string[] = []
    let j = i + 1
    while (j < lines.length && lines[j].startsWith('>')) {
      body.push(lines[j].replace(/^>\s?/, ''))
      j++
    }
    // Le titre éventuel de l'encadré (« À retenir… : RSA ») est gardé en gras
    const title = m[1].trim()
    out.push((title ? `**${title}**\n\n` : '') + body.join('\n').trim())
    i = j - 1
  }
  return out.filter((t) => t.trim())
}

function ChapterEssentials({ chapter }: { chapter: Chapter }) {
  const blocks = examCallouts(chapter.lesson)
  if (!blocks.length) return null
  return (
    <section className="fiche-section">
      <h3>{chapter.title}</h3>
      {blocks.map((b, i) => (
        <Markdown key={i} className="fiche-md">
          {b}
        </Markdown>
      ))}
    </section>
  )
}

export function FichePage({ subjectId }: { subjectId: string }) {
  const subject = getSubject(subjectId)
  if (!subject) return <EmptyState title="Matière introuvable" />

  return (
    <div style={subjectStyle(subject)} className="fiche">
      {/* Barre d'outils : masquée à l'impression */}
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate({ name: 'subject', id: subject.id, tab: 'chapitres' })}>
          <ArrowLeft /> {subject.name}
        </Button>
        <Button size="sm" className="ml-auto" onClick={() => window.print()}>
          <Printer /> Imprimer / PDF
        </Button>
      </div>
      <p className="no-print mb-6 max-w-2xl text-sm text-muted-foreground">
        À l’impression, la fiche passe en deux colonnes et en petite police pour tenir sur quelques pages A4. Dans la
        fenêtre d’impression, choisis « Enregistrer au format PDF » pour la garder.
      </p>

      <header className="fiche-header">
        <SubjectCode subject={subject} />
        <h1 className="font-display text-2xl font-bold">{subject.name} · fiche de synthèse</h1>
      </header>

      <div className="fiche-columns">
        {subject.fiche && (
          <section className="fiche-section">
            <h2>Formulaire</h2>
            <Markdown className="fiche-md">{subject.fiche}</Markdown>
          </section>
        )}
        <h2>L’essentiel par chapitre</h2>
        {subject.chapters.map((c) => (
          <ChapterEssentials key={c.id} chapter={c} />
        ))}
      </div>
    </div>
  )
}
