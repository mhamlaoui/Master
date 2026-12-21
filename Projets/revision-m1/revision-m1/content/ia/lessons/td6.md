## Ce que travaille ce TD

C’est la généralisation de l’exercice 4 du TD 1 : la couche cachée a maintenant **deux** neurones. On écrit la propagation avant, puis on calcule par **rétropropagation** le gradient de l’erreur par rapport à **chacun** des 9 paramètres du réseau, et on en déduit les mises à jour. C’est l’exercice type du partiel sur les réseaux de neurones : il faut savoir le faire en lettres, puis l’appliquer à des nombres.

> [!enonce] Exercice 1 — Réseau 2-2-1
> Un réseau a deux couches :
> - entrée $x = \begin{pmatrix} x_1 \\ x_2 \end{pmatrix}$ ;
> - couche cachée à **2 neurones**, de poids $w^{(1)} = \begin{pmatrix} w^{(1)}_{11} & w^{(1)}_{12} \\ w^{(1)}_{21} & w^{(1)}_{22} \end{pmatrix}$, de biais $b^{(1)} = \begin{pmatrix} b^{(1)}_1 \\ b^{(1)}_2 \end{pmatrix}$ et d’activation **sigmoïde** ;
> - couche de sortie à 1 neurone, de poids $w^{(2)} = \begin{pmatrix} w^{(2)}_1 & w^{(2)}_2 \end{pmatrix}$, de biais $b^{(2)}$ et d’activation **identité** (pas d’activation).
>
> 1. Schématiser la situation.
> 2. Écrire les équations de la propagation avant.
> 3. On considère l’erreur $L = \tfrac12 (y - \hat y)^2$. Calculer le gradient de cette erreur par rapport à tous les paramètres $w^{(1)}$, $b^{(1)}$, $w^{(2)}$ et $b^{(2)}$.
> 4. En déduire les formules de mise à jour de chacun des paramètres.

**Lire les notations.** L’exposant entre parenthèses est le **numéro de couche** (pas une puissance). Dans $w^{(1)}_{jk}$, le premier indice $j$ est le **neurone** qui reçoit, le second $k$ l’**entrée** d’où vient la flèche : $w^{(1)}_{21}$ est le poids du neurone caché 2 pour l’entrée $x_1$. Ainsi la ligne $j$ de la matrice $w^{(1)}$ contient les poids du neurone $j$.

## 1. Schéma

```svg Le réseau 2-2-1 du TD : chaque neurone caché reçoit les deux entrées ; le neurone de sortie reçoit les deux activations cachées et n’applique pas d’activation
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 280" width="660"><defs><marker id="ah-td6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><circle cx="60" cy="70" r="22" class="box"/><text x="60" y="75" text-anchor="middle">x₁</text><circle cx="60" cy="190" r="22" class="box"/><text x="60" y="195" text-anchor="middle">x₂</text><path d="M82,70 L250,70.0" class="ln" marker-end="url(#ah-td6r)"/><text x="174.4" y="62.0" text-anchor="middle" class="small t-acc">w₁₁⁽¹⁾</text><path d="M82,190 L250,88.0" class="ln" marker-end="url(#ah-td6r)"/><text x="124.0" y="156.0" text-anchor="middle" class="small t-acc">w₁₂⁽¹⁾</text><circle cx="280" cy="70" r="30" class="acc"/><text x="280" y="68" text-anchor="middle">z₁⁽¹⁾</text><text x="280" y="84" text-anchor="middle" class="small">σ</text><text x="280" y="30" text-anchor="middle" class="small">biais b₁⁽¹⁾</text><path d="M310,70 L470,121.0" class="ln" marker-end="url(#ah-td6r)"/><text x="380.0" y="74.0" text-anchor="middle" class="small t-acc">a₁⁽¹⁾ · w₁⁽²⁾</text><path d="M82,70 L250,172.0" class="ln" marker-end="url(#ah-td6r)"/><text x="124.0" y="114.0" text-anchor="middle" class="small t-acc">w₂₁⁽¹⁾</text><path d="M82,190 L250,190.0" class="ln" marker-end="url(#ah-td6r)"/><text x="174.4" y="182.0" text-anchor="middle" class="small t-acc">w₂₂⁽¹⁾</text><circle cx="280" cy="190" r="30" class="acc"/><text x="280" y="188" text-anchor="middle">z₂⁽¹⁾</text><text x="280" y="204" text-anchor="middle" class="small">σ</text><text x="280" y="240" text-anchor="middle" class="small">biais b₂⁽¹⁾</text><path d="M310,190 L470,139.0" class="ln" marker-end="url(#ah-td6r)"/><text x="380.0" y="190.0" text-anchor="middle" class="small t-acc">a₂⁽¹⁾ · w₂⁽²⁾</text><circle cx="500" cy="130" r="30" class="box2"/><text x="500" y="135" text-anchor="middle">z⁽²⁾</text><text x="500" y="180" text-anchor="middle" class="small">biais b⁽²⁾, identité</text><path d="M530,130 L600,130" class="ln" marker-end="url(#ah-td6r)"/><text x="625" y="135" text-anchor="middle">ŷ</text><text x="60" y="268" text-anchor="middle" class="small">entrées</text><text x="280" y="268" text-anchor="middle" class="small">couche cachée (sigmoïde)</text><text x="500" y="268" text-anchor="middle" class="small">sortie</text></svg>
```

Le réseau a $2 \times 2 + 2 = 6$ paramètres dans la couche cachée et $2 + 1 = 3$ dans la couche de sortie, soit **9 paramètres** à mettre à jour.

## 2. Propagation avant

On calcule de gauche à droite.

**Couche cachée**, neurone par neurone : chaque neurone fait la somme pondérée de ses deux entrées plus son biais, puis applique la sigmoïde.

$$
z^{(1)}_1 = w^{(1)}_{11} x_1 + w^{(1)}_{12} x_2 + b^{(1)}_1 \qquad a^{(1)}_1 = \sigma\big(z^{(1)}_1\big)
$$

$$
z^{(1)}_2 = w^{(1)}_{21} x_1 + w^{(1)}_{22} x_2 + b^{(1)}_2 \qquad a^{(1)}_2 = \sigma\big(z^{(1)}_2\big)
$$

**Couche de sortie** : elle reçoit les deux activations cachées ; l’identité n’applique rien, la sortie est directement le score.

$$
\hat y = z^{(2)} = w^{(2)}_1 a^{(1)}_1 + w^{(2)}_2 a^{(1)}_2 + b^{(2)}
$$

**Forme matricielle** (même chose, écrite d’un coup) : $z^{(1)} = w^{(1)} x + b^{(1)}$, $a^{(1)} = \sigma(z^{(1)})$ (sigmoïde appliquée à chaque composante), $\hat y = w^{(2)} a^{(1)} + b^{(2)}$. Le produit matrice × vecteur calcule les deux scores cachés en même temps (chaque ligne de $w^{(1)}$ multipliée par $x$).

## 3. Gradients par rétropropagation

On remonte **de la sortie vers l’entrée**. Pour chaque neurone, on calcule d’abord son **erreur** $\delta = \partial L / \partial z$ (de combien l’erreur change si le score de ce neurone augmente) ; les gradients des poids s’en déduisent immédiatement.

### Couche de sortie

La dérivée de $L = \tfrac12 (y - \hat y)^2$ par rapport à $\hat y$ vaut $\hat y - y$ (on dérive le carré : $2 \times \tfrac12 (y - \hat y) \times (-1)$). L’identité a pour dérivée 1, donc :

$$
\delta^{(2)} = \frac{\partial L}{\partial z^{(2)}} = \hat y - y
$$

Dans $z^{(2)} = w^{(2)}_1 a^{(1)}_1 + w^{(2)}_2 a^{(1)}_2 + b^{(2)}$, la dérivée par rapport à $w^{(2)}_j$ est $a^{(1)}_j$ et par rapport à $b^{(2)}$ est 1 :

$$
\frac{\partial L}{\partial w^{(2)}_1} = (\hat y - y)\,a^{(1)}_1 \qquad \frac{\partial L}{\partial w^{(2)}_2} = (\hat y - y)\,a^{(1)}_2 \qquad \frac{\partial L}{\partial b^{(2)}} = \hat y - y
$$

### Couche cachée

Le neurone caché $j$ n’a pas de « bonne réponse » à lui. Mais il influence la sortie **à travers son poids sortant** $w^{(2)}_j$. Son erreur se calcule en enchaînant trois maillons : erreur de sortie, poids traversé ($\partial z^{(2)} / \partial a^{(1)}_j = w^{(2)}_j$), dérivée de sa sigmoïde ($\partial a^{(1)}_j / \partial z^{(1)}_j = a^{(1)}_j (1 - a^{(1)}_j)$) :

$$
\delta^{(1)}_j = \frac{\partial L}{\partial z^{(1)}_j} = (\hat y - y)\;w^{(2)}_j\;a^{(1)}_j\big(1 - a^{(1)}_j\big) \qquad (j = 1, 2)
$$

Puis, comme $z^{(1)}_j = w^{(1)}_{j1} x_1 + w^{(1)}_{j2} x_2 + b^{(1)}_j$, la dérivée par rapport au poids $w^{(1)}_{jk}$ est l’entrée $x_k$, et par rapport au biais est 1 :

$$
\frac{\partial L}{\partial w^{(1)}_{jk}} = \delta^{(1)}_j\,x_k \qquad \frac{\partial L}{\partial b^{(1)}_j} = \delta^{(1)}_j
$$

### Tableau récapitulatif des 9 gradients

| Paramètre | Gradient |
|---|---|
| $b^{(2)}$ | $\hat y - y$ |
| $w^{(2)}_1$ | $(\hat y - y)\,a^{(1)}_1$ |
| $w^{(2)}_2$ | $(\hat y - y)\,a^{(1)}_2$ |
| $b^{(1)}_1$ | $\delta^{(1)}_1 = (\hat y - y)\,w^{(2)}_1\,a^{(1)}_1(1 - a^{(1)}_1)$ |
| $b^{(1)}_2$ | $\delta^{(1)}_2 = (\hat y - y)\,w^{(2)}_2\,a^{(1)}_2(1 - a^{(1)}_2)$ |
| $w^{(1)}_{11}$ | $\delta^{(1)}_1\,x_1$ |
| $w^{(1)}_{12}$ | $\delta^{(1)}_1\,x_2$ |
| $w^{(1)}_{21}$ | $\delta^{(1)}_2\,x_1$ |
| $w^{(1)}_{22}$ | $\delta^{(1)}_2\,x_2$ |

**Forme matricielle** : $\delta^{(1)} = \big(w^{(2)\top}\,\delta^{(2)}\big) \odot a^{(1)} \odot (1 - a^{(1)})$, puis $\dfrac{\partial L}{\partial w^{(1)}} = \delta^{(1)}\,x^\top$ (matrice 2 × 2, de la même taille que $w^{(1)}$) et $\dfrac{\partial L}{\partial w^{(2)}} = \delta^{(2)}\,a^{(1)\top}$. Le symbole $\odot$ est le produit composante par composante. Vérifier que chaque gradient a **la même taille** que son paramètre est un bon contrôle.

## 4. Formules de mise à jour

Avec un taux d’apprentissage $\eta$, chaque paramètre $\theta$ devient $\theta - \eta\,\partial L / \partial \theta$ :

$$
w^{(2)}_j \leftarrow w^{(2)}_j - \eta\,(\hat y - y)\,a^{(1)}_j \qquad b^{(2)} \leftarrow b^{(2)} - \eta\,(\hat y - y)
$$

$$
w^{(1)}_{jk} \leftarrow w^{(1)}_{jk} - \eta\,(\hat y - y)\,w^{(2)}_j\,a^{(1)}_j\big(1 - a^{(1)}_j\big)\,x_k \qquad b^{(1)}_j \leftarrow b^{(1)}_j - \eta\,(\hat y - y)\,w^{(2)}_j\,a^{(1)}_j\big(1 - a^{(1)}_j\big)
$$

> [!warn] Les deux pièges
> - Calculer $\delta^{(1)}_j$ avec l’**ancien** $w^{(2)}_j$ : toutes les mises à jour d’un même pas utilisent les valeurs d’avant la mise à jour. On calcule tous les gradients d’abord, on met à jour ensuite.
> - Transmettre $z^{(1)}_j$ au lieu de $a^{(1)}_j$ à la couche de sortie : c’est l’activation qui passe d’une couche à l’autre (sinon le réseau redevient linéaire).

## Application numérique

L’énoncé est littéral ; voici une application complète pour s’entraîner, avec $x = (1, 2)$, $y = 1$, $\eta = 0{,}1$ et

$$
w^{(1)} = \begin{pmatrix} 0{,}5 & -0{,}4 \\ 0{,}3 & 0{,}8 \end{pmatrix} \quad b^{(1)} = \begin{pmatrix} 0{,}1 \\ -0{,}2 \end{pmatrix} \quad w^{(2)} = \begin{pmatrix} 0{,}7 & -0{,}6 \end{pmatrix} \quad b^{(2)} = 0{,}05
$$

**Passe avant.**

| | calcul | valeur |
|---|---|---|
| $z^{(1)}_1$ | $0{,}5 \times 1 + (-0{,}4) \times 2 + 0{,}1$ | $-0{,}2$ |
| $a^{(1)}_1$ | $\sigma(-0{,}2)$ | $0{,}4502$ |
| $z^{(1)}_2$ | $0{,}3 \times 1 + 0{,}8 \times 2 - 0{,}2$ | $1{,}7$ |
| $a^{(1)}_2$ | $\sigma(1{,}7)$ | $0{,}8455$ |
| $\hat y$ | $0{,}7 \times 0{,}4502 + (-0{,}6) \times 0{,}8455 + 0{,}05$ | $-0{,}1422$ |
| $L$ | $\tfrac12 (1 - (-0{,}1422))^2$ | $0{,}6523$ |

**Passe arrière.**

1. $\delta^{(2)} = \hat y - y = -0{,}1422 - 1 = -1{,}1422$ (la sortie est trop basse).
2. Gradients de sortie : $\partial L / \partial w^{(2)}_1 = -1{,}1422 \times 0{,}4502 = -0{,}5142$ ; $\partial L / \partial w^{(2)}_2 = -1{,}1422 \times 0{,}8455 = -0{,}9658$ ; $\partial L / \partial b^{(2)} = -1{,}1422$.
3. Pentes des sigmoïdes : $a^{(1)}_1 (1 - a^{(1)}_1) = 0{,}4502 \times 0{,}5498 = 0{,}2475$ et $a^{(1)}_2 (1 - a^{(1)}_2) = 0{,}8455 \times 0{,}1545 = 0{,}1306$.
4. Erreurs cachées : $\delta^{(1)}_1 = -1{,}1422 \times 0{,}7 \times 0{,}2475 = -0{,}1979$ ; $\delta^{(1)}_2 = -1{,}1422 \times (-0{,}6) \times 0{,}1306 = +0{,}0895$. Les signes sont opposés car les poids sortants le sont : pour faire monter $\hat y$, il faut faire monter $a^{(1)}_1$ et baisser $a^{(1)}_2$.
5. Gradients cachés ($\delta_j \times x_k$) : $\partial L / \partial w^{(1)} = \begin{pmatrix} -0{,}1979 & -0{,}3958 \\ 0{,}0895 & 0{,}1790 \end{pmatrix}$ ; $\partial L / \partial b^{(1)} = \begin{pmatrix} -0{,}1979 \\ 0{,}0895 \end{pmatrix}$.

**Mise à jour** (moins $0{,}1$ fois chaque gradient) :

$$
w^{(1)} = \begin{pmatrix} 0{,}5198 & -0{,}3604 \\ 0{,}2910 & 0{,}7821 \end{pmatrix} \qquad b^{(1)} = \begin{pmatrix} 0{,}1198 \\ -0{,}2090 \end{pmatrix}
$$

$$
w^{(2)} = \begin{pmatrix} 0{,}7514 & -0{,}5034 \end{pmatrix} \qquad b^{(2)} = 0{,}1642
$$

**Vérification** : avec les nouveaux paramètres, $\hat y \approx 0{,}1026$ et $L \approx 0{,}4027 < 0{,}6523$. L’erreur a baissé ; il faudrait d’autres itérations pour approcher $y = 1$.

> [!exam] À retenir pour le partiel
> - Avant : $z^{(1)}_j = \sum_k w^{(1)}_{jk} x_k + b^{(1)}_j$, $a^{(1)}_j = \sigma(z^{(1)}_j)$, $\hat y = \sum_j w^{(2)}_j a^{(1)}_j + b^{(2)}$.
> - Sortie identité + $\tfrac12 (y - \hat y)^2$ : $\delta^{(2)} = \hat y - y$.
> - Couche cachée : $\delta^{(1)}_j = \delta^{(2)}\,w^{(2)}_j\,a^{(1)}_j (1 - a^{(1)}_j)$.
> - Gradient d’un poids = $\delta$ du neurone qui reçoit × l’entrée qui arrive ; gradient d’un biais = $\delta$.
> - Mise à jour $\theta \leftarrow \theta - \eta\,\partial L / \partial \theta$, tous les gradients calculés avant de modifier quoi que ce soit.
