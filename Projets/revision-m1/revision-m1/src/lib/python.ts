/**
 * Exécution de Python dans le navigateur, avec Pyodide (CPython compilé en WebAssembly).
 *
 * - Pyodide n'est chargé qu'au premier clic sur « Exécuter » (une dizaine de Mo).
 * - Les modules importés par le code (numpy, pandas…) sont téléchargés à la demande.
 * - Chaque exécution part d'un espace de noms vide : les cellules ne partagent rien.
 * - Sans connexion (ou si le site bloque le chargement), on renvoie une erreur lisible
 *   et l'interface garde la vérification des trous, qui ne demande aucune exécution.
 */
const PYODIDE_VERSION = '0.29.4'
/**
 * Deux adresses possibles pour le même Pyodide : la distribution complète (avec numpy,
 * pandas…) puis le paquet npm. Certains hébergeurs n'autorisent que l'une des deux.
 */
const SOURCES = [
  `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`,
  `https://cdn.jsdelivr.net/npm/pyodide@${PYODIDE_VERSION}/`,
]

interface Pyodide {
  runPythonAsync: (code: string, opts?: { globals?: unknown }) => Promise<unknown>
  loadPackagesFromImports: (code: string) => Promise<void>
  setStdout: (o: { batched: (s: string) => void }) => void
  setStderr: (o: { batched: (s: string) => void }) => void
  globals: { get: (name: string) => { (): unknown } }
}

let loading: Promise<Pyodide> | null = null

/** Ajoute la balise <script> de Pyodide et attend qu'elle soit chargée */
function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = () => resolve()
    script.onerror = () => {
      script.remove()
      reject(new Error(`chargement impossible : ${src}`))
    }
    document.head.appendChild(script)
  })
}

/** Charge Pyodide une seule fois (en essayant chaque source tour à tour) */
function loadPyodideOnce(): Promise<Pyodide> {
  if (loading) return loading
  loading = (async () => {
    let lastError: unknown
    for (const indexURL of SOURCES) {
      try {
        await loadScript(`${indexURL}pyodide.js`)
        const load = (window as unknown as { loadPyodide: (o: { indexURL: string }) => Promise<Pyodide> }).loadPyodide
        return await load({ indexURL })
      } catch (e) {
        lastError = e // on essaie la source suivante
      }
    }
    throw lastError
  })().catch((e) => {
    loading = null // on pourra réessayer plus tard
    throw e
  })
  return loading
}

export interface RunResult {
  ok: boolean
  /** tout ce que le programme a affiché (print), puis l'éventuelle erreur */
  output: string
}

/**
 * Exécute `code` (puis `tests`, s'il y en a, dans le même espace de noms).
 * `onStatus` informe l'interface des étapes lentes (premier chargement, paquets).
 */
export async function runPython(code: string, tests = '', onStatus?: (s: string) => void): Promise<RunResult> {
  let out = ''
  let py: Pyodide
  try {
    onStatus?.('Chargement de Python dans le navigateur (la première fois seulement)…')
    py = await loadPyodideOnce()
  } catch {
    return {
      ok: false,
      output: 'Impossible de charger Python ici (pas de connexion, ou chargement bloqué par le site). La vérification des trous reste disponible.',
    }
  }
  py.setStdout({ batched: (s) => (out += s + '\n') })
  py.setStderr({ batched: (s) => (out += s + '\n') })
  try {
    onStatus?.('Installation des modules importés…')
    await py.loadPackagesFromImports(code + '\n' + tests)
    onStatus?.('Exécution…')
    // Un dictionnaire neuf à chaque exécution : pas de variables qui traînent d'une fois à l'autre
    const globals = (py.globals.get('dict') as () => unknown)()
    await py.runPythonAsync(code, { globals })
    if (tests.trim()) {
      await py.runPythonAsync(tests, { globals })
      out += '✔ Tous les tests passent.\n'
    }
    return { ok: true, output: out }
  } catch (e) {
    // On ne garde que la fin du message Python (la ligne utile : AssertionError, NameError…)
    const msg = String((e as Error).message ?? e)
    const lines = msg.trim().split('\n')
    const useful = lines.slice(Math.max(0, lines.findIndex((l) => l.startsWith('  File "<exec>"')))).join('\n')
    return { ok: false, output: out + (useful || msg) }
  }
}
