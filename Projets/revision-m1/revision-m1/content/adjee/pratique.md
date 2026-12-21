@@ id=jaxrs ch=rest title="Une ressource REST avec JAX-RS"
Une ressource JAX-RS est une classe annotée : `@Path` donne l'URL, `@GET` / `@POST` / `@DELETE` le verbe HTTP, `@Produces` le format de la réponse, `@PathParam` lit un morceau de l'URL (`/films/42`) et `@QueryParam` un paramètre après le `?` (`/films?annee=2024`). Pour un `POST` qui crée une ressource, on renvoie le code **201 Created**.

```trou-java
@Path("/films")
@Produces(MediaType.[[APPLICATION_JSON]])
public class FilmResource {

    @Inject
    FilmService service;

    @[[GET]]
    public List<Film> lister(@[[QueryParam]]("annee") Integer annee) {    // GET /films?annee=2024
        return annee == null ? service.tous() : service.parAnnee(annee);
    }

    @GET
    @Path("/[[{id}]]")
    public Film un(@PathParam("[[id]]") long id) {                        // GET /films/42
        Film f = service.trouver(id);
        if (f == null) throw new NotFoundException();                     // -> 404
        return f;
    }

    @[[POST]]
    @Consumes(MediaType.APPLICATION_JSON)
    public Response creer(Film film) {
        service.ajouter(film);
        return Response.status(Response.Status.[[CREATED]]).entity(film).build();   // 201
    }

    @DELETE
    @Path("/{id}")
    public void supprimer(@PathParam("id") long id) {                     // 204 No Content
        service.supprimer(id);
    }
}
```

@@ id=panache ch=persistance title="Une entité Panache et ses requêtes"
Avec **Panache** (pattern *active record*), l'entité hérite de `PanacheEntity` : elle reçoit un `id` généré et des méthodes statiques (`listAll`, `findById`, `find`, `persist`…). Les champs sont **publics** : Panache génère lui-même les accesseurs. Toute écriture en base doit se faire dans une **transaction**.

```trou-java
@[[Entity]]
public class Livre extends [[PanacheEntity]] {          // id généré automatiquement
    public String titre;
    public int annee;

    @[[ManyToOne]]                                       // plusieurs livres -> un auteur
    public Auteur auteur;

    // Requête nommée « à la Panache » : la condition s'écrit en HQL simplifié
    public static List<Livre> parues(int depuis) {
        return [[list]]("annee >= ?1 order by annee", depuis);
    }
}

@Path("/livres")
public class LivreResource {

    @GET
    public List<Livre> tous() {
        return Livre.[[listAll]]();
    }

    @POST
    @[[Transactional]]                                   // écriture : transaction obligatoire
    public Livre ajouter(Livre l) {
        l.[[persist]]();
        return l;
    }
}
```

@@ id=cdi ch=cdi title="Injection et portées CDI"
Le conteneur CDI **crée** les objets et les **injecte** là où on écrit `@Inject`. La **portée** dit combien d'instances existent : `@ApplicationScoped` = une seule pour toute l'application, `@RequestScoped` = une par requête HTTP, `@Dependent` (défaut) = une nouvelle à chaque injection. `@PostConstruct` s'exécute **après** l'injection, quand le bean est prêt.

```trou-java
@[[ApplicationScoped]]                 // un seul compteur partagé par toutes les requêtes
public class CompteurVisites {
    private final AtomicLong total = new AtomicLong();
    public long incrementer() { return total.incrementAndGet(); }
}

@[[RequestScoped]]                     // un nouvel objet pour chaque requête HTTP
public class InfoRequete {
    private long debut;

    @[[PostConstruct]]                 // appelé une fois le bean construit et injecté
    void init() { debut = System.nanoTime(); }

    public long dureeMs() { return (System.nanoTime() - debut) / 1_000_000; }
}

@Path("/visite")
public class VisiteResource {
    @[[Inject]] CompteurVisites compteur;
    @Inject InfoRequete info;

    @GET
    @Produces(MediaType.TEXT_PLAIN)
    public String visite() {
        return "visite n° " + compteur.incrementer() + " (" + info.dureeMs() + " ms)";
    }
}
```

@@ id=config ch=tp3 title="Configurer Quarkus et appeler une API externe"
`application.properties` règle le port, le CORS (pour qu'un front sur un autre port ait le droit d'appeler l'API) et les secrets, qu'on lit avec `@ConfigProperty`. On ne met jamais le jeton en dur dans le code : on le lit dans une **variable d'environnement**.

```trou-text
# Port de Quarkus (le front React tourne sur 5173)
quarkus.http.port=[[8081]]

# CORS : autoriser le front à appeler l'API depuis une autre origine
quarkus.http.cors.[[enabled]]=true
quarkus.http.cors.origins=http://localhost:[[5173]]

# Jeton TMDB : lu dans la variable d'environnement TMDB_TOKEN
tmdb.token=${[[TMDB_TOKEN]]}
```

```trou-java
@ApplicationScoped
public class TmdbService {
    @[[ConfigProperty]](name = "tmdb.token")
    String token;                       // injecté depuis application.properties
}
```

@@ id=react-fetch ch=react title="Un composant React qui charge des données"
Un composant React est une fonction qui renvoie du JSX. `useState` garde une valeur entre deux rendus (et provoque un nouveau rendu quand on la change). `useEffect(f, [])` exécute `f` **une seule fois**, au montage : c'est là qu'on lance l'appel à l'API. On gère trois états : chargement, erreur, données.

```trou-tsx
import { useEffect, useState } from 'react'

type Livre = { id: number; titre: string; annee: number }

export default function Livres() {
  const [livres, setLivres] = [[useState]]<Livre[]>([])
  const [erreur, setErreur] = useState<string | null>(null)
  const [chargement, setChargement] = useState(true)

  useEffect(() => {
    fetch('http://localhost:8081/livres')
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.[[json]]()
      })
      .then([[setLivres]])
      .catch((e) => setErreur(String(e)))
      .finally(() => setChargement(false))
  }, [[ [] ]])                                // tableau vide : une seule fois, au montage

  if (chargement) return <p>Chargement…</p>
  if (erreur) return <p>Erreur : {erreur}</p>
  return (
    <ul>
      {livres.map((l) => (
        <li [[key]]={l.id}>{l.titre} ({l.annee})</li>   // key : identifie chaque élément de la liste
      ))}
    </ul>
  )
}
```
