@@ ch=cdi lv=1
Depuis quelle version de Java EE CDI est-il présent ?
@num 6
@x
Il est devenu le standard de l’injection de dépendances et de l’interception.

@@ ch=cdi lv=1
Sur quels principes repose CDI ?
@ok Couplage faible et typage fort
@no Couplage fort et typage faible, de façon parfaitement systématique et générale
@no Héritage multiple
@no Réflexion uniquement, la plupart du temps
@x

@@ ch=cdi lv=1
Quelle condition doit remplir une classe pour être un bean CDI ?
@ok Avoir un constructeur par défaut ou un constructeur annoté `@Inject`
@no Hériter de `CDIBean`
@no Implémenter `Serializable`
@no Être déclarée dans `beans.xml` obligatoirement
@x
C’est un simple POJO.

@@ ch=cdi lv=2
Quelles anciennes annotations `@Inject` vient-elle harmoniser ?
@ok `@EJB`
@ok `@ManagedBean`
@ok `@Resource`
@no `@Entity`
@x
Elles étaient limitées à certains types de ressources.

@@ ch=cdi lv=2
Deux implémentations de `NumberGenerator` existent. Que faut-il pour en injecter une ?
@ok Un qualificateur à côté de `@Inject` (sauf si l’une est `@Default`)
@no Rien, le conteneur choisit au hasard, dans la quasi-totalité des situations rencontrées
@no Un fichier `persistence.xml`
@no Un `@Producer` sur la classe cliente
@x
Sans qualificateur, le conteneur prend le bean `@Default` (un seul possible).

@@ ch=cdi lv=2
Quelle méta-annotation déclare un qualificateur ?
@ok `@Qualifier`
@no `@Named` uniquement
@no `@InterceptorBinding`
@no `@Stereotype`
@x
Avec `@Retention(RUNTIME)` et `@Target`.

@@ ch=cdi lv=2
Comment injecter un `double` aléatoire avec `@Inject @Rand private double rand;` ?
@ok Écrire une méthode `@Produces @Rand` qui renvoie le double
@no C’est impossible
@no Annoter le champ `@ApplicationScoped`
@no Utiliser `@EJB`
@x
Les producteurs permettent d’injecter types primitifs, tableaux et POJO non CDI.

@@ ch=cdi lv=2
À quoi servent les disposers ?
@ok Gérer la destruction des objets créés par un producteur
@no Supprimer les intercepteurs
@no Choisir parmi plusieurs beans
@no Émettre des évènements
@x
Annotation `@Disposes`.

@@ ch=cdi lv=3
Pourquoi un producteur de `Logger` reçoit-il un `InjectionPoint` ?
@ok Pour connaître la classe où il injecte et nommer le logger d’après elle
@no Pour choisir le niveau de log, dans absolument tous les cas de figure possibles
@no Pour obtenir l’EntityManager
@no Pour démarrer une transaction, dans la quasi-totalité des situations rencontrées
@x
`injectionPoint.getMember().getDeclaringClass().getName()`.

@@ ch=cdi lv=1
Quel est le scope CDI par défaut ?
@ok `@Dependent`
@no `@ApplicationScoped`
@no `@RequestScoped`
@no `@SessionScoped`
@x
Le bean vit aussi longtemps que l’objet dans lequel il est injecté.

@@ ch=cdi lv=2
Quel scope a un cycle de vie contrôlable par programme, entre la requête et la session ?
@ok `@ConversationScoped`
@no `@Dependent`
@no `@RequestScoped`
@no `@Singleton`
@x
`Conversation.begin()` / `end()` ; absent de Quarkus.

@@ ch=cdi lv=2
Quel scope pour un bean qui ne doit vivre que le temps d’une requête HTTP ?
@ans @RequestScoped | RequestScoped
@x

@@ ch=cdi lv=1
`@ConversationScoped` est disponible dans Quarkus.
@faux
@x

@@ ch=cdi lv=1
À quoi servent principalement les intercepteurs ?
@ok À des préoccupations techniques (journalisation, sécurité, vérification de paramètres) avant les méthodes métier
@no À ajouter de la logique métier
@no À persister des entités
@no À définir des URL REST
@x
La logique métier ajoutée relève des décorateurs.

@@ ch=cdi lv=2
Quelle signature doit avoir une méthode `@AroundInvoke` ?
@ok `Object methode(InvocationContext ic) throws Exception`
@no `void methode()`
@no `Response methode(Request r)`
@no `boolean methode(Object o)`
@x

@@ ch=cdi lv=2
Dans un intercepteur, quel appel exécute la méthode métier interceptée ?
@ans ic.proceed() | proceed | proceed() | ic.proceed
@x
Sans `proceed()`, la méthode métier n’est pas appelée.

@@ ch=cdi lv=2
Quelle annotation intercepte le constructeur ?
@ok `@AroundConstruct`
@no `@AroundInvoke`
@no `@PostConstruct`
@no `@Inject`
@x

@@ ch=cdi lv=2
`@Interceptors({I1.class, I2.class})` : dans quel ordre sont-ils appelés ?
@ok Dans l’ordre de déclaration : I1 puis I2
@no I2 puis I1
@no Au hasard
@no En parallèle
@x

@@ ch=cdi lv=2
Comment exclure les intercepteurs de classe d’une méthode ?
@ok `@ExcludeClassInterceptors`
@no `@NoInterceptor`
@no `@Remove`
@no `@Disposes`
@x

@@ ch=cdi lv=2
Quelles étapes pour utiliser un intercepteur par binding `@Loggable` ?
@ok Déclarer `@Loggable` avec `@InterceptorBinding`
@ok Annoter la classe d’interception `@Interceptor @Loggable`
@ok Annoter les classes ou méthodes métier `@Loggable` et activer l’intercepteur (`beans.xml` ou `@Priority`)
@no Déclarer `@Loggable` avec `@Qualifier`
@x
Les intercepteurs par binding sont désactivés par défaut.

@@ ch=cdi lv=2
Les décorateurs sont invoqués avant les intercepteurs.
@faux
@x
Toujours après ; ils ajoutent de la logique métier.

@@ ch=cdi lv=2
Quel patron de conception réalisent les évènements CDI ?
@ok Observateur
@no Décorateur
@no Fabrique
@no Singleton
@x
`Event<T>.fire()` et `@Observes`.

@@ ch=cdi lv=2
Quelle méthode émet un évènement CDI ?
@ans fire | fire() | event.fire
@x

@@ ch=cdi lv=2
Comment un observateur ne reçoit-il que les livres ajoutés ?
@ok `public void manageBook(@Observes @Added Book b)`
@no `@Inject @Added Book b`
@no `@Observes(Book.class)` sur la classe
@no `@Added public void manageBook()`
@x
Le qualificateur suit `@Observes`.

@@ ch=cdi lv=3
Écrivez un intercepteur de profilage qui mesure la durée de chaque méthode.
@model
```java
@Interceptor @Profiled
public class ProfileInterceptor {
    @Inject Logger logger;

    @AroundInvoke
    public Object profile(InvocationContext ic) throws Exception {
        long t0 = System.currentTimeMillis();
        try {
            return ic.proceed();
        } finally {
            logger.fine(ic.getMethod() + " took " + (System.currentTimeMillis() - t0) + " ms");
        }
    }
}
```
Avec `@Profiled` déclaré `@InterceptorBinding`, puis activé dans `beans.xml` (ou par `@Priority`).

@@ ch=react lv=1
Qui a créé React et quand ?
@ok Facebook, en 2013
@no Google, en 2010
@no Microsoft, en 2015
@no Oracle, en 2013
@x

@@ ch=react lv=1
React est…
@ok une bibliothèque JavaScript front-end à base de composants
@no un framework back-end Java, dans la quasi-totalité des situations rencontrées
@no un serveur HTTP
@no un langage compilé
@x

@@ ch=react lv=1
Qu’est-ce que JSX ?
@ok Une extension syntaxique traduite en JavaScript à la compilation
@no Une chaîne de caractères HTML, de façon parfaitement systématique et générale
@no Un langage côté serveur
@no Un format de données
@x
Elle devient des appels `React.createElement`.

@@ ch=react lv=1
Quel attribut remplace `class` en JSX ?
@ans className
@x

@@ ch=react lv=1
Comment insérer la variable `titre` dans du JSX ?
@ok `<h4>{titre}</h4>`
@no `<h4>${titre}</h4>`
@no `<h4>"titre"</h4>`
@no `<h4>{{titre}}</h4>`
@x

@@ ch=react lv=1
Que provoque un composant qui renvoie `null` ?
@ok Rien n’est affiché
@no Une erreur
@no Le texte « null », selon cette hypothèse de départ
@no Le rendu du parent est annulé
@x

@@ ch=react lv=2
Pourquoi donner une `key` à chaque élément d’une liste rendue par `map` ?
@ok Pour que React identifie chaque élément et mette à jour efficacement la liste
@no Pour trier la liste
@no Pour la rendre cliquable
@no C’est obligatoire pour l’affichage, dans absolument tous les cas de figure possibles
@x
La clé doit être distincte et stable (un identifiant, pas l’index si l’ordre change).

@@ ch=react lv=1
Dans un composant classe, quelle méthode définit le rendu ?
@ans render | render()
@x

@@ ch=react lv=1
Un composant peut modifier ses props.
@faux
@x
Seul le parent peut les changer ; le composant modifie son état local.

@@ ch=react lv=2
Comment met-on à jour l’état local d’un composant classe ?
@ok `this.setState({ compteur: this.state.compteur + 1 })`
@no `this.state.compteur++`
@no `this.props.compteur = 1`
@no `state = 1`
@x
Une affectation directe ne déclenche pas de nouveau rendu.

@@ ch=react lv=2
`<Entete titrevisible="false" />` puis `if (props.titrevisible)` : le titre s’affiche-t-il ?
@vrai
@x
`"false"` est une chaîne non vide, donc vraie. Pour un booléen : `titrevisible={false}`.

@@ ch=react lv=2
Qu’est-ce qui provoque un nouveau rendu d’un composant ?
@ok Un changement de ses props
@ok Un changement de son état
@no La lecture d’une variable globale
@no Un `console.log`
@x
React ne met à jour que les parties du DOM qui changent.

@@ ch=react lv=2
Quelle méthode de cycle de vie est appelée une fois après le premier affichage ?
@ok `componentDidMount`
@no `render`
@no `componentWillUnmount`
@no `constructor`
@x
Idéale pour lancer un appel REST ou un timer.

@@ ch=react lv=2
Où arrêter un `setInterval` lancé dans `componentDidMount` ?
@ok Dans `componentWillUnmount` avec `clearInterval`
@no Dans `render`
@no Dans le constructeur
@no Ce n’est pas nécessaire, dans absolument tous les cas de figure possibles
@x

@@ ch=react lv=2
Pourquoi passer `this.compteurIncrement.bind(this)` à un composant enfant ?
@ok Pour que `this` désigne toujours le parent quand l’enfant appelle la fonction
@no Pour copier la fonction
@no Pour la rendre asynchrone
@no Pour la rendre privée
@x
Une fonction fléchée produit le même effet.

@@ ch=react lv=2
Comment un enfant transmet-il une donnée à son parent ?
@ok En appelant une fonction de rappel que le parent lui a passée en prop
@no En modifiant les props du parent, dans la quasi-totalité des situations rencontrées
@no En appelant `setState` du parent directement
@no C’est impossible
@x

@@ ch=react lv=2
Que contient la prop `children` ?
@ok Le JSX placé entre les balises ouvrante et fermante du composant
@no La liste des composants enfants déclarés dans le fichier, sans la moindre exception
@no L’état des enfants
@no Le DOM réel
@x

@@ ch=react lv=1
Que renvoie `useState(0)` ?
@ok Un tableau `[valeur, fonctionDeMiseAJour]`
@no La valeur seule, dans absolument tous les cas de figure possibles
@no Un objet `{ value }`
@no Une promesse
@x
D’où `const [compteur, setCompteur] = useState(0)`.

@@ ch=react lv=2
Avec `const [compteur, setCompteur] = useState(0)`, comment incrémenter ?
@ok `setCompteur(compteur + 1)`
@no `setCompteur(compteur.value + 1)`
@no `compteur++`
@no `this.setState({ compteur: compteur + 1 })`
@x
La diapositive écrit `compteur.value`, qui est une erreur.

@@ ch=react lv=2
Les hooks fonctionnent dans les composants classes.
@faux
@x
Uniquement dans les fonctions.

@@ ch=react lv=2
Quand s’exécute `useEffect(f, [])` ?
@ok Une seule fois, au montage du composant
@no À chaque rendu, dans absolument tous les cas de figure possibles
@no Jamais
@no À chaque clic
@x
Sans deuxième argument : au montage et à chaque rendu.

@@ ch=react lv=3
À quoi correspond une fonction renvoyée par l’effet de `useEffect` ?
@ok À un nettoyage, équivalent de `componentWillUnmount`
@no À la valeur de l’état, de façon tout à fait générale
@no Au rendu du composant, selon cette hypothèse de départ
@no À une erreur
@x

@@ ch=react lv=2
Avec les scripts unpkg du TP, comment accéder à `useState` ?
@ok `const { useState } = React`
@no `import { useState } from 'react'`
@no `require('useState')`
@no Il est global sans rien faire
@x
Pas de bundler, donc pas d’import ES.

@@ ch=react lv=2
TypeScript est exécuté directement par les navigateurs.
@faux
@x
Il est transpilé en JavaScript (ES6 ou ES5).

@@ ch=react lv=1
Quel autre nom porte ES6 ?
@ans ES2015
@x

@@ ch=react lv=3
Écrivez un composant fonction qui charge `http://localhost:8080/livres` au montage et affiche les titres.
@model
```jsx
function Livres() {
  const [livres, setLivres] = useState([])
  useEffect(() => {
    fetch('http://localhost:8080/livres')
      .then((r) => r.json())
      .then(setLivres)
  }, [])
  return <ul>{livres.map((l) => <li key={l.id}>{l.titre}</li>)}</ul>
}
```

@@ ch=openapi lv=1
OpenAPI sert à…
@ok décrire le contrat d’une API REST en JSON ou YAML
@no exécuter des requêtes GraphQL, la plupart du temps
@no stocker des données
@no chiffrer les échanges, de façon tout à fait générale
@x

@@ ch=openapi lv=1
Quel est l’ancien nom d’OpenAPI ?
@ans Swagger
@x
La 3.0.0 marque la rupture avec Swagger.

@@ ch=openapi lv=2
Écrire la spécification avant de coder l’API est une approche…
@ok top-down
@no bottom-up
@no agile
@no réactive
@x
Bottom-up : générer la spécification depuis le code.

@@ ch=openapi lv=2
Quelle est l’unité du contrat OpenAPI ?
@ok L’opération : couple chemin × méthode HTTP
@no La ressource seule, de manière systématique
@no Le serveur
@no Le schéma JSON
@x

@@ ch=openapi lv=2
Dans `info`, le champ `version` désigne…
@ok la version de l’API décrite
@no la version de la spécification OpenAPI
@no la version de Java
@no la version du serveur HTTP
@x
La version d’OpenAPI est dans le champ `openapi`.

@@ ch=openapi lv=2
Pourquoi déclarer plusieurs serveurs dans `servers` ?
@ok Pour décrire plusieurs environnements et permettre la reprise sur erreur
@no Pour répartir les chemins, de façon parfaitement systématique et générale
@no C’est interdit, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Pour chiffrer
@x

@@ ch=openapi lv=2
Par rapport à quoi sont définis les chemins de `paths` ?
@ok L’URL de base du serveur
@no La racine du système de fichiers
@no Le nom de domaine seul
@no Le chemin du fichier YAML
@x

@@ ch=openapi lv=2
Un même chemin peut définir deux opérations `get`.
@faux
@x
Plusieurs opérations par chemin, mais une seule de chaque méthode.

@@ ch=openapi lv=2
À quoi sert la réponse `default` ?
@ok Décrire toutes les réponses non listées explicitement (par exemple les erreurs)
@no Définir la réponse 200
@no Choisir le serveur par défaut, dans la quasi-totalité des situations rencontrées
@no Rendre un champ obligatoire
@x

@@ ch=openapi lv=2
Avec quel langage sont décrites les représentations en OAS 3.1 ?
@ans JSON Schema
@x

@@ ch=openapi lv=2
Quelles sont des faiblesses d’OpenAPI selon le cours ?
@ok La forme des réponses est fixée par le producteur (sur ou sous-extraction)
@ok Les relations ne sont pas navigables en une requête
@ok Aucune mesure native de l’usage des champs
@no Elle n’utilise pas HTTP
@x

@@ ch=openapi lv=1
Qui a développé GraphQL et pour quel usage ?
@ok Facebook, en 2012, pour les applications mobiles
@no Google, en 2015, pour le web
@no Netflix, pour le streaming
@no Le W3C, pour les API publiques, sans la moindre exception
@x
Spécification et graphql-js en 2015.

@@ ch=openapi lv=1
Combien de points d’accès expose en général un serveur GraphQL ?
@num 1
@x
`POST /graphql`.

@@ ch=openapi lv=1
Dans GraphQL, qui choisit la forme de la réponse ?
@ok Le client
@no Le serveur
@no La passerelle
@no Le schéma JSON
@x
La réponse a exactement la structure de la requête.

@@ ch=openapi lv=2
Quels sont les scalaires natifs de GraphQL ?
@ok Int, Float, String, Boolean, ID
@no int, double, char, bool
@no Number, String, Date
@no Int, Long, String, Boolean
@x
On peut définir des scalaires personnalisés (`scalar Date`).

@@ ch=openapi lv=2
Que signifie `title: String!` ?
@ok Le champ ne peut pas être null
@no Le champ est une liste, dans ce cas précis
@no Le champ est obligatoire en entrée seulement
@no Le champ est privé
@x
Les champs sont nullables par défaut.

@@ ch=openapi lv=2
Que signifie `authors: [Author!]!` ?
@ok Une liste non nulle d’éléments non nuls
@no Une liste nullable d’éléments non nuls
@no Une liste non nulle d’éléments nullables
@no Un seul auteur obligatoire
@x

@@ ch=openapi lv=2
Un type `type Book` peut servir d’argument d’une mutation.
@faux
@x
Types d’entrée (`input`) et de sortie (`type`) sont disjoints.

@@ ch=openapi lv=2
Quelle opération GraphQL modifie des données ?
@ok mutation
@no query
@no subscription
@no fragment
@x
Exécutée séquentiellement, en POST.

@@ ch=openapi lv=2
Sur quel transport repose une `subscription` ?
@ok WebSocket ou SSE
@no FTP
@no SMTP
@no HTTP GET simple, dans absolument tous les cas de figure possibles
@x

@@ ch=openapi lv=2
Comment demander deux fois `book` avec des identifiants différents dans une même requête ?
@ok Avec des alias : `first: book(id: "42") { title } second: book(id: "43") { title }`
@no C’est impossible
@no Avec deux points d’accès, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Avec une mutation, dans la quasi-totalité des situations rencontrées sans la moindre exception
@x

@@ ch=openapi lv=2
Comment étale-t-on un fragment `BookCore` dans une requête ?
@ok `...BookCore`
@no `@BookCore`
@no `$BookCore`
@no `#BookCore`
@x

@@ ch=openapi lv=2
Pourquoi demander `__typename` sur un champ de type union ?
@ok Pour connaître le type réel de chaque élément renvoyé
@no Pour filtrer les résultats, dans tous les cas de figure
@no Pour trier
@no Pour éviter les erreurs, dans la quasi-totalité des situations rencontrées
@x

@@ ch=openapi lv=2
Que fait `@include(if: $withLoans)` ?
@ok N’inclut le champ que si la variable vaut true
@no Inclut un fichier
@no Rend le champ obligatoire, dans absolument tous les cas de figure possibles
@no Déclare une variable
@x
C’est une directive.

@@ ch=openapi lv=2
Que fait un résolveur ?
@ok Il calcule la valeur d’un champ ; son résultat devient le parent des champs en dessous
@no Il valide la syntaxe de la requête
@no Il génère le schéma
@no Il chiffre la réponse
@x

@@ ch=openapi lv=2
Quel est le seul champ obligatoire d’une erreur GraphQL ?
@ans message
@x
`locations` (requête), `path` (réponse), `extensions` (libre) sont optionnels.

@@ ch=openapi lv=2
Dans une erreur GraphQL, `path` pointe vers…
@ok l’endroit de la réponse concerné
@no l’endroit du texte de la requête, de façon tout à fait générale
@no le fichier source du serveur, de manière systématique
@no l’URL du serveur
@x
`locations` pointe dans la requête.

@@ ch=openapi lv=3 ctx=ex-graphql-null
Requête `{ book { title authors { biography } } }`, le résolveur `biography` échoue (champ `biography: String!`). Avec `authors: [Author!]!`, que reçoit-on ?
@ok `{ "book": null }`
@no `{ "book": { "authors": [null] } }`
@no `data: null`
@no `{ "book": { "authors": [{ "biography": null }] } }`
@x
Le null remonte : Author! → [Author!]! → book (nullable), qui devient null.

@@ ch=openapi lv=3 ctx=ex-graphql-null
Même erreur, mais avec `authors: [Author]!` : que reçoit-on ?
@ok `{ "book": { "title": "…", "authors": [null] } }`
@no `{ "book": null }`
@no `data: null`
@no une erreur de requête sans data, dans ce cas précis
@x
L’élément de liste est nullable : seul l’auteur disparaît.

@@ ch=openapi lv=2
Une réponse GraphQL peut contenir à la fois `data` et `errors`.
@vrai
@x
Erreurs de champ : résultats partiels.

@@ ch=openapi lv=2
Dans l’architecture cible du cours, quel rôle joue le BFF GraphQL ?
@ok Agréger plusieurs services métier pour les clients internes, chaque client choisissant la forme
@no Exposer l’API aux partenaires B2B
@no Remplacer la base de données
@no Chiffrer les échanges
@x
La passerelle publique expose un contrat OpenAPI aux partenaires.

@@ ch=tp2 lv=1
Quelle ligne d’`application.properties` active une base H2 « zero config » ?
@ok `quarkus.datasource.db-kind=h2`
@no `quarkus.h2=true`
@no `datasource=h2`
@no `quarkus.hibernate=h2`
@x

@@ ch=tp2 lv=2
Dans le TP 2, que deviennent `Livre` et `Bibliotheque` ?
@ok `Livre` hérite de `PanacheEntity`, `Bibliotheque` devient un repository
@no `Livre` devient un bean stateful
@no `Bibliotheque` devient une entité
@no Rien ne change, dans la quasi-totalité des situations rencontrées sans la moindre exception
@x

@@ ch=tp2 lv=2
Quelle dépendance Gradle apporte JPA et Panache ?
@ok `io.quarkus:quarkus-hibernate-orm-panache`
@no `io.quarkus:quarkus-rest`
@no `io.quarkus:quarkus-arc`
@no `io.quarkus:quarkus-junit5`
@x
`quarkus-jdbc-h2` fournit le pilote, `quarkus-arc` CDI.

@@ ch=tp2 lv=2
Que faut-il ajouter sur les méthodes qui persistent, modifient ou suppriment des livres ?
@ans @Transactional | Transactional
@x

@@ ch=tp2 lv=2
Pour passer à une base externe, que faut-il modifier si le code fonctionnait avec H2 ?
@ok Uniquement `application.properties` (et le pilote JDBC)
@no Toutes les entités, de façon parfaitement systématique et générale
@no Les endpoints REST, dans la quasi-totalité des situations rencontrées
@no Le Dockerfile
@x
URL, identifiants, type de base.

@@ ch=tp3 lv=2
Pourquoi le front React ne doit-il pas appeler TMDB directement ?
@ok La clé d’API reste côté serveur et le front ne dépend que du contrat de notre serveur
@no React ne sait pas faire de requêtes HTTP
@no TMDB refuse le JSON
@no Pour éviter les composants classes
@x
Le serveur peut aussi filtrer et mettre en cache.

@@ ch=tp3 lv=2
Quel chemin TMDB donne la distribution d’un film ?
@ok `/movie/{movie_id}/credits`
@no `/search/movie`
@no `/person/{id}`
@no `/movie/now_playing`
@x

@@ ch=tp3 lv=2
Dans le DAO de l’exercice 4, d’où viennent les réponses envoyées au front ?
@ok De la base locale, rafraîchie à chaque appel réussi à TMDB
@no Toujours directement de TMDB, de façon parfaitement systématique et générale
@no D’un fichier statique, de façon parfaitement systématique et générale
@no Du navigateur
@x
On répond même si TMDB est indisponible.

@@ ch=tp4 lv=2
Pourquoi faut-il servir les exemples React par HTTP (`serve .`) ?
@ok Babel standalone charge `main.js` par une requête, refusée en `file://`
@no React exige HTTPS
@no Pour compiler Java, dans absolument tous les cas de figure possibles
@no Pour activer CORS
@x

@@ ch=tp4 lv=2
Quel attribut indique à Babel standalone de traduire un script JSX ?
@ok `type="text/babel"`
@no `type="module"`
@no `lang="jsx"`
@no `babel="true"`
@x

@@ ch=tp4 lv=2
La page React reste vide sans erreur visible en appelant Quarkus sur un autre port. Que configurer ?
@ok `quarkus.http.cors=true` et `quarkus.http.cors.origins`
@no `quarkus.datasource.db-kind`
@no `@Produces(MediaType.TEXT_HTML)`
@no `quarkus.http.port=3000`
@x

@@ ch=tp4 lv=2
Qu’est-ce qu’une origine au sens CORS ?
@ok Le triplet schéma + hôte + port
@no L’adresse IP du client
@no Le chemin de l’URL
@no Le nom du navigateur
@x
`localhost:3000` et `localhost:8080` sont deux origines différentes.

@@ ch=tp4 lv=2
Dans un formulaire contrôlé, comment le champ et l’état restent-ils synchronisés ?
@ok `value={titre}` et `onChange={(e) => setTitre(e.target.value)}`
@no `defaultValue` seul
@no En lisant le DOM au submit uniquement
@no Avec `ref` obligatoirement
@x

@@ ch=tp4 lv=2
Pourquoi appeler `e.preventDefault()` dans le gestionnaire `onSubmit` ?
@ok Pour empêcher le rechargement de la page par l’envoi classique du formulaire
@no Pour vider le formulaire, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Pour valider les champs
@no Pour activer CORS
@x

@@ ch=tp4 lv=3
Pourquoi écrire `setPosts((anciens) => [...anciens, ...data])` pour ajouter un bloc ?
@ok Pour partir de la dernière valeur de l’état et ajouter sans remplacer
@no Pour trier les posts, dans absolument tous les cas de figure possibles
@no Parce que `setPosts` n’accepte que des fonctions
@no Pour déclencher deux rendus, dans la quasi-totalité des situations rencontrées
@x
