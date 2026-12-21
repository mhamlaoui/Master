## Pourquoi ce chapitre ?

Le but final du cours est de montrer qu’il existe des problèmes qu’**aucun programme** ne peut résoudre. Le premier argument, le plus simple, est un argument de **comptage** : il y a « moins » de programmes que de problèmes. Mais les deux ensembles sont infinis ! Il faut donc apprendre à **comparer des infinis**. C’est l’objet de ce chapitre : on verra qu’il existe des infinis « numérotables » (dénombrables) et des infinis strictement plus gros.

## Rappels : injection, surjection, bijection

Une **fonction** $f : A \to B$ associe à chaque élément $x$ de l’ensemble de départ $A$ **un seul** élément $f(x)$ de l’ensemble d’arrivée $B$. Trois propriétés comptent :

- **injective** : deux éléments différents ont toujours des images différentes. Autrement dit, si $f(x) = f(y)$, alors $x = y$. Image : chaque élément d’arrivée reçoit **au plus une** flèche.
- **surjective** : chaque élément de $B$ est l’image d’au moins un élément de $A$ (il a un **antécédent**). Image : chaque élément d’arrivée reçoit **au moins une** flèche.
- **bijective** : à la fois injective et surjective. Chaque élément d’arrivée reçoit **exactement une** flèche : les deux ensembles sont « appariés » un à un.

```svg Injection, surjection, bijection (chaque point de gauche envoie une flèche)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 225" width="660">
<defs><marker id="ah-den1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<ellipse cx="50" cy="113" rx="30" ry="60" class="box"/><ellipse cx="150" cy="113" rx="30" ry="75" class="box2"/>
<circle cx="50" cy="78" r="4" class="fill-line"/><circle cx="50" cy="113" r="4" class="fill-line"/><circle cx="50" cy="148" r="4" class="fill-line"/>
<circle cx="150" cy="63" r="4" class="fill-line"/><circle cx="150" cy="96" r="4" class="fill-line"/><circle cx="150" cy="129" r="4" class="fill-line"/><circle cx="150" cy="162" r="4" class="fill-line"/>
<path d="M54,78 L144,65" class="ln" marker-end="url(#ah-den1)"/><path d="M54,113 L144,128" class="ln" marker-end="url(#ah-den1)"/><path d="M54,148 L144,161" class="ln" marker-end="url(#ah-den1)"/>
<text x="100" y="208" text-anchor="middle">injective</text>
<text x="100" y="22" text-anchor="middle" class="small">au plus une flèche par point</text>
<ellipse cx="270" cy="113" rx="30" ry="75" class="box"/><ellipse cx="370" cy="113" rx="30" ry="60" class="box2"/>
<circle cx="270" cy="63" r="4" class="fill-line"/><circle cx="270" cy="96" r="4" class="fill-line"/><circle cx="270" cy="129" r="4" class="fill-line"/><circle cx="270" cy="162" r="4" class="fill-line"/>
<circle cx="370" cy="78" r="4" class="fill-line"/><circle cx="370" cy="113" r="4" class="fill-line"/><circle cx="370" cy="148" r="4" class="fill-line"/>
<path d="M274,63 L364,77" class="ln" marker-end="url(#ah-den1)"/><path d="M274,96 L364,111" class="ln" marker-end="url(#ah-den1)"/><path d="M274,129 L364,115" class="ln" marker-end="url(#ah-den1)"/><path d="M274,162 L364,149" class="ln" marker-end="url(#ah-den1)"/>
<text x="320" y="208" text-anchor="middle">surjective</text>
<text x="320" y="22" text-anchor="middle" class="small">au moins une flèche par point</text>
<ellipse cx="490" cy="113" rx="30" ry="60" class="box"/><ellipse cx="590" cy="113" rx="30" ry="60" class="box2"/>
<circle cx="490" cy="78" r="4" class="fill-line"/><circle cx="490" cy="113" r="4" class="fill-line"/><circle cx="490" cy="148" r="4" class="fill-line"/>
<circle cx="590" cy="78" r="4" class="fill-line"/><circle cx="590" cy="113" r="4" class="fill-line"/><circle cx="590" cy="148" r="4" class="fill-line"/>
<path d="M494,78 L584,112" class="ln" marker-end="url(#ah-den1)"/><path d="M494,113 L584,80" class="ln" marker-end="url(#ah-den1)"/><path d="M494,148 L584,148" class="ln" marker-end="url(#ah-den1)"/>
<text x="540" y="208" text-anchor="middle">bijective</text>
<text x="540" y="22" text-anchor="middle" class="small">exactement une flèche par point</text>
</svg>
```

**Pourquoi c’est utile pour compter.** Pour des ensembles **finis** : une injection $A \to B$ montre que $A$ a au plus autant d’éléments que $B$ (chaque élément de $A$ « occupe » une place différente dans $B$) ; une surjection $A \to B$ montre que $A$ en a au moins autant ; une bijection montre qu’ils en ont autant. On **garde ces définitions pour les ensembles infinis** : c’est ainsi qu’on les compare.

## Qu’est-ce qu’un ensemble dénombrable ?

**Image** : un ensemble est dénombrable si l’on peut distribuer des **tickets numérotés** 0, 1, 2, … à ses éléments, un ticket différent par élément. On n’est pas obligé d’utiliser tous les tickets.

> [!def] Dénombrable
> Un ensemble $D$ est **dénombrable** s’il est fini, ou s’il est en bijection avec $\mathbb{N} = \{0, 1, 2, \dots\}$ (on dit alors **infini dénombrable**).

Distribuer des tickets différents, c’est exactement donner une **injection** $D \to \mathbb N$. Faire une **liste** $d_0, d_1, d_2, \dots$ qui contient tout le monde, c’est donner une **surjection** $\mathbb N \to D$. Le cours montre que ces trois points de vue reviennent au même.

> [!thm] Trois caractérisations équivalentes (cours 0.1)
> 1. $D$ est dénombrable ;
> 2. il existe une **injection** $D \to \mathbb{N}$ (chaque élément reçoit un numéro, tous différents) ;
> 3. il existe une **surjection** $\mathbb{N} \to D$ (la liste $d_0, d_1, d_2, \dots$ contient tout le monde, éventuellement avec des répétitions), pour $D$ non vide.

**Pourquoi (2) entraîne (1).** Si chaque élément a un numéro différent, on peut les ranger par numéro croissant ; certains numéros ne sont pas utilisés (des « trous ») : on renumérote $0, 1, 2, \dots$ en sautant les trous. On obtient une bijection avec $\mathbb N$ (ou avec $\{0, \dots, n-1\}$ si $D$ est fini).

**Pourquoi (3) entraîne (1).** Dans une liste avec répétitions, on garde pour chaque élément **le plus petit numéro** où il apparaît : cela donne une injection, et on est ramené au cas (2).

> [!tip] Le sens des flèches (on se trompe souvent)
> - Pour montrer que $D$ **est** dénombrable : une **injection depuis $D$** (vers $\mathbb{N}$ ou vers un dénombrable connu), ou une **surjection vers $D$** (depuis un dénombrable).
> - Pour montrer qu’il **ne l’est pas** : la diagonale, ou bien montrer que $D$ contient un ensemble non dénombrable connu.

| Dénombrables | Non dénombrables |
|---|---|
| $\mathbb{N}$, $\mathbb{Z}$, $\mathbb{Q}$, $\mathbb{N} \times \mathbb{N}$, $\mathbb{N}^k$ | $\mathbb{R}$, $]0, 1[$, $\mathbb{R} \setminus \mathbb{Q}$ |
| $A^*$ (mots finis sur un alphabet fini) | $\mathcal{P}(\mathbb{N})$, l’ensemble des langages $\mathcal{P}(A^*)$ |
| programmes C, machines de Turing, graphes finis | suites binaires infinies $\{0,1\}^{\mathbb{N}}$, fonctions $\mathbb{N} \to \{0,1\}$ |
| langages RE, langages décidables | langages non RE |

## Les outils de base (à savoir redémontrer)

### Une partie d’un ensemble dénombrable est dénombrable

**Énoncé.** Si $A$ est dénombrable et $B \subseteq A$, alors $B$ est dénombrable.

**Idée.** Si tous les éléments de $A$ ont un ticket différent, ceux de $B$ en ont un aussi (le même) !

**Preuve.** Soit $f : A \to \mathbb{N}$ injective. La restriction de $f$ à $B$ (on n’applique $f$ qu’aux éléments de $B$) est encore injective : deux éléments différents de $B$ sont deux éléments différents de $A$, donc ont des images différentes. ∎

### $\mathbb{Z}$ est dénombrable

On numérote en **alternant** : $0, 1, -1, 2, -2, 3, \dots$, c’est-à-dire $f(n) = -n/2$ si $n$ est pair, $(n+1)/2$ si $n$ est impair (détaillé dans le chapitre sur les démonstrations). Commencer par « tous les positifs » ne marcherait pas : on n’arriverait jamais aux négatifs.

### La réunion de deux dénombrables est dénombrable

**Idée.** On donne à $A$ les tickets **pairs** et à $B$ les tickets **impairs** : ils ne peuvent pas se chevaucher.

**Preuve.** Soient $f_A : A \to \mathbb N$ et $f_B : B \to \mathbb N$ injectives. On pose

$$
g(x) = \begin{cases} 2 f_A(x) & \text{si } x \in A \\ 2 f_B(x) + 1 & \text{si } x \in B \setminus A \end{cases}
$$

Les éléments communs à $A$ et $B$ sont traités dans le premier cas uniquement, pour ne pas leur donner deux numéros. $g$ est injective : deux éléments de $A$ ont des images paires différentes (car $f_A$ est injective), deux éléments de $B \setminus A$ des images impaires différentes, et un nombre pair n’est jamais égal à un nombre impair. ∎

**L’intersection** $A \cap B$ est une partie de $A$ : dénombrable.

### $\mathbb{N} \times \mathbb{N}$ est dénombrable : la numérotation de Cantor

$\mathbb N \times \mathbb N$ est l’ensemble des couples $(i, j)$ d’entiers. On les place dans un tableau infini (ligne $i$, colonne $j$). Les numéroter ligne par ligne ne marche pas : la première ligne est infinie, on ne passerait jamais à la deuxième. L’astuce : parcourir le tableau **diagonale par diagonale**.

```svg La numérotation de Cantor : on parcourt les diagonales (i + j constant)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 260" width="470">
<defs><marker id="ah-den2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs>
<text x="170" y="22" text-anchor="middle" class="small">j →</text>
<text x="40" y="150" class="small">i ↓</text>
<text x="100" y="45" text-anchor="middle" class="small">0</text><text x="150" y="45" text-anchor="middle" class="small">1</text><text x="200" y="45" text-anchor="middle" class="small">2</text><text x="250" y="45" text-anchor="middle" class="small">3</text>
<text x="70" y="78" text-anchor="middle" class="small">0</text><text x="70" y="128" text-anchor="middle" class="small">1</text><text x="70" y="178" text-anchor="middle" class="small">2</text><text x="70" y="228" text-anchor="middle" class="small">3</text>
<g>
<circle cx="100" cy="73" r="15" class="acc"/><circle cx="150" cy="73" r="15" class="box"/><circle cx="200" cy="73" r="15" class="box"/><circle cx="250" cy="73" r="15" class="box"/>
<circle cx="100" cy="123" r="15" class="box"/><circle cx="150" cy="123" r="15" class="box"/><circle cx="200" cy="123" r="15" class="box"/><circle cx="250" cy="123" r="15" class="box"/>
<circle cx="100" cy="173" r="15" class="box"/><circle cx="150" cy="173" r="15" class="box"/><circle cx="200" cy="173" r="15" class="box"/>
<circle cx="100" cy="223" r="15" class="box"/><circle cx="150" cy="223" r="15" class="box"/>
</g>
<text x="100" y="78" text-anchor="middle">0</text><text x="150" y="78" text-anchor="middle">1</text><text x="200" y="78" text-anchor="middle">3</text><text x="250" y="78" text-anchor="middle">6</text>
<text x="100" y="128" text-anchor="middle">2</text><text x="150" y="128" text-anchor="middle">4</text><text x="200" y="128" text-anchor="middle">7</text><text x="250" y="128" text-anchor="middle">11</text>
<text x="100" y="178" text-anchor="middle">5</text><text x="150" y="178" text-anchor="middle">8</text><text x="200" y="178" text-anchor="middle">12</text>
<text x="100" y="228" text-anchor="middle">9</text><text x="150" y="228" text-anchor="middle">13</text>
<path d="M140,82 L112,114" class="ln-acc" marker-end="url(#ah-den2)"/>
<path d="M190,82 L162,114" class="ln-acc" marker-end="url(#ah-den2)"/><path d="M140,132 L112,164" class="ln-acc" marker-end="url(#ah-den2)"/>
<path d="M240,82 L212,114" class="ln-acc" marker-end="url(#ah-den2)"/><path d="M190,132 L162,164" class="ln-acc" marker-end="url(#ah-den2)"/><path d="M140,182 L112,214" class="ln-acc" marker-end="url(#ah-den2)"/>
<text x="290" y="90" class="small">diagonale s = i + j :</text>
<text x="290" y="110" class="small">s = 0 : (0,0) → 0</text>
<text x="290" y="130" class="small">s = 1 : (0,1) → 1, (1,0) → 2</text>
<text x="290" y="150" class="small">s = 2 : (0,2) → 3, (1,1) → 4,</text>
<text x="290" y="168" class="small">        (2,0) → 5</text>
<text x="290" y="190" class="small">s = 3 : 6, 7, 8, 9</text>
</svg>
```

> [!thm] $\mathbb{N} \times \mathbb{N}$ est dénombrable (cours 0.3)
> La fonction de Cantor
> $$
> \pi(i, j) = \frac{(i + j)(i + j + 1)}{2} + i
> $$
> est une bijection de $\mathbb N \times \mathbb N$ sur $\mathbb N$.

**D’où vient la formule ?** Posons $s = i + j$ : le couple $(i, j)$ est sur la diagonale numéro $s$.

1. La diagonale $s$ contient $s + 1$ cases : $(0, s), (1, s-1), \dots, (s, 0)$.
2. **Avant** la diagonale $s$, il y a les diagonales $0, 1, \dots, s-1$, qui contiennent $1 + 2 + \dots + s$ cases. Cette somme vaut $\dfrac{s(s+1)}{2}$ (formule de Gauss : on additionne la liste à l’envers, $(1 + s) + (2 + (s-1)) + \dots$, ce qui donne $s$ fois $s + 1$, soit deux fois la somme).
3. Les numéros $0, 1, \dots, \frac{s(s+1)}{2} - 1$ sont donc pris par les diagonales précédentes. Sur la diagonale $s$, on avance avec $i$ croissant : la case $(i, j)$ est la $i$-ième (en comptant à partir de 0).

D’où $\pi(i, j) = \frac{s(s+1)}{2} + i$ avec $s = i + j$. Exemple : $(1, 2)$ est sur la diagonale $s = 3$, précédée de $1 + 2 + 3 = 6$ cases, et c’est la case numéro $i = 1$ de sa diagonale : $\pi(1, 2) = 6 + 1 = 7$ ✓ (voir le dessin).

**Conséquences immédiates.**

- **Produit** $A \times B$ de deux dénombrables : $(a, b) \mapsto \pi(f_A(a), f_B(b))$ est injective (composée d’injections).
- **Réunion d’une infinité dénombrable** d’ensembles dénombrables $\bigcup_{n} A_n$ : pour un élément $x$, on note $n(x)$ le **plus petit** $n$ tel que $x \in A_n$, et on lui associe le couple $(n(x), f_{n(x)}(x))$. Cette application vers $\mathbb N \times \mathbb N$ est injective, donc la réunion est dénombrable.
- **$\mathbb{Q}$** : tout rationnel s’écrit de façon unique $p/q$ avec $p \in \mathbb{Z}$, $q \geq 1$ et la fraction irréductible ; $p/q \mapsto (p, q)$ injecte $\mathbb{Q}$ dans $\mathbb{Z} \times \mathbb{N}$, qui est dénombrable.

### Les mots, les programmes et les machines sont dénombrables

Un **mot** est une suite finie de lettres prises dans un **alphabet** fini $A$ (par exemple $A = \{a, b\}$). $A^*$ désigne l’ensemble de tous les mots.

**Pourquoi $A^*$ est dénombrable.** Les mots de longueur $n$ sont en nombre **fini** : $|A|^n$ (on choisit chacune des $n$ lettres parmi $|A|$). $A^*$ est la réunion, pour $n = 0, 1, 2, \dots$, de ces ensembles finis : c’est une réunion dénombrable d’ensembles finis, donc dénombrable.

Concrètement, on les numérote dans l’**ordre militaire** : d’abord par **longueur**, puis dans l’ordre alphabétique à longueur égale :

$$
\varepsilon,\ a,\ b,\ aa,\ ab,\ ba,\ bb,\ aaa,\ aab,\ \dots
$$

($\varepsilon$ désigne le mot vide, de longueur 0.)

> [!warn] L’ordre du dictionnaire ne marche pas
> Dans le dictionnaire, $a, aa, aaa, \dots$ viennent tous avant $b$ : on n’atteindrait **jamais** $b$. L’ordre militaire garantit que chaque mot n’a qu’un nombre **fini** de mots avant lui, donc reçoit un numéro.

**Programmes et machines.** Un programme C est un texte, c’est-à-dire un mot fini sur l’alphabet ASCII : l’ensemble des programmes est une partie de ASCII$^*$, donc dénombrable. De même, une machine de Turing se décrit par un mot fini $\langle M \rangle$ (son code) : **les machines de Turing forment un ensemble dénombrable**.

## Les ensembles qui ne sont pas dénombrables

### Les suites binaires infinies : l’argument diagonal

Une **suite binaire infinie** est une suite $s = (s_0, s_1, s_2, \dots)$ où chaque $s_k$ vaut 0 ou 1, par exemple $0110100\ldots$

> [!thm] Les suites binaires infinies ne forment pas un ensemble dénombrable (TD 1 ex. 5)
> **Preuve par l’absurde.** Supposons qu’on puisse les ranger en une liste $s_0, s_1, s_2, \dots$, avec $s_n = (s_{n,0}, s_{n,1}, s_{n,2}, \dots)$. Construisons la suite $t$ définie par $t_n = 1 - s_{n,n}$ : on lit la **diagonale** $s_{0,0}, s_{1,1}, s_{2,2}, \dots$ et on **inverse** chaque chiffre. $t$ est une suite binaire infinie, donc elle est dans la liste : $t = s_k$ pour un certain $k$. Mais alors $t_k = s_{k,k}$, alors que par construction $t_k = 1 - s_{k,k} \neq s_{k,k}$. Contradiction. ∎

```svg La suite t diffère de chaque suite de la liste, au moins sur la diagonale
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" width="400">
<text x="20" y="40" class="small">s₀</text><text x="20" y="70" class="small">s₁</text><text x="20" y="100" class="small">s₂</text><text x="20" y="130" class="small">s₃</text>
<text x="60" y="40" class="mono"><tspan class="t-acc" style="font-weight:bold">0</tspan> 1 1 0 1 …</text>
<text x="60" y="70" class="mono">1 <tspan class="t-acc" style="font-weight:bold">1</tspan> 0 0 0 …</text>
<text x="60" y="100" class="mono">0 0 <tspan class="t-acc" style="font-weight:bold">0</tspan> 1 1 …</text>
<text x="60" y="130" class="mono">1 0 1 <tspan class="t-acc" style="font-weight:bold">1</tspan> 0 …</text>
<text x="80" y="155" class="small">⋮</text>
<text x="20" y="185" class="small t-ko">t</text>
<text x="60" y="185" class="mono t-ko">1 0 1 0 …</text>
<text x="200" y="70" class="small">diagonale : 0, 1, 0, 1, …</text>
<text x="200" y="95" class="small">t = inverse : 1, 0, 1, 0, …</text>
<text x="200" y="130" class="small">t ≠ sₙ en position n,</text>
<text x="200" y="150" class="small">pour tout n</text>
</svg>
```

### Le théorème de Cantor

$\mathcal P(E)$ désigne l’ensemble des **parties** de $E$ (tous ses sous-ensembles). Par exemple $\mathcal P(\{1, 2\}) = \{\varnothing, \{1\}, \{2\}, \{1, 2\}\}$. Pour un ensemble fini de $n$ éléments, $\mathcal P(E)$ en a $2^n$, toujours plus que $n$. Cantor montre que c’est encore vrai pour les ensembles infinis.

> [!thm] Théorème de Cantor (TD 1 ex. 8, cours 0.6)
> Pour tout ensemble $E$, il n’existe **aucune surjection** (donc aucune bijection) $E \to \mathcal{P}(E)$.

**Preuve.** Soit $f : E \to \mathcal{P}(E)$ une fonction quelconque : à chaque $x$, elle associe une partie $f(x)$ de $E$. Construisons la partie

$$
D = \{x \in E \mid x \notin f(x)\}
$$

(les éléments qui **n’appartiennent pas** à la partie qui leur est associée). Montrons que $D$ n’est l’image d’aucun élément. Supposons $f(a) = D$ pour un certain $a$, et demandons-nous si $a \in D$ :

- si $a \in D$, alors par définition de $D$, $a \notin f(a) = D$ : contradiction ;
- si $a \notin D$, alors $a \notin f(a)$, donc par définition $a \in D$ : contradiction.

Dans les deux cas c’est impossible : $D$ n’a pas d’antécédent, $f$ n’est pas surjective. ∎

C’est encore une diagonale : $D$ « diffère » de chaque $f(x)$ sur l’élément $x$ lui-même. En particulier, **$\mathcal{P}(\mathbb{N})$ n’est pas dénombrable**.

### $\mathbb{R}$ n’est pas dénombrable

Il suffit de le montrer pour l’intervalle $]0, 1[$ : si $\mathbb R$ était dénombrable, sa partie $]0, 1[$ le serait aussi.

**Preuve.** Supposons $]0,1[ = \{x_0, x_1, x_2, \dots\}$ et écrivons chaque nombre avec ses décimales : $x_n = 0{,}d_{n,0}\, d_{n,1}\, d_{n,2} \dots$ On construit $y = 0{,}e_0\, e_1\, e_2 \dots$ avec

$$
e_n = \begin{cases} 5 & \text{si } d_{n,n} \neq 5 \\ 4 & \text{si } d_{n,n} = 5 \end{cases}
$$

$y$ est dans $]0, 1[$ et diffère de chaque $x_n$ à la $n$-ième décimale : il n’est pas dans la liste. Contradiction. ∎

> [!warn] Pourquoi seulement 4 et 5 ?
> Un même réel peut avoir deux écritures décimales : $0{,}0999\ldots = 0{,}1$. Si $y$ se terminait par une infinité de 9 ou de 0, il pourrait égaler un $x_n$ écrit autrement. Avec uniquement des 4 et des 5, l’écriture de $y$ est unique et l’argument est solide.

**Les irrationnels** (TD 1 ex. 7) : si $\mathbb{R} \setminus \mathbb{Q}$ était dénombrable, $\mathbb{R} = \mathbb{Q} \cup (\mathbb{R} \setminus \mathbb{Q})$ serait la réunion de deux dénombrables, donc dénombrable. Contradiction.

## La conséquence clé pour l’informatique

Un **langage** sur l’alphabet $A$ est un ensemble de mots, c’est-à-dire une partie de $A^*$. Comme $A^*$ est en bijection avec $\mathbb N$, l’ensemble de tous les langages $\mathcal P(A^*)$ est en bijection avec $\mathcal P(\mathbb N)$ : il **n’est pas dénombrable**.

> [!thm] Il existe des problèmes qu’aucune machine ne résout (cours 0.7)
> Il y a une quantité **dénombrable** de machines de Turing (ou de programmes), mais une quantité **non dénombrable** de langages. L’application $M \mapsto L(M)$ (le langage reconnu par $M$) ne peut donc pas être surjective : certains langages ne sont reconnus par **aucune** machine.

```mermaid
%% Il y a « plus » de langages que de machines
flowchart TB
  M["Machines de Turing : dénombrable"] -- "M ↦ L(M)" --> L["Langages RE : dénombrable"]
  L --> T["Tous les langages P(A*) : non dénombrable"]
  N["Langages non RE : non dénombrable"] --> T
  classDef ko fill:#fffff8,stroke:#000010
  class N ko
```

C’est un argument de **comptage** : il prouve qu’il existe des problèmes insolubles, **sans en donner un seul**. Les chapitres suivants en exhiberont (le langage diagonal, le problème de l’arrêt).

> [!ex] Annale 2025, Q6–Q7
> **Les langages RE (reconnaissables) forment un ensemble dénombrable.** L’application $\Phi : M \mapsto L(M)$ va des machines vers les langages RE, et elle est **surjective** : par définition, tout langage RE est le langage d’au moins une machine. En composant une surjection $\mathbb{N} \to \{\text{machines}\}$ avec $\Phi$, on obtient une surjection de $\mathbb{N}$ sur les langages RE : ils forment un ensemble dénombrable (cours 0.1).
>
> **Les langages non RE ne forment pas un ensemble dénombrable.** Sinon, l’ensemble de tous les langages serait la réunion de deux dénombrables (les RE et les non-RE), donc dénombrable ; or il est en bijection avec $\mathcal{P}(\mathbb{N})$, non dénombrable. Contradiction. ∎

> [!exam] À retenir
> - Dénombrable ⟺ injection **vers** $\mathbb{N}$ ⟺ surjection **depuis** $\mathbb{N}$ (« des tickets différents », « une liste complète »).
> - Parties, réunions (pairs / impairs), produits et réunions dénombrables de dénombrables sont dénombrables ; $\mathbb Z$, $\mathbb Q$, $A^*$, les programmes et les machines aussi.
> - $\pi(i, j) = \frac{(i+j)(i+j+1)}{2} + i$ : nombre de cases des diagonales précédentes + rang dans la diagonale.
> - Diagonale : on change le $n$-ième élément du $n$-ième objet. Cantor : $D = \{x \mid x \notin f(x)\}$.
> - Machines dénombrables, langages non dénombrables → il existe des langages non reconnaissables.
