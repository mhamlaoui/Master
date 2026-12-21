## Ce que travaille ce TD

Ce TD rassemble les outils d’**arithmétique modulaire** (chapitre *Arithmétique modulaire*) et leurs usages en cryptographie : inverses par Euclide étendu, restes chinois, matrices modulo 26 (chiffrement de **Hill**, chapitre *Substitutions*), puis **RSA** et ses attaques classiques (chapitre *Clef publique et RSA*).

### Les outils dont on a besoin

- **Congruence** : $a \equiv b \pmod n$ veut dire que $a$ et $b$ ont le même reste dans la division par $n$. On peut réduire modulo $n$ à n’importe quel moment d’une somme ou d’un produit.
- **Inverse modulaire** : $a^{-1}$ est le nombre tel que $a \times a^{-1} \equiv 1 \pmod n$. Il existe **si et seulement si** $\text{pgcd}(a, n) = 1$.
- **Euclide étendu, méthode du tableau** : chaque ligne vérifie $r = n\,u + a\,v$. On part de $(r, u, v) = (n, 1, 0)$ et $(a, 0, 1)$ ; à chaque ligne, $q$ est le quotient entier des deux derniers restes, et on fait **la même opération sur les trois colonnes** : nouvelle ligne = avant-dernière − $q$ × dernière. Quand le reste vaut 1, la colonne $v$ donne l’inverse : $n\,u + a\,v = 1$, donc $a\,v \equiv 1 \pmod n$.
- **Restes chinois** : si $m$ et $n$ sont premiers entre eux, $x \equiv a \pmod m$ et $x \equiv b \pmod n$ ont une unique solution modulo $mn$.
- **Lettres = nombres** : A = 0, B = 1, …, Z = 25.

## Exercice 1 — La table de multiplication de $\mathbb{Z}/26\mathbb{Z}$

> [!enonce] Exercice 1
> 1) Écrire la table de multiplication dans $\mathbb{Z}/26\mathbb{Z}$.
> 2) Quels sont les chiffrements linéaires inversibles dans $\mathbb{Z}/26\mathbb{Z}$ ?

### 1. La table

La case (ligne $a$, colonne $b$) contient $a \times b \bmod 26$, c’est-à-dire le **reste** de $a \times b$ dans la division par 26. Exemple : $7 \times 15 = 105 = 4 \times 26 + 1$, donc la case (7, 15) vaut **1**. Les 1 sont en gras : ils repèrent les inverses.

Colonnes 0 à 12 :

| × | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **0** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **1** | 0 | **1** | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| **2** | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 |
| **3** | 0 | 3 | 6 | 9 | 12 | 15 | 18 | 21 | 24 | **1** | 4 | 7 | 10 |
| **4** | 0 | 4 | 8 | 12 | 16 | 20 | 24 | 2 | 6 | 10 | 14 | 18 | 22 |
| **5** | 0 | 5 | 10 | 15 | 20 | 25 | 4 | 9 | 14 | 19 | 24 | 3 | 8 |
| **6** | 0 | 6 | 12 | 18 | 24 | 4 | 10 | 16 | 22 | 2 | 8 | 14 | 20 |
| **7** | 0 | 7 | 14 | 21 | 2 | 9 | 16 | 23 | 4 | 11 | 18 | 25 | 6 |
| **8** | 0 | 8 | 16 | 24 | 6 | 14 | 22 | 4 | 12 | 20 | 2 | 10 | 18 |
| **9** | 0 | 9 | 18 | **1** | 10 | 19 | 2 | 11 | 20 | 3 | 12 | 21 | 4 |
| **10** | 0 | 10 | 20 | 4 | 14 | 24 | 8 | 18 | 2 | 12 | 22 | 6 | 16 |
| **11** | 0 | 11 | 22 | 7 | 18 | 3 | 14 | 25 | 10 | 21 | 6 | 17 | 2 |
| **12** | 0 | 12 | 24 | 10 | 22 | 8 | 20 | 6 | 18 | 4 | 16 | 2 | 14 |
| **13** | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 |
| **14** | 0 | 14 | 2 | 16 | 4 | 18 | 6 | 20 | 8 | 22 | 10 | 24 | 12 |
| **15** | 0 | 15 | 4 | 19 | 8 | 23 | 12 | **1** | 16 | 5 | 20 | 9 | 24 |
| **16** | 0 | 16 | 6 | 22 | 12 | 2 | 18 | 8 | 24 | 14 | 4 | 20 | 10 |
| **17** | 0 | 17 | 8 | 25 | 16 | 7 | 24 | 15 | 6 | 23 | 14 | 5 | 22 |
| **18** | 0 | 18 | 10 | 2 | 20 | 12 | 4 | 22 | 14 | 6 | 24 | 16 | 8 |
| **19** | 0 | 19 | 12 | 5 | 24 | 17 | 10 | 3 | 22 | 15 | 8 | **1** | 20 |
| **20** | 0 | 20 | 14 | 8 | 2 | 22 | 16 | 10 | 4 | 24 | 18 | 12 | 6 |
| **21** | 0 | 21 | 16 | 11 | 6 | **1** | 22 | 17 | 12 | 7 | 2 | 23 | 18 |
| **22** | 0 | 22 | 18 | 14 | 10 | 6 | 2 | 24 | 20 | 16 | 12 | 8 | 4 |
| **23** | 0 | 23 | 20 | 17 | 14 | 11 | 8 | 5 | 2 | 25 | 22 | 19 | 16 |
| **24** | 0 | 24 | 22 | 20 | 18 | 16 | 14 | 12 | 10 | 8 | 6 | 4 | 2 |
| **25** | 0 | 25 | 24 | 23 | 22 | 21 | 20 | 19 | 18 | 17 | 16 | 15 | 14 |

Colonnes 13 à 25 :

| × | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **0** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| **1** | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |
| **2** | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 |
| **3** | 13 | 16 | 19 | 22 | 25 | 2 | 5 | 8 | 11 | 14 | 17 | 20 | 23 |
| **4** | 0 | 4 | 8 | 12 | 16 | 20 | 24 | 2 | 6 | 10 | 14 | 18 | 22 |
| **5** | 13 | 18 | 23 | 2 | 7 | 12 | 17 | 22 | **1** | 6 | 11 | 16 | 21 |
| **6** | 0 | 6 | 12 | 18 | 24 | 4 | 10 | 16 | 22 | 2 | 8 | 14 | 20 |
| **7** | 13 | 20 | **1** | 8 | 15 | 22 | 3 | 10 | 17 | 24 | 5 | 12 | 19 |
| **8** | 0 | 8 | 16 | 24 | 6 | 14 | 22 | 4 | 12 | 20 | 2 | 10 | 18 |
| **9** | 13 | 22 | 5 | 14 | 23 | 6 | 15 | 24 | 7 | 16 | 25 | 8 | 17 |
| **10** | 0 | 10 | 20 | 4 | 14 | 24 | 8 | 18 | 2 | 12 | 22 | 6 | 16 |
| **11** | 13 | 24 | 9 | 20 | 5 | 16 | **1** | 12 | 23 | 8 | 19 | 4 | 15 |
| **12** | 0 | 12 | 24 | 10 | 22 | 8 | 20 | 6 | 18 | 4 | 16 | 2 | 14 |
| **13** | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 | 0 | 13 |
| **14** | 0 | 14 | 2 | 16 | 4 | 18 | 6 | 20 | 8 | 22 | 10 | 24 | 12 |
| **15** | 13 | 2 | 17 | 6 | 21 | 10 | 25 | 14 | 3 | 18 | 7 | 22 | 11 |
| **16** | 0 | 16 | 6 | 22 | 12 | 2 | 18 | 8 | 24 | 14 | 4 | 20 | 10 |
| **17** | 13 | 4 | 21 | 12 | 3 | 20 | 11 | 2 | 19 | 10 | **1** | 18 | 9 |
| **18** | 0 | 18 | 10 | 2 | 20 | 12 | 4 | 22 | 14 | 6 | 24 | 16 | 8 |
| **19** | 13 | 6 | 25 | 18 | 11 | 4 | 23 | 16 | 9 | 2 | 21 | 14 | 7 |
| **20** | 0 | 20 | 14 | 8 | 2 | 22 | 16 | 10 | 4 | 24 | 18 | 12 | 6 |
| **21** | 13 | 8 | 3 | 24 | 19 | 14 | 9 | 4 | 25 | 20 | 15 | 10 | 5 |
| **22** | 0 | 22 | 18 | 14 | 10 | 6 | 2 | 24 | 20 | 16 | 12 | 8 | 4 |
| **23** | 13 | 10 | 7 | 4 | **1** | 24 | 21 | 18 | 15 | 12 | 9 | 6 | 3 |
| **24** | 0 | 24 | 22 | 20 | 18 | 16 | 14 | 12 | 10 | 8 | 6 | 4 | 2 |
| **25** | 13 | 12 | 11 | 10 | 9 | 8 | 7 | 6 | 5 | 4 | 3 | 2 | **1** |

### 2. Les chiffrements linéaires inversibles

Un **chiffrement linéaire** est $e_a(x) = a\,x \bmod 26$. Chiffrer avec la clef $a$, c’est remplacer chaque lettre $x$ par la case (ligne $a$, colonne $x$) de la table.

**Quand est-il inversible ?** Il faut que deux lettres différentes donnent toujours deux chiffrés différents, c’est-à-dire que **la ligne $a$ contienne chacun des 26 nombres une seule fois**. Lisons la table :

- **ligne 2** : 0, 2, 4, …, 24, puis de nouveau 0, 2, 4… : seuls les nombres pairs apparaissent, chacun **deux fois**. Par exemple $2 \times 0 = 0$ et $2 \times 13 = 26 \equiv 0$ : A et N se chiffrent tous les deux en A. Pas inversible ;
- **ligne 13** : uniquement 0 et 13. Pas inversible ;
- **ligne 3** : 0, 3, 6, …, 24, 1, 4, 7, … : les 26 nombres apparaissent une fois chacun. Inversible, et le 1 est en colonne 9 : $3^{-1} = 9$.

**La règle** (chapitre *Arithmétique modulaire*) : $a$ est inversible modulo 26 si et seulement si $\text{pgcd}(a, 26) = 1$. Comme $26 = 2 \times 13$, ce sont les nombres **impairs** qui ne sont **pas multiples de 13**.

**Réponse.** Il y a **12** chiffrements linéaires inversibles, pour $a \in \{1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\}$. On lit leur inverse sur la table (la colonne où se trouve le 1) :

| $a$ | 1 | 3 | 5 | 7 | 9 | 11 | 15 | 17 | 19 | 21 | 23 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $a^{-1}$ | 1 | 9 | 21 | 15 | 3 | 19 | 7 | 23 | 11 | 5 | 17 | 25 |

Le déchiffrement de $e_a$ est $d(y) = a^{-1}\,y \bmod 26$. En ajoutant une translation, on obtient le chiffrement **affine** $x \mapsto b + a\,x$ : $26 \times 12 = 312$ clefs.

## Exercice 2 — Inverses par Euclide étendu

> [!enonce] Exercice 2
> Utiliser l’algorithme d’Euclide étendu pour calculer les inverses suivants : 1. $17^{-1} \bmod 101$ ; 2. $357^{-1} \bmod 1234$ ; 3. $7690^{-2} \bmod 9987$.

### 1. $17^{-1} \bmod 101$

Chaque ligne vérifie $r = 101\,u + 17\,v$.

```grid
%% Euclide étendu pour 101 et 17 : chaque ligne vérifie r = 101·u + 17·v
head: r q u v
101 · 1 0
17 5 0 1
16 1 1 −5
1 · −1 6
hlrow: 3
```

Ligne par ligne :
- $101 = 5 \times 17 + 16$ : quotient 5. Nouvelle ligne = ligne 1 − 5 × ligne 2 : $r = 101 - 5 \times 17 = 16$, $u = 1 - 5 \times 0 = 1$, $v = 0 - 5 \times 1 = -5$.
- $17 = 1 \times 16 + 1$ : quotient 1. Nouvelle ligne = ligne 2 − 1 × ligne 3 : $r = 1$, $u = 0 - 1 = -1$, $v = 1 - (-5) = 6$.

On a donc $101 \times (-1) + 17 \times 6 = 1$. Modulo 101, le premier terme disparaît : $17 \times 6 \equiv 1$.

**Réponse.** $17^{-1} \equiv 6 \pmod{101}$. Vérification : $17 \times 6 = 102 = 101 + 1$ ✓.

### 2. $357^{-1} \bmod 1234$

```grid
%% Euclide étendu pour 1234 et 357 : chaque ligne vérifie r = 1234·u + 357·v
head: r q u v
1234 · 1 0
357 3 0 1
163 2 1 −3
31 5 −2 7
8 3 11 −38
7 1 −35 121
1 · 46 −159
hlrow: 6
```

Détail des lignes :
- $1234 = 3 \times 357 + 163$ ; $(u, v) = (1 - 3 \times 0,\ 0 - 3 \times 1) = (1, -3)$ ;
- $357 = 2 \times 163 + 31$ ; $(u, v) = (0 - 2 \times 1,\ 1 - 2 \times (-3)) = (-2, 7)$ ;
- $163 = 5 \times 31 + 8$ ; $(u, v) = (1 - 5 \times (-2),\ -3 - 5 \times 7) = (11, -38)$ ;
- $31 = 3 \times 8 + 7$ ; $(u, v) = (-2 - 3 \times 11,\ 7 - 3 \times (-38)) = (-35, 121)$ ;
- $8 = 1 \times 7 + 1$ ; $(u, v) = (11 - (-35),\ -38 - 121) = (46, -159)$.

Donc $1234 \times 46 + 357 \times (-159) = 1$, soit $357 \times (-159) \equiv 1 \pmod{1234}$. On ramène $-159$ entre 0 et 1233 : $-159 + 1234 = 1075$.

**Réponse.** $357^{-1} \equiv 1075 \pmod{1234}$. Vérification : $357 \times 1075 = 383\,775 = 311 \times 1234 + 1$ ✓.

### 3. $7690^{-2} \bmod 9987$

**Ce que veut dire $a^{-2}$** : c’est l’inverse de $a^2$, ou, ce qui revient au même, le carré de l’inverse : $a^{-2} = (a^{-1})^2$. En effet $(a^{-1})^2 \times a^2 = (a^{-1} a)^2 = 1$. On calcule donc d’abord $7690^{-1}$, puis on l’élève au carré.

```grid
%% Euclide étendu pour 9987 et 7690 : chaque ligne vérifie r = 9987·u + 7690·v
head: r q u v
9987 · 1 0
7690 1 0 1
2297 3 1 −1
799 2 −3 4
699 1 7 −9
100 6 −10 13
99 1 67 −87
1 · −77 100
hlrow: 7
```

Les divisions successives : $9987 = 1 \times 7690 + 2297$ ; $7690 = 3 \times 2297 + 799$ ; $2297 = 2 \times 799 + 699$ ; $799 = 1 \times 699 + 100$ ; $699 = 6 \times 100 + 99$ ; $100 = 1 \times 99 + 1$. La dernière ligne donne $9987 \times (-77) + 7690 \times 100 = 1$ : $7690^{-1} \equiv 100$.

Vérification : $7690 \times 100 = 769\,000 = 77 \times 9987 + 1$ ✓ (car $77 \times 9987 = 768\,999$).

Puis $7690^{-2} \equiv 100^2 = 10\,000 = 9987 + 13 \equiv 13$.

**Réponse.** $7690^{-2} \equiv 13 \pmod{9987}$. Vérification : comme $13 \equiv 100^2$, on a $7690^2 \times 13 \equiv 7690^2 \times 100^2 = (7690 \times 100)^2 \equiv 1^2 = 1$ ✓.

## Exercice 3 — Le bateau de croisière

> [!enonce] Exercice 3
> Des personnes sont sur un bateau de croisière. Groupées par table de 25, douze personnes se retrouvent sur la dernière table. Dans les canots de 26 places, neuf personnes seules se répartissent dans le dernier canot. Pour les visites par groupe de 27, vingt-trois personnes forment le dernier groupe. Quel est le nombre de personnes sur le bateau (au minimum) ?

**Traduire en congruences.** « Par tables de 25, il en reste 12 » veut dire que le nombre $x$ de passagers a pour reste 12 dans la division par 25 :

$$
x \equiv 12 \pmod{25}, \qquad x \equiv 9 \pmod{26}, \qquad x \equiv 23 \pmod{27}
$$

**Peut-on appliquer les restes chinois ?** Il faut des modules premiers entre eux deux à deux : $25 = 5^2$, $26 = 2 \times 13$, $27 = 3^3$ n’ont aucun facteur premier commun. Il y a donc une solution unique modulo $25 \times 26 \times 27 = 17\,550$.

**Étape 1 : les deux premières équations.** La 1ʳᵉ dit $x = 12 + 25t$ pour un entier $t$. On remplace dans la 2ᵉ :

$$
12 + 25t \equiv 9 \pmod{26}
$$

Comme $25 = 26 - 1 \equiv -1$, cela devient $12 - t \equiv 9$, donc $t \equiv 3 \pmod{26}$. Avec $t = 3$ : $x = 12 + 75 = 87$. Toutes les solutions des deux premières équations sont $x = 87 + 650s$ ($650 = 25 \times 26$).

Vérification : $87 = 3 \times 25 + 12$ ✓ et $87 = 3 \times 26 + 9$ ✓.

**Étape 2 : la troisième équation.** On remplace $x = 87 + 650s$ :

$$
87 + 650s \equiv 23 \pmod{27}
$$

On réduit : $87 = 3 \times 27 + 6 \equiv 6$ et $650 = 24 \times 27 + 2 \equiv 2$. Donc $6 + 2s \equiv 23$, soit $2s \equiv 17 \pmod{27}$. L’inverse de 2 modulo 27 est 14 ($2 \times 14 = 28 = 27 + 1$). On multiplie par 14 : $s \equiv 17 \times 14 = 238 = 8 \times 27 + 22 \equiv 22$.

**Étape 3 : conclure.** $x = 87 + 650 \times 22 = 87 + 14\,300 = 14\,387$, et c’est la plus petite solution positive (les autres sont $14\,387 + 17\,550k$).

**Réponse.** Il y a au minimum **14 387** personnes. Vérification des trois conditions : $14\,387 = 575 \times 25 + 12$ ✓ ; $14\,387 = 553 \times 26 + 9$ ✓ ; $14\,387 = 532 \times 27 + 23$ ✓.

## Exercice 4 — Un système avec coefficients

> [!enonce] Exercice 4
> Résoudre le système : $13x \equiv 4 \pmod{99}$ et $15x \equiv 56 \pmod{101}$. Indication : utiliser d’abord l’algorithme d’Euclide étendu, puis le théorème des restes chinois.

**L’idée.** Les restes chinois s’appliquent à des équations de la forme $x \equiv \dots$. Il faut donc d’abord **isoler $x$** dans chaque équation, en multipliant par l’inverse du coefficient.

**Étape 1 : $13^{-1} \bmod 99$.**

```grid
%% Euclide étendu pour 99 et 13
head: r q u v
99 · 1 0
13 7 0 1
8 1 1 −7
5 1 −1 8
3 1 2 −15
2 1 −3 23
1 · 5 −38
hlrow: 6
```

$99 \times 5 + 13 \times (-38) = 1$, donc $13^{-1} \equiv -38 \equiv 61 \pmod{99}$. Vérification : $13 \times 61 = 793 = 8 \times 99 + 1$ ✓.

On multiplie $13x \equiv 4$ par 61 : $x \equiv 4 \times 61 = 244 = 2 \times 99 + 46 \equiv 46 \pmod{99}$.

**Étape 2 : $15^{-1} \bmod 101$.**

```grid
%% Euclide étendu pour 101 et 15
head: r q u v
101 · 1 0
15 6 0 1
11 1 1 −6
4 2 −1 7
3 1 3 −20
1 · −4 27
hlrow: 5
```

$101 \times (-4) + 15 \times 27 = 1$, donc $15^{-1} \equiv 27 \pmod{101}$. Vérification : $15 \times 27 = 405 = 4 \times 101 + 1$ ✓.

On multiplie $15x \equiv 56$ par 27 : $x \equiv 56 \times 27 = 1512 = 14 \times 101 + 98 \equiv 98 \pmod{101}$.

**Étape 3 : restes chinois** sur $x \equiv 46 \pmod{99}$ et $x \equiv 98 \pmod{101}$ (99 et 101 sont premiers entre eux). On écrit $x = 46 + 99t$ et on remplace :

$$
46 + 99t \equiv 98 \pmod{101}
$$

Comme $99 = 101 - 2 \equiv -2$ : $46 - 2t \equiv 98$, donc $-2t \equiv 52$, puis $t \equiv -26 \equiv 75 \pmod{101}$ (on a divisé par $-2$, ce qui est permis car 2 est inversible modulo 101). Donc $x = 46 + 99 \times 75 = 46 + 7425 = 7471$.

**Réponse.** $x \equiv 7471 \pmod{9999}$ ($9999 = 99 \times 101$). Vérification : $13 \times 7471 = 97\,123 = 981 \times 99 + 4$ ✓ et $15 \times 7471 = 112\,065 = 1109 \times 101 + 56$ ✓.

## Exercice 5 — Inverse d’une matrice modulo 26

> [!enonce] Exercice 5
> Retrouver l’inverse modulo 26 de la matrice $\begin{pmatrix} 13 & 4 \\ 6 & 13 \end{pmatrix}$.

**La formule** (chapitre *Substitutions*, chiffrement de Hill) : pour $K = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$,

$$
K^{-1} = (ad - bc)^{-1} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \bmod 26
$$

à condition que le **déterminant** $ad - bc$ soit inversible modulo 26.

1. **Déterminant** : $13 \times 13 - 4 \times 6 = 169 - 24 = 145$. Modulo 26 : $145 = 5 \times 26 + 15$, donc $\det \equiv 15$.
2. **Est-il inversible ?** 15 est impair et pas multiple de 13 : oui. Dans la table de l’exercice 1, $15^{-1} = 7$ ($15 \times 7 = 105 = 4 \times 26 + 1$).
3. **Matrice « échangée »** : on échange $a$ et $d$, on change le signe de $b$ et $c$ : $\begin{pmatrix} 13 & -4 \\ -6 & 13 \end{pmatrix}$.
4. **On multiplie par 7** : $\begin{pmatrix} 91 & -28 \\ -42 & 91 \end{pmatrix}$.
5. **On réduit modulo 26** : $91 = 3 \times 26 + 13 \equiv 13$ ; $-28 + 52 = 24$ ; $-42 + 52 = 10$.

**Réponse.**

$$
\begin{pmatrix} 13 & 4 \\ 6 & 13 \end{pmatrix}^{-1} \equiv \begin{pmatrix} 13 & 24 \\ 10 & 13 \end{pmatrix} \pmod{26}
$$

**Vérification** (on multiplie les deux matrices) :
- case (1,1) : $13 \times 13 + 4 \times 10 = 169 + 40 = 209 = 8 \times 26 + 1 \equiv 1$ ✓ ;
- case (1,2) : $13 \times 24 + 4 \times 13 = 312 + 52 = 364 = 14 \times 26 \equiv 0$ ✓ ;
- case (2,1) : $6 \times 13 + 13 \times 10 = 78 + 130 = 208 = 8 \times 26 \equiv 0$ ✓ ;
- case (2,2) : $6 \times 24 + 13 \times 13 = 144 + 169 = 313 = 12 \times 26 + 1 \equiv 1$ ✓.

## Exercice 6 — Le chiffrement de Hill

> [!enonce] Exercice 6
> Le chiffrement de Hill : $C = K \cdot M \pmod{26}$, où $M$ est un bloc de $n$ lettres du clair (nombres de 0 à 25) et $K$ une matrice carrée secrète.
> 1. Chiffrer le texte `JOUR` avec la matrice $\begin{pmatrix} 1 & 4 \\ 5 & 3 \end{pmatrix}$.
> 2. Déchiffrer le texte `PVGT` avec cette même matrice.
> 3. On sait que le texte clair `conversation` donne le texte chiffré `SUDOOLOSZHIB` par un chiffrement de Hill (taille de matrice non spécifiée). Déterminer la clé utilisée.

### 1. Chiffrer `JOUR`

On découpe en blocs de 2 lettres : `JO` = (9, 14) et `UR` = (20, 17). Chaque bloc est un vecteur colonne, multiplié par $K$ :

$$
\begin{pmatrix} 1 & 4 \\ 5 & 3 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} x + 4y \\ 5x + 3y \end{pmatrix}
$$

- `JO` : $9 + 4 \times 14 = 65 = 2 \times 26 + 13$ → 13 = **N** ; $5 \times 9 + 3 \times 14 = 87 = 3 \times 26 + 9$ → 9 = **J**.
- `UR` : $20 + 4 \times 17 = 88 = 3 \times 26 + 10$ → 10 = **K** ; $5 \times 20 + 3 \times 17 = 151 = 5 \times 26 + 21$ → 21 = **V**.

**Réponse.** `JOUR` → `NJKV`.

### 2. Déchiffrer `PVGT`

Il faut $K^{-1}$ (même méthode qu’à l’exercice 5) :
1. $\det K = 1 \times 3 - 4 \times 5 = -17 \equiv 9$ ;
2. $9^{-1} = 3$ ($9 \times 3 = 27 \equiv 1$) ;
3. $K^{-1} = 3 \begin{pmatrix} 3 & -4 \\ -5 & 1 \end{pmatrix} = \begin{pmatrix} 9 & -12 \\ -15 & 3 \end{pmatrix} \equiv \begin{pmatrix} 9 & 14 \\ 11 & 3 \end{pmatrix}$.

Puis on multiplie chaque bloc chiffré par $K^{-1}$ :
- `PV` = (15, 21) : $9 \times 15 + 14 \times 21 = 135 + 294 = 429 = 16 \times 26 + 13$ → **N** ; $11 \times 15 + 3 \times 21 = 165 + 63 = 228 = 8 \times 26 + 20$ → **U**.
- `GT` = (6, 19) : $9 \times 6 + 14 \times 19 = 54 + 266 = 320 = 12 \times 26 + 8$ → **I** ; $11 \times 6 + 3 \times 19 = 66 + 57 = 123 = 4 \times 26 + 19$ → **T**.

**Réponse.** `PVGT` → `NUIT`.

### 3. Retrouver la clef à partir d’un clair connu

**L’idée** (chapitre *Substitutions*) : Hill est **linéaire**. Si l’on connaît $n$ blocs clairs et leurs chiffrés, on les range **en colonnes** dans deux matrices $M$ (clairs) et $C$ (chiffrés). Comme chaque colonne vérifie $C_j = K M_j$, on a $C = K M$, donc

$$
K = C \cdot M^{-1} \pmod{26}
$$

à condition que $M$ soit inversible modulo 26.

**Quelle taille ?** 12 lettres peuvent se découper en blocs de 2, 3, 4 ou 6. On essaie la plus petite, $n = 2$. Les blocs :

| clair | co | nv | er | sa | ti | on |
|---|---|---|---|---|---|---|
| nombres | (2, 14) | (13, 21) | (4, 17) | (18, 0) | (19, 8) | (14, 13) |
| chiffré | SU | DO | OL | OS | ZH | IB |
| nombres | (18, 20) | (3, 14) | (14, 11) | (14, 18) | (25, 7) | (8, 1) |

**Choisir deux blocs dont la matrice est inversible.** Avec `co` et `nv` : $M = \begin{pmatrix} 2 & 13 \\ 14 & 21 \end{pmatrix}$, $\det = 42 - 182 = -140 \equiv 16$, **pair** : non inversible. On essaie `nv` et `er` : $M = \begin{pmatrix} 13 & 4 \\ 21 & 17 \end{pmatrix}$, $\det = 13 \times 17 - 4 \times 21 = 221 - 84 = 137 = 5 \times 26 + 7 \equiv 7$, impair et non multiple de 13 : **inversible** ($7^{-1} = 15$).

**Calcul de $M^{-1}$.**

$$
M^{-1} = 15 \begin{pmatrix} 17 & -4 \\ -21 & 13 \end{pmatrix} = \begin{pmatrix} 255 & -60 \\ -315 & 195 \end{pmatrix} \equiv \begin{pmatrix} 21 & 18 \\ 23 & 13 \end{pmatrix}
$$

($255 - 9 \times 26 = 21$ ; $-60 + 3 \times 26 = 18$ ; $-315 + 13 \times 26 = 23$ ; $195 - 7 \times 26 = 13$.)

**Calcul de $K = C M^{-1}$**, avec $C = \begin{pmatrix} 3 & 14 \\ 14 & 11 \end{pmatrix}$ (colonnes `DO` et `OL`) :

- case (1,1) : $3 \times 21 + 14 \times 23 = 63 + 322 = 385 = 14 \times 26 + 21 \equiv 21$ ;
- case (1,2) : $3 \times 18 + 14 \times 13 = 54 + 182 = 236 = 9 \times 26 + 2 \equiv 2$ ;
- case (2,1) : $14 \times 21 + 11 \times 23 = 294 + 253 = 547 = 21 \times 26 + 1 \equiv 1$ ;
- case (2,2) : $14 \times 18 + 11 \times 13 = 252 + 143 = 395 = 15 \times 26 + 5 \equiv 5$.

$$
K = \begin{pmatrix} 21 & 2 \\ 1 & 5 \end{pmatrix}
$$

**Vérifier sur les autres blocs** (indispensable : si la taille supposée était fausse, la clef ne marcherait pas ailleurs).
- `co` = (2, 14) : $21 \times 2 + 2 \times 14 = 70 \equiv 18$ (S) et $2 + 5 \times 14 = 72 \equiv 20$ (U) → `SU` ✓.
- `sa` = (18, 0) : $378 \equiv 14$ (O) et $18$ (S) → `OS` ✓.
- `ti` = (19, 8) : $399 + 16 = 415 \equiv 25$ (Z) et $19 + 40 = 59 \equiv 7$ (H) → `ZH` ✓.
- `on` = (14, 13) : $294 + 26 = 320 \equiv 8$ (I) et $14 + 65 = 79 \equiv 1$ (B) → `IB` ✓.

**Réponse.** La clef est la matrice 2 × 2 $K = \begin{pmatrix} 21 & 2 \\ 1 & 5 \end{pmatrix}$ ($\det = 105 - 2 = 103 \equiv 25$, inversible). On a vérifié par programme que c’est la seule matrice 2 × 2 qui convient, et qu’aucune matrice 3 × 3 ne transforme `conversation` en `SUDOOLOSZHIB`.

## Exercice 7 — RSA lettre par lettre

> [!enonce] Exercice 7 (Stinson 5.15)
> Bob utilise RSA avec un modulo $n$ impossible à factoriser. Alice lui envoie un message dont chaque caractère (A = 0, B = 1, …) est chiffré **séparément**.
> a) Décrire comment Oscar peut facilement décrypter un message chiffré de cette façon.
> b) Illustrer l’attaque en décryptant, sans factoriser, le chiffré `365, 0, 4845, 17173, 1437, 1437, 0` (chiffré avec $n = 18721$ et $e = 25$). Quelle(s) lettre(s) allez-vous calculer en premier ?

### a) L’attaque

RSA chiffre un nombre $m$ en $c = m^e \bmod n$ avec la clef **publique** $(n, e)$. Or ici, $m$ ne peut prendre que **26 valeurs** (0 à 25). Oscar, qui connaît $(n, e)$ comme tout le monde, peut donc **chiffrer lui-même les 26 lettres** et construire un dictionnaire « chiffré → lettre ». Il lui suffit ensuite de lire chaque nombre du message dans son dictionnaire. Il n’a besoin ni de la clef privée $d$, ni de factoriser $n$.

C’est un **échec de protocole** : RSA est sûr, mais l’**espace des messages** est trop petit. Remède : chiffrer de longs blocs, avec un **bourrage aléatoire** (chapitre *RSA*, « Petit espace de messages »).

### b) Le décryptement

**Quelles lettres calculer en premier ?** Celles qui demandent le moins de calcul, et celles que le message suggère :
- $0^{25} = 0$ : un chiffré égal à **0** est forcément **A** (et $1^{25} = 1$ donnerait B). Le message contient deux 0 : ce sont des A.
- La valeur **1437 apparaît deux fois de suite** : probablement une lettre doublée fréquente en français (SS, LL, EE, TT…). On teste ces lettres en priorité.
- Ensuite, les lettres les plus fréquentes du français (E, S, A, N, T, I…).

**Exemple de calcul : E = 4.** On calcule $4^{25} \bmod 18721$ par exponentiation rapide ($25 = 11001$ en binaire) :

```grid
%% 4^25 mod 18721 : une ligne par bit de 25 = 11001
head: bit carré résultat
1 · 4
1 16 64
0 4096 4096
0 3200 3200
1 18334 17173
```

(1ʳᵉ ligne : on part de 4 ; bit 1 : $4^2 = 16$, puis $\times 4 = 64$ ; bit 0 : $64^2 = 4096$ ; bit 0 : $4096^2 = 16\,777\,216 \equiv 3200$ ; bit 1 : $3200^2 \equiv 18\,334$, puis $\times 4 \equiv 17\,173$.) Donc E se chiffre en **17173**.

De la même façon, on obtient :

| lettre | A | E | N | S | V |
|---|---|---|---|---|---|
| $m$ | 0 | 4 | 13 | 18 | 21 |
| $m^{25} \bmod 18721$ | 0 | 17173 | 4845 | 1437 | 365 |

**Lecture du message :** 365 → V, 0 → A, 4845 → N, 17173 → E, 1437 → S, 1437 → S, 0 → A.

**Réponse.** Le message est **VANESSA**.

## Exercice 8 — L’exponentiation rapide

> [!enonce] Exercice 8
> a) Déterminer le nombre maximal de multiplications qu’il faut effectuer avec cette méthode pour calculer $x^n$.
> b) Calculer $3^{5032} \bmod 50$.

### a) Le nombre maximal de multiplications

**La méthode** (chapitre *Arithmétique modulaire*, version « de gauche à droite ») : on écrit $n$ en binaire ; on part de $x$ (premier bit, toujours 1) ; puis pour **chacun des bits suivants**, on élève le résultat **au carré** (1 multiplication), et si le bit vaut 1 on **multiplie par $x$** (1 multiplication de plus).

Si $n$ s’écrit sur $k + 1$ bits, c’est-à-dire $k = \lfloor \log_2 n \rfloor$, il y a $k$ bits après le premier :
- $k$ carrés, toujours ;
- au plus $k$ multiplications par $x$, quand tous ces bits valent 1.

**Réponse.** Au plus $2k = 2\lfloor \log_2 n \rfloor$ multiplications, atteint quand $n = 2^{k+1} - 1$ (écriture binaire `11…1`). Par exemple $x^{15}$ ($15 = 1111$) : 3 carrés et 3 multiplications, soit 6, contre 14 multiplications naïves.

### b) $3^{5032} \bmod 50$

**Méthode 1 : exponentiation rapide.** $5032 = 4096 + 512 + 256 + 128 + 32 + 8$, donc en binaire `1001110101000` (13 bits).

```grid
%% 3^5032 mod 50 : une ligne par bit de 5032 = 1001110101000, du poids fort au poids faible
head: bit carré résultat
1 · 3
0 9 9
0 31 31
1 11 33
1 39 17
1 39 17
0 39 39
1 21 13
0 19 19
1 11 33
0 39 39
0 21 21
0 41 41
```

Lecture des premières lignes : on part de 3 ; bit 0 : $3^2 = 9$ ; bit 0 : $9^2 = 81 \equiv 31$ ; bit 1 : $31^2 = 961 \equiv 11$, puis $11 \times 3 = 33$ ; bit 1 : $33^2 = 1089 \equiv 39$, puis $39 \times 3 = 117 \equiv 17$ ; etc. On fait 12 carrés et 5 multiplications par 3 : 17 multiplications.

**Méthode 2 : réduire l’exposant avec Euler** (plus rapide à la main). $\text{pgcd}(3, 50) = 1$ et $\varphi(50) = \varphi(2) \times \varphi(25) = 1 \times 20 = 20$, donc $3^{20} \equiv 1 \pmod{50}$. On divise l’exposant par 20 : $5032 = 251 \times 20 + 12$. Donc

$$
3^{5032} = (3^{20})^{251} \times 3^{12} \equiv 1^{251} \times 3^{12} = 3^{12}
$$

Et $3^{12} = 531\,441 = 10\,628 \times 50 + 41$.

**Réponse.** $3^{5032} \equiv 41 \pmod{50}$ (les deux méthodes concordent).

## Exercice 9 — L’attaque cyclique

> [!enonce] Exercice 9
> Soit $(n, e)$ une clef publique RSA. Pour $m \in \{0, \dots, n-1\}$, soit $c = m^e \bmod n$. Prouver qu’il existe un entier positif $k$ avec $m^{e^k} \equiv m \pmod n$. Pour un tel $k$, prouver que $c^{e^{k-1}} \equiv m \pmod n$. Est-ce dangereux pour RSA ? Soient $n = 493$ et $e = 3$. Déterminer la plus petite valeur de $k$ pour laquelle l’attaque cyclique marche.

### Existence de $k$

**Rappel RSA.** $n = pq$, $\varphi(n) = (p-1)(q-1)$, et $e$ est choisi **premier avec $\varphi(n)$** (sinon il n’y aurait pas de clef privée $d$). La propriété qui fait marcher RSA : si $a \equiv 1 \pmod{\varphi(n)}$, alors $m^a \equiv m \pmod n$ pour **tout** $m$ (c’est ainsi qu’on prouve $m^{ed} \equiv m$, avec $ed \equiv 1$).

**On cherche donc $k$ tel que $e^k \equiv 1 \pmod{\varphi(n)}$.** Comme $e$ est premier avec $\varphi(n)$, $e$ est un élément inversible de $\mathbb{Z}/\varphi(n)\mathbb{Z}$. Le théorème d’Euler appliqué modulo $\varphi(n)$ donne $e^{\varphi(\varphi(n))} \equiv 1 \pmod{\varphi(n)}$ : il suffit de prendre $k = \varphi(\varphi(n))$, qui est bien un entier positif. (Autre argument : les puissances $e, e^2, e^3, \dots$ modulo $\varphi(n)$ ne prennent qu’un nombre fini de valeurs, donc finissent par revenir à 1.)

Alors $e^k = 1 + t\,\varphi(n)$, et par la propriété de RSA, $m^{e^k} \equiv m \pmod n$.

### $c^{e^{k-1}} \equiv m$

On remplace $c$ par $m^e$ et on utilise $(a^b)^c = a^{bc}$ :

$$
c^{e^{k-1}} = \left(m^e\right)^{e^{k-1}} = m^{e \times e^{k-1}} = m^{e^k} \equiv m \pmod n
$$

### Est-ce dangereux ?

**Oui, si $k$ est petit.** Oscar intercepte $c$ et, avec la seule clef **publique**, calcule $c^e$, puis $(c^e)^e = c^{e^2}$, etc. : il **rechiffre** le chiffré encore et encore. Dès qu’il retombe sur $c$, l’élément juste avant est $m$ (car il vérifie $\text{(élément)}^e = c$). Pas de factorisation, pas de clef privée. Pour que RSA reste sûr, il faut que $k$ soit **astronomique** : on choisit $p$ et $q$ pour que $p - 1$ et $q - 1$ aient de grands facteurs premiers.

### Le cas $n = 493$, $e = 3$

**Factoriser** : $493 = 17 \times 29$ (on essaie les petits premiers : 493 n’est pas divisible par 2, 3, 5, 7, 11, 13 ; $17 \times 29 = 493$ ✓).

**On veut le plus petit $k$ tel que $m^{3^k} \equiv m \pmod{493}$ pour tous les messages $m$.** D’après les restes chinois, il suffit que ce soit vrai modulo 17 **et** modulo 29.
- Modulo 17 (premier) : par Fermat, les exposants se réduisent modulo $17 - 1 = 16$. Il faut $3^k \equiv 1 \pmod{16}$.
- Modulo 29 : les exposants se réduisent modulo $29 - 1 = 28$. Il faut $3^k \equiv 1 \pmod{28}$.

**Puissances de 3 modulo 16** : $3^1 = 3$, $3^2 = 9$, $3^3 = 27 \equiv 11$, $3^4 = 33 \equiv 1$. Donc $3^k \equiv 1 \pmod{16}$ exactement quand $k$ est **multiple de 4**.

**Puissances de 3 modulo 28** : $3$, $9$, $27$, $81 \equiv 25$, $75 \equiv 19$, $57 \equiv 1$. Donc $3^k \equiv 1 \pmod{28}$ exactement quand $k$ est **multiple de 6**.

Il faut $k$ multiple de 4 et de 6 : le plus petit est $\text{ppcm}(4, 6) = 12$.

**Réponse.** $k = 12$ : pour **n’importe quel** message, 12 rechiffrements suffisent à retomber sur le chiffré, et le 11ᵉ redonne le clair. (Pour certains messages, c’est encore plus rapide : par programme, on trouve que 9 messages bouclent dès $k = 1$, 36 en $k = 2$, 40 en $k = 4$, 216 en $k = 6$ et 192 en $k = 12$.)

> [!warn] Pourquoi pas $\varphi(n)$ directement ?
> $\varphi(493) = 16 \times 28 = 448$, et le plus petit $k$ avec $3^k \equiv 1 \pmod{448}$ est 48. Ce $k = 48$ marche aussi, mais ce n’est pas le plus petit : la condition $e^k \equiv 1 \pmod{\varphi(n)}$ est **suffisante**, pas nécessaire. Ce qui compte vraiment, c’est la condition modulo $p - 1$ et modulo $q - 1$ séparément, c’est-à-dire modulo $\text{ppcm}(p - 1, q - 1) = \text{ppcm}(16, 28) = 112$ ; et l’ordre de 3 modulo 112 est bien 12.

## Exercice 10 — RSA avec des premiers jumeaux

> [!enonce] Exercice 10
> On construit un système RSA à partir de deux nombres premiers jumeaux $(p, q = p + 2)$.
> 1) Peut-on trouver un couple de nombres suffisamment grands pour assurer la sécurité du système ?
> 2) Quelle attaque peut-on effectuer sur le module sachant que sa décomposition est à base de nombres jumeaux ? Essayer avec $n = 4\,112\,783$.

### 1. Des jumeaux assez grands ?

**Oui, il en existe** : on connaît des couples de premiers jumeaux de centaines de milliers de chiffres, bien plus grands que les ~300 chiffres d’un premier RSA 2048 bits. La taille n’est donc pas le problème. **Mais le système n’est pas sûr pour autant** : la question 2 montre que la structure $q = p + 2$ permet de factoriser $n$ instantanément, quelle que soit sa taille.

### 2. L’attaque

**L’identité clef** :

$$
n + 1 = p(p + 2) + 1 = p^2 + 2p + 1 = (p + 1)^2
$$

Donc $n + 1$ est un **carré parfait**, et $p + 1 = \sqrt{n + 1}$. Il suffit d’une racine carrée pour factoriser.

**Avec $n = 4\,112\,783$** :
- $n + 1 = 4\,112\,784$ ;
- $\sqrt{4\,112\,784} = 2028$ (vérification : $2028^2 = 2000^2 + 2 \times 2000 \times 28 + 28^2 = 4\,000\,000 + 112\,000 + 784 = 4\,112\,784$ ✓) ;
- donc $p + 1 = 2028$ : $p = 2027$ et $q = 2029$.

**Vérification** : $2027 \times 2029 = (2028 - 1)(2028 + 1) = 2028^2 - 1 = 4\,112\,783$ ✓.

**Généralisation : la méthode de Fermat** (chapitre *RSA*, « Des premiers trop proches »). Pour tout $n = pq$ avec $p$ et $q$ proches, on écrit $n = a^2 - b^2$ avec $a = \frac{p+q}{2}$ et $b = \frac{q-p}{2}$. On essaie $a = \lceil \sqrt n \rceil$, $a + 1$, … jusqu’à ce que $a^2 - n$ soit un carré $b^2$ ; alors $p = a - b$, $q = a + b$. Ici, $\lceil \sqrt{4\,112\,783} \rceil = 2028$ et $2028^2 - n = 1 = 1^2$ : trouvé dès le premier essai ($b = 1$, la moitié de l’écart 2).

**Morale** : $p$ et $q$ doivent être choisis **indépendamment** et assez éloignés l’un de l’autre.

> [!exam] À retenir du TD 6
> - $a$ inversible modulo 26 ⇔ impair et non multiple de 13 : 12 chiffrements linéaires inversibles.
> - Euclide étendu en tableau : chaque ligne vérifie $r = n u + a v$ ; quand $r = 1$, $a^{-1} \equiv v$. Et $a^{-2} = (a^{-1})^2$.
> - Restes chinois : isoler $x$ (multiplier par l’inverse du coefficient), puis remplacer $x = a + mt$ dans l’équation suivante.
> - Inverse d’une matrice 2 × 2 : $(\det)^{-1}$ × (échanger $a$ et $d$, opposer $b$ et $c$), tout modulo 26 ; il faut $\det$ inversible.
> - Hill tombe à clair connu : $K = C M^{-1}$ ; vérifier la clef sur les autres blocs.
> - RSA lettre par lettre : dictionnaire des 26 chiffrés, aucune factorisation.
> - Exponentiation rapide : au plus $2\lfloor \log_2 n \rfloor$ multiplications ; Euler pour réduire l’exposant.
> - Attaque cyclique : rechiffrer jusqu’à revenir à $c$ ; dangereuse si l’ordre de $e$ est petit ($k = 12$ pour $n = 493$, $e = 3$).
> - Premiers jumeaux : $n + 1 = (p + 1)^2$ ; plus généralement Fermat si $p$ et $q$ sont proches.
