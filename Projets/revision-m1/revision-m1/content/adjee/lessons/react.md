## Présentation

**React** est une **bibliothèque JavaScript** de développement **front-end**, créée par **Facebook en 2013**, qui définit des **composants** affichant du HTML et reposant sur un **état**. Elle sert à écrire les **vues** d’une application web.

```jsx
function AppComposant() {
  return <h4>React c'est cool</h4>
}

const root = ReactDOM.createRoot(document.getElementById('root'))   // <div id="root"></div>
root.render(<AppComposant />)
```

`ReactDOM.render(…)` (ancienne écriture des diapositives) est remplacé depuis React 18 par `createRoot(…).render(…)`, utilisé dans les exemples de TP.

## Composants et JSX

Les composants **s’imbriquent** : une page se décompose en `<Entete/>`, `<ListePatient/>`, `<PiedDePage/>`… Un nom de composant commence par une **majuscule**.

**JSX** : extension syntaxique propre à React, ni chaîne de caractères ni JavaScript valide, **traduite en JavaScript à la compilation** (appels à `React.createElement`).

- On insère du JavaScript entre **accolades** : `<h4>{titre}</h4>`.
- JSX est une **expression** : on peut la renvoyer conditionnellement ; renvoyer **`null`** n’affiche rien.
- Attribut calculé : **pas de guillemets** autour des accolades : `<input name={nomchamp} />`.
- Certains attributs sont renommés : **`className`** au lieu de `class`, `htmlFor` au lieu de `for`.
- Listes avec **`map`**, en donnant à chaque élément une **`key`** distincte et stable :

```jsx
function ListePatient() {
  const liste = [{ id: 1, nom: 'John Snow' }, { id: 2, nom: 'Catelyn Stark' }]
  return <ul>{liste.map((p) => <li key={p.id}>{p.nom}</li>)}</ul>
}
```

## Composants classes

```jsx
class Entete extends React.Component {
  render() {                                  // la méthode render définit le rendu
    return <h4>{this.props.titre}</h4>
  }
}
```

## Les props

Les **propriétés** passées comme attributs arrivent dans **un unique paramètre** (`props`), souvent déstructuré :

```jsx
<Entete titre="Infirmerie" titrevisible={true} />

function Entete({ titre, titrevisible }) {
  return titrevisible ? <h4>{titre}</h4> : null
}
```

> [!warn] Chaîne contre booléen
> `titrevisible="false"` passe la **chaîne** `"false"`, qui est vraie en JavaScript : pour un booléen, écrire `titrevisible={false}`.

Les props forment un **état** : si le parent les change, le composant est **re-rendu**. Un composant **ne modifie jamais ses props**.

## L’état local (classes)

Un composant gère aussi ses **propres** données : l’**état local**, initialisé dans le **constructeur** et modifié par **`setState`** (jamais par affectation directe).

```jsx
class AppComposant extends React.Component {
  constructor(props) {
    super(props)
    this.state = { compteur: 0 }
  }
  compteurIncrement() {
    this.setState({ compteur: this.state.compteur + 1 })
  }
  render() {
    return (
      <div>
        <button onClick={() => this.compteurIncrement()}>Click Me</button>
        <Compteur valeur={this.state.compteur} />
      </div>
    )
  }
}

function Compteur({ valeur }) {
  return <div>Valeur du compteur : {valeur}</div>
}
```

Pour passer une méthode à un enfant, il faut lier `this` : `fonctionIncrement={this.compteurIncrement.bind(this)}` (ou une fonction fléchée).

| | props | état local (`state`) |
|---|---|---|
| origine | le **parent** | le composant lui-même |
| modifiable par le composant | **non** | oui, via `setState` |
| effet d’un changement | nouveau rendu | nouveau rendu |

React optimise le rendu en ne mettant à jour **que les parties du DOM qui changent** (DOM virtuel).

## Cycle de vie et appels REST

| Méthode | Appelée |
|---|---|
| `componentDidMount()` | **une fois**, après le premier affichage (lancer un timer, appeler une API) |
| `componentWillUnmount()` | **une fois**, avant la destruction (nettoyer : `clearInterval`…) |
| `render()` | à **chaque** mise à jour |

```jsx
componentDidMount() {
  fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')
    .then((res) => res.json())
    .then((data) => this.setState({ facts: data }))    // ou axios.get(url).then(res => res.data)
}
```

## Remonter une donnée de l’enfant vers le parent

```mermaid
%% Le flux de données React : les props descendent, les rappels remontent
flowchart TB
  P[Parent<br/>state : facts, selecttext] -->|props : facts, onSelect| E[ListFact]
  E -.->|appelle onSelect texte| P
  classDef acc fill:#fffff6,stroke:#00000e
  class P acc
```

Les props descendent ; pour **remonter**, le parent passe une **fonction de rappel** que l’enfant appelle :

```jsx
<ListFact facts={this.state.facts} onSelect={(text) => this.setState({ selecttext: text })} />

function ListFact({ facts, onSelect }) {
  return <ul>{facts.map((f) => <li key={f._id} onClick={() => onSelect(f.text)}>{f.text}</li>)}</ul>
}
```

**`children`** : prop spéciale contenant le JSX placé **entre** les balises ouvrante et fermante du composant ; l’enfant l’affiche avec `{children}`. Affichage conditionnel courant : `{texte && <div>{texte}</div>}`.

## Les hooks

Apparus avec **React 16.8**, ils donnent un état et des effets aux **fonctions** (et ne fonctionnent **que** dans les fonctions, appelés au premier niveau du composant).

```jsx
function AppComposant() {
  const [compteur, setCompteur] = useState(0)          // [valeur, fonction de mise à jour]

  useEffect(() => {
    console.log(`Le compteur vaut ${compteur}`)       // après chaque rendu
  })

  return <button onClick={() => setCompteur(compteur + 1)}>Compteur : {compteur}</button>
}
```

| Écriture | Exécution de l’effet |
|---|---|
| `useEffect(f)` | au montage **et à chaque rendu** |
| `useEffect(f, [])` | **une seule fois**, au montage (appel d’API initial) |
| `useEffect(f, [a, b])` | au montage et quand `a` ou `b` change |
| `f` renvoie une fonction | cette fonction **nettoie** (équivalent de `componentWillUnmount`) |

```jsx
function Facts() {
  const [facts, setFacts] = useState([])
  useEffect(() => {
    fetch('http://localhost:8080/livres').then((r) => r.json()).then(setFacts)
  }, [])
  return <ListFact facts={facts} />
}
```

Avec les scripts unpkg du TP (sans bundler) : `const { useState, useEffect } = React`.

> [!warn] Coquilles des diapositives
> `setCompteur(compteur.value + 1)` : `compteur` est directement la valeur, on écrit `compteur + 1`. `userEffect` s’écrit `useEffect`. Dans une fonction, on n’utilise pas `this.state` : `<ListFact facts={facts} />`. La phrase « seules les classes ont un état local » date d’avant les hooks.

## Créer un projet, TypeScript

Le cours cite `npx create-react-app my-app` (`--template typescript`). Create React App est aujourd’hui **déprécié** ; l’outil courant est **Vite** : `npm create vite@latest my-app -- --template react-ts`.

| | |
|---|---|
| **ES5** | JavaScript « traditionnel », supporté partout |
| **ES6 / ES2015** | classes, fonctions fléchées, `let`/`const`, modules… |
| **TypeScript** | ES6 + **types** (Microsoft), **transpilé** en JavaScript (non exécuté tel quel par les navigateurs) |

```ts
class User {
  firstname: string                         // type après les deux-points
  name = 'singer'                           // type déduit : string
  age: number                               // un seul type numérique
  fullName(): string { return this.firstname + ' ' + this.name }
  memeNomQue(name: string): boolean { return this.name === name }
  isMajeur = () => this.age >= 18           // retour boolean implicite
}
```

> [!exam] À retenir
> - JSX : `{expression}`, `className`, `key` dans les listes, `null` pour ne rien afficher.
> - props (du parent, en lecture seule) contre état (`setState`, `useState`) ; tout changement provoque un nouveau rendu.
> - Cycle de vie : `componentDidMount` / `componentWillUnmount` ; hooks : `useEffect(f, [])` pour un appel au montage.
> - Remonter une donnée : callback passé en prop. `children` : le contenu entre les balises.
