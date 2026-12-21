## Ce que travaille ce TD

Les trois exercices font faire **une itération complète de descente de gradient** sur un neurone unique : d’abord sans activation (régression linéaire, à une puis deux variables), puis avec une sigmoïde (régression logistique, pour classer). La trame de résolution est **toujours la même** ; une fois comprise sur l’exercice 1, les deux autres se font mécaniquement.

> [!tip] La trame en cinq étapes
> 1. **Propagation avant** : calculer la prédiction $\hat y^{(i)}$ de chaque exemple $i$ avec les paramètres actuels.
> 2. **Perte** : mesurer l’écart global. En régression, l’erreur quadratique moyenne
>
> $$
> J = \frac{1}{2m}\sum_{i=1}^{m} \big(\hat y^{(i)} - y^{(i)}\big)^2
> $$
>
> 3. **Gradient** : dériver $J$ par rapport à chaque paramètre. Pour un modèle linéaire, on obtient toujours
>
> $$
> \frac{\partial J}{\partial w_j} = \frac1m \sum_{i} \big(\hat y^{(i)} - y^{(i)}\big)\,x_j^{(i)} \qquad \frac{\partial J}{\partial b} = \frac1m \sum_{i} \big(\hat y^{(i)} - y^{(i)}\big)
> $$
>
> 4. **Mise à jour** : $\theta \leftarrow \theta - \alpha\,\partial J / \partial \theta$ pour chaque paramètre.
> 5. **Vérification** : recalculer les prédictions (et $J$) : la perte doit avoir baissé.

**D’où vient la formule du gradient ?** On dérive chaque carré $(\hat y^{(i)} - y^{(i)})^2$ : cela donne $2(\hat y^{(i)} - y^{(i)}) \times \partial \hat y^{(i)} / \partial w_j$. Le 2 se simplifie avec le $\frac{1}{2m}$ (c’est pour cela qu’on met $\tfrac12$ dans la définition), et comme $\hat y = w_1 x_1 + \dots + b$, la dérivée de $\hat y$ par rapport à $w_j$ est $x_j$, et par rapport à $b$ est 1.

On note dans tout le TD $e^{(i)} = \hat y^{(i)} - y^{(i)}$ l’**erreur** de l’exemple $i$ (positive si le modèle prédit trop haut).

## Exercice 1 — Régression linéaire 1D

> [!enonce] Exercice 1
> On estime le salaire annuel d’un développeur selon ses années d’expérience avec un seul neurone sans activation : $\hat y = w \cdot x + b$ ($x$ : années d’expérience, $\hat y$ : salaire prédit, $w$ : importance de l’expérience, $b$ : salaire de base). Données ($m = 4$) : employé 1 : $x = 1$, $y = 3$ (30 000 €) ; employé 2 : $x = 2$, $y = 4$ ; employé 3 : $x = 3$, $y = 6$ ; employé 4 : $x = 4$, $y = 6$. Paramètres initiaux $w = 1$, $b = 1$, taux d’apprentissage $\alpha = 0{,}1$.
>
> 1. **Propagation avant** : calculer les prédictions initiales $\hat y^{(1)}, \dots, \hat y^{(4)}$.
> 2. **Évaluation** : calculer la perte $J(w, b) = \frac{1}{2m}\sum_i (\hat y^{(i)} - y^{(i)})^2$.
> 3. **Gradient** : déterminer $\partial J/\partial w$ et $\partial J/\partial b$, puis leurs valeurs numériques.
> 4. **Mise à jour** : appliquer la descente de gradient pour obtenir les nouveaux $w$ et $b$.
> 5. **Vérification** : calculer les nouvelles prédictions. Le modèle s’est-il amélioré ?

**1. Propagation avant.** Avec $w = 1$ et $b = 1$, la prédiction est $\hat y = x + 1$.

| Employé | $x$ | $y$ | $\hat y = x + 1$ | erreur $e = \hat y - y$ |
|---|---|---|---|---|
| 1 | 1 | 3 | 2 | $-1$ |
| 2 | 2 | 4 | 3 | $-1$ |
| 3 | 3 | 6 | 4 | $-2$ |
| 4 | 4 | 6 | 5 | $-1$ |

Toutes les erreurs sont négatives : la droite passe **en dessous** de tous les points.

**2. Perte.** On élève les erreurs au carré ($1, 1, 4, 1$), on additionne ($7$), on divise par $2m = 8$ :

$$
J = \frac{1 + 1 + 4 + 1}{8} = \frac78 = 0{,}875
$$

**3. Gradient.** On multiplie chaque erreur par son $x$ pour $w$, on prend les erreurs seules pour $b$, puis on fait la moyenne (division par $m = 4$) :

$$
\frac{\partial J}{\partial w} = \frac14\big[(-1)(1) + (-1)(2) + (-2)(3) + (-1)(4)\big] = \frac{-1 - 2 - 6 - 4}{4} = \frac{-13}{4} = -3{,}25
$$

$$
\frac{\partial J}{\partial b} = \frac14\big[-1 - 1 - 2 - 1\big] = \frac{-5}{4} = -1{,}25
$$

**4. Mise à jour.**

$$
w \leftarrow 1 - 0{,}1 \times (-3{,}25) = 1 + 0{,}325 = 1{,}325 \qquad b \leftarrow 1 - 0{,}1 \times (-1{,}25) = 1 + 0{,}125 = 1{,}125
$$

Les gradients étaient négatifs, donc les deux paramètres **augmentent** : la droite monte (le biais) et se redresse (la pente), exactement ce qu’il fallait puisqu’elle passait sous les points.

**5. Vérification.** Nouvelles prédictions $\hat y = 1{,}325\,x + 1{,}125$ :

| Employé | $\hat y$ (nouveau) | $y$ | erreur |
|---|---|---|---|
| 1 | 2,450 | 3 | $-0{,}550$ |
| 2 | 3,775 | 4 | $-0{,}225$ |
| 3 | 5,100 | 6 | $-0{,}900$ |
| 4 | 6,425 | 6 | $+0{,}425$ |

$$
J_{\text{nouveau}} = \frac{0{,}55^2 + 0{,}225^2 + 0{,}9^2 + 0{,}425^2}{8} = \frac{0{,}3025 + 0{,}0506 + 0{,}81 + 0{,}1806}{8} \approx 0{,}168
$$

$0{,}168 < 0{,}875$ : le modèle s’est nettement amélioré, la perte a été **divisée par plus de 5** en une seule itération.

```svg Exercice 1 : les points verts sont les données, les traits rouges les erreurs de la droite de départ ; après un seul pas de gradient, la droite en trait plein colle bien mieux aux données
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 240" width="640"><path d="M50,220 L434.0,220" class="ln"/><path d="M50,220 L50,15.599999999999994" class="ln"/><text x="130" y="236" text-anchor="middle" class="small">1</text><text x="210" y="236" text-anchor="middle" class="small">2</text><text x="290" y="236" text-anchor="middle" class="small">3</text><text x="370" y="236" text-anchor="middle" class="small">4</text><text x="42" y="168" text-anchor="end" class="small">2</text><text x="42" y="112" text-anchor="end" class="small">4</text><text x="42" y="56" text-anchor="end" class="small">6</text><path d="M74,184 L418,63" class="ln-ko dash"/><path d="M74,177 L418,18" class="ln-acc"/><path d="M130,136 L130,164" class="ln-ko" style="stroke-opacity:.5"/><circle cx="130" cy="136" r="6" class="ok"/><path d="M210,108 L210,136" class="ln-ko" style="stroke-opacity:.5"/><circle cx="210" cy="108" r="6" class="ok"/><path d="M290,52 L290,108" class="ln-ko" style="stroke-opacity:.5"/><circle cx="290" cy="52" r="6" class="ok"/><path d="M370,52 L370,80" class="ln-ko" style="stroke-opacity:.5"/><circle cx="370" cy="52" r="6" class="ok"/><text x="422.0" y="63.20000000000002" class="small t-ko">départ : ŷ = x + 1 (J = 0,875)</text><text x="262.0" y="18.400000000000006" class="small t-acc">après un pas : ŷ = 1,325x + 1,125 (J ≈ 0,168)</text><text x="442.0" y="224" class="small">années</text><text x="56" y="15.599999999999994" class="small">salaire</text></svg>
```

## Exercice 2 — Régression linéaire 2D

> [!enonce] Exercice 2
> On estime le prix d’un appartement parisien avec $\hat y = w_1 x_1 + w_2 x_2 + b$, où $x_1$ = surface (en dizaines de m²), $x_2$ = distance au métro (en centaines de mètres), $y$ = prix (en centaines de milliers d’euros). Données : appartement 1 : $x_1 = 3$, $x_2 = 1$, $y = 4$ ; appartement 2 : $x_1 = 5$, $x_2 = 3$, $y = 3$ ; appartement 3 : $x_1 = 2$, $x_2 = 2$, $y = 2$. Paramètres initiaux $w_1 = 1$, $w_2 = 0$ (le modèle ignore la distance), $b = 0$ ; $\alpha = 0{,}1$.
>
> 1. **Prédiction initiale** : calculer $\hat y^{(1)}, \hat y^{(2)}, \hat y^{(3)}$ et l’erreur de chaque appartement.
> 2. **Perte** : calculer $J(W, b) = \frac{1}{2m}\sum_i (\hat y^{(i)} - y^{(i)})^2$.
> 3. **Gradient** : calculer $\partial J/\partial w_1$, $\partial J/\partial w_2$ et $\partial J/\partial b$.
> 4. **Descente de gradient** : mettre à jour $w_1$, $w_2$ et $b$.
> 5. **Analyse** : observer le nouveau signe de $w_2$. Comment l’interpréter d’un point de vue immobilier ?

> [!warn] Coquille de l’énoncé
> L’énoncé annonce $m = 2$ appartements mais en liste **trois**. On utilise les trois exemples, donc $m = 3$.

**1. Prédictions et erreurs.** Avec $w_1 = 1$, $w_2 = 0$, $b = 0$ : $\hat y = 1 \times x_1 + 0 \times x_2 + 0 = x_1$.

| Appartement | $x_1$ | $x_2$ | $y$ | $\hat y$ | $e = \hat y - y$ |
|---|---|---|---|---|---|
| 1 | 3 | 1 | 4 | 3 | $-1$ |
| 2 | 5 | 3 | 3 | 5 | $+2$ |
| 3 | 2 | 2 | 2 | 2 | $0$ |

**2. Perte.**

$$
J = \frac{(-1)^2 + 2^2 + 0^2}{2 \times 3} = \frac{1 + 4 + 0}{6} = \frac56 \approx 0{,}833
$$

**3. Gradient.** Même formule qu’en 1D, avec une dérivée par poids ; pour $w_1$ on multiplie les erreurs par $x_1$, pour $w_2$ par $x_2$ :

$$
\frac{\partial J}{\partial w_1} = \frac13\big[(-1)(3) + (2)(5) + (0)(2)\big] = \frac{-3 + 10 + 0}{3} = \frac73 \approx 2{,}333
$$

$$
\frac{\partial J}{\partial w_2} = \frac13\big[(-1)(1) + (2)(3) + (0)(2)\big] = \frac{-1 + 6 + 0}{3} = \frac53 \approx 1{,}667
$$

$$
\frac{\partial J}{\partial b} = \frac13\big[-1 + 2 + 0\big] = \frac13 \approx 0{,}333
$$

**4. Mise à jour.**

$$
w_1 \leftarrow 1 - 0{,}1 \times 2{,}333 \approx 0{,}767 \qquad w_2 \leftarrow 0 - 0{,}1 \times 1{,}667 \approx -0{,}167 \qquad b \leftarrow 0 - 0{,}1 \times 0{,}333 \approx -0{,}033
$$

**5. Analyse.** Le poids $w_2$ de la distance au métro, nul au départ, devient **négatif**. Concrètement : à surface égale, plus un appartement est loin du métro, plus le prix prédit baisse. C’est l’intuition immobilière attendue (la proximité du métro valorise un bien), et l’algorithme l’a « découverte » à partir des seules données. D’où vient-elle ? L’appartement 2, loin du métro ($x_2 = 3$), était surévalué ($e = +2$) : la correction a fait baisser le poids de la variable sur laquelle il se distingue.

## Exercice 3 — Régression logistique 2D

> [!enonce] Exercice 3
> On évalue des candidats à un poste de développeur avec deux caractéristiques : $x_1$ = nombre de projets validés, $x_2$ = années d’expérience. La décision historique est $y = 1$ (embauché) ou $y = 0$ (rejeté). Le modèle calcule $z = w_1 x_1 + w_2 x_2 + b$ puis $\hat y = \sigma(z) = \dfrac{1}{1 + e^{-z}}$. Données : candidat A : $(2, 1)$, rejeté ; candidat B : $(4, 3)$, embauché ; candidat C : $(1, 4)$, embauché. Paramètres initiaux $w_1 = 0{,}5$, $w_2 = 0{,}5$, $b = -3$ ; $\alpha = 0{,}5$. Valeurs utiles : $\sigma(-1{,}5) \approx 0{,}18$, $\sigma(0{,}5) \approx 0{,}62$, $\sigma(-0{,}5) \approx 0{,}38$.
>
> 1. **Frontière** : elle correspond aux points où le modèle est indécis ($\hat y = 0{,}5$, soit $z = 0$). Déterminer l’équation de la frontière initiale sous la forme $x_2 = a x_1 + c$.
> 2. **Inférence** : calculer $z$ et $\hat y$ pour les trois candidats. Lequel est mal classé ?
> 3. **Gradient** : avec la formule du gradient de l’entropie croisée, calculer $\partial J/\partial w_1$, $\partial J/\partial w_2$, $\partial J/\partial b$.
> 4. **Mise à jour** : calculer les nouveaux paramètres, poser la nouvelle frontière $z = 0$. Le candidat problématique a-t-il été « rattrapé » ?

> [!thm] Pourquoi le gradient garde la même forme
> En régression logistique, on utilise l’**entropie croisée** $J = -\frac1m \sum_i \big[y^{(i)} \ln \hat y^{(i)} + (1 - y^{(i)}) \ln (1 - \hat y^{(i)})\big]$. Quand on la dérive avec la règle de la chaîne, la dérivée de la sigmoïde $\hat y (1 - \hat y)$ se **simplifie** avec le dénominateur produit par la dérivée du logarithme. Il reste exactement la même formule qu’en régression linéaire :
>
> $$
> \frac{\partial J}{\partial w_j} = \frac1m \sum_i \big(\hat y^{(i)} - y^{(i)}\big)\,x_j^{(i)} \qquad \frac{\partial J}{\partial b} = \frac1m \sum_i \big(\hat y^{(i)} - y^{(i)}\big)
> $$
>
> Seule la façon de calculer $\hat y$ change (on passe par la sigmoïde).

**1. Frontière initiale.** On écrit $z = 0$ et on isole $x_2$ :

$$
0{,}5\,x_1 + 0{,}5\,x_2 - 3 = 0 \iff 0{,}5\,x_2 = -0{,}5\,x_1 + 3 \iff x_2 = -x_1 + 6
$$

Donc $a = -1$ et $c = 6$. Au-dessus de cette droite, $z > 0$ (embauche prédite) ; en dessous, rejet.

**2. Inférence.**

| Candidat | $z = 0{,}5\,x_1 + 0{,}5\,x_2 - 3$ | $\hat y = \sigma(z)$ | prédiction | réalité | |
|---|---|---|---|---|---|
| A $(2, 1)$ | $1 + 0{,}5 - 3 = -1{,}5$ | 0,18 | rejeté | rejeté | correct |
| B $(4, 3)$ | $2 + 1{,}5 - 3 = 0{,}5$ | 0,62 | embauché | embauché | correct |
| C $(1, 4)$ | $0{,}5 + 2 - 3 = -0{,}5$ | 0,38 | rejeté | **embauché** | **faux** |

Le candidat **C** est mal classé : il a été embauché, mais il tombe sous la frontière (probabilité 0,38 < 0,5).

**3. Gradient.** Erreurs $e = \hat y - y$ : $e_A = 0{,}18 - 0 = 0{,}18$ ; $e_B = 0{,}62 - 1 = -0{,}38$ ; $e_C = 0{,}38 - 1 = -0{,}62$.

$$
\frac{\partial J}{\partial w_1} = \frac13\big[0{,}18 \times 2 + (-0{,}38) \times 4 + (-0{,}62) \times 1\big] = \frac{0{,}36 - 1{,}52 - 0{,}62}{3} = \frac{-1{,}78}{3} \approx -0{,}593
$$

$$
\frac{\partial J}{\partial w_2} = \frac13\big[0{,}18 \times 1 + (-0{,}38) \times 3 + (-0{,}62) \times 4\big] = \frac{0{,}18 - 1{,}14 - 2{,}48}{3} = \frac{-3{,}44}{3} \approx -1{,}147
$$

$$
\frac{\partial J}{\partial b} = \frac13\big[0{,}18 - 0{,}38 - 0{,}62\big] = \frac{-0{,}82}{3} \approx -0{,}273
$$

**4. Mise à jour** ($\alpha = 0{,}5$) :

$$
w_1 \leftarrow 0{,}5 - 0{,}5 \times (-0{,}593) \approx 0{,}797 \qquad w_2 \leftarrow 0{,}5 - 0{,}5 \times (-1{,}147) \approx 1{,}073 \qquad b \leftarrow -3 - 0{,}5 \times (-0{,}273) \approx -2{,}863
$$

Nouvelle frontière ($z = 0$) :

$$
0{,}797\,x_1 + 1{,}073\,x_2 - 2{,}863 = 0 \iff x_2 = -\frac{0{,}797}{1{,}073}\,x_1 + \frac{2{,}863}{1{,}073} \approx -0{,}742\,x_1 + 2{,}668
$$

**Le candidat C est-il rattrapé ?** On recalcule son score :

$$
z_C = 0{,}797 \times 1 + 1{,}073 \times 4 - 2{,}863 \approx 2{,}227 > 0 \qquad \hat y_C = \sigma(2{,}227) \approx 0{,}90
$$

**Oui** : dès la première itération, la frontière s’est déplacée et C est maintenant prédit embauché (90 %). C’est le poids de l’expérience $w_2$ qui a le plus augmenté (de 0,5 à 1,073), car c’est la variable où C est fort ($x_2 = 4$).

```svg Exercice 3 : la frontière de départ (pointillés rouges) laisse C du mauvais côté ; après un pas, la frontière en trait plein a pivoté et C est bien classé
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 250" width="380"><path d="M50,230 L330,230" class="ln"/><path d="M50,230 L50,14.0" class="ln"/><text x="90" y="246" text-anchor="middle" class="small">1</text><text x="130" y="246" text-anchor="middle" class="small">2</text><text x="170" y="246" text-anchor="middle" class="small">3</text><text x="210" y="246" text-anchor="middle" class="small">4</text><text x="250" y="246" text-anchor="middle" class="small">5</text><text x="290" y="246" text-anchor="middle" class="small">6</text><text x="42" y="194" text-anchor="end" class="small">1</text><text x="42" y="154" text-anchor="end" class="small">2</text><text x="42" y="114" text-anchor="end" class="small">3</text><text x="42" y="74" text-anchor="end" class="small">4</text><text x="42" y="34" text-anchor="end" class="small">5</text><path d="M74.0,14.0 L290,230" class="ln-ko dash"/><path d="M50,123 L194,230" class="ln-acc"/><circle cx="130" cy="190" r="7" class="ko"/><text x="141" y="182" class="small">A rejeté</text><circle cx="210" cy="110" r="7" class="ok"/><text x="221" y="102" class="small">B embauché</text><circle cx="90" cy="70" r="7" class="ok"/><text x="101" y="62" class="small">C embauché</text><text x="226.0" y="142.0" class="small t-ko">avant : x₂ = −x₁ + 6</text><text x="202.0" y="178.0" class="small t-acc">après : x₂ ≈ −0,74x₁ + 2,67</text></svg>
```

> [!exam] À retenir pour le partiel
> - Trame : prédictions → perte → gradient → mise à jour → vérification.
> - MSE $\frac{1}{2m}\sum e^2$ ; gradients $\frac1m \sum e\,x_j$ et $\frac1m \sum e$ ; même forme en logistique (entropie croisée).
> - Gradient négatif ⇒ le paramètre augmente (on retire $\alpha \times$ gradient).
> - Frontière logistique : $z = 0$, puis isoler $x_2$.
> - Vérifier : recalculer $J$ (régression) ou le score du point mal classé (logistique).
