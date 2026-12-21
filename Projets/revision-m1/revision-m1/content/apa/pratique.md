@@ id=fibo-memo ch=dynamique title="Du récursif naïf à la mémoïsation"
Le Fibonacci naïf recalcule les mêmes valeurs un nombre exponentiel de fois. La **mémoïsation** consiste à ranger chaque résultat dans un dictionnaire la première fois qu'on le calcule, et à le relire ensuite. La version **itérative** remplit le tableau de bas en haut, sans récursion.

```trou-python
appels = 0

def fib_naif(n):
    global appels
    appels += 1
    if n < 2:
        return n
    return fib_naif(n - 1) + fib_naif(n - 2)


def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n < 2:
        return n
    if n not in memo:                          # pas encore calculé : on le calcule UNE fois
        memo[n] = [[fib_memo(n - 1, memo) + fib_memo(n - 2, memo)]]
    return [[memo[n]]]


def fib_iteratif(n):
    T = [0] * (n + 2)
    T[1] = 1
    for i in range(2, n + 1):                  # ordre de remplissage : du plus petit au plus grand
        T[i] = [[T[i - 1] + T[i - 2]]]
    return T[n]


fib_naif(25)
print("appels du naïf pour n = 25 :", appels)
print(fib_memo(200), fib_iteratif(200) == fib_memo(200))
---test---
assert [fib_memo(n) for n in range(10)] == [0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
assert all(fib_iteratif(n) == fib_memo(n) for n in range(1, 300))
```

@@ id=edition ch=edition title="Distance d'édition (version itérative)"
$T'(i, j)$ est le coût minimal pour transformer le suffixe $A[i..]$ en $B[j..]$. Trois choix à chaque étape : **substituer** $a_i$ par $b_j$ (gratuit si les lettres sont égales), **effacer** $a_i$, ou **insérer** $b_j$. Ici, chaque opération coûte 1 (sauf la substitution d'une lettre par elle-même).

Le tableau se remplit **de la fin vers le début** : $T'(i, j)$ dépend de $(i+1, j+1)$, $(i+1, j)$ et $(i, j+1)$.

```trou-python
def distance_edition(A, B):
    n, m = len(A), len(B)
    # T[i][j] pour 0 <= i <= n et 0 <= j <= m (indices Python à partir de 0)
    T = [ [0] * (m + 1) for _ in range(n + 1) ]
    # Cas de base : un des deux suffixes est vide
    for j in range(m - 1, -1, -1):
        T[n][j] = 1 + T[n][j + 1]                  # A vide : insérer b_j
    for i in range(n - 1, -1, -1):
        T[i][m] = [[1 + T[i + 1][m]]]              # B vide : effacer a_i
    # Cas général, en remontant
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            substitution = (0 if A[i] == B[j] else 1) + T[i + 1][j + 1]
            effacement = 1 + [[T[i + 1][j]]]
            insertion = 1 + [[T[i][j + 1]]]
            T[i][j] = [[min(substitution, effacement, insertion)]]
    return T[0][0]


print(distance_edition("CHIEN", "NICHE"))
print(distance_edition("ALGORITHME", "LOGARITHME"))
---test---
assert distance_edition("", "abc") == 3
assert distance_edition("abc", "") == 3
assert distance_edition("chat", "chat") == 0
assert distance_edition("kitten", "sitting") == 3
assert distance_edition("ALGORITHME", "LOGARITHME") == 3
```

@@ id=decoupe ch=decoupe title="Découpe de la barre de chocolat"
Récurrence du TD 2 : $T'(0) = 0$ et $T'(n) = \max_{1 \le i \le n} \big(p_i + T'(n-i)\big)$, où $i$ est la longueur du **premier morceau**. Pour retrouver la découpe, on mémorise aussi le meilleur choix $i$ pour chaque $n$.

```trou-python
prix = [0, 1, 3, 5, 7, 10, 12, 12, 15, 17, 20]   # prix[i] = p_i (prix[0] inutilisé)

def decoupe(n):
    T = [0] * (n + 1)
    choix = [0] * (n + 1)
    for k in range(1, n + 1):                   # on remplit T[1], T[2], … T[n]
        meilleur = -1
        for i in range(1, [[k + 1]]):           # premier morceau de longueur i (1 <= i <= k)
            valeur = prix[i] + [[T[k - i]]]
            if valeur > meilleur:
                meilleur, choix[k] = valeur, i
        T[k] = meilleur
    # Reconstruction : on suit les choix
    morceaux = []
    while n > 0:
        morceaux.append(choix[n])
        n -= [[choix[n]]]
    return T[len(T) - 1], morceaux


print(decoupe(7))
print(decoupe(10))
---test---
assert decoupe(4)[0] == 7
valeur, morceaux = decoupe(7)
assert valeur == 13 and sum(morceaux) == 7 and sum(prix[i] for i in morceaux) == 13
assert decoupe(10)[0] == 20 and sum(decoupe(10)[1]) == 10
```

@@ id=souschaine ch=souschaine title="Plus longue sous-chaîne commune"
$\ell_{i,j}$ = longueur du plus long **préfixe commun** à $x[i..]$ et $y[j..]$. Il n'y a pas de choix : si $x_i = y_j$ on prolonge ($1 + \ell_{i+1,j+1}$), sinon c'est 0. La réponse est le **maximum** de tous les $\ell_{i,j}$.

```trou-python
def plus_longue_sous_chaine(x, y):
    n, m = len(x), len(y)
    L = [ [0] * (m + 1) for _ in range(n + 1) ]     # ligne n et colonne m : suffixe vide -> 0
    meilleur, debut = 0, 0
    for i in range(n - 1, -1, -1):
        for j in range(m - 1, -1, -1):
            if x[i] == y[j]:
                L[i][j] = [[1 + L[i + 1][j + 1]]]
            else:
                L[i][j] = [[0]]
            if L[i][j] > meilleur:
                meilleur, debut = L[i][j], i
    return x[debut: [[debut + meilleur]]]


print(plus_longue_sous_chaine("ALGORITHME", "LOGARITHME"))
---test---
assert plus_longue_sous_chaine("ALGORITHME", "LOGARITHME") == "RITHME"
assert plus_longue_sous_chaine("abc", "xyz") == ""
assert plus_longue_sous_chaine("abcdef", "zcdez") == "cde"
```

@@ id=monnaie ch=glouton title="Rendu de monnaie : glouton contre programmation dynamique"
L'algorithme **glouton** prend toujours la plus grosse pièce possible. Il est optimal pour les pièces en euros (1, 2, 5, 10…), mais **pas** pour n'importe quel système : avec les pièces 1, 3 et 4, pour rendre 6, le glouton fait 4 + 1 + 1 (3 pièces) alors que 3 + 3 suffit.

```trou-python
def glouton(montant, pieces):
    nb = 0
    for p in sorted(pieces, reverse=True):     # de la plus grosse à la plus petite
        nb += montant // p
        montant = [[montant % p]]
    return nb


def dynamique(montant, pieces):
    INF = float("inf")
    M = [0] + [INF] * montant                  # M[s] = nombre minimal de pièces pour s
    for s in range(1, montant + 1):
        for p in pieces:
            if p <= s:
                M[s] = min(M[s], [[1 + M[s - p]]])
    return M[montant]


print(glouton(6, [1, 3, 4]), dynamique(6, [1, 3, 4]))
---test---
assert glouton(6, [1, 3, 4]) == 3 and dynamique(6, [1, 3, 4]) == 2
assert all(glouton(s, [1, 2, 5, 10, 20, 50]) == dynamique(s, [1, 2, 5, 10, 20, 50]) for s in range(200))
```

@@ id=stations ch=tdglouton title="Stations-service : le glouton du TD"
On roule de 0 à $D$ avec un réservoir d'autonomie $R$ km ; les stations sont aux positions $s_1 < s_2 < \dots$. Stratégie gloutonne : **rouler le plus loin possible**, c'est-à-dire ne s'arrêter à une station que si la suivante (ou l'arrivée) est hors de portée.

```trou-python
def arrets(stations, D, R):
    """Renvoie la liste des stations où l'on s'arrête, ou None si c'est impossible."""
    points = stations + [D]
    position, liste = 0, []
    for k, s in enumerate(stations):
        suivant = points[k + 1]                 # la prochaine station, ou l'arrivée
        if s - position > R:
            return None                         # même cette station est hors de portée
        if [[suivant - position > R]]:          # on ne pourra pas atteindre le suivant sans plein
            liste.append(s)
            position = [[s]]
    return liste if D - position <= R else None


print(arrets([100, 200, 250, 400, 450, 600], 700, 200))
---test---
assert arrets([100, 200, 250, 400, 450, 600], 700, 200) == [200, 400, 600]
assert arrets([50, 300], 400, 200) is None
assert arrets([], 150, 200) == []
```
