@@ ch=histoire
Grandes dates de l’IA
@back
1956 Dartmouth (Logic Theorist) · 1958 perceptron · 1966 ELIZA · 1969 XOR, premier hiver · 1976 MYCIN · 1986 rétropropagation · 1989 CNN · 2012 AlexNet · 2016 AlphaGo · 2017 Transformers.

@@ ch=histoire
Trois familles d’apprentissage
@back
**Supervisé** : $(X, y)$ étiquetés (régression / classification). **Non supervisé** : structure sans étiquettes (clustering, réduction de dimension). **Renforcement** : agent, état, action, récompense, politique $\pi^*$.

@@ ch=perceptron
Perceptron
@back
$z = w \cdot x + b$, $\hat y = f(z)$ ; Heaviside : 1 si $z \ge 0$.

@@ ch=perceptron
Sigmoïde
@back
$\sigma(z) = 1/(1 + e^{-z})$, $\sigma(0) = 0{,}5$, $\sigma(-z) = 1 - \sigma(z)$, $\sigma' = \sigma(1 - \sigma) \le 0{,}25$. $\sigma(1) = 0{,}7311$, $\sigma(2) = 0{,}8808$.

@@ ch=perceptron
Frontière et distance
@back
$w_1x_1 + w_2x_2 + b = 0 \iff x_2 = -\frac{w_1}{w_2}x_1 - \frac{b}{w_2}$ ; $d = |w \cdot x + b| / \lVert w \rVert$.

@@ ch=perceptron
Portes logiques
@back
ET $(1,1; -1{,}5)$ · OU $(1,1; -0{,}5)$ · NAND $(-1,-1; 1{,}5)$ · NOR $(-1,-1; 0{,}5)$ · NON $(-1; 0{,}5)$ · majorité 3 $(1,1,1; -1{,}5)$.

@@ ch=perceptron
XOR impossible
@back
$b < 0$, $w_1 + b \ge 0$, $w_2 + b \ge 0$, $w_1 + w_2 + b < 0$ : la somme du milieu donne $w_1 + w_2 + b \ge -b > 0$. Contradiction.

@@ ch=couche-cachee
XOR à une couche cachée
@back
OU $(1,1; -0{,}5)$ + NAND $(-1,-1; 1{,}5)$ → ET $(1,1; -1{,}5)$. XNOR : ET + NOR → OU.

@@ ch=couche-cachee
Paramètres d’une couche
@back
$n_{out} \times n_{in} + n_{out}$. 784 → 100 → 1 : 78 601 ; 10 → 20 → 5 → 1 : 331.

@@ ch=apprentissage
Pertes
@back
Quadratique $\tfrac12(\hat y - y)^2$ · entropie croisée $-[y\ln\hat y + (1-y)\ln(1-\hat y)]$ : $-\ln \hat y$ si $y = 1$.

@@ ch=apprentissage
Descente de gradient
@back
$w \leftarrow w - \alpha\,\partial J/\partial w$. $J = w^2$ : $w \leftarrow (1 - 2\alpha)w$, convergence ssi $0 < \alpha < 1$.

@@ ch=apprentissage
Règle du perceptron
@back
$w_i \leftarrow w_i + \alpha(y - \hat y)x_i$, $b \leftarrow b + \alpha(y - \hat y)$. Converge si séparable (Novikoff). ET depuis 0, $\alpha = 1$ : $w = (2,1)$, $b = -3$.

@@ ch=regression
Sigmoïde + entropie croisée
@back
$\partial L/\partial z = \hat y - y$, $\partial L/\partial w_i = (\hat y - y)x_i$. Lot : $\frac1m X^\top(A - y)$.

@@ ch=regression
Sigmoïde + quadratique
@back
$\partial L/\partial z = (\hat y - y)\hat y(1 - \hat y)$ : gradient écrasé à saturation.

@@ ch=regression
Régression linéaire (MSE $\frac1{2m}$)
@back
$\partial J/\partial w_j = \frac1m\sum(\hat y - y)x_j$, $\partial J/\partial b = \frac1m\sum(\hat y - y)$. TD : $w = 1{,}325$, $b = 1{,}125$.

@@ ch=regression
Normalisation et fuite de données
@back
$(X - \mu)/\sigma$ avec $\mu$, $\sigma$ calculés sur l’entraînement seul, appliqués au train et au test.

@@ ch=reseaux
Rétropropagation
@back
$\delta^{(L)} = \hat y - y$ ; $\delta^{(l)} = (W^{(l+1)\top}\delta^{(l+1)}) \odot a(1-a)$ ; $\partial L/\partial W^{(l)} = \delta^{(l)} a^{(l-1)\top}$ ; $\partial L/\partial b^{(l)} = \delta^{(l)}$.

@@ ch=reseaux
Couche de sortie
@back
Régression : 1 neurone sans activation · binaire : 1 sigmoïde · $N$ classes : softmax.

@@ ch=reseaux
Métriques
@back
Accuracy $(TP+TN)/\text{tot}$ · précision $TP/(TP+FP)$ · rappel $TP/(TP+FN)$ · F1 $2PR/(P+R)$.

@@ ch=reseaux
Surapprentissage et gradient
@back
Weight decay, dropout, early stopping. Évanouissement : $\sigma' \le 0{,}25$, tanh' ≤ 1 → ReLU dans les couches cachées.

@@ ch=knn
k plus proches voisins
@back
Distance à tous, $k$ plus proches, vote (ou moyenne). $k = 1$ surapprend, $k = N$ classe majoritaire, $k$ impair. Normaliser ! Coût $O(md)$.

@@ ch=knn
TD tumeurs
@back
Brut : $P_3$ le plus proche → maligne. Min-max : $P_2$ (0,300) → bénigne. La normalisation fait changer d’avis.

@@ ch=bayes
Naïve Bayes
@back
$\hat y = \arg\max_c P(c)\prod_j P(x_j \mid c)$ ; indépendance conditionnelle sachant la classe ; $P(X)$ ignoré.

@@ ch=bayes
Laplace et log
@back
$(\text{count} + 1)/(\text{total} + |V|)$ contre les probabilités nulles ; somme des log contre l’underflow.

@@ ch=bayes
TD SNCF
@back
$S_R = 0{,}225$, $S_H = 0{,}0333$ → 87,1 % de retard.

@@ ch=kmeans
k-means
@back
Affecter au centroïde le plus proche, recalculer les barycentres, jusqu’à stabilité. Minimum local : plusieurs lancers, k-means++.

@@ ch=kmeans
Choisir K
@back
Inertie $J(1)$ maximale, $J(m) = 0$ : méthode du coude (TD entrepôts : $K = 3$).

@@ ch=arbres
Entropie et gain (ID3)
@back
$H(S) = -\sum p_i \log_2 p_i$ ; $GI(S;a) = H(S) - \sum \frac{|S_j|}{|S|}H(S_j)$ ; tester l’attribut de gain maximal, feuille si homogène.

@@ ch=arbres
Arbre du TD admis / non admis
@back
Racine 0,954 ; gains Doublant 0,019, Série 0,071, Mention 0,704. Mention → Passable NA, Bien A, TBien A, ABien → Série (Sciences NA, sinon A).

@@ ch=arbres
Élagage CART
@back
$\alpha(p) = \delta(p)/(\text{nbf}-1)$ ; élaguer au plus petit α jusqu’à une feuille ; garder l’arbre qui fait le moins d’erreurs en validation.

@@ ch=arbres
Bagging et forêts aléatoires
@back
Bagging : B échantillons bootstrap, vote (ou moyenne). Forêt : en plus, q ≈ √p attributs tirés à chaque coupure → arbres moins corrélés.

@@ ch=tp-ml
Régression softmax en NumPy
@back
pred = softmax(X W + b) ; val = pred − y ; gradW = Xᵀ val / B ; W −= η gradW. η = 0,1, lots de 100, 20 époques.

@@ ch=tp-ml
TP anti-spam
@back
57 caractéristiques ; M1 sans couche 93,96 % ; M2 32 ReLU 95,29 % ; init de He ; normaliser avec les stats d’apprentissage ; attention au séparateur et à factorize.

@@ ch=tp-ml
DBSCAN
@back
Clustering par densité : cœur si ≥ min_samples voisins à distance ≤ eps ; bruit = −1 ; formes quelconques, pas de k.
