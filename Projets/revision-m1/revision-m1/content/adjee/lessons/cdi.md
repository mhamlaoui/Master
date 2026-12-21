## Le rôle de CDI

**CDI** (*Contexts and Dependency Injection*) est présent depuis **Java EE 6** et constitue le standard pour **l’injection de dépendances** et l’**interception** (base de la programmation par aspects, AOP, en Jakarta EE).

Ce que cela apporte :

- **couplage faible** : une classe dépend d’un **type** (souvent une interface), pas d’une implémentation précise ; **typage fort** : le choix de l’objet à injecter est vérifié par le compilateur et le conteneur d’après les types, pas d’après des noms en texte ;
- les mêmes **contextes** (durées de vie : requête, session…) servent pour le front-end web et le back-end ;
- un **bus d’évènements** intégré permet aux objets de se prévenir mutuellement (voir la fin du chapitre) ; il sert aussi aux extensions de Jakarta EE pour se brancher ;
- l’objet injecté peut n’être choisi qu’**à l’exécution** (selon la configuration), pas forcément à la compilation.

## Les beans CDI et @Inject

**L’idée de l’injection de dépendances** : au lieu qu’une classe fabrique elle-même ses outils (`new ServiceMail()`), elle déclare ce dont elle a besoin (`@Inject ServiceMail mail;`) et c’est le **conteneur** qui le lui fournit. On peut alors changer d’implémentation (un faux service pour les tests) sans toucher au code qui l’utilise.

```mermaid
%% Le conteneur CDI crée les beans et les injecte là où un @Inject les réclame
flowchart LR
  C[(conteneur CDI)] -->|crée et injecte| R["Ressource REST<br/>@Inject Service s"]
  C -->|crée| S["Service<br/>@ApplicationScoped"]
  S -.->|instance fournie| R
  classDef acc fill:#fffff6,stroke:#00000e
  class C acc
```

Un bean CDI est un **POJO** qui peut contenir n’importe quelle logique métier ; il lui faut seulement un **constructeur par défaut** ou un **constructeur annoté `@Inject`**. On l’obtient dans n’importe quelle classe par **`@Inject`**, qui **unifie** les anciennes annotations limitées à certains types de ressources (`@EJB`, `@ManagedBean`, `@Resource`).

À l’injection, le conteneur cherche un bean **du type demandé** :

- une seule implémentation possible : pas de problème ;
- plusieurs : il faut un **qualificateur** pour choisir. Le conteneur prend en priorité le bean **`@Default`** (il ne peut y en avoir qu’un) ; sinon, on précise le qualificateur à côté de `@Inject`.

## Les qualificateurs

Un qualificateur est une **annotation définie par l’utilisateur** :

```java
@Qualifier
@Retention(RetentionPolicy.RUNTIME)
@Target({ElementType.FIELD, ElementType.TYPE, ElementType.METHOD})
public @interface Odd { }
```

```java
public class Numbers {
    @Inject @Odd  NumberGenerator myOddGenerator;    // implémentation annotée @Odd
    @Inject @Even NumberGenerator myEvenGenerator;   // implémentation annotée @Even
    @Inject @Rand private double rand;                // valeur fournie par un producteur

    public int createOddNumber()  { return myOddGenerator.generateNumber(); }
    public int createEvenNumber() { return myEvenGenerator.generateNumber(); }
}
```

Un qualificateur peut avoir des **membres** (attributs) pour éviter d’en multiplier les variantes, et on peut **combiner** plusieurs qualificateurs pour restreindre le choix.

## Les producteurs

Par défaut, le conteneur ne sait injecter que des beans CDI (des classes qu’il peut instancier lui-même). Pour injecter autre chose (un nombre, un tableau, un objet d’une bibliothèque externe qui n’est pas un bean), on écrit une méthode **productrice**, annotée `@Produces` : quand quelqu’un demande ce type avec `@Inject`, le conteneur appelle cette méthode et injecte ce qu’elle renvoie. On peut ainsi injecter des **types littéraux** (`int`, `double`, `long`), des **tableaux** et des **POJO non CDI** :

```java
public class DoubleProducer {
    @Produces @Rand
    public double rand() { return new Random().nextDouble(); }
}
```

Les **disposers** (`@Disposes`) gèrent la **destruction** de ce qu’un producteur a créé.

**Point d’injection** : quand le producteur doit connaître **où** il injecte (exemple classique : un `Logger` nommé d’après la classe qui l’utilise), il reçoit un `InjectionPoint` :

```java
public class LoggingProducer {
    @Produces
    private Logger createLogger(InjectionPoint ip) {
        return Logger.getLogger(ip.getMember().getDeclaringClass().getName());
    }
}
```

## Les scopes

| Scope | Durée de vie |
|---|---|
| `@Dependent` | **par défaut** : celle de l’objet dans lequel le bean est injecté (une nouvelle instance par point d’injection) |
| `@RequestScoped` | une requête HTTP |
| `@SessionScoped` | une session HTTP |
| `@ApplicationScoped` | toute l’application (une instance partagée) |
| `@ConversationScoped` | **contrôlée par programme** : entre la requête et la session |

**`@ConversationScoped`** (absent de Quarkus) : un éditeur d’objets JSF doit survivre entre deux pages (plus qu’une requête) mais l’utilisateur peut éditer plusieurs objets dans la même session (moins qu’une session). On injecte un objet `Conversation` et on appelle `begin()` (si `isTransient()`) puis `end()`.

## Les intercepteurs

Introduits en **Java EE 5**, les intercepteurs sont des classes dont les méthodes s’exécutent **automatiquement autour** des méthodes métier, sans que le code métier le sache. Ils servent aux préoccupations **techniques** qu’on retrouve partout : journalisation (« entrée dans la méthode X »), sécurité, vérification des paramètres, mesure du temps d’exécution. Un intercepteur peut laisser passer l’appel vers la méthode métier, ou répondre lui-même sans l’appeler (par exemple refuser un accès).

| Annotation | Intercepte |
|---|---|
| `@AroundInvoke` | les appels de **méthodes** |
| `@AroundConstruct` | le **constructeur** |
| `@AroundTimeout` | l’expiration d’un **timer** |
| `@PostConstruct`, `@PreDestroy` | le **cycle de vie** |

Toute méthode `@AroundInvoke` a la forme `Object methode(InvocationContext ic) throws Exception` et appelle **`ic.proceed()`** pour poursuivre vers la méthode métier (ou l’intercepteur suivant) :

```java
@AroundInvoke
public Object logMethod(InvocationContext ic) throws Exception {
    logger.entering(ic.getTarget().toString(), ic.getMethod().getName());
    try {
        return ic.proceed();                 // la méthode métier s'exécute ici
    } finally {
        logger.exiting(ic.getTarget().toString(), ic.getMethod().getName());
    }
}
```

**Trois manières de les attacher** :

1. méthode `@AroundInvoke` **dans la classe** elle-même (à répéter dans chaque classe) ;
2. classe d’interception dédiée, attachée par **`@Interceptors(LoggingInterceptor.class)`** sur une **méthode** ou sur la **classe** (toutes ses méthodes) ; chaînage `@Interceptors({I1.class, I2.class})`, appelés **dans l’ordre de déclaration** ; exclusion par `@ExcludeClassInterceptors` ;
3. **binding CDI** (proche des qualificateurs) : on définit une annotation `@InterceptorBinding`, on annote l’intercepteur `@Interceptor @Loggable`, puis la classe ou les méthodes métier `@Loggable`.

```java
@InterceptorBinding
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
public @interface Loggable { }
```

Les intercepteurs par binding sont **désactivés par défaut** : il faut les déclarer dans **`beans.xml`** (`<interceptors><class>…</class></interceptors>`) ou, depuis CDI 1.1, leur donner une `@Priority`.

> [!warn] Quarkus
> Le cours indique que les intercepteurs ne sont pas présents dans Quarkus. En pratique, ArC prend en charge les intercepteurs **par binding** (activés par `@Priority`, sans `beans.xml`), mais pas `@Interceptors` ni `@ConversationScoped`.

## Les décorateurs

Ils implémentent le patron **Décorateur** : ajouter de la logique **métier** à une méthode métier, là où les intercepteurs font du **technique**. Ils sont **toujours invoqués après les intercepteurs** et sont complémentaires.

## Les évènements

Patron **Observateur** : on injecte un `Event<T>`, on émet avec **`fire`**, et les méthodes dont un paramètre est annoté **`@Observes`** reçoivent l’évènement. Des **qualificateurs** distinguent les évènements.

```java
@Inject @Added
private Event<Book> bookAddedEvent;

public void add() {
    Book b = new Book();
    em.persist(b);
    bookAddedEvent.fire(b);                  // le conteneur notifie les observateurs
}

public void manageBook(@Observes @Added Book b) { /* réaction */ }
```

> [!exam] À retenir
> - `@Inject` unifie l’injection ; plusieurs candidats → qualificateur (`@Qualifier`), sinon `@Default`.
> - `@Produces` pour les types primitifs et POJO non CDI ; `InjectionPoint` pour connaître la cible ; `@Disposes` pour détruire.
> - Scopes : `@Dependent` (défaut), `@RequestScoped`, `@SessionScoped`, `@ApplicationScoped`, `@ConversationScoped`.
> - Intercepteurs : `@AroundInvoke` + `InvocationContext.proceed()` ; `@Interceptors` ou binding `@InterceptorBinding` (à activer dans `beans.xml`).
> - Décorateurs : métier, après les intercepteurs. Évènements : `Event.fire()` et `@Observes`.
