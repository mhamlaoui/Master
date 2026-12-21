# Révisions M1 — plateforme de révision

Plateforme de révision et d’entraînement pour le premier semestre du M1 (CRYPTIS, Université de Limoges), construite à partir des cours, TD, TP et annales.

| Code | Matière | Chapitres |
|---|---|---|
| IC | Introduction à la cryptographie | 12 |
| CC | Calculabilité et complexité | 10 |
| APA | Algorithmique avancée | 7 |
| AR | Administration réseau | 9 |
| PR | Protocoles et programmation réseau | 9 |
| PA | Parallélisme | 9 |
| SE | Systèmes embarqués | 10 |
| IA | Intelligence artificielle | 9 |
| ADJEE | Applications distribuées (Jakarta EE) | 14 |

Près de 2 000 questions rédigées (1 959), plus de 450 flashcards et 107 générateurs d’exercices qui fabriquent des calculs à l’infini (RSA, CRT, LFSR, distance d’édition, sous-réseaux, timers, rétropropagation, entropie et gain d’information, k-NN, Naïve Bayes…).

## Fonctionnalités

- **Leçons** par chapitre : définitions, théorèmes, exemples corrigés, pièges, encadré « À retenir », formules (KaTeX) et code coloré.
- **Quiz** configurables : matière, chapitres, niveau, types de questions, questions générées ; correction immédiate et explication.
- **Flashcards** avec répétition espacée (boîtes de Leitner).
- **Examens blancs** chronométrés notés sur 20.
- **Tableau de bord** : maîtrise par matière et par chapitre, questions à revoir, activité quotidienne.
- **Pratique (code)** : exercices de code à trous dans chaque matière (Python, C, bash, Java, YAML…), vérification immédiate des cases et, pour Python, exécution réelle dans le navigateur avec des tests cachés (Pyodide, chargé à la demande depuis cdn.jsdelivr.net).
- **Fiches de synthèse A4** par matière : formulaire + « l’essentiel par chapitre », mise en page d’impression sur deux colonnes.
- **Glossaire** commun (recherche, filtre par matière) et infobulles sur la première apparition de chaque terme dans les leçons.
- **Notes personnelles** dans les leçons : on sélectionne un passage, on l’annote, il reste surligné ; les notes suivent la progression (export, synchronisation).
- **« Explique-moi ce passage »** (page publiée sur claude.ai uniquement) : Claude explique le passage sélectionné, avec questions de relance.
- Explications **pas à pas** pour tous les exercices générés (méthode, étapes numérotées, réponse).
- Thème clair/sombre, utilisable sur mobile.
- Progression sauvegardée dans le navigateur et, avec le serveur Docker, synchronisée sur le serveur (on la retrouve d’un appareil à l’autre).

## Déploiement avec Docker

```bash
docker compose up -d --build
```

La plateforme est alors disponible sur <http://localhost:8080>. La progression est stockée dans le volume `revision-data` (fichier `/data/progress.json`).

Sans Compose :

```bash
docker build -t revision-m1 .
docker run -d -p 8080:8080 -v revision-data:/data --name revision-m1 revision-m1
```

### Variables d’environnement

| Variable | Défaut | Rôle |
|---|---|---|
| `PORT` | `8080` | port d’écoute dans le conteneur |
| `DATA_DIR` | `/data` | dossier de la progression |
| `AUTH_USER` / `AUTH_PASSWORD` | vides | active une authentification HTTP Basic (recommandé si la plateforme est exposée sur Internet) |

`GET /api/health` répond sans authentification (sonde de santé utilisée par le `HEALTHCHECK` de l’image).

Derrière un reverse proxy (Traefik, Nginx, Caddy), l’application fonctionne aussi dans un sous-chemin : elle n’utilise que des chemins relatifs.

## Développement

Prérequis : Node 22 et pnpm (`corepack enable`).

```bash
pnpm install
pnpm dev        # compile le contenu puis lance Vite sur http://localhost:5173
pnpm build      # contenu -> JSON, vérification TypeScript, build de production dans dist/
pnpm start      # sert dist/ et l'API de progression sur http://localhost:8080
```

Vérifier que tous les générateurs produisent des questions cohérentes :

```bash
npx tsx --tsconfig tsconfig.app.json scripts/check-generators.ts
npx tsx scripts/sample-explain.ts      # une explication par générateur + contrôle des formules KaTeX
python3 scripts/check-pratique.py      # exécute la solution de chaque exercice Python avec ses tests
```

## Organisation

```
content/<matière>/          contenu pédagogique (modifiable sans toucher au code)
  meta.yaml                 nom, couleur, enseignant, infos d'examen, liste des chapitres
  lessons/<chapitre>.md     leçon de chaque chapitre
  questions*.md             banque de questions
  flashcards*.md            cartes mémoire
  contexts.md               contextes partagés cités par les questions (ctx=…)
  pratique.md               exercices de code à trous (onglet « Pratique »)
  fiche.md                  formulaire de la fiche de synthèse A4
content/glossaire.md        glossaire commun (terme, alias, matière, chapitre, définition)
content/_diagrams/          schémas Mermaid pré-rendus en SVG (versionnés : le build Docker n'a pas besoin de Mermaid)
scripts/build-content.mjs   compile et valide le contenu -> src/data/content.json
scripts/render-diagrams.mjs pré-rend les blocs ```mermaid des leçons (Mermaid CLI requis)
scripts/diagrams-lib.mjs    rendu des schémas maison (machines à registres, automates, grilles)
src/generators/             générateurs d'exercices (un fichier par matière)
src/pages, src/components   interface React
server/server.mjs           serveur de production sans dépendance (statique + API)
```

### Ajouter des questions

Dans un fichier `content/<matière>/questions*.md` :

```markdown
@@ ch=rsa lv=2 src="Annale 2025"
Que vaut $3^{-1} \bmod 7$ ?
@num 5
@x
$3 \times 5 = 15 \equiv 1 \pmod 7$.

@@ ch=rsa lv=1
Quelle propriété garantit l'unicité de l'inverse modulaire ?
@ok $\gcd(a, n) = 1$
@no $a < n$
@no $n$ premier
@x
L'inverse existe et est unique si et seulement si $a$ et $n$ sont premiers entre eux.
```

Marqueurs : `@ok` / `@no` (QCM, plusieurs bonnes réponses possibles), `@vrai` / `@faux`, `@ans a | b` (réponse texte), `@num 42 | 0x2a` avec `@tol` (réponse numérique), `@model` (question ouverte auto-évaluée), `@x` (explication). Le script de build refuse tout contenu invalide (chapitre inconnu, réponse manquante, doublon).

Une question qui s’appuie sur un schéma, un tableau ou l’énoncé d’un TD cite un **contexte partagé** avec `ctx=…` (`@@ ch=td15 lv=2 ctx=td15-topologie`). Les contextes s’écrivent dans `content/<matière>/contexts.md`, un bloc par contexte :

```text
@@ id=td15-topologie title="TD 1.5 : topologie virtualisée"
Texte Markdown, schéma ```mermaid ou ```svg, tableau…
```

Le contexte s’affiche au-dessus de l’énoncé, repliable, pendant le quiz comme dans la correction. Il ne doit jamais contenir la réponse.

Les flashcards suivent le même principe : `@@ ch=<chapitre>`, recto, `@back`, verso.

### Ajouter un exercice de code à trous

Dans `content/<matière>/pratique.md` (ou directement dans une leçon) :

````markdown
@@ id=pgcd ch=arithmetique title="Algorithme d’Euclide"
Énoncé en Markdown…

```trou-python
def pgcd(a, b):
    while b != 0:
        a, b = b, [[a % b]]
    return a
---test---
assert pgcd(12, 18) == 6
```
````

Chaque `[[réponse ‖ variante]]` devient une case (‖ sépare les réponses acceptées). Les lignes après `---test---` sont des tests cachés, exécutés seulement pour Python. Langages : `trou-python`, `trou-pyfile` (Python à lire, non exécuté), `trou-c`, `trou-bash`, `trou-java`, `trou-yaml`, `trou-tsx`, `trou-dockerfile`, `trou-text`… Un bloc ```` ```exec-python ```` donne une cellule Python libre, modifiable et exécutable. Une liste de listes Python s’écrit `[ [1, 2], [3] ]` (avec une espace) pour ne pas être prise pour une case.

### Ajouter des schémas dans une leçon

Chaque bloc ci-dessous devient une figure légendée, lisible en thème clair et sombre. La première ligne `%% …` (ou le texte après ```svg) sert de légende.

| Bloc | Usage | Exemple de syntaxe |
|---|---|---|
| ```mermaid | organigrammes, diagrammes de séquence | `flowchart TB` / `sequenceDiagram` ; couleurs avec `classDef acc fill:#fffff6,stroke:#00000e` (aussi `ok` : `#fffff7/#00000f`, `ko` : `#fffff8/#000010`) |
| ```regmachine | machines à registres (style TD3) | `debut -> a @ 0,0`, `a: R2- -> b \| 0 -> fin @ 0,1`, `b: R3+ -> a @ 0,2`, `fin @ 1,1` |
| ```automaton | automates, machines de Turing | `state q₀ @ 0,0 initial`, `state q_f @ 1,0 accept`, `q₀ -> q_f : □ → 0, N` |
| ```grid | tableaux de lettres / cases colorées | `head: …`, `side: …`, lignes de cellules, `hl: 0,1`, `ok: …`, `ko: …` |
| ```svg Légende | SVG dessiné à la main | classes `box`, `acc`, `ok`, `ko`, `warn`, `ln`, `ln-acc`, `small`, `mono`… (voir `src/index.css`) |

Après avoir ajouté ou modifié un bloc ```mermaid, lancer `node scripts/render-diagrams.mjs` (le build refuse un schéma non rendu). Les autres blocs sont rendus directement par `build-content.mjs`.
