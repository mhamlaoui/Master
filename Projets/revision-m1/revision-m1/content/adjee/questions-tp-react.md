@@ ch=tp4 lv=1 src="TP 4"
Dans un composant classe, comment modifier l’état pour que l’affichage se mette à jour ?
@ok `this.setState({ compteur: 1 })`
@no `this.state.compteur = 1`
@no `this.state.compteur++`
@no `this.render()`
@x
Modifier `this.state` directement ne prévient pas React ; `setState` change la valeur ET redemande `render()`.

@@ ch=tp4 lv=2 src="TP 4"
Après un ajout dans `FormulaireAjout`, la liste affichée par `ListeLivres` (composant frère) ne bouge pas. Quelle est la solution prévue par React ?
@ok Garder la liste dans le parent `App`, qui la recharge quand le formulaire appelle une fonction reçue en prop
@no Appeler `componentDidMount()` de `ListeLivres` depuis le formulaire
@no Recharger toute la page avec `window.location.reload()`
@no Mettre la liste dans une variable globale
@x
« Lifting state up » : une donnée partagée vit dans le parent commun ; les données descendent en props, les événements remontent par des fonctions.

@@ ch=tp4 lv=2 src="TP 4"
Pourquoi faut-il `parseInt(this.state.nbExemplaires)` avant d’envoyer le livre à Quarkus ?
@ok La valeur d’un `<input>` est toujours une chaîne, même de type number ; Quarkus refuse "3" pour un `int`
@no Parce que JSON ne connaît pas les nombres
@no Parce que React convertit les nombres en texte dans le state
@no Pour éviter une erreur CORS
@x
Sans conversion, le JSON contient `"nbExemplaires":"3"` (texte) : erreur 500 côté Quarkus.

@@ ch=tp4 lv=2 src="TP 4"
Page React sur `localhost:5173`, API Quarkus sur `localhost:8080`. Le navigateur affiche « blocked by CORS policy ». Qui bloque ?
@ok Le navigateur, car les deux origines diffèrent (port différent) et le serveur ne l’autorise pas
@no Quarkus, qui refuse la requête
@no Vite, qui intercepte les requêtes
@no Le pare-feu de la machine
@x
Quarkus répond normalement (curl le montre) ; c’est le navigateur qui cache la réponse. Correction : `quarkus.http.cors.enabled=true`.

@@ ch=tp4 lv=1 src="TP 4"
Dans un composant fonction, quel code charge les livres une seule fois, au premier affichage ?
@ok `useEffect(() => { charger(); }, [])`
@no `useEffect(() => { charger(); })`
@no Appeler `charger()` directement dans le corps de la fonction
@no `useState(charger())`
@x
Sans le `[]`, l’effet s’exécute après chaque affichage : `setLivres` provoque un affichage, qui relance l’effet… boucle infinie.

@@ ch=tp4 lv=2 src="TP 4"
`onClick={this.chargerBloc()}` dans un composant classe : que se passe-t-il ?
@ok La méthode est appelée à chaque affichage, pas au clic
@no La méthode est appelée au clic, normalement, dans tous les cas de figure
@no Erreur de compilation JSX
@no La méthode n’est jamais appelée, dans tous les cas de figure
@x
Avec les parenthèses, on passe le RÉSULTAT de l’appel ; il faut passer la fonction : `onClick={this.chargerBloc}` (avec `bind`) ou `onClick={() => this.chargerBloc()}`.

@@ ch=tp3 lv=2 src="TP 3"
Pourquoi crée-t-on le `TmdbApi` dans une méthode `@PostConstruct` et pas dans le constructeur ?
@ok Le champ injecté par `@ConfigProperty` (le jeton) n’est rempli qu’après la construction de l’objet
@no Le constructeur d’un bean CDI n’est jamais appelé
@no Pour que l’objet soit recréé à chaque requête
@no Parce que `TmdbApi` doit être créé dans un autre thread
@x
Quarkus construit l’objet, puis injecte les champs, puis appelle `@PostConstruct` : le jeton y est disponible.
