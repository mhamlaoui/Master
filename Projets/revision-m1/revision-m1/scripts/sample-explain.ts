/**
 * Affiche une explication par générateur et vérifie que les formules KaTeX
 * de toutes les explications se compilent (sur 200 tirages).
 * Lancement : npx tsx scripts/sample-explain.ts [préfixe d'identifiant]
 */
import katex from 'katex'
import { generators } from '../src/generators'
import { seededRandom } from '../src/lib/random'

const prefix = process.argv[2] ?? ''
let errors = 0
const maths = (t: string) => [...t.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)].map((m) => m[1] ?? m[2])
for (const gen of generators.filter((g) => g.id.startsWith(prefix))) {
  for (let seed = 1; seed <= 200; seed++) {
    const q = gen.make(seededRandom(seed))
    for (const f of [...maths(q.q), ...maths(q.explain ?? '')]) {
      try {
        katex.renderToString(f, { throwOnError: true })
      } catch (e) {
        errors++
        if (errors < 15) console.log(`✗ ${gen.id} graine ${seed} : ${String((e as Error).message).slice(0, 120)} dans « ${f.slice(0, 100)} »`)
      }
    }
    if (/undefined|NaN|\[object/.test(q.explain ?? '') && errors++ < 15) console.log(`✗ ${gen.id} graine ${seed} : valeur suspecte`, q.explain?.slice(0, 200))
  }
  const ex = gen.make(seededRandom(7))
  console.log(`\n=== ${gen.id} (${(ex.explain ?? '').length} car.)\n${ex.q}\n---\n${ex.explain}`)
}
console.log(`\n${errors} erreur(s)`)
