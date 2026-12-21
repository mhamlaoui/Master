## OpenAPI : décrire un contrat REST

**OpenAPI Specification** (OAS, anciennement **Swagger**) est une spécification **standard** pour décrire des API REST, en **JSON ou YAML**. Elle décrit le **contrat** entre client et serveur.

- **Top-down** : on écrit la spécification **avant** de coder (ou de générer) l’API.
- **Bottom-up** : on **génère** la spécification à partir du code existant (Quarkus le fait avec l’extension `smallrye-openapi`).

Le contrat est centré sur l’**opération** = couple **chemin × méthode HTTP**. Les représentations sont décrites en **JSON Schema** (OAS 3.1), et leur forme est fixée **par le producteur** pour chaque réponse.

```yaml
openapi: 3.1.0            # version de la spécification (pas de rétrocompatibilité garantie)
info:                     # métadonnées (obligatoire)
  title: Sample API
  version: 0.1.9          # version de VOTRE API, sans lien avec celle d'OpenAPI
servers:                  # URL racine(s) de l'API
  - url: http://api.example.com/v1
    description: Main (production) server
  - url: http://staging-api.example.com
paths:                    # ressources et opérations
  /users/{id}:
    get:
      summary: Returns a user.
      parameters:
        - name: id
          in: path
          required: true
          schema: { type: integer }
      responses:
        '200':
          description: a user
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        default:
          description: Unexpected error
components:
  schemas:
    User:
      type: object
      properties:
        id: { type: integer }
        name: { type: string }
```

| Champ | Rôle |
|---|---|
| `openapi` | version de la spécification utilisée ; la **3.0.0** marque la rupture avec Swagger |
| `info` | `title`, `summary`, `description`, `termsOfService`, `contact` (`name`, `url`, `email`), `license`, `version` |
| `servers` | URL de base (absolue ou relative, seul `url` est obligatoire) ; plusieurs serveurs pour la **reprise sur erreur** ; **variables** (`{username}`, `{port}` avec `enum` et `default`) ; absent : URL par défaut du serveur |
| `paths` | chemins **relatifs à l’URL du serveur**, avec templates `{id}` |
| opérations | `get`, `post`, `put`, `delete`, `patch`, `head`, `options`, `trace` ; **une seule** opération de chaque méthode par chemin |
| `responses` | par code de statut (inutile de tous les décrire) et `default` pour le reste |
| `components` | schémas réutilisables, référencés par `$ref` |

| Forces | Faiblesses |
|---|---|
| exploite pleinement **HTTP** (méthodes, statuts, cache, négociation de contenu) : interopérable avec CDN, passerelles, proxys | forme des réponses **fixée par le producteur** : **sur-extraction** (trop de champs) ou **sous-extraction** (plusieurs appels) |
| contrat **lisible**, revu **avant** l’implémentation | relations décrites mais **non navigables en une requête** (`links` reste déclaratif) |
| **JSON Schema** : validation exécutable des deux côtés | aucune mesure native de l’usage réel des champs |

Problème de fond : plusieurs clients (application web, mobile, tableau de bord) ont des besoins de **granularité, volume et fréquence** différents. Qui fixe le contrat : le **producteur**, qui connaît les données, ou le **consommateur**, qui connaît ses besoins ?

## GraphQL : le client choisit la forme

**GraphQL** est un **langage de requête** transporté par HTTP, développé par **Facebook en 2012** pour le mobile ; spécification complète et implémentation de référence (**graphql-js**) en **2015**.

- Le serveur publie un **graphe typé** des données (le **schéma**, écrit en **SDL**).
- Le client sélectionne **le sous-graphe** dont il a besoin, **en une requête**, et la réponse a **exactement la même structure** que la requête.
- **Un seul point d’accès** : `POST /graphql`.

```graphql
query {
  book(id: "42") {
    title
    author { name }
  }
}
```

```json
{ "data": { "book": { "title": "Germinal", "author": { "name": "Émile Zola" } } } }
```

Traitement côté serveur : **analyse syntaxique** (texte → AST) → **validation** contre le schéma (si invalide : erreurs seules) → **exécution** (un **résolveur par champ**) → **sérialisation** en JSON `{data, errors}`.

### Le système de types (SDL)

```graphql
scalar Date                                   # scalaire personnalisé
enum LoanStatus { ACTIVE RETURNED OVERDUE }
interface Node { id: ID! }                    # contrat partagé entre types

type Book implements Node {
  id: ID!
  title: String!                              # ! = non nul
  year: Int                                   # nullable par défaut
  authors: [Author!]!                         # liste non nulle d'éléments non nuls
  loans(status: LoanStatus): [Loan!]!         # champ paramétré
}
union SearchResult = Book | Author            # alternative sans champ commun
input BorrowInput { bookId: ID! memberId: ID! dueDate: Date }
```

- **Cinq scalaires natifs** : `Int`, `Float`, `String`, `Boolean`, `ID`.
- Types d’**entrée** (`input`) et de **sortie** (`type`) sont **disjoints** : un `type` ne peut pas servir d’argument.
- **Nullable par défaut** (sauf `!`) : cela permet des **résultats partiels**.

| Opération | Rôle | Transport |
|---|---|---|
| `query` | lecture | HTTP `POST` ou `GET` |
| `mutation` | modifications, exécutées **séquentiellement** | `POST` |
| `subscription` | abonnement à un flux | WebSocket, SSE |

### Requêtes avancées

```graphql
query BookPage($id: ID!, $withLoans: Boolean = false) {   # opération nommée + variables
  book(id: $id) {
    ...BookCore                                           # fragment réutilisable
    principal: authors { name }                           # alias
    loans(status: ACTIVE) @include(if: $withLoans) { dueDate }   # directive
  }
  search(text: "Zola") {
    __typename
    ... on Book { title year }                            # fragments en ligne (union)
    ... on Author { name }
  }
}
fragment BookCore on Book { id title year }
```

- **Alias** : interroger deux fois le même champ avec des arguments différents (`first: book(id: "42") { title }  second: book(id: "43") { title }`).
- **Fragment** : ensemble de champs **nommé et typé**, étalé avec `...` ; il est **rejeté à la validation** s’il ne correspond pas au type.
- **`__typename`** renvoie le **nom du type réel** : indispensable pour qu’un client distingue les éléments d’une union (un champ `null` ne permet pas de deviner le type).

### Résolveurs et erreurs

Chaque champ a une **fonction résolveur** ; le résultat d’un résolveur devient le **parent** des champs en dessous. Le coût d’exécution **dépend de la requête du client**, et il n’y a **aucune vision globale** (pas de jointure automatique : risque du problème N+1).

Une réponse peut contenir **à la fois des données et des erreurs** :

- **erreurs de requête** (syntaxe, validation) : pas de `data` ;
- **erreurs de champ** : `data` présent, partiellement rempli ou `null`.

```json
{ "message": "Service biographique indisponible",
  "locations": [{ "line": 1, "column": 38 }],
  "path": ["bovary", "authors", 0, "biography"],
  "extensions": { "code": "UNAVAILABLE" } }
```

`message` est le **seul champ obligatoire** (destiné au développeur) ; `locations` pointe dans le **texte de la requête**, `path` dans la **réponse**, `extensions` est libre.

**Propagation du null** : si un champ non nul (`!`) vaut `null`, le `null` **remonte au parent**, récursivement jusqu’au premier élément nullable. Pour une erreur sur `biography` d’un auteur :

| Schéma | Résultat |
|---|---|
| `authors: [Author!]!` | `{ "book": null }` : **le livre disparaît** |
| `authors: [Author]!` | `{ "book": { "title": "Madame Bovary", "authors": [null] } }` : **seul l’auteur** disparaît |
| `books: [Book!]!` (requête `books { … }`) | `data: null` : **tout disparaît** |

## Architecture cible

```mermaid
%% L’architecture cible : GraphQL pour les clients internes, REST/OpenAPI pour les services et les partenaires
flowchart TB
  W[web] & Mo[mobile] & T[tableau de bord] --> BFF[BFF GraphQL]
  P[partenaires] --> GW[passerelle publique]
  BFF --> S1[service A<br/>REST OpenAPI]
  BFF --> S2[service B<br/>REST OpenAPI]
  GW --> S1
  GW --> S2
  classDef acc fill:#fffff6,stroke:#00000e
  class BFF,GW acc
```

- Un **BFF GraphQL** (*Backend For Frontend*) agrège pour les clients internes (web, mobile, tableau de bord) : une requête → N services métier.
- Les **services métier** exposent du **REST décrit en OpenAPI 3.1**.
- Une **passerelle publique** (routage, sécurité, quotas) expose aux **partenaires** un sous-ensemble **contractualisé en OpenAPI**, versionné et publié en CI.

> [!exam] À retenir
> - OpenAPI : contrat par opération (chemin × méthode), `info`, `servers`, `paths`, `responses`, `components` + JSON Schema ; top-down ou bottom-up ; forme fixée par le producteur.
> - GraphQL : un point d’accès, schéma SDL, le client choisit la forme ; `query` / `mutation` / `subscription` ; alias, variables, fragments, `__typename`.
> - Nullable par défaut ; erreurs dans `errors` à côté de `data` ; un `null` sur un champ `!` remonte au parent nullable.
