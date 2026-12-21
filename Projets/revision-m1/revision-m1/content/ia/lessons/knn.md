## Pourquoi cet algorithme ?

C’est l’idée la plus intuitive de tout l’apprentissage automatique : **« dis-moi qui sont tes voisins, je te dirai qui tu es »**. Pour deviner la classe d’un nouvel objet, on regarde les objets déjà connus qui lui **ressemblent le plus**, et on fait comme eux. Pas de poids, pas de gradient : il suffit de savoir mesurer une ressemblance, c’est-à-dire une **distance**.

## Le principe

Les **k plus proches voisins** (k-NN) n’ont pas de phase d’apprentissage à proprement parler : on garde tout le jeu de données et on décide au moment de la prédiction.

1. **Distance** entre le nouveau point $x_{new}$ et **tous** les points du jeu :
$$
d(x, x') = \sqrt{\sum_{j=1}^n (x_j - x'_j)^2}
$$
2. **Sélection** des $k$ observations les plus proches.
3. **Vote** : en classification, vote **majoritaire** parmi les $k$ voisins ; en régression, **moyenne** (ou médiane) de leurs cibles.

> [!def] D’où vient la formule de distance ?
> C’est le **théorème de Pythagore** : en 2D, l’écart horizontal $x_1 - x'_1$ et l’écart vertical $x_2 - x'_2$ forment les deux côtés d’un triangle rectangle, la distance en est l’hypoténuse. En dimension $n$, on additionne simplement les $n$ carrés d’écarts.

## Le rôle de k

```svg Le même point « ? » change de classe selon k : son voisin le plus proche est rouge, mais parmi ses trois plus proches voisins, deux sont verts
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 240" width="580"><path d="M40,220 L340,220" class="ln"/><path d="M40,220 L40,30" class="ln"/><text x="340" y="236" text-anchor="end" class="small"></text><text x="44" y="24" class="small"></text><circle cx="184.00000000000003" cy="127.56756756756758" r="48" class="ln-ko dash" style="fill:none"/><circle cx="184.00000000000003" cy="127.56756756756758" r="78" class="ln-acc dash" style="fill:none"/><circle cx="112.0" cy="143.0" r="7" class="ok"/><text x="122.0" y="135.0" class="small"></text><circle cx="172.0" cy="81.4" r="7" class="ok"/><text x="182.0" y="73.4" class="small"></text><circle cx="82.0" cy="65.9" r="7" class="ok"/><text x="92.0" y="57.9" class="small"></text><circle cx="268.0" cy="122.4" r="7" class="ko"/><text x="278.0" y="114.4" class="small"></text><circle cx="292.0" cy="91.6" r="7" class="ko"/><text x="302.0" y="83.6" class="small"></text><circle cx="268.0" cy="184.1" r="7" class="ko"/><text x="278.0" y="176.1" class="small"></text><circle cx="196.0" cy="163.5" r="7" class="ko"/><text x="206.0" y="155.5" class="small"></text><circle cx="184.0" cy="127.6" r="7" class="acc"/><text x="194.0" y="119.6" class="small">?</text><text x="190.0" y="256" text-anchor="middle" class="small" style="font-weight:bold"></text><text x="370" y="80" class="small t-ko">k = 1 : le voisin le plus proche</text><text x="370" y="98" class="small t-ko">est rouge → classe rouge</text><text x="370" y="140" class="small t-acc">k = 3 : 2 verts contre 1 rouge</text><text x="370" y="158" class="small t-acc">→ classe verte</text></svg>
```


| $k$ | Comportement | Biais / variance |
|---|---|---|
| $k = 1$ | frontières très découpées, sensible au **bruit** et aux valeurs aberrantes : **surapprentissage** | faible biais, grande variance |
| $k = N$ | prédit toujours la **classe majoritaire** du jeu : **sous-apprentissage** | grand biais, variance nulle |

En classification **binaire**, on prend $k$ **impair** : un $k$ pair peut donner une égalité ($k/2$ voix de chaque côté), qu’il faudrait départager arbitrairement.

## Points d’attention

**Normaliser est impératif.** La distance euclidienne est dominée par la variable de plus grande amplitude : avec un salaire (20 000 à 100 000 €) et un âge, l’algorithme n’« écoute » que le salaire.

| Normalisation | Formule | Résultat |
|---|---|---|
| **centrée réduite** (z-score) | $x' = \dfrac{x - \mu}{\sigma}$ | moyenne 0, écart-type 1 |
| **min-max** | $x' = \dfrac{x - \min}{\max - \min}$ | valeurs dans $[0, 1]$ |

**Limiter les dimensions** : en grande dimension, la proximité locale perd son sens (l’espace est surtout du **vide** : malédiction de la dimension), et chaque prédiction coûte $O(m \cdot d)$ pour $m$ exemples en dimension $d$.

## TD : diagnostic de tumeurs

> [!enonce] TD k-NN — Classer une tumeur
> On classe des tumeurs en bénignes ($y = 0$) ou malignes ($y = 1$) avec $x_1$ = rayon du noyau (µm, 5 à 30) et $x_2$ = aire (mm², 100 à 2500). Base : $P_1 = (10, 200)$ et $P_2 = (12, 300)$ bénignes, $P_3 = (22, 500)$ et $P_4 = (25, 600)$ malignes. Nouveau patient $Q = (12, 420)$.
>
> 1. Données brutes : (a) distances euclidiennes $d(Q, P_i)$ ; (b) classe prédite pour $k = 1$ et $k = 3$ ; (c) quelle variable domine la distance, quel biais cela induit-il ?
> 2. Normalisation min-max $x'_j = \dfrac{x_j - \min x_j}{\max x_j - \min x_j}$ : (a) min et max de chaque variable ; (b) coordonnées normalisées de $P_1, \dots, P_4$ et $Q$ ; (c) nouvelles distances ; (d) nouvelles prédictions pour $k = 1$ et $k = 3$ : l’algorithme a-t-il changé d’avis ? Pourquoi ?
> 3. Pourquoi choisit-on des $k$ impairs en classification binaire ?

**Correction.** On rappelle les données : $x_1$ = rayon du noyau, $x_2$ = aire ; $P_1 = (10, 200)$ et $P_2 = (12, 300)$ bénignes, $P_3 = (22, 500)$ et $P_4 = (25, 600)$ malignes ; nouveau patient $Q = (12, 420)$.

**1. Données brutes.** On calcule la distance de $Q$ à chaque point. Détail pour $P_1$ : écart de rayon $12 - 10 = 2$, écart d’aire $420 - 200 = 220$, donc

$$
d(Q, P_1) = \sqrt{2^2 + 220^2} = \sqrt{4 + 48\,400} = \sqrt{48\,404} \approx 220{,}01
$$

De même : $P_2$ (écarts 0 et 120) donne $\sqrt{0 + 14\,400} = 120$ ; $P_3$ (écarts $-10$ et $-80$) donne $\sqrt{100 + 6400} = \sqrt{6500} \approx 80{,}62$ ; $P_4$ (écarts $-13$ et $-180$) donne $\sqrt{169 + 32\,400} = \sqrt{32\,569} \approx 180{,}47$.

| | $P_1$ | $P_2$ | $P_3$ | $P_4$ |
|---|---|---|---|---|
| $d(Q, P_i)$ | $\sqrt{48404} \approx 220{,}01$ | $120$ | $\sqrt{6500} \approx 80{,}62$ | $\sqrt{32569} \approx 180{,}47$ |
| classe | B | B | M | M |

On range les voisins du plus proche au plus loin : $P_3$ (80,6), $P_2$ (120), $P_4$ (180,5), $P_1$ (220).

- $k = 1$ : le plus proche est $P_3$, maligne → **maligne**.
- $k = 3$ : $P_3$ (M), $P_2$ (B), $P_4$ (M) → 2 voix contre 1, **maligne**.

**Quelle variable domine ?** Regardons $P_1$ : l’écart d’aire (220) pèse $48\,400$ dans la somme, l’écart de rayon (2) seulement 4. Les aires se comptent en centaines, les rayons en dizaines : l’aire **écrase** le rayon, et l’algorithme ne regarde presque qu’elle. C’est un biais : rien ne dit que l’aire soit plus importante médicalement.

```svg À gauche, les données brutes : l’axe de l’aire domine et Q semble proche de P₃. À droite, après min-max : les deux variables pèsent autant et Q est tout près de P₂
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 290" width="560"><path d="M40,220 L240,220" class="ln"/><path d="M40,220 L40,40" class="ln"/><text x="240" y="236" text-anchor="end" class="small">rayon</text><text x="44" y="34" class="small">aire</text><circle cx="61.1" cy="202.0" r="7" class="ok"/><text x="71.1" y="194.0" class="small">P₁</text><circle cx="82.1" cy="166.0" r="7" class="ok"/><text x="92.1" y="158.0" class="small">P₂</text><circle cx="187.4" cy="94.0" r="7" class="ko"/><text x="197.4" y="86.0" class="small">P₃</text><circle cx="218.9" cy="58.0" r="7" class="ko"/><text x="228.9" y="50.0" class="small">P₄</text><circle cx="82.1" cy="122.8" r="7" class="acc"/><text x="92.1" y="114.8" class="small">Q</text><text x="140.0" y="256" text-anchor="middle" class="small" style="font-weight:bold">brut : le plus proche est P₃ (maligne)</text><path d="M82,123 L187,94" class="ln-acc dash"/><path d="M330,220 L510,220" class="ln"/><path d="M330,220 L330,40" class="ln"/><text x="510" y="236" text-anchor="end" class="small">x′₁</text><text x="334" y="34" class="small">x′₂</text><circle cx="358.6" cy="126.1" r="47.0" class="acc dash" style="fill-opacity:.12"/><circle cx="337.8" cy="212.2" r="7" class="ok"/><text x="347.8" y="204.2" class="small">P₁</text><circle cx="358.6" cy="173.0" r="7" class="ok"/><text x="368.6" y="165.0" class="small">P₂</text><circle cx="463.0" cy="94.8" r="7" class="ko"/><text x="473.0" y="86.8" class="small">P₃</text><circle cx="494.3" cy="55.7" r="7" class="ko"/><text x="504.3" y="47.7" class="small">P₄</text><circle cx="358.6" cy="126.1" r="7" class="acc"/><text x="368.6" y="118.1" class="small">Q</text><text x="420.0" y="256" text-anchor="middle" class="small" style="font-weight:bold">min-max : le plus proche est P₂ (bénigne)</text><text x="140" y="276" text-anchor="middle" class="small">l’aire (des centaines) écrase le rayon (des dizaines)</text></svg>
```

**2. Après normalisation min-max.** On ramène chaque variable entre 0 et 1, en utilisant le minimum et le maximum **de la base d’entraînement** ($P_1$ à $P_4$) : rayon entre 10 et 25 (amplitude 15), aire entre 200 et 600 (amplitude 400). La formule $x' = (x - \min)/(\max - \min)$ donne, par exemple pour $Q$ : rayon $(12 - 10)/15 = 0{,}133$, aire $(420 - 200)/400 = 0{,}55$.

| | $P_1$ | $P_2$ | $P_3$ | $P_4$ | $Q$ |
|---|---|---|---|---|---|
| $x'_1 = (x_1 - 10)/15$ | 0 | 0,133 | 0,8 | 1 | 0,133 |
| $x'_2 = (x_2 - 200)/400$ | 0 | 0,25 | 0,75 | 1 | 0,55 |
| $d'(Q, P_i)$ | 0,566 | 0,300 | 0,696 | 0,977 | |

Détail d’une distance, $Q$ à $P_2$ : écarts $0{,}133 - 0{,}133 = 0$ et $0{,}55 - 0{,}25 = 0{,}3$, donc $d' = \sqrt{0 + 0{,}09} = 0{,}300$. Nouvel ordre : $P_2$ (0,300), $P_1$ (0,566), $P_3$ (0,696), $P_4$ (0,977).

- $k = 1$ : $P_2$, bénigne → **bénigne**.
- $k = 3$ : $P_2$ (B), $P_1$ (B), $P_3$ (M) → **bénigne**.

L’algorithme **change d’avis**. Une fois les deux variables à la même échelle, le rayon compte autant que l’aire, et $Q$ a exactement le même rayon que $P_2$ : il ressemble aux tumeurs bénignes.

**3. Pourquoi $k$ impair ?** Avec deux classes et $k$ pair (par exemple 4), on peut avoir 2 voix contre 2 : il faudrait trancher arbitrairement. Un $k$ impair rend l’égalité impossible.

> [!warn] Normaliser avec quoi ?
> Les min et max (ou $\mu$, $\sigma$) se calculent sur le jeu d’**entraînement**, puis s’appliquent aussi au nouveau point.

> [!exam] À retenir
> - Distance à tous les points, $k$ plus proches, vote (classification) ou moyenne (régression).
> - $k = 1$ : surapprentissage ; $k = N$ : classe majoritaire ; $k$ impair en binaire.
> - Normaliser (min-max ou z-score) ; coût $O(m\,d)$ par prédiction ; malédiction de la dimension.
