/**
 * Glossaire commun à toutes les matières (content/glossaire.md, compilé en JSON).
 *
 * Sert à trois choses :
 *  - la page « Glossaire » (recherche, filtre par matière) ;
 *  - la recherche globale ;
 *  - les infobulles dans les leçons : la PREMIÈRE apparition de chaque terme de la
 *    matière est soulignée en pointillés, sa définition s'affiche au survol.
 */
import rawGlossary from '@/data/glossary.json'
import type { GlossaryEntry } from './types'

export const glossary = rawGlossary as GlossaryEntry[]

const byTerm = new Map(glossary.map((g) => [g.term, g]))
export const getGlossaryEntry = (term: string) => byTerm.get(term)

/** Les formes cherchées dans le texte : le terme et ses variantes */
const formsOf = (g: GlossaryEntry) => [g.term, ...g.aliases]

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export interface GlossaryMatcher {
  re: RegExp
  /** forme trouvée (en minuscules, sauf sigles) -> entrée */
  entryOf: (found: string) => GlossaryEntry | undefined
}

/**
 * Expression régulière qui repère les termes d'une matière dans un texte.
 * - les formes de moins de 3 caractères sont ignorées (trop ambiguës : « P », « IV »…) ;
 * - les sigles (tout en majuscules) ne sont reconnus qu'en majuscules ;
 * - un terme n'est reconnu qu'en mot entier (pas « RSA » dans « RSAES »).
 */
const cache = new Map<string, GlossaryMatcher | null>()
export function matcherFor(subjectId: string): GlossaryMatcher | null {
  if (cache.has(subjectId)) return cache.get(subjectId)!
  const map = new Map<string, GlossaryEntry>()
  const forms: { form: string; acronym: boolean }[] = []
  for (const g of glossary.filter((e) => e.subject === subjectId)) {
    for (const form of formsOf(g)) {
      if (form.length < 3) continue
      const acronym = form === form.toUpperCase() && /[A-Z]/.test(form)
      const key = acronym ? form : form.toLowerCase()
      if (map.has(key)) continue
      map.set(key, g)
      forms.push({ form, acronym })
    }
  }
  if (!forms.length) {
    cache.set(subjectId, null)
    return null
  }
  // Les formes longues d'abord : « mode CBC » avant « CBC »
  forms.sort((a, b) => b.form.length - a.form.length)
  // Insensible à la casse pour les mots ordinaires ; les sigles sont vérifiés après coup
  const alternation = forms.map((f) => escapeRe(f.form).replace(/'/g, "['’]")).join('|')
  const re = new RegExp(`(?<![\\p{L}\\p{N}_])(?:${alternation})(?![\\p{L}\\p{N}_])`, 'giu')
  const matcher: GlossaryMatcher = {
    re,
    entryOf: (found) => {
      const norm = found.replace(/’/g, "'")
      return map.get(norm) ?? map.get(norm.toLowerCase())
    },
  }
  cache.set(subjectId, matcher)
  return matcher
}
