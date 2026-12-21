/**
 * Mise en forme commune des explications des exercices générés :
 * la méthode en une phrase, puis les étapes numérotées, puis la réponse.
 * Toutes les explications ont ainsi la même structure, quelle que soit la matière.
 */
import { randInt, shuffle } from '@/lib/random'

export function steps(method: string, list: string[], answer?: string): string {
  const body = list.map((s, i) => `${i + 1}. ${s}`).join('\n')
  return `**Méthode.** ${method}\n\n${body}${answer ? `\n\n**Réponse : ${answer}**` : ''}`
}

/** Longueur « visible » d'un choix (sans balisage), pour comparer les distracteurs. */
function choiceLength(s: string): number {
  return s.replace(/`([^`]*)`/g, '$1').replace(/\$[^$]*\$/g, (m) => m.slice(1, -1)).replace(/\s+/g, ' ').trim().length
}

/**
 * Construit les choix d'un QCM en cassant le biais « la bonne réponse est la plus longue ».
 *
 * On choisit `k` choix (bonne réponse comprise) parmi un vivier de distracteurs, en
 * imposant un nombre tiré au hasard de distracteurs PLUS LONGS que la bonne réponse :
 * ainsi son rang de longueur varie d'une question à l'autre au lieu d'être toujours
 * le plus long. L'aléa vient de `rand`, donc le résultat reste reproductible par graine.
 *
 * Renvoie { choices, answer } prêts à poser dans une question de type 'mcq'.
 * (La position des choix est de toute façon re-mélangée à l'affichage du quiz.)
 */
export function balancedChoices(
  rand: () => number,
  correct: string,
  distractors: string[],
  k = 4,
): { choices: string[]; answer: number[] } {
  const pool = [...new Set(distractors.filter((d) => d !== correct))]
  const lc = choiceLength(correct)
  // « Couvrants » = distracteurs au moins aussi longs que la bonne réponse : en inclure un
  // suffit à ce que la bonne réponse ne soit plus STRICTEMENT la plus longue (ex æquo), donc
  // à neutraliser le réflexe « choisir la plus longue ».
  const covering = shuffle(pool.filter((d) => choiceLength(d) >= lc), rand)
  const shorter = shuffle(pool.filter((d) => choiceLength(d) < lc), rand)

  // Nombre visé de distracteurs au moins aussi longs (0 à k-1) : tiré au hasard pour que le
  // rang de longueur de la bonne réponse varie d'une question à l'autre.
  const wanted = randInt(rand, 0, k - 1)
  const nCover = Math.min(wanted, covering.length, k - 1)

  const chosen = [...covering.slice(0, nCover)]
  for (const d of [...shorter, ...covering.slice(nCover)]) {
    if (chosen.length >= k - 1) break
    chosen.push(d)
  }

  const choices = shuffle([correct, ...chosen], rand)
  return { choices, answer: [choices.indexOf(correct)] }
}
