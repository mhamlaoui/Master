## L’architecture REST

**REST** (*REpresentational State Transfer*) a été introduite par **Roy Fielding** dans sa thèse en **2000**. C’est un **style d’architecture** inspiré du Web, orienté **ressources/données** (ROA) plutôt que services (SOA). Ce **n’est pas un standard** (aucune recommandation W3C).

Objectif : une architecture **légère, simple et performante**, reposant directement sur **HTTP** :

- **interface uniforme** : les méthodes HTTP ;
- ressources manipulées par des **URI** ;
- services **sans état** (*stateless*) : le serveur ne garde **aucune mémoire** du client entre deux requêtes ; chaque requête contient toutes les informations nécessaires (par exemple le jeton d’authentification est renvoyé à chaque fois). Avantage : n’importe quel serveur d’un groupe peut traiter n’importe quelle requête, ce qui facilite le passage à l’échelle ;
- sécurité assurée par **HTTPS**.

| CRUD | Méthode HTTP |
|---|---|
| **C**reate | `POST` |
| **R**ead | `GET` |
| **U**pdate | `PUT` |
| **D**elete | `DELETE` |

```mermaid
%% Une ressource REST : la même URI, des méthodes HTTP différentes selon l’opération CRUD
sequenceDiagram
  participant C as Client
  participant S as Serveur REST
  C->>S: POST /books (JSON du livre)
  S->>C: 201 Created, Location: /books/42
  C->>S: GET /books/42
  S->>C: 200 OK + JSON
  C->>S: PUT /books/42 (JSON modifié)
  S->>C: 200 OK
  C->>S: DELETE /books/42
  S->>C: 204 No Content
```

**URI** (*Uniform Resource Identifier*) : l’adresse d’une ressource, de la forme `http://host:port/path?queryString#fragment`. Exemple : `http://localhost:8080/films/42?langue=fr` désigne la ressource « film n° 42 » (`/films/42`) sur le serveur local, port 8080, avec un paramètre `langue=fr`. Les URI doivent être aussi explicites que possible. Une ressource peut avoir **plusieurs URI**, mais une URI désigne **une seule** ressource.

**Représentation** : une même ressource peut être envoyée sous différents formats (XML, JSON, CSV, JPEG, HTML…). Le format est indiqué dans les en-têtes HTTP : `Content-Type` dit dans quel format est le corps du message, `Accept` dit quels formats le client accepte en réponse. Le format peut être différent entre la requête et la réponse.

**Description** : WSDL (comme SOAP) peu naturel, d’où **WADL** (*Web Application Description Language*), proposé au W3C en 2009, jamais standardisé, resté marginal. JAX-RS génère le WADL au lancement (mode **bottom-up** uniquement).

## JAX-RS

API Java EE pour les services REST (depuis **Java EE 6**), fondée sur des **annotations**, **sans descripteur de déploiement XML**. Implémentations : **RESTEasy** (JBoss, utilisée en TP et par Quarkus), **Jersey** (référence d’Oracle, Glassfish), Restlet, CXF.

```java
@Path("/hello")
public class GreetingResource {

    @GET
    @Produces(MediaType.TEXT_PLAIN)
    public String hello() { return "Hello from Quarkus REST"; }          // GET /hello

    @GET
    @Path("/bonjour")
    @Produces(MediaType.TEXT_PLAIN)
    public String coucou(@QueryParam("name") String name) {             // GET /hello/bonjour?name=Emmanuel
        return "Coucou, " + name;
    }

    @GET
    @Path("/bonjour/{name}-{firstname}")
    @Produces(MediaType.TEXT_PLAIN)
    public String coucou2(@PathParam("name") String name,
                          @PathParam("firstname") String firstname) {   // GET /hello/bonjour/Conchon-Emmanuel
        return "Coucou, " + name + " " + firstname;
    }
}
```

**`@Path`** est indispensable : sur la **classe**, il définit une **ressource racine** ; sur une **méthode**, une URI propre, **concaténée** à celle de la classe. Exemple : une classe annotée `@Path("/films")` contenant une méthode annotée `@Path("/{id}")` et `@GET` répond à `GET /films/42`. Les ressources se structurent ainsi comme un **arbre**.

| Annotation | Source du paramètre |
|---|---|
| `@QueryParam` | paramètre de requête `?a=1&b=2` |
| `@MatrixParam` | paramètres séparés par `;` dans l’URL : `/films;annee=2020;genre=sf` |
| `@PathParam` | **template parameter** `{param}` dans le `@Path` (peut mêler parties fixes et variables : `{name}-{firstname}`) |
| `@CookieParam` | cookie |
| `@HeaderParam` | en-tête HTTP |

> [!warn] Erreur de la diapositive
> Un exemple du cours écrit `@Path("/bonjour/{name}")` avec `@QueryParam("name")` : pour une valeur prise **dans le chemin**, c’est **`@PathParam`**.

**Sous-ressource** : une méthode annotée `@Path` mais **sans** `@GET`/`@POST` ne répond pas elle-même : elle renvoie un **objet Java** à qui JAX-RS confie la suite de l’URL. Exemple : `@Path("/{id}/acteurs")` dans la classe des films renvoie un objet `ActeursResource`, dont les méthodes `@GET` traitent `/films/42/acteurs`. Cet objet reste côté serveur, il n’est pas envoyé au client.

**`@Produces`** / **`@Consumes`** : type renvoyé / reçu (constantes de `MediaType`). Quand plusieurs méthodes conviennent, JAX-RS choisit selon l’en-tête **`Accept`** du client.

**Objets** : une méthode peut renvoyer directement un objet Java ; JAX-RS le **sérialise** (le transforme en texte) en **XML** via **JAXB** ou en **JSON**. On renvoie de préférence un objet **`Response`**, qui permet de choisir aussi le **code de statut** et les **en-têtes** : par exemple `Response.status(201).entity(film).build()` pour une création réussie, ou `Response.status(404).build()` si le film n’existe pas. Ce n’est pas obligatoire, mais le client sait alors précisément ce qui s’est passé.

## HATEOAS

*Hypermedia as the Engine of Application State* : chaque réponse inclut des **liens** vers les prochaines actions possibles et les ressources liées, comme une page web contient des liens cliquables. L’application se parcourt alors comme une **machine à états** : la réponse indique où l’on peut aller ensuite. Exemple de réponse pour une commande :

```json
{ "id": 7, "statut": "en attente",
  "liens": [ { "rel": "payer",   "href": "/commandes/7/paiement" },
             { "rel": "annuler", "href": "/commandes/7" } ] }
```

Le client n’a pas à **fabriquer lui-même les URL** : il suit les liens. Le serveur peut donc **changer** ses URL sans casser les clients.

## JSON

*JavaScript Object Notation*, défini par l’**IETF** (RFC 7159) : format **textuel**, indépendant du langage, le plus utilisé pour l’échange (REST) et le stockage.

- Valeurs **atomiques** : chaînes, nombres, booléens (et `null`) ; valeurs **complexes** : **objets** `{"nom": "Conchon", "prenom": "Emmanuel"}` (clés **uniques**) et **tableaux** `["Fischer", "Ford", "Hamill"]`, imbriqués sans limite.
- Par rapport à XML : **plus léger, plus intuitif, plus simple à parser** ; pas de schéma standard (JSON Schema en cours) ni de langage de requête associé.

**JSON-P** (Java EE 7) : **Object Model API** (arbre en mémoire, comme DOM) et **Streaming API** (gros volumes sans tout charger, comme SAX). Classes : `JsonParser`, `JsonGenerator`, `JsonReader`, `JsonWriter`, `JsonObjectBuilder`, `JsonArrayBuilder`, `JsonObject`, `JsonArray`.

## Côté client et exceptions

Depuis **JAX-RS 2.0**, une API cliente standard (`javax.ws.rs.client`, aujourd’hui `jakarta.ws.rs.client`) : un `Client` crée un **`WebTarget`** (l’URI du service), puis un **builder** enchaîne les appels et se termine par la méthode HTTP, qui renvoie une `Response` ou l’objet attendu.

Par défaut, une exception non gérée devient une réponse **500** au message vide. On définit un **`@Provider`** (un `ExceptionMapper`) par type d’exception pour la traduire en réponse HTTP adaptée (404, 400…).

> [!exam] À retenir
> - REST (Fielding, 2000) : ressources, URI, HTTP, sans état, pas un standard.
> - POST = création, GET = lecture, PUT = mise à jour, DELETE = suppression.
> - `@Path` (classe + méthode concaténés), `@GET`, `@Produces`, `@Consumes`, `@QueryParam`, `@PathParam` pour `{x}`, `@MatrixParam` avec `;`.
> - HATEOAS : liens dans les réponses. JSON : objets et tableaux, plus léger que XML.
