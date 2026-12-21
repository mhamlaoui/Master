## Les beans entités

**Le problème** : un programme Java manipule des **objets** (un `Livre` avec un titre et un prix), alors qu’une base de données relationnelle stocke des **lignes dans des tables**. Il faut traduire dans les deux sens, ce qui est fastidieux à écrire à la main en SQL.

Un **bean entité** représente un **objet métier persistant** (un livre, un compte bancaire) : il survit à l’arrêt du programme, car ses attributs sont stockés via **JPA** (*Java Persistence API*) dans une base de données, et il est accessible par **plusieurs clients simultanément**.

| Persistance | Qui gère les accès ? |
|---|---|
| **BMP** (*Bean-Managed Persistence*) | le **bean** code lui-même les lectures, écritures et recherches (le développeur écrit le SQL) |
| **CMP** (*Container-Managed Persistence*) | le **conteneur** génère l’essentiel à partir des annotations ; seules les recherches avancées sont codées dans le bean |

## Le mapping objet-relationnel

```svg Le mapping objet-relationnel : chaque attribut de la classe entité correspond à une colonne de la table
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 195" width="680"><rect x="20" y="30" width="200" height="130" rx="6" class="acc"/><text x="120" y="52" text-anchor="middle">@Entity Book</text><path d="M20,62 L220,62" class="ln"/><text x="36" y="86" text-anchor="start" class="small mono">@Id long id</text><text x="36" y="108" text-anchor="start" class="small mono">String author</text><text x="36" y="130" text-anchor="start" class="small mono">String title</text><rect x="420" y="30" width="240" height="130" rx="6" class="ok"/><text x="540" y="52" text-anchor="middle">table BOOK</text><path d="M420,62 L660,62" class="ln"/><text x="436" y="86" text-anchor="start" class="small mono">ID (clé primaire)</text><text x="436" y="108" text-anchor="start" class="small mono">AUTHOR</text><text x="436" y="130" text-anchor="start" class="small mono">TITLE</text><defs><marker id="ah-ad1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-ad2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><path d="M220,82 L418,82" class="ln dash" marker-end="url(#ah-ad1)"/><path d="M220,104 L418,104" class="ln dash" marker-end="url(#ah-ad1)"/><path d="M220,126 L418,126" class="ln dash" marker-end="url(#ah-ad1)"/><text x="320" y="185" text-anchor="middle" class="small">l’EntityManager traduit les objets en lignes (persist) et les requêtes JPQL en SQL</text></svg>
```

| Annotation | Rôle |
|---|---|
| `@Entity` | la classe est une entité, mappée sur la table **du même nom** |
| `@Table(name="…")` | changer le nom de la table |
| `@Column(name="…")` | changer le nom d’une colonne (par défaut, celui de l’attribut) |
| `@Id` | clé primaire |
| `@GeneratedValue(strategy = GenerationType.AUTO)` | clé générée automatiquement |
| `@Access(AccessType.FIELD)` | mapping par les **attributs** |
| `@Access(AccessType.PROPERTY)` | mapping par les **getters** |

> [!warn] Inversion sur la diapositive
> Le cours associe les getters à `FIELD` et les attributs à `PROPERTY` : c’est l’inverse. **FIELD = attributs**, **PROPERTY = getters/setters**.

```java
@Entity
public class Book {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;
    private String author;
    private String title;

    public Book() { }                         // constructeur sans argument obligatoire
    public Book(String author, String title) { this.author = author; this.title = title; }
    // getters et setters...
}
```

## L’EntityManager

Le **gestionnaire d’entités** (`EntityManager`) est l’objet qui fait la traduction objets ↔ base :

- `persist(livre)` enregistre un nouvel objet (un `INSERT`) ;
- `find(Livre.class, 42)` retrouve un objet par sa clé ;
- `remove(livre)` le supprime ;
- pour des recherches plus complexes, on écrit des requêtes **JPQL** (*Java Persistence Query Language*, anciennement EJB-QL) : c’est presque du SQL, mais on y parle de **classes et d’attributs** au lieu de tables et de colonnes (`SELECT b FROM Book b WHERE b.price < 20`).

On l’obtient par **injection** avec `@PersistenceContext(unitName = "…")` (en général dans un bean de session) ; en Java SE, sans serveur, on le crée avec `EntityManagerFactory.createEntityManager()`.

```java
@PersistenceContext(unitName = "NewPersistenceUnit")
EntityManager em;

public int select() {
    Query q = em.createQuery("select OBJECT(b) from Book b where b.author = :auteur");
    q.setParameter("auteur", "Victor Hugo");          // paramètres préfixés par « : »
    List<Book> list = q.getResultList();
    return list.size();
}
```

- `getResultList()` : liste ; `getSingleResult()` : un seul élément, **exception** si le résultat n’est pas unique.
- **Requêtes nommées** : `@NamedQuery(name = "allbooks", query = "select OBJECT(b) from Book b")` sur l’entité, puis `em.createNamedQuery("allbooks")`.
- **`persistence.xml`** définit l’**unité de persistance** : le lien avec la base (driver JDBC, type de base, hôte, port, identifiants). C’est elle que désigne `unitName`.

## Les relations

| Cardinalité | Annotations |
|---|---|
| **1-1** | `@OneToOne` ; côté inverse `@OneToOne(mappedBy = "…")` ; clé étrangère `@JoinColumn` ou table d’association `@JoinTable` |
| **1-N** | `@OneToMany` / `@ManyToOne` |
| **N-N** | `@ManyToMany` |

**Le côté propriétaire et le côté inverse.** En base, une relation est stockée par une **clé étrangère** dans **une seule** des deux tables. Exemple : un `Livre` a un `Auteur` (relation N-1), et la table `LIVRE` contient une colonne `AUTEUR_ID`. Le côté `Livre` est le **propriétaire** (`@ManyToOne` avec éventuellement `@JoinColumn(name="AUTEUR_ID")`) ; côté `Auteur`, la liste des livres est le côté **inverse**, déclaré `@OneToMany(mappedBy = "auteur")`, où `"auteur"` est le nom de l’attribut dans `Livre`. `mappedBy` signifie : « ne crée pas de colonne pour moi, la relation est déjà stockée de l’autre côté ».

## Quarkus Panache

**Panache** simplifie Hibernate dans Quarkus, de deux façons :

| Patron | Mise en œuvre |
|---|---|
| **Active Record** | l’entité hérite de **`PanacheEntity`** (qui fournit l’`id`) ; champs **publics** ; méthodes statiques `Book.list(…)`, `Book.find(…)` |
| **Repository** | entité JPA ordinaire, et une classe `@ApplicationScoped` qui implémente **`PanacheRepository<Book>`** |

```java
@Entity
public class Book extends PanacheEntity {
    public String title;
    public String author;

    public static List<Book> byAuthor(String a) { return list("author", a); }
}
```

Requêtes abrégées :

```java
Book.find("author", "Zola");                          // from Book where author = ?1
Book.find("author = ?1 and available > ?2", "Zola", 0);
Book.find("author = :a", Parameters.with("a", "Zola"));
Book.find("order by title");
Book.list("author", "Zola");                          // find(...).list()
Book.count("available > 0");
Book.delete("available = 0");                         // @Transactional requis
Book.update("available = available + 1 where id = ?1", id);   // renvoie un int
repository.find("isbn", isbn).firstResultOptional();
```

> [!exam] À retenir
> - `@Entity`, `@Id`, `@GeneratedValue`, `@Table`, `@Column` ; FIELD = attributs, PROPERTY = getters.
> - `EntityManager` injecté par `@PersistenceContext` ; `persist`, `createQuery`, `:param`, `getResultList`/`getSingleResult` ; `@NamedQuery` ; `persistence.xml`.
> - Relations `@OneToOne`, `@OneToMany`/`@ManyToOne`, `@ManyToMany`, `mappedBy`.
> - Panache : Active Record (`extends PanacheEntity`) ou Repository (`implements PanacheRepository<T>`).
