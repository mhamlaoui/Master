// TP3 - Exercice 3 : application React qui affiche les 4 fonctionnalites.
// IMPORTANT : on n'appelle PAS TMDB directement, on interroge NOTRE serveur Quarkus.
const SERVEUR = "http://localhost:8081/cinema";

function charger(url) {
  return fetch(SERVEUR + url).then(res => {
    if (!res.ok) return res.text().then(t => { throw new Error(t || res.status) });
    return res.json();
  });
}

// ---------- 1) Films a l'affiche ----------
function ListeFilms({ films, filmChoisi, onChoisir }) {
  return (
    <section>
      <h2>1. Films a l'affiche</h2>
      <ul>
        {films.map(f =>
          <li key={f.id} className={filmChoisi && filmChoisi.id === f.id ? "choisi" : ""} onClick={() => onChoisir(f)}>
            {f.affiche && <img src={f.affiche} alt="" />}
            <span>{f.titre}<br/><span className="petit">{f.dateSortie}</span></span>
          </li>
        )}
      </ul>
    </section>
  );
}

// ---------- 2) Distribution d'un film ----------
function Distribution({ film, acteurs, acteurChoisi, onChoisir }) {
  return (
    <section>
      <h2>2. Distribution</h2>
      {film && <p className="petit">de « {film.titre} »</p>}
      <ul>
        {acteurs.map(a =>
          <li key={a.id + "-" + a.personnage} className={acteurChoisi && acteurChoisi.id === a.id ? "choisi" : ""} onClick={() => onChoisir(a)}>
            <span>{a.nom}<br/><span className="petit">{a.personnage}</span></span>
          </li>
        )}
      </ul>
    </section>
  );
}

// ---------- 3) Date de naissance + 4) Photo ----------
function FichePersonne({ personne }) {
  if (!personne) return <section><h2>3. Personne</h2><p>...</p></section>;
  return (
    <section>
      <h2>3. {personne.nom}</h2>
      <p>Date de naissance : <b>{personne.dateNaissance || "inconnue"}</b></p>
      {personne.lieuNaissance && <p className="petit">Ne(e) a {personne.lieuNaissance}</p>}
      <h2>4. Photo</h2>
      {personne.photo ? <img className="photo" src={personne.photo} alt={personne.nom} /> : <p>Pas de photo</p>}
    </section>
  );
}

// ---------- Composant principal ----------
class App extends React.Component {
  constructor(props) {
    super(props);
    this.state = { films: [], film: null, acteurs: [], acteur: null, personne: null, erreur: null };
  }

  componentDidMount() {
    // Au demarrage : films -> on prend le PREMIER -> sa distribution -> la PREMIERE personne
    charger("/films")
      .then(films => {
        this.setState({ films });
        if (films.length > 0) this.choisirFilm(films[0]);
      })
      .catch(e => this.setState({ erreur: e.message }));
  }

  choisirFilm(film) {
    this.setState({ film, acteurs: [], acteur: null, personne: null });
    charger(`/films/${film.id}/distribution`)
      .then(acteurs => {
        this.setState({ acteurs });
        if (acteurs.length > 0) this.choisirActeur(acteurs[0]);
      })
      .catch(e => this.setState({ erreur: e.message }));
  }

  choisirActeur(acteur) {
    this.setState({ acteur, personne: null });
    charger(`/personnes/${acteur.id}`)
      .then(personne => this.setState({ personne }))
      .catch(e => this.setState({ erreur: e.message }));
  }

  render() {
    return (
      <div>
        <h1>Au cinema cette semaine</h1>
        <p className="petit">Par defaut : 1er film, puis 1ere personne de sa distribution. Cliquez pour explorer.</p>
        {this.state.erreur && <p className="erreur">Erreur : {this.state.erreur} (le serveur Quarkus TP3 tourne-t-il sur le port 8081 ?)</p>}
        <div className="colonnes">
          <ListeFilms films={this.state.films} filmChoisi={this.state.film} onChoisir={f => this.choisirFilm(f)} />
          <Distribution film={this.state.film} acteurs={this.state.acteurs} acteurChoisi={this.state.acteur} onChoisir={a => this.choisirActeur(a)} />
          <FichePersonne personne={this.state.personne} />
        </div>
      </div>
    );
  }
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
