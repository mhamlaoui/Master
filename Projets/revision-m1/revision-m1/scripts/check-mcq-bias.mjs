/**
 * Vérifie que la LONGUEUR d'une bonne réponse de QCM ne trahit pas qu'elle est juste.
 *
 * Le piège classique : la bonne réponse est rédigée plus complètement que les
 * distracteurs, donc elle est presque toujours la plus longue — et on peut la
 * deviner sans rien savoir. On ne veut PAS que toutes les réponses aient la même
 * longueur (ce serait un autre pattern) : on veut que le RANG de longueur de la
 * bonne réponse (1re plus longue, 2e, …) soit réparti au hasard, donc uniforme.
 *
 * Pour un QCM à k choix, chaque rang devrait tomber ~1/k du temps. Le script :
 *   - mesure la distribution des rangs de la bonne réponse (globale et par matière) ;
 *   - mesure la part « la bonne est la plus longue » (le symptôme le plus visible) ;
 *   - liste les questions les plus déséquilibrées, à corriger en priorité.
 *
 * Seuls les QCM à UNE bonne réponse, au moins 3 choix et non ordonnés sont
 * concernés : ce sont les seuls où la longueur peut servir d'indice.
 *
 * Usage :
 *   node scripts/check-mcq-bias.mjs            # rapport global + par matière
 *   node scripts/check-mcq-bias.mjs ic         # détail d'une matière + pires cas
 *   node scripts/check-mcq-bias.mjs --list ic  # toutes les questions biaisées de la matière
 *   node scripts/check-mcq-bias.mjs --strict   # code de sortie 1 si trop biaisé (pour un build)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CONTENT = path.join(ROOT, 'src', 'data', 'content.json')

/** Longueur « utile » d'un choix : espaces normalisées, sans le balisage Markdown le plus courant */
function visibleLength(s) {
  return s
    .replace(/`([^`]*)`/g, '$1')        // code en ligne
    .replace(/\*\*?([^*]*)\*\*?/g, '$1') // gras / italique
    .replace(/\$[^$]*\$/g, (m) => m.slice(1, -1)) // maths : on garde le contenu
    .replace(/\s+/g, ' ')
    .trim().length
}

/** Les QCM où la longueur peut trahir la réponse */
function eligibleMcq(subject) {
  return subject.questions.filter(
    (q) => q.type === 'mcq' && q.answer.length === 1 && q.choices.length >= 3 && !q.ordered,
  )
}

/**
 * Rang de longueur de la bonne réponse, de 0 (la plus longue) à k-1 (la plus courte).
 * Compte les distracteurs STRICTEMENT plus longs : rang 0 = la bonne réponse est au moins
 * à égalité en tête.
 */
function correctRank(q) {
  const ci = q.answer[0]
  const correct = visibleLength(q.choices[ci])
  return q.choices.filter((c, i) => i !== ci && visibleLength(c) > correct).length
}

/**
 * Vrai si la bonne réponse est STRICTEMENT la plus longue (aucun ex æquo) : c'est le seul
 * cas vraiment exploitable, où « choisir la plus longue » désigne la réponse sans ambiguïté.
 */
function uniquelyLongest(q) {
  const ci = q.answer[0]
  const correct = visibleLength(q.choices[ci])
  return q.choices.every((c, i) => i === ci || visibleLength(c) < correct)
}

function bar(frac, width = 24) {
  const n = Math.round(frac * width)
  return '█'.repeat(n) + '·'.repeat(width - n)
}

function analyse(questions) {
  // Distribution des rangs normalisés sur 4 classes (plus longue / 2e quart / 3e quart / plus courte),
  // pour comparer des QCM qui n'ont pas tous le même nombre de choix.
  const buckets = [0, 0, 0, 0]
  let longest = 0
  for (const q of questions) {
    if (uniquelyLongest(q)) longest++
    // position relative dans [0,1) : 0 = plus longue, proche de 1 = plus courte
    const rel = correctRank(q) / q.choices.length
    buckets[Math.min(3, Math.floor(rel * 4))]++
  }
  return { n: questions.length, longest, buckets }
}

const subjects = JSON.parse(fs.readFileSync(CONTENT, 'utf8'))
const args = process.argv.slice(2)
const strict = args.includes('--strict')
const listAll = args.includes('--list')
const only = args.find((a) => !a.startsWith('--'))

const BUCKET_LABELS = ['plus longue', '2ᵉ quart', '3ᵉ quart', 'plus courte']

if (!only) {
  // ---- Rapport global ----
  const all = subjects.flatMap(eligibleMcq)
  const g = analyse(all)
  console.log(`QCM concernés (réponse unique, ≥ 3 choix, non ordonnés) : ${g.n}\n`)
  console.log('Distribution de la longueur de la bonne réponse (idéal : 25 % partout) :')
  g.buckets.forEach((c, i) => console.log(`  ${BUCKET_LABELS[i].padEnd(11)} ${bar(c / g.n)} ${(100 * c / g.n).toFixed(0).padStart(3)} %`))
  console.log(`\n  « la bonne réponse est STRICTEMENT la plus longue » : ${(100 * g.longest / g.n).toFixed(1)} %  (hasard ≈ 25 %)\n`)

  console.log('Par matière (part où la bonne réponse est la plus longue) :')
  const rows = subjects.map((s) => ({ id: s.id, ...analyse(eligibleMcq(s)) }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.longest / b.n - a.longest / a.n)
  for (const r of rows)
    console.log(`  ${r.id.padEnd(6)} ${String(r.longest).padStart(3)}/${String(r.n).padEnd(3)}  ${bar(r.longest / r.n, 16)} ${(100 * r.longest / r.n).toFixed(0).padStart(3)} %`)

  if (strict) {
    // Build : on échoue si l'écart à l'uniforme est trop fort (chaque classe entre 15 % et 40 %)
    const bad = g.buckets.some((c) => c / g.n > 0.4 || c / g.n < 0.15)
    if (bad) {
      console.error('\n✗ Distribution trop déséquilibrée (une classe hors de 15–40 %).')
      process.exit(1)
    }
    console.log('\n✓ Distribution acceptable.')
  }
  process.exit(0)
}

// ---- Détail d'une matière ----
const subject = subjects.find((s) => s.id === only)
if (!subject) {
  console.error(`Matière inconnue : ${only}`)
  process.exit(1)
}
const qs = eligibleMcq(subject)
const a = analyse(qs)
console.log(`${subject.code} — ${a.n} QCM concernés\n`)
a.buckets.forEach((c, i) => console.log(`  ${BUCKET_LABELS[i].padEnd(11)} ${bar(c / a.n)} ${(100 * c / a.n).toFixed(0).padStart(3)} %`))
console.log(`\n  « la plus longue » : ${(100 * a.longest / a.n).toFixed(0)} %\n`)

// Questions où la bonne réponse écrase les distracteurs : à corriger en priorité
const flagged = qs
  .map((q) => {
    const ci = q.answer[0]
    const correct = visibleLength(q.choices[ci])
    const maxOther = Math.max(...q.choices.filter((_, i) => i !== ci).map(visibleLength))
    return { q, correct, maxOther, ratio: correct / Math.max(1, maxOther) }
  })
  .filter((x) => x.correct > x.maxOther) // la bonne est STRICTEMENT la plus longue
  .sort((a, b) => b.ratio - a.ratio)

console.log(`${flagged.length} QCM où la bonne réponse est strictement la plus longue :\n`)
for (const x of (listAll ? flagged : flagged.slice(0, 15))) {
  console.log(`  [${x.correct} vs ${x.maxOther}]  ${x.q.chapter.padEnd(12)} ${x.q.q.replace(/\s+/g, ' ').slice(0, 70)}`)
}
if (!listAll && flagged.length > 15) console.log(`  … (${flagged.length - 15} de plus, --list pour tout voir)`)
