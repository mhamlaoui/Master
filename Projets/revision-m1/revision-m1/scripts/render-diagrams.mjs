/**
 * Pré-rendu des schémas Mermaid des leçons en SVG.
 *
 * Dans une leçon, un schéma s'écrit dans un bloc ```mermaid ; une première ligne
 * « %% légende » optionnelle sert de légende :
 *
 *   ```mermaid
 *   %% La machine qui calcule m − n
 *   flowchart LR
 *     D([début]) --> A["R₁⁻"]
 *   ```
 *
 * Ce script (à lancer après avoir écrit ou modifié un schéma) rend chaque bloc une seule
 * fois et range le résultat dans content/_diagrams/<empreinte>.svg. Les SVG sont versionnés
 * avec le contenu : la construction de l'application (et donc l'image Docker) n'a besoin
 * ni de Mermaid ni d'un navigateur.
 *
 * Les couleurs sont rendues avec une palette « marqueur » puis remplacées par des variables
 * CSS (--dg-…) : les schémas suivent automatiquement le thème clair ou sombre.
 *
 * Usage : node scripts/render-diagrams.mjs   (nécessite mmdc : npm i -g @mermaid-js/mermaid-cli)
 *
 * Pour que les largeurs de texte soient justes, la police de l'application doit être installée
 * sur la machine qui rend les schémas (fichiers woff2 de @fontsource/atkinson-hyperlegible
 * copiés dans ~/.fonts, puis fc-cache -f).
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { DIAGRAM_DIR, CONTENT_DIR, extractMermaidBlocks, diagramHash } from './diagrams-lib.mjs'

/* Palette marqueur : chaque couleur « absurde » correspond à un rôle précis */
const CONFIG = {
  theme: 'base',
  htmlLabels: false,
  flowchart: { htmlLabels: false, curve: 'basis', padding: 12 },
  sequence: { mirrorActors: false },
  themeVariables: {
    fontFamily: 'Atkinson Hyperlegible, sans-serif',
    fontSize: '15px',
    primaryColor: '#fffff0', mainBkg: '#fffff0', actorBkg: '#fffff0',
    secondaryColor: '#fffff1', activationBkgColor: '#fffff1',
    tertiaryColor: '#fffff2',
    clusterBkg: '#fffff3', labelBoxBkgColor: '#fffff3',
    edgeLabelBackground: '#fffff4', background: '#fffff4', sequenceNumberColor: '#fffff4',
    noteBkgColor: '#fffff5',
    primaryBorderColor: '#00000a', nodeBorder: '#00000a', actorBorder: '#00000a', activationBorderColor: '#00000a',
    primaryTextColor: '#00000b', textColor: '#00000b', noteTextColor: '#00000b', actorTextColor: '#00000b',
    signalTextColor: '#00000b', labelTextColor: '#00000b', loopTextColor: '#00000b',
    lineColor: '#00000c', signalColor: '#00000c',
    clusterBorder: '#00000d', noteBorderColor: '#00000d', actorLineColor: '#00000d', labelBoxBorderColor: '#00000d',
  },
}

/* Marqueur -> variable CSS (les classDef des leçons utilisent aussi ces marqueurs) */
const COLOR_MAP = [
  [/#fffff0|rgb\(255, ?255, ?240\)/gi, 'var(--dg-node)'],
  [/#fffff1|rgb\(255, ?255, ?241\)/gi, 'var(--dg-node2)'],
  [/#fffff2|rgb\(255, ?255, ?242\)/gi, 'var(--dg-node3)'],
  [/#fffff3|rgb\(255, ?255, ?243\)/gi, 'var(--dg-cluster)'],
  [/#fffff4|rgb\(255, ?255, ?244\)/gi, 'var(--dg-bg)'],
  [/#fffff5|rgb\(255, ?255, ?245\)/gi, 'var(--dg-note)'],
  [/#fffff6|rgb\(255, ?255, ?246\)/gi, 'var(--dg-acc-fill)'], // classDef acc  (accent bleu)
  [/#fffff7|rgb\(255, ?255, ?247\)/gi, 'var(--dg-ok-fill)'], //  classDef ok   (vert)
  [/#fffff8|rgb\(255, ?255, ?248\)/gi, 'var(--dg-ko-fill)'], //  classDef ko   (rouge)
  [/#fffff9|rgb\(255, ?255, ?249\)/gi, 'var(--dg-warn-fill)'], // classDef warn (orange)
  [/#00000a|rgb\(0, ?0, ?10\)/gi, 'var(--dg-stroke)'],
  [/#00000b|rgb\(0, ?0, ?11\)/gi, 'var(--dg-text)'],
  [/#00000c|rgb\(0, ?0, ?12\)/gi, 'var(--dg-line)'],
  [/#00000d|rgb\(0, ?0, ?13\)/gi, 'var(--dg-muted)'],
  [/#00000e|rgb\(0, ?0, ?14\)/gi, 'var(--dg-acc)'],
  [/#00000f|rgb\(0, ?0, ?15\)/gi, 'var(--dg-ok)'],
  [/#000010|rgb\(0, ?0, ?16\)/gi, 'var(--dg-ko)'],
  [/#000011|rgb\(0, ?0, ?17\)/gi, 'var(--dg-warn)'],
  // Couleurs que Mermaid calcule lui-même : on les ramène à des rôles neutres
  [/#000000\b|#000\b|black/g, 'var(--dg-text)'],
  [/rgba\(185, ?185, ?185, ?1\)|#666\b|#999\b|#eaeaea|#e0e0e0|#ccc\b|#333\b/gi, 'var(--dg-muted)'],
  [/hsl\([^)]*\)/gi, 'var(--dg-note)'],
]

function postProcess(svg, hash) {
  let out = svg.replace(/<\?xml[^>]*>\s*/, '')
  // Identifiants uniques : plusieurs schémas cohabitent sur une même page
  out = out.replaceAll('my-svg', `dg-${hash}`)
  for (const [re, value] of COLOR_MAP) out = out.replace(re, value)
  return out
}

/* ------------------------------------------------------------------------- */

fs.mkdirSync(DIAGRAM_DIR, { recursive: true })

// 1. Tous les blocs Mermaid du contenu, dédoublonnés par empreinte
const wanted = new Map()
for (const file of fs.readdirSync(CONTENT_DIR, { recursive: true })) {
  if (!String(file).endsWith('.md')) continue
  const text = fs.readFileSync(path.join(CONTENT_DIR, String(file)), 'utf8')
  for (const block of extractMermaidBlocks(text)) wanted.set(diagramHash(block.code), { ...block, file })
}

// 2. Ceux qui n'ont pas encore de SVG
const missing = [...wanted.entries()].filter(([h]) => !fs.existsSync(path.join(DIAGRAM_DIR, `${h}.svg`)))
console.log(`${wanted.size} schéma(s), ${missing.length} à rendre`)

if (missing.length) {
  // mmdc sait rendre tous les blocs d'un fichier Markdown en une seule session de navigateur
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'diagrams-'))
  const input = path.join(tmp, 'all.md')
  fs.writeFileSync(input, missing.map(([, b]) => '```mermaid\n' + b.code + '\n```\n').join('\n'))
  fs.writeFileSync(path.join(tmp, 'config.json'), JSON.stringify(CONFIG))
  try {
    execFileSync('mmdc', ['-i', input, '-o', path.join(tmp, 'out.md'), '-c', path.join(tmp, 'config.json'), '-b', 'transparent'], { stdio: 'pipe' })
  } catch (e) {
    console.error(String(e.stderr || e.message))
    // On retente bloc par bloc pour désigner précisément le schéma fautif
    for (const [h, b] of missing) {
      const one = path.join(tmp, `${h}.mmd`)
      fs.writeFileSync(one, b.code)
      try {
        execFileSync('mmdc', ['-i', one, '-o', path.join(tmp, `${h}.svg`), '-c', path.join(tmp, 'config.json'), '-b', 'transparent'], { stdio: 'pipe' })
      } catch {
        console.error(`✗ schéma invalide dans ${b.file} :\n${b.code}\n`)
      }
    }
    process.exit(1)
  }
  missing.forEach(([h], i) => {
    const svg = fs.readFileSync(path.join(tmp, `out-${i + 1}.svg`), 'utf8')
    fs.writeFileSync(path.join(DIAGRAM_DIR, `${h}.svg`), postProcess(svg, h))
  })
  fs.rmSync(tmp, { recursive: true, force: true })
}

// 3. Ménage : les SVG qui ne correspondent plus à aucun schéma
for (const f of fs.readdirSync(DIAGRAM_DIR)) {
  if (f.endsWith('.svg') && !wanted.has(f.slice(0, -4))) fs.rmSync(path.join(DIAGRAM_DIR, f))
}
console.log('Schémas à jour.')
