### Architectures

| Architecture | Idée |
|---|---|
| client/serveur (2-Tier) | le client demande, le serveur répond |
| 3-Tier / N-Tier | présentation, métier, données séparées (et réparties) |
| maître/esclave | des masters répartissent le travail entre des workers |
| pair à pair | chaque pair est client et serveur, pas de centre |
| à évènements | publishers → broker → subscribers |
| SOA / microservices | services autonomes, déployés et mis à jour séparément, chacun sa base |

**Manifeste réactif** : Responsive, Resilient (réplication, isolation, délégation), Elastic, Message Driven (messages asynchrones).

**Cloud-native** : conteneurs (image = modèle en lecture seule ; conteneur = instance ; volume = données persistantes ; registry = dépôt), orchestration (Kubernetes : pod, deployment, service), IaC, CI/CD, 12 facteurs (configuration dans l'environnement).

### REST et JAX-RS

| Verbe | Usage | Idempotent | Code de succès |
|---|---|---|---|
| GET | lire | oui | 200 OK |
| POST | créer | non | 201 Created (+ en-tête Location) |
| PUT | remplacer | oui | 200 ou 204 |
| PATCH | modifier en partie | non | 200 ou 204 |
| DELETE | supprimer | oui | 204 No Content |

Erreurs : 400 requête invalide, 401 non authentifié, 403 interdit, 404 introuvable, 409 conflit, 500 erreur serveur.

```java
@Path("/films") @Produces(MediaType.APPLICATION_JSON) @Consumes(MediaType.APPLICATION_JSON)
@GET @Path("/{id}") Film un(@PathParam("id") long id)
@GET List<Film> chercher(@QueryParam("annee") Integer annee)
@POST Response creer(Film f) { … return Response.status(Response.Status.CREATED).entity(f).build(); }
throw new NotFoundException();   // 404
```

### CDI et EJB

| Portée CDI | Durée de vie |
|---|---|
| `@ApplicationScoped` | une instance pour toute l'application |
| `@RequestScoped` | une par requête HTTP |
| `@SessionScoped` | une par session utilisateur |
| `@ConversationScoped` | une par conversation (plusieurs requêtes, bornée à la main) |
| `@Dependent` (défaut) | une nouvelle à chaque injection, vit comme son propriétaire |

`@Inject` (injection), `@PostConstruct` (après injection), `@Produces` (méthode productrice), `@Qualifier` (choisir parmi plusieurs implémentations), `@Observes` (évènements), intercepteurs `@InterceptorBinding` + `@AroundInvoke`.

EJB de session : `@Stateless` (sans état, mutualisé), `@Stateful` (un client, garde l'historique : panier), `@Singleton` (une instance, accès concurrents). Beans de message : réagissent aux messages d'une file (JMS).

### Persistance (JPA, Panache)

`@Entity`, `@Id @GeneratedValue`, `@ManyToOne` (plusieurs → un), `@OneToMany(mappedBy = "…")`, `@ManyToMany`. Panache : `extends PanacheEntity` (champs publics, `id` fourni) ; `listAll()`, `findById(id)`, `find("annee >= ?1", a).list()`, `list(…)`, `count()`, `persist()`, `delete()`. Toute écriture dans une méthode `@Transactional`.

### Configuration Quarkus

```text
quarkus.http.port=8081
quarkus.http.cors.enabled=true
quarkus.http.cors.origins=http://localhost:5173
quarkus.datasource.db-kind=postgresql
tmdb.token=${TMDB_TOKEN}          # lu avec @ConfigProperty(name = "tmdb.token")
```

`./mvnw quarkus:dev` (rechargement à chaud, Dev UI), Dev Services (base lancée automatiquement en conteneur).

### React

Composant = fonction qui renvoie du JSX. `useState` (état local, nouveau rendu à chaque changement), `useEffect(f, [])` (une fois au montage), `useEffect(f, [a])` (quand `a` change). Listes : attribut `key` unique. Appel d'API : `fetch(url).then(r => r.json()).then(setDonnees)` ; une API sur une autre origine exige le **CORS** côté serveur.

### OpenAPI et GraphQL

OpenAPI : contrat REST décrit en YAML/JSON (chemins, schémas), génération de documentation (Swagger UI) et de clients. GraphQL : un seul point d'entrée, le client choisit les champs (pas de sur- ni de sous-récupération) ; query (lecture), mutation (écriture), subscription (temps réel).
