@@ ch=recursivite lv=1
Qu’est-ce qu’un algorithme ?
@ok Une suite finie d’opérations élémentaires constituant un schéma de calcul ou de résolution d’un problème
@no Un programme écrit en C
@no Une formule mathématique
@no Une suite infinie d’instructions
@x
Propriétés attendues : complétude, correction, terminaison, déterminisme, complexité, robustesse.

@@ ch=recursivite lv=1
Quelle propriété d’un algorithme exige que le calcul s’arrête pour toutes les entrées ?
@ans terminaison | la terminaison
@x
Correction : solutions exactes ; complétude : toutes les solutions.

@@ ch=recursivite lv=2
Combien de multiplications l’exponentiation rapide utilise-t-elle pour $x^{15}$ ?
@num 6
@x
$x^2, x^3, x^6, x^7, x^{14}, x^{15}$ : 3 carrés et 3 multiplications par $x$ (contre 14 en naïf).

@@ ch=recursivite lv=2
Combien de multiplications l’exponentiation rapide utilise-t-elle pour $x^{23}$ ?
@num 7
@x
$23 = 10111_2$ : 4 carrés et 3 multiplications par $x$ (contre 22 en naïf).

@@ ch=recursivite lv=1
Quels sont les deux ingrédients d’un algorithme récursif ?
@ok Des cas d’arrêt dont la solution est connue
@ok Une réduction d’un cas complexe à des cas plus simples
@no Une boucle infinie
@no Un tableau de mémorisation
@x
Comme une démonstration par récurrence.

@@ ch=recursivite lv=2
Le test de parité $\text{pair}(n) = \text{impair}(n-1)$, $\text{impair}(n) = \text{pair}(n-1)$ est un exemple de récursivité…
@ok mutuelle
@no imbriquée
@no simple
@no multiple
@x
Ackermann est l’exemple de récursivité imbriquée ; $C_n^p$ de récursivité multiple.

@@ ch=recursivite lv=2
La fonction d’Ackermann $A(m, n) = A(m-1, A(m, n-1))$ illustre la récursivité…
@ok imbriquée
@no mutuelle
@no simple
@no terminale
@x
Un appel récursif apparaît en argument d’un autre appel.

@@ ch=recursivite lv=2
Que vaut $A(1, 1)$ pour la fonction d’Ackermann ?
@num 3
@x
$A(1,1) = A(0, A(1, 0)) = A(0, A(0, 1)) = A(0, 2) = 3$.

@@ ch=recursivite lv=1
Quelles sont les trois étapes de « diviser pour régner » ?
@ok Diviser, régner (résoudre récursivement), combiner
@no Trier, puis chercher, et enfin afficher le résultat
@no Mémoriser, lire, écrire
@no Évaluer, puis séparer, et enfin élaguer les branches
@x
$T(n) = d(n) + aT(n/b) + c(n)$.

@@ ch=recursivite lv=2
D’après le théorème maître, que vaut $T(n) = 2T(n/2) + O(n)$ ?
@ok $O(n \log n)$
@no $O(n)$
@no $O(n^2)$
@no $O(\log n)$
@x
$\alpha = \log_2 2 = 1 = p$ : cas d’égalité, $O(n^\alpha \log n)$.

@@ ch=recursivite lv=2
D’après le théorème maître, que vaut $T(n) = 7T(n/2) + O(n^2)$ ?
@ok $O(n^{\log_2 7})$
@no $O(n^2)$
@no $O(n^2 \log n)$
@no $O(n^3)$
@x
$\alpha = \log_2 7 \approx 2{,}81 > p = 2$ : les feuilles dominent. C’est Strassen.

@@ ch=recursivite lv=2
D’après le théorème maître, que vaut $T(n) = 2T(n/2) + O(n^2)$ ?
@ok $O(n^2)$
@no $O(n \log n)$
@no $O(n^2 \log n)$
@no $O(n)$
@x
$\alpha = 1 < p = 2$ : la racine domine.

@@ ch=recursivite lv=2
D’après le théorème maître, que vaut $T(n) = T(n/2) + O(1)$ ?
@ok $O(\log n)$
@no $O(1)$
@no $O(n)$
@no $O(n \log n)$
@x
$\alpha = \log_2 1 = 0 = p$ : $O(\log n)$, c’est la dichotomie.

@@ ch=recursivite lv=2
Dans le tri rapide, où se trouve l’essentiel du travail ?
@ok Dans la division (répartition autour du pivot)
@no Dans la combinaison
@no Uniquement dans les tout premiers cas de base récursifs
@no Il n’y a alors plus aucun travail du tout à effectuer
@x
Au contraire, le tri fusion travaille dans la combinaison (fusion).

@@ ch=recursivite lv=2
Quelle est la complexité du tri rapide dans le pire cas ?
@ok $O(n^2)$
@no $O(n \log n)$
@no $O(n)$
@no $O(2^n)$
@x
Si le pivot est toujours extrême, on obtient $T(n) = T(n-1) + \Theta(n)$.

@@ ch=recursivite lv=2
Combien de produits de blocs utilise l’algorithme de Strassen ?
@num 7
@x
Au lieu de 8 : $T(n) = 7T(n/2) + O(n^2) = O(n^{\log_2 7}) \approx O(n^{2{,}81})$.

@@ ch=recursivite lv=3
Dans Strassen, comment obtient-on le bloc $s = af + bh$ ?
@ok $s = P_1 + P_2$ avec $P_1 = a(f - h)$ et $P_2 = (a + b)h$
@no $s = P_5 + P_4$
@no $s = P_3 + P_4$
@no $s = P_6 - P_7$
@x
$a(f - h) + (a + b)h = af + bh$.

@@ ch=recursivite lv=2
Dans l’arbre des appels de Fibonacci naïf pour $F(5)$, combien de fois $F(3)$ est-il calculé ?
@num 2
@x
Une fois depuis $F(5)$, une fois depuis $F(4)$. $F(2)$ est calculé 3 fois.

@@ ch=dynamique lv=1
Quelles propriétés rendent la programmation dynamique applicable ?
@ok La sous-structure optimale
@ok Le chevauchement des sous-problèmes
@no L’indépendance des sous-problèmes
@no La linéarité du problème
@x
Des sous-problèmes indépendants relèvent plutôt de diviser pour régner.

@@ ch=dynamique lv=1
Qu’est-ce que la mémoïsation ?
@ok Stocker le résultat de chaque sous-problème dans un tableau pour ne jamais le recalculer
@no Écrire l’algorithme en mémoire morte
@no Supprimer la récursivité
@no Trier les données avant le calcul
@x
Tableau initialisé à une valeur impossible (−1) : lire si déjà calculé, sinon calculer et stocker.

@@ ch=dynamique lv=2
Comment évalue-t-on la complexité en temps d’une programmation dynamique ?
@ok Nombre de cases du tableau × coût du calcul d’une case
@no Le nombre total exact d’appels récursifs effectués par la version naïve
@no Taille de l’entrée au carré
@no Profondeur de la récursion
@x
Exemple : distance d’édition, $(n+1)(m+1)$ cases en $\Theta(1)$.

@@ ch=dynamique lv=2
Dans quel ordre remplit-on le tableau de l’algorithme itératif ?
@ok Dans le sens inverse des flèches du graphe des dépendances
@no Toujours de la gauche vers la droite, puis ligne par ligne de haut en bas
@no Au hasard
@no Dans l’ordre des appels du naïf
@x
Chaque case doit être calculée après toutes les cases dont elle dépend.

@@ ch=dynamique lv=2
Quelle est la complexité en temps du calcul naïf de $C_n^p$ par la formule de Pascal ?
@ok $\Theta(C_n^p)$
@no $\Theta(np)$
@no $\Theta(n)$
@no $\Theta(p)$
@x
Exponentiel ; la mémoïsation ramène à $\Theta(np)$.

@@ ch=dynamique lv=2
Quelle mémoire suffit pour calculer $C_n^p$ par programmation dynamique ?
@ok $\Theta(p)$, en gardant une seule ligne du triangle
@no $\Theta(np)$ obligatoirement dans absolument tous les cas de figure
@no $\Theta(1)$
@no $\Theta(n^2)$
@x
Une ligne ne dépend que de la précédente ; on la parcourt de droite à gauche.

@@ ch=dynamique lv=3
Pourquoi parcourt-on la ligne de droite à gauche dans la version à mémoire $\Theta(p)$ de $C_n^p$ ?
@ok Pour ne pas écraser $t[j-1]$ avant de l’utiliser pour calculer $t[j]$
@no Pour que l’algorithme complet aille globalement beaucoup plus vite
@no Parce que $p < n$
@no C’est indifférent
@x
$t[j] \leftarrow t[j-1] + t[j]$ utilise l’ancienne valeur de $t[j-1]$.

@@ ch=dynamique lv=2
Combien coûte la multiplication d’une matrice $p \times q$ par une matrice $q \times r$ (en multiplications scalaires) ?
@ok $pqr$
@no $p + q + r$
@no $pq + qr$
@no $(pqr)^2$
@x
Chacun des $pr$ coefficients demande $q$ multiplications.

@@ ch=dynamique lv=2
Combien y a-t-il de parenthésages possibles pour un produit de 4 matrices ?
@num 5
@x
Nombres de Catalan : $P(4) = C_3 = 5$.

@@ ch=dynamique lv=2
Le nombre de parenthésages d’un produit de $n$ matrices croît…
@ok exponentiellement (nombres de Catalan, $\Omega(4^n / n^{3/2})$)
@no de façon strictement linéaire en fonction de la taille n de l’entrée
@no comme $n^2$
@no comme $\log n$
@x
Tout essayer est impossible : programmation dynamique.

@@ ch=dynamique lv=3
Quelle est la récurrence des chaînes de matrices ($M_i$ de taille $d_i \times d_{i+1}$) ?
@ok $m(i, j) = \min_{i \le k < j} \big(m(i,k) + m(k+1, j) + d_i d_{k+1} d_{j+1}\big)$, $m(i,i) = 0$
@no $m(i, j) = m(i, j-1) + d_i d_j$
@no $m(i, j) = \max_k (m(i,k) \cdot m(k+1, j))$
@no $m(i, j) = d_i d_j$
@x
On coupe entre $M_k$ et $M_{k+1}$ ; le dernier produit coûte $d_i d_{k+1} d_{j+1}$.

@@ ch=dynamique lv=2
$M_1 : 100 \times 1$, $M_2 : 1 \times 50$, $M_3 : 50 \times 20$, $M_4 : 20 \times 1$. Quel est le nombre minimal de multiplications ?
@num 1120
@x
Parenthésage $M_1((M_2 M_3) M_4)$ : $1000 + 20 + 100 = 1120$.

@@ ch=dynamique lv=2
Pour les mêmes matrices, combien coûte $((M_1 M_2) M_3) M_4$ ?
@num 107000
@x
$5000 + 100\,000 + 2000 = 107\,000$ : un facteur 100 avec l’optimum.

@@ ch=dynamique lv=2
Quelle est la complexité en temps de l’algorithme itératif des chaînes de matrices ?
@ok $\Theta(n^3)$
@no $\Theta(n^2)$
@no $\Theta(2^n)$
@no $\Theta(n \log n)$
@x
$\Theta(n^2)$ cases, chacune avec un min sur $O(n)$ valeurs de $k$.

@@ ch=dynamique lv=2
À quoi sert le tableau $t(i, j)$ dans les chaînes de matrices ?
@ok Mémoriser l’indice $k$ qui réalise le minimum, pour reconstruire le parenthésage
@no Stocker l’ensemble de toutes les matrices intermédiaires produites par le calcul
@no Compter les appels
@no Trier au préalable l’ensemble de toutes les dimensions des matrices à multiplier
@x
`AfficherOrdre(i, j)` le parcourt récursivement.

@@ ch=dynamique lv=2
Dans quel ordre remplir le tableau $m(i, j)$ des chaînes de matrices ?
@ok Par longueur de chaîne croissante (ou colonne par colonne, $i$ décroissant)
@no Ligne 1 d’abord, en entier
@no En partant de la case $(1, n)$ pour remonter petit à petit vers la diagonale
@no Au hasard
@x
$m(i,j)$ dépend des chaînes plus courtes de la même ligne et de la même colonne.

@@ ch=edition lv=1
Quelles sont les trois opérations de la distance d’édition ?
@ok Disparition, insertion, substitution
@no Par copie, puis collage, et enfin suppression
@no Par rotation, par inversion, puis par échange
@no Tri, fusion, recherche
@x
Avec des coûts $D(a)$, $I(b)$, $S(a, b)$ et $S(a, a) = 0$.

@@ ch=edition lv=1
Quelle est la distance d’édition (coûts unitaires) entre CHAT et CHIOT ?
@num 2
@x
Substituer A par I, puis insérer O.

@@ ch=edition lv=2
Que représente $T'(i, j)$ dans le TD 1 ?
@ok Le coût minimal pour transformer le suffixe $a_i \dots a_n$ en $b_j \dots b_m$
@no Le coût minimal pour transformer les $i$ premières lettres en les $j$ premières lettres
@no Le nombre de lettres communes
@no La différence entre la longueur de la chaîne $A$ et celle de la chaîne $B$ entière
@x
La réponse est $T'(1, 1)$.

@@ ch=edition lv=2
Dans la récurrence de la distance d’édition, le choix « effacer $a_i$ » donne…
@ok $D(a_i) + T'(i+1, j)$
@no $D(a_i) + T'(i+1, j+1)$
@no $D(a_i) + T'(i, j+1)$
@no $D(a_i)$ seulement
@x
On avance dans $A$ mais pas dans $B$.

@@ ch=edition lv=2
Dans la récurrence de la distance d’édition, que vaut $T'(n+1, j)$ pour $j \le m$ ?
@ok $I(b_j) + T'(n+1, j+1)$ : il faut insérer les lettres restantes de $B$
@no 0
@no $D(a_n)$
@no $S(a_n, b_j)$
@x
Le suffixe de $A$ est vide.

@@ ch=edition lv=2
Quelle minoration de la complexité du naïf a-t-on prouvée ?
@ok $T(k, \ell) \ge 3^{\min(k, \ell)}$
@no $T(k, \ell) \ge k + \ell$
@no $T(k, \ell) \ge 2^{k + \ell}$
@no $T(k, \ell) \ge k\ell$
@x
Chaque appel général en déclenche trois.

@@ ch=edition lv=2
Pourquoi le naïf de la distance d’édition fait-il des calculs redondants ?
@ok Le même $(i, j)$ est atteint par plusieurs chemins (substituer = insérer puis effacer en positions)
@no Parce que les coûts sont unitaires
@no Parce qu’il trie les lettres
@no Il n’en fait pas
@x
$(2, 2)$ est appelé trois fois dès le deuxième niveau.

@@ ch=edition lv=2
Complexité en temps et en mémoire de la version mémoïsée de la distance d’édition ?
@ok Temps $\Theta(nm)$, mémoire $\Theta(nm)$
@no Un temps en $\Theta(3^n)$ et une mémoire en $\Theta(n)$ seulement
@no Temps $\Theta(n + m)$, mémoire $\Theta(1)$
@no Temps $\Theta(nm)$, mémoire $\Theta(1)$
@x
$(n+1)(m+1)$ cases calculées une fois, au plus 3 appels chacune.

@@ ch=edition lv=2
De quelles cases dépend $C[i, j]$ dans la distance d’édition ?
@ok $(i, j+1)$, $(i+1, j)$ et $(i+1, j+1)$
@no $(i-1, j)$, $(i, j-1)$ et $(i-1, j-1)$
@no Toute la ligne $i - 1$
@no Seulement $(i+1, j+1)$
@x
Droite (insertion), dessous (disparition), diagonale (substitution).

@@ ch=edition lv=2
Dans quel ordre remplit-on le tableau itératif de la distance d’édition (sur les suffixes) ?
@ok Lignes de bas en haut, et dans chaque ligne de droite à gauche
@no Les lignes une à une de haut en bas, puis chacune de gauche à droite
@no Par diagonales croissantes uniquement
@no Colonne après colonne, en allant lentement de la gauche vers la droite
@x
Les flèches vont vers la droite et le bas : on remplit vers le haut et la gauche.

@@ ch=edition lv=2
Avec des coûts unitaires, que vaut $C[i, m+1]$ (suffixe de $B$ vide) ?
@ok Le nombre de lettres restantes $n - i + 1$ (tout effacer)
@no 0
@no $m$
@no 1
@x
$C[i, m+1] = D(a_i) + C[i+1, m+1]$.

@@ ch=edition lv=2
Quelle mémoire suffit pour calculer la distance d’édition (sans reconstruction) ?
@ok $\Theta(m)$ : une seule ligne
@no $\Theta(nm)$
@no $\Theta(1)$
@no $\Theta(n + m)^2$
@x
Une ligne ne dépend que d’elle-même et de la ligne du dessous.

@@ ch=edition lv=2
Comment retrouve-t-on une suite d’opérations optimale ?
@ok En partant de $(1,1)$ et en suivant à chaque case le terme qui réalise le minimum
@no En relançant le naïf
@no En lisant uniquement la toute dernière ligne complète du grand tableau entièrement rempli
@no C’est impossible
@x
Diagonale = substitution, dessous = disparition, droite = insertion.

@@ ch=edition lv=2
Avec des coûts unitaires, quelle est la distance d’édition entre « chat » et « chien » ?
@num 3
@x
On garde « ch », on substitue a → i et t → e, on insère n : $0 + 0 + 1 + 1 + 1 = 3$ (le tableau confirme qu’on ne fait pas mieux).

@@ ch=edition lv=2 src="TP0"
Que doit proposer le « clavier intelligent » du TP 0 ?
@ok Tous les mots du dictionnaire à distance d’édition minimale du mot tapé
@no Le mot le plus long du dictionnaire
@no La correction grammaticale complète et automatique de la phrase entière saisie
@no Tous les mots qui commencent par exactement la même première lettre initiale
@x
Un coût de substitution lié à la distance des touches sur le clavier AZERTY améliore les propositions.

@@ ch=edition lv=3
Écrivez la récurrence de la distance d’édition sur les suffixes.
@model
$$
T'(i, j) = \begin{cases} 0 & i > n,\ j > m \\ I(b_j) + T'(i, j+1) & i > n,\ j \le m \\ D(a_i) + T'(i+1, j) & i \le n,\ j > m \\ \min\big(S(a_i, b_j) + T'(i+1, j+1),\ D(a_i) + T'(i+1, j),\ I(b_j) + T'(i, j+1)\big) & \text{sinon} \end{cases}
$$
Réponse : $T'(1, 1)$. On essaie les trois premiers choix possibles (substituer, effacer, insérer) et on garde le moins cher.
