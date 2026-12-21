@@ id=annale23-graphe title="Annale 2023 : le graphe à 7 sommets"
Une $k$-clique est un ensemble de $k$ sommets reliés deux à deux.

Arêtes : 1–2, 2–3, 3–4, 4–5, 5–6, 6–7, 7–1 (le contour) et 7–3, 7–4, 7–5, 6–3, 6–4, 5–3 (les diagonales).

```svg Le graphe de l’exercice (7 sommets, 13 arêtes)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 280" width="500"><path d="M170,30 L256,71" class="ln"/><path d="M256,71 L277,164" class="ln"/><path d="M84,71 L170,30" class="ln"/><path d="M277,164 L218,239" class="ln"/><path d="M218,239 L122,239" class="ln"/><path d="M122,239 L63,164" class="ln"/><path d="M63,164 L84,71" class="ln"/><path d="M84,71 L277,164" class="ln"/><path d="M84,71 L218,239" class="ln"/><path d="M84,71 L122,239" class="ln"/><path d="M63,164 L277,164" class="ln"/><path d="M63,164 L218,239" class="ln"/><path d="M122,239 L277,164" class="ln"/><circle cx="170" cy="30" r="16" class="box"/><text x="170" y="35" text-anchor="middle">1</text><circle cx="256" cy="71" r="16" class="box"/><text x="256" y="76" text-anchor="middle">2</text><circle cx="277" cy="164" r="16" class="box"/><text x="277" y="169" text-anchor="middle">3</text><circle cx="218" cy="239" r="16" class="box"/><text x="218" y="244" text-anchor="middle">4</text><circle cx="122" cy="239" r="16" class="box"/><text x="122" y="244" text-anchor="middle">5</text><circle cx="63" cy="164" r="16" class="box"/><text x="63" y="169" text-anchor="middle">6</text><circle cx="84" cy="71" r="16" class="box"/><text x="84" y="76" text-anchor="middle">7</text></svg>
```

@@ id=annale25-castor title="Annale 2025, exercice D : le castor affairé"
Alphabet $\{1\}$ ; on part d’une bande entièrement blanche dans l’état $q_0$, et la machine s’arrête en atteignant $q_f$. $T(M)$ est le nombre de transitions avant l’arrêt (0 si la machine ne s’arrête jamais) ; $\mathcal{M}_n$ est l’ensemble des machines à $n$ états non finaux, et $\beta(n) = \max_{M \in \mathcal{M}_n} T(M)$. Q8. Exécuter la machine $B_2$ jusqu’à son arrêt : contenu final de la bande, valeur de $T(B_2)$. Q9. Montrer que $\beta(2) \ge 6$. Q10. Soit $M \in \mathcal{M}_n$ ; on suppose $\beta(n)$ connu : montrer qu’on peut déterminer si $M$ s’arrête. Q11. En déduire que $\beta$ n’est pas calculable.

Machine $B_2$ (alphabet $\{1\}$, départ sur bande blanche dans l’état $q_0$, arrêt en $q_f$) :

| | □ | 1 |
|---|---|---|
| $q_0$ | $(q_1, \square, L)$ | $(q_f, 1, L)$ |
| $q_1$ | $(q_0, 1, R)$ | $(q_1, 1, L)$ |

@@ id=annale25-nn1 title="Annale 2025 : la machine à registres calculant n(n+1)/2"
Registres : $N$ (entrée $n$), $S$ (résultat), $T$ (sauvegarde). Un sommet $X^-$ a deux sorties : la flèche normale si $X > 0$ (on retire 1), la flèche « 0 » si $X = 0$.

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

@@ id=session26-2n title="Session 2 2026 : la machine à registres calculant 2ⁿ"
Registres : $N$ (entrée $n$), $R$ (résultat), $T$ (registre de travail). Un sommet $X^-$ a deux sorties : la flèche normale si $X > 0$ (on retire 1), la flèche « 0 » si $X = 0$.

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

@@ id=td2-ex4 title="TD 2, exercice 4 : la machine à étudier"
Machine de Turing sur $\Sigma = \{a, b\}$ (A et B sont des lettres de marquage, □ le blanc ; une case vide = pas de transition, la machine rejette) :

| | a | b | A | B | □ |
|---|---|---|---|---|---|
| $q_0$ | $(q_1, A, R)$ | $(q_{rej}, b, R)$ | | $(q_4, B, R)$ | $(q_{acc}, □, R)$ |
| $q_1$ | $(q_1, a, R)$ | $(q_2, B, R)$ | | $(q_1, B, R)$ | $(q_{rej}, □, R)$ |
| $q_2$ | $(q_{rej}, a, R)$ | $(q_3, B, L)$ | | | $(q_{rej}, □, R)$ |
| $q_3$ | $(q_3, a, L)$ | | $(q_0, A, R)$ | $(q_3, B, L)$ | |
| $q_4$ | $(q_{rej}, a, R)$ | $(q_{rej}, b, R)$ | | $(q_4, B, R)$ | $(q_{acc}, □, R)$ |

@@ id=td3-soustraction title="TD 3, exercice 1 : soustraction m − n (version 1)"
Construire une machine à registres qui calcule $m - n$, où $m, n$ sont deux entiers positifs tels que $m \ge n$.

```regmachine
%% Soustraction, version 1 : R₃ = R₁ − R₂
debut -> a @ 0,0
a: R1- -> b | 0 -> c @ 0,1
b: R3+ -> a @ 0,2
c: R2- -> d | 0 -> fin @ 1,1
d: R3- -> c | 0 -> fin @ 1,2
fin @ 2,1
```

@@ id=td3-div2 title="TD 3, exercice 4 : quotient et reste de la division par 2"
Construire une machine à registres qui calcule le reste et le quotient de la division euclidienne d’un entier $n$ par 2.

```regmachine
%% Quotient (R₂) et reste (R₃) de la division par 2
debut -> a @ 0,0
a: R1- -> b | 0 -> fin @ 0,1
b: R1- -> c | 0 -> d @ 0,2
c: R2+ -> a @ 0,3
d: R3+ -> fin @ 1,2
fin @ 1,1
```

@@ id=td3-produit title="TD 3, exercice 5 : le produit de deux entiers"
Construire une machine à registres calculant le produit de deux entiers naturels.

```regmachine
%% Produit : R₃ = R₁ × R₂, avec sauvegarde dans R₄ et restauration de R₁
debut -> a @ 0,0
a: R2- -> b | 0 -> fin @ 0,1
b: R1- -> c | 0 -> e @ 0,2
c: R3+ -> d @ 0,3
d: R4+ -> b @ 0,4
e: R4- -> f | 0 -> a @ 1,2
f: R1+ -> e @ 1,3
fin @ 2,1
note "(**)" @ -0.8,3
note "(*)" @ 1.6,2.5
```

@@ id=td3-division title="TD 3, exercice 6 : division euclidienne"
Construire une machine à registres qui calcule le reste et le quotient de la division euclidienne d’un entier $a$ par $b \neq 0$.

```regmachine
%% Division : R₃ = quotient, R₁ = reste (avec R₁ = a, R₂ = b au départ)
debut -> a @ 0,0
a: R2- -> b | 0 -> d @ 0,1
b: R1- -> c | 0 -> f @ 0,2
c: R4+ -> a @ 0,3
d: R3+ -> e @ 1,1
e: R4- -> g | 0 -> a @ 2,1
g: R2+ -> e @ 2,2
f: R4- -> h | 0 -> fin @ 1,3
h: R1+ -> f @ 1,4
fin @ 2,3
```

@@ id=annale23-mt01 title="Annale 2023, exercice A : la machine « nombre pair de facteurs 01 »"
$A = \{0, 1\}$ et $L$ est l’ensemble des mots contenant un nombre **pair** de facteurs `01` (zéro compte comme pair). Q1. Écrire une machine de Turing qui accepte $w \in A^*$ si et seulement si $w \in L$. Q2. Le langage $L$ est-il décidable ?

Une machine qui convient :

```automaton
%% Les 4 états : (parité du nombre de 01, dernier symbole = 0 ?) ; en vert, les états où le blanc final mène à q_y
state q₀ "pair" @ 0,0 initial accept
state q₁ "pair, 0" @ 1,0 accept
state q₂ "impair" @ 1,1
state q₃ "impair, 0" @ 0,1
q₀ -> q₀ : 1
q₀ -> q₁ : 0
q₁ -> q₁ : 0
q₁ -> q₂ : 1 (un 01 de plus)
q₂ -> q₂ : 1 loop=bottom
q₂ -> q₃ : 0
q₃ -> q₃ : 0 loop=bottom
q₃ -> q₀ : 1 (un 01 de plus)
```

@@ id=td2-copie title="TD 2, exercice 3 : la machine qui copie un mot sur {a}"
La machine transforme $w$ en $w\,□\,w$ : elle **marque** la prochaine lettre à copier ($a \to A$), va **écrire** un `a` au bout de la copie, **revient** jusqu’à la dernière marque, et recommence. À la fin, elle **démarque** tout ($A \to a$).

| | a | A | □ | Rôle |
|---|---|---|---|---|
| $q_0$ | $(q_1, A, R)$ | | $(q_5, □, L)$ | marquer la lettre suivante, ou finir |
| $q_1$ | $(q_1, a, R)$ | | $(q_2, □, R)$ | traverser l’original |
| $q_2$ | $(q_2, a, R)$ | | $(q_3, a, L)$ | traverser la copie, écrire un a au bout |
| $q_3$ | $(q_3, a, L)$ | | $(q_4, □, L)$ | revenir jusqu’au séparateur |
| $q_4$ | $(q_4, a, L)$ | $(q_0, A, R)$ | | revenir jusqu’à la dernière marque |
| $q_5$ | | $(q_5, a, L)$ | $(q_f, □, R)$ | démarquer |


@@ id=td2-reste title="TD 2, exercice 2 : quotient et reste de la division par 2"
> [!enonce] Énoncé
> Soit $n > 1$ écrit en binaire. Construire une MT qui calcule le quotient de la division euclidienne de $n$ par 2, puis une qui en calcule le reste.

**Rappel.** Écrivons $n$ en binaire : $n = (b_k \dots b_1 b_0)_2$. Alors $n = 2 \times (b_k \dots b_1)_2 + b_0$. Donc :
- le **quotient** de $n$ par 2 est $n$ **sans son dernier bit** ;
- le **reste** est **le dernier bit** $b_0$.

Exemple : $11 = 1011_2$, quotient $101_2 = 5$, reste $1$ ($11 = 2 \times 5 + 1$ ✓).

**Machine du quotient** : aller au bout, revenir d’une case et effacer le dernier bit.

| Quotient | 0 | 1 | □ |
|---|---|---|---|
| $q_0$ (aller au bout) | $(q_0, 0, R)$ | $(q_0, 1, R)$ | $(q_1, □, L)$ |
| $q_1$ (effacer le dernier bit) | $(q_f, □, N)$ | $(q_f, □, N)$ | |

**Machine du reste** : aller au bout, garder le dernier bit, puis effacer tout ce qui est à sa gauche.

| Reste | 0 | 1 | □ |
|---|---|---|---|
| $q_0$ (aller au bout) | $(q_0, 0, R)$ | $(q_0, 1, R)$ | $(q_1, □, L)$ |
| $q_1$ (garder le dernier bit) | $(q_2, 0, L)$ | $(q_2, 1, L)$ | |
| $q_2$ (effacer le reste) | $(q_2, □, L)$ | $(q_2, □, L)$ | $(q_f, □, R)$ |

**Trace sur 1011** ($n = 11$), avec la notation des configurations (l’état est écrit juste avant la case lue) :
