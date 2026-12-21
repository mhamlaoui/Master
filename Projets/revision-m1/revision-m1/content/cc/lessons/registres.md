## Pourquoi un deuxième modèle ?

La machine de Turing manipule des **symboles** sur une bande. La machine à registres manipule directement des **nombres**, ce qui la rend plus proche d’un vrai processeur (des registres, des instructions). Elle est encore plus rudimentaire : elle ne sait que **ajouter 1**, **retirer 1** et **tester si un nombre vaut 0**. Le cours montre pourtant que les deux modèles calculent **exactement les mêmes fonctions**. C’est un argument fort pour la thèse de Church-Turing : deux définitions très différentes de « calculable » donnent la même chose.

À l’examen, on demande presque toujours de **construire** une machine à registres pour une fonction arithmétique, puis de **prouver** qu’elle est correcte par un invariant.

## Le modèle

> [!def] Machine à registres
> - un nombre **fini** de **registres** $R_1, R_2, \dots$ (ou nommés $N, S, T\dots$), chacun contenant un **entier naturel** aussi grand qu’on veut ;
> - un **graphe** : un sommet **début** (une flèche sortante), un ou plusieurs sommets **fin**, et un sommet par instruction :
>   - $R^+$ : ajoute 1 au registre $R$, **une seule** sortie ;
>   - $R^-$ : si $R \neq 0$, retire 1 et sort par la flèche normale ; si $R = 0$, ne change rien et sort par la flèche marquée **0**.
>
> Convention : tous les registres autres que les entrées valent **0** au départ. Le résultat se lit dans un registre convenu quand on atteint **fin**.

**Image** : un ordinateur réduit à « +1 », « −1 » et « est-ce zéro ? ». Il n’y a ni addition, ni multiplication, ni comparaison : il faut tout **fabriquer** à partir de ces trois gestes.

### Le motif de base : la boucle

Un sommet $R^-$ dont la flèche normale mène à des instructions qui reviennent sur lui forme une boucle **« tant que $R > 0$ »**. On la dessine toujours de la même façon, en **colonne** : le $R^-$ en haut, le corps de la boucle en dessous, la flèche de retour à gauche, la sortie 0 à droite.

**L’addition du cours** : $R_3 \leftarrow R_1 + R_2$.

```regmachine
%% L’addition : on vide R₁ dans R₃, puis R₂ dans R₃
debut -> a @ 0,0
a: R1- -> b | 0 -> c @ 0,1
b: R3+ -> a @ 0,2
c: R2- -> d | 0 -> fin @ 1,1
d: R3+ -> c @ 1,2
fin @ 2,1
```

Première colonne : tant que $R_1 > 0$, on retire 1 à $R_1$ et on ajoute 1 à $R_3$. Chaque unité de $R_1$ « passe » dans $R_3$. Quand $R_1 = 0$, la deuxième colonne fait de même avec $R_2$. À la fin, $R_3 = R_1 + R_2$ (et $R_1 = R_2 = 0$).

Dans un texte (sans dessin), on peut écrire la même machine comme un petit programme :

```text
A : R1-  (si 0 -> B)      // tant que R1 > 0
    R3+ ; retour à A       //   R3 <- R3 + 1
B : R2-  (si 0 -> fin)     // tant que R2 > 0
    R3+ ; retour à B       //   R3 <- R3 + 1
```

## Les motifs à connaître par cœur

Toutes les machines se construisent en assemblant quelques motifs.

### Le transfert (qui vide la source)

Une colonne $X^- / Y^+$ fait $Y \leftarrow Y + X$ et $X \leftarrow 0$. C’est le motif de l’addition. Son défaut : **la valeur de $X$ est perdue**.

### La copie : transférer en gardant une sauvegarde

Pour ajouter $X$ à $Y$ **sans perdre $X$**, on met **deux** $^+$ dans le corps de la boucle : chaque unité retirée de $X$ est ajoutée à $Y$ **et** à un registre auxiliaire $T$ (vide au départ). Puis une deuxième colonne vide $T$ dans $X$ pour le **restaurer**.

```regmachine
%% La copie : Y ← Y + X, et X retrouve sa valeur grâce à la sauvegarde T
debut -> a @ 0,0
a: X- -> b | 0 -> d @ 0,1
b: Y+ -> c @ 0,2
c: T+ -> a @ 0,3
d: T- -> e | 0 -> fin @ 1,1
e: X+ -> d @ 1,2
fin @ 2,1
```

**Pourquoi ça marche** : pendant la première boucle, $X$ perd $x$ unités et $Y$, $T$ en gagnent chacun $x$. Pendant la deuxième, $T$ rend ses $x$ unités à $X$. Bilan : $Y$ a gagné $x$, $X$ vaut de nouveau $x$, $T$ vaut de nouveau 0.

### Tableau récapitulatif

| Motif | Construction | Effet |
|---|---|---|
| **transfert** | colonne $X^- / Y^+$ | $Y \leftarrow Y + X$, $X \leftarrow 0$ |
| **copie** (garder $X$) | colonne $X^- / Y^+ / T^+$, puis colonne $T^- / X^+$ | $Y \leftarrow Y + X$, $X$ restauré depuis la sauvegarde $T$ |
| **multiplier par $k$** | colonne $X^-$ suivie de $k$ sommets $Y^+$ | $Y \leftarrow Y + kX$ |
| **soustraire** | colonne $Y^- / X^-$ | $X \leftarrow \max(X - Y, 0)$ |
| **échanger** | trois transferts avec un auxiliaire | $X \leftrightarrow Y$ |
| **parité** | deux $X^-$ à la suite dans la boucle | on sort par le 0 du premier (pair) ou du second (impair) : l’information est dans **l’endroit du graphe** |
| **produit** | boucles imbriquées | $b$ fois « ajouter $a$ au résultat en sauvegardant $a$, puis restaurer $a$ » |

Les dessins détaillés de la soustraction, de l’échange, du double, de la division par 2, du produit et de la division euclidienne sont dans le chapitre **TD 3**.

## Prouver qu’une machine à registres est correcte

Tester sur quelques valeurs ne prouve rien : il faut montrer que la machine donne le bon résultat **pour toutes les entrées**. La méthode est celle de l’**invariant de boucle** (voir le chapitre sur les démonstrations) :

1. **Invariant** : une égalité entre les registres qui est vraie **à chaque passage en haut de la boucle principale**. Elle a souvent la forme « ce qui est déjà dans le résultat + ce qu’il reste à faire = le total voulu ».
2. **Initialisation** : elle est vraie au premier passage, avec les valeurs de départ.
3. **Hérédité** : si elle est vraie au début d’un tour, elle l’est encore au début du tour suivant (on calcule l’effet d’un tour complet).
4. **Sortie** : quand on sort de la boucle (par l’arc 0), l’invariant + « le compteur vaut 0 » donnent le résultat.
5. **Terminaison** : le compteur de la boucle principale diminue de 1 à chaque tour, et les boucles internes vident un registre de valeur finie.

> [!tip] Comment trouver l’invariant ?
> Fais tourner la machine sur une petite valeur et note les registres à chaque passage en haut de la boucle. Cherche une relation qui reste constante. Pour une somme $1 + 2 + \dots + n$ : « ce qu’on a déjà ajouté » + « ce qu’il reste à ajouter » = total.

### Annale 2025 : calculer $\dfrac{n(n+1)}{2}$

**Rappel** : $\frac{n(n+1)}{2} = 1 + 2 + \dots + n$ (pour $n = 3$ : $1 + 2 + 3 = 6$).

**L’idée** : on ajoute à $S$ successivement $n$, puis $n - 1$, …, puis 1. Le registre $N$ sert de compteur et indique combien ajouter. À chaque tour : on retire 1 à $N$ (qui passe de $v$ à $v - 1$) et on ajoute 1 à $S$, puis on **copie** $N$ dans $S$ (ce qui ajoute $v - 1$ de plus) en le sauvegardant dans $T$, puis on restaure $N$. Total ajouté pendant le tour : $1 + (v - 1) = v$.

Registres : $N$ (entrée $n$), $S$ (résultat), $T$ (sauvegarde).

```regmachine
%% n(n+1)/2 : à chaque tour, on ajoute à S la valeur courante de N, puis N diminue de 1
debut -> B @ 0,0
B: N- -> s1 | 0 -> fin @ 0,1
s1: S+ -> C @ 0,2
C: N- -> s2 | 0 -> R @ 0,3
s2: S+ -> t1 @ 0,4
t1: T+ -> C @ 0,5
R: T- -> n1 | 0 -> B @ 1,3
n1: N+ -> R @ 1,4
fin @ 1,1
```

La même machine en texte :

```text
B : N-  (si 0 -> fin)     // tour principal : N passe de v à v-1
    S+                     // on ajoute 1 à S
C : N-  (si 0 -> R)        // copie : N vidé dans S et dans T
    S+ ; T+ ; retour à C
R : T-  (si 0 -> B)        // restauration : T vidé dans N
    N+ ; retour à R
```

**Trace pour $n = 3$** (valeurs à chaque passage en $B$) :

| passage en $B$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $N$ | 3 | 2 | 1 | 0 |
| $S$ | 0 | 3 | 5 | 6 |
| $T$ | 0 | 0 | 0 | 0 |

On ajoute 3, puis 2, puis 1 : $S = 6 = \frac{3 \times 4}{2}$ ✓. On remarque que $S + \frac{N(N+1)}{2}$ vaut toujours 6 : $0 + 6$, $3 + 3$, $5 + 1$, $6 + 0$. C’est l’invariant.

> [!thm] Correction par invariant
> **Invariant** au sommet $B$ : $T = 0$ et $S + \dfrac{N(N+1)}{2} = \dfrac{n(n+1)}{2}$.
>
> **Initialisation** : au premier passage, $N = n$, $S = T = 0$, et $0 + \frac{n(n+1)}{2} = \frac{n(n+1)}{2}$ ✓.
>
> **Hérédité** : supposons qu’on passe en $B$ avec $N = v > 0$, $S = s$, $T = 0$ et l’invariant vrai. Le sommet $N^-$ donne $N = v - 1$ ; $S^+$ donne $S = s + 1$. La boucle de copie vide $N$ en ajoutant $v - 1$ à $S$ et à $T$ : $S = s + v$, $T = v - 1$, $N = 0$. La restauration vide $T$ dans $N$ : $N = v - 1$, $T = 0$. Au passage suivant en $B$ :
> $$
> S + \frac{N(N+1)}{2} = s + v + \frac{(v-1)v}{2} = s + \frac{2v + v^2 - v}{2} = s + \frac{v(v+1)}{2}
> $$
> qui vaut $\frac{n(n+1)}{2}$ par hypothèse ✓.
>
> **Sortie** : on sort par l’arc 0 de $B$ quand $N = 0$ ; l’invariant donne $S + 0 = \frac{n(n+1)}{2}$ ✓.
>
> **Terminaison** : les boucles internes vident un registre de valeur finie ; $N$ diminue de 1 à chaque tour principal, il y a donc exactement $n$ tours. ∎

### Session 2 2026 : calculer $2^n$

**L’idée** : $2^n = 2 \times 2 \times \dots \times 2$ ($n$ fois). On met $R$ à 1 ($= 2^0$), puis on **double** $R$ exactement $n$ fois. Doubler $R$ : vider $R$ dans $T$ avec **deux** $T^+$ par $R^-$ (donc $T = 2R$), puis vider $T$ dans $R$.

```regmachine
%% 2ⁿ : R part de 1 et est doublé N fois
debut -> P @ 0,0
P: R+ -> B @ 0,1
B: N- -> D | 0 -> fin @ 0,2
D: R- -> t1 | 0 -> E @ 0,3
t1: T+ -> t2 @ 0,4
t2: T+ -> D @ 0,5
E: T- -> r1 | 0 -> B @ 1,3
r1: R+ -> E @ 1,4
fin @ 1,2
```

```text
début -> R+ -> B : N-  (si 0 -> fin)
D : R-  (si 0 -> E) ; T+ ; T+ ; retour à D     // T = 2R, R = 0
E : T-  (si 0 -> B) ; R+ ; retour à E          // R = T, T = 0
```

- **Invariant** en $B$ : $T = 0$ et $R = 2^{n - N}$.
- **Initialisation** : $R = 1 = 2^0$ et $N = n$, donc $2^{n - n} = 1$ ✓.
- **Hérédité** : un tour fait $N \leftarrow N - 1$ et $R \leftarrow 2R = 2 \cdot 2^{n - N} = 2^{n - (N-1)}$ ✓.
- **Sortie** : $N = 0$, donc $R = 2^n$ ✓.
- **Trace** pour $n = 3$ : $(N, R) = (3, 1), (2, 2), (1, 4), (0, 8)$.

### TD 3 : produit et division (invariants)

- **Produit** $R_3 = a \times b$ : boucle externe sur $R_2^-$ ; dedans, boucle $R_1^- / R_3^+ / R_4^+$ (ajouter $a$ à $R_3$ en sauvegardant dans $R_4$), puis boucle $R_4^- / R_1^+$ (restaurer $R_1$), retour à $R_2^-$. **Invariant** en haut de la boucle externe : $R_1 = a$, $R_4 = 0$, $R_3 = a\,(b - R_2)$ (on a déjà fait $b - R_2$ tours, chacun ajoutant $a$). À la sortie, $R_2 = 0$ donc $R_3 = ab$.
- **Division** de $a$ par $b \neq 0$ : on soustrait $b$ de $a$ unité par unité en comptant dans $R_4$ ; si $R_b$ se vide d’abord, quotient + 1 et on restaure $R_b$ ; si $R_a$ se vide d’abord, le reste est dans $R_4$. **Invariant** : $a = b\,q + R_a + R_4$. Si $b = 0$, la machine ne s’arrête pas : elle calcule une **fonction partielle**.

## Simulation par une machine de Turing

> [!thm] Tout ce que calcule une machine à registres, une machine de Turing le calcule
> Une machine à registres se simule par une MT à **plusieurs bandes** :
> - alphabet **unaire** : la valeur $k$ s’écrit $\underbrace{1 \cdots 1}_{k}$ ;
> - **une bande par registre** ;
> - **un état par sommet** du graphe.
>
> $R^-$ : si la tête lit 1, l’effacer et avancer ; si elle lit □, prendre la sortie 0. $R^+$ : écrire un 1 (à gauche du bloc). Chaque pas de la machine à registres devient un pas de la MT.

```mermaid
%% Correspondance entre les deux modèles
flowchart LR
  subgraph MR["Machine à registres"]
    R1["registre R₁ = 3"]
    S1["sommet R₁⁻"]
  end
  subgraph MT["Machine de Turing"]
    B1["bande 1 : 111"]
    Q1["état q"]
  end
  R1 -.-> B1
  S1 -.-> Q1
```

Exemple du cours, l’addition $(a, b) \mapsto (a + b, 0)$ en MT unaire à deux bandes ($q_b$ initial, $x$ = 1 ou □) :

$$
(q_a, 1, 1, L, x, x, N, q_a),\ (q_a, \square, 1, N, x, x, N, q_b),\ (q_b, x, x, N, 1, \square, R, q_a),\ (q_b, x, x, N, \square, \square, N, q_f)
$$

**Lecture** : en $q_b$ (le sommet $R_2^-$), si la bande 2 a un 1, on l’efface et on avance (on décrémente $R_2$), et on passe en $q_a$ ($R_1^+$) ; en $q_a$, on ajoute un 1 à gauche du bloc de la bande 1 (on se décale à gauche sur les 1, et le premier blanc devient 1), puis on revient en $q_b$. Quand la bande 2 est vide, on va en $q_f$.

Réciproquement, les machines à registres sont aussi puissantes que les MT : les deux modèles calculent les mêmes fonctions (Church-Turing).

> [!exam] À retenir
> - $R^+$ : +1 ; $R^-$ : −1, ou sortie 0 si le registre est vide (toujours deux sorties).
> - Une boucle = une colonne. Transfert : vide la source. Copie : deux $^+$ (résultat + sauvegarde $T$) puis restauration. $k$ sommets $Y^+$ pour multiplier par $k$.
> - Preuve : **invariant** en haut de la boucle principale (initialisation, hérédité, sortie) + **variant** (le compteur diminue) + une trace sur une petite valeur.
> - $\frac{n(n+1)}{2}$ : invariant $S + \frac{N(N+1)}{2} = \frac{n(n+1)}{2}$. $2^n$ : invariant $R = 2^{n-N}$.
> - Simulation par MT : unaire, une bande par registre, un état par sommet.
