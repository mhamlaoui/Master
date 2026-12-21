/**
 * Produit une version « fichier unique » de la plateforme (dist-single/index.html) :
 * JS, CSS et polices sont intégrés directement dans la page.
 * Utile pour la partager comme un simple fichier, sans serveur.
 * Prérequis : avoir lancé « pnpm build ».
 */
import fs from 'node:fs'
import path from 'node:path'

const DIST = path.resolve('dist')
const OUT_DIR = path.resolve('dist-single')
let html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')

const fontMime = { '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf' }

/** Intègre les polices woff2 et retire les variantes woff/ttf (inutiles aux navigateurs récents) */
function inlineFonts(css) {
  css = css.replace(/,\s*url\([^)]*\.(woff|ttf)\)\s*format\(["'](woff|truetype)["']\)/g, '')
  return css.replace(/url\(([^)]+\.woff2)\)/g, (_, rel) => {
    const file = path.join(DIST, 'assets', path.basename(rel.replace(/["']/g, '')))
    const data = fs.readFileSync(file).toString('base64')
    return `url(data:${fontMime['.woff2']};base64,${data})`
  })
}

// Feuilles de style
html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, href) => {
  const css = inlineFonts(fs.readFileSync(path.join(DIST, href), 'utf8'))
  return `<style>${css}</style>`
})

// Scripts (module) : placés en fin de body pour que #root existe déjà
let scripts = ''
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, src) => {
  const js = fs.readFileSync(path.join(DIST, src), 'utf8').replace(/<\/script/g, '<\\/script')
  scripts += `<script type="module">${js}</script>`
  return ''
})
html = html.replace('</body>', () => `${scripts}</body>`) // fonction : pas d'interprétation des $& du JS

// Favicon intégré
html = html.replace(/<link rel="icon"[^>]*href="([^"]+\.svg)"[^>]*>/, (_, href) => {
  const svg = fs.readFileSync(path.join(DIST, href)).toString('base64')
  return `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${svg}">`
})

fs.mkdirSync(OUT_DIR, { recursive: true })
fs.writeFileSync(path.join(OUT_DIR, 'index.html'), html)
console.log(`dist-single/index.html : ${(html.length / 1024 / 1024).toFixed(2)} Mo`)
