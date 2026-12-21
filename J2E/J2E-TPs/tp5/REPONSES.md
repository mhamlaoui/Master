# TP5 - GraphQL : étape par étape + réponses

Pré-requis : clé TMDB dans `tp5/tmdb-key.env` → `TMDB_API_KEY=votre_jeton`
⚠️ La bibliothèque themoviedbapi envoie la clé en `Authorization: Bearer ...` : il faut le **« Jeton d'accès en lecture à l'API »**
(API Read Access Token, la longue chaîne qui commence par `eyJ`), PAS la « Clé d'API » courte de 32 caractères.
Lancement : configuration IntelliJ **TP5 - quarkusDev (port 8080)**
(ou fenêtre Gradle → `J2E-TPs > tp5 > Tasks > quarkus > quarkusDev`).
Arrêtez le TP2 avant : il utilise aussi le port 8080.

- **GraphiQL : http://localhost:8080/graphiql.html** (l'interface integree http://localhost:8080/q/graphql-ui
  est cassee dans Quarkus 3.40 : elle charge des versions incompatibles de GraphiQL et reste sur "Loading...")
- Schéma SDL : http://localhost:8080/graphql/schema.graphql
- Les requêtes de chaque exercice sont prêtes dans `tp5/requetes/*.graphql` (copier-coller dans GraphQL UI).

> ⚠️ Deux différences avec le sujet, vérifiées en lançant le projet :
> 1. `quarkus.smallrye-graphql.log-payload=query-only` fait **planter** Quarkus 3.40 ; la bonne valeur est `queryOnly`.
> 2. Quarkus ne lit **pas** tout seul un fichier `tmdb-key.env` (seul `.env` est lu automatiquement).
>    C'est `tp5/build.gradle` qui lit ce fichier et passe `TMDB_API_KEY` à `quarkusDev`.

---

## Exercice 1 — Mise en place
Fait : module `tp5` = copie du TP3 (les endpoints REST `/cinema/...` cohabitent avec GraphQL)
+ dépendances `quarkus-smallrye-graphql`, `quarkus-hibernate-validator`, `quarkus-cache`.

Test : `requetes/ex1-premiere-requete.graphql` → `query { nowPlaying(first: 3) { title } }`

## Exercice 2 — Un premier schéma
- `fr.unilim.cinegraph.tmdb` : les records (un par fichier) et **`TmdbGateway`**, qui réutilise `TmdbClient` du TP3.
  Chaque méthode écrit `[TMDB] GET ...` dans la console.
- `fr.unilim.cinegraph.api.FilmGraphQL` : `nowPlaying`, `film(id: ID!, language = "fr-FR")` (null si inconnu), `attribution: String!`.

**Q4. Traduction Java → SDL** (schéma réellement généré) :

| Java | SDL |
|---|---|
| `record Film(...)` | `type Film { ... }` (un champ par composant du record) |
| `String` / `Double` / `Integer` | `String` / `Float` / `Int` (nullables) |
| `int order` (type primitif) | `order: Int!` (un primitif ne peut pas être null) |
| `LocalDate` | scalaire `Date` (description « ISO-8601 ») |
| `List<Film>` | `[Film]` |
| `enum ImageSize` | `enum ImageSize { ORIGINAL W185 W500 }` |
| `@Id String id` | `id: ID` (en paramètre avec `@NonNull` : `id: ID!`) |
| `@NonNull` (aussi dans `List<@NonNull Person>`) | `!` → `[Person!]!` |
| `@DefaultValue("fr-FR") String language` | `language: String = "fr-FR"` |
| `@Description("...")` | texte `"..."` au-dessus du champ (visible dans l'autocomplétion) |
| méthode `@Query` | champ du type `Query` ; ses paramètres → arguments |
| méthode avec `@Source Film` | nouveau champ du type `Film` |

**Q5. Pourquoi ne pas exposer les classes de themoviedbapi ?**
Le schéma est un **contrat public** avec les clients. Si on exposait les classes de la bibliothèque :
le schéma changerait à chaque mise à jour de la bibliothèque (ou de TMDB), avec des centaines de champs inutiles,
des noms et des formats imposés (dates en texte, chemins d'images bruts...), et on ne pourrait plus changer de fournisseur.
`TmdbGateway` sert de **couche d'isolation** : on choisit nous-mêmes les types, les noms et ce qu'on montre.

## Exercice 3 — Le TP3 en une requête
Fait dans `FilmGraphQL` (cast, directors, runtime, genres, posterUrl) et `PersonGraphQL`
(birthday, placeOfBirth, biography, profileUrl) avec `@Source` ; `ImageSize` est devenu un enum GraphQL.
Requête : `requetes/ex3-scenario-tp3.graphql` (`ScenarioTP3`).

**Q3. Comparaison avec le TP3 (REST)**

| | TP3 (REST) | TP5 (GraphQL) |
|---|---|---|
| Requêtes HTTP du client | 3 (films → distribution → personne), + l'image | **1** |
| Enchaînement | **séquentiel** : il faut l'id du film pour demander la distribution, puis l'id de l'acteur... | un seul aller-retour ; c'est le serveur qui enchaîne |
| Taille des réponses | grosse : les 20 films avec tous leurs champs + toute la distribution | petite : uniquement les champs demandés (titre, rôle, nom, date, URL) |

(Côté serveur, il y a toujours ~3 appels à TMDB, mais ils sont faits par le serveur, pas par le navigateur.)

**Q4. Combien d'endpoints ?** En REST il faudrait **3 endpoints** différents (ou un seul qui renvoie tout = sur-chargement).
En GraphQL : **aucun de plus**. Le même schéma (`film` / `nowPlaying` + les champs) couvre les trois cas : c'est le client qui choisit les champs.

## Exercice 4 — Le langage de requête
Toutes les requêtes nommées sont dans `requetes/ex4-langage.graphql` :
variables (`Affiche`), alias (`matrix` / `inception`), fragment `InfosFilm on Film`,
introspection `__type(name: "Film")`, directive `@include(if: $avecSynopsis)`, champ inexistant `budget`.

**Q2. Code HTTP en cas d'erreur ?** Testé : **200 OK** quand même.
L'erreur est dans le tableau **`errors`** du JSON :
```json
{"errors":[{"message":"Validation error (FieldUndefined@[film/budget]) : Field 'budget' in type 'Film' is undefined",
  "locations":[{"line":1,"column":27}],
  "extensions":{"classification":"ValidationError"}}]}
```
Pour une erreur de validation, la requête n'est pas exécutée : il n'y a pas de `data`.
Pour une erreur pendant l'exécution (ex. TMDB injoignable), on a les deux : `data` avec le champ à `null`
et `errors` avec le `path` du champ en erreur (réponse partielle).

## Exercice 5 — Le problème N+1
Requête : `requetes/ex5-n-plus-1.graphql`.

**Q1.** 1 appel pour `nowPlaying`, puis **pour chacun des N films** : 1 appel `/movie/{id}` (runtime)
et 1 appel `/movie/{id}/credits` (directors) → **1 + 2N appels** (N = 20 → 41 appels).
C'est le **problème N+1** : 1 requête pour obtenir la liste, puis 1 requête supplémentaire **par élément**
pour chaque champ calculé. Le nombre d'appels (et le temps) grandit avec la taille de la liste.

**Q2.** Deuxième exécution : **plus aucune ligne `[TMDB]`** et une réponse quasi instantanée (tout vient du cache).
Mais la **première** exécution fait toujours 1 + 2N appels : le cache ne règle pas le problème N+1,
il évite seulement de refaire les mêmes appels.

**Q3. Une méthode de `TmdbGateway` qui appelle une autre de ses méthodes `@CacheResult` ?**
Le cache est un **intercepteur CDI** : il agit seulement quand l'appel passe par le *proxy* du bean
(un appel depuis une autre classe, via `@Inject`). Un appel interne `this.autreMethode()` ne passe pas
par le proxy → **le cache est ignoré** et TMDB est appelé à chaque fois.
C'est pour ça que `cast()` et `directors()` appellent chacune TMDB elles-mêmes,
au lieu d'appeler une méthode `credits()` en cache dans la même classe.
(Solution sinon : mettre la méthode en cache dans un autre bean.)

## Exercice 6 — Application React
Dossier `tp5-react/` : `cd tp5-react` puis `serve .` → http://localhost:3000
Une seule requête POST `/graphql` (fonction `graphql()` du sujet) avec la requête `ScenarioTP3`
et, pour chaque film : affiche, synopsis, durée, genres (+ la mention d'attribution TMDB).
On utilise Babel 7 (`@babel/standalone`) au lieu de Babel 6 du cours, car il comprend `async/await`.

## Exercice 8 — Pour les plus rapides
`FilmGraphQL.runtime(@Source List<Film> films)` : SmallRye appelle la méthode **une seule fois pour toute la liste** ;
les appels `/movie/{id}` partent **en parallèle** grâce au `ManagedExecutor`, et les résultats sont renvoyés dans le même ordre.

**Q1. Mesurer le gain** (à faire avec votre clé ; le cache doit être vide → redémarrez Quarkus entre deux mesures) :
1. Version exercice 5 : dans `FilmGraphQL`, commentez la méthode `runtime(@Source List<Film>)` et décommentez
   la version `runtime(@Source Film)` juste au-dessus. Lancez la requête de l'exercice 5 et notez le temps.
2. Remettez la version batch, redémarrez, relancez et notez le temps.

Mesure depuis PowerShell :
```powershell
Measure-Command { Invoke-RestMethod http://localhost:8080/graphql -Method Post -ContentType 'application/json' -Body '{"query":"{ nowPlaying { title runtime directors { name } } }"}' }
```
On attend : les N appels `runtime` ne s'additionnent plus (≈ la durée d'un seul appel au lieu de N).
Le nombre d'appels à TMDB reste le même : le gain porte sur le **temps**.
Les `directors` restent séquentiels ; on pourrait les passer en batch de la même façon.
