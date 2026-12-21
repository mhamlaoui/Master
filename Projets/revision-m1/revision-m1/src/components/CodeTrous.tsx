/**
 * Exercices de code dans les leçons et l'onglet « Pratique ».
 *
 * 1. Code à trous — bloc ```trou-<langage> :
 *
 *      def pgcd(a, b):
 *          while b != 0:
 *              a, b = b, [[a % b]]
 *          return a
 *      ---test---
 *      assert pgcd(12, 18) == 6
 *
 *    Chaque [[réponse ‖ variante]] devient une case à remplir (‖ sépare les réponses acceptées).
 *    Les lignes après ---test--- sont des tests cachés, exécutés avec le code (Python seulement).
 *    « Vérifier » compare les cases aux réponses ; « Exécuter » lance vraiment le programme :
 *    si les tests passent, l'exercice est réussi même avec une réponse non prévue.
 *
 * 2. Cellule exécutable — bloc ```exec-python : un éditeur libre avec un bouton « Exécuter ».
 */
import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import c from 'highlight.js/lib/languages/c'
import bash from 'highlight.js/lib/languages/bash'
import java from 'highlight.js/lib/languages/java'
import yaml from 'highlight.js/lib/languages/yaml'
import javascript from 'highlight.js/lib/languages/javascript'
import typescript from 'highlight.js/lib/languages/typescript'
import dockerfile from 'highlight.js/lib/languages/dockerfile'
import sql from 'highlight.js/lib/languages/sql'
import xml from 'highlight.js/lib/languages/xml'
import { Check, Eye, Loader2, Play, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { runPython } from '@/lib/python'
import { cn } from '@/lib/utils'

for (const [name, lang] of Object.entries({ python, c, bash, java, yaml, javascript, typescript, dockerfile, sql, xml }))
  hljs.registerLanguage(name, lang)
hljs.registerAliases(['tsx', 'jsx'], { languageName: 'typescript' })
hljs.registerAliases(['js'], { languageName: 'javascript' })
hljs.registerAliases(['sh', 'shell'], { languageName: 'bash' })
// « pyfile » : du Python à lire et compléter, mais pas exécutable ici (sockets, TensorFlow…)
hljs.registerAliases(['pyfile'], { languageName: 'python' })

/** Langages exposés aux blocs ```trou-… (utile à rehype-highlight pour les ignorer) */
export const TROU_LANGS = ['python', 'pyfile', 'c', 'bash', 'sh', 'java', 'yaml', 'js', 'javascript', 'ts', 'typescript', 'tsx', 'jsx', 'dockerfile', 'sql', 'xml', 'text']

/**
 * Contexte facultatif : quand un exercice est affiché dans l'onglet « Pratique »,
 * on veut savoir quand il est réussi (pour le cocher dans la progression).
 */
export const ExerciseContext = createContext<{ onSolved?: () => void } | null>(null)

/* ------------------------------------------------------------------------- */
/* Analyse du bloc                                                            */
/* ------------------------------------------------------------------------- */

interface Blank {
  accept: string[]
}

interface ParsedTrous {
  /** code avec chaque trou remplacé par un repère TROUn_ (identifiant valide dans tous les langages) */
  template: string
  blanks: Blank[]
  tests: string
}

const marker = (i: number) => `TROU${i}_`
const MARKER_RE = /TROU(\d+)_/g

function parseTrous(source: string): ParsedTrous {
  const [code, tests = ''] = source.split(/\n?^---test---$\n?/m)
  const blanks: Blank[] = []
  // « [[ » suivi d'autre chose qu'un crochet, jusqu'au premier « ]] » non suivi d'un crochet :
  // ainsi T[[[i]]] donne T[ + trou(i) + ] et [[T[i][j]]] donne le trou T[i][j]
  const template = code.replace(/\[\[(?!\[)([\s\S]*?)\]\](?!\])/g, (_, inside: string) => {
    blanks.push({ accept: inside.split('‖').map((s) => s.trim()) })
    return marker(blanks.length - 1)
  })
  return { template, blanks, tests }
}

/** Comparaison tolérante : espaces ignorés, guillemets simples = doubles */
const normalize = (s: string) => s.replace(/\s+/g, '').replace(/'/g, '"')

/* ------------------------------------------------------------------------- */
/* Coloration : on colore le code entier, puis on remplace les repères par    */
/* les cases à remplir en reconstruisant l'arbre en éléments React.            */
/* ------------------------------------------------------------------------- */

function highlightToHtml(code: string, lang: string): string {
  if (hljs.getLanguage(lang)) return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
  // Langage inconnu : simple échappement HTML
  return code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function domToReact(node: Node, renderBlank: (i: number) => ReactNode, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent ?? ''
    const parts: ReactNode[] = []
    let last = 0
    for (const m of text.matchAll(MARKER_RE)) {
      if (m.index! > last) parts.push(text.slice(last, m.index))
      parts.push(<span key={`${key}-b${m[1]}`}>{renderBlank(Number(m[1]))}</span>)
      last = m.index! + m[0].length
    }
    parts.push(text.slice(last))
    return parts
  }
  if (node.nodeType === Node.ELEMENT_NODE) {
    const el = node as Element
    return (
      <span key={key} className={el.getAttribute('class') ?? undefined}>
        {Array.from(el.childNodes).map((child, i) => domToReact(child, renderBlank, `${key}-${i}`))}
      </span>
    )
  }
  return null
}

/* ------------------------------------------------------------------------- */
/* Code à trous                                                               */
/* ------------------------------------------------------------------------- */

type BlankStatus = 'idle' | 'ok' | 'ko'

export function CodeTrous({ source, lang }: { source: string; lang: string }) {
  const parsed = useMemo(() => parseTrous(source), [source])
  const exercise = useContext(ExerciseContext)
  const [values, setValues] = useState<string[]>(() => parsed.blanks.map(() => ''))
  const [status, setStatus] = useState<BlankStatus[]>(() => parsed.blanks.map(() => 'idle'))
  const [output, setOutput] = useState<{ ok: boolean; text: string } | null>(null)
  const [running, setRunning] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const isPython = lang === 'python'

  // Le HTML coloré ne dépend que du code : on le calcule une fois
  const highlighted = useMemo(() => {
    const html = highlightToHtml(parsed.template, lang)
    return new DOMParser().parseFromString(`<div>${html}</div>`, 'text/html').body.firstChild as Element
  }, [parsed.template, lang])

  const setValue = (i: number, v: string) => {
    setValues((prev) => prev.map((x, j) => (j === i ? v : x)))
    setStatus((prev) => prev.map((x, j) => (j === i ? 'idle' : x)))
  }

  /** Le code complété avec les réponses de l'étudiant */
  const filledCode = () => parsed.template.replace(MARKER_RE, (_, i) => values[Number(i)] ?? '')

  const check = () => {
    const next = parsed.blanks.map((b, i) =>
      b.accept.some((a) => normalize(a) === normalize(values[i])) ? 'ok' : 'ko',
    ) as BlankStatus[]
    setStatus(next)
    // Après « Solution », l'exercice ne compte pas comme réussi (il faut le refaire après Réinitialiser)
    if (!revealed && next.every((s) => s === 'ok')) exercise?.onSolved?.()
  }

  const run = async () => {
    setOutput(null)
    const result = await runPython(filledCode(), parsed.tests, setRunning)
    setRunning(null)
    setOutput({ ok: result.ok, text: result.output.trim() || '(aucun affichage)' })
    // Les tests passent : la réponse est juste, même si elle diffère de celle prévue
    if (!revealed && result.ok && parsed.tests.trim() && values.every((v) => v.trim())) exercise?.onSolved?.()
  }

  const reveal = () => {
    setValues(parsed.blanks.map((b) => b.accept[0]))
    setStatus(parsed.blanks.map(() => 'ok'))
    setRevealed(true)
  }

  const reset = () => {
    setValues(parsed.blanks.map(() => ''))
    setStatus(parsed.blanks.map(() => 'idle'))
    setOutput(null)
    setRevealed(false)
  }

  const renderBlank = (i: number) => {
    const width = Math.max(4, ...parsed.blanks[i].accept.map((a) => a.length)) + 1
    return (
      <input
        ref={(el) => {
          inputs.current[i] = el
        }}
        value={values[i]}
        onChange={(e) => setValue(i, e.target.value)}
        onKeyDown={(e) => {
          // Entrée : case suivante (puis vérification à la dernière)
          if (e.key === 'Enter') {
            e.preventDefault()
            if (i + 1 < parsed.blanks.length) inputs.current[i + 1]?.focus()
            else check()
          }
        }}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        aria-label={`Trou ${i + 1}`}
        title={status[i] === 'ko' ? 'Pas encore : relis la ligne et le commentaire' : undefined}
        className={cn('trou-input', status[i] === 'ok' && 'trou-ok', status[i] === 'ko' && 'trou-ko')}
        style={{ width: `${width}ch` }}
      />
    )
  }

  const nbOk = status.filter((s) => s === 'ok').length
  const checked = status.some((s) => s !== 'idle')

  return (
    <div className="trou not-prose my-4">
      <div className="trou-head">
        <span>Code à trous · {parsed.blanks.length} case{parsed.blanks.length > 1 ? 's' : ''}</span>
        <span className="font-mono opacity-70">{lang}</span>
      </div>
      <pre className="trou-code">
        <code>{Array.from(highlighted.childNodes).map((n, i) => domToReact(n, renderBlank, String(i)))}</code>
      </pre>
      <div className="trou-actions">
        <Button size="sm" onClick={check}>
          <Check /> Vérifier
        </Button>
        {isPython && (
          <Button size="sm" variant="outline" onClick={run} disabled={!!running}>
            {running ? <Loader2 className="animate-spin" /> : <Play />} Exécuter
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={reveal}>
          <Eye /> Solution
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          <RotateCcw /> Réinitialiser
        </Button>
        {revealed && (
          <span className="ml-auto text-xs text-muted-foreground">Solution affichée : « Réinitialiser » pour refaire l’exercice et le valider.</span>
        )}
        {checked && !revealed && (
          <span className={cn('ml-auto text-sm font-semibold', nbOk === parsed.blanks.length ? 'text-success' : 'text-muted-foreground')}>
            {nbOk === parsed.blanks.length ? 'Tout est juste !' : `${nbOk} / ${parsed.blanks.length} juste${nbOk > 1 ? 's' : ''}`}
          </span>
        )}
      </div>
      {running && <p className="trou-status">{running}</p>}
      {output && <Output ok={output.ok} text={output.text} />}
    </div>
  )
}

/* ------------------------------------------------------------------------- */
/* Cellule Python libre                                                       */
/* ------------------------------------------------------------------------- */

export function ExecCell({ source }: { source: string }) {
  const initial = source.replace(/\n$/, '')
  const [code, setCode] = useState(initial)
  const [output, setOutput] = useState<{ ok: boolean; text: string } | null>(null)
  const [running, setRunning] = useState<string | null>(null)

  const run = async () => {
    setOutput(null)
    const result = await runPython(code, '', setRunning)
    setRunning(null)
    setOutput({ ok: result.ok, text: result.output.trim() || '(aucun affichage)' })
  }

  return (
    <div className="trou not-prose my-4">
      <div className="trou-head">
        <span>Python · modifiable et exécutable</span>
        <span className="opacity-70">Ctrl + Entrée pour exécuter</span>
      </div>
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            run()
          }
          // Tabulation = 4 espaces (au lieu de quitter le champ)
          if (e.key === 'Tab' && !e.shiftKey) {
            e.preventDefault()
            const t = e.currentTarget
            const { selectionStart: s, selectionEnd: end } = t
            setCode(code.slice(0, s) + '    ' + code.slice(end))
            requestAnimationFrame(() => t.setSelectionRange(s + 4, s + 4))
          }
        }}
        spellCheck={false}
        rows={Math.min(24, code.split('\n').length + 1)}
        className="trou-editor"
        aria-label="Code Python"
      />
      <div className="trou-actions">
        <Button size="sm" onClick={run} disabled={!!running}>
          {running ? <Loader2 className="animate-spin" /> : <Play />} Exécuter
        </Button>
        <Button size="sm" variant="ghost" onClick={() => { setCode(initial); setOutput(null) }}>
          <RotateCcw /> Code d’origine
        </Button>
      </div>
      {running && <p className="trou-status">{running}</p>}
      {output && <Output ok={output.ok} text={output.text} />}
    </div>
  )
}

function Output({ ok, text }: { ok: boolean; text: string }) {
  return (
    <div className={cn('trou-output', ok ? 'trou-output-ok' : 'trou-output-ko')}>
      <div className="mb-1 flex items-center gap-1.5 font-sans text-xs font-bold">
        {ok ? <Check className="size-3.5" /> : <X className="size-3.5" />} {ok ? 'Sortie' : 'Erreur'}
      </div>
      <pre>{text}</pre>
    </div>
  )
}
