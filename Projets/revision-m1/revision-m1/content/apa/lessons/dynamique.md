## Pourquoi la programmation dynamique ?

Le chapitre précédent a montré que l’algorithme récursif de Fibonacci recalcule sans cesse les mêmes valeurs : $F(30)$ demande plus d’un million d’appels, alors qu’il n’y a que 31 valeurs différentes à calculer. La **programmation dynamique** consiste à **calculer chaque sous-problème une seule fois** et à **ranger son résultat dans un tableau**. On passe souvent d’un temps exponentiel à un temps polynomial. C’est la méthode centrale de ce cours : tous les TD (distance d’édition, découpe, plus longue sous-chaîne commune) suivent la même démarche, détaillée ici.

## Quand l’utiliser ?

Le contexte : un problème d’**optimisation** (trouver la meilleure solution) ou de **comptage**, qui vérifie deux propriétés.

> [!def] Les deux propriétés
> 1. **Sous-structure optimale** : une solution optimale du grand problème se construit à partir de solutions optimales de **sous-problèmes de même nature**. Concrètement : on sait écrire une **formule de récurrence**.
> 2. **Chevauchement des sous-problèmes** : l’algorithme récursif naïf recalcule de nombreuses fois les **mêmes** sous-problèmes.

Sans chevauchement, « diviser pour régner » suffit (les sous-problèmes sont indépendants). Avec chevauchement, l’algorithme récursif direct explose (**explosion combinatoire**) : il faut mémoriser.

## La démarche (toujours la même, à suivre dans l’ordre)

1. **Définir les sous-problèmes** : une notation du type « $T(i, j)$ = la meilleure valeur pour … » et dire **quelle case** contient la réponse au problème posé ;
2. **écrire la récurrence**, sans oublier les **cas de base** ;
3. **algorithme récursif naïf** : traduire la formule telle quelle (correct mais souvent exponentiel) ;
4. **récursif avec mémoire** (**mémoïsation**) : un tableau initialisé à une valeur impossible (−1) ; si la case est déjà remplie, on renvoie sa valeur ; sinon on la calcule et on la **stocke** ;
5. **algorithme itératif** : remplir le tableau avec des boucles, dans un ordre déduit du **graphe des dépendances** (une case doit être calculée après toutes celles dont elle dépend) ;
6. **optimisation mémoire** : ne garder que les lignes encore utiles ;
7. **reconstruction** de la solution elle-même (pas seulement sa valeur optimale).

> [!thm] Complexité d’une programmation dynamique
> $$
> \text{temps} = (\text{nombre de cases}) \times (\text{coût du calcul d’une case})
> $$
> La mémoire est le nombre de cases conservées en même temps.

## Un premier exemple : les combinaisons $C_n^p$

$C_n^p$ (« $p$ parmi $n$ ») est le nombre de façons de choisir $p$ objets parmi $n$. Il vérifie la formule de Pascal :

$$
C_n^p = \begin{cases} 1 & \text{si } p = 0 \text{ ou } p = n \\ C_{n-1}^{p-1} + C_{n-1}^p & \text{sinon} \end{cases}
$$

**Pourquoi cette formule** : fixons un objet particulier. Soit on le prend, et il reste à choisir $p - 1$ objets parmi les $n - 1$ autres ($C_{n-1}^{p-1}$ façons) ; soit on ne le prend pas, et il faut choisir les $p$ objets parmi les $n - 1$ autres ($C_{n-1}^p$ façons).

**Le tableau** : on range $C_i^j$ dans la case $(i, j)$. C’est le **triangle de Pascal** : chaque case est la somme de la case au-dessus et de celle en haut à gauche.

```grid
%% Triangle de Pascal : C(4, 2) = 6 = C(3, 1) + C(3, 2) = 3 + 3
head: j=0 j=1 j=2 j=3 j=4
side: i=0 i=1 i=2 i=3 i=4
1 · · · ·
1 1 · · ·
1 2 1 · ·
1 3 3 1 ·
1 4 6 4 1
hl: 3,1 3,2
ok: 4,2
```

| Version | Temps | Mémoire |
|---|---|---|
| récursive naïve | $\Theta(C_n^p)$ (exponentiel) | $\Theta(n)$ (profondeur de la pile) |
| avec mémorisation (tableau $(n+1) \times (p+1)$ initialisé à −1) | $\Theta(np)$ | $\Theta(np)$ |
| itérative (triangle de Pascal ligne par ligne) | $\Theta(np)$ | $\Theta(np)$ |
| mémoire optimisée (une seule ligne) | $\Theta(np)$ | $\Theta(p)$ |

**Pourquoi la version naïve est exponentielle** : elle ne s’arrête qu’aux cas de base, qui valent 1 ; le résultat $C_n^p$ est donc obtenu comme une somme de $C_n^p$ fois le nombre 1 : il faut au moins $C_n^p$ appels.

**Analyse des dépendances** : la case $(i, j)$ dépend de $(i-1, j-1)$ et $(i-1, j)$ : une ligne ne dépend que de la **ligne précédente**. On peut donc ne garder **qu’une seule ligne** et la mettre à jour sur place… à condition de la parcourir **de droite à gauche**.

```svg Mise à jour sur place : il faut aller de droite à gauche pour ne pas écraser t[j−1] avant de s’en servir
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 150" width="560">
<defs><marker id="ah-dy1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs>
<text x="20" y="40" class="small">ligne i−1</text>
<rect x="100" y="20" width="44" height="32" class="box"/><rect x="144" y="20" width="44" height="32" class="box"/><rect x="188" y="20" width="44" height="32" class="acc"/><rect x="232" y="20" width="44" height="32" class="acc"/><rect x="276" y="20" width="44" height="32" class="box"/>
<text x="122" y="42" text-anchor="middle" class="mono">1</text><text x="166" y="42" text-anchor="middle" class="mono">3</text><text x="210" y="42" text-anchor="middle" class="mono">3</text><text x="254" y="42" text-anchor="middle" class="mono">1</text><text x="298" y="42" text-anchor="middle" class="mono">0</text>
<text x="20" y="120" class="small">ligne i</text>
<rect x="100" y="100" width="44" height="32" class="box"/><rect x="144" y="100" width="44" height="32" class="box"/><rect x="188" y="100" width="44" height="32" class="box"/><rect x="232" y="100" width="44" height="32" class="ok"/><rect x="276" y="100" width="44" height="32" class="box"/>
<text x="122" y="122" text-anchor="middle" class="mono">1</text><text x="166" y="122" text-anchor="middle" class="mono">4</text><text x="210" y="122" text-anchor="middle" class="mono">6</text><text x="254" y="122" text-anchor="middle" class="mono">4</text><text x="298" y="122" text-anchor="middle" class="mono">1</text>
<path d="M210,54 L248,96" class="ln-acc" marker-end="url(#ah-dy1)"/><path d="M254,54 L254,96" class="ln-acc" marker-end="url(#ah-dy1)"/>
<text x="340" y="60" class="small">t[j] ← t[j−1] + t[j]</text>
<text x="340" y="80" class="small">on a besoin de l’ancien t[j−1] :</text>
<text x="340" y="100" class="small">on le modifie donc après t[j],</text>
<text x="340" y="120" class="small t-acc">en parcourant j de droite à gauche</text>
</svg>
```

```text
Combi(n, p) :                     // mémoire Θ(p)
    t[0] ← 1 ; t[1..p] ← 0
    pour i de 1 à n :
        pour j de min(i, p) à 1 (en descendant) :
            t[j] ← t[j-1] + t[j]     // t[j-1] n'a pas encore été modifié
    renvoyer t[p]
```

## Les chaînes de matrices

**Le problème** : calculer $M_1 \times M_2 \times \dots \times M_n$, où $M_i$ est de taille $d_i \times d_{i+1}$ (les dimensions doivent « s’emboîter »). Le produit est **associatif** (on peut regrouper comme on veut) mais pas commutatif (on ne change pas l’ordre). Le choix du **parenthésage** change énormément le coût.

**Coût d’un produit** : multiplier une matrice $p \times q$ par une $q \times r$ donne une matrice $p \times r$ ; chacune de ses $pr$ cases est une somme de $q$ produits : $pqr$ multiplications.

> [!ex] $M_1 : 100 \times 1$, $M_2 : 1 \times 50$, $M_3 : 50 \times 20$, $M_4 : 20 \times 1$
> | Parenthésage | Multiplications |
> |---|---|
> | $((M_1 M_2) M_3) M_4$ | 107 000 |
> | $(M_1 M_2)(M_3 M_4)$ | 11 000 |
> | $(M_1 (M_2 M_3)) M_4$ | 5 000 |
> | $M_1 ((M_2 M_3) M_4)$ | **1 120** |
> | $M_1 (M_2 (M_3 M_4))$ | 1 150 |
>
> Un facteur 100 entre le pire et le meilleur ! **Détail du meilleur**, $M_1 ((M_2 M_3) M_4)$, en partant des parenthèses les plus intérieures :
> 1. $M_2 M_3$ : $(1 \times 50) \cdot (50 \times 20)$ coûte $1 \times 50 \times 20 = 1000$ et donne une matrice $1 \times 20$ ;
> 2. $(M_2 M_3) M_4$ : $(1 \times 20) \cdot (20 \times 1)$ coûte $1 \times 20 \times 1 = 20$ et donne une matrice $1 \times 1$ ;
> 3. $M_1 \cdot (\dots)$ : $(100 \times 1) \cdot (1 \times 1)$ coûte $100 \times 1 \times 1 = 100$.
>
> Total : $1000 + 20 + 100 = 1120$. **Détail du pire**, $((M_1 M_2) M_3) M_4$ : $M_1 M_2$ coûte $100 \times 1 \times 50 = 5000$ et produit une énorme matrice $100 \times 50$ ; la multiplier par $M_3$ coûte $100 \times 50 \times 20 = 100\,000$ ; puis $100 \times 20 \times 1 = 2000$ ; total $107\,000$. Le mauvais parenthésage fabrique de grosses matrices intermédiaires.

**Combien de parenthésages ?** Le dernier produit coupe la chaîne en deux, entre $M_k$ et $M_{k+1}$ : $P(1) = 1$ et $P(n) = \sum_{k=1}^{n-1} P(k)\, P(n-k)$. Ce sont les nombres de **Catalan** : $P(n) = \frac{1}{n} C_{2n-2}^{n-1} = \Omega\!\left(\frac{4^n}{n^{3/2}}\right)$. Tout essayer est exponentiel.

### Étape 1–2 : sous-problèmes et récurrence

> [!thm] Récurrence
> Notons $m(i, j)$ le nombre minimal de multiplications pour calculer $M_i \times \dots \times M_j$. La réponse est $m(1, n)$.
> $$
> m(i, j) = \begin{cases} 0 & \text{si } i = j \\ \displaystyle\min_{i \le k < j} \big( m(i, k) + m(k+1, j) + d_i\, d_{k+1}\, d_{j+1} \big) & \text{sinon} \end{cases}
> $$

**Lecture** : on essaie toutes les positions $k$ du **dernier produit**. À gauche, on calcule $M_i \cdots M_k$ au mieux ($m(i, k)$), qui donne une matrice $d_i \times d_{k+1}$ ; à droite, $M_{k+1} \cdots M_j$ au mieux ($m(k+1, j)$), qui donne une matrice $d_{k+1} \times d_{j+1}$ ; puis on les multiplie : $d_i\, d_{k+1}\, d_{j+1}$. C’est la **sous-structure optimale** : dans un parenthésage optimal, chacune des deux moitiés est elle-même calculée de façon optimale (sinon on pourrait l’améliorer).

### Étape 5 : l’ordre de remplissage

$m(i, j)$ dépend des cases $m(i, k)$ (même ligne, à gauche) et $m(k+1, j)$ (même colonne, en dessous), c’est-à-dire de chaînes **plus courtes**. On remplit donc par **longueur croissante** de chaîne : d’abord la diagonale ($j = i$, que des 0), puis les chaînes de longueur 2, puis 3… Temps $\Theta(n^3)$ ($n^2/2$ cases, chacune demande un minimum sur au plus $n$ valeurs), mémoire $\Theta(n^2)$.

```grid
%% Tableau m(i, j) pour d = 100, 1, 50, 20, 1 : on remplit diagonale par diagonale (longueur croissante)
head: j=1 j=2 j=3 j=4
side: i=1 i=2 i=3 i=4
0 5000 3000 1120
· 0 1000 1020
· · 0 1000
· · · 0
ok: 0,3
hl: 0,1 1,2 2,3
```

> [!ex] Calcul complet ($d = 100, 1, 50, 20, 1$)
> - **Longueur 2** : $m(1,2) = 100 \cdot 1 \cdot 50 = 5000$ ; $m(2,3) = 1 \cdot 50 \cdot 20 = 1000$ ; $m(3,4) = 50 \cdot 20 \cdot 1 = 1000$.
> - **Longueur 3** : $m(1,3) = \min(\underbrace{0 + 1000 + 100 \cdot 1 \cdot 20}_{k = 1},\ \underbrace{5000 + 0 + 100 \cdot 50 \cdot 20}_{k=2}) = \min(3000, 105\,000) = 3000$ ; $m(2,4) = \min(0 + 1000 + 1 \cdot 50 \cdot 1,\ 1000 + 0 + 1 \cdot 20 \cdot 1) = \min(1050, 1020) = 1020$.
> - **Longueur 4** : $m(1,4) = \min(0 + 1020 + 100 \cdot 1 \cdot 1,\ 5000 + 1000 + 100 \cdot 50 \cdot 1,\ 3000 + 0 + 100 \cdot 20 \cdot 1) = \min(1120, 11\,000, 5000) = $ **1120**.

### Étape 7 : reconstruire le parenthésage

Un second tableau $t(i, j)$ mémorise le $k$ qui réalise le minimum. On affiche récursivement :

```text
AfficherOrdre(i, j) :
    si j > i :
        k ← t(i, j)
        AfficherOrdre(i, k) ; AfficherOrdre(k+1, j)
        afficher k            // la multiplication numéro k se fait en dernier
```

Ici $t(1,4) = 1$ (on coupe après $M_1$), $t(2,4) = 3$ (on coupe après $M_3$), $t(2,3) = 2$ : le parenthésage optimal est $M_1 ((M_2 M_3) M_4)$.

## Diviser pour régner, programmation dynamique, glouton

| | Diviser pour régner | Programmation dynamique | Glouton |
|---|---|---|---|
| sous-problèmes | indépendants | **redondants** (chevauchement) | un seul choix à chaque étape |
| idée | combiner | mémoriser les solutions intermédiaires | construire incrémentalement |
| forme | récursif | récursif puis itératif | itératif |
| optimalité | exacte | exacte | à **prouver** |

> [!exam] À retenir
> - Sous-structure optimale (une récurrence) + chevauchement → programmation dynamique.
> - La démarche : sous-problèmes → récurrence et cas de base → naïf → mémoïsation → itératif (ordre = dépendances) → mémoire → reconstruction.
> - Temps = nombre de cases × coût par case.
> - Combinaisons : triangle de Pascal, une ligne suffit si on la parcourt de droite à gauche.
> - Chaînes de matrices : $m(i,j) = \min_k m(i,k) + m(k+1,j) + d_i d_{k+1} d_{j+1}$, remplissage par longueur croissante, $\Theta(n^3)$.
