## Jakarta EE

**Jakarta EE** (anciennement J2EE puis Java EE) n’est pas un logiciel : c’est un **ensemble de spécifications**, c’est-à-dire de documents qui décrivent des API Java standard pour écrire des applications d’entreprise (accès aux bases, services web, messages…). Plusieurs éditeurs fournissent ensuite des **implémentations** de ces API (WildFly, Payara, Quarkus…). Un code écrit avec les API standard peut ainsi passer d’une implémentation à l’autre. Les spécifications à connaître :

| Spécification | Rôle |
|---|---|
| **RMI** / RMI-IIOP | invocation de méthodes distantes, interopérabilité |
| **EJB** | objets métier Java distribués (*Enterprise Java Beans*) |
| **JNDI** | service de **nommage** et d’annuaire des objets distribués |
| **JDBC** | accès aux bases de données |
| **JPA** | **persistance** objet-relationnel |
| **JMS** | middleware orienté **messages** (asynchrone) |
| Servlet, JSP, JSF | front-end web |
| **JAX-RS** | services web **REST** |
| JSON-P, WebSocket | JSON, communication bidirectionnelle |

## Quarkus

**Quarkus** (Red Hat) est un framework Java conçu pour les **microservices** et les **conteneurs** : il démarre très vite et consomme peu de mémoire, ce qui compte quand on lance des dizaines de copies d’un service dans le cloud. Il implémente **une partie** de Jakarta EE :

- **JAX-RS** pour REST ;
- **JPA** (Hibernate) pour les bases de données ;
- **CDI** (implémentation **ArC**) pour l’**injection de dépendances** (`@Inject`) ;
- **MicroProfile** pour les métriques, la santé (*health checks*) et la résilience (*fault tolerance*).

| Application REST + CRUD + BD | Mémoire (RSS) | Démarrage |
|---|---|---|
| pile traditionnelle | 210 Mo | 9,5 s |
| Quarkus + OpenJDK | 130 Mo | 2,0 s |
| Quarkus + **GraalVM natif** | **28 Mo** | **0,05 s** |

**Pourquoi un tel écart ?** Une application Java classique est compilée en **bytecode**, que la **JVM** traduit en code machine **pendant l’exécution**, au fur et à mesure (compilation **Just-in-Time**, JIT) : le démarrage est lent, car la JVM doit charger et analyser beaucoup de classes avant de servir la première requête. **GraalVM** est une JVM alternative (écrite en Java, multi-langages : Java, Kotlin, JavaScript, Python, R, C/C++…) qui sait aussi compiler toute l’application en un **exécutable natif** **avant** l’exécution (compilation **Ahead-of-Time**, AOT). L’exécutable démarre presque instantanément et n’embarque que le code réellement utilisé, d’où les 28 Mo et 0,05 s du tableau.

> [!def] Shift-left
> Quarkus déplace au **build-time** (au moment de la compilation) ce que les frameworks classiques font au **runtime** (à chaque démarrage) : lecture de la configuration, recherche des classes annotées dans le classpath, construction du modèle de l’application, génération de bytecode. Ce travail est fait **une fois** sur la machine du développeur ; au démarrage en production, il ne reste qu’à lancer.

## Le moteur réactif : Netty et Vert.x

**Le problème à résoudre.** Dans un serveur « classique », chaque requête est confiée à un **thread** qui la traite du début à la fin. Or, la plupart du temps, ce thread **attend** : la réponse de la base de données, la lecture d’un fichier, un autre service. Avec 10 000 clients simultanés, il faut 10 000 threads, chacun avec sa pile en mémoire, la plupart endormis. Le modèle **réactif** inverse la logique : un petit nombre de threads ne fait jamais d’attente ; on lance l’opération d’entrée-sortie, on passe à autre chose, et on reprend quand le système signale que le résultat est prêt (un **évènement**).

**Netty** : framework réseau **asynchrone** et **orienté évènements**, qui simplifie l’API Java NIO (entrées-sorties non bloquantes). C’est le socle de Vert.x.

| Élément Netty | Rôle |
|---|---|
| **Channel** | connexion ouverte (socket) capable de lire et d’écrire |
| **EventLoop** | moteur associé à **un thread** qui scrute les I/O prêtes et traite un ensemble de channels |
| **ByteBuf** | tampon d’octets optimisé (remplace `ByteBuffer`) |
| **ChannelHandler** | maillon d’une **chaîne de responsabilité** : TLS, compression, décodage HTTP sont des handlers isolés |

Optimisations : **zero-copy** (le noyau envoie directement du cache vers la carte réseau, sans copie en espace utilisateur) et **memory pooling** (tampons recyclés **hors tas**, moins de travail pour le ramasse-miettes).

**Eclipse Vert.x** : toolkit réactif au-dessus de Netty.

- **Reactor pattern** : des **event loops** démultiplexent les évènements ; E/S **non bloquantes** uniquement.
- **Peu de threads** (proportionnel au nombre de cœurs) au lieu d’un **thread par requête** : moins de mémoire de piles, moins de changements de contexte.
- **Isolation d’état** : les handlers d’un verticle sont exécutés **séquentiellement par un seul thread**, pas besoin de verrous.
- **Verticles** (proches du modèle d’**acteurs**) : *standard verticles* sur l’event loop (**tout appel bloquant interdit**) ; *worker verticles* sur un **worker pool** pour les E/S bloquantes (JDBC, fichiers).
- **Event Bus** : messagerie asynchrone point à point, requête/réponse et publish/subscribe, distribuable sur plusieurs nœuds.

```svg À gauche, le modèle classique : chaque requête monopolise un thread qui attend. À droite, le modèle réactif : quelques threads (un par cœur) traitent les évènements sans jamais attendre
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 220" width="700"><text x="160" y="20" text-anchor="middle" class="small t-ko">un thread par requête (bloquant)</text><rect x="20" y="40" width="60" height="22" rx="4" class="box2"/><text x="50" y="56" text-anchor="middle" class="small">req 1</text><path d="M80,51 L120,51" class="ln"/><rect x="120" y="40" width="70" height="22" rx="4" class="ko"/><text x="155" y="56" text-anchor="middle" class="small">thread 1</text><path d="M190,51 L230,51" class="ln dash"/><text x="240" y="56" text-anchor="start" class="small">attend la BD…</text><rect x="20" y="70" width="60" height="22" rx="4" class="box2"/><text x="50" y="86" text-anchor="middle" class="small">req 2</text><path d="M80,81 L120,81" class="ln"/><rect x="120" y="70" width="70" height="22" rx="4" class="ko"/><text x="155" y="86" text-anchor="middle" class="small">thread 2</text><path d="M190,81 L230,81" class="ln dash"/><text x="240" y="86" text-anchor="start" class="small">attend la BD…</text><rect x="20" y="100" width="60" height="22" rx="4" class="box2"/><text x="50" y="116" text-anchor="middle" class="small">req 3</text><path d="M80,111 L120,111" class="ln"/><rect x="120" y="100" width="70" height="22" rx="4" class="ko"/><text x="155" y="116" text-anchor="middle" class="small">thread 3</text><path d="M190,111 L230,111" class="ln dash"/><text x="240" y="116" text-anchor="start" class="small">attend la BD…</text><rect x="20" y="130" width="60" height="22" rx="4" class="box2"/><text x="50" y="146" text-anchor="middle" class="small">req 4</text><path d="M80,141 L120,141" class="ln"/><rect x="120" y="130" width="70" height="22" rx="4" class="ko"/><text x="155" y="146" text-anchor="middle" class="small">thread 4</text><path d="M190,141 L230,141" class="ln dash"/><text x="240" y="146" text-anchor="start" class="small">attend la BD…</text><rect x="20" y="160" width="60" height="22" rx="4" class="box2"/><text x="50" y="176" text-anchor="middle" class="small">req 5</text><path d="M80,171 L120,171" class="ln"/><rect x="120" y="160" width="70" height="22" rx="4" class="ko"/><text x="155" y="176" text-anchor="middle" class="small">thread 5</text><path d="M190,171 L230,171" class="ln dash"/><text x="240" y="176" text-anchor="start" class="small">attend la BD…</text><text x="520" y="20" text-anchor="middle" class="small t-ok">event loop (non bloquant)</text><rect x="380" y="40" width="60" height="22" rx="4" class="box2"/><text x="410" y="56" text-anchor="middle" class="small">req 1</text><path d="M440,51 L520,111" class="ln"/><rect x="380" y="70" width="60" height="22" rx="4" class="box2"/><text x="410" y="86" text-anchor="middle" class="small">req 2</text><path d="M440,81 L520,111" class="ln"/><rect x="380" y="100" width="60" height="22" rx="4" class="box2"/><text x="410" y="116" text-anchor="middle" class="small">req 3</text><path d="M440,111 L520,111" class="ln"/><rect x="380" y="130" width="60" height="22" rx="4" class="box2"/><text x="410" y="146" text-anchor="middle" class="small">req 4</text><path d="M440,141 L520,111" class="ln"/><rect x="380" y="160" width="60" height="22" rx="4" class="box2"/><text x="410" y="176" text-anchor="middle" class="small">req 5</text><path d="M440,171 L520,111" class="ln"/><circle cx="560" cy="111" r="38" class="ok"/><text x="560" y="108" text-anchor="middle" class="small">1 thread</text><text x="560" y="123" text-anchor="middle" class="small">par cœur</text><text x="520" y="210" text-anchor="middle" class="small">E/S lancées sans attendre ; un rappel traite la réponse</text></svg>
```

Quarkus route statiquement chaque endpoint vers l’event loop ou le worker pool selon les **annotations et types de retour**. Il implémente le patron **Proactor**.

## Mutiny

Mutiny est la bibliothèque de programmation réactive de Quarkus (en Kotlin, on utilise plutôt les coroutines). Plutôt que d’appeler une fonction et d’attendre son résultat, on obtient une **source d’évènements** et on **s’abonne** : « quand le résultat arrive, fais ceci ». Deux types :

- **`Uni`** : émet **un seul** évènement (action asynchrone qui renvoie 0 ou 1 résultat) ;
- **`Multi`** : un **flux** (*stream*) d’évènements.

```java
Multi.createFrom().items("a", "b", "c")
     .onItem().transform(String::toUpperCase)
     .subscribe().with(
         item -> System.out.println("Received: " + item),
         failure -> System.out.println("Failed with " + failure));
```

En pratique, on n’écrit pas forcément du code réactif soi-même : si une méthode renvoie un type classique (`String`, un objet), Quarkus l’exécute sur un thread du *worker pool* ; si elle renvoie un `Uni` ou un `Multi`, il l’exécute sur l’event loop.

## Premier endpoint et injection de dépendances

```java
@ApplicationScoped
public class GreetingService {
    public String greeting(String name) { return "hello " + name; }
}

@Path("/hello")
public class GreetingResource {
    @Inject
    GreetingService service;   // injecté par CDI (ArC)

    @GET
    @Produces(MediaType.TEXT_PLAIN)
    @Path("/greeting/{name}")
    public String greeting(@PathParam("name") String name) {
        return service.greeting(name);
    }
}
```

Bonne pratique : **séparer l’endpoint REST de la logique métier**, reliés par **injection de dépendances**.

> [!exam] À retenir
> - Jakarta EE = spécifications (EJB, JNDI, JDBC, JPA, JMS, JAX-RS…) ; Quarkus en implémente une partie (JAX-RS, JPA/Hibernate, CDI/ArC, MicroProfile).
> - GraalVM natif : AOT, 28 Mo, 0,05 s ; shift-left vers le build.
> - Vert.x : event loop, non bloquant, peu de threads ; bloquant → worker pool.
> - Mutiny : `Uni` (0 ou 1), `Multi` (flux).
