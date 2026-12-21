/**
 * Générateurs d'exercices — Parallélisme & Applications.
 * Amdahl, accélération/efficacité, répartition schedule(static), anneau MPI,
 * réductions en arbre, hypercube, dépendances de Bernstein.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt, shuffle } from '@/lib/random'
import { steps } from './explain'

const round2 = (x: number) => Math.round(x * 100) / 100
const fr = (x: number) => String(round2(x)).replace('.', ',')

function input(q: string, accept: string[], explain: string, numeric = true, tolerance?: number): Question {
  return {
    id: '', subject: 'pa', chapter: '', level: 2, type: 'input', q, accept, explain,
    ...(numeric ? { numeric } : {}), ...(tolerance ? { tolerance } : {}),
  }
}

export const paGenerators: Generator[] = [
  {
    id: 'pa-amdahl',
    subject: 'pa',
    chapter: 'performance',
    title: 'Loi d’Amdahl',
    description: 'Calculer l’accélération pour une fraction séquentielle et un nombre de processeurs.',
    make: (rand) => {
      const fPct = pick(rand, [2, 5, 10, 15, 20, 25, 30, 40])
      const p = pick(rand, [2, 4, 8, 10, 16, 32, 64])
      const f = fPct / 100
      const s = 1 / (f + (1 - f) / p)
      return input(
        `Un programme a une partie séquentielle de **${fPct} %**. Quelle accélération maximale obtient-on avec **${p} processeurs** (arrondie au centième) ?`,
        [String(round2(s))],
        steps(
          'Amdahl : la partie séquentielle $f$ ne s’accélère pas, la partie parallèle $1 - f$ est divisée par $p$ : $S = \\dfrac{1}{f + (1 - f)/p}$ (temps séquentiel normalisé à 1).',
          [
            `Fraction séquentielle : $f = ${fPct}\\,\\% = ${fr(f)}$, partie parallèle $1 - f = ${fr(1 - f)}$.`,
            `Temps de la partie parallèle avec ${p} processeurs : $${fr(1 - f)} / ${p} \\approx ${String(Math.round(((1 - f) / p) * 10000) / 10000).replace('.', ',')}$.`,
            `Temps total normalisé : $${fr(f)} + ${String(Math.round(((1 - f) / p) * 10000) / 10000).replace('.', ',')} \\approx ${String(Math.round((f + (1 - f) / p) * 10000) / 10000).replace('.', ',')}$.`,
            `Accélération : $1 / ${String(Math.round((f + (1 - f) / p) * 10000) / 10000).replace('.', ',')} \\approx ${fr(s)}$ (plafond avec une infinité de processeurs : $1/f = ${fr(1 / f)}$).`,
          ],
          `$S \\approx ${fr(s)}$`,
        ),
        true,
        0.011,
      )
    },
  },
  {
    id: 'pa-amdahl-max',
    subject: 'pa',
    chapter: 'performance',
    title: 'Limite d’Amdahl',
    description: 'Accélération maximale avec une infinité de processeurs.',
    make: (rand) => {
      const fPct = pick(rand, [1, 2, 4, 5, 8, 10, 20, 25, 50])
      const s = 100 / fPct
      return input(
        `Si **${fPct} %** du temps d’un programme est intrinsèquement séquentiel, quelle est l’accélération maximale atteignable, quel que soit le nombre de processeurs ?`,
        [String(round2(s))],
        steps(
          'Avec une infinité de processeurs, la partie parallèle prend un temps nul ; il ne reste que la partie séquentielle.',
          [`$S = \\dfrac{1}{f + (1-f)/p}$ ; quand $p \\to \\infty$, $(1 - f)/p \\to 0$.`, `Donc $S \\to 1/f = 1/${fr(fPct / 100)} = ${fr(s)}$.`, `Autrement dit : même infiniment parallélisé, le programme ne peut pas aller plus vite que sa partie séquentielle (${fPct} % du temps initial).`],
          fr(s),
        ),
        true,
        0.011,
      )
    },
  },
  {
    id: 'pa-speedup',
    subject: 'pa',
    chapter: 'performance',
    title: 'Accélération et efficacité',
    description: 'À partir de temps mesurés, calculer S = T1/Tp ou E = S/p.',
    make: (rand) => {
      const p = pick(rand, [2, 3, 4, 5, 8, 10, 16])
      const tp = randInt(rand, 2, 20)
      const t1 = tp * randInt(rand, 1, p - 1) + randInt(rand, 0, tp - 1)
      const s = t1 / tp
      const e = s / p
      const askEff = rand() < 0.5
      return input(
        `Un calcul dure **${t1} s** en séquentiel et **${tp} s** sur **${p} processeurs**. Quelle est ${askEff ? 'son **efficacité**' : 'son **accélération**'} (arrondie au centième) ?`,
        [String(round2(askEff ? e : s))],
        steps(
          'Accélération = temps séquentiel / temps parallèle ; efficacité = accélération / nombre de processeurs (1 = idéal).',
          [
            `$S = T_1 / T_p = ${t1} / ${tp} \\approx ${fr(s)}$ : ${s >= 1 ? `${fr(s)} fois plus rapide` : 'plus lent qu’en séquentiel'}.`,
            ...(askEff ? [`$E = S / p = ${fr(s)} / ${p} \\approx ${fr(e)}$ : chaque processeur travaille utilement ${Math.round(e * 100)} % du temps.`] : []),
          ],
          askEff ? `$E \\approx ${fr(e)}$` : `$S \\approx ${fr(s)}$`,
        ),
        true,
        0.011,
      )
    },
  },
  {
    id: 'pa-fraction',
    subject: 'pa',
    chapter: 'performance',
    title: 'Retrouver la fraction séquentielle',
    description: 'Inverser la loi d’Amdahl à partir d’une accélération mesurée.',
    make: (rand) => {
      const p = pick(rand, [4, 8, 10, 16, 20])
      const fPct = pick(rand, [5, 10, 20, 25])
      const f = fPct / 100
      const s = round2(1 / (f + (1 - f) / p))
      const fFound = (p / s - 1) / (p - 1)
      return input(
        `On mesure une accélération de **${fr(s)}** avec **${p} processeurs**. En supposant que la loi d’Amdahl s’applique, quelle est la fraction séquentielle **en %** (arrondie à l’unité) ?`,
        [String(Math.round(fFound * 100))],
        steps(
          'On inverse la formule d’Amdahl pour isoler $f$.',
          [
            '$\\dfrac{1}{S} = f + \\dfrac{1 - f}{p}$. On multiplie par $p$ : $\\dfrac{p}{S} = pf + 1 - f = 1 + f(p - 1)$.',
            'Donc $f = \\dfrac{p/S - 1}{p - 1}$.',
            `Application : $${p} / ${fr(s)} \\approx ${String(Math.round((p / s) * 1000) / 1000).replace('.', ',')}$, moins 1 : $${String(Math.round((p / s - 1) * 1000) / 1000).replace('.', ',')}$, divisé par $${p - 1}$ : $f \\approx ${String(Math.round(fFound * 1000) / 1000).replace('.', ',')}$.`,
          ],
          `${Math.round(fFound * 100)} %`,
        ),
        true,
        0.6,
      )
    },
  },
  {
    id: 'pa-schedule',
    subject: 'pa',
    chapter: 'openmp',
    title: 'Répartition schedule(static, k)',
    description: 'Quel thread exécute une itération donnée avec une répartition statique par blocs ?',
    make: (rand) => {
      const p = pick(rand, [2, 3, 4, 5, 8])
      const k = pick(rand, [1, 2, 3, 4, 5, 10])
      const n = randInt(rand, 20, 100)
      const i = randInt(rand, 0, n - 1)
      const block = Math.floor(i / k)
      const thread = block % p
      return input(
        `Une boucle de ${n} itérations (i = 0 à ${n - 1}) est parallélisée avec \`schedule(static, ${k})\` sur **${p} threads**. Quel thread exécute l’itération **i = ${i}** ?`,
        [String(thread)],
        steps(
          `Avec \`schedule(static, ${k})\`, les itérations sont groupées en blocs de ${k}, distribués à tour de rôle : bloc 0 au thread 0, bloc 1 au thread 1…, puis on recommence.`,
          [
            `Bloc de l’itération ${i} : $\\lfloor ${i} / ${k} \\rfloor = ${block}$ (le bloc ${block} couvre i = ${block * k} à ${block * k + k - 1}).`,
            `Distribution cyclique : thread $= ${block} \\bmod ${p} = ${thread}$.`,
          ],
          `thread ${thread}`,
        ),
      )
    },
  },
  {
    id: 'pa-anneau',
    subject: 'pa',
    chapter: 'mpi',
    title: 'Voisins dans un anneau MPI',
    description: 'Calculer le rang du voisin est ou ouest d’un processus dans un anneau.',
    make: (rand) => {
      const n = randInt(rand, 3, 16)
      const r = rand() < 0.3 ? pick(rand, [0, n - 1]) : randInt(rand, 0, n - 1)
      const east = rand() < 0.5
      const v = east ? (r + 1) % n : (r - 1 + n) % n
      return input(
        `Anneau de **${n} processus**. Quel est le rang du voisin **${east ? 'est' : 'ouest'}** du processus de rang **${r}** ?`,
        [String(v)],
        steps(
          `Dans un anneau de ${n} processus, les rangs se suivent et le dernier est relié au premier : on calcule modulo ${n}.`,
          east
            ? [`Voisin est = rang suivant : $${r} + 1 = ${r + 1}$.`, `Modulo ${n} : $${r + 1} \\bmod ${n} = ${v}$${r === n - 1 ? ' (le dernier rejoint le premier)' : ''}.`]
            : [`Voisin ouest = rang précédent : $${r} - 1 = ${r - 1}$.`, `On ajoute ${n} avant le modulo pour éviter un reste négatif : $(${r} - 1 + ${n}) \\bmod ${n} = ${v}$${r === 0 ? ' (le premier rejoint le dernier)' : ''}.`],
          String(v),
        ),
      )
    },
  },
  {
    id: 'pa-arbre',
    subject: 'pa',
    chapter: 'analyse',
    title: 'Réduction en arbre',
    description: 'Nombre d’étapes d’une somme en arbre, éventuellement pipelinée.',
    make: (rand) => {
      const n = pick(rand, [8, 16, 32, 64, 100, 128, 256, 1000, 1024])
      const levels = Math.ceil(Math.log2(n))
      if (rand() < 0.5) {
        return input(
          `Combien d’étapes faut-il au minimum pour additionner **${n} nombres** avec un arbre binaire de réductions (assez de processeurs) ?`,
          [String(levels)],
          steps(
            'À chaque étape, les processeurs additionnent les valeurs deux à deux : le nombre de valeurs est divisé par 2 (arrondi au-dessus).',
            [
              (() => {
                const counts = [n]
                while (counts[counts.length - 1] > 1) counts.push(Math.ceil(counts[counts.length - 1] / 2))
                return `Nombre de valeurs restantes : ${counts.join(' → ')}.`
              })(),
              `Il faut donc $\\lceil \\log_2 ${n} \\rceil = ${levels}$ étapes (la hauteur de l’arbre), avec ${Math.ceil(n / 2)} processeurs à la première.`,
            ],
            String(levels),
          ),
        )
      }
      const m = randInt(rand, 2, 20)
      return input(
        `On veut faire **${m} sommes** de **${n} nombres** sur un arbre de processeurs, en pipeline. Combien d’étapes ?`,
        [String(levels + m - 1)],
        steps(
          'En pipeline, une nouvelle somme entre dans l’arbre à chaque étape pendant que les précédentes montent : tous les niveaux travaillent en même temps.',
          [
            `Hauteur de l’arbre : $\\lceil \\log_2 ${n} \\rceil = ${levels}$ ; la première somme sort après ${levels} étapes.`,
            `Ensuite une somme sort à chaque étape : les ${m - 1} suivantes demandent ${m - 1} étapes de plus.`,
            `Total : $${levels} + ${m} - 1 = ${levels + m - 1}$.`,
          ],
          String(levels + m - 1),
        ),
      )
    },
  },
  {
    id: 'pa-hypercube',
    subject: 'pa',
    chapter: 'modeles',
    title: 'Voisins dans un hypercube',
    description: 'Deux nœuds d’un hypercube sont-ils directement reliés ?',
    make: (rand) => {
      const q = randInt(rand, 3, 5)
      const n = 2 ** q
      const a = randInt(rand, 0, n - 1)
      const neighbor = rand() < 0.5
      let b = neighbor ? a ^ (1 << randInt(rand, 0, q - 1)) : randInt(rand, 0, n - 1)
      if (!neighbor && b === a) b = (a + 3) % n
      const diff = (a ^ b).toString(2).split('').filter((c) => c === '1').length
      const bin = (x: number) => x.toString(2).padStart(q, '0')
      return {
        id: '', subject: 'pa', chapter: '', level: 2, type: 'tf',
        q: `Dans un hypercube de **${n} processeurs** (dimension ${q}), $P_{${a}}$ et $P_{${b}}$ sont directement reliés.`,
        answer: diff === 1,
        explain: steps(
          'Dans un hypercube de dimension $d$, les nœuds sont numérotés sur $d$ bits ; deux nœuds sont reliés si et seulement si leurs numéros diffèrent d’exactement un bit.',
          [
            `En binaire sur ${q} bits : ${a} = \`${bin(a)}\`, ${b} = \`${bin(b)}\`.`,
            `XOR (bits qui diffèrent) : \`${bin(a ^ b)}\`, soit ${diff} bit${diff > 1 ? 's' : ''} différent${diff > 1 ? 's' : ''}.`,
            diff === 1 ? 'Un seul bit diffère : ils sont voisins.' : `${diff} bits diffèrent : ils ne sont pas voisins (distance ${diff} sauts).`,
          ],
          diff === 1 ? 'Vrai' : 'Faux',
        ),
      }
    },
  },
  {
    id: 'pa-bernstein',
    subject: 'pa',
    chapter: 'analyse',
    title: 'Conditions de Bernstein',
    description: 'Identifier le type de dépendance entre deux instructions.',
    make: (rand) => {
      const [x, y, z, w] = shuffle(['a', 'b', 'c', 'd', 'x', 'y'], rand)
      const cases = [
        { s1: `${x} = ${y} + 1`, s2: `${z} = ${x} * 2`, kind: 'RAW', why: `S2 lit \`${x}\` écrit par S1 : $M(S_1) \\cap L(S_2) = \\{${x}\\}$.` },
        { s1: `${z} = ${x} + ${y}`, s2: `${x} = 5`, kind: 'WAR', why: `S2 écrit \`${x}\` lu par S1 : $L(S_1) \\cap M(S_2) = \\{${x}\\}$.` },
        { s1: `${x} = ${y} * 3`, s2: `${x} = ${z} - 1`, kind: 'WAW', why: `Les deux écrivent \`${x}\` : $M(S_1) \\cap M(S_2) = \\{${x}\\}$.` },
        { s1: `${x} = ${y} + 1`, s2: `${z} = ${w} * 2`, kind: 'aucune', why: `Aucune variable écrite par l’une n’est lue ou écrite par l’autre : les trois intersections sont vides, elles peuvent s’exécuter en parallèle.` },
      ]
      const c = pick(rand, cases)
      const labels = ['Dépendance vraie (RAW)', 'Anti-dépendance (WAR)', 'Dépendance de sortie (WAW)', 'Aucune dépendance']
      const index = { RAW: 0, WAR: 1, WAW: 2, aucune: 3 }[c.kind]!
      return {
        id: '', subject: 'pa', chapter: '', level: 2, type: 'mcq',
        q: `S1 : \`${c.s1}\` puis S2 : \`${c.s2}\`. Quelle relation existe-t-il entre S1 et S2 ?`,
        choices: labels,
        answer: [index],
        ordered: true,
        explain: steps(
          'Lister les variables lues ($L$) et modifiées ($M$) par chaque instruction, puis tester les trois intersections de Bernstein.',
          [
            `S1 : modifie ${c.s1.split(' = ')[0]}, lit ${c.s1.split(' = ')[1].match(/[a-z]/g)?.join(', ') ?? 'aucune variable'}.`,
            `S2 : modifie ${c.s2.split(' = ')[0]}, lit ${c.s2.split(' = ')[1].match(/[a-z]/g)?.join(', ') ?? 'aucune variable'}.`,
            c.why,
          ],
          labels[index],
        ),
      }
    },
  },
]
