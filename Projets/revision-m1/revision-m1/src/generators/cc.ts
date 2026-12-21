/**
 * Générateurs d'exercices — Calculabilité & Complexité.
 * Fonction de Cantor, dénombrement de mots, simulation de machines de Turing
 * (incrémenteur, parité, facteurs 01, aⁿb²ⁿ), machines à registres (n(n+1)/2, 2ⁿ),
 * constantes de Landau, taille binaire, cliques.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { steps } from './explain'

function num(q: string, value: number, explain: string): Question {
  return { id: '', subject: 'cc', chapter: '', level: 2, type: 'input', q, accept: [String(value)], numeric: true, explain }
}

function text(q: string, accept: string[], explain: string): Question {
  return { id: '', subject: 'cc', chapter: '', level: 2, type: 'input', q, accept, explain }
}

function tf(q: string, answer: boolean, explain: string): Question {
  return { id: '', subject: 'cc', chapter: '', level: 2, type: 'tf', q, answer, explain }
}

const cantor = (i: number, j: number) => ((i + j) * (i + j + 1)) / 2 + i

const binom = (n: number, k: number): number => {
  let r = 1
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i
  return Math.round(r)
}

/** Mot aléatoire sur un alphabet donné */
function randomWord(rand: () => number, alphabet: string, min: number, max: number): string {
  const len = randInt(rand, min, max)
  return Array.from({ length: len }, () => alphabet[randInt(rand, 0, alphabet.length - 1)]).join('')
}

export const ccGenerators: Generator[] = [
  {
    id: 'cc-cantor',
    subject: 'cc',
    chapter: 'denombrabilite',
    title: 'Numérotation de Cantor',
    description: 'Calculer π(i, j) ou retrouver le couple qui porte un numéro.',
    make: (rand) => {
      const i = randInt(rand, 0, 7)
      const j = randInt(rand, 0, 7)
      const n = cantor(i, j)
      const s = i + j
      if (rand() < 0.5)
        return num(
          `Avec $\\pi(i, j) = \\frac{(i+j)(i+j+1)}{2} + i$, que vaut $\\pi(${i}, ${j})$ ?`,
          n,
          steps(
            'Le couple $(i, j)$ est sur la diagonale $s = i + j$. Avant cette diagonale, il y a $1 + 2 + \\dots + s = s(s+1)/2$ cases ; sur la diagonale, on avance avec $i$.',
            [`Diagonale : $s = ${i} + ${j} = ${s}$.`, `Cases des diagonales précédentes : $\\frac{${s} \\times ${s + 1}}{2} = ${(s * (s + 1)) / 2}$.`, `Position sur la diagonale : $i = ${i}$, donc $\\pi(${i}, ${j}) = ${(s * (s + 1)) / 2} + ${i} = ${n}$.`],
            String(n),
          ),
        )
      return text(
        `Quel couple $(i, j)$ reçoit le numéro **${n}** par $\\pi(i, j) = \\frac{(i+j)(i+j+1)}{2} + i$ ? Répondez sous la forme \`(i,j)\`.`,
        [`(${i},${j})`, `(${i}, ${j})`, `${i},${j}`, `${i} ${j}`],
        steps(
          'Pour inverser, on cherche d’abord la diagonale $s$ : le plus grand $s$ tel que le début de diagonale $s(s+1)/2$ soit $\\le$ au numéro.',
          [
            `Débuts de diagonales : ${Array.from({ length: s + 2 }, (_, t) => `$s = ${t}$ → ${(t * (t + 1)) / 2}`).join(', ')}.`,
            `$${(s * (s + 1)) / 2} \\le ${n} < ${((s + 1) * (s + 2)) / 2}$ : diagonale $s = ${s}$.`,
            `Position sur la diagonale : $i = ${n} - ${(s * (s + 1)) / 2} = ${i}$.`,
            `$j = s - i = ${s} - ${i} = ${j}$.`,
          ],
          `\`(${i},${j})\``,
        ),
      )
    },
  },
  {
    id: 'cc-mots',
    subject: 'cc',
    chapter: 'langages',
    title: 'Dénombrer des mots',
    description: 'Nombre de mots de longueur n, ou de longueur au plus n, sur un alphabet fini.',
    make: (rand) => {
      const k = pick(rand, [2, 2, 3, 4, 26])
      const n = randInt(rand, 1, k === 26 ? 3 : 6)
      if (rand() < 0.5)
        return num(
          `Combien de mots de longueur exactement ${n} existe-t-il sur un alphabet à ${k} lettres ?`,
          k ** n,
          steps(
            'Un mot de longueur $n$ est une suite de $n$ lettres choisies indépendamment : $|A|$ choix pour chaque position.',
            [`${n} position${n > 1 ? 's' : ''}, ${k} choix chacune.`, `Principe multiplicatif : $${Array(n).fill(k).join(' \\times ')} = ${k}^{${n}} = ${k ** n}$.`],
            String(k ** n),
          ),
        )
      let total = 0
      for (let l = 0; l <= n; l++) total += k ** l
      return num(
        `Combien de mots de longueur **au plus** ${n} (mot vide compris) existe-t-il sur un alphabet à ${k} lettres ?`,
        total,
        steps(
          'On additionne le nombre de mots de chaque longueur $l = 0, 1, \\dots, n$ ; il y en a $|A|^l$ de longueur $l$ (un seul de longueur 0 : le mot vide).',
          [
            Array.from({ length: n + 1 }, (_, l) => `longueur ${l} : $${k}^{${l}} = ${k ** l}$`).join(' ; ') + '.',
            `Somme : $${Array.from({ length: n + 1 }, (_, l) => k ** l).join(' + ')} = ${total}$.`,
            `Dans l’ordre militaire, le premier mot de longueur ${n + 1} a donc le numéro ${total} (en partant de 0).`,
          ],
          String(total),
        ),
      )
    },
  },
  {
    id: 'cc-incrementeur',
    subject: 'cc',
    chapter: 'turing',
    title: 'Incrémenteur binaire',
    description: 'Résultat de la machine de Turing du cours qui ajoute 1 en binaire.',
    make: (rand) => {
      const n = randInt(rand, 1, 200)
      const bin = n.toString(2)
      const out = (n + 1).toString(2)
      const trailing = bin.length - bin.replace(/1+$/, '').length
      return text(
        `On lance l’incrémenteur du cours sur la bande \`${bin}\`. Que contient la bande à l’arrêt ?`,
        [out],
        steps(
          'L’incrémenteur va au bout du nombre ($q_0$), puis revient vers la gauche ($q_1$) : chaque 1 devient 0 (retenue), et le premier 0 (ou le blanc à gauche) devient 1.',
          [
            `$q_0$ parcourt \`${bin}\` jusqu’au blanc à droite, puis passe en $q_1$ en reculant d’une case.`,
            trailing ? `$q_1$ rencontre ${trailing} fois 1 à droite : ils deviennent 0 (la retenue se propage).` : 'Le dernier chiffre est 0 : pas de retenue.',
            bin.length === trailing ? 'Il n’y a plus que le blanc à gauche : $q_1$ y écrit 1 et s’arrête en $q_2$.' : 'Le premier 0 rencontré devient 1 : la machine passe en $q_2$ et s’arrête.',
            `Bande finale : \`${out}\`, ce qui correspond bien à $${n} + 1 = ${n + 1}$.`,
          ],
          `\`${out}\``,
        ),
      )
    },
  },
  {
    id: 'cc-parite',
    subject: 'cc',
    chapter: 'turing',
    title: 'Testeur de poids pair',
    description: 'La machine du cours accepte-t-elle ce mot binaire ?',
    make: (rand) => {
      const w = randomWord(rand, '01', 1, 10)
      const ones = [...w].filter((c) => c === '1').length
      return tf(
        `Le testeur de poids pair du cours ($q_0$ : pair, $q_1$ : impair, □ → $q_y$ depuis $q_0$) accepte le mot \`${w}\`.`,
        ones % 2 === 0,
        steps(
          'La machine retient la parité du nombre de 1 déjà lus dans son état : $q_0$ = pair, $q_1$ = impair ; un 0 ne change rien, un 1 fait basculer. Au blanc, $q_0$ accepte.',
          [
            `Lecture : ${[...w].reduce((acc: { st: number; out: string[] }, c) => { acc.st = c === '1' ? 1 - acc.st : acc.st; acc.out.push(`${c} → $q_${acc.st}$`); return acc }, { st: 0, out: [] }).out.join(', ')}.`,
            `Au blanc, la machine est en $q_${ones % 2}$ : ${ones % 2 === 0 ? 'elle passe en $q_y$ (accepte)' : 'elle passe en $q_n$ (rejette)'}.`,
          ],
          ones % 2 === 0 ? 'Vrai' : 'Faux',
        ),
      )
    },
  },
  {
    id: 'cc-facteurs01',
    subject: 'cc',
    chapter: 'turing',
    title: 'Facteurs 01',
    description: 'Compter les facteurs 01 d’un mot et dire s’il est dans le langage de l’annale 2023.',
    make: (rand) => {
      const w = randomWord(rand, '01', 2, 12)
      let count = 0
      for (let i = 0; i + 1 < w.length; i++) if (w[i] === '0' && w[i + 1] === '1') count++
      if (rand() < 0.5)
        return num(`Combien de facteurs \`01\` contient le mot \`${w}\` ?`, count, steps(
          'Un facteur `01` est un 0 immédiatement suivi d’un 1 : on regarde chaque paire de lettres consécutives.',
          [`Paires : ${Array.from({ length: w.length - 1 }, (_, i) => (w[i] === '0' && w[i + 1] === '1' ? `**${w[i]}${w[i + 1]}**` : `${w[i]}${w[i + 1]}`)).join(' ')}.`, `Paires \`01\` (en gras) : ${count}.`],
          String(count),
        ))
      return tf(
        `Le mot \`${w}\` appartient au langage des mots ayant un nombre pair de facteurs \`01\`.`,
        count % 2 === 0,
        steps(
          'Compter les facteurs `01` (un 0 immédiatement suivi d’un 1), puis regarder la parité.',
          [`Paires consécutives : ${Array.from({ length: w.length - 1 }, (_, i) => (w[i] === '0' && w[i + 1] === '1' ? `**${w[i]}${w[i + 1]}**` : `${w[i]}${w[i + 1]}`)).join(' ')} → ${count} facteur${count > 1 ? 's' : ''} \`01\`.`, `${count} est ${count % 2 === 0 ? 'pair : le mot est dans le langage' : 'impair : le mot n’est pas dans le langage'}.`],
          count % 2 === 0 ? 'Vrai' : 'Faux',
        ),
      )
    },
  },
  {
    id: 'cc-anb2n',
    subject: 'cc',
    chapter: 'turing',
    title: 'Appartenance à aⁿb²ⁿ',
    description: 'Dire si un mot est dans {aⁿb²ⁿ}.',
    make: (rand) => {
      const n = randInt(rand, 0, 4)
      const variants = [
        'a'.repeat(n) + 'b'.repeat(2 * n),
        'a'.repeat(n + 1) + 'b'.repeat(2 * n),
        'a'.repeat(n) + 'b'.repeat(2 * n + 1),
        'a'.repeat(n) + 'b'.repeat(n),
        'b'.repeat(2) + 'a',
        'ab'.repeat(n + 1),
      ]
      const w = pick(rand, variants)
      const m = w.match(/^(a*)(b*)$/)
      const inL = !!m && m[2].length === 2 * m[1].length
      return tf(
        `Le mot \`${w || 'ε'}\` appartient à $\\{a^n b^{2n} \\mid n \\in \\mathbb{N}\\}$.`,
        inL,
        steps(
          'Deux conditions : le mot a la forme « des a puis des b » ($a^* b^*$), et il y a exactement deux fois plus de b que de a.',
          m
            ? [`Forme $a^* b^*$ : oui (${m[1].length} a puis ${m[2].length} b).`, `Il faut $2 \\times ${m[1].length} = ${2 * m[1].length}$ b ; il y en a ${m[2].length} : ${inL ? 'condition remplie' : 'condition non remplie'}.`]
            : ['Forme $a^* b^*$ : non, un b apparaît avant un a.'],
          inL ? 'Vrai' : 'Faux',
        ),
      )
    },
  },
  {
    id: 'cc-registres-somme',
    subject: 'cc',
    chapter: 'registres',
    title: 'Machine n(n+1)/2',
    description: 'Valeur de S au k-ième passage au sommet principal de la machine de l’annale 2025.',
    make: (rand) => {
      const n = randInt(rand, 2, 9)
      const k = randInt(rand, 1, n)
      // Au k-ième passage (k = 0 au départ), N = n - k et S = n(n+1)/2 - N(N+1)/2
      const N = n - k
      const S = (n * (n + 1)) / 2 - (N * (N + 1)) / 2
      return num(
        `Machine à registres de l’annale 2025 (calcul de $n(n+1)/2$) avec $n = ${n}$. Que vaut $S$ quand on repasse au sommet B avec $N = ${N}$ ?`,
        S,
        steps(
          'On utilise l’invariant de la boucle principale : à chaque passage au sommet B, $S + \\frac{N(N+1)}{2} = \\frac{n(n+1)}{2}$ (ce qui est déjà dans $S$ + ce qu’il reste à ajouter = le total).',
          [
            `Total visé : $\\frac{${n} \\times ${n + 1}}{2} = ${(n * (n + 1)) / 2}$.`,
            `Reste à ajouter quand $N = ${N}$ : $\\frac{${N} \\times ${N + 1}}{2} = ${(N * (N + 1)) / 2}$.`,
            `$S = ${(n * (n + 1)) / 2} - ${(N * (N + 1)) / 2} = ${S}$ (on a déjà ajouté $${Array.from({ length: n - N }, (_, t) => n - t).join(' + ') || '0'}$).`,
          ],
          String(S),
        ),
      )
    },
  },
  {
    id: 'cc-registres-puissance',
    subject: 'cc',
    chapter: 'registres',
    title: 'Machine 2ⁿ',
    description: 'Valeur de R au sommet principal de la machine de la session 2 2026.',
    make: (rand) => {
      const n = randInt(rand, 2, 10)
      const N = randInt(rand, 0, n)
      return num(
        `Machine à registres qui calcule $2^n$ (session 2 2026) avec $n = ${n}$. Que vaut $R$ au sommet B quand $N = ${N}$ ?`,
        2 ** (n - N),
        steps(
          'Invariant de la boucle principale : au sommet B, $R = 2^{n - N}$ (chaque tour fait $N \\leftarrow N - 1$ et double $R$).',
          [`Au départ, $N = ${n}$ et $R = 1 = 2^0$.`, `Quand $N = ${N}$, on a fait $${n} - ${N} = ${n - N}$ tours, donc ${n - N} doublements.`, `$R = 2^{${n - N}} = ${2 ** (n - N)}$.`],
          String(2 ** (n - N)),
        ),
      )
    },
  },
  {
    id: 'cc-landau',
    subject: 'cc',
    chapter: 'complexite',
    title: 'Constante d’un grand O',
    description: 'Trouver une constante α telle que an² + bn + c ≤ αn² pour n ≥ 1.',
    make: (rand) => {
      const a = randInt(rand, 1, 9)
      const b = randInt(rand, 1, 20)
      const c = randInt(rand, 1, 30)
      return num(
        `Pour prouver $${a}n^2 + ${b}n + ${c} \\in O(n^2)$ avec $n_0 = 1$, on majore chaque terme par un multiple de $n^2$. Quelle constante $\\alpha$ obtient-on ?`,
        a + b + c,
        steps(
          'Pour $n \\ge 1$, on a $1 \\le n \\le n^2$ : on remplace chaque terme par le même coefficient fois $n^2$, ce qui ne peut que l’augmenter.',
          [`$${a}n^2 \\le ${a}n^2$.`, `$${b}n \\le ${b}n^2$ (car $n \\le n^2$).`, `$${c} \\le ${c}n^2$ (car $1 \\le n^2$).`, `En additionnant : $${a}n^2 + ${b}n + ${c} \\le (${a} + ${b} + ${c})\\,n^2 = ${a + b + c}\\,n^2$ pour tout $n \\ge 1$.`],
          `$\\alpha = ${a + b + c}$`,
        ),
      )
    },
  },
  {
    id: 'cc-taille',
    subject: 'cc',
    chapter: 'complexite',
    title: 'Taille binaire d’un entier',
    description: 'Nombre de bits nécessaires pour écrire un entier.',
    make: (rand) => {
      const n = randInt(rand, 2, 100000)
      const bits = n.toString(2).length
      return num(
        `Combien de bits faut-il pour écrire l’entier ${n} en binaire ?`,
        bits,
        steps(
          'Un entier qui s’écrit sur $k$ bits est compris entre $2^{k-1}$ et $2^k - 1$ : on encadre $n$ entre deux puissances de 2 consécutives.',
          [
            `Puissances de 2 : $2^{${bits - 1}} = ${2 ** (bits - 1)}$ et $2^{${bits}} = ${2 ** bits}$.`,
            `$${2 ** (bits - 1)} \\le ${n} < ${2 ** bits}$, donc $k = ${bits}$ bits ($= \\lfloor \\log_2 ${n} \\rfloor + 1$).`,
            `Conséquence : la taille de l’entrée est $\\log n$ ; un algorithme qui fait $n$ étapes est exponentiel en cette taille ($n \\approx 2^{${bits}}$).`,
          ],
          `${bits} bits`,
        ),
      )
    },
  },
  {
    id: 'cc-cliques',
    subject: 'cc',
    chapter: 'npcomplet',
    title: 'Compter dans une clique',
    description: 'Arêtes d’une k-clique ou nombre de sous-cliques.',
    make: (rand) => {
      const m = randInt(rand, 4, 9)
      const k = randInt(rand, 2, m - 1)
      if (rand() < 0.5)
        return num(`Combien d’arêtes contient une ${m}-clique ?`, (m * (m - 1)) / 2, steps(
          'Dans une clique, chaque paire de sommets est reliée : le nombre d’arêtes est le nombre de paires, $\\binom{m}{2}$.',
          [`Chaque sommet est relié aux ${m - 1} autres : $${m} \\times ${m - 1} = ${m * (m - 1)}$ extrémités d’arêtes.`, `Chaque arête est comptée deux fois (une par extrémité) : $${m * (m - 1)} / 2 = ${(m * (m - 1)) / 2}$.`],
          String((m * (m - 1)) / 2),
        ))
      return num(
        `Un graphe contient une ${m}-clique (et aucun autre sommet de degré suffisant). Combien de ${k}-cliques contient cette ${m}-clique ?`,
        binom(m, k),
        steps(
          'Tout ensemble de sommets pris dans une clique est encore une clique (toutes ses paires sont reliées) : on compte les façons de choisir $k$ sommets parmi $m$.',
          [`$\\binom{${m}}{${k}} = \\dfrac{${m}!}{${k}!\\,${m - k}!}$.`, `$= \\dfrac{${Array.from({ length: k }, (_, t) => m - t).join(' \\times ')}}{${Array.from({ length: k }, (_, t) => k - t).join(' \\times ')}} = ${binom(m, k)}$.`],
          String(binom(m, k)),
        ),
      )
    },
  },
]
