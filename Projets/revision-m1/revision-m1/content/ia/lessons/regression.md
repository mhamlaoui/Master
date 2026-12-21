## Pourquoi cette leçon ?

Pour faire une descente de gradient, il faut connaître $\partial L/\partial w_i$ : « si je bouge un peu ce poids, de combien bouge l’erreur ? ». Or $w_i$ n’agit pas directement sur l’erreur : il change $z$, qui change $\hat y$, qui change $L$. C’est une **chaîne d’engrenages**, et la dérivée d’une chaîne est le **produit des dérivées de chaque engrenage**. Une fois ce calcul fait pour un neurone, on obtient d’un coup la régression logistique (classer) et la régression linéaire (prédire un nombre).

## Le neurone sigmoïde : un gradient remarquablement simple

Le modèle enchaîne $z = w \cdot x + b$, $\hat y = \sigma(z)$, puis $L(\hat y, y)$. Règle de dérivation en chaîne :

```svg Le calcul d’un neurone vu comme une chaîne : on avance pour calculer la perte, puis on revient en multipliant les dérivées de chaque maillon
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 190" width="600"><defs><marker id="ah-rg1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-rg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><rect x="20" y="40" width="110" height="40" rx="6" class="box"/><text x="75" y="65" text-anchor="middle">x, w, b</text><rect x="160" y="40" width="110" height="40" rx="6" class="box2"/><text x="215" y="65" text-anchor="middle">z = w·x + b</text><rect x="320" y="40" width="110" height="40" rx="6" class="box2"/><text x="375" y="65" text-anchor="middle">ŷ = σ(z)</text><rect x="470" y="40" width="110" height="40" rx="6" class="acc"/><text x="525" y="65" text-anchor="middle">L(ŷ, y)</text><path d="M130,60 L158,60" class="ln" marker-end="url(#ah-rg1)"/><path d="M270,60 L318,60" class="ln" marker-end="url(#ah-rg1)"/><path d="M430,60 L468,60" class="ln" marker-end="url(#ah-rg1)"/><path d="M525,84 L525,110 L379,110 L379,88" class="ln-acc" style="fill:none" marker-end="url(#ah-rg2)"/><text x="450.0" y="130" text-anchor="middle" class="small t-acc">∂L/∂ŷ</text><path d="M375,84 L375,110 L219,110 L219,88" class="ln-acc" style="fill:none" marker-end="url(#ah-rg2)"/><text x="295.0" y="130" text-anchor="middle" class="small t-acc">∂ŷ/∂z = ŷ(1−ŷ)</text><path d="M215,84 L215,110 L79,110 L79,88" class="ln-acc" style="fill:none" marker-end="url(#ah-rg2)"/><text x="145.0" y="130" text-anchor="middle" class="small t-acc">∂z/∂w = x</text><text x="300" y="25" text-anchor="middle" class="small">passe avant : on calcule les valeurs de gauche à droite</text><text x="300" y="178" text-anchor="middle" class="small">passe arrière : on multiplie les dérivées locales de droite à gauche</text></svg>
```

> [!def] Règle de la chaîne, en clair
> Imaginons qu’on augmente le poids $w$ d’une toute petite quantité $\Delta w$. Les effets se propagent comme des engrenages :
> 1. $z = w x + b$ augmente de $\Delta z = x\,\Delta w$ (coefficient $x$) ;
> 2. $\hat y = \sigma(z)$ augmente d’environ $\Delta \hat y \approx \sigma'(z)\,\Delta z = \hat y(1-\hat y)\,\Delta z$ (coefficient $\hat y(1-\hat y)$) ;
> 3. la perte change d’environ $\Delta L \approx \dfrac{\partial L}{\partial \hat y}\,\Delta \hat y$ (coefficient $\partial L / \partial \hat y$).
>
> Au total, $\Delta L \approx \dfrac{\partial L}{\partial \hat y} \times \hat y(1-\hat y) \times x \times \Delta w$ : les coefficients de chaque engrenage se **multiplient**. C’est toute la règle de la chaîne.


$$
\frac{\partial L}{\partial w_i} = \frac{\partial L}{\partial \hat y}\cdot\frac{\partial \hat y}{\partial z}\cdot\frac{\partial z}{\partial w_i}
$$

**Calculons chacun des trois facteurs avec l’entropie croisée** $L = -y\ln\hat y - (1-y)\ln(1-\hat y)$.

*Facteur 1 : $\partial L / \partial \hat y$.* On dérive par rapport à $\hat y$ en se rappelant que $(\ln u)' = u'/u$ : la dérivée de $\ln \hat y$ est $1/\hat y$, celle de $\ln(1 - \hat y)$ est $-1/(1-\hat y)$. Donc

$$
\frac{\partial L}{\partial \hat y} = -\frac{y}{\hat y} + \frac{1 - y}{1 - \hat y} = \frac{-y(1 - \hat y) + (1-y)\hat y}{\hat y(1 - \hat y)} = \frac{\hat y - y}{\hat y(1 - \hat y)}
$$

(on a mis au même dénominateur, puis développé le numérateur : $-y + y\hat y + \hat y - y\hat y = \hat y - y$).

*Facteur 2 : $\partial \hat y / \partial z$.* C’est la dérivée de la sigmoïde, vue au chapitre du perceptron : $\sigma'(z) = \hat y(1 - \hat y)$.

*Facteur 3 : $\partial z / \partial w_i$.* Dans $z = w_1 x_1 + \dots + w_n x_n + b$, seul le terme $w_i x_i$ dépend de $w_i$, donc la dérivée vaut $x_i$. Pour le biais, $\partial z / \partial b = 1$.

*On multiplie.* Le facteur $\hat y(1 - \hat y)$ apparaît au dénominateur du premier et au numérateur du deuxième : il **se simplifie**, et il ne reste presque rien :

$$
\boxed{\frac{\partial L}{\partial z} = \hat y - y,\qquad \frac{\partial L}{\partial w_i} = (\hat y - y)\,x_i,\qquad \frac{\partial L}{\partial b} = \hat y - y}
$$

**La mise à jour** devient $w_i \leftarrow w_i - \alpha(\hat y - y)x_i$. On peut l’écrire $w_i + \alpha(y - \hat y)x_i$ : c’est **exactement la forme de la règle du perceptron**, sauf que $\hat y$ est maintenant une probabilité (entre 0 et 1) au lieu de 0 ou 1.

**Sur un lot de $m$ exemples**, le coût est la moyenne des pertes, donc son gradient est la moyenne des gradients :

$$
\frac{\partial J}{\partial w} = \frac{1}{m}\sum_{k=1}^{m} \big(\hat y^{(k)} - y^{(k)}\big)\,x^{(k)}
$$

En Python, on calcule tout d’un coup avec des matrices : si $X$ contient un exemple par ligne et $A$ les prédictions, cela s’écrit $\frac1m X^\top (A - y)$ (c’est la ligne `dW = X.T @ (A - y) / m` du TP).

> [!ex] Même point que la règle du perceptron
> $\alpha = 0{,}1$, $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, $x = (2, 1)$, $y = 0$.
> 1. **Propagation avant** : $z = 0{,}3 \times 2 + (-0{,}2) \times 1 + 0{,}1 = 0{,}5$ ; $\hat y = \sigma(0{,}5) = 0{,}6225$ ; comme $y = 0$, la perte vaut $L = -\ln(1 - 0{,}6225) = -\ln 0{,}3775 = 0{,}9741$.
> 2. **Gradients** : l’erreur vaut $\hat y - y = 0{,}6225$. On la multiplie par chaque entrée : $\partial L/\partial w_1 = 0{,}6225 \times 2 = 1{,}2449$, $\partial L/\partial w_2 = 0{,}6225 \times 1 = 0{,}6225$, et $\partial L/\partial b = 0{,}6225$.
> 3. **Mise à jour** ($\alpha = 0{,}1$) : $w_1 = 0{,}3 - 0{,}1 \times 1{,}2449 = 0{,}1755$ ; $w_2 = -0{,}2 - 0{,}1 \times 0{,}6225 = -0{,}2622$ ; $b = 0{,}1 - 0{,}06225 = 0{,}0378$.
> 4. **Contrôle** : nouveau score $z = 0{,}1755 \times 2 - 0{,}2622 + 0{,}0378 = 0{,}1265$, $\hat y = 0{,}5316$, $L = 0{,}7584$. La perte a bien baissé (de 0,9741 à 0,7584).
>
> Différence avec le perceptron : la correction est **proportionnelle à l’ampleur** de l’erreur, et ne s’arrête jamais tout à fait (même un exemple bien classé pousse encore $z$).

> [!ex] Un pas sur un neurone sigmoïde
> $x = (1, -1)$, $y = 1$, $w = (0{,}2\,;\,0{,}4)$, $b = -0{,}1$, $\alpha = 0{,}5$.
> - Score : $z = 0{,}2 \times 1 + 0{,}4 \times (-1) - 0{,}1 = -0{,}3$ ; $\hat y = \sigma(-0{,}3) = 0{,}4256$ ; $L = -\ln 0{,}4256 = 0{,}8544$.
> - Erreur : $\delta = \hat y - y = 0{,}4256 - 1 = -0{,}5744$.
> - Gradients : $\delta \times x_1 = -0{,}5744$ ; $\delta \times x_2 = -0{,}5744 \times (-1) = +0{,}5744$ (le signe change car $x_2$ est négatif) ; pour le biais, $-0{,}5744$.
> - Mise à jour : $w_1 = 0{,}2 - 0{,}5 \times (-0{,}5744) = 0{,}4872$ ; $w_2 = 0{,}4 - 0{,}5 \times 0{,}5744 = 0{,}1128$ ; $b = -0{,}1 + 0{,}2872 = 0{,}1872$.
> - Contrôle : $z = 0{,}5617$, $\hat y = 0{,}6368$, $L = 0{,}4512$ (la perte a presque été divisée par deux).

## Pourquoi l’entropie croisée plutôt que l’erreur quadratique

Refaisons le calcul en chaîne avec l’erreur quadratique $L = \tfrac12(\hat y - y)^2$. Le premier facteur devient $\partial L/\partial \hat y = \hat y - y$, et cette fois **rien ne se simplifie** :

$$
\frac{\partial L}{\partial z} = (\hat y - y) \times \hat y(1 - \hat y)
$$

Le problème vient du facteur $\hat y(1 - \hat y)$ : quand la sigmoïde **sature** ($\hat y$ proche de 0 ou de 1), il devient minuscule et **écrase** le gradient. Or c’est justement le cas d’un modèle très sûr de lui… et qui se trompe. Comparons $\partial L / \partial z$ dans deux situations :

| Cas | Entropie croisée | Quadratique |
|---|---|---|
| $z = 0{,}5$, $y = 0$ | 0,6225 | 0,1463 |
| très faux : $z = -6$, $y = 1$ ($\hat y = 0{,}0025$) | −0,9975 | −0,0025 |

Ligne 2 : le modèle prédit 0,0025 alors que la bonne réponse est 1, c’est une énorme erreur. L’entropie croisée donne un gradient de $-0{,}9975$ (correction forte) ; l’erreur quadratique donne $-0{,}9975 \times 0{,}0025 \times 0{,}9975 \approx -0{,}0025$, quatre cents fois moins : le modèle ne corrige presque rien et reste bloqué dans son erreur. D’où la règle : **sigmoïde ⇒ entropie croisée**.

## TD 1, exercice 3 : sigmoïde et erreur quadratique

> [!enonce] TD 1, exercice 3 — Rétropropagation
> Un neurone : $x = -1{,}5$, $w = 0{,}6$, $b = 0{,}2$, activation sigmoïde. Sortie attendue $y = 1$, taux $\eta = 0{,}1$.
>
> 1. Calculer la sortie actuelle $\hat y$.
> 2. Calculer la perte $\ell = \tfrac12 (y - \hat y)^2$.
> 3. Utiliser la dérivée en chaîne pour calculer $\partial \ell / \partial w$.
> 4. En déduire la formule de mise à jour de $w$ et sa nouvelle valeur.

$x = -1{,}5$, $w = 0{,}6$, $b = 0{,}2$, $y = 1$, $\eta = 0{,}1$, $\ell = \tfrac12 (y - \hat y)^2$.

1. **Sortie** : $z = w x + b = 0{,}6 \times (-1{,}5) + 0{,}2 = -0{,}9 + 0{,}2 = -0{,}7$, puis $\hat y = \sigma(-0{,}7) = \dfrac{1}{1 + e^{0{,}7}} = \dfrac{1}{1 + 2{,}014} \approx 0{,}332$.
2. **Perte** : $\ell = \tfrac12 (1 - 0{,}332)^2 = \tfrac12 \times 0{,}668^2 = \tfrac12 \times 0{,}446 \approx 0{,}223$.
3. **Dérivée en chaîne** : on multiplie les trois facteurs.
   - $\partial \ell / \partial \hat y = \hat y - y = 0{,}332 - 1 = -0{,}668$ ;
   - $\partial \hat y / \partial z = \hat y(1 - \hat y) = 0{,}332 \times 0{,}668 \approx 0{,}2218$ ;
   - $\partial z / \partial w = x = -1{,}5$.

   Donc $\dfrac{\partial \ell}{\partial w} = (-0{,}668) \times 0{,}2218 \times (-1{,}5) \approx 0{,}222$ (deux signes moins : résultat positif).
4. **Mise à jour** : $w \leftarrow w - \eta\,\dfrac{\partial \ell}{\partial w} = 0{,}6 - 0{,}1 \times 0{,}222 \approx 0{,}578$.

**Vérifions que c’est logique.** On veut que $\hat y$ monte vers 1, donc que $z$ augmente. Comme l’entrée $x = -1{,}5$ est négative, le terme $wx$ augmente quand $w$ **diminue** ($0{,}578 \times (-1{,}5) = -0{,}867$ est plus grand que $-0{,}9$). La descente de gradient a donc bien fait diminuer $w$.

## TD 2 : régression linéaire

**Le but** : trouver la droite (ou le plan) qui passe « au plus près » des points, c’est-à-dire qui minimise la moyenne des carrés des écarts verticaux. On met les écarts au carré pour que les erreurs positives et négatives ne se compensent pas, et pour punir davantage les grosses erreurs.

Un neurone **sans activation** ($\hat y = w \cdot x + b$, la sortie est directement le score) fait une régression linéaire. On mesure l’erreur par la **MSE** (*mean squared error*, moyenne des carrés des erreurs), avec un $\tfrac12$ devant qui sert seulement à simplifier le 2 qui apparaît en dérivant un carré :

$$
J = \frac{1}{2m}\sum_{i=1}^{m} \big(\hat y^{(i)} - y^{(i)}\big)^2
$$

En dérivant (la dérivée de $\tfrac12 u^2$ est $u \times u'$, et $\partial \hat y / \partial w_j = x_j$), on obtient :

$$
\frac{\partial J}{\partial w_j} = \frac1m\sum_i (\hat y^{(i)} - y^{(i)})\,x_j^{(i)},\qquad \frac{\partial J}{\partial b} = \frac1m\sum_i (\hat y^{(i)} - y^{(i)})
$$

> [!enonce] TD 2, exercice 1 — Régression linéaire 1D
> On estime le salaire $\hat y = w x + b$ d’un développeur selon ses années d’expérience $x$ (un seul neurone sans activation). Données ($m = 4$) : $(1, 3)$, $(2, 4)$, $(3, 6)$, $(4, 6)$ (salaires en dizaines de milliers d’euros). Départ $w = 1$, $b = 1$, $\alpha = 0{,}1$.
>
> 1. Calculer les prédictions initiales $\hat y^{(1)}, \dots, \hat y^{(4)}$.
> 2. Calculer la perte $J(w, b) = \frac{1}{2m} \sum_i (\hat y^{(i)} - y^{(i)})^2$.
> 3. Déterminer $\partial J/\partial w$ et $\partial J/\partial b$ et leurs valeurs.
> 4. Appliquer la descente de gradient pour obtenir les nouveaux $w$ et $b$.
> 5. Calculer les nouvelles prédictions : le modèle s’est-il amélioré ?

> [!ex] Exercice 1 : salaire selon l’expérience (1D)
> Données $(1, 3)$, $(2, 4)$, $(3, 6)$, $(4, 6)$ ; $w = 1$, $b = 1$, $\alpha = 0{,}1$.
> 1. **Prédictions** avec $\hat y = 1 \times x + 1$ : pour $x = 1, 2, 3, 4$, on trouve $\hat y = 2, 3, 4, 5$. Les **erreurs** $e = \hat y - y$ valent $2 - 3 = -1$, $3 - 4 = -1$, $4 - 6 = -2$, $5 - 6 = -1$ (la droite passe trop bas partout).
> 2. **Perte** : on met les erreurs au carré ($1, 1, 4, 1$), on additionne ($7$) et on divise par $2m = 8$ : $J = 7/8 = 0{,}875$.
> 3. **Dérivées** :
>    - $\partial J/\partial w = \frac1m \sum e_i x_i = \frac14\big((-1)(1) + (-1)(2) + (-2)(3) + (-1)(4)\big) = \frac{-13}{4} = -3{,}25$ ;
>    - $\partial J/\partial b = \frac1m \sum e_i = \frac{-1 - 1 - 2 - 1}{4} = -1{,}25$.
> 4. **Descente de gradient** : $w = 1 - 0{,}1 \times (-3{,}25) = 1 + 0{,}325 = 1{,}325$ et $b = 1 - 0{,}1 \times (-1{,}25) = 1{,}125$. Les dérivées étaient négatives, donc $w$ et $b$ **augmentent** : la droite remonte, comme il fallait.
> 5. **Nouvelles prédictions** : $1{,}325x + 1{,}125$ donne $2{,}45$ ; $3{,}775$ ; $5{,}1$ ; $6{,}425$. Erreurs $-0{,}55$ ; $-0{,}225$ ; $-0{,}9$ ; $+0{,}425$, et $J \approx 0{,}168$ : la perte a été divisée par plus de 5 en un seul pas. Le modèle s’est amélioré.

```svg Exercice 1 : les points verts sont les données, les traits rouges les erreurs de la droite de départ ; après un seul pas de gradient, la droite en trait plein colle bien mieux aux données
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" width="640"><path d="M50,220 L434.0,220" class="ln"/><path d="M50,220 L50,15.599999999999994" class="ln"/><text x="130" y="236" text-anchor="middle" class="small">1</text><text x="210" y="236" text-anchor="middle" class="small">2</text><text x="290" y="236" text-anchor="middle" class="small">3</text><text x="370" y="236" text-anchor="middle" class="small">4</text><text x="42" y="168" text-anchor="end" class="small">2</text><text x="42" y="112" text-anchor="end" class="small">4</text><text x="42" y="56" text-anchor="end" class="small">6</text><path d="M74,184 L418,63" class="ln-ko dash"/><path d="M74,177 L418,18" class="ln-acc"/><path d="M130,136 L130,164" class="ln-ko" style="stroke-opacity:.5"/><circle cx="130" cy="136" r="6" class="ok"/><path d="M210,108 L210,136" class="ln-ko" style="stroke-opacity:.5"/><circle cx="210" cy="108" r="6" class="ok"/><path d="M290,52 L290,108" class="ln-ko" style="stroke-opacity:.5"/><circle cx="290" cy="52" r="6" class="ok"/><path d="M370,52 L370,80" class="ln-ko" style="stroke-opacity:.5"/><circle cx="370" cy="52" r="6" class="ok"/><text x="422.0" y="63.20000000000002" class="small t-ko">départ : ŷ = x + 1 (J = 0,875)</text><text x="262.0" y="18.400000000000006" class="small t-acc">après un pas : ŷ = 1,325x + 1,125 (J ≈ 0,168)</text><text x="442.0" y="224" class="small">années</text><text x="56" y="15.599999999999994" class="small">salaire</text></svg>
```

> [!enonce] TD 2, exercice 2 — Régression linéaire 2D
> Prix d’un appartement $\hat y = w_1 x_1 + w_2 x_2 + b$ avec $x_1$ = surface (dizaines de m²), $x_2$ = distance au métro (centaines de m), $y$ en centaines de milliers d’euros. Données : $(3, 1) \to 4$, $(5, 3) \to 3$, $(2, 2) \to 2$. Départ $w_1 = 1$, $w_2 = 0$, $b = 0$, $\alpha = 0{,}1$.
>
> 1. Prédictions initiales et erreur de chaque appartement.
> 2. Perte $J = \frac{1}{2m}\sum (\hat y^{(i)} - y^{(i)})^2$.
> 3. Les trois dérivées partielles $\partial J/\partial w_1$, $\partial J/\partial w_2$, $\partial J/\partial b$.
> 4. Mise à jour de $w_1$, $w_2$, $b$.
> 5. Interpréter le nouveau signe de $w_2$ d’un point de vue immobilier.

> [!ex] Exercice 2 : prix d’un appartement (2D)
> $x_1$ = surface (dizaines de m²), $x_2$ = distance au métro (centaines de m) ; $(3, 1) \to 4$, $(5, 3) \to 3$, $(2, 2) \to 2$ ; $w = (1, 0)$, $b = 0$, $\alpha = 0{,}1$. L’énoncé annonce $m = 2$ mais liste **3** appartements : on prend $m = 3$.
> - **Prédictions** avec $\hat y = 1 \times x_1 + 0 \times x_2 + 0 = x_1$ : $3$, $5$, $2$. **Erreurs** $\hat y - y$ : $3 - 4 = -1$, $5 - 3 = 2$, $2 - 2 = 0$. **Perte** $J = \frac{1 + 4 + 0}{2 \times 3} = \frac56 \approx 0{,}833$.
> - **Dérivées** (même formule, une par paramètre) :
>   - $\partial J/\partial w_1 = \frac13\big((-1)(3) + (2)(5) + (0)(2)\big) = \frac73 \approx 2{,}333$ ;
>   - $\partial J/\partial w_2 = \frac13\big((-1)(1) + (2)(3) + (0)(2)\big) = \frac53 \approx 1{,}667$ ;
>   - $\partial J/\partial b = \frac13(-1 + 2 + 0) = \frac13 \approx 0{,}333$.
> - **Mise à jour** : $w_1 = 1 - 0{,}1 \times 2{,}333 \approx 0{,}767$ ; $w_2 = 0 - 0{,}1 \times 1{,}667 \approx -0{,}167$ ; $b = 0 - 0{,}1 \times 0{,}333 \approx -0{,}033$.
>
> $w_2$ devient **négatif** : à surface égale, plus on est loin du métro, moins c’est cher. L’algorithme a « découvert » l’intuition immobilière.

## TD 2 : régression logistique

On ajoute une sigmoïde à la sortie : $z = w_1 x_1 + w_2 x_2 + b$, $\hat y = \sigma(z)$ (une probabilité), et on utilise l’entropie croisée. D’après le calcul du début de chapitre, le gradient garde **exactement la même forme** que pour la régression linéaire : $\frac1m \sum (\hat y - y)\,x_j$. Seule la façon de calculer $\hat y$ change.

> [!enonce] TD 2, exercice 3 — Régression logistique 2D
> Probabilité d’embauche $\hat y = \sigma(w_1 x_1 + w_2 x_2 + b)$ avec $x_1$ = projets validés, $x_2$ = années d’expérience. Candidats : A $(2, 1)$ rejeté ($y = 0$), B $(4, 3)$ embauché, C $(1, 4)$ embauché. Départ $w_1 = w_2 = 0{,}5$, $b = -3$, $\alpha = 0{,}5$. Valeurs utiles : $\sigma(-1{,}5) \approx 0{,}18$, $\sigma(0{,}5) \approx 0{,}62$, $\sigma(-0{,}5) \approx 0{,}38$.
>
> 1. Équation de la frontière initiale ($z = 0$) sous la forme $x_2 = a x_1 + c$.
> 2. Score $z$ et prédiction $\hat y$ des trois candidats : lequel est mal classé ?
> 3. Avec le gradient de l’entropie croisée, calculer $\partial J/\partial w_1$, $\partial J/\partial w_2$, $\partial J/\partial b$.
> 4. Nouveaux paramètres, nouvelle frontière : le candidat problématique est-il rattrapé ?

> [!ex] Exercice 3 : embauche
> A $(2, 1)$ rejeté, B $(4, 3)$ embauché, C $(1, 4)$ embauché ; $w = (0{,}5\,;\,0{,}5)$, $b = -3$, $\alpha = 0{,}5$.
> 1. **Frontière** : c’est là où $z = 0$, soit $0{,}5x_1 + 0{,}5x_2 - 3 = 0$. On isole $x_2$ : $0{,}5x_2 = -0{,}5x_1 + 3$, donc $x_2 = -x_1 + 6$.
> 2. **Scores et prédictions** :
>    - A : $z = 0{,}5 \times 2 + 0{,}5 \times 1 - 3 = -1{,}5$, $\hat y \approx 0{,}18$ → prédit « rejeté », correct ;
>    - B : $z = 2 + 1{,}5 - 3 = 0{,}5$, $\hat y \approx 0{,}62$ → prédit « embauché », correct ;
>    - C : $z = 0{,}5 + 2 - 3 = -0{,}5$, $\hat y \approx 0{,}38$ → prédit « rejeté » alors qu’il a été embauché : **C est mal classé**.
> 3. **Gradients** : les erreurs $\hat y - y$ valent $0{,}18 - 0 = 0{,}18$ (A), $0{,}62 - 1 = -0{,}38$ (B), $0{,}38 - 1 = -0{,}62$ (C).
>    - $\partial J/\partial w_1 = \frac13\big(0{,}18 \times 2 - 0{,}38 \times 4 - 0{,}62 \times 1\big) = \frac{-1{,}78}{3} \approx -0{,}593$ ;
>    - $\partial J/\partial w_2 = \frac13\big(0{,}18 \times 1 - 0{,}38 \times 3 - 0{,}62 \times 4\big) = \frac{-3{,}44}{3} \approx -1{,}147$ ;
>    - $\partial J/\partial b = \frac13(0{,}18 - 0{,}38 - 0{,}62) = \frac{-0{,}82}{3} \approx -0{,}273$.
> 4. **Nouveaux paramètres** ($\alpha = 0{,}5$) : $w_1 = 0{,}5 + 0{,}5 \times 0{,}593 \approx 0{,}797$ ; $w_2 = 0{,}5 + 0{,}5 \times 1{,}147 \approx 1{,}073$ ; $b = -3 + 0{,}5 \times 0{,}273 \approx -2{,}863$. Nouvelle frontière : $x_2 = -\dfrac{0{,}797}{1{,}073}x_1 + \dfrac{2{,}863}{1{,}073} \approx -0{,}742\,x_1 + 2{,}668$. Pour C : $z \approx 0{,}797 + 4 \times 1{,}073 - 2{,}863 \approx 2{,}227 > 0$, donc $\hat y \approx 0{,}90$ : **C est rattrapé**. Le poids de l’expérience ($w_2$) a le plus augmenté, car c’est la variable où C est fort.

```svg Exercice 3 : la frontière de départ (pointillés rouges) laisse C du mauvais côté ; après un pas, la frontière en trait plein a pivoté et C est bien classé
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" width="380"><path d="M50,230 L330,230" class="ln"/><path d="M50,230 L50,14.0" class="ln"/><text x="90" y="246" text-anchor="middle" class="small">1</text><text x="130" y="246" text-anchor="middle" class="small">2</text><text x="170" y="246" text-anchor="middle" class="small">3</text><text x="210" y="246" text-anchor="middle" class="small">4</text><text x="250" y="246" text-anchor="middle" class="small">5</text><text x="290" y="246" text-anchor="middle" class="small">6</text><text x="42" y="194" text-anchor="end" class="small">1</text><text x="42" y="154" text-anchor="end" class="small">2</text><text x="42" y="114" text-anchor="end" class="small">3</text><text x="42" y="74" text-anchor="end" class="small">4</text><text x="42" y="34" text-anchor="end" class="small">5</text><path d="M74.0,14.0 L290,230" class="ln-ko dash"/><path d="M50,123 L194,230" class="ln-acc"/><circle cx="130" cy="190" r="7" class="ko"/><text x="141" y="182" class="small">A rejeté</text><circle cx="210" cy="110" r="7" class="ok"/><text x="221" y="102" class="small">B embauché</text><circle cx="90" cy="70" r="7" class="ok"/><text x="101" y="62" class="small">C embauché</text><text x="226.0" y="142.0" class="small t-ko">avant : x₂ = −x₁ + 6</text><text x="202.0" y="178.0" class="small t-acc">après : x₂ ≈ −0,74x₁ + 2,67</text></svg>
```

## TP 1 : un neurone avec NumPy

> [!enonce] TP 1 — Un neurone « from scratch » avec NumPy
> Implémenter un classifieur binaire à **un seul neurone** (régression logistique), avec `numpy` uniquement et des opérations vectorisées (aucune boucle sur les exemples). Cinq parties :
>
> 1. Générer et préparer les données (deux nuages de points, séparation apprentissage / test).
> 2. Implémenter les briques : initialisation, modèle (propagation avant, sigmoïde), coût (entropie croisée), gradients, mise à jour.
> 3. Entraîner, étudier l’influence des hyperparamètres (taux d’apprentissage, nombre d’époques), évaluer (accuracy, matrice de confusion).
> 4. Visualiser : courbe d’apprentissage et frontière de décision.
> 5. Appliquer le neurone à un jeu réel (*Breast Cancer Wisconsin*) et montrer l’importance de la normalisation.

Régression logistique **from scratch**, entièrement vectorisée.

| Brique | Code |
|---|---|
| données | `make_blobs(n_samples=200, centers=2, cluster_std=1.5)`, `y.reshape(-1, 1)` (vecteur colonne, évite les erreurs de *broadcasting*), `train_test_split(test_size=0.2)` |
| initialisation | `W = np.random.randn(n, 1)`, `b = 0` |
| modèle | `Z = X @ W + b`, `A = 1 / (1 + np.exp(-Z))` |
| coût | `-np.mean(y*np.log(A+eps) + (1-y)*np.log(1-A+eps))` avec `eps = 1e-15` (évite $\log 0$) |
| gradients | `dW = X.T @ (A - y) / m`, `db = np.sum(A - y) / m` |
| mise à jour | `W -= lr * dW`, `b -= lr * db` |
| prédiction | `A >= 0.5` (frontière $Z = 0$ : $x_2 = -(W_1 x_1 + b)/W_2$) |

**Programme complet** (parties 1 à 5, testé) :

```python
"""TP 1 (IA) : un neurone sigmoïde « from scratch » en NumPy (régression logistique)."""
import numpy as np
from sklearn.datasets import make_blobs, load_breast_cancer
from sklearn.model_selection import train_test_split

# ---- Partie 2 : les briques mathématiques (tout est vectorisé, aucune boucle sur les exemples)
def initialisation(n):
    W = np.random.randn(n, 1)                    # un poids par caractéristique
    b = 0.0
    return W, b

def modele(X, W, b):
    Z = np.clip(X @ W + b, -500, 500)            # (m, n) @ (n, 1) -> (m, 1), borné contre le débordement
    return 1 / (1 + np.exp(-Z))                  # sigmoïde : probabilité de la classe 1

def cout(A, y, eps=1e-15):
    return -np.mean(y * np.log(A + eps) + (1 - y) * np.log(1 - A + eps))   # entropie croisée

def gradients(A, X, y):
    m = len(y)
    dW = X.T @ (A - y) / m
    db = np.sum(A - y) / m
    return dW, db

def mise_a_jour(W, b, dW, db, lr):
    return W - lr * dW, b - lr * db

def predire(X, W, b):
    return modele(X, W, b) >= 0.5

# ---- Partie 3 : la boucle d'apprentissage
def entrainer(X, y, lr=0.1, epoques=100):
    W, b = initialisation(X.shape[1])
    historique = []
    for _ in range(epoques):
        A = modele(X, W, b)
        historique.append(cout(A, y))
        dW, db = gradients(A, X, y)
        W, b = mise_a_jour(W, b, dW, db, lr)
    return W, b, historique

def evaluer(X, y, W, b):
    p = predire(X, W, b)
    vp = int(np.sum(p & (y == 1))); vn = int(np.sum(~p & (y == 0)))
    fp = int(np.sum(p & (y == 0))); fn = int(np.sum(~p & (y == 1)))
    return (vp + vn) / len(y), [[vn, fp], [fn, vp]]       # accuracy, matrice de confusion

if __name__ == "__main__":
    np.random.seed(0)
    # ---- Partie 1 : deux nuages de points
    X, y = make_blobs(n_samples=200, centers=2, cluster_std=1.5, random_state=0)
    y = y.reshape(-1, 1)                         # vecteur colonne : évite les erreurs de broadcasting
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=0)
    for lr, ep in [(0.1, 100), (0.0001, 100), (5, 100), (0.1, 5)]:
        W, b, h = entrainer(Xtr, ytr, lr, ep)
        acc, _ = evaluer(Xte, yte, W, b)
        print(f"lr={lr:<7} époques={ep:<4} coût final={h[-1]:.3f} accuracy test={acc:.2%}")
    # ---- Partie 4 : frontière de décision z = 0  <=>  x2 = -(W1 x1 + b) / W2
    W, b, _ = entrainer(Xtr, ytr)
    print("frontière : x2 = %.3f x1 + %.3f" % (-W[0, 0] / W[1, 0], -b / W[1, 0]))
    # ---- Partie 5 : Breast Cancer Wisconsin, sans puis avec standardisation
    data = load_breast_cancer()
    X, y = data.data, data.target.reshape(-1, 1)
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=0)
    W, b, _ = entrainer(Xtr, ytr, 0.1, 300)
    print("brut         :", f"{evaluer(Xte, yte, W, b)[0]:.2%}")
    mu, sigma = Xtr.mean(axis=0), Xtr.std(axis=0)        # statistiques du SEUL jeu d'entraînement
    W, b, _ = entrainer((Xtr - mu) / sigma, ytr, 0.1, 300)
    acc, mc = evaluer((Xte - mu) / sigma, yte, W, b)
    print("standardisé  :", f"{acc:.2%}", "matrice de confusion", mc)
```

**Résultats obtenus avec ce programme** (ils varient un peu selon le tirage aléatoire) :

- $\alpha = 0{,}1$ et 100 époques : environ 85 % de bonnes réponses sur le test (les deux nuages se chevauchent un peu, 100 % est impossible) ;
- $\alpha = 0{,}0001$ : le coût reste presque au même niveau (≈ 5,5) : les pas sont si petits que le modèle n’apprend presque rien ;
- 5 époques seulement : modèle **sous-entraîné**, arrêté avant d’avoir convergé ;
- Breast Cancer : 90,4 % sans normalisation, **93,9 %** avec.

**Ce qu’il faut retenir sur les hyperparamètres** (les réglages choisis par nous, pas appris) : un bon taux d’apprentissage fait baisser le coût régulièrement ; un taux trop petit le laisse presque plat ; un taux trop grand ($\alpha = 5$) le fait osciller, voire exploser ; trop peu d’époques laisse le modèle à mi-chemin.

**Évaluation** : l’**accuracy** est trompeuse sur des données déséquilibrées (99 % de sains : prédire toujours « sain » donne 99 %) ; regarder la **matrice de confusion**.

**Pourquoi normaliser ?** Le jeu *Breast Cancer Wisconsin* a 30 caractéristiques d’échelles très différentes : une aire vaut environ 2000, une compacité environ 0,02. Sans normalisation, deux problèmes :

1. les grandes variables donnent des scores $z$ énormes, la sigmoïde **sature** (sortie collée à 0 ou 1) et son gradient devient quasi nul ;
2. les grandes variables **dominent** le calcul, les petites sont ignorées même si elles sont utiles.

La **standardisation** ramène chaque colonne à une moyenne 0 et un écart-type 1 : $X_{norm} = (X - \mu)/\sigma$, où $\mu$ est la moyenne de la colonne et $\sigma$ son écart-type. Toutes les variables ont alors le même poids de départ et l’apprentissage converge proprement. Selon le nombre d’époques et le taux, on observe 60 à 90 % sans normalisation et 94 à 97 % avec.

> [!warn] Fuite de données
> $\mu$ et $\sigma$ se calculent **uniquement sur l’entraînement**, puis s’appliquent au train et au test. Les calculer sur le test donne une évaluation optimiste et trompeuse (*data leakage*).

> [!exam] À retenir
> - Sigmoïde + entropie croisée : $\partial L/\partial z = \hat y - y$, $\partial L/\partial w_i = (\hat y - y)x_i$.
> - Sigmoïde + quadratique : $(\hat y - y)\,\hat y(1 - \hat y)\,x$, gradient écrasé à saturation.
> - Régression linéaire et logistique : même gradient $\frac1m\sum(\hat y - y)x_j$.
> - Normaliser avec les statistiques du seul jeu d’entraînement.
