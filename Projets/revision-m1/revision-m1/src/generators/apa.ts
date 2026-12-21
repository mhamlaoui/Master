/**
 * Générateurs d'exercices — Algorithmique avancée.
 * Théorème maître, exponentiation rapide, distance d'édition, découpe,
 * plus longue sous-chaîne commune, chaînes de matrices, parenthésages,
 * rendu de monnaie, sélection d'évènements, Dijkstra.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt, shuffle } from '@/lib/random'
import { steps } from './explain'

/**
 * Tableau de la distance d'édition dans la version du cours (sur les SUFFIXES) :
 * T[i][j] = coût pour transformer a[i..] en b[j..]. On le remplit depuis le coin bas droit.
 */
function editTableMd(a: string, b: string): string {
  const n = a.length, m = b.length
  const T = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0))
  for (let j = m - 1; j >= 0; j--) T[n][j] = 1 + T[n][j + 1]
  for (let i = n - 1; i >= 0; i--) T[i][m] = 1 + T[i + 1][m]
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      T[i][j] = Math.min((a[i] === b[j] ? 0 : 1) + T[i + 1][j + 1], 1 + T[i + 1][j], 1 + T[i][j + 1])
  return [
    `| | ${[...b].join(' | ')} | ε |`,
    `|---|${'---:|'.repeat(m + 1)}`,
    ...T.map((row, i) => `| **${i < n ? a[i] : 'ε'}** | ${row.join(' | ')} |`),
  ].join('\n')
}

function num(q: string, value: number, explain: string): Question {
  return { id: '', subject: 'apa', chapter: '', level: 2, type: 'input', q, accept: [String(value)], numeric: true, explain }
}

/* ---------- Petits algorithmes de référence ---------- */

/** Distance d'édition à coûts unitaires (version classique sur les préfixes) */
function editDistance(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const old = prev[j]
      prev[j] = Math.min(diag + (a[i - 1] === b[j - 1] ? 0 : 1), prev[j] + 1, prev[j - 1] + 1)
      diag = old
    }
  }
  return prev[b.length]
}

/** Plus longue sous-chaîne commune : renvoie [longueur, sous-chaîne] */
function longestCommonSubstring(x: string, y: string): [number, string] {
  let best = 0
  let end = 0
  const row = new Array(y.length + 2).fill(0)
  for (let i = x.length - 1; i >= 0; i--) {
    // parcours de gauche à droite : row[j + 1] est encore la valeur de la ligne du dessous
    for (let j = 0; j < y.length; j++) {
      row[j] = x[i] === y[j] ? 1 + row[j + 1] : 0
      if (row[j] > best) {
        best = row[j]
        end = i
      }
    }
  }
  return [best, x.slice(end, end + best)]
}

const WORDS = ['CHAT', 'CHIEN', 'CHIOT', 'NICHE', 'ALGO', 'LOGIQUE', 'GRAPHE', 'ARBRE', 'TABLEAU', 'MATRICE', 'CALCUL', 'RECURSIF', 'GLOUTON', 'BRANCHE']

export const apaGenerators: Generator[] = [
  {
    id: 'apa-maitre',
    subject: 'apa',
    chapter: 'recursivite',
    title: 'Théorème maître',
    description: 'Appliquer le théorème maître à T(n) = aT(n/b) + O(n^p).',
    make: (rand) => {
      const [a, b] = pick(rand, [[1, 2], [2, 2], [4, 2], [8, 2], [7, 2], [3, 2], [3, 3], [9, 3], [2, 4], [16, 4]] as [number, number][])
      const p = pick(rand, [0, 1, 2, 3])
      const alpha = Math.log(a) / Math.log(b)
      const alphaStr = Number.isInteger(Math.round(alpha * 1000) / 1000) ? String(Math.round(alpha)) : `\\log_${b} ${a} \\approx ${alpha.toFixed(2)}`
      const exact = Math.abs(alpha - p) < 1e-9
      const pow = (e: string) => (e === '0' ? '1' : e === '1' ? 'n' : `n^{${e}}`)
      const alphaPow = Number.isInteger(Math.round(alpha * 1e9) / 1e9) ? pow(String(Math.round(alpha))) : `n^{\\log_${b} ${a}}`
      const answers = {
        feuilles: `$O(${alphaPow})$`,
        egal: `$O(${alphaPow === '1' ? '' : alphaPow + ' '}\\log n)$`.replace('( ', '('),
        racine: `$O(${pow(String(p))})$`,
      }
      const correct = exact ? answers.egal : p < alpha ? answers.feuilles : answers.racine
      const distractors = [answers.feuilles, answers.egal, answers.racine, `$O(${pow(String(p))} \\log n)$`, '$O(2^n)$']
      const choices: string[] = shuffle([...new Set([correct, ...distractors.filter((d) => d !== correct)])], rand).slice(0, 4)
      if (!choices.includes(correct)) choices[0] = correct
      return {
        id: '', subject: 'apa', chapter: '', level: 2, type: 'mcq',
        q: `Que donne le théorème maître pour $T(n) = ${a === 1 ? '' : a}T(n/${b}) + O(${pow(String(p))})$ ?`,
        choices,
        answer: [choices.indexOf(correct)],
        explain: steps(
          'Théorème maître : on compare l’exposant $p$ du travail local à $\\alpha = \\log_b a$ (l’exposant du nombre de feuilles de l’arbre d’appels).',
          [
            `Lire la récurrence : $a = ${a}$ appels, taille divisée par $b = ${b}$, travail local $O(${pow(String(p))})$ donc $p = ${p}$.`,
            `$\\alpha = \\log_${b} ${a} = ${alphaStr}$ : il y a $n^\\alpha$ feuilles.`,
            exact
              ? '$p = \\alpha$ : chaque niveau de l’arbre coûte autant, et il y a $\\log n$ niveaux : $O(n^\\alpha \\log n)$.'
              : p < alpha
                ? '$p < \\alpha$ : le travail augmente en descendant, les feuilles dominent : $O(n^\\alpha)$.'
                : '$p > \\alpha$ : le travail diminue en descendant, la racine domine : $O(n^p)$.',
          ],
          correct,
        ),
      }
    },
  },
  {
    id: 'apa-expo',
    subject: 'apa',
    chapter: 'recursivite',
    title: 'Multiplications de l’exponentiation rapide',
    description: 'Compter les multiplications nécessaires pour calculer x^n.',
    make: (rand) => {
      const n = randInt(rand, 5, 200)
      const bits = n.toString(2)
      const squares = bits.length - 1
      const mults = [...bits].filter((c) => c === '1').length - 1
      return num(
        `Combien de multiplications l’exponentiation rapide (carré, puis × x si le bit vaut 1) utilise-t-elle pour calculer $x^{${n}}$ ?`,
        squares + mults,
        steps(
          'On lit l’exposant en binaire de gauche à droite : à partir du 2e bit, on élève au carré à chaque bit, et on multiplie en plus par $x$ quand le bit vaut 1.',
          [
            `$${n} = ${bits}_2$ (${bits.length} bits).`,
            `Carrés : un par bit après le premier, soit ${squares}.`,
            `Multiplications par $x$ : une par bit à 1 après le premier ; il y a ${mults + 1} bits à 1, donc ${mults}.`,
            `Total : $${squares} + ${mults} = ${squares + mults}$ (contre ${n - 1} en naïf).`,
          ],
          String(squares + mults),
        ),
      )
    },
  },
  {
    id: 'apa-edition',
    subject: 'apa',
    chapter: 'edition',
    title: 'Distance d’édition',
    description: 'Distance d’édition à coûts unitaires entre deux mots courts.',
    make: (rand) => {
      const a = pick(rand, WORDS)
      let b = pick(rand, WORDS)
      while (b === a) b = pick(rand, WORDS)
      return num(
        `Avec des coûts unitaires (disparition, insertion, substitution de lettres différentes : 1), quelle est la distance d’édition entre \`${a}\` et \`${b}\` ?`,
        editDistance(a, b),
        [
          '**Méthode.** Récurrence du cours sur les suffixes : $T\'(i, j) = \\min\\big(S(a_i, b_j) + T\'(i{+}1, j{+}1),\\ 1 + T\'(i{+}1, j),\\ 1 + T\'(i, j{+}1)\\big)$, avec $S = 0$ si les lettres sont égales, 1 sinon. Cas de base : il ne reste qu’à insérer (dernière ligne) ou à effacer (dernière colonne).',
          '',
          `1. On remplit le tableau en partant du coin en bas à droite (ε contre ε = 0) ; chaque case regarde sa voisine de droite, celle du dessous et la diagonale.`,
          '',
          editTableMd(a, b),
          '',
          `2. La réponse est la case en haut à gauche ($T'(1, 1)$, les deux mots entiers) : ${editDistance(a, b)}.`,
          `3. Contrôle : au plus $\\max(${a.length}, ${b.length}) = ${Math.max(a.length, b.length)}$ (substituer, puis insérer ou effacer le surplus).`,
          '',
          `**Réponse : ${editDistance(a, b)}**`,
        ].join('\n'),
      )
    },
  },
  {
    id: 'apa-decoupe',
    subject: 'apa',
    chapter: 'decoupe',
    title: 'Découpe optimale',
    description: 'Valeur optimale d’une découpe pour une table de prix donnée.',
    make: (rand) => {
      const len = randInt(rand, 4, 8)
      const prices = [0]
      for (let i = 1; i <= len; i++) prices.push(prices[i - 1] + randInt(rand, 1, 4))
      const T = [0]
      const first = [0]
      for (let i = 1; i <= len; i++) {
        T[i] = -1
        for (let j = 1; j <= i; j++) {
          if (prices[j] + T[i - j] > T[i]) {
            T[i] = prices[j] + T[i - j]
            first[i] = j
          }
        }
      }
      const pieces: number[] = []
      for (let k = len; k > 0; k -= first[k]) pieces.push(first[k])
      return num(
        `Prix des morceaux : ${prices.slice(1).map((p, i) => `$p_${i + 1} = ${p}$`).join(', ')}. Quelle est la valeur optimale d’une barre de longueur ${len} ?`,
        T[len],
        steps(
          'Récurrence : $T\'(0) = 0$ et $T\'(k) = \\max_{1 \\le i \\le k} (p_i + T\'(k - i))$, où $i$ est la longueur du premier morceau. On remplit $T\'(1), T\'(2), \\dots$ dans l’ordre.',
          [
            ...T.slice(1).map((v, k0) => {
              const k = k0 + 1
              return `$T'(${k}) = \\max(${Array.from({ length: k }, (_, i) => `${prices[i + 1]} + ${T[k - i - 1]}`).join(',\\ ')}) = ${v}$ (premier morceau ${first[k]}).`
            }),
            `Reconstruction en suivant les premiers morceaux depuis ${len} : [${pieces.join(', ')}].`,
          ],
          String(T[len]),
        ),
      )
    },
  },
  {
    id: 'apa-souschaine',
    subject: 'apa',
    chapter: 'souschaine',
    title: 'Plus longue sous-chaîne commune',
    description: 'Longueur de la plus longue sous-chaîne commune de deux mots.',
    make: (rand) => {
      const x = pick(rand, ['ABBCA', 'ABCABC', 'BANANE', 'ANANAS', 'CALCUL', 'RECURSIF', 'TABLEAU', 'ALGORITHME', 'LOGARITHME'])
      let y = pick(rand, ['ABCA', 'CABA', 'BANDANA', 'CANAPE', 'CALCULER', 'SURFER', 'TABLE', 'RYTHME', 'ARITHMETIQUE'])
      if (y === x) y = 'ABC'
      const [len, sub] = longestCommonSubstring(x, y)
      return num(
        `Quelle est la longueur de la plus longue **sous-chaîne** (lettres consécutives) commune à \`${x}\` et \`${y}\` ?`,
        len,
        steps(
          '$\\ell_{i,j}$ = longueur du plus long préfixe commun à $x[i..]$ et $y[j..]$ : $1 + \\ell_{i+1,j+1}$ si $x_i = y_j$, 0 sinon. La réponse est le maximum des $\\ell_{i,j}$.',
          len > 0
            ? [
                `On cherche, pour chaque paire de positions où les lettres coïncident, jusqu’où la coïncidence se prolonge.`,
                `La plus longue prolongation commence à la position ${x.indexOf(sub) + 1} de \`${x}\` et ${y.indexOf(sub) + 1} de \`${y}\` : \`${sub}\` (${len} lettre${len > 1 ? 's' : ''}).`,
                `Vérification : \`${sub}\` apparaît bien dans les deux mots, et aucune paire de positions ne donne mieux.`,
              ]
            : ['Les deux mots n’ont aucune lettre commune : tous les $\\ell_{i,j}$ valent 0.'],
          String(len),
        ),
      )
    },
  },
  {
    id: 'apa-matrices',
    subject: 'apa',
    chapter: 'dynamique',
    title: 'Chaîne de trois matrices',
    description: 'Nombre minimal de multiplications scalaires pour M1 × M2 × M3.',
    make: (rand) => {
      const d = Array.from({ length: 4 }, () => pick(rand, [1, 2, 5, 10, 20, 30, 50, 100]))
      const left = d[0] * d[1] * d[2] + d[0] * d[2] * d[3] // (M1 M2) M3
      const right = d[1] * d[2] * d[3] + d[0] * d[1] * d[3] // M1 (M2 M3)
      return num(
        `$M_1$ est de taille $${d[0]} \\times ${d[1]}$, $M_2$ de taille $${d[1]} \\times ${d[2]}$, $M_3$ de taille $${d[2]} \\times ${d[3]}$. Nombre minimal de multiplications scalaires pour $M_1 M_2 M_3$ ?`,
        Math.min(left, right),
        steps(
          'Multiplier une matrice $p \\times q$ par une $q \\times r$ coûte $p \\cdot q \\cdot r$ multiplications scalaires (et donne une $p \\times r$). Il n’y a que deux parenthésages pour trois matrices : on calcule les deux.',
          [
            `$(M_1 M_2) M_3$ : d’abord $M_1 M_2$ ($${d[0]} \\cdot ${d[1]} \\cdot ${d[2]} = ${d[0] * d[1] * d[2]}$), résultat $${d[0]} \\times ${d[2]}$ ; puis $\\times M_3$ ($${d[0]} \\cdot ${d[2]} \\cdot ${d[3]} = ${d[0] * d[2] * d[3]}$). Total ${left}.`,
            `$M_1 (M_2 M_3)$ : d’abord $M_2 M_3$ ($${d[1]} \\cdot ${d[2]} \\cdot ${d[3]} = ${d[1] * d[2] * d[3]}$), résultat $${d[1]} \\times ${d[3]}$ ; puis $M_1 \\times$ ($${d[0]} \\cdot ${d[1]} \\cdot ${d[3]} = ${d[0] * d[1] * d[3]}$). Total ${right}.`,
            `On garde le plus petit : ${Math.min(left, right)}.`,
          ],
          String(Math.min(left, right)),
        ),
      )
    },
  },
  {
    id: 'apa-catalan',
    subject: 'apa',
    chapter: 'dynamique',
    title: 'Nombre de parenthésages',
    description: 'Nombre de parenthésages d’un produit de n matrices (Catalan).',
    make: (rand) => {
      const n = randInt(rand, 2, 9)
      const P = [0, 1]
      for (let k = 2; k <= n; k++) {
        P[k] = 0
        for (let i = 1; i < k; i++) P[k] += P[i] * P[k - i]
      }
      return num(
        `Combien de parenthésages différents existe-t-il pour le produit de ${n} matrices ?`,
        P[n],
        steps(
          'On choisit où se fait la DERNIÈRE multiplication : entre la $k$-ième et la $(k+1)$-ième matrice. Les deux côtés se parenthèsent indépendamment : $P(n) = \\sum_{k=1}^{n-1} P(k)\\,P(n-k)$, avec $P(1) = 1$.',
          [
            ...P.slice(2).map((v, idx) => {
              const k = idx + 2
              return `$P(${k}) = ${Array.from({ length: k - 1 }, (_, i) => `${P[i + 1]} \\times ${P[k - i - 1]}`).join(' + ')} = ${v}$.`
            }),
            'Ce sont les nombres de Catalan, qui croissent exponentiellement : essayer tous les parenthésages est impossible, d’où la programmation dynamique.',
          ],
          String(P[n]),
        ),
      )
    },
  },
  {
    id: 'apa-monnaie',
    subject: 'apa',
    chapter: 'glouton',
    title: 'Rendu de monnaie',
    description: 'Nombre de pièces rendues par le glouton, ou optimum pour un système non canonique.',
    make: (rand) => {
      if (rand() < 0.5) {
        const coins = [50, 20, 10, 5, 1]
        const m = randInt(rand, 12, 199)
        let rest = m
        const used: number[] = []
        for (const c of coins) while (rest >= c) { used.push(c); rest -= c }
        return num(
          `Système {1, 5, 10, 20, 50}. Combien de pièces l’algorithme glouton rend-il pour ${m} ?`,
          used.length,
          steps(
            'Le glouton prend à chaque étape la plus grande pièce qui ne dépasse pas le reste à rendre.',
            (() => {
              const lines: string[] = []
              let r = m
              for (const c of coins) {
                const q = Math.floor(r / c)
                if (q) lines.push(`Reste ${r} : ${q} pièce${q > 1 ? 's' : ''} de ${c}, reste $${r} - ${q * c} = ${r - q * c}$.`)
                r -= q * c
              }
              return [...lines, `Total : ${used.length} pièces (le système {1, 5, 10, 20, 50} est canonique : le glouton y est optimal).`]
            })(),
            String(used.length),
          ),
        )
      }
      const coins = pick(rand, [[1, 4, 6], [1, 3, 4], [1, 5, 6, 9]])
      const m = randInt(rand, 6, 20)
      const best = [0]
      for (let s = 1; s <= m; s++) best[s] = Math.min(...coins.filter((c) => c <= s).map((c) => best[s - c] + 1))
      let rest = m
      let greedy = 0
      for (const c of [...coins].reverse()) while (rest >= c) { rest -= c; greedy++ }
      return num(
        `Système {${coins.join(', ')}}. Quel est le nombre **minimal** de pièces pour rendre ${m} ?`,
        best[m],
        steps(
          'Programmation dynamique : $N(0) = 0$ et $N(s) = 1 + \\min_{c \\le s} N(s - c)$ (on essaie chaque pièce comme dernière pièce rendue).',
          [
            `Tableau : ${best.map((v, s) => `$N(${s}) = ${v}$`).join(', ')}.`,
            `Le glouton (plus grande pièce d’abord) en utiliserait ${greedy}${greedy > best[m] ? ' : il n’est pas optimal pour ce système' : ', ici autant que l’optimum'}.`,
          ],
          String(best[m]),
        ),
      )
    },
  },
  {
    id: 'apa-activites',
    subject: 'apa',
    chapter: 'glouton',
    title: 'Sélection d’évènements',
    description: 'Nombre maximal d’évènements compatibles (glouton par date de fin).',
    make: (rand) => {
      const n = randInt(rand, 5, 8)
      const events = Array.from({ length: n }, () => {
        const d = randInt(rand, 0, 16)
        return [d, d + randInt(rand, 1, 6)] as [number, number]
      })
      const sorted = [...events].sort((a, b) => a[1] - b[1] || a[0] - b[0])
      const chosen: [number, number][] = []
      let lastEnd = -Infinity
      for (const e of sorted) if (e[0] >= lastEnd) { chosen.push(e); lastEnd = e[1] }
      return num(
        `Évènements [début, fin) : ${events.map((e) => `[${e[0]}, ${e[1]}]`).join(', ')}. Combien peut-on en organiser au maximum sans chevauchement (un évènement peut commencer quand le précédent finit) ?`,
        chosen.length,
        steps(
          'Glouton optimal : trier par date de **fin** croissante, puis prendre chaque évènement qui commence après (ou quand) le dernier retenu se termine.',
          [
            `Tri par fin : ${sorted.map((e) => `[${e[0]}, ${e[1]}]`).join(', ')}.`,
            ...(() => {
              const lines: string[] = []
              let last = -Infinity
              for (const e of sorted) {
                const ok = e[0] >= last
                lines.push(`[${e[0]}, ${e[1]}] : ${ok ? `commence à ${e[0]} ≥ ${last === -Infinity ? 'rien' : last}, on le prend` : `commence à ${e[0]} < ${last}, chevauchement, on le saute`}.`)
                if (ok) last = e[1]
              }
              return lines
            })(),
          ],
          `${chosen.length} évènements`,
        ),
      )
    },
  },
  {
    id: 'apa-dijkstra',
    subject: 'apa',
    chapter: 'glouton',
    title: 'Plus court chemin (Dijkstra)',
    description: 'Distance de la source à un sommet dans un petit graphe orienté pondéré.',
    make: (rand) => {
      const names = ['s', 'a', 'b', 'c', 'd']
      // Une chaîne s → a → b → c → d garantit que tout est atteignable,
      // puis on ajoute des raccourcis et quelques arcs arrière aléatoires
      const arcs: [number, number, number][] = []
      for (let v = 1; v < 5; v++) arcs.push([v - 1, v, randInt(rand, 1, 9)])
      for (let u = 0; u < 5; u++)
        for (let v = 1; v < 5; v++)
          if (u !== v && v !== u + 1 && rand() < (u < v ? 0.45 : 0.15)) arcs.push([u, v, randInt(rand, 1, 12)])
      const dist = [0, Infinity, Infinity, Infinity, Infinity]
      const done = new Set<number>()
      const trace: string[] = [] // une ligne par extraction, pour l'explication
      while (done.size < 5) {
        let u = -1
        for (let i = 0; i < 5; i++) if (!done.has(i) && (u === -1 || dist[i] < dist[u])) u = i
        done.add(u)
        const updates: string[] = []
        for (const [x, y, w] of arcs)
          if (x === u && dist[u] + w < dist[y]) {
            updates.push(`${names[y]} : ${dist[y] === Infinity ? '∞' : dist[y]} → ${dist[u] + w}`)
            dist[y] = dist[u] + w
          }
        trace.push(`On fixe **${names[u]}** (distance ${dist[u]})${updates.length ? `, relâchement : ${updates.join(', ')}` : ', aucune amélioration'}.`)
      }
      const target = pick(rand, [2, 3, 4])
      return num(
        `Graphe orienté : ${arcs.map(([u, v, w]) => `${names[u]} → ${names[v]} (${w})`).join(', ')}. Quelle est la distance de **s** à **${names[target]}** ?`,
        dist[target],
        steps(
          'Dijkstra : on fixe à chaque étape le sommet non fixé de plus petite distance provisoire, puis on « relâche » ses arcs sortants (on améliore les distances de ses voisins si on passe par lui).',
          [...trace, `Distances finales : ${names.map((nm, i) => `${nm} = ${dist[i] === Infinity ? '∞' : dist[i]}`).join(', ')}.`],
          String(dist[target]),
        ),
      )
    },
  },
  {
    id: 'apa-skis',
    subject: 'apa',
    chapter: 'tdglouton',
    title: 'Attribution des skis',
    description: 'Valeur de la stratégie optimale « trier et apparier » (somme des carrés des écarts).',
    make: (rand) => {
      // 3 skieurs et 3 paires de skis, en cm
      const r = Array.from({ length: 3 }, () => randInt(rand, 30, 38) * 5)
      const s = Array.from({ length: 3 }, () => randInt(rand, 28, 40) * 5)
      const rs = [...r].sort((x, y) => x - y)
      const ss = [...s].sort((x, y) => x - y)
      const value = rs.reduce((acc, ri, i) => acc + (ri - ss[i]) ** 2, 0)
      return num(
        `Skieurs de tailles ${r.join(', ')} cm, skis de longueurs ${s.join(', ')} cm. Quelle est la valeur minimale de $\\sum (r_i - s_{\\alpha(i)})^2$ ?`,
        value,
        steps(
          'Stratégie optimale du TD (preuve par échange) : trier les skieurs et les skis, puis donner au $i$-ème plus petit skieur la $i$-ème plus petite paire.',
          [
            `Skieurs triés : ${rs.join(', ')} ; skis triés : ${ss.join(', ')}.`,
            `Écarts au carré : ${rs.map((ri, i) => `$(${ri} - ${ss[i]})^2 = ${(ri - ss[i]) ** 2}$`).join(', ')}.`,
            `Somme : ${value}.`,
          ],
          String(value),
        ),
      )
    },
  },
  {
    id: 'apa-stations',
    subject: 'apa',
    chapter: 'tdglouton',
    title: 'Stations-service',
    description: 'Nombre d’arrêts du glouton « station atteignable la plus éloignée ».',
    make: (rand) => {
      const delta = pick(rand, [30, 40, 50])
      // Stations espacées d'au plus delta, pour qu'une solution existe
      const d: number[] = []
      let pos = 0
      while (true) {
        const step = randInt(rand, 5, delta / 5) * 5
        if (pos + step >= 200) break
        pos += step
        d.push(pos)
      }
      const total = Math.min(d[d.length - 1] + randInt(rand, 1, delta / 5) * 5, 200)
      // Glouton
      let cur = 0
      let j = -1
      const stops: number[] = []
      while (total - cur > delta) {
        while (j + 1 < d.length && d[j + 1] - cur <= delta) j++
        stops.push(d[j])
        cur = d[j]
      }
      return num(
        `Route de ${total} km, autonomie ${delta} km, stations aux kilomètres ${d.join(', ')}. Combien d’arrêts fait le glouton (station atteignable la plus éloignée) ?`,
        stops.length,
        steps(
          `Glouton : depuis la position courante, rouler jusqu’à la station la plus éloignée encore atteignable (à ${delta} km au plus), et recommencer tant que l’arrivée est hors de portée.`,
          stops.length
            ? [
                ...stops.map((st, i) => `Depuis le km ${i === 0 ? 0 : stops[i - 1]} (portée jusqu’au km ${(i === 0 ? 0 : stops[i - 1]) + delta}) : dernière station atteignable au km ${st}, arrêt.`),
                `Depuis le km ${stops[stops.length - 1]}, l’arrivée (km ${total}) est à ${total - stops[stops.length - 1]} km ≤ ${delta} : on arrive.`,
              ]
            : [`L’arrivée (km ${total}) est à moins de ${delta} km du départ : aucun arrêt.`],
          String(stops.length),
        ),
      )
    },
  },
]
