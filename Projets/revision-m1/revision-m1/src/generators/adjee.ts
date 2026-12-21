/**
 * Générateurs d'exercices — Applications distribuées (Jakarta EE).
 * Annotation JAX-RS adaptée à une URL, méthode HTTP d'une opération CRUD,
 * URI complète d'une méthode à partir des @Path.
 */
import type { Generator } from '@/lib/types'
import { pick, shuffle } from '@/lib/random'
import { steps } from './explain'

const RESOURCES = ['livres', 'clients', 'commandes', 'utilisateurs', 'produits', 'films']
const PARAMS = ['titre', 'nom', 'id', 'ville', 'auteur', 'annee']

export const adjeeGenerators: Generator[] = [
  {
    id: 'adjee-param',
    subject: 'adjee',
    chapter: 'rest',
    title: 'Quelle annotation de paramètre ?',
    description: 'Choisir @QueryParam, @PathParam ou @MatrixParam d’après l’URL appelée.',
    make: (rand) => {
      const res = pick(rand, RESOURCES)
      const p = pick(rand, PARAMS)
      const kind = pick(rand, ['query', 'path', 'matrix'] as const)
      const value = pick(rand, ['Zola', '42', 'Limoges', '2026'])
      const url = kind === 'query' ? `/${res}?${p}=${value}` : kind === 'path' ? `/${res}/${value}` : `/${res};${p}=${value}`
      const path = kind === 'path' ? `@Path("/${res}/{${p}}")` : `@Path("/${res}")`
      const choices = ['`@QueryParam`', '`@PathParam`', '`@MatrixParam`', '`@HeaderParam`']
      const correct = kind === 'query' ? 0 : kind === 'path' ? 1 : 2
      return {
        id: '', subject: 'adjee', chapter: '', level: 1, type: 'mcq',
        q: `La méthode est annotée ${path.replace(/^/, '`').replace(/$/, '`')} et le client appelle \`${url}\`. Quelle annotation récupère la valeur \`${value}\` dans le paramètre Java \`${p}\` ?`,
        choices,
        answer: [correct],
        ordered: true,
        explain: steps(
          'On regarde OÙ se trouve la valeur dans l’URL : après `?` → paramètre de requête ; à la place d’un `{…}` du `@Path` → paramètre de chemin ; après `;` → paramètre matriciel.',
          [
            `URL appelée : \`${url}\`, chemin déclaré : \`${path}\`.`,
            kind === 'query'
              ? `\`${value}\` suit \`?${p}=\` : c’est un paramètre de requête (les suivants seraient séparés par \`&\`).`
              : kind === 'path'
                ? `\`${value}\` occupe la place de \`{${p}}\` dans le chemin : c’est un paramètre de chemin.`
                : `\`${value}\` suit \`;${p}=\` : c’est un paramètre matriciel.`,
            `Annotation : \`${choices[correct].replace(/`/g, '')}("${p}")\` devant le paramètre Java.`,
          ],
          choices[correct],
        ),
      }
    },
  },
  {
    id: 'adjee-crud',
    subject: 'adjee',
    chapter: 'rest',
    title: 'Méthode HTTP d’une opération',
    description: 'Associer une opération CRUD sur une ressource à sa méthode HTTP REST.',
    make: (rand) => {
      const res = pick(rand, RESOURCES)
      const ops = [
        { label: `consulter la liste des ${res}`, m: 'GET' },
        { label: `créer un nouvel élément dans ${res}`, m: 'POST' },
        { label: `mettre à jour un élément existant de ${res}`, m: 'PUT' },
        { label: `supprimer un élément de ${res}`, m: 'DELETE' },
      ]
      const op = pick(rand, ops)
      const choices = shuffle(['GET', 'POST', 'PUT', 'DELETE'], rand)
      return {
        id: '', subject: 'adjee', chapter: '', level: 1, type: 'mcq',
        q: `Dans un service REST CRUD, quelle méthode HTTP utiliser pour ${op.label} ?`,
        choices,
        answer: [choices.indexOf(op.m)],
        explain: steps(
          'Chaque opération CRUD correspond à un verbe HTTP : Create → POST, Read → GET, Update → PUT, Delete → DELETE.',
          [
            `L’opération demandée : ${op.label}, soit ${op.m === 'GET' ? 'une lecture (Read)' : op.m === 'POST' ? 'une création (Create)' : op.m === 'PUT' ? 'une mise à jour (Update)' : 'une suppression (Delete)'}.`,
            op.m === 'GET' ? 'GET ne modifie rien côté serveur (sûr et idempotent).' : op.m === 'POST' ? 'POST crée une ressource dont le serveur choisit l’identifiant ; réponse 201 Created.' : op.m === 'PUT' ? 'PUT remplace la ressource désignée par l’URL ; le répéter donne le même résultat (idempotent).' : 'DELETE supprime la ressource désignée ; réponse 204 No Content en général.',
          ],
          op.m,
        ),
      }
    },
  },
  {
    id: 'adjee-uri',
    subject: 'adjee',
    chapter: 'rest',
    title: 'URI d’une méthode JAX-RS',
    description: 'Concaténer le @Path de la classe et celui de la méthode.',
    make: (rand) => {
      const cls = pick(rand, RESOURCES)
      const sub = pick(rand, ['recherche', 'stats', 'actifs', 'export', 'top'])
      const withParam = rand() < 0.5
      const p = pick(rand, PARAMS)
      const value = pick(rand, ['Zola', '42', 'Limoges'])
      const methodPath = withParam ? `/${sub}/{${p}}` : `/${sub}`
      const uri = withParam ? `/${cls}/${sub}/${value}` : `/${cls}/${sub}`
      return {
        id: '', subject: 'adjee', chapter: '', level: 1, type: 'input',
        q: `Classe annotée \`@Path("/${cls}")\`, méthode \`@GET @Path("${methodPath}")\`. Quelle URI (chemin seul) appelle cette méthode${withParam ? ` avec ${p} = ${value}` : ''} ?`,
        accept: [uri, uri.slice(1)],
        explain: steps(
          'L’URI d’une méthode est le `@Path` de la classe suivi du `@Path` de la méthode ; un segment `{…}` est remplacé par la valeur.',
          [
            `Classe : \`/${cls}\` ; méthode : \`${methodPath}\`.`,
            `Concaténation : \`/${cls}${methodPath}\`.`,
            ...(withParam ? [`On remplace \`{${p}}\` par \`${value}\`.`] : []),
          ],
          `\`${uri}\``,
        ),
      }
    },
  },
  {
    id: 'adjee-useeffect',
    subject: 'adjee',
    chapter: 'react',
    title: 'Quand s’exécute useEffect ?',
    description: 'Prévoir le nombre d’exécutions d’un effet selon son tableau de dépendances.',
    make: (rand) => {
      const deps = pick(rand, ['none', 'empty', 'a', 'b'] as const)
      // Scénario : montage, puis n1 changements de a et n2 changements de b (chacun provoque un rendu)
      const n1 = pick(rand, [1, 2, 3])
      const n2 = pick(rand, [1, 2, 3])
      const code = deps === 'none' ? 'useEffect(f)' : deps === 'empty' ? 'useEffect(f, [])' : `useEffect(f, [${deps}])`
      const value = deps === 'none' ? 1 + n1 + n2 : deps === 'empty' ? 1 : 1 + (deps === 'a' ? n1 : n2)
      return {
        id: '', subject: 'adjee', chapter: '', level: 2, type: 'input',
        q: `Un composant contient \`${code}\` et deux états \`a\` et \`b\`. Après le montage, \`a\` change ${n1} fois et \`b\` change ${n2} fois (un rendu à chaque changement). Combien de fois \`f\` s’exécute-t-elle au total ?`,
        accept: [String(value)],
        numeric: true,
        explain: steps(
          'Un effet s’exécute toujours au montage ; ensuite, cela dépend de son tableau de dépendances : sans tableau, après chaque rendu ; tableau vide, plus jamais ; `[x]`, à chaque rendu où `x` a changé.',
          [
            'Montage : 1 exécution.',
            deps === 'none'
              ? `Pas de tableau : une exécution par rendu, soit ${n1} (changements de a) + ${n2} (changements de b).`
              : deps === 'empty'
                ? 'Tableau vide : aucune exécution après le montage.'
                : `Tableau \`[${deps}]\` : seulement les ${deps === 'a' ? n1 : n2} rendus où \`${deps}\` a changé ; les changements de \`${deps === 'a' ? 'b' : 'a'}\` sont ignorés.`,
            `Total : ${value}.`,
          ],
          String(value),
        ),
      }
    },
  },
]
