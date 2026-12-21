@@ id=ex-graphql-null title="Exemple : propagation d’une erreur GraphQL"
Requête : `{ book { title authors { biography } } }`. Le résolveur du champ `biography` (déclaré `biography: String!`, donc non nul) échoue. `book` est nullable. On compare deux déclarations du champ `authors` : `[Author!]!` puis `[Author]!`.
