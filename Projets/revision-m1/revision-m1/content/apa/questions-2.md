@@ ch=decoupe lv=1
Combien de découpes différentes (l’ordre des morceaux compte) existe-t-il pour une barre de longueur $n$ ?
@ok $2^{n-1}$
@no $n!$
@no $n^2$
@no $2^n$
@x
$n - 1$ endroits de coupe, chacun coupé ou non.

@@ ch=decoupe lv=1
Combien de découpes existe-t-il pour une barre de longueur 4 ?
@num 8
@x
$2^3 = 8$ : [4], [3,1], [1,3], [2,2], [2,1,1], [1,2,1], [1,1,2], [1,1,1,1].

@@ ch=decoupe lv=2
Avec les prix du TD ($p_1..p_7 = 1, 3, 5, 7, 10, 12, 12$), quelle est la valeur optimale d’une barre de longueur 7 ?
@num 13
@x
Par exemple [2, 5] : $3 + 10 = 13$ (ou [1, 6], [5, 2], [6, 1]).

@@ ch=decoupe lv=2
Avec les mêmes prix, quelle est la valeur optimale d’une barre de longueur 4 ?
@num 7
@x
Ne pas couper : $p_4 = 7$ ; [2,2] et [3,1] ne donnent que 6.

@@ ch=decoupe lv=2
Quelle est la récurrence de la découpe optimale ?
@ok $T'(n) = \max_{1 \le i \le n} \big(p_i + T'(n - i)\big)$, $T'(0) = 0$
@no $T'(n) = p_n + T'(n-1)$
@no $T'(n) = \min_i (p_i + T'(n-i))$ valable pour tout entier $n$
@no $T'(n) = \max(p_n, T'(n-1))$
@x
Premier choix : la longueur $i$ du premier morceau ; le reste est découpé au mieux.

@@ ch=decoupe lv=2
Pourquoi a-t-on le droit de découper le reste « au mieux » dans la récurrence ?
@ok Sous-structure optimale : sinon on améliorerait la découpe du reste et donc la solution totale
@no Parce que les prix sont croissants
@no Parce que le glouton est optimal
@no Ce n’est pas justifié
@x
Argument d’échange classique.

@@ ch=decoupe lv=2
Quelle est la complexité de l’algorithme naïf de découpe ?
@ok $\Theta(2^n)$
@no $\Theta(n^2)$
@no $\Theta(n)$
@no $\Theta(n!)$
@x
$T(n) = T(n-1) + \dots + T(1) + cn$ donne $T(n) = 2T(n-1) + c$.

@@ ch=decoupe lv=3
Comment obtient-on $T(n) = 2T(n-1) + c$ à partir de $T(n) = T(n-1) + \dots + T(1) + cn$ ?
@ok En soustrayant la récurrence au rang $n - 1$
@no Par le théorème maître
@no En majorant grossièrement chaque terme par $T(n-1)$
@no Directement par la formule de récurrence de Pascal
@x
$T(n) - T(n-1) = T(n-1) + c$.

@@ ch=decoupe lv=2
Quelle minoration simple montre que le naïf de la découpe est exponentiel ?
@ok $T(n) \ge T(n-1) + T(n-2)$, donc $T(n) \ge \varphi^{n-2}$ (Fibonacci)
@no $T(n) \ge n$
@no $T(n) \ge n^2$
@no $T(n) \ge \log n$
@x
$\varphi = (1 + \sqrt 5)/2$ vérifie $\varphi^2 = \varphi + 1$.

@@ ch=decoupe lv=2
Complexité en temps et en mémoire de la découpe par programmation dynamique ?
@ok Temps $\Theta(n^2)$, mémoire $\Theta(n)$
@no Temps $\Theta(n)$, mémoire $\Theta(1)$
@no Un temps en $\Theta(2^n)$ et une mémoire en $\Theta(n)$ seulement
@no Temps $\Theta(n^3)$, mémoire $\Theta(n^2)$
@x
$n$ cases, chacune avec un max sur $O(n)$ valeurs.

@@ ch=decoupe lv=2
Dans quel ordre remplit-on le tableau $T[0..n]$ de la découpe ?
@ok De gauche à droite, car $T[n]$ dépend de tous les $T[k]$ avec $k < n$
@no De la droite vers la gauche, systématiquement dans le sens inverse
@no Par diagonales
@no Au hasard
@x
On ne peut pas réduire la mémoire en dessous de $\Theta(n)$.

@@ ch=decoupe lv=2
Les quatre questions de la modélisation d’un problème d’optimisation sont…
@ok forme d’une solution, admissibilité, valeur, optimalité
@no entrée, sortie, langage utilisé, puis le compilateur choisi
@no temps, mémoire, pile, tas
@no cas de base, puis récurrence, puis tableau, et enfin boucle
@x
Pour la découpe : liste de longueurs, somme = $n$, somme des prix, maximum.

@@ ch=decoupe lv=2
Comment reconstruire une découpe optimale ?
@ok Mémoriser pour chaque $k$ le premier morceau qui réalise le max, puis le suivre depuis $n$
@no Relancer l’algorithme naïf
@no Prendre le morceau le plus rentable
@no Lire $T[n]$
@x
`tant que k > 0 : afficher c[k] ; k ← k - c[k]`.

@@ ch=decoupe lv=2
Prendre toujours le morceau de meilleur prix par carré (glouton) garantit l’optimum de la découpe.
@faux
@x
Seule la programmation dynamique garantit l’optimum en général.

@@ ch=souschaine lv=1
Quelle est la différence entre sous-chaîne et sous-séquence ?
@ok Une sous-chaîne est contiguë ; une sous-séquence peut avoir des trous
@no Aucune
@no Une sous-séquence est toujours contiguë, alors qu’une sous-chaîne ne l’est pas
@no Une sous-chaîne est toujours strictement plus longue qu’une sous-séquence
@x
`ABCA` est une sous-séquence de `ABBCA` mais pas une sous-chaîne.

@@ ch=souschaine lv=1
Quelle est la longueur de la plus longue sous-chaîne commune à ABBCA et ABCA ?
@num 3
@x
`BCA`.

@@ ch=souschaine lv=2
Que représente $\ell_{i,j}$ dans le TD 3 ?
@ok La longueur du plus long préfixe commun à $x[i..n]$ et $y[j..m]$
@no La longueur de la plus longue sous-chaîne strictement commune
@no Le nombre de lettres égales en position $i$ et $j$
@no La distance d’édition
@x
La réponse est $\ell = \max_{i,j} \ell_{i,j}$.

@@ ch=souschaine lv=2
Quelle est la récurrence sur $\ell_{i,j}$ quand $x_i = y_j$ ?
@ok $\ell_{i,j} = 1 + \ell_{i+1, j+1}$
@no $\ell_{i,j} = \max(\ell_{i+1,j}, \ell_{i,j+1})$
@no $\ell_{i,j} = 0$
@no $\ell_{i,j} = \ell_{i+1, j+1}$ dans tous les cas de figure
@x
Si $x_i \neq y_j$ ou si un suffixe est vide : 0.

@@ ch=souschaine lv=2
Pour $x$ = ABBCA et $y$ = ABCA, que vaut $\ell_{1,1}$ ?
@num 2
@x
A = A, B = B, puis B ≠ C.

@@ ch=souschaine lv=2
Quelle est la particularité de la récurrence de la sous-chaîne commune par rapport aux TD 1 et 2 ?
@ok Il n’y a pas de choix (ni min ni max) : un seul appel récursif
@no Elle a trois appels
@no Elle ne comporte tout simplement aucun cas de base d’arrêt défini
@no Elle reste exponentielle même avec de la mémoïsation entièrement complète
@x
Le max n’apparaît que dans la formule $\ell = \max \ell_{i,j}$.

@@ ch=souschaine lv=2
Quelle est la complexité du calcul naïf de $\ell$ (chaque $\ell_{i,j}$ par récurrence) ?
@ok $O(nm \min(n, m))$
@no $O(3^n)$
@no $O(nm)$
@no $O(n + m)$
@x
Pas exponentiel, mais redondant.

@@ ch=souschaine lv=2
De quelle case dépend $\ell_{i,j}$ ?
@ok Seulement de $\ell_{i+1, j+1}$ (diagonale en bas à droite)
@no À partir de $\ell_{i+1, j}$ et de $\ell_{i, j+1}$ réunis ensemble
@no De toute la ligne suivante
@no D’aucune
@x
On remplit les lignes de bas en haut ; l’ordre des colonnes est libre.

@@ ch=souschaine lv=2
Complexité en temps de l’algorithme itératif de la plus longue sous-chaîne commune ?
@ok $O(nm)$
@no $O(n^2 m^2)$
@no $O(2^{n+m})$
@no $O(n + m)$
@x
Une case en $O(1)$, $nm$ cases, et le max se calcule au passage.

@@ ch=souschaine lv=2
Quelle mémoire suffit pour la plus longue sous-chaîne commune, avec reconstruction ?
@ok $O(m)$ : une ligne et la position du meilleur
@no $O(nm)$ obligatoirement
@no $O(1)$
@no $O(n^2)$
@x
On parcourt la ligne de gauche à droite ; la sous-chaîne est $x[i_{max}..i_{max} + M - 1]$.

@@ ch=souschaine lv=3
Quelle est la longueur de la plus longue sous-séquence commune (LCS) à ABBCA et ABCA ?
@num 4
@x
`ABCA` (on saute un B de $x$). Récurrence avec un max : $c = 1 + c(i+1,j+1)$ si égalité, sinon $\max(c(i+1,j), c(i,j+1))$.

@@ ch=glouton lv=1
Qu’est-ce qu’un algorithme glouton ?
@ok Un algorithme qui construit la solution pas à pas en faisant à chaque étape le choix localement le meilleur, sans revenir en arrière
@no Un algorithme qui essaie toutes les solutions
@no Un algorithme récursif avec mémoire
@no Un algorithme qui consomme beaucoup de mémoire
@x
Son optimalité doit être prouvée.

@@ ch=glouton lv=2
Quelles propriétés permettent de prouver l’optimalité d’un glouton ?
@ok La sous-structure optimale (propriété du problème)
@ok Le choix glouton : une solution optimale commence par le choix glouton (propriété de l’algorithme)
@no Le chevauchement des sous-problèmes
@no La linéarité
@x
La preuve se fait par récurrence sur la taille de la solution.

@@ ch=glouton lv=2
Pour maximiser le nombre d’évènements compatibles, quel critère glouton est optimal ?
@ok Choisir l’évènement qui finit le plus tôt
@no Choisir l’évènement qui commence le plus tôt
@no Choisir l’évènement le plus court
@no Choisir l’évènement le plus long
@x
Preuve par déformation d’une solution optimale.

@@ ch=glouton lv=2
Complexité du glouton de sélection d’évènements ?
@ok $\Theta(n \log n)$ (tri) puis $\Theta(n)$
@no $\Theta(n^2)$
@no $\Theta(2^n)$
@no $\Theta(n)$ seulement, sans aucune étape de tri préalable
@x
Le tri par date de fin domine.

@@ ch=glouton lv=3
Dans la preuve par déformation, pourquoi peut-on remplacer $j_{l+1}$ par $i_{l+1}$ ?
@ok Le glouton choisit l’évènement compatible qui finit le plus tôt, donc $f_{i_{l+1}} \le f_{j_{l+1}} \le d_{j_{l+2}}$
@no Parce que $i_{l+1}$ commence plus tard
@no Parce que les évènements sont disjoints
@no Parce que $j_{l+1}$ est plus court
@x
La solution reste valide et garde le même nombre d’évènements.

@@ ch=glouton lv=1
Avec les pièces {1, 5, 10, 20, 50}, combien de pièces le glouton rend-il pour 89 ?
@num 8
@x
50 + 20 + 10 + 5 + 1 + 1 + 1 + 1.

@@ ch=glouton lv=2
Avec les pièces {1, 4, 6}, combien de pièces le glouton rend-il pour 8, et quel est l’optimum ?
@ok 3 pièces (6 + 1 + 1) contre 2 pièces (4 + 4)
@no exactement 2 pièces au total, ce qui est bien optimal
@no 4 pièces contre 3
@no 8 pièces contre 2
@x
La propriété du choix glouton n’est pas vérifiée pour ce système.

@@ ch=glouton lv=2
Dans une solution optimale avec {1, 5, 10, 20, 50}, combien de pièces de 1 au maximum ?
@num 4
@x
Cinq pièces de 1 se remplaceraient par une pièce de 5.

@@ ch=glouton lv=2
Sur quel type de graphe Dijkstra calcule-t-il correctement les plus courts chemins ?
@ok Orienté pondéré à poids positifs ou nuls
@no Avec des poids arbitraires tout à fait quelconques
@no Non pondéré uniquement
@no Seulement sur les arbres
@x
Avec des poids négatifs, il faut Bellman-Ford.

@@ ch=glouton lv=2
Quel est le choix glouton de Dijkstra ?
@ok Extraire le sommet non traité de distance provisoire minimale
@no Le sommet ayant de loin le plus grand degré dans tout le graphe
@no Le sommet géographiquement le plus proche du tout dernier traité
@no L’arc de poids minimal
@x
Puis on relâche ses arcs sortants.

@@ ch=glouton lv=2
Que fait l’étape de relâchement de Dijkstra ?
@ok Si $d[v] > d[u] + w(u, v)$, met à jour $d[v]$ et le prédécesseur $p[v] = u$
@no Supprime définitivement l’arc orienté $(u, v)$ du graphe considéré tout entier
@no Remet aussitôt la valeur $d[v]$ à l’infini pour tous les sommets voisins
@no Ajoute $v$ à $E$
@x
$p$ permet de reconstruire les chemins.

@@ ch=glouton lv=2
Quelle est la complexité de Dijkstra avec un simple tableau ?
@ok $O(|V|^2)$
@no $O(|V| \log |V|)$
@no $O(|A|)$
@no $O(2^{|V|})$
@x
$|V|$ extractions du minimum en $O(|V|)$ ; avec un tas, $O((|V| + |A|) \log |V|)$.

@@ ch=glouton lv=3
Quel est l’invariant de Dijkstra ?
@ok Pour tout sommet $u$ déjà traité ($u \in E$), $d[u] = \delta(s, u)$
@no Tous les $d$ sont infinis
@no La valeur $d[u]$ décroît strictement à chaque tour pour tout sommet $u$ du graphe
@no $E$ contient tous les sommets
@x
Quand $u$ est extrait, $d[u]$ est la longueur minimale d’un chemin sortant de $E$.

@@ ch=glouton lv=2
Graphe : $s \to a$ (4), $s \to b$ (1), $b \to a$ (2), $a \to c$ (1), $b \to c$ (5). Quelle est la distance de $s$ à $c$ ?
@num 4
@x
$s \to b \to a \to c$ : $1 + 2 + 1 = 4$ (contre 6 par $s \to b \to c$ et 5 par $s \to a \to c$).

@@ ch=separation lv=1
Quel est le principe de la séparation et évaluation ?
@ok Évaluer rapidement un majorant d’un ensemble de solutions, l’éliminer s’il ne peut pas battre la solution courante, sinon le séparer
@no Essayer toutes les solutions sans élagage
@no Faire un choix glouton
@no Diviser les données en deux
@x
On divise l’espace des solutions, pas les données.

@@ ch=separation lv=2
Pour un problème de maximisation, quand élague-t-on un nœud ?
@ok Quand son évaluation est inférieure ou égale à la valeur de la solution courante
@ok Quand le sous-ensemble est vide
@no Quand son évaluation est supérieure à la solution courante
@no Jamais
@x
On élague aussi si l’évaluation a donné une solution de valeur égale au majorant.

@@ ch=separation lv=2
Quelle est la complexité de la séparation et évaluation dans le pire cas ?
@ok Aussi élevée que l’énumération exhaustive
@no Polynomiale
@no Un coût purement logarithmique en la taille n
@no Constante
@x
Elle sert pour les problèmes NP-complets : rapide dans les bons cas.

@@ ch=separation lv=2
Sac à dos $W = 20$ kg : objet 1 (120 €, 12 kg) et objet 2 (80 €, 10 kg), quantités illimitées. Quelle est la valeur optimale ?
@num 160
@x
Deux objets 2 ; le glouton par ratio prend l’objet 1 et s’arrête à 120 €.

@@ ch=separation lv=2
Quelle fonction d’évaluation utilise-t-on pour le sac à dos ?
@ok Valeur partielle + capacité restante × meilleur ratio parmi les objets non fixés (objet fractionné)
@no La valeur partielle seule
@no Le nombre d’objets restants
@no La masse totale
@x
Ce n’est pas une vraie solution, mais un majorant de toutes les solutions du sous-arbre.

@@ ch=separation lv=2
Pourquoi trie-t-on les objets du sac à dos par ratio $v_i / w_i$ décroissant ?
@ok Pour fixer d’abord les objets les plus rentables et obtenir des majorants plus serrés
@no Pour que le glouton soit optimal
@no Parce que c’est strictement et absolument obligatoire pour toute forme de récursivité correcte
@no Pour réduire la mémoire
@x
Une meilleure évaluation permet d’élaguer davantage.

@@ ch=separation lv=2 ctx=ex-sac-130
Sac à dos de l’exemple ($W = 130$) : quelle est la valeur optimale ?
@num 14
@x
Deux objets 1 et un objet 3 : 126 kg, valeur $8 + 6 = 14$.

@@ ch=separation lv=2
Une évaluation de 14,25 dans un sac à dos à valeurs entières garantit au mieux…
@num 14
@x
Attention aux arrondis : on peut élaguer si la solution courante vaut déjà 14.

@@ ch=separation lv=2
Qu’est-ce qu’un kD-tree ?
@ok Une partition hiérarchique de l’espace en cellules par bissections successives suivant les axes
@no Un arbre binaire de recherche sur des entiers
@no Un tas de priorité
@no Un graphe complet
@x
Nœud = cellule, feuille = cellule élémentaire, embranchement = coupe.

@@ ch=separation lv=2
Dans la recherche du plus proche voisin par kD-tree, quand explore-t-on la cellule sœur ?
@ok Seulement si la distance de $p$ à cette cellule est inférieure à la meilleure distance courante
@no Toujours
@no Jamais
@no Si elle contient plus de points
@x
La distance à la cellule est un minorant de la distance à ses points.

@@ ch=separation lv=2
Dans quel cas le kD-tree est-il rentable ?
@ok Quand on cherche le plus proche voisin de nombreux points (la construction est longue)
@no Pour une seule requête
@no Quand il y a très peu de points
@no Jamais
@x
Descente en $O(\log n)$, remontée en $O(\log n)$ en général, $O(n)$ au pire.

@@ ch=separation lv=2
Quel parcours de l’arbre garantit une mémoire faible ?
@ok Le parcours en profondeur
@no Le parcours en largeur d’abord (BFS)
@no Le meilleur d’abord
@no Le parcours purement aléatoire du graphe
@x
La largeur explose en temps et en mémoire ; le meilleur d’abord risque l’explosion mémoire.

@@ ch=separation lv=3
Comment obtenir une solution approchée avec erreur relative garantie inférieure à $\alpha$ ?
@ok Élaguer dès que l’évaluation $e < (1 + \alpha)\,v$, où $v$ est la solution courante
@no Arrêter brutalement tout le calcul en cours après un délai fixe de $\alpha$ secondes écoulées
@no Prendre le glouton
@no Arrondir les poids
@x
On sacrifie l’optimalité exacte pour gagner du temps.
