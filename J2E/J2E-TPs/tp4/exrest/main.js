// TP4 - Exercice 1 : exemple REST modifie
//  1) un bouton recupere a chaque clic un NOUVEAU bloc de posts depuis le service REST
//     et l'affiche A LA SUITE des precedents
//  2) on ajoute le composant Compteur de l'exemple "exclasse" dans la meme page

const TAILLE_BLOC = 5;

class AppComposant extends React.Component {
  constructor(props) {
    super(props)
    // facts : tous les posts deja recuperes
    // prochain : index du premier post du prochain bloc a charger
    this.state = { facts: [], prochain: 0, chargement: false }
  }

  componentDidMount() {
    this.chargerBloc();   // premier bloc au demarrage
  }

  chargerBloc() {
    this.setState({ chargement: true });
    fetch(`https://jsonplaceholder.typicode.com/posts?_start=${this.state.prochain}&_limit=${TAILLE_BLOC}`)
      .then(res => res.json())
      .then(data => this.setState({
        facts: [...this.state.facts, ...data],          // on AJOUTE a la suite (on ne remplace pas)
        prochain: this.state.prochain + TAILLE_BLOC,
        chargement: false
      }));
  }

  render() {
    return (
      <div>
        <h2>Posts</h2>
        <p>Random JSON from <a href="https://jsonplaceholder.typicode.com/">https://jsonplaceholder.typicode.com/</a> :</p>
        <ul>
          { this.state.facts.map(f => <li key={f.id}>{f.id}. {f.title}</li>) }
        </ul>
        <button onClick={() => this.chargerBloc()} disabled={this.state.chargement}>
          { this.state.chargement ? "Chargement..." : "Charger un nouveau bloc" }
        </button>

        <hr/>
        <h2>Compteur</h2>
        {/* Les composants s'enchainent : AppComposant contient CompteurComposant, qui contient Compteur */}
        <CompteurComposant />
      </div>
    )
  }
}

// --- Composants repris de l'exemple "exclasse" du cours ---
class CompteurComposant extends React.Component {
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
  return (
    <div>Valeur du compteur : {valeur}</div>
  )
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<AppComposant />);
