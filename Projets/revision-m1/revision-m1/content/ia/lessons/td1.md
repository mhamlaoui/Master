## Ce que travaille ce TD

Le TD 1 fait manipuler, à la main, le **neurone artificiel** sous toutes ses coutures : calculer sa sortie (exercice 1), le corriger quand il se trompe avec la règle du perceptron (exercice 2), le corriger avec la descente de gradient quand l’activation est la sigmoïde (exercice 3), puis faire la même chose sur un petit réseau à deux couches (exercice 4). Ce sont exactement les calculs demandés au partiel.

> [!tip] La méthode, à appliquer dans tous les exercices
> Un neurone travaille toujours en **deux temps** :
> 1. **agrégation** : il calcule un score $z = w_1 x_1 + w_2 x_2 + \dots + w_n x_n + b$ (chaque entrée multipliée par son poids, puis on ajoute le biais) ;
> 2. **activation** : il transforme ce score en sortie $\hat y = f(z)$.
>
> Pour l’**entraîner**, deux règles selon l’activation :
> - activation **seuil** (Heaviside), non dérivable : **règle du perceptron** $w_i \leftarrow w_i + \eta\,(y - \hat y)\,x_i$ et $b \leftarrow b + \eta\,(y - \hat y)$ ;
> - activation **dérivable** (sigmoïde, identité) : **descente de gradient** $\theta \leftarrow \theta - \eta\,\dfrac{\partial \ell}{\partial \theta}$, la dérivée étant calculée par la règle de la chaîne.

## Exercice 1 — Calcul de la sortie d’un neurone

> [!enonce] Exercice 1
> Un neurone possède 3 entrées $x_1 = 0{,}5$, $x_2 = -1$, $x_3 = 2$, de poids $w_1 = 0{,}2$, $w_2 = -0{,}5$, $w_3 = 1$. Le biais est $b = 0{,}1$. La fonction d’activation est la fonction seuil : $f(x) = 1$ si $x \ge 0$, $0$ sinon.
>
> 1. Quelle est la sortie du neurone ?
> 2. Même question si la fonction d’activation était la sigmoïde $f(x) = \dfrac{1}{1 + e^{-x}}$.

**Étape commune aux deux questions : l’agrégation.** On écrit chaque produit séparément (c’est là que les erreurs de signe arrivent), puis on additionne et on ajoute le biais.

| Entrée | Poids | Produit |
|---|---|---|
| $x_1 = 0{,}5$ | $w_1 = 0{,}2$ | $0{,}2 \times 0{,}5 = 0{,}1$ |
| $x_2 = -1$ | $w_2 = -0{,}5$ | $(-0{,}5) \times (-1) = +0{,}5$ (moins par moins : plus) |
| $x_3 = 2$ | $w_3 = 1$ | $1 \times 2 = 2$ |

$$
z = 0{,}1 + 0{,}5 + 2 + \underbrace{0{,}1}_{b} = 2{,}7
$$

**1. Activation seuil.** On ne regarde que le signe du score : $z = 2{,}7 \ge 0$, donc

$$
\hat y = 1
$$

**2. Activation sigmoïde.** On remplace $x$ par $z = 2{,}7$ dans la formule :

$$
\hat y = \sigma(2{,}7) = \frac{1}{1 + e^{-2{,}7}} = \frac{1}{1 + 0{,}0672} = \frac{1}{1{,}0672} \approx 0{,}937
$$

**Interprétation.** Les deux activations disent « oui », mais la sigmoïde donne une **nuance** : 0,937 se lit comme une probabilité de 94 %. Le score est nettement positif, le neurone est « très confiant ». La fonction seuil, elle, répondrait 1 aussi bien pour $z = 0{,}01$ que pour $z = 100$.

> [!warn] Piège classique
> Oublier le biais, ou se tromper sur le signe de $w_2 x_2$. Toujours écrire le tableau des produits.

## Exercice 2 — Mise à jour des poids (règle du perceptron)

> [!enonce] Exercice 2
> Un neurone possède 2 entrées $x_1 = -1$, $x_2 = 0{,}5$, de poids $w_1 = 0{,}2$, $w_2 = -0{,}3$ ; le biais est $b = 0$ ; l’activation est la fonction seuil. La sortie attendue est $y = 1$, le taux d’apprentissage $\eta = 0{,}1$.
>
> 1. Calculer la sortie actuelle du neurone $\hat y$.
> 2. Calculer l’erreur $\text{erreur} = y - \hat y$.
> 3. Mettre à jour les poids selon la règle du perceptron $w_i \leftarrow w_i + \eta \cdot \text{erreur} \cdot x_i$.

**1. Sortie actuelle.**

$$
z = w_1 x_1 + w_2 x_2 + b = 0{,}2 \times (-1) + (-0{,}3) \times 0{,}5 + 0 = -0{,}2 - 0{,}15 = -0{,}35
$$

Le score est négatif, donc la fonction seuil donne $\hat y = 0$.

**2. Erreur.**

$$
\text{erreur} = y - \hat y = 1 - 0 = 1
$$

Le neurone a répondu « non » alors qu’il fallait « oui » : son score est **trop bas**, il faut le faire monter.

**3. Mise à jour.** On applique la formule à chaque poids, avec $\eta = 0{,}1$ et erreur $= 1$ :

$$
w_1 \leftarrow 0{,}2 + 0{,}1 \times 1 \times (-1) = 0{,}2 - 0{,}1 = 0{,}1
$$

$$
w_2 \leftarrow -0{,}3 + 0{,}1 \times 1 \times 0{,}5 = -0{,}3 + 0{,}05 = -0{,}25
$$

Le **biais** se met à jour de la même façon, en le voyant comme le poids d’une entrée qui vaut toujours 1 :

$$
b \leftarrow 0 + 0{,}1 \times 1 = 0{,}1
$$

**Pourquoi ces sens de variation ?** Le facteur $x_i$ dans la formule fait tout : $x_2 = 0{,}5$ est positif, donc augmenter $w_2$ augmente le score ; $x_1 = -1$ est négatif, donc c’est en **diminuant** $w_1$ que le terme $w_1 x_1$ augmente. Les deux corrections poussent bien $z$ vers le haut.

**Vérification** (toujours la faire) :

$$
z = 0{,}1 \times (-1) + (-0{,}25) \times 0{,}5 + 0{,}1 = -0{,}1 - 0{,}125 + 0{,}1 = -0{,}125
$$

Le score est passé de $-0{,}35$ à $-0{,}125$ : il a monté, mais il est **encore négatif**, donc $\hat y = 0$, toujours faux. Une seule correction ne suffit pas toujours : en pratique, on repasse plusieurs fois sur les exemples (plusieurs **époques**) jusqu’à ce qu’ils soient tous bien classés.

> [!tip] Contrôle rapide
> Après une correction, le score de ce même exemple change de $\Delta z = \eta \times \text{erreur} \times (x_1^2 + x_2^2 + 1)$. Ici $0{,}1 \times 1 \times (1 + 0{,}25 + 1) = 0{,}225$, et en effet $-0{,}35 + 0{,}225 = -0{,}125$.

## Exercice 3 — Rétropropagation sur un neurone sigmoïde

> [!enonce] Exercice 3
> Un neurone : $x = -1{,}5$, $w = 0{,}6$, $b = 0{,}2$, activation sigmoïde. La sortie attendue est $y = 1$ et le taux d’apprentissage $\eta = 0{,}1$.
>
> 1. Calculer la sortie actuelle du neurone $\hat y$.
> 2. Calculer la perte $\ell = \tfrac12 (y - \hat y)^2$.
> 3. Utiliser la règle de la dérivée en chaîne pour calculer $\dfrac{\partial \ell}{\partial w}$.
> 4. En déduire la formule de mise à jour du poids $w$, ainsi que sa nouvelle valeur.

**1. Sortie actuelle.**

$$
z = w x + b = 0{,}6 \times (-1{,}5) + 0{,}2 = -0{,}9 + 0{,}2 = -0{,}7
$$

$$
\hat y = \sigma(-0{,}7) = \frac{1}{1 + e^{0{,}7}} = \frac{1}{1 + 2{,}0138} = \frac{1}{3{,}0138} \approx 0{,}332
$$

(Attention au signe : $e^{-z}$ avec $z = -0{,}7$ donne $e^{+0{,}7}$.)

**2. Perte.**

$$
\ell = \tfrac12 (1 - 0{,}332)^2 = \tfrac12 \times 0{,}668^2 = \tfrac12 \times 0{,}4462 \approx 0{,}223
$$

**3. Dérivée en chaîne.** Le poids $w$ n’agit pas directement sur la perte : il modifie $z$, qui modifie $\hat y$, qui modifie $\ell$. On multiplie donc les dérivées des trois maillons :

$$
\frac{\partial \ell}{\partial w} = \underbrace{\frac{\partial \ell}{\partial \hat y}}_{(a)} \times \underbrace{\frac{\partial \hat y}{\partial z}}_{(b)} \times \underbrace{\frac{\partial z}{\partial w}}_{(c)}
$$

- **(a)** $\ell = \tfrac12 (y - \hat y)^2$. On dérive le carré : $2 \times \tfrac12 (y - \hat y) \times (-1) = -(y - \hat y) = \hat y - y$. Le $\tfrac12$ sert justement à faire disparaître le 2.
- **(b)** C’est la dérivée de la sigmoïde, à connaître : $\sigma'(z) = \sigma(z)\,(1 - \sigma(z)) = \hat y\,(1 - \hat y)$.
- **(c)** Dans $z = wx + b$, seul le terme $wx$ dépend de $w$ : $\dfrac{\partial z}{\partial w} = x$.

D’où la formule générale, à retenir :

$$
\frac{\partial \ell}{\partial w} = (\hat y - y)\;\hat y\,(1 - \hat y)\;x
$$

Application numérique, facteur par facteur :

| Facteur | Valeur |
|---|---|
| $\hat y - y$ | $0{,}332 - 1 = -0{,}668$ |
| $\hat y (1 - \hat y)$ | $0{,}332 \times 0{,}668 \approx 0{,}2218$ |
| $x$ | $-1{,}5$ |

$$
\frac{\partial \ell}{\partial w} = (-0{,}668) \times 0{,}2218 \times (-1{,}5) \approx 0{,}222
$$

(Deux facteurs négatifs : le résultat est positif.)

**4. Mise à jour.** La descente de gradient retire $\eta$ fois la dérivée :

$$
w \leftarrow w - \eta\,\frac{\partial \ell}{\partial w} = 0{,}6 - 0{,}1 \times 0{,}222 = 0{,}6 - 0{,}0222 \approx 0{,}578
$$

**Est-ce cohérent ?** On veut que $\hat y$ monte vers 1, donc que $z$ augmente. Comme $x = -1{,}5$ est négatif, le terme $wx$ augmente quand $w$ **diminue** : avec $w = 0{,}578$, $wx = -0{,}867$, plus grand que $-0{,}9$. La mise à jour va dans le bon sens.

> [!warn] Ne pas confondre les deux règles
> Exercice 2 : $w \leftarrow w + \eta (y - \hat y) x$ (signe **plus**, erreur $y - \hat y$). Exercice 3 : $w \leftarrow w - \eta\,\partial\ell/\partial w$ (signe **moins**, gradient qui contient $\hat y - y$). Les deux vont dans le même sens, mais la seconde est multipliée par la pente $\hat y(1 - \hat y)$ de la sigmoïde.

## Exercice 4 — Réseau à deux couches

> [!enonce] Exercice 4
> Un réseau a deux couches :
> - entrée $x = (x_1, x_2)$ ;
> - couche cachée à **1 neurone**, de poids $w^{(1)} = (w^{(1)}_1, w^{(1)}_2)$, de biais $b^{(1)}$, et d’activation **sigmoïde** ;
> - couche de sortie à 1 neurone, de poids $w^{(2)}$, de biais $b^{(2)}$, et d’activation **identité** (pas d’activation).
>
> 1. Schématiser la situation.
> 2. Écrire les équations de la propagation avant.
> 3. On considère l’erreur $E = \tfrac12 (y - \hat y)^2$. Calculer le gradient de cette erreur par rapport à tous les paramètres $w^{(1)}_1$, $w^{(1)}_2$, $b^{(1)}$, $w^{(2)}$ et $b^{(2)}$.
> 4. En déduire les formules de mise à jour de chacun des paramètres.

**1. Schéma.** L’exposant entre parenthèses est le **numéro de la couche** (ce n’est pas une puissance).

```svg Le réseau du TD 1 : les deux entrées alimentent un neurone caché sigmoïde, dont l’activation a⁽¹⁾ est la seule entrée du neurone de sortie (identité)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 280" width="660"><defs><marker id="ah-td1r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><circle cx="60" cy="70" r="22" class="box"/><text x="60" y="75" text-anchor="middle">x₁</text><circle cx="60" cy="190" r="22" class="box"/><text x="60" y="195" text-anchor="middle">x₂</text><path d="M82,70 L250,121.0" class="ln" marker-end="url(#ah-td1r)"/><text x="174.4" y="95.0" text-anchor="middle" class="small t-acc">w₁⁽¹⁾</text><path d="M82,190 L250,139.0" class="ln" marker-end="url(#ah-td1r)"/><text x="174.4" y="149.0" text-anchor="middle" class="small t-acc">w₂⁽¹⁾</text><circle cx="280" cy="130" r="30" class="acc"/><text x="280" y="128" text-anchor="middle">z⁽¹⁾</text><text x="280" y="144" text-anchor="middle" class="small">σ</text><text x="280" y="180" text-anchor="middle" class="small">biais b⁽¹⁾</text><path d="M310,130 L470,130.0" class="ln" marker-end="url(#ah-td1r)"/><text x="380.0" y="116.0" text-anchor="middle" class="small t-acc">a⁽¹⁾ · w⁽²⁾</text><circle cx="500" cy="130" r="30" class="box2"/><text x="500" y="135" text-anchor="middle">z⁽²⁾</text><text x="500" y="180" text-anchor="middle" class="small">biais b⁽²⁾, identité</text><path d="M530,130 L600,130" class="ln" marker-end="url(#ah-td1r)"/><text x="625" y="135" text-anchor="middle">ŷ</text><text x="60" y="268" text-anchor="middle" class="small">entrées</text><text x="280" y="268" text-anchor="middle" class="small">couche cachée (sigmoïde)</text><text x="500" y="268" text-anchor="middle" class="small">sortie</text></svg>
```

**2. Propagation avant.** On calcule de gauche à droite, couche par couche :

$$
z^{(1)} = w^{(1)}_1 x_1 + w^{(1)}_2 x_2 + b^{(1)} \qquad a^{(1)} = \sigma\big(z^{(1)}\big)
$$

$$
\hat y = z^{(2)} = w^{(2)}\,a^{(1)} + b^{(2)} \qquad \text{(identité : la sortie est directement le score)}
$$

**3. Gradients.** On procède **de la sortie vers l’entrée** : c’est le principe de la rétropropagation. On note $\delta$ l’« erreur » d’un neurone, c’est-à-dire la dérivée de $E$ par rapport à son score $z$.

*Couche de sortie.* La dérivée de $E$ par rapport à $\hat y$ vaut $\hat y - y$ (même calcul qu’à l’exercice 3), et l’identité a pour dérivée 1 :

$$
\delta^{(2)} = \frac{\partial E}{\partial z^{(2)}} = (\hat y - y) \times 1 = \hat y - y
$$

Comme $z^{(2)} = w^{(2)} a^{(1)} + b^{(2)}$, on a $\partial z^{(2)} / \partial w^{(2)} = a^{(1)}$ et $\partial z^{(2)} / \partial b^{(2)} = 1$ :

$$
\frac{\partial E}{\partial w^{(2)}} = (\hat y - y)\,a^{(1)} \qquad \frac{\partial E}{\partial b^{(2)}} = \hat y - y
$$

*Couche cachée.* L’erreur de sortie « remonte » en traversant deux maillons : le poids $w^{(2)}$ (car $\partial z^{(2)} / \partial a^{(1)} = w^{(2)}$) puis la sigmoïde (dérivée $a^{(1)}(1 - a^{(1)})$) :

$$
\delta^{(1)} = \frac{\partial E}{\partial z^{(1)}} = \underbrace{(\hat y - y)}_{\delta^{(2)}} \times w^{(2)} \times a^{(1)}\big(1 - a^{(1)}\big)
$$

Enfin $z^{(1)} = w^{(1)}_1 x_1 + w^{(1)}_2 x_2 + b^{(1)}$ donne les trois derniers gradients :

$$
\frac{\partial E}{\partial w^{(1)}_1} = \delta^{(1)}\,x_1 \qquad \frac{\partial E}{\partial w^{(1)}_2} = \delta^{(1)}\,x_2 \qquad \frac{\partial E}{\partial b^{(1)}} = \delta^{(1)}
$$

| Paramètre | Gradient |
|---|---|
| $b^{(2)}$ | $\hat y - y$ |
| $w^{(2)}$ | $(\hat y - y)\,a^{(1)}$ |
| $b^{(1)}$ | $(\hat y - y)\,w^{(2)}\,a^{(1)}(1 - a^{(1)})$ |
| $w^{(1)}_1$ | $(\hat y - y)\,w^{(2)}\,a^{(1)}(1 - a^{(1)})\,x_1$ |
| $w^{(1)}_2$ | $(\hat y - y)\,w^{(2)}\,a^{(1)}(1 - a^{(1)})\,x_2$ |

**4. Formules de mise à jour.** Chaque paramètre $\theta$ devient $\theta - \eta\,\partial E / \partial \theta$ :

$$
w^{(1)}_1 \leftarrow w^{(1)}_1 - \eta\,(\hat y - y)\,w^{(2)} a^{(1)}(1 - a^{(1)})\,x_1 \qquad w^{(1)}_2 \leftarrow w^{(1)}_2 - \eta\,(\hat y - y)\,w^{(2)} a^{(1)}(1 - a^{(1)})\,x_2
$$

$$
b^{(1)} \leftarrow b^{(1)} - \eta\,(\hat y - y)\,w^{(2)} a^{(1)}(1 - a^{(1)}) \qquad w^{(2)} \leftarrow w^{(2)} - \eta\,(\hat y - y)\,a^{(1)} \qquad b^{(2)} \leftarrow b^{(2)} - \eta\,(\hat y - y)
$$

> [!thm] Le principe à retenir
> En remontant d’une couche, l’erreur est multipliée par **le poids traversé** ($w^{(2)}$) et par **la dérivée de l’activation** du neurone atteint ($a^{(1)}(1 - a^{(1)})$ pour la sigmoïde). Toutes les mises à jour d’un même pas utilisent les valeurs calculées **avant** la mise à jour.

> [!ex] Application numérique (pour s’entraîner)
> L’énoncé est littéral ; voici une application avec $x = (1, 2)$, $w^{(1)} = (0{,}5\,;\,-0{,}4)$, $b^{(1)} = 0{,}1$, $w^{(2)} = 0{,}7$, $b^{(2)} = 0{,}05$, $y = 1$, $\eta = 0{,}1$.
> 1. **Avant** : $z^{(1)} = 0{,}5 - 0{,}8 + 0{,}1 = -0{,}2$ ; $a^{(1)} = \sigma(-0{,}2) \approx 0{,}4502$ ; $\hat y = 0{,}7 \times 0{,}4502 + 0{,}05 \approx 0{,}3651$ ; $E = \tfrac12 (1 - 0{,}3651)^2 \approx 0{,}2015$.
> 2. **Sortie** : $\delta^{(2)} = 0{,}3651 - 1 = -0{,}6349$ ; $\partial E / \partial w^{(2)} = -0{,}6349 \times 0{,}4502 \approx -0{,}2858$ ; $\partial E / \partial b^{(2)} = -0{,}6349$.
> 3. **Cachée** : $a^{(1)}(1 - a^{(1)}) = 0{,}4502 \times 0{,}5498 \approx 0{,}2475$ ; $\delta^{(1)} = -0{,}6349 \times 0{,}7 \times 0{,}2475 \approx -0{,}1100$ ; gradients $-0{,}1100 \times 1 = -0{,}1100$ et $-0{,}1100 \times 2 = -0{,}2200$, et $-0{,}1100$ pour $b^{(1)}$.
> 4. **Mise à jour** : $w^{(1)} = (0{,}5110\,;\,-0{,}3780)$, $b^{(1)} = 0{,}1110$, $w^{(2)} = 0{,}7286$, $b^{(2)} = 0{,}1135$.
> 5. **Vérification** : la nouvelle sortie vaut $\hat y \approx 0{,}4534$ et $E \approx 0{,}1494 < 0{,}2015$ : l’erreur a baissé.

> [!exam] À retenir pour le partiel
> - Toujours : agrégation $z = \sum w_i x_i + b$ (tableau des produits), puis activation.
> - Seuil : $z \ge 0 \Rightarrow 1$. Sigmoïde : $\sigma(z) = 1/(1 + e^{-z})$, $\sigma(2{,}7) \approx 0{,}937$, $\sigma(-0{,}7) \approx 0{,}332$.
> - Perceptron : $w_i \leftarrow w_i + \eta (y - \hat y) x_i$, sans oublier le biais ; vérifier en recalculant $z$.
> - Sigmoïde + $\tfrac12(y - \hat y)^2$ : $\partial \ell / \partial w = (\hat y - y)\,\hat y(1 - \hat y)\,x$.
> - Réseau : $\delta^{(2)} = \hat y - y$ (sortie identité), $\delta^{(1)} = \delta^{(2)}\,w^{(2)}\,a^{(1)}(1 - a^{(1)})$, gradient d’un poids = $\delta$ × son entrée.
