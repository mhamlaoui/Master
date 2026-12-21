@@ ch=histoire lv=1
Ce qui a surtout changé dans l’IA ces dernières années, c’est…
@ok la puissance de calcul et la quantité de données disponibles
@no l’invention des premiers algorithmes d’apprentissage, dans absolument tous les cas de figure possibles
@no l’apparition du test de Turing
@no l’abandon des réseaux de neurones, dans tous les cas de figure
@x
Les algorithmes fondamentaux datent des années 1950–1960 ; les GPU et les données massives ont tout changé.

@@ ch=histoire lv=1
Quel programme présenté à la conférence de Dartmouth (1956) démontrait des théorèmes des *Principia Mathematica* ?
@ok Logic Theorist
@no ELIZA
@no MYCIN
@no Shakey
@x
Il prouve 38 des 52 théorèmes visés, à l’aide d’heuristiques et d’arbres de décision.

@@ ch=histoire lv=1
En quelle année Rosenblatt propose-t-il le perceptron ?
@num 1958
@x
Inspiration neurobiologique : l’information est stockée dans la force des connexions, qui s’ajustent progressivement.

@@ ch=histoire lv=1
ELIZA (1966) simulait un psychothérapeute en comprenant réellement le sens des phrases.
@faux
@x
Elle détectait des mots-clés et renvoyait des réponses préprogrammées : une illusion de compréhension.

@@ ch=histoire lv=2
Quel algorithme de planification de trajectoire a été développé pour le robot Shakey ?
@ans A* | A etoile | A star | astar
@x
Shakey (Stanford Research Institute, 1966–1972) : caméra, détecteurs de chocs, bras, et A* pour planifier ses déplacements.

@@ ch=histoire lv=1
Quel résultat de Minsky et Papert (1969) déclenche le premier hiver de l’IA ?
@ok Un perceptron seul ne peut pas calculer le XOR
@no Les réseaux profonds ne convergent pas
@no Le test de Turing est impossible à passer, selon cette hypothèse de départ
@no Les systèmes experts sont trop lents
@x
Leur livre *Perceptrons* prouve que le XOR n’est pas linéairement séparable ; les financements sont coupés.

@@ ch=histoire lv=2
Que faisait MYCIN (1976) ?
@ok Aider au diagnostic de la bactérie responsable d’une infection et à la prescription d’antibiotiques
@ok Justifier ses décisions en expliquant sa démarche
@no Apprendre ses règles par rétropropagation
@no Jouer au go
@x
Système expert d’environ 600 règles métier fournies par des spécialistes.

@@ ch=histoire lv=1
Les systèmes experts des années 1980 reposent principalement sur…
@ok des règles fournies par un spécialiste du domaine
@no des réseaux de neurones profonds, selon cette hypothèse de départ
@no l’apprentissage par renforcement
@no des données non étiquetées
@x
Approche symbolique : reproduire le savoir-faire d’un expert humain.

@@ ch=histoire lv=2
Quel apport de 1986 relance l’approche connexionniste ?
@ok La rétropropagation de l’erreur pour entraîner des réseaux à plusieurs couches cachées
@no Les Transformers
@no Les systèmes experts
@no Le perceptron à une couche
@x
Plus besoin qu’un humain dicte des règles symboliques : les poids sont appris par descente de gradient.

@@ ch=histoire lv=2
Quelle propriété des réseaux convolutifs (1989) vient de ce qu’un même filtre balaie toute l’image ?
@ok L’invariance par translation
@no L’invariance par rotation
@no L’auto-attention
@no La récurrence
@x
Ils ont servi à lire des chèques bancaires aux USA dans les années 1990.

@@ ch=histoire lv=2
En 2012 sur ImageNet, AlexNet fait passer l’erreur d’environ 25 % à environ…
@num 15
@tol 1
@x
Grâce à un réseau profond entraîné sur GPU Nvidia, là où SVM et forêts aléatoires stagnaient.

@@ ch=histoire lv=2
Comment AlphaGo (2016) a-t-il appris ?
@ok Apprentissage supervisé sur des coups d’experts
@ok Amélioration par renforcement en jouant contre lui-même
@no Uniquement par des règles écrites à la main
@no Par clustering de parties
@x
DeepMind bat le champion du monde de go.

@@ ch=histoire lv=2
Quel mécanisme est au cœur des Transformers (2017) ?
@ok L’auto-attention
@no La convolution
@no La fonction échelon
@no Le lissage de Laplace
@x
Parallélisation massive de l’entraînement ; base des grands modèles de langage (GPT, BERT).

@@ ch=histoire lv=1
En apprentissage supervisé, le système apprend…
@ok à partir de données étiquetées $(X, y)$ un modèle $f$ tel que $y \approx f(X)$
@no à partir de données sans étiquettes
@no en maximisant une récompense
@no sans aucune donnée
@x
Il doit ensuite généraliser à des exemples jamais vus.

@@ ch=histoire lv=1
Prédire le prix d’un appartement est un problème de…
@ok régression
@no classification
@no clustering
@no réduction de dimension
@x
La cible est continue.

@@ ch=histoire lv=1
Détecter si un mail est un spam est un problème de…
@ok classification
@no régression
@no clustering
@no renforcement
@x
La cible est une catégorie discrète.

@@ ch=histoire lv=1
La segmentation de clients en marketing sans étiquettes relève de…
@ok l’apprentissage non supervisé (clustering)
@no l’apprentissage supervisé
@no l’apprentissage par renforcement
@no la régression
@x
On cherche des groupes de données similaires.

@@ ch=histoire lv=2
Quels sont des inconvénients de l’apprentissage supervisé ?
@ok L’annotation de milliers de données est longue et coûteuse
@ok Les biais humains des données sont reproduits
@no Il est impossible d’évaluer le modèle
@no Il faut un simulateur réaliste
@x
L’évaluation est au contraire claire grâce à la vérité terrain.

@@ ch=histoire lv=2
Quels sont des inconvénients de l’apprentissage non supervisé ?
@ok Il est difficile d’évaluer le modèle faute de réponse vraie
@ok Il faut fixer des hyperparamètres (nombre de groupes, densité…)
@ok Il est sensible au bruit et à l’échelle
@no Il faut annoter toutes les données
@x
Les regroupements peuvent aussi se faire sur un critère sans intérêt opérationnel.

@@ ch=histoire lv=2
En apprentissage par renforcement, que cherche-t-on à apprendre ?
@ok Une politique optimale $\pi^*(s) = a$ qui maximise la récompense
@no Une fonction $f$ telle que $y \approx f(X)$ sur des données étiquetées
@no Des groupes de points similaires, de façon parfaitement systématique et générale
@no Une compression des données
@x
Concepts : état $S$, action $A$, récompense $R$.

@@ ch=histoire lv=2
Quels sont des inconvénients de l’apprentissage par renforcement ?
@ok L’entraînement est difficile à faire converger
@ok Il faut souvent un simulateur réaliste
@no Il faut des données étiquetées par des humains
@no Il ne peut pas inventer de stratégies nouvelles
@x
Avantage : il n’est pas bridé par les exemples humains et peut trouver des coups inédits.

@@ ch=histoire lv=1
La réduction de dimension consiste à compresser l’information pour ne garder que l’essentiel.
@vrai
@x
C’est, avec le clustering, l’autre grande tâche non supervisée.

@@ ch=perceptron lv=1
Comment calcule-t-on le score $z$ d’un perceptron ?
@ok $z = \sum_i w_i x_i + b$
@no $z = \sum_i w_i x_i - b$
@no $z = \prod_i w_i x_i + b$
@no $z = \sum_i x_i + w_i$
@x
Produit scalaire des poids et des entrées, plus le biais.

@@ ch=perceptron lv=1 ctx=td1-score
Un perceptron à 3 entrées a $w = (0{,}2\,;\,-0{,}5\,;\,1)$, $b = 0{,}1$. Que vaut $z$ pour $x = (0{,}5\,;\,-1\,;\,2)$ ?
@num 2.7
@tol 0.001
@x
$0{,}1 + 0{,}5 + 2 + 0{,}1 = 2{,}7$ (TD 1, exercice 1).

@@ ch=perceptron lv=2 src="TD1" ctx=td1-score
Même neurone ($z = 2{,}7$) avec une activation sigmoïde : que vaut $\hat y$ (à 0,01 près) ?
@num 0.937
@tol 0.01
@x
$\sigma(2{,}7) = 1/(1 + e^{-2{,}7}) = 1/1{,}0672 \approx 0{,}937$.

@@ ch=perceptron lv=1
Avec la fonction de Heaviside « 1 si $z \ge 0$ », que vaut la sortie pour $z = 0$ ?
@num 1
@x
Un point exactement sur la frontière est de classe 1.

@@ ch=perceptron lv=2
$w = (1{,}5\,;\,-2\,;\,0{,}5)$, $b = -1$, Heaviside. Que vaut $\hat y$ pour $P_2 = (0, 1, 4)$ ?
@num 0
@x
$z = 0 - 2 + 2 - 1 = -1 < 0$.

@@ ch=perceptron lv=2
Exemple du cinéma : $w = (5, 4, -10)$, $b = -8$. Pour un film d’action, de moins de 2 h, en VO ($x = (1, 1, 1)$), que vaut $z$ ?
@num -9
@x
$5 + 4 - 10 - 8 = -9$ : on n’y va pas.

@@ ch=perceptron lv=1
Que représente le biais $b$ ?
@ok Un seuil de tolérance de base : le neurone se déclenche quand $w \cdot x \ge -b$
@no L’importance d’une entrée particulière, de façon parfaitement systématique et générale
@no Le taux d’apprentissage, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no La sortie attendue
@x
Dans l’exemple du cinéma, un biais très négatif traduit la fatigue : il faut beaucoup d’arguments positifs.

@@ ch=perceptron lv=1
Que vaut $\sigma(0)$ ?
@num 0.5
@x
$1/(1 + e^0) = 1/2$.

@@ ch=perceptron lv=2
Quelle est la dérivée de la sigmoïde ?
@ok $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$
@no $\sigma'(z) = \sigma(z)^2$
@no $\sigma'(z) = 1 - \sigma(z)^2$
@no $\sigma'(z) = e^{-z}$
@x
$1 - \sigma^2$ est la dérivée de tanh.

@@ ch=perceptron lv=2
Quelle est la valeur maximale de la dérivée de la sigmoïde ?
@num 0.25
@x
Atteinte en $z = 0$ : $0{,}5 \times 0{,}5$.

@@ ch=perceptron lv=2
Quelle est la valeur maximale de la dérivée de tanh ?
@num 1
@x
En $z = 0$. Les deux maxima (0,25 et 1) expliquent l’évanouissement du gradient.

@@ ch=perceptron lv=2
Que vaut $\sigma(-2)$ (à 0,001 près) ?
@num 0.1192
@tol 0.001
@x
Par symétrie, $\sigma(2) = 1 - 0{,}1192 = 0{,}8808$.

@@ ch=perceptron lv=2
$\sigma(1) \approx 0{,}7311$. Que vaut $\sigma(-1)$ (à 0,001 près) ?
@num 0.2689
@tol 0.001
@x
$\sigma(-z) = 1 - \sigma(z)$.

@@ ch=perceptron lv=1
Quel est l’ensemble des valeurs de la sigmoïde ?
@ok $]0, 1[$
@no $]-1, 1[$
@no $[0, +\infty[$
@no $\{0, 1\}$
@x
$]-1, 1[$ est celui de tanh, $[0, +\infty[$ celui de ReLU.

@@ ch=perceptron lv=1
ReLU est définie par…
@ok $\max(0, z)$
@no $\min(0, z)$
@no $1/(1 + e^{-z})$
@no $|z|$
@x
Dérivée 1 pour $z > 0$ : pas d’écrasement du gradient.

@@ ch=perceptron lv=2
Pourquoi la fonction de Heaviside est-elle inutilisable dans une descente de gradient ?
@ok Sa dérivée est nulle presque partout
@no Elle n’est pas bornée
@no Elle est trop lente à calculer
@no Elle donne des valeurs négatives, dans absolument tous les cas de figure possibles
@x
Le gradient ne transmettrait aucune information ; on utilise la sigmoïde, tanh ou ReLU.

@@ ch=perceptron lv=1
Quelle est l’équation de la frontière de décision d’un perceptron à deux entrées ?
@ok $w_1 x_1 + w_2 x_2 + b = 0$
@no $w_1 x_1 + w_2 x_2 + b = 1$
@no $w_1 x_1 + w_2 x_2 = 0$
@no $x_2 = w_1 x_1 + b$
@x
Soit $x_2 = -\frac{w_1}{w_2}x_1 - \frac{b}{w_2}$.

@@ ch=perceptron lv=2
$w_1 = 2$, $w_2 = -1$, $b = -4$. La frontière s’écrit $x_2 = a x_1 + c$. Que vaut $c$ ?
@num -4
@x
$2x_1 - x_2 - 4 = 0 \iff x_2 = 2x_1 - 4$.

@@ ch=perceptron lv=2
$w = (3, 2)$, $b = -6$. Quelle est la pente de la frontière ?
@num -1.5
@tol 0.001
@x
$x_2 = -1{,}5\,x_1 + 3$ ; elle coupe les axes en $(0, 3)$ et $(2, 0)$.

@@ ch=perceptron lv=2
$w = (3, 2)$, $b = -6$. Distance du point $(2, 2)$ à la frontière (à 0,01 près) ?
@num 1.109
@tol 0.01
@x
$z = 6 + 4 - 6 = 4$, $\lVert w \rVert = \sqrt{13} \approx 3{,}606$, $d = 4/3{,}606 \approx 1{,}109$.

@@ ch=perceptron lv=2
$w = (3, 2)$, $b = -6$. Dans quelle classe est le point $(1, 1)$ ?
@num 0
@x
$z = 3 + 2 - 6 = -1 < 0$ (à distance $1/\sqrt{13} \approx 0{,}277$ de la frontière).

@@ ch=perceptron lv=1
Quelle est la formule de la distance d’un point $x$ à la frontière ?
@ok $\dfrac{|w \cdot x + b|}{\lVert w \rVert}$
@no $|w \cdot x + b|$
@no $\dfrac{w \cdot x + b}{b}$
@no $\lVert w \rVert\,|w \cdot x + b|$
@x
Le signe de $z$ indique le côté.

@@ ch=perceptron lv=1
Quels paramètres réalisent la porte ET ?
@ok $w = (1, 1)$, $b = -1{,}5$
@no $w = (1, 1)$, $b = -0{,}5$
@no $w = (-1, -1)$, $b = 1{,}5$
@no $w = (1, 1)$, $b = 1{,}5$
@x
Activation seulement si $x_1 + x_2 \ge 1{,}5$, donc pour $(1, 1)$.

@@ ch=perceptron lv=1
Quels paramètres réalisent la porte OU ?
@ok $w = (1, 1)$, $b = -0{,}5$
@no $w = (1, 1)$, $b = -1{,}5$
@no $w = (-1, -1)$, $b = 0{,}5$
@no $w = (1, 1)$, $b = 0{,}5$
@x
Activation dès que $x_1 + x_2 \ge 0{,}5$.

@@ ch=perceptron lv=2
Quels paramètres réalisent la porte NAND ?
@ok $w = (-1, -1)$, $b = 1{,}5$
@no $w = (-1, -1)$, $b = 0{,}5$
@no $w = (1, 1)$, $b = -1{,}5$
@no $w = (-1, -1)$, $b = -1{,}5$
@x
Activation si $x_1 + x_2 \le 1{,}5$ : tout sauf $(1, 1)$.

@@ ch=perceptron lv=2
Quels paramètres réalisent la porte NOR ?
@ok $w = (-1, -1)$, $b = 0{,}5$
@no $w = (-1, -1)$, $b = 1{,}5$
@no $w = (1, 1)$, $b = -0{,}5$
@no $w = (1, -1)$, $b = 0{,}5$
@x
Activation seulement pour $(0, 0)$.

@@ ch=perceptron lv=2
Porte NON avec $w = -1$ : quel biais convient parmi ces valeurs ?
@ok $b = 0{,}5$
@no $b = -0{,}5$
@no $b = 1{,}5$
@no $b = -1$
@x
$x = 0$ : $z = 0{,}5$, sortie 1 ; $x = 1$ : $z = -0{,}5$, sortie 0. ($b = 1{,}5$ donnerait 1 dans les deux cas.)

@@ ch=perceptron lv=2
Porte majorité à 3 entrées avec $w = (1, 1, 1)$ : quelles valeurs de $b$ conviennent ?
@ok $-1{,}5$
@ok $-2$
@no $-1$
@no $-2{,}5$
@x
$z = s + b$ avec $s$ le nombre d’entrées à 1 : il faut $1 + b < 0$ et $2 + b \ge 0$, soit $-2 \le b < -1$.

@@ ch=perceptron lv=1
Un perceptron seul peut séparer deux classes à condition qu’elles soient…
@ok linéairement séparables
@no de même taille, de façon tout à fait générale
@no normalisées
@no binaires
@x
Sa frontière est une droite (un hyperplan).

@@ ch=perceptron lv=2
Dans la preuve de l’impossibilité du XOR, quelles conditions obtient-on ?
@ok $b < 0$ (pour $(0,0) \to 0$)
@ok $w_1 + b \ge 0$ et $w_2 + b \ge 0$
@ok $w_1 + w_2 + b < 0$
@no $w_1 = w_2$
@x
En sommant les deux conditions du milieu : $w_1 + w_2 + b \ge -b > 0$, contradiction.

@@ ch=perceptron lv=3
Démontrez qu’un perceptron (Heaviside) ne peut pas calculer le XOR.
@model
Supposons $w_1, w_2, b$ tels que le perceptron calcule le XOR.
- $(0, 0) \to 0$ : $b < 0$.
- $(1, 0) \to 1$ : $w_1 + b \ge 0$ ; $(0, 1) \to 1$ : $w_2 + b \ge 0$.
- $(1, 1) \to 0$ : $w_1 + w_2 + b < 0$.

En sommant les deux conditions du milieu : $w_1 + w_2 + 2b \ge 0$, donc $w_1 + w_2 + b \ge -b > 0$, ce qui contredit la dernière. Géométriquement, aucune droite ne sépare $\{(0,1),(1,0)\}$ de $\{(0,0),(1,1)\}$.

@@ ch=perceptron lv=2
Combien de paramètres pour un réseau 784 → 100 → 1 ?
@num 78601
@x
$784 \times 100 + 100 = 78\,500$, puis $100 \times 1 + 1 = 101$.

@@ ch=perceptron lv=1
Multiplier tous les poids et le biais d’un perceptron (Heaviside) par 2 change sa frontière de décision.
@faux
@x
$2(w \cdot x + b) = 0$ est la même droite, et le signe de $z$ est inchangé.

@@ ch=couche-cachee lv=1
Quelle décomposition du XOR utilise le cours ?
@ok $A \oplus B = \text{ET}(\text{OU}(A, B), \text{NAND}(A, B))$
@no $A \oplus B = \text{OU}(\text{ET}(A, B), \text{NOR}(A, B))$
@no $A \oplus B = \text{NAND}(\text{OU}(A, B), \text{NOR}(A, B))$
@no $A \oplus B = \text{ET}(A, \text{NON } B)$
@x
La deuxième proposition est le XNOR.

@@ ch=couche-cachee lv=2
Dans le réseau XOR (OU, NAND, puis ET), que valent $(a_1, a_2)$ pour l’entrée $(0, 0)$ ?
@ok $(0, 1)$
@no $(0, 0)$
@no $(1, 1)$
@no $(1, 0)$
@x
OU(0,0) = 0, NAND(0,0) = 1.

@@ ch=couche-cachee lv=2
Dans le réseau XOR, que vaut $z_{out}$ pour l’entrée $(1, 0)$ ?
@num 0.5
@tol 0.001
@x
$a = (1, 1)$, $z_{out} = 1 + 1 - 1{,}5 = 0{,}5$, donc $y = 1$.

@@ ch=couche-cachee lv=2
Dans le réseau XOR, que vaut $z_2$ (neurone NAND) pour l’entrée $(1, 1)$ ?
@num -0.5
@tol 0.001
@x
$-1 - 1 + 1{,}5 = -0{,}5$, donc $a_2 = 0$.

@@ ch=couche-cachee lv=2
Dans l’espace des activations $(a_1, a_2)$ du réseau XOR, où sont envoyés les quatre points ?
@ok $(0,0) \mapsto (0,1)$, $(0,1) \mapsto (1,1)$, $(1,0) \mapsto (1,1)$, $(1,1) \mapsto (1,0)$
@no $(0,0) \mapsto (0,0)$, $(0,1) \mapsto (0,1)$, $(1,0) \mapsto (1,0)$, $(1,1) \mapsto (1,1)$
@no $(0,0) \mapsto (1,0)$, $(0,1) \mapsto (0,0)$, $(1,0) \mapsto (0,0)$, $(1,1) \mapsto (0,1)$
@no tous en $(1, 1)$
@x
La classe 1 devient le seul point $(1,1)$, séparable par le ET : la couche cachée a « déplié » le problème.

@@ ch=couche-cachee lv=2
Géométriquement, les deux neurones cachés du XOR délimitent…
@ok une bande entre $x_1 + x_2 = 0{,}5$ et $x_1 + x_2 = 1{,}5$
@no un cercle autour de $(0{,}5\,;\,0{,}5)$
@no un demi-plan
@no deux points isolés, dans absolument tous les cas de figure possibles
@x
$(0,1)$ et $(1,0)$ sont dans la bande, $(0,0)$ et $(1,1)$ en dehors.

@@ ch=couche-cachee lv=2
Si l’on transmet $z_1$ et $z_2$ au neurone de sortie du XOR au lieu de $a_1$ et $a_2$, que vaut $z_{out}$ pour toutes les entrées ?
@num -0.5
@tol 0.001
@x
$(x_1 + x_2 - 0{,}5) + (-x_1 - x_2 + 1{,}5) - 1{,}5 = -0{,}5$ : le réseau est constant.

@@ ch=couche-cachee lv=1
Empiler plusieurs couches linéaires (sans activation) permet de résoudre le XOR.
@faux
@x
$W_2(W_1x + b_1) + b_2 = \tilde W x + \tilde b$ reste linéaire.

@@ ch=couche-cachee lv=2
Forme matricielle du XOR : $W_1 = \begin{pmatrix} 1 & 1 \\ -1 & -1 \end{pmatrix}$, $b_1 = (-0{,}5\,;\,1{,}5)$. Que vaut $z^{(1)}$ pour $x = (1, 0)$ ?
@ok $(0{,}5\,;\,0{,}5)$
@no $(1\,;\,-1)$
@no $(0{,}5\,;\,-0{,}5)$
@no $(1{,}5\,;\,0{,}5)$
@x
$W_1 x = (1, -1)$, plus le biais.

@@ ch=couche-cachee lv=2
Quelle décomposition donne le XNOR ?
@ok $\text{OU}(\text{ET}(A, B), \text{NOR}(A, B))$
@no $\text{ET}(\text{OU}(A, B), \text{NAND}(A, B))$
@no $\text{NOR}(\text{ET}(A, B), \text{OU}(A, B))$
@no $\text{NAND}(A, B)$
@x
XNOR vaut 1 quand les deux entrées sont égales : toutes deux à 1 (ET) ou toutes deux à 0 (NOR).

@@ ch=couche-cachee lv=2
Réseau XNOR (ET, NOR, puis OU) : que vaut $z_{out}$ pour l’entrée $(0, 0)$ ?
@num 0.5
@tol 0.001
@x
$a = (0, 1)$, $z_{out} = 0 + 1 - 0{,}5 = 0{,}5$, sortie 1.

@@ ch=couche-cachee lv=3
On garde la couche cachée du XOR (OU, NAND). Quels paramètres de sortie donnent le XNOR ?
@ok $w_{out} = (-1, -1)$, $b_{out} = 1{,}5$
@no $w_{out} = (1, 1)$, $b_{out} = -1{,}5$
@no $w_{out} = (1, 1)$, $b_{out} = -0{,}5$
@no $w_{out} = (-1, -1)$, $b_{out} = 0{,}5$
@x
On remplace le ET de sortie par un NAND : $(0,0) \mapsto a = (0,1)$, $z = 0{,}5$ → 1 ; $(1,1) \mapsto (1,0)$, $z = 0{,}5$ → 1 ; les autres donnent $-0{,}5$.

@@ ch=couche-cachee lv=2
Combien de paramètres pour un réseau 10 → 20 → 5 → 1 ?
@num 331
@x
$220 + 105 + 6$.

@@ ch=couche-cachee lv=1
Combien de paramètres pour le réseau XOR 2 → 2 → 1 ?
@num 9
@x
$2 \times 2 + 2 = 6$ pour la couche cachée, $2 \times 1 + 1 = 3$ pour la sortie.

@@ ch=couche-cachee lv=2
Une couche de $n_{in}$ entrées et $n_{out}$ neurones a une matrice de poids de taille…
@ok $n_{out} \times n_{in}$
@no $n_{in} \times n_{out}$ obligatoirement
@no $n_{in} + n_{out}$
@no $n_{out}$
@x
Une ligne par neurone, une colonne par entrée ; s’y ajoutent $n_{out}$ biais.

@@ ch=couche-cachee lv=3
Construisez le XOR avec une couche cachée et dressez la table complète.
@model
Couche cachée : OU ($w = (1,1)$, $b = -0{,}5$) et NAND ($w = (-1,-1)$, $b = 1{,}5$) ; sortie : ET ($w = (1,1)$, $b = -1{,}5$).

| $(x_1, x_2)$ | $z_1$ | $a_1$ | $z_2$ | $a_2$ | $z_{out}$ | $y$ |
|---|---|---|---|---|---|---|
| (0,0) | −0,5 | 0 | 1,5 | 1 | −0,5 | 0 |
| (0,1) | 0,5 | 1 | 0,5 | 1 | 0,5 | 1 |
| (1,0) | 0,5 | 1 | 0,5 | 1 | 0,5 | 1 |
| (1,1) | 1,5 | 1 | −0,5 | 0 | −0,5 | 0 |

@@ ch=apprentissage lv=1
Quelle perte utilise-t-on pour une régression ?
@ok L’erreur quadratique $\tfrac12(\hat y - y)^2$
@no L’entropie croisée
@no L’inertie
@no L’accuracy
@x
L’entropie croisée est la perte de la classification binaire.

@@ ch=apprentissage lv=1
Pourquoi met-on un facteur $\tfrac12$ dans l’erreur quadratique ?
@ok Pour que la dérivée soit simplement $\hat y - y$
@no Pour que la perte soit entre 0 et 1, de façon parfaitement systématique et générale
@no Pour que la perte soit positive
@no Pour accélérer la convergence
@x
Le 2 de la dérivée du carré se simplifie.

@@ ch=apprentissage lv=1
Que vaut l’entropie croisée quand $y = 1$ ?
@ok $-\ln \hat y$
@no $-\ln(1 - \hat y)$
@no $\ln \hat y$
@no $(1 - \hat y)^2$
@x
Le terme $(1 - y)\ln(1 - \hat y)$ s’annule.

@@ ch=apprentissage lv=2
Entropie croisée pour $y = 1$, $\hat y = 0{,}5$ (à 0,001 près) ?
@num 0.6931
@tol 0.001
@x
$-\ln 0{,}5 = \ln 2$.

@@ ch=apprentissage lv=2
Entropie croisée pour $y = 0$, $\hat y = 0{,}3$ (à 0,001 près) ?
@num 0.3567
@tol 0.001
@x
$-\ln(1 - 0{,}3) = -\ln 0{,}7$.

@@ ch=apprentissage lv=2
Erreur quadratique $\tfrac12(\hat y - y)^2$ pour $y = 1$, $\hat y = 0{,}1$ ?
@num 0.405
@tol 0.0005
@x
$\tfrac12 \times 0{,}81$. L’entropie croisée vaut $2{,}3026$ : elle punit beaucoup plus fort l’erreur confiante.

@@ ch=apprentissage lv=2
Coût moyen en entropie croisée sur $(y=1, \hat y=0{,}9)$, $(y=0, \hat y=0{,}2)$, $(y=1, \hat y=0{,}6)$ (à 0,001 près) ?
@num 0.2798
@tol 0.001
@x
$(0{,}1054 + 0{,}2231 + 0{,}5108)/3$.

@@ ch=apprentissage lv=2
Coût moyen en entropie croisée sur $(1\,;0{,}7)$, $(0\,;0{,}4)$, $(1\,;0{,}2)$ (à 0,001 près) ?
@num 0.8256
@tol 0.001
@x
$(0{,}3567 + 0{,}5108 + 1{,}6094)/3$ ; le 3ᵉ exemple pèse 65 % du total.

@@ ch=apprentissage lv=2
Quelle est la différence de comportement entre erreur quadratique et entropie croisée quand le modèle se trompe en étant très sûr de lui ?
@ok L’entropie croisée explose, l’erreur quadratique reste bornée
@no L’erreur quadratique explose, l’entropie croisée reste bornée
@no Les deux valent l’infini
@no Les deux valent 0
@x
Avec $\hat y \to 0$ et $y = 1$ : $-\ln \hat y \to +\infty$, alors que $\tfrac12(\hat y - 1)^2 \le 0{,}5$.

@@ ch=apprentissage lv=1
Le gradient de $J$ pointe dans la direction de…
@ok la plus forte montée de $J$
@no la plus forte descente de $J$
@no l’origine
@no l’optimum global, de façon parfaitement systématique et générale
@x
D’où le signe moins : $W \leftarrow W - \alpha\nabla J$.

@@ ch=apprentissage lv=1
Quelle est la règle de mise à jour de la descente de gradient ?
@ok $w_j \leftarrow w_j - \alpha\,\partial J/\partial w_j$
@no $w_j \leftarrow w_j + \alpha\,\partial J/\partial w_j$
@no $w_j \leftarrow \alpha\,\partial J/\partial w_j$
@no $w_j \leftarrow w_j - \partial J/\partial w_j / \alpha$
@x
On recule dans la direction du gradient.

@@ ch=apprentissage lv=1
Le taux d’apprentissage $\alpha$ fixe…
@ok la longueur du pas
@no la direction du pas
@no le nombre de couches
@no la fonction de perte
@x
Le gradient donne la direction ; $\alpha$ (souvent entre 0,001 et 0,1) la distance.

@@ ch=apprentissage lv=2
$J(w) = w^2$, $\alpha = 0{,}1$, $w_0 = 3{,}5$. Que vaut $w_2$ ?
@num 2.24
@tol 0.001
@x
$w \leftarrow 0{,}8\,w$ : $2{,}8$ puis $2{,}24$.

@@ ch=apprentissage lv=2
$J(w) = w^2$ avec $\alpha = 1$ : que se passe-t-il ?
@ok Oscillation perpétuelle entre $w_0$ et $-w_0$
@no Convergence en un pas
@no Divergence
@no Convergence lente
@x
$w \leftarrow (1 - 2)w = -w$.

@@ ch=apprentissage lv=2
$J(w) = w^2$ avec $\alpha = 0{,}5$ : que se passe-t-il ?
@ok Le minimum est atteint en un pas
@no Oscillation
@no Divergence
@no Convergence lente
@x
$1 - 2\alpha = 0$.

@@ ch=apprentissage lv=2
Pour $J(w) = w^2$, pour quelles valeurs de $\alpha$ la descente converge-t-elle ?
@ok $0 < \alpha < 1$
@no $0 < \alpha < 0{,}5$
@no $\alpha < 2$
@no toutes les valeurs positives
@x
$w$ est multiplié par $1 - 2\alpha$ : il faut $|1 - 2\alpha| < 1$.

@@ ch=apprentissage lv=2
$J(w) = (w - 3)^2$, $\alpha = 0{,}25$, $w_0 = 0$. Que vaut $w_2$ ?
@num 2.25
@tol 0.001
@x
$w_1 = 1{,}5$, $w_2 = 1{,}5 - 0{,}25 \times 2 \times (-1{,}5) = 2{,}25$ : l’écart à 3 est divisé par 2.

@@ ch=apprentissage lv=2 src="Exercice 6"
$J(w) = (w - 5)^2$, $\alpha = 0{,}3$, $w_0 = 0$. Que vaut $J(w_3)$ (à 0,001 près) ?
@num 0.1024
@tol 0.001
@x
L’écart est multiplié par $0{,}4$ : $w = 3$ ; $4{,}2$ ; $4{,}68$, écart $0{,}32$, $J = 0{,}1024$.

@@ ch=apprentissage lv=3
$J(w_1, w_2) = w_1^2 + 2w_2^2$, $\alpha = 0{,}1$, départ $(3{,}5\,;\,2{,}5)$. Que vaut $w_2$ après un pas ?
@num 1.5
@tol 0.001
@x
$\partial J/\partial w_2 = 4w_2 = 10$, $w_2 = 2{,}5 - 1 = 1{,}5$ (facteur $0{,}6$, contre $0{,}8$ pour $w_1$).

@@ ch=apprentissage lv=1
Dans la descente de gradient stochastique (SGD), on fait un pas…
@ok par exemple
@no par passage complet sur les données
@no par groupe de 32 exemples
@no seulement à la fin de l’entraînement
@x
Batch : un pas par époque ; mini-batch : un pas par petit groupe (le plus utilisé).

@@ ch=apprentissage lv=1
Une époque correspond à…
@ok un passage complet sur toutes les données d’entraînement
@no une mise à jour d’un seul poids, selon cette hypothèse de départ
@no un exemple
@no une couche du réseau, de façon parfaitement systématique et générale
@x
On répète les époques jusqu’à convergence (ou, pour le perceptron, jusqu’à une époque sans erreur).

@@ ch=apprentissage lv=1
Quelle est la règle d’apprentissage du perceptron ?
@ok $w_i \leftarrow w_i + \alpha(y - \hat y)x_i$ et $b \leftarrow b + \alpha(y - \hat y)$
@no $w_i \leftarrow w_i - \alpha(y - \hat y)x_i$
@no $w_i \leftarrow w_i + \alpha(y - \hat y)$ sans facteur $x_i$
@no $w_i \leftarrow w_i + \alpha\,y\,x_i$
@x
Le biais n’a pas de facteur : c’est un poids d’entrée fixée à 1.

@@ ch=apprentissage lv=1
Avec la règle du perceptron, si l’exemple est bien classé…
@ok rien ne change
@no les poids diminuent un peu
@no on réinitialise les poids
@no le biais augmente
@x
$e = y - \hat y = 0$.

@@ ch=apprentissage lv=2
Quelles valeurs peut prendre l’erreur $e = y - \hat y$ du perceptron (Heaviside) ?
@ok $-1$, $0$ ou $+1$
@no tout réel entre 0 et 1
@no 0 ou 1
@no $-2$ à $2$
@x
$y$ et $\hat y$ valent 0 ou 1.

@@ ch=apprentissage lv=2 src="Cours 3" ctx=cours-perceptron
$\alpha = 0{,}1$, $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, exemple $(2, 1)$ avec $y = 0$. Que vaut $w_1$ après la mise à jour ?
@num 0.1
@tol 0.001
@x
$z = 0{,}5$, $\hat y = 1$, $e = -1$ ; $w_1 = 0{,}3 - 0{,}1 \times 2 = 0{,}1$.

@@ ch=apprentissage lv=2 src="Cours 3" ctx=cours-perceptron
Même exemple : que vaut le nouveau score $z$ après la mise à jour ?
@num -0.1
@tol 0.001
@x
$w = (0{,}1\,;\,-0{,}3)$, $b = 0$ : $z = 0{,}2 - 0{,}3 = -0{,}1$, l’exemple est bien classé. Contrôle : $\Delta z = \alpha e(x_1^2 + x_2^2 + 1) = -0{,}6$.

@@ ch=apprentissage lv=2 src="TD1" ctx=td1-perceptron
$x = (-1\,;\,0{,}5)$, $w = (0{,}2\,;\,-0{,}3)$, $b = 0$, $y = 1$, $\eta = 0{,}1$. Que vaut $w_2$ après la mise à jour ?
@num -0.25
@tol 0.001
@x
$z = -0{,}35$, $\hat y = 0$, $e = 1$ : $w_2 = -0{,}3 + 0{,}1 \times 0{,}5 = -0{,}25$.

@@ ch=apprentissage lv=2 src="TD1" ctx=td1-perceptron
Après cette mise à jour ($w = (0{,}1\,;\,-0{,}25)$, $b = 0{,}1$), l’exemple $x = (-1\,;\,0{,}5)$, $y = 1$ est-il bien classé ?
@faux
@x
$z = -0{,}1 - 0{,}125 + 0{,}1 = -0{,}125 < 0$ : il faudra d’autres passages.

@@ ch=apprentissage lv=2
Apprentissage de la porte ET à partir de $w = 0$, $b = 0$, $\alpha = 1$ : quels paramètres obtient-on ?
@ok $w = (2, 1)$, $b = -3$
@no $w = (1, 1)$, $b = -1{,}5$
@no $w = (1, 1)$, $b = -2$
@no $w = (2, 2)$, $b = -2$
@x
Erreurs par époque 2, 3, 3, 2, 1, 0. La frontière $2x_1 + x_2 = 3$ passe par $(1,1)$, accepté car $z = 0$ donne 1.

@@ ch=apprentissage lv=3
Avec $w = 0$ et $b = 0$ au départ, que change la valeur de $\alpha > 0$ dans la règle du perceptron ?
@ok Seulement l’échelle des poids : la suite des erreurs est la même
@no Le nombre d’époques nécessaires
@no La frontière finale
@no La convergence ou non
@x
Tous les paramètres sont multipliés par $\alpha$, le signe des scores est inchangé.

@@ ch=apprentissage lv=2 src="Exercice 5"
$\alpha = 0{,}2$, $w = (0{,}5\,;\,-0{,}5)$, $b = 0$, exemple $(1, 1)$ avec $y = 0$. Que vaut $b$ après la mise à jour ?
@num -0.2
@tol 0.001
@x
$z = 0$ donc $\hat y = 1$, $e = -1$ : $b = 0 - 0{,}2 = -0{,}2$, et $w = (0{,}3\,;\,-0{,}7)$.

@@ ch=apprentissage lv=2
Que garantit le théorème de convergence (Novikoff) ?
@ok Si les données sont linéairement séparables, la règle du perceptron s’arrête après un nombre fini de corrections
@no La règle converge toujours, même pour le XOR
@no La descente de gradient trouve toujours le minimum global
@no Le nombre d’époques est au plus 2
@x
Sur le XOR, les poids tournent en boucle sans jamais converger.

@@ ch=apprentissage lv=2
Pendant un pas de la règle du perceptron, on recalcule $z$ après avoir mis à jour $w_1$ pour mettre à jour $w_2$.
@faux
@x
Toutes les corrections d’un pas utilisent le même $z$, calculé avant toute modification.

@@ ch=apprentissage lv=3
La règle du perceptron peut se lire comme une descente de gradient sur quelle perte ?
@ok $L = \max(0, -t z)$ avec $t = 2y - 1$
@no L’entropie croisée
@no $L = (y - z)^2$
@no $L = |y - \hat y|$
@x
Pour un exemple mal classé, $\partial L/\partial w_i = -t x_i$ et $t = y - \hat y$.

@@ ch=apprentissage lv=3
Faites un pas de la règle du perceptron : $\alpha = 0{,}1$, $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, exemple $(2, 1)$ avec $y = 0$. Vérifiez l’effet.
@model
1. Propagation : $z = 0{,}3 \times 2 - 0{,}2 \times 1 + 0{,}1 = 0{,}5 \ge 0$, donc $\hat y = 1$.
2. Erreur : $e = 0 - 1 = -1$.
3. Mise à jour : $w_1 = 0{,}3 + 0{,}1 \times (-1) \times 2 = 0{,}1$ ; $w_2 = -0{,}2 - 0{,}1 = -0{,}3$ ; $b = 0{,}1 - 0{,}1 = 0$.
4. Vérification : $z = 0{,}2 - 0{,}3 + 0 = -0{,}1 < 0$, $\hat y = 0$ : bien classé.
