/**
 * Deux façons actives de travailler une leçon (en plus de la lecture simple) :
 *
 *  - Mode rappel : chaque section (titre ##) est masquée. On essaie d'abord de se
 *    rappeler ce qu'elle contient (en le notant si l'on veut), puis on dévoile et
 *    on compare. C'est bien plus efficace que relire.
 *
 *  - Mode « refaire » (TD, TP, annales) : les énoncés restent visibles, mais chaque
 *    correction est cachée jusqu'à ce qu'on ait fait sa propre version.
 */
import { useState } from 'react'
import { Eye, PenLine } from 'lucide-react'
import { Markdown } from './Markdown'
import { Button } from './ui/button'
import { Textarea } from './ui/textarea'

export type LessonMode = 'lecture' | 'rappel' | 'refaire'

interface Section {
  /** ligne de titre « ## ... » (vide pour l'introduction) */
  heading: string
  body: string
}

/** Vrai si la ligne ouvre ou ferme un bloc de code (``` ou ~~~), y compris dans une citation */
const isFence = (line: string) => /^(>\s*)*(```|~~~)/.test(line)

/** Découpe la leçon aux titres de niveau 2, en ignorant les # des blocs de code */
export function splitSections(md: string): Section[] {
  const sections: Section[] = [{ heading: '', body: '' }]
  let inCode = false
  for (const line of md.split('\n')) {
    if (isFence(line)) inCode = !inCode
    if (!inCode && /^##\s/.test(line)) sections.push({ heading: line, body: '' })
    else sections[sections.length - 1].body += line + '\n'
  }
  return sections.filter((s) => s.heading || s.body.trim())
}

type Part = { kind: 'text' | 'enonce'; md: string }

/** Sépare le corps d'une section en blocs « énoncé » ([!enonce]) et blocs de texte */
function splitEnonces(body: string): Part[] {
  const parts: Part[] = []
  const lines = body.split('\n')
  let i = 0
  let inCode = false
  let buffer: string[] = []
  const flush = () => {
    if (buffer.join('').trim()) parts.push({ kind: 'text', md: buffer.join('\n') })
    buffer = []
  }
  while (i < lines.length) {
    const line = lines[i]
    if (isFence(line)) inCode = !inCode
    if (!inCode && /^>\s*\[!enonce\]/.test(line)) {
      flush()
      // L'énoncé, c'est toute la citation : les lignes qui commencent par « > »
      const block: string[] = []
      while (i < lines.length && lines[i].startsWith('>')) block.push(lines[i++])
      parts.push({ kind: 'enonce', md: block.join('\n') })
      continue
    }
    buffer.push(line)
    i++
  }
  flush()
  return parts
}

export const hasEnonces = (md: string) => /^>\s*\[!enonce\]/m.test(md)

export function LessonBody({ markdown, mode }: { markdown: string; mode: Exclude<LessonMode, 'lecture'> }) {
  const sections = splitSections(markdown)
  return (
    <div className="max-w-[72ch] space-y-2">
      {sections.map((s, i) =>
        mode === 'rappel' ? <RecallSection key={i} section={s} /> : <RedoSection key={i} section={s} />,
      )}
    </div>
  )
}

/* ---------- Mode rappel ---------- */

function RecallSection({ section }: { section: Section }) {
  const [shown, setShown] = useState(!section.heading) // l'introduction reste visible
  const [notes, setNotes] = useState('')
  return (
    <section>
      {section.heading && <Markdown>{section.heading}</Markdown>}
      {shown ? (
        <>
          {notes.trim() && (
            <div className="my-3 rounded-md border border-dashed px-4 py-3 text-sm">
              <p className="label-caps mb-1">Ce dont tu t’es souvenu</p>
              <p className="whitespace-pre-wrap">{notes}</p>
            </div>
          )}
          <Markdown>{section.body}</Markdown>
        </>
      ) : (
        <div className="my-3 rounded-md border bg-card px-4 py-3">
          <p className="text-sm font-semibold">Avant de lire : que contient cette section ?</p>
          <p className="mb-2 text-sm text-muted-foreground">Définitions, formules, étapes d’une méthode, exemple type… Note ce qui te revient, puis compare.</p>
          <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ce dont je me souviens… (facultatif)" className="text-sm" />
          <Button size="sm" className="mt-2" onClick={() => setShown(true)}><Eye /> Dévoiler la section</Button>
        </div>
      )}
    </section>
  )
}

/* ---------- Mode « refaire le TD / TP » ---------- */

function RedoSection({ section }: { section: Section }) {
  const parts = splitEnonces(section.body)
  // Groupes : un énoncé suivi de tout le texte jusqu'à l'énoncé suivant (= sa correction)
  const groups: { enonce?: string; correction: string }[] = []
  for (const p of parts) {
    if (p.kind === 'enonce') groups.push({ enonce: p.md, correction: '' })
    else if (groups.length) groups[groups.length - 1].correction += p.md + '\n'
    else groups.push({ correction: p.md }) // texte avant le premier énoncé : toujours visible
  }
  return (
    <section>
      {section.heading && <Markdown>{section.heading}</Markdown>}
      {groups.map((g, i) =>
        g.enonce ? (
          <ExerciseBlock key={i} enonce={g.enonce} correction={g.correction} />
        ) : (
          <Markdown key={i}>{g.correction}</Markdown>
        ),
      )}
    </section>
  )
}

function ExerciseBlock({ enonce, correction }: { enonce: string; correction: string }) {
  const [shown, setShown] = useState(false)
  const [draft, setDraft] = useState('')
  return (
    <>
      <Markdown>{enonce}</Markdown>
      {correction.trim() &&
        (shown ? (
          <>
            {draft.trim() && (
              <div className="my-3 rounded-md border border-dashed px-4 py-3 text-sm">
                <p className="label-caps mb-1">Ta version</p>
                <p className="whitespace-pre-wrap font-mono text-[13px]">{draft}</p>
              </div>
            )}
            <Markdown>{correction}</Markdown>
          </>
        ) : (
          <div className="my-3 rounded-md border bg-card px-4 py-3">
            <p className="mb-2 text-sm text-muted-foreground">
              Fais l’exercice d’abord (sur papier, dans ton éditeur ou ci-dessous). La correction ne sert que si tu as cherché.
            </p>
            <Textarea rows={4} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ma réponse, mon raisonnement, mon code… (facultatif)" className="font-mono text-[13px]" />
            <Button size="sm" className="mt-2" onClick={() => setShown(true)}><PenLine /> J’ai fait ma version : voir la correction</Button>
          </div>
        ))}
    </>
  )
}
