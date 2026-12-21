/**
 * Recherche globale (Ctrl+K) dans les leçons, flashcards et questions.
 * Filtrage maison : rapide même avec des milliers d'éléments.
 */
import { useEffect, useMemo, useState } from 'react'
import { BookA, BookOpen, Layers, ListChecks, Search } from 'lucide-react'
import { subjects } from '@/lib/content'
import { glossary } from '@/lib/glossary'
import { navigate } from '@/lib/router'
import { Dialog, DialogContent, DialogTitle } from './ui/dialog'
import { SubjectCode } from './bits'

interface Entry {
  kind: 'lesson' | 'card' | 'question' | 'glossary'
  subjectId: string
  chapterId: string
  title: string
  text: string
  haystack: string
}

/** Index construit une seule fois : texte normalisé pour une recherche insensible aux accents */
function buildIndex(): Entry[] {
  const strip = (s: string) => s.replace(/[`*#>$|\\]/g, ' ').replace(/\s+/g, ' ')
  const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  // Les définitions du glossaire viennent en premier : c'est souvent ce qu'on cherche
  const terms: Entry[] = glossary.map((g) => ({
    kind: 'glossary' as const, subjectId: g.subject ?? '', chapterId: g.chapter ?? '', title: g.term,
    text: strip(g.def), haystack: norm(`${g.term} ${g.aliases.join(' ')}`),
  }))
  return [...terms, ...subjects.flatMap((s) => [
    ...s.chapters.map((c) => ({
      kind: 'lesson' as const, subjectId: s.id, chapterId: c.id, title: c.title,
      text: strip(c.lesson), haystack: norm(`${c.title} ${c.summary} ${strip(c.lesson)}`),
    })),
    ...s.flashcards.map((f) => ({
      kind: 'card' as const, subjectId: s.id, chapterId: f.chapter, title: strip(f.front),
      text: strip(f.back), haystack: norm(`${f.front} ${f.back}`),
    })),
    ...s.questions.map((q) => ({
      kind: 'question' as const, subjectId: s.id, chapterId: q.chapter, title: strip(q.q),
      text: strip(q.explain ?? ''), haystack: norm(`${q.q} ${q.explain ?? ''}`),
    })),
  ])]
}

const rank = (k: Entry['kind']) => (k === 'glossary' ? 0 : k === 'lesson' ? 1 : 2)

const ICONS = { lesson: BookOpen, card: Layers, question: ListChecks, glossary: BookA }
const KIND_LABEL = { lesson: 'Leçon', card: 'Flashcard', question: 'Question', glossary: 'Glossaire' }

/** Extrait un passage autour du premier mot trouvé */
function snippet(text: string, words: string[]): string {
  const lower = text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  const pos = Math.max(0, lower.indexOf(words[0] ?? ''))
  const start = Math.max(0, pos - 60)
  return (start > 0 ? '…' : '') + text.slice(start, start + 170) + '…'
}

export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const index = useMemo(buildIndex, [])
  const [query, setQuery] = useState('')
  const [cursor, setCursor] = useState(0)

  const results = useMemo(() => {
    const words = query.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().split(/\s+/).filter((w) => w.length > 1)
    if (!words.length) return []
    return index
      .filter((e) => words.every((w) => e.haystack.includes(w)))
      // ordre : glossaire, puis leçons, puis le reste (tri stable)
      .sort((a, b) => rank(a.kind) - rank(b.kind))
      .slice(0, 40)
      .map((e) => ({ ...e, snippet: e.kind === 'lesson' ? snippet(e.text, words) : e.text.slice(0, 170) }))
  }, [query, index])

  useEffect(() => setCursor(0), [query])

  const go = (e: Entry) => {
    onOpenChange(false)
    setQuery('')
    if (e.kind === 'glossary') navigate({ name: 'glossary', term: e.title })
    else navigate({ name: 'lesson', subjectId: e.subjectId, chapterId: e.chapterId })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[12%] max-w-2xl translate-y-0 gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">Rechercher</DialogTitle>
        <div className="flex items-center gap-2 border-b px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            id="global-search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setCursor((c) => Math.min(c + 1, results.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setCursor((c) => Math.max(c - 1, 0)) }
              if (e.key === 'Enter' && results[cursor]) go(results[cursor])
            }}
            placeholder="Chercher une notion : RSA, mutex, OSPF, perceptron…"
            className="h-12 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div className="max-h-[60vh] overflow-y-auto">
          {query && !results.length && <p className="px-4 py-8 text-center text-sm text-muted-foreground">Rien trouvé pour « {query} ».</p>}
          {!query && <p className="px-4 py-8 text-center text-sm text-muted-foreground">Tape au moins deux lettres. Les résultats ouvrent la leçon du chapitre.</p>}
          <ul>
            {results.map((r, i) => {
              const Icon = ICONS[r.kind]
              const subject = subjects.find((s) => s.id === r.subjectId)
              return (
                <li key={`${r.kind}-${i}`}>
                  <button
                    onMouseEnter={() => setCursor(i)}
                    onClick={() => go(r)}
                    className={`flex w-full items-start gap-3 px-4 py-2.5 text-left ${i === cursor ? 'bg-accent' : ''}`}
                  >
                    <Icon className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        {subject && <SubjectCode subject={subject} className="h-5 min-w-0 text-[10px]" />}
                        <span className="text-[11px] text-muted-foreground">{KIND_LABEL[r.kind]}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-sm font-semibold">{r.title}</span>
                      {r.snippet.trim() && <span className="line-clamp-2 block text-xs text-muted-foreground">{r.snippet}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}
