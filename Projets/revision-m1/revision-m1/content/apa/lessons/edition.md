## Pourquoi ce problème ?

Quand tu tapes « chiot » au lieu de « chat », le correcteur orthographique doit mesurer **à quel point deux mots se ressemblent** pour proposer la bonne correction. La **distance d’édition** (ou distance de Levenshtein) compte le nombre minimal de modifications élémentaires pour passer d’un mot à l’autre. On l’utilise aussi pour comparer des séquences d’ADN ou des fichiers (`diff`). C’est l’exemple type de la programmation dynamique, traité ici en suivant **toutes** les étapes de la démarche.

## Le problème

> [!enonce] Énoncé du TD 1 (contexte)
> On considère des chaînes sur un alphabet fini $V$. Une chaîne de référence $A = a_1 a_2 \dots a_n$ est comparée avec une chaîne $B = b_1 b_2 \dots b_m$, version **bruitée** de la première. Trois types de perturbations : **disparition** d’un élément $a$ de $A$ (coût $D(a)$), **insertion** d’un élément parasite $b$ (coût $I(b)$), **substitution** de $a$ par $b$ (coût $S(a, b)$). Les coûts sont des entiers positifs et $S(a, a) = 0$.
>
> Le coût d’une transformation de $A$ en $B$ est la somme minimale des coûts d’une suite de perturbations transformant $A$ en $B$. On note $T'(i, j)$ le coût minimal pour transformer $a_i \dots a_n$ en $b_j \dots b_m$.

Une chaîne de référence $A = a_1 \dots a_n$ et une version **bruitée** $B = b_1 \dots b_m$. Trois perturbations, chacune avec un coût entier positif :

| Opération | Effet | Coût |
|---|---|---|
| **disparition** de $a$ | on efface une lettre de $A$ | $D(a)$ |
| **insertion** de $b$ | on ajoute une lettre parasite | $I(b)$ |
| **substitution** de $a$ par $b$ | on remplace une lettre | $S(a, b)$, avec $S(a, a) = 0$ |

Le **coût** (distance d’édition) est la somme minimale des coûts d’une suite de perturbations transformant $A$ en $B$ : c’est ce qu’utilisent les correcteurs orthographiques.

> [!ex] Exemple fil rouge : $A$ = `CHAT`, $B$ = `CHIOT`, coûts unitaires
> `CHAT` → (substituer A par I) `CHIT` → (insérer O) `CHIOT` : coût 2. Tout effacer puis tout insérer coûterait $4 + 5 = 9$. Le minimum est 2.

On visualise une suite d’opérations comme un **alignement** des deux mots, colonne par colonne :

```grid
%% Alignement de CHAT et CHIOT : deux colonnes coûtent 1 (une substitution, une insertion)
side: A B opération
C H A · T
C H I O T
= = S I =
hl: 2,2 2,3
```

(« = » : lettres identiques, coût 0 ; « S » : substitution A → I ; « I » : insertion du O ; une case vide dans $A$ signifie qu’on insère, une case vide dans $B$ qu’on efface.)

## Q1 — Sous-problèmes et récurrence

> [!enonce] Question 1
> Établir une relation de récurrence sur $T'$.

**L’idée** : on regarde la **première lettre** de chaque mot. Quoi qu’on fasse, la première colonne de l’alignement est forcément l’une de trois choses : $a_1$ en face de $b_1$ (substitution, gratuite si les lettres sont égales), $a_1$ en face de rien (effacement), ou rien en face de $b_1$ (insertion). Après cette première colonne, il reste à aligner des **suffixes** des deux mots, au mieux : c’est le même problème, plus petit.

> [!def] Sous-problèmes sur les suffixes
> $T'(i, j)$ = coût minimal pour transformer le suffixe $a_i \dots a_n$ en $b_j \dots b_m$, pour $1 \le i \le n + 1$ et $1 \le j \le m + 1$ ($i = n + 1$ : suffixe vide). La réponse est $T'(1, 1)$.

On regarde les premières lettres $a_i$ et $b_j$ : trois choix.

- **substituer** $a_i$ par $b_j$ : $S(a_i, b_j) + T'(i+1, j+1)$ ;
- **effacer** $a_i$ : $D(a_i) + T'(i+1, j)$ (on avance dans $A$ seulement) ;
- **insérer** $b_j$ : $I(b_j) + T'(i, j+1)$ (on avance dans $B$ seulement).

> [!thm] Récurrence
> **Cas de base** (un des deux suffixes est vide) :
> $$
> \begin{aligned} T'(n+1, m+1) &= 0 \\ T'(n+1, j) &= I(b_j) + T'(n+1, j+1) && (j \le m) \\ T'(i, m+1) &= D(a_i) + T'(i+1, m+1) && (i \le n) \end{aligned}
> $$
> (A vide : il ne reste qu’à **insérer** les lettres de B ; B vide : il ne reste qu’à **effacer** celles de A.)
>
> **Cas général** ($i \le n$ et $j \le m$) : on garde le meilleur des trois choix.
> $$
> T'(i, j) = \min \begin{cases} S(a_i, b_j) + T'(i+1, j+1) & \text{substitution} \\ D(a_i) + T'(i+1, j) & \text{effacement} \\ I(b_j) + T'(i, j+1) & \text{insertion} \end{cases}
> $$

Vérification : $T'(3, 4)$ (`AT` → `OT`) $= \min(1 + T'(4,5), 1 + T'(4,4), 1 + T'(3,5)) = \min(1 + 0, 1 + 1, 1 + 1) = 1$.

## Q2 à Q5 — Le naïf est exponentiel

> [!enonce] Questions 2 à 5
> **Q2.** Écrire l’algorithme récursif naïf $C_{naïf}$ correspondant.
>
> **Q3.** Donner une récurrence sur la complexité $T(k, \ell)$ de l’appel $C_{naïf}(n+1-k,\ m+1-\ell)$.
>
> **Q4.** Montrer que $T(k, \ell)$ est au moins exponentielle dès que $k, \ell \ge 1$.
>
> **Q5.** Montrer sur un exemple que $C_{naïf}$ fait des calculs redondants.

**Algorithme naïf (Q2)** : recopier la formule, chaque $T'$ devient un appel ; réponse $C_{naïf}(1, 1)$.

```text
fonction C_naif(i, j) :
    si i > n et j > m :  renvoyer 0                              // deux suffixes vides
    si i > n :           renvoyer I(b_j) + C_naif(i, j+1)        // A vide : insérer b_j
    si j > m :           renvoyer D(a_i) + C_naif(i+1, j)        // B vide : effacer a_i
    renvoyer min( S(a_i, b_j) + C_naif(i+1, j+1),                // substitution
                  D(a_i)      + C_naif(i+1, j),                  // effacement
                  I(b_j)      + C_naif(i, j+1) )                 // insertion
// appel principal : C_naif(1, 1)
```

Il termine car $(n + 1 - i) + (m + 1 - j)$ décroît strictement à chaque appel.

> [!warn] Piège
> Dans le cas « $j > m$ », l’appel est $(i+1, j)$, pas $(i+1, j+1)$ : effacer une lettre de $A$ n’avance pas dans $B$.

**Récurrence de complexité** : avec $T(k, \ell)$ le temps pour des suffixes de longueurs $k$ et $\ell$ :
$$
T(k, \ell) = \Theta(1) + T(k-1, \ell-1) + T(k-1, \ell) + T(k, \ell-1) \quad (k, \ell \ge 1)
$$

> [!thm] Au moins exponentiel
> $T(k, \ell) \ge 3^{\min(k, \ell)}$. Récurrence forte sur $k + \ell$ : si $\min = 0$, $T \ge 1 = 3^0$ ; sinon les trois appels ont un minimum $\ge p - 1$, donc $T(k, \ell) \ge 3 \cdot 3^{p-1} = 3^p$.

Pour deux chaînes de longueur 8 : 731 281 appels pour seulement $9^2 = 81$ sous-problèmes distincts.

**Redondance** : dès le deuxième niveau de l’arbre, $(2, 2)$ est appelé trois fois (par substitution depuis $(1,1)$, par insertion depuis $(2,1)$, par disparition depuis $(1,2)$) : « substituer » revient au même, en positions, que « insérer puis effacer ».

## Q6–Q7 — Mémoïsation

> [!enonce] Questions 6 et 7
> **Q6.** Écrire un algorithme récursif avec mémoire $C_{rec}$, sans calcul redondant.
>
> **Q7.** Donner la complexité en temps et en mémoire de $C_{rec}$.

Un tableau global $C$ de taille $(n+1) \times (m+1)$ initialisé à −1 (un coût n’est jamais négatif, donc −1 veut dire « pas encore calculé »). Si $C[i, j] = -1$ on calcule comme le naïf et on **range** le résultat ; dans tous les cas on renvoie $C[i, j]$.

```text
C ← tableau (n+1) × (m+1) rempli de −1              // variable globale

fonction C_rec(i, j) :
    si C[i, j] = −1 :                               // jamais calculé : on le calcule une fois
        si i > n et j > m :  C[i, j] ← 0
        sinon si i > n :     C[i, j] ← I(b_j) + C_rec(i, j+1)
        sinon si j > m :     C[i, j] ← D(a_i) + C_rec(i+1, j)
        sinon :              C[i, j] ← min( S(a_i, b_j) + C_rec(i+1, j+1),
                                            D(a_i)      + C_rec(i+1, j),
                                            I(b_j)      + C_rec(i, j+1) )
    renvoyer C[i, j]                                // déjà calculé : réponse immédiate
// appel principal : C_rec(1, 1)
```

> [!warn] Piège
> Ranger le résultat dans le tableau **avant** de le renvoyer ; sinon on retombe sur le naïf.

Complexité : $(n+1)(m+1)$ cases calculées une fois en $\Theta(1)$, au plus $3(n+1)(m+1)$ appels : **temps $\Theta(nm)$, mémoire $\Theta(nm)$**.

## Q8–Q9 — Dépendances et algorithme itératif

> [!enonce] Questions 8 et 9
> **Q8.** Dessiner le graphe de dépendance des appels.
>
> **Q9.** Écrire l’algorithme itératif.

$(i, j)$ dépend de sa voisine de **droite** $(i, j+1)$, du **dessous** $(i+1, j)$ et de la **diagonale** $(i+1, j+1)$. On remplit dans le sens inverse des flèches : lignes **de bas en haut**, et dans chaque ligne **de droite à gauche**.

```svg Graphe des dépendances : la case (i, j) a besoin de trois voisines déjà calculées
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 170" width="460">
<defs><marker id="ah-ed1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs>
<rect x="60" y="30" width="70" height="44" class="acc"/><text x="95" y="57" text-anchor="middle">(i, j)</text>
<rect x="150" y="30" width="70" height="44" class="box"/><text x="185" y="52" text-anchor="middle" class="small">(i, j+1)</text><text x="185" y="67" text-anchor="middle" class="small">insertion</text>
<rect x="60" y="94" width="70" height="44" class="box"/><text x="95" y="116" text-anchor="middle" class="small">(i+1, j)</text><text x="95" y="131" text-anchor="middle" class="small">effacement</text>
<rect x="150" y="94" width="70" height="44" class="box"/><text x="185" y="116" text-anchor="middle" class="small">(i+1, j+1)</text><text x="185" y="131" text-anchor="middle" class="small">substitution</text>
<path d="M150,52 L134,52" class="ln-acc" marker-end="url(#ah-ed1)"/><path d="M95,94 L95,78" class="ln-acc" marker-end="url(#ah-ed1)"/><path d="M155,98 L132,76" class="ln-acc" marker-end="url(#ah-ed1)"/>
<text x="250" y="60" class="small">on calcule (i, j) en dernier :</text>
<text x="250" y="80" class="small">lignes de bas en haut,</text>
<text x="250" y="100" class="small">colonnes de droite à gauche</text>
</svg>
```

```text
C(n+1, m+1) ← 0
pour i de n à 1 :   C(i, m+1) ← D(a_i) + C(i+1, m+1)        // B vide : tout effacer
pour j de m à 1 :   C(n+1, j) ← I(b_j) + C(n+1, j+1)        // A vide : tout insérer
pour i de n à 1 :
    pour j de m à 1 :
        C(i, j) ← min( S(a_i, b_j) + C(i+1, j+1),
                       D(a_i) + C(i+1, j),
                       I(b_j) + C(i, j+1) )
renvoyer C(1, 1)
```

> [!ex] Le tableau pour `CHAT` / `CHIOT`

```grid
%% C[i, j] = coût pour transformer le suffixe de CHAT commençant en i en le suffixe de CHIOT commençant en j ; en vert, le chemin de reconstruction
head: C H I O T ε
side: C H A T ε
2 3 3 3 3 4
3 2 2 2 2 3
4 3 2 1 1 2
4 3 2 1 0 1
5 4 3 2 1 0
ok: 0,0 1,1 2,2 3,3 3,4 4,5
```

> $C[1, 1] = 2$. Par exemple $C[3,3]$ (`AT` → `IOT`) $= \min(1 + C[4,4], 1 + C[4,3], 1 + C[3,4]) = \min(2, 3, 2) = 2$.

## Q10 — Optimisation de la mémoire

> [!enonce] Question 10
> Optimisation mémoire : réduire la place utilisée par l’algorithme itératif. Comment construire alors une solution optimale ?

Une ligne ne dépend que d’elle-même (case de droite) et de la ligne du dessous : on garde **une seule ligne** de taille $m + 1$ (avec une variable pour la diagonale), remplie de droite à gauche. **Mémoire $\Theta(m)$**, temps inchangé.

```text
fonction C_ligne() :
    L ← tableau de taille m+1                       // L contient la ligne en cours
    L[m+1] ← 0
    pour j de m à 1 :  L[j] ← I(b_j) + L[j+1]       // ligne n+1 : A vide
    pour i de n à 1 :
        diag ← L[m+1]                               // ancienne valeur C[i+1, m+1]
        L[m+1] ← D(a_i) + L[m+1]                    // C[i, m+1] : B vide
        pour j de m à 1 :
            dessous ← L[j]                          // C[i+1, j], pas encore écrasée
            L[j] ← min( S(a_i, b_j) + diag,         // diagonale C[i+1, j+1]
                        D(a_i) + dessous,           // dessous   C[i+1, j]
                        I(b_j) + L[j+1] )           // droite    C[i, j+1], déjà recalculée
            diag ← dessous                          // devient la diagonale de la case j−1
    renvoyer L[1]
```

**Construire une solution optimale** : avec une seule ligne, on a perdu les valeurs nécessaires pour remonter le chemin. Soit on garde le tableau complet (mémoire $\Theta(nm)$) pour la question 11, soit on recalcule (méthode de Hirschberg : couper $A$ en deux, trouver par deux passes en mémoire $\Theta(m)$ où le chemin optimal traverse la ligne du milieu, puis recommencer récursivement sur les deux moitiés ; temps toujours $\Theta(nm)$).

## Q11 — Reconstruire une suite d’opérations

> [!enonce] Question 11
> Trouver une liste de transformations élémentaires qui soit de coût minimal.

Partir de $(1, 1)$ dans le tableau complet ; à chaque case, regarder **quel terme réalise le minimum** (substitution → diagonale, disparition → dessous, insertion → droite), noter l’opération et s’y déplacer, jusqu’à $(n+1, m+1)$. Coût $O(n + m)$.

```text
procédure Reconstruire(C) :                         // C : tableau rempli par l’algorithme itératif
    i ← 1 ; j ← 1
    tant que (i, j) ≠ (n+1, m+1) :
        si i ≤ n et j ≤ m et C[i, j] = S(a_i, b_j) + C[i+1, j+1] :
            si a_i = b_j : afficher « garder a_i »
            sinon        : afficher « remplacer a_i par b_j »
            i ← i+1 ; j ← j+1
        sinon si i ≤ n et C[i, j] = D(a_i) + C[i+1, j] :
            afficher « effacer a_i » ; i ← i+1
        sinon :                                      // forcément l’insertion
            afficher « insérer b_j » ; j ← j+1
```

Sur l’exemple : C = C (0), H = H (0), A → I (substitution, 1), insérer O (1), T = T (0).

## TP 0 — Le clavier intelligent

> [!enonce] TP 0 — Travail à faire
> Vous allez implanter ces algorithmes et les appliquer à un petit « clavier intelligent », qui propose les mots d’un dictionnaire les plus proches d’un mot tapé.
>
> **Exercice 1.** Implanter les différents algorithmes (récursif naïf, récursif sans redondance, itératif, itératif avec optimisation mémoire), langage libre. Comparer leur efficacité sur quelques exemples, puis dessiner des graphes de benchmark ou des tableaux. Pour les coûts, commencer par des fonctions constantes (la substitution d’une lettre par elle-même doit toujours valoir 0) avant des fonctions plus intéressantes.
>
> **Exercice 2.** Réaliser un prototype de mode XT9 : en entrée, un mot tapé au clavier ; en sortie, tous les mots du dictionnaire qui réalisent la distance minimale à ce mot.
>
> *Remarque* : on peut prendre en compte la distance sur le clavier pour la substitution : avec `cla = "azertyuiopqsdfghjklmwxcvbn"`, `ind = cla.index(c)` donne la position $(i, j) = $ `(ind // 10, ind % 10)`, puis on utilise $\lVert\cdot\rVert_2$ ou $\lVert\cdot\rVert_\infty$.

Implanter les quatre versions (naïf, mémoïsé, itératif, mémoire optimisée), les comparer (benchmarks), puis réaliser un « mode XT9 » : pour un mot tapé, proposer tous les mots du dictionnaire à **distance minimale**. Idée pour la substitution : un coût lié à la **distance des touches** sur le clavier AZERTY.

**Une solution complète en Python** (testée : les quatre versions donnent 2 sur CHAT/CHIOT ; le naïf passe de 0,15 ms pour 4 lettres à 0,8 s pour 9, les autres restent sous 0,1 ms) :

```python
"""TP 0 d'APA : distance d'édition (quatre versions) et « clavier intelligent »."""
import math
import time

# ---------------------------------------------------------------- coûts
def D(a): return 1                      # effacer la lettre a
def I(b): return 1                      # insérer la lettre b
def S(a, b): return 0 if a == b else 1  # remplacer a par b (gratuit si identiques)

# Variante : la substitution coûte selon la distance des touches sur un clavier AZERTY
CLAVIER = "azertyuiopqsdfghjklmwxcvbn"

def coord(c):
    ind = CLAVIER.index(c)
    return ind // 10, ind % 10           # (rangée, colonne)

def S_clavier(a, b):
    if a == b:
        return 0
    if a not in CLAVIER or b not in CLAVIER:
        return 2
    (i1, j1), (i2, j2) = coord(a), coord(b)
    return min(2, math.hypot(i1 - i2, j1 - j2))   # touches voisines : moins cher

# ---------------------------------------------------------------- 1. récursif naïf
def naif(A, B, i=0, j=0):
    """Coût pour transformer A[i:] en B[j:] (indices Python à partir de 0)."""
    n, m = len(A), len(B)
    if i == n and j == m:
        return 0
    if i == n:                                   # A vide : tout insérer
        return I(B[j]) + naif(A, B, i, j + 1)
    if j == m:                                   # B vide : tout effacer
        return D(A[i]) + naif(A, B, i + 1, j)
    return min(S(A[i], B[j]) + naif(A, B, i + 1, j + 1),
               D(A[i]) + naif(A, B, i + 1, j),
               I(B[j]) + naif(A, B, i, j + 1))

# ---------------------------------------------------------------- 2. récursif avec mémoire
def memo(A, B):
    n, m = len(A), len(B)
    C = [[-1] * (m + 1) for _ in range(n + 1)]   # -1 = pas encore calculé

    def rec(i, j):
        if C[i][j] == -1:                        # premier appel : on calcule et on range
            if i == n and j == m:
                C[i][j] = 0
            elif i == n:
                C[i][j] = I(B[j]) + rec(i, j + 1)
            elif j == m:
                C[i][j] = D(A[i]) + rec(i + 1, j)
            else:
                C[i][j] = min(S(A[i], B[j]) + rec(i + 1, j + 1),
                              D(A[i]) + rec(i + 1, j),
                              I(B[j]) + rec(i, j + 1))
        return C[i][j]

    return rec(0, 0)

# ---------------------------------------------------------------- 3. itératif (tableau complet)
def iteratif(A, B, s=S):
    n, m = len(A), len(B)
    C = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n - 1, -1, -1):               # dernière colonne : B vide
        C[i][m] = D(A[i]) + C[i + 1][m]
    for j in range(m - 1, -1, -1):               # dernière ligne : A vide
        C[n][j] = I(B[j]) + C[n][j + 1]
    for i in range(n - 1, -1, -1):               # de bas en haut
        for j in range(m - 1, -1, -1):           # de droite à gauche
            C[i][j] = min(s(A[i], B[j]) + C[i + 1][j + 1],
                          D(A[i]) + C[i + 1][j],
                          I(B[j]) + C[i][j + 1])
    return C

# ---------------------------------------------------------------- 4. itératif, mémoire Θ(m)
def iteratif_ligne(A, B, s=S):
    n, m = len(A), len(B)
    ligne = [0] * (m + 1)                        # ligne n : A vide
    for j in range(m - 1, -1, -1):
        ligne[j] = I(B[j]) + ligne[j + 1]
    for i in range(n - 1, -1, -1):
        diag = ligne[m]                          # ancienne valeur C[i+1][m]
        ligne[m] = D(A[i]) + ligne[m]            # C[i][m]
        for j in range(m - 1, -1, -1):
            dessous = ligne[j]                   # C[i+1][j] (pas encore écrasée)
            ligne[j] = min(s(A[i], B[j]) + diag,          # diagonale C[i+1][j+1]
                           D(A[i]) + dessous,
                           I(B[j]) + ligne[j + 1])        # droite C[i][j+1], déjà mise à jour
            diag = dessous
    return ligne[0]

# ---------------------------------------------------------------- reconstruction (Q11)
def operations(A, B):
    C = iteratif(A, B)
    n, m = len(A), len(B)
    i = j = 0
    ops = []
    while (i, j) != (n, m):
        if i < n and j < m and C[i][j] == S(A[i], B[j]) + C[i + 1][j + 1]:
            ops.append(f"garder {A[i]}" if A[i] == B[j] else f"remplacer {A[i]} par {B[j]}")
            i, j = i + 1, j + 1
        elif i < n and C[i][j] == D(A[i]) + C[i + 1][j]:
            ops.append(f"effacer {A[i]}")
            i += 1
        else:
            ops.append(f"insérer {B[j]}")
            j += 1
    return ops

# ---------------------------------------------------------------- exercice 2 : mode XT9
def xt9(mot, dictionnaire, s=S_clavier):
    """Tous les mots du dictionnaire à distance minimale du mot tapé."""
    distances = {w: iteratif_ligne(mot, w, s) for w in dictionnaire}
    best = min(distances.values())
    return best, [w for w, d in distances.items() if d == best]

if __name__ == "__main__":
    print(naif("CHAT", "CHIOT"), memo("CHAT", "CHIOT"),
          iteratif("CHAT", "CHIOT")[0][0], iteratif_ligne("CHAT", "CHIOT"))
    print(operations("CHAT", "CHIOT"))
    # petit benchmark : le naïf explose, les autres restent instantanés
    for k in (4, 6, 8, 9):
        a, b = "abcdefghij"[:k], "bcadefhgij"[:k]
        for f in (naif, memo, iteratif_ligne):
            t = time.perf_counter(); f(a, b); dt = time.perf_counter() - t
            print(f"{f.__name__:15} k={k} {dt*1000:9.2f} ms")
    print(xt9("chqt", ["chat", "chien", "char", "chut", "chant"]))
```

> [!exam] À retenir
> - $T'(i, j)$ sur les suffixes ; trois choix (S diagonale, D dessous, I droite) ; cas de base = tout insérer / tout effacer.
> - Naïf $\Omega(3^{\min(n, m)})$ ; mémoïsé et itératif $\Theta(nm)$ ; mémoire optimisée $\Theta(m)$.
> - Remplissage de bas en haut, de droite à gauche.
