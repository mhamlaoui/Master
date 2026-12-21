@@ ch=architectures
Architectures réparties
@back
Client/serveur (synchrone, couplage faible) · maître/esclave · 3-Tier (présentation, métier, données) · N-Tier · P2P (décentralisé) · évènements (publish/subscribe, broker) · SOA (services, contrats, découverte).

@@ ch=architectures
Scalabilité
@back
Horizontale : ajouter des clients/machines. Verticale : améliorer le serveur.

@@ ch=microservices
Monolithe contre microservices
@back
Monolithe : un serveur, une base, difficile à faire évoluer. Microservice : petit, isolé (SRP), ses propres données (bounded context, DDD), communication par évènements.

@@ ch=microservices
Manifeste réactif (2014)
@back
Responsive (temps borné) · Resilient (réplication, isolation, délégation) · Elastic (ressources dynamiques) · Message Driven (asynchrone, location transparency).

@@ ch=cloudnative
Conteneur contre VM
@back
VM : OS complet, forte isolation, lourde. Conteneur : noyau de l’hôte, léger ; namespaces (vue), cgroups (ressources), copy-on-write (partage).

@@ ch=cloudnative
Docker
@back
Image immuable en couches (hash) · conteneur = instance avec couche d’écriture éphémère · volume = persistance · registry = dépôt.

@@ ch=cloudnative
Compose et Kubernetes
@back
Compose : services, volumes, networks, DNS interne. Kubernetes : pod (conteneurs, même nœud, une IP), contrôleur, service (label selector).

@@ ch=quarkus
Jakarta EE
@back
EJB, JNDI (nommage), JDBC, JPA (persistance), JMS (messages), JAX-RS (REST), Servlet/JSP/JSF, JSON-P.

@@ ch=quarkus
Quarkus
@back
JAX-RS, JPA/Hibernate, CDI/ArC, MicroProfile. GraalVM natif (AOT) : 28 Mo, 0,05 s. Shift-left : le travail du runtime passe au build.

@@ ch=quarkus
Netty et Vert.x
@back
Netty : Channel, EventLoop (1 thread), ByteBuf, ChannelHandler (chaîne de responsabilité), zero-copy. Vert.x : event loop non bloquante, verticles, worker pool pour le bloquant, Event Bus.

@@ ch=quarkus
Mutiny
@back
`Uni` : 0 ou 1 évènement. `Multi` : flux. On s’abonne avec `subscribe().with(item, failure)`.

@@ ch=rest
REST
@back
Fielding 2000, pas un standard. Ressources + URI, HTTP, sans état, HTTPS. POST = C, GET = R, PUT = U, DELETE = D.

@@ ch=rest
Paramètres JAX-RS
@back
`@QueryParam` (?a=1) · `@MatrixParam` (;a=1) · `@PathParam` ({x}) · `@FormParam` · `@CookieParam` · `@HeaderParam`.

@@ ch=rest
@Produces / @Consumes
@back
Type renvoyé / reçu (`MediaType`). Choix selon l’en-tête Accept. Réponses avec `Response`.

@@ ch=rest
HATEOAS
@back
Chaque réponse contient les liens vers les actions et ressources suivantes : le client ne recompose pas les URL.

@@ ch=ejb
Beans de session
@back
`@Stateless` (partagé, sans état) · `@Stateful` (un client, panier, passivation, `@Remove`, `@StatefulTimeout`) · `@Singleton` (une instance, `@Startup`, `@Lock(READ/WRITE)`).

@@ ch=ejb
EJB → Quarkus
@back
Stateless → `@ApplicationScoped` · Stateful → `@SessionScoped` ou état externe · Singleton → `@ApplicationScoped` + `@Lock` ArC · `@EJB` → `@Inject`.

@@ ch=ejb
Beans de message
@back
Sans état, asynchrones, JMS (point à point, pub/sub), `@MessageDriven` + `MessageListener`. Quarkus : `@Incoming("canal")` + connecteur, `@Blocking` pour JPA.

@@ ch=persistance
Entité JPA
@back
`@Entity`, `@Id`, `@GeneratedValue`, `@Table`, `@Column`. FIELD = attributs, PROPERTY = getters. Relations `@OneToOne`, `@OneToMany`/`@ManyToOne`, `@ManyToMany`, `mappedBy`.

@@ ch=persistance
EntityManager
@back
`@PersistenceContext(unitName)` ; `persist`, `createQuery("… :p")`, `setParameter`, `getResultList`/`getSingleResult` ; `@NamedQuery` ; `persistence.xml`.

@@ ch=persistance
Panache
@back
Active Record : `extends PanacheEntity`, `Book.list("author", a)`. Repository : `implements PanacheRepository<Book>`. `delete`/`update` : `@Transactional`.

@@ ch=tp
TP Quarkus
@back
Statique dans `META-INF/resources` · `@QueryParam("suppr")` · `@FormParam` en POST · bean `@ApplicationScoped` pour l’état · `@Observes StartupEvent` pour l’initialisation.

@@ ch=cdi
Injection CDI
@back
`@Inject` (remplace `@EJB`, `@Resource`…) ; plusieurs candidats → qualificateur (`@Qualifier`), sinon `@Default`. Bean = POJO avec constructeur par défaut ou `@Inject`.

@@ ch=cdi
Producteurs
@back
`@Produces` (+ qualificateur) pour injecter primitifs, tableaux, POJO non CDI ; `InjectionPoint` pour connaître la cible ; `@Disposes` pour détruire.

@@ ch=cdi
Scopes CDI
@back
`@Dependent` (défaut) · `@RequestScoped` · `@SessionScoped` · `@ApplicationScoped` · `@ConversationScoped` (begin/end, absent de Quarkus).

@@ ch=cdi
Intercepteurs
@back
`@AroundInvoke Object m(InvocationContext ic)` + `ic.proceed()` ; `@AroundConstruct`, `@AroundTimeout` ; `@Interceptors({A, B})` (ordre de déclaration) ; binding `@InterceptorBinding` activé dans `beans.xml`.

@@ ch=cdi
Décorateurs et évènements
@back
Décorateur : logique métier, après les intercepteurs. Évènement : `@Inject @Added Event<Book> e; e.fire(b);` reçu par `@Observes @Added Book b`.

@@ ch=react
JSX
@back
`{expression}`, `className`, `htmlFor`, `key` dans `map`, `null` = rien, `cond && <x/>`.

@@ ch=react
props et état
@back
props : du parent, lecture seule. État : `this.state` + `setState` (classe) ou `useState` (fonction). Changement → nouveau rendu.

@@ ch=react
Cycle de vie et hooks
@back
`componentDidMount` / `componentWillUnmount`. `useEffect(f)` : chaque rendu ; `useEffect(f, [])` : au montage ; retour de `f` = nettoyage.

@@ ch=react
Communication entre composants
@back
Parent → enfant : props. Enfant → parent : callback passé en prop. `children` : contenu entre les balises.

@@ ch=openapi
OpenAPI
@back
Contrat REST en JSON/YAML (ex-Swagger) : `openapi`, `info`, `servers`, `paths` (opérations = chemin × méthode), `responses` (+ `default`), `components` + JSON Schema. Top-down / bottom-up.

@@ ch=openapi
GraphQL
@back
Facebook 2012 ; un point d’accès ; schéma SDL ; le client choisit la forme. `query`, `mutation` (séquentielle), `subscription` (WebSocket/SSE). Scalaires Int, Float, String, Boolean, ID.

@@ ch=openapi
Requêtes GraphQL
@back
Alias `a: book(id:1)`, variables `$id`, fragments `...F` / `... on Book`, `__typename`, directives `@include(if:)`.

@@ ch=openapi
Erreurs GraphQL
@back
`data` + `errors` ; `message` obligatoire, `locations` (requête), `path` (réponse), `extensions`. Null sur un champ `!` → remonte au premier parent nullable.

@@ ch=tp2
TP 2
@back
`Livre extends PanacheEntity`, `Bibliotheque implements PanacheRepository<Livre>`, `@Transactional`, `quarkus.datasource.db-kind=h2` ; base externe = seulement `application.properties`.

@@ ch=tp3
TP 3
@back
TMDB : `/movie/now_playing`, `/movie/{id}/credits`, `/person/{id}`. Quarkus intermédiaire (clé côté serveur), React n’appelle que Quarkus, cache local en base.

@@ ch=tp4
TP 4
@back
React + Babel standalone (`type="text/babel"`), `serve .` ; formulaire contrôlé ; CORS : `quarkus.http.cors=true`, `quarkus.http.cors.origins=*`.
