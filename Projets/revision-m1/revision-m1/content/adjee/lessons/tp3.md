## Ce que travaille ce TP

> [!enonce] Énoncé du TP 3 — API REST externes avec RESTEasy Reactive
> Manipuler des services web REST externes depuis un serveur Quarkus, avec la bibliothèque RESTEasy Reactive (anciennement JAX-RS).

Jusqu’ici, notre serveur Quarkus **répondait** à des requêtes. Dans ce TP, il devient aussi **client** : il interroge une API REST externe, celle de **The Movie Database (TMDB)**, puis expose **ses propres** endpoints, qu’un front React utilisera.

```mermaid
%% Le serveur Quarkus est un intermédiaire : React ne parle qu'à lui, lui seul parle à TMDB
flowchart LR
  R["Front React<br/>localhost:5173"] -- "GET /films/…<br/>(notre API)" --> Q["Quarkus<br/>localhost:8081<br/>détient la clé TMDB"]
  Q -- "GET api.themoviedb.org/3/…<br/>avec la clé" --> T["API TMDB"]
  T -- "JSON" --> Q
  Q -- "JSON simplifié" --> R
  classDef acc fill:#dbeafe,stroke:#2563eb
  class Q acc
```

**Pourquoi un intermédiaire, plutôt que React → TMDB directement ?**

- **La clé reste secrète** : tout ce qui est dans le code du front est lisible par n’importe qui (F12) ; la clé TMDB doit donc rester sur le serveur.
- **Notre propre contrat** : le front reçoit des objets simples, choisis par nous (titre, nom, date), et ne dépend pas du format de TMDB ; si TMDB change, seul le serveur est à modifier.
- **Traitement et cache** : le serveur peut filtrer, combiner plusieurs appels, et garder les réponses en base (exercice 4).

## Exercice 1 — Découvrir l’API TMDB

> [!enonce] Énoncé — Exercice 1 (mise en place)
> Ajouter `implementation("io.quarkus:quarkus-rest")` au `build.gradle`. Créer un compte sur The Movie Database (TMDB), demander une clé de développeur (application personnelle, URL `http://localhost/`), puis tester des requêtes (`https://api.themoviedb.org/3/...?api_key=…`) : `/search/movie`, `/search/tv`, `/movie/{movie_id}`. Les réponses sont en JSON.

**La clé.** Une fois le compte créé, la page des paramètres de l’API donne deux choses : une **clé d’API** (courte, à passer dans l’URL : `?api_key=…`) et un **jeton d’accès en lecture** (long, commence par `eyJ…`, à passer dans un en-tête `Authorization: Bearer …`). Les deux donnent accès aux mêmes données ; la bibliothèque Java de l’exercice 2 utilise le **jeton**.

**Les requêtes utiles**, à tester d’abord dans le navigateur (on y voit directement le JSON) :

| besoin | requête (préfixe `https://api.themoviedb.org/3`) | ce qu’on lit dans la réponse |
|---|---|---|
| détail d’un film | `/movie/550?api_key=…` | `title`, `overview`, `release_date` |
| recherche de films | `/search/movie?query=dune&api_key=…` | tableau `results` |
| recherche de séries | `/search/tv?query=…&api_key=…` | tableau `results` |
| films à l’affiche en France | `/movie/now_playing?language=fr-FR&region=FR&api_key=…` | tableau `results` (champ `id` de chaque film) |
| distribution d’un film | `/movie/{id}/credits?api_key=…` | tableau `cast` (champs `id`, `name`, `character`) |
| détails d’une personne | `/person/{id}?language=fr-FR&api_key=…` | `birthday`, `profile_path` |
| photo d’une personne | `https://image.tmdb.org/t/p/w185` + `profile_path` | une image |

**Les paramètres de chemin.** Dans `/movie/{movie_id}`, la partie entre accolades est à **remplacer** par une valeur : `/movie/550` est le film d’identifiant 550 (*Fight Club*). Les paramètres après `?` (`language`, `region`, `query`) sont des paramètres de **requête**.

> [!tip] Méthode
> Avant d’écrire du Java, enchaîner **à la main** les quatre requêtes de l’exercice 2 dans le navigateur : `now_playing` → noter l’`id` du premier film → `credits` de ce film → noter l’`id` du premier acteur → `person` de cet acteur. On sait alors exactement quelles URL et quels champs utiliser.

## Exercice 2 — L’application Quarkus

> [!enonce] Énoncé — Exercice 2 (application Quarkus)
> Réaliser une application Quarkus permettant de :
>
> - récupérer la liste des films à l’affiche cette semaine, en français ;
> - obtenir la distribution du premier film obtenu ;
> - obtenir la date de naissance de la première personne de cette distribution ;
> - (facultatif) visualiser sa photo.
>
> Tester d’abord les URL dans un navigateur. Écrire une classe d’interface avec TMDB en s’appuyant sur la bibliothèque cliente `uk.co.conoregan:themoviedbapi:3.1.0`, puis exposer ces fonctionnalités par son propre service REST (endpoint RESTEasy Reactive).

### L’organisation en deux classes

On sépare, comme au TP 1, la **logique** (parler à TMDB) du **guichet** (les endpoints REST) :

| classe | rôle | annotations clés |
|---|---|---|
| `TmdbService` | seule classe qui parle à TMDB, via la bibliothèque cliente | `@ApplicationScoped`, `@ConfigProperty`, `@PostConstruct` |
| `FilmResource` | expose **nos** endpoints REST, appelle `TmdbService`, renvoie des objets simples | `@Path`, `@GET`, `@PathParam`, `@Produces` |

### Étape 1 — Dépendances et configuration

```groovy
dependencies {
    implementation enforcedPlatform("${quarkusPlatformGroupId}:${quarkusPlatformArtifactId}:${quarkusPlatformVersion}")
    implementation 'io.quarkus:quarkus-rest'                     // nos endpoints REST
    implementation 'io.quarkus:quarkus-rest-jsonb'               // réponses en JSON
    implementation 'io.quarkus:quarkus-arc'                      // CDI (@Inject...)
    implementation 'uk.co.conoregan:themoviedbapi:3.1.0'         // client Java pour TMDB
}
```

Pas de base de données dans cet exercice : inutile de garder `quarkus-hibernate-orm-panache` et `quarkus-jdbc-h2` copiés du TP 2 (ils ralentissent le démarrage et réclament une configuration de base).

```properties
# src/main/resources/application.properties
tmdb.token=eyJhbGciOiJIUzI1NiJ9...          # le jeton d'accès TMDB (ne jamais le mettre dans le code)
quarkus.http.port=8081                        # 8081 : pour ne pas gêner la bibliothèque sur 8080
quarkus.http.cors.enabled=true                # le front React (autre port) pourra appeler l'API
quarkus.http.cors.origins=http://localhost:5173
```

`tmdb.token` est une propriété **à nous** : on lui donne le nom qu’on veut, et on la lira dans le code avec `@ConfigProperty`. Le jeton reste ainsi **en dehors du code source** (on peut l’exclure du dépôt Git, ou le passer par une variable d’environnement `TMDB_TOKEN`, que Quarkus associe automatiquement à `tmdb.token`).

### Étape 2 — `TmdbService` : la seule classe qui parle à TMDB

```java
package com.example;

// TmdbApi, Movie, Cast (celui du paquet model.movies), PersonDb, TmdbException :
// classes de la bibliothèque cliente ; IntelliJ ajoute les imports avec Alt+Entrée
import jakarta.annotation.PostConstruct;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import java.util.List;

@ApplicationScoped                               // une seule instance pour toute l'application
public class TmdbService {

    private static final String LANGUE = "fr-FR";
    private static final String REGION = "FR";

    @ConfigProperty(name = "tmdb.token")         // valeur lue dans application.properties
    String token;

    private TmdbApi api;                         // objet principal de la bibliothèque cliente

    @PostConstruct                               // appelée APRÈS l'injection de "token"
    void init() {
        api = new TmdbApi(token);
    }

    /* 1. Films à l'affiche en France cette semaine (première page de résultats) */
    public List<Movie> filmsALAffiche() throws TmdbException {
        return api.getMovieLists().getNowPlaying(LANGUE, 1, REGION).getResults();
    }

    /* 2. Distribution (acteurs) d'un film, par son identifiant TMDB */
    public List<Cast> distribution(int idFilm) throws TmdbException {
        return api.getMovies().getCredits(idFilm, LANGUE).getCast();
    }

    /* 3. et 4. Détails d'une personne : date de naissance, chemin de la photo */
    public PersonDb personne(int idPersonne) throws TmdbException {
        return api.getPeople().getDetails(idPersonne, LANGUE);
    }
}
```

**Les trois annotations, et pourquoi `@PostConstruct`.**

- `@ApplicationScoped` : Quarkus crée **une seule** instance de `TmdbService` et la donne à quiconque la demande avec `@Inject`. L’objet `TmdbApi` n’est donc créé qu’une fois.
- `@ConfigProperty(name = "tmdb.token")` : Quarkus remplit le champ `token` avec la valeur du fichier de configuration.
- `@PostConstruct` : on ne peut **pas** créer le `TmdbApi` dans le constructeur, car à ce moment-là `token` est encore `null` (Quarkus remplit les champs injectés **après** avoir construit l’objet). Une méthode `@PostConstruct` est appelée automatiquement **juste après** les injections : `token` y est disponible.

**Comment se lit un appel** comme `api.getMovies().getCredits(idFilm, LANGUE).getCast()` : `getMovies()` donne la partie de l’API qui concerne les films ; `getCredits(…)` fait la requête HTTP `GET /movie/{id}/credits` et transforme le JSON reçu en objet Java `Credits` ; `getCast()` en extrait la liste des acteurs. La bibliothèque cliente fait pour nous la construction de l’URL, l’en-tête d’authentification et la conversion du JSON.

### Étape 3 — `FilmResource` : nos endpoints

Plutôt que de renvoyer tels quels les gros objets de la bibliothèque (des dizaines de champs), on renvoie de **petits objets à nous**, avec seulement ce dont le front a besoin. Les `record` Java sont parfaits pour cela : une ligne déclare une classe avec ses champs, son constructeur et ses accesseurs, et JSON-B la transforme en JSON.

```java
package com.example;

// + imports de PersonDb et TmdbException (bibliothèque cliente)
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/films")
@Produces(MediaType.APPLICATION_JSON)          // valable pour toutes les méthodes de la classe
public class FilmResource {

    /* Nos objets de réponse (notre contrat avec le front) */
    public record Film(int id, String titre) {}
    public record Acteur(int id, String nom, String role) {}
    public record Personne(int id, String nom, String naissance, String photo) {}

    private static final String IMAGES = "https://image.tmdb.org/t/p/w185";

    @Inject
    TmdbService tmdb;

    /* GET /films/a-l-affiche */
    @GET
    @Path("/a-l-affiche")
    public List<Film> aLAffiche() throws TmdbException {
        return tmdb.filmsALAffiche().stream()
                   .map(m -> new Film(m.getId(), m.getTitle()))
                   .toList();
    }

    /* GET /films/550/distribution */
    @GET
    @Path("/{id}/distribution")
    public List<Acteur> distribution(@PathParam("id") int id) throws TmdbException {
        return tmdb.distribution(id).stream()
                   .map(c -> new Acteur(c.getId(), c.getName(), c.getCharacter()))
                   .toList();
    }

    /* GET /films/personnes/819 */
    @GET
    @Path("/personnes/{id}")
    public Personne personne(@PathParam("id") int id) throws TmdbException {
        PersonDb p = tmdb.personne(id);
        String photo = p.getProfilePath() == null ? null : IMAGES + p.getProfilePath();
        return new Personne(p.getId(), p.getName(), p.getBirthday(), photo);
    }
}
```

**Lecture des annotations.**

- `@Path("/films")` sur la classe, puis `@Path("/{id}/distribution")` sur la méthode : les chemins **s’ajoutent** (`/films/{id}/distribution`).
- `{id}` dans le chemin + `@PathParam("id") int id` : Quarkus extrait le morceau d’URL et le convertit en `int`. Pour `GET /films/550/distribution`, `id` vaut 550.
- `@Produces(MediaType.APPLICATION_JSON)` sur la classe : toutes les méthodes répondent en JSON. Sans `@Produces`, Quarkus ne sait pas toujours quel format produire, et l’on obtient des réponses vides ou des erreurs 500.
- `.stream().map(...).toList()` : on **transforme** chaque objet de la bibliothèque en notre petit objet (comme le `map` de JavaScript).

**La photo** : TMDB ne renvoie qu’un **chemin** (`/abc123.jpg`) ; l’image complète est à l’adresse `https://image.tmdb.org/t/p/w185/abc123.jpg` (`w185` = largeur 185 pixels). Le serveur construit l’URL complète, le front n’a plus qu’à l’afficher.

**Les erreurs.** Si TMDB répond une erreur (film inexistant, jeton invalide), la bibliothèque lève une `TmdbException` ; non rattrapée, elle donne une erreur 500. On peut la traduire en 404 (`throw new NotFoundException("Film introuvable : " + id)`), ce qui est plus juste pour un identifiant inconnu.

### Étape 4 — Tester l’enchaînement demandé

```text
curl http://localhost:8081/films/a-l-affiche
  -> [{"id":1184918,"titre":"..."}, ...]                  noter l'id du PREMIER film

curl http://localhost:8081/films/1184918/distribution
  -> [{"id":1245,"nom":"...","role":"..."}, ...]          noter l'id de la PREMIÈRE personne

curl http://localhost:8081/films/personnes/1245
  -> {"id":1245,"nom":"...","naissance":"1984-11-22","photo":"https://image.tmdb.org/t/p/w185/..."}
```

(Les identifiants changent chaque semaine, puisque les films à l’affiche changent.)

> [!tip] Variante : le REST Client de Quarkus
> Au lieu d’une bibliothèque cliente toute faite, Quarkus peut générer un client à partir d’une **interface annotée** (extension `quarkus-rest-client-jsonb`) : on décrit les requêtes avec les mêmes annotations que pour un serveur, et Quarkus écrit le code.
>
> ```java
> @RegisterRestClient(configKey = "tmdb")              // URL de base : quarkus.rest-client.tmdb.url
> @Path("/3")
> public interface TmdbClient {
>     @GET @Path("/movie/now_playing")
>     JsonObject nowPlaying(@QueryParam("api_key") String cle,
>                           @QueryParam("language") String langue,
>                           @QueryParam("region") String region);
>
>     @GET @Path("/movie/{id}/credits")
>     JsonObject credits(@PathParam("id") int id, @QueryParam("api_key") String cle);
> }
> ```
>
> avec `quarkus.rest-client.tmdb.url=https://api.themoviedb.org` dans `application.properties`, et `@Inject @RestClient TmdbClient tmdb;` dans la ressource. Utile pour une API sans bibliothèque cliente.

## Exercice 3 — L’application React

> [!enonce] Énoncé — Exercice 3 (application React)
> Dans un autre projet, construire une application React qui visualise les fonctionnalités demandées. Elle ne doit **pas** contacter TMDB directement mais interroger le serveur Quarkus. (Sans bases en React, faire d’abord le TP 4.)

Les notions React (composants, state, `useEffect`, `fetch`, CORS) sont expliquées pas à pas au **TP 4** : lis-le d’abord. Ici, la seule difficulté nouvelle est l’**enchaînement** de trois requêtes, où chacune a besoin du résultat de la précédente.

**Le plan.**

1. Au premier affichage, demander `/films/a-l-affiche`.
2. Avec l’`id` du **premier** film, demander `/films/{id}/distribution`.
3. Avec l’`id` du **premier** acteur, demander `/films/personnes/{id}`.
4. Afficher les trois résultats (et la photo).

Avec `async`/`await`, on écrit ces étapes **dans l’ordre**, comme un programme ordinaire : chaque `await` attend la réponse avant de passer à la ligne suivante.

```tsx
// src/App.tsx — le front du TP 3 : il n'appelle QUE notre serveur Quarkus
import { useEffect, useState } from 'react';

const API = 'http://localhost:8081/films';          // notre service Quarkus (port 8081)

interface Film { id: number; titre: string }
interface Acteur { id: number; nom: string; role: string }
interface Personne { id: number; nom: string; naissance: string | null; photo: string | null }

export default function App() {
  const [films, setFilms] = useState<Film[]>([]);          // 1. films à l'affiche
  const [acteurs, setActeurs] = useState<Acteur[]>([]);    // 2. distribution du premier film
  const [personne, setPersonne] = useState<Personne | null>(null);   // 3-4. première personne
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    async function charger() {
      try {
        const listeFilms: Film[] = await (await fetch(`${API}/a-l-affiche`)).json();
        setFilms(listeFilms);

        const premierFilm = listeFilms[0];
        const listeActeurs: Acteur[] = await (await fetch(`${API}/${premierFilm.id}/distribution`)).json();
        setActeurs(listeActeurs);

        const premiereP: Personne = await (await fetch(`${API}/personnes/${listeActeurs[0].id}`)).json();
        setPersonne(premiereP);
      } catch {
        setErreur('Serveur injoignable (Quarkus lancé sur 8081 ? CORS activé ?)');
      }
    }
    charger();
  }, []);                                                  // [] : une seule fois, au premier affichage

  if (erreur) return <p>{erreur}</p>;
  return (
    <main>
      <h1>À l’affiche cette semaine</h1>
      <ul>{films.map((f) => <li key={f.id}>{f.titre}</li>)}</ul>

      {films.length > 0 && <h2>Distribution de « {films[0].titre} »</h2>}
      <ul>{acteurs.slice(0, 10).map((a) => <li key={a.id}>{a.nom} : {a.role}</li>)}</ul>

      {personne && (
        <section>
          <h2>{personne.nom}</h2>
          <p>Né(e) le {personne.naissance ?? 'date inconnue'}</p>
          {personne.photo && <img src={personne.photo} alt={personne.nom} />}
        </section>
      )}
    </main>
  );
}
```

**Lecture des points importants.**

- `await (await fetch(url)).json()` : le premier `await` attend la réponse HTTP, le second attend la lecture de son corps JSON ; on obtient directement le tableau d’objets.
- On utilise les variables **locales** (`listeFilms`, `listeActeurs`) pour enchaîner, pas le state : après `setFilms(...)`, la variable d’état `films` ne contient pas encore la nouvelle valeur (elle ne sera à jour qu’au prochain affichage).
- `acteurs.slice(0, 10)` : on n’affiche que les 10 premiers.
- `{personne && (…)}` : la section n’est affichée qu’une fois la personne chargée (avant, `personne` vaut `null`).
- `??` : si `naissance` est `null` (TMDB ne la connaît pas toujours), on affiche « date inconnue ».

Création et lancement : `npm create vite@latest cinema -- --template react-ts`, remplacer `src/App.tsx` par ce fichier, puis `npm install` et `npm run dev`. Quarkus doit tourner sur 8081 avec CORS activé (étape 1).

## Exercice 4 — DAO et cache local

> [!enonce] Énoncé — Exercice 4 (pour les plus rapides)
> Mettre en place dans l’application Quarkus un DAO fondé sur un stockage local des réponses de TMDB : chaque requête réussie vers l’API met à jour la base locale ; les réponses à l’application React sont fondées sur cette base ; à chaque requête de React, on tente une requête vers TMDB pour mettre la base à jour.

**Le principe.** Un **DAO** (*Data Access Object*) est une classe qui **cache d’où viennent les données**. La ressource lui demande « les films à l’affiche » ; le DAO :

1. **essaie** d’interroger TMDB ; si ça marche, il **remplace** les données de la base par les nouvelles ;
2. **dans tous les cas**, répond avec le contenu de la base.

Si TMDB est en panne (ou le réseau coupé), le front reçoit quand même les **dernières données connues** : c’est une tolérance aux pannes.

```mermaid
%% Le DAO : on tente TMDB, on met la base à jour si ça marche, et on répond toujours depuis la base
flowchart TD
  F["Front : GET /films/a-l-affiche"] --> D["FilmDao.filmsALAffiche()"]
  D --> T{"TMDB répond ?"}
  T -- "oui" --> M["remplacer les films en base"]
  T -- "non (exception)" --> B["garder la base telle quelle"]
  M --> L["lire la base"]
  B --> L
  L --> F2["réponse au front"]
  classDef acc fill:#dbeafe,stroke:#2563eb
  class D acc
```

On remet les dépendances du TP 2 (`quarkus-hibernate-orm-panache`, `quarkus-jdbc-h2`) et une datasource (`quarkus.datasource.db-kind=h2`, `quarkus.hibernate-orm.database.generation=update`).

**L’entité** : une ligne par film à l’affiche.

```java
@Entity
public class FilmAffiche extends PanacheEntity {   // id automatique, persist(), listAll()...
    public int tmdbId;                             // l'identifiant du film chez TMDB
    public String titre;
    public LocalDate miseAJour;                    // date de la dernière mise à jour réussie
}
```

**Le DAO.**

```java
@ApplicationScoped
public class FilmDao {

    @Inject
    TmdbService tmdb;

    /* Rafraîchit la base depuis TMDB si possible, puis répond toujours depuis la base */
    @Transactional
    public List<FilmAffiche> filmsALAffiche() {
        try {
            List<Movie> frais = tmdb.filmsALAffiche();   // peut lever une exception
            FilmAffiche.deleteAll();                     // on remplace l'ancienne liste...
            for (Movie m : frais) {                      // ... par la nouvelle
                FilmAffiche f = new FilmAffiche();
                f.tmdbId = m.getId();
                f.titre = m.getTitle();
                f.miseAJour = LocalDate.now();
                f.persist();
            }
        } catch (Exception e) {
            // TMDB injoignable ou en erreur : on garde les dernières données connues
        }
        return FilmAffiche.listAll();
    }
}
```

**La ressource** ne parle plus qu’au DAO :

```java
@GET
@Path("/a-l-affiche")
public List<FilmResource.Film> aLAffiche() {
    return dao.filmsALAffiche().stream()
              .map(f -> new FilmResource.Film(f.tmdbId, f.titre))   // même contrat qu'avant
              .toList();
}
```

Comme le **contrat** (les objets `Film` renvoyés) n’a pas changé, le front React n’a **rien** à modifier. On fait de même pour la distribution (entité `Role` : film, acteur, personnage) et pour les personnes (entité `Personne` : nom, date de naissance, photo).

*Remarque* : `deleteAll()` puis réinsertion, dans **une seule** transaction (`@Transactional`), garantit qu’un front qui lit en même temps voit soit l’ancienne liste complète, soit la nouvelle, jamais une base à moitié vide.

## Les pièges rencontrés

| symptôme | cause | correction |
|---|---|---|
| `NullPointerException` à la création de `TmdbApi` | `TmdbApi` créé dans le constructeur : `token` n’est pas encore injecté | le créer dans une méthode `@PostConstruct` |
| jeton visible dans le code ou sur GitHub | jeton copié en dur dans `new TmdbApi("eyJ…")` | `@ConfigProperty(name = "tmdb.token")`, valeur dans `application.properties` (hors dépôt) |
| réponses vides ou erreur 500 sur certains endpoints | `@Produces` manquant | `@Produces(MediaType.APPLICATION_JSON)` sur la classe |
| démarrage lent, avertissements Hibernate, erreur de datasource | dépendances H2/Panache inutiles copiées du TP 2 | les retirer tant qu’il n’y a pas de base (exercice 4) |
| le front ne reçoit rien, erreur CORS | port 5173 ≠ 8081 | `quarkus.http.cors.enabled=true` et `origins` |
| erreur 401 de TMDB | jeton absent ou invalide (ou clé d’API passée comme jeton) | vérifier le **jeton d’accès en lecture** (`eyJ…`) |

> [!exam] À retenir
> - Le serveur Quarkus est un **intermédiaire** : il détient la clé, appelle l’API externe, expose **son** contrat (de petits objets) ; le front ne parle qu’à lui.
> - `@ConfigProperty` lit `application.properties` ; `@PostConstruct` s’exécute après les injections (le constructeur, lui, est trop tôt).
> - `@Path` de classe + `@Path` de méthode s’ajoutent ; `{id}` + `@PathParam` ; `@Produces(APPLICATION_JSON)`.
> - Enchaîner des appels dépendants : `async`/`await`, et utiliser les valeurs locales plutôt que le state.
> - DAO avec cache : tenter l’API, mettre la base à jour si succès, toujours répondre depuis la base.
