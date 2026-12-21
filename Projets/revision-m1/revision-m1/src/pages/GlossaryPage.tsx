/**
 * Glossaire : toutes les définitions courtes, avec recherche et filtre par matière.
 * Chaque terme renvoie à la leçon où il est expliqué en détail.
 */
import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { glossary } from '@/lib/glossary'
import { getSubject, subjects } from '@/lib/content'
import { navigate } from '@/lib/router'
import { slugify } from '@/components/Markdown'
import { Markdown } from '@/components/Markdown'
import { SubjectCode } from '@/components/bits'

const norm = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

export function GlossaryPage({ term }: { term?: string }) {
  const [query, setQuery] = useState('')
  const [subjectId, setSubjectId] = useState<string | null>(null)

  // Arrivée depuis une infobulle : on fait défiler jusqu'au terme et on le met en évidence
  useEffect(() => {
    if (!term) return
    const t = setTimeout(() => document.getElementById(`terme-${slugify(term)}`)?.scrollIntoView({ block: 'center' }), 50)
    return () => clearTimeout(t)
  }, [term])

  const entries = useMemo(() => {
    const words = norm(query).split(/\s+/).filter(Boolean)
    return glossary.filter(
      (g) =>
        (!subjectId || g.subject === subjectId) &&
        words.every((w) => norm(`${g.term} ${g.aliases.join(' ')} ${g.def}`).includes(w)),
    )
  }, [query, subjectId])

  // Regroupement par initiale (sans accent : « É » avec « E »)
  const groups = useMemo(() => {
    const map = new Map<string, typeof entries>()
    for (const g of entries) {
      const letter = norm(g.term)[0].toUpperCase()
      map.set(letter, [...(map.get(letter) ?? []), g])
    }
    return [...map.entries()]
  }, [entries])

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold">Glossaire</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          {glossary.length} définitions courtes, toutes matières confondues. Dans les leçons, la première apparition de
          chaque terme est soulignée en pointillés : survole-la pour voir sa définition.
        </p>
      </header>

      <div className="sticky top-14 z-10 -mx-1 mb-6 space-y-3 bg-background/95 px-1 py-2 backdrop-blur lg:top-0">
        <label className="flex items-center gap-2 rounded-md border bg-card px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Chercher un terme ou un mot de la définition…"
            className="h-10 flex-1 bg-transparent outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          <Chip on={!subjectId} onClick={() => setSubjectId(null)}>Toutes</Chip>
          {subjects.map((s) => (
            <Chip key={s.id} on={subjectId === s.id} onClick={() => setSubjectId(subjectId === s.id ? null : s.id)}>
              {s.code}
            </Chip>
          ))}
        </div>
      </div>

      {!entries.length && <p className="py-10 text-center text-muted-foreground">Aucun terme ne correspond.</p>}

      {groups.map(([letter, list]) => (
        <section key={letter} className="mb-8">
          <h2 className="mb-2 border-b pb-1 font-display text-xl font-bold">{letter}</h2>
          <dl className="space-y-3">
            {list.map((g) => {
              const subject = g.subject ? getSubject(g.subject) : undefined
              const chapter = subject?.chapters.find((c) => c.id === g.chapter)
              return (
                <div
                  key={g.term}
                  id={`terme-${slugify(g.term)}`}
                  className={cn('rounded-md border bg-card p-4', term === g.term && 'ring-2 ring-primary')}
                >
                  <dt className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{g.term}</span>
                    {g.aliases.length > 0 && <span className="text-xs text-muted-foreground">({g.aliases.join(', ')})</span>}
                    {subject && <SubjectCode subject={subject} className="ml-auto h-5 text-[10px]" />}
                  </dt>
                  <dd className="mt-1">
                    <Markdown className="text-sm">{g.def}</Markdown>
                    {subject && chapter && (
                      <button
                        onClick={() => navigate({ name: 'lesson', subjectId: subject.id, chapterId: chapter.id })}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" /> {chapter.title}
                      </button>
                    )}
                  </dd>
                </div>
              )
            })}
          </dl>
        </section>
      ))}
    </div>
  )
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        'rounded-full border px-3 py-1 font-mono text-xs font-semibold',
        on ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}
