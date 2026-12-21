/**
 * Vérifie que chaque générateur produit des questions cohérentes :
 * la réponse attendue est bien acceptée par le correcteur, les QCM ont une bonne réponse valide.
 * Lancement : npx tsx scripts/check-generators.ts
 */
import { generators } from '../src/generators'
import { grade } from '../src/lib/quiz'
import { seededRandom } from '../src/lib/random'

let failures = 0
for (const gen of generators) {
  for (let seed = 1; seed <= 300; seed++) {
    const q = { ...gen.make(seededRandom(seed)), id: 'test', subject: gen.subject, chapter: gen.chapter }
    let ok = true
    if (q.type === 'input') ok = grade(q, { type: 'input', text: q.accept[0] }) === 1
    if (q.type === 'mcq') ok = q.answer.length > 0 && q.answer.every((i) => i >= 0 && i < q.choices.length)
    if (q.type === 'tf') ok = typeof q.answer === 'boolean'
    if (!q.q || !ok) {
      failures++
      if (failures < 10) console.log(`✗ ${gen.id} (graine ${seed})`, JSON.stringify(q).slice(0, 300))
    }
  }
  const sample = gen.make(seededRandom(42))
  console.log(`✓ ${gen.id.padEnd(22)} ex. : ${sample.q.replace(/\n/g, ' ').slice(0, 90)}`)
}
console.log(failures ? `\n${failures} échec(s)` : '\nTous les générateurs sont cohérents.')
process.exit(failures ? 1 : 0)
