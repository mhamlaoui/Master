@@ ch=architectures lv=1
Une application distribuée…
@ok répartit ses fonctions entre plusieurs systèmes qui coopèrent à travers un réseau
@no s’exécute sur un seul serveur multi-cœur, dans absolument tous les cas de figure possibles
@no utilise obligatoirement le pair à pair, dans la quasi-totalité des situations rencontrées
@no ne communique qu’en asynchrone
@x
Chaque système contient une partie de l’application et coopère avec les autres pour rendre un service.

@@ ch=architectures lv=1
Dans l’architecture client/serveur, quel rôle est actif ?
@ok Le client
@no Le serveur
@no Les deux à égalité
@no Aucun
@x
Le serveur attend (passif) ; le client doit connaître son adresse et prend l’initiative.

@@ ch=architectures lv=1
Le client/serveur fonctionne en général en mode…
@ok synchrone
@no asynchrone par broker
@no pair à pair
@no publish/subscribe
@x
Requête puis réponse, sur HTTP, TCP, UDP…

@@ ch=architectures lv=2
Qu’est-ce qui lie client et serveur dans un couplage faible ?
@ok Seulement le respect du protocole de communication
@no Le partage du même langage de programmation, dans ce cas précis
@no Le partage du même système d’exploitation, dans ce cas précis
@no Une base de données commune
@x
Les implémentations sont masquées : chaque partie peut évoluer séparément.

@@ ch=architectures lv=2
Améliorer la machine serveur est une scalabilité…
@ok verticale
@no horizontale
@no élastique
@no diagonale
@x
Horizontale : ajouter des clients ou des machines.

@@ ch=architectures lv=2
Quels éléments définissent un protocole public client/serveur ?
@ok La syntaxe (format des services publiés)
@ok Les conventions d’appel (paramètres)
@ok Les contraintes d’ordonnancement des appels
@no Le langage d’implémentation du serveur
@x

@@ ch=architectures lv=1
Quelles sont les trois couches de l’architecture 3-Tier ?
@ok Présentation, métier, données
@no Client, réseau, serveur
@no Modèle, vue, contrôleur
@no Front, back, cache
@x

@@ ch=architectures lv=2
L’architecture N-Tier…
@ok généralise le 3-Tier avec des composants répartis sur plusieurs serveurs d’applications
@ok peut utiliser des middlewares pour standardiser les communications
@no impose un seul langage de programmation
@no interdit les protocoles réseau standard
@x

@@ ch=architectures lv=1
Dans une architecture pair à pair…
@ok tous les pairs sont à la fois client et serveur
@no un maître coordonne des esclaves
@no un broker diffuse les évènements
@no un serveur central détient toutes les ressources
@x
Totalement décentralisée, excellente tolérance aux pannes.

@@ ch=architectures lv=2
Dans l’architecture maître/esclave, quelle est la principale difficulté ?
@ok Répartir le travail entre les workers
@no Trouver l’adresse du serveur, dans la quasi-totalité des situations rencontrées
@no Sérialiser les objets
@no Gérer les cookies
@x

@@ ch=architectures lv=2
Dans une architecture à évènements, qui gère la diffusion des évènements ?
@ans broker | un broker | le broker
@x
Publishers et subscribers ne communiquent pas directement ni de façon synchrone.

@@ ch=architectures lv=2
Quels concepts sont propres à la SOA ?
@ok Services vus comme des boîtes noires
@ok Découverte de services
@ok Contrat ou interface décrivant ce qu’offre un service
@no Pairs tous identiques
@x
Les services peuvent dépendre les uns des autres (hiérarchie).

@@ ch=architectures lv=1
Dans une architecture à évènements, les composants communiquent de manière synchrone.
@faux
@x
Elle est asynchrone, via le broker.

@@ ch=microservices lv=1
Quelle est la caractéristique d’un monolithe ?
@ok Tous les services dans le même serveur d’application avec une seule base partagée
@no Chaque service a sa propre base, dans la quasi-totalité des situations rencontrées
@no Les services communiquent par évènements, dans la quasi-totalité des situations rencontrées
@no Il est forcément non modulaire
@x
Le code peut être modulaire ; le problème est le déploiement et les données communs.

@@ ch=microservices lv=2
Quels sont des défauts des monolithes ?
@ok Difficiles à passer à l’échelle et à maintenir
@ok Peu tolérants aux pannes
@ok Évoluent trop lentement
@no Impossible d’y faire de l’objet
@x

@@ ch=microservices lv=2
De quel principe objet le microservice est-il proche ?
@ok SRP (Single Responsibility Principle)
@no Liskov
@no Open/Closed
@no DRY
@x

@@ ch=microservices lv=2
Le « bounded context » vient…
@ok du DDD (Domain-Driven Design)
@no du manifeste agile, de façon parfaitement systématique et générale
@no de Kubernetes
@no de JAX-RS
@x
Chaque microservice gère ses propres données et définit son propre contexte.

@@ ch=microservices lv=1
Quelles sont les quatre propriétés du manifeste réactif ?
@ok Responsive, Resilient, Elastic, Message Driven
@no Rapide, Robuste, Rentable, Réutilisable, la plupart du temps
@no Scalable, Stateless, Secure, Simple
@no Atomicité, Cohérence, Isolation, Durabilité, dans absolument tous les cas de figure possibles
@x
ACID concerne les transactions.

@@ ch=microservices lv=2
Comment un système réactif est-il resilient ?
@ok Réplication, isolation, délégation
@no En répondant toujours en moins de 1 ms
@no Grâce à une base unique
@no En évitant les messages
@x

@@ ch=microservices lv=2
Que signifie « location transparency » (Message Driven) ?
@ok Le code peut s’exécuter sur un nœud ou un cluster de manière transparente
@no Le client connaît l’adresse IP de chaque service, de façon tout à fait générale
@no Les services sont tous sur la même machine
@no Les données sont chiffrées
@x

@@ ch=microservices lv=2
« Elastic » ajoute au passage à l’échelle…
@ok la gestion dynamique des ressources (ajout ou retrait)
@no la tolérance aux pannes
@no un temps de réponse borné, selon cette hypothèse de départ
@no la communication synchrone, selon cette hypothèse de départ
@x

@@ ch=microservices lv=1
En quelle année le manifeste réactif a-t-il été publié ?
@num 2014
@x

@@ ch=microservices lv=2
La concurrence apparaît quand…
@ok des actions parallèles doivent accéder à une même ressource et redevenir séquentielles
@no deux composants sont sur des machines différentes
@no la mémoire est distribuée
@no on utilise HTTP
@x

@@ ch=microservices lv=2
Avec une mémoire distribuée…
@ok il faut échanger des messages pour accéder aux ressources distantes
@no aucune communication n’est nécessaire
@no tous les processus partagent le même adressage
@no la concurrence disparaît totalement
@x
Mémoire partagée : même adressage, pas de communication, mais problèmes de concurrence.

@@ ch=microservices lv=1
En communication asynchrone, l’émetteur peut continuer d’autres tâches en attendant la réponse.
@vrai
@x

@@ ch=microservices lv=2
Quel est le principal inconvénient d’une architecture distribuée ?
@ok Elle est plus difficile à concevoir (API, sécurité, charge réseau)
@no Elle ne passe pas à l’échelle
@no Elle empêche le déploiement continu, selon cette hypothèse de départ
@no Elle n’est pas modulaire
@x

@@ ch=cloudnative lv=1
Quel est le but du DevOps ?
@ok Rapprocher le développement de l’exploitation (CI/CD)
@no Remplacer les développeurs par des scripts
@no Supprimer les tests
@no Héberger les applications sur site
@x

@@ ch=cloudnative lv=1
L’infrastructure as code consiste à…
@ok décrire l’état attendu du système dans des fichiers qu’un outil applique
@no louer une infrastructure dans le cloud
@no écrire le système d’exploitation en Java, dans la quasi-totalité des situations rencontrées
@no exécuter du code dans le BIOS
@x
Ne pas confondre avec l’IaaS.

@@ ch=cloudnative lv=2
Quels sont des avantages de l’IaC ?
@ok Fichiers texte versionnables sous git
@ok Tester l’infrastructure et revenir en arrière
@ok Automatiser tout le déploiement
@no Supprimer le besoin de serveurs
@x

@@ ch=cloudnative lv=1
IaC et IaaS désignent la même chose.
@faux
@x
IaaS = plateformes cloud louant l’infrastructure (Amazon…).

@@ ch=cloudnative lv=2
Quels sont des inconvénients des conteneurs par rapport aux VM ?
@ok Ils sont liés à l’hôte et ne peuvent pas émuler un autre OS
@ok Si l’hôte est compromis, les conteneurs ne sont pas compartimentés
@no Ils consomment beaucoup de disque
@no Ils ont un gros impact sur le CPU
@x

@@ ch=cloudnative lv=2
Quel mécanisme Linux limite ce qu’un processus peut voir du système ?
@ok Les namespaces
@no Les cgroups
@no Le copy-on-write
@no Les volumes
@x
pid, net, mnt, uts, ipc, user.

@@ ch=cloudnative lv=2
Quel mécanisme Linux contrôle les ressources (allocation, limitation) d’un processus ?
@ok Les cgroups
@no Les namespaces
@no Le copy-on-write
@no SELinux
@x

@@ ch=cloudnative lv=2
À quoi sert le copy-on-write dans Docker ?
@ok Partager ce qui est commun et ne dupliquer que ce qui est modifié
@no Copier toute l’image à chaque lancement, de façon parfaitement systématique et générale
@no Chiffrer les données
@no Sauvegarder les volumes
@x

@@ ch=cloudnative lv=1
Quelle est la différence entre image et conteneur ?
@ok L’image est un modèle, le conteneur en est une instance démarrable
@no Le conteneur est un modèle, l’image une instance
@no Ce sont des synonymes
@no L’image est un volume
@x

@@ ch=cloudnative lv=2
Que devient une modification faite dans un conteneur (hors volume) lorsqu’on le redémarre ?
@ok Elle est perdue : la couche d’écriture est détruite
@no Elle est écrite dans l’image
@no Elle est partagée avec les autres conteneurs, dans tous les cas de figure
@no Elle est envoyée au registry
@x
Une image ne peut pas être modifiée ; pour persister, il faut un volume.

@@ ch=cloudnative lv=2
Comment est identifiée une couche d’image Docker ?
@ok Par un hash de son contenu
@no Par un numéro séquentiel, dans ce cas précis
@no Par le nom de l’auteur
@no Par sa date
@x
Les couches identiques sont partagées entre images.

@@ ch=cloudnative lv=1
Quelle commande télécharge une image ?
@ok `docker pull nom:version`
@no `docker images`
@no `docker search`
@no `docker push`
@x

@@ ch=cloudnative lv=1
Quelles sont les trois parties d’un fichier Docker Compose ?
@ok services, volumes, networks
@no images, containers, hosts
@no build, run, deploy
@no pods, services, controllers
@x

@@ ch=cloudnative lv=2
Comment deux conteneurs d’un même fichier Compose s’adressent-ils l’un à l’autre ?
@ok Par le nom du service, grâce au DNS interne de Compose
@no Uniquement par adresse IP fixe, de manière systématique
@no Par localhost
@no Ils ne peuvent pas
@x

@@ ch=cloudnative lv=2
Dans Compose, quelle est la différence entre `ports` et `expose` ?
@ok `ports` publie sur l’hôte, `expose` n’ouvre le port qu’aux autres conteneurs
@no `expose` publie sur l’hôte, `ports` ne l’ouvre qu’en interne
@no Aucune
@no `ports` est réservé aux bases de données
@x

@@ ch=cloudnative lv=2
Qu’est-ce qu’un pod Kubernetes ?
@ok Un ou plusieurs conteneurs sur le même nœud, partageant ses ressources et une IP
@no Une machine physique, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Un fichier de configuration, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Un registre d’images
@x

@@ ch=cloudnative lv=2
Comment un service Kubernetes sélectionne-t-il ses pods ?
@ok Par un label selector
@no Par adresse MAC
@no Par l’ordre de création
@no Par un fichier Compose
@x

@@ ch=cloudnative lv=1
Quelle entreprise a créé Kubernetes ?
@ok Google
@no Docker Inc.
@no Red Hat
@no Amazon
@x
En 2015 selon le cours.

@@ ch=cloudnative lv=1
Docker est un système d’exploitation complet.
@faux
@x
Il travaille sur un environnement virtualisé partageant le noyau de l’hôte.

@@ ch=quarkus lv=1
Jakarta EE est…
@ok un ensemble de spécifications pour les serveurs d’applications
@no un serveur d’applications unique, dans la quasi-totalité des situations rencontrées
@no un langage de programmation, dans la quasi-totalité des situations rencontrées
@no un IDE
@x

@@ ch=quarkus lv=1
Quelle spécification Jakarta EE fournit le service de nommage des objets distribués ?
@ok JNDI
@no JDBC
@no JMS
@no JPA
@x

@@ ch=quarkus lv=1
Quelle spécification fournit un middleware orienté messages asynchrones ?
@ok JMS
@no JNDI
@no JAX-RS
@no JDBC
@x

@@ ch=quarkus lv=1
Quelle API sert aux services web REST ?
@ok JAX-RS
@no JMS
@no JSF
@no RMI
@x

@@ ch=quarkus lv=2
Quelles briques Quarkus implémente-t-il ?
@ok JAX-RS pour REST
@ok JPA via Hibernate
@ok CDI via ArC
@ok MicroProfile (santé, métriques, résilience)
@x
Seulement une partie de Jakarta EE.

@@ ch=quarkus lv=2
Quel est le temps de démarrage annoncé d’une appli REST + CRUD en Quarkus natif GraalVM ?
@ok 0,05 s
@no 2 s
@no 9,5 s
@no 0,5 s
@x
Contre 2 s avec OpenJDK et 9,5 s en pile traditionnelle ; 28 Mo de mémoire.

@@ ch=quarkus lv=2
Quel type de compilation utilise GraalVM en mode natif ?
@ok Ahead-of-Time (AOT)
@no Just-in-Time (JIT)
@no Interprétation pure
@no Compilation au déploiement
@x

@@ ch=quarkus lv=2
Que signifie le principe « shift-left » de Quarkus ?
@ok Déplacer au build-time le scan du classpath, la configuration et la construction du modèle
@no Déplacer les tests après la mise en production
@no Exécuter le code côté client
@no Utiliser l’event loop pour tout
@x

@@ ch=quarkus lv=2
Quel framework réseau asynchrone est à la base de Vert.x ?
@ans Netty
@x
Abstraction de Java NIO.

@@ ch=quarkus lv=2
Dans Netty, un EventLoop est…
@ok un moteur associé à un thread unique qui traite les I/O d’un ensemble de channels
@no une connexion socket, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no un tampon d’octets
@no un handler TLS
@x
Channel = connexion ; ByteBuf = tampon.

@@ ch=quarkus lv=2
Quel patron de conception suit la chaîne de ChannelHandler de Netty ?
@ok Chaîne de responsabilité
@no Singleton
@no Observateur
@no Fabrique
@x

@@ ch=quarkus lv=3
Qu’apporte le zero-copy de Netty ?
@ok Les données vont du cache de l’OS vers la carte réseau sans copie en espace utilisateur
@no Il supprime le chiffrement
@no Il évite toute allocation mémoire
@no Il compresse les données
@x

@@ ch=quarkus lv=2
Pourquoi Vert.x utilise-t-il peu de threads ?
@ok Les E/S non bloquantes sur event loop évitent un thread par requête : moins de mémoire et de changements de contexte
@no Parce que la JVM limite les threads
@no Pour supprimer la concurrence entre machines
@no Parce que les requêtes sont toujours séquentielles
@x

@@ ch=quarkus lv=2
Que doit-on éviter absolument dans un verticle standard ?
@ok Un appel bloquant
@no Un appel asynchrone
@no L’Event Bus
@no Un handler
@x
Le bloquant (JDBC, fichiers) va dans un worker verticle / worker pool.

@@ ch=quarkus lv=2
Pourquoi n’a-t-on pas besoin de verrous sur l’état local d’un verticle ?
@ok Ses handlers sont exécutés séquentiellement par un seul thread
@no Parce que l’état est immuable
@no Parce que la JVM verrouille tout, selon cette hypothèse de départ
@no Parce qu’il n’y a pas d’état
@x

@@ ch=quarkus lv=2
Quels modes de communication offre l’Event Bus de Vert.x ?
@ok Point à point
@ok Requête/réponse
@ok Publication/souscription
@no Mémoire partagée
@x

@@ ch=quarkus lv=1
En Mutiny, quel type représente un flux d’évènements ?
@ok Multi
@no Uni
@no Future
@no Optional
@x
Uni : 0 ou 1 évènement.

@@ ch=quarkus lv=2
Quelle annotation déclare une injection de dépendance CDI ?
@ok `@Inject`
@no `@EJB`
@no `@Autowired`
@no `@Resource`
@x

@@ ch=quarkus lv=2
Pourquoi séparer le `GreetingResource` d’un `GreetingService` ?
@ok Séparer l’endpoint REST de la logique métier, reliés par injection de dépendances
@no Parce que JAX-RS interdit la logique dans une ressource, sans la moindre exception
@no Pour avoir deux URL
@no Pour éviter CDI
@x

@@ ch=quarkus lv=2
Quel patron de gestion d’évènements implémente Quarkus ?
@ok Proactor
@no MVC
@no Composite
@no Prototype
@x
Vert.x suit le Reactor pattern.

@@ ch=rest lv=1
Qui a introduit REST et quand ?
@ok Roy Fielding, dans sa thèse en 2000
@no Tim Berners-Lee en 1991, de manière systématique
@no Le W3C en 2009
@no Oracle avec Java EE 6
@x

@@ ch=rest lv=1
REST est un standard du W3C.
@faux
@x
C’est un style d’architecture, sans recommandation W3C.

@@ ch=rest lv=1
Quelle méthode HTTP correspond à la création d’une ressource en REST CRUD ?
@ok POST
@no GET
@no PUT
@no DELETE
@x

@@ ch=rest lv=1
Quelle méthode HTTP correspond à la mise à jour ?
@ok PUT
@no POST
@no GET
@no PATCH uniquement
@x

@@ ch=rest lv=1
Un service REST est…
@ok sans état : chaque requête transporte toute l’information nécessaire
@no avec état côté serveur pour chaque client, de façon parfaitement systématique et générale
@no toujours en XML
@no obligatoirement décrit en WSDL, dans absolument tous les cas de figure possibles
@x

@@ ch=rest lv=2
Une URI peut désigner plusieurs ressources.
@faux
@x
Une ressource peut avoir plusieurs URI, mais une URI désigne une seule ressource.

@@ ch=rest lv=2
Où est indiqué le format de représentation d’une ressource ?
@ok Dans l’en-tête HTTP
@no Dans le nom de la méthode Java
@no Dans le fragment de l’URI
@no Il est toujours XML
@x

@@ ch=rest lv=2
Quel langage de description a été proposé pour REST ?
@ans WADL
@x
Web Application Description Language, proposé au W3C en 2009, jamais standardisé.

@@ ch=rest lv=1
Quelle annotation lie une classe ou une méthode JAX-RS à une URL ?
@ok `@Path`
@no `@Url`
@no `@Route`
@no `@Endpoint`
@x

@@ ch=rest lv=2
Classe `@Path("/hello")`, méthode `@Path("/bonjour")` : quelle URI pour la méthode ?
@ans /hello/bonjour | hello/bonjour
@x
Les deux parties sont concaténées.

@@ ch=rest lv=2
Quelle annotation récupère `name` dans `/hello/bonjour?name=Emmanuel` ?
@ok `@QueryParam("name")`
@no `@PathParam("name")`
@no `@MatrixParam("name")`
@no `@FormParam("name")`
@x

@@ ch=rest lv=2
Quelle annotation récupère `{name}` dans `@Path("/bonjour/{name}")` ?
@ok `@PathParam("name")`
@no `@QueryParam("name")`
@no `@HeaderParam("name")`
@no `@CookieParam("name")`
@x

@@ ch=rest lv=2
Avec `@MatrixParam`, les paramètres sont séparés par…
@ok `;`
@no `&`
@no `/`
@no `#`
@x

@@ ch=rest lv=2
Que fait une méthode annotée `@Path` mais sans `@GET`/`@POST` ?
@ok Elle renvoie une sous-ressource qui traite la suite de la requête côté serveur
@no Elle est ignorée
@no Elle répond à toutes les méthodes HTTP
@no Elle renvoie l’objet sérialisé au client
@x

@@ ch=rest lv=1
Quelle annotation indique le type de document renvoyé par une méthode ?
@ok `@Produces`
@no `@Consumes`
@no `@Returns`
@no `@Accept`
@x
`@Consumes` : type reçu.

@@ ch=rest lv=2
Quand plusieurs méthodes peuvent répondre, sur quoi JAX-RS s’appuie-t-il pour choisir selon `@Produces` ?
@ok L’en-tête Accept de la requête
@no L’ordre des méthodes dans la classe
@no L’adresse IP du client
@no Le cookie de session
@x

@@ ch=rest lv=2
Quelle API sert à sérialiser un objet en XML dans JAX-RS ?
@ok JAXB
@no JMS
@no JNDI
@no JDBC
@x

@@ ch=rest lv=2
Pourquoi renvoyer un objet `Response` ?
@ok Pour maîtriser code de statut, en-têtes et entité et faciliter l’analyse côté client
@no C’est obligatoire
@no Pour éviter JSON
@no Pour rendre le service avec état
@x
Recommandé mais non obligatoire.

@@ ch=rest lv=2
Quel est le principe de HATEOAS ?
@ok Inclure dans chaque réponse des liens vers les prochaines requêtes et ressources
@no Chiffrer toutes les réponses
@no Garder l’état du client côté serveur
@no Décrire l’API en WADL
@x
Le client ne recompose pas les URL ; le serveur peut les changer.

@@ ch=rest lv=1
Quel organisme définit JSON (RFC 7159) ?
@ok L’IETF
@no Le W3C
@no L’ISO
@no Oracle
@x

@@ ch=rest lv=2
Dans un objet JSON, les clés doivent être…
@ok uniques
@no numériques
@no triées
@no en majuscules
@x

@@ ch=rest lv=2
Quels sont des avantages de JSON sur XML d’après le cours ?
@ok Plus léger
@ok Plus intuitif
@ok Plus simple à parser
@no Un langage de requête standard associé
@x
Pas de schéma standard (JSON Schema en cours) ni de langage de requête.

@@ ch=rest lv=2
Dans JSON-P, quelle API est l’équivalent de SAX ?
@ok Streaming API
@no Object Model API
@no JsonObjectBuilder
@no JAXB
@x
Object Model ≈ DOM.

@@ ch=rest lv=2
Que renvoie par défaut JAX-RS pour une exception non gérée ?
@ok Une réponse 500 au message vide
@no Une 404
@no Une 200 avec la trace
@no Rien, la connexion est coupée, dans ce cas précis
@x
On définit un `@Provider` (ExceptionMapper) pour traduire l’exception.

@@ ch=rest lv=2
Côté client JAX-RS 2.0, quel objet désigne l’URI du service ?
@ok WebTarget
@no Response
@no ClientConfig
@no MediaType
@x

@@ ch=rest lv=3
Écrivez un endpoint JAX-RS `GET /livres/{titre}` qui renvoie en JSON le livre via un service injecté.
@model
```java
@Path("/livres")
public class LivreResource {
    @Inject
    Bibliotheque bibliotheque;

    @GET
    @Path("/{titre}")
    @Produces(MediaType.APPLICATION_JSON)
    public Response get(@PathParam("titre") String titre) {
        Livre l = bibliotheque.rechercherParTitre(titre);
        return l == null ? Response.status(404).build() : Response.ok(l).build();
    }
}
```

@@ ch=ejb lv=1
Que gère le conteneur d’EJB ?
@ok Le cycle de vie des EJB
@ok La sécurité et les accès concurrents
@ok Les transactions
@no La compilation du code
@x
Il sert d’intermédiaire : jamais de communication directe client/EJB.

@@ ch=ejb lv=2
Quelle différence entre un Java Bean et un EJB ?
@ok Un EJB ne fonctionne que dans un serveur d’applications et adhère à un modèle
@no Un Java Bean ne fonctionne que dans un serveur d’applications, de façon parfaitement systématique et générale
@no Aucune
@no Un EJB ne peut pas avoir de méthodes, dans absolument tous les cas de figure possibles
@x

@@ ch=ejb lv=1
Quelles sont les trois familles d’EJB (3.2) ?
@ok Session, entité, message
@no Stateless, stateful, singleton
@no Local, distant, hybride, de façon parfaitement systématique et générale
@no Web, métier, données
@x
Stateless/stateful/singleton sont les types de beans de session.

@@ ch=ejb lv=1
Quel bean de session gère un panier d’achat ?
@ok Stateful
@no Stateless
@no Singleton
@no Message
@x
Associé à un seul client et conserve l’historique.

@@ ch=ejb lv=2
Un client qui appelle deux fois un bean `@Stateless` est assuré de retrouver la même instance.
@faux
@x
Le choix est laissé au proxy.

@@ ch=ejb lv=2
Que fait `@StatefulTimeout` ?
@ok Détruit le bean stateful à l’expiration du délai
@no Limite le temps d’une requête REST, de manière systématique
@no Passive le bean sur disque
@no Démarre le bean au lancement
@x

@@ ch=ejb lv=2
Qu’est-ce que la passivation ?
@ok Retirer temporairement un bean stateful de la mémoire pour le stocker sur disque
@no Détruire un bean stateless, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Démarrer un singleton
@no Mettre un message en file, dans la quasi-totalité des situations rencontrées sans la moindre exception
@x
Méthode `@PrePassivate` avant ; activation inverse (`@PostActivate`).

@@ ch=ejb lv=2
Quelle annotation force la création d’un singleton au démarrage du serveur ?
@ok `@Startup`
@no `@Eager`
@no `@Init`
@no `@PostConstruct`
@x

@@ ch=ejb lv=2
Quel est le mode de concurrence par défaut d’un singleton ?
@ok Container-Managed Concurrency (CMC)
@no Bean-Managed Concurrency (BMC), sans la moindre exception
@no Aucun contrôle
@no Verrou global JVM
@x

@@ ch=ejb lv=2
Que fait `@Lock(LockType.READ)` ?
@ok Autorise les accès concurrents à la méthode
@no Interdit les accès concurrents
@no Rend la méthode asynchrone
@no Met la méthode en lecture seule en base
@x
`WRITE` (défaut) : accès exclusif.

@@ ch=ejb lv=2
En mode BMC, qui gère la synchronisation ?
@ok Le bean lui-même (synchronized…)
@no Le conteneur
@no Le client
@no JMS
@x

@@ ch=ejb lv=2
Par quoi remplace-t-on `@Stateless` dans Quarkus ?
@ok `@ApplicationScoped` (+ `@Transactional`)
@no `@SessionScoped`
@no `@Singleton` EJB
@no `@Dependent` obligatoirement
@x
Une seule instance partagée : la classe doit être vraiment sans état.

@@ ch=ejb lv=2
Par quoi remplace-t-on `@EJB` dans Quarkus ?
@ans @Inject | Inject
@x

@@ ch=ejb lv=1
Quarkus fournit un conteneur d’EJB complet.
@faux
@x
Les annotations EJB sont remplacées par des scopes CDI.

@@ ch=ejb lv=2
Quelles sont les caractéristiques d’un bean de message ?
@ok Sans état
@ok Consomme ou produit des messages de façon asynchrone
@ok Toutes ses instances sont équivalentes
@no Associé à un seul client
@x

@@ ch=ejb lv=1
Quels modes de communication propose JMS ?
@ok Publish/subscribe
@ok Point à point
@no Requête synchrone RMI
@no Mémoire partagée
@x

@@ ch=ejb lv=2
Quelle annotation désigne la file écoutée par un bean de message ?
@ok `@MessageDriven`
@no `@Incoming`
@no `@Queue`
@no `@Listener`
@x
`@Incoming` est l’équivalent Quarkus Messaging.

@@ ch=ejb lv=2
Quel objet injecté simplifie l’envoi JMS avec CDI ?
@ok JMSContext
@no EntityManager
@no WebTarget
@no ByteBuf
@x

@@ ch=ejb lv=2
Que peut renvoyer une méthode `@Asynchronous` (EJB 3.1) ?
@ok `void`
@ok `Future<V>`
@no `Uni<V>` obligatoirement
@no Un `Stream`
@x
Côté bean, on retourne un `AsyncResult` ; côté client, `get()`.

@@ ch=ejb lv=2
Pourquoi ajouter `@Blocking` sur une méthode `@Incoming` qui utilise JPA ?
@ok Pour l’exécuter hors de l’event loop, car JPA/JDBC est bloquant
@no Pour bloquer la file
@no Pour rendre la méthode synchrone côté client
@no Ce n’est jamais nécessaire
@x

@@ ch=ejb lv=3
Pour chaque besoin, quel bean de session choisir : conversion d’unités, panier, cache global partagé ? Donnez aussi l’équivalent Quarkus.
@model
- Conversion d’unités : **@Stateless** (aucun état) → `@ApplicationScoped`.
- Panier : **@Stateful** (un client, historique) → `@SessionScoped` ou état externalisé.
- Cache global : **@Singleton** (+ `@Startup`, `@Lock(READ)` sur les lectures, `WRITE` sur les écritures) → `@ApplicationScoped` + `@Lock` d’ArC.

@@ ch=persistance lv=1
Un bean entité représente…
@ok un objet métier persistant
@no un processus client dans le serveur
@no un message asynchrone
@no une page web
@x

@@ ch=persistance lv=2
En CMP, qui gère la persistance ?
@ok Le conteneur, sauf les recherches avancées
@no Le bean entièrement, dans absolument tous les cas de figure possibles
@no Le client
@no JMS
@x
BMP : le bean code tous les accès.

@@ ch=persistance lv=1
Quelle annotation déclare la clé primaire d’une entité ?
@ok `@Id`
@no `@Key`
@no `@Primary`
@no `@Column(primary=true)`
@x

@@ ch=persistance lv=1
Par défaut, sur quelle table est mappée une classe `@Entity Book` ?
@ok Une table nommée Book
@no Une table nommée entity
@no Aucune, il faut toujours `@Table`
@no Une table books_entity
@x
`@Table(name=…)` pour changer.

@@ ch=persistance lv=2
`@Access(AccessType.FIELD)` signifie que le mapping se fait…
@ok par les attributs
@no par les getters
@no par un fichier XML
@no par les constructeurs
@x
PROPERTY = getters (la diapositive inverse les deux).

@@ ch=persistance lv=2
Comment obtient-on un EntityManager dans un serveur Jakarta EE ?
@ok Par injection avec `@PersistenceContext(unitName = …)`
@no Avec `new EntityManager()`
@no Par JNDI uniquement, dans la quasi-totalité des situations rencontrées
@no Avec `@EJB`
@x
En Java SE : `EntityManagerFactory.createEntityManager()`.

@@ ch=persistance lv=1
Quelle méthode de l’EntityManager ajoute un enregistrement ?
@ok `persist`
@no `insert`
@no `save`
@no `add`
@x

@@ ch=persistance lv=2
Dans une requête JPQL, comment préfixe-t-on un paramètre nommé ?
@ok Par `:`
@no Par `?` uniquement
@no Par `$`
@no Par `@`
@x
`where b.author = :auteur` puis `setParameter("auteur", …)`.

@@ ch=persistance lv=2
Que se passe-t-il si `getSingleResult()` trouve plusieurs résultats ?
@ok Une exception est levée
@no Il renvoie le premier, dans tous les cas de figure
@no Il renvoie null
@no Il renvoie une liste
@x

@@ ch=persistance lv=2
Où définit-on les paramètres de connexion à la base (driver JDBC, hôte, identifiants) ?
@ok Dans `persistence.xml` (unité de persistance)
@no Dans l’annotation `@Entity`
@no Dans `beans.xml`
@no Dans le Dockerfile
@x
Dans Quarkus : `application.properties`.

@@ ch=persistance lv=2
Comment déclare-t-on une requête réutilisable sur l’entité ?
@ok `@NamedQuery(name = …, query = …)` puis `em.createNamedQuery(name)`
@no `@Query` sur l’EntityManager
@no Dans `persistence.xml` uniquement
@no Avec `@Path`
@x

@@ ch=persistance lv=2
Quelle annotation pour une relation entre un auteur et ses nombreux livres (côté auteur) ?
@ok `@OneToMany`
@no `@ManyToOne`
@no `@OneToOne`
@no `@ManyToMany`
@x
Côté livre : `@ManyToOne`.

@@ ch=persistance lv=2
Dans `@OneToOne(mappedBy = "…")`, `mappedBy` désigne…
@ok le côté inverse : c’est l’autre entité qui porte la relation
@no la table d’association, de façon parfaitement systématique et générale
@no la colonne de clé primaire, de façon parfaitement systématique et générale
@no le nom de la base
@x

@@ ch=persistance lv=2
En Panache Active Record, de quelle classe hérite l’entité ?
@ok `PanacheEntity`
@no `PanacheRepository`
@no `EntityManager`
@no `JpaRepository`
@x
Elle fournit l’`id` ; les champs sont publics.

@@ ch=persistance lv=2
En mode Repository, que fait la classe de dépôt ?
@ok Elle implémente `PanacheRepository<Book>` et l’entité reste une entité JPA ordinaire
@no Elle hérite de `PanacheEntity`
@no Elle remplace l’entité
@no Elle est un bean stateful
@x

@@ ch=persistance lv=2
À quelle requête correspond `Book.find("author", "Zola")` ?
@ok `from Book where author = ?1` avec ?1 = Zola
@no `select author from Book`
@no `delete from Book where author = 'Zola'`
@no `from Book order by author`
@x

@@ ch=persistance lv=2
Quelle opération Panache nécessite `@Transactional` ?
@ok `Book.delete("available = 0")`
@no `Book.find("author", "Zola")`
@no `Book.count("available > 0")`
@no `Book.list("author", "Zola")`
@x
Les modifications (persist, delete, update) exigent une transaction.

@@ ch=persistance lv=3
Écrivez une entité `Book` (id généré, auteur, titre) et une méthode qui compte les livres d’un auteur avec l’EntityManager.
@model
```java
@Entity
public class Book {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;
    private String author;
    private String title;
    public Book() { }
    // getters / setters
}

@PersistenceContext(unitName = "pu")
EntityManager em;

public long count(String author) {
    return em.createQuery("select count(b) from Book b where b.author = :a", Long.class)
             .setParameter("a", author).getSingleResult();
}
```

@@ ch=tp lv=1
Où placer une page HTML statique dans un projet Quarkus ?
@ok `src/main/resources/META-INF/resources`
@no `src/main/java/static`
@no `src/main/webapp/WEB-INF`
@no À la racine du projet, dans absolument tous les cas de figure possibles
@x

@@ ch=tp lv=2
Comment supprimer un utilisateur avec `/annuaire?suppr=nom` ?
@ok Récupérer `suppr` avec `@QueryParam("suppr")` dans la méthode GET
@no Avec `@PathParam("suppr")`
@no Avec une requête DELETE obligatoire, de façon tout à fait générale
@no Avec `@CookieParam`
@x

@@ ch=tp lv=2
Pourquoi la ressource de l’annuaire (ou la Bibliotheque) doit-elle être `@ApplicationScoped` ?
@ok Pour qu’une seule instance garde la HashMap entre les requêtes
@no Pour qu’elle soit détruite après chaque requête, de manière systématique
@no Pour activer JMS
@no Pour que les mots de passe soient chiffrés
@x

@@ ch=tp lv=2
Comment récupérer un champ d’un formulaire HTML envoyé en POST ?
@ok `@FormParam("login")` avec `@Consumes(MediaType.APPLICATION_FORM_URLENCODED)`
@no `@QueryParam("login")` uniquement
@no `@PathParam("login")`
@no `@HeaderParam("login")`
@x

@@ ch=tp lv=2
Comment charger un utilisateur par défaut au lancement ?
@ok Une méthode qui observe `StartupEvent` (`@Observes StartupEvent`)
@no Dans le constructeur de `Main`
@no Avec `@Remove`
@no Via `persistence.xml`
@x

@@ ch=tp lv=1
L’annuaire doit afficher la liste des utilisateurs avec leurs mots de passe.
@faux
@x
Seulement les logins.
