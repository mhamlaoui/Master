## Le rôle des EJB

Les **EJB** (*Enterprise Java Beans*) sont des **composants serveur** : des classes Java qui contiennent la logique métier et que l’on dépose dans un serveur d’applications. Leur intérêt : le serveur prend en charge les problèmes techniques, et le développeur se concentre sur le métier.

- **Transactions** : un virement débite un compte et en crédite un autre ; si la seconde opération échoue, la première doit être annulée. Le serveur garantit ce « tout ou rien ».
- **Persistance** (avec JPA) : sauvegarder les objets dans une base de données.
- **Sécurité** : vérifier qui a le droit d’appeler quelle méthode.

Les EJB sont standardisés, donc **portables** entre serveurs d’applications conformes.

| Java Bean | EJB |
|---|---|
| simple classe utilisable dans toute application Java | adhère à un **modèle**, expose des interfaces, ne fonctionne **que dans un serveur d’applications** |

Ils se placent naturellement dans la **couche métier** d’une architecture 3-Tier.

```mermaid
%% Le client ne parle jamais directement à l’EJB : le conteneur s’intercale
flowchart LR
  Cl[client] --> Co[conteneur d’EJB<br/>transactions, sécurité, pool]
  Co --> E[EJB<br/>logique métier]
  E --> Db[(base via JPA)]
  classDef acc fill:#fffff6,stroke:#00000e
  class Co acc
```

Le **conteneur d’EJB** sert d’**intermédiaire** entre les clients et les EJB (jamais de communication directe) : il gère le **cycle de vie**, les **accès**, la **sécurité**, la **concurrence** et les **transactions** (pools de connexions).

Depuis **EJB 3.0**, on annote des **POJO**/**POJI** au lieu d’écrire des interfaces dédiées et de surcharger `ejbActivate()`, `ejbLoad()`, `ejbRemove()`… Les annotations remplacent les descripteurs de déploiement (`beans.xml`, ignoré par les frameworks récents comme Quarkus).

Trois familles (EJB 3.2) : beans de **session**, beans **entités**, beans de **message**.

## Les beans de session

Un bean de session réalise un traitement pour le compte d’un client : c’est une **extension du processus client** dans le serveur. Le client ne manipule jamais directement l’objet : il passe par un **proxy EJB**, un objet intermédiaire fourni par le conteneur, qui reçoit l’appel, applique la sécurité et les transactions, choisit une instance du bean et lui transmet l’appel.

| Type | Annotation | Caractéristiques | Exemple |
|---|---|---|---|
| **sans état** | `@Stateless` | utilisable successivement par plusieurs clients ; aucune garantie de retrouver la même instance (choix du proxy) | traitement fonctionnel, conversion d’unités |
| **avec état** | `@Stateful` | associé à **un seul client**, conserve l’**historique** de la conversation | **panier** d’achat, équipement d’un personnage |
| **singleton** | `@Singleton` | **une seule instance** pour tout le serveur, partagée et accédée en concurrence | cache, configuration, compteur |

**Cycle de vie d’un bean stateful.**

- `@Remove` sur une méthode : quand le client l’appelle (par exemple « valider le panier »), la session est terminée et le bean détruit.
- `@StatefulTimeout` : détruit automatiquement le bean au bout d’un certain temps d’inactivité, pour que les sessions abandonnées (un client qui a fermé son navigateur) n’occupent pas la mémoire indéfiniment.
- **Passivation** : si la mémoire manque, le serveur peut retirer un bean inactif de la mémoire et l’écrire sur disque, après avoir libéré ses connexions (méthode annotée `@PrePassivate`, appelée juste avant).
- **Activation** : l’opération inverse, quand le client revient (méthode annotée **`@PostActivate`**, appelée juste après ; la diapositive écrit `@PreActivate`, mais l’annotation réelle est `@PostActivate`).

**Singleton** : `@Startup` le charge **dès le démarrage** du serveur. Gestion de la concurrence avec `@ConcurrencyManagement` :

- **CMC** (*Container-Managed Concurrency*, **par défaut**) : le conteneur contrôle selon les annotations **`@Lock(LockType.WRITE)`** (accès exclusif, défaut) et **`@Lock(LockType.READ)`** (accès concurrents autorisés), plus `@AccessTimeout` (attente maximale) ;
- **BMC** (*Bean-Managed Concurrency*, `@ConcurrencyManagement(ConcurrencyManagementType.BEAN)`) : le bean synchronise lui-même (`synchronized`…).

## Dans Quarkus : des scopes CDI

Quarkus **n’a pas de conteneur d’EJB** : les annotations EJB sont remplacées par des **scopes CDI**.

| EJB | Quarkus | Remarque |
|---|---|---|
| `@Stateless` | `@ApplicationScoped` (+ `@Transactional`) | une seule instance partagée : la classe doit être **vraiment sans état** |
| `@Stateful` | `@SessionScoped` (avec quarkus-undertow), scope personnalisé ou **état externalisé** | pas de `@Remove`, pas de passivation |
| `@Singleton` (EJB) | `@ApplicationScoped` + `@Lock` d’ArC (+ `@Startup`) | concurrence gérée par ArC |
| `@EJB` | `@Inject` | |

## Les beans de message

Les beans de session et d’entité sont **synchrones** : le client appelle une méthode et attend qu’elle se termine. Les beans de **message** (MDB, *Message-Driven Beans*) fonctionnent autrement : le client **dépose un message** dans une file gérée par un intermédiaire (un **broker**), puis continue son travail ; le MDB traite le message plus tard, de façon **asynchrone**. Le standard utilisé est **JMS** (*Java Message Service*), qui peut aussi dialoguer avec des systèmes non Java. Deux modes :

- **point à point** : une **file** (*queue*) ; chaque message est consommé par **un seul** destinataire (comme une boîte aux lettres) ;
- **publish/subscribe** : un **sujet** (*topic*) ; chaque message est reçu par **tous** les abonnés (comme une liste de diffusion).

Un MDB est **sans état**, consomme/produit des messages de façon asynchrone, toutes ses instances sont **équivalentes** et il traite des messages de clients différents. Il **découple** clients et serveurs (pas d’appel bloquant, protection partielle contre les pannes du serveur).

**Envoyer un message JMS**, étape par étape : se connecter au broker (objet `Connection`, obtenu par une `ConnectionFactory`) ; ouvrir une **session** (en général une seule) ; envoyer le message ; fermer la session ; fermer la connexion. C’est plus simple avec un **`JMSContext`** injecté, qui regroupe connexion et session. **Recevoir** : la classe implémente l’interface **`MessageListener`** (méthode `onMessage`) et désigne la file à écouter avec l’annotation **`@MessageDriven`**.

**Méthodes asynchrones (EJB 3.1).** Sans aller jusqu’aux messages, on peut rendre une méthode de bean de session asynchrone avec `@Asynchronous` : l’appel rend la main tout de suite et la méthode s’exécute en arrière-plan. Elle renvoie soit `void` (le cas le plus fréquent : « fais-le, je n’attends pas de réponse »), soit un **`Future<V>`**, une promesse de résultat : côté bean, on retourne `new AsyncResult<>(valeur)` ; côté client, `future.get()` attend et récupère la valeur quand on en a besoin.

**Quarkus Messaging** (SmallRye Reactive Messaging) remplace les MDB : on lit un **canal** relié à un **connecteur**.

```java
@ApplicationScoped
public class OrderProcessor {
    @Incoming("orders")
    @Blocking          // code bloquant (JPA, JDBC) : sortir de l'event loop
    @Transactional
    public void process(Order order) { /* ... */ }
}
```

```properties
mp.messaging.incoming.orders.connector=smallrye-amqp
mp.messaging.incoming.orders.address=orders
```

> [!exam] À retenir
> - Conteneur = intermédiaire (cycle de vie, sécurité, concurrence, transactions).
> - Stateless (partagé, pas d’état), Stateful (un client, panier, passivation), Singleton (une instance, `@Startup`, `@Lock`).
> - Quarkus : `@ApplicationScoped`, `@SessionScoped`, `@Inject` à la place de `@EJB`.
> - MDB : asynchrone, JMS (point à point, pub/sub), `@MessageDriven` ; Quarkus : `@Incoming` + connecteur.
