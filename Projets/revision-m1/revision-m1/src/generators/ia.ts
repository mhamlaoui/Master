/**
 * Générateurs d'exercices — Intelligence artificielle.
 * Score d'un perceptron, frontière, règle du perceptron, descente de gradient,
 * pertes, neurone sigmoïde, paramètres d'un réseau, k-NN, Naïve Bayes,
 * k-means, métriques de classification, softmax.
 */
import type { Generator, Question } from '@/lib/types'
import { pick, randInt } from '@/lib/random'
import { steps } from './explain'

/** Question numérique avec une tolérance (les calculs « à la main » sont arrondis) */
function num(q: string, value: number, explain: string, tolerance = 0.005): Question {
  const rounded = Math.round(value * 10000) / 10000
  return { id: '', subject: 'ia', chapter: '', level: 2, type: 'input', q, accept: [String(rounded)], numeric: true, tolerance, explain }
}

/** Affichage à la française : 0.25 -> 0,25 */
const fr = (x: number, digits = 4) => String(Math.round(x * 10 ** digits) / 10 ** digits).replace('.', '{,}')
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))
/** Petite valeur « propre » : multiple de 0,1 entre a et b */
const tenth = (rand: () => number, a: number, b: number) => randInt(rand, a, b) / 10
/** Écrit un produit w × x avec des parenthèses pour les négatifs */
const prod = (w: number, x: number) => `${w < 0 ? `(${fr(w)})` : fr(w)} \\times ${x < 0 ? `(${fr(x)})` : fr(x)}`

export const iaGenerators: Generator[] = [
  {
    id: 'ia-score',
    subject: 'ia',
    chapter: 'perceptron',
    title: 'Score et décision',
    description: 'Calculer z = w·x + b puis la sortie Heaviside d’un perceptron à 3 entrées.',
    make: (rand) => {
      const w = [tenth(rand, -20, 20), tenth(rand, -20, 20), tenth(rand, -20, 20)]
      const x = [randInt(rand, -2, 3), randInt(rand, -2, 3), randInt(rand, -2, 3)]
      const b = tenth(rand, -15, 15)
      const z = w.reduce((s, wi, i) => s + wi * x[i], b)
      const asked = pick(rand, ['z', 'y'] as const)
      const zStr = fr(z)
      const detail = `$z = ${w.map((wi, i) => prod(wi, x[i])).join(' + ')} + ${b < 0 ? `(${fr(b)})` : fr(b)} = ${zStr}$`
      const q = `Perceptron : $w = (${w.map((v) => fr(v)).join('\\,;\\,')})$, $b = ${fr(b)}$, entrée $x = (${x.join(', ')})$. ${asked === 'z' ? 'Que vaut le score $z$ ?' : 'Que vaut la sortie Heaviside $\\hat y$ (1 si $z \\ge 0$) ?'}`
      const y = z >= -1e-9 ? 1 : 0
      return num(q, asked === 'z' ? z : y, steps(
        'Le perceptron fait une somme pondérée des entrées (le score), puis compare ce score à 0.',
        [
          'Multiplier chaque entrée par son poids : ' + w.map((wi, i) => `$${prod(wi, x[i])} = ${fr(wi * x[i])}$`).join(', ') + '.',
          `Additionner ces produits et le biais : ${detail}.`,
          `Appliquer Heaviside : $z ${y ? '\\ge' : '<'} 0$ donc $\\hat y = ${y}$.`,
        ],
        asked === 'z' ? `$z = ${zStr}$` : `$\\hat y = ${y}$`,
      ), 0.001)
    },
  },
  {
    id: 'ia-sigmoide',
    subject: 'ia',
    chapter: 'perceptron',
    title: 'Valeur de la sigmoïde',
    description: 'Calculer σ(z) ou σ′(z) pour un score donné.',
    make: (rand) => {
      const z = tenth(rand, -40, 40)
      const s = sigmoid(z)
      if (rand() < 0.5) {
        return num(`Que vaut $\\sigma(${fr(z)})$ (à 0,01 près) ?`, s, steps(
          'Appliquer la définition $\\sigma(z) = \\dfrac{1}{1 + e^{-z}}$ en calculant d’abord l’exponentielle.',
          [
            `Changer le signe du score : $-z = ${fr(-z)}$.`,
            `Exponentielle : $e^{${fr(-z)}} \\approx ${fr(Math.exp(-z), 3)}$ (plus grand que 1 si $z < 0$, plus petit si $z > 0$).`,
            `Dénominateur : $1 + ${fr(Math.exp(-z), 3)} = ${fr(1 + Math.exp(-z), 3)}$.`,
            `Inverser : $1 / ${fr(1 + Math.exp(-z), 3)} \\approx ${fr(s)}$.`,
          ],
          `$\\sigma(${fr(z)}) \\approx ${fr(s, 2)}$`,
        ), 0.01)
      }
      return num(`Que vaut la dérivée $\\sigma'(${fr(z)})$ (à 0,01 près) ?`, s * (1 - s), steps(
        'La dérivée de la sigmoïde s’exprime avec la sigmoïde elle-même : $\\sigma\'(z) = \\sigma(z)\\,(1 - \\sigma(z))$.',
        [
          `Calculer $\\sigma(${fr(z)}) = 1/(1 + e^{${fr(-z)}}) \\approx ${fr(s)}$.`,
          `Calculer $1 - \\sigma(z) \\approx ${fr(1 - s)}$.`,
          `Multiplier : $${fr(s)} \\times ${fr(1 - s)} \\approx ${fr(s * (1 - s))}$.`,
          'Contrôle : la dérivée vaut au plus 0,25 (en $z = 0$) et tend vers 0 quand $|z|$ grandit.',
        ],
        `$\\sigma\'(${fr(z)}) \\approx ${fr(s * (1 - s), 2)}$`,
      ), 0.01)
    },
  },
  {
    id: 'ia-frontiere',
    subject: 'ia',
    chapter: 'perceptron',
    title: 'Frontière de décision',
    description: 'Pente, ordonnée à l’origine de la frontière, ou distance d’un point à celle-ci.',
    make: (rand) => {
      let w1 = randInt(rand, -5, 5)
      if (w1 === 0) w1 = 2
      let w2 = randInt(rand, -5, 5)
      if (w2 === 0) w2 = -1
      const b = randInt(rand, -8, 8)
      const kind = pick(rand, ['pente', 'ordonnee', 'distance'] as const)
      const base = `Perceptron à deux entrées : $w = (${w1}, ${w2})$, $b = ${b}$. `
      const eq = `$${w1}x_1 + ${w2}x_2 + ${b} = 0 \\iff x_2 = ${fr(-w1 / w2)}\\,x_1 + ${fr(-b / w2)}$`.replace(/\+ -/g, '- ')
      const isoler = steps(
        'La frontière est l’ensemble des points où le score s’annule : $w_1 x_1 + w_2 x_2 + b = 0$. On isole $x_2$.',
        [
          `Écrire l’équation : $${w1}x_1 + ${w2}x_2 + ${b} = 0$.`.replace(/\+ -/g, '- '),
          `Passer les autres termes de l’autre côté : $${w2}x_2 = ${-w1}x_1 + ${-b}$.`.replace(/\+ -/g, '- '),
          `Diviser par $w_2 = ${w2}$ : ${eq}.`,
          'Donc la pente vaut $a = -w_1/w_2$ et l’ordonnée à l’origine $c = -b/w_2$.',
        ],
        kind === 'pente' ? `$a = ${fr(-w1 / w2)}$` : `$c = ${fr(-b / w2)}$`,
      )
      if (kind === 'pente') return num(base + 'La frontière s’écrit $x_2 = a x_1 + c$. Que vaut $a$ ?', -w1 / w2, isoler, 0.01)
      if (kind === 'ordonnee') return num(base + 'La frontière s’écrit $x_2 = a x_1 + c$. Que vaut $c$ ?', -b / w2, isoler, 0.01)
      const p = [randInt(rand, -3, 4), randInt(rand, -3, 4)]
      const z = w1 * p[0] + w2 * p[1] + b
      const n = Math.hypot(w1, w2)
      return num(base + `Distance du point $(${p[0]}, ${p[1]})$ à la frontière (à 0,01 près) ?`, Math.abs(z) / n, steps(
        'La distance d’un point à la droite $w \\cdot x + b = 0$ vaut $|z| / \\lVert w \\rVert$, où $z$ est le score du point.',
        [
          `Score du point : $z = ${w1} \\times ${p[0]} + ${w2} \\times ${p[1]} + ${b} = ${z}$.`.replace(/\+ -/g, '- '),
          `Norme du vecteur des poids : $\\lVert w \\rVert = \\sqrt{${w1}^2 + ${w2}^2} = \\sqrt{${w1 * w1 + w2 * w2}} \\approx ${fr(n, 3)}$.`,
          `Diviser : $|${z}| / ${fr(n, 3)} \\approx ${fr(Math.abs(z) / n, 3)}$.`,
        ],
        `$d \\approx ${fr(Math.abs(z) / n, 2)}$`,
      ), 0.01)
    },
  },
  {
    id: 'ia-regle-perceptron',
    subject: 'ia',
    chapter: 'apprentissage',
    title: 'Règle du perceptron',
    description: 'Un pas de w ← w + α(y − ŷ)x sur un exemple.',
    make: (rand) => {
      const alpha = pick(rand, [0.1, 0.2, 0.5, 1])
      const w = [tenth(rand, -10, 10), tenth(rand, -10, 10)]
      const b = tenth(rand, -5, 5)
      const x = [randInt(rand, -2, 3), randInt(rand, -2, 3)]
      const z = w[0] * x[0] + w[1] * x[1] + b
      const yhat = z >= -1e-9 ? 1 : 0
      // On force une erreur la plupart du temps, sinon l'exercice est trivial
      const y = rand() < 0.85 ? 1 - yhat : yhat
      const e = y - yhat
      const target = pick(rand, ['w1', 'w2', 'b'] as const)
      const nw = [w[0] + alpha * e * x[0], w[1] + alpha * e * x[1]]
      const nb = b + alpha * e
      const value = target === 'w1' ? nw[0] : target === 'w2' ? nw[1] : nb
      const label = target === 'w1' ? 'w_1' : target === 'w2' ? 'w_2' : 'b'
      return num(
        `Règle du perceptron (Heaviside), $\\alpha = ${fr(alpha)}$, $w = (${fr(w[0])}\\,;\\,${fr(w[1])})$, $b = ${fr(b)}$, exemple $x = (${x.join(', ')})$ avec $y = ${y}$. Que vaut $${label}$ après la mise à jour ?`,
        value,
        steps(
          'Prédire avec les poids actuels, mesurer l’erreur $e = y - \\hat y$, puis corriger : $w_i \\leftarrow w_i + \\alpha\\,e\\,x_i$ et $b \\leftarrow b + \\alpha\\,e$.',
          [
            `Score : $z = ${prod(w[0], x[0])} + ${prod(w[1], x[1])} + ${b < 0 ? `(${fr(b)})` : fr(b)} = ${fr(z)}$, donc $\\hat y = ${yhat}$.`,
            `Erreur : $e = y - \\hat y = ${y} - ${yhat} = ${e}$.`,
            e === 0
              ? 'L’exemple est bien classé : $e = 0$, aucun poids ne bouge.'
              : `Correction : $w_1 = ${fr(w[0])} + ${fr(alpha)} \\times ${e} \\times ${x[0]} = ${fr(nw[0])}$, $w_2 = ${fr(w[1])} + ${fr(alpha)} \\times ${e} \\times ${x[1]} = ${fr(nw[1])}$, $b = ${fr(b)} + ${fr(alpha)} \\times ${e} = ${fr(nb)}$.`,
          ],
          `$${label} = ${fr(value)}$`,
        ),
        0.001,
      )
    },
  },
  {
    id: 'ia-gradient-1d',
    subject: 'ia',
    chapter: 'apprentissage',
    title: 'Descente de gradient 1D',
    description: 'Itérer w ← w − α J′(w) sur J(w) = (w − c)².',
    make: (rand) => {
      const c = randInt(rand, -5, 6)
      const alpha = pick(rand, [0.1, 0.2, 0.25, 0.3, 0.4])
      const w0 = randInt(rand, -4, 8)
      const n = randInt(rand, 1, 3)
      let w = w0
      const seq = [w0]
      for (let i = 0; i < n; i++) {
        w = w - alpha * 2 * (w - c)
        seq.push(w)
      }
      const askJ = rand() < 0.4
      const value = askJ ? (w - c) ** 2 : w
      return num(
        `$J(w) = (w ${c < 0 ? '+ ' + -c : '- ' + c})^2$, $\\alpha = ${fr(alpha)}$, $w_0 = ${w0}$. Que vaut ${askJ ? `$J(w_${n})$` : `$w_${n}$`} ?`,
        value,
        steps(
          'Dériver $J$, puis appliquer $n$ fois la mise à jour $w \\leftarrow w - \\alpha\\,J\'(w)$.',
          [
            `Dérivée : $J\'(w) = 2(w - ${c})$.`.replace('- -', '+ '),
            `Un pas s’écrit $w \\leftarrow w - ${fr(alpha)} \\times 2(w - ${c})$ : l’écart au minimum $w - ${c}$ est multiplié par $1 - 2\\alpha = ${fr(1 - 2 * alpha)}$.`.replace(/- -/g, '+ '),
            ...seq.slice(1).map((v, i) => `Pas ${i + 1} : $w_${i + 1} = ${fr(seq[i])} - ${fr(alpha)} \\times 2 \\times (${fr(seq[i] - c)}) = ${fr(v)}$.`),
            ...(askJ ? [`Coût : $J(w_${n}) = (${fr(w)} - ${c})^2 = ${fr(value)}$.`.replace('- -', '+ ')] : []),
          ],
          askJ ? `$J(w_${n}) = ${fr(value)}$` : `$w_${n} = ${fr(value)}$`,
        ),
        0.002,
      )
    },
  },
  {
    id: 'ia-perte',
    subject: 'ia',
    chapter: 'apprentissage',
    title: 'Pertes',
    description: 'Erreur quadratique ou entropie croisée sur un exemple.',
    make: (rand) => {
      const y = randInt(rand, 0, 1)
      const yh = randInt(rand, 1, 9) / 10
      if (rand() < 0.5) {
        const v = -Math.log(y === 1 ? yh : 1 - yh)
        return num(`Entropie croisée pour $y = ${y}$ et $\\hat y = ${fr(yh)}$ (à 0,001 près) ?`, v, steps(
          'Entropie croisée binaire : $L = -[\\,y \\ln \\hat y + (1 - y) \\ln(1 - \\hat y)\\,]$.',
          [
            y === 1
              ? 'Avec $y = 1$, le second terme est multiplié par $1 - y = 0$ : il reste $L = -\\ln \\hat y$.'
              : 'Avec $y = 0$, le premier terme est multiplié par $y = 0$ : il reste $L = -\\ln(1 - \\hat y)$.',
            `Probabilité donnée à la bonne réponse : $${y === 1 ? fr(yh) : `1 - ${fr(yh)} = ${fr(1 - yh)}`}$.`,
            `$L = -\\ln(${y === 1 ? fr(yh) : fr(1 - yh)}) \\approx ${fr(v)}$ (plus cette probabilité est faible, plus la perte est grande).`,
          ],
          `$L \\approx ${fr(v, 3)}$`,
        ), 0.002)
      }
      const v = 0.5 * (yh - y) ** 2
      return num(`Erreur quadratique $\\tfrac12(\\hat y - y)^2$ pour $y = ${y}$ et $\\hat y = ${fr(yh)}$ ?`, v, steps(
        'Calculer l’écart entre prédiction et vérité, l’élever au carré, puis prendre la moitié.',
        [
          `Écart : $\\hat y - y = ${fr(yh)} - ${y} = ${fr(yh - y)}$.`,
          `Carré : $(${fr(yh - y)})^2 = ${fr((yh - y) ** 2)}$.`,
          `Moitié : $${fr((yh - y) ** 2)} / 2 = ${fr(v)}$.`,
        ],
        `$L = ${fr(v)}$`,
      ), 0.0005)
    },
  },
  {
    id: 'ia-neurone-sigmoide',
    subject: 'ia',
    chapter: 'regression',
    title: 'Un pas sur un neurone sigmoïde',
    description: 'Sigmoïde et entropie croisée : ŷ, gradient (ŷ − y)x et mise à jour.',
    make: (rand) => {
      const w = [tenth(rand, -6, 6), tenth(rand, -6, 6)]
      const b = tenth(rand, -3, 3)
      const x = [randInt(rand, -2, 2), randInt(rand, -2, 2)]
      const y = randInt(rand, 0, 1)
      const alpha = pick(rand, [0.1, 0.5, 1])
      const z = w[0] * x[0] + w[1] * x[1] + b
      const yh = sigmoid(z)
      const target = pick(rand, ['yhat', 'grad', 'w1'] as const)
      const base = `Neurone sigmoïde, entropie croisée : $w = (${fr(w[0])}\\,;\\,${fr(w[1])})$, $b = ${fr(b)}$, $x = (${x.join(', ')})$, $y = ${y}$, $\\alpha = ${fr(alpha)}$. `
      const g = (yh - y) * x[0]
      const explain = steps(
        'Passe avant (score puis sigmoïde), gradient de l’entropie croisée $\\partial L/\\partial w_1 = (\\hat y - y)\\,x_1$, puis un pas de descente.',
        [
          `Score : $z = ${prod(w[0], x[0])} + ${prod(w[1], x[1])} + ${b < 0 ? `(${fr(b)})` : fr(b)} = ${fr(z)}$.`,
          `Sortie : $\\hat y = \\sigma(${fr(z)}) = 1/(1 + e^{${fr(-z)}}) \\approx ${fr(yh)}$.`,
          `Erreur : $\\hat y - y \\approx ${fr(yh)} - ${y} = ${fr(yh - y)}$ (sigmoïde + entropie croisée : la dérivée se simplifie en cet écart).`,
          `Gradient : $\\partial L/\\partial w_1 = ${fr(yh - y)} \\times ${x[0]} \\approx ${fr(g)}$.`,
          `Mise à jour : $w_1 \\leftarrow ${fr(w[0])} - ${fr(alpha)} \\times (${fr(g)}) \\approx ${fr(w[0] - alpha * g)}$.`,
        ],
      )
      if (target === 'yhat') return num(base + 'Que vaut $\\hat y$ (à 0,01 près) ?', yh, explain, 0.01)
      if (target === 'grad') return num(base + 'Que vaut $\\partial L/\\partial w_1$ (à 0,01 près) ?', (yh - y) * x[0], explain, 0.01)
      return num(base + 'Que vaut $w_1$ après un pas (à 0,01 près) ?', w[0] - alpha * (yh - y) * x[0], explain, 0.01)
    },
  },
  {
    id: 'ia-parametres',
    subject: 'ia',
    chapter: 'couche-cachee',
    title: 'Paramètres d’un réseau',
    description: 'Compter poids et biais d’un réseau dense.',
    make: (rand) => {
      const layers = [pick(rand, [2, 3, 4, 10, 16, 784]), pick(rand, [2, 4, 8, 16, 20, 32, 100, 128])]
      if (rand() < 0.6) layers.push(pick(rand, [2, 4, 5, 8, 10, 64]))
      layers.push(pick(rand, [1, 2, 3, 10]))
      let total = 0
      const parts: string[] = []
      for (let i = 1; i < layers.length; i++) {
        const p = layers[i] * layers[i - 1] + layers[i]
        total += p
        parts.push(`${layers[i - 1]} \\times ${layers[i]} + ${layers[i]} = ${p}`)
      }
      return num(`Combien de paramètres (poids et biais) pour le réseau dense ${layers.join(' → ')} ?`, total, steps(
        'Une couche dense de $m$ entrées vers $n$ neurones a $m \\times n$ poids (une connexion par paire) et $n$ biais (un par neurone).',
        [
          ...parts.map((p, i) => `Couche ${i + 1} (${layers[i]} → ${layers[i + 1]}) : $${p}$.`),
          `Additionner les couches : ${total}.`,
        ],
        `${total} paramètres`,
      ), 0)
    },
  },
  {
    id: 'ia-knn',
    subject: 'ia',
    chapter: 'knn',
    title: 'Vote des k plus proches voisins',
    description: 'Calculer les distances et la classe prédite par k-NN.',
    make: (rand) => {
      const pts = Array.from({ length: 6 }, (_, i) => ({ x: randInt(rand, 0, 9), y: randInt(rand, 0, 9), c: i % 2 === 0 ? 'A' : 'B' }))
      const q = { x: randInt(rand, 0, 9), y: randInt(rand, 0, 9) }
      const d = pts.map((p) => ({ ...p, d: Math.hypot(p.x - q.x, p.y - q.y) }))
      const sorted = [...d].sort((a, b) => a.d - b.d)
      const k = pick(rand, [1, 3, 5])
      // Évite les égalités de distance à la frontière du k-ième voisin
      if (k < 6 && Math.abs(sorted[k - 1].d - sorted[k].d) < 1e-9) {
        return num(`Distance euclidienne entre $(${q.x}, ${q.y})$ et $(${pts[0].x}, ${pts[0].y})$ (à 0,01 près) ?`, d[0].d, steps(
          'Distance euclidienne : racine de la somme des carrés des écarts coordonnée par coordonnée (Pythagore).',
          [
            `Écarts : $${q.x} - ${pts[0].x} = ${q.x - pts[0].x}$ et $${q.y} - ${pts[0].y} = ${q.y - pts[0].y}$.`,
            `Carrés : $${(q.x - pts[0].x) ** 2}$ et $${(q.y - pts[0].y) ** 2}$, somme $${(q.x - pts[0].x) ** 2 + (q.y - pts[0].y) ** 2}$.`,
            `Racine : $\\sqrt{${(q.x - pts[0].x) ** 2 + (q.y - pts[0].y) ** 2}} \\approx ${fr(d[0].d, 3)}$.`,
          ],
          `$d \\approx ${fr(d[0].d, 2)}$`,
        ), 0.01)
      }
      const votes = sorted.slice(0, k)
      const nA = votes.filter((v) => v.c === 'A').length
      const winner = nA > k - nA ? 'A' : 'B'
      return {
        id: '', subject: 'ia', chapter: '', level: 2, type: 'mcq',
        q: `Jeu d’entraînement : ${pts.map((p) => `$(${p.x}, ${p.y})$ ${p.c}`).join(', ')}. Quelle classe k-NN prédit-il pour $(${q.x}, ${q.y})$ avec $k = ${k}$ ?`,
        choices: ['A', 'B'],
        answer: [winner === 'A' ? 0 : 1],
        ordered: true,
        explain: steps(
          'Calculer la distance du point à chaque exemple, garder les $k$ plus proches, et prendre leur classe majoritaire.',
          [
            'Distances : ' + d.map((p) => `$(${p.x}, ${p.y})$ → $\\sqrt{${(p.x - q.x) ** 2} + ${(p.y - q.y) ** 2}} \\approx ${fr(p.d, 2)}$ (${p.c})`).join(' ; ') + '.',
            `Tri croissant : ${sorted.map((s) => `${fr(s.d, 2)} (${s.c})`).join(', ')}.`,
            `Les ${k} plus proche${k > 1 ? 's' : ''} : ${votes.map((v) => v.c).join(', ')}, soit ${nA} A et ${k - nA} B.`,
          ],
          winner,
        ),
      }
    },
  },
  {
    id: 'ia-minmax',
    subject: 'ia',
    chapter: 'knn',
    title: 'Normalisation',
    description: 'Normalisation min-max ou centrée réduite d’une valeur.',
    make: (rand) => {
      const min = randInt(rand, 0, 50) * 10
      const max = min + randInt(rand, 2, 40) * 10
      const x = randInt(rand, min, max)
      if (rand() < 0.5) {
        return num(`Normalisation min-max avec $\\min = ${min}$ et $\\max = ${max}$ : que devient $x = ${x}$ (à 0,001 près) ?`, (x - min) / (max - min), steps(
          'La normalisation min-max ramène l’intervalle $[\\min, \\max]$ sur $[0, 1]$ : $x\' = (x - \\min)/(\\max - \\min)$.',
          [
            `Décaler pour que le minimum vaille 0 : $${x} - ${min} = ${x - min}$.`,
            `Largeur de l’intervalle : $${max} - ${min} = ${max - min}$.`,
            `Diviser : $${x - min} / ${max - min} \\approx ${fr((x - min) / (max - min), 3)}$ (toujours entre 0 et 1).`,
          ],
          `$x\' \\approx ${fr((x - min) / (max - min), 3)}$`,
        ), 0.001)
      }
      const mu = randInt(rand, 10, 100)
      const sigma = randInt(rand, 2, 20)
      const v = randInt(rand, mu - 3 * sigma, mu + 3 * sigma)
      return num(`Standardisation avec $\\mu = ${mu}$ et $\\sigma = ${sigma}$ : que devient $x = ${v}$ (à 0,001 près) ?`, (v - mu) / sigma, steps(
        'La standardisation (centrée réduite) exprime $x$ en nombre d’écarts-types par rapport à la moyenne : $z = (x - \\mu)/\\sigma$.',
        [
          `Centrer : $${v} - ${mu} = ${v - mu}$.`,
          `Réduire : $${v - mu} / ${sigma} \\approx ${fr((v - mu) / sigma, 3)}$.`,
          `Lecture : $x$ est ${v >= mu ? 'au-dessus' : 'en dessous'} de la moyenne de ${fr(Math.abs(v - mu) / sigma, 2)} écart${Math.abs(v - mu) / sigma >= 2 ? 's' : ''}-type${Math.abs(v - mu) / sigma >= 2 ? 's' : ''}.`,
        ],
        `$z \\approx ${fr((v - mu) / sigma, 3)}$`,
      ), 0.001)
    },
  },
  {
    id: 'ia-bayes',
    subject: 'ia',
    chapter: 'bayes',
    title: 'Naïve Bayes',
    description: 'Scores bruts et probabilité normalisée à partir de comptages.',
    make: (rand) => {
      const nA = randInt(rand, 3, 10)
      const nB = randInt(rand, 3, 10)
      // comptages de deux caractéristiques dans chaque classe
      const a1 = randInt(rand, 1, nA), a2 = randInt(rand, 1, nA)
      const b1 = randInt(rand, 1, nB), b2 = randInt(rand, 1, nB)
      const m = nA + nB
      const sA = (nA / m) * (a1 / nA) * (a2 / nA)
      const sB = (nB / m) * (b1 / nB) * (b2 / nB)
      const p = sA / (sA + sB)
      return num(
        `Historique : ${nA} exemples de classe A (dont ${a1} avec $x_1$ et ${a2} avec $x_2$) et ${nB} de classe B (dont ${b1} avec $x_1$ et ${b2} avec $x_2$). Par Naïve Bayes, que vaut $P(A \\mid x_1, x_2)$ normalisée (à 0,01 près) ?`,
        p,
        steps(
          'Score de chaque classe : $P(c) \\times P(x_1 \\mid c) \\times P(x_2 \\mid c)$ (hypothèse naïve : les caractéristiques sont indépendantes sachant la classe), puis on normalise.',
          [
            `A priori : $P(A) = ${nA}/${m}$ et $P(B) = ${nB}/${m}$.`,
            `Vraisemblances dans A : $P(x_1 \\mid A) = ${a1}/${nA}$, $P(x_2 \\mid A) = ${a2}/${nA}$ ; dans B : $${b1}/${nB}$ et $${b2}/${nB}$.`,
            `Scores : $S_A = \\frac{${nA}}{${m}} \\times \\frac{${a1}}{${nA}} \\times \\frac{${a2}}{${nA}} \\approx ${fr(sA)}$ et $S_B = \\frac{${nB}}{${m}} \\times \\frac{${b1}}{${nB}} \\times \\frac{${b2}}{${nB}} \\approx ${fr(sB)}$.`,
            `Normaliser (les deux probabilités doivent faire 1) : $P(A \\mid x_1, x_2) = S_A / (S_A + S_B) \\approx ${fr(sA)} / ${fr(sA + sB)}$.`,
          ],
          `$\\approx ${fr(p, 2)}$`,
        ),
        0.01,
      )
    },
  },
  {
    id: 'ia-laplace',
    subject: 'ia',
    chapter: 'bayes',
    title: 'Lissage de Laplace',
    description: 'Vraisemblance d’un mot avec le lissage de Laplace.',
    make: (rand) => {
      const total = randInt(rand, 4, 30)
      const count = randInt(rand, 0, Math.min(5, total))
      const V = randInt(rand, 3, 12)
      const v = (count + 1) / (total + V)
      return num(`Une classe contient ${total} mots au total, dont ${count} occurrence${count > 1 ? 's' : ''} du mot $w$ ; vocabulaire $|V| = ${V}$. Que vaut $P(w \\mid c)$ avec le lissage de Laplace (à 0,001 près) ?`, v, steps(
          'Lissage de Laplace : on fait comme si chaque mot du vocabulaire avait été vu une fois de plus, d’où $P(w \\mid c) = \\dfrac{\\text{compte}(w, c) + 1}{\\text{total}(c) + |V|}$.',
          [
            `Numérateur : le compte du mot plus 1, soit $${count} + 1 = ${count + 1}$${count === 0 ? ' (sans lissage, la probabilité serait nulle et annulerait tout le score de la classe)' : ''}.`,
            `Dénominateur : le nombre total de mots de la classe plus la taille du vocabulaire (on a ajouté une occurrence pour chacun des ${V} mots), soit $${total} + ${V} = ${total + V}$.`,
            `Diviser : $${count + 1}/${total + V} \\approx ${fr(v, 3)}$.`,
          ],
          `$P(w \\mid c) \\approx ${fr(v, 3)}$`,
        ), 0.001)
    },
  },
  {
    id: 'ia-kmeans',
    subject: 'ia',
    chapter: 'kmeans',
    title: 'Itération de k-means',
    description: 'Affecter des points à deux centroïdes puis recalculer un barycentre.',
    make: (rand) => {
      const pts = Array.from({ length: 5 }, () => [randInt(rand, 0, 10), randInt(rand, 0, 10)])
      const mu = [pts[0], pts[1]]
      const d2 = (p: number[], c: number[]) => (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2
      const groups: number[][][] = [[], []]
      for (const p of pts) groups[d2(p, mu[0]) <= d2(p, mu[1]) ? 0 : 1].push(p)
      const j = groups[1].length > 0 && rand() < 0.5 ? 1 : 0
      const g = groups[j]
      const coord = randInt(rand, 0, 1)
      const value = g.reduce((s, p) => s + p[coord], 0) / g.length
      return num(
        `k-means, $K = 2$, points ${pts.map((p) => `$(${p[0]}, ${p[1]})$`).join(', ')} ; centroïdes initiaux $\\mu_1 = (${mu[0].join(', ')})$ et $\\mu_2 = (${mu[1].join(', ')})$ (en cas d’égalité, $\\mu_1$). Après la première affectation et mise à jour, que vaut ${coord === 0 ? 'l’abscisse' : 'l’ordonnée'} de $\\mu_${j + 1}$ (à 0,01 près) ?`,
        value,
        steps(
          'Une itération de k-means : affecter chaque point au centroïde le plus proche, puis remplacer chaque centroïde par la moyenne de ses points.',
          [
            'Distances au carré (pas besoin de la racine pour comparer) : ' + pts.map((p) => `$(${p.join(', ')})$ : ${d2(p, mu[0])} et ${d2(p, mu[1])} → $C_${d2(p, mu[0]) <= d2(p, mu[1]) ? 1 : 2}$`).join(' ; ') + '.',
            `Groupes : $C_1 = \\{${groups[0].map((p) => `(${p.join(',')})`).join(', ')}\\}$, $C_2 = \\{${groups[1].map((p) => `(${p.join(',')})`).join(', ')}\\}$.`,
            `${coord === 0 ? 'Abscisse' : 'Ordonnée'} moyenne de $C_${j + 1}$ : $(${g.map((p) => p[coord]).join(' + ')}) / ${g.length} = ${fr(value, 3)}$.`,
          ],
          fr(value, 2),
        ),
        0.01,
      )
    },
  },
  {
    id: 'ia-metriques',
    subject: 'ia',
    chapter: 'reseaux',
    title: 'Métriques de classification',
    description: 'Accuracy, précision, rappel ou F1 à partir d’une matrice de confusion.',
    make: (rand) => {
      const TP = randInt(rand, 5, 60), FP = randInt(rand, 1, 30), FN = randInt(rand, 1, 30), TN = randInt(rand, 5, 80)
      const P = TP / (TP + FP), R = TP / (TP + FN)
      const kind = pick(rand, ['accuracy', 'précision', 'rappel', 'F1'] as const)
      const value = kind === 'accuracy' ? (TP + TN) / (TP + TN + FP + FN) : kind === 'précision' ? P : kind === 'rappel' ? R : (2 * P * R) / (P + R)
      return num(
        `Matrice de confusion : $TP = ${TP}$, $FP = ${FP}$, $FN = ${FN}$, $TN = ${TN}$. Que vaut ${kind === 'F1' ? 'le F1-score' : `${kind === 'accuracy' ? 'l’accuracy' : `le ${kind}`.replace('le précision', 'la précision')}`} (entre 0 et 1, à 0,01 près) ?`,
        value,
        steps(
          'Chaque métrique est un rapport de cases de la matrice de confusion.',
          [
            `Accuracy (bonnes réponses / total) : $(${TP} + ${TN}) / ${TP + TN + FP + FN} \\approx ${fr((TP + TN) / (TP + TN + FP + FN), 3)}$.`,
            `Précision (parmi les prédits positifs, les vrais) : $TP/(TP + FP) = ${TP}/${TP + FP} \\approx ${fr(P, 3)}$.`,
            `Rappel (parmi les vrais positifs, ceux trouvés) : $TP/(TP + FN) = ${TP}/${TP + FN} \\approx ${fr(R, 3)}$.`,
            `F1 (moyenne harmonique) : $2PR/(P + R) = 2 \\times ${fr(P, 3)} \\times ${fr(R, 3)} / ${fr(P + R, 3)} \\approx ${fr((2 * P * R) / (P + R), 3)}$.`,
          ],
          `${kind} $\\approx ${fr(value, 2)}$`,
        ),
        0.01,
      )
    },
  },
  {
    id: 'ia-softmax',
    subject: 'ia',
    chapter: 'reseaux',
    title: 'Softmax',
    description: 'Probabilité d’une classe en sortie softmax.',
    make: (rand) => {
      const z = [randInt(rand, -2, 3), randInt(rand, -2, 3), randInt(rand, -2, 3)]
      const e = z.map((v) => Math.exp(v))
      const s = e.reduce((a, b) => a + b, 0)
      const i = randInt(rand, 0, 2)
      return num(`Sortie softmax pour $z = (${z.join(', ')})$ : quelle est la probabilité de la classe ${i + 1} (à 0,01 près) ?`, e[i] / s, steps(
        'Softmax : exponentielle de chaque score, puis division par la somme des exponentielles (les probabilités sont positives et font 1 au total).',
        [
          `Exponentielles : ${z.map((v, k) => `$e^{${v}} \\approx ${fr(e[k], 3)}$`).join(', ')}.`,
          `Somme : $${e.map((v) => fr(v, 3)).join(' + ')} \\approx ${fr(s, 3)}$.`,
          `Classe ${i + 1} : $${fr(e[i], 3)} / ${fr(s, 3)} \\approx ${fr(e[i] / s, 3)}$.`,
        ],
        `$p_${i + 1} \\approx ${fr(e[i] / s, 2)}$`,
      ), 0.01)
    },
  },
  {
    id: 'ia-entropie',
    subject: 'ia',
    chapter: 'arbres',
    title: 'Entropie d’un nœud',
    description: 'Calculer H(S) pour un nœud de deux ou trois classes.',
    make: (rand) => {
      // Effectifs par classe (2 ou 3 classes), au moins un exemple par classe
      const counts = Array.from({ length: pick(rand, [2, 2, 3]) }, () => randInt(rand, 1, 9))
      const n = counts.reduce((s, c) => s + c, 0)
      const h = -counts.reduce((s, c) => s + (c / n) * Math.log2(c / n), 0)
      const terms = counts.map((c) => `\\tfrac{${c}}{${n}}\\log_2\\tfrac{${c}}{${n}}`).join(' - ')
      return num(
        `Un nœud contient ${counts.map((c, i) => `${c} exemples de la classe ${i + 1}`).join(', ')}. Que vaut son entropie $H(S)$ en bits (à 0,01 près) ?`,
        h,
        steps(
          'Entropie d’un nœud : $H(S) = -\\sum_k p_k \\log_2 p_k$, où $p_k$ est la proportion de la classe $k$.',
          [
            `Effectif total : $${counts.join(' + ')} = ${n}$.`,
            `Proportions : ${counts.map((c, k) => `$p_${k + 1} = ${c}/${n} \\approx ${fr(c / n, 3)}$`).join(', ')}.`,
            `Termes : ${counts.map((c) => `$-${fr(c / n, 3)} \\times \\log_2 ${fr(c / n, 3)} \\approx ${fr(-(c / n) * Math.log2(c / n), 3)}$`).join(' ; ')}.`,
            `Somme : $H(S) = -${terms} \\approx ${fr(h, 3)}$ bit (maximum $\\log_2 ${counts.length} \\approx ${fr(Math.log2(counts.length), 3)}$ si les classes sont équilibrées).`,
          ],
          `$H(S) \\approx ${fr(h, 2)}$`,
        ),
        0.01,
      )
    },
  },
  {
    id: 'ia-gain',
    subject: 'ia',
    chapter: 'arbres',
    title: 'Gain d’information',
    description: 'Calculer le gain d’un attribut binaire qui partage un nœud à deux classes.',
    make: (rand) => {
      // Branche gauche (a+, a-) et branche droite (b+, b-), classes « oui » / « non »
      const a = [randInt(rand, 0, 6), randInt(rand, 0, 6)]
      const b = [randInt(rand, 0, 6), randInt(rand, 0, 6)]
      if (a[0] + a[1] === 0) a[0] = 1
      if (b[0] + b[1] === 0) b[1] = 1
      if (a[0] + b[0] === 0) a[0] += 1
      if (a[1] + b[1] === 0) b[1] += 1
      const H = (p: number, q: number) => {
        const t = p + q
        return [p, q].reduce((s, c) => (c === 0 ? s : s - (c / t) * Math.log2(c / t)), 0)
      }
      const n = a[0] + a[1] + b[0] + b[1]
      const hs = H(a[0] + b[0], a[1] + b[1])
      const ha = H(a[0], a[1])
      const hb = H(b[0], b[1])
      const g = hs - ((a[0] + a[1]) / n) * ha - ((b[0] + b[1]) / n) * hb
      return num(
        `Nœud de ${a[0] + b[0]} « oui » et ${a[1] + b[1]} « non ». L’attribut $A$ le partage en $A = 0$ : ${a[0]} oui / ${a[1]} non, et $A = 1$ : ${b[0]} oui / ${b[1]} non. Gain d’information (à 0,01 près) ?`,
        g,
        steps(
          'Gain = entropie avant le découpage − moyenne des entropies après, pondérée par la taille de chaque branche.',
          [
            `Avant : ${a[0] + b[0]} oui et ${a[1] + b[1]} non sur ${n}, $H(S) \\approx ${fr(hs, 3)}$.`,
            `Branche $A = 0$ (${a[0] + a[1]} exemples : ${a[0]} oui, ${a[1]} non) : $H(S_0) \\approx ${fr(ha, 3)}$${ha === 0 ? ' (branche pure)' : ''}.`,
            `Branche $A = 1$ (${b[0] + b[1]} exemples : ${b[0]} oui, ${b[1]} non) : $H(S_1) \\approx ${fr(hb, 3)}$${hb === 0 ? ' (branche pure)' : ''}.`,
            `Moyenne pondérée : $\\tfrac{${a[0] + a[1]}}{${n}} \\times ${fr(ha, 3)} + \\tfrac{${b[0] + b[1]}}{${n}} \\times ${fr(hb, 3)} \\approx ${fr(hs - g, 3)}$.`,
            `Gain : $${fr(hs, 3)} - ${fr(hs - g, 3)} \\approx ${fr(g, 3)}$.`,
          ],
          `$GI \\approx ${fr(g, 2)}$`,
        ),
        0.01,
      )
    },
  },
]
