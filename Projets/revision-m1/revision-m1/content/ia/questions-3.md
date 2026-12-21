@@ ch=arbres lv=1 src="Cours arbres"
Dans un arbre de décision, où sont prises les décisions (classes) ?
@ok Dans les feuilles
@no Dans la racine
@no Dans les nœuds internes
@no Sur les arêtes
@x
Les tests sont dans les nœuds internes.

@@ ch=arbres lv=1 src="Cours arbres"
Que vaut l’entropie d’un nœud homogène (une seule classe) ?
@num 0
@x

@@ ch=arbres lv=1 src="Cours arbres"
Entropie d’un nœud contenant 2 classes en proportions égales (en bits) ?
@num 1
@x

@@ ch=arbres lv=2 src="Cours arbres"
Quelle formule donne le gain d’information de l’attribut $a$ sur le nœud $S$ ?
@ok $H(S) - \sum_j \frac{|S_j|}{|S|} H(S_j)$
@no $H(S) + \sum_j H(S_j)$
@no $\sum_j \frac{|S_j|}{|S|} H(S_j)$
@no $\max_j H(S_j)$
@x

@@ ch=arbres lv=2 src="Cours arbres"
Quel attribut ID3 teste-t-il dans un nœud ?
@ok L’attribut non encore utilisé de gain d’information maximal
@no L’attribut d’entropie maximale, dans absolument tous les cas de figure possibles
@no Le premier attribut de la table, dans la quasi-totalité des situations rencontrées
@no Un attribut tiré au hasard
@x

@@ ch=arbres lv=2 src="Cours arbres"
Que fait ID3 quand il ne reste plus d’attribut mais que le nœud n’est pas homogène ?
@ok Il crée une feuille de la classe majoritaire
@no Il réutilise un attribut, dans la quasi-totalité des situations rencontrées
@no Il supprime le nœud, selon cette hypothèse de départ
@no Il boucle
@x

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
TD : 10 admis et 6 non admis. Entropie de la racine ?
@num 0.954
@tol 0.005
@x

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
TD : quel attribut est placé à la racine ?
@ok Mention
@no Doublant
@no Série
@no Aucun
@x
Gain 0,704 contre 0,071 (Série) et 0,019 (Doublant).

@@ ch=arbres lv=3 src="TD arbres" ctx=td-arbres
TD : gain de l’attribut Mention à la racine ?
@num 0.704
@tol 0.005
@x
$0{,}954 - \frac{4}{16} \times 1$ : seule la branche ABien (2/2) est impure.

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
TD : quelle branche de Mention doit encore être découpée ?
@ok ABien
@no Passable
@no Bien
@no TBien
@x
Les autres sont pures.

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
TD : sur la branche ABien, quel attribut est choisi ?
@ok Série (gain 1)
@no Doublant (gain 0,311)
@no Mention
@no Aucun : feuille
@x

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
L’attribut Doublant apparaît-il dans l’arbre final du TD ?
@faux
@x

@@ ch=arbres lv=2 src="TD arbres" ctx=td-arbres
Pourquoi le score de 100 % sur les données de test du TD est-il peu probant ?
@ok Les 4 exemples de test figurent aussi dans les données d’apprentissage
@no Parce que l’arbre est élagué
@no Parce que 4 exemples suffisent toujours, de façon parfaitement systématique et générale
@no Il est probant
@x

@@ ch=arbres lv=1 src="Cours arbres"
L’arbre produit par ID3 a une erreur apparente nulle. Quel risque ?
@ok Le sur-apprentissage : il généralise mal
@no Le sous-apprentissage
@no Une boucle infinie
@no Aucun
@x

@@ ch=arbres lv=2 src="Cours arbres"
Élagage CART : que vaut $\alpha(p)$ ?
@ok $\delta(p) / (\text{nbf}(p) - 1)$
@no $\text{nbf}(p) / \delta(p)$
@no $\delta(p) \times \text{nbf}(p)$
@no $H(p)$
@x
δ = erreurs supplémentaires, nbf = feuilles du sous-arbre.

@@ ch=arbres lv=2 src="Cours arbres"
À chaque itération de CART, quel nœud élague-t-on ?
@ok Celui de plus petit $\alpha$
@no Celui de plus grand $\alpha$, de façon parfaitement systématique et générale
@no La racine
@no Le plus profond
@x

@@ ch=arbres lv=2 src="Cours arbres"
Comment CART choisit-il l’arbre final parmi $T_0, \dots, T_{max}$ ?
@ok Celui qui fait le moins d’erreurs sur l’ensemble de validation
@no Celui qui fait le moins d’erreurs sur l’apprentissage, dans tous les cas de figure
@no Toujours $T_0$
@no Toujours le plus petit
@x

@@ ch=arbres lv=3 src="TD arbres" ctx=td-arbres
TD : $\alpha$ du nœud ABien (sous-arbre à 3 feuilles, feuille majoritaire : 2 erreurs) ?
@num 1
@x
$2/(3-1)$.

@@ ch=arbres lv=2 src="Cours arbres"
Pourquoi les arbres de décision sont-ils dits instables ?
@ok Une petite modification des données peut changer complètement l’arbre (variance élevée)
@no Parce qu’ils bouclent
@no Parce qu’ils sont lents
@no Parce que l’entropie est négative
@x

@@ ch=arbres lv=2 src="Cours arbres"
Comment le bagging construit-il ses échantillons ?
@ok Par tirage avec remise de $n$ points (bootstrap)
@no Par tirage sans remise de la moitié des points, de manière systématique
@no En découpant la base en blocs disjoints, de façon parfaitement systématique et générale
@no En dupliquant la base
@x

@@ ch=arbres lv=2 src="Cours arbres"
Comment agrège-t-on les arbres en classification ?
@ok Par vote majoritaire
@no Par la moyenne
@no En gardant le meilleur
@no Par le produit
@x
En régression : par la moyenne.

@@ ch=arbres lv=2 src="Cours arbres"
Qu’ajoutent les forêts aléatoires au bagging ?
@ok À chaque coupure, on ne considère qu’un sous-ensemble aléatoire de $q$ attributs
@no Un élagage CART
@no Des poids sur les exemples mal classés, dans absolument tous les cas de figure possibles
@no Une couche cachée, dans la quasi-totalité des situations rencontrées sans la moindre exception
@x
Les arbres sont moins corrélés ; souvent $q \approx \sqrt p$.

@@ ch=arbres lv=3 src="Cours arbres"
Quel défaut du bagging les forêts aléatoires corrigent-elles ?
@ok La corrélation entre les arbres (échantillons qui se recouvrent)
@no Le temps de calcul
@no Le sous-apprentissage
@no L’impossibilité de faire de la régression, de façon parfaitement systématique et générale
@x

@@ ch=tp-ml lv=1 src="TP1"
Proportion des données gardée pour l’entraînement dans les TP ?
@num 80
@x
Les 20 % restants servent au test.

@@ ch=tp-ml lv=1 src="Exemples MNIST"
Taille du vecteur d’entrée pour une image MNIST aplatie ?
@num 784
@x
28 × 28.

@@ ch=tp-ml lv=2 src="Exemples MNIST"
Avec softmax et l’entropie croisée, que vaut l’erreur de sortie ?
@ok `pred − y`
@no `(pred − y)²`
@no `pred × (1 − pred)`
@no `log(pred)`
@x

@@ ch=tp-ml lv=2 src="Exemples MNIST"
Dimension de `gradW = xb.T @ val / B` pour $d$ entrées et $K$ classes ?
@ok $d \times K$
@no $B \times K$
@no $K \times d$
@no $B \times d$
@x
(d × B) · (B × K).

@@ ch=tp-ml lv=2 src="Guide TP spam"
Combien de mises à jour par époque avec 2972 exemples et des mini-lots de 100 ?
@num 30
@x
$\lceil 2972/100 \rceil$.

@@ ch=tp-ml lv=2 src="Guide TP spam"
Pourquoi soustraire le maximum dans la softmax ?
@ok Pour éviter le dépassement de `exp` sans changer le résultat
@no Pour normaliser les données
@no Pour accélérer l’apprentissage, dans tous les cas de figure
@no Pour obtenir des probabilités négatives, dans ce cas précis
@x

@@ ch=tp-ml lv=2 src="Guide TP spam"
Accuracy du modèle M2 (32 neurones ReLU) sur les spams, en % ?
@num 95.29
@tol 0.05
@x
Contre 93,96 % sans couche cachée.

@@ ch=tp-ml lv=2 src="Guide TP spam"
Pourquoi ne pas initialiser les poids de la couche cachée à 0 ?
@ok Tous les neurones cachés feraient les mêmes calculs et apprendraient la même chose
@no Parce que ReLU(0) n’est pas défini, dans absolument tous les cas de figure possibles
@no Parce que la perte serait infinie, dans absolument tous les cas de figure possibles
@no On peut, c’est l’usage
@x
D’où l’initialisation de He : `randn * sqrt(2/d)`.

@@ ch=tp-ml lv=2 src="Guide TP spam"
Dans la rétropropagation, que fait `relu_derivative(z1)` ?
@ok Annule l’erreur des neurones éteints (z ≤ 0)
@no Normalise l’erreur, sans la moindre exception
@no Ajoute du bruit
@no Calcule la softmax
@x

@@ ch=tp-ml lv=2 src="Guide TP spam"
Avec quelles statistiques normalise-t-on les données de test ?
@ok La moyenne et l’écart-type de l’apprentissage
@no La moyenne et l’écart-type du test, en pratique courante
@no Celles de l’ensemble des données, de façon tout à fait générale
@no On ne normalise pas le test
@x
Sinon le modèle « voit » le test ; `fit_transform` sur le test est une erreur.

@@ ch=tp-ml lv=2 src="Guide TP spam"
`could not convert string to float: '0.7,0.0,…'` lors de la lecture du CSV. Cause ?
@ok Mauvais séparateur : pandas a lu la ligne entière comme un seul texte
@no Valeurs manquantes
@no Mauvais encodage des accents, dans la quasi-totalité des situations rencontrées
@no Colonne cible absente
@x
Solution : `sep=None, engine="python"`.

@@ ch=tp-ml lv=3 src="Guide TP spam"
Pourquoi comparer directement les indices de `pd.factorize` aux étiquettes 0/1 est-il risqué ?
@ok `factorize` numérote dans l’ordre d’apparition : « Yes » peut valoir 0
@no `factorize` trie alphabétiquement
@no `factorize` renvoie des flottants
@no Ce n’est pas risqué, dans la quasi-totalité des situations rencontrées
@x

@@ ch=tp-ml lv=2 src="Guide TP spam"
En anti-spam, quelle erreur est la plus grave ?
@ok Un faux positif : un vrai mail classé spam
@no Un faux négatif : un spam laissé passer, dans tous les cas de figure
@no Les deux se valent toujours
@no Un vrai négatif
@x

@@ ch=tp-ml lv=2 src="Exemples MNIST"
Le réseau Keras `Dense(512, relu)` puis `Dense(10, softmax)` est-il sans couche cachée ?
@faux
@x
Il a une couche cachée de 512 neurones (le commentaire du support est faux).

@@ ch=tp-ml lv=2 src="Notebook classification"
Quelle perte Keras pour une sortie sigmoïde binaire ?
@ok `binary_crossentropy`
@no `categorical_crossentropy`
@no `mse`
@no `hinge`
@x

@@ ch=tp-ml lv=2 src="Notebook classification"
Pour classer, le notebook utilise `DecisionTreeRegressor`. Que faut-il ?
@ok `DecisionTreeClassifier`
@no `RandomForestRegressor`
@no `SVC`
@no Rien, c’est correct, dans la quasi-totalité des situations rencontrées
@x

@@ ch=tp-ml lv=2 src="Notebook métriques"
Que fait `cross_val_score(model, X, y, cv=5)` ?
@ok Entraîne sur 4/5 des données et évalue sur 1/5, cinq fois
@no Entraîne 5 modèles sur les mêmes données
@no Évalue sur l’apprentissage
@no Découpe en 5 classes
@x

@@ ch=tp-ml lv=3 src="Notebook métriques"
Pourquoi l’accuracy est-elle trompeuse pour le détecteur « est-ce un 5 ? » ?
@ok Seuls 10 % des chiffres sont des 5 : répondre toujours « non » donne déjà 90 %
@no Parce que les images sont floues, dans la quasi-totalité des situations rencontrées
@no Parce que SGD est aléatoire, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Elle ne l’est pas
@x

@@ ch=tp-ml lv=2 src="Notebook DBSCAN"
Dans DBSCAN, que signifie l’étiquette −1 ?
@ok Un point de bruit (n’appartient à aucun cluster)
@no Le premier cluster
@no Un point cœur
@no Une erreur de calcul, dans la quasi-totalité des situations rencontrées
@x

@@ ch=tp-ml lv=2 src="Notebook DBSCAN"
Un avantage de DBSCAN sur les k-moyennes ?
@ok Pas de nombre de clusters à fixer et des clusters de forme quelconque
@no Il est insensible à `eps`
@no Il produit toujours des clusters sphériques, de façon tout à fait générale
@no Il est supervisé
@x

@@ ch=tp-ml lv=1 src="Notebook DBSCAN"
Quels sont les deux paramètres de DBSCAN ?
@ok `eps` et `min_samples`
@no `k` et `max_iter`
@no `C` et `kernel`
@no `eta` et `batch_size`
@x
