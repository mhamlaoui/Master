## Pourquoi ce problème ?

Une entreprise vend des barres (de chocolat, de métal, de bois) à des prix qui ne sont **pas proportionnels** à la longueur. Faut-il couper avant de vendre, et où ? C’est un exemple simple et complet de programmation dynamique à **une seule dimension** : un tableau de $n + 1$ cases suffit.

## Le problème

> [!enonce] Énoncé du TD 2
> On dispose d’une barre de chocolat de longueur $n$ (nombre entier de carrés). On peut la couper en morceaux de longueurs entières et vendre chaque morceau ; le prix d’un morceau ne dépend que de sa longueur :
>
> | Longueur $i$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
> |---|---|---|---|---|---|---|---|---|---|---|
> | Prix $p_i$ | 1 | 3 | 5 | 7 | 10 | 12 | 12 | 15 | 17 | 20 |
>
> Comment couper la barre pour que la somme des prix des morceaux soit maximale ?

Une barre de chocolat de longueur $n$ (entière) ; on la coupe en morceaux de longueurs entières et on vend chaque morceau au prix $p_i$ qui ne dépend que de sa longueur $i$ :

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| $p_i$ | 1 | 3 | 5 | 7 | 10 | 12 | 12 | 15 | 17 | 20 |
| $p_i / i$ | 1 | 1,5 | 1,67 | 1,75 | **2** | 2 | 1,71 | 1,88 | 1,89 | 2 |

Comment couper pour **maximiser** la somme des prix ? Le prix n’est pas proportionnel à la longueur : $p_7 = 12$ mais $p_2 + p_5 = 13$ ; à l’inverse $p_1 + p_1 = 2 < p_2 = 3$.

```svg Trois découpes d’une barre de longueur 7 et leur valeur (table de prix ci-dessus)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 150" width="560">
<rect x="20" y="20" width="280" height="26" class="box2"/><text x="160" y="38" text-anchor="middle" class="small">7</text><text x="320" y="38" class="small">p₇ = 12</text>
<rect x="20" y="62" width="80" height="26" class="acc"/><rect x="100" y="62" width="200" height="26" class="acc"/><text x="60" y="80" text-anchor="middle" class="small">2</text><text x="200" y="80" text-anchor="middle" class="small">5</text><text x="320" y="80" class="small t-ok">p₂ + p₅ = 3 + 10 = 13 (optimal)</text>
<rect x="20" y="104" width="120" height="26" class="box"/><rect x="140" y="104" width="160" height="26" class="box"/><text x="80" y="122" text-anchor="middle" class="small">3</text><text x="220" y="122" text-anchor="middle" class="small">4</text><text x="320" y="122" class="small">p₃ + p₄ = 5 + 7 = 12</text>
</svg>
```

**Combien de découpes ?** Une barre de longueur $n$ a $n - 1$ endroits de coupe, chacun coupé ou non : $2^{n-1}$ découpes (l’ordre des morceaux compte). Pour $n = 4$ : 8 découpes, la meilleure est de ne pas couper ($p_4 = 7$ ; $[2,2]$ et $[3,1]$ donnent 6). Pour $n = 50$ : plus de $10^{14}$.

## Q1 — À la main pour $n = 7$

> [!enonce] Question 1
> Donner une solution optimale pour une barre de longueur 7.

Le morceau le plus rentable par carré est celui de longueur 5. $[2, 5]$ donne $3 + 10 = 13$ ; $[7] = 12$, $[3, 4] = 12$, $[1, 6] = 13$, $[3, 3, 1] = 11$. Une solution optimale : $[2, 5]$ (valeur **13**), non unique ($[5, 2]$, $[1, 6]$, $[6, 1]$).

> [!warn] Piège
> Prendre toujours le morceau le plus rentable (glouton) ne marche pas en général. Seule la programmation dynamique garantit l’optimum.

## Q2 — Modéliser

> [!enonce] Question 2
> Modéliser le problème pour une barre de longueur $n$.

Quatre questions à toujours se poser :

1. **forme** d’une solution : une liste $\ell = [\ell_1, \dots, \ell_k]$ d’entiers $\ge 1$ ;
2. **admissibilité** : $\sum \ell_i = n$ ;
3. **valeur** : $V(\ell) = \sum p_{\ell_i}$ ;
4. **optimalité** : maximiser $V(\ell)$.

$T'(n)$ = valeur optimale d’une barre de longueur $n$, avec $T'(0) = 0$. On a $T'(4) = 7$, $T'(7) = 13$.

## Q3 — Récurrence

> [!enonce] Question 3
> Donner une formule de récurrence reliant $T'(n)$ aux $T'(i)$, $i < n$.

Le premier choix : la longueur $i$ du **premier morceau** ($1 \le i \le n$, $i = n$ : on ne coupe pas). Il rapporte $p_i$ et il reste une barre de $n - i$ à découper **au mieux** (sous-structure optimale : si le reste n’était pas découpé de façon optimale, on améliorerait la solution).

> [!thm] Récurrence
> $$
> T'(0) = 0, \qquad T'(n) = \max_{1 \le i \le n} \big(p_i + T'(n - i)\big)
> $$

$T'(1) = 1$, $T'(2) = \max(1 + 1, 3) = 3$, $T'(3) = \max(1 + 3, 3 + 1, 5) = 5$.

> [!warn] Piège
> Ne pas oublier le terme $p_n + T'(0)$ (« on ne coupe pas ») ni le cas de base $T'(0) = 0$.

## Q4 — Le naïf est exponentiel

> [!enonce] Question 4
> Écrire l’algorithme naïf. Montrer qu’il a une complexité exponentielle.

```text
GammaNaif(n) :
    si n = 0 : renvoyer 0
    M ← p_n                                  // pas de coupe
    pour i de 1 à n-1 : M ← max(M, p_i + GammaNaif(n - i))
    renvoyer M
```

```mermaid
%% Arbre des appels du naïf pour n = 4 : chaque appel n essaie tous les premiers morceaux (8 appels en tout)
flowchart TB
  A4["4"] --> A3["3"]
  A4 --> A2["2"]
  A4 --> A1["1"]
  A3 --> B2["2"]
  A3 --> B1["1"]
  B2 --> C1["1"]
  A2 --> D1["1"]
  classDef ko fill:#fffff8,stroke:#000010
  class A2,B2 ko
```

(On ne dessine pas les appels sur 0, qui sont des cas de base. Le sous-problème « 2 » est résolu deux fois, « 1 » quatre fois.)

$$
T(n) = T(n-1) + T(n-2) + \dots + T(1) + \Theta(n)
$$

- **Minoration par Fibonacci** : $T(n) \ge T(n-1) + T(n-2)$, donc $T(n) \ge \varphi^{n-2}$ avec $\varphi = \frac{1 + \sqrt 5}{2}$ (récurrence : $\varphi^{n-3} + \varphi^{n-4} = \varphi^{n-4}(\varphi + 1) = \varphi^{n-2}$).
- **Calcul exact** : en soustrayant les récurrences pour $n$ et $n - 1$ : $T(n) = 2T(n-1) + c$, donc $T(n) = \Theta(2^n)$. Le naïf fait exactement $2^{n-1}$ appels : il essaie toutes les découpes.

> [!tip] Méthode générale
> Pour montrer qu’une complexité est exponentielle : **minorer** la récurrence par une récurrence connue (Fibonacci, $T(n) \ge 2T(n-1)$, $3T(n-1)$…) et prouver la minoration par récurrence.

## Q5–Q6 — Mémoïsation et itératif

> [!enonce] Questions 5 et 6
> **Q5.** Écrire un algorithme récursif avec mémoïsation. Donner sa complexité et son graphe de dépendances.
>
> **Q6.** Écrire l’algorithme itératif.

**Q5 — récursif avec mémoïsation** : un tableau $T[0..n]$ initialisé à −1 (sauf $T[0] = 0$) ; on ne calcule une case que si elle vaut encore −1.

```text
T ← tableau [0..n] rempli de −1 ; T[0] ← 0          // variable globale

fonction GammaRec(k) :
    si T[k] = −1 :                                   // pas encore calculé
        M ← p_k                                      // pas de coupe
        pour i de 1 à k−1 :
            M ← max(M, p_i + GammaRec(k − i))
        T[k] ← M                                     // on range AVANT de renvoyer
    renvoyer T[k]
// appel principal : GammaRec(n)
```

Chaque $T[k]$ est calculé une fois en $\Theta(k)$ : $\sum_k k = \Theta(n^2)$ en temps, $\Theta(n)$ en mémoire. Graphe de dépendances : $k$ a une flèche vers **tous** les $k' < k$.

**Q6 — itératif** : $T'(n)$ dépend de **tous** les $T'(k)$ pour $k < n$ : on remplit **de gauche à droite**.

```text
T[0] ← 0
pour i de 1 à n :
    T[i] ← p_i
    pour j de 1 à i-1 : T[i] ← max(T[i], p_j + T[i - j])
renvoyer T[n]
```

$n$ cases, chacune en $\Theta(n)$ : **temps $\Theta(n^2)$**, **mémoire $\Theta(n)$** (aucune optimisation possible : chaque case dépend de toutes les précédentes).

| $k$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| $T[k]$ | 0 | 1 | 3 | 5 | 7 | 10 | 12 | **13** | 15 | 17 | 20 |

Ligne $i = 7$ : $p_1 + T[6] = 13$, $p_2 + T[5] = 13$, $p_3 + T[4] = 12$, $p_4 + T[3] = 12$, $p_5 + T[2] = 13$, $p_6 + T[1] = 13$, $p_7 + T[0] = 12$ → 13. Avec cette table, couper n’est rentable que pour $n = 7$.

## Q7 — Reconstruire une solution

> [!enonce] Question 7
> Reconstruire une solution optimale à partir du tableau $T$.

Mémoriser dans $c[k]$ la longueur du premier morceau qui réalise le maximum (on modifie l’itératif) :

```text
T[0] ← 0
pour k de 1 à n :
    T[k] ← p_k ; c[k] ← k                            // par défaut : on ne coupe pas
    pour i de 1 à k−1 :
        si p_i + T[k − i] > T[k] :
            T[k] ← p_i + T[k − i] ; c[k] ← i         // meilleur premier morceau : longueur i
```

puis on lit la découpe :

```text
k ← n
tant que k > 0 :
    afficher c[k] ; k ← k - c[k]
```

Sans tableau $c$, on retrouve un $j$ tel que $T[k] = p_j + T[k - j]$. Pour $n = 7$ : $[1, 6]$ (premier $j$ trouvé) ; pour $n = 10$ : $[10]$.

> [!exam] À retenir
> - $2^{n-1}$ découpes ; $T'(n) = \max_i (p_i + T'(n-i))$, $T'(0) = 0$.
> - Naïf : $T(n) = 2T(n-1) + c = \Theta(2^n)$ ; dynamique : $\Theta(n^2)$ en temps, $\Theta(n)$ en mémoire.
> - $T'(7) = 13$ avec la table du TD.
