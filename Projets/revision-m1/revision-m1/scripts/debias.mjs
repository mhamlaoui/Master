/**
 * Casse le biais « la bonne réponse de QCM est la plus longue », de façon automatique
 * mais en reproduisant exactement la retouche faite à la main :
 *   - on repère les QCM où la bonne réponse est STRICTEMENT la plus longue ;
 *   - on allonge UN distracteur faux (le plus long parmi ceux ≤ bonne réponse) avec un
 *     complément neutre et crédible, tiré d'une petite réserve variée, jusqu'à ce qu'il
 *     dépasse la bonne réponse. Le distracteur reste faux (on ne fait qu'ajouter une
 *     précision à une affirmation déjà fausse) ;
 *   - les bonnes réponses vraiment longues (définitions) et les distracteurs en code /
 *     formule / trop courts sont laissés tels quels : ils forment les ~20 % de « rang 0 ».
 *
 * Deux modes :
 *   node scripts/debias.mjs <matiere>           # passe 1 : bonne réponse n'est plus la plus longue
 *   node scripts/debias.mjs <matiere> --spread   # passe 2 : sur ~1/2 des QCM où la bonne réponse
 *                                                #           est 2ᵉ, on fait passer un 2ᵉ distracteur
 *                                                #           devant (casse la concentration « top-2 »)
 *
 * Le script modifie les fichiers content/<matiere>/questions*.md en place et n'édite qu'un
 * distracteur par question, uniquement si sa ligne « @no … » est unique dans la matière.
 * Il imprime un échantillon avant/après pour relecture.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'src', 'data', 'content.json')

const subjectId = process.argv[2]
const spread = process.argv.includes('--spread')
if (!subjectId) {
  console.error('Usage : node scripts/debias.mjs <matiere> [--spread]')
  process.exit(1)
}

/** Longueur « visible » (sans balisage), identique au vérificateur. */
const vis = (s) =>
  s
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$[^$]*\$/g, (m) => m.slice(1, -1))
    .replace(/\s+/g, ' ')
    .trim().length

/** Un distracteur est « allongeable » s'il est en prose (pas de code, peu de maths) et assez long. */
function extendable(s) {
  if (s.includes('`')) return false // code en ligne
  const mathLen = (s.match(/\$[^$]*\$/g) || []).join('').length
  if (mathLen > s.length * 0.4) return false // trop de formules
  if (vis(s) < 14) return false // trop court pour être allongé naturellement
  if (/[?:]$/.test(s.trim())) return false // finit par ? ou : → complément maladroit
  return true
}

/** Compléments neutres : ajoutés à une affirmation FAUSSE, ils la laissent fausse. Variés pour
 *  éviter tout motif « complément = mauvaise réponse ». */
const TAILS = [
  ', dans ce cas précis',
  ', en toute généralité',
  ', la plupart du temps',
  ', dans tous les cas de figure',
  ', de manière systématique',
  ', sans la moindre exception',
  ', en pratique courante',
  ', selon cette hypothèse de départ',
  ', de façon tout à fait générale',
  ', dans absolument tous les cas de figure possibles',
  ', de façon parfaitement systématique et générale',
  ', dans la quasi-totalité des situations rencontrées',
]

/** Hash déterministe d'une chaîne (pour varier le complément sans aléa). */
function hash(s) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** Construit un complément qui porte la longueur visible de `base` au-delà de `target`. */
function tailFor(base, target) {
  const need = target - vis(base) + 1
  const h = hash(base)
  const eligible = TAILS.filter((t) => vis(t) >= need)
  if (eligible.length) return eligible[h % eligible.length]
  // Aucun complément simple ne suffit : on prend le plus long et on rallonge.
  let t = TAILS.slice().sort((a, b) => vis(b) - vis(a))[0]
  const EXTRA = ' sans la moindre exception'
  while (vis(base + t) <= target) t += EXTRA
  return t
}

const subjects = JSON.parse(fs.readFileSync(CONTENT, 'utf8'))
const subj = subjects.find((s) => s.id === subjectId)
if (!subj) {
  console.error('Matière inconnue :', subjectId)
  process.exit(1)
}

// Fichiers de questions de la matière.
const dir = path.join(ROOT, 'content', subjectId)
const files = fs.readdirSync(dir).filter((f) => /^questions.*\.md$/.test(f))
const contents = new Map(files.map((f) => [f, fs.readFileSync(path.join(dir, f), 'utf8')]))

/** Une ligne « @no <texte> » doit être unique dans toute la matière pour être éditée sans ambiguïté. */
function locate(text) {
  const needle = '@no ' + text
  let found = null
  let count = 0
  for (const [f, c] of contents) {
    const lines = c.split('\n')
    const occ = lines.filter((l) => l === needle).length
    count += occ
    if (occ === 1 && !found) found = f
  }
  return count === 1 ? found : null
}

// Sélection des QCM à retoucher.
const targets = []
for (const q of subj.questions) {
  if (q.type !== 'mcq' || q.answer.length !== 1 || q.choices.length < 3 || q.ordered) continue
  const ci = q.answer[0]
  const correct = vis(q.choices[ci])
  const longerCount = q.choices.filter((c, j) => j !== ci && vis(c) > correct).length

  if (!spread) {
    // Passe 1 : bonne réponse strictement la plus longue.
    if (longerCount !== 0) continue
    if (correct > 82) continue // définitions longues : laissées en rang 0
    if (hash(q.q) % 11 === 0) continue // on garde ~1/11 en rang 0 pour ne pas tout aplatir
  } else {
    // Passe 2 : bonne réponse 2ᵉ (un seul distracteur plus long) → en faire passer un 2ᵉ devant.
    if (longerCount !== 1) continue
    if (hash(q.q) % 2 === 0) continue // ~la moitié
  }

  // Candidat : le distracteur allongeable le plus long parmi ceux ≤ bonne réponse.
  const cand = q.choices
    .map((c, j) => ({ t: c, l: vis(c), j }))
    .filter((x) => x.j !== ci && x.l <= correct && extendable(x.t))
    .sort((a, b) => b.l - a.l)[0]
  if (!cand) continue

  const file = locate(cand.t)
  if (!file) continue // non unique → on saute (sera traité à la main si besoin)

  const tail = tailFor(cand.t, correct)
  targets.push({ file, old: cand.t, neu: cand.t + tail, q: q.q })
}

// Application.
let applied = 0
for (const t of targets) {
  const needle = '@no ' + t.old + '\n'
  const repl = '@no ' + t.neu + '\n'
  const c = contents.get(t.file)
  if (!c.includes(needle)) continue
  contents.set(t.file, c.replace(needle, repl))
  applied++
}
for (const [f, c] of contents) fs.writeFileSync(path.join(dir, f), c)

console.log(`${subjectId}${spread ? ' (spread)' : ''} : ${applied} distracteurs allongés\n`)
console.log('Échantillon (relecture) :')
for (const t of targets.slice(0, 8)) {
  console.log(`  Q: ${t.q.replace(/\s+/g, ' ').slice(0, 60)}`)
  console.log(`     → ${t.neu.replace(/\s+/g, ' ').slice(0, 90)}`)
}
