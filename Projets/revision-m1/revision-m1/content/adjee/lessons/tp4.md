## Ce que travaille ce TP, et comment lire ce chapitre

On construit la **partie visible** (le *front end*) d’une application web avec **React**, et on la fait dialoguer avec le **back end** Quarkus des TP précédents. L’exercice 1 fait tourner les exemples du cours et les modifie ; l’exercice 2 construit une vraie interface pour la bibliothèque (ajouter, rechercher, lister des livres).

React déroute souvent parce qu’il **ne fonctionne pas comme une page HTML classique** : on ne modifie jamais la page à la main, on modifie des **données**, et React redessine la page tout seul. Ce chapitre commence donc par les six idées indispensables, avant tout code. Tous les programmes ci-dessous ont été **testés** dans un navigateur (l’exercice 1 avec React chargé depuis unpkg, l’exercice 2 avec Vite et TypeScript contre une API qui imite le back end Quarkus).

## Les six idées de React

### 1. Une page = un arbre de composants

Un **composant** est une fonction (ou une classe) qui **renvoie un morceau de page**. On assemble les composants comme des briques : un composant peut en contenir d’autres.

```jsx
function Entete() {
  return <h1>Bibliothèque</h1>;          // ce composant affiche un titre
}

function App() {
  return (
    <div>
      <Entete />                          {/* on UTILISE un composant comme une balise */}
      <p>Bienvenue</p>
    </div>
  );
}
```

Règle : le nom d’un composant commence par une **majuscule** (`Entete`), sinon React le prend pour une balise HTML. Un composant renvoie **un seul** élément racine (d’où le `<div>` qui englobe tout).

### 2. Le JSX : du HTML dans le JavaScript

`<h1>Bibliothèque</h1>` dans le code n’est ni une chaîne ni du HTML : c’est du **JSX**, une syntaxe que l’outil de compilation (Babel, ou Vite) traduit en appels JavaScript. Trois règles suffisent :

| règle | exemple |
|---|---|
| entre **accolades**, on met une expression JavaScript | `<h4>{titre}</h4>`, `<p>{2 + 3}</p>` |
| un attribut calculé n’a **pas** de guillemets | `<input value={this.state.titre} />` |
| quelques attributs changent de nom | `className` au lieu de `class`, `htmlFor` au lieu de `for`, `onClick` au lieu de `onclick` |

Pour afficher une **liste**, on transforme un tableau de données en tableau d’éléments avec `map`, et on donne à chaque élément une **clé** unique :

```jsx
const livres = [{ id: 1, titre: 'Dune' }, { id: 2, titre: 'Fondation' }];
<ul>
  {livres.map((livre) => <li key={livre.id}>{livre.titre}</li>)}
</ul>
```

La `key` permet à React de savoir **quelle** ligne a changé, au lieu de tout redessiner ; sans elle, il affiche un avertissement dans la console.

### 3. Les props : ce que le parent donne à l’enfant

Un composant reçoit des paramètres, les **props**, écrits comme des attributs :

```jsx
function Compteur({ valeur }) {            // on récupère la prop "valeur"
  return <div>Valeur du compteur : {valeur}</div>;
}

<Compteur valeur={3} />                     // affiche « Valeur du compteur : 3 »
```

Un composant **ne modifie jamais ses props** : elles appartiennent au parent. Si le parent change la valeur, l’enfant est redessiné avec la nouvelle.

### 4. Le state : ce que le composant mémorise lui-même

Le **state** (état local) est la mémoire d’un composant : le contenu d’un champ, une liste chargée depuis le serveur, un compteur. Dans un composant **classe** (la forme du cours) :

```jsx
class Compteur extends React.Component {
  constructor(props) {
    super(props);
    this.state = { compteur: 0 };           // valeur de départ, UNIQUEMENT dans le constructeur
  }
  render() {
    return (
      <button onClick={() => this.setState({ compteur: this.state.compteur + 1 })}>
        Cliqué {this.state.compteur} fois
      </button>
    );
  }
}
```

**La règle d’or** : on ne modifie **jamais** `this.state` directement (`this.state.compteur++` ne réaffiche rien). On appelle **`setState`**, qui fait deux choses : il change la valeur, **et** il demande à React de rappeler `render()`.

### 5. Le rendu : la page est une fonction des données

C’est l’idée qui change tout. On ne dit jamais « ajoute une ligne au tableau HTML ». On dit « la liste vaut maintenant ceci » (`setState`), et React **recalcule** ce que `render()` doit afficher, compare avec l’affichage précédent, et ne modifie dans la page que ce qui a changé.

```mermaid
%% Le cycle de React : un événement change le state, React rappelle render() et met la page à jour
flowchart LR
  E["événement<br/>(clic, frappe, réponse du serveur)"] --> S["setState(...)<br/>nouvelle valeur"]
  S --> R["React rappelle render()"]
  R --> D["React compare avec l’affichage<br/>précédent et met la page à jour"]
  D -. "attend le prochain événement" .-> E
  classDef acc fill:#dbeafe,stroke:#2563eb
  class S acc
```

### 6. Les effets : faire quelque chose au bon moment

Charger des données sur le serveur n’est pas de l’affichage : il ne faut pas le faire dans `render()` (qui est rappelée à chaque mise à jour, on ferait une requête en boucle). On le fait dans une méthode du **cycle de vie** :

- **`componentDidMount()`** : appelée **une seule fois**, juste après le premier affichage du composant. C’est là qu’on lance le premier `fetch`.
- **`componentWillUnmount()`** : appelée juste avant que le composant disparaisse (pour arrêter un `setInterval`, par exemple).

Dans un composant **fonction**, le même rôle est joué par le hook `useEffect(() => { … }, [])` (le `[]` final veut dire « une seule fois, au premier affichage »).

### Récapitulatif : classe ou fonction ?

Le cours présente les deux écritures. Elles font exactement la même chose :

| | composant **classe** (cours, TP) | composant **fonction** + hooks |
|---|---|---|
| déclarer l’état | `this.state = { n: 0 }` dans le constructeur | `const [n, setN] = useState(0)` |
| lire l’état | `this.state.n` | `n` |
| modifier l’état | `this.setState({ n: 1 })` | `setN(1)` |
| au premier affichage | `componentDidMount() { … }` | `useEffect(() => { … }, [])` |
| props | `this.props.valeur` | paramètre `{ valeur }` |
| piège | `bind(this)` des méthodes | (aucun `this`) |

> [!warn] Les coquilles des transparents
> Quelques exemples du cours ne fonctionnent pas tels quels : `function AppComposant {` (il manque `()`), `setCompteur(compteur.value + 1)` (`compteur` est un nombre, pas un objet : écrire `compteur + 1`), `ReactDOM.render(…)` (remplacé en React 18 par `ReactDOM.createRoot(…).render(…)`), et l’API `cat-fact.herokuapp.com` n’existe plus (on utilise `jsonplaceholder.typicode.com`).

## Exercice 1 — Prise en main

> [!enonce] Énoncé — Exercice 1 (prise en main)
> Récupérer les trois exemples du cours et les exécuter (Node.js ; le paquet `serve` lance un serveur HTTP : `serve .` dans le répertoire des fichiers). Une fois compris, modifier l’exemple REST pour ajouter un bouton qui récupère un nouveau bloc depuis le service REST et l’affiche à la suite des autres. Ajouter ensuite le composant `Compteur` du cours dans la même page pour comprendre comment les composants s’enchaînent.

### Étape 1 — Faire tourner un exemple sans outil de build

Les exemples du cours chargent React **directement depuis Internet** et laissent **Babel** traduire le JSX **dans le navigateur**. Il suffit de deux fichiers dans un même dossier.

**`index.html`** (le même pour tous les exemples) :

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <title>TP4 React</title>
  <!-- React et ReactDOM, déjà compilés, chargés depuis le CDN unpkg -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <!-- Babel traduit le JSX en JavaScript, directement dans le navigateur -->
  <script src="https://unpkg.com/babel-standalone@6.26.0/babel.js"></script>
</head>
<body>
  <div id="root"></div>                               <!-- React dessine ici -->
  <script type="text/babel" src="main.js"></script>   <!-- text/babel : à faire traduire par Babel -->
</body>
</html>
```

**`main.js`** (le premier exemple du cours) :

```jsx
function AppComposant() {
  return <h4>React c'est cool</h4>;
}

// On accroche le composant racine dans <div id="root">
ReactDOM.createRoot(document.getElementById('root')).render(<AppComposant />);
```

**Lancer** (dans le dossier des deux fichiers) :

```text
npm install -g serve      # une seule fois : installe le petit serveur HTTP
serve .                   # sert le dossier courant, sur http://localhost:3000
```

Puis ouvrir `http://localhost:3000` dans le navigateur.

**Pourquoi un serveur, et pas un double-clic sur `index.html` ?** En ouvrant le fichier directement (adresse `file://…`), le navigateur **interdit** à Babel de télécharger `main.js` par une requête (sécurité des fichiers locaux) : la page reste blanche. Servie par HTTP, elle fonctionne.

> [!tip] La page reste blanche ? Le réflexe F12
> Ouvre les outils de développement (**F12**), onglet **Console** : toute erreur de syntaxe JSX ou de nom de composant y est écrite en rouge, avec la ligne. Onglet **Réseau** (*Network*) : on y voit chaque requête (`main.js`, appels au service REST) et sa réponse.

### Étape 2 — Comprendre les trois exemples

- **L’exemple simple** : un composant fonction qui renvoie du JSX, accroché dans la page.
- **L’exemple « classe »** (compteur) : un composant classe avec `this.state = { compteur: 0 }` ; le bouton appelle `setState`, React rappelle `render()`, le nombre affiché change. Puis le compteur est déplacé dans un composant `Compteur` qui le **reçoit en prop** (`valeur`), et qui reçoit aussi la **fonction** à appeler au clic (`fonctionIncrement`).
- **L’exemple REST** : dans `componentDidMount`, un `fetch` (ou `axios`) récupère des données JSON sur un service web, puis `setState` les range dans l’état ; `render()` les affiche avec `map` et une `key`.

**Ce que fait `fetch`, ligne par ligne :**

```jsx
fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')  // 1. envoie un GET (ne bloque pas la page)
  .then((reponse) => reponse.json())                          // 2. quand la réponse arrive : texte JSON -> objets
  .then((billets) => this.setState({ billets: billets }));    // 3. on range les objets dans le state -> réaffichage
```

`fetch` est **asynchrone** : la ligne suivante du programme s’exécute **avant** que la réponse n’arrive. C’est pourquoi on écrit la suite dans `.then(…)`, qui sera appelée plus tard, quand la réponse sera là. Au premier affichage, la liste est donc vide ; elle se remplit une fraction de seconde après.

### Étape 3 — Le bouton « charger un nouveau bloc »

**Ce qu’on veut** : chaque clic récupère les 5 billets **suivants** et les ajoute **sous** les précédents. Il faut donc mémoriser deux choses dans le state : la liste déjà affichée (`billets`) et le numéro de la **prochaine page** à demander (`page`). Le service `jsonplaceholder` découpe ses 100 billets en pages avec `?_page=1&_limit=5` (billets 1 à 5), `?_page=2&_limit=5` (6 à 10), etc.

```jsx
const URL_BILLETS = 'https://jsonplaceholder.typicode.com/posts';

class Blocs extends React.Component {
  constructor(props) {
    super(props);
    this.state = { billets: [], page: 1 };            // rien de chargé, prochaine page : 1
    this.chargerBloc = this.chargerBloc.bind(this);  // voir l'encadré sur bind plus bas
  }

  componentDidMount() {
    this.chargerBloc();                               // un premier bloc dès l'affichage
  }

  chargerBloc() {
    fetch(`${URL_BILLETS}?_page=${this.state.page}&_limit=5`)
      .then((reponse) => reponse.json())
      .then((nouveaux) => {
        this.setState((avant) => ({
          billets: avant.billets.concat(nouveaux),    // on AJOUTE à la suite, on ne remplace pas
          page: avant.page + 1,                       // la prochaine fois : page suivante
        }));
      });
  }

  render() {
    return (
      <div>
        <button onClick={this.chargerBloc}>Charger un nouveau bloc</button>
        <ul>
          {this.state.billets.map((b) => <li key={b.id}>{b.id}. {b.title}</li>)}
        </ul>
      </div>
    );
  }
}
```

**Les trois détails qui comptent.**

1. **`concat`, pas une affectation** : `billets: nouveaux` **remplacerait** la liste ; `avant.billets.concat(nouveaux)` crée une nouvelle liste = anciens + nouveaux. On ne fait **pas** `this.state.billets.push(…)` : ce serait modifier le state directement, React ne réafficherait rien.
2. **`setState((avant) => …)`** : cette forme reçoit l’état **le plus récent**. Elle est préférable dès que la nouvelle valeur dépend de l’ancienne (ajouter à une liste, incrémenter un compteur).
3. **Le bouton appelle `this.chargerBloc` sans parenthèses** : on donne **la fonction** à React, qui l’appellera au clic. `onClick={this.chargerBloc()}` l’appellerait **tout de suite**, à chaque affichage.

> [!warn] Pourquoi `bind(this)` ?
> Quand React appelle `this.chargerBloc` après un clic, il l’appelle « toute seule », détachée de l’objet : à l’intérieur, `this` vaut `undefined`, et `this.state` provoque l’erreur *Cannot read properties of undefined*. `this.chargerBloc = this.chargerBloc.bind(this)` dans le constructeur crée une version de la méthode **attachée pour toujours** à l’objet. L’autre solution est la flèche, comme dans le cours : `onClick={() => this.chargerBloc()}`.

### Étape 4 — Ajouter le `Compteur` : comment les composants s’enchaînent

On met dans la même page le `Compteur` du cours **et** les `Blocs`, sous un parent commun `AppComposant`. Pour voir les composants **communiquer**, on fait en sorte que le compteur compte aussi les blocs chargés.

```mermaid
%% Qui possède quoi : le parent garde le compteur, les enfants reçoivent des props et remontent des événements
flowchart TD
  A["AppComposant<br/>state : compteur"] -- "props" --> C["Compteur<br/>reçoit valeur et fonctionIncrement"]
  A -- "prop" --> B["Blocs<br/>reçoit onCharge<br/>state : billets, page"]
  C -. "clic" .-> A
  B -. "bloc chargé" .-> A
  classDef acc fill:#dbeafe,stroke:#2563eb
  class A acc
```

```jsx
/* Enfant : n'affiche que ce qu'on lui donne (aucun state) */
function Compteur({ valeur, fonctionIncrement }) {
  return (
    <div>
      <button onClick={() => fonctionIncrement()}>Click Me</button>
      <div>Valeur du compteur : {valeur}</div>
    </div>
  );
}

/* Parent : il possède le compteur et le transmet */
class AppComposant extends React.Component {
  constructor(props) {
    super(props);
    this.state = { compteur: 0 };
    this.compteurIncrement = this.compteurIncrement.bind(this);
  }

  compteurIncrement() {
    this.setState((avant) => ({ compteur: avant.compteur + 1 }));
  }

  render() {
    return (
      <div>
        <h1>TP4 — Exercice 1</h1>
        <Compteur valeur={this.state.compteur} fonctionIncrement={this.compteurIncrement} />
        <Blocs onCharge={this.compteurIncrement} />
      </div>
    );
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(<AppComposant />);
```

Flèches pleines : les **props** que le parent donne (`valeur` et `fonctionIncrement` au `Compteur`, `onCharge` aux `Blocs`). Flèches pointillées : les **appels de fonction** qui remontent vers le parent (un clic sur « Click Me », un bloc chargé).

Et dans `Blocs`, après le `setState` de `chargerBloc`, une ligne de plus : `this.props.onCharge();`.

**Ce qu’il faut comprendre, en suivant un clic sur « Charger un nouveau bloc » :**

1. `Blocs` reçoit la réponse, met à jour **son** state (`billets`, `page`) : sa liste s’allonge.
2. Il appelle `this.props.onCharge()`, c’est-à-dire la méthode `compteurIncrement` **du parent** (le parent la lui a donnée en prop).
3. Le parent fait `setState` : son `compteur` passe à $n + 1$, React rappelle **son** `render()`.
4. Ce `render()` redonne au `Compteur` la prop `valeur = n + 1` : le compteur affiché change.

**Les données descendent par les props, les événements remontent par des fonctions passées en props.** Deux composants « frères » (`Compteur` et `Blocs`) ne se parlent jamais directement : ils passent par leur parent commun, qui possède la donnée partagée.

*Testé* : au chargement, 5 billets et « Valeur du compteur : 1 » ; après un clic sur « Charger » puis un sur « Click Me », 10 billets et « Valeur du compteur : 3 ».

## Exercice 2 — Le front de la bibliothèque

> [!enonce] Énoncé — Exercice 2 (retour à la bibliothèque)
> Réaliser un front end React pour le service REST de la bibliothèque (TP précédents) : après avoir lu le tutoriel React sur les formulaires, construire des composants permettant d’ajouter, de rechercher et de consulter la liste des livres de la base. Si rien ne s’affiche sans message d’erreur, c’est sûrement CORS : l’activer dans `application.properties` du projet Quarkus (`quarkus.http.cors=true` et `quarkus.http.cors.origins=*`).

### Le plan : deux programmes qui se parlent en JSON

```mermaid
%% Deux serveurs : Vite sert l'interface React (port 5173), Quarkus sert les données (port 8080)
flowchart LR
  N["Navigateur<br/>page React"] -- "1. télécharge l’interface" --> V["Vite<br/>localhost:5173"]
  N -- "2. GET / POST /bibliotheque/api/livres<br/>(JSON)" --> Q["Quarkus<br/>localhost:8080"]
  Q -- "3. réponse JSON" --> N
  Q --- H[("base H2")]
  classDef acc fill:#dbeafe,stroke:#2563eb
  class Q acc
```

- **Quarkus** (port 8080) ne renvoie plus de pages HTML : il expose une **API JSON**. C’est le travail côté Java.
- **React** (servi par Vite sur le port 5173) affiche l’interface et appelle cette API avec `fetch`.
- Les deux tournent **en même temps**, dans deux terminaux.

On travaille dans cet ordre : **(1) l’API Quarkus, testée seule**, **(2) CORS**, **(3) le projet React**, **(4) les composants**. Tester l’API avant d’écrire la moindre ligne de React évite de chercher dans le front un bug qui est dans le back.

### Étape 1 — L’API JSON côté Quarkus

On ajoute à la ressource de la bibliothèque deux méthodes qui parlent **JSON** (en plus des pages HTML du TP 1, qui restent utilisables) :

```java
@Path("/bibliotheque")
public class BibliothequeResource {

    @Inject
    Bibliotheque bibliotheque;                       // le repository Panache du TP 2

    /* GET /bibliotheque/api/livres            -> tous les livres
       GET /bibliotheque/api/livres?titre=dune -> ceux dont le titre contient "dune" */
    @GET
    @Path("/api/livres")
    @Produces(MediaType.APPLICATION_JSON)
    public List<Livre> lister(@QueryParam("titre") String titre) {
        List<Livre> tous = bibliotheque.obtenirListe();
        if (titre == null || titre.isBlank()) {
            return tous;                              // pas de filtre
        }
        String cherche = titre.toLowerCase();
        return tous.stream()
                   .filter(l -> l.getTitre().toLowerCase().contains(cherche))
                   .toList();
    }

    /* POST /bibliotheque/api/livres avec {"titre":"…","auteur":"…","nbExemplaires":3} */
    @POST
    @Path("/api/livres")
    @Consumes(MediaType.APPLICATION_JSON)             // le corps reçu est du JSON...
    @Produces(MediaType.APPLICATION_JSON)             // ... et on répond en JSON
    public Response ajouter(Livre livre) {            // Quarkus transforme le JSON en objet Livre
        bibliotheque.addLivre(livre.getTitre(), livre.getAuteur(), livre.getNbExemplaires());
        return Response.status(Response.Status.CREATED).build();   // 201 : créé
    }
}
```

**Ce que fait Quarkus tout seul** : avec `@Produces(APPLICATION_JSON)`, il transforme la `List<Livre>` renvoyée en texte JSON (`[{"id":1,"titre":"Dune",…}]`) ; avec `@Consumes(APPLICATION_JSON)`, il transforme le JSON reçu en objet `Livre`. C’est l’extension `quarkus-rest-jsonb` (déjà dans le `build.gradle` du TP 2) qui fait ces conversions.

**Tester seul, avant React** (Quarkus lancé avec `./gradlew quarkusDev`) :

```text
curl http://localhost:8080/bibliotheque/api/livres
curl -X POST -H "Content-Type: application/json" \
     -d '{"titre":"Dune","auteur":"Herbert","nbExemplaires":2}' \
     http://localhost:8080/bibliotheque/api/livres
curl "http://localhost:8080/bibliotheque/api/livres?titre=dune"
```

Si ces trois commandes donnent le bon résultat, l’API est juste. (Avec le client HTTP d’IntelliJ, on fait la même chose dans un fichier `.http`.)

> [!warn] Les trois pièges côté Java de ce TP
> - **Setters manquants** : pour transformer le JSON en `Livre`, JSON-B crée un `Livre` vide (constructeur sans argument) puis remplit chaque champ **par son setter** (ou directement si le champ est `public`). Sans `setTitre` ni `setAuteur`, ces champs restent `null` en base, **sans erreur**. Il faut un setter pour chaque champ privé.
> - **« Unable to serialize property 'id' »** : `PanacheEntity` déclare déjà un champ **public** `Long id`. Ajouter dans `Livre` un `public long getId()` crée **deux** propriétés `id` de types différents (`Long` et `long`) : JSON-B ne sait pas laquelle choisir. La vraie correction est de **supprimer** ce `getId()` (le champ public `id` suffit et apparaît dans le JSON). Renvoyer à la place une chaîne JSON écrite à la main contourne le problème, mais oblige à le faire partout.
> - **`nbExemplaires` reçu comme texte** : voir l’étape 4, la conversion se fait côté React.

### Étape 2 — CORS : pourquoi le navigateur bloque, et comment l’autoriser

**Le symptôme** : la page React s’affiche, mais la liste reste vide ; dans la console (F12) : *blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present*.

**L’explication.** Une **origine** est le triplet schéma + hôte + port. La page vient de `http://localhost:5173`, l’API est sur `http://localhost:8080` : ce sont **deux origines différentes** (le port suffit). Par sécurité, le navigateur interdit à une page de lire les réponses d’une autre origine, **sauf** si le serveur l’autorise explicitement par un en-tête de réponse `Access-Control-Allow-Origin`. Ce n’est **pas** Quarkus qui refuse : Quarkus répond normalement (on le voit avec `curl`, qui n’applique pas cette règle), c’est le **navigateur** qui cache la réponse à la page.

**La requête préliminaire (*preflight*).** Pour un `POST` avec `Content-Type: application/json`, le navigateur envoie d’abord automatiquement une requête **`OPTIONS`** (« ai-je le droit d’envoyer ce POST ? »). Si le serveur n’y répond pas avec les bons en-têtes, le `POST` n’est **jamais** envoyé.

**La correction** : activer le filtre CORS de Quarkus dans `application.properties`.

```properties
# Quarkus 3 récent : le nom de la propriété a changé
quarkus.http.cors.enabled=true
quarkus.http.cors.origins=http://localhost:5173
```

> [!warn] La ligne de l’énoncé ne marche plus
> L’énoncé donne `quarkus.http.cors=true` : cette propriété a été **dépréciée** (Quarkus 3.19) au profit de **`quarkus.http.cors.enabled=true`**, et n’est plus reconnue dans les versions récentes. C’est pour cela que la ligne de l’énoncé ne changeait rien. Pour `origins`, on peut mettre `*` en développement (toutes les origines), mais en production on liste l’adresse exacte du front.

Écrire soi-même un filtre JAX-RS (`@Provider` qui implémente `ContainerRequestFilter` et `ContainerResponseFilter`, répond aux `OPTIONS` et ajoute les en-têtes `Access-Control-Allow-*`) fonctionne aussi : c’est exactement ce que fait le filtre intégré, activé par la propriété ci-dessus. La propriété est plus simple et moins risquée.

### Étape 3 — Créer le projet React

`create-react-app`, cité dans le cours, n’est plus maintenu : on utilise **Vite**, qui crée un projet prêt à l’emploi. Dans un **autre** dossier que le projet Quarkus (par exemple `frontend/` à côté) :

```text
npm create vite@latest frontend -- --template react-ts   # projet React + TypeScript
cd frontend
npm install                                              # télécharge React et les outils
npm run dev                                              # serveur de dev sur http://localhost:5173
```

**Ce que contient le projet** et ce qu’on modifie :

| fichier | rôle | on y touche ? |
|---|---|---|
| `index.html` | la page, avec `<div id="root">` | non |
| `src/main.tsx` | point d’entrée : accroche `<App />` dans `#root` | non |
| `src/App.tsx` | le composant racine | **oui**, on le remplace |
| `src/types.ts` | à créer : le type `Livre` et l’adresse de l’API | **à créer** |
| `src/FormulaireAjout.tsx`, `FormulaireRecherche.tsx`, `ListeLivres.tsx` | nos composants | **à créer** |

Avec Vite, on n’a plus besoin de Babel dans la page ni de `serve` : `npm run dev` compile le JSX/TypeScript, sert la page, et **recharge automatiquement** à chaque sauvegarde.

**TypeScript en une phrase** : c’est du JavaScript où l’on **déclare les types** (`titre: string`, `livres: Livre[]`) ; l’éditeur signale les erreurs (faute de frappe dans un nom de champ, nombre passé à la place d’un texte) **avant** d’exécuter. Les types disparaissent à la compilation.

### Étape 4 — Les composants

**Le découpage, et qui possède quoi.** La question clé en React est : *quel composant garde chaque donnée ?* Règle : une donnée partagée par plusieurs composants est gardée par leur **parent commun le plus proche**.

- La **liste des livres** est affichée par `ListeLivres`, mais elle doit être **rechargée après un ajout** fait dans `FormulaireAjout`. Ces deux composants sont frères : la liste est donc gardée par **`App`**, leur parent.
- Le **contenu des champs** du formulaire ne concerne que le formulaire : il reste dans `FormulaireAjout`.
- La **recherche** (le mot tapé et ses résultats) ne concerne qu’elle-même : elle reste dans `FormulaireRecherche`.

```mermaid
%% Arbre des composants de la bibliothèque : App possède la liste et la fonction de rechargement
flowchart TD
  A["App<br/>state : livres<br/>méthode : chargerLivres()"]
  A -- "prop : onAjout = chargerLivres" --> F["FormulaireAjout<br/>state : titre, auteur, nbExemplaires"]
  A --> R["FormulaireRecherche<br/>state : recherche, resultats"]
  A -- "prop : livres" --> L["ListeLivres<br/>(affichage pur)"]
  R -- "prop : resultats" --> L2["ListeLivres<br/>(réutilisé)"]
  F -. "POST réussi : onAjout()" .-> A
  classDef acc fill:#dbeafe,stroke:#2563eb
  class A acc
```

**`src/types.ts`** — le type partagé et l’adresse de l’API :

```ts
/* Ce que le backend Quarkus renvoie pour un livre (mêmes noms que les champs Java) */
export interface Livre {
  id: number;
  titre: string;
  auteur: string;
  nbExemplaires: number;
}

/* Adresse de l'API REST Quarkus (un seul endroit à modifier si le port change) */
export const API = 'http://localhost:8080/bibliotheque/api/livres';
```

**`src/ListeLivres.tsx`** — un composant d’**affichage pur** : il ne fait aucune requête, il affiche le tableau qu’on lui donne. On peut donc le réutiliser pour la liste complète **et** pour les résultats de recherche.

```tsx
import { Livre } from './types';

export default function ListeLivres({ livres }: { livres: Livre[] }) {
  if (livres.length === 0) return <p>Aucun livre.</p>;
  return (
    <ul>
      {livres.map((livre) => (
        // key : identifiant stable, pour que React sache quelle ligne a changé
        <li key={livre.id}>
          <strong>{livre.titre}</strong> — {livre.auteur} ({livre.nbExemplaires} exemplaire(s))
        </li>
      ))}
    </ul>
  );
}
```

**`src/FormulaireAjout.tsx`** — un **formulaire contrôlé**.

*Le principe du formulaire contrôlé* (c’est le sujet du tutoriel React demandé par l’énoncé) : dans une page HTML classique, c’est le navigateur qui retient ce qu’on tape dans un `<input>`. En React, on veut que ce soit **le state** : ainsi on peut lire, vérifier, vider le champ par programme. Pour cela, chaque `<input>` a deux attributs :

- `value={this.state.titre}` : le champ **affiche** ce qu’il y a dans le state ;
- `onChange={this.handleChange}` : à chaque frappe, on **recopie** la nouvelle valeur dans le state.

Le cycle d’une frappe : l’utilisateur tape « D » → `onChange` → `handleChange` fait `setState({ titre: 'D' })` → React rappelle `render()` → l’input affiche `value="D"`. Sans `onChange`, le champ serait **bloqué** (il afficherait toujours la valeur du state, qui ne change pas).

```tsx
import React from 'react';
import { API } from './types';

/* Ce que le parent (App) donne au formulaire : une fonction à appeler après un ajout réussi */
interface Props {
  onAjout: () => void;
}

/* Ce que le formulaire mémorise : le contenu des trois champs + un message d'erreur.
   nbExemplaires est une chaîne : un <input> renvoie TOUJOURS du texte, même de type number. */
interface State {
  titre: string;
  auteur: string;
  nbExemplaires: string;
  erreur: string;
}

/* Les clés du state qui correspondent à un <input> */
type Champ = 'titre' | 'auteur' | 'nbExemplaires';

export default class FormulaireAjout extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { titre: '', auteur: '', nbExemplaires: '1', erreur: '' };
    // bind : sans cela, "this" vaudrait undefined quand React appelle ces méthodes
    this.handleChange = this.handleChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  /* Appelée à chaque frappe dans n'importe quel champ.
     event.target.name vaut "titre", "auteur" ou "nbExemplaires" (l'attribut name du <input>). */
  handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const champ = event.target.name as Champ;
    const valeur = event.target.value;
    this.setState({ [champ]: valeur } as Pick<State, Champ>);
  }

  /* Appelée quand on valide le formulaire (bouton ou touche Entrée) */
  async handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); // sinon le navigateur recharge la page et on perd tout
    const livre = {
      titre: this.state.titre,
      auteur: this.state.auteur,
      nbExemplaires: parseInt(this.state.nbExemplaires, 10) || 0, // texte -> nombre
    };
    try {
      const reponse = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }, // on annonce du JSON au serveur
        body: JSON.stringify(livre), // objet JS -> texte JSON
      });
      if (!reponse.ok) {
        // 4xx ou 5xx : fetch ne lève PAS d'exception, il faut tester ok soi-même
        this.setState({ erreur: `Erreur du serveur (${reponse.status})` });
        return;
      }
      this.setState({ titre: '', auteur: '', nbExemplaires: '1', erreur: '' }); // on vide le formulaire
      this.props.onAjout(); // on prévient le parent : il rechargera la liste
    } catch {
      this.setState({ erreur: 'Serveur injoignable (Quarkus lancé ? CORS ?)' });
    }
  }

  render() {
    return (
      <form onSubmit={this.handleSubmit}>
        <h2>Ajouter un livre</h2>
        <input name="titre" placeholder="Titre" value={this.state.titre} onChange={this.handleChange} required />
        <input name="auteur" placeholder="Auteur" value={this.state.auteur} onChange={this.handleChange} required />
        <input name="nbExemplaires" type="number" min="0" value={this.state.nbExemplaires} onChange={this.handleChange} />
        <button type="submit">Ajouter</button>
        {this.state.erreur && <p className="erreur">{this.state.erreur}</p>}
      </form>
    );
  }
}
```

**Les points délicats, expliqués.**

- **Un seul `handleChange` pour trois champs.** Chaque `<input>` porte un attribut `name` identique à la clé du state (`name="titre"` ↔ `state.titre`). Dans `handleChange`, `event.target` est l’input qui vient de changer ; `{ [champ]: valeur }` est un objet dont la **clé est calculée** : si `champ` vaut `"auteur"`, c’est `{ auteur: valeur }`. Le `as Pick<State, Champ>` rassure seulement TypeScript sur le fait que la clé est bien l’un des trois champs.
- **`event.preventDefault()`** : par défaut, valider un `<form>` **recharge la page** (comportement HTML d’origine). On l’empêche, sinon React perdrait tout son état.
- **`parseInt(...)`** : la valeur d’un `<input>` est **toujours une chaîne**, même avec `type="number"`. Envoyé tel quel, le JSON contiendrait `"nbExemplaires":"3"` (avec guillemets : du texte), que Quarkus refuse de mettre dans un `int` Java (erreur 500). `parseInt` donne le nombre `3`, et le JSON contient `"nbExemplaires":3`. Le `|| 0` remplace un champ vide (`NaN`) par 0.
- **`async` / `await`** : c’est une autre écriture des `.then(…)`. `await fetch(…)` « attend » la réponse **sans bloquer la page**, et permet d’écrire la suite à la ligne comme un programme ordinaire.
- **`reponse.ok`** : `fetch` ne signale une erreur (le `catch`) que si le serveur est **injoignable** (ou si CORS bloque). Un serveur qui répond 400 ou 500 est une réponse « réussie » pour `fetch` : il faut tester `ok` soi-même.
- **`this.props.onAjout()`** : le formulaire ne sait pas afficher la liste ; il **prévient** son parent, qui, lui, sait la recharger.

**`src/FormulaireRecherche.tsx`** — le mot cherché et les résultats restent ici :

```tsx
import React from 'react';
import { API, Livre } from './types';
import ListeLivres from './ListeLivres';

interface State {
  recherche: string; // ce qui est tapé dans le champ
  resultats: Livre[] | null; // null = pas encore cherché
}

export default class FormulaireRecherche extends React.Component<{}, State> {
  constructor(props: {}) {
    super(props);
    this.state = { recherche: '', resultats: null };
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  async handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // encodeURIComponent : protège les espaces et caractères spéciaux dans l'URL
    const reponse = await fetch(`${API}?titre=${encodeURIComponent(this.state.recherche)}`);
    const livres: Livre[] = await reponse.json(); // texte JSON -> tableau d'objets
    this.setState({ resultats: livres });
  }

  render() {
    return (
      <form onSubmit={this.handleSubmit}>
        <h2>Rechercher par titre</h2>
        <input
          value={this.state.recherche}
          onChange={(e) => this.setState({ recherche: e.target.value })}
          placeholder="Mot du titre"
        />
        <button type="submit">Chercher</button>
        {this.state.resultats !== null && <ListeLivres livres={this.state.resultats} />}
      </form>
    );
  }
}
```

`resultats` vaut `null` tant qu’on n’a rien cherché (on n’affiche rien), et un tableau, éventuellement vide, après une recherche (on affiche « Aucun livre. » s’il est vide). La syntaxe `{condition && <Composant />}` affiche le composant seulement si la condition est vraie.

**`src/App.tsx`** — le parent : il **possède la liste**, la charge au démarrage, et la recharge quand le formulaire le prévient.

```tsx
import React from 'react';
import { API, Livre } from './types';
import FormulaireAjout from './FormulaireAjout';
import FormulaireRecherche from './FormulaireRecherche';
import ListeLivres from './ListeLivres';

interface State {
  livres: Livre[]; // LA liste, gardée par le parent commun
  erreur: string;
}

export default class App extends React.Component<{}, State> {
  constructor(props: {}) {
    super(props);
    this.state = { livres: [], erreur: '' };
    this.chargerLivres = this.chargerLivres.bind(this);
  }

  /* Appelée une seule fois, juste après le premier affichage */
  componentDidMount() {
    this.chargerLivres();
  }

  /* GET de la liste complète ; appelée au démarrage ET après chaque ajout */
  async chargerLivres() {
    try {
      const reponse = await fetch(API);
      const livres: Livre[] = await reponse.json();
      this.setState({ livres, erreur: '' }); // nouveau state -> React réaffiche la liste
    } catch {
      this.setState({ erreur: 'Impossible de joindre le serveur Quarkus (lancé ? CORS ?)' });
    }
  }

  render() {
    return (
      <main>
        <h1>Bibliothèque</h1>
        {this.state.erreur && <p className="erreur">{this.state.erreur}</p>}
        <FormulaireAjout onAjout={this.chargerLivres} />
        <FormulaireRecherche />
        <h2>Tous les livres</h2>
        <ListeLivres livres={this.state.livres} />
      </main>
    );
  }
}
```

### Étape 5 — Ce qui se passe quand on ajoute un livre

```mermaid
%% Chronologie d'un ajout : du clic au réaffichage de la liste
sequenceDiagram
  participant U as Utilisateur
  participant F as FormulaireAjout
  participant A as App
  participant Q as Quarkus
  U->>F: tape « Fondation », « Asimov », 3
  Note right of F: chaque frappe : setState → le champ se met à jour
  U->>F: clic sur « Ajouter »
  F->>Q: POST /api/livres (le livre en JSON)
  Q-->>F: 201 Created
  F->>F: setState : champs vidés
  F->>A: onAjout() (= chargerLivres)
  A->>Q: GET /api/livres
  Q-->>A: la liste en JSON (2 livres)
  A->>A: setState avec la nouvelle liste
  Note right of A: React rappelle render() : la liste affiche le nouveau livre
```

*Testé* (contre une API qui imite Quarkus) : au démarrage la liste affiche « Dune — Herbert » ; après l’ajout, « Fondation — Asimov (3 exemplaire(s)) » apparaît sans recharger la page et le champ titre est vidé ; la recherche « fond » renvoie Fondation.

**Lancer l’ensemble** (deux terminaux) :

```text
# terminal 1, dans le projet Quarkus
./gradlew quarkusDev                 # API sur http://localhost:8080

# terminal 2, dans frontend/
npm run dev                          # interface sur http://localhost:5173
```

### Pourquoi la liste ne se mettait pas à jour après un ajout

C’est le problème le plus fréquent de ce TP. Si `ListeLivres` charge **elle-même** ses livres dans **son** `componentDidMount`, ce chargement n’a lieu **qu’une fois**, au premier affichage. Ajouter un livre dans le formulaire (un composant frère) ne la prévient de rien : elle garde l’ancienne liste.

**La solution propre** est celle de l’étape 4 : **remonter l’état** (*lifting state up*). La liste vit dans le parent `App`, qui sait la recharger ; le formulaire reçoit la fonction de rechargement en prop et l’appelle après un ajout réussi.

> [!tip] L’astuce de la `key` qui change
> Une autre solution consiste à donner à `ListeLivres` une `key` qui change après chaque ajout (`<ListeLivres key={this.state.refreshKey} />`, avec `refreshKey` incrémenté) : quand sa `key` change, React **détruit et recrée** le composant, donc rappelle son `componentDidMount`. Ça marche, mais c’est détourner un mécanisme : tout l’état de la liste est perdu, et on recrée le composant au lieu de lui donner de nouvelles données. Remonter l’état est la façon prévue par React.

### La même application avec des hooks

Pour comparer, voici `App` en composant **fonction**. C’est plus court : pas de constructeur, pas de `bind`, pas de `this`.

```tsx
import { useEffect, useState } from 'react';
import { API, Livre } from './types';
import ListeLivres from './ListeLivres';

export default function AppHooks() {
  const [livres, setLivres] = useState<Livre[]>([]);   // la liste
  const [titre, setTitre] = useState('');               // un state par champ
  const [auteur, setAuteur] = useState('');
  const [nb, setNb] = useState('1');

  async function chargerLivres() {
    const reponse = await fetch(API);
    setLivres(await reponse.json());
  }

  useEffect(() => {
    chargerLivres(); // [] : une seule fois, au premier affichage (= componentDidMount)
  }, []);

  async function ajouter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titre, auteur, nbExemplaires: parseInt(nb, 10) || 0 }),
    });
    setTitre('');
    setAuteur('');
    setNb('1');
    chargerLivres();
  }

  return (
    <main>
      <form onSubmit={ajouter}>
        <input value={titre} onChange={(e) => setTitre(e.target.value)} placeholder="Titre" required />
        <input value={auteur} onChange={(e) => setAuteur(e.target.value)} placeholder="Auteur" required />
        <input type="number" value={nb} onChange={(e) => setNb(e.target.value)} />
        <button type="submit">Ajouter</button>
      </form>
      <ListeLivres livres={livres} />
    </main>
  );
}
```

> [!warn] Le `[]` de `useEffect` est indispensable ici
> Sans le second paramètre, l’effet s’exécute **après chaque affichage**. Or `chargerLivres` fait un `setLivres`, qui provoque un nouvel affichage, qui relance l’effet… : une **boucle infinie** de requêtes. `[]` veut dire « une seule fois, au montage ».

## Diagnostiquer : de l’erreur à la cause

| ce qu’on observe | où regarder | cause probable | correction |
|---|---|---|---|
| page entièrement blanche | console (F12) | erreur JavaScript/JSX, ou page ouverte en `file://` | lire l’erreur rouge ; servir par `serve .` ou `npm run dev` |
| page affichée, liste vide, erreur « CORS policy » | console | origines différentes (5173 ≠ 8080) sans autorisation | `quarkus.http.cors.enabled=true` + `origins` |
| erreur « Failed to fetch » | console, onglet Réseau | Quarkus arrêté, mauvais port ou mauvaise URL | lancer Quarkus, vérifier `API` avec `curl` |
| `POST` en erreur **500** | onglet Réseau (réponse) + log Quarkus | JSON non convertible (nombre envoyé comme texte) ou sérialisation de l’entité | `parseInt` ; supprimer le `getId()` en double |
| livre ajouté avec `titre` et `auteur` à `null` | base / GET | setters manquants dans `Livre` | ajouter `setTitre`, `setAuteur` |
| ajout réussi mais la liste ne bouge pas | — | la liste n’est pas rechargée | remonter l’état dans `App`, appeler `onAjout` |
| *Cannot read properties of undefined (reading 'state')* | console | méthode passée à React sans `bind` | `this.m = this.m.bind(this)` ou flèche |
| requêtes envoyées en boucle | onglet Réseau | `useEffect` sans `[]`, ou `fetch` dans `render()` | `useEffect(…, [])` / `componentDidMount` |
| Quarkus ne démarre pas : *Connection refused* vers H2 | log Quarkus | URL `jdbc:h2:tcp://…` sans serveur H2 lancé | voir TP 2 : mode fichier `jdbc:h2:file:…` |

> [!exam] À retenir
> - React : la page est une **fonction des données**. On change le state avec `setState` (ou le setter d’un hook), React rappelle `render()` et met la page à jour. Jamais de modification directe du state.
> - Props = données du parent (lecture seule) ; state = mémoire propre ; les données **descendent** en props, les événements **remontent** par des fonctions passées en props.
> - Une donnée partagée par deux composants vit dans leur **parent commun** (*lifting state up*).
> - Chargement initial : `componentDidMount` ou `useEffect(…, [])` ; jamais dans `render()`.
> - Formulaire contrôlé : `value` + `onChange` ; `preventDefault()` au submit ; un `<input>` donne toujours du **texte** (`parseInt` avant d’envoyer un nombre).
> - `fetch` est asynchrone ; tester `reponse.ok` ; `JSON.stringify` à l’envoi, `reponse.json()` à la réception, `Content-Type: application/json`.
> - CORS : origine = schéma + hôte + port ; c’est le **navigateur** qui bloque ; `quarkus.http.cors.enabled=true` ; un POST JSON déclenche une requête préliminaire `OPTIONS`.
