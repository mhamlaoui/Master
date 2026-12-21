/**
 * Générateurs d'exercices — Introduction à la cryptologie.
 * Chiffrements historiques (César, affine, Vigenère, transposition), arithmétique
 * modulaire (pgcd, inverse, φ, exponentiation, restes chinois), RSA, DES
 * (boîte S1, parité, décalages), LFSR, entropie, indice de coïncidence, SHA-1.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { steps } from './explain'

/* ---------- Outils arithmétiques ---------- */

const mod = (a: number, n: number) => ((a % n) + n) % n

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b)
}

/** Euclide étendu : renvoie [g, u, v] avec a·u + b·v = g */
function egcd(a: number, b: number): [number, number, number] {
  if (b === 0) return [a, 1, 0]
  const [g, u, v] = egcd(b, a % b)
  return [g, v, u - Math.floor(a / b) * v]
}

function inverse(a: number, n: number): number {
  return mod(egcd(mod(a, n), n)[1], n)
}

/**
 * Étapes de l'exponentiation rapide « de droite à gauche », pour les explications :
 * exposant en binaire, carrés successifs, puis produit de ceux des bits à 1.
 */
function expoLines(a: number, e: number, n: number): string[] {
  if (e === 0) return [`Exposant nul : $${a}^0 = 1$.`]
  const bin = e.toString(2)
  const squares: number[] = []
  let sq = mod(a, n)
  for (let i = 0; i < bin.length; i++) {
    squares.push(sq)
    sq = (sq * sq) % n
  }
  const used = squares.map((v, i) => ({ v, i })).filter(({ i }) => bin[bin.length - 1 - i] === '1')
  const prodLine: string[] = []
  let acc = 1
  for (const { v } of used) {
    acc = (acc * v) % n
    prodLine.push(String(acc))
  }
  return [
    `Exposant en binaire : $${e} = ${bin}_2 = ${used.map(({ i }) => 2 ** i).reverse().join(' + ')}$.`,
    `Carrés successifs modulo ${n} : ${squares.map((v, i) => `$${a}^{${2 ** i}} \\equiv ${v}$`).join(', ')} (chacun est le carré du précédent, réduit modulo ${n}).`,
    `Multiplier ceux des bits à 1 : $${used.map(({ v }) => v).join(' \\times ')}$, en réduisant à chaque fois : ${prodLine.join(' → ')}.`,
  ]
}

/** Exponentiation modulaire rapide (nombres assez petits pour rester exacts en double) */
function powMod(base: number, exp: number, n: number): number {
  let result = 1
  let b = mod(base, n)
  let e = exp
  while (e > 0) {
    if (e & 1) result = (result * b) % n
    b = (b * b) % n
    e = Math.floor(e / 2)
  }
  return result
}

function phi(n: number): number {
  let result = n
  let m = n
  for (let p = 2; p * p <= m; p++) {
    if (m % p === 0) {
      while (m % p === 0) m /= p
      result -= result / p
    }
  }
  if (m > 1) result -= result / m
  return result
}

/**
 * Tableau de l'algorithme d'Euclide étendu, ligne par ligne.
 * Invariant de chaque ligne : r = a·u + b·v. On s'arrête quand le reste vaut 0 ;
 * la ligne précédente donne le pgcd et les coefficients de Bézout.
 */
/** Met un nombre négatif entre parenthèses dans un calcul : 17 + (-16) */
const paren = (x: number) => (x < 0 ? `(${x})` : String(x))

function egcdTable(a: number, b: number): { rows: string; g: number; u: number; v: number } {
  const lines = [[a, 0, 1, 0], [b, 0, 0, 1]] // [r, q, u, v]
  while (lines[lines.length - 1][0] !== 0) {
    const [r0, , u0, v0] = lines[lines.length - 2]
    const [r1, , u1, v1] = lines[lines.length - 1]
    const q = Math.floor(r0 / r1)
    lines[lines.length - 1][1] = q
    lines.push([r0 - q * r1, 0, u0 - q * u1, v0 - q * v1])
  }
  const [g, , u, v] = lines[lines.length - 2]
  const rows = [
    '| reste $r$ | quotient $q$ | $u$ | $v$ |',
    '|---:|---:|---:|---:|',
    ...lines.map(([r, q, uu, vv], i) => `| ${r} | ${i === 0 || i === lines.length - 1 || q === 0 ? '' : q} | ${uu} | ${vv} |`),
  ].join('\n')
  return { rows, g, u, v }
}

const SMALL_PRIMES = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113]

/* ---------- Outils sur les lettres (A = 0) ---------- */

const WORDS = ['SECRET', 'MESSAGE', 'LIMOGES', 'CRYPTO', 'ALICE', 'ENIGMA', 'CHIFFRE', 'MASTER', 'ATTAQUE', 'SIGNAL', 'CLEFS', 'BLOCS', 'CESAR', 'VERNAM', 'PARFAIT', 'HACHAGE']
const KEYS = ['CLE', 'BOB', 'RSA', 'DES', 'AES', 'NSA', 'LUNE', 'MER', 'VENT']

const toNum = (c: string) => c.charCodeAt(0) - 65
const toChar = (n: number) => String.fromCharCode(65 + mod(n, 26))

function input(q: string, accept: string[], explain: string, numeric = false, tolerance?: number): Question {
  return {
    id: '', subject: 'ic', chapter: '', level: 2, type: 'input', q, accept, explain,
    ...(numeric ? { numeric } : {}),
    ...(tolerance !== undefined ? { tolerance } : {}),
  }
}

/* ---------- Données DES ---------- */

const S1 = [
  [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
  [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
  [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
  [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
]
const DES_SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1]

const bits = (n: number, width: number) => n.toString(2).padStart(width, '0')
const hex2 = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')

export const icGenerators: Generator[] = [
  {
    id: 'ic-cesar',
    subject: 'ic',
    chapter: 'substitution',
    title: 'Chiffrement par décalage',
    description: 'Chiffrer ou déchiffrer un mot avec un décalage donné.',
    make: (rand) => {
      const word = pick(rand, WORDS)
      const k = randInt(rand, 1, 25)
      const cipher = [...word].map((c) => toChar(toNum(c) + k)).join('')
      if (rand() < 0.5)
        return input(
          `Chiffrez \`${word}\` par décalage de **${k}** (A = 0).`,
          [cipher],
          steps(
            'Numéroter les lettres (A = 0, …, Z = 25), ajouter la clef modulo 26, puis revenir aux lettres.',
            [
              `Numéros : ${[...word].map((c) => `${c} = ${toNum(c)}`).join(', ')}.`,
              `Ajouter ${k} : ${[...word].map((c) => `$${toNum(c)} + ${k} = ${toNum(c) + k}$${toNum(c) + k >= 26 ? ` ≡ ${toNum(c) + k - 26}` : ''}`).join(', ')} (au-delà de 25, on retire 26).`,
              `Lettres : ${[...word].map((c) => `${c} → ${toChar(toNum(c) + k)}`).join(', ')}.`,
            ],
            `\`${cipher}\``,
          ),
        )
      return input(
        `Déchiffrez \`${cipher}\`, obtenu par décalage de **${k}**.`,
        [word],
        steps(
          `Déchiffrer un décalage de ${k}, c’est reculer chaque lettre de ${k} rangs modulo 26 (autrement dit avancer de $26 - ${k} = ${26 - k}$).`,
          [
            `Numéros du chiffré : ${[...cipher].map((c) => `${c} = ${toNum(c)}`).join(', ')}.`,
            `Retirer ${k} : ${[...cipher].map((c) => `$${toNum(c)} - ${k} = ${toNum(c) - k}$${toNum(c) - k < 0 ? ` ≡ ${toNum(c) - k + 26}` : ''}`).join(', ')} (en dessous de 0, on ajoute 26).`,
            `Lettres : ${[...cipher].map((c) => `${c} → ${toChar(toNum(c) - k)}`).join(', ')}.`,
          ],
          `\`${word}\``,
        ),
      )
    },
  },
  {
    id: 'ic-affine',
    subject: 'ic',
    chapter: 'substitution',
    title: 'Chiffrement affine',
    description: 'Chiffrer une lettre avec e(x) = k1 + k2·x mod 26, ou la déchiffrer.',
    make: (rand) => {
      const k2 = pick(rand, [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25])
      const k1 = randInt(rand, 0, 25)
      const x = randInt(rand, 0, 25)
      const y = mod(k1 + k2 * x, 26)
      if (rand() < 0.5)
        return input(
          `Chiffrement affine de clef $(k_1, k_2) = (${k1}, ${k2})$ : $e(x) = ${k1} + ${k2}x \\bmod 26$. Chiffrez la lettre **${toChar(x)}**.`,
          [toChar(y)],
          steps(
            'Remplacer la lettre par son numéro, appliquer $e(x) = k_1 + k_2 x$, réduire modulo 26, revenir à une lettre.',
            [
              `${toChar(x)} a le numéro $x = ${x}$.`,
              `$e(${x}) = ${k1} + ${k2} \\times ${x} = ${k1 + k2 * x}$.`,
              `Réduire modulo 26 : $${k1 + k2 * x} = ${Math.floor((k1 + k2 * x) / 26)} \\times 26 + ${y}$, donc $e(x) \\equiv ${y}$.`,
              `Le numéro ${y} correspond à ${toChar(y)}.`,
            ],
            toChar(y),
          ),
        )
      const inv = inverse(k2, 26)
      return input(
        `Chiffrement affine de clef $(${k1}, ${k2})$. Déchiffrez la lettre **${toChar(y)}**.`,
        [toChar(x)],
        steps(
          'On inverse $y = k_1 + k_2 x$ : $x = (y - k_1)\\,k_2^{-1} \\bmod 26$. Il faut donc d’abord l’inverse de $k_2$ modulo 26.',
          [
            `${toChar(y)} a le numéro $y = ${y}$.`,
            `Inverse de ${k2} modulo 26 : $${k2} \\times ${inv} = ${k2 * inv} = ${Math.floor((k2 * inv) / 26)} \\times 26 + 1$, donc $${k2}^{-1} \\equiv ${inv}$.`,
            `Retirer $k_1$ : $${y} - ${k1} = ${y - k1}$${y - k1 < 0 ? ` ≡ ${y - k1 + 26}` : ''}.`,
            `Multiplier par l’inverse : $${mod(y - k1, 26)} \\times ${inv} = ${mod(y - k1, 26) * inv} \\equiv ${x} \\pmod{26}$.`,
            `Vérification : $${k1} + ${k2} \\times ${x} = ${k1 + k2 * x} \\equiv ${y}$.`,
          ],
          toChar(x),
        ),
      )
    },
  },
  {
    id: 'ic-vigenere',
    subject: 'ic',
    chapter: 'vigenere',
    title: 'Chiffrement de Vigenère',
    description: 'Chiffrer un mot avec une clef courte (convention du cours, A = 0).',
    make: (rand) => {
      const word = pick(rand, WORDS)
      const key = pick(rand, KEYS)
      const cipher = [...word].map((c, i) => toChar(toNum(c) + toNum(key[i % key.length]))).join('')
      const repeated = [...word].map((_, i) => key[i % key.length]).join('')
      return input(
        `Chiffrez \`${word}\` avec Vigenère et la clef \`${key}\` (convention du cours : A = 0).`,
        [cipher],
        steps(
          'Écrire la clef répétée sous le clair, puis additionner les numéros lettre à lettre modulo 26 (chaque colonne est un César dont la clef est la lettre du dessous).',
          [
            `Clair : \`${word}\` ; clef répétée : \`${repeated}\`.`,
            'Additions : ' + [...word].map((c, i) => `$${toNum(c)} + ${toNum(repeated[i])} = ${toNum(c) + toNum(repeated[i])}$${toNum(c) + toNum(repeated[i]) >= 26 ? ` ≡ ${toNum(c) + toNum(repeated[i]) - 26}` : ''} (${toChar(toNum(c) + toNum(repeated[i]))})`).join(', ') + '.',
          ],
          `\`${cipher}\``,
        ),
      )
    },
  },
  {
    id: 'ic-transposition',
    subject: 'ic',
    chapter: 'transposition',
    title: 'Transposition rectangulaire',
    description: 'Écrire un mot en lignes dans k lignes et le relire en colonnes.',
    make: (rand) => {
      const word = pick(rand, ['CHIFFREMENTS', 'TRANSPOSITION', 'CRYPTOLOGIE', 'SCYTALEGRECQUE', 'MASTERCRYPTIS', 'SECURITEINFO'])
      const divisors = [2, 3, 4].filter((k) => word.length % k === 0)
      const k = divisors.length ? pick(rand, divisors) : 2
      const padded = word.length % k === 0 ? word : word + 'X'
      const d = padded.length / k
      const rows = Array.from({ length: k }, (_, r) => padded.slice(r * d, r * d + d))
      const cipher = Array.from({ length: d }, (_, c) => rows.map((row) => row[c]).join('')).join('')
      return input(
        `Chiffrez \`${padded}\` par transposition rectangulaire : écriture en lignes dans un tableau de **${k} lignes**, lecture en colonnes.`,
        [cipher],
        steps(
          `Remplir un tableau de ${k} lignes ligne par ligne, puis le relire colonne par colonne.`,
          [
            `Le texte a ${padded.length} lettres : ${k} lignes de $${padded.length}/${k} = ${d}$ lettres.`,
            `Lignes : ${rows.map((r, i) => `ligne ${i + 1} \`${r}\``).join(', ')}.`,
            `Colonnes (de haut en bas, de gauche à droite) : ${Array.from({ length: d }, (_, c) => `\`${rows.map((row) => row[c]).join('')}\``).join(' ')}.`,
          ],
          `\`${cipher}\``,
        ),
      )
    },
  },
  {
    id: 'ic-pgcd',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'pgcd par Euclide',
    description: 'Calculer le pgcd de deux entiers.',
    make: (rand) => {
      const g = pick(rand, [1, 1, 2, 3, 6, 7, 12, 13])
      const a = g * randInt(rand, 20, 300)
      const b = g * randInt(rand, 10, 150)
      // Divisions euclidiennes successives : (x, y) devient (y, reste)
      const divisions: string[] = []
      let x = Math.max(a, b)
      let y = Math.min(a, b)
      while (y !== 0) {
        divisions.push(`$${x} = ${Math.floor(x / y)} \\times ${y} + ${x % y}$`)
        ;[x, y] = [y, x % y]
      }
      return input(
        `Calculez $\\text{pgcd}(${a}, ${b})$.`,
        [String(gcd(a, b))],
        steps(
          'Algorithme d’Euclide : $\\text{pgcd}(a, b) = \\text{pgcd}(b, a \\bmod b)$. On divise le plus grand par le plus petit, puis le diviseur par le reste, jusqu’à un reste nul.',
          [...divisions.map((d, i) => `Division ${i + 1} : ${d}.`), `Le reste est nul : le pgcd est le dernier reste non nul, ${gcd(a, b)}.`],
          String(gcd(a, b)),
        ),
        true,
      )
    },
  },
  {
    id: 'ic-bezout',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'Coefficients de Bézout',
    description: 'Dérouler Euclide étendu et trouver u, v tels que a·u + b·v = pgcd(a, b).',
    make: (rand) => {
      const g = pick(rand, [1, 1, 2, 3, 4, 5, 6])
      let a = g * randInt(rand, 8, 90)
      let b = g * randInt(rand, 5, 60)
      if (a === b) a += g
      if (a < b) [a, b] = [b, a]
      const t = egcdTable(a, b)
      return input(
        `Avec l’algorithme d’Euclide étendu, trouvez $u$ tel que $${a}u + ${b}v = \\text{pgcd}(${a}, ${b})$. Donnez la valeur de $u$ (celle que fournit l’algorithme, ou une autre valable).`,
        // l'algorithme donne un couple précis, mais tout autre u valable est accepté
        [String(t.u), ...[-3, -2, -1, 1, 2, 3].map((k) => String(t.u + (k * b) / t.g))],
        [
          `**Méthode.** Euclide étendu en tableau. On part des deux lignes $${a} = ${a} \\times 1 + ${b} \\times 0$ et $${b} = ${a} \\times 0 + ${b} \\times 1$. Chaque nouvelle ligne = ligne d’avant − $q$ × ligne courante, avec $q$ le quotient entier des deux restes. L’invariant $r = ${a}u + ${b}v$ reste vrai à chaque ligne.`,
          '',
          t.rows,
          '',
          `Le dernier reste non nul est le pgcd : **${t.g}**. Sa ligne donne $u = ${t.u}$ et $v = ${t.v}$.`,
          `Vérification : $${a} \\times (${t.u}) + ${b} \\times (${t.v}) = ${paren(a * t.u)} + ${paren(b * t.v)} = ${t.g}$.`,
          'Remarque : d’autres couples conviennent ($u + k\\frac{b}{g}$, $v - k\\frac{a}{g}$) : ils sont acceptés aussi.',
        ].join('\n'),
        true,
      )
    },
  },
  {
    id: 'ic-inverse',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'Inverse modulaire',
    description: 'Calculer a⁻¹ mod n par l’algorithme d’Euclide étendu.',
    make: (rand) => {
      const n = pick(rand, [26, 31, 72, 97, 101, 120, 360, 1000, 3220, 3600])
      let a = randInt(rand, 2, n - 1)
      while (gcd(a, n) !== 1) a = randInt(rand, 2, n - 1)
      const inv = inverse(a, n)
      // On part du plus grand des deux (n), donc chaque ligne vérifie r = n·u + a·v :
      // c'est le coefficient v de a qui donnera l'inverse
      const t = egcdTable(n, a)
      return input(
        `Calculez l’inverse de ${a} modulo ${n}.`,
        [String(inv)],
        [
          `**Méthode.** On applique Euclide étendu à $n = ${n}$ et $a = ${a}$. Chaque ligne vérifie $r = ${n}u + ${a}v$ ; la ligne suivante s’obtient en retranchant $q$ fois la ligne courante à la précédente, avec $q$ le quotient entier des deux restes.`,
          '',
          t.rows,
          '',
          `Le dernier reste non nul vaut ${t.g} : ${a} est bien inversible modulo ${n}. Sur cette ligne, $${n} \\times (${t.u}) + ${a} \\times (${t.v}) = 1$. Modulo ${n}, le premier terme disparaît : $${a} \\times (${t.v}) \\equiv 1 \\pmod{${n}}$.`,
          t.v < 0 ? `On ramène $${t.v}$ entre 0 et ${n - 1} : $${t.v} + ${n} = ${inv}$.` : '',
          `Vérification : $${a} \\times ${inv} = ${a * inv} = ${Math.floor((a * inv) / n)} \\times ${n} + 1$.`,
          '',
          `**Réponse : ${inv}**`,
        ].join('\n'),
        true,
      )
    },
  },
  {
    id: 'ic-phi',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'Indicatrice d’Euler',
    description: 'Calculer φ(n) à partir de la factorisation.',
    make: (rand) => {
      const kind = pick(rand, ['pq', 'pq', 'p2q', 'pe'] as const)
      let n: number
      let detail: string
      if (kind === 'pq') {
        const p = pick(rand, SMALL_PRIMES)
        let q = pick(rand, SMALL_PRIMES)
        while (q === p) q = pick(rand, SMALL_PRIMES)
        n = p * q
        detail = steps(
          'Factoriser $n$, puis utiliser $\\varphi(pq) = (p-1)(q-1)$ pour deux premiers distincts (les entiers non premiers avec $pq$ sont les multiples de $p$ ou de $q$).',
          [`Factorisation : $${n} = ${p} \\times ${q}$, deux nombres premiers distincts.`, `$\\varphi(${n}) = (${p} - 1)(${q} - 1) = ${p - 1} \\times ${q - 1} = ${(p - 1) * (q - 1)}$.`],
          `$\\varphi(${n}) = ${(p - 1) * (q - 1)}$`,
        )
      } else if (kind === 'p2q') {
        const p = pick(rand, [2, 3, 5, 7])
        let q = pick(rand, SMALL_PRIMES)
        while (q === p) q = pick(rand, SMALL_PRIMES)
        n = p * p * q
        detail = steps(
          '$\\varphi$ est multiplicative pour des facteurs premiers entre eux, et $\\varphi(p^k) = p^k - p^{k-1} = (p - 1)p^{k-1}$.',
          [
            `Factorisation : $${n} = ${p}^2 \\times ${q}$.`,
            `$\\varphi(${p}^2) = ${p * p} - ${p} = ${p * p - p}$ et $\\varphi(${q}) = ${q - 1}$.`,
            `Produit : $\\varphi(${n}) = ${p * p - p} \\times ${q - 1} = ${phi(n)}$.`,
          ],
          `$\\varphi(${n}) = ${phi(n)}$`,
        )
      } else {
        const p = pick(rand, [2, 3, 5, 7])
        const e = randInt(rand, 2, p === 2 ? 8 : 4)
        n = p ** e
        detail = steps(
          'Pour une puissance d’un premier : $\\varphi(p^k) = p^k - p^{k-1}$ (on retire les multiples de $p$, qui sont $p^{k-1}$).',
          [`$${n} = ${p}^{${e}}$.`, `Multiples de ${p} jusqu’à ${n} : $${p}^{${e - 1}} = ${n / p}$.`, `$\\varphi(${n}) = ${n} - ${n / p} = ${phi(n)}$.`],
          `$\\varphi(${n}) = ${phi(n)}$`,
        )
      }
      return input(`Calculez $\\varphi(${n})$.`, [String(phi(n))], detail, true)
    },
  },
  {
    id: 'ic-expo',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'Exponentiation modulaire',
    description: 'Calculer a^e mod n (exponentiation rapide ou réduction par Euler).',
    make: (rand) => {
      const n = pick(rand, [7, 11, 13, 17, 19, 23, 26, 33, 35, 50, 55, 77, 91, 101])
      const a = randInt(rand, 2, Math.min(n - 1, 20))
      const e = randInt(rand, 5, 300)
      const r = powMod(a, e, n)
      const ph = phi(n)
      const canReduce = gcd(a, n) === 1
      return input(
        `Calculez $${a}^{${e}} \\bmod ${n}$.`,
        [String(r)],
        canReduce
          ? steps(
              'Si $\\text{pgcd}(a, n) = 1$, Euler donne $a^{\\varphi(n)} \\equiv 1$ : on peut réduire l’exposant modulo $\\varphi(n)$, puis finir à la main.',
              [
                `$\\text{pgcd}(${a}, ${n}) = 1$ et $\\varphi(${n}) = ${ph}$.`,
                `Réduire l’exposant : $${e} = ${Math.floor(e / ph)} \\times ${ph} + ${e % ph}$, donc $${a}^{${e}} = (${a}^{${ph}})^{${Math.floor(e / ph)}} \\times ${a}^{${e % ph}} \\equiv ${a}^{${e % ph}}$.`,
                ...expoLines(a, e % ph, n),
              ],
              String(r),
            )
          : steps(
              `$\\text{pgcd}(${a}, ${n}) \\neq 1$ : Euler ne s’applique pas, on fait l’exponentiation rapide (carrés successifs, on multiplie ceux des bits à 1).`,
              expoLines(a, e, n),
              String(r),
            ),
        true,
      )
    },
  },
  {
    id: 'ic-crt',
    subject: 'ic',
    chapter: 'arithmetique',
    title: 'Restes chinois',
    description: 'Résoudre x ≡ a mod m, x ≡ b mod n avec m et n premiers entre eux.',
    make: (rand) => {
      const pairs: [number, number][] = [[5, 7], [7, 9], [8, 9], [11, 13], [9, 10], [12, 25], [25, 31], [13, 17], [16, 21]]
      const [m, n] = pick(rand, pairs)
      const x = randInt(rand, 0, m * n - 1)
      const a = x % m
      const b = x % n
      const [, u, v] = egcd(m, n)
      return input(
        `Trouvez $x$ entre 0 et ${m * n - 1} tel que $x \\equiv ${a} \\pmod{${m}}$ et $x \\equiv ${b} \\pmod{${n}}$.`,
        [String(x)],
        steps(
          'Théorème chinois : avec Bézout $mu + nv = 1$, le nombre $x = a\\,nv + b\\,mu$ vérifie les deux congruences (car $nv \\equiv 1 \\pmod m$ et $mu \\equiv 1 \\pmod n$).',
          [
            `Euclide étendu : $${m} \\times (${u}) + ${n} \\times (${v}) = 1$.`,
            `$e_1 = ${n} \\times (${v}) = ${n * v}$ vaut 1 modulo ${m} et 0 modulo ${n} ; $e_2 = ${m} \\times (${u}) = ${m * u}$ vaut 0 modulo ${m} et 1 modulo ${n}.`,
            `$x \\equiv ${a} \\times ${paren(n * v)} + ${b} \\times ${paren(m * u)} = ${a * n * v + b * m * u}$.`,
            `Ramener entre 0 et ${m * n - 1} : $${a * n * v + b * m * u} \\equiv ${x} \\pmod{${m * n}}$.`,
            `Vérification : $${x} = ${Math.floor(x / m)} \\times ${m} + ${a}$ et $${x} = ${Math.floor(x / n)} \\times ${n} + ${b}$.`,
          ],
          String(x),
        ),
        true,
      )
    },
  },
  {
    id: 'ic-rsa-d',
    subject: 'ic',
    chapter: 'rsa',
    title: 'Clef privée RSA',
    description: 'Calculer d à partir de p, q et e.',
    make: (rand) => {
      const p = pick(rand, SMALL_PRIMES.filter((x) => x > 5))
      let q = pick(rand, SMALL_PRIMES.filter((x) => x > 5))
      while (q === p) q = pick(rand, SMALL_PRIMES.filter((x) => x > 5))
      const ph = (p - 1) * (q - 1)
      let e = pick(rand, [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37])
      while (gcd(e, ph) !== 1) e += 2
      const d = inverse(e, ph)
      return input(
        `RSA avec $p = ${p}$, $q = ${q}$ et $e = ${e}$. Quelle est la clef privée $d$ ?`,
        [String(d)],
        [
          '**Méthode.** La clef privée est l’inverse de $e$ **modulo $\\varphi(n)$** (et non modulo $n$) : $ed \\equiv 1 \\pmod{\\varphi(n)}$. On le calcule par Euclide étendu.',
          '',
          `1. $n = ${p} \\times ${q} = ${p * q}$ et $\\varphi(n) = (${p} - 1)(${q} - 1) = ${ph}$.`,
          `2. Euclide étendu sur $(${ph}, ${e})$ ; chaque ligne vérifie $r = ${ph}u + ${e}v$ :`,
          '',
          egcdTable(ph, e).rows,
          '',
          `3. La ligne du reste 1 donne $v = ${egcdTable(ph, e).v}$${egcdTable(ph, e).v < 0 ? `, ramené entre 0 et ${ph - 1} : $${egcdTable(ph, e).v} + ${ph} = ${d}$` : ''}.`,
          `4. Vérification : $${e} \\times ${d} = ${e * d} = ${Math.floor((e * d) / ph)} \\times ${ph} + 1$.`,
          '',
          `**Réponse : $d = ${d}$**`,
        ].join('\n'),
        true,
      )
    },
  },
  {
    id: 'ic-rsa-chiffre',
    subject: 'ic',
    chapter: 'rsa',
    title: 'Chiffrement RSA',
    description: 'Chiffrer un petit message avec une clef publique RSA.',
    make: (rand) => {
      const p = pick(rand, [11, 13, 17, 19, 23])
      let q = pick(rand, [29, 31, 37, 41, 43])
      if (q === p) q = 47
      const n = p * q
      const ph = (p - 1) * (q - 1)
      let e = pick(rand, [3, 5, 7, 11, 13, 17])
      while (gcd(e, ph) !== 1) e += 2
      const m = randInt(rand, 2, n - 1)
      const c = powMod(m, e, n)
      return input(
        `Clef publique RSA $(n, e) = (${n}, ${e})$. Chiffrez le message $m = ${m}$.`,
        [String(c)],
        steps(
          `Chiffrer, c’est calculer $c = m^e \\bmod n$ par exponentiation rapide, en réduisant modulo ${n} après chaque multiplication.`,
          [...expoLines(m, e, n), `Pour déchiffrer, le propriétaire utiliserait $d = ${inverse(e, ph)}$ : $${c}^{${inverse(e, ph)}} \\bmod ${n} = ${m}$.`],
          `$c = ${c}$`,
        ),
        true,
      )
    },
  },
  {
    id: 'ic-sbox',
    subject: 'ic',
    chapter: 'des',
    title: 'Boîte S1 du DES',
    description: 'Lire la sortie de S1 pour une entrée de 6 bits.',
    make: (rand) => {
      const x = randInt(rand, 0, 63)
      const b = bits(x, 6)
      const row = parseInt(b[0] + b[5], 2)
      const col = parseInt(b.slice(1, 5), 2)
      const out = S1[row][col]
      return input(
        `Quelle est la sortie de la boîte S1 du DES pour l’entrée \`${b}\` ? (en décimal)\n\n\`\`\`text\n 0: 14  4 13  1  2 15 11  8  3 10  6 12  5  9  0  7\n 1:  0 15  7  4 14  2 13  1 10  6 12 11  9  5  3  8\n 2:  4  1 14  8 13  6  2 11 15 12  9  7  3 10  5  0\n 3: 15 12  8  2  4  9  1  7  5 11  3 14 10  0  6 13\n\`\`\``,
        [String(out)],
        steps(
          'Pour une boîte S : la ligne est donnée par les deux bits extrêmes (1er et 6e), la colonne par les quatre bits du milieu.',
          [
            `Entrée \`${b}\` : bits extrêmes \`${b[0]}…${b[5]}\` → \`${b[0]}${b[5]}\` = ligne ${row}.`,
            `Bits du milieu \`${b.slice(1, 5)}\` = ${b.slice(1, 5).split('').map((c, i) => (c === '1' ? 8 >> i : 0)).filter(Boolean).join(' + ') || '0'} = colonne ${col}.`,
            `Lire la case (ligne ${row}, colonne ${col}) du tableau : ${out}, soit \`${bits(out, 4)}\` sur 4 bits.`,
          ],
          String(out),
        ),
        true,
      )
    },
  },
  {
    id: 'ic-parite',
    subject: 'ic',
    chapter: 'des',
    title: 'Parité d’un octet de clef DES',
    description: 'Corriger un octet de clef DES pour qu’il ait une parité impaire.',
    make: (rand) => {
      const byte = randInt(rand, 0, 255)
      const ones = bits(byte, 8).split('').filter((c) => c === '1').length
      const fixed = ones % 2 === 1 ? byte : byte ^ 1
      return input(
        `Un octet de clef DES vaut \`${hex2(byte)}\`. Donnez l’octet correct (parité impaire, bit de parité = dernier bit), en hexadécimal.`,
        [hex2(fixed), `0x${hex2(fixed)}`],
        steps(
          'Chaque octet de clef DES doit contenir un nombre **impair** de bits à 1 ; le dernier bit (bit de parité) sert à l’ajuster.',
          [
            `Hexadécimal vers binaire (chaque chiffre hexa = 4 bits) : \`${hex2(byte)[0]}\` = \`${bits(byte >> 4, 4)}\`, \`${hex2(byte)[1]}\` = \`${bits(byte & 15, 4)}\`, donc \`${bits(byte, 8)}\`.`,
            `Compter les 1 : ${ones}, nombre ${ones % 2 === 1 ? 'impair' : 'pair'}.`,
            ones % 2 === 1
              ? 'La parité est déjà impaire : on ne change rien.'
              : `Parité paire : on inverse le dernier bit → \`${bits(fixed, 8)}\` (${ones % 2 === 0 && byte & 1 ? ones - 1 : ones + 1} bits à 1).`,
            `Retour en hexadécimal : \`${bits(fixed >> 4, 4)}\` = ${hex2(fixed)[0]}, \`${bits(fixed & 15, 4)}\` = ${hex2(fixed)[1]}.`,
          ],
          hex2(fixed),
        ),
      )
    },
  },
  {
    id: 'ic-decalage-des',
    subject: 'ic',
    chapter: 'des',
    title: 'Décalages de la clef DES',
    description: 'Décalage cumulé des moitiés C et D à une étape donnée.',
    make: (rand) => {
      const step = randInt(rand, 1, 16)
      const total = DES_SHIFTS.slice(0, step).reduce((s, x) => s + x, 0)
      return input(
        `Diversification de la clef DES : de combien de crans au total les moitiés $C_0$ et $D_0$ ont-elles tourné à l’étape **${step}** ?`,
        [String(total)],
        steps(
          'À chaque étape, $C$ et $D$ tournent de 1 cran aux étapes 1, 2, 9 et 16, et de 2 crans aux autres. Le décalage cumulé est la somme des décalages des étapes 1 à $i$.',
          [
            `Décalages des étapes 1 à ${step} : ${DES_SHIFTS.slice(0, step).join(', ')}.`,
            `Somme : $${DES_SHIFTS.slice(0, step).join(' + ')} = ${total}$.`,
            ...(step === 16 ? ['Contrôle : après 16 étapes, 28 crans = un tour complet de chaque moitié de 28 bits.'] : []),
          ],
          String(total),
        ),
        true,
      )
    },
  },
  {
    id: 'ic-lfsr',
    subject: 'ic',
    chapter: 'flot',
    title: 'Suite d’un LFSR',
    description: 'Calculer les bits produits par un LFSR à partir de la graine et des coefficients.',
    make: (rand) => {
      const n = pick(rand, [3, 4, 4, 5])
      let seed: number[] = Array.from({ length: n }, () => (rand() < 0.5 ? 1 : 0))
      if (seed.every((b) => b === 0)) seed = [...seed.slice(0, -1), 1]
      const c: number[] = Array.from({ length: n }, () => (rand() < 0.5 ? 1 : 0))
      c[n - 1] = 1 // c_n = 1
      const k = [...seed]
      for (let i = 0; k.length < n + 6; i++) {
        let bit = 0
        for (let j = 0; j < n; j++) bit ^= c[n - 1 - j] & k[i + j] // c_{n-j} · k_{i+j}
        k.push(bit)
      }
      const next = k.slice(n, n + 6).join('')
      const terms = c.map((cj, idx) => (cj ? `k_{i+${n - 1 - idx}}` : '')).filter(Boolean)
      return input(
        `LFSR de longueur ${n}, graine $s = ${seed.join('')}$, coefficients $c_1 \\dots c_${n} = ${c.join('')}$, avec $k_{i+${n}} = \\sum_{j=0}^{${n - 1}} c_{${n}-j}\\, k_{i+j} \\bmod 2$. Donnez les **6 bits** qui suivent la graine.`,
        [next],
        steps(
          `Chaque nouveau bit est la somme modulo 2 (XOR) des bits précédents désignés par les coefficients à 1 ; on fait glisser la fenêtre de ${n} bits d’un cran à chaque fois.`,
          [
            `Récurrence : $k_{i+${n}} = ${terms.join(' + ')} \\bmod 2$.`,
            ...k.slice(n, n + 6).map((bit, i) => {
              const win = k.slice(i, i + n).join('')
              const used = c.map((cj, idx) => (cj ? k[i + n - 1 - idx] : null)).filter((v) => v !== null)
              return `$k_{${i + n}}$ : fenêtre \`${win}\`, bits retenus ${used.join(' ⊕ ')} = ${bit}.`
            }),
          ],
          `\`${next}\``,
        ),
      )
    },
  },
  {
    id: 'ic-entropie',
    subject: 'ic',
    chapter: 'information',
    title: 'Entropie d’une loi',
    description: 'Calculer l’entropie d’une variable aléatoire à probabilités dyadiques.',
    make: (rand) => {
      const laws = [
        [1 / 2, 1 / 2], [1 / 2, 1 / 4, 1 / 4], [1 / 2, 1 / 4, 1 / 8, 1 / 8], [1 / 4, 1 / 4, 1 / 4, 1 / 4],
        [1 / 8, 1 / 8, 1 / 4, 1 / 2], [1 / 2, 1 / 8, 1 / 8, 1 / 8, 1 / 8], [1 / 4, 1 / 4, 1 / 8, 1 / 8, 1 / 8, 1 / 8],
        [1 / 2, 1 / 4, 1 / 16, 1 / 16, 1 / 16, 1 / 16],
      ]
      const law = pick(rand, laws)
      const h = -law.reduce((s, p) => s + p * Math.log2(p), 0)
      const frac = (p: number) => `\\tfrac{1}{${Math.round(1 / p)}}`
      return input(
        `Une variable aléatoire prend ${law.length} valeurs de probabilités $${law.map(frac).join(', ')}$. Quelle est son entropie (en bits) ?`,
        [String(Math.round(h * 1000) / 1000)],
        steps(
          '$H = -\\sum p_i \\log_2 p_i = \\sum p_i \\log_2 (1/p_i)$ : chaque valeur contribue sa probabilité multipliée par son « nombre de bits » $\\log_2(1/p_i)$.',
          [
            `Nombres de bits : ${[...new Set(law)].map((p) => `$\\log_2 ${Math.round(1 / p)} = ${Math.round(-Math.log2(p))}$`).join(', ')}.`,
            `Somme pondérée : $${law.map((p) => `${frac(p)} \\times ${Math.round(-Math.log2(p))}`).join(' + ')} = ${Math.round(h * 1000) / 1000}$.`,
            `Contrôle : au plus $\\log_2 ${law.length} \\approx ${Math.round(Math.log2(law.length) * 1000) / 1000}$ (loi uniforme).`,
          ],
          `${Math.round(h * 1000) / 1000} bits`,
        ),
        true,
        0.002,
      )
    },
  },
  {
    id: 'ic-coincidence',
    subject: 'ic',
    chapter: 'vigenere',
    title: 'Indice de coïncidence',
    description: 'Calculer l’indice de coïncidence d’un mot court.',
    make: (rand) => {
      const word = pick(rand, ['AABB', 'ANANAS', 'BANANE', 'ESSENTIEL', 'ABRACADABRA', 'MISSISSIPPI', 'ELEVE', 'TETES', 'CRYPTO', 'ASSASSIN'])
      const counts = new Map<string, number>()
      for (const c of word) counts.set(c, (counts.get(c) ?? 0) + 1)
      const n = word.length
      const num = [...counts.values()].reduce((s, k) => s + k * (k - 1), 0)
      const ic = num / (n * (n - 1))
      return input(
        `Calculez l’indice de coïncidence de \`${word}\` (arrondi à 3 décimales).`,
        [String(Math.round(ic * 1000) / 1000)],
        steps(
          '$I_c$ = probabilité de tirer deux lettres identiques : nombre de paires identiques divisé par le nombre total de paires (tirages ordonnés sans remise).',
          [
            `Effectifs : ${[...counts.entries()].map(([c, k]) => `${c} = ${k}`).join(', ')} (total $n = ${n}$).`,
            `Paires identiques : ${[...counts.entries()].map(([, k]) => `${k} \\times ${k - 1}`).map((t) => `$${t}$`).join(' + ')} = ${num}.`,
            `Paires possibles : $${n} \\times ${n - 1} = ${n * (n - 1)}$.`,
            `$I_c = ${num}/${n * (n - 1)} \\approx ${Math.round(ic * 1000) / 1000}$.`,
          ],
          String(Math.round(ic * 1000) / 1000),
        ),
        true,
        0.002,
      )
    },
  },
  {
    id: 'ic-sha1-padding',
    subject: 'ic',
    chapter: 'hachage',
    title: 'Bourrage de SHA-1',
    description: 'Nombre de zéros ajoutés ou nombre de blocs après complétion.',
    make: (rand) => {
      const t = randInt(rand, 1, 1600)
      const z = mod(447 - t, 512)
      const blocks = (t + 1 + z + 64) / 512
      if (rand() < 0.5)
        return input(
          `Un message de **${t} bits** est complété pour SHA-1 ($m \\| 1 \\| 0^z \\| t$ sur 64 bits). Combien de zéros $z$ ajoute-t-on ?`,
          [String(z)],
          steps(
            'Le message complété $m \\| 1 \\| 0^z \\| t$ doit avoir une longueur multiple de 512 : $t + 1 + z + 64 \\equiv 0$, soit $z \\equiv 447 - t \\pmod{512}$ avec $0 \\le z < 512$.',
            [
              `$447 - ${t} = ${447 - t}$${447 - t < 0 ? `, ramené entre 0 et 511 en ajoutant ${Math.ceil(-(447 - t) / 512)} × 512 : ${z}` : ''}.`,
              `Contrôle : $${t} + 1 + ${z} + 64 = ${t + 1 + z + 64} = ${blocks} \\times 512$.`,
            ],
            String(z),
          ),
          true,
        )
      return input(
        `Un message de **${t} bits** est haché par SHA-1. Combien de blocs de 512 bits contient le message complété ?`,
        [String(blocks)],
        steps(
          'On ajoute un bit 1, $z$ zéros et la longueur sur 64 bits, de sorte que le total soit un multiple de 512 : $z \\equiv 447 - t \\pmod{512}$.',
          [
            `$z \\equiv 447 - ${t} \\equiv ${z}$.`,
            `Longueur complétée : $${t} + 1 + ${z} + 64 = ${t + 1 + z + 64}$ bits.`,
            `Nombre de blocs : $${t + 1 + z + 64} / 512 = ${blocks}$.`,
          ],
          String(blocks),
        ),
        true,
      )
    },
  },
  {
    id: 'ic-anniversaires',
    subject: 'ic',
    chapter: 'hachage',
    title: 'Attaque des anniversaires',
    description: 'Coût d’une recherche de collision selon la taille de l’empreinte.',
    make: (rand) => {
      const l = pick(rand, [64, 128, 160, 224, 256, 384, 512])
      return input(
        `Une fonction de hachage produit des empreintes de **${l} bits**. Environ combien d’empreintes faut-il calculer pour trouver une collision avec une chance sur deux ? Donnez l’exposant $x$ de $2^x$.`,
        [String(l / 2)],
        steps(
          'Paradoxe des anniversaires : parmi $N$ valeurs possibles, environ $\\sqrt N$ tirages suffisent pour qu’une collision ait une chance sur deux (le nombre de paires croît comme le carré du nombre de tirages).',
          [`Nombre d’empreintes possibles : $N = 2^{${l}}$.`, `$\\sqrt N = 2^{${l}/2} = 2^{${l / 2}}$.`, `C’est pourquoi une empreinte de ${l} bits n’offre que ${l / 2} bits de sécurité contre les collisions.`],
          `$x = ${l / 2}$`,
        ),
        true,
      )
    },
  },
]
