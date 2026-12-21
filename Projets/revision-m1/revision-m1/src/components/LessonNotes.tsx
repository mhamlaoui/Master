/**
 * Notes personnelles d'une leçon : liste éditable, et surlignage des passages
 * annotés dans le texte de la leçon.
 *
 * Le surlignage utilise l'API « CSS Custom Highlight » (pas de modification du DOM
 * de la leçon, donc aucun risque de casser le rendu Markdown). Les navigateurs qui
 * ne la connaissent pas affichent simplement les notes sans surlignage.
 */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { NotebookPen, Plus, Quote, Trash2 } from 'lucide-react'
import { addNote, deleteNote, updateNote, useProgress, visibleNotes, type LessonNote } from '@/lib/store'
import { Markdown } from './Markdown'
import { Button } from './ui/button'

/* ---------- Retrouver un passage dans le texte affiché ---------- */

/**
 * Cherche `quote` dans le texte de `root` (même s'il est à cheval sur plusieurs nœuds,
 * par exemple du gras au milieu) et renvoie la plage correspondante.
 * Les espaces sont comparés de façon souple : la sélection d'origine peut contenir
 * des retours à la ligne là où le texte a des espaces.
 */
function findRange(root: HTMLElement, quote: string): Range | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  let full = ''
  const starts: number[] = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    // On ignore le contenu des formules KaTeX en double (MathML caché)
    if ((n.parentElement?.closest('.katex-mathml'))) continue
    nodes.push(n as Text)
    starts.push(full.length)
    full += n.textContent ?? ''
  }
  // Recherche tolérante aux espaces : on construit une expression régulière
  const words = quote.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  if (!words.length) return null
  const m = new RegExp(words.join('\\s*'), 'u').exec(full)
  if (!m) return null
  const locate = (pos: number) => {
    // dernier nœud qui commence avant (ou à) pos
    let i = starts.length - 1
    while (i > 0 && starts[i] > pos) i--
    return { node: nodes[i], offset: Math.min(pos - starts[i], nodes[i].length) }
  }
  const a = locate(m.index)
  const b = locate(m.index + m[0].length)
  const range = document.createRange()
  range.setStart(a.node, a.offset)
  range.setEnd(b.node, b.offset)
  return range
}

/** Surligne les passages annotés (si le navigateur connaît CSS.highlights) */
export function useNoteHighlights(rootRef: RefObject<HTMLElement | null>, notes: LessonNote[], deps: unknown[]) {
  useEffect(() => {
    const api = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights
    const HighlightCtor = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight
    const root = rootRef.current
    if (!api || !HighlightCtor || !root) return
    // On attend que la leçon soit rendue (KaTeX, schémas)
    const timer = setTimeout(() => {
      const ranges = notes.filter((n) => n.quote).map((n) => findRange(root, n.quote!)).filter(Boolean) as Range[]
      api.set('note-perso', new HighlightCtor(...ranges))
    }, 300)
    return () => {
      clearTimeout(timer)
      api.delete('note-perso')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rootRef, notes, ...deps])
}

/** Fait défiler la leçon jusqu'au passage d'une note et le sélectionne brièvement */
function scrollToQuote(root: HTMLElement | null, quote: string) {
  if (!root) return
  const range = findRange(root, quote)
  if (!range) return
  const rect = range.getBoundingClientRect()
  window.scrollTo({ top: rect.top + window.scrollY - 120, behavior: 'smooth' })
  const sel = window.getSelection()
  sel?.removeAllRanges()
  sel?.addRange(range)
}

/* ---------- Liste des notes ---------- */

export function LessonNotes({ lessonKey, rootRef, editId, onEdited }: {
  lessonKey: string
  rootRef: RefObject<HTMLElement | null>
  /** note à ouvrir en édition (juste créée) */
  editId: string | null
  onEdited: () => void
}) {
  const progress = useProgress()
  const notes = visibleNotes(progress, lessonKey)

  return (
    <section id="mes-notes" className="mt-12 rounded-md border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <NotebookPen className="h-5 w-5 subject-ink" />
        <p className="flex-1 font-display text-lg font-semibold">Mes notes {notes.length > 0 && `(${notes.length})`}</p>
        <Button size="sm" variant="outline" onClick={() => addNote(lessonKey, '')}>
          <Plus /> Nouvelle note
        </Button>
      </div>
      {notes.length === 0 && (
        <p className="mt-2 text-sm text-muted-foreground">
          Sélectionne un passage de la leçon puis « Note » pour l’annoter : il sera surligné dans le texte. Tes notes
          sont gardées avec ta progression (et synchronisées si le serveur est déployé).
        </p>
      )}
      <ul className="mt-3 space-y-3">
        {notes.map((n) => (
          <NoteItem
            key={n.id}
            note={n}
            startEditing={n.id === editId || (!n.text && !n.quote)}
            onSave={(text) => {
              updateNote(lessonKey, n.id, text)
              onEdited()
            }}
            onDelete={() => deleteNote(lessonKey, n.id)}
            onGoto={() => n.quote && scrollToQuote(rootRef.current, n.quote)}
          />
        ))}
      </ul>
    </section>
  )
}

function NoteItem({ note, startEditing, onSave, onDelete, onGoto }: {
  note: LessonNote
  startEditing: boolean
  onSave: (text: string) => void
  onDelete: () => void
  onGoto: () => void
}) {
  const [editing, setEditing] = useState(startEditing)
  const [draft, setDraft] = useState(note.text)
  const area = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (startEditing) {
      setEditing(true)
      setTimeout(() => {
        area.current?.focus()
        area.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 50)
    }
  }, [startEditing])

  return (
    <li className="rounded-md border bg-background p-3">
      {note.quote && (
        <button onClick={onGoto} className="mb-2 flex w-full items-start gap-2 text-left text-sm italic text-muted-foreground hover:text-foreground" title="Aller au passage">
          <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span className="note-quote">{note.quote.length > 220 ? note.quote.slice(0, 220) + '…' : note.quote}</span>
        </button>
      )}
      {editing ? (
        <>
          <textarea
            ref={area}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                onSave(draft)
                setEditing(false)
              }
            }}
            rows={Math.max(3, Math.min(14, draft.split('\n').length + 1))}
            placeholder="Ta note (Markdown et formules $…$ acceptés)"
            className="w-full rounded-md border bg-card px-3 py-2 text-sm"
          />
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={() => { onSave(draft); setEditing(false) }}>Enregistrer</Button>
            <Button size="sm" variant="ghost" onClick={() => { setDraft(note.text); setEditing(false) }}>Annuler</Button>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-2">
          <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(true)} title="Modifier">
            {note.text ? <Markdown className="text-sm">{note.text}</Markdown> : <span className="text-sm text-muted-foreground">(note vide : clique pour écrire)</span>}
          </button>
          <button onClick={onDelete} className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-destructive" aria-label="Supprimer la note">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
    </li>
  )
}
