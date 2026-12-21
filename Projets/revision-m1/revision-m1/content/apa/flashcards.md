@@ ch=recursivite
Propriétés d’un algorithme
@back
Complétude · correction · terminaison · déterminisme · complexité · robustesse.

@@ ch=recursivite
Exponentiation rapide
@back
Bits de n du poids fort au faible : carré à chaque bit, × x si bit = 1. x¹⁵ : 6 multiplications (14 en naïf) ; x²³ : 7.

@@ ch=recursivite
Formes de récursivité
@back
Simple (n!) · multiple (Pascal, Fibonacci) · mutuelle (pair/impair) · imbriquée (Ackermann).

@@ ch=recursivite
Théorème maître
@back
$T(n) = aT(n/b) + O(n^p)$, $\alpha = \log_b a$ : p < α → $n^\alpha$ ; p = α → $n^\alpha \log n$ ; p > α → $n^p$.

@@ ch=recursivite
Tri rapide / tri fusion
@back
Rapide : travail dans la division (pivot), O(n log n) en moyenne, O(n²) au pire. Fusion : travail dans la combinaison, toujours O(n log n), mémoire O(n).

@@ ch=recursivite
Strassen
@back
7 produits de blocs au lieu de 8 : $T(n) = 7T(n/2) + O(n^2) = O(n^{\log_2 7}) \approx O(n^{2,81})$.

@@ ch=dynamique
Quand la programmation dynamique ?
@back
**Sous-structure optimale** (récurrence) + **chevauchement** des sous-problèmes (le naïf recalcule).

@@ ch=dynamique
La démarche
@back
Sous-problèmes → récurrence (+ cas de base) → naïf → mémoïsation (tableau à −1) → itératif (ordre inverse des dépendances) → mémoire → reconstruction.

@@ ch=dynamique
Coût d’une programmation dynamique
@back
Temps = nombre de cases × coût par case. Mémoire = cases conservées.

@@ ch=dynamique
Combinaisons
@back
Naïf $\Theta(C_n^p)$ · mémo/itératif $\Theta(np)$ temps et mémoire · une ligne parcourue de droite à gauche : mémoire $\Theta(p)$.

@@ ch=dynamique
Chaînes de matrices
@back
$m(i,j) = \min_{i \le k < j} m(i,k) + m(k+1,j) + d_i d_{k+1} d_{j+1}$, $m(i,i) = 0$. $\Theta(n^3)$ temps, $\Theta(n^2)$ mémoire. Parenthésages : Catalan.

@@ ch=dynamique
Exemple de chaîne de matrices
@back
100×1, 1×50, 50×20, 20×1 : optimum $M_1((M_2M_3)M_4)$ = 1120 ; pire $((M_1M_2)M_3)M_4$ = 107 000.

@@ ch=edition
Distance d’édition : récurrence
@back
$T'(i,j) = \min(S(a_i,b_j) + T'(i+1,j+1),\ D(a_i) + T'(i+1,j),\ I(b_j) + T'(i,j+1))$ ; A vide : tout insérer ; B vide : tout effacer.

@@ ch=edition
Distance d’édition : complexités
@back
Naïf $\Omega(3^{\min(n,m)})$ · mémo et itératif $\Theta(nm)$ · une ligne : mémoire $\Theta(m)$. CHAT → CHIOT = 2.

@@ ch=edition
Distance d’édition : ordre de remplissage
@back
(i, j) dépend de droite, dessous, diagonale → lignes de bas en haut, de droite à gauche. Reconstruction : suivre le terme du minimum depuis (1, 1).

@@ ch=decoupe
Découpe de chocolat
@back
$2^{n-1}$ découpes. $T'(n) = \max_i (p_i + T'(n-i))$, $T'(0) = 0$. Naïf $\Theta(2^n)$ ; dynamique $\Theta(n^2)$ / $\Theta(n)$. $T'(7) = 13$.

@@ ch=decoupe
Montrer qu’une complexité est exponentielle
@back
Minorer par une récurrence connue : $T(n) \ge T(n-1) + T(n-2)$ (Fibonacci, $\varphi^n$) ou $T(n) = 2T(n-1) + c$ ($2^n$), $3^{\min}$…

@@ ch=souschaine
Plus longue sous-chaîne commune
@back
$\ell_{i,j}$ = plus long préfixe commun des suffixes ; $1 + \ell_{i+1,j+1}$ si $x_i = y_j$, sinon 0 ; $\ell = \max \ell_{i,j}$. O(nm), mémoire O(m).

@@ ch=souschaine
Sous-chaîne / sous-séquence
@back
Sous-chaîne = contiguë (ABBCA/ABCA : BCA, 3). Sous-séquence = avec trous (ABCA, 4) ; récurrence avec un max.

@@ ch=glouton
Prouver un glouton
@back
**Sous-structure optimale** (problème) + **choix glouton** (algorithme), récurrence sur la taille ; ou **déformation** d’une solution optimale.

@@ ch=glouton
Sélection d’évènements
@back
Trier par **fin croissante**, prendre chaque évènement compatible. Optimal (déformation), Θ(n log n).

@@ ch=glouton
Rendu de monnaie
@back
{1, 5, 10, 20, 50} : glouton optimal (89 → 8 pièces). {1, 4, 6}, m = 8 : glouton 6+1+1, optimum 4+4.

@@ ch=glouton
Dijkstra
@back
Poids ≥ 0. Extraire le min de d sur F, relâcher les arcs. O(|V|²) avec tableau, O((|V|+|A|) log |V|) avec tas. Invariant : d[u] = δ(s,u) sur E.

@@ ch=separation
Séparation et évaluation
@back
Évaluer (majorant rapide) → élaguer si ≤ solution courante → sinon séparer. Pire cas exhaustif ; espace des solutions divisé.

@@ ch=separation
Sac à dos
@back
Tri par $v_i/w_i$ ; majorant = valeur partielle + capacité restante × meilleur ratio restant. Glouton faux : 120 € contre 160 €.

@@ ch=separation
kD-tree
@back
Bissections successives. Descendre vers la cellule de p, remonter en n’explorant la sœur que si elle est plus proche que la meilleure distance.

@@ ch=separation
Stratégies d’exploration
@back
Largeur : explosion · profondeur : mémoire faible · meilleure évaluation : rapide mais mémoire risquée · mixte souvent bon. Approximation : élaguer si $e < (1+\alpha)v$.

@@ ch=tdglouton
Glouton des stations-service
@back
Station atteignable la plus éloignée ; Θ(n) ; preuve : $d_{s_1^{(0)}} \le d_{s_1^g} < d_{s_2^{(0)}}$, même longueur donc optimale. Exemple (20, 35, 50, 70, 85), δ = 40 : [2, 4].

@@ ch=tdglouton
Attribution des skis
@back
Trier et apparier (Θ(n log n)) ; échange : $V(\omega_i) - V(\omega_{i+1}) = 2(r_j - r_{i+1})(s_{\omega_i(i+1)} - s_{i+1}) \ge 0$. « Meilleur couple d’abord » faux : 1625 > 625.
