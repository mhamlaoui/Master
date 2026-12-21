/**
 * Outils sur un passage sélectionné dans une leçon (ou une correction de quiz) :
 *  - « Explique-moi » : Claude explique le passage, avec la section autour comme contexte,
 *    et on peut poser des questions de relance (seulement sur claude.ai) ;
 *  - « Note » : ajoute une note personnelle attachée au passage (leçons seulement).
 *
 * Une petite barre flottante apparaît au-dessus de la sélection ; le panneau d'explication
 * s'ouvre sur le côté (en bas sur téléphone).
 */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { MessageCircleQuestion, NotebookPen, Send, Sparkles, Square, X } from 'lucide-react'
import { errorCode, explainPassage, useCapability, type ExplainTurn } from '@/lib/claude'
import { Markdown } from './Markdown'
import { Button } from './ui/button'

interface Props {
  /** zone dans laquelle la sélection est surveillée */
  rootRef: RefObject<HTMLElement | null>
  subject: string
  chapter: string
  /** si fourni, le bouton « Note » appelle cette fonction avec le passage (et l'explication à garder) */
  onNote?: (quote: string, text?: string) => void
}

interface Bar {
  text: string
  context: string
  top: number
  left: number
}

/**
 * Texte de la section qui contient le nœud : on remonte jusqu'à l'enfant direct du
 * conteneur Markdown, puis on prend les blocs frères depuis le titre ## précédent
 * jusqu'au titre ## suivant.
 */
function sectionText(node: Node, root: HTMLElement): string {
  const md = node.parentElement?.closest('.md')
  // Hors d'une leçon découpée en sections (quiz, correction) : tout le texte de la zone
  if (!md || !md.querySelector(':scope > h2') || !root.contains(md)) return (root.textContent ?? '').slice(0, 6000)
  let block: Node | null = node
  while (block && block.parentNode !== md) block = block.parentNode
  if (!block) return (md.textContent ?? '').slice(0, 6000)
  const isH2 = (n: Node | null) => n instanceof HTMLElement && n.tagName === 'H2'
  let start: Node = block
  while (start.previousSibling && !isH2(start)) start = start.previousSibling
  const parts: string[] = []
  for (let n: Node | null = start; n; n = n.nextSibling) {
    if (n !== start && isH2(n)) break
    parts.push(n.textContent ?? '')
  }
  return parts.join('\n').replace(/\n{3,}/g, '\n\n')
}

export function SelectionTools({ rootRef, subject, chapter, onNote }: Props) {
  const canExplain = useCapability('sample')
  const [bar, setBar] = useState<Bar | null>(null)
  const [panel, setPanel] = useState<{ passage: string; context: string } | null>(null)

  // Surveille la sélection : barre visible tant qu'un passage du conteneur est sélectionné
  useEffect(() => {
    const update = () => {
      const sel = window.getSelection()
      const root = rootRef.current
      if (!sel || sel.isCollapsed || !root || sel.rangeCount === 0) return setBar(null)
      const range = sel.getRangeAt(0)
      if (!root.contains(range.commonAncestorContainer)) return setBar(null)
      // Pas de barre dans les champs de saisie (code à trous, réponses…)
      const el = range.commonAncestorContainer.parentElement
      if (el?.closest('input, textarea, .trou')) return setBar(null)
      const text = sel.toString().trim()
      if (text.length < 3) return setBar(null)
      const rect = range.getBoundingClientRect()
      setBar({
        text: text.slice(0, 1500),
        context: sectionText(range.startContainer, root),
        top: rect.top + window.scrollY - 44,
        left: Math.min(Math.max(rect.left + window.scrollX + rect.width / 2, 110), window.innerWidth - 110),
      })
    }
    // On attend la fin du geste (souris relâchée, poignées de sélection sur mobile)
    let timer: ReturnType<typeof setTimeout>
    const onChange = () => {
      clearTimeout(timer)
      timer = setTimeout(update, 250)
    }
    document.addEventListener('selectionchange', onChange)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('selectionchange', onChange)
    }
  }, [rootRef])

  if (!canExplain && !onNote) return null

  return (
    <>
      {bar && (
        <div
          className="selection-bar no-print"
          style={{ top: bar.top, left: bar.left }}
          // empêche le clic de vider la sélection avant l'action
          onMouseDown={(e) => e.preventDefault()}
        >
          {canExplain && (
            <button
              onClick={() => {
                setPanel({ passage: bar.text, context: bar.context })
                setBar(null)
              }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Explique-moi
            </button>
          )}
          {onNote && (
            <button
              onClick={() => {
                onNote(bar.text)
                window.getSelection()?.removeAllRanges()
                setBar(null)
              }}
            >
              <NotebookPen className="h-3.5 w-3.5" /> Note
            </button>
          )}
        </div>
      )}
      {panel && (
        <ExplainPanel
          key={panel.passage}
          subject={subject}
          chapter={chapter}
          passage={panel.passage}
          context={panel.context}
          onClose={() => setPanel(null)}
          onNote={onNote}
        />
      )}
    </>
  )
}

/* ------------------------------------------------------------------------- */

const ERRORS: Record<string, string> = {
  not_granted: 'Tu n’as pas autorisé la page à interroger Claude.',
  rate_limited: 'Trop de demandes d’un coup : réessaie dans un moment.',
  unavailable: 'Claude n’est pas disponible ici.',
}

function ExplainPanel({ subject, chapter, passage, context, onClose, onNote }: {
  subject: string
  chapter: string
  passage: string
  context: string
  onClose: () => void
  onNote?: (quote: string, text?: string) => void
}) {
  // Conversation affichée : réponses de Claude et questions de relance de l'étudiant
  const [turns, setTurns] = useState<ExplainTurn[]>([])
  const [streaming, setStreaming] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const abort = useRef<AbortController | null>(null)
  const bottom = useRef<HTMLDivElement>(null)

  const ask = async (followUps: ExplainTurn[]) => {
    abort.current?.abort()
    const ctrl = new AbortController()
    abort.current = ctrl
    setError(null)
    setStreaming('')
    try {
      const text = await explainPassage({ subject, chapter, passage, context, followUps, onText: setStreaming, signal: ctrl.signal })
      setTurns([...followUps, { role: 'assistant', content: text }])
    } catch (e) {
      const partial = (e as { text?: string })?.text
      if (partial) setTurns([...followUps, { role: 'assistant', content: partial + '\n\n*(réponse interrompue)*' }])
      else setTurns(followUps.slice(0, -1)) // on retire la question restée sans réponse
      if (errorCode(e) !== 'aborted') setError(ERRORS[errorCode(e)] ?? 'La demande a échoué. Réessaie plus tard.')
    } finally {
      setStreaming(null)
    }
  }

  // Première explication dès l'ouverture (le clic sur « Explique-moi » est le geste de l'étudiant)
  useEffect(() => {
    ask([])
    return () => abort.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Accolades obligatoires : scrollIntoView renvoie une promesse dans les navigateurs récents,
  // et React prendrait cette valeur de retour pour une fonction de nettoyage
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [turns, streaming])

  const send = () => {
    const q = question.trim()
    if (!q || streaming !== null) return
    setQuestion('')
    const next: ExplainTurn[] = [...turns, { role: 'user', content: q }]
    setTurns(next)
    ask(next)
  }

  const lastAnswer = [...turns].reverse().find((t) => t.role === 'assistant')?.content

  return (
    <aside className="explain-panel no-print" aria-label="Explication de Claude">
      <header className="flex items-center gap-2 border-b px-4 py-3">
        <MessageCircleQuestion className="h-4 w-4 text-primary" />
        <p className="flex-1 text-sm font-semibold">Explique-moi ce passage</p>
        <button onClick={onClose} className="rounded p-1 hover:bg-muted" aria-label="Fermer">
          <X className="h-4 w-4" />
        </button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
        <blockquote className="border-l-2 border-primary/50 pl-3 text-sm italic text-muted-foreground">
          {passage.length > 400 ? passage.slice(0, 400) + '…' : passage}
        </blockquote>

        {turns.map((t, i) =>
          t.role === 'assistant' ? (
            <Markdown key={i} className="text-[15px]">{t.content}</Markdown>
          ) : (
            <p key={i} className="ml-6 rounded-md bg-muted px-3 py-2 text-sm">{t.content}</p>
          ),
        )}
        {streaming !== null &&
          (streaming ? <Markdown className="text-[15px]">{streaming}</Markdown> : <p className="animate-pulse text-sm text-muted-foreground">Claude réfléchit…</p>)}
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div ref={bottom} />
      </div>

      <footer className="space-y-2 border-t px-4 py-3">
        <div className="flex gap-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Une question de plus ?"
            className="h-9 flex-1 rounded-md border bg-background px-3 text-sm"
            disabled={streaming !== null}
          />
          {streaming !== null ? (
            <Button size="sm" variant="outline" onClick={() => abort.current?.abort()} aria-label="Arrêter">
              <Square />
            </Button>
          ) : (
            <Button size="sm" onClick={send} disabled={!question.trim()} aria-label="Envoyer">
              <Send />
            </Button>
          )}
        </div>
        {onNote && lastAnswer && streaming === null && (
          <Button size="sm" variant="ghost" onClick={() => onNote(passage, lastAnswer)}>
            <NotebookPen /> Garder cette explication dans mes notes
          </Button>
        )}
      </footer>
    </aside>
  )
}
