## Pourquoi séparation et évaluation ?

Certains problèmes (sac à dos, voyageur de commerce, emplois du temps) n’ont ni glouton correct ni programmation dynamique efficace : ils sont **NP-difficiles**. Pour obtenir quand même la solution **exacte**, on énumère les solutions… mais intelligemment : on découpe l’ensemble des solutions en morceaux, et on **jette d’un coup** les morceaux dont on peut prouver qu’ils ne contiennent rien de mieux que ce qu’on a déjà. C’est la méthode **séparation et évaluation** (*branch and bound*).

## Le contexte

**Séparation et évaluation** (*branch and bound*) : optimisation combinatoire, discrète, programmation linéaire en nombres entiers. L’ensemble $E$ des solutions est **fini mais trop grand** pour être énuméré ; on cherche **une solution optimale exacte** (≠ algorithmes d’approximation).

## Le principe (vision récursive)

On maintient une **solution courante** (la meilleure trouvée), qui s’améliore au cours de l’exécution. Pour un ensemble $E$ de solutions (problème de maximisation) :

1. **évaluation** : trouver **rapidement un majorant** de la valeur des solutions de $E$ ;
2. si **majorant ≤ solution courante** : on **jette** $E$ (élagage) ;
3. sinon on **sépare** $E$ en sous-ensembles $E_1, \dots, E_k$ (généralement disjoints) et on les traite récursivement ;
4. on met à jour la solution courante quand on trouve mieux.

Questions de conception : comment évaluer ? comment séparer ? dans quel ordre explorer ?

## Vision itérative : l’arbre des sous-espaces

| Arbre | Sens |
|---|---|
| nœud | un sous-ensemble de solutions |
| racine | toutes les solutions |
| feuille | une seule solution |
| embranchement | séparation |
| ne rien faire | **élaguer** la branche |
| ordre d’évaluation | ordre de parcours (profondeur, largeur…) |

**On élague** si l’évaluation est ≤ la solution courante, si le sous-ensemble est vide, ou si l’évaluation a permis de trouver une solution de valeur égale au majorant.

- **pire cas** : aussi coûteux que l’énumération exhaustive (c’est la méthode des problèmes **NP-complets**) ; **bons cas** : rapide ;
- on divise l’**espace des solutions**, pas les **données** (≠ diviser pour régner).

## Exemple : le sac à dos

Sac de capacité $W$, $n$ objets disponibles en **quantité illimitée**, de masse $w_i > 0$ et de valeur $v_i \ge 0$. Une solution est un vecteur $t$ ($t_i$ exemplaires de l’objet $i$) **admissible** si $\sum t_i w_i \le W$, de valeur $\sum t_i v_i$ à maximiser. On trie les objets par **ratio $v_i / w_i$ décroissant**.

> [!warn] Le glouton échoue
> $W = 20$ kg, objet 1 : 120 € pour 12 kg (10 €/kg), objet 2 : 80 € pour 10 kg (8 €/kg). Le glouton prend l’objet 1 (120 €) et ne peut plus rien ajouter ; deux objets 2 rapportent **160 €**.

**Séparation** : on fixe successivement $t_1$ (de sa valeur maximale $\lfloor W / w_1 \rfloor$ à 0), puis $t_2$, etc. : chaque niveau de l’arbre fixe un objet.

**Évaluation** : (valeur partielle) + (capacité restante) × (meilleur ratio parmi les objets non encore fixés). On complète avec le **meilleur objet fractionné** : ce n’est pas une vraie solution, mais cela **majore** toutes les solutions du sous-arbre.

> [!ex] $W = 130$ kg
> | $i$ | $v_i$ | $w_i$ | $v_i / w_i$ |
> |---|---|---|---|
> | 1 | 4 | 33 | ≈ 0,121 |
> | 2 | 5 | 49 | ≈ 0,102 |
> | 3 | 6 | 60 | 0,100 |
> | 4 | 2 | 32 | ≈ 0,063 |
>
> **Bornes** : on ne peut pas prendre plus de $\lfloor 130/33 \rfloor = 3$ objets 1, ni plus de 2 objets 2 ou 3, ni plus de 4 objets 4.
>
> 1. **Racine** : rien n’est fixé ; l’évaluation remplit tout le sac au meilleur ratio : $130 \times 0{,}121 \approx 15{,}8$. Aucune solution ne pourra dépasser 15,8.
> 2. **Branche $t_1 = 3$** : 99 kg pour une valeur de 12 ; il reste 31 kg, et le meilleur ratio parmi les objets restants est 0,102 : évaluation $12 + 31 \times 0{,}102 \approx 15{,}2$. On descend : plus aucun autre objet ne rentre dans 31 kg, la feuille vaut **12**. C’est la première solution trouvée, elle devient la **meilleure solution courante**.
> 3. **Branche $t_1 = 2$** : 66 kg, valeur 8 ; évaluation $8 + 64 \times 0{,}102 \approx 14{,}5 > 12$, on explore. Avec $t_2 = 1$ on atteint 115 kg et 13 (nouvelle meilleure solution) ; avec $t_2 = 0$ puis $t_3 = 1$, on atteint **126 kg et 14** : nouvelle meilleure solution.
> 4. **Élagage** : la branche $t_1 = 1$ a pour évaluation $4 + 97 \times 0{,}102 \approx 13{,}9$, et $t_1 = 0$ a $130 \times 0{,}102 \approx 13{,}3$. Toutes deux sont $\le 14$ : elles ne peuvent pas contenir mieux que la solution déjà trouvée, on ne les explore pas.
>
> Optimum : $(2, 0, 1, 0)$, deux objets 1 et un objet 3, valeur **14**.

```mermaid
%% Une partie de l’arbre de séparation-évaluation pour W = 130 (exploration en profondeur)
flowchart TB
  R["racine<br/>évaluation 15,8"] --> A["t₁ = 3 (99 kg, 12)<br/>évaluation 15,2"]
  R --> B["t₁ = 2 (66 kg, 8)<br/>évaluation 14,5"]
  R --> C["t₁ ≤ 1 …"]
  A --> A1["feuille : valeur 12<br/>(solution courante)"]
  B --> B1["t₂ = 0, t₃ = 1<br/>126 kg, valeur 14"]
  C --> C1["évaluation ≤ 14 :<br/>élaguée"]
  classDef ok fill:#fffff7,stroke:#00000f
  classDef ko fill:#fffff8,stroke:#000010
  class B1 ok
  class C1 ko
```

Attention aux **arrondis** : une évaluation de 14,25 permet au mieux 14 (valeurs entières).

## Exemple : le plus proche voisin (kD-tree)

Données : $n$ points $P = \{p_1, \dots, p_n\}$ dans un espace à $k$ dimensions et un point $p$ ; trouver le point de $P$ le plus proche de $p$. Naïf : linéaire.

> [!def] kD-tree
> Partition hiérarchique de l’espace en cellules parallélépipédiques par **bissections successives** suivant les axes. Nœud = cellule, feuille = cellule élémentaire, embranchement = coupe.

```svg Un kD-tree en 2 dimensions : on coupe alternativement selon x puis selon y ; la recherche descend dans la cellule de p, puis ne visite une cellule voisine que si elle est plus proche que le meilleur point trouvé
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 240" width="560">
<rect x="20" y="20" width="300" height="200" class="box"/>
<path d="M170,20 L170,220" class="ln-acc"/><path d="M20,110 L170,110" class="ln" style="stroke:var(--dg-warn);stroke-width:2"/><path d="M170,150 L320,150" class="ln" style="stroke:var(--dg-warn);stroke-width:2"/>
<circle cx="60" cy="60" r="4" class="fill-line"/><circle cx="120" cy="80" r="4" class="fill-line"/><circle cx="90" cy="170" r="4" class="fill-line"/><circle cx="140" cy="190" r="4" class="fill-line"/>
<circle cx="220" cy="60" r="4" class="fill-line"/><circle cx="280" cy="100" r="4" class="fill-line"/><circle cx="210" cy="190" r="4" class="fill-line"/><circle cx="290" cy="200" r="4" class="fill-line"/>
<circle cx="150" cy="140" r="5" class="fill-acc"/><text x="132" y="136" class="small t-acc">p</text>
<circle cx="150" cy="140" r="36" class="ln-ok dash"/>
<path d="M150,140 L140,190" class="ln-ok"/>
<text x="175" y="35" class="small t-acc">coupe x</text><text x="25" y="105" class="small" style="fill:var(--dg-warn)">coupe y</text>
<text x="340" y="60" class="small">1. descendre : p est dans la cellule</text>
<text x="340" y="78" class="small">   en bas à gauche → voisin courant</text>
<text x="340" y="96" class="small">   à distance v (cercle vert)</text>
<text x="340" y="130" class="small">2. remonter : la coupe x est à une</text>
<text x="340" y="148" class="small">   distance 20 &lt; v de p → explorer</text>
<text x="340" y="166" class="small">   aussi l’autre côté ; sinon, élaguer</text>
</svg>
```

**Recherche** :

1. **descendre** jusqu’à la cellule élémentaire contenant $p$ : solution courante (distance $v$) ;
2. **remonter** en explorant (récursivement) la cellule **sœur** seulement si la **distance de $p$ à cette cellule** (sa distance à la droite bissectrice) est **inférieure à $v$**.

Ici : **séparation** = bissection de la cellule ; **évaluation** = distance de $p$ à la cellule = un **minorant** de la distance à n’importe quel point de la cellule (on minimise, l’évaluation est donc un minorant). Exploration en profondeur avec priorité au demi-espace contenant $p$.

Complexité : descente $O(\log n)$ ; remontée $O(n)$ au pire, souvent $O(\log n)$ selon la répartition des points. La **construction** est longue : intéressant quand on cherche le plus proche voisin de **nombreux** points.

## Choix stratégiques

**Précision de l’évaluation** : critère d’évaluation → élagage → efficacité. L’évaluation exacte existe (c’est la solution du problème !) mais est inutilisable : compromis entre précision et temps d’évaluation.

| Parcours | Temps | Mémoire |
|---|---|---|
| en **largeur** | explosion | explosion |
| en **profondeur** | incertain | faible, garantie |
| **meilleure évaluation** d’abord | souvent faible | risque d’explosion |
| **mixte** : en profondeur tant que possible, puis saut au nœud de meilleure évaluation | souvent bon | |

**Approximation** : si une solution sous-optimale suffit (ressources limitées), on élague dès que $e < (1 + \alpha)\,v$ : l’erreur relative est garantie inférieure à $\alpha$.

> [!exam] À retenir
> - Évaluer (majorant rapide), élaguer si ≤ solution courante, séparer sinon.
> - Sac à dos : tri par ratio, majorant par le meilleur objet fractionné ; le glouton échoue (120 contre 160).
> - kD-tree : évaluation = distance à la cellule (minorant), on explore la sœur seulement si elle est plus proche que la solution courante.
> - Pire cas exponentiel ; parcours en profondeur = mémoire faible.
