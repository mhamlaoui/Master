// TP5 - Exercice 6 : l'application React du TP3, branchee sur l'API GraphQL.
// Toujours aucun appel direct a TMDB : on interroge NOTRE serveur Quarkus (POST /graphql).

async function graphql(query, variables = {}) {
  const response = await fetch("http://localhost:8080/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const { data, errors } = await response.json();
  if (errors) {
    throw new Error(errors.map((e) => e.message).join("\n"));
  }
  return data;
}

// UNE seule requete HTTP pour toute la page.
// - "scenario" : la requete ScenarioTP3 (remplace les 3 appels REST successifs du TP3)
// - "films"    : pour chaque film a l'affiche : affiche, synopsis, duree, genres
// (scenario et films sont des ALIAS : deux fois le champ nowPlaying avec des arguments differents)
const PAGE = `
  query ScenarioTP3 {
    scenario: nowPlaying(first: 1) {
      title
      cast(first: 1) {
        character
        person {
          name
          birthday
          profileUrl(size: W185)
        }
      }
    }
    films: nowPlaying {
      id
      title
      releaseDate
      overview
      runtime
      genres
      posterUrl(size: W185)
    }
    attribution
  }
`;

function Scenario({ film }) {
  if (!film) return null;
  const role = film.cast[0];
  if (!role) return <div className="scenario">« {film.title} » : distribution inconnue</div>;
  return (
    <div className="scenario">
      {role.person.profileUrl && <img src={role.person.profileUrl} alt={role.person.name} />}
      <div>
        <div className="petit">Scénario du TP3 — 1er film à l'affiche, 1re personne de sa distribution</div>
        <h2 style={{ margin: ".2rem 0" }}>{role.person.name}</h2>
        <div>dans « {film.title} » ({role.character})</div>
        <div>Né(e) le <b>{role.person.birthday || "date inconnue"}</b></div>
      </div>
    </div>
  );
}

function CarteFilm({ film }) {
  return (
    <div className="film">
      {film.posterUrl && <img src={film.posterUrl} alt={film.title} />}
      <div>
        <h3>{film.title}</h3>
        <div className="petit">
          {film.releaseDate} · {film.runtime ? `${film.runtime} min` : "durée inconnue"}
        </div>
        <div>{film.genres.map((g) => <span key={g} className="genre">{g}</span>)}</div>
        <p className="synopsis">{film.overview || "Pas de synopsis."}</p>
      </div>
    </div>
  );
}

function App() {
  const [donnees, setDonnees] = React.useState(null);
  const [erreur, setErreur] = React.useState(null);

  React.useEffect(() => {
    graphql(PAGE).then(setDonnees).catch((e) => setErreur(e.message));
  }, []);

  if (erreur) return <p className="erreur">Erreur : {erreur}{"\n"}(le serveur Quarkus TP5 tourne-t-il sur le port 8080 ? clé TMDB renseignée ?)</p>;
  if (!donnees) return <p>Chargement…</p>;

  return (
    <div>
      <h1>À l'affiche cette semaine</h1>
      <Scenario film={donnees.scenario[0]} />
      <div className="grille">
        {donnees.films.map((f) => <CarteFilm key={f.id} film={f} />)}
      </div>
      <footer className="petit">{donnees.attribution}</footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
