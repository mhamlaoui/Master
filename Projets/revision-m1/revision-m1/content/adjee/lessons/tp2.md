## Ce que travaille ce TP

> [!enonce] Énoncé du TP 2 — EJB et datasources
> Manipuler JPA et les EJB entités pour rendre **persistantes** les données de l’application de bibliothèque du TP précédent (jusqu’ici, tout était perdu à chaque arrêt ou redémarrage du serveur).

Au TP 1, la `Bibliotheque` gardait les livres dans une `ArrayList` **en mémoire** : à chaque redémarrage de Quarkus (et en mode développement, Quarkus redémarre à chaque modification du code !), la liste repartait vide. On va stocker les livres dans une **base de données**, sans écrire une seule ligne de SQL.

### La chaîne de persistance

```mermaid
%% Du code Java à la base : chaque couche traduit pour la suivante
flowchart LR
  J["Code Java<br/>objets Livre"] --> P["Panache<br/>persist(), listAll(), find()"]
  P --> JPA["JPA / Hibernate<br/>objet ↔ ligne de table, génère le SQL"]
  JPA --> D["Datasource + pilote JDBC<br/>connexion à la base"]
  D --> B[("Base H2<br/>table LIVRE")]
  classDef acc fill:#dbeafe,stroke:#2563eb
  class JPA acc
```

- **JPA** (*Jakarta Persistence API*) est la **spécification** : elle dit comment décrire, avec des annotations, qu’une classe Java correspond à une table (`@Entity`), et quelles opérations on peut faire (enregistrer, chercher, supprimer).
- **Hibernate** est l’**implémentation** de JPA utilisée par Quarkus : c’est lui qui crée les tables et génère les requêtes SQL.
- **Panache** est une surcouche de Quarkus qui rend JPA plus simple : les opérations courantes (`persist`, `listAll`, `find`, `deleteById`…) sont déjà écrites.
- La **datasource** est la connexion à la base, décrite dans `application.properties` ; le **pilote JDBC** (ici celui de H2) parle le protocole de la base.
- **H2** est une base de données écrite en Java, très légère, idéale pour le développement.

## Exercice 1 — La base de données dans Quarkus

> [!enonce] Énoncé — Exercice 1 (base de données dans Quarkus)
> - Lire la documentation Quarkus sur les datasources (quarkus.io/guides/datasource).
> - Transformer `Livre` en entité (`PanacheEntity`) et `Bibliotheque` en *repository*.
> - Dans `application.properties`, utiliser H2 en mode « zéro configuration » : `quarkus.datasource.db-kind=h2`.
> - Dépendances Gradle : `quarkus-rest`, `quarkus-rest-jsonb`, `quarkus-rest-jaxb`, `quarkus-arc`, `quarkus-jdbc-h2`, `quarkus-hibernate-orm-panache` (et `quarkus-junit5`, `rest-assured` pour les tests).
> - Modifier la bibliothèque pour assurer la persistance des livres grâce à l’`EntityManager`.

### Étape 1 — Les dépendances

Dans `build.gradle`, chaque ligne ajoute une brique :

```groovy
dependencies {
    implementation enforcedPlatform("${quarkusPlatformGroupId}:${quarkusPlatformArtifactId}:${quarkusPlatformVersion}")
    implementation 'io.quarkus:quarkus-rest'                    // endpoints REST (@Path, @GET...)
    implementation 'io.quarkus:quarkus-rest-jsonb'              // conversion objets <-> JSON
    implementation 'io.quarkus:quarkus-rest-jaxb'               // conversion objets <-> XML
    implementation 'io.quarkus:quarkus-arc'                     // CDI : @Inject, @ApplicationScoped
    implementation 'io.quarkus:quarkus-jdbc-h2'                 // pilote JDBC de la base H2
    implementation 'io.quarkus:quarkus-hibernate-orm-panache'   // JPA + Hibernate + Panache
    testImplementation 'io.quarkus:quarkus-junit5'              // tests
    testImplementation 'io.rest-assured:rest-assured'           // tests des endpoints HTTP
}
```

La première ligne (`enforcedPlatform`) fixe la **même version** pour toutes les extensions Quarkus : on n’écrit jamais de numéro de version à la main sur les lignes suivantes.

### Étape 2 — La configuration de la base

Dans `src/main/resources/application.properties` :

```properties
quarkus.datasource.db-kind=h2
```

Une seule ligne suffit : c’est le mode **« zéro configuration »**. Sans URL de base, Quarkus démarre lui-même une base H2 **en mémoire** quand on lance en mode développement (`quarkusDev`) ou en test. Rien à installer, et chaque redémarrage repart d’une base vide et propre (pratique pour tester).

Pour **garder** les livres entre deux redémarrages, on donne une URL de base **fichier**, et on demande à Hibernate de créer les tables qui manquent :

```properties
quarkus.datasource.db-kind=h2
quarkus.datasource.jdbc.url=jdbc:h2:file:~/bibliotheque     # fichier ~/bibliotheque.mv.db
quarkus.datasource.username=sa
quarkus.datasource.password=
quarkus.hibernate-orm.database.generation=update           # crée/complète les tables au démarrage
```

| valeur de `database.generation` | effet au démarrage | usage |
|---|---|---|
| `drop-and-create` | supprime et recrée les tables : base **vidée** | développement, tests |
| `update` | crée les tables et colonnes manquantes, **garde les données** | développement avec données conservées |
| `none` | ne touche à rien | production (schéma géré à part) |

### Étape 3 — `Livre` devient une entité

```java
package com.example;

import io.quarkus.hibernate.orm.panache.PanacheEntity;
import jakarta.persistence.Entity;

@Entity                                   // cette classe correspond à une table LIVRE
public class Livre extends PanacheEntity { // PanacheEntity apporte le champ "public Long id" (clé primaire)

    private String titre;                 // -> colonne TITRE
    private String auteur;                // -> colonne AUTEUR
    private int nbExemplaires;            // -> colonne NBEXEMPLAIRES

    public Livre() {}                     // OBLIGATOIRE : JPA et JSON-B créent les objets avec

    public Livre(String titre, String auteur, int nbExemplaires) {
        this.titre = titre;
        this.auteur = auteur;
        this.nbExemplaires = nbExemplaires;
    }

    // un getter ET un setter par champ (JSON-B s'en sert pour lire et remplir l'objet)
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getAuteur() { return auteur; }
    public void setAuteur(String auteur) { this.auteur = auteur; }
    public int getNbExemplaires() { return nbExemplaires; }
    public void setNbExemplaires(int nbExemplaires) { this.nbExemplaires = nbExemplaires; }

    // PAS de getId() : le champ public "id" hérité de PanacheEntity suffit (voir les pièges)
}
```

**Ce que fait chaque élément.**

- `@Entity` : Hibernate associe la classe à une table `LIVRE`, chaque champ à une colonne, chaque objet à une ligne.
- `extends PanacheEntity` : la classe hérite d’un champ `public Long id`, annoté comme **clé primaire générée automatiquement** (1, 2, 3…). On n’a pas à le gérer.
- Le **constructeur sans argument** est exigé par JPA (Hibernate crée un objet vide puis le remplit avec les colonnes lues) et par JSON-B (même principe avec le JSON reçu).

> [!tip] Champs privés ou publics ?
> Le style recommandé par Panache est d’écrire des champs **publics** (`public String titre;`) **sans** getters ni setters : Quarkus génère les accesseurs tout seul. Les deux styles marchent ; ce qui ne marche pas, c’est un **mélange incomplet** (champs privés avec des setters manquants).

### Étape 4 — `Bibliotheque` devient un repository

Un **repository** (dépôt) est la classe qui fait les opérations sur la base pour un type d’entité. En implémentant `PanacheRepository<Livre>`, `Bibliotheque` **hérite** de toutes les opérations courantes : on n’écrit que les cinq méthodes demandées au TP 1, en s’appuyant dessus.

```java
package com.example;

import io.quarkus.hibernate.orm.panache.PanacheRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.transaction.Transactional;
import java.util.List;

@ApplicationScoped                                       // une seule instance, injectable avec @Inject
public class Bibliotheque implements PanacheRepository<Livre> {

    @Transactional                                       // écriture : il faut une transaction
    public void addLivre(String titre, String auteur, int nbExemplaires) {
        persist(new Livre(titre, auteur, nbExemplaires)); // INSERT INTO LIVRE ...
    }

    public Livre rechercherParTitre(String titre) {
        return find("titre", titre).firstResult();       // SELECT ... WHERE titre = ? (le 1er, ou null)
    }

    @Transactional
    public void mettreAJourNbreExemplaires(String titre, int nbExemplaires) {
        Livre livre = rechercherParTitre(titre);
        if (livre != null) {
            livre.setNbExemplaires(nbExemplaires);       // pas d'appel "save" : voir ci-dessous
        }
    }

    public List<Livre> obtenirListe() {
        return listAll();                                // SELECT * FROM LIVRE
    }

    @Transactional
    public void supprimerLivre(String titre) {
        delete("titre", titre);                          // DELETE FROM LIVRE WHERE titre = ?
    }
}
```

**Les deux notions à comprendre.**

1. **`@Transactional`** : toute **modification** de la base (insertion, mise à jour, suppression) doit se faire dans une **transaction**. L’annotation en ouvre une au début de la méthode et la **valide** (*commit*) à la fin ; si une exception survient, tout est **annulé** (*rollback*). Sans elle, `persist` lève une erreur *Transaction is required*. Les lectures n’en ont pas besoin.
2. **La mise à jour automatique** : dans `mettreAJourNbreExemplaires`, on modifie l’objet avec un simple setter, sans rien enregistrer. C’est normal : un objet lu dans la base pendant une transaction est **géré** par Hibernate, qui surveille ses champs ; à la fin de la transaction, il écrit tout seul l’`UPDATE` des champs modifiés.

**Et l’`EntityManager` de l’énoncé ?** C’est l’objet de JPA qui fait réellement les opérations (`em.persist(livre)`, `em.find(Livre.class, id)`, `em.createQuery(...)`). Panache l’utilise en interne : `persist(livre)` appelle `em.persist(livre)`. Sans Panache, on écrirait :

```java
@ApplicationScoped
public class Bibliotheque {
    @Inject
    EntityManager em;                                    // injecté par Quarkus

    @Transactional
    public void addLivre(String titre, String auteur, int nb) {
        em.persist(new Livre(titre, auteur, nb));
    }

    public List<Livre> obtenirListe() {
        return em.createQuery("SELECT l FROM Livre l", Livre.class).getResultList();   // requête JPQL
    }
}
```

### Étape 5 — La ressource REST change à peine

`BibliothequeResource` injecte toujours `Bibliotheque` et appelle les **mêmes méthodes** qu’au TP 1 : c’est l’intérêt d’avoir séparé la ressource (le « guichet ») du service (la logique) dès le TP 1. Seul le stockage a changé derrière.

**Vérifier la persistance** : ajouter un livre, arrêter Quarkus (`q` dans le terminal, ou Ctrl+C), relancer, consulter la liste : le livre est toujours là (avec l’URL `jdbc:h2:file:…`). Le fichier `bibliotheque.mv.db` apparaît dans le répertoire personnel.

## Exercice 2 — Une base de données externe

> [!enonce] Énoncé — Exercice 2 (base externe)
> Lancer une vraie base de données externe (serveur déjà présent, ou Derby / H2 téléchargé), puis configurer `application.properties` pour la contacter (URL, login, mot de passe, driver ; aide sur quarkus.io/guides/hibernate-orm). Si l’exercice précédent fonctionnait, seul `application.properties` doit changer.

**Embarquée ou serveur ?** Jusqu’ici, H2 tournait **à l’intérieur** de Quarkus (base embarquée). Une base **externe** est un programme **séparé**, qui écoute sur un port réseau ; plusieurs applications peuvent s’y connecter.

**Avec H2 en mode serveur.**

1. Télécharger H2 (h2database.com, archive « Platform-Independent »), puis lancer le serveur, dans un terminal qu’on laisse ouvert :

   ```text
   java -cp h2/bin/h2-*.jar org.h2.tools.Server -tcp -tcpAllowOthers -ifNotExists
   ```

   Le serveur écoute sur le port **9092** (`-ifNotExists` l’autorise à créer la base au premier accès).
2. Changer **uniquement** `application.properties` :

   ```properties
   quarkus.datasource.db-kind=h2
   quarkus.datasource.jdbc.url=jdbc:h2:tcp://localhost:9092/~/bibliotheque   # tcp:// = serveur externe
   quarkus.datasource.username=sa
   quarkus.datasource.password=
   quarkus.hibernate-orm.database.generation=update
   ```

> [!warn] « Connection refused: localhost »
> Avec une URL `jdbc:h2:tcp://…`, Quarkus **se connecte** à un serveur H2 : il ne le démarre pas. Si le serveur n’est pas lancé (étape 1), Quarkus échoue au démarrage avec *Connection is broken: Connection refused*. Deux solutions : lancer le serveur H2 avant Quarkus, ou revenir au mode fichier embarqué `jdbc:h2:file:~/…` (qui ne demande aucun serveur, mais n’est plus une base externe).

**Avec PostgreSQL** (si un serveur est installé), on change le type de base, l’URL et le pilote :

```properties
quarkus.datasource.db-kind=postgresql
quarkus.datasource.jdbc.url=jdbc:postgresql://localhost:5432/biblio
quarkus.datasource.username=biblio
quarkus.datasource.password=secret
quarkus.hibernate-orm.database.generation=update
```

et dans `build.gradle`, `quarkus-jdbc-postgresql` à la place de `quarkus-jdbc-h2`.

**Pourquoi le code Java ne change pas.** Le code ne parle qu’à JPA (`persist`, `find`, `listAll`) ; c’est Hibernate qui traduit en SQL **adapté à la base** configurée (on dit le **dialecte**). Changer de base = changer la configuration. C’est exactement ce que dit l’énoncé : « si tout fonctionnait, vous n’avez rien à changer en dehors d’`application.properties` ».

## Les pièges rencontrés

| symptôme | cause | correction |
|---|---|---|
| *Connection refused: localhost* au démarrage | URL `jdbc:h2:tcp://…` sans serveur H2 lancé | lancer le serveur H2, ou passer en `jdbc:h2:file:…` |
| livres ajoutés avec `titre` et `auteur` à `null`, sans erreur | setters `setTitre` / `setAuteur` absents : JSON-B ne peut pas remplir les champs privés | un setter par champ privé (ou champs publics) |
| *Unable to serialize property 'id'* en renvoyant un `Livre` en JSON | un `public long getId()` ajouté à côté du champ `public Long id` de `PanacheEntity` : deux propriétés `id` de types différents | **supprimer** `getId()` (le champ public suffit) |
| *Transaction is required to perform this operation* | `persist` / `delete` hors d’une méthode `@Transactional` | annoter la méthode d’écriture |
| la liste est vide après chaque redémarrage | base H2 en mémoire (aucune URL, mode zéro config) ou `drop-and-create` | URL `jdbc:h2:file:…` et `generation=update` |

> [!exam] À retenir
> - JPA = spécification, Hibernate = implémentation, Panache = simplification ; la datasource se décrit dans `application.properties`.
> - `@Entity` + `extends PanacheEntity` (clé `id` automatique) ; constructeur sans argument obligatoire.
> - `PanacheRepository<Livre>` fournit `persist`, `listAll`, `find`, `delete`… ; `@Transactional` sur toute écriture ; une entité gérée modifiée est enregistrée seule en fin de transaction.
> - `db-kind=h2` seul : base en mémoire (zéro config) ; `jdbc:h2:file:` : fichier embarqué ; `jdbc:h2:tcp:` : serveur externe à lancer soi-même.
> - Changer de base ne change que `application.properties` (et le pilote).
