## Pourquoi ce problème ?

Repérer un passage copié entre deux textes (détection de plagiat), un motif commun entre deux séquences d’ADN, ou le plus long morceau identique entre deux fichiers : on cherche la **plus longue sous-chaîne commune**. Ce TD est un cas de programmation dynamique **sans choix** dans la récurrence, ce qui en fait un bon exercice pour bien comprendre les dépendances entre cases.

## Le problème

> [!enonce] Énoncé du TD 3
> Soient deux chaînes $x = x_1 \dots x_n$ et $y = y_1 \dots y_m$. On cherche la longueur $\ell$ de la plus longue **sous-chaîne** (suite de lettres consécutives) commune à $x$ et $y$. On note $x[i..k]$ le morceau de $x$ allant de la lettre $i$ à la lettre $k$, et $\ell_{i,j}$ la longueur du plus long **préfixe commun** à $x[i..n]$ et $y[j..m]$.

Deux chaînes $x = x_1 \dots x_n$ et $y = y_1 \dots y_m$ : trouver la longueur $\ell$ de la **plus longue sous-chaîne commune**, c’est-à-dire le plus long morceau de **lettres consécutives** présent dans les deux.

> [!def] Sous-chaîne ou sous-séquence
> - **sous-chaîne** (facteur) : morceau **contigu**, sans trou ;
> - **sous-séquence** : on efface des lettres n’importe où, l’ordre est conservé mais les lettres peuvent être éloignées.

> [!ex] $x$ = `ABBCA`, $y$ = `ABCA`
> `ABCA` est une sous-séquence commune (on efface un B de $x$) mais pas une sous-chaîne de $x$. `BCA` est une sous-chaîne de $x$ (positions 3 à 5) et de $y$ (2 à 4) : c’est la plus longue, $\ell = 3$.

```grid
%% La sous-chaîne commune BCA (en bleu) : elle est contiguë dans les deux mots
side: x y
A B B C A
· A B C A
hl: 0,2 0,3 0,4 1,2 1,3 1,4
```

(Le mot $y$ est décalé d’une case pour aligner les deux occurrences de `BCA`.)

## Les sous-problèmes : le plus long préfixe commun

Toute sous-chaîne commune commence en une position $i$ de $x$ et $j$ de $y$ : c’est un **début commun** des suffixes $x[i..n]$ et $y[j..m]$.

> [!def] $\ell_{i,j}$
> Longueur du plus long **préfixe commun** à $x[i..n]$ et $y[j..m]$ : en partant de $i$ dans $x$ et $j$ dans $y$, combien de lettres identiques lit-on avant la première différence ?

$\ell_{1,1} = 2$ (`ABBCA` / `ABCA` : A, B, puis B ≠ C) ; $\ell_{2,1} = 0$ ; $\ell_{3,2} = 3$ (`BCA` / `BCA`).

## Q1 — Les deux formules

> [!enonce] Question 1
> Donner une formule reliant $\ell$ et les $\ell_{i,j}$, et une formule de récurrence sur les $\ell_{i,j}$.

> [!thm] Relier $\ell$ aux $\ell_{i,j}$
> $$
> \ell = \max_{1 \le i \le n,\ 1 \le j \le m} \ell_{i,j}
> $$
> Une plus longue sous-chaîne commune commence en un certain $(i, j)$, donc $\ell \le \max \ell_{i,j}$ ; et chaque préfixe commun est une sous-chaîne commune, donc $\ell \ge \ell_{i,j}$.

> [!thm] Récurrence
> $$
> \ell_{i,j} = \begin{cases} 0 & \text{si } i > n \text{ ou } j > m \\ 0 & \text{si } x_i \neq y_j \\ 1 + \ell_{i+1, j+1} & \text{si } x_i = y_j \end{cases}
> $$

Contrairement aux TD 1 et 2, **il n’y a pas de choix** : ni min ni max dans la récurrence, un seul appel. Le max n’apparaît que dans la première formule.

Vérification : $\ell_{3,2} = 1 + \ell_{4,3} = 2 + \ell_{5,4} = 3 + \ell_{6,5} = 3$.

## Q2 — Naïf

> [!enonce] Question 2
> Écrire l’algorithme récursif naïf.

```text
fonction L_naif(i, j) :                         // plus long préfixe commun à x[i..n] et y[j..m]
    si i > n ou j > m : renvoyer 0             // un suffixe est vide
    si x_i ≠ y_j :      renvoyer 0             // la première lettre diffère
    renvoyer 1 + L_naif(i+1, j+1)              // on avance des deux côtés

fonction PlusLongueSousChaine_naif() :
    meilleur ← 0
    pour i de 1 à n :
        pour j de 1 à m :
            meilleur ← max(meilleur, L_naif(i, j))
    renvoyer meilleur
```

Calculer chaque $\ell_{i,j}$ par la récurrence (une chaîne d’au plus $\min(n, m) + 1$ appels), puis prendre le max sur les $nm$ couples : $O(nm \min(n, m))$, soit $\Theta(n^3)$ pour $n = m$ dans le pire cas (chaînes identiques). **Pas exponentiel, mais redondant** : $\ell_{i+1,j+1}$ est recalculé pour chaque $(i, j)$ en amont sur la diagonale.

## Q3 — Dépendances

> [!enonce] Question 3
> Dessiner le graphe des dépendances.

$\ell_{i,j}$ ne dépend que de $\ell_{i+1, j+1}$, sa voisine en **diagonale** en bas à droite (voir le chemin vert 3 → 2 → 1 dans le tableau plus bas). Les diagonales sont indépendantes les unes des autres. Ordre : lignes **de bas en haut** ; dans une ligne, l’ordre des colonnes est indifférent.

## Q4–Q5 — Mémoïsation et itératif

> [!enonce] Questions 4 et 5
> **Q4.** Écrire l’algorithme récursif avec mémoïsation.
>
> **Q5.** Écrire l’algorithme itératif.

**Q4 — avec mémoïsation** :

```text
L ← tableau (n+1) × (m+1) rempli de −1                // −1 = pas encore calculé

fonction L_rec(i, j) :
    si i > n ou j > m : renvoyer 0
    si L[i, j] = −1 :
        si x_i = y_j : L[i, j] ← 1 + L_rec(i+1, j+1)
        sinon :        L[i, j] ← 0
    renvoyer L[i, j]

fonction PlusLongueSousChaine_rec() :
    meilleur ← 0
    pour i de 1 à n :
        pour j de 1 à m :
            meilleur ← max(meilleur, L_rec(i, j))
    renvoyer meilleur
```

Chaque case est calculée une seule fois : $O(nm)$ en temps et en mémoire.

**Q5 — itératif** : tableau $(n+1) \times (m+1)$ ; la ligne $n + 1$ et la colonne $m + 1$ (suffixes vides) valent 0 : on les obtient gratuitement en initialisant tout à 0.

```text
L ← tableau (n+1) × (m+1) rempli de 0
meilleur ← 0
pour i de n à 1 :
    pour j de m à 1 :
        si x_i = y_j : L[i, j] ← 1 + L[i+1, j+1]
        meilleur ← max(meilleur, L[i, j])
renvoyer meilleur
```

**Temps $O(nm)$, mémoire $O(nm)$.**

> [!ex] Le tableau pour `ABBCA` / `ABCA`

```grid
%% L[i, j] : longueur du plus long préfixe commun en partant de xᵢ et yⱼ ; les flèches implicites vont en diagonale vers le bas à droite
head: A B C A
side: A B B C A
2 0 0 1
0 1 0 0
0 3 0 0
0 0 2 0
1 0 0 1
ok: 2,1 3,2 4,3
```

> Maximum 3 en $(3, 2)$ : la diagonale 3 → 2 → 1 lit `BCA`.

## Q6 — Reconstruction

> [!enonce] Question 6
> Reconstruire une solution optimale (la sous-chaîne elle-même, pas seulement sa longueur).

Retenir la position $(i_{max}, j_{max})$ du maximum $M$ : la sous-chaîne est $x[i_{max} .. i_{max} + M - 1]$. Coût total $O(nm)$.

```text
fonction SousChaineOptimale() :
    L ← tableau (n+1) × (m+1) rempli de 0
    meilleur ← 0 ; imax ← 1
    pour i de n à 1 :
        pour j de m à 1 :
            si x_i = y_j : L[i, j] ← 1 + L[i+1, j+1]
            si L[i, j] > meilleur :
                meilleur ← L[i, j] ; imax ← i          // on note où commence le record
    renvoyer x[imax .. imax + meilleur − 1]
```

Sur `ABBCA` / `ABCA` : meilleur = 3 en $i_{max} = 3$, d’où $x[3..5]$ = `BCA`.

## Optimisation de la mémoire

Chaque ligne ne dépend que de la ligne du dessous (décalée d’une case) : une **seule ligne** de taille $m + 1$ suffit, parcourue **de gauche à droite** (on lit `ligne[j+1]` avant qu’il soit écrasé pour la ligne courante). On mémorise au passage le meilleur et sa position $i$. **Temps $O(nm)$, mémoire $O(m)$**, et la reconstruction reste possible.

```text
ligne ← tableau de taille m+1 rempli de 0             // ligne n+1 : x vide
meilleur ← 0 ; imax ← 1
pour i de n à 1 :
    pour j de 1 à m :                                  // de gauche à droite !
        si x_i = y_j : ligne[j] ← 1 + ligne[j+1]       // ligne[j+1] vaut encore L[i+1, j+1]
        sinon :        ligne[j] ← 0
        si ligne[j] > meilleur : meilleur ← ligne[j] ; imax ← i
renvoyer x[imax .. imax + meilleur − 1]
```

> [!tip] Variante classique : la plus longue sous-séquence commune (LCS)
> $c(i, j) = 0$ si un suffixe est vide ; $1 + c(i+1, j+1)$ si $x_i = y_j$ ; sinon $\max(c(i+1, j), c(i, j+1))$. Là, il y a un **choix** (max), et la réponse est directement $c(1, 1)$. Pour `ABBCA` / `ABCA` : 4 (`ABCA`).

> [!exam] À retenir
> - Sous-chaîne = contiguë ; sous-séquence = avec trous.
> - $\ell = \max \ell_{i,j}$ ; $\ell_{i,j} = 1 + \ell_{i+1,j+1}$ si $x_i = y_j$, 0 sinon.
> - Naïf $O(nm\min(n,m))$, dynamique $O(nm)$, mémoire $O(m)$ avec une ligne.
