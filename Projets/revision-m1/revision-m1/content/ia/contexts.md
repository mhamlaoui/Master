@@ id=td-tumeurs title="TD k-NN : diagnostic de tumeurs"
Un centre hospitalier classe des tumeurs comme **bénignes** ($y = 0$) ou **malignes** ($y = 1$) avec deux biomarqueurs :
- $x_1$ : rayon moyen du noyau cellulaire (en µm, typiquement entre 5 et 30) ;
- $x_2$ : aire de la tumeur (en mm², typiquement entre 100 et 2 500).

Base d’apprentissage ($m = 4$) : $P_1 = (10, 200)$ bénigne ; $P_2 = (12, 300)$ bénigne ; $P_3 = (22, 500)$ maligne ; $P_4 = (25, 600)$ maligne. Un nouveau patient $Q = (12, 420)$ se présente.

1. **Données brutes** ($k = 1$ et $k = 3$) : (a) calculer $d(Q, P_1), \dots, d(Q, P_4)$ ; (b) donner la classe prédite pour $k = 1$, puis $k = 3$ ; (c) quelle variable domine numériquement le calcul de la distance ? Quel biais cela induit-il ?
2. **Normalisation min-max** $x'_j = \dfrac{x_j - \min(x_j)}{\max(x_j) - \min(x_j)}$ : (a) déterminer $\min$ et $\max$ de $x_1$ et $x_2$ ; (b) normaliser $P_1, \dots, P_4$ et $Q$ ; (c) recalculer les distances $d'(Q, P_i)$ ; (d) donner la nouvelle classe pour $k = 1$ et $k = 3$. L’algorithme a-t-il changé d’avis ? Pourquoi ?
3. **Analyse** : pourquoi choisit-on des valeurs impaires de $k$ en classification binaire ?

@@ id=td-sncf title="TD Naïve Bayes, exercice 1 : retard SNCF"
La SNCF veut prédire si un train sera en retard d’après deux variables observées au départ : $x_1$ = météo (Pluie ou Soleil) et $x_2$ = heure de départ (Pointe ou Creuse). Historique de $m = 10$ trajets :
- **4 trajets en Retard** : 2 × (Pluie, Pointe), 1 × (Soleil, Pointe), 1 × (Pluie, Creuse) ;
- **6 trajets à l’Heure** : 3 × (Soleil, Creuse), 2 × (Soleil, Pointe), 1 × (Pluie, Creuse).

Un nouveau train part : il **pleut** et c’est l’heure de **pointe**. On utilise $P(C \mid x_1, x_2) \propto P(C) \times P(x_1 \mid C) \times P(x_2 \mid C)$.

1. **A priori** : calculer $P(\text{Retard})$ et $P(\text{Heure})$.
2. **Vraisemblances** : (a) $P(\text{Pluie} \mid \text{Retard})$ et $P(\text{Pointe} \mid \text{Retard})$ ; (b) $P(\text{Pluie} \mid \text{Heure})$ et $P(\text{Pointe} \mid \text{Heure})$.
3. **Scores bruts** : (a) $S_{\text{Retard}} = P(\text{Retard}) \times P(\text{Pluie} \mid \text{Retard}) \times P(\text{Pointe} \mid \text{Retard})$ ; (b) $S_{\text{Heure}}$.
4. **Normalisation** : calculer $P(\text{Retard} \mid \text{Pluie, Pointe}) = \dfrac{S_{\text{Retard}}}{S_{\text{Retard}} + S_{\text{Heure}}}$ en pourcentage, ainsi que $P(\text{Heure} \mid \text{Pluie, Pointe})$. Quelle est la décision ?

@@ id=td-phishing title="TD Naïve Bayes, exercice 2 : anti-phishing"
On construit un filtre bayésien naïf qui classe les messages en **Légitime** (L) ou **Phishing** (P). Corpus d’entraînement de 5 messages :
- Phishing : M1 = « urgent compte urgent », M2 = « mot-de-passe » ;
- Légitime : M3 = « réunion », M4 = « compte réunion », M5 = « urgent réunion ».

Vocabulaire : $V$ = {urgent, compte, mot-de-passe, réunion}, $|V| = 4$. Le Bayes naïf **multinomial** prédit $\hat y = \arg\max_{c \in \{P, L\}} P(c) \prod_i P(w_i \mid c)$. Nouveau message : $M_{test}$ = « urgent mot-de-passe ».

1. **A priori** : calculer $P(P)$ et $P(L)$ à partir des documents.
2. **Probabilité nulle** : (a) calculer $P(\text{urgent} \mid P)$ et $P(\text{mot-de-passe} \mid P)$ ; (b) calculer $P(\text{mot-de-passe} \mid L)$ ; (c) que se passe-t-il si l’on applique la formule pour la classe Légitime ? Pourquoi est-ce un défaut majeur ?
3. **Lissage de Laplace** ($\alpha = 1$) : $P(w_i \mid c) = \dfrac{\text{count}(w_i, c) + 1}{\text{total\_mots}(c) + |V|}$. (a) Recalculer $P(\text{urgent} \mid P)$, $P(\text{mot-de-passe} \mid P)$, $P(\text{urgent} \mid L)$, $P(\text{mot-de-passe} \mid L)$ ; (b) calculer les scores des deux classes pour $M_{test}$ ; (c) donner la prédiction.
4. **Analyse** : (a) pourquoi l’algorithme est-il dit « naïf » ? Quelle hypothèse forte fait-il sur le texte ? (b) Pour un mail de 500 mots, le produit de 500 probabilités s’arrondit à 0 : comment transformer l’équation de décision ?

@@ id=td-arbres title="TD arbres de décision : admis ou non admis"
Des étudiants de première année sont décrits par 3 attributs (Doublant, Série du bac, Mention) et répartis en deux classes, Admis et Non admis.

| Doublant | Série | Mention | Classe |
|---|---|---|---|
| Non | Maths | ABien | Admis |
| Non | Techniques | ABien | Admis |
| Oui | Sciences | ABien | Non admis |
| Oui | Sciences | Bien | Admis |
| Non | Maths | Bien | Admis |
| Non | Techniques | Bien | Admis |
| Oui | Sciences | Passable | Non admis |
| Oui | Maths | Passable | Non admis |
| Oui | Techniques | Passable | Non admis |
| Oui | Maths | TBien | Admis |
| Oui | Techniques | TBien | Admis |
| Oui | Sciences | TBien | Admis |
| Oui | Maths | Bien | Admis |
| Non | Sciences | ABien | Non admis |
| Non | Maths | TBien | Admis |
| Non | Maths | Passable | Non admis |

Données de test et de validation : (Oui, Maths, Bien) Admis ; (Non, Sciences, ABien) Non admis ; (Non, Maths, TBien) Admis ; (Non, Maths, Passable) Non admis.

1. Construire l’arbre de décision avec ID3 à partir des données d’apprentissage, en montrant toutes les étapes de calcul ; dessiner l’arbre final.
2. Quelles sont les performances de l’arbre sur les données de test ?
3. Construire un arbre élagué avec la méthode CART, en montrant toutes les étapes de calcul.

@@ id=td-appartements title="TD 2, exercice 2 : prix des appartements"
On estime le prix d’un appartement parisien avec $\hat y = w_1 x_1 + w_2 x_2 + b$, où $x_1$ = surface (en dizaines de m²), $x_2$ = distance au métro (en centaines de mètres), $y$ = prix (en centaines de milliers d’euros). Données : appartement 1 : $x_1 = 3$, $x_2 = 1$, $y = 4$ ; appartement 2 : $x_1 = 5$, $x_2 = 3$, $y = 3$ ; appartement 3 : $x_1 = 2$, $x_2 = 2$, $y = 2$. Paramètres initiaux $w_1 = 1$, $w_2 = 0$ (le modèle ignore la distance), $b = 0$ ; $\alpha = 0{,}1$.

1. **Prédiction initiale** : calculer $\hat y^{(1)}, \hat y^{(2)}, \hat y^{(3)}$ et l’erreur de chaque appartement.
2. **Perte** : calculer $J(W, b) = \frac{1}{2m}\sum_i (\hat y^{(i)} - y^{(i)})^2$.
3. **Gradient** : calculer $\partial J/\partial w_1$, $\partial J/\partial w_2$ et $\partial J/\partial b$.
4. **Descente de gradient** : mettre à jour $w_1$, $w_2$ et $b$.
5. **Analyse** : observer le nouveau signe de $w_2$. Comment l’interpréter d’un point de vue immobilier ?

@@ id=td-embauche title="TD 2, exercice 3 : embauche par régression logistique"
On évalue des candidats à un poste de développeur avec deux caractéristiques : $x_1$ = nombre de projets validés, $x_2$ = années d’expérience. La décision historique est $y = 1$ (embauché) ou $y = 0$ (rejeté). Le modèle calcule $z = w_1 x_1 + w_2 x_2 + b$ puis $\hat y = \sigma(z) = \dfrac{1}{1 + e^{-z}}$. Données : candidat A : $(2, 1)$, rejeté ; candidat B : $(4, 3)$, embauché ; candidat C : $(1, 4)$, embauché. Paramètres initiaux $w_1 = 0{,}5$, $w_2 = 0{,}5$, $b = -3$ ; $\alpha = 0{,}5$. Valeurs utiles : $\sigma(-1{,}5) \approx 0{,}18$, $\sigma(0{,}5) \approx 0{,}62$, $\sigma(-0{,}5) \approx 0{,}38$.

1. **Frontière** : elle correspond aux points où le modèle est indécis ($\hat y = 0{,}5$, soit $z = 0$). Déterminer l’équation de la frontière initiale sous la forme $x_2 = a x_1 + c$.
2. **Inférence** : calculer $z$ et $\hat y$ pour les trois candidats. Lequel est mal classé ?
3. **Gradient** : avec la formule du gradient de l’entropie croisée, calculer $\partial J/\partial w_1$, $\partial J/\partial w_2$, $\partial J/\partial b$.
4. **Mise à jour** : calculer les nouveaux paramètres, poser la nouvelle frontière $z = 0$. Le candidat problématique a-t-il été « rattrapé » ?

@@ id=td-clients title="TD k-means, exercice 1 : segmentation de 4 clients"
Une agence de marketing segmente $m = 4$ clients selon $x_1$ = fréquence d’achat (nombre de visites) et $x_2$ = panier moyen (en dizaines d’euros) : $P_1 = (2, 2)$, $P_2 = (4, 2)$, $P_3 = (6, 5)$, $P_4 = (8, 5)$. On veut $K = 2$ groupes ($C_1$, $C_2$). Centroïdes initiaux : $\mu_1 = (2, 2)$ et $\mu_2 = (4, 2)$ (les deux premiers clients).

1. **Itération 1, affectation** : (a) calculer les distances de chaque point aux deux centroïdes ; (b) affecter chaque point au plus proche et donner $C_1$ et $C_2$.
2. **Itération 1, mise à jour** : calculer les nouveaux centroïdes $\mu_1^{(1)}$ et $\mu_2^{(1)}$ (moyennes des points de chaque groupe).
3. **Itération 2** : (a) recalculer les distances de $P_1$ et $P_2$ aux nouveaux centroïdes ; (b) quelle est la nouvelle affectation de $P_2$ ? Expliquer géométriquement ce basculement ; (c) donner les groupes finaux et les centroïdes finaux $\mu_1^{(2)}$, $\mu_2^{(2)}$.
4. **Arrêt et limites** : (a) comment l’algorithme sait-il qu’il a terminé, sans lancer une itération 3 ? (b) Avec $P_1$ et $P_4$ comme centroïdes de départ, aurait-il mis autant de temps ? Quel problème classique cela met-il en évidence ?

@@ id=td-entrepots title="TD k-means, exercice 2 : combien d’entrepôts ?"
Une entreprise de logistique veut ouvrir $K$ entrepôts pour $m = 6$ clients : $P_1 = (1, 1)$, $P_2 = (7, 5)$, $P_3 = (9, 1)$, $P_4 = (1, 3)$, $P_5 = (11, 1)$, $P_6 = (5, 5)$. Le k-means minimise l’inertie $J(K) = \sum_{j=1}^{K} \sum_{x \in C_j} \lVert x - \mu_j \rVert^2$.

1. **Sous-apprentissage, $K = 1$** : (a) combien de centroïdes ? Calculer ses coordonnées ; (b) pourquoi $J(1)$ est-elle la plus élevée possible ?
2. **Surapprentissage, $K = 6$** : (a) où se placent les centroïdes ? (b) Quelle est la valeur exacte de $J(6)$ ? (c) Pourquoi cette solution est-elle absurde pour la logistique, bien que « parfaite » pour la fonction de coût ?
3. **Méthode du coude** : un ordinateur donne $J(K) = 132, 64, 6, 4, 2, 0$ pour $K = 1$ à $6$. (a) Tracer $J(K)$ ; (b) observer les chutes d’inertie et en déduire le $K$ optimal.
4. **Vérification géométrique** : (a) placer les 6 points ; (b) le $K$ choisi est-il cohérent avec leur répartition ?

@@ id=ex-neurone-ce title="Exemple : un neurone sigmoïde avec entropie croisée"
Un neurone à deux entrées, sortie sigmoïde $\hat y = \sigma(w_1 x_1 + w_2 x_2 + b)$, perte d’entropie croisée.

Paramètres : $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$. Exemple : $x = (2, 1)$, $y = 0$. Pas d’apprentissage $\alpha = 0{,}1$.

Mise à jour : $w_i \leftarrow w_i - \alpha(\hat y - y)x_i$.

@@ id=td1-neurone title="TD 1, exercice 3 : neurone sigmoïde et erreur quadratique"
Un neurone : $x = -1{,}5$, $w = 0{,}6$, $b = 0{,}2$, activation sigmoïde. Sortie attendue $y = 1$, taux $\eta = 0{,}1$.

1. Calculer la sortie actuelle $\hat y$.
2. Calculer la perte $\ell = \tfrac12 (y - \hat y)^2$.
3. Utiliser la dérivée en chaîne pour calculer $\partial \ell / \partial w$.
4. En déduire la formule de mise à jour de $w$ et sa nouvelle valeur.

@@ id=td2-salaires title="TD 2, exercice 1 : régression linéaire 1D"
On estime le salaire annuel d’un développeur selon ses années d’expérience avec un seul neurone sans activation : $\hat y = w \cdot x + b$ ($x$ : années d’expérience, $\hat y$ : salaire prédit, $w$ : importance de l’expérience, $b$ : salaire de base). Données ($m = 4$) : employé 1 : $x = 1$, $y = 3$ (30 000 €) ; employé 2 : $x = 2$, $y = 4$ ; employé 3 : $x = 3$, $y = 6$ ; employé 4 : $x = 4$, $y = 6$. Paramètres initiaux $w = 1$, $b = 1$, taux d’apprentissage $\alpha = 0{,}1$.

1. **Propagation avant** : calculer les prédictions initiales $\hat y^{(1)}, \dots, \hat y^{(4)}$.
2. **Évaluation** : calculer la perte $J(w, b) = \frac{1}{2m}\sum_i (\hat y^{(i)} - y^{(i)})^2$.
3. **Gradient** : déterminer $\partial J/\partial w$ et $\partial J/\partial b$, puis leurs valeurs numériques.
4. **Mise à jour** : appliquer la descente de gradient pour obtenir les nouveaux $w$ et $b$.
5. **Vérification** : calculer les nouvelles prédictions. Le modèle s’est-il amélioré ?

@@ id=ex-221 title="Exemple du cours : réseau 2-2-1"
Réseau à 2 entrées, 2 neurones cachés, 1 sortie ; sigmoïdes partout, perte d’entropie croisée.

$x = (1, 0)$, $y = 1$, $\alpha = 0{,}5$ ; lignes de $W_1$ : $(0{,}5\,;\,-0{,}4)$ et $(0{,}3\,;\,0{,}8)$ ; $b_1 = (0{,}1\,;\,-0{,}2)$ ; $w_{out} = (0{,}7\,;\,-0{,}6)$, $b_{out} = 0{,}05$.

@@ id=ex9-reseau title="Exercice 9 : rétropropagation sur un réseau à 2 neurones cachés"
Réseau à 2 neurones cachés et 1 sortie, sigmoïdes partout, perte d’entropie croisée.

Activations cachées $a = (0{,}8\,;\,0{,}3)$, poids de sortie $w_{out} = (2, -1)$, sortie $\hat y = 0{,}7$, cible $y = 1$.

Rappels : $\delta_{out} = \hat y - y$ ; $\delta_j = \delta_{out}\, w_{out,j}\, a_j(1 - a_j)$ ; $\partial L/\partial w_{out,j} = \delta_{out}\, a_j$.

@@ id=td-mlp title="TD MLP : couche cachée sigmoïde, sortie identité"
Réseau à une couche cachée : $a^{(1)}_j = \sigma\big(\sum_i w^{(1)}_{ji} x_i + b^{(1)}_j\big)$, sortie **identité** $\hat y = \sum_j w^{(2)}_j a^{(1)}_j + b^{(2)}$, erreur $E = \tfrac12 (y - \hat y)^2$.

@@ id=cours-perceptron title="Cours 3 : un pas de la règle du perceptron"
Perceptron à seuil (Heaviside : $\hat y = 1$ si $z \ge 0$, sinon 0), $z = w_1 x_1 + w_2 x_2 + b$.

Paramètres : $w = (0{,}3\,;\,-0{,}2)$, $b = 0{,}1$, $\alpha = 0{,}1$. Exemple : $x = (2, 1)$, $y = 0$.

Règle : $w_i \leftarrow w_i + \alpha (y - \hat y) x_i$, $b \leftarrow b + \alpha(y - \hat y)$.

@@ id=td1-perceptron title="TD 1, exercice 2 : une correction par la règle du perceptron"
Perceptron à seuil (Heaviside : $\hat y = 1$ si $z \ge 0$, sinon 0), $z = w_1 x_1 + w_2 x_2 + b$.

Exemple : $x = (-1\,;\,0{,}5)$, $y = 1$. Paramètres : $w = (0{,}2\,;\,-0{,}3)$, $b = 0$, $\eta = 0{,}1$.

Règle : $w_i \leftarrow w_i + \eta (y - \hat y) x_i$, $b \leftarrow b + \eta(y - \hat y)$.

@@ id=ex-confusion title="Exemple : une matrice de confusion"
Classifieur binaire évalué sur 100 exemples : $TP = 40$ (vrais positifs), $FP = 10$ (faux positifs), $FN = 20$ (faux négatifs), $TN = 30$ (vrais négatifs).

@@ id=td1-score title="TD 1, exercice 1 : le score d’un neurone"
Neurone à 3 entrées : $x = (0{,}5\,;\,-1\,;\,2)$, $w = (0{,}2\,;\,-0{,}5\,;\,1)$, $b = 0{,}1$. Score $z = w \cdot x + b$.
