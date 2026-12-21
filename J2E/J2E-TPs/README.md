# J2E - TP2, TP3, TP4

Projet IntelliJ unique (Gradle) : ouvrez **ce dossier** dans IntelliJ (`File > Open > D:\Master\J2E\J2E-TPs`).
IntelliJ detecte Gradle et importe les modules `tp2` et `tp3`.
Des configurations de lancement sont deja pretes (menu deroulant en haut a droite).

| Dossier       | Contenu                                   | Lancement                                   | URL |
|---------------|-------------------------------------------|---------------------------------------------|-----|
| `tp2/`        | Bibliotheque persistante (JPA / Panache)  | `H2 server (TP2)` puis `TP2 - quarkusDev`   | http://localhost:8080/bibliotheque |
| `tp3/`        | Service REST Quarkus vers TMDB (+ cache)  | `TP3 - quarkusDev`                          | http://localhost:8081/cinema/films |
| `tp3-react/`  | Front React du TP3 (appelle Quarkus)      | `cd tp3-react` puis `serve .`               | http://localhost:3000 |
| `tp4/`        | Exemples React du cours + ex1 modifie     | `cd tp4` puis `serve .`                     | http://localhost:3000/exrest/ |
| `tp5/`        | GraphQL (SmallRye) + REST du TP3          | `TP5 - quarkusDev` (arreter TP2 : port 8080) | http://localhost:8080/graphiql.html |
| `tp5-react/`  | Front React du TP5 (POST /graphql)        | `cd tp5-react` puis `serve .`               | http://localhost:3000 |

## TP2 - EJB & Datasources
- `Livre` est une `@Entity` (extends `PanacheEntity`), `Bibliotheque` est un repository (`PanacheRepository<Livre>`).
- Ex 1 (H2 zero config) / Ex 2 (H2 externe) : tout se joue dans `tp2/src/main/resources/application.properties`.
- Ex 2 : lancez d'abord le serveur H2 (`tp2/start-h2-server.bat`). Console web : http://localhost:8082
  (JDBC URL `jdbc:h2:tcp://localhost:9092/~/bibliotheque`, user `sa`, mot de passe `sa`).

## TP3 - REST externe (TMDB)
1. Creez un compte TMDB et demandez une cle API (voir sujet, Ex 1).
2. Mettez-la dans `tp3/src/main/resources/application.properties` : `tmdb.api-key=VOTRE_CLE`.
3. Endpoints de NOTRE service :
   - `GET /cinema/films` : films a l'affiche (fr)
   - `GET /cinema/premier-film/distribution` : distribution du 1er film
   - `GET /cinema/premier-film/premiere-personne` : date de naissance de la 1ere personne
   - `GET /cinema/premier-film/premiere-personne/photo` : sa photo
   - et en general : `/cinema/films/{id}/distribution`, `/cinema/personnes/{id}`, `/cinema/personnes/{id}/photo`
4. Ex 4 (DAO) : chaque reponse TMDB est enregistree dans une base H2 locale (`~/tp3-tmdb-cache`)
   et on repond toujours depuis cette base (si TMDB est injoignable, on renvoie la derniere version connue).

## TP4 - React (Ex 1)
- `ex1/`, `exclasse/`, `exrest/` : les 3 exemples du cours.
- `exrest/` est modifie : bouton "Charger un nouveau bloc" (ajoute 5 posts a la suite) + composant `Compteur`.
- Attention a bien mettre le `/` final dans l'URL (`/exrest/`), sinon `main.js` n'est pas trouve.

## TP5 - GraphQL
Tout est explique etape par etape dans `tp5/REPONSES.md` (avec les reponses aux questions).
Cle TMDB : `tp5/tmdb-key.env` -> `TMDB_API_KEY=votre_cle`. Requetes pretes : `tp5/requetes/`.
