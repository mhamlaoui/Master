## Ce à quoi t’attendre

Les épreuves de chimie de TRACS ne demandent pas d’expérience en laboratoire. Elles portent sur la **lecture et l’interprétation de données** : une formule, un spectre, une réaction, une fiche de sécurité, à relier à une **substance précise**. La bonne base de données suffit presque toujours.

## Identifier une molécule

| Donnée fournie | Comment la relier à un nom |
|---|---|
| **formule brute** (ex. $C_8H_{10}N_4O_2$) | recherche directe sur **PubChem** → la caféine |
| **masse molaire** | somme des masses atomiques (C ≈ 12, H ≈ 1, N ≈ 14, O ≈ 16) ; restreint les candidats |
| **structure dessinée** | lecture groupe fonctionnel par groupe fonctionnel (ci-dessous) |
| **spectre** (masse, infrarouge) | comparaison à des spectres de référence sur PubChem ou bases publiques |
| **numéro CAS** ou **nom** | identifiant unique → fiche complète sur PubChem |

### Groupes fonctionnels courants

| Motif | Famille |
|---|---|
| `-OH` | alcool |
| `-COOH` | acide carboxylique |
| `-NH2` | amine |
| `-CHO` | aldéhyde |
| cycle à 6 carbones avec liaisons alternées | cycle aromatique (benzène) |

## Vocabulaire minimal

| Terme | Signification |
|---|---|
| **pH** | mesure de l’acidité : < 7 acide, 7 neutre, > 7 basique |
| **mole** | quantité de matière, environ $6{,}02 \times 10^{23}$ entités (nombre d’Avogadro) |
| **masse molaire** | masse d’une mole, en g/mol |
| **réaction exothermique** | qui dégage de la chaleur (endothermique : qui en absorbe) |
| **catalyseur** | accélère une réaction sans être consommé |
| **isotope** | même élément, nombre de neutrons différent |

## Outils en ligne

| Outil | Usage |
|---|---|
| **PubChem** (pubchem.ncbi.nlm.nih.gov) | recherche par nom, formule ou structure ; fiche complète (propriétés, sécurité, synonymes) |
| **ChemSketch** (gratuit) | dessiner ou interpréter une structure |
| **RDKit** (Python) | traiter des molécules par script (notation SMILES) |

> [!exam] À retenir
> Commence toujours par **identifier précisément ce qui est donné** (formule brute, spectre, nom, structure) avant de chercher un outil. Relier l’indice à une substance via la bonne base de données résout l’essentiel ; le flag est alors souvent le nom, une propriété, ou un détail de la fiche.
