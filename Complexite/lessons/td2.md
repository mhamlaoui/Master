## Avant de commencer : les conventions du TD

Une machine de Turing est donnée par un **tableau** : une ligne par état, une colonne par symbole. La case $(q, s)$ contient **au plus une** instruction $(q', s', d)$ : écrire $s'$, déplacer la tête ($L$ gauche, $R$ droite, $N$ immobile), passer dans l’état $q'$. La machine **s’arrête** quand elle tombe sur une case vide. Au départ, la tête est sur le symbole non blanc **le plus à gauche**, dans l’état $q_0$.

Pour suivre un calcul, on écrit une **configuration** : le contenu de la bande avec l’état écrit **juste avant** la case lue. Par exemple `A[q1]abb` signifie : la bande contient `Aabb` et la machine, dans l’état $q_1$, lit le premier `a`. Le blanc est noté `□` (ou `_`).

> [!tip] Concevoir une machine de Turing, en 4 étapes
> 1. Écrire l’algorithme « au crayon et à la gomme », en ne voyant qu’**une case à la fois**.
> 2. Un **état par phase** (« je vais à droite », « je transporte un a », « je reviens »).
> 3. Pour chaque état, se demander quoi faire de **chaque symbole**, y compris le blanc.
> 4. Tester les **cas limites** : mot vide, une seule lettre.
>
> La seule mémoire interne est l’**état** ; tout le reste doit être écrit sur la bande (par exemple en marquant une lettre traitée : a → A).

## Exercice 1 — Multiplier par 2 en binaire

> [!enonce] Énoncé
> Construire une MT qui multiplie par 2 un entier positif écrit en binaire (bits de poids faible à droite).

**Rappel.** En binaire, multiplier par 2 revient à **ajouter un 0 à droite** (comme multiplier par 10 en décimal) : $5 = 101_2$ et $10 = 1010_2$. En effet, ajouter un 0 décale chaque chiffre d’un rang vers la gauche, et chaque rang vaut deux fois plus que le précédent.

**L’idée** : aller tout au bout du nombre, et écrire un 0 sur le premier blanc.

| | 0 | 1 | □ |
|---|---|---|---|
| $q_0$ | $(q_0, 0, R)$ | $(q_0, 1, R)$ | $(q_f, 0, N)$ |

```automaton
%% Multiplier par 2 : avancer jusqu’au blanc et y écrire 0
state q₀ @ 0,0 initial
state q_f @ 1,0 accept
q₀ -> q₀ : 0 → 0, R | 1 → 1, R
q₀ -> q_f : □ → 0, N
```

**Trace sur 101** : `[q0]101`, `1[q0]01`, `10[q0]1`, `101[q0]□`, `101[qf]0`. Résultat : 1010 ✓.

## Exercice 2 — Quotient et reste de la division par 2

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

| | machine du quotient | machine du reste |
|---|---|---|
| aller au bout | `[q0]1011` → `1[q0]011` → `10[q0]11` → `101[q0]1` → `1011[q0]□` | identique |
| demi-tour | `101[q1]1` (q₀ a lu □ : il recule sur le dernier bit) | `101[q1]1` |
| action | efface le dernier bit : `101[qf]□` | garde le 1 et recule : `10[q2]11` ; efface 1, 0, 1 vers la gauche : `□□□1`, puis s’arrête sur le blanc |
| résultat | **101** = 5 | **1** |

On retrouve $11 = 2 \times 5 + 1$ ✓. L’hypothèse $n > 1$ de l’énoncé garantit qu’il y a au moins deux bits (sinon le quotient serait vide).

## Exercice 3 — Copier un mot : $w \mapsto w\,□\,w$

> [!enonce] Énoncé
> Construire deux MT qui copient un mot en entrée, (a) sur l’alphabet $\{a\}$, (b) sur l’alphabet $\{a, b\}$. Les deux occurrences en sortie sont séparées par un blanc : $w \mapsto w\,□\,w$.

### Sur l’alphabet $\{a\}$

**L’idée** : on ne peut transporter qu’**une lettre à la fois**. On répète :

1. **marquer** la prochaine lettre à copier ($a \to A$) pour se souvenir où on en est ;
2. aller au bout de la copie (en traversant l’original puis le séparateur) et y **écrire** un `a` ;
3. **revenir** jusqu’à la dernière marque ;
4. recommencer avec la lettre suivante.

À la fin (plus de `a` non marqué), on **démarque** tout ($A \to a$).

| | a | A | □ | Rôle |
|---|---|---|---|---|
| $q_0$ | $(q_1, A, R)$ | | $(q_5, □, L)$ | marquer la lettre suivante, ou finir |
| $q_1$ | $(q_1, a, R)$ | | $(q_2, □, R)$ | traverser l’original |
| $q_2$ | $(q_2, a, R)$ | | $(q_3, a, L)$ | traverser la copie, écrire un a au bout |
| $q_3$ | $(q_3, a, L)$ | | $(q_4, □, L)$ | revenir jusqu’au séparateur |
| $q_4$ | $(q_4, a, L)$ | $(q_0, A, R)$ | | revenir jusqu’à la dernière marque |
| $q_5$ | | $(q_5, a, L)$ | $(q_f, □, R)$ | démarquer |

```automaton
%% Copie sur {a} : marquer, aller écrire au bout, revenir, recommencer
state q₀ @ 0,0 initial
state q₁ @ 1,0
state q₂ @ 2,0
state q₃ @ 2,1
state q₄ @ 1,1
state q₅ @ 0,1
state q_f @ 0,2 accept
q₀ -> q₁ : a → A, R
q₁ -> q₁ : a, R
q₁ -> q₂ : □, R
q₂ -> q₂ : a, R
q₂ -> q₃ : □ → a, L
q₃ -> q₃ : a, L loop=right
q₃ -> q₄ : □, L
q₄ -> q₄ : a, L loop=bottom
q₄ -> q₀ : A, R
q₀ -> q₅ : □, L
q₅ -> q₅ : A → a, L loop=left
q₅ -> q_f : □, R
```

**Pourquoi deux états de retour** ($q_3$ et $q_4$) : au retour, on traverse d’abord la **copie**, puis le **séparateur** □, puis l’**original** jusqu’à la dernière marque. L’état sert à savoir dans quelle zone on se trouve (sinon, en lisant un □, on ne saurait pas si c’est le séparateur ou la fin).

**Trace sur `aa`** (configurations au début de chaque phase) :

| | bande | |
|---|---|---|
| départ | `[q0]aa` | |
| après le 1er tour | `A[q0]a□a` | un a marqué, un a copié |
| après le 2e tour | `AA[q0]□aa` | deux a marqués, deux a copiés |
| démarquage | `[qf]aa□aa` | résultat $w□w$ ✓ |

### Sur l’alphabet $\{a, b\}$

Il faut maintenant **se souvenir de la lettre transportée** (a ou b) pendant tout le trajet. Comme la seule mémoire est l’état, on **dédouble** les états « aller » : $q_{1a}, q_{2a}$ (je transporte un a) et $q_{1b}, q_{2b}$ (je transporte un b), avec les marques A et B :

| | a | b | A | B | □ |
|---|---|---|---|---|---|
| $q_0$ | $(q_{1a}, A, R)$ | $(q_{1b}, B, R)$ | | | $(q_5, □, L)$ |
| $q_{1a}$ | $(q_{1a}, a, R)$ | $(q_{1a}, b, R)$ | | | $(q_{2a}, □, R)$ |
| $q_{2a}$ | $(q_{2a}, a, R)$ | $(q_{2a}, b, R)$ | | | $(q_3, a, L)$ |
| $q_{1b}$ | $(q_{1b}, a, R)$ | $(q_{1b}, b, R)$ | | | $(q_{2b}, □, R)$ |
| $q_{2b}$ | $(q_{2b}, a, R)$ | $(q_{2b}, b, R)$ | | | $(q_3, b, L)$ |
| $q_3$ | $(q_3, a, L)$ | $(q_3, b, L)$ | | | $(q_4, □, L)$ |
| $q_4$ | $(q_4, a, L)$ | $(q_4, b, L)$ | $(q_0, A, R)$ | $(q_0, B, R)$ | |
| $q_5$ | | | $(q_5, a, L)$ | $(q_5, b, L)$ | $(q_f, □, R)$ |

*Comment lire le tableau.* En $q_0$, la lettre lue décide de la famille d’états : un `a` envoie en $q_{1a}$ (« je transporte un a »), un `b` en $q_{1b}$. Ces états traversent l’original puis la copie sans rien changer, et c’est **l’état** qui dit quelle lettre écrire au bout ($q_{2a}$ écrit `a`, $q_{2b}$ écrit `b`). Le retour ($q_3$, $q_4$) est commun aux deux familles. Exemple : `ab` ↦ `ab□ab` en 18 transitions.

Avec $k$ lettres dans l’alphabet, il faut $k$ copies des états « aller » : le nombre d’états reste **fini** car l’alphabet l’est. C’est exactement ce qui permet à une machine à mémoire interne bornée de copier un mot de longueur quelconque.

**Complexité** : $\Theta(n^2)$ transitions pour un mot de longueur $n$ (un aller-retour d’environ $2n$ cases par lettre copiée).

## Exercice 4 — Étudier une machine donnée

> [!enonce] Énoncé
> Étudier la MT sur $\Sigma = \{a, b\}$ définie par la table ci-dessous.
>
> (a) Les mots $aabb$ et $abbb$ sont-ils acceptés ?
>
> (b) Quel est le langage accepté ?

| | a | b | A | B | □ |
|---|---|---|---|---|---|
| $q_0$ | $(q_1, A, R)$ | $(q_{rej}, b, R)$ | | $(q_4, B, R)$ | $(q_{acc}, □, R)$ |
| $q_1$ | $(q_1, a, R)$ | $(q_2, B, R)$ | | $(q_1, B, R)$ | $(q_{rej}, □, R)$ |
| $q_2$ | $(q_{rej}, a, R)$ | $(q_3, B, L)$ | | | $(q_{rej}, □, R)$ |
| $q_3$ | $(q_3, a, L)$ | | $(q_0, A, R)$ | $(q_3, B, L)$ | |
| $q_4$ | $(q_{rej}, a, R)$ | $(q_{rej}, b, R)$ | | $(q_4, B, R)$ | $(q_{acc}, □, R)$ |

**Méthode** : donner un **sens** à chaque état.

- $q_0$ : début d’un tour. S’il voit un `a`, il le marque (A) ; s’il voit un B, tous les `a` sont marqués, on passe à la vérification finale ($q_4$).
- $q_1$ : va à droite à la recherche du premier `b` non marqué, et le marque (B).
- $q_2$ : exige que la lettre suivante soit **aussi** un `b`, et la marque.
- $q_3$ : revient à gauche jusqu’au dernier A.
- $q_4$ : vérifie qu’il ne reste que des B jusqu’au blanc.

Chaque tour marque donc **un `a` et deux `b` consécutifs**.

```automaton
%% La machine de l’exercice 4 (les flèches vers q_rej sont omises)
state q₀ @ 0,0 initial
state q₁ @ 1,0
state q₂ @ 2,0
state q₃ @ 1,1
state q₄ @ 0,1
state q_acc @ -1,1 accept
q₀ -> q₁ : a → A, R
q₁ -> q₁ : a, B : R
q₁ -> q₂ : b → B, R
q₂ -> q₃ : b → B, L
q₃ -> q₃ : a, B : L loop=bottom
q₃ -> q₀ : A, R
q₀ -> q₄ : B, R
q₄ -> q₄ : B, R loop=bottom
q₄ -> q_acc : □
q₀ -> q_acc : □
```

**Les mots proposés** :
- **aabb : rejeté.** Trace : `[q0]aabb` → $q_0$ marque le premier `a` : `A[q1]abb` → $q_1$ traverse le `a` et marque le premier `b` : `AaB[q2]b` → $q_2$ exige un second `b`, le marque et repart à gauche : `AaB[q3]B` → $q_3$ recule jusqu’au A : `A[q0]aBB`. Deuxième tour : $q_0$ marque le second `a` (`AA[q1]BB`) ; $q_1$ traverse les deux B et tombe sur le blanc : $q_{rej}$. Il n’y a plus de `b` pour le deuxième `a`.
- **abbb : rejeté**. Un tour marque `a` et deux b ; $q_0$ voit B, passe en $q_4$, qui trouve un `b` en trop.
- **abb, aabbbb : acceptés.**

$$
L = \{a^n b^{2n} \mid n \in \mathbb N\}
$$

Le mot vide est accepté ($q_0$ lit le blanc, $n = 0$).

> [!warn] Lire $q_2$
> Le réflexe « c’est $a^n b^n$ » est faux : c’est l’état $q_2$ qui impose un **second** `b` pour chaque `a`.

## Exercice 5 — Reconnaître $\{a^n b^n\}$

> [!enonce] Énoncé
> Construire une MT sur $\Sigma = \{a, b\}$ qui accepte $L = \{a^n b^n \mid n \in \mathbb N\}$.

Même idée, mais un `a` et **un seul** `b` par tour : on supprime l’état qui exige le second `b`.

| | a | b | A | B | □ |
|---|---|---|---|---|---|
| $q_0$ | $(q_1, A, R)$ | $(q_{rej}, b, R)$ | | $(q_3, B, R)$ | $(q_{acc}, □, R)$ |
| $q_1$ | $(q_1, a, R)$ | $(q_2, B, L)$ | | $(q_1, B, R)$ | $(q_{rej}, □, R)$ |
| $q_2$ | $(q_2, a, L)$ | | $(q_0, A, R)$ | $(q_2, B, L)$ | |
| $q_3$ | $(q_{rej}, a, R)$ | $(q_{rej}, b, R)$ | | $(q_3, B, R)$ | $(q_{acc}, □, R)$ |

**Rejets** : le mot commence par `b` ($q_0$) ; plus de `a` que de `b` ($q_1$ arrive au blanc) ; une lettre non marquée après les B ($q_3$).

Ce langage n’est **pas rationnel** (aucun automate fini ne le reconnaît, par le lemme de l’étoile) : la bande sert de mémoire non bornée pour « compter ». $\Theta(n^2)$ transitions.

## Exercice 6 — Addition binaire $x\,□\,y \mapsto x + y$

> [!enonce] Énoncé
> Construire une MT qui calcule l’addition de deux entiers non négatifs écrits en binaire, initialement séparés par un blanc : $x\,□\,y \mapsto x + y$.

**L’idée** : $x + y = (x + 1) + (y - 1)$. Tant que $y > 0$ : **décrémenter** $y$, **incrémenter** $x$. Quand $y = 0$, effacer $y$ : il reste $x + y$ sur la bande.

- **Décrémenter $y$** (soustraire 1 en binaire) : en partant de la droite, les 0 deviennent 1 (on « emprunte »), et le premier 1 devient 0. Exemple : $100 - 1 = 011$.
- **Incrémenter $x$** : les 1 deviennent 0 (retenue), le premier 0 ou blanc devient 1. Exemple : $011 + 1 = 100$.
- **$y = 0$** : en décrémentant, on atteint le séparateur sans trouver de 1 ; tous les 0 de $y$ sont alors devenus des 1.

| | 0 | 1 | □ | Rôle |
|---|---|---|---|---|
| $q_0$ | $(q_0, 0, R)$ | $(q_0, 1, R)$ | $(q_1, □, R)$ | traverser $x$ |
| $q_1$ | $(q_1, 0, R)$ | $(q_1, 1, R)$ | $(q_2, □, L)$ | traverser $y$ |
| $q_2$ | $(q_2, 1, L)$ | $(q_3, 0, L)$ | $(q_6, □, R)$ | $y \leftarrow y - 1$, ou fin si $y = 0$ |
| $q_3$ | $(q_3, 0, L)$ | $(q_3, 1, L)$ | $(q_4, □, L)$ | revenir sur $x$ |
| $q_4$ | $(q_5, 1, R)$ | $(q_4, 0, L)$ | $(q_5, 1, R)$ | $x \leftarrow x + 1$ |
| $q_5$ | $(q_5, 0, R)$ | $(q_5, 1, R)$ | $(q_1, □, R)$ | retourner sur $y$ |
| $q_6$ | | $(q_6, □, R)$ | $(q_7, □, L)$ | effacer $y$ (que des 1) |
| $q_7$ | $(q_8, 0, L)$ | $(q_8, 1, L)$ | $(q_7, □, L)$ | revenir sur $x$ |
| $q_8$ | $(q_8, 0, L)$ | $(q_8, 1, L)$ | $(q_f, □, R)$ | début du résultat |

**Exemple : $10\,□\,11$ ($2 + 3$).** Chaque tour enlève 1 à $y$ et ajoute 1 à $x$ ; on suit la bande au début de chaque tour :

| tour | $x$ (binaire, décimal) | $y$ (binaire, décimal) | ce que fait le tour |
|---|---|---|---|
| départ | `10` (2) | `11` (3) | |
| 1 | `11` (3) | `10` (2) | $q_2$ : le dernier bit de $y$ est 1, il devient 0 ; $q_4$ : le dernier bit de $x$ est 0, il devient 1 |
| 2 | `100` (4) | `01` (1) | $q_2$ : 0 → 1 (emprunt), puis 1 → 0 ; $q_4$ : les deux 1 de $x$ deviennent 0 (retenue), puis le blanc à gauche devient 1 |
| 3 | `101` (5) | `00` (0) | $y$ : 1 → 0 ; $x$ : 0 → 1 |
| 4 | `101` (5) | — | $q_2$ ne trouve aucun 1 dans $y$ : il a changé `00` en `11` et atteint le séparateur ; $q_6$ efface ces 1 |

Résultat **101** = 5 ✓. *Pourquoi $q_6$ efface des 1* : quand $y = 0$, la tentative de décrémentation transforme tous les 0 de $y$ en 1 (l’« emprunt » se propage) sans trouver de 1 ; la machine arrive alors au séparateur et sait que $y$ valait 0. Autre exemple : $1011\,□\,110 \mapsto 10001$ ($11 + 6 = 17$).

> [!warn] Correct mais exponentiel
> La machine fait $y$ tours, et $y$ peut valoir environ $2^{|y|}$ (un nombre de $|y|$ bits). Elle est donc **exponentielle** en la taille de $y$. L’addition « posée » bit à bit avec retenue est en $\Theta(n^2)$. En calculabilité, seule compte l’**existence** d’une machine ; en complexité, ce serait inacceptable.

## Exercice 7 — Des langages qu’aucune machine n’accepte

> [!enonce] Énoncé
> Soit $\Sigma$ un alphabet non vide.
>
> (a) Montrer que l’ensemble des MT sur $\Sigma$ est dénombrable.
>
> (b) En déduire qu’il existe des langages sur $\Sigma$ qui ne sont acceptés par aucune MT.

**(a) Les machines de Turing sur Σ forment un ensemble dénombrable.**

*Première preuve* : nommons les états $q_0, q_1, \dots$ et les symboles de travail $\gamma_1, \gamma_2, \dots$ Une machine est décrite par son nombre d’états $k$, son nombre de symboles $m$ et son tableau. Pour $(k, m)$ fixés, il y a un **nombre fini** de tableaux possibles (chaque case a un nombre fini de contenus). L’ensemble des machines est la **réunion**, pour tous les couples $(k, m)$, de ces ensembles finis : une réunion dénombrable d’ensembles finis est dénombrable.

*Deuxième preuve* : on code chaque machine $M$ par un mot $\langle M \rangle$ sur $\{0, 1, \#\}$ (son tableau écrit en binaire). L’application $M \mapsto \langle M \rangle$ est **injective** (deux machines différentes ont des codes différents) et arrive dans un ensemble dénombrable : les machines forment un ensemble dénombrable.

**(b) Il existe des langages acceptés par aucune machine.** L’ensemble de tous les langages est $\mathcal{P}(\Sigma^*)$, en bijection avec $\mathcal{P}(\mathbb N)$ : **non dénombrable** (Cantor). L’ensemble des langages acceptés par une machine est l’image de l’ensemble dénombrable des machines par $M \mapsto L(M)$ : il est **dénombrable**. Les deux ensembles ne peuvent donc pas être égaux : il existe des langages non acceptés. (Un exemple explicite : $L_{diag} = \{w_n \mid M_n \text{ n’accepte pas } w_n\}$.)

> [!exam] À retenir
> - ×2 : écrire 0 au bout ; quotient par 2 : effacer le dernier bit ; reste : ne garder que lui.
> - Copier : marquer, transporter (un état « aller » par lettre), revenir en deux phases, démarquer ; $\Theta(n^2)$.
> - La machine de l’exercice 4 reconnaît $a^n b^{2n}$ ($q_2$ exige deux `b` par tour) ; $a^n b^n$ : un `b` par tour.
> - Addition par décrémentation/incrémentation : correcte mais exponentielle.
> - Les machines sont dénombrables, les langages non : presque tous les langages sont non reconnaissables.
