/**
 * Outils partagés par render-diagrams.mjs (rendu) et build-content.mjs (intégration).
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
export const CONTENT_DIR = path.join(ROOT, 'content')
export const DIAGRAM_DIR = path.join(CONTENT_DIR, '_diagrams')

/** Un bloc ```mermaid … ``` : son code complet et sa légende (« %% … » en première ligne) */
const MERMAID_RE = /^```mermaid[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm

export function extractMermaidBlocks(markdown) {
  return [...markdown.matchAll(MERMAID_RE)].map((m) => {
    const code = m[1].trim()
    const first = code.split('\n')[0]
    const caption = first.startsWith('%%') ? first.replace(/^%%\s*/, '').trim() : ''
    return { raw: m[0], code, caption }
  })
}

/** Empreinte stable du code d'un schéma (le nom du fichier SVG) */
export const diagramHash = (code) => crypto.createHash('sha1').update(code.trim()).digest('hex').slice(0, 12)

/**
 * Remplace chaque bloc Mermaid par un bloc ```figure contenant le SVG pré-rendu.
 * Les blocs ```svg (dessins faits à la main) deviennent aussi des ```figure.
 * Renvoie le texte transformé, et la liste des schémas sans SVG (à rendre).
 */
export function inlineDiagrams(markdown) {
  const missing = []
  let out = markdown.replace(MERMAID_RE, (raw, body) => {
    const code = body.trim()
    const hash = diagramHash(code)
    const file = path.join(DIAGRAM_DIR, `${hash}.svg`)
    if (!fs.existsSync(file)) {
      missing.push(code.split('\n').slice(0, 2).join(' / '))
      return raw
    }
    const first = code.split('\n')[0]
    const caption = first.startsWith('%%') ? first.replace(/^%%\s*/, '').trim() : ''
    return figure(fs.readFileSync(file, 'utf8').trim(), caption)
  })
  // Machines à registres décrites sommet par sommet
  out = out.replace(/^```regmachine[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm, (_, body) => {
    const first = body.trim().split('\n')[0]
    const caption = first.startsWith('%%') ? first.replace(/^%%\s*/, '').trim() : ''
    try {
      return figure(renderRegMachine(body, diagramHash(body)), caption)
    } catch (e) {
      missing.push(`machine à registres : ${e.message}`)
      return ''
    }
  })
  // Automates et machines de Turing
  out = out.replace(/^```automaton[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm, (_, body) => {
    const first = body.trim().split('\n')[0]
    const caption = first.startsWith('%%') ? first.replace(/^%%\s*/, '').trim() : ''
    try {
      return figure(renderAutomaton(body, diagramHash(body)), caption)
    } catch (e) {
      missing.push(`automate : ${e.message}`)
      return ''
    }
  })
  // Tableaux de lettres
  out = out.replace(/^```grid[ \t]*\n([\s\S]*?)\n```[ \t]*$/gm, (_, body) => {
    const first = body.trim().split('\n')[0]
    const caption = first.startsWith('%%') ? first.replace(/^%%\s*/, '').trim() : ''
    try {
      return figure(renderGrid(body, diagramHash(body)), caption)
    } catch (e) {
      missing.push(`tableau : ${e.message}`)
      return ''
    }
  })
  // Dessins SVG écrits directement dans la leçon : ```svg Légende éventuelle
  out = out.replace(/^```svg[ \t]*([^\n]*)\n([\s\S]*?)\n```[ \t]*$/gm, (_, caption, svg) => figure(svg.trim(), caption.trim()))
  return { text: out, missing }
}

/** Le SVG tient sur une seule ligne pour ne pas casser le bloc de code Markdown */
const figure = (svg, caption) =>
  '```figure\n' + svg.replace(/\n\s*/g, ' ') + (caption ? `\n<figcaption>${caption}</figcaption>` : '') + '\n```'

/* ========================================================================= */
/* Machines à registres : bloc ```regmachine dessiné « comme au tableau »     */
/* ========================================================================= */
/*
 * Une ligne par sommet, placé sur une grille (colonne, ligne) :
 *
 *   ```regmachine
 *   %% Légende éventuelle
 *   debut -> a          @ 0,0
 *   a: R2- -> b | 0 -> fin   @ 0,1     (R− : arc normal, puis arc 0)
 *   b: R3+ -> a         @ 0,2          (R+ : un seul arc)
 *   fin                 @ 1,1
 *   note "(**)"         @ -1,2         (texte libre, pour annoter une boucle)
 *   ```
 *
 * Tracé : arc vers le bas dans une colonne, retour de boucle par la gauche,
 * arc 0 (ou tout autre arc) en ligne droite, étiqueté « 0 ».
 */
const COL_W = 118
const ROW_H = 64
const BOX_W = 62
const BOX_H = 34

/** « R2- », « Ra+ » -> nom, indice, signe (pour l'affichage R₂⁻) */
function parseRegister(label) {
  const m = /^R([0-9a-z]+)([+-])$/.exec(label)
  if (m) return { name: 'R', index: m[1], sign: m[2] === '+' ? '+' : '−' }
  // Registre nommé librement (N, S, T, R…) : pas d'indice
  const g = /^(\w+)([+-])$/.exec(label)
  return g ? { name: g[1], index: '', sign: g[2] === '+' ? '+' : '−' } : null
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function renderRegMachine(spec, uid) {
  const nodes = new Map()
  const notes = []
  const lines = spec.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('%%'))
  for (const line of lines) {
    const at = /@\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*$/.exec(line)
    if (!at) throw new Error(`position « @ col,ligne » manquante : ${line}`)
    const pos = { col: Number(at[1]), row: Number(at[2]) }
    const body = line.slice(0, at.index).trim()
    let m
    if ((m = /^note\s+"([^"]*)"$/.exec(body))) {
      notes.push({ text: m[1], ...pos })
    } else if ((m = /^(debut|début)\s*->\s*(\w+)$/.exec(body))) {
      nodes.set('debut', { id: 'debut', kind: 'term', text: 'début', ...pos, edges: [{ to: m[2] }] })
    } else if ((m = /^(fin\w*)$/.exec(body))) {
      nodes.set(m[1], { id: m[1], kind: 'term', text: 'fin', ...pos, edges: [] })
    } else if ((m = /^(\w+)\s*:\s*(\w+[+-])\s*->\s*(\w+)(?:\s*\|\s*0\s*->\s*(\w+))?$/.exec(body))) {
      const reg = parseRegister(m[2])
      const edges = [{ to: m[3] }]
      if (m[4]) edges.push({ to: m[4], zero: true })
      nodes.set(m[1], { id: m[1], kind: 'reg', reg, ...pos, edges })
    } else {
      throw new Error(`ligne incomprise : ${line}`)
    }
  }

  // Coordonnées du centre de chaque sommet
  const allPos = [...nodes.values(), ...notes]
  const minCol = Math.min(...allPos.map((n) => n.col))
  const minRow = Math.min(...allPos.map((n) => n.row))
  const cx = (n) => 60 + (n.col - minCol) * COL_W + BOX_W / 2
  const cy = (n) => 44 + (n.row - minRow) * ROW_H + BOX_H / 2
  const width = 60 + (Math.max(...allPos.map((n) => n.col)) - minCol) * COL_W + BOX_W + 40
  const height = 44 + (Math.max(...allPos.map((n) => n.row)) - minRow) * ROW_H + BOX_H + 28

  /** Point du bord du sommet n dans la direction (dx, dy) */
  const border = (n, dx, dy) => {
    const x = cx(n), y = cy(n)
    if (n.kind === 'term') {
      const rx = 32, ry = 16
      const t = 1 / Math.sqrt((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry))
      return [x + dx * t, y + dy * t]
    }
    const tx = dx ? BOX_W / 2 / Math.abs(dx) : Infinity
    const ty = dy ? BOX_H / 2 / Math.abs(dy) : Infinity
    const t = Math.min(tx, ty)
    return [x + dx * t, y + dy * t]
  }

  const parts = []
  const marker = `ah-${uid}`
  const label0 = (x, y) =>
    `<rect x="${x - 8}" y="${y - 9}" width="16" height="17" rx="3" fill="var(--dg-bg)"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="fill:var(--dg-text);font-size:13px;font-family:'Bricolage Grotesque Variable',sans-serif">0</text>`

  for (const n of nodes.values()) {
    for (const e of n.edges) {
      const t = nodes.get(e.to)
      if (!t) throw new Error(`arc vers un sommet inconnu : ${n.id} -> ${e.to}`)
      const sameCol = t.col === n.col
      let path, lx, ly
      if (sameCol && t.row === n.row + 1) {
        // Juste en dessous : trait vertical
        const [x1, y1] = border(n, 0, 1)
        const [x2, y2] = border(t, 0, -1)
        path = `M${x1},${y1} L${x2},${y2}`
        lx = x1 + 10; ly = (y1 + y2) / 2
      } else if (sameCol && t.row < n.row && t.kind === 'term') {
        // Vers « fin » au-dessus : trait vertical
        const [x1, y1] = border(n, 0, -1)
        const [x2, y2] = border(t, 0, 1)
        path = `M${x1},${y1} L${x2},${y2}`
        lx = x1 + 10; ly = (y1 + y2) / 2
      } else if (t.row === n.row && (t.col < n.col || t.col > n.col + 1)) {
        // Même ligne mais pas voisin direct à droite : on passe au-dessus de la rangée
        const [x1, y1] = border(n, 0, -1)
        const [x2, y2] = border(t, 0, -1)
        const top = Math.min(y1, y2) - 26 - 6 * Math.abs(t.col - n.col)
        const sx = x1 + (t.col < n.col ? -10 : 10), tx = x2 + (t.col < n.col ? 10 : -10)
        path = `M${sx},${y1} C${sx},${top} ${tx},${top} ${tx},${y2 - 1}`
        lx = (sx + tx) / 2; ly = top + 6
      } else if (sameCol && t.row < n.row) {
        // Retour de boucle : on passe par la gauche
        const off = 26 + 9 * (n.row - t.row - 1)
        const [x1, y1] = border(n, -1, 0)
        const [x2, y2] = border(t, -1, 0.35)
        path = `M${x1},${y1} C${x1 - off},${y1} ${x2 - off},${y2} ${x2 - 1},${y2}`
        lx = x1 - off; ly = (y1 + y2) / 2
      } else if (sameCol && t.row > n.row + 1) {
        // Saut vers le bas dans la même colonne : par la droite
        const off = 30
        const [x1, y1] = border(n, 1, 0)
        const [x2, y2] = border(t, 1, 0)
        path = `M${x1},${y1} C${x1 + off},${y1} ${x2 + off},${y2} ${x2 + 1},${y2}`
        lx = x1 + off; ly = (y1 + y2) / 2
      } else if (n === t) {
        // Boucle sur soi-même (vider un registre)
        const x = cx(n) - BOX_W / 2, y = cy(n)
        path = `M${x},${y - 6} C${x - 34},${y - 30} ${x - 34},${y + 30} ${x - 1},${y + 6}`
        lx = x - 30; ly = y
      } else {
        // Ligne droite entre les deux bords
        const dx = cx(t) - cx(n), dy = cy(t) - cy(n)
        const [x1, y1] = border(n, dx, dy)
        const [x2, y2] = border(t, -dx, -dy)
        path = `M${x1},${y1} L${x2},${y2}`
        lx = x1 + (x2 - x1) * 0.45; ly = y1 + (y2 - y1) * 0.45 - (dy === 0 ? 0 : 0)
      }
      parts.push(`<path d="${path}" class="ln" marker-end="url(#${marker})"/>`)
      if (e.zero) parts.push(label0(lx, ly))
    }
  }

  for (const n of nodes.values()) {
    const x = cx(n), y = cy(n)
    if (n.kind === 'term') {
      parts.push(`<ellipse cx="${x}" cy="${y}" rx="32" ry="16" class="box"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n.text}</text>`)
    } else {
      const cls = n.reg.sign === '+' ? 'box2' : 'box'
      parts.push(
        `<rect x="${x - BOX_W / 2}" y="${y - BOX_H / 2}" width="${BOX_W}" height="${BOX_H}" rx="5" class="${cls}"/>` +
          (n.reg.index
            ? `<text x="${x - 6}" y="${y + 5}" text-anchor="middle" style="font-size:16px">${esc(n.reg.name)}<tspan dy="5" style="font-size:12px">${esc(n.reg.index)}</tspan><tspan dy="-12" style="font-size:13px">${n.reg.sign}</tspan></text>`
            : `<text x="${x - 4}" y="${y + 5}" text-anchor="middle" style="font-size:16px">${esc(n.reg.name)}<tspan dy="-7" style="font-size:13px">${n.reg.sign}</tspan></text>`),
      )
    }
  }
  for (const note of notes) {
    parts.push(`<text x="${cx(note)}" y="${cy(note) + 5}" text-anchor="middle" class="small">${esc(note.text)}</text>`)
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" style="max-width:min(100%, ${width}px)">` +
    `<defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>` +
    parts.join('') +
    `</svg>`
  )
}

/* ========================================================================= */
/* Automates et machines de Turing : bloc ```automaton                       */
/* ========================================================================= */
/*
 *   ```automaton
 *   %% Légende éventuelle
 *   state q₀ "pair" @ 0,0 initial        (sous-titre facultatif entre guillemets)
 *   state q_y @ 2,0 accept               (accept = double cercle vert, reject = rouge, mark = bleu)
 *   q₀ -> q₀ : 0 → 0, R | 1 → 1, R       (boucle ; « | » sépare les lignes de l'étiquette)
 *   q₀ -> q_y : □                        (option finale « loop=bottom » pour une boucle en dessous)
 *   ```
 *
 * Deux arcs opposés entre les mêmes états sont automatiquement courbés.
 */
const A_COL = 160
const A_ROW = 120

export function renderAutomaton(spec, uid) {
  const states = new Map()
  const edges = []
  const lines = spec.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('%%'))
  for (const line of lines) {
    let m
    if ((m = /^state\s+(\S+)(?:\s+"([^"]*)")?\s*@\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*(.*)$/.exec(line))) {
      const flags = m[5].split(/\s+/).filter(Boolean)
      states.set(m[1], { id: m[1], sub: m[2] || '', col: Number(m[3]), row: Number(m[4]), flags })
    } else if ((m = /^(\S+)\s*->\s*(\S+)\s*:\s*(.*?)(?:\s+loop=(top|bottom|left|right))?$/.exec(line))) {
      edges.push({ from: m[1], to: m[2], label: m[3].split('|').map((s) => s.trim()).filter(Boolean), loop: m[4] || 'top' })
    } else {
      throw new Error(`ligne incomprise : ${line}`)
    }
  }
  for (const e of edges) {
    if (!states.has(e.from) || !states.has(e.to)) throw new Error(`état inconnu dans ${e.from} -> ${e.to}`)
  }

  const all = [...states.values()]
  const minC = Math.min(...all.map((s) => s.col))
  const minR = Math.min(...all.map((s) => s.row))
  const PAD = 100
  const X = (s) => PAD + (s.col - minC) * A_COL
  const Y = (s) => PAD + (s.row - minR) * A_ROW
  const radius = (s) => Math.max(s.sub ? 29 : 23, s.id.length * 4.6 + 6)

  const marker = `am-${uid}`
  const parts = []
  const labels = []
  // Boîte englobante réelle (les étiquettes peuvent déborder de la grille)
  const box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }
  const grow = (x0, y0, x1, y1) => {
    box.x0 = Math.min(box.x0, x0); box.y0 = Math.min(box.y0, y0)
    box.x1 = Math.max(box.x1, x1); box.y1 = Math.max(box.y1, y1)
  }
  /** Étiquette multiligne centrée en (x, y), avec un fond pour rester lisible sur les traits */
  const label = (lines, x, y) => {
    const w = Math.max(...lines.map((l) => l.length)) * 7.4 + 8
    const h = lines.length * 16 + 4
    grow(x - w / 2, y - h / 2, x + w / 2, y + h / 2)
    labels.push(`<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" fill="var(--dg-bg)" fill-opacity="0.92"/>`)
    lines.forEach((l, i) => labels.push(`<text x="${x}" y="${y - h / 2 + 15 + i * 16}" text-anchor="middle" class="mono" style="font-size:12.5px">${esc(l)}</text>`))
  }

  const has = (a, b) => edges.some((e) => e.from === a && e.to === b)
  for (const e of edges) {
    const s = states.get(e.from), t = states.get(e.to)
    if (s === t) {
      // Boucle : un petit arc posé sur le cercle
      const x = X(s), y = Y(s), r = radius(s)
      const dir = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] }[e.loop]
      const ang = Math.atan2(dir[1], dir[0])
      const p = (a, d) => [x + Math.cos(a) * d, y + Math.sin(a) * d]
      const [x1, y1] = p(ang - 0.5, r), [x2, y2] = p(ang + 0.5, r)
      const [c1x, c1y] = p(ang - 0.65, r + 42), [c2x, c2y] = p(ang + 0.65, r + 42)
      parts.push(`<path d="M${x1},${y1} C${c1x},${c1y} ${c2x},${c2y} ${x2},${y2}" class="ln" marker-end="url(#${marker})"/>`)
      // L'étiquette touche le haut (ou le bas, le côté) de la boucle
      const h = e.label.length * 16 + 4
      const w = e.label.reduce((m, l) => Math.max(m, l.length), 0) * 7.4 + 8
      const [lx, ly] = p(ang, r + 31 + (dir[1] !== 0 ? h / 2 : w / 2))
      label(e.label, lx, ly)
      continue
    }
    const x1 = X(s), y1 = Y(s), x2 = X(t), y2 = Y(t)
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy)
    const nx = dy / len, ny = -dx / len // normale « à gauche » du sens de parcours
    const bend = has(e.to, e.from) ? 22 : 0
    const cx = (x1 + x2) / 2 + nx * bend * 2, cy = (y1 + y2) / 2 + ny * bend * 2
    // Points de départ et d'arrivée sur les cercles, en direction du point de contrôle
    const dir1 = Math.atan2(cy - y1, cx - x1), dir2 = Math.atan2(cy - y2, cx - x2)
    const sx = x1 + Math.cos(dir1) * radius(s), sy = y1 + Math.sin(dir1) * radius(s)
    const ex = x2 + Math.cos(dir2) * (radius(t) + 1), ey = y2 + Math.sin(dir2) * (radius(t) + 1)
    parts.push(`<path d="M${sx},${sy} Q${cx},${cy} ${ex},${ey}" class="ln" marker-end="url(#${marker})"/>`)
    // Étiquette au milieu de la courbe, décalée du côté de la courbure
    const mx = 0.25 * sx + 0.5 * cx + 0.25 * ex, my = 0.25 * sy + 0.5 * cy + 0.25 * ey
    const off = 6 + e.label.length * 8
    label(e.label, mx + nx * off, my + ny * off)
  }

  for (const s of all) {
    const x = X(s), y = Y(s), r = radius(s)
    grow(x - r - (s.flags.includes('initial') ? 40 : 0), y - r - 50, x + r, y + r + 50)
    const cls = s.flags.includes('accept') ? 'ok' : s.flags.includes('reject') ? 'ko' : s.flags.includes('mark') ? 'acc' : 'box'
    parts.push(`<circle cx="${x}" cy="${y}" r="${r}" class="${cls}"/>`)
    if (s.flags.includes('accept') || s.flags.includes('reject')) parts.push(`<circle cx="${x}" cy="${y}" r="${r - 4}" class="${cls}"/>`)
    if (s.sub) {
      parts.push(`<text x="${x}" y="${y - 2}" text-anchor="middle">${esc(s.id)}</text><text x="${x}" y="${y + 13}" text-anchor="middle" class="small" style="font-size:11px">${esc(s.sub)}</text>`)
    } else {
      parts.push(`<text x="${x}" y="${y + 5}" text-anchor="middle">${esc(s.id)}</text>`)
    }
    if (s.flags.includes('initial')) parts.push(`<path d="M${x - r - 34},${y} L${x - r - 2},${y}" class="ln" marker-end="url(#${marker})"/>`)
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x0 - 12} ${box.y0 - 6} ${box.x1 - box.x0 + 24} ${box.y1 - box.y0 + 12}" width="${box.x1 - box.x0 + 24}" style="max-width:min(100%, ${box.x1 - box.x0 + 24}px)">` +
    `<defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>` +
    parts.join('') + labels.join('') + `</svg>`
  )
}

/* ========================================================================= */
/* Tableaux de lettres : bloc ```grid                                        */
/* ========================================================================= */
/*
 *   ```grid
 *   %% Légende éventuelle
 *   head: B R A C            (ligne d'en-tête, au-dessus du tableau)
 *   order: 2 4 1 3           (numéros affichés sous l'en-tête, ex. ordre de lecture)
 *   side: 1 2 3              (étiquettes à gauche de chaque ligne)
 *   S E C U                  (une ligne du tableau ; « · » = case vide)
 *   R I T E
 *   hl: 0,0 1,2              (cases surlignées en bleu : ligne,colonne)
 *   ok: 2,1   ko: 0,3        (cases vertes / rouges)
 *   hlcol: 2   hlrow: 0      (colonne / ligne entière surlignée)
 *   arrows: rows | cols      (flèches « écrire en lignes » / « lire en colonnes »)
 *   ```
 */
export function renderGrid(spec, uid) {
  const rows = []
  let head = null, order = null, side = null, arrows = ''
  const marks = new Map() // "r,c" -> classe
  const lines = spec.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('%%'))
  // « _ » dans une case s'affiche comme une espace (les espaces séparent les cases)
  const cellsOf = (s) => s.trim().split(/\s+/).map((c) => c.replace(/_/g, ' '))
  for (const line of lines) {
    let m
    if ((m = /^head:\s*(.*)$/.exec(line))) head = cellsOf(m[1])
    else if ((m = /^order:\s*(.*)$/.exec(line))) order = cellsOf(m[1])
    else if ((m = /^side:\s*(.*)$/.exec(line))) side = cellsOf(m[1])
    else if ((m = /^arrows:\s*(.*)$/.exec(line))) arrows = m[1]
    else if ((m = /^(hl|ok|ko|warn):\s*(.*)$/.exec(line))) {
      const cls = m[1] === 'hl' ? 'acc' : m[1]
      for (const rc of cellsOf(m[2])) marks.set(rc, cls)
    } else if ((m = /^hlcol:\s*(.*)$/.exec(line))) {
      for (const c of cellsOf(m[1])) marks.set(`*,${c}`, 'acc')
    } else if ((m = /^hlrow:\s*(.*)$/.exec(line))) {
      for (const r of cellsOf(m[1])) marks.set(`${r},*`, 'acc')
    } else rows.push(cellsOf(line))
  }
  const nCols = Math.max(...rows.map((r) => r.length), head ? head.length : 0)
  const maxLen = Math.max(1, ...rows.flat().map((c) => c.length), ...(head || []).map((c) => c.length))
  const CW = Math.max(34, maxLen * 10 + 14), CH = 32
  const left = side ? Math.max(46, Math.max(...side.map((x) => x.length)) * 7.5 + 16) : 14
  const top = 10 + (head ? CH + 4 : 0) + (order ? 20 : 0)
  const parts = []
  const marker = `gm-${uid}`
  const cx = (c) => left + c * CW + CW / 2
  const cy = (r) => top + r * CH + CH / 2
  if (head) {
    head.forEach((h, c) => {
      parts.push(`<rect x="${left + c * CW}" y="10" width="${CW}" height="${CH}" class="warn"/><text x="${cx(c)}" y="${10 + CH / 2 + 5}" text-anchor="middle" class="mono" style="font-weight:bold">${esc(h)}</text>`)
    })
  }
  if (order) {
    const oy = 10 + (head ? CH + 4 : 0) + 14
    order.forEach((o, c) => parts.push(`<text x="${cx(c)}" y="${oy}" text-anchor="middle" class="small t-acc">${esc(o)}</text>`))
  }
  rows.forEach((row, r) => {
    if (side && side[r] !== undefined) parts.push(`<text x="${left - 10}" y="${cy(r) + 5}" text-anchor="end" class="small">${esc(side[r])}</text>`)
    for (let c = 0; c < nCols; c++) {
      const v = row[c] ?? '·'
      const cls = marks.get(`${r},${c}`) || marks.get(`*,${c}`) || marks.get(`${r},*`) || 'box'
      parts.push(`<rect x="${left + c * CW}" y="${top + r * CH}" width="${CW}" height="${CH}" class="${cls}"/>`)
      if (v !== '·') parts.push(`<text x="${cx(c)}" y="${cy(r) + 5}" text-anchor="middle" class="mono">${esc(v)}</text>`)
    }
  })
  const gridW = nCols * CW, gridH = rows.length * CH
  let width = left + gridW + 14, height = top + gridH + 12
  if (arrows.includes('rows')) {
    // Flèche horizontale à droite : « écrire en lignes »
    parts.push(`<path d="M${left + gridW + 12},${top + 6} L${left + gridW + 12 + 60},${top + 6}" class="ln-acc" marker-end="url(#${marker})"/><text x="${left + gridW + 12}" y="${top + 24}" class="small t-acc">écrire en lignes</text>`)
    width += 90
  }
  if (arrows.includes('cols')) {
    // Sous le tableau : une flèche descendante dans chaque colonne, numérotée dans l'ordre de lecture
    for (let c = 0; c < nCols; c++) {
      parts.push(`<path d="M${cx(c)},${top + gridH + 6} L${cx(c)},${top + gridH + 22}" class="ln-ko" marker-end="url(#${marker}k)"/>`)
    }
    parts.push(`<text x="${left}" y="${top + gridH + 40}" class="small t-ko">puis lire en colonnes, de haut en bas</text>`)
    height += 36
    width = Math.max(width, left + 250)
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" style="max-width:min(100%, ${width}px)">` +
    `<defs><marker id="${marker}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker>` +
    `<marker id="${marker}k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--dg-ko)"/></marker></defs>` +
    parts.join('') + `</svg>`
  )
}
