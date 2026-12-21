## Pourquoi cette leçon ?

On sait maintenant entraîner **un** neurone. Un vrai réseau en contient des milliers, rangés en couches. Deux questions : comment calculer la sortie (facile : couche après couche, c’est la **propagation avant**) et comment calculer le gradient de chaque poids, même ceux enfouis au fond du réseau (c’est la **rétropropagation**, l’algorithme qui a relancé les réseaux de neurones en 1986). L’idée clé : l’erreur commise en sortie est **renvoyée en arrière**, chaque neurone recevant sa « part de responsabilité ».

## Objectif du réseau multicouche (MLP)

Un perceptron isolé ne résout que des problèmes **linéairement séparables**. Le **MLP** (*Multi-Layer Perceptron*) projette l’entrée $X$ dans de **nouveaux espaces de représentation**, couche après couche, jusqu’à rendre le problème séparable.

**Les notations**, pour un réseau à $L$ couches numérotées $l = 1, \dots, L$ (l’exposant entre parenthèses est le **numéro de couche**, pas une puissance) :

| Symbole | Ce que c’est | Taille |
|---|---|---|
| $a^{(0)} = x$ | l’entrée du réseau (on la traite comme la « sortie de la couche 0 ») | $n_0$ valeurs |
| $n_l$ | le nombre de neurones de la couche $l$ | — |
| $W^{(l)}$ | les poids de la couche $l$ : une ligne par neurone de la couche, une colonne par neurone de la couche précédente | $n_l \times n_{l-1}$ |
| $b^{(l)}$ | les biais de la couche $l$, un par neurone | $n_l$ |
| $z^{(l)}$ | les scores (agrégations) de la couche $l$ | $n_l$ |
| $a^{(l)}$ | les activations (sorties) de la couche $l$ | $n_l$ |
| $g^{(l)}$ | la fonction d’activation de la couche $l$ (sigmoïde, ReLU…) | — |

**Propagation avant** (*forward*) : on part de l’entrée et on calcule chaque couche à partir de la précédente, pour $l = 1, \dots, L$. La sortie de la dernière couche est la prédiction :

$$
z^{(l)} = W^{(l)} a^{(l-1)} + b^{(l)}, \qquad a^{(l)} = g^{(l)}\big(z^{(l)}\big), \qquad \hat y = a^{(L)}
$$

> [!warn] Pourquoi une activation non linéaire
> Sans $g$ : $a^{(2)} = W^{(2)}(W^{(1)}x + b^{(1)}) + b^{(2)} = \underbrace{W^{(2)}W^{(1)}}_{\tilde W}x + \underbrace{W^{(2)}b^{(1)} + b^{(2)}}_{\tilde b}$. Autant de couches qu’on veut, cela reste **un modèle linéaire**.

## La rétropropagation

**Le problème.** Pour appliquer la descente de gradient, il faut $\partial L / \partial w$ pour **chaque** poids du réseau. Pour la couche de sortie, c’est le calcul du chapitre précédent. Mais un poids de la première couche agit sur la perte à travers toutes les couches suivantes : la chaîne d’engrenages est longue.

**L’astuce** est de calculer une quantité intermédiaire par neurone, appelée son **erreur** :

$$
\delta^{(l)} = \frac{\partial L}{\partial z^{(l)}}
$$

« de combien la perte change si le score de ce neurone augmente un peu ». On calcule ces erreurs **de la sortie vers l’entrée** (d’où le nom *rétro*-propagation), chaque couche réutilisant celles de la couche suivante. Une fois les $\delta$ connus, les gradients des poids s’en déduisent immédiatement. Les quatre étapes :

1. **Erreur de la couche de sortie.** On applique la règle de la chaîne vue sur un neurone : $\delta^{(L)} = \dfrac{\partial L}{\partial a^{(L)}} \odot \dfrac{\partial a^{(L)}}{\partial z^{(L)}}$. Dans les deux cas usuels, le résultat est le même, très simple :
   - sigmoïde + entropie croisée : $\delta^{(L)} = \hat y - y$ (simplification vue au chapitre précédent) ;
   - sortie identité (pas d’activation) + erreur quadratique $\tfrac12(\hat y - y)^2$ : $\delta^{(L)} = \hat y - y$ aussi.
2. **Couches cachées** : un neurone caché n’a pas de « bonne réponse » à lui, on ne peut donc pas calculer son erreur directement. Mais il influence la sortie **à travers ses poids sortants** : sa part de responsabilité est l’erreur de chaque neurone suivant, pondérée par le poids qui les relie, puis multipliée par sa propre pente $g'$. Un neurone $j$ influence **tous** les neurones $k$ de la couche suivante, d’où la somme :
$$
\delta_j^{(l)} = \Big(\sum_k \delta_k^{(l+1)}\,w_{kj}^{(l+1)}\Big)\,g'\big(z_j^{(l)}\big) \iff \delta^{(l)} = \big(W^{(l+1)\top}\delta^{(l+1)}\big) \odot g'\big(z^{(l)}\big)
$$
   Pour la sigmoïde, $g'(z) = a(1 - a)$, où $a$ est l’activation déjà calculée pendant la passe avant : rien à recalculer.
3. **Gradients** :
$$
\frac{\partial L}{\partial W^{(l)}} = \delta^{(l)}\,\big(a^{(l-1)}\big)^\top \quad\Big(\frac{\partial L}{\partial w_{ji}} = \delta_j\,a_i^{(l-1)}\Big),\qquad \frac{\partial L}{\partial b^{(l)}} = \delta^{(l)}
$$
4. **Mise à jour** : $W^{(l)} \leftarrow W^{(l)} - \alpha\,\partial L/\partial W^{(l)}$, $b^{(l)} \leftarrow b^{(l)} - \alpha\,\partial L/\partial b^{(l)}$.

**Trois remarques pratiques.**

- Le symbole $\odot$ désigne le produit **terme à terme** (on multiplie les composantes une à une : $(2, 3) \odot (4, 5) = (8, 15)$).
- $\partial L/\partial W^{(l)}$ a **la même taille** que $W^{(l)}$ (un gradient par poids) : c’est un bon moyen de détecter une erreur de calcul.
- Heaviside est exclue : sa dérivée est nulle presque partout, donc tous les $\delta$ seraient nuls et rien n’apprendrait.

> [!ex] Réseau 2-2-1, un exemple (sigmoïdes, entropie croisée)
> $x = (1, 0)$, $y = 1$, $\alpha = 0{,}5$ ; lignes de $W_1$ : $(0{,}5\,;\,-0{,}4)$ et $(0{,}3\,;\,0{,}8)$ ; $b_1 = (0{,}1\,;\,-0{,}2)$ ; $w_{out} = (0{,}7\,;\,-0{,}6)$, $b_{out} = 0{,}05$.
>
> **Passe avant** (on calcule et on **garde** chaque valeur, elles resservent pour la passe arrière).
> - Neurone caché 1 : $z_1 = 0{,}5 \times 1 + (-0{,}4) \times 0 + 0{,}1 = 0{,}6$, donc $a_1 = \sigma(0{,}6) = 0{,}6457$.
> - Neurone caché 2 : $z_2 = 0{,}3 \times 1 + 0{,}8 \times 0 - 0{,}2 = 0{,}1$, donc $a_2 = \sigma(0{,}1) = 0{,}5250$.
> - Sortie : $z_{out} = 0{,}7 \times 0{,}6457 + (-0{,}6) \times 0{,}5250 + 0{,}05 = 0{,}1870$, donc $\hat y = \sigma(0{,}1870) = 0{,}5466$.
> - Perte : $y = 1$, donc $L = -\ln 0{,}5466 = 0{,}6040$.
>
> **Passe arrière**, de la sortie vers l’entrée.
> - *Erreur de sortie* : $\delta_{out} = \hat y - y = 0{,}5466 - 1 = -0{,}4534$ (négative : il faut faire monter $\hat y$).
> - *Gradients de la sortie* : $\partial L/\partial w_{out,j} = \delta_{out} \times a_j$, soit $-0{,}4534 \times 0{,}6457 = -0{,}2927$ et $-0{,}4534 \times 0{,}5250 = -0{,}2380$ ; pour le biais, $\partial L/\partial b_{out} = \delta_{out} = -0{,}4534$.
> - *Erreurs des neurones cachés* : $\delta_j = \delta_{out} \times w_{out,j} \times a_j(1 - a_j)$ (erreur suivante × poids qui relie × pente locale). Pentes : $a_1(1 - a_1) = 0{,}6457 \times 0{,}3543 = 0{,}2288$ et $a_2(1-a_2) = 0{,}5250 \times 0{,}4750 = 0{,}2494$. Donc $\delta_1 = -0{,}4534 \times 0{,}7 \times 0{,}2288 = -0{,}0726$ et $\delta_2 = -0{,}4534 \times (-0{,}6) \times 0{,}2494 = +0{,}0678$.
> - *Gradients de la couche cachée* : $\partial L/\partial w_{ji} = \delta_j \times x_i$. Avec $x = (1, 0)$ : ligne 1 $(-0{,}0726\,;\,0)$, ligne 2 $(0{,}0678\,;\,0)$. La 2ᵉ colonne est nulle car $x_2 = 0$ : une entrée éteinte ne fait pas bouger ses poids. Les gradients des biais cachés sont $\delta_1$ et $\delta_2$.
>
> **Mise à jour** (chaque paramètre moins $\alpha = 0{,}5$ fois son gradient) : $w_{out} = (0{,}7 + 0{,}1464\,;\,-0{,}6 + 0{,}1190) = (0{,}8464\,;\,-0{,}4810)$, $b_{out} = 0{,}05 + 0{,}2267 = 0{,}2767$ ; lignes de $W_1$ : $(0{,}5363\,;\,-0{,}4)$ et $(0{,}2661\,;\,0{,}8)$ ; $b_1 = (0{,}1363\,;\,-0{,}2339)$.
>
> **Vérification** : $\hat y = 0{,}6440$, $L = 0{,}4401$ < 0,6040. Un contrôle par différences finies redonne les mêmes gradients.

```svg Le réseau 2-2-1 de l’exemple : au-dessus des neurones, les activations de la passe avant ; dans les cercles, les erreurs δ calculées en remontant
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 270" width="580"><defs><marker id="ah-bp1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-bp2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><circle cx="60" cy="60" r="26" class="box"/><text x="60" y="26" text-anchor="middle" class="small">x₁ = 1</text><circle cx="60" cy="190" r="26" class="box"/><text x="60" y="156" text-anchor="middle" class="small">x₂ = 0</text><circle cx="280" cy="60" r="26" class="box2"/><text x="280" y="26" text-anchor="middle" class="small">a₁ = 0,646</text><circle cx="280" cy="190" r="26" class="box2"/><text x="280" y="156" text-anchor="middle" class="small">a₂ = 0,525</text><circle cx="500" cy="125" r="26" class="acc"/><text x="500" y="91" text-anchor="middle" class="small">ŷ = 0,547</text><path d="M86,60 L252,60" class="ln" marker-end="url(#ah-bp1)"/><path d="M82,73 L256,176" class="ln" marker-end="url(#ah-bp1)"/><path d="M82,177 L256,74" class="ln" marker-end="url(#ah-bp1)"/><path d="M86,190 L252,190" class="ln" marker-end="url(#ah-bp1)"/><path d="M305,67 L473,117" class="ln" marker-end="url(#ah-bp1)"/><path d="M305,183 L473,133" class="ln" marker-end="url(#ah-bp1)"/><text x="500" y="130" text-anchor="middle" class="small t-acc">−0,453</text><text x="280" y="65" text-anchor="middle" class="small t-acc">−0,073</text><text x="280" y="195" text-anchor="middle" class="small t-acc">+0,068</text><text x="390" y="78" class="small">w = 0,7</text><text x="390" y="182" class="small">w = −0,6</text><path d="M470,240 L320,240" class="ln-acc" marker-end="url(#ah-bp2)"/><text x="395" y="258" text-anchor="middle" class="small t-acc">δ remonte : × poids × a(1 − a)</text><text x="10" y="258" class="small">dans les cercles : δ = ∂L/∂z</text></svg>
```

> [!ex] Erreurs de la couche cachée
> Activations cachées $a = (0{,}8\,;\,0{,}3)$, poids de sortie $w_{out} = (2, -1)$, prédiction $\hat y = 0{,}7$, cible $y = 1$ (sigmoïde + entropie croisée).
> - $\delta_{out} = \hat y - y = -0{,}3$.
> - Gradients de sortie : $\delta_{out} \times a_j$, soit $-0{,}3 \times 0{,}8 = -0{,}24$ et $-0{,}3 \times 0{,}3 = -0{,}09$.
> - Pentes : $0{,}8 \times 0{,}2 = 0{,}16$ et $0{,}3 \times 0{,}7 = 0{,}21$.
> - $\delta_1 = -0{,}3 \times 2 \times 0{,}16 = -0{,}096$ ; $\delta_2 = -0{,}3 \times (-1) \times 0{,}21 = +0{,}063$.
>
> **Interprétation des signes** : le neurone 1 est relié à la sortie par un poids positif, le neurone 2 par un poids négatif. Pour faire monter $\hat y$, il faut donc faire **monter** $a_1$ ($\delta_1 < 0$ : la descente augmentera son score) et **baisser** $a_2$ ($\delta_2 > 0$).

## TD 1 ex. 4 et TD MLP : sortie identité, erreur quadratique

> [!enonce] TD 1 ex. 4 et TD MLP — Réseau à 2 couches
> Entrée $x = (x_1, x_2)$ ; couche cachée **sigmoïde** (TD 1 : 1 neurone de poids $w^{(1)} = (w^{(1)}_1, w^{(1)}_2)$ et biais $b^{(1)}$ ; TD MLP : 2 neurones, matrice $w^{(1)} = \begin{pmatrix} w_{11} & w_{12} \\ w_{21} & w_{22} \end{pmatrix}$, biais $b^{(1)} = (b_1, b_2)$) ; couche de sortie à 1 neurone $w^{(2)}$, $b^{(2)}$ **sans activation** (identité).
>
> 1. Schématiser la situation.
> 2. Écrire les équations de la propagation avant.
> 3. Avec l’erreur $E = \tfrac12 (y - \hat y)^2$, calculer le gradient par rapport à tous les paramètres.
> 4. En déduire les formules de mise à jour de chaque paramètre.

Couche cachée sigmoïde, sortie **identité** $\hat y = w^{(2)} \cdot a^{(1)} + b^{(2)}$, $E = \tfrac12 (y - \hat y)^2$.

| Paramètre | Gradient |
|---|---|
| $b^{(2)}$ | $\delta^{(2)} = \hat y - y$ |
| $w_j^{(2)}$ | $(\hat y - y)\,a_j^{(1)}$ |
| $b_j^{(1)}$ | $\delta_j^{(1)} = (\hat y - y)\,w_j^{(2)}\,a_j^{(1)}(1 - a_j^{(1)})$ |
| $w_{jk}^{(1)}$ | $\delta_j^{(1)}\,x_k$ |

**Détail du calcul avec un seul neurone caché (TD 1).** La chaîne est : $w_1 \to z^{(1)} \to a^{(1)} \to \hat y \to E$. On multiplie les dérivées de chaque maillon :

$$
\frac{\partial E}{\partial w_1} = \underbrace{(\hat y - y)}_{\partial E / \partial \hat y} \times \underbrace{w^{(2)}}_{\partial \hat y / \partial a^{(1)}} \times \underbrace{a^{(1)}(1 - a^{(1)})}_{\partial a^{(1)} / \partial z^{(1)}} \times \underbrace{x_1}_{\partial z^{(1)} / \partial w_1}
$$

- $\partial E/\partial \hat y = \hat y - y$ : dérivée de $\tfrac12(y - \hat y)^2$ ;
- $\partial \hat y / \partial a^{(1)} = w^{(2)}$ : car $\hat y = w^{(2)} a^{(1)} + b^{(2)}$ (sortie identité) ;
- $\partial a^{(1)} / \partial z^{(1)} = a^{(1)}(1 - a^{(1)})$ : dérivée de la sigmoïde ;
- $\partial z^{(1)} / \partial w_1 = x_1$.

Pour $w_2$, on remplace $x_1$ par $x_2$ ; pour $b^{(1)}$, par 1. Pour la couche de sortie, la chaîne est plus courte : $\partial E / \partial w^{(2)} = (\hat y - y)\,a^{(1)}$ et $\partial E / \partial b^{(2)} = \hat y - y$. Enfin, chaque paramètre $\theta$ est mis à jour par $\theta \leftarrow \theta - \eta\,\partial E/\partial \theta$.

**L’idée à retenir** : en remontant d’une couche, l’erreur est multipliée par **le poids traversé** et par **la dérivée de l’activation** du neurone qu’on atteint.

## Choisir son architecture

- **Entrée** : imposée par la dimension de $X$ (image 28 × 28 → 784 neurones).
- **Sortie** : elle dépend de la question posée.
  - **Régression** (prédire un nombre) : 1 neurone **sans activation**, la sortie peut prendre n’importe quelle valeur.
  - **Classification binaire** (oui/non) : 1 neurone **sigmoïde**, la sortie est la probabilité de « oui ».
  - **Classification à $N$ classes** : $N$ neurones suivis d’un **softmax**, qui transforme les $N$ scores en $N$ probabilités positives dont la somme vaut 1 : $\text{softmax}(z)_i = e^{z_i}/\sum_j e^{z_j}$. Exemple avec $z = (2, 1, 0)$ : $e^2 = 7{,}389$, $e^1 = 2{,}718$, $e^0 = 1$, somme $11{,}107$ ; probabilités $7{,}389/11{,}107 = 0{,}665$, puis $0{,}245$ et $0{,}090$. La classe prédite est celle de plus grande probabilité.
- **Cachées** : architectures en **entonnoir** (in → 512 → 256 → 128 → out) pour extraire des concepts de plus en plus abstraits ; **ReLU** dans les couches intérieures.
- **Coût de calcul** : une couche a $n_l \times n_{l-1} + n_l$ paramètres. Chaque poids sert à **une multiplication** et **une addition** par exemple traité, d’où environ $2\,n_l\,n_{l-1}$ opérations en virgule flottante (**FLOPs**) par couche.

## Évaluer un classifieur

Exemple concret : un test de dépistage d’une maladie, où « positif » veut dire « malade ». Il y a quatre cas possibles :

- **TP** (*true positive*, vrai positif) : malade, et le test dit malade ;
- **TN** (*true negative*, vrai négatif) : sain, et le test dit sain ;
- **FP** (*false positive*, faux positif) : sain, mais le test dit malade (fausse alerte) ;
- **FN** (*false negative*, faux négatif) : malade, mais le test dit sain (malade raté).

Selon le problème, l’une ou l’autre erreur est plus grave (rater un cancer est pire qu’une fausse alerte), d’où plusieurs métriques. On range les quatre nombres dans la **matrice de confusion** :

```grid
%% Matrice de confusion : en vert les bonnes réponses (diagonale), en rouge les deux types d’erreurs
head: prédit_+ prédit_−
side: réel_+ réel_−
VP FN
FP VN
ok: 0,0 1,1
ko: 0,1 1,0
```

| Métrique | Formule | Sens |
|---|---|---|
| **accuracy** | $\dfrac{TP + TN}{TP + TN + FP + FN}$ | proportion de bonnes réponses ; trompeuse si classes déséquilibrées |
| **précision** | $\dfrac{TP}{TP + FP}$ | fiabilité des prédictions positives |
| **rappel** (*recall*) | $\dfrac{TP}{TP + FN}$ | capacité à **ne rater aucun** positif |
| **F1** | $2\,\dfrac{P \times R}{P + R}$ | moyenne harmonique ; référence sur données déséquilibrées |

> [!ex] Calcul
> $TP = 40$, $FP = 10$, $FN = 20$, $TN = 30$ (100 cas au total).
> - accuracy $= \dfrac{40 + 30}{100} = 70\,\%$ ;
> - précision $= \dfrac{40}{40 + 10} = 0{,}8$ : quand le test dit « malade », il a raison 8 fois sur 10 ;
> - rappel $= \dfrac{40}{40 + 20} = 0{,}667$ : il ne détecte que 2 malades sur 3 ;
> - F1 $= 2 \times \dfrac{0{,}8 \times 0{,}667}{0{,}8 + 0{,}667} = \dfrac{1{,}067}{1{,}467} \approx 0{,}727$.

La **matrice de confusion** montre quelles classes le réseau confond.

## Surapprentissage et évanouissement du gradient

**Surapprentissage** : comme un élève qui apprend les corrigés par cœur sans comprendre, le modèle colle aux données d’entraînement et généralise mal (erreur de test qui remonte). Régularisations :

```svg Au fil des époques, l’erreur d’entraînement baisse toujours ; l’erreur de validation remonte quand le modèle commence à apprendre le bruit : c’est le moment d’arrêter
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 215" width="520"><path d="M50,190 L460,190" class="ln"/><path d="M50,190 L50,30" class="ln"/><path d="M50.0,49.0 L54.0,53.3 L58.0,57.4 L62.0,61.4 L66.0,65.2 L70.0,69.0 L74.0,72.6 L78.0,76.1 L82.0,79.5 L86.0,82.8 L90.0,86.0 L94.0,89.1 L98.0,92.0 L102.0,94.9 L106.0,97.7 L110.0,100.5 L114.0,103.1 L118.0,105.6 L122.0,108.1 L126.0,110.5 L130.0,112.8 L134.0,115.1 L138.0,117.2 L142.0,119.3 L146.0,121.4 L150.0,123.3 L154.0,125.3 L158.0,127.1 L162.0,128.9 L166.0,130.6 L170.0,132.3 L174.0,133.9 L178.0,135.5 L182.0,137.0 L186.0,138.5 L190.0,140.0 L194.0,141.3 L198.0,142.7 L202.0,144.0 L206.0,145.2 L210.0,146.5 L214.0,147.6 L218.0,148.8 L222.0,149.9 L226.0,151.0 L230.0,152.0 L234.0,153.0 L238.0,154.0 L242.0,154.9 L246.0,155.9 L250.0,156.7 L254.0,157.6 L258.0,158.4 L262.0,159.2 L266.0,160.0 L270.0,160.8 L274.0,161.5 L278.0,162.2 L282.0,162.9 L286.0,163.6 L290.0,164.2 L294.0,164.8 L298.0,165.4 L302.0,166.0 L306.0,166.6 L310.0,167.1 L314.0,167.7 L318.0,168.2 L322.0,168.7 L326.0,169.2 L330.0,169.6 L334.0,170.1 L338.0,170.5 L342.0,170.9 L346.0,171.4 L350.0,171.8 L354.0,172.1 L358.0,172.5 L362.0,172.9 L366.0,173.2 L370.0,173.6 L374.0,173.9 L378.0,174.2 L382.0,174.5 L386.0,174.8 L390.0,175.1 L394.0,175.4 L398.0,175.7 L402.0,175.9 L406.0,176.2 L410.0,176.4 L414.0,176.7 L418.0,176.9 L422.0,177.1 L426.0,177.3 L430.0,177.5 L434.0,177.7 L438.0,177.9 L442.0,178.1 L446.0,178.3 L450.0,178.5" class="ln-ok"/><path d="M50.0,37.0 L54.0,41.3 L58.0,45.4 L62.0,49.4 L66.0,53.2 L70.0,57.0 L74.0,60.6 L78.0,64.1 L82.0,67.5 L86.0,70.8 L90.0,74.0 L94.0,77.1 L98.0,80.0 L102.0,82.9 L106.0,85.7 L110.0,88.5 L114.0,91.1 L118.0,93.6 L122.0,96.1 L126.0,98.5 L130.0,100.8 L134.0,103.1 L138.0,105.2 L142.0,107.3 L146.0,109.4 L150.0,111.3 L154.0,113.3 L158.0,115.1 L162.0,116.9 L166.0,118.6 L170.0,120.3 L174.0,121.9 L178.0,123.5 L182.0,125.0 L186.0,126.5 L190.0,128.0 L194.0,129.3 L198.0,130.7 L202.0,132.0 L206.0,133.2 L210.0,134.5 L214.0,135.6 L218.0,136.8 L222.0,137.9 L226.0,139.0 L230.0,140.0 L234.0,141.0 L238.0,141.9 L242.0,142.8 L246.0,143.6 L250.0,144.4 L254.0,145.1 L258.0,145.7 L262.0,146.3 L266.0,146.8 L270.0,147.3 L274.0,147.7 L278.0,148.1 L282.0,148.4 L286.0,148.7 L290.0,148.9 L294.0,149.0 L298.0,149.1 L302.0,149.2 L306.0,149.2 L310.0,149.2 L314.0,149.1 L318.0,149.0 L322.0,148.8 L326.0,148.6 L330.0,148.3 L334.0,148.0 L338.0,147.7 L342.0,147.3 L346.0,146.9 L350.0,146.4 L354.0,145.9 L358.0,145.3 L362.0,144.7 L366.0,144.1 L370.0,143.4 L374.0,142.6 L378.0,141.9 L382.0,141.1 L386.0,140.2 L390.0,139.3 L394.0,138.4 L398.0,137.5 L402.0,136.5 L406.0,135.4 L410.0,134.4 L414.0,133.2 L418.0,132.1 L422.0,130.9 L426.0,129.7 L430.0,128.4 L434.0,127.1 L438.0,125.8 L442.0,124.4 L446.0,123.0 L450.0,121.6" class="ln-ko"/><path d="M230.0,190 L230.0,40" class="ln dash"/><text x="230.0" y="34" text-anchor="middle" class="small">early stopping</text><text x="330.0" y="181.0" class="small t-ok">erreur d’entraînement</text><text x="330.0" y="127.0" class="small t-ko">erreur de validation</text><text x="130.0" y="210" text-anchor="middle" class="small">sous-apprentissage</text><text x="370.0" y="210" text-anchor="middle" class="small">surapprentissage</text><text x="464" y="194" class="small">époques</text></svg>
```

- **weight decay** (pénalité L2) : on ajoute au coût un terme proportionnel à la somme des carrés des poids. Le modèle est ainsi poussé à garder des poids petits, donc une fonction plus « lisse », qui colle moins à chaque détail des données ;
- **dropout** : à chaque pas d’entraînement, on éteint au hasard une partie des neurones (par exemple 20 %). Le réseau ne peut plus compter sur un neurone précis et doit répartir l’information ;
- **early stopping** (arrêt précoce) : on surveille l’erreur sur un jeu de **validation** (des données mises de côté, jamais utilisées pour apprendre) et on arrête dès qu’elle remonte, avant que le modèle n’apprenne le bruit.

**Évanouissement du gradient** (*vanishing gradient*). En remontant d’une couche, l’erreur est multipliée par la dérivée de l’activation. Or la dérivée de la sigmoïde vaut **au plus 0,25** (et celle de tanh au plus 1, souvent bien moins). Avec 10 couches sigmoïdes, l’erreur qui arrive à la première couche a été multipliée par au plus $0{,}25^{10} \approx 0{,}000001$ : les premières couches ne reçoivent presque aucun gradient et **n’apprennent plus**. La solution standard est **ReLU** dans les couches cachées : sa dérivée vaut exactement 1 pour $z > 0$, le signal n’est pas réduit.

> [!exam] À retenir
> - $z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)}$, $a^{(l)} = g(z^{(l)})$.
> - $\delta^{(L)} = \hat y - y$ ; $\delta^{(l)} = (W^{(l+1)\top}\delta^{(l+1)}) \odot a^{(l)}(1 - a^{(l)})$ ; $\partial L/\partial W^{(l)} = \delta^{(l)}a^{(l-1)\top}$.
> - Sortie : identité (régression), sigmoïde (binaire), softmax ($N$ classes).
> - Précision $TP/(TP+FP)$, rappel $TP/(TP+FN)$, F1 moyenne harmonique.
> - Sigmoïde : dérivée ≤ 0,25 → évanouissement ; ReLU dans les couches cachées.
