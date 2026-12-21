@@ ch=td1 lv=1 src="TD 1" ctx=td1-score
Neurone : $x = (0{,}5\,;\,-1\,;\,2)$, $w = (0{,}2\,;\,-0{,}5\,;\,1)$, $b = 0{,}1$. Que vaut le score $z$ ?
@num 2.7
@x
$0{,}1 + 0{,}5 + 2 + 0{,}1 = 2{,}7$ (attention : $(-0{,}5) \times (-1) = +0{,}5$).

@@ ch=td1 lv=1 src="TD 1" ctx=td1-score
Avec ce score $z = 2{,}7$ et la sigmoïde, la sortie vaut environ…
@ok 0,937
@no 0,5
@no 1
@no 0,063
@x
$\sigma(2{,}7) = 1/(1 + e^{-2{,}7}) = 1/1{,}0672 \approx 0{,}937$.

@@ ch=td1 lv=2 src="TD 1" ctx=td1-perceptron
TD 1, ex. 2 : $x = (-1\,;\,0{,}5)$, $w = (0{,}2\,;\,-0{,}3)$, $b = 0$, $y = 1$, $\eta = 0{,}1$. Après une correction par la règle du perceptron, l’exemple est-il bien classé ?
@ok Non : le nouveau score vaut $-0{,}125$, toujours négatif
@no Oui : le nouveau score vaut $+0{,}125$, selon cette hypothèse de départ
@no Oui : une correction suffit toujours, en pratique courante
@no Non : les poids n’ont pas changé
@x
$w = (0{,}1\,;\,-0{,}25)$, $b = 0{,}1$, $z = -0{,}1 - 0{,}125 + 0{,}1 = -0{,}125$.

@@ ch=td1 lv=2 src="TD 1"
Pour un neurone sigmoïde et $\ell = \tfrac12 (y - \hat y)^2$, $\dfrac{\partial \ell}{\partial w}$ vaut…
@ok $(\hat y - y)\,\hat y(1 - \hat y)\,x$
@no $(\hat y - y)\,x$
@no $(y - \hat y)\,\hat y\,x$
@no $\hat y(1 - \hat y)$
@x
Trois maillons : $\partial\ell/\partial\hat y = \hat y - y$, $\partial\hat y/\partial z = \hat y(1-\hat y)$, $\partial z/\partial w = x$.

@@ ch=td2 lv=1 src="TD 2" ctx=td2-salaires
Salaires : $w = 1$, $b = 1$, données $(1,3), (2,4), (3,6), (4,6)$. Que vaut la perte $J = \frac{1}{2m}\sum e^2$ ?
@num 0.875
@x
Erreurs $-1, -1, -2, -1$ ; $(1 + 1 + 4 + 1)/8 = 0{,}875$.

@@ ch=td2 lv=2 src="TD 2" ctx=td2-salaires
Dans le même exercice, que vaut $\partial J / \partial w$ ?
@num -3.25
@x
$\frac14[(-1)(1) + (-1)(2) + (-2)(3) + (-1)(4)] = -13/4$.

@@ ch=td2 lv=2 src="TD 2" ctx=td-appartements
Après la mise à jour de l’exercice des appartements, le poids de la distance au métro $w_2$ devient négatif. Cela signifie…
@ok qu’à surface égale, un appartement plus loin du métro est prédit moins cher
@no que la distance n’a aucune influence
@no qu’il faut augmenter le taux d’apprentissage, dans la quasi-totalité des situations rencontrées
@no que le modèle diverge
@x
L’algorithme retrouve l’intuition immobilière à partir des données.

@@ ch=td2 lv=1 src="TD 2" ctx=td-embauche
Frontière initiale de l’exercice d’embauche ($w = (0{,}5\,;\,0{,}5)$, $b = -3$) :
@ok $x_2 = -x_1 + 6$
@no $x_2 = x_1 - 6$
@no $x_2 = -x_1 + 3$
@no $x_2 = 6x_1$
@x
$0{,}5x_1 + 0{,}5x_2 - 3 = 0 \iff x_2 = -x_1 + 6$.

@@ ch=td3 lv=1 src="TD 3" ctx=td-tumeurs
Sur les données brutes du TD tumeurs, quel est le plus proche voisin de $Q = (12, 420)$ ?
@ok $P_3 = (22, 500)$, à environ 80,6
@no $P_2 = (12, 300)$, à 120
@no $P_1 = (10, 200)$
@no $P_4 = (25, 600)$
@x
$\sqrt{100 + 6400} \approx 80{,}6$ : l’aire domine la distance.

@@ ch=td3 lv=2 src="TD 3" ctx=td-tumeurs
Après normalisation min-max, la prédiction pour $k = 3$ devient…
@ok bénigne ($P_2$, $P_1$, $P_3$ : 2 voix contre 1)
@no maligne ($P_3$, $P_4$, $P_2$)
@no indéterminée
@no maligne, comme avant, dans absolument tous les cas de figure possibles
@x
Distances normalisées 0,300 ; 0,566 ; 0,696 ; 0,977.

@@ ch=td3 lv=1 src="TD 3" ctx=td-tumeurs
Pour normaliser le point à classer $Q$, on utilise…
@ok le minimum et le maximum calculés sur la base d’apprentissage
@no le minimum et le maximum de $Q$ seul
@no la moyenne de toutes les données y compris $Q$, dans la quasi-totalité des situations rencontrées
@no aucune normalisation pour $Q$
@x
Même transformation que pour l’apprentissage : 10, 25, 200, 600.

@@ ch=td4 lv=1 src="TD 4" ctx=td-sncf
TD SNCF : que vaut $P(\text{Pluie} \mid \text{Heure})$ ?
@ok $1/6$
@no $1/10$
@no $3/4$
@no $1/2$
@x
Un seul trajet à l’heure sur 6 était sous la pluie : on divise par la taille du groupe.

@@ ch=td4 lv=2 src="TD 4" ctx=td-sncf
TD SNCF : probabilité normalisée de retard pour (Pluie, Pointe), en % (arrondi à l’unité) ?
@num 87
@x
$0{,}225 / (0{,}225 + 0{,}0333) \approx 87{,}1\,\%$.

@@ ch=td4 lv=2 src="TD 4" ctx=td-phishing
Avec le lissage de Laplace, que vaut $P(\text{mot-de-passe} \mid L)$ dans le TD anti-phishing ?
@ok $1/9$
@no $0$
@no $1/5$
@no $1/4$
@x
$(0 + 1)/(5 + 4)$ : 5 mots dans la classe Légitime, $|V| = 4$.

@@ ch=td5 lv=1 src="TD 5" ctx=td-clients
Après la première affectation du TD clients ($\mu_1 = P_1$, $\mu_2 = P_2$), le nouveau centroïde $\mu_2$ vaut…
@ok $(6, 4)$
@no $(4, 2)$
@no $(7, 5)$
@no $(5, 3{,}5)$
@x
Moyenne de $P_2, P_3, P_4$ : $(18/3, 12/3)$.

@@ ch=td5 lv=2 src="TD 5" ctx=td-clients
Pourquoi $P_2$ change-t-il de groupe à l’itération 2 ?
@ok $\mu_2$ a été tiré vers $P_3$ et $P_4$ et s’est éloigné de $P_2$
@no $\mu_1$ s’est rapproché de $P_2$
@no $P_2$ a été mal calculé à l’itération 1, selon cette hypothèse de départ
@no On a changé de distance
@x
$d(P_2, \mu_1) = 2 < d(P_2, (6,4)) \approx 2{,}83$.

@@ ch=td5 lv=1 src="TD 5" ctx=td-entrepots
Méthode du coude avec $J = 132, 64, 6, 4, 2, 0$ : quel $K$ choisir ?
@num 3
@x
Chutes de 68 et 58, puis 2 seulement.

@@ ch=td6 lv=1 src="TD 6"
Combien de paramètres compte le réseau 2-2-1 du TD 6 ?
@num 9
@x
$2 \times 2 + 2 = 6$ dans la couche cachée, $2 + 1 = 3$ en sortie.

@@ ch=td6 lv=2 src="TD 6"
Sortie identité et $L = \tfrac12 (y - \hat y)^2$ : l’erreur du neurone caché $j$ vaut…
@ok $\delta^{(1)}_j = (\hat y - y)\,w^{(2)}_j\,a^{(1)}_j(1 - a^{(1)}_j)$
@no $\delta^{(1)}_j = (\hat y - y)\,a^{(1)}_j$
@no $\delta^{(1)}_j = (\hat y - y)\,w^{(1)}_{jj}$
@no $\delta^{(1)}_j = a^{(1)}_j(1 - a^{(1)}_j)$
@x
Erreur de sortie × poids traversé × pente de la sigmoïde.

@@ ch=td6 lv=2 src="TD 6"
Le gradient de $L$ par rapport à $w^{(1)}_{21}$ vaut…
@ok $\delta^{(1)}_2\,x_1$
@no $\delta^{(1)}_1\,x_2$
@no $\delta^{(2)}\,x_1$
@no $\delta^{(1)}_2\,a^{(1)}_1$
@x
Premier indice = neurone qui reçoit (2), second = entrée (x₁).
