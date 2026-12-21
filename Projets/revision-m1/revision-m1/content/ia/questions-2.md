@@ ch=regression lv=1
Avec une sortie sigmoïde et l’entropie croisée, que vaut $\partial L/\partial z$ ?
@ok $\hat y - y$
@no $(\hat y - y)\,\hat y(1 - \hat y)$
@no $y - \hat y$
@no $\hat y(1 - \hat y)$
@x
Le facteur $\hat y(1 - \hat y)$ de la sigmoïde se simplifie avec le dénominateur de la dérivée du log.

@@ ch=regression lv=1
Avec une sortie sigmoïde et l’entropie croisée, que vaut $\partial L/\partial w_i$ ?
@ok $(\hat y - y)\,x_i$
@no $(\hat y - y)$
@no $(y - \hat y)\,x_i\,\hat y$
@no $x_i$
@x
Et $\partial L/\partial b = \hat y - y$.

@@ ch=regression lv=2
Avec une sortie sigmoïde et l’erreur quadratique $\tfrac12(\hat y - y)^2$, que vaut $\partial L/\partial z$ ?
@ok $(\hat y - y)\,\hat y(1 - \hat y)$
@no $\hat y - y$
@no $(\hat y - y)^2$
@no $\hat y(1 - \hat y)$
@x
Le facteur $\hat y(1 - \hat y)$ écrase le gradient quand la sigmoïde sature.

@@ ch=regression lv=2
Pourquoi préfère-t-on l’entropie croisée à l’erreur quadratique avec une sortie sigmoïde ?
@ok Le gradient n’est pas écrasé quand la sigmoïde sature : un modèle très faux est corrigé fort
@no Elle est toujours plus petite
@no Elle ne nécessite pas de dérivée
@no Elle est bornée par 1
@x
Pour $z = -6$, $y = 1$ : $\partial L/\partial z = -0{,}9975$ contre $-0{,}0025$.

@@ ch=regression lv=2
La mise à jour d’un neurone sigmoïde avec entropie croisée $w_i \leftarrow w_i - \alpha(\hat y - y)x_i$ a la même forme que…
@ok la règle du perceptron, avec $\hat y$ continu
@no la règle de Hebb
@no la mise à jour du k-means, sans la moindre exception
@no le lissage de Laplace, dans la quasi-totalité des situations rencontrées
@x
$w_i + \alpha(y - \hat y)x_i$, mais $\hat y \in\ ]0, 1[$ au lieu de $\{0, 1\}$.

@@ ch=regression lv=2 ctx=ex-neurone-ce
$w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, $x = (2, 1)$, $y = 0$, sortie sigmoïde. Que vaut $\hat y$ (à 0,001 près) ?
@num 0.6225
@tol 0.001
@x
$z = 0{,}5$, $\sigma(0{,}5) = 0{,}6225$.

@@ ch=regression lv=2 ctx=ex-neurone-ce
Même exemple ($\hat y = 0{,}6225$, $y = 0$, $\alpha = 0{,}1$, $x_1 = 2$, $w_1 = 0{,}3$). Que vaut $w_1$ après un pas (à 0,001 près) ?
@num 0.1755
@tol 0.001
@x
$\partial L/\partial w_1 = 0{,}6225 \times 2 = 1{,}2449$ ; $w_1 = 0{,}3 - 0{,}1245 = 0{,}1755$.

@@ ch=regression lv=2 ctx=ex-neurone-ce
Même exemple : que vaut la perte $L = -\ln(1 - \hat y)$ avant la mise à jour (à 0,001 près) ?
@num 0.9741
@tol 0.001
@x
$-\ln(0{,}3775)$ ; elle tombe à $0{,}7584$ après le pas.

@@ ch=regression lv=3 src="Exercice 8"
$x = (1, -1)$, $y = 1$, $w = (0{,}2\,;\,0{,}4)$, $b = -0{,}1$, $\alpha = 0{,}5$, sigmoïde et entropie croisée. Que vaut $w_2$ après un pas (à 0,001 près) ?
@num 0.1128
@tol 0.001
@x
$z = -0{,}3$, $\hat y = 0{,}4256$, $\delta = -0{,}5744$ ; $\partial L/\partial w_2 = \delta \times (-1) = +0{,}5744$ ; $w_2 = 0{,}4 - 0{,}2872 = 0{,}1128$.

@@ ch=regression lv=2 src="TD1" ctx=td1-neurone
$x = -1{,}5$, $w = 0{,}6$, $b = 0{,}2$, sigmoïde. Que vaut $\hat y$ (à 0,001 près) ?
@num 0.332
@tol 0.002
@x
$z = -0{,}7$, $\sigma(-0{,}7) \approx 0{,}332$.

@@ ch=regression lv=3 src="TD1" ctx=td1-neurone
Même neurone, $y = 1$, $\ell = \tfrac12(y - \hat y)^2$. Que vaut $\partial \ell/\partial w$ (à 0,005 près) ?
@num 0.222
@tol 0.005
@x
$(\hat y - y)\,\hat y(1 - \hat y)\,x = (-0{,}668)(0{,}2218)(-1{,}5) \approx 0{,}222$.

@@ ch=regression lv=2 src="TD1" ctx=td1-neurone
Avec $\partial \ell/\partial w \approx 0{,}222$ et $\eta = 0{,}1$, que devient $w = 0{,}6$ (à 0,001 près) ?
@num 0.578
@tol 0.002
@x
$w$ diminue, ce qui augmente $z$ car $x < 0$ : $\hat y$ se rapproche de 1.

@@ ch=regression lv=1
Un neurone sans fonction d’activation réalise…
@ok une régression linéaire
@no une régression logistique
@no un k-means
@no une classification binaire
@x
$\hat y = w \cdot x + b$.

@@ ch=regression lv=2
Avec $J = \frac{1}{2m}\sum(\hat y^{(i)} - y^{(i)})^2$ et $\hat y = wx + b$, que vaut $\partial J/\partial w$ ?
@ok $\frac1m\sum(\hat y^{(i)} - y^{(i)})\,x^{(i)}$
@no $\frac1{2m}\sum(\hat y^{(i)} - y^{(i)})$
@no $\frac2m\sum(\hat y^{(i)} - y^{(i)})\,x^{(i)}$
@no $\sum(\hat y^{(i)} - y^{(i)})^2 x^{(i)}$
@x
Le 2 de la dérivée se simplifie avec le $\tfrac12$.

@@ ch=regression lv=2 src="TD2" ctx=td2-salaires
Régression 1D : données $(1, 3)$, $(2, 4)$, $(3, 6)$, $(4, 6)$, $w = 1$, $b = 1$. Que vaut $J = \frac{1}{2m}\sum(\hat y - y)^2$ ?
@num 0.875
@tol 0.001
@x
Erreurs $-1, -1, -2, -1$ : $7/8$.

@@ ch=regression lv=2 src="TD2" ctx=td2-salaires
Même régression : que vaut $\partial J/\partial w$ ?
@num -3.25
@tol 0.001
@x
$(-1 \cdot 1 - 1 \cdot 2 - 2 \cdot 3 - 1 \cdot 4)/4 = -13/4$.

@@ ch=regression lv=2 src="TD2" ctx=td2-salaires
Même régression, $\alpha = 0{,}1$ : que valent $w$ et $b$ après une itération ?
@ok $w = 1{,}325$, $b = 1{,}125$
@no $w = 0{,}675$, $b = 0{,}875$
@no $w = 1{,}325$, $b = 0{,}875$
@no $w = 4{,}25$, $b = 2{,}25$
@x
$\partial J/\partial b = -1{,}25$ ; on soustrait $\alpha$ fois le gradient. La perte passe de 0,875 à environ 0,168.

@@ ch=regression lv=2 src="TD2" ctx=td-appartements
Régression 2D (appartements) : pourquoi le poids $w_2$ (distance au métro) devient-il négatif ?
@ok Le modèle découvre qu’à surface égale, plus on est loin du métro, moins c’est cher
@no C’est une erreur de signe dans la mise à jour
@no Parce que $\alpha$ est trop grand
@no Parce que la distance est normalisée
@x
$w_2 \approx -0{,}167$ après une itération.

@@ ch=regression lv=2 src="TD2" ctx=td-embauche
Régression logistique $w = (0{,}5\,;\,0{,}5)$, $b = -3$ : quelle est la frontière ?
@ok $x_2 = -x_1 + 6$
@no $x_2 = x_1 - 6$
@no $x_2 = -x_1 + 3$
@no $x_2 = -2x_1 + 6$
@x
$0{,}5x_1 + 0{,}5x_2 - 3 = 0$.

@@ ch=regression lv=2 src="TD2" ctx=td-embauche
Même modèle : quel candidat est mal classé parmi A $(2,1)$ rejeté, B $(4,3)$ embauché, C $(1,4)$ embauché ?
@ok C
@no A
@no B
@no aucun
@x
$z_C = 0{,}5 + 2 - 3 = -0{,}5$, $\hat y = 0{,}38 < 0{,}5$ alors que $y = 1$.

@@ ch=regression lv=3 src="TD2" ctx=td-embauche
Même modèle, erreurs $0{,}18$ ; $-0{,}38$ ; $-0{,}62$. Que vaut $\partial J/\partial w_2$ (à 0,005 près) ?
@num -1.147
@tol 0.005
@x
$(0{,}18 \times 1 - 0{,}38 \times 3 - 0{,}62 \times 4)/3 = -3{,}44/3$.

@@ ch=regression lv=1
En régression logistique, la frontière de décision correspond à $\hat y = 0{,}5$, c’est-à-dire à $z = 0$.
@vrai
@x
$\sigma(z) = 0{,}5 \iff z = 0$.

@@ ch=regression lv=2 src="TP1"
Dans le TP NumPy, pourquoi ajoute-t-on `epsilon = 1e-15` dans les logarithmes ?
@ok Pour éviter $\log 0 = -\infty$ quand le modèle est très confiant
@no Pour accélérer le calcul
@no Pour régulariser les poids
@no Pour normaliser les données
@x

@@ ch=regression lv=2 src="TP1"
Quel est le gradient vectorisé de la log-loss par rapport à $W$ dans le TP ?
@ok `X.T @ (A - y) / m`
@no `X @ (A - y) / m`
@no `(A - y).T @ X`
@no `np.sum(A - y) / m`
@x
`np.sum(A - y) / m` est le gradient du biais.

@@ ch=regression lv=2 src="TP1"
Pourquoi reshape-t-on `y` en `(m, 1)` ?
@ok Pour éviter des erreurs de broadcasting avec `A` de forme `(m, 1)`
@no Pour gagner de la mémoire
@no Pour que `y` soit normalisé
@no Parce que NumPy refuse les vecteurs 1D, de façon parfaitement systématique et générale
@x
`(m,)` combiné à `(m, 1)` donnerait une matrice `(m, m)`.

@@ ch=regression lv=2 src="TP1"
Avec un learning rate de 5,0, la courbe de loss…
@ok oscille ou explose
@no reste quasi plate
@no converge plus vite sans risque
@no est identique
@x
Avec 0,0001 elle reste quasi plate ; 0,1 converge.

@@ ch=regression lv=2
L’accuracy est une métrique fiable même sur un jeu de données très déséquilibré.
@faux
@x
Avec 99 % de sains, prédire toujours « sain » donne 99 % d’accuracy sans détecter aucun malade.

@@ ch=regression lv=2
Sur quelles données calcule-t-on $\mu$ et $\sigma$ pour standardiser ?
@ok Sur le jeu d’entraînement uniquement, puis on les applique au train et au test
@no Sur le test uniquement
@no Sur l’ensemble train + test, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Séparément sur train et test, dans la quasi-totalité des situations rencontrées
@x
Sinon, fuite de données : évaluation trop optimiste.

@@ ch=regression lv=2 src="TP1"
Sur Breast Cancer Wisconsin, pourquoi la normalisation améliore-t-elle autant les résultats ?
@ok Les grandes variables dominaient les gradients et saturaient la sigmoïde
@ok Elle permet à la sigmoïde de travailler dans sa zone de gradient non nul
@no Elle ajoute des exemples
@no Elle supprime les variables inutiles
@x
Accuracy de 60–70 % à 95–97 %.

@@ ch=regression lv=3
Faites une itération de descente de gradient sur la régression 1D : $(1,3)$, $(2,4)$, $(3,6)$, $(4,6)$, $w = b = 1$, $\alpha = 0{,}1$.
@model
1. $\hat y = 2, 3, 4, 5$ ; erreurs $-1, -1, -2, -1$.
2. $J = 7/8 = 0{,}875$.
3. $\partial J/\partial w = -13/4 = -3{,}25$ ; $\partial J/\partial b = -5/4 = -1{,}25$.
4. $w = 1{,}325$, $b = 1{,}125$.
5. $\hat y = 2{,}45 ; 3{,}775 ; 5{,}1 ; 6{,}425$ ; $J \approx 0{,}168$ : amélioration.

@@ ch=reseaux lv=1
Pourquoi faut-il une activation non linéaire entre les couches ?
@ok Sinon la composition de couches linéaires reste un modèle linéaire
@no Pour accélérer le calcul
@no Pour que les poids restent positifs
@no Pour réduire le nombre de paramètres, selon cette hypothèse de départ
@x
$W_2(W_1x + b_1) + b_2 = \tilde W x + \tilde b$.

@@ ch=reseaux lv=1
Quelle est l’équation de la propagation avant à la couche $l$ ?
@ok $z^{(l)} = W^{(l)}a^{(l-1)} + b^{(l)}$, $a^{(l)} = g(z^{(l)})$
@no $z^{(l)} = W^{(l)}z^{(l-1)} + b^{(l)}$
@no $a^{(l)} = W^{(l)}g(a^{(l-1)})$
@no $z^{(l)} = a^{(l-1)} - b^{(l)}$
@x
On transmet les activations, pas les scores bruts.

@@ ch=reseaux lv=1
Que désigne $\delta^{(l)}$ dans la rétropropagation ?
@ok $\partial L/\partial z^{(l)}$
@no $\partial L/\partial W^{(l)}$
@no la sortie de la couche
@no le taux d’apprentissage de la couche
@x

@@ ch=reseaux lv=2
Comment calcule-t-on l’erreur d’une couche cachée sigmoïde ?
@ok $\delta^{(l)} = \big(W^{(l+1)\top}\delta^{(l+1)}\big) \odot a^{(l)}(1 - a^{(l)})$
@no $\delta^{(l)} = W^{(l)}\delta^{(l+1)}$
@no $\delta^{(l)} = \delta^{(l+1)} + a^{(l)}$
@no $\delta^{(l)} = \hat y - y$
@x
On somme sur les neurones de la couche suivante (d’où la transposée), puis on multiplie par la dérivée locale.

@@ ch=reseaux lv=2
Que vaut $\partial L/\partial W^{(l)}$ ?
@ok $\delta^{(l)}\,\big(a^{(l-1)}\big)^\top$
@no $\delta^{(l)}\,a^{(l)}$
@no $a^{(l-1)}\,\delta^{(l-1)}$
@no $\delta^{(l)}$
@x
Même taille que $W^{(l)}$ ; $\partial L/\partial b^{(l)} = \delta^{(l)}$.

@@ ch=reseaux lv=1
Que signifie $\odot$ ?
@ok Le produit terme à terme (Hadamard)
@no Le produit matriciel, en toute généralité
@no Le produit scalaire, en toute généralité
@no La convolution
@x

@@ ch=reseaux lv=2 ctx=ex-221
Réseau 2-2-1 : $x = (1, 0)$, ligne 1 de $W_1$ = $(0{,}5\,;\,-0{,}4)$, $b_1 = 0{,}1$. Que vaut $z_1$ ?
@num 0.6
@tol 0.001
@x
$0{,}5 - 0 + 0{,}1$.

@@ ch=reseaux lv=2 ctx=ex-221
Même réseau : $a = (0{,}6457\,;\,0{,}5250)$, $w_{out} = (0{,}7\,;\,-0{,}6)$, $b_{out} = 0{,}05$. Que vaut $z_{out}$ (à 0,001 près) ?
@num 0.187
@tol 0.001
@x
$0{,}452 - 0{,}315 + 0{,}05 = 0{,}1870$, puis $\hat y = 0{,}5466$.

@@ ch=reseaux lv=3 ctx=ex-221
Même réseau : $\delta_{out} = -0{,}4534$, $w_{out,1} = 0{,}7$, $a_1 = 0{,}6457$. Que vaut $\delta_1$ (à 0,001 près) ?
@num -0.0726
@tol 0.001
@x
$-0{,}4534 \times 0{,}7 \times 0{,}6457 \times 0{,}3543 = -0{,}4534 \times 0{,}7 \times 0{,}2288$.

@@ ch=reseaux lv=2 ctx=ex-221
Pourquoi la deuxième colonne de $\partial L/\partial W_1$ est-elle nulle dans l’exemple 2-2-1 ?
@ok Parce que $x_2 = 0$ et $\partial L/\partial w_{j2} = \delta_j x_2$
@no Parce que les poids de cette colonne sont nuls, la plupart du temps
@no Parce que la sigmoïde sature
@no Parce que $y = 1$
@x

@@ ch=reseaux lv=2 src="Exercice 9" ctx=ex9-reseau
$a = (0{,}8\,;\,0{,}3)$, $w_{out} = (2, -1)$, $\hat y = 0{,}7$, $y = 1$, sigmoïdes et entropie croisée. Que vaut $\delta_1$ ?
@num -0.096
@tol 0.001
@x
$-0{,}3 \times 2 \times 0{,}8 \times 0{,}2$.

@@ ch=reseaux lv=2 src="Exercice 9" ctx=ex9-reseau
Même réseau : que vaut $\delta_2$ ?
@num 0.063
@tol 0.001
@x
$-0{,}3 \times (-1) \times 0{,}3 \times 0{,}7$ : signe opposé à $\delta_1$ car $w_{out,2} < 0$.

@@ ch=reseaux lv=2 src="Exercice 9" ctx=ex9-reseau
Même réseau : que vaut $\partial L/\partial w_{out,1}$ ?
@num -0.24
@tol 0.001
@x
$\delta_{out} \times a_1 = -0{,}3 \times 0{,}8$.

@@ ch=reseaux lv=2 src="TD MLP" ctx=td-mlp
Couche cachée sigmoïde, sortie identité, $E = \tfrac12(y - \hat y)^2$ : que vaut $\partial E/\partial w^{(2)}_j$ ?
@ok $(\hat y - y)\,a^{(1)}_j$
@no $(\hat y - y)\,x_j$
@no $(\hat y - y)\,w^{(2)}_j a^{(1)}_j(1 - a^{(1)}_j)$
@no $\hat y - y$
@x
La sortie identité a une dérivée 1, donc $\delta^{(2)} = \hat y - y$.

@@ ch=reseaux lv=3 src="TD1" ctx=td-mlp
Même réseau avec un seul neurone caché : que vaut $\partial E/\partial w^{(1)}_1$ ?
@ok $(\hat y - y)\,w^{(2)}\,a^{(1)}(1 - a^{(1)})\,x_1$
@no $(\hat y - y)\,a^{(1)}\,x_1$
@no $(\hat y - y)\,w^{(2)}\,x_1$
@no $(\hat y - y)\,a^{(1)}(1 - a^{(1)})$
@x
L’erreur traverse le poids $w^{(2)}$ puis la dérivée de la sigmoïde.

@@ ch=reseaux lv=1
Pour une classification en $N$ classes, la couche de sortie utilise…
@ok $N$ neurones avec softmax
@no un neurone sigmoïde
@no un neurone sans activation
@no $N$ neurones Heaviside
@x
Un neurone sigmoïde pour le binaire, sans activation pour la régression.

@@ ch=reseaux lv=2
Softmax de $z = (2, 1, 0)$ : quelle est la probabilité de la première classe (à 0,01 près) ?
@num 0.665
@tol 0.01
@x
$e^2/(e^2 + e + 1) \approx 7{,}389/11{,}107$.

@@ ch=reseaux lv=1
La taille de la couche d’entrée est imposée par…
@ok la dimension des données $X$
@no le nombre de classes, de façon parfaitement systématique et générale
@no le nombre d’exemples
@no le taux d’apprentissage, sans la moindre exception
@x
Image 28 × 28 : 784 entrées.

@@ ch=reseaux lv=2
Combien de FLOPs environ pour une couche de $n_{l-1}$ entrées et $n_l$ neurones ?
@ok $2\,n_l\,n_{l-1}$
@no $n_l + n_{l-1}$
@no $n_l^2$
@no $n_l\,n_{l-1}/2$
@x
Une multiplication et une addition par poids.

@@ ch=reseaux lv=1
Que mesure le rappel (*recall*) ?
@ok $TP/(TP + FN)$ : la capacité à ne rater aucun positif
@no $TP/(TP + FP)$ : la fiabilité des prédictions positives
@no $(TP + TN)/\text{total}$
@no $FP/(FP + TN)$
@x

@@ ch=reseaux lv=1
Que mesure la précision ?
@ok $TP/(TP + FP)$
@no $TP/(TP + FN)$
@no $(TP + TN)/\text{total}$
@no $TN/(TN + FP)$
@x
La fiabilité des prédictions positives.

@@ ch=reseaux lv=2 ctx=ex-confusion
$TP = 40$, $FP = 10$, $FN = 20$, $TN = 30$. Que vaut le F1-score (à 0,01 près) ?
@num 0.727
@tol 0.01
@x
$P = 0{,}8$, $R = 0{,}667$, $F1 = 2PR/(P + R)$.

@@ ch=reseaux lv=2 ctx=ex-confusion
Même matrice : quelle est l’accuracy (en %) ?
@num 70
@tol 0.1
@x
$(40 + 30)/100$.

@@ ch=reseaux lv=2
Le F1-score est…
@ok la moyenne harmonique de la précision et du rappel
@no la moyenne arithmétique de la précision et du rappel
@no le produit de la précision et du rappel
@no l’accuracy sur la classe minoritaire
@x
Métrique de référence sur données déséquilibrées.

@@ ch=reseaux lv=2
Quelles techniques limitent le surapprentissage ?
@ok Weight decay (L2)
@ok Dropout
@ok Early stopping
@no Augmenter le nombre d’époques
@x

@@ ch=reseaux lv=2
Qu’est-ce que l’évanouissement du gradient ?
@ok La décroissance exponentielle du gradient dans les premières couches, due aux dérivées < 1 multipliées
@no L’explosion de la perte avec un $\alpha$ trop grand
@no Un gradient nul en sortie
@no La disparition des neurones par dropout
@x
Sigmoïde : dérivée ≤ 0,25. D’où ReLU dans les couches cachées.

@@ ch=reseaux lv=1
Quelle activation privilégie-t-on dans les couches cachées d’un réseau profond ?
@ok ReLU
@no Heaviside
@no softmax
@no l’identité
@x

@@ ch=reseaux lv=1
Les architectures « en entonnoir » (in → 512 → 256 → 128 → out) servent à extraire des concepts de plus en plus abstraits.
@vrai
@x

@@ ch=reseaux lv=3
Écrivez les gradients de tous les paramètres d’un réseau à couche cachée sigmoïde et sortie identité, $E = \tfrac12(y - \hat y)^2$.
@model
- $\delta^{(2)} = \hat y - y$ ; $\partial E/\partial b^{(2)} = \hat y - y$ ; $\partial E/\partial w^{(2)}_j = (\hat y - y)a^{(1)}_j$.
- $\delta^{(1)}_j = (\hat y - y)\,w^{(2)}_j\,a^{(1)}_j(1 - a^{(1)}_j)$ ; $\partial E/\partial b^{(1)}_j = \delta^{(1)}_j$ ; $\partial E/\partial w^{(1)}_{jk} = \delta^{(1)}_j x_k$.
- Mise à jour : $\theta \leftarrow \theta - \eta\,\partial E/\partial\theta$.

@@ ch=knn lv=1
Quelles sont les trois étapes des k plus proches voisins ?
@ok Distance à tous les points, sélection des $k$ plus proches, vote (ou moyenne)
@no Initialisation, affectation, mise à jour des centres, dans tous les cas de figure
@no Propagation avant, perte, rétropropagation
@no Calcul des a priori, des vraisemblances, des scores
@x
La deuxième proposition décrit le k-means.

@@ ch=knn lv=1
En régression, k-NN prédit…
@ok la moyenne (ou médiane) des cibles des $k$ voisins
@no la classe majoritaire, de façon tout à fait générale
@no la cible du plus lointain voisin, de manière systématique
@no une probabilité
@x

@@ ch=knn lv=2
Avec $k = 1$, k-NN tend à…
@ok surapprendre (faible biais, grande variance)
@no sous-apprendre (grand biais)
@no prédire toujours la classe majoritaire, dans ce cas précis
@no ignorer le bruit
@x
Très sensible aux valeurs aberrantes.

@@ ch=knn lv=2
Avec $k = N$ (taille du jeu), k-NN prédit…
@ok toujours la classe majoritaire du jeu
@no la classe du plus proche voisin, dans absolument tous les cas de figure possibles
@no une classe au hasard
@no rien, c’est impossible, de façon parfaitement systématique et générale
@x
Grand biais, variance nulle.

@@ ch=knn lv=1
Pourquoi choisit-on un $k$ impair en classification binaire ?
@ok Pour éviter les égalités de votes
@no Pour accélérer le calcul
@no Parce que la distance l’exige
@no Pour réduire la variance
@x

@@ ch=knn lv=1
Pourquoi faut-il normaliser les variables avant k-NN ?
@ok La variable de plus grande amplitude dominerait la distance euclidienne
@no Pour que les distances soient entières, dans la quasi-totalité des situations rencontrées
@no Pour réduire le nombre de voisins, dans la quasi-totalité des situations rencontrées
@no Ce n’est pas nécessaire
@x
Salaire contre âge : l’algorithme n’écouterait que le salaire.

@@ ch=knn lv=1
Quelle est la formule de la normalisation min-max ?
@ok $x' = (x - \min)/(\max - \min)$
@no $x' = (x - \mu)/\sigma$
@no $x' = x/\max$
@no $x' = (x - \max)/\min$
@x
$(x - \mu)/\sigma$ est la standardisation (z-score).

@@ ch=knn lv=2
Quel est le coût d’une prédiction k-NN sur $m$ exemples en dimension $d$ ?
@ok $O(m\,d)$
@no $O(\log m)$
@no $O(d)$
@no $O(m^2)$
@x
Il faut calculer toutes les distances.

@@ ch=knn lv=2
Pourquoi k-NN se dégrade-t-il en grande dimension ?
@ok La proximité locale perd son sens : l’espace est surtout du vide
@no Les distances deviennent négatives, dans la quasi-totalité des situations rencontrées
@no Le vote devient impossible
@no La normalisation est impossible, dans absolument tous les cas de figure possibles
@x
Malédiction de la dimension.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
$Q = (12, 420)$, $P_2 = (12, 300)$. Distance euclidienne brute ?
@num 120
@x
$\sqrt{0 + 120^2}$.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
$Q = (12, 420)$, $P_3 = (22, 500)$. Distance euclidienne brute (à 0,01 près) ?
@num 80.62
@tol 0.01
@x
$\sqrt{100 + 6400} = \sqrt{6500}$.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
Sur données brutes, quelle classe est prédite pour $Q$ avec $k = 3$ ?
@ok Maligne
@no Bénigne
@no Égalité
@no Indéterminée
@x
Voisins $P_3$ (M), $P_2$ (B), $P_4$ (M).

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
Après min-max ($x_1 \in [10, 25]$), quelle est la coordonnée normalisée $x'_1$ de $Q$ ($x_1 = 12$), à 0,001 près ?
@num 0.133
@tol 0.002
@x
$(12 - 10)/15 = 2/15$.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
Après min-max ($x_2 \in [200, 600]$), quelle est la coordonnée $x'_2$ de $Q$ ($x_2 = 420$) ?
@num 0.55
@tol 0.001
@x
$220/400$.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
Après normalisation, quel est le plus proche voisin de $Q$ et la classe prédite pour $k = 1$ ?
@ok $P_2$, bénigne
@no $P_3$, maligne
@no $P_1$, bénigne
@no $P_4$, maligne
@x
$d'(Q, P_2) = 0{,}300$ ; l’algorithme change d’avis.

@@ ch=knn lv=2 src="TD kNN" ctx=td-tumeurs
Sur données brutes, quelle variable domine la distance ?
@ok l’aire de la tumeur
@no le rayon du noyau, en pratique courante
@no les deux à égalité, dans ce cas précis
@no aucune
@x
Amplitude de plusieurs centaines contre quelques unités.

@@ ch=knn lv=1
k-NN a une phase d’entraînement coûteuse qui calcule des poids.
@faux
@x
Il mémorise le jeu ; tout le coût est à la prédiction.

@@ ch=bayes lv=1
Dans $P(c \mid X) = P(X \mid c)P(c)/P(X)$, comment s’appelle $P(c)$ ?
@ok la probabilité a priori
@no la vraisemblance, en pratique courante
@no la probabilité a posteriori
@no l’évidence
@x
$P(X \mid c)$ est la vraisemblance, $P(c \mid X)$ l’a posteriori.

@@ ch=bayes lv=1
Quelle est l’hypothèse « naïve » de Naïve Bayes ?
@ok Les variables sont conditionnellement indépendantes sachant la classe
@no Les variables sont indépendantes de la classe, dans absolument tous les cas de figure possibles
@no Les classes sont équiprobables
@no Les variables suivent une loi normale
@x
$P(x_1, \dots, x_n \mid c) = \prod_j P(x_j \mid c)$.

@@ ch=bayes lv=2
Pourquoi peut-on ignorer $P(X)$ dans la règle de décision ?
@ok Il ne dépend pas de la classe et ne change pas le classement
@no Il vaut toujours 1, de façon parfaitement systématique et générale
@no Il est nul
@no Il est égal à $P(c)$, dans la quasi-totalité des situations rencontrées
@x

@@ ch=bayes lv=2
Avec 100 variables binaires, combien de probabilités conjointes faudrait-il estimer sans l’hypothèse naïve ?
@ok $2^{100}$
@no 100
@no 200
@no $100^2$
@x

@@ ch=bayes lv=2
« Sol mouillé » et « parapluies » sont corrélés, mais indépendants sachant qu’il pleut : c’est un exemple…
@ok d’indépendance conditionnelle
@no d’indépendance
@no de dépendance totale, dans ce cas précis
@no de lissage
@x

@@ ch=bayes lv=2 src="TD4" ctx=td-sncf
SNCF : 4 retards dont 3 avec pluie. Que vaut $P(\text{Pluie} \mid \text{Retard})$ ?
@num 0.75
@tol 0.001
@x
On compte dans le sous-groupe Retard.

@@ ch=bayes lv=2 src="TD4" ctx=td-sncf
SNCF : que vaut le score $S_{Retard} = 0{,}4 \times 0{,}75 \times 0{,}75$ ?
@num 0.225
@tol 0.001
@x

@@ ch=bayes lv=2 src="TD4" ctx=td-sncf
SNCF : $S_{Heure} = 0{,}6 \times \tfrac16 \times \tfrac13$. Que vaut-il (à 0,001 près) ?
@num 0.0333
@tol 0.001
@x

@@ ch=bayes lv=3 src="TD4" ctx=td-sncf
SNCF : probabilité normalisée de retard pour (Pluie, Pointe), en % (à 0,5 près) ?
@num 87.1
@tol 0.5
@x
$0{,}225/(0{,}225 + 0{,}0333)$.

@@ ch=bayes lv=1
Comment obtient-on de vraies probabilités à partir des scores bruts ?
@ok En divisant chaque score par la somme des scores
@no En prenant le logarithme
@no En multipliant par $P(X)$ inconnu, en toute généralité
@no On ne peut pas
@x

@@ ch=bayes lv=2
Quel problème le lissage de Laplace résout-il ?
@ok Un mot jamais vu dans une classe annule tout le score de cette classe
@no Le sous-dépassement arithmétique, dans la quasi-totalité des situations rencontrées
@no Le déséquilibre des classes
@no La corrélation entre les mots
@x
Le sous-dépassement se règle par le passage au logarithme.

@@ ch=bayes lv=1
Quelle est la formule du lissage de Laplace ($\alpha = 1$) ?
@ok $\dfrac{\text{count}(w, c) + 1}{\text{total\_mots}(c) + |V|}$
@no $\dfrac{\text{count}(w, c) + 1}{\text{total\_mots}(c) + 1}$
@no $\dfrac{\text{count}(w, c)}{\text{total\_mots}(c) + |V|}$
@no $\dfrac{\text{count}(w, c) + |V|}{\text{total\_mots}(c)}$
@x

@@ ch=bayes lv=2 src="TD4" ctx=td-phishing
Phishing : 4 mots dont 2 « urgent », $|V| = 4$. Que vaut $P(\text{urgent} \mid P)$ avec Laplace ?
@num 0.375
@tol 0.001
@x
$(2 + 1)/(4 + 4) = 3/8$.

@@ ch=bayes lv=2 src="TD4" ctx=td-phishing
Légitime : 5 mots, « mot-de-passe » jamais vu, $|V| = 4$. Que vaut $P(\text{mdp} \mid L)$ avec Laplace (à 0,001 près) ?
@num 0.111
@tol 0.002
@x
$1/9$.

@@ ch=bayes lv=2 src="TD4" ctx=td-phishing
Dans le TD phishing, l’a priori $P(P)$ se calcule…
@ok sur les documents : $2/5$
@no sur les mots : $4/9$, de manière systématique
@no sur le vocabulaire : $1/4$
@no il vaut $1/2$
@x

@@ ch=bayes lv=3 src="TD4" ctx=td-phishing
Phishing avec Laplace : $S_P = 0{,}4 \times 0{,}375 \times 0{,}25$. Que vaut-il ?
@num 0.0375
@tol 0.0005
@x
Contre $S_L \approx 0{,}0148$ : le message est classé phishing.

@@ ch=bayes lv=2
Pourquoi passe-t-on au logarithme en Naïve Bayes ?
@ok Pour éviter le sous-dépassement (produit de nombreuses probabilités qui s’arrondit à 0)
@no Pour éviter les probabilités nulles
@no Pour rendre les probabilités positives
@no Pour changer le classement des classes
@x
$\log$ est strictement croissant : l’argmax est inchangé.

@@ ch=bayes lv=1
L’hypothèse naïve est généralement vraie pour du texte.
@faux
@x
Les mots dépendent les uns des autres, mais l’hypothèse rend le calcul possible et marche souvent bien.

@@ ch=bayes lv=3 ctx=td-sncf
Classez le train (Pluie, Pointe) du TD SNCF par Naïve Bayes.
@model
- A priori : $P(R) = 0{,}4$, $P(H) = 0{,}6$.
- Vraisemblances : $P(\text{Pluie}\mid R) = 3/4$, $P(\text{Pointe}\mid R) = 3/4$, $P(\text{Pluie}\mid H) = 1/6$, $P(\text{Pointe}\mid H) = 1/3$.
- Scores : $S_R = 0{,}225$, $S_H \approx 0{,}0333$.
- Normalisation : $P(R \mid \cdot) \approx 87{,}1$ %, $P(H \mid \cdot) \approx 12{,}9$ %. Décision : retard.

@@ ch=kmeans lv=1
k-means est un algorithme…
@ok non supervisé de clustering
@no supervisé de classification, dans ce cas précis
@no de régression
@no par renforcement
@x

@@ ch=kmeans lv=1
Quelles sont les deux étapes répétées du k-means ?
@ok Affecter chaque point au centroïde le plus proche, puis déplacer chaque centroïde au barycentre de ses points
@no Voter parmi les $k$ voisins puis normaliser
@no Calculer le gradient puis mettre à jour les poids
@no Séparer puis évaluer
@x

@@ ch=kmeans lv=1
Quand le k-means s’arrête-t-il ?
@ok Quand plus aucun point ne change de cluster
@no Après exactement $K$ itérations, dans ce cas précis
@no Quand l’inertie vaut 0
@no Quand tous les clusters ont la même taille, dans ce cas précis
@x

@@ ch=kmeans lv=1
Quelle grandeur le k-means fait-il décroître ?
@ok L’inertie $\sum_j\sum_{x \in C_j}\lVert x - \mu_j \rVert^2$
@no L’entropie croisée
@no L’accuracy
@no La distance entre centroïdes, de façon parfaitement systématique et générale
@x

@@ ch=kmeans lv=2 src="TD3" ctx=td-clients
$P_1 = (2,2)$, $P_2 = (4,2)$, $P_3 = (6,5)$, $P_4 = (8,5)$, centroïdes initiaux $P_1$ et $P_2$. Que vaut $d(P_3, \mu_2)$ (à 0,01 près) ?
@num 3.606
@tol 0.01
@x
$\sqrt{4 + 9} = \sqrt{13}$.

@@ ch=kmeans lv=2 src="TD3" ctx=td-clients
Même TD : après la première affectation ($C_2 = \{P_2, P_3, P_4\}$), où se place $\mu_2$ ?
@ok $(6, 4)$
@no $(7, 5)$
@no $(5, 3{,}5)$
@no $(6, 5)$
@x
$((4+6+8)/3, (2+5+5)/3)$.

@@ ch=kmeans lv=2 src="TD3" ctx=td-clients
À l’itération 2, pourquoi $P_2$ bascule-t-il dans $C_1$ ?
@ok $\mu_2$ a été tiré vers $P_3$ et $P_4$ ; $d(P_2, \mu_1) = 2 < d(P_2, \mu_2) \approx 2{,}83$
@no $\mu_1$ s’est rapproché de $P_2$
@no Par tirage au sort
@no Parce que $C_2$ était trop grand
@x

@@ ch=kmeans lv=2 src="TD3" ctx=td-clients
Quels sont les centroïdes finaux du TD ?
@ok $(3, 2)$ et $(7, 5)$
@no $(2, 2)$ et $(6, 4)$
@no $(4, 2)$ et $(8, 5)$
@no $(3, 3)$ et $(7, 4)$
@x

@@ ch=kmeans lv=2
Quel problème classique illustre l’initialisation avec $P_1$ et $P_4$ (convergence immédiate) ?
@ok La sensibilité du k-means à l’initialisation (minimum local)
@no Le surapprentissage
@no La malédiction de la dimension, dans la quasi-totalité des situations rencontrées
@no Le sous-dépassement
@x
Parades : plusieurs initialisations, k-means++.

@@ ch=kmeans lv=2
Que vaut l’inertie quand $K$ est égal au nombre de points ?
@num 0
@x
Un centroïde sur chaque point : solution absurde en pratique.

@@ ch=kmeans lv=2
Avec $K = 1$, où est le centroïde ?
@ok Au barycentre de tous les points
@no Sur le point le plus central, la plupart du temps
@no À l’origine
@no Au hasard
@x
L’inertie est alors maximale (variance totale).

@@ ch=kmeans lv=2 src="TD3" ctx=td-entrepots
Entrepôts : $J(K) = 132, 64, 6, 4, 2, 0$ pour $K = 1$ à 6. Quel $K$ donne la méthode du coude ?
@num 3
@x
Grosses chutes jusqu’à $K = 3$, puis gains de 2 seulement.

@@ ch=kmeans lv=2 src="TD3" ctx=td-entrepots
Entrepôts, trois paires de points à distance 2. Que vaut l’inertie $J(3)$ ?
@num 6
@x
Chaque paire : $1^2 + 1^2 = 2$.

@@ ch=kmeans lv=2 src="TD3" ctx=td-entrepots
$P = (1,1), (7,5), (9,1), (1,3), (11,1), (5,5)$. Abscisse du centroïde pour $K = 1$ (à 0,01 près) ?
@num 5.667
@tol 0.01
@x
$34/6$.

@@ ch=kmeans lv=1
On peut choisir $K$ en minimisant l’inertie.
@faux
@x
Elle décroît toujours avec $K$ (jusqu’à 0) ; on utilise la méthode du coude.

@@ ch=kmeans lv=2
Que fait k-means++ ?
@ok Il choisit des centres initiaux éloignés les uns des autres
@no Il choisit automatiquement $K$, dans absolument tous les cas de figure possibles
@no Il normalise les données
@no Il garantit l’optimum global, dans absolument tous les cas de figure possibles
@x

@@ ch=kmeans lv=3 ctx=td-clients
Déroulez le k-means du TD ($P_1 = (2,2)$, $P_2 = (4,2)$, $P_3 = (6,5)$, $P_4 = (8,5)$, initialisation $P_1$, $P_2$).
@model
- It. 1 : $C_1 = \{P_1\}$, $C_2 = \{P_2, P_3, P_4\}$ ($d(P_3,\mu_2) = \sqrt{13} < 5$, $d(P_4,\mu_2) = 5 < \sqrt{45}$). Centroïdes $(2,2)$, $(6,4)$.
- It. 2 : $d(P_2, \mu_1) = 2 < \sqrt 8$ : $P_2$ bascule. $C_1 = \{P_1, P_2\}$, $C_2 = \{P_3, P_4\}$, centroïdes $(3,2)$, $(7,5)$.
- It. 3 : aucune affectation ne change : convergence.
