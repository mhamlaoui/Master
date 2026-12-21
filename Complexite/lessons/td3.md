## Avant de commencer : de quoi parle-t-on ?

Une **machine à registres** est un « ordinateur jouet » réduit au strict minimum. Elle possède :

- des **registres** $R_1, R_2, R_3, \dots$ : ce sont des cases mémoire qui contiennent chacune un **entier naturel** (0, 1, 2, … jamais de nombre négatif) ;
- un **programme**, dessiné comme un **graphe** : des sommets reliés par des flèches. On part du sommet **début** et on suit les flèches jusqu’à un sommet **fin**.

Il n’existe que **deux sortes d’instructions** :

| Sommet | Ce qu’il fait | Flèches qui en sortent |
|---|---|---|
| $R_i^+$ | ajoute 1 au registre $R_i$ | **une seule** flèche |
| $R_i^-$ | si $R_i > 0$ : retire 1 à $R_i$ et suit la flèche normale ; si $R_i = 0$ : ne touche à rien et suit la flèche marquée **0** | **deux** flèches |

```svg Les deux types de sommets
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 150" width="560">
<defs><marker id="ah-td3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<rect x="60" y="30" width="62" height="34" rx="5" class="box2"/>
<text x="85" y="52" text-anchor="middle" style="font-size:16px">R<tspan dy="5" style="font-size:12px">i</tspan><tspan dy="-12" style="font-size:13px">+</tspan></text>
<path d="M91,64 L91,110" class="ln" marker-end="url(#ah-td3a)"/>
<text x="91" y="132" text-anchor="middle" class="small">Rᵢ ← Rᵢ + 1, une seule sortie</text>
<rect x="330" y="30" width="62" height="34" rx="5" class="box"/>
<text x="355" y="52" text-anchor="middle" style="font-size:16px">R<tspan dy="5" style="font-size:12px">i</tspan><tspan dy="-12" style="font-size:13px">−</tspan></text>
<path d="M361,64 L361,110" class="ln" marker-end="url(#ah-td3a)"/>
<text x="361" y="132" text-anchor="middle" class="small">si Rᵢ &gt; 0 : Rᵢ ← Rᵢ − 1</text>
<path d="M392,47 L480,47" class="ln" marker-end="url(#ah-td3a)"/>
<text x="436" y="40" text-anchor="middle" style="font-size:13px">0</text>
<text x="500" y="72" text-anchor="middle" class="small">si Rᵢ = 0</text>
<text x="500" y="88" text-anchor="middle" class="small">(rien ne change)</text>
</svg>
```

C’est tout. Pas d’addition, pas de comparaison, pas de variable : seulement « +1 », « −1 » et « est-ce que c’est zéro ? ». Le cours montre pourtant que ce modèle calcule **exactement les mêmes fonctions** qu’une machine de Turing (et donc qu’un ordinateur réel) : c’est la **thèse de Church-Turing**. Construire ces machines, c’est apprendre à tout fabriquer à partir de briques minuscules.

> [!def] Conventions du TD
> - Les registres d’**entrée** contiennent les données au départ (par exemple $R_1 = m$, $R_2 = n$).
> - Tous les autres registres (registres **de travail**) valent **0** au départ.
> - Le **résultat** est lu dans un registre précisé, quand la machine arrive sur **fin**.

### Le motif fondamental : une boucle = une colonne

Que se passe-t-il si un sommet $R_1^-$ envoie vers un $R_3^+$, qui revient sur $R_1^-$ ?

```regmachine
%% Transfert de R₁ dans R₃ : « tant que R₁ > 0, faire R₁ − 1 et R₃ + 1 »
debut -> a @ 0,0
a: R1- -> b | 0 -> fin @ 0,1
b: R3+ -> a @ 0,2
fin @ 1,1
```

Déroulons avec $R_1 = 3$, $R_3 = 0$ :

1. $R_1^-$ : $R_1 = 3 > 0$, donc $R_1$ devient 2, on descend vers $R_3^+$ ; $R_3$ devient 1, on remonte.
2. $R_1 = 2 > 0$ : $R_1 = 1$, $R_3 = 2$, on remonte.
3. $R_1 = 1 > 0$ : $R_1 = 0$, $R_3 = 3$, on remonte.
4. $R_1 = 0$ : on prend la flèche **0** vers fin.

Résultat : $R_3 = 3$ et $R_1 = 0$. Chaque unité a été **déplacée** de $R_1$ vers $R_3$. C’est l’équivalent de `while (R1 > 0) { R1--; R3++; }`.

On dessine toujours ces boucles de la même façon, **comme au tableau** : le $R^-$ en haut de la colonne, le **corps** de la boucle en dessous, la flèche de **retour à gauche**, et la **sortie (arc 0) vers la droite**.

> [!warn] Le piège qui revient dans tous les exercices
> Une colonne $R_i^- / R_j^+$ **vide** $R_i$. Si on a encore besoin de la valeur de $R_i$ plus tard, il faut la **sauvegarder** pendant qu’on la vide (en ajoutant chaque unité à deux registres à la fois), puis la **restaurer**. C’est toute la difficulté des exercices 5 et 6.

### Lire un tableau d’évolution

Pour vérifier une machine, on note la valeur de chaque registre **à chaque passage en haut d’une boucle**. Chaque colonne du tableau est une « photo » des registres ; la dernière colonne donne le résultat. Tous les tableaux de ce chapitre sont de vraies exécutions.

## Exercice 1 — La soustraction $m - n$ (avec $m \ge n$)

> [!enonce] Énoncé
> Construire une machine à registres qui calcule $m - n$, où $m, n$ sont deux entiers positifs tels que $m \ge n$.

**Énoncé.** Construire une machine qui calcule $m - n$, sachant que $m \ge n$.

### Version 1 : en passant par un troisième registre

**L’idée.** On sait déjà **transférer** un registre dans un autre. Soustraire $n$, c’est retirer $n$ fois une unité. Donc :

1. on transfère $R_1 = m$ dans $R_3$ (première colonne) ;
2. puis, **tant que** $R_2 > 0$, on retire 1 à $R_2$ **et** 1 à $R_3$ (deuxième colonne).

Au bout de la deuxième colonne, on a retiré exactement $n$ unités à $R_3$, qui valait $m$ : il contient $m - n$.

```regmachine
%% Soustraction, version 1 : R₃ = R₁ − R₂
debut -> a @ 0,0
a: R1- -> b | 0 -> c @ 0,1
b: R3+ -> a @ 0,2
c: R2- -> d | 0 -> fin @ 1,1
d: R3- -> c | 0 -> fin @ 1,2
fin @ 2,1
```

Entrée $R_1 = m$, $R_2 = n$, $R_3 = 0$ ; sortie $R_3 = m - n$. Exemple $m = 5$, $n = 2$ :

| étape | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| $R_1$ | 5 | 4 | 3 | 2 | 1 | 0 | 0 | 0 |
| $R_2$ | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 0 |
| $R_3$ | 0 | 1 | 2 | 3 | 4 | 5 | 4 | 3 |

Étapes 1 à 5 : la première colonne remplit $R_3$. Étapes 6 et 7 : la deuxième retire 2. On lit $R_3 = 3 = 5 - 2$.

> [!warn] Pourquoi $R_3^-$ a-t-il un arc 0 ?
> Par **définition**, tout sommet $R^-$ a deux sorties : il faut dire où aller si le registre est nul. Ici, comme $m \ge n$, $R_3$ ne s’épuise jamais avant $R_2$ et cet arc n’est jamais emprunté. Mais si $m < n$, $R_3$ tombe à 0 avant $R_2$ et la machine s’arrête avec $R_3 = 0$ : elle calcule en fait $\max(m - n, 0)$. C’est normal : un registre ne peut pas contenir de nombre négatif.

### Version 2 : sans registre supplémentaire

**L’idée.** Pas besoin de recopier $m$ ailleurs : on retire directement les unités de $R_1$. Tant que $R_2 > 0$, on retire 1 à $R_2$ et 1 à $R_1$. Ici, le corps de la boucle est lui-même un sommet $R^-$.

```regmachine
%% Soustraction, version 2 : R₁ ← R₁ − R₂
debut -> a @ 0,0
a: R2- -> b | 0 -> fin @ 0,1
b: R1- -> a | 0 -> fin @ 0,2
fin @ 1,1
```

Sortie $R_1 = m - n$ (et $R_2 = 0$). Exemple $m = 5$, $n = 2$ : $(R_1, R_2)$ passe par $(5, 2)$, $(4, 1)$, $(3, 0)$.

## Exercice 2 — Échanger deux registres

> [!enonce] Énoncé
> Construire une machine à registres qui échange les contenus de deux registres.

**Énoncé.** Construire une machine qui échange les contenus de $R_1$ et $R_2$.

**L’idée.** Imagine deux verres, l’un d’eau, l’autre de jus, que l’on veut échanger : il faut un **troisième verre vide**. En programmation, c’est `tmp = x ; x = y ; y = tmp`. Ici, le verre vide est $R_3$ (qui vaut 0 au départ) et chaque « verser » est un **transfert**, donc une colonne :

1. $R_3 \leftarrow R_1$ (on vide $R_1$ dans $R_3$) ;
2. $R_1 \leftarrow R_2$ (on vide $R_2$ dans $R_1$, qui est vide) ;
3. $R_2 \leftarrow R_3$ (on vide $R_3$ dans $R_2$, qui est vide).

```regmachine
%% Échange de R₁ et R₂ : trois transferts via R₃
debut -> a @ 0,0
a: R1- -> b | 0 -> c @ 0,1
b: R3+ -> a @ 0,2
c: R2- -> d | 0 -> e @ 1,1
d: R1+ -> c @ 1,2
e: R3- -> f | 0 -> fin @ 2,1
f: R2+ -> e @ 2,2
fin @ 3,1
```

Exemple $x = 3$, $y = 2$ :

| étape | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| $R_1$ | 3 | 2 | 1 | 0 | 1 | 2 | 2 | 2 | 2 |
| $R_2$ | 2 | 2 | 2 | 2 | 1 | 0 | 1 | 2 | 3 |
| $R_3$ | 0 | 1 | 2 | 3 | 3 | 3 | 2 | 1 | 0 |

> [!warn] Pourquoi un troisième registre est indispensable
> Si on vide directement $R_1$ dans $R_2$, on obtient $R_2 = x + y$ : les deux valeurs sont **mélangées** et on ne peut plus les séparer. Et $R_3$ doit valoir 0 au départ, sinon son contenu s’ajouterait au résultat.

## Exercice 3 — Le double d’un entier

> [!enonce] Énoncé
> Construire une machine à registres qui calcule le double d’un nombre entier.

**Énoncé.** Construire une machine qui calcule $2n$.

**L’idée.** On vide $R_1$, et **pour chaque unité retirée, on en ajoute deux** à $R_2$ : le corps de la boucle contient deux sommets $R_2^+$ à la suite.

```regmachine
%% Le double : R₂ = 2 × R₁
debut -> a @ 0,0
a: R1- -> b | 0 -> fin @ 0,1
b: R2+ -> c @ 0,2
c: R2+ -> a @ 0,3
fin @ 1,1
```

Exemple $n = 3$ : $(R_1, R_2)$ vaut $(3, 0)$, $(2, 2)$, $(1, 4)$, $(0, 6)$.

**Pourquoi ça marche.** À chaque tour, $R_1$ perd 1 et $R_2$ gagne 2, donc la quantité $2R_1 + R_2$ ne change pas. Au départ elle vaut $2n + 0 = 2n$ ; à la fin $R_1 = 0$, donc $R_2 = 2n$. (Cette idée de **quantité qui ne change pas** s’appelle un **invariant** : c’est la méthode de preuve du cours.)

> [!tip] Généraliser
> Deux sommets différents du graphe peuvent agir sur le **même** registre. Pour multiplier par $k$ (fixé), on met $k$ sommets $R_2^+$ dans la colonne. Pour avoir le résultat dans $R_1$, on ajoute une colonne $R_2^- / R_1^+$ avant fin.

## Exercice 4 — Quotient et reste de la division par 2

> [!enonce] Énoncé
> Construire une machine à registres qui calcule le reste et le quotient de la division euclidienne d’un entier $n$ par 2.

**Énoncé.** Calculer $\lfloor n/2 \rfloor$ (le quotient) et $n \bmod 2$ (le reste).

**Rappel.** Diviser $n$ par 2, c’est écrire $n = 2q + r$ avec $r \in \{0, 1\}$. Par exemple $7 = 2 \times 3 + 1$ : quotient 3, reste 1.

**L’idée.** On retire les unités de $R_1$ **deux par deux** : la colonne contient deux $R_1^-$. Chaque paire retirée complètement ajoute 1 au quotient $R_2$. Quand $R_1$ est vide, deux cas :

- on s’en aperçoit au **premier** $R_1^-$ (en haut) : on avait retiré un nombre pair d’unités, le reste vaut 0, on va directement à fin ;
- on s’en aperçoit au **second** $R_1^-$ : il restait une unité seule, le reste vaut 1, on passe par $R_3^+$ avant fin.

```regmachine
%% Quotient (R₂) et reste (R₃) de la division par 2
debut -> a @ 0,0
a: R1- -> b | 0 -> fin @ 0,1
b: R1- -> c | 0 -> d @ 0,2
c: R2+ -> a @ 0,3
d: R3+ -> fin @ 1,2
fin @ 1,1
```

Exemple $n = 7$ :

| étape | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| $R_1$ | 7 | 5 | 3 | 1 | 0 |
| $R_2$ | 0 | 1 | 2 | 3 | 3 |
| $R_3$ | 0 | 0 | 0 | 0 | 1 |

On lit $R_2 = 3$ et $R_3 = 1$ : $7 = 2 \times 3 + 1$ ✓.

> [!tip] L’idée à retenir
> La parité n’est stockée dans **aucun registre** pendant le calcul : elle est retenue par **l’endroit du graphe** par lequel on sort. Le programme lui-même sert de mémoire.

## Exercice 5 — Le produit de deux entiers

> [!enonce] Énoncé
> Construire une machine à registres calculant le produit de deux entiers naturels.

**Énoncé.** Calculer $a \times b$.

**L’idée.** Multiplier, c’est additionner plusieurs fois : $a \times b = a + a + \dots + a$ ($b$ fois). On va donc répéter $b$ fois l’opération « ajouter $R_1$ à $R_3$ ». Mais attention : ajouter $R_1$ à $R_3$ avec une colonne **vide** $R_1$, alors qu’on en a besoin au tour suivant. D’où trois morceaux :

1. **(\*\*)** pendant qu’on vide $R_1$, chaque unité est ajoutée à **la fois** à $R_3$ (le résultat) et à $R_4$ (une sauvegarde) ;
2. **(\*)** puis on vide $R_4$ dans $R_1$ : $R_1$ retrouve sa valeur ;
3. on remonte au $R_2^-$ du haut, qui compte les tours.

On obtient des **boucles imbriquées** : la grande colonne de $R_2^-$ contient les deux petites.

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

Entrée $R_1 = a$, $R_2 = b$, $R_3 = R_4 = 0$ ; sortie $R_3 = a \times b$ (et $R_1 = a$ restauré). Exemple $a = 2$, $b = 3$ :

| étape | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|---|
| $R_1$ | 2 | 0 | 1 | 2 | 0 | 1 | 2 | 0 | 1 | 2 |
| $R_2$ | 3 | 2 | 2 | 2 | 1 | 1 | 1 | 0 | 0 | 0 |
| $R_3$ | 0 | 2 | 2 | 2 | 4 | 4 | 4 | 6 | 6 | 6 |
| $R_4$ | 0 | 2 | 1 | 0 | 2 | 1 | 0 | 2 | 1 | 0 |

À chaque tour de la grande boucle, $R_3$ gagne 2 et $R_1$ revient à 2 ; après 3 tours, $R_3 = 6$ ✓.

> [!warn] Les deux erreurs classiques
> - **Oublier la restauration (\*)** : après le premier tour $R_1 = 0$, les tours suivants n’ajoutent plus rien, et on obtient $a$ au lieu de $a \times b$.
> - **Mal brancher l’arc 0 de $R_4^-$** : quand la restauration est finie, il faut **remonter au $R_2^-$ du haut** (nouveau tour), pas aller à fin.

> [!tip] Variante et coût
> On peut échanger les rôles ($a \times b = b \times a$) : répéter $R_1$ fois « ajouter $R_2$ à $R_3$ » en sauvegardant $R_2$. Le nombre de pas est de l’ordre de $a \times b$ : une machine à registres compte **en unaire** (un pas par unité), elle est très lente. En calculabilité, peu importe : seule compte **l’existence** d’une machine.

## Exercice 6 — Division euclidienne de $a$ par $b \neq 0$

> [!enonce] Énoncé
> Construire une machine à registres qui calcule le reste et le quotient de la division euclidienne d’un entier $a$ par $b \neq 0$.

**Énoncé.** Calculer le quotient $q$ et le reste $r$ de la division de $a$ par $b$.

**Rappel.** On cherche $a = b \times q + r$ avec $0 \le r < b$. Le quotient $q$ est **le nombre de fois qu’on peut retirer $b$ de $a$** ; ce qui reste, et qui est trop petit pour qu’on retire encore $b$, est le reste. Par exemple $8 = 3 \times 2 + 2$ : on retire 3 deux fois ($8 \to 5 \to 2$), il reste 2.

**L’idée.** On procède par **tours**. À chaque tour, on essaie de retirer $b$ de $a$ **unité par unité** : on retire 1 à $R_b$ et 1 à $R_a$, en comptant dans $R_4$ les unités retirées (pour pouvoir restaurer $R_b$ ensuite).

- Si **$R_b$ se vide en premier** : on a réussi à retirer $b$ en entier. Le quotient augmente de 1 ($R_3^+$), on restaure $R_b$ à partir de $R_4$, et on recommence un tour.
- Si **$R_a$ se vide en premier** : impossible de retirer $b$ en entier. Les unités retirées pendant ce tour inachevé, comptées dans $R_4$, forment **le reste**.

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

Lecture du dessin :

- **colonne de gauche** : un tour de soustraction $R_1 - R_2$, avec comptage dans $R_4$ ;
- **$R_2$ épuisé** (arc 0 du haut) : quotient + 1 ($R_3^+$), puis colonne $R_4^- / R_2^+$ qui restaure $R_2$, et on remonte pour un nouveau tour ;
- **$R_1$ épuisé** (arc 0 de $R_1^-$) : on vide $R_4$ dans $R_1$, qui contient alors le reste.

Exemple $a = 8$, $b = 3$ :

| étape | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $R_1$ | 8 | 7 | 6 | 5 | 5 | 4 | 3 | 2 | 2 | 1 | 0 | 2 |
| $R_2$ | 3 | 2 | 1 | 0 | 3 | 2 | 1 | 0 | 3 | 2 | 1 | 0 |
| $R_3$ | 0 | 0 | 0 | 0 | 1 | 1 | 1 | 1 | 2 | 2 | 2 | 2 |
| $R_4$ | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 0 |

Étapes 1–3 : premier tour complet ($R_2$ tombe à 0) ; étape 4 : $R_3 = 1$ et $R_2$ restauré. Étapes 5–7 : deuxième tour complet. Étapes 9–10 : troisième tour, mais $R_1$ s’épuise après 2 unités. Étape 11 : le reste 2 est rangé dans $R_1$. On lit $q = 2$, $r = 2$ : $8 = 3 \times 2 + 2$ ✓.

> [!warn] Trois points à vérifier
> - **$a$ multiple de $b$** : le dernier tour complet vide $R_1$ exactement ; au tour suivant, $R_1^-$ trouve 0 dès la première unité, avec $R_4 = 0$ : reste 0. Correct.
> - **L’ordre compte** : il faut d’abord tester $R_2^-$, puis $R_1^-$. On doit savoir si $b$ est épuisé **avant** de consommer une unité de $a$.
> - **Si $b = 0$** : $R_2^-$ sort toujours par l’arc 0, la machine fait $R_3^+$ indéfiniment et **ne s’arrête jamais**. C’est pourquoi l’énoncé impose $b \neq 0$ : la fonction calculée est **partielle** (non définie pour $b = 0$, noté $f(a, 0)\uparrow$).

## Exercice 7 — Simuler une machine à registres par une machine de Turing

> [!enonce] Énoncé
> Construire une machine de Turing (à deux bandes) qui simule la machine à registres du premier exercice.

**Énoncé.** Construire une machine de Turing à deux bandes qui simule la soustraction (version 2).

**Pourquoi cet exercice ?** Il montre concrètement que **tout ce qu’une machine à registres calcule, une machine de Turing peut le calculer** : on traduit mécaniquement chaque morceau de l’une dans l’autre.

**La recette du cours** :

1. **Écrire les registres en unaire** : la valeur $k$ s’écrit $\underbrace{11\cdots1}_{k}$ (trois s’écrit 111).
2. **Une bande par registre** : la bande 1 représente $R_1$, la bande 2 représente $R_2$.
3. **Un état par sommet** : $q_a$ pour le sommet $R_2^-$, $q_b$ pour le sommet $R_1^-$, $q_f$ pour fin.

```svg Deux bandes en unaire : R₁ = 3, R₂ = 2 (les têtes sont sur le 1 le plus à gauche)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 150" width="420">
<text x="10" y="45" class="small">bande 1</text>
<text x="10" y="115" class="small">bande 2</text>
<g>
<rect x="70" y="25" width="36" height="32" class="box"/><rect x="106" y="25" width="36" height="32" class="acc"/><rect x="142" y="25" width="36" height="32" class="box"/><rect x="178" y="25" width="36" height="32" class="box"/><rect x="214" y="25" width="36" height="32" class="box"/><rect x="250" y="25" width="36" height="32" class="box"/>
<text x="88" y="47" text-anchor="middle" class="mono">□</text><text x="124" y="47" text-anchor="middle" class="mono">1</text><text x="160" y="47" text-anchor="middle" class="mono">1</text><text x="196" y="47" text-anchor="middle" class="mono">1</text><text x="232" y="47" text-anchor="middle" class="mono">□</text><text x="268" y="47" text-anchor="middle" class="mono">□</text>
<path d="M124,72 L124,60" class="ln-acc"/><text x="124" y="84" text-anchor="middle" class="small t-acc">tête</text>
</g>
<g>
<rect x="70" y="95" width="36" height="32" class="box"/><rect x="106" y="95" width="36" height="32" class="acc"/><rect x="142" y="95" width="36" height="32" class="box"/><rect x="178" y="95" width="36" height="32" class="box"/><rect x="214" y="95" width="36" height="32" class="box"/><rect x="250" y="95" width="36" height="32" class="box"/>
<text x="88" y="117" text-anchor="middle" class="mono">□</text><text x="124" y="117" text-anchor="middle" class="mono">1</text><text x="160" y="117" text-anchor="middle" class="mono">1</text><text x="196" y="117" text-anchor="middle" class="mono">□</text><text x="232" y="117" text-anchor="middle" class="mono">□</text><text x="268" y="117" text-anchor="middle" class="mono">□</text>
<path d="M124,142 L124,130" class="ln-acc"/>
</g>
<text x="300" y="47" class="small">… R₁ = 3</text>
<text x="300" y="117" class="small">… R₂ = 2</text>
</svg>
```

**Traduire un sommet $R^-$.** Les têtes sont posées sur le 1 le plus à gauche de chaque bande.

- **Décrémenter** = effacer ce 1 (le remplacer par un blanc □) et avancer la tête d’une case à droite : elle est alors sur le 1 suivant, prête pour la prochaine fois.
- **Tester si le registre est nul** = regarder si la tête lit un blanc (il n’y a plus de 1).

Une transition d’une machine à deux bandes s’écrit $(q, a_1, b_1, D_1, a_2, b_2, D_2, q')$ : dans l’état $q$, sur chaque bande $i$, on **lit** $a_i$, on **écrit** $b_i$ et on **déplace** la tête dans la direction $D_i$ ($L$ gauche, $R$ droite, $N$ immobile), puis on passe dans l’état $q'$. On note $x$ « n’importe quel symbole, laissé tel quel ».

| Transition | Sommet simulé |
|---|---|
| $(q_a, x, x, N, 1, □, R, q_b)$ | $R_2 > 0$ : on efface un 1 de la bande 2, on va en $b$ |
| $(q_a, x, x, N, □, □, N, q_f)$ | $R_2 = 0$ : fin |
| $(q_b, 1, □, R, x, x, N, q_a)$ | $R_1 > 0$ : on efface un 1 de la bande 1, on revient en $a$ |
| $(q_b, □, □, N, x, x, N, q_f)$ | $R_1 = 0$ : fin (n’arrive pas si $m \ge n$) |

$q_f$ n’a aucune transition : la machine s’arrête. Le résultat $m - n$ est le **nombre de 1** restant sur la bande 1.

**Exécution** pour $m = 3$, $n = 2$ (le symbole entre crochets est sous la tête) :

| pas | état | bande 1 | bande 2 |
|---|---|---|---|
| 0 | $q_a$ | **[1]**11 | **[1]**1 |
| 1 | $q_b$ | **[1]**11 | □**[1]** |
| 2 | $q_a$ | □**[1]**1 | □**[1]** |
| 3 | $q_b$ | □**[1]**1 | □□**[□]** |
| 4 | $q_a$ | □□**[1]** | □□**[□]** |
| 5 | $q_f$ | il reste un 1 | arrêt : $3 - 2 = 1$ ✓ |

> [!tip] Pourquoi effacer le 1 de **gauche** ?
> Effacer à gauche et avancer d’une case garde la tête **sur le premier 1 restant**. Si on effaçait le 1 de droite, il faudrait parcourir tout le mot à chaque décrémentation. Ici, **un pas de la machine à registres = un pas de la machine de Turing** : la simulation ne coûte rien de plus.

> [!exam] À retenir
> - $R_i^+$ : +1, une sortie. $R_i^-$ : −1 si non nul, sinon arc **0** (toujours deux sorties). Registres de travail à 0.
> - Une boucle = une colonne : $R^-$ en haut, corps en dessous, retour à gauche, sortie 0 à droite. Une colonne $R_i^- / R_j^+$ **transfère et vide** $R_i$.
> - Copier = deux $R^+$ par tour (résultat + sauvegarde), puis **restaurer**.
> - $m - n$ : transfert puis soustraction (calcule $\max(m - n, 0)$ si $m < n$). Échange : trois transferts via $R_3$. Double : deux $R^+$. Division par 2 : deux $R^-$, la parité est **l’endroit de sortie**.
> - Produit : boucles imbriquées, sauvegarde (\*\*) puis restauration (\*). Division : tour complet → $q + 1$ et restauration ; tour inachevé → reste ; **diverge si $b = 0$**.
> - Simulation par une MT : unaire, une bande par registre, un état par sommet ; décrémenter = effacer le 1 de gauche et avancer.
