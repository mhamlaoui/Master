/**
 * Compile le contenu pédagogique (content/<matière>/...) en un seul fichier JSON
 * consommé par l'application : src/data/content.json
 *
 * Structure attendue pour chaque matière :
 *   content/<id>/meta.yaml          -> infos de la matière + liste ordonnée des chapitres
 *   content/<id>/lessons/<ch>.md    -> leçon de chaque chapitre (Markdown)
 *   content/<id>/questions*.md      -> banque de questions (un ou plusieurs fichiers)
 *   content/<id>/flashcards*.md     -> cartes mémoire
 *
 * ── Format des questions (Markdown + marqueurs en début de ligne) ──────────────
 *
 *   @@ ch=netfilter lv=2 src="Annale 2022"     <- début d'une question (lv : 1 à 3)
 *   Énoncé en Markdown, sur autant de lignes que nécessaire.
 *   @ok Bonne réponse            <- QCM : une ligne par choix, @ok = juste, @no = faux
 *   @no Mauvaise réponse
 *   @vrai   ou   @faux           <- Vrai / Faux
 *   @ans réponse | variante      <- réponse courte (texte, insensible casse/accents/espaces)
 *   @num 42 | 0x2a               <- réponse numérique (accepte aussi l'hexa et le binaire)
 *   @tol 0.01                    <- tolérance pour @num
 *   @model                       <- question ouverte : la réponse modèle suit (Markdown)
 *   @x                           <- explication (Markdown) jusqu'à la question suivante
 *
 * Une question qui s'appuie sur un schéma, un tableau ou l'énoncé d'un TD peut citer
 * un contexte partagé avec ctx=… (@@ ch=td15 lv=2 ctx=td15-topologie). Les contextes
 * sont écrits dans contexts.md :
 *
 *   @@ id=td15-topologie title="Topologie du TD 1.5"
 *   Texte Markdown, schéma ```mermaid, tableau…
 *
 * Le contexte s'affiche au-dessus de l'énoncé, dans le quiz comme dans la correction.
 *
 * ── Format des flashcards ─────────────────────────────────────────────────────
 *
 *   @@ ch=netfilter
 *   Recto (Markdown)
 *   @back
 *   Verso (Markdown)
 *
 * ── Exercices pratiques (pratique.md) ─────────────────────────────────────────
 *
 *   @@ id=cesar ch=classique title="Chiffre de César"
 *   Énoncé en Markdown, puis au moins un bloc ```trou-<langage> ou ```exec-python.
 *
 * ── Fiche de synthèse (fiche.md) ──────────────────────────────────────────────
 *
 *   Markdown libre (formulaire, tableaux à connaître) : imprimé en tête de la fiche A4.
 *
 * ── Glossaire (content/glossaire.md, commun à toutes les matières) ───────────
 *
 *   @@ terme="Netfilter" alias="iptables|nftables" subj=ar ch=netfilter
 *   Définition courte en Markdown.
 *
 * Le script valide tout (chapitres existants, réponses, doublons) et s'arrête au moindre souci.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import * as yaml from 'js-yaml'
import { inlineDiagrams } from './diagrams-lib.mjs'

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
const CONTENT_DIR = path.join(ROOT, 'content')
const OUT_FILE = path.join(ROOT, 'src', 'data', 'content.json')
const GLOSSARY_FILE = path.join(ROOT, 'src', 'data', 'glossary.json')

const errors = []
const fail = (where, msg) => errors.push(`✗ ${where} : ${msg}`)

/** Identifiant stable : dérivé du texte, pour que la progression survive aux réorganisations */
const stableId = (prefix, text) =>
  `${prefix}-${crypto.createHash('sha1').update(text).digest('hex').slice(0, 10)}`

/** Tous les fichiers d'un dossier qui commencent par `prefix` (questions.md, questions-annales.md...) */
const filesStartingWith = (dir, prefix) =>
  fs.readdirSync(dir)
    .filter((f) => f.startsWith(prefix) && f.endsWith('.md'))
    .sort()
    .map((f) => path.join(dir, f))

/* ------------------------------------------------------------------------- */
/* Découpage d'un fichier en blocs « @@ attributs »                           */
/* ------------------------------------------------------------------------- */

/** Lit `ch=x lv=2 src="Annale 2022"` en objet */
function parseAttrs(text) {
  const attrs = {}
  for (const m of text.matchAll(/(\w+)=("([^"]*)"|\S+)/g)) attrs[m[1]] = m[3] ?? m[2]
  return attrs
}

function splitBlocks(file) {
  const blocks = []
  let current = null
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (line.startsWith('@@')) {
      current = { attrs: parseAttrs(line.slice(2)), lines: [], line: i + 1 }
      blocks.push(current)
    } else if (current) {
      current.lines.push(line)
    }
  })
  return blocks
}

const joinLines = (lines) => lines.join('\n').trim()

/* ------------------------------------------------------------------------- */
/* Questions                                                                  */
/* ------------------------------------------------------------------------- */

function buildQuestion(block, subjectId, chapterIds, where, contextIds = new Set()) {
  const { attrs } = block
  const sections = { q: [], model: [], x: [] }
  let current = 'q'
  const choices = []
  let tf, accept, numeric = false, tolerance

  for (const line of block.lines) {
    let m
    if ((m = /^@(ok|no)\s+(.*)$/.exec(line))) choices.push({ text: m[2].trim(), ok: m[1] === 'ok' })
    else if ((m = /^@(vrai|faux)\s*$/.exec(line))) tf = m[1] === 'vrai'
    else if ((m = /^@(ans|num)\s+(.*)$/.exec(line))) {
      accept = m[2].split(' | ').map((s) => s.trim()).filter(Boolean)
      numeric = m[1] === 'num'
    } else if ((m = /^@tol\s+(.*)$/.exec(line))) tolerance = Number(m[1])
    else if (/^@model\s*$/.test(line)) current = 'model'
    else if (/^@x\s*$/.test(line)) current = 'x'
    else sections[current].push(line)
  }

  const chapter = attrs.ch ?? ''
  if (!chapterIds.has(chapter)) fail(where, `chapitre inconnu "${chapter}"`)
  if (attrs.ctx && !contextIds.has(attrs.ctx)) fail(where, `contexte inconnu "${attrs.ctx}" (à définir dans contexts.md)`)
  const q = joinLines(sections.q)
  if (!q) fail(where, 'énoncé vide')
  const level = [1, 2, 3].includes(Number(attrs.lv)) ? Number(attrs.lv) : 2
  const explain = joinLines(sections.x)

  const base = {
    id: stableId(subjectId, q + choices.map((c) => c.text).join('|')),
    subject: subjectId,
    chapter,
    level,
    q,
    ...(explain ? { explain } : {}),
    ...(attrs.src ? { src: attrs.src } : {}),
    ...(attrs.ctx ? { context: attrs.ctx } : {}),
  }

  if (choices.length) {
    if (choices.length < 2) fail(where, 'un QCM doit avoir au moins 2 choix')
    if (!choices.some((c) => c.ok)) fail(where, 'QCM sans bonne réponse (@ok)')
    if (new Set(choices.map((c) => c.text)).size !== choices.length) fail(where, 'choix en double')
    return {
      ...base,
      type: 'mcq',
      choices: choices.map((c) => c.text),
      answer: choices.flatMap((c, i) => (c.ok ? [i] : [])),
    }
  }
  if (tf !== undefined) return { ...base, type: 'tf', answer: tf }
  if (accept) {
    if (!accept.length) fail(where, 'réponse attendue vide')
    if (numeric && accept.some((a) => Number.isNaN(Number(a.replace(',', '.'))) && !/^0[xb]/i.test(a)))
      fail(where, `réponse numérique invalide (${accept.join(' | ')})`)
    return { ...base, type: 'input', accept, ...(numeric ? { numeric } : {}), ...(tolerance ? { tolerance } : {}) }
  }
  const model = joinLines(sections.model)
  if (model) return { ...base, type: 'open', answer: model }

  fail(where, 'type de question introuvable (@ok/@no, @vrai/@faux, @ans/@num ou @model)')
  return null
}

/* ------------------------------------------------------------------------- */
/* Flashcards                                                                 */
/* ------------------------------------------------------------------------- */

function buildFlashcard(block, subjectId, chapterIds, where) {
  const backAt = block.lines.findIndex((l) => /^@back\s*$/.test(l))
  const front = joinLines(backAt >= 0 ? block.lines.slice(0, backAt) : block.lines)
  const back = backAt >= 0 ? joinLines(block.lines.slice(backAt + 1)) : ''
  const chapter = block.attrs.ch ?? ''
  if (!chapterIds.has(chapter)) fail(where, `chapitre inconnu "${chapter}"`)
  if (!front || !back) fail(where, 'recto ou verso (@back) manquant')
  return { id: stableId(`${subjectId}-fc`, front), subject: subjectId, chapter, front, back }
}

/* ------------------------------------------------------------------------- */
/* Matière                                                                    */
/* ------------------------------------------------------------------------- */

function buildSubject(dir) {
  const id = path.basename(dir)
  let meta
  try {
    meta = yaml.load(fs.readFileSync(path.join(dir, 'meta.yaml'), 'utf8'))
  } catch (e) {
    fail(`${id}/meta.yaml`, `YAML invalide (${e.message.split('\n')[0]})`)
    return null
  }
  if (!meta?.chapters?.length) {
    fail(id, 'meta.yaml sans chapitres')
    return null
  }

  const chapters = meta.chapters.map((ch) => {
    const lessonFile = path.join(dir, 'lessons', `${ch.id}.md`)
    const exists = fs.existsSync(lessonFile)
    if (!exists) fail(`${id}/${ch.id}`, 'leçon manquante')
    // Les schémas Mermaid sont remplacés par leur SVG pré-rendu (scripts/render-diagrams.mjs)
    const { text: lesson, missing } = inlineDiagrams(exists ? fs.readFileSync(lessonFile, 'utf8') : '')
    for (const m of missing) fail(`${id}/${ch.id}`, `schéma non rendu (lancer node scripts/render-diagrams.mjs) : ${m}`)
    return { id: ch.id, title: String(ch.title).trim(), summary: String(ch.summary ?? '').trim(), lesson }
  })
  const chapterIds = new Set(chapters.map((c) => c.id))

  // Contextes partagés (schémas, tableaux, énoncés) cités par les questions avec ctx=…
  const contexts = {}
  const contextFile = path.join(dir, 'contexts.md')
  if (fs.existsSync(contextFile)) {
    for (const b of splitBlocks(contextFile)) {
      const where = `${id}/contexts.md:${b.line}`
      if (!b.attrs.id) fail(where, 'contexte sans id')
      else if (contexts[b.attrs.id]) fail(where, `contexte en double "${b.attrs.id}"`)
      const { text, missing } = inlineDiagrams(joinLines(b.lines))
      for (const m of missing) fail(where, `schéma non rendu (lancer node scripts/render-diagrams.mjs) : ${m}`)
      contexts[b.attrs.id] = { title: String(b.attrs.title ?? 'Contexte'), body: text }
    }
  }
  const contextIds = new Set(Object.keys(contexts))

  const questions = filesStartingWith(dir, 'questions').flatMap((file) =>
    splitBlocks(file)
      .map((b) => buildQuestion(b, id, chapterIds, `${path.relative(CONTENT_DIR, file)}:${b.line}`, contextIds))
      .filter(Boolean),
  )
  const flashcards = filesStartingWith(dir, 'flashcards').flatMap((file) =>
    splitBlocks(file).map((b) => buildFlashcard(b, id, chapterIds, `${path.relative(CONTENT_DIR, file)}:${b.line}`)),
  )

  // Exercices pratiques (code à trous, cellules exécutables)
  const exercises = []
  const pratiqueFile = path.join(dir, 'pratique.md')
  if (fs.existsSync(pratiqueFile)) {
    for (const b of splitBlocks(pratiqueFile)) {
      const where = `${id}/pratique.md:${b.line}`
      const body = joinLines(b.lines)
      if (!b.attrs.id) fail(where, 'exercice sans id')
      if (!b.attrs.title) fail(where, 'exercice sans title')
      if (!chapterIds.has(b.attrs.ch ?? '')) fail(where, `chapitre inconnu "${b.attrs.ch}"`)
      if (!/```(trou-\w+|exec-python)/.test(body)) fail(where, 'aucun bloc ```trou-… ni ```exec-python')
      // Un trou qui s'étend sur plusieurs lignes vient presque toujours d'un « [[ » involontaire
      // (liste de listes en Python, par exemple) : écrire alors « [ [ » avec une espace.
      for (const code of body.matchAll(/```trou-\w+\n([\s\S]*?)```/g))
        for (const t of code[1].split(/^---test---$/m)[0].matchAll(/\[\[(?!\[)([\s\S]*?)\]\](?!\])/g))
          if (t[1].includes('\n')) fail(where, `trou sur plusieurs lignes : « [[${t[1].slice(0, 40)}… »`)
      if (exercises.some((e) => e.id === b.attrs.id)) fail(where, `exercice en double "${b.attrs.id}"`)
      exercises.push({ id: b.attrs.id, chapter: b.attrs.ch, title: b.attrs.title, body })
    }
  }

  // Fiche de synthèse : formulaire écrit à la main (le reste est assemblé par l'application)
  const ficheFile = path.join(dir, 'fiche.md')
  const fiche = fs.existsSync(ficheFile) ? inlineDiagrams(fs.readFileSync(ficheFile, 'utf8')).text.trim() : undefined

  // Les doublons d'identifiants casseraient le suivi de progression
  for (const list of [questions, flashcards]) {
    const seen = new Set()
    for (const item of list) {
      if (seen.has(item.id)) fail(id, `doublon : "${(item.q ?? item.front).slice(0, 70)}"`)
      seen.add(item.id)
    }
  }
  // Un chapitre sans aucune question est probablement un oubli
  for (const ch of chapters) {
    if (!questions.some((q) => q.chapter === ch.id)) fail(`${id}/${ch.id}`, 'aucune question pour ce chapitre')
  }

  return {
    id,
    code: String(meta.code).trim(),
    name: String(meta.name).trim(),
    teacher: meta.teacher ? String(meta.teacher).trim() : undefined,
    color: meta.color ? String(meta.color).trim() : '#2547d0',
    description: String(meta.description ?? '').trim(),
    exam: meta.exam ? String(meta.exam).trim() : undefined,
    order: meta.order ?? 99,
    chapters,
    questions,
    flashcards,
    contexts,
    exercises,
    ...(fiche ? { fiche } : {}),
  }
}

const subjects = fs.readdirSync(CONTENT_DIR)
  .map((d) => path.join(CONTENT_DIR, d))
  .filter((d) => fs.statSync(d).isDirectory() && fs.existsSync(path.join(d, 'meta.yaml')))
  .map(buildSubject)
  .filter(Boolean)
  .sort((a, b) => a.order - b.order || a.code.localeCompare(b.code))

/* ------------------------------------------------------------------------- */
/* Glossaire commun                                                           */
/* ------------------------------------------------------------------------- */

const glossary = []
const glossaryFile = path.join(CONTENT_DIR, 'glossaire.md')
if (fs.existsSync(glossaryFile)) {
  const subjectIds = new Set(subjects.map((s) => s.id))
  for (const b of splitBlocks(glossaryFile)) {
    const where = `glossaire.md:${b.line}`
    const term = b.attrs.terme
    const def = joinLines(b.lines)
    if (!term) fail(where, 'entrée sans terme')
    if (!def) fail(where, `définition vide pour "${term}"`)
    if (b.attrs.subj && !subjectIds.has(b.attrs.subj)) fail(where, `matière inconnue "${b.attrs.subj}"`)
    const subject = subjects.find((s) => s.id === b.attrs.subj)
    if (b.attrs.ch && subject && !subject.chapters.some((c) => c.id === b.attrs.ch)) fail(where, `chapitre inconnu "${b.attrs.ch}"`)
    if (glossary.some((g) => g.term.toLowerCase() === term?.toLowerCase())) fail(where, `terme en double "${term}"`)
    glossary.push({
      term,
      aliases: b.attrs.alias ? b.attrs.alias.split('|').map((a) => a.trim()).filter(Boolean) : [],
      def,
      ...(b.attrs.subj ? { subject: b.attrs.subj } : {}),
      ...(b.attrs.ch ? { chapter: b.attrs.ch } : {}),
    })
  }
  glossary.sort((a, b) => a.term.localeCompare(b.term, 'fr', { sensitivity: 'base' }))
}

if (errors.length) {
  console.error(errors.join('\n'))
  console.error(`\n${errors.length} erreur(s) dans le contenu.`)
  process.exit(1)
}

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true })
fs.writeFileSync(OUT_FILE, JSON.stringify(subjects.map(({ order, ...s }) => s)))
fs.writeFileSync(GLOSSARY_FILE, JSON.stringify(glossary))

// Petit récapitulatif lisible
let totalQ = 0, totalF = 0
for (const s of subjects) {
  const byType = s.questions.reduce((acc, q) => ({ ...acc, [q.type]: (acc[q.type] ?? 0) + 1 }), {})
  totalQ += s.questions.length
  totalF += s.flashcards.length
  console.log(
    `${s.code.padEnd(6)} ${String(s.chapters.length).padStart(2)} chap. | ` +
    `${String(s.questions.length).padStart(4)} questions ${JSON.stringify(byType)} | ` +
    `${String(s.flashcards.length).padStart(3)} cartes | ${String(s.exercises.length).padStart(2)} exercices` +
    (s.fiche ? ' | fiche' : ''),
  )
}
console.log(`\nTotal : ${subjects.length} matières, ${totalQ} questions, ${totalF} flashcards, ${glossary.length} termes de glossaire`)
