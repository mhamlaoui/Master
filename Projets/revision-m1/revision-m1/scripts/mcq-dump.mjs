/**
 * Diagnostic : liste, pour une matière, les QCM où la bonne réponse est STRICTEMENT
 * la plus longue, avec sa longueur et le distracteur le plus long (celui à allonger).
 * Sert à cibler les édits qui cassent le biais de longueur.
 *
 * Usage : node scripts/mcq-dump.mjs <matiere> [rank]
 *   rank absent  -> questions strictement-plus-longues (bonne réponse = la plus longue)
 *   rank=1       -> questions où la bonne réponse est 2ᵉ (un seul distracteur plus long)
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const subs = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'data', 'content.json'), 'utf8'))

const vis = (s) =>
  s
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\$[^$]*\$/g, (m) => m.slice(1, -1))
    .replace(/\s+/g, ' ')
    .trim().length

const id = process.argv[2]
const wantRank = process.argv[3] ? Number(process.argv[3]) : null
const subj = subs.find((s) => s.id === id)
if (!subj) {
  console.error('Matière inconnue :', id)
  process.exit(1)
}

let n = 0
for (const q of subj.questions) {
  if (q.type !== 'mcq' || q.answer.length !== 1 || q.choices.length < 3 || q.ordered) continue
  const ci = q.answer[0]
  const c = vis(q.choices[ci])
  const longer = q.choices.filter((ch, j) => j !== ci && vis(ch) > c).length
  if (wantRank === null ? longer !== 0 : longer !== wantRank) continue
  n++
  // distracteur le plus long parmi ceux <= bonne réponse (candidat à allonger)
  const cand = q.choices
    .map((ch, j) => ({ t: ch, l: vis(ch), j }))
    .filter((x) => x.j !== ci && x.l <= c)
    .sort((a, b) => b.l - a.l)[0]
  console.log(`ok=${c} [${q.chapter}] «${q.choices[ci].replace(/\s+/g, ' ').slice(0, 42)}»`)
  if (cand) console.log(`   d${cand.l}: ${cand.t.replace(/\s+/g, ' ').slice(0, 64)}`)
}
console.log('TOTAL:', n)
