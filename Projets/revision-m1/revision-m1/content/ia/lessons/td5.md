## Ce que travaille ce TD

Les **k-moyennes** (*k-means*) regroupent des points **sans étiquettes** en $K$ groupes. L’algorithme répète deux étapes géométriques : **affecter** chaque point au centre le plus proche, puis **déplacer** chaque centre au milieu de ses points. Le premier exercice le déroule à la main et montre sa sensibilité au point de départ ; le second montre comment choisir le nombre de groupes $K$ (méthode du coude).

> [!tip] La méthode
> 1. **Affectation** : pour chaque point $P$, calculer sa distance à chaque centroïde $\mu$, $d(P, \mu) = \sqrt{(x_1 - \mu_x)^2 + (x_2 - \mu_y)^2}$, et le ranger dans le groupe du plus proche. (Comparer les distances au carré suffit : la racine ne change pas l’ordre.)
> 2. **Mise à jour** : remplacer chaque centroïde par la **moyenne** (le barycentre) des points de son groupe, coordonnée par coordonnée.
> 3. **Arrêt** : quand plus aucun point ne change de groupe.
>
> Ce que l’algorithme fait baisser à chaque étape est l’**inertie**, la somme des carrés des distances de chaque point à son centroïde : $J = \sum_j \sum_{x \in C_j} \lVert x - \mu_j \rVert^2$.

## Exercice 1 — Segmentation de 4 clients

> [!enonce] Exercice 1
> Une agence de marketing segmente $m = 4$ clients selon $x_1$ = fréquence d’achat (nombre de visites) et $x_2$ = panier moyen (en dizaines d’euros) : $P_1 = (2, 2)$, $P_2 = (4, 2)$, $P_3 = (6, 5)$, $P_4 = (8, 5)$. On veut $K = 2$ groupes ($C_1$, $C_2$). Centroïdes initiaux : $\mu_1 = (2, 2)$ et $\mu_2 = (4, 2)$ (les deux premiers clients).
>
> 1. **Itération 1, affectation** : (a) calculer les distances de chaque point aux deux centroïdes ; (b) affecter chaque point au plus proche et donner $C_1$ et $C_2$.
> 2. **Itération 1, mise à jour** : calculer les nouveaux centroïdes $\mu_1^{(1)}$ et $\mu_2^{(1)}$ (moyennes des points de chaque groupe).
> 3. **Itération 2** : (a) recalculer les distances de $P_1$ et $P_2$ aux nouveaux centroïdes ; (b) quelle est la nouvelle affectation de $P_2$ ? Expliquer géométriquement ce basculement ; (c) donner les groupes finaux et les centroïdes finaux $\mu_1^{(2)}$, $\mu_2^{(2)}$.
> 4. **Arrêt et limites** : (a) comment l’algorithme sait-il qu’il a terminé, sans lancer une itération 3 ? (b) Avec $P_1$ et $P_4$ comme centroïdes de départ, aurait-il mis autant de temps ? Quel problème classique cela met-il en évidence ?

### 1. Itération 1 — affectation

**(a) Distances.** Détail de chaque calcul :

$$
d(P_1, \mu_1) = \sqrt{(2-2)^2 + (2-2)^2} = 0 \qquad d(P_1, \mu_2) = \sqrt{(2-4)^2 + 0^2} = \sqrt4 = 2
$$

$$
d(P_2, \mu_1) = \sqrt{(4-2)^2 + 0^2} = 2 \qquad d(P_2, \mu_2) = 0
$$

$$
d(P_3, \mu_1) = \sqrt{(6-2)^2 + (5-2)^2} = \sqrt{16 + 9} = 5 \qquad d(P_3, \mu_2) = \sqrt{(6-4)^2 + (5-2)^2} = \sqrt{4 + 9} \approx 3{,}606
$$

$$
d(P_4, \mu_1) = \sqrt{(8-2)^2 + (5-2)^2} = \sqrt{36 + 9} \approx 6{,}708 \qquad d(P_4, \mu_2) = \sqrt{(8-4)^2 + (5-2)^2} = \sqrt{16 + 9} = 5
$$

| | $P_1 = (2, 2)$ | $P_2 = (4, 2)$ | $P_3 = (6, 5)$ | $P_4 = (8, 5)$ |
|---|---|---|---|---|
| distance à $\mu_1 = (2, 2)$ | **0** | 2 | 5 | 6,708 |
| distance à $\mu_2 = (4, 2)$ | 2 | **0** | **3,606** | **5** |

**(b) Affectation.** Dans chaque colonne, on garde la plus petite distance (en gras). $P_1$ et $P_2$ sont exactement sur leur centroïde. $P_3$ : $3{,}606 < 5$, plus proche de $\mu_2$. $P_4$ : $5 < 6{,}708$, plus proche de $\mu_2$.

$$
C_1 = \{P_1\} \qquad C_2 = \{P_2, P_3, P_4\}
$$

### 2. Itération 1 — mise à jour

Chaque centroïde devient la moyenne de ses points, coordonnée par coordonnée :

$$
\mu_1^{(1)} = P_1 = (2, 2) \quad \text{(un seul point : la moyenne est le point lui-même)}
$$

$$
\mu_2^{(1)} = \left(\frac{4 + 6 + 8}{3}, \frac{2 + 5 + 5}{3}\right) = \left(\frac{18}{3}, \frac{12}{3}\right) = (6, 4)
$$

### 3. Itération 2 — le réajustement

**(a) Nouvelles distances de $P_1$ et $P_2$.**

$$
d(P_1, \mu_1^{(1)}) = 0 \qquad d(P_1, \mu_2^{(1)}) = \sqrt{(2-6)^2 + (2-4)^2} = \sqrt{16 + 4} = \sqrt{20} \approx 4{,}472
$$

$$
d(P_2, \mu_1^{(1)}) = \sqrt{(4-2)^2 + 0^2} = 2 \qquad d(P_2, \mu_2^{(1)}) = \sqrt{(4-6)^2 + (2-4)^2} = \sqrt{4 + 4} = \sqrt8 \approx 2{,}828
$$

**(b) Nouvelle affectation de $P_2$.** $2 < 2{,}828$ : $P_2$ est maintenant plus proche de $\mu_1$. **$P_2$ bascule dans $C_1$.**

*Explication géométrique* : $\mu_1$ n’a pas bougé (il ne contenait que $P_1$), alors que $\mu_2$ a été « tiré » vers $(6, 4)$ par $P_3$ et $P_4$, deux points sur trois de son groupe, situés loin de $P_2$. En se rapprochant de $P_3$ et $P_4$, $\mu_2$ s’est **éloigné** de $P_2$, qui se retrouve plus près de $\mu_1$. C’est ce va-et-vient entre affectation et mise à jour qui affine les groupes au fil des itérations.

**(c) Groupes et centroïdes finaux.** $P_3$ et $P_4$ restent dans $C_2$ (ils sont tout près de $(6, 4)$) :

$$
C_1 = \{P_1, P_2\} \qquad C_2 = \{P_3, P_4\}
$$

$$
\mu_1^{(2)} = \left(\frac{2 + 4}{2}, \frac{2 + 2}{2}\right) = (3, 2) \qquad \mu_2^{(2)} = \left(\frac{6 + 8}{2}, \frac{5 + 5}{2}\right) = (7, 5)
$$

```svg Les trois itérations du TD : le centroïde rouge est attiré par P₃ et P₄, ce qui libère P₂, qui rejoint le groupe vert
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 225" width="600"><rect x="12" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="40" cy="138" r="7" class="ok"/><text x="54" y="130" class="small">P₁</text><circle cx="80" cy="138" r="7" class="ko"/><text x="94" y="130" class="small">P₂</text><circle cx="120" cy="72" r="7" class="ko"/><text x="134" y="64" class="small">P₃</text><circle cx="160" cy="72" r="7" class="ko"/><text x="174" y="64" class="small">P₄</text><path d="M33,131 L47,145 M33,145 L47,131" class="ln-ok" style="stroke-width:3"/><path d="M113,87 L127,101 M113,101 L127,87" class="ln-ko" style="stroke-width:3"/><text x="100.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 1 : μ₂ part en (6, 4)</text><rect x="207" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="235" cy="138" r="7" class="ok"/><text x="249" y="130" class="small">P₁</text><circle cx="275" cy="138" r="7" class="ok"/><text x="289" y="130" class="small">P₂</text><circle cx="315" cy="72" r="7" class="ko"/><text x="329" y="64" class="small">P₃</text><circle cx="355" cy="72" r="7" class="ko"/><text x="369" y="64" class="small">P₄</text><path d="M248,131 L262,145 M248,145 L262,131" class="ln-ok" style="stroke-width:3"/><path d="M328,65 L342,79 M328,79 L342,65" class="ln-ko" style="stroke-width:3"/><text x="295.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 2 : P₂ bascule</text><rect x="402" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="430" cy="138" r="7" class="ok"/><text x="444" y="130" class="small">P₁</text><circle cx="470" cy="138" r="7" class="ok"/><text x="484" y="130" class="small">P₂</text><circle cx="510" cy="72" r="7" class="ko"/><text x="524" y="64" class="small">P₃</text><circle cx="550" cy="72" r="7" class="ko"/><text x="564" y="64" class="small">P₄</text><path d="M443,131 L457,145 M443,145 L457,131" class="ln-ok" style="stroke-width:3"/><path d="M523,65 L537,79 M523,79 L537,65" class="ln-ko" style="stroke-width:3"/><text x="490.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 3 : plus rien ne bouge</text><text x="300" y="25" text-anchor="middle" class="small">points colorés selon leur cluster, croix = centroïdes après la mise à jour</text></svg>
```

### 4. Critère d’arrêt et limites

**(a) Pourquoi s’arrêter ?** On vérifie qu’avec $\mu_1^{(2)} = (3, 2)$ et $\mu_2^{(2)} = (7, 5)$, **aucune affectation ne change** :

| | distance à $(3, 2)$ | distance à $(7, 5)$ | groupe | change ? |
|---|---|---|---|---|
| $P_1 = (2, 2)$ | $\sqrt{1 + 0} = 1$ | $\sqrt{25 + 9} \approx 5{,}831$ | $C_1$ | non |
| $P_2 = (4, 2)$ | $\sqrt{1 + 0} = 1$ | $\sqrt{9 + 9} \approx 4{,}243$ | $C_1$ | non |
| $P_3 = (6, 5)$ | $\sqrt{9 + 9} \approx 4{,}243$ | $\sqrt{1 + 0} = 1$ | $C_2$ | non |
| $P_4 = (8, 5)$ | $\sqrt{25 + 9} \approx 5{,}831$ | $\sqrt{1 + 0} = 1$ | $C_2$ | non |

Les groupes sont identiques à l’itération précédente, donc les centroïdes ne bougeraient plus : une itération 3 ne changerait rien. C’est le **critère d’arrêt** du k-means : plus aucun point ne change de groupe (de façon équivalente, les centroïdes sont stables).

**(b) Départ avec $P_1$ et $P_4$.** Affectation avec $\mu_1 = (2, 2)$ et $\mu_2 = (8, 5)$ :

- $P_2$ : $d(P_2, \mu_1) = 2$ et $d(P_2, \mu_2) = \sqrt{16 + 9} = 5$, donc $C_1$ ;
- $P_3$ : $d(P_3, \mu_1) = \sqrt{16 + 9} = 5$ et $d(P_3, \mu_2) = \sqrt{4 + 0} = 2$, donc $C_2$.

On obtient **dès la première affectation** $C_1 = \{P_1, P_2\}$ et $C_2 = \{P_3, P_4\}$, la bonne partition, sans aucun basculement ensuite : l’algorithme converge plus vite.

Cela met en évidence la **sensibilité du k-means à l’initialisation** : le nombre d’itérations, et sur des données moins nettes la qualité même du résultat (on peut rester bloqué dans un mauvais regroupement, un **minimum local**), dépendent des centres de départ. En pratique, on relance l’algorithme avec plusieurs initialisations aléatoires et on garde celle de plus petite inertie, ou on utilise **k-means++**, qui choisit des centres de départ éloignés les uns des autres.

## Exercice 2 — Combien d’entrepôts ouvrir ?

> [!enonce] Exercice 2
> Une entreprise de logistique veut ouvrir $K$ entrepôts pour $m = 6$ clients : $P_1 = (1, 1)$, $P_2 = (7, 5)$, $P_3 = (9, 1)$, $P_4 = (1, 3)$, $P_5 = (11, 1)$, $P_6 = (5, 5)$. Le k-means minimise l’inertie $J(K) = \sum_{j=1}^{K} \sum_{x \in C_j} \lVert x - \mu_j \rVert^2$.
>
> 1. **Sous-apprentissage, $K = 1$** : (a) combien de centroïdes ? Calculer ses coordonnées ; (b) pourquoi $J(1)$ est-elle la plus élevée possible ?
> 2. **Surapprentissage, $K = 6$** : (a) où se placent les centroïdes ? (b) Quelle est la valeur exacte de $J(6)$ ? (c) Pourquoi cette solution est-elle absurde pour la logistique, bien que « parfaite » pour la fonction de coût ?
> 3. **Méthode du coude** : un ordinateur donne $J(K) = 132, 64, 6, 4, 2, 0$ pour $K = 1$ à $6$. (a) Tracer $J(K)$ ; (b) observer les chutes d’inertie et en déduire le $K$ optimal.
> 4. **Vérification géométrique** : (a) placer les 6 points ; (b) le $K$ choisi est-il cohérent avec leur répartition ?

### 1. Sous-apprentissage : $K = 1$

**(a)** Un seul centroïde, la moyenne de tous les points :

$$
\mu = \left(\frac{1 + 7 + 9 + 1 + 11 + 5}{6}, \frac{1 + 5 + 1 + 3 + 1 + 5}{6}\right) = \left(\frac{34}{6}, \frac{16}{6}\right) \approx (5{,}67\,;\,2{,}67)
$$

**(b)** Avec un seul centre, tous les points, même très éloignés les uns des autres, doivent se contenter du même entrepôt : on ne peut rapprocher aucun centre d’un petit groupe de clients voisins. $J(1)$ est la **variance totale** du nuage : c’est le maximum, et toute partition en plusieurs groupes ne peut que la faire baisser (ou au pire l’égaler).

### 2. Surapprentissage : $K = 6$

**(a)** Avec autant de centroïdes que de points, la meilleure configuration place **un centroïde exactement sur chaque client**.

**(b)** Chaque distance point–centroïde est nulle, donc $J(6) = 0$.

**(c)** Cela revient à **ouvrir un entrepôt par client** : la fonction de coût est parfaitement minimisée, mais la solution ne sert à rien. Le but du regroupement est justement de **mutualiser** un petit nombre d’entrepôts pour des clients proches ; six entrepôts multiplient les coûts sans aucune économie. C’est un cas d’école de surapprentissage : optimiser aveuglément la mesure sans pénaliser la complexité du modèle (ici le nombre de groupes) mène à une solution dégénérée.

### 3. La méthode du coude

| $K$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| $J(K)$ | 132 | 64 | 6 | 4 | 2 | 0 |
| chute $J(K-1) - J(K)$ | | 68 | 58 | 2 | 2 | 2 |

**(a)** La courbe descend très fort de $K = 1$ à $K = 3$, puis devient presque plate.

```svg Méthode du coude (valeurs exactes) : l’inertie chute fortement jusqu’à K = 3, puis presque plus ; ajouter des groupes au-delà n’apporte rien
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 225" width="480"><path d="M60,200 L430,200" class="ln"/><path d="M60,200 L60,30" class="ln"/><path d="M60,48 L132,146 L204,191 L276,194 L348,197 L420,200" class="ln-acc"/><circle cx="60" cy="48" r="5" class="acc"/><text x="60" y="216" text-anchor="middle" class="small">1</text><text x="68" y="40" class="small">104,7</text><circle cx="132" cy="146" r="5" class="acc"/><text x="132" y="216" text-anchor="middle" class="small">2</text><text x="140" y="138" class="small">37,3</text><circle cx="204" cy="191" r="8" class="ok"/><text x="204" y="216" text-anchor="middle" class="small">3</text><text x="212" y="183" class="small">6</text><circle cx="276" cy="194" r="5" class="acc"/><text x="276" y="216" text-anchor="middle" class="small">4</text><text x="284" y="186" class="small">4</text><circle cx="348" cy="197" r="5" class="acc"/><text x="348" y="216" text-anchor="middle" class="small">5</text><text x="356" y="189" class="small">2</text><circle cx="420" cy="200" r="5" class="acc"/><text x="420" y="216" text-anchor="middle" class="small">6</text><text x="428" y="192" class="small">0</text><text x="224.0" y="156.36363636363637" class="small t-ok">coude : K = 3</text><text x="434" y="204" class="small">K</text><text x="130" y="34" class="small">inertie J</text></svg>
```

**(b)** Les deux premières chutes sont énormes ($-68$ puis $-58$) : ajouter un 2ᵉ puis un 3ᵉ groupe sépare de vrais groupes de clients. À partir de $K = 3$, chaque groupe supplémentaire ne fait gagner que 2 : on ne fait que couper en morceaux des groupes déjà cohérents. Le « coude » de la courbe est en **$K = 3$**.

> [!warn] Valeurs du TD
> Pour ces six points, le calcul exact donne $J(1) \approx 104{,}7$ et $J(2) \approx 37{,}3$ (et non 132 et 64) ; les valeurs $J(3) = 6$, $J(4) = 4$, $J(5) = 2$, $J(6) = 0$ sont exactes. La conclusion ne change pas : coude en $K = 3$.

### 4. Vérification géométrique

**(a)** En plaçant les points, on voit trois paires : $\{P_1, P_4\}$ en bas à gauche, $\{P_2, P_6\}$ en haut, $\{P_3, P_5\}$ en bas à droite.

**(b)** Les distances **à l’intérieur** de chaque paire valent toutes 2 :

$$
d(P_1, P_4) = \sqrt{0 + 4} = 2 \qquad d(P_2, P_6) = \sqrt{4 + 0} = 2 \qquad d(P_3, P_5) = \sqrt{4 + 0} = 2
$$

alors que les paires sont **loin les unes des autres**, par exemple $d(P_1, P_2) = \sqrt{36 + 16} = \sqrt{52} \approx 7{,}2$. Avec $K = 3$, chaque centroïde est au milieu d’une paire, à distance 1 de chacun de ses deux points : chaque paire contribue $1^2 + 1^2 = 2$, d’où $J(3) = 3 \times 2 = 6$. Le choix $K = 3$ est **parfaitement cohérent** : trois zones de livraison bien distinctes.

> [!exam] À retenir pour le partiel
> - Affectation : tableau des distances (point × centroïde), on garde la plus petite par point.
> - Mise à jour : moyenne coordonnée par coordonnée ; un centroïde seul reste sur son point.
> - Arrêt : plus aucun changement d’affectation (le vérifier avec le tableau complet).
> - Sensibilité à l’initialisation : plusieurs lancers ou k-means++.
> - $J(1)$ maximal (variance totale), $J(m) = 0$ (absurde) ; $K$ par la méthode du coude.
