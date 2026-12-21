## Pourquoi un « neurone artificiel » ?

Un ordinateur classique suit des règles écrites à la main : « si l’e-mail contient *gratuit*, c’est du spam ». Le problème, c’est que la plupart des décisions dépendent de **plusieurs indices à la fois**, chacun plus ou moins important. Le **perceptron** (Rosenblatt, 1958) est la machine la plus simple qui fasse ça : il **pèse** chaque indice, additionne, et décide « oui » si le total dépasse un seuil. Tous les réseaux de neurones modernes sont des assemblages de cette petite brique : la comprendre parfaitement, c’est comprendre la moitié du cours.

> [!def] L’idée en une phrase
> Un perceptron calcule un **score** $z$ = somme pondérée des entrées + un biais, puis passe ce score dans une **fonction d’activation** qui donne la sortie $\hat y$.

```svg Un perceptron à trois entrées : chaque entrée est multipliée par son poids, on additionne, on ajoute le biais, puis l’activation tranche
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 200" width="600">
<defs><marker id="ah-pe1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<circle cx="50" cy="40" r="18" class="box"/><text x="50" y="45" text-anchor="middle">x₁</text>
<circle cx="50" cy="100" r="18" class="box"/><text x="50" y="105" text-anchor="middle">x₂</text>
<circle cx="50" cy="160" r="18" class="box"/><text x="50" y="165" text-anchor="middle">x₃</text>
<path d="M68,44 L232,92" class="ln" marker-end="url(#ah-pe1)"/><path d="M68,100 L230,100" class="ln" marker-end="url(#ah-pe1)"/><path d="M68,156 L232,108" class="ln" marker-end="url(#ah-pe1)"/>
<text x="140" y="56" class="small t-acc">w₁</text><text x="140" y="94" class="small t-acc">w₂</text><text x="140" y="142" class="small t-acc">w₃</text>
<circle cx="265" cy="100" r="32" class="acc"/><text x="265" y="96" text-anchor="middle" style="font-size:18px">Σ</text><text x="265" y="116" text-anchor="middle" class="small">+ b</text>
<path d="M297,100 L350,100" class="ln" marker-end="url(#ah-pe1)"/><text x="322" y="92" text-anchor="middle" class="small">z</text>
<rect x="352" y="76" width="80" height="48" rx="6" class="box2"/><text x="392" y="105" text-anchor="middle">f(z)</text>
<path d="M432,100 L490,100" class="ln" marker-end="url(#ah-pe1)"/><text x="510" y="105">ŷ</text>
<text x="265" y="160" text-anchor="middle" class="small">agrégation : z = w·x + b</text>
<text x="392" y="145" text-anchor="middle" class="small">activation</text>
</svg>
```

## Anatomie d’un perceptron

| Élément | Rôle |
|---|---|
| **entrées** $x_i$ | les données brutes |
| **poids** $w_i$ | importance accordée à chaque entrée : un poids fort amplifie le signal, un poids négatif le combat |
| **biais** $b$ | seuil de tolérance de base (le seuil de déclenchement vaut $-b$) |
| **agrégation** | produit scalaire : $z = \sum_{i=1}^n w_i x_i + b = w \cdot x + b$ |
| **activation** $f$ | tranche pour donner la sortie $\hat y = f(z)$ |

> [!ex] Aller au cinéma ?
> $x_1$ = film d’action, $x_2$ = durée < 2 h, $x_3$ = version originale. Fan d’action un peu pressé : $w_1 = 5$, $w_2 = 4$. Préfère le français : $w_3 = -10$. Fatigué : $b = -8$.
> - action, court, en français : $z = 5 + 4 - 8 = 1 \ge 0$ → **on y va** ;
> - action, court, en VO : $z = 5 + 4 - 10 - 8 = -9$ → non ;
> - action seul : $z = 5 - 8 = -3$ → non. Le biais très négatif exige beaucoup d’arguments positifs.

**Pourquoi un biais ?** Sans lui, le score d’une entrée nulle $x = (0, \dots, 0)$ vaudrait toujours $0$ : le neurone ne pourrait pas décider « non » quand il n’a aucun indice. Le biais déplace le seuil : le neurone s’active quand $w \cdot x \ge -b$. Un biais très négatif = un neurone **exigeant**, un biais positif = un neurone qui dit oui facilement.

**Comment calculer le score, étape par étape.** On multiplie chaque entrée par **son** poids (la 1ʳᵉ entrée par le 1ᵉʳ poids, la 2ᵉ par le 2ᵉ…), on additionne tous ces produits, puis on ajoute le biais. On écrit chaque produit séparément : c’est là que se glissent les erreurs de signe.

$$
z = \underbrace{w_1 x_1}_{\text{1er produit}} + \underbrace{w_2 x_2}_{\text{2e produit}} + \dots + \underbrace{w_n x_n}_{\text{n-ième produit}} + b
$$

Ensuite seulement on applique l’activation : avec Heaviside, on regarde juste le **signe** de $z$ ($z \ge 0$ donne 1, $z < 0$ donne 0).

> [!ex] Exercice type (corrigé du cours)
> $w = (1{,}5\,;\,-2\,;\,0{,}5)$, $b = -1$, Heaviside.
> - $P_1 = (2, 1, 0)$ : les produits sont $1{,}5 \times 2 = 3$, $\;-2 \times 1 = -2$, $\;0{,}5 \times 0 = 0$. Leur somme vaut $1$, plus le biais $-1$ : $z = 0$. Avec Heaviside, « 1 si $z \ge 0$ », donc $\hat y = 1$ (le point est **exactement sur la frontière**, et l’égalité compte du côté 1) ;
> - $P_2 = (0, 1, 4)$ : produits $0$, $\;-2$, $\;0{,}5 \times 4 = 2$ ; somme $0$, plus le biais : $z = -1 < 0$, donc $\hat y = 0$ ;
> - $P_3 = (1, 0, 1)$ : produits $1{,}5$, $\;0$, $\;0{,}5$ ; somme $2$, plus le biais : $z = 1 \ge 0$, donc $\hat y = 1$.

## Les fonctions d’activation

Le score $z$ peut valoir n’importe quel réel. L’activation le transforme en une sortie exploitable : un « oui / non » (Heaviside), une **probabilité** (sigmoïde), etc. Toutes sont croissantes : plus le score est grand, plus la sortie est grande.

```svg Allure des quatre activations usuelles (z en abscisse de −4 à 4) : l’échelon saute brutalement, la sigmoïde et tanh lissent ce saut, ReLU coupe les négatifs
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 140" width="600"><path d="M10,97.1 L140,97.1" class="ln" style="stroke-opacity:0.4"/><path d="M75.0,20 L75.0,110" class="ln" style="stroke-opacity:0.4"/><path d="M10.0,97.1 L11.3,97.1 L12.6,97.1 L13.9,97.1 L15.2,97.1 L16.5,97.1 L17.8,97.1 L19.1,97.1 L20.4,97.1 L21.7,97.1 L23.0,97.1 L24.3,97.1 L25.6,97.1 L26.9,97.1 L28.2,97.1 L29.5,97.1 L30.8,97.1 L32.1,97.1 L33.4,97.1 L34.7,97.1 L36.0,97.1 L37.3,97.1 L38.6,97.1 L39.9,97.1 L41.2,97.1 L42.5,97.1 L43.8,97.1 L45.1,97.1 L46.4,97.1 L47.7,97.1 L49.0,97.1 L50.3,97.1 L51.6,97.1 L52.9,97.1 L54.2,97.1 L55.5,97.1 L56.8,97.1 L58.1,97.1 L59.4,97.1 L60.7,97.1 L62.0,97.1 L63.3,97.1 L64.6,97.1 L65.9,97.1 L67.2,97.1 L68.5,97.1 L69.8,97.1 L71.1,97.1 L72.4,97.1 L73.7,97.1 L75.0,32.9 L76.3,32.9 L77.6,32.9 L78.9,32.9 L80.2,32.9 L81.5,32.9 L82.8,32.9 L84.1,32.9 L85.4,32.9 L86.7,32.9 L88.0,32.9 L89.3,32.9 L90.6,32.9 L91.9,32.9 L93.2,32.9 L94.5,32.9 L95.8,32.9 L97.1,32.9 L98.4,32.9 L99.7,32.9 L101.0,32.9 L102.3,32.9 L103.6,32.9 L104.9,32.9 L106.2,32.9 L107.5,32.9 L108.8,32.9 L110.1,32.9 L111.4,32.9 L112.7,32.9 L114.0,32.9 L115.3,32.9 L116.6,32.9 L117.9,32.9 L119.2,32.9 L120.5,32.9 L121.8,32.9 L123.1,32.9 L124.4,32.9 L125.7,32.9 L127.0,32.9 L128.3,32.9 L129.6,32.9 L130.9,32.9 L132.2,32.9 L133.5,32.9 L134.8,32.9 L136.1,32.9 L137.4,32.9 L138.7,32.9 L140.0,32.9" class="ln-acc"/><text x="75.0" y="130" text-anchor="middle" class="small">Heaviside</text><path d="M160,97.1 L290,97.1" class="ln" style="stroke-opacity:0.4"/><path d="M225.0,20 L225.0,110" class="ln" style="stroke-opacity:0.4"/><path d="M160.0,96.0 L161.3,95.9 L162.6,95.8 L163.9,95.7 L165.2,95.6 L166.5,95.4 L167.8,95.3 L169.1,95.1 L170.4,95.0 L171.7,94.8 L173.0,94.6 L174.3,94.4 L175.6,94.2 L176.9,94.0 L178.2,93.7 L179.5,93.5 L180.8,93.2 L182.1,92.9 L183.4,92.5 L184.7,92.2 L186.0,91.8 L187.3,91.4 L188.6,91.0 L189.9,90.5 L191.2,90.0 L192.5,89.5 L193.8,88.9 L195.1,88.3 L196.4,87.7 L197.7,87.0 L199.0,86.3 L200.3,85.6 L201.6,84.8 L202.9,84.0 L204.2,83.2 L205.5,82.3 L206.8,81.3 L208.1,80.4 L209.4,79.3 L210.7,78.3 L212.0,77.2 L213.3,76.1 L214.6,74.9 L215.9,73.8 L217.2,72.6 L218.5,71.3 L219.8,70.1 L221.1,68.8 L222.4,67.6 L223.7,66.3 L225.0,65.0 L226.3,63.7 L227.6,62.4 L228.9,61.2 L230.2,59.9 L231.5,58.7 L232.8,57.4 L234.1,56.2 L235.4,55.1 L236.7,53.9 L238.0,52.8 L239.3,51.7 L240.6,50.7 L241.9,49.6 L243.2,48.7 L244.5,47.7 L245.8,46.8 L247.1,46.0 L248.4,45.2 L249.7,44.4 L251.0,43.7 L252.3,43.0 L253.6,42.3 L254.9,41.7 L256.2,41.1 L257.5,40.5 L258.8,40.0 L260.1,39.5 L261.4,39.0 L262.7,38.6 L264.0,38.2 L265.3,37.8 L266.6,37.5 L267.9,37.1 L269.2,36.8 L270.5,36.5 L271.8,36.3 L273.1,36.0 L274.4,35.8 L275.7,35.6 L277.0,35.4 L278.3,35.2 L279.6,35.0 L280.9,34.9 L282.2,34.7 L283.5,34.6 L284.8,34.4 L286.1,34.3 L287.4,34.2 L288.7,34.1 L290.0,34.0" class="ln-acc"/><text x="225.0" y="130" text-anchor="middle" class="small">sigmoïde</text><path d="M310,65.0 L440,65.0" class="ln" style="stroke-opacity:0.4"/><path d="M375.0,20 L375.0,110" class="ln" style="stroke-opacity:0.4"/><path d="M310.0,102.5 L311.3,102.5 L312.6,102.5 L313.9,102.5 L315.2,102.5 L316.5,102.4 L317.8,102.4 L319.1,102.4 L320.4,102.4 L321.7,102.4 L323.0,102.4 L324.3,102.4 L325.6,102.3 L326.9,102.3 L328.2,102.3 L329.5,102.2 L330.8,102.2 L332.1,102.1 L333.4,102.1 L334.7,102.0 L336.0,101.9 L337.3,101.8 L338.6,101.7 L339.9,101.5 L341.2,101.3 L342.5,101.2 L343.8,100.9 L345.1,100.7 L346.4,100.3 L347.7,100.0 L349.0,99.6 L350.3,99.1 L351.6,98.5 L352.9,97.9 L354.2,97.1 L355.5,96.3 L356.8,95.3 L358.1,94.2 L359.4,92.9 L360.7,91.5 L362.0,89.9 L363.3,88.1 L364.6,86.2 L365.9,84.0 L367.2,81.7 L368.5,79.2 L369.8,76.6 L371.1,73.8 L372.4,70.9 L373.7,68.0 L375.0,65.0 L376.3,62.0 L377.6,59.1 L378.9,56.2 L380.2,53.4 L381.5,50.8 L382.8,48.3 L384.1,46.0 L385.4,43.8 L386.7,41.9 L388.0,40.1 L389.3,38.5 L390.6,37.1 L391.9,35.8 L393.2,34.7 L394.5,33.7 L395.8,32.9 L397.1,32.1 L398.4,31.5 L399.7,30.9 L401.0,30.4 L402.3,30.0 L403.6,29.7 L404.9,29.3 L406.2,29.1 L407.5,28.8 L408.8,28.7 L410.1,28.5 L411.4,28.3 L412.7,28.2 L414.0,28.1 L415.3,28.0 L416.6,27.9 L417.9,27.9 L419.2,27.8 L420.5,27.8 L421.8,27.7 L423.1,27.7 L424.4,27.7 L425.7,27.6 L427.0,27.6 L428.3,27.6 L429.6,27.6 L430.9,27.6 L432.2,27.6 L433.5,27.6 L434.8,27.5 L436.1,27.5 L437.4,27.5 L438.7,27.5 L440.0,27.5" class="ln-acc"/><text x="375.0" y="130" text-anchor="middle" class="small">tanh</text><path d="M460,100.4 L590,100.4" class="ln" style="stroke-opacity:0.4"/><path d="M525.0,20 L525.0,110" class="ln" style="stroke-opacity:0.4"/><path d="M460.0,100.4 L461.3,100.4 L462.6,100.4 L463.9,100.4 L465.2,100.4 L466.5,100.4 L467.8,100.4 L469.1,100.4 L470.4,100.4 L471.7,100.4 L473.0,100.4 L474.3,100.4 L475.6,100.4 L476.9,100.4 L478.2,100.4 L479.5,100.4 L480.8,100.4 L482.1,100.4 L483.4,100.4 L484.7,100.4 L486.0,100.4 L487.3,100.4 L488.6,100.4 L489.9,100.4 L491.2,100.4 L492.5,100.4 L493.8,100.4 L495.1,100.4 L496.4,100.4 L497.7,100.4 L499.0,100.4 L500.3,100.4 L501.6,100.4 L502.9,100.4 L504.2,100.4 L505.5,100.4 L506.8,100.4 L508.1,100.4 L509.4,100.4 L510.7,100.4 L512.0,100.4 L513.3,100.4 L514.6,100.4 L515.9,100.4 L517.2,100.4 L518.5,100.4 L519.8,100.4 L521.1,100.4 L522.4,100.4 L523.7,100.4 L525.0,100.4 L526.3,98.9 L527.6,97.4 L528.9,95.8 L530.2,94.3 L531.5,92.8 L532.8,91.2 L534.1,89.7 L535.4,88.2 L536.7,86.6 L538.0,85.1 L539.3,83.6 L540.6,82.0 L541.9,80.5 L543.2,79.0 L544.5,77.4 L545.8,75.9 L547.1,74.4 L548.4,72.9 L549.7,71.3 L551.0,69.8 L552.3,68.3 L553.6,66.7 L554.9,65.2 L556.2,63.7 L557.5,62.1 L558.8,60.6 L560.1,59.1 L561.4,57.5 L562.7,56.0 L564.0,54.5 L565.3,52.9 L566.6,51.4 L567.9,49.9 L569.2,48.3 L570.5,46.8 L571.8,45.3 L573.1,43.7 L574.4,42.2 L575.7,40.7 L577.0,39.1 L578.3,37.6 L579.6,36.1 L580.9,34.6 L582.2,33.0 L583.5,31.5 L584.8,30.0 L586.1,28.4 L587.4,26.9 L588.7,25.4 L590.0,23.8" class="ln-acc"/><text x="525.0" y="130" text-anchor="middle" class="small">ReLU</text></svg>
```


| Fonction | Formule | Sortie | Remarques |
|---|---|---|---|
| **Heaviside** (échelon) | $1$ si $z \ge 0$, sinon $0$ | $\{0, 1\}$ | perceptron d’origine ; dérivée nulle presque partout → **inutilisable** pour la descente de gradient |
| **sigmoïde** | $\sigma(z) = \dfrac{1}{1 + e^{-z}}$ | $]0, 1[$ | probabilité ; $\sigma(0) = 0{,}5$ ; $\sigma'(z) = \sigma(z)(1 - \sigma(z))$, **maximum 0,25** en $z = 0$ |
| **tanh** | $\dfrac{e^z - e^{-z}}{e^z + e^{-z}}$ | $]-1, 1[$ | centrée en 0 ; dérivée maximale **1** |
| **ReLU** | $\max(0, z)$ | $[0, +\infty[$ | dérivée 1 si $z > 0$ : pas d’évanouissement du gradient, standard dans les couches cachées |
| **softmax** | $\dfrac{e^{z_i}}{\sum_j e^{z_j}}$ | probabilités sommant à 1 | couche de sortie pour $N$ classes |

> [!def] D’où vient la dérivée de la sigmoïde ?
> $\sigma(z) = (1 + e^{-z})^{-1}$, donc $\sigma'(z) = \dfrac{e^{-z}}{(1 + e^{-z})^2} = \underbrace{\dfrac{1}{1 + e^{-z}}}_{\sigma(z)} \cdot \underbrace{\dfrac{e^{-z}}{1 + e^{-z}}}_{1 - \sigma(z)}$.
> Le produit $s(1 - s)$ avec $s \in\, ]0, 1[$ est maximal pour $s = 0{,}5$ (sommet de la parabole), d’où **$\sigma'(z) \le 0{,}25$**. Ce petit chiffre explique plus tard l’**évanouissement du gradient** : on multiplie des nombres ≤ 0,25 couche après couche.

> [!tip] Valeurs de la sigmoïde à connaître
> | $z$ | −6 | −3 | −2 | −1 | −0,5 | 0 | 0,5 | 1 | 2 | 3 | 6 |
> |---|---|---|---|---|---|---|---|---|---|---|---|
> | $\sigma(z)$ | 0,0025 | 0,0474 | 0,1192 | 0,2689 | 0,3775 | 0,5 | 0,6225 | 0,7311 | 0,8808 | 0,9526 | 0,9975 |
>
> Symétrie : $\sigma(-z) = 1 - \sigma(z)$. Au-delà de $|z| \approx 5$, la sigmoïde **sature** (dérivée quasi nulle).

> [!enonce] TD 1, exercice 1 — Calcul de la sortie d’un neurone
> Un neurone a 3 entrées $x_1 = 0{,}5$, $x_2 = -1$, $x_3 = 2$, de poids $w_1 = 0{,}2$, $w_2 = -0{,}5$, $w_3 = 1$, et un biais $b = 0{,}1$. L’activation est la fonction seuil ($f(x) = 1$ si $x \ge 0$, 0 sinon).
>
> 1. Quelle est la sortie du neurone ?
> 2. Même question si l’activation était la sigmoïde $f(x) = \dfrac{1}{1 + e^{-x}}$.

**Correction du TD 1, exercice 1.**

*Étape 1 — les produits entrée × poids.* $\;0{,}5 \times 0{,}2 = 0{,}1$ ; $\;(-1) \times (-0{,}5) = +0{,}5$ (moins par moins donne plus) ; $\;2 \times 1 = 2$.

*Étape 2 — la somme plus le biais.*

$$
z = 0{,}1 + 0{,}5 + 2 + \underbrace{0{,}1}_{b} = 2{,}7
$$

*Étape 3 — l’activation.*

1. Fonction seuil : $z = 2{,}7 \ge 0$, donc la sortie vaut **1**.
2. Sigmoïde : $\sigma(2{,}7) = \dfrac{1}{1 + e^{-2{,}7}} = \dfrac{1}{1 + 0{,}0672} \approx$ **0,937**.

Les deux disent « oui », mais la sigmoïde donne en plus une **nuance** : 0,937 se lit « oui à environ 94 % ». La fonction seuil, elle, ne distingue pas un score de 0,01 d’un score de 100.

## La frontière de décision

Avec deux entrées, chaque exemple est un **point du plan** $(x_1, x_2)$. Le perceptron répond 1 quand $z \ge 0$ et 0 quand $z < 0$ : il bascule exactement sur la ligne où **le score est nul**. On isole $x_2$ pour obtenir l’équation d’une droite :

$$
w_1 x_1 + w_2 x_2 + b = 0 \iff x_2 = -\frac{w_1}{w_2} x_1 - \frac{b}{w_2} \quad (w_2 \ne 0)
$$

En dimension $n$, c’est un **hyperplan**. Le perceptron sait séparer deux classes **linéairement séparables**, rien de plus.

**Pourquoi le vecteur des poids $w$ est-il perpendiculaire à la frontière ?** Prenons deux points $x$ et $x'$ situés tous les deux sur la frontière. Par définition de la frontière, leur score est nul : $w \cdot x + b = 0$ et $w \cdot x' + b = 0$. En soustrayant ces deux égalités, le biais disparaît :

$$
w \cdot x - w \cdot x' = 0 \iff w \cdot (x - x') = 0
$$

Or $x - x'$ est un vecteur qui va d’un point de la droite à un autre, donc un vecteur **dirigé le long de la droite**. Un produit scalaire nul signifie « perpendiculaires » : $w$ est donc perpendiculaire à la frontière. Il pointe vers le côté de la classe 1, car c’est en avançant dans la direction de $w$ que le score $w \cdot x + b$ augmente.

**Distance d’un point à la frontière.** On a souvent besoin de savoir si un point est classé « de justesse » ou « largement ». La distance (la longueur du plus court chemin jusqu’à la droite) se calcule ainsi :

$$
d = \frac{|w \cdot x + b|}{\lVert w \rVert} \qquad \text{avec } \lVert w \rVert = \sqrt{w_1^2 + w_2^2 + \dots + w_n^2}
$$

Au numérateur, on retrouve le score $z$ en valeur absolue (une distance est toujours positive) ; on divise par la longueur de $w$ pour que le résultat ne dépende pas de l’échelle des poids (multiplier $w$ et $b$ par 10 ne déplace pas la droite, et ne doit donc pas changer la distance). Le **signe** de $z$, lui, indique de quel côté de la frontière se trouve le point.

> [!ex] Deux exemples
> - **Cours** : $w_1 = 2$, $w_2 = -1$, $b = -4$. La frontière est $2x_1 - x_2 - 4 = 0$ ; on isole $x_2$ : $x_2 = 2x_1 - 4$ (une droite de pente 2). Longueur de $w$ : $\lVert w \rVert = \sqrt{2^2 + (-1)^2} = \sqrt 5$.
> - **Exercice** : $w = (3, 2)$, $b = -6$. Frontière $3x_1 + 2x_2 - 6 = 0$, soit $x_2 = -1{,}5\,x_1 + 3$. Pour la tracer, on cherche où elle coupe les axes : avec $x_1 = 0$ on trouve $x_2 = 3$, avec $x_2 = 0$ on trouve $x_1 = 2$ ; la droite passe donc par $(0, 3)$ et $(2, 0)$.
>
> On classe ensuite trois points en calculant leur score :
> - $(0,0)$ : $z = 3 \times 0 + 2 \times 0 - 6 = -6 < 0$ → classe 0 ;
> - $(1,1)$ : $z = 3 + 2 - 6 = -1 < 0$ → classe 0 (de peu) ;
> - $(2,2)$ : $z = 6 + 4 - 6 = 4 \ge 0$ → classe 1. Sa distance à la frontière vaut $\dfrac{|4|}{\sqrt{3^2 + 2^2}} = \dfrac{4}{\sqrt{13}} \approx 1{,}109$.

```svg Frontière du perceptron w = (3, 2), b = −6 : la zone verte est classée 1, les trois points tests sont placés avec leur score
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 240" width="500"><path d="M50,210 L248.0,210" class="ln"/><path d="M50,210 L50,12.0" class="ln"/><text x="50" y="226" text-anchor="middle" class="small">0</text><text x="40" y="214" text-anchor="end" class="small">0</text><text x="110" y="226" text-anchor="middle" class="small">1</text><text x="40" y="154" text-anchor="end" class="small">1</text><text x="170" y="226" text-anchor="middle" class="small">2</text><text x="40" y="94" text-anchor="end" class="small">2</text><text x="230" y="226" text-anchor="middle" class="small">3</text><text x="40" y="34" text-anchor="end" class="small">3</text><path d="M50,30 L170,210 L248.0,210 L248.0,12.0 L50,12.0 z" class="ok" style="fill-opacity:0.5;stroke:none"/><path d="M44.0,21.0 L182.0,228.0" class="ln-acc"/><circle cx="50" cy="210" r="6" class="box"/><text x="60" y="202" class="small">(0,0) : z = −6</text><circle cx="110" cy="150" r="6" class="box"/><text x="120" y="142" class="small">(1,1) : z = −1</text><circle cx="170" cy="90" r="6" class="acc"/><text x="180" y="82" class="small">(2,2) : z = 4</text><text x="194.0" y="30" class="small t-ok">classe 1 (z ≥ 0)</text><text x="62" y="100" class="small">classe 0</text><text x="265" y="60" class="small t-acc">frontière 3x₁ + 2x₂ − 6 = 0</text><text x="265" y="78" class="small t-acc">soit x₂ = −1,5 x₁ + 3</text></svg>
```

> [!warn] Diviser par $w_2$
> Si $w_2 < 0$, la zone de classe 1 est **sous** la droite. Toujours vérifier avec un point test (par exemple l’origine, $z = b$).

## Les portes logiques

Un perceptron peut imiter les portes logiques de l’électronique (ET, OU…). La méthode tient en trois idées.

1. **Les entrées ne valent que 0 ou 1.** Avec les poids $(1, 1)$, la somme $x_1 + x_2$ ne peut donc valoir que 0 (aucune entrée à 1), 1 (une seule) ou 2 (les deux).
2. **On choisit où placer le seuil.** Le neurone dit « oui » quand $x_1 + x_2 + b \ge 0$, c’est-à-dire quand $x_1 + x_2 \ge -b$. Le nombre $-b$ joue donc le rôle de seuil.
3. **Pour ET**, on veut « oui » seulement quand la somme vaut 2 : il faut un seuil **strictement entre 1 et 2**, par exemple 1,5, donc $b = -1{,}5$. **Pour OU**, on veut « oui » dès que la somme vaut 1 : seuil entre 0 et 1, par exemple 0,5, donc $b = -0{,}5$.

Les portes « inversées » (NAND = non-ET, NOR = non-OU) disent exactement le contraire : il suffit de changer **tous les signes** (poids et biais).

> [!ex] Vérifier la porte ET avec $w = (1, 1)$, $b = -1{,}5$
> - $(0,0)$ : $z = 0 + 0 - 1{,}5 = -1{,}5 < 0$ → 0 ;
> - $(0,1)$ et $(1,0)$ : $z = 1 - 1{,}5 = -0{,}5 < 0$ → 0 ;
> - $(1,1)$ : $z = 2 - 1{,}5 = 0{,}5 \ge 0$ → 1. C’est bien la table de ET.

| Porte | $w$ | $b$ | Condition d’activation |
|---|---|---|---|
| **ET** | $(1, 1)$ | $-1{,}5$ | $x_1 + x_2 \ge 1{,}5$ |
| **OU** | $(1, 1)$ | $-0{,}5$ | $x_1 + x_2 \ge 0{,}5$ |
| **NAND** | $(-1, -1)$ | $1{,}5$ | $x_1 + x_2 \le 1{,}5$ |
| **NOR** | $(-1, -1)$ | $0{,}5$ | $x_1 + x_2 \le 0{,}5$ |
| **NON** | $-1$ | $0{,}5$ | $x \le 0{,}5$ |
| **majorité** (3 entrées) | $(1, 1, 1)$ | $-1{,}5$ | au moins 2 entrées à 1 (tout $b \in [-2, -1[$ convient) |

**Les valeurs ne sont pas uniques.** Si l’on multiplie poids et biais par un même nombre positif (par exemple tout par 2 : $w = (2, 2)$, $b = -3$ pour ET), le signe de $z$ ne change jamais, donc la porte reste la même. Ce qui compte, c’est que le seuil $-b$ tombe **strictement entre** les sommes à séparer. Attention au cas d’égalité : avec la règle « 1 si $z \ge 0$ », un point qui donne exactement $z = 0$ est classé 1 ; un seuil égal à une somme possible est donc risqué.

## Pourquoi le XOR est impossible

XOR vaut 1 quand **exactement une** entrée vaut 1. Dessinons les quatre cas : les points « 1 » sont en diagonale, les points « 0 » sur l’autre diagonale. Une droite coupe le plan en deux demi-plans… et aucune ne peut mettre les deux diagonales de part et d’autre.

```svg À gauche, ET : une droite isole (1,1). À droite, XOR : les points verts (sortie 1) et rouges (sortie 0) sont croisés, aucune droite ne les sépare
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 220" width="560"><circle cx="70" cy="150" r="10" class="ko"/><text x="70" y="178" text-anchor="middle" class="small">(0,0)</text><circle cx="70" cy="60" r="10" class="ko"/><text x="70" y="88" text-anchor="middle" class="small">(0,1)</text><circle cx="160" cy="150" r="10" class="ko"/><text x="160" y="178" text-anchor="middle" class="small">(1,0)</text><circle cx="160" cy="60" r="10" class="ok"/><text x="160" y="88" text-anchor="middle" class="small">(1,1)</text><path d="M62,7 L213,158" class="ln-acc"/><text x="115" y="205" text-anchor="middle" class="small" style="font-weight:bold">ET : séparable</text><circle cx="350" cy="150" r="10" class="ko"/><text x="350" y="178" text-anchor="middle" class="small">(0,0)</text><circle cx="350" cy="60" r="10" class="ok"/><text x="350" y="88" text-anchor="middle" class="small">(0,1)</text><circle cx="440" cy="150" r="10" class="ok"/><text x="440" y="178" text-anchor="middle" class="small">(1,0)</text><circle cx="440" cy="60" r="10" class="ko"/><text x="440" y="88" text-anchor="middle" class="small">(1,1)</text><path d="M385,30 L405,190" class="ln-ko dash"/><text x="420" y="25" class="small t-ko">aucune droite ne marche</text><text x="395" y="205" text-anchor="middle" class="small" style="font-weight:bold">XOR : non séparable</text></svg>
```

**Preuve algébrique.** Supposons qu’un perceptron calcule XOR :

- $(0,0) \to 0$ : $b < 0$ ;
- $(1,0) \to 1$ : $w_1 + b \ge 0$ ; $(0,1) \to 1$ : $w_2 + b \ge 0$ ;
- $(1,1) \to 0$ : $w_1 + w_2 + b < 0$.

On additionne les deux conditions du milieu, $w_1 + b \ge 0$ et $w_2 + b \ge 0$ :

$$
w_1 + w_2 + 2b \ge 0 \quad\text{donc}\quad w_1 + w_2 + b \ge -b
$$

Or la première condition dit $b < 0$, donc $-b > 0$. On obtient $w_1 + w_2 + b > 0$, ce qui **contredit** la dernière condition ($w_1 + w_2 + b < 0$). Aucun choix de $w_1$, $w_2$, $b$ ne peut satisfaire les quatre lignes à la fois : un perceptron seul ne peut pas calculer XOR.

Géométriquement, c’est ce que montre le dessin : aucune droite ne sépare $\{(0,1), (1,0)\}$ de $\{(0,0), (1,1)\}$. Cet argument (Minsky et Papert, 1969) a longtemps freiné la recherche sur les réseaux de neurones. La solution est d’ajouter une **couche cachée** : plusieurs neurones intermédiaires, puis un neurone qui combine leurs réponses (voir le chapitre sur les réseaux).

## Combien de paramètres ?

Un **paramètre**, c’est un nombre que le réseau doit régler : chaque poids et chaque biais en est un. Compter les paramètres dit donc combien de « boutons » il faudrait tourner, et donne une idée de la taille du modèle.

**Pour un seul neurone** à $n_{in}$ entrées : il a un poids par entrée, soit $n_{in}$ poids, plus **un** biais. Total : $n_{in} + 1$ paramètres.

**Pour une couche** de $n_{out}$ neurones, chacun recevant les mêmes $n_{in}$ entrées : chaque neurone a ses propres $n_{in} + 1$ paramètres, donc

$$
\text{paramètres d’une couche} = n_{out} \times (n_{in} + 1) = \underbrace{n_{out} \times n_{in}}_{\text{poids}} + \underbrace{n_{out}}_{\text{biais}}
$$

On range les poids dans une matrice $W$ à $n_{out}$ lignes (une par neurone) et $n_{in}$ colonnes (une par entrée), et les biais dans un vecteur de taille $n_{out}$.

> [!ex] Un réseau pour reconnaître des chiffres manuscrits
> Une image de $28 \times 28$ pixels contient $28 \times 28 = 784$ pixels : le réseau reçoit donc **784 entrées**. On utilise une couche cachée de 100 neurones, puis un neurone de sortie.
> - Couche cachée : $784$ entrées, $100$ neurones → $784 \times 100$ poids $+ 100$ biais $= 78\,500$ paramètres.
> - Couche de sortie : elle reçoit les $100$ sorties de la couche cachée, $1$ neurone → $100$ poids $+ 1$ biais $= 101$ paramètres.
> - Total : $78\,500 + 101 = 78\,601$ paramètres.
>
> Personne ne peut régler 78 601 nombres à la main : c’est pour cela qu’il faut un algorithme qui **apprend** les poids à partir d’exemples (chapitre suivant).

> [!exam] À retenir
> - $z = w \cdot x + b$, puis $\hat y = f(z)$ ; avec Heaviside, $z = 0$ donne 1.
> - Frontière $w \cdot x + b = 0$ ; distance $|w \cdot x + b| / \lVert w \rVert$.
> - ET $(1,1,-1{,}5)$, OU $(1,1,-0{,}5)$, NAND $(-1,-1,1{,}5)$, NOR $(-1,-1,0{,}5)$.
> - XOR non linéairement séparable : un seul neurone ne suffit pas.
> - $\sigma'(z) = \sigma(z)(1-\sigma(z)) \le 0{,}25$.
