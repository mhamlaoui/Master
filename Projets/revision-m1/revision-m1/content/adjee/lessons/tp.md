## Environnement

> [!enonce] Énoncé du TP 1 — Prise en main
> Mettre en place l’environnement de développement Quarkus (IntelliJ Ultimate avec le plugin Quarkus, JDK LTS 17 ou 21) et réaliser ses premiers services REST : créer un premier projet Quarkus avec l’extension REST.

- IDE **IntelliJ Ultimate** avec le plugin Quarkus (la version Community ne fait pas de JEE ; licence étudiante gratuite avec l’adresse `@etu.unilim.fr`, ou serveur de licences de l’université via le VPN).
- **JDK LTS** (17 ou 21).
- Nouveau projet **Quarkus** avec l’extension **REST**. Lancement en mode développement : `./mvnw quarkus:dev` (rechargement à chaud), application sur `http://localhost:8080`.

## Exercice 1 : HelloWorld

> [!enonce] Énoncé — Exercice 1
> Reprendre l’exemple HelloWorld vu en cours pour vérifier que tout fonctionne dans la configuration d’IntelliJ.

Reprendre le `GreetingResource` du cours (`@Path("/hello")`, `@GET`, `@Produces(MediaType.TEXT_PLAIN)`) pour valider l’installation :

```java
package org.acme;

import jakarta.ws.rs.GET;
import jakarta.ws.rs.Path;
import jakarta.ws.rs.Produces;
import jakarta.ws.rs.core.MediaType;

@Path("/hello")                       // URL : http://localhost:8080/hello
public class GreetingResource {

    @GET                              // répond aux requêtes GET
    @Produces(MediaType.TEXT_PLAIN)   // réponse en texte brut
    public String hello() {
        return "Hello from Quarkus REST";
    }
}
```

Test : `curl http://localhost:8080/hello` (ou le navigateur) doit afficher le message ; modifier la chaîne et recharger la page vérifie le rechargement à chaud.

## Exercice 2 : annuaire et authentification

> [!enonce] Énoncé — Exercice 2
> Réaliser une petite application web d’authentification. D’abord, un service REST sur `/annuaire` permettant :
>
> - d’afficher un formulaire (login, mot de passe) ;
> - de stocker ces couples dans un dictionnaire (`HashMap`) ;
> - d’afficher sous le formulaire la liste des utilisateurs inscrits (sans les mots de passe).
>
> Puis :
>
> - supprimer un utilisateur via un paramètre GET (`/annuaire?suppr=nom`), en réaffichant la page ;
> - charger un utilisateur par défaut au lancement du serveur.
>
> Tester soit par des pages web (méthodes renvoyant des `String`), soit avec le client HTTP d’IntelliJ (*Tools*).
>
> Enfin, protéger l’annuaire par une page d’authentification :
>
> - créer un fichier HTML dans `resources/META-INF/resources` avec deux champs (login, mot de passe) ;
> - traiter la requête POST en vérifiant que l’utilisateur et son mot de passe sont dans l’annuaire ;
> - s’ils sont corrects, donner accès à la page précédente ; sinon renvoyer une page d’erreur.

Service REST sur **`/annuaire`** qui :

1. affiche un **formulaire** (login, mot de passe) ;
2. stocke les couples dans une **`HashMap`** ;
3. affiche la liste des inscrits **sans les mots de passe** ;
4. supprime un utilisateur via un paramètre de la requête GET : **`/annuaire?suppr=nom`** (`@QueryParam("suppr")`) ;
5. charge un **utilisateur par défaut** au démarrage.

```java
@Path("/annuaire")
@ApplicationScoped                       // une seule instance : la map survit entre les requêtes
public class AnnuaireResource {

    private final Map<String, String> users = new ConcurrentHashMap<>();

    void onStart(@Observes StartupEvent ev) {   // utilisateur par défaut au lancement
        users.put("admin", "admin");
    }

    @GET
    @Produces(MediaType.TEXT_HTML)
    public String page(@QueryParam("suppr") String suppr) {
        if (suppr != null) users.remove(suppr);
        return formulaire() + "<ul>" + users.keySet().stream()
                .map(u -> "<li>" + u + "</li>").collect(Collectors.joining()) + "</ul>";
    }

    @POST
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    @Produces(MediaType.TEXT_HTML)
    public String inscrire(@FormParam("login") String login, @FormParam("mdp") String mdp) {
        users.put(login, mdp);
        return page(null);
    }
    // formulaire() renvoie le HTML du formulaire
}
```

Tester avec le navigateur ou, mieux, avec le **client HTTP d’IntelliJ** (Tools → HTTP Client).

**Comment lire cette classe.**

- `@Path("/annuaire")` : toutes les méthodes répondent sous l’URL `/annuaire`. La méthode `@GET` répond quand on **affiche** la page, la méthode `@POST` quand on **envoie** le formulaire.
- `@ApplicationScoped` : sans cette annotation, Quarkus pourrait créer une **nouvelle** instance de la classe pour chaque requête, avec une map vide : les utilisateurs inscrits disparaîtraient d’une requête à l’autre. Avec, une seule instance vit pendant toute l’exécution du serveur.
- `@QueryParam("suppr")` : lit le paramètre `?suppr=…` de l’URL ; il vaut `null` s’il est absent (affichage simple).
- `@FormParam("login")` : lit le champ `name="login"` d’un formulaire HTML envoyé en POST (type `application/x-www-form-urlencoded`, d’où le `@Consumes`).
- `void onStart(@Observes StartupEvent ev)` : Quarkus appelle cette méthode **une fois**, au démarrage du serveur ; on y crée l’utilisateur par défaut.
- `ConcurrentHashMap` plutôt que `HashMap` : plusieurs requêtes peuvent arriver en même temps, sur des threads différents ; cette map supporte les accès simultanés.

**Le formulaire HTML** renvoyé par `formulaire()` :

```java
private String formulaire() {
    return "<h1>Annuaire</h1>"
         + "<form method='post' action='/annuaire'>"          // POST vers /annuaire -> inscrire()
         + "  Login <input name='login'> Mot de passe <input type='password' name='mdp'>"
         + "  <button>Inscrire</button>"
         + "</form>";
}
```

Les attributs `name` des champs (`login`, `mdp`) doivent être **exactement** ceux des `@FormParam`.

**Page de connexion statique.** Quarkus sert tel quel tout fichier placé dans **`src/main/resources/META-INF/resources/`** (dossier affiché `META-INF.resources` dans IntelliJ) : le fichier `authentification.html` y est accessible à l’adresse `http://localhost:8080/authentification.html`.

```html
<!-- src/main/resources/META-INF/resources/authentification.html -->
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><title>Connexion</title></head>
<body>
  <h1>Connexion à l’annuaire</h1>
  <form method="post" action="/annuaire/connexion">   <!-- envoie à la méthode connexion() -->
    <label>Login <input name="login" required></label>
    <label>Mot de passe <input type="password" name="mdp" required></label>
    <button type="submit">Se connecter</button>
  </form>
</body>
</html>
```

**Le traitement de la connexion**, dans `AnnuaireResource` :

```java
@POST
@Path("/connexion")                                   // URL complète : /annuaire/connexion
@Consumes(MediaType.APPLICATION_FORM_URLENCODED)
@Produces(MediaType.TEXT_HTML)
public String connexion(@FormParam("login") String login, @FormParam("mdp") String mdp) {
    String attendu = users.get(login);                // null si le login est inconnu
    if (attendu != null && attendu.equals(mdp)) {     // login connu ET bon mot de passe
        return page(null);                            // accès à l'annuaire
    }
    return "<h1>Erreur</h1><p>Login ou mot de passe incorrect.</p>"
         + "<a href='/authentification.html'>Réessayer</a>";
}
```

On teste d’abord le cas `null` (`attendu != null`) : `users.get(login)` renvoie `null` pour un login inconnu, et `null.equals(mdp)` lèverait une `NullPointerException`.

> [!warn] Ce n’est pas une vraie protection
> L’annuaire reste accessible directement par `GET /annuaire`, sans passer par la connexion : rien ne mémorise qu’un utilisateur s’est authentifié (il faudrait une session ou un jeton), et les mots de passe sont stockés en clair. C’est un exercice sur les formulaires et le POST, pas sur la sécurité.

## Exercice 3 : bibliothèque simplifiée

> [!enonce] Énoncé — Exercice 3 (bibliothèque simplifiée)
> Réaliser un service REST de gestion de bibliothèque, alimenté par des formulaires HTML simples, en privilégiant une approche MVC (tout dans le conteneur web ; les EJB viendront ensuite). Un `Livre` a un titre, un auteur et un nombre d’exemplaires (Java Bean, futur EJB entité). La classe `Bibliotheque` joue le rôle de base de données (`ArrayList` ou `HashMap`) et offre :
>
> ```java
> void addLivre(String titre, String auteur, int nbExemplaires);
> Livre rechercherParTitre(String titre);
> void mettreAJourNbreExemplaires(String titre, int nbExemplaires);
> List<Livre> obtenirListe();
> void supprimerLivre(String titre);
> ```
>
> L’application REST doit permettre de consulter la liste de tous les livres, d’ajouter un livre, de modifier le nombre d’exemplaires d’un livre (et, avec les méthodes ci-dessus, de rechercher et supprimer un livre).

Approche **MVC**, tout dans le conteneur web (les EJB viendront ensuite).

- Classe **`Livre`** en **Java Bean** (titre, auteur, nombre d’exemplaires ; constructeur sans argument, getters/setters), future **entité JPA**.
- Classe **`Bibliotheque`** jouant le rôle de base (une `ArrayList` ou une `HashMap`) :

```java
void addLivre(String titre, String auteur, int nbExemplaires);
Livre rechercherParTitre(String titre);
void mettreAJourNbreExemplaires(String titre, int nbExemplaires);
List<Livre> obtenirListe();
void supprimerLivre(String titre);
```

- Service REST permettant de **consulter** la liste, **ajouter** un livre, **modifier** le nombre d’exemplaires (formulaires HTML simples).

**Les trois classes, et qui fait quoi** (MVC) :

| classe | rôle MVC | ce qu’elle contient |
|---|---|---|
| `Livre` | **modèle** : les données | titre, auteur, nombre d’exemplaires, getters et setters |
| `Bibliotheque` | **modèle / service** : la logique et le stockage | la liste, les cinq méthodes de l’énoncé |
| `BibliothequeResource` | **contrôleur** + **vue** | les endpoints (`@GET`, `@POST`), et le HTML renvoyé |

**`Livre`, un Java Bean** : champs privés, constructeur **sans argument**, un getter et un setter par champ.

```java
public class Livre {
    private String titre;
    private String auteur;
    private int nbExemplaires;

    public Livre() {}                               // constructeur sans argument (convention Java Bean)

    public Livre(String titre, String auteur, int nbExemplaires) {
        this.titre = titre;
        this.auteur = auteur;
        this.nbExemplaires = nbExemplaires;
    }

    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getAuteur() { return auteur; }
    public void setAuteur(String auteur) { this.auteur = auteur; }
    public int getNbExemplaires() { return nbExemplaires; }
    public void setNbExemplaires(int nbExemplaires) { this.nbExemplaires = nbExemplaires; }
}
```

**`Bibliotheque`, le service** : la liste en mémoire et les cinq méthodes demandées.

```java
@ApplicationScoped                                   // une seule bibliothèque pour toute l'application
public class Bibliotheque {

    private final List<Livre> livres = new ArrayList<>();   // perdue au redémarrage (TP 2 : base de données)

    public void addLivre(String titre, String auteur, int nbExemplaires) {
        livres.add(new Livre(titre, auteur, nbExemplaires));
    }

    public Livre rechercherParTitre(String titre) {
        for (Livre l : livres) {
            if (l.getTitre().equalsIgnoreCase(titre)) return l;
        }
        return null;                                 // pas trouvé
    }

    public void mettreAJourNbreExemplaires(String titre, int nbExemplaires) {
        Livre l = rechercherParTitre(titre);
        if (l != null) l.setNbExemplaires(nbExemplaires);
    }

    public List<Livre> obtenirListe() { return livres; }

    public void supprimerLivre(String titre) {
        livres.removeIf(l -> l.getTitre().equalsIgnoreCase(titre));   // supprime ceux qui ont ce titre
    }
}
```

**`BibliothequeResource`, les endpoints** : chaque méthode traite une action, demande le travail à `Bibliotheque`, puis renvoie la page à jour.

```java
@Path("/bibliotheque")
public class BibliothequeResource {

    @Inject
    Bibliotheque bibliotheque;                       // Quarkus fournit l'instance unique (CDI)

    @GET                                             // consulter : GET /bibliotheque
    @Produces(MediaType.TEXT_HTML)
    public String afficher() {
        return page();
    }

    @POST                                            // ajouter : POST /bibliotheque
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    @Produces(MediaType.TEXT_HTML)
    public String ajouter(@FormParam("titre") String titre, @FormParam("auteur") String auteur,
                          @FormParam("nb") int nb) {
        bibliotheque.addLivre(titre, auteur, nb);
        return page();
    }

    @POST                                            // modifier : POST /bibliotheque/exemplaires
    @Path("/exemplaires")
    @Consumes(MediaType.APPLICATION_FORM_URLENCODED)
    @Produces(MediaType.TEXT_HTML)
    public String modifier(@FormParam("titre") String titre, @FormParam("nb") int nb) {
        bibliotheque.mettreAJourNbreExemplaires(titre, nb);
        return page();
    }

    @GET                                             // supprimer : GET /bibliotheque/supprimer?titre=…
    @Path("/supprimer")
    @Produces(MediaType.TEXT_HTML)
    public String supprimer(@QueryParam("titre") String titre) {
        bibliotheque.supprimerLivre(titre);
        return page();
    }

    /* La vue : la liste des livres et les deux formulaires */
    private String page() {
        StringBuilder html = new StringBuilder("<h1>Bibliothèque</h1><ul>");
        for (Livre l : bibliotheque.obtenirListe()) {
            html.append("<li>").append(l.getTitre()).append(" — ").append(l.getAuteur())
                .append(" (").append(l.getNbExemplaires()).append(" ex.) ")
                .append("<a href='/bibliotheque/supprimer?titre=").append(l.getTitre())
                .append("'>supprimer</a></li>");
        }
        html.append("</ul>")
            .append("<h2>Ajouter</h2><form method='post' action='/bibliotheque'>")
            .append("<input name='titre' placeholder='Titre'> <input name='auteur' placeholder='Auteur'> ")
            .append("<input name='nb' type='number' value='1'> <button>Ajouter</button></form>")
            .append("<h2>Modifier le nombre d'exemplaires</h2>")
            .append("<form method='post' action='/bibliotheque/exemplaires'>")
            .append("<input name='titre' placeholder='Titre'> <input name='nb' type='number'> ")
            .append("<button>Modifier</button></form>");
        return html.toString();
    }
}
```

**Le parcours d’un ajout** : le navigateur affiche `GET /bibliotheque` ; on remplit le premier formulaire ; le clic envoie `POST /bibliotheque` avec `titre=…&auteur=…&nb=…` ; Quarkus appelle `ajouter(...)` avec les valeurs des `@FormParam` (convertit `nb` en `int`) ; la méthode ajoute le livre puis renvoie la page à jour.

**`@Inject` plutôt que `new Bibliotheque()`** : si la ressource créait sa propre bibliothèque, elle pourrait en avoir une nouvelle (vide) à chaque requête. Avec `@Inject`, Quarkus fournit **la** bibliothèque unique (`@ApplicationScoped`), partagée par toutes les requêtes. C’est l’injection de dépendances (CDI).

> [!tip] Choix des méthodes HTTP
> Consultation : `GET` ; ajout : `POST` ; modification : `PUT` (un formulaire HTML ne sait envoyer que GET et POST, d’où souvent un POST avec un paramètre d’action) ; suppression : `DELETE`. La `Bibliotheque` doit être **`@ApplicationScoped`** et injectée dans la ressource, pour être partagée et séparer endpoint et métier.

> [!exam] À retenir
> - Contenu statique dans `META-INF/resources`.
> - Paramètres : `@QueryParam` (URL), `@FormParam` (formulaire POST).
> - État partagé : bean `@ApplicationScoped` injecté ; initialisation au démarrage avec `@Observes StartupEvent`.
