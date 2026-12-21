## Pourquoi ce TD ?

Le cours a montré qu’un glouton peut être faux (rendu de monnaie avec des pièces 1, 4, 6). Ce TD entraîne à la partie difficile : **rédiger proprement une preuve d’optimalité** (par déformation d’une solution optimale) ou exhiber un **contre-exemple**, sur deux problèmes concrets : faire le moins d’arrêts possible à la pompe, et attribuer des skis à des skieurs.

## La démarche de TD

1. **Formaliser** : données, condition d’existence d’une solution, **forme** d’une solution, contraintes de **validité**, **valeur**, définition d’une solution optimale.
2. **Choix glouton** : une règle locale, appliquée sans retour arrière.
3. **Preuve par déformation** : partir d’une solution optimale quelconque $S^{(0)}$ (elle existe), la modifier le moins possible pour qu’elle coïncide avec le glouton sur un choix de plus, montrer qu’elle reste **valide** et **optimale** ; après $n$ étapes, c’est la solution gloutonne.
4. Ou bien un **contre-exemple** : un seul suffit pour montrer qu’un glouton est faux ; un exemple qui marche ne prouve rien.

> [!tip] Rappel du cours
> Rendu de monnaie avec des pièces 1, 3, 4 et la somme 6 : le glouton prend 4 + 1 + 1 (3 pièces) alors que 3 + 3 (2 pièces) est optimal.

## Problème 1 — Les stations-service

> [!enonce] Énoncé — stations-service
> Étant donné un trajet le long d’une route rectiligne, on veut s’arrêter le moins de fois possible pour faire le plein. On part de la position 0 avec le réservoir plein et on veut atteindre une destination à distance $\Delta$ ; un plein permet de parcourir au plus $\delta$. Il y a $n$ stations aux distances $d_1, \dots, d_n$ du départ.
>
> 1. Formaliser et modéliser le problème (forme d’une solution, validité, valeur, optimum).
> 2. Proposer un algorithme glouton.
> 3. Prouver son optimalité par déformation : transformer pas à pas une solution optimale $S^{(0)}$ en la solution gloutonne sans augmenter le nombre d’arrêts ($S^{(i)} \to S^{(i+1)}$).

Route rectiligne de longueur $\Delta$, autonomie $\delta$, stations aux distances $0 < d_1 < \dots < d_n < \Delta$, plein fait au départ. On veut **le moins d’arrêts possible**.

**Formalisation**
- Existence : $d_1 \le \delta$, $d_{i+1} - d_i \le \delta$ pour tout $i$, et $\Delta - d_n \le \delta$ (pas de « désert » de plus de $\delta$).
- Solution : liste d’indices $S = [s_1, \dots, s_k]$ avec $1 \le s_1 < \dots < s_k \le n$, $d_{s_1} \le \delta$, $d_{s_{i+1}} - d_{s_i} \le \delta$, $\Delta - d_{s_k} \le \delta$.
- Valeur : $|S| = k$, à minimiser.

> [!warn] Indice ou position
> $s_i$ est un **numéro** de station, $d_{s_i}$ sa **position** en km. Comme les $d_i$ sont croissants, $a \le b \iff d_a \le d_b$.

**Choix glouton** : rouler **le plus loin possible** : $s^g_{i+1} = \max\{\, j > s^g_i \mid d_j - d_{s^g_i} \le \delta \,\}$, tant que l’arrivée n’est pas atteignable.

```
fonction GloutonStations(d, n, δ, Δ)
    S ← [] ; pos ← 0 ; j ← 0
    tant que Δ − pos > δ :                    // l'arrivée n'est pas atteignable
        tant que j + 1 ≤ n et d[j+1] − pos ≤ δ :
            j ← j + 1                         // station atteignable la plus loin
        ajouter j à S ; pos ← d[j]            // on fait le plein
    renvoyer S
```

Complexité $\Theta(n)$ : $j$ ne recule jamais.

```svg Exemple Δ = 100, δ = 40 : depuis chaque arrêt, on va jusqu’à la station la plus lointaine de la portée
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 150" width="620"><path d="M40,80 L540,80" class="ln"/><circle cx="40" cy="80" r="8" class="acc"/><text x="40" y="108" text-anchor="middle" class="small">départ</text><circle cx="140" cy="80" r="8" class="box"/><text x="140" y="108" text-anchor="middle" class="small">d₁=20</text><circle cx="215" cy="80" r="8" class="ok"/><text x="215" y="108" text-anchor="middle" class="small">d₂=35</text><circle cx="290" cy="80" r="8" class="box"/><text x="290" y="108" text-anchor="middle" class="small">d₃=50</text><circle cx="390" cy="80" r="8" class="ok"/><text x="390" y="108" text-anchor="middle" class="small">d₄=70</text><circle cx="465" cy="80" r="8" class="box"/><text x="465" y="108" text-anchor="middle" class="small">d₅=85</text><circle cx="540" cy="80" r="8" class="acc"/><text x="540" y="108" text-anchor="middle" class="small">arrivée</text><path d="M40,50 L240,50" class="ln-acc"/><path d="M40,45 L40,55" class="ln-acc"/><path d="M240,45 L240,55" class="ln-acc"/><path d="M215,30 L415,30" class="ln-acc"/><path d="M215,25 L215,35" class="ln-acc"/><path d="M415,25 L415,35" class="ln-acc"/><path d="M390,50 L590,50" class="ln-acc"/><path d="M390,45 L390,55" class="ln-acc"/><path d="M590,45 L590,55" class="ln-acc"/><text x="40" y="140" class="small">portée d’un plein (δ = 40) en bleu ; arrêts gloutons en vert : 35 puis 70 → 2 arrêts</text></svg>
```
 Exemple $\Delta = 100$, $\delta = 40$, $d = (20, 35, 50, 70, 85)$ : depuis 0 on va jusqu’à 35 (station 2), depuis 35 jusqu’à 70 (station 4), puis l’arrivée est à 30 : $S^g = [2, 4]$, **2 arrêts** (contre 3 pour $[1, 3, 5]$).

**Preuve par déformation.** On part d’une solution optimale quelconque $S^{(0)} = [s_1^{(0)}, \dots, s_k^{(0)}]$ (elle a $k$ arrêts, le minimum possible) et on la transforme, un arrêt à la fois, en la solution gloutonne, **sans jamais perdre ni la validité ni l’optimalité**.

*Première étape.* On remplace le premier arrêt de $S^{(0)}$ par le premier arrêt du glouton : $S^{(1)} = [s^g_1, s_2^{(0)}, \dots, s_k^{(0)}]$.

1. **Où se trouve $s^g_1$ ?** Le glouton s’arrête à la station la plus lointaine atteignable depuis 0. Or $s_1^{(0)}$ est atteignable depuis 0 (la solution $S^{(0)}$ est valide), donc $d_{s_1^{(0)}} \le d_{s^g_1}$. D’autre part $d_{s^g_1} < d_{s_2^{(0)}}$ : sinon $s_2^{(0)}$ serait atteignable directement depuis 0, on pourrait supprimer l’arrêt $s_1^{(0)}$ et obtenir une solution en $k - 1$ arrêts, ce qui contredit l’optimalité de $S^{(0)}$. Donc $s_1^{(0)} \le s^g_1 < s_2^{(0)}$ : les indices de $S^{(1)}$ restent croissants.
2. **$S^{(1)}$ est valide.** Le premier tronçon $0 \to d_{s^g_1}$ fait au plus $\delta$ (par définition du glouton). Le deuxième tronçon est **plus court** qu’avant, puisqu’on part de plus loin : $d_{s_2^{(0)}} - d_{s^g_1} \le d_{s_2^{(0)}} - d_{s_1^{(0)}} \le \delta$. Les tronçons suivants sont inchangés.
3. **$S^{(1)}$ est optimale** : elle a le même nombre d’arrêts $k$ que $S^{(0)}$.

*Étape générale.* Si $S^{(i)}$ est optimale et coïncide avec le glouton sur ses $i$ premiers arrêts, le même raisonnement (en partant de la station $s^g_i$ au lieu de 0) montre que remplacer son $(i+1)$-ème arrêt par $s^g_{i+1}$ donne une solution $S^{(i+1)}$ valide et optimale, qui coïncide avec le glouton sur $i + 1$ arrêts.

*Conclusion.* Après $k$ étapes, $S^{(k)}$ coïncide avec le glouton sur $k$ arrêts. Le glouton n’en fait pas plus : depuis $s^g_k = s_k^{(k)}$, l’arrivée est atteignable (car $S^{(k)}$ est valide), donc le glouton s’arrête là. Et il n’en fait pas moins, puisque $k$ est le minimum. **Le glouton est optimal.**

> [!warn] Pourquoi la dimension 1 compte
> Sur une droite, s’arrêter plus loin donne un rayon d’action $[d, d + \delta]$ qui **contient** tout ce qu’un arrêt plus tôt permettait d’atteindre. Sur une carte en 2D, la station la plus lointaine peut être dans une impasse.

## Problème 2 — L’attribution des skis

> [!enonce] Énoncé — attribution des skis
> On a $n$ skieurs, le skieur $i$ mesure $r_i$, et $n$ paires de skis, la paire $j$ de longueur $s_j$. On donne une paire à chaque skieur ; si le skieur $i$ reçoit la paire $\alpha(i)$, on veut minimiser $\sum_{i=1}^n (r_i - s_{\alpha(i)})^2$.
>
> 1. Modéliser le problème : forme d’une solution, contraintes de validité, valeur, solution optimale.
> 2. Donner un exemple avec $n = 2$.
> 3. Deux stratégies gloutonnes : (a) les plus petits skis au plus petit skieur, les 2es plus petits au 2e plus petit, etc. ; (b) associer le skieur et les skis de plus petite différence de taille, puis recommencer sur le reste. Prouver l’optimalité ou donner un contre-exemple.

$n$ skieurs de tailles $r_i$, $n$ paires de skis de longueurs $s_j$. Solution : une **permutation** $\alpha$ ($\alpha(i)$ = ski du skieur $i$, sans redondance). Valeur à **minimiser** :

$$
V(\alpha) = \sum_{i=1}^n \left(r_i - s_{\alpha(i)}\right)^2
$$

Le carré efface le signe et pénalise fortement les gros écarts ($20^2 = 400 > 10^2 + 10^2$). Essayer les $n!$ permutations est impossible dès $n \approx 15$.

**Deux stratégies**
- **(a) trier et apparier** : le $k$-ième plus petit skieur reçoit le $k$-ième plus petit ski ; $\Theta(n \log n)$.
- **(b) meilleur couple d’abord** : fixer le couple d’écart minimal, recommencer. **Fausse** :

| | skieur 1 (160) | skieur 2 (180) | Valeur |
|---|---|---|---|
| (a) | ski 140 | ski 165 | $20^2 + 15^2 = $ **625** |
| (b) | ski 165 (écart 5) | ski 140 | $5^2 + 40^2 = $ **1625** |

Le skieur 1 « vole » le seul ski acceptable du skieur 2.

**Algorithme glouton (a)** :

```text
fonction AttribuerSkis(r[1..n], s[1..n]) :
    P ← indices des skieurs triés par taille croissante      // P[k] = k-ième plus petit skieur
    Q ← indices des skis triés par longueur croissante       // Q[k] = k-ième plus petite paire
    pour k de 1 à n :
        α[P[k]] ← Q[k]                                       // le k-ième skieur prend la k-ième paire
    V ← 0
    pour i de 1 à n : V ← V + (r[i] − s[α[i]])²
    renvoyer α, V
```

Deux tris en $\Theta(n \log n)$, puis un parcours en $\Theta(n)$ : **$\Theta(n \log n)$**.

Pour comparaison, la stratégie **(b)** (fausse) s’écrit :

```text
fonction MeilleurCoupleDAbord(r, s) :
    skieurs ← {1..n} ; skis ← {1..n}
    tant que skieurs ≠ ∅ :
        choisir (i, j) ∈ skieurs × skis minimisant |r[i] − s[j]|
        α[i] ← j ; retirer i de skieurs ; retirer j de skis
    renvoyer α                                                // Θ(n³) naïvement, et pas optimal
```

```svg Trier et apparier (à gauche) contre meilleur couple d’abord (à droite) : les flèches qui se croisent coûtent cher
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 170" width="560">
<text x="20" y="40" class="small">skieurs</text><text x="20" y="130" class="small">skis</text>
<circle cx="110" cy="35" r="18" class="box2"/><text x="110" y="40" text-anchor="middle" class="small">160</text>
<circle cx="200" cy="35" r="18" class="box2"/><text x="200" y="40" text-anchor="middle" class="small">180</text>
<rect x="88" y="112" width="44" height="28" class="box"/><text x="110" y="131" text-anchor="middle" class="small">140</text>
<rect x="178" y="112" width="44" height="28" class="box"/><text x="200" y="131" text-anchor="middle" class="small">165</text>
<path d="M110,53 L110,110" class="ln-ok"/><path d="M200,53 L200,110" class="ln-ok"/>
<text x="155" y="162" text-anchor="middle" class="small t-ok">20² + 15² = 625</text>
<circle cx="370" cy="35" r="18" class="box2"/><text x="370" y="40" text-anchor="middle" class="small">160</text>
<circle cx="460" cy="35" r="18" class="box2"/><text x="460" y="40" text-anchor="middle" class="small">180</text>
<rect x="348" y="112" width="44" height="28" class="box"/><text x="370" y="131" text-anchor="middle" class="small">140</text>
<rect x="438" y="112" width="44" height="28" class="box"/><text x="460" y="131" text-anchor="middle" class="small">165</text>
<path d="M370,53 L455,110" class="ln-ko"/><path d="M460,53 L375,110" class="ln-ko"/>
<text x="415" y="162" text-anchor="middle" class="small t-ko">5² + 40² = 1625</text>
</svg>
```

**L’idée de la preuve** : si deux affectations se « croisent » (un skieur plus petit a des skis plus longs qu’un skieur plus grand), les **décroiser** ne peut que diminuer la somme des carrés. Une solution optimale peut donc être décroisée pas à pas jusqu’à la solution triée.

**Preuve d’optimalité de (a)** : quitte à renuméroter, $r_1 \le \dots \le r_n$ et $s_1 \le \dots \le s_n$ ; (a) est alors l’**identité**. Hypothèse : $\omega_i$ optimale et égale à l’identité sur ses $i$ premières cases. Le ski $i+1$ est chez un skieur $j$, avec $j \ge i + 1$ (les skieurs $1, \dots, i$ ont déjà les skis $1, \dots, i$). Si $j = i + 1$, il n’y a rien à faire. Sinon ($j > i + 1$), notons $a = \omega_i(i + 1)$ le ski du skieur $i + 1$ ; on **échange** les skis des skieurs $i + 1$ et $j$ : le skieur $i + 1$ prend le ski $i + 1$, le skieur $j$ prend le ski $a$. Appelons $\omega_{i+1}$ cette nouvelle affectation.

Seuls deux termes de la somme changent. Avant : $(r_{i+1} - s_a)^2 + (r_j - s_{i+1})^2$ ; après : $(r_{i+1} - s_{i+1})^2 + (r_j - s_a)^2$. On fait la différence en développant chaque carré, $(x - y)^2 = x^2 - 2xy + y^2$ : les termes $r^2$ et $s^2$ sont les mêmes avant et après et s’annulent, il ne reste que les doubles produits :

$$
V(\omega_i) - V(\omega_{i+1}) = -2r_{i+1}s_a - 2r_j s_{i+1} + 2r_{i+1}s_{i+1} + 2r_j s_a
$$

et en factorisant :

$$
V(\omega_i) - V(\omega_{i+1}) = 2\,(r_j - r_{i+1})\,(s_{\omega_i(i+1)} - s_{i+1}) \ge 0
$$

**Pourquoi c’est positif.** Les deux facteurs sont positifs ou nuls : $r_j \ge r_{i+1}$ car $j > i + 1$ et les tailles sont triées ; $s_a \ge s_{i+1}$ car $a > i + 1$ (les skis $1, \dots, i$ sont pris par les $i$ premiers skieurs, et $a \neq i + 1$ puisque le ski $i+1$ est chez $j$) et les skis sont triés. Donc $V(\omega_{i+1}) \le V(\omega_i)$ : l’échange ne fait pas augmenter la somme.

**Conclusion.** $\omega_i$ est optimale, donc $V(\omega_{i+1})$ ne peut pas être strictement plus petit : il y a **égalité**, et $\omega_{i+1}$ est optimale, égale à l’identité sur ses $i + 1$ premières cases. Après $n$ étapes, l’identité (l’affectation triée de la stratégie (a)) est optimale.

**Exemple** : tailles $r = (150, 160, 172, 185)$, skis $s = (145, 158, 170, 190)$, affectation de départ $[3, 4, 2, 1]$ (le skieur 1 a la paire 3, de 170, etc.). Valeur : $(150-170)^2 + (160-190)^2 + (172-158)^2 + (185-145)^2 = 400 + 900 + 196 + 1600 = 3096$.

1. La paire 1 (145) est chez le skieur 4 : on échange les skis des skieurs 1 et 4. Nouvelle valeur $25 + 900 + 196 + 225 = 1346$. La formule prévoyait une baisse de $2 \times (185 - 150) \times (170 - 145) = 2 \times 35 \times 25 = 1750$, et en effet $3096 - 1346 = 1750$.
2. La paire 2 (158) est chez le skieur 3 : on échange avec le skieur 2. Valeur $25 + 4 + 324 + 225 = 578$.
3. La paire 3 (170) est chez le skieur 4 : on échange avec le skieur 3. Valeur $25 + 4 + 4 + 25 = 58$.

On arrive à l’identité (le plus petit skieur a la plus petite paire, etc.), de valeur 58 : chaque décroisement a fait baisser la somme.

> [!warn] Pièges
> - $(a - b)^2 \neq a^2 - b^2$ : ne pas oublier les doubles produits.
> - On ne conclut pas à une amélioration **stricte** : $\omega_i$ est déjà optimale, l’échange ne fait « pas pire ».

> [!exam] À retenir
> - Formaliser : forme, validité, valeur, optimalité ; existence d’une solution optimale (ensemble fini).
> - Stations : la plus lointaine atteignable ; $\Theta(n)$ ; preuve : $d_{s_1^{(0)}} \le d_{s_1^g} < d_{s_2^{(0)}}$.
> - Skis : trier et apparier ; $V(\omega_i) - V(\omega_{i+1}) = 2(r_j - r_{i+1})(s_{\omega_i(i+1)} - s_{i+1}) \ge 0$.
> - Contre-exemple de (b) : (160, 180) et (140, 165), 1625 > 625.
