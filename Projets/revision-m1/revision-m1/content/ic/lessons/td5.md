## Ce que travaille ce TD

Ce TD fait **toutes les opérations du DES à la main** : vérifier la parité de la clef, appliquer une table de permutation, fabriquer une sous-clef, lire une boîte S, puis comprendre deux faiblesses (clefs faibles et attaque sur un tour) et les **modes de chaînage**. Tout s’appuie sur le chapitre *Chiffrement par blocs et DES*.

### Les outils dont on a besoin

**Hexadécimal ↔ binaire.** Chaque chiffre hexadécimal vaut exactement 4 bits :

| hexa | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| binaire | 0000 | 0001 | 0010 | 0011 | 0100 | 0101 | 0110 | 0111 | 1000 | 1001 | 1010 | 1011 | 1100 | 1101 | 1110 | 1111 |

Une clef DES de 16 chiffres hexadécimaux fait donc $16 \times 4 = 64$ bits, soit 8 octets.

**Lire une table de permutation.** Les tables du DES (IP, PC1, PC2, E, P) se lisent **ligne par ligne, de gauche à droite**. La $n$-ième case indique **d’où vient** le bit placé en position $n$ : si la 1ʳᵉ case vaut 57, le 1ᵉʳ bit de la sortie est le 57ᵉ bit de l’entrée. Les bits sont numérotés **à partir de 1**, de gauche à droite.

**Lire la boîte S1.** Pour une entrée de 6 bits $b_1 b_2 b_3 b_4 b_5 b_6$ : la **ligne** est le nombre écrit avec les deux bits extrêmes $b_1 b_6$ (de 0 à 3), la **colonne** est le nombre écrit avec les quatre bits du milieu $b_2 b_3 b_4 b_5$ (de 0 à 15). La case donne la sortie, un nombre de 0 à 15 écrit sur 4 bits.

```text
S1    0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
 0:  14  4 13  1  2 15 11  8  3 10  6 12  5  9  0  7
 1:   0 15  7  4 14  2 13  1 10  6 12 11  9  5  3  8
 2:   4  1 14  8 13  6  2 11 15 12  9  7  3 10  5  0
 3:  15 12  8  2  4  9  1  7  5 11  3 14 10  0  6 13
```

**Le ou-exclusif (XOR, ⊕)** se fait bit à bit : $0 \oplus 0 = 1 \oplus 1 = 0$ et $0 \oplus 1 = 1 \oplus 0 = 1$. Propriété clef : $a \oplus b \oplus b = a$.

## Exercice 1 — La parité de la clef

> [!enonce] Exercice 1
> Vérifier la parité de la clé D.E.S. suivante : `1ADEC028FF342A8B`. Corriger si nécessaire.

**La règle.** Dans une clef DES de 64 bits, le **dernier bit de chaque octet** (bits 8, 16, …, 64) est un bit de **parité impaire** : il est choisi pour que chaque octet contienne un **nombre impair de 1**. Ces 8 bits ne servent pas au chiffrement (PC1 les ignore) ; ils permettent seulement de détecter une erreur de saisie.

**La méthode.** On découpe la clef en 8 octets (2 chiffres hexadécimaux chacun), on écrit chaque octet en binaire, on compte ses 1. Si le nombre est **pair**, on inverse le **dernier** bit (0 ↔ 1), ce qui rend le nombre de 1 impair sans toucher aux 7 bits utiles.

| octet | binaire | nombre de 1 | parité | correction |
|---|---|---|---|---|
| `1A` | `0001 1010` | 3 | impair : correct | `1A` |
| `DE` | `1101 1110` | 6 | **pair** | dernier bit 0 → 1 : `1101 1111` = `DF` |
| `C0` | `1100 0000` | 2 | **pair** | `1100 0001` = `C1` |
| `28` | `0010 1000` | 2 | **pair** | `0010 1001` = `29` |
| `FF` | `1111 1111` | 8 | **pair** | dernier bit 1 → 0 : `1111 1110` = `FE` |
| `34` | `0011 0100` | 3 | impair : correct | `34` |
| `2A` | `0010 1010` | 3 | impair : correct | `2A` |
| `8B` | `1000 1011` | 4 | **pair** | `1000 1010` = `8A` |

**Réponse.** La clef n’est pas valide (5 octets sur 8 ont une parité paire). La clef corrigée est `1ADFC129FE342A8A`.

> [!tip] Astuce de vérification
> Changer le dernier bit d’un octet modifie son dernier chiffre hexadécimal de ±1 : `E` → `F`, `0` → `1`, `8` → `9`, `F` → `E`, `B` → `A`. Un octet a une parité impaire exactement quand le nombre de 1 de ses **deux** chiffres hexadécimaux, additionnés, est impair.

## Exercice 2 — La permutation initiale IP sur un texte

> [!enonce] Exercice 2
> Utiliser la table de permutation IP du DES pour chiffrer le texte suivant :
> `Lepetitchaperonrouge,quientenditlagrossevoixduloup,eutpeurdabord`
>
> ```text
> 58 50 42 34 26 18 10  2
> 60 52 44 36 28 20 12  4
> 62 54 46 38 30 22 14  6
> 64 56 48 40 32 24 16  8
> 57 49 41 33 25 17  9  1
> 59 51 43 35 27 19 11  3
> 61 53 45 37 29 21 13  5
> 63 55 47 39 31 23 15  7
> ```
>
> Trouver la permutation permettant de déchiffrer le texte. Que vous rappelle-t-elle ?
> Rappel : pour utiliser cette permutation (chiffrement par transposition), il faut que cette matrice soit secrète, ce qui n’est pas le cas dans l’algorithme DES. Dans le DES, cette matrice fait intervenir des positions de bit et non des positions de lettre.

**Étape 1 : compter.** Le texte fait exactement **64 caractères** (lettres, virgules comprises) : autant que de cases dans IP. On numérote les caractères de 1 à 64.

**Étape 2 : appliquer la table.** La sortie se construit case par case : le 1ᵉʳ caractère du chiffré est le caractère n° 58 du clair, le 2ᵉ est le n° 50, etc. Pour le voir d’un coup, on écrit le clair **ligne par ligne** dans une grille 8 × 8 : le caractère n° $8(r-1) + c$ est en ligne $r$, colonne $c$.

```grid
%% Le texte écrit ligne par ligne dans une grille 8 × 8 : la case (ligne r, colonne c) porte le caractère n° 8(r−1)+c
order: 5 1 6 2 7 3 8 4
head: c1 c2 c3 c4 c5 c6 c7 c8
side: 1 2 3 4 5 6 7 8
L e p e t i t c
h a p e r o n r
o u g e , q u i
e n t e n d i t
l a g r o s s e
v o i x d u l o
u p , e u t p e
u r d a b o r d
```

**Retrouver un caractère à partir de son numéro.** Dans la grille, chaque ligne contient 8 caractères. Le caractère n° $k$ se trouve donc :
- à la ligne $\lceil k / 8 \rceil$ (on divise par 8 et on arrondit au-dessus) ;
- à la colonne « reste », c’est-à-dire ce qu’il reste quand on enlève les lignes complètes qui précèdent.

Exemple : $58 = 7 \times 8 + 2$. Il y a 7 lignes complètes avant lui (7 × 8 = 56 caractères), puis il est le **2ᵉ** de la ligne suivante : **ligne 8, colonne 2**. Dans la grille, ligne 8 (`urdabord`), colonne 2 : c’est `r`.

**La 1ʳᵉ ligne de IP, case par case.** On applique ce calcul aux 8 nombres de la 1ʳᵉ ligne de IP :

| case de IP | numéro lu | calcul | ligne | colonne | caractère |
|---|---|---|---|---|---|
| 1 | 58 | $7 \times 8 + 2$ | 8 | 2 | `r` (u**r**dabord) |
| 2 | 50 | $6 \times 8 + 2$ | 7 | 2 | `p` (u**p**,eutpe) |
| 3 | 42 | $5 \times 8 + 2$ | 6 | 2 | `o` (v**o**ixdulo) |
| 4 | 34 | $4 \times 8 + 2$ | 5 | 2 | `a` (l**a**grosse) |
| 5 | 26 | $3 \times 8 + 2$ | 4 | 2 | `n` (e**n**tendit) |
| 6 | 18 | $2 \times 8 + 2$ | 3 | 2 | `u` (o**u**ge,qui) |
| 7 | 10 | $1 \times 8 + 2$ | 2 | 2 | `a` (h**a**peronr) |
| 8 | 2 | $0 \times 8 + 2$ | 1 | 2 | `e` (L**e**petitc) |

Les 8 premiers caractères du chiffré sont donc `rpoanuae`.

**Ce qu’on remarque.** D’une case à la suivante, le numéro **diminue de 8**. Enlever 8, c’est enlever une ligne entière : on reste dans la **même colonne** (ici la colonne 2) et on **remonte d’une ligne**. La 1ʳᵉ ligne de IP revient donc à lire **la colonne 2 de bas en haut**.

**Les autres lignes de IP** suivent la même règle ; seul le **dernier nombre** (celui qui est dans la ligne 1 de la grille) change, et il donne la colonne :

| ligne de IP | nombres | colonne lue (de bas en haut) | caractères obtenus |
|---|---|---|---|
| 1 | 58, 50, …, 10, 2 | 2 | `rpoanuae` |
| 2 | 60, 52, …, 12, 4 | 4 | `aexreeee` |
| 3 | 62, 54, …, 14, 6 | 6 | `otusdqoi` |
| 4 | 64, 56, …, 16, 8 | 8 | `deoetirc` |
| 5 | 57, 49, …, 9, 1 | 1 | `uuvleohL` |
| 6 | 59, 51, …, 11, 3 | 3 | `d,igtgpp` |
| 7 | 61, 53, …, 13, 5 | 5 | `budon,rt` |
| 8 | 63, 55, …, 15, 7 | 7 | `rplsiunt` |

Les colonnes sont donc lues dans l’ordre **2, 4, 6, 8** (les colonnes paires), puis **1, 3, 5, 7** (les impaires). Les petits numéros au-dessus de la grille indiquent ce rang de lecture : la colonne 2 porte le 1 (lue en premier), la colonne 4 le 2, …, la colonne 1 le 5, etc.

**Réponse.** Le chiffré, par blocs de 8 (un bloc par colonne lue) :

`rpoanuae aexreeee otusdqoi deoetirc uuvleohL d,igtgpp budon,rt rplsiunt`

soit `rpoanuaeaexreeeeotusdqoideoetircuuvleohLd,igtgppbudon,rtrplsiunt`.

**Étape 3 : la permutation de déchiffrement.** Il faut remettre chaque caractère à sa place : c’est la **permutation inverse** $IP^{-1}$. Si IP envoie le caractère n° $j$ du clair en position $n$ (c’est-à-dire $IP[n] = j$), alors $IP^{-1}$ doit renvoyer la position $n$ du chiffré en position $j$ : $IP^{-1}[j] = n$. On la construit en cherchant, pour $j = 1, 2, \dots$, **où se trouve $j$ dans la table IP**.

- $j = 1$ : 1 est en 40ᵉ position dans IP (ligne 5, dernière case), donc $IP^{-1}[1] = 40$.
- $j = 2$ : 2 est en 8ᵉ position (ligne 1, dernière case), donc $IP^{-1}[2] = 8$.
- $j = 3$ : 3 est en 48ᵉ position, donc $IP^{-1}[3] = 48$. Et ainsi de suite.

```text
IP⁻¹ :  40  8 48 16 56 24 64 32
        39  7 47 15 55 23 63 31
        38  6 46 14 54 22 62 30
        37  5 45 13 53 21 61 29
        36  4 44 12 52 20 60 28
        35  3 43 11 51 19 59 27
        34  2 42 10 50 18 58 26
        33  1 41  9 49 17 57 25
```

C’est exactement la table $IP^{-1}$ utilisée à la fin du DES. Vérification : appliquer $IP^{-1}$ au chiffré redonne bien le texte de départ.

**Que rappelle-t-elle ?** Une **transposition rectangulaire** (chapitre *Chiffrement par transposition*) : on écrit le texte en lignes dans un rectangle 8 × 8, puis on le relit **par colonnes**, dans un ordre fixé (2, 4, 6, 8, 1, 3, 5, 7), chaque colonne de bas en haut. La « clef » serait cet ordre de lecture.

> [!warn] Pourquoi IP n’apporte aucune sécurité au DES
> Une transposition ne protège que si la permutation est **secrète**. IP est publiée dans la norme : tout le monde peut l’annuler. Elle ne fait que réorganiser les **bits** (pas des lettres) pour faciliter le câblage des circuits des années 1970. La sécurité du DES vient des 16 rondes avec la clef, pas de IP.

## Exercice 3 — La sous-clef $K_1$

> [!enonce] Exercice 3
> Soit $K$ = `133457799BBCDFF1`. Déterminer la sous-clé $K_1$ (tables PC-1 et PC-2 du DES).

**Le chemin à suivre** (chapitre *DES*, « La diversification de la clef ») :

1. écrire $K$ en binaire (64 bits) ;
2. appliquer **PC1** : on obtient 56 bits, coupés en deux moitiés $C_0$ (28 premiers) et $D_0$ (28 suivants) ;
3. faire tourner chaque moitié **d’un cran à gauche** (l’étape 1 décale d’un cran) : $C_1$ et $D_1$ ;
4. appliquer **PC2** à $C_1 D_1$ (56 bits) : on obtient les 48 bits de $K_1$.

**Étape 1 : $K$ en binaire.** Chaque paire de chiffres hexadécimaux donne un octet :

```grid
%% K = 133457799BBCDFF1 en binaire : un octet par ligne (b8 = bit de parité)
head: b1 b2 b3 b4 b5 b6 b7 b8
side: 13 34 57 79 9B BC DF F1
0 0 0 1 0 0 1 1
0 0 1 1 0 1 0 0
0 1 0 1 0 1 1 1
0 1 1 1 1 0 0 1
1 0 0 1 1 0 1 1
1 0 1 1 1 1 0 0
1 1 0 1 1 1 1 1
1 1 1 1 0 0 0 1
```

Les bits sont numérotés de 1 à 64 en lisant ces lignes l’une après l’autre : le bit 1 est le 1ᵉʳ bit de `13`, le bit 9 est le 1ᵉʳ bit de `34`, etc. Pour trouver le bit n° $p$ : il est dans l’octet n° $\lceil p / 8 \rceil$, à la position $p - 8(\lceil p/8 \rceil - 1)$. Exemple : le bit 57 est dans l’octet 8 (`F1`), en position 1 : c’est un 1.

**Étape 2 : appliquer PC1.** On lit la table PC1 case par case et on va chercher le bit indiqué dans $K$. Les bits de parité (8, 16, …, 64) n’apparaissent jamais dans PC1 : ils sont éliminés.

```grid
%% Moitié C0 : sur chaque paire de lignes, en haut la position lue dans K (table PC1), en bas le bit trouvé à cette position
hlrow: 0 2 4 6
head: p1 p2 p3 p4 p5 p6 p7
57 49 41 33 25 17 9
1 1 1 1 0 0 0
1 58 50 42 34 26 18
0 1 1 0 0 1 1
10 2 59 51 43 35 27
0 0 1 0 1 0 1
19 11 3 60 52 44 36
0 1 0 1 1 1 1
```

```grid
%% Moitié D0 : même lecture avec la seconde moitié de la table PC1
hlrow: 0 2 4 6
head: p1 p2 p3 p4 p5 p6 p7
63 55 47 39 31 23 15
0 1 0 1 0 1 0
7 62 54 46 38 30 22
1 0 1 1 0 0 1
14 6 61 53 45 37 29
1 0 0 1 1 1 1
21 13 5 28 20 12 4
0 0 0 1 1 1 1
```

On recopie les bits trouvés, ligne par ligne :

- $C_0$ = `1111000 0110011 0010101 0101111`
- $D_0$ = `0101010 1011001 1001111 0001111`

**Étape 3 : rotation d’un cran à gauche.** Chaque moitié est décalée **circulairement** : le premier bit passe à la fin, les autres avancent d’une place.

- $C_0$ commence par `1` : $C_1$ = `1110000 1100110 0101010 1011111` (le `1` de tête est passé à la fin).
- $D_0$ commence par `0` : $D_1$ = `1010101 0110011 0011110 0011110`.

**Étape 4 : appliquer PC2.** On accole $C_1$ et $D_1$ (56 bits, numérotés de 1 à 56 : les 28 de $C_1$ puis les 28 de $D_1$), et on lit la table PC2, qui choisit 48 de ces 56 bits.

```grid
%% Sous-clef k1 : position lue dans C1D1 (table PC2), puis le bit trouvé ; chaque paire de lignes donne 6 bits de k1
hlrow: 0 2 4 6 8 10 12 14
head: p1 p2 p3 p4 p5 p6
14 17 11 24 1 5
0 0 0 1 1 0
3 28 15 6 21 10
1 1 0 0 0 0
23 19 12 4 26 8
0 0 1 0 1 1
16 7 27 20 13 2
1 0 1 1 1 1
41 52 31 37 47 55
1 1 1 1 1 1
30 40 51 45 33 48
0 0 0 1 1 1
44 49 39 56 34 53
0 0 0 0 0 1
46 42 50 36 29 32
1 1 0 0 1 0
```

**Réponse.**

$$
K_1 = \texttt{000110 110000 001011 101111 111111 000111 000001 110010}
$$

soit `1B02EFFC7072` en hexadécimal. C’est la valeur classique de l’exemple, déjà donnée dans le chapitre *DES*.

> [!warn] Les erreurs fréquentes
> - Oublier que les bits sont numérotés **à partir de 1** (et non de 0).
> - Faire tourner les 56 bits d’un bloc au lieu de faire tourner **séparément** $C$ et $D$ (deux rotations de 28 bits).
> - Appliquer PC2 à $C_0 D_0$ : $K_1$ se calcule **après** la première rotation.

## Exercice 4 — Lire la boîte S1

> [!enonce] Exercice 4
> Quelle est la sortie de Sbox1 si l’entrée est `011001` ? `110011` ? Quelle(s) est(sont) l’entrée(s) possible(s) si la sortie de Sbox1 est 12 ?

**Entrée `011001`.**
- Bits extrêmes $b_1 b_6$ = `0` et `1` → `01` = **ligne 1**.
- Bits du milieu $b_2 b_3 b_4 b_5$ = `1100` = $8 + 4 = $ **colonne 12**.
- Ligne 1, colonne 12 de S1 : **9**, soit `1001` sur 4 bits.

**Entrée `110011`.**
- $b_1 b_6$ = `1` et `1` → `11` = **ligne 3**.
- $b_2 b_3 b_4 b_5$ = `1001` = $8 + 1 = $ **colonne 9**.
- Ligne 3, colonne 9 : **11**, soit `1011`.

**Quelles entrées donnent 12 ?** Il faut faire le chemin inverse : chercher 12 dans **chaque ligne** de S1, puis reconstruire l’entrée.

| ligne (b₁b₆) | la ligne de S1 | colonne de 12 | b₂b₃b₄b₅ | entrée b₁ b₂b₃b₄b₅ b₆ |
|---|---|---|---|---|
| 0 = `00` | 14 4 13 1 2 15 11 8 3 10 6 **12** 5 9 0 7 | 11 | `1011` | `0 1011 0` = `010110` |
| 1 = `01` | 0 15 7 4 14 2 13 1 10 6 **12** 11 9 5 3 8 | 10 | `1010` | `0 1010 1` = `010101` |
| 2 = `10` | 4 1 14 8 13 6 2 11 15 **12** 9 7 3 10 5 0 | 9 | `1001` | `1 1001 0` = `110010` |
| 3 = `11` | 15 **12** 8 2 4 9 1 7 5 11 3 14 10 0 6 13 | 1 | `0001` | `1 0001 1` = `100011` |

Les colonnes se comptent **à partir de 0** : dans la ligne 2, 4 est en colonne 0, 1 en colonne 1, 14 en 2, 8 en 3, 13 en 4, 6 en 5, 2 en 6, 11 en 7, 15 en 8, et **12 en colonne 9**. Se tromper d’une colonne en comptant est l’erreur la plus fréquente. Pour reconstruire l’entrée, on place le premier bit de la ligne **devant** les 4 bits de la colonne, et le second bit de la ligne **derrière**.

**Réponse.** Les entrées qui donnent 12 sont `010110`, `010101`, `110010` et `100011`.

> [!tip] Pourquoi exactement 4 antécédents ?
> Chaque ligne de S1 contient **chacun** des nombres 0 à 15 exactement une fois (c’est une permutation de 0..15). Une sortie donnée apparaît donc une fois par ligne : il y a toujours **4 entrées** (une par ligne) qui donnent la même sortie. C’est cette propriété qu’exploite l’exercice 7.

## Exercice 5 — Sortie de S1 dans la ronde 1

> [!enonce] Exercice 5
> Soit $R$ (32 bits) = `AF3216A3` et $K_1$ (48 bits) = `B22BEE5B5ECC`. Calculer les 4 bits de sortie de la Sbox1.

**Le chemin** (chapitre *DES*, « La fonction $f$ ») : la boîte S1 reçoit les **6 premiers bits** de $E(R) \oplus K_1$. On n’a donc besoin que des 6 premiers bits de $E(R)$ et des 6 premiers bits de $K_1$.

**Étape 1 : $R$ en binaire.** `AF3216A3` = `1010 1111 0011 0010 0001 0110 1010 0011`.

**Étape 2 : les 6 premiers bits de $E(R)$.** La table d’expansion commence par `32 1 2 3 4 5` : on prend le **dernier** bit de $R$ (n° 32), puis les bits 1 à 5.
- bit 32 : dernier bit de `0011` → **1** ;
- bits 1 à 5 : `1 0 1 0 1`.

Donc $E(R)$ commence par `110101`.

**Étape 3 : les 6 premiers bits de $K_1$.** `B2` = `1011 0010`, donc les 6 premiers bits sont `101100`.

**Étape 4 : le XOR.**

```text
  E(R) : 1 1 0 1 0 1
⊕ K1   : 1 0 1 1 0 0
= x    : 0 1 1 0 0 1
```

**Étape 5 : S1.** L’entrée est `011001`, celle de l’exercice 4 : ligne `01` = 1, colonne `1100` = 12, sortie **9**.

**Réponse.** Les 4 bits de sortie de S1 sont `1001`.

## Exercice 6 — Clefs faibles, auto-duales et duales

> [!enonce] Exercice 6 (Stinson, ex. 3.3)
> On définit un double chiffrement $y = DES_{K_1}(DES_{K_2}(x))$. Si $DES_{K_1}$ est la même fonction que $DES_{K_2}^{-1}$, les clés $K_1$ et $K_2$ sont dites **duales** : le texte chiffré est alors toujours égal au texte clair. Une clé est **auto-duale** si elle est sa propre duale.
> 1. Montrer que si $C_0$ a tous ses bits identiques (à 0 ou à 1) et si $D_0$ aussi, alors $K$ est auto-duale.
> 2. Montrer que les clés `0101010101010101`, `FEFEFEFEFEFEFEFE`, `1F1F1F1F0E0E0E0E`, `E0E0E0E0F1F1F1F1` sont auto-duales.
> 3. Montrer que si $C_0$ = `0101…01` ou `1010…10`, alors $C_i \oplus C_{17-i}$ = `111…11` pour $1 \le i \le 16$ (de même pour $D$).
> 4. Prouver que les paires (`E001E001F101F101`, `01E001E001F101F1`), (`FE1FFE1FFE0EFE0E`, `1FFE1FFE0EFE0EFE`), (`E01FE01FF10EF10E`, `1FE01FE00EF10EF1`) sont duales.

**Le fait qui sert partout** (chapitre *DES*, réseaux de Feistel) : déchiffrer avec le DES, c’est appliquer **le même algorithme** avec les sous-clefs **dans l’ordre inverse** $k_{16}, k_{15}, \dots, k_1$. Donc :

> [!thm] Critère de dualité
> Si les sous-clefs de $K_1$ sont celles de $K_2$ prises à l’envers, c’est-à-dire $k_i(K_1) = k_{17-i}(K_2)$ pour tout $i$, alors $DES_{K_1}$ fait exactement les mêmes calculs que $DES_{K_2}^{-1}$ : les clefs sont **duales**.

### 1. $C_0$ et $D_0$ constants ⇒ $K$ auto-duale

Si les 28 bits de $C_0$ sont tous égaux (tous 0 ou tous 1), une rotation circulaire ne change rien : $C_1 = C_0$, puis $C_2 = C_1 = C_0$, etc. Donc $C_i = C_0$ pour tout $i$. Même chose pour $D$ : $D_i = D_0$.

Toutes les sous-clefs $k_i = PC2(C_i D_i) = PC2(C_0 D_0)$ sont donc **égales**. La liste $k_1, \dots, k_{16}$ est la même à l’endroit et à l’envers : $k_i = k_{17-i}$. Par le critère, $DES_K = DES_K^{-1}$ : $K$ est auto-duale. Chiffrer deux fois avec $K$ redonne le clair.

### 2. Les quatre clefs faibles

Il suffit de calculer $C_0$ et $D_0$ par PC1 (comme à l’exercice 3) et de constater qu’ils sont constants.

- `0101010101010101` : chaque octet `01` = `0000 0001`. Les 7 premiers bits de chaque octet valent 0 ; le seul 1 est le bit de parité, que PC1 élimine. Donc les 56 bits utiles sont nuls : $C_0$ = `000…0`, $D_0$ = `000…0`.
- `FEFEFEFEFEFEFEFE` : chaque octet `FE` = `1111 1110` : les 7 bits utiles valent 1, seul le bit de parité vaut 0. $C_0$ = `111…1`, $D_0$ = `111…1`.
- `1F1F1F1F0E0E0E0E` : les quatre premiers octets `1F` = `0001 1111`, les quatre derniers `0E` = `0000 1110`. En appliquant PC1, on trouve $C_0$ = `000…0` et $D_0$ = `111…1`.
- `E0E0E0E0F1F1F1F1` : `E0` = `1110 0000`, `F1` = `1111 0001`. PC1 donne $C_0$ = `111…1` et $D_0$ = `000…0`.

*Pourquoi les deux derniers cas marchent* : PC1 ne mélange pas les bits au hasard. En regardant la table, on voit que $C_0$ prend les bits des **colonnes 1, 2, 3** de chaque octet, plus la **colonne 4 des octets 5 à 8** (positions 60, 52, 44, 36) ; $D_0$ prend les **colonnes 5, 6, 7** de chaque octet, plus la **colonne 4 des octets 1 à 4** (positions 28, 20, 12, 4). Avec `1F` = `0001 1111` dans les octets 1 à 4 et `0E` = `0000 1110` dans les octets 5 à 8 : les colonnes 1 à 3 valent toujours 0 et la colonne 4 des octets 5 à 8 aussi, donc $C_0$ est tout à 0 ; les colonnes 5 à 7 valent toujours 1 et la colonne 4 des octets 1 à 4 aussi, donc $D_0$ est tout à 1. Le raisonnement est symétrique pour `E0E0E0E0F1F1F1F1`.

Dans les quatre cas, $C_0$ et $D_0$ sont constants : par la question 1, les quatre clefs sont auto-duales (ce sont les **clefs faibles** du DES).

### 3. $C_0$ alterné : $C_i \oplus C_{17-i} = 11…1$

**Rappel.** $C_i$ est $C_0$ tourné de $s_i$ crans à gauche, où $s_i$ est le **décalage cumulé** jusqu’à l’étape $i$ :

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $s_i$ | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 15 | 17 | 19 | 21 | 23 | 25 | 27 | 28 |

**Observation 1 : tourner un mot alterné.** Prenons $C_0$ = `0101…01` (28 bits). Le tourner d’un nombre **pair** de crans redonne `0101…01` ; le tourner d’un nombre **impair** de crans donne `1010…10`, son **complémentaire** (chaque bit inversé).

**Observation 2 : $s_i$ et $s_{17-i}$ n’ont jamais la même parité.** Calculons l’écart $s_{17-i} - s_i$ :

| $i$ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| $s_{17-i} - s_i$ | 28 − 1 = 27 | 27 − 2 = 25 | 25 − 4 = 21 | 23 − 6 = 17 | 21 − 8 = 13 | 19 − 10 = 9 | 17 − 12 = 5 | 15 − 14 = 1 |

Tous ces écarts sont **impairs** (et pour $i = 9$ à 16, ce sont les mêmes avec le signe opposé). Donc $C_{17-i}$ est $C_i$ tourné d’un nombre impair de crans : par l’observation 1, c’est le **complémentaire** de $C_i$.

**Conclusion.** Un mot XOR son complémentaire donne `111…1` (à chaque position, un bit vaut 0 et l’autre 1) : $C_i \oplus C_{17-i}$ = `111…11` pour tout $i$. Le raisonnement est identique pour $C_0$ = `1010…10` et pour $D$.

### 4. Les trois paires duales

Calculons $C_0$ et $D_0$ par PC1 pour chaque clef (même méthode qu’à l’exercice 3) :

| clef | $C_0$ | $D_0$ |
|---|---|---|
| `E001E001F101F101` | `0101…01` | `0000…00` |
| `01E001E001F101F1` | `1010…10` | `0000…00` |
| `FE1FFE1FFE0EFE0E` | `0101…01` | `1111…11` |
| `1FFE1FFE0EFE0EFE` | `1010…10` | `1111…11` |
| `E01FE01FF10EF10E` | `0101…01` | `1010…10` |
| `1FE01FE00EF10EF1` | `1010…10` | `0101…01` |

Dans chaque paire, la seconde clef $K'$ a pour moitiés : le **complémentaire** de chaque moitié alternée de la première clef $K$, et la **même** moitié quand elle est constante.

**Montrons que $k_i(K) = k_{17-i}(K')$.**
- Moitié alternée. $C'_0 = \overline{C_0}$ (complémentaire). Tourner puis complémenter revient à complémenter puis tourner, donc $C'_{17-i} = \overline{C_{17-i}}$. Par la question 3, $C_{17-i} = \overline{C_i}$, donc $C'_{17-i} = \overline{\overline{C_i}} = C_i$.
- Moitié constante. $D'_0 = D_0$ et toutes les rotations la laissent inchangée : $D'_{17-i} = D_0 = D_i$.

Donc $C'_{17-i} D'_{17-i} = C_i D_i$, et en appliquant PC2 : $k_{17-i}(K') = k_i(K)$ pour tout $i$. Par le critère de dualité, $DES_K = DES_{K'}^{-1}$ : chaque paire est **duale** (ce sont des paires de **clefs semi-faibles**). On l’a d’ailleurs vérifié par programme : les 16 sous-clefs de chaque clef sont bien celles de l’autre, prises à l’envers.

## Exercice 7 — Cryptanalyse du DES sur un tour

> [!enonce] Exercice 7
> On dispose de 2 couples (6 premiers bits de la sortie de l’expansion de $R$, 4 bits de sortie de Sbox1) : (`011111`, 9) et (`111011`, 6).
> 1. Retrouvez à quelles entrées peuvent correspondre les sorties 9 puis 6.
> 2. Retrouvez les deux ensembles de clés possibles.
> 3. Retrouvez les 6 premiers bits de la clé $k_1$.

**L’idée de l’attaque.** L’entrée de S1 est $x = E(R) \oplus k$, où $k$ est fait des 6 premiers bits de $k_1$. On connaît $E(R)$ et la sortie $S1(x)$, mais pas $x$ ni $k$. Or :
- grâce à l’exercice 4, on sait que chaque sortie a **exactement 4 antécédents** possibles $x$ ;
- pour chaque antécédent, la clef serait $k = x \oplus E(R)$ (on « défait » le XOR, car $x \oplus E(R) = E(R) \oplus k \oplus E(R) = k$).

Un seul couple laisse donc 4 clefs possibles. Avec deux couples, la vraie clef doit être dans **les deux** listes : on prend l’**intersection**.

### 1. Les antécédents

**Sortie 9.** On cherche 9 dans chaque ligne de S1 (en comptant les colonnes à partir de 0) :

| ligne | colonne de 9 | colonne en binaire | entrée $b_1\,b_2b_3b_4b_5\,b_6$ |
|---|---|---|---|
| 0 = `00` | 13 | `1101` | `0 1101 0` = `011010` |
| 1 = `01` | 12 | `1100` | `0 1100 1` = `011001` |
| 2 = `10` | 10 | `1010` | `1 1010 0` = `110100` |
| 3 = `11` | 5 | `0101` | `1 0101 1` = `101011` |

**Sortie 6.**

| ligne | colonne de 6 | colonne en binaire | entrée |
|---|---|---|---|
| 0 = `00` | 10 | `1010` | `0 1010 0` = `010100` |
| 1 = `01` | 9 | `1001` | `0 1001 1` = `010011` |
| 2 = `10` | 5 | `0101` | `1 0101 0` = `101010` |
| 3 = `11` | 14 | `1110` | `1 1110 1` = `111101` |

### 2. Les clefs candidates

On XOR chaque antécédent avec les 6 bits de $E(R)$ du couple correspondant.

Couple 1, $E(R)$ = `011111` :

| antécédent | ⊕ `011111` = clef candidate |
|---|---|
| `011010` | `000101` |
| `011001` | `000110` |
| `110100` | `101011` |
| `101011` | `110100` |

Couple 2, $E(R)$ = `111011` :

| antécédent | ⊕ `111011` = clef candidate |
|---|---|
| `010100` | `101111` |
| `010011` | `101000` |
| `101010` | `010001` |
| `111101` | `000110` |

(Exemple de calcul détaillé : `011001` ⊕ `011111` : bit à bit, 0⊕0 = 0, 1⊕1 = 0, 1⊕1 = 0, 0⊕1 = 1, 0⊕1 = 1, 1⊕1 = 0, d’où `000110`.)

Ensembles de clefs possibles : {`000101`, `000110`, `101011`, `110100`} pour le couple 1, et {`101111`, `101000`, `010001`, `000110`} pour le couple 2.

### 3. Les 6 premiers bits de $k_1$

La vraie clef est la même dans les deux couples : elle appartient aux deux ensembles. Leur seul élément commun est **`000110`**.

**Réponse.** Les 6 premiers bits de $k_1$ sont `000110`. (On retrouve le début de la sous-clef $K_1$ de l’exercice 3 : `000110 110000 …`.)

> [!tip] Ce que montre l’exercice
> Sur **un seul tour**, quelques couples suffisent pour retrouver la clef boîte par boîte (6 bits à la fois, au lieu de 48). C’est pour cela que le DES enchaîne **16** tours : les attaques réelles (cryptanalyse différentielle et linéaire) généralisent cette idée, mais demandent un nombre énorme de couples quand il y a beaucoup de tours.

## Exercice 8 — Les modes d’utilisation du DES

> [!enonce] Exercice 8
> Représenter chaque chiffrement et son déchiffrement associé sous forme de diagramme :
> 1. **ECB** (electronic codebook) : le mode bloc.
> 2. **OFB** (output feedback) : $z_1 = DES_k(IV)$, $y_i = x_i \oplus z_i$, $z_{i+1} = DES_k(z_i)$.
> 3. **CBC** (cipher block chaining) : $y_1 = DES_k(x_1 \oplus IV)$, $y_i = DES_k(x_i \oplus y_{i-1})$.
> 4. **CFB** (cipher feedback) : $z_1 = DES_k(IV)$, $y_i = x_i \oplus z_i$, $z_{i+1} = DES_k(y_i)$.

**Comment trouver le déchiffrement d’un mode.** On part de la formule du chiffrement et on **isole $x_i$**, avec deux règles :
- un XOR s’annule en refaisant le même XOR : si $y = x \oplus z$, alors $x = y \oplus z$ ;
- un $DES_k$ s’annule par $DES_k^{-1}$ : si $y = DES_k(a)$, alors $a = DES_k^{-1}(y)$.

Dans les schémas, $x_i$ est le bloc clair n° $i$, $y_i$ le bloc chiffré, $IV$ le vecteur d’initialisation (public, mais différent pour chaque message).

### 1. ECB

Chiffrement : $y_i = DES_k(x_i)$. Déchiffrement : on applique $DES_k^{-1}$ des deux côtés, $x_i = DES_k^{-1}(y_i)$.

```mermaid
%% ECB — chiffrement
flowchart TB
  X1["x₁"] --> E1["DESₖ"] --> Y1["y₁"]
  X2["x₂"] --> E2["DESₖ"] --> Y2["y₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class E1,E2 acc
```

```mermaid
%% ECB — déchiffrement
flowchart TB
  Z1["y₁"] --> D1["DESₖ⁻¹"] --> W1["x₁"]
  Z2["y₂"] --> D2["DESₖ⁻¹"] --> W2["x₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class D1,D2 acc
```

Défaut : deux blocs clairs identiques donnent deux blocs chiffrés identiques (les motifs restent visibles).

### 2. OFB

Chiffrement : la suite de masques ne dépend que de $IV$ et de $k$ : $z_1 = DES_k(IV)$, $z_2 = DES_k(z_1)$, … ; puis $y_i = x_i \oplus z_i$.

Déchiffrement : le destinataire recalcule **la même suite** $z_i$ (il connaît $IV$ et $k$), puis $x_i = y_i \oplus z_i$ (on refait le XOR). On n’utilise **que $DES_k$**, jamais $DES_k^{-1}$.

```mermaid
%% OFB — chiffrement
flowchart TB
  IV["IV"] --> E1["DESₖ"] --> Z1["z₁"]
  Z1 --> E2["DESₖ"] --> Z2["z₂"]
  X1["x₁"] --> O1(("⊕"))
  Z1 --> O1 --> Y1["y₁"]
  X2["x₂"] --> O2(("⊕"))
  Z2 --> O2 --> Y2["y₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class E1,E2 acc
```

```mermaid
%% OFB — déchiffrement
flowchart TB
  IVd["IV"] --> F1["DESₖ"] --> T1["z₁"]
  T1 --> F2["DESₖ"] --> T2["z₂"]
  A1["y₁"] --> P1(("⊕"))
  T1 --> P1 --> B1["x₁"]
  A2["y₂"] --> P2(("⊕"))
  T2 --> P2 --> B2["x₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class F1,F2 acc
```

### 3. CBC

Chiffrement : on XOR le bloc clair avec le chiffré précédent ($IV$ pour le premier), puis on chiffre : $y_i = DES_k(x_i \oplus y_{i-1})$ avec $y_0 = IV$.

Déchiffrement : on isole $x_i$ en deux temps. D’abord on défait le DES : $DES_k^{-1}(y_i) = x_i \oplus y_{i-1}$. Puis on défait le XOR : $x_i = DES_k^{-1}(y_i) \oplus y_{i-1}$.

```mermaid
%% CBC — chiffrement
flowchart TB
  IV["IV"] --> O1(("⊕"))
  X1["x₁"] --> O1 --> E1["DESₖ"] --> Y1["y₁"]
  Y1 --> O2(("⊕"))
  X2["x₂"] --> O2 --> E2["DESₖ"] --> Y2["y₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class E1,E2 acc
```

```mermaid
%% CBC — déchiffrement
flowchart TB
  A1["y₁"] --> D1["DESₖ⁻¹"] --> P1(("⊕"))
  IVd["IV"] --> P1 --> B1["x₁"]
  A2["y₂"] --> D2["DESₖ⁻¹"] --> P2(("⊕"))
  A1 --> P2 --> B2["x₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class D1,D2 acc
```

### 4. CFB

Chiffrement : le masque est le chiffrement du **bloc chiffré précédent** : $z_1 = DES_k(IV)$, $y_i = x_i \oplus z_i$, $z_{i+1} = DES_k(y_i)$.

Déchiffrement : le destinataire a reçu $y_i$, donc il peut recalculer $z_{i+1} = DES_k(y_i)$ lui-même ; puis $x_i = y_i \oplus z_i$. Là encore, **seul $DES_k$** sert.

```mermaid
%% CFB — chiffrement
flowchart TB
  IV["IV"] --> E1["DESₖ"] --> O1(("⊕"))
  X1["x₁"] --> O1 --> Y1["y₁"]
  Y1 --> E2["DESₖ"] --> O2(("⊕"))
  X2["x₂"] --> O2 --> Y2["y₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class E1,E2 acc
```

```mermaid
%% CFB — déchiffrement
flowchart TB
  IVd["IV"] --> F1["DESₖ"] --> P1(("⊕"))
  A1["y₁"] --> P1 --> B1["x₁"]
  A1 --> F2["DESₖ"] --> P2(("⊕"))
  A2["y₂"] --> P2 --> B2["x₂"]
  classDef acc fill:#fffff6,stroke:#00000e
  class F1,F2 acc
```

**Comparaison des quatre modes.**

| mode | le déchiffrement utilise | blocs identiques → chiffrés identiques ? | une erreur sur $y_i$ abîme |
|---|---|---|---|
| ECB | $DES_k^{-1}$ | **oui** | $x_i$ seulement |
| CBC | $DES_k^{-1}$ | non | $x_i$ et $x_{i+1}$ |
| CFB | $DES_k$ seul | non | $x_i$ et $x_{i+1}$ |
| OFB | $DES_k$ seul | non | $x_i$ seulement (le masque ne dépend pas du message) |

> [!exam] À retenir du TD 5
> - Parité : chaque octet de la clef a un nombre **impair** de 1 ; on corrige en changeant le dernier bit de l’octet.
> - Une table de permutation se lit « position de sortie ← position d’entrée » ; l’inverse se construit en cherchant où se trouve chaque numéro.
> - IP = transposition rectangulaire **publique** : aucune sécurité.
> - $K_1$ : PC1 → $C_0, D_0$ → une rotation à gauche de chaque moitié → PC2.
> - S1 : ligne = bits extrêmes, colonne = 4 bits du milieu ; chaque sortie a 4 antécédents.
> - Clefs faibles : $C_0$, $D_0$ constants ⇒ sous-clefs toutes égales ⇒ $DES_K = DES_K^{-1}$. Paires semi-faibles : moitiés alternées complémentaires ⇒ sous-clefs inversées.
> - Attaque sur un tour : antécédents ⊕ $E(R)$, intersection des ensembles de clefs.
> - Déchiffrer un mode = isoler $x_i$ ; CFB et OFB n’utilisent que $DES_k$.
