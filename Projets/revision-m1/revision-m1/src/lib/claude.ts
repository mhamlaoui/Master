/**
 * Accès aux capacités de la page publiée sur claude.ai :
 *  - « sample » : demander à Claude de corriger une réponse rédigée ;
 *  - « downloads » : proposer un fichier à enregistrer (export de progression).
 *
 * Hors de claude.ai (déploiement Docker, aperçu local), `window.claude` n'existe
 * pas : toutes les fonctions renvoient null et l'interface masque ces options.
 */
import { useEffect, useState } from 'react'

/* Types minimaux : on ne décrit que ce que l'on utilise */
type Turn = { role: 'user' | 'assistant'; content: string }
interface SampleOpts {
  modelTier?: 'quick' | 'default' | 'complex'
  signal?: AbortSignal
  /** reçoit la réponse ENTIÈRE déjà écrite (text) à chaque morceau qui arrive */
  onText?: (p: { text: string; delta: string }) => void
  cache?: boolean
}
interface SampleFn {
  (input: string | Turn[], opts?: SampleOpts): Promise<{ text: string }>
  json: (input: string, opts?: { modelTier?: 'quick' | 'default' | 'complex'; signal?: AbortSignal }) => Promise<unknown>
}
interface DownloadsApi {
  save: (file: { filename: string; data: string | Blob }) => Promise<unknown>
}
interface ClaudeRuntime {
  use: (name: string) => Promise<unknown>
}

const runtime = (): ClaudeRuntime | undefined => (window as unknown as { claude?: ClaudeRuntime }).claude

/** Chaque capacité n'est demandée qu'une fois (la promesse est mémorisée) */
const cache = new Map<string, Promise<unknown>>()
function use<T>(name: string): Promise<T | null> {
  const rt = runtime()
  if (!rt?.use) return Promise.resolve(null)
  if (!cache.has(name)) cache.set(name, rt.use(name).catch(() => null))
  return cache.get(name) as Promise<T | null>
}

export const getSample = () => use<SampleFn>('sample')
export const getDownloads = () => use<DownloadsApi>('downloads')

/** Hook : vrai quand la capacité est disponible dans cette vue */
export function useCapability(name: 'sample' | 'downloads'): boolean {
  const [ok, setOk] = useState(false)
  useEffect(() => {
    let alive = true
    use(name).then((c) => alive && setOk(!!c))
    return () => {
      alive = false
    }
  }, [name])
  return ok
}

/* ---------- Correction d'une réponse rédigée ---------- */

export interface ClaudeReview {
  /** note proposée : 1 = juste, 0.5 = partiel, 0 = faux */
  score: 0 | 0.5 | 1
  /** ce qui est correct dans la réponse */
  acquis: string[]
  /** éléments attendus absents de la réponse */
  manques: string[]
  /** affirmations fausses ou imprécises */
  erreurs: string[]
  /** une phrase de conseil pour progresser */
  conseil: string
}

/** Code d'erreur renvoyé par la capacité (consentement refusé, trop de demandes...) */
export const errorCode = (e: unknown) => (e && typeof e === 'object' && 'code' in e ? String((e as { code: unknown }).code) : 'unknown')

const asList = (v: unknown) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, 6) : [])

export async function reviewOpenAnswer(args: {
  question: string
  expected: string
  answer: string
  subject: string
  signal?: AbortSignal
}): Promise<ClaudeReview> {
  const sample = await getSample()
  if (!sample) throw { code: 'unavailable' }

  // L'appel est sans mémoire : la consigne, les données et le format attendu sont dans le texte
  const prompt = [
    `Tu corriges la copie d'un étudiant de Master 1 cybersécurité, matière « ${args.subject} ».`,
    'Compare sa réponse à la réponse attendue. Sois exigeant mais juste : une réponse formulée autrement mais exacte est juste.',
    'Note 1 si l’essentiel attendu est présent et sans erreur, 0.5 s’il manque des éléments importants ou s’il y a une imprécision, 0 si c’est faux ou hors sujet.',
    '',
    '## Question',
    args.question,
    '',
    '## Réponse attendue (corrigé du cours)',
    args.expected,
    '',
    '## Réponse de l’étudiant',
    args.answer,
    '',
    'Réponds UNIQUEMENT par un objet JSON, en français, de la forme :',
    '{"score": 0 | 0.5 | 1, "acquis": ["..."], "manques": ["..."], "erreurs": ["..."], "conseil": "..."}',
    'Chaque liste contient des phrases courtes (au plus 4 éléments) ; une liste peut être vide.',
  ].join('\n')

  const raw = (await sample.json(prompt, { modelTier: 'default', signal: args.signal })) as Record<string, unknown>
  const s = Number(raw?.score)
  return {
    score: s >= 0.75 ? 1 : s >= 0.25 ? 0.5 : 0,
    acquis: asList(raw?.acquis),
    manques: asList(raw?.manques),
    erreurs: asList(raw?.erreurs),
    conseil: typeof raw?.conseil === 'string' ? raw.conseil : '',
  }
}

/* ---------- « Explique-moi ce passage » ---------- */

export type ExplainTurn = Turn

/**
 * Demande à Claude d'expliquer un passage du cours, avec la section qui l'entoure
 * pour contexte. `history` contient les échanges précédents (questions de relance) ;
 * le premier message utilisateur est fabriqué ici. La réponse arrive au fil de l'eau
 * dans `onText` (texte complet à chaque fois).
 */
export async function explainPassage(args: {
  subject: string
  chapter: string
  passage: string
  context: string
  /** échanges qui suivent la première explication (relances de l'étudiant) */
  followUps: Turn[]
  onText: (text: string) => void
  signal?: AbortSignal
}): Promise<string> {
  const sample = await getSample()
  if (!sample) throw { code: 'unavailable' }

  const first = [
    `Tu es un professeur patient qui aide un étudiant de Master 1 cybersécurité (matière « ${args.subject} », chapitre « ${args.chapter} »).`,
    'Il a sélectionné un passage de son cours qu’il ne comprend pas. Explique-le en français, simplement et sans raccourci :',
    '- reformule l’idée avec des mots simples, puis détaille chaque étape du raisonnement ou du calcul ;',
    '- définis chaque terme technique au moment où il apparaît ;',
    '- donne un petit exemple concret ou une image si cela aide ;',
    '- reste fidèle au cours (ne contredis pas ses notations) et sois concis : 150 à 300 mots.',
    'Réponds en Markdown ; les formules entre $…$.',
    '',
    '## Passage sélectionné',
    args.passage,
    '',
    '## La section du cours autour du passage (contexte)',
    args.context.slice(0, 6000),
  ].join('\n')

  const input: Turn[] = [{ role: 'user', content: first }, ...args.followUps]
  const res = await sample(input, {
    modelTier: 'default',
    signal: args.signal,
    cache: args.followUps.length === 0, // la première explication peut être rejouée
    onText: ({ text }) => args.onText(text),
  })
  return res.text
}
