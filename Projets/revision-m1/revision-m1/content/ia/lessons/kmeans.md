## Pourquoi cet algorithme ?

Jusqu’ici, on avait toujours la **bonne réponse** pour chaque exemple (apprentissage supervisé). Souvent, on ne l’a pas : on a juste une liste de clients et on veut **découvrir des groupes** de clients qui se ressemblent (pour cibler une publicité, placer des entrepôts…). Personne ne nous dit quels groupes existent : c’est l’**apprentissage non supervisé**. Les k-moyennes en sont l’algorithme le plus simple : chaque groupe est représenté par un point « moyen », son **centroïde**.

## L’algorithme

Les **k-moyennes** (*k-means*) regroupent des données **non étiquetées** en $K$ groupes (apprentissage **non supervisé**, clustering). Après une initialisation des $K$ **centroïdes**, on répète deux étapes purement géométriques :

1. **Affectation** : chaque point rejoint le centroïde **le plus proche** (distance euclidienne ; comparer les distances au carré suffit) ;
2. **Mise à jour** : chaque centroïde se place au **barycentre** (moyenne arithmétique) des points qui lui sont affectés.

**Critère d’arrêt** : plus aucun point ne change de cluster (de façon équivalente, les centroïdes ne bougent plus).

**Pourquoi placer le centroïde au barycentre ?** Le centroïde doit être le point le plus « central » de son groupe, au sens où la somme des carrés des distances aux membres est la plus petite possible. En une dimension, cherchons le $\mu$ qui minimise $f(\mu) = \sum_i (x_i - \mu)^2$ : sa dérivée vaut $f'(\mu) = -2\sum_i (x_i - \mu)$, et elle s’annule quand $\sum_i x_i = m\,\mu$, c’est-à-dire quand $\mu$ est **la moyenne** des $x_i$. En plusieurs dimensions, on fait la même chose coordonnée par coordonnée.

**Pourquoi l’algorithme s’arrête toujours ?** Chaque étape fait baisser (ou laisse stable) l’inertie $J$ définie ci-dessous : l’affectation rapproche chaque point de son centroïde, la mise à jour place chaque centroïde à la meilleure position pour son groupe. $J$ ne peut donc que diminuer ; comme il n’y a qu’un nombre fini de façons de répartir les points en groupes, l’algorithme finit par ne plus rien changer.

L’**inertie** (ou variance intra-classe) additionne, pour chaque groupe $C_j$ de centroïde $\mu_j$, les carrés des distances de ses points au centroïde. Plus elle est petite, plus les groupes sont « serrés » :

$$
J = \sum_{j=1}^K \sum_{x \in C_j} \lVert x - \mu_j \rVert^2
$$

Il converge toujours, mais vers un **minimum local** qui dépend de l’initialisation.

## TD : segmentation de 4 clients

> [!enonce] TD k-means, exercice 1 — Segmentation de clients
> On segmente $m = 4$ clients décrits par $x_1$ = fréquence d’achat et $x_2$ = panier moyen : $P_1 = (2, 2)$, $P_2 = (4, 2)$, $P_3 = (6, 5)$, $P_4 = (8, 5)$, en $K = 2$ clusters, centroïdes initiaux $\mu_1 = (2, 2)$, $\mu_2 = (4, 2)$.
>
> 1. Itération 1, affectation : (a) distances (ou distances au carré) de chaque point aux deux centroïdes ; (b) contenu de $C_1$ et $C_2$.
> 2. Itération 1, mise à jour : nouveaux centroïdes (moyennes des clusters).
> 3. Itération 2 : (a) distances de $P_1$ et $P_2$ aux nouveaux centroïdes ; (b) nouvelle affectation de $P_2$, explication géométrique ; (c) clusters et centroïdes finaux.
> 4. (a) Comment l’algorithme sait-il qu’il a terminé ? (b) Avec l’initialisation $P_1$, $P_4$, aurait-il mis autant de temps ? Quel problème classique cela met-il en évidence ?

**Correction.** $P_1 = (2, 2)$, $P_2 = (4, 2)$, $P_3 = (6, 5)$, $P_4 = (8, 5)$, $K = 2$, centroïdes initiaux $\mu_1 = P_1$, $\mu_2 = P_2$.

**Itération 1, affectation.** On calcule la distance de chaque point à chaque centroïde, puis on range le point dans le groupe du plus proche. Exemple pour $P_3$ : distance à $\mu_1 = (2,2)$ : $\sqrt{(6-2)^2 + (5-2)^2} = \sqrt{16 + 9} = 5$ ; distance à $\mu_2 = (4,2)$ : $\sqrt{4 + 9} = \sqrt{13} \approx 3{,}6$. $P_3$ est plus proche de $\mu_2$, il va dans $C_2$.

| Itération 1 | $P_1$ | $P_2$ | $P_3$ | $P_4$ |
|---|---|---|---|---|
| $d(\cdot, \mu_1 = (2,2))$ | 0 | 2 | 5 | $\sqrt{45} \approx 6{,}708$ |
| $d(\cdot, \mu_2 = (4,2))$ | 2 | 0 | $\sqrt{13} \approx 3{,}606$ | 5 |
| cluster | $C_1$ | $C_2$ | $C_2$ | $C_2$ |

**Itération 1, mise à jour.** Chaque centroïde devient la moyenne de ses points. $C_1 = \{P_1\}$, donc $\mu_1 = (2, 2)$ ne bouge pas. $C_2 = \{P_2, P_3, P_4\}$ : on fait la moyenne coordonnée par coordonnée, $\mu_2 = \big(\tfrac{4+6+8}{3}, \tfrac{2+5+5}{3}\big) = (6, 4)$.

**Itération 2.** On recalcule les distances avec les nouveaux centroïdes. Pour $P_2 = (4,2)$ : $d(P_2, \mu_1) = \sqrt{(4-2)^2 + 0^2} = 2$ et $d(P_2, \mu_2) = \sqrt{(4-6)^2 + (2-4)^2} = \sqrt 8 \approx 2{,}83$. Le plus proche est maintenant $\mu_1$ : **$P_2$ change de groupe**. Explication géométrique : $\mu_2$ a été « tiré » vers $P_3$ et $P_4$ (deux points sur trois de son groupe), et s’est éloigné de $P_2$. Les autres points ne changent pas. Nouveaux groupes $\{P_1, P_2\}$ et $\{P_3, P_4\}$, nouveaux centroïdes $\big(\tfrac{2+4}{2}, \tfrac{2+2}{2}\big) = (3, 2)$ et $(7, 5)$.

```svg Les trois itérations du TD : le centroïde rouge est attiré par P₃ et P₄, ce qui libère P₂, qui rejoint le groupe vert
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 225" width="600"><rect x="12" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="40" cy="138" r="7" class="ok"/><text x="54" y="130" class="small">P₁</text><circle cx="80" cy="138" r="7" class="ko"/><text x="94" y="130" class="small">P₂</text><circle cx="120" cy="72" r="7" class="ko"/><text x="134" y="64" class="small">P₃</text><circle cx="160" cy="72" r="7" class="ko"/><text x="174" y="64" class="small">P₄</text><path d="M33,131 L47,145 M33,145 L47,131" class="ln-ok" style="stroke-width:3"/><path d="M113,87 L127,101 M113,101 L127,87" class="ln-ko" style="stroke-width:3"/><text x="100.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 1 : μ₂ part en (6, 4)</text><rect x="207" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="235" cy="138" r="7" class="ok"/><text x="249" y="130" class="small">P₁</text><circle cx="275" cy="138" r="7" class="ok"/><text x="289" y="130" class="small">P₂</text><circle cx="315" cy="72" r="7" class="ko"/><text x="329" y="64" class="small">P₃</text><circle cx="355" cy="72" r="7" class="ko"/><text x="369" y="64" class="small">P₄</text><path d="M248,131 L262,145 M248,145 L262,131" class="ln-ok" style="stroke-width:3"/><path d="M328,65 L342,79 M328,79 L342,65" class="ln-ko" style="stroke-width:3"/><text x="295.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 2 : P₂ bascule</text><rect x="402" y="40" width="176" height="150" rx="6" class="box" style="fill-opacity:.25"/><circle cx="430" cy="138" r="7" class="ok"/><text x="444" y="130" class="small">P₁</text><circle cx="470" cy="138" r="7" class="ok"/><text x="484" y="130" class="small">P₂</text><circle cx="510" cy="72" r="7" class="ko"/><text x="524" y="64" class="small">P₃</text><circle cx="550" cy="72" r="7" class="ko"/><text x="564" y="64" class="small">P₄</text><path d="M443,131 L457,145 M443,145 L457,131" class="ln-ok" style="stroke-width:3"/><path d="M523,65 L537,79 M523,79 L537,65" class="ln-ko" style="stroke-width:3"/><text x="490.0" y="210" text-anchor="middle" class="small" style="font-weight:bold">it. 3 : plus rien ne bouge</text><text x="300" y="25" text-anchor="middle" class="small">points colorés selon leur cluster, croix = centroïdes après la mise à jour</text></svg>
```

**Itération 3.** Chaque point est à distance 1 de son propre centroïde et bien plus loin de l’autre : aucune affectation ne change, donc les centroïdes ne bougent plus. L’algorithme a **convergé** : c’est ainsi qu’il sait qu’il a terminé.

**Et si l’on avait démarré avec $P_1$ et $P_4$ ?** $P_2$ est alors plus proche de $P_1$ et $P_3$ plus proche de $P_4$ : la bonne partition apparaît dès la première affectation, et l’algorithme s’arrête à l’itération suivante. Ce TD met en évidence le défaut classique des k-moyennes : la **sensibilité à l’initialisation**. Elle change le nombre d’itérations et, sur des données moins nettes, la qualité du résultat (on peut rester bloqué dans un mauvais regroupement, un « minimum local »). Parades : relancer plusieurs fois avec des centroïdes de départ aléatoires et garder le résultat de plus petite inertie, ou utiliser **k-means++**, qui choisit des centroïdes initiaux éloignés les uns des autres.

## Choisir K : inertie et méthode du coude

| $K$ | Situation | Inertie |
|---|---|---|
| $K = 1$ | un seul centroïde, le **barycentre** de tous les points : **sous-apprentissage** | maximale (variance totale du nuage) |
| $K = m$ | un centroïde **sur chaque point** : **surapprentissage** | $J = 0$, mais solution absurde (un entrepôt par client) |

**Le piège** : l’inertie **diminue toujours** quand on ajoute des groupes (plus de centroïdes, donc chaque point a un centroïde plus proche), jusqu’à 0 pour $K = m$. On ne peut donc pas choisir $K$ en minimisant simplement $J$.

**La méthode du coude** : on calcule $J$ pour $K = 1, 2, 3, \dots$ et on trace la courbe. Au début, ajouter un groupe fait chuter l’inertie (on sépare de vrais groupes) ; à partir d’un certain $K$, ajouter un groupe ne gagne presque plus rien (on coupe des groupes naturels en morceaux). Ce point où la courbe « plie » comme un coude est le bon $K$.

> [!enonce] TD k-means, exercice 2 — Nombre d’entrepôts
> Six clients : $P_1 = (1, 1)$, $P_2 = (7, 5)$, $P_3 = (9, 1)$, $P_4 = (1, 3)$, $P_5 = (11, 1)$, $P_6 = (5, 5)$. On minimise l’inertie $J(K) = \sum_j \sum_{x \in C_j} \lVert x - \mu_j \rVert^2$.
>
> 1. $K = 1$ : nombre de centroïdes et coordonnées ; pourquoi $J(1)$ est-elle la plus élevée ?
> 2. $K = 6$ : où sont les centroïdes ? Valeur de $J(6)$ ? Pourquoi est-ce absurde pour la logistique ?
> 3. Méthode du coude : à partir des inerties fournies ($J = 132, 64, 6, 4, 2, 0$ pour $K = 1$ à 6), tracer $J(K)$ et en déduire le $K$ optimal.
> 4. Placer les 6 points : le $K$ choisi est-il cohérent avec leur répartition ?

> [!ex] TD : combien d’entrepôts ?
> $P_1 = (1, 1)$, $P_2 = (7, 5)$, $P_3 = (9, 1)$, $P_4 = (1, 3)$, $P_5 = (11, 1)$, $P_6 = (5, 5)$.
> - **$K = 1$** : un seul centroïde, la moyenne de tous les points : $\mu = \big(\tfrac{1+7+9+1+11+5}{6}, \tfrac{1+5+1+3+1+5}{6}\big) = \big(\tfrac{34}{6}, \tfrac{16}{6}\big) \approx (5{,}67\,;\,2{,}67)$. C’est l’inertie la plus élevée possible : un seul entrepôt doit servir tout le monde, tous les points en sont loin.
> - **$K = 6$** : un centroïde sur chaque client, donc $J = 0$. C’est absurde en logistique : un entrepôt par client coûte une fortune, et le regroupement n’apprend rien.
> - **Coude** : le TD donne $J = 132, 64, 6, 4, 2, 0$ pour $K = 1$ à 6. Les gains successifs sont $132 - 64 = 68$, $64 - 6 = 58$, puis seulement $6 - 4 = 2$, $2$, $2$. Après $K = 3$, ajouter un entrepôt ne sert presque plus : **coude en $K = 3$**.
> - **Vérification sur le dessin** : les points forment trois paires bien séparées, $\{P_1, P_4\}$, $\{P_2, P_6\}$ et $\{P_3, P_5\}$. Dans chaque paire, les deux points sont à distance 2, donc chacun est à distance 1 du milieu : la paire contribue $1^2 + 1^2 = 2$ à l’inertie, d’où $J(3) = 3 \times 2 = 6$. Les paires sont loin les unes des autres (par exemple $d(P_1, P_2) = \sqrt{6^2 + 4^2} = \sqrt{52} \approx 7{,}2$) : $K = 3$ est cohérent.

```svg Méthode du coude (valeurs exactes) : l’inertie chute fortement jusqu’à K = 3, puis presque plus ; ajouter des groupes au-delà n’apporte rien
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 225" width="480"><path d="M60,200 L430,200" class="ln"/><path d="M60,200 L60,30" class="ln"/><path d="M60,48 L132,146 L204,191 L276,194 L348,197 L420,200" class="ln-acc"/><circle cx="60" cy="48" r="5" class="acc"/><text x="60" y="216" text-anchor="middle" class="small">1</text><text x="68" y="40" class="small">104,7</text><circle cx="132" cy="146" r="5" class="acc"/><text x="132" y="216" text-anchor="middle" class="small">2</text><text x="140" y="138" class="small">37,3</text><circle cx="204" cy="191" r="8" class="ok"/><text x="204" y="216" text-anchor="middle" class="small">3</text><text x="212" y="183" class="small">6</text><circle cx="276" cy="194" r="5" class="acc"/><text x="276" y="216" text-anchor="middle" class="small">4</text><text x="284" y="186" class="small">4</text><circle cx="348" cy="197" r="5" class="acc"/><text x="348" y="216" text-anchor="middle" class="small">5</text><text x="356" y="189" class="small">2</text><circle cx="420" cy="200" r="5" class="acc"/><text x="420" y="216" text-anchor="middle" class="small">6</text><text x="428" y="192" class="small">0</text><text x="224.0" y="156.36363636363637" class="small t-ok">coude : K = 3</text><text x="434" y="204" class="small">K</text><text x="130" y="34" class="small">inertie J</text></svg>
```

> [!warn] Valeurs du TD
> Pour ces six points, le calcul exact donne $J(1) = 104{,}7$ (et non 132) : en $x_1$, $\sum (x_1 - 5{,}67)^2 = 85{,}3$ et en $x_2$, $\sum (x_2 - 2{,}67)^2 = 19{,}3$. De même $J(2) = 37{,}3$ (et non 64). Les valeurs $J(3) = 6$, $J(4) = 4$, $J(5) = 2$, $J(6) = 0$ sont exactes. La conclusion (coude en $K = 3$) ne change pas.

> [!exam] À retenir
> - Affecter au centroïde le plus proche, recalculer les barycentres, recommencer jusqu’à stabilité.
> - Inertie $J = \sum \lVert x - \mu_j \rVert^2$ ; $J(1)$ maximal, $J(m) = 0$.
> - Sensible à l’initialisation (minimum local) : plusieurs lancers ou k-means++.
> - $K$ par la méthode du coude.
