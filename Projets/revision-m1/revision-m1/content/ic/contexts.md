@@ id=des-decalages title="Diversification de la clef DES : rotations à chaque étape"
À chaque étape, les deux moitiés $C$ et $D$ (28 bits chacune) de $PC1(K)$ subissent une rotation circulaire à gauche :

| étape | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| crans de rotation à gauche | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |

@@ id=des-s1 title="La boîte S1 du DES"
```text
S1    0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
 0:  14  4 13  1  2 15 11  8  3 10  6 12  5  9  0  7
 1:   0 15  7  4 14  2 13  1 10  6 12 11  9  5  3  8
 2:   4  1 14  8 13  6  2 11 15 12  9  7  3 10  5  0
 3:  15 12  8  2  4  9  1  7  5 11  3 14 10  0  6 13
```
Lignes numérotées de 0 à 3, colonnes de 0 à 15.

@@ id=annale24-des title="Annale 2024, exercice 2 : clef DES `463D8AD56B349B46`"
1. On considère la clef DES (en hexadécimal) $K$ = `463D8AD56B349B46`. a) Donner l’écriture de $K$ en binaire. b) Justifier que $K$ est une clef DES valide. c) Appliquer la permutation $PC_1$ à $K$. Que remarque-t-on en séparant la chaîne obtenue en paquets de 7 bits ? d) Déterminer la sous-clef $K_1$.
2. Le décalage sur les bits des deux moitiés de $PC_1(K)$ est d’un cran aux étapes 1, 2, 9 et 16, de deux crans aux autres étapes. a) De combien est le décalage par rapport à $PC_1(K)$ aux étapes 1, 5 et 9 ? b) Qu’en déduit-on pour $K_1$, $K_5$ et $K_9$ ? c) Peut-on trouver un lien similaire entre trois autres des 16 sous-clefs ?

Table $PC_1$ (fournie avec le sujet) :

```text
PC1  C : 57 49 41 33 25 17  9 |  1 58 50 42 34 26 18 | 10  2 59 51 43 35 27 | 19 11  3 60 52 44 36
     D : 63 55 47 39 31 23 15 |  7 62 54 46 38 30 22 | 14  6 61 53 45 37 29 | 21 13  5 28 20 12  4
```
(le n-ième nombre indique quel bit de la clef de 64 bits vient en n-ième position ; les bits 8, 16, …, 64 de parité sont ignorés)

Rotations par étape :

| étape | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| crans de rotation à gauche | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |

@@ id=td3-freq title="Fréquences des lettres du français"
Fréquences des lettres en français (en % du nombre de lettres), table du TD 3 :

| E | S | A | N | T | I | R | U | L | O | D | C | P |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 17,76 | 8,23 | 7,68 | 7,61 | 7,30 | 7,23 | 6,81 | 6,05 | 5,89 | 5,34 | 3,60 | 3,32 | 3,24 |

| M | Q | V | G | F | B | H | X | Y | J | Z | K | W |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2,72 | 1,34 | 1,27 | 1,10 | 1,06 | 0,80 | 0,64 | 0,54 | 0,21 | 0,19 | 0,07 | 0,00 | 0,00 |

Rappel : $H(X) = -\sum_i p_i \log_2 p_i$ (les lettres de fréquence nulle ne comptent pas).

@@ id=td3-ic title="TD 3, exercice 4 : indices de coïncidence selon la longueur supposée"
Chiffré de Vigenère de 158 lettres. Pour chaque longueur de clef $t$ supposée, on découpe le chiffré en $t$ sous-messages (une lettre sur $t$) et on calcule l’indice de coïncidence de chacun :

| $t$ | $I_c$ des sous-messages |
|---|---|
| 1 | 0,047 |
| 2 | 0,044 ; 0,049 |
| **3** | **0,058 ; 0,076 ; 0,084** |
| 4 | 0,044 ; 0,049 ; 0,055 ; 0,045 |
| 5 | 0,060 ; 0,044 ; 0,040 ; 0,045 ; 0,039 |
| 6 | 0,074 ; 0,083 ; 0,080 ; 0,046 ; 0,065 ; 0,102 |

Repères : texte aléatoire ≈ 0,038 ; français ≈ 0,075.

@@ id=td1-polybe title="Le carré de Polybe du TD 1"
Grille 5 × 5 indexée de 1 à 5, alphabet sans W, remplie ligne par ligne ; chaque lettre devient (n° de ligne, n° de colonne) :

```grid
head: 1 2 3 4 5
side: 1 2 3 4 5
A B C D E
F G H I J
K L M N O
P Q R S T
U V X Y Z
```

@@ id=td1-playfair title="La grille Playfair du TD 1 (mot-clef PLAYFAIR)"
Grille construite avec le mot-clef PLAYFAIR (lettres sans doublon, puis le reste de l’alphabet ; I et J dans la même case) :

```grid
head: 1 2 3 4 5
side: 1 2 3 4 5
P L A Y F
I R B C D
E G H K M
N O Q S T
U V W X Z
```

Règles : lettres identiques dans une paire (ou lettre seule à la fin) → on insère X ; même ligne → lettre à droite ; même colonne → lettre en dessous ; sinon → coins opposés du rectangle, sur la même ligne.

@@ id=td4-mdp title="TD 4, exercice 2 : deviner un mot de passe"
Un mot de passe de **5 caractères alphanumériques** (26 minuscules + 26 majuscules + 10 chiffres = 62 symboles, tirés uniformément). Un attaquant teste $10^6$ mots de passe par seconde pendant **2 minutes**, sans jamais tester deux fois le même.
