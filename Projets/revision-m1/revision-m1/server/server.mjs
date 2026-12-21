/**
 * Serveur de production de la plateforme de révision.
 *
 * Volontairement sans dépendance (uniquement les modules Node) :
 *  - sert l'application compilée (dossier dist/) ;
 *  - expose GET/PUT /api/progress pour sauvegarder la progression dans un
 *    fichier JSON (monté en volume Docker sur /data) ;
 *  - expose GET /api/health pour les sondes de santé ;
 *  - protège éventuellement le tout par une authentification HTTP Basic.
 *
 * Variables d'environnement :
 *   PORT            port d'écoute (défaut 8080)
 *   DATA_DIR        dossier de stockage de la progression (défaut ./data)
 *   AUTH_USER       identifiant de l'authentification Basic (optionnelle)
 *   AUTH_PASSWORD   mot de passe associé
 */
import http from 'node:http'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import path from 'node:path'
import crypto from 'node:crypto'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST_DIR = path.join(ROOT, 'dist')
const PORT = Number(process.env.PORT ?? 8080)
const DATA_DIR = path.resolve(process.env.DATA_DIR ?? path.join(ROOT, 'data'))
const PROGRESS_FILE = path.join(DATA_DIR, 'progress.json')
const AUTH_USER = process.env.AUTH_USER ?? ''
const AUTH_PASSWORD = process.env.AUTH_PASSWORD ?? ''
const MAX_BODY = 20 * 1024 * 1024 // 20 Mo : largement assez pour une progression

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
}
// Types qui gagnent à être compressés
const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg', '.txt'])

/* ---------- Authentification (optionnelle) ---------- */

/** Comparaison en temps constant pour ne rien laisser fuiter du mot de passe */
function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(a).digest()
  const hb = crypto.createHash('sha256').update(b).digest()
  return crypto.timingSafeEqual(ha, hb)
}

function isAuthorized(req) {
  if (!AUTH_USER) return true // pas d'authentification configurée
  const header = req.headers.authorization ?? ''
  if (!header.startsWith('Basic ')) return false
  const [user, ...rest] = Buffer.from(header.slice(6), 'base64').toString('utf8').split(':')
  return safeEqual(user, AUTH_USER) && safeEqual(rest.join(':'), AUTH_PASSWORD)
}

/* ---------- Petites aides HTTP ---------- */

function sendJson(res, status, data) {
  const body = JSON.stringify(data)
  res.writeHead(status, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' })
  res.end(body)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(new Error('corps de requête trop volumineux'))
        req.destroy()
      } else chunks.push(chunk)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

/* ---------- API de progression ---------- */

async function getProgress(res) {
  try {
    const raw = await fsp.readFile(PROGRESS_FILE, 'utf8')
    res.writeHead(200, { 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' })
    res.end(raw)
  } catch (err) {
    if (err.code === 'ENOENT') return sendJson(res, 200, {}) // rien d'enregistré pour l'instant
    sendJson(res, 500, { error: 'lecture impossible' })
  }
}

async function putProgress(req, res) {
  let data
  try {
    data = JSON.parse(await readBody(req))
  } catch {
    return sendJson(res, 400, { error: 'JSON invalide' })
  }
  if (!data || typeof data !== 'object' || data.version !== 1) {
    return sendJson(res, 400, { error: 'format de progression inattendu' })
  }
  // Écriture atomique : fichier temporaire puis renommage
  await fsp.mkdir(DATA_DIR, { recursive: true })
  const tmp = `${PROGRESS_FILE}.${process.pid}.tmp`
  await fsp.writeFile(tmp, JSON.stringify(data))
  await fsp.rename(tmp, PROGRESS_FILE)
  sendJson(res, 200, { ok: true, savedAt: Date.now() })
}

/* ---------- Fichiers statiques ---------- */

async function serveStatic(req, res, pathname) {
  // Normalise le chemin et interdit toute sortie du dossier dist/
  let filePath = path.join(DIST_DIR, decodeURIComponent(pathname))
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403)
    return res.end()
  }
  let stat = await fsp.stat(filePath).catch(() => null)
  if (stat?.isDirectory()) {
    filePath = path.join(filePath, 'index.html')
    stat = await fsp.stat(filePath).catch(() => null)
  }
  // Application à page unique : tout chemin inconnu renvoie index.html
  if (!stat) {
    filePath = path.join(DIST_DIR, 'index.html')
    stat = await fsp.stat(filePath).catch(() => null)
    if (!stat) {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' })
      return res.end("Application non compilée : lancez d'abord « pnpm build ».")
    }
  }

  const ext = path.extname(filePath).toLowerCase()
  const headers = {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    // Les fichiers de assets/ ont un hash dans leur nom : cache long possible
    'Cache-Control': filePath.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  }
  const acceptsGzip = /\bgzip\b/.test(req.headers['accept-encoding'] ?? '')
  if (COMPRESSIBLE.has(ext) && acceptsGzip) {
    headers['Content-Encoding'] = 'gzip'
    headers['Vary'] = 'Accept-Encoding'
    res.writeHead(200, headers)
    if (req.method === 'HEAD') return res.end()
    fs.createReadStream(filePath).pipe(zlib.createGzip()).pipe(res)
  } else {
    headers['Content-Length'] = stat.size
    res.writeHead(200, headers)
    if (req.method === 'HEAD') return res.end()
    fs.createReadStream(filePath).pipe(res)
  }
}

/* ---------- Routage ---------- */

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost')
  try {
    // La sonde de santé reste accessible sans mot de passe
    if (pathname === '/api/health') return sendJson(res, 200, { status: 'ok' })

    if (!isAuthorized(req)) {
      res.writeHead(401, { 'WWW-Authenticate': 'Basic realm="Revisions M1", charset="UTF-8"' })
      return res.end('Authentification requise')
    }

    if (pathname === '/api/progress') {
      if (req.method === 'GET') return await getProgress(res)
      if (req.method === 'PUT') return await putProgress(req, res)
      res.writeHead(405, { Allow: 'GET, PUT' })
      return res.end()
    }
    if (pathname.startsWith('/api/')) return sendJson(res, 404, { error: 'route inconnue' })

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' })
      return res.end()
    }
    await serveStatic(req, res, pathname)
  } catch (err) {
    console.error(err)
    if (!res.headersSent) sendJson(res, 500, { error: 'erreur interne' })
    else res.end()
  }
})

server.listen(PORT, () => {
  console.log(`Plateforme de révision sur http://localhost:${PORT}`)
  console.log(`Progression enregistrée dans ${PROGRESS_FILE}`)
  if (AUTH_USER) console.log(`Authentification Basic activée pour « ${AUTH_USER} »`)
})

// Arrêt propre (docker stop envoie SIGTERM)
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => server.close(() => process.exit(0)))
}
