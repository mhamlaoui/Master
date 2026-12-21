/**
 * Rendu Markdown commun (leçons, énoncés, explications, flashcards).
 * - GFM (tableaux, listes de tâches), maths KaTeX ($...$ et $$...$$), coloration du code
 * - Encadrés pédagogiques : un bloc citation qui commence par [!def], [!thm], [!ex],
 *   [!warn], [!tip] ou [!exam] devient un encadré coloré.
 */
import { memo, useState } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import rehypeHighlight from 'rehype-highlight'
import 'katex/dist/katex.min.css'
import { cn } from '@/lib/utils'
import { CodeTrous, ExecCell, TROU_LANGS } from './CodeTrous'
import { getGlossaryEntry, matcherFor } from '@/lib/glossary'
import { navigate } from '@/lib/router'

const CALLOUT_TITLES: Record<string, string> = {
  def: 'Définition',
  thm: 'Propriété',
  ex: 'Exemple',
  warn: 'Piège classique',
  tip: 'Astuce',
  exam: 'À retenir pour l’examen',
  enonce: 'Énoncé',
}

/* Typage volontairement léger des nœuds mdast : on ne manipule que quelques champs */
interface MdNode {
  type: string
  value?: string
  children?: MdNode[]
  data?: Record<string, unknown>
}

/** Plugin remark : transforme les citations « > [!type] Titre » en encadrés */
function remarkCallouts() {
  const walk = (node: MdNode) => {
    if (node.type === 'blockquote') {
      const firstPara = node.children?.[0]
      const firstText = firstPara?.type === 'paragraph' ? firstPara.children?.[0] : undefined
      const match = firstText?.type === 'text' ? /^\[!(\w+)\][ \t]*([^\n]*)\n?/.exec(firstText.value ?? '') : null
      if (match && firstPara && firstText) {
        const kind = match[1].toLowerCase()
        // Le titre va du marqueur jusqu'à la fin de la première ligne ; il peut contenir
        // du code ou des maths en ligne (plusieurs nœuds), qu'on déplace tous dans le titre.
        const rest = (firstText.value ?? '').slice('[!'.length + match[1].length + 1).replace(/^[ \t]*/, '')
        const titleNodes: MdNode[] = []
        const inline = firstPara.children ?? []
        let i = 0
        let remainder: MdNode | null = null
        const first = { ...firstText, value: rest }
        const queue: MdNode[] = [first, ...inline.slice(1)]
        for (; i < queue.length; i++) {
          const n = queue[i]
          if (n.type === 'text' && (n.value ?? '').includes('\n')) {
            const cut = (n.value ?? '').indexOf('\n')
            const before = (n.value ?? '').slice(0, cut)
            if (before) titleNodes.push({ ...n, value: before })
            const after = (n.value ?? '').slice(cut + 1)
            remainder = after ? { ...n, value: after } : null
            i++
            break
          }
          if (n.type === 'break') { i++; break }
          titleNodes.push(n)
        }
        const body = [...(remainder ? [remainder] : []), ...queue.slice(i)]
        const titleText = titleNodes.map((n) => n.value ?? '').join('').trim()
        if (body.length) firstPara.children = body
        else node.children?.shift()
        node.data = { hName: 'div', hProperties: { className: ['callout', `callout-${kind}`] } }
        node.children?.unshift({
          type: 'paragraph',
          data: { hName: 'span', hProperties: { className: ['callout-title'] } },
          children: titleText || titleNodes.length ? titleNodes : [{ type: 'text', value: CALLOUT_TITLES[kind] || kind }],
        })
      }
    }
    node.children?.forEach(walk)
  }
  return (tree: MdNode) => walk(tree)
}

/**
 * Plugin remark : repère la PREMIÈRE apparition de chaque terme du glossaire de la
 * matière et l'entoure d'un <span class="gloss"> (infobulle au survol).
 * On ne touche ni au code, ni aux maths, ni aux titres, ni aux liens.
 */
const SKIP = new Set(['code', 'inlineCode', 'math', 'inlineMath', 'heading', 'link', 'html', 'tableCell'])
const glossaryPlugins = new Map<string, () => (tree: MdNode) => void>()
function remarkGlossary(subjectId: string) {
  if (glossaryPlugins.has(subjectId)) return glossaryPlugins.get(subjectId)!
  const plugin = () => (tree: MdNode) => {
    const matcher = matcherFor(subjectId)
    if (!matcher) return
    const seen = new Set<string>()
    const walk = (node: MdNode) => {
      if (!node.children || SKIP.has(node.type)) return
      const out: MdNode[] = []
      for (const child of node.children) {
        if (child.type !== 'text' || !child.value) {
          walk(child)
          out.push(child)
          continue
        }
        // Découpe le texte autour des termes pas encore vus
        const text = child.value
        let last = 0
        matcher.re.lastIndex = 0
        for (const m of text.matchAll(matcher.re)) {
          const entry = matcher.entryOf(m[0])
          if (!entry || seen.has(entry.term)) continue
          seen.add(entry.term)
          if (m.index! > last) out.push({ type: 'text', value: text.slice(last, m.index) })
          out.push({
            type: 'glossTerm',
            data: { hName: 'span', hProperties: { className: ['gloss'], dataTerm: entry.term } },
            children: [{ type: 'text', value: m[0] }],
          })
          last = m.index! + m[0].length
        }
        if (last === 0) out.push(child)
        else if (last < text.length) out.push({ type: 'text', value: text.slice(last) })
      }
      node.children = out
    }
    walk(tree)
  }
  glossaryPlugins.set(subjectId, plugin)
  return plugin
}

/** Terme du glossaire : souligné en pointillés, définition au survol ou au focus */
function GlossTerm({ term, children }: { term: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const entry = getGlossaryEntry(term)
  if (!entry) return <>{children}</>
  return (
    <span
      className="gloss"
      tabIndex={0}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span className="gloss-pop" role="tooltip">
          <span className="gloss-term">{entry.term}</span>
          <Markdown inline>{entry.def}</Markdown>
          <button
            className="gloss-more"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => navigate({ name: 'glossary', term: entry.term })}
          >
            Voir le glossaire →
          </button>
        </span>
      )}
    </span>
  )
}

/** Identifiant d'ancre à partir d'un titre (pour la table des matières) */
export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const textOf = (children: React.ReactNode): string =>
  Array.isArray(children)
    ? children.map(textOf).join('')
    : typeof children === 'string' || typeof children === 'number'
      ? String(children)
      : children && typeof children === 'object' && 'props' in children
        ? textOf((children as { props: { children?: React.ReactNode } }).props.children)
        : ''

const blockComponents: Components = {
  h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  // Schémas : blocs ```figure produits par build-content (SVG pré-rendu ou dessiné à la main)
  pre: ({ children, node }) => {
    const code = node?.children?.[0]
    const classes = code && 'properties' in code ? (code.properties?.className as string[] | undefined) : undefined
    // Texte brut du bloc (ces blocs-là ne sont pas colorisés : voir plainText plus bas)
    const raw = () =>
      code && 'children' in code ? code.children.map((c) => ('value' in c ? c.value : '')).join('').replace(/\n$/, '') : ''
    if (classes?.includes('language-figure')) {
      return <figure className="diagram" dangerouslySetInnerHTML={{ __html: raw() }} />
    }
    // Exercices de code : ```trou-python, ```trou-c… et cellules ```exec-python
    const trou = classes?.find((c) => c.startsWith('language-trou-'))
    if (trou) return <CodeTrous source={raw()} lang={trou.slice('language-trou-'.length)} />
    if (classes?.includes('language-exec-python')) return <ExecCell source={raw()} />
    return <pre>{children}</pre>
  },
  // Les autres <span> (KaTeX, titres d'encadrés…) sont rendus tels quels, avec tous leurs attributs
  span: ({ node, ...props }) => {
    const term = node && 'properties' in node ? (node.properties?.dataTerm as string | undefined) : undefined
    if (term) return <GlossTerm term={term}>{props.children}</GlossTerm>
    return <span {...props} />
  },
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  ),
}

/* En mode « inline » (choix de QCM...), pas de paragraphes */
const inlineComponents: Components = {
  ...blockComponents,
  p: ({ children }) => <span>{children}</span>,
}

const remarkPlugins = [remarkGfm, remarkMath, remarkCallouts]
const plainText = ['figure', 'text', 'txt', 'exec-python', ...TROU_LANGS.map((l) => `trou-${l}`)]
const rehypePlugins = [rehypeKatex, [rehypeHighlight, { detect: false, plainText }]] as never

export const Markdown = memo(function Markdown({
  children,
  className,
  inline = false,
  glossarySubject,
}: {
  children: string
  className?: string
  inline?: boolean
  /** matière dont les termes du glossaire reçoivent une infobulle (leçons) */
  glossarySubject?: string
}) {
  const Wrapper = inline ? 'span' : 'div'
  const plugins = glossarySubject ? [...remarkPlugins, remarkGlossary(glossarySubject)] : remarkPlugins
  return (
    <Wrapper className={cn('md', className)}>
      <ReactMarkdown
        remarkPlugins={plugins}
        rehypePlugins={rehypePlugins}
        components={inline ? inlineComponents : blockComponents}
      >
        {children}
      </ReactMarkdown>
    </Wrapper>
  )
})
