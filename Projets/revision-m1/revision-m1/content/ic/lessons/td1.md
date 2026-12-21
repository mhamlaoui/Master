## Ce que travaille ce TD

Le TD 1 fait chiffrer et déchiffrer à la main les grands procédés « antiques » : le **décalage** de César, la **grille** de Polybe, une **transposition** (la dent de scie), le chiffre de **Vigenère** et celui de **Playfair**. Pour chacun, on se demande aussi ce qu’est la clef, combien il en existe, et pourquoi le système est faible. Chaque question est traitée de la même façon : ce qu’on cherche, comment on fait, le calcul complet, puis une vérification.

### Les outils dont on a besoin

**Les lettres comme des nombres.** On numérote l’alphabet à partir de 0. « Décaler d’une lettre » revient à ajouter 1, et quand on dépasse Z on revient à A : c’est le **calcul modulo 26** (on ne garde que le reste de la division par 26).

| A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| **N** | **O** | **P** | **Q** | **R** | **S** | **T** | **U** | **V** | **W** | **X** | **Y** | **Z** |
| 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |

Deux exemples : $23 + 3 = 26 \equiv 0$, donc X + 3 = A ; $2 - 5 = -3$, et pour revenir entre 0 et 25 on ajoute 26 : $-3 + 26 = 23$, donc C − 5 = X.

> [!warn] Les restes négatifs
> En Python, `-3 % 26` vaut bien 23, mais en C il vaut −3. En programmant, il faut ramener soi-même le résultat entre 0 et 25 (ajouter 26 s’il est négatif).

**Substitution ou transposition ?** Une **substitution** remplace chaque lettre par une autre (César, Polybe, Vigenère, Playfair) : les lettres changent, leur ordre reste. Une **transposition** déplace les lettres (exercice 3) : les lettres restent les mêmes, leur ordre change.

**Compter les clefs : la factorielle.** Le nombre de façons de ranger $n$ objets distincts est $n! = n \times (n-1) \times \dots \times 1$ : $n$ choix pour le premier, $n - 1$ pour le deuxième, etc. Ce nombre grandit très vite : $26! \approx 4 \times 10^{26}$.

## Exercice 1 — Le chiffre de César

> [!enonce] Exercice 1 (César)
> Chiffrement par décalage de $d$ positions ; si $d = 3$, c’est le chiffre de César (A devient D, B devient E…).
>
> 1. Chiffrer « CESAR VAINCRA ».
> 2. Déchiffrer « DOHDMDFWDHVW ».
> 3. Quelle est la clé ? Combien en existe-t-il ?
> 4. Donner le pseudo-code avec `CHR` et `ORD`.
> 5. Le décalage de 13 s’appelle ROT13 : quelle est sa principale propriété ?
> 6. On généralise par une substitution quelconque (alphabet permuté) : combien de possibilités ?

En formule, avec les lettres vues comme des nombres, chiffrer et déchiffrer s’écrivent :

$$
e_d(x) = x + d \bmod 26 \qquad d_d(y) = y - d \bmod 26
$$

**1. Chiffrer « CESAR VAINCRA ».** On ajoute 3 au rang de chaque lettre et on laisse l’espace tel quel :

| clair | C | E | S | A | R | V | A | I | N | C | R | A |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rang | 2 | 4 | 18 | 0 | 17 | 21 | 0 | 8 | 13 | 2 | 17 | 0 |
| rang + 3 | 5 | 7 | 21 | 3 | 20 | 24 | 3 | 11 | 16 | 5 | 20 | 3 |
| chiffré | F | H | V | D | U | Y | D | L | Q | F | U | D |

**CESAR VAINCRA → FHVDU YDLQFUD.**

**2. Déchiffrer « DOHDMDFWDHVW ».** On retire 3 à chaque lettre : D (3) → 0 = A ; O (14) → 11 = L ; H (7) → 4 = E ; M (12) → 9 = J ; F (5) → 2 = C ; W (22) → 19 = T ; V (21) → 18 = S.

**DOHDMDFWDHVW → ALEAJACTAEST**, soit « ALEA JACTA EST » (« le sort en est jeté », phrase attribuée à César : le résultat est cohérent).

**3. La clef.** La clef est le décalage $d$ (ici 3). Décaler de 26 revient à ne rien faire, donc $d$ ne peut prendre que 26 valeurs : $0, 1, \dots, 25$. Il y a **26 clefs**, dont une inutile ($d = 0$ laisse le message en clair), donc **25 clefs utiles**.

C’est ridicule : un attaquant essaie les 25 décalages en quelques minutes et garde celui qui donne un texte lisible. Cette **recherche exhaustive** casse complètement le système, avec le chiffré seul.

**4. Pseudo-code.** `ORD(c)` donne le code ASCII de la lettre ($\text{ORD}(\text{'A'}) = 65$, $\text{ORD}(\text{'Z'}) = 90$) et `CHR` fait l’inverse. L’idée : se ramener à un rang entre 0 et 25 en retirant 65, décaler modulo 26, puis rajouter 65.

```text
fonction Cesar(message, d) :                  // d = 3 pour chiffrer, −3 (ou 23) pour déchiffrer
    resultat ← ""
    pour chaque caractère c de message :
        si 'A' ≤ c ≤ 'Z' :
            x ← ORD(c) − ORD('A')             // rang de la lettre : 0 pour A, …, 25 pour Z
            x ← (x + d) mod 26                // décalage circulaire (reste ramené entre 0 et 25)
            resultat ← resultat + CHR(x + ORD('A'))
        sinon :
            resultat ← resultat + c           // espaces, ponctuation : inchangés
    renvoyer resultat
```

Pour déchiffrer, on appelle la même fonction avec $-d$ (ou $26 - d$). Vérification : `Cesar("CESAR VAINCRA", 3)` donne FHVDU YDLQFUD.

> [!warn] Oublier de se ramener à 0..25
> Écrire `CHR(ORD(c) + d)` sans le modulo : pour X et $d = 3$, on obtient le caractère de code 91, qui est `[`, et non A.

**5. ROT13.** Avec $d = 13$, chiffrer deux fois revient à décaler de $13 + 13 = 26$, et $26 \equiv 0$ : on retombe sur le clair.

$$
e_{13}(e_{13}(x)) = x + 26 \equiv x \pmod{26}
$$

**Propriété** : ROT13 est **son propre inverse** (on dit qu’il est **involutif**) : la même opération sert à chiffrer et à déchiffrer. Exemple : BONJOUR → OBAWBHE → BONJOUR. C’est le seul décalage non nul qui ait cette propriété : il faut $2d \equiv 0 \pmod{26}$, c’est-à-dire $2d$ multiple de 26 avec $0 < d < 26$, donc $d = 13$.

**6. Substitution quelconque.** On associe à chaque lettre une autre lettre, sans répétition : c’est une **permutation** de l’alphabet. 26 choix pour l’image de A, puis 25 pour celle de B (une lettre est déjà prise), etc. :

$$
26! = 403\,291\,461\,126\,605\,635\,584\,000\,000 \approx 4 \times 10^{26} \text{ clefs}
$$

À un milliard de clefs par seconde, tout essayer prendrait plus de $10^{10}$ ans : la recherche exhaustive est impossible. **Pourtant**, la substitution se casse facilement par **analyse de fréquences** : chaque lettre est toujours remplacée par la même, donc la lettre la plus fréquente du chiffré est probablement E (17 % en français). Le nombre de clefs ne suffit pas à mesurer la sécurité.

## Exercice 2 — Le carré de Polybe

> [!enonce] Exercice 2 (Carré de Polybe)
> Matrice 5 × 5 indexée de 1 à 5 contenant l’alphabet (W supprimé), remplie ligne par ligne : A B C D E / F G H I J / K L M N O / P Q R S T / U V X Y Z. Chaque lettre est remplacée par (n° de ligne, n° de colonne).
>
> 1. Chiffrer « CARRE DE POLYBE ».
> 2. Déchiffrer « 23244445354324153422431513 ».
> 3. Quelle est la clé ? Comment en changer ? Combien en existe-t-il ?
> 4. Avantages et défauts (transmission, sécurité, cryptanalyse) ?

```grid
%% La grille de Polybe de l’énoncé (W supprimé) : R est ligne 4, colonne 3, donc R → 43
head: 1 2 3 4 5
side: 1 2 3 4 5
A B C D E
F G H I J
K L M N O
P Q R S T
U V X Y Z
hl: 3,2
```

**1. Chiffrer « CARRE DE POLYBE ».** Pour chaque lettre, on cherche sa ligne puis sa colonne. Par exemple C est ligne 1, colonne 3, donc 13 ; Y est ligne 5, colonne 4, donc 54.

| C | A | R | R | E | D | E | P | O | L | Y | B | E |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 13 | 11 | 43 | 43 | 15 | 14 | 15 | 41 | 35 | 32 | 54 | 12 | 15 |

Chiffré : **13 11 43 43 15 14 15 41 35 32 54 12 15**.

**2. Déchiffrer « 23244445354324153422431513 ».** On coupe en paires de chiffres, puis on lit la grille (1er chiffre = ligne, 2e = colonne) :

| 23 | 24 | 44 | 45 | 35 | 43 | 24 | 15 | 34 | 22 | 43 | 15 | 13 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| H | I | S | T | O | R | I | E | N | G | R | E | C |

« **HISTORIEN GREC** » (Polybe était justement un historien grec du IIe siècle av. J.-C.).

**3. La clef.** La clef est la **disposition des lettres dans la grille**. Pour en changer, on remplit la grille dans un autre ordre, par exemple en commençant par un mot-clef sans doublons, puis le reste de l’alphabet. Avec le mot-clef LIMOGES, la grille commence par L I M O G, puis E S A B C, etc. Le nombre de grilles possibles est le nombre de façons de ranger 25 lettres dans 25 cases :

$$
25! \approx 1{,}55 \times 10^{25}
$$

**4. Avantages et défauts.**

- **Avantages (transmission)** : on n’utilise que 5 symboles (les chiffres 1 à 5), qu’on peut transmettre avec des torches, des signaux lumineux ou des coups frappés sur un mur (le « code des prisonniers ») ; c’est simple à apprendre.
- **Défauts** : le message devient **deux fois plus long** ; il faut supprimer ou fusionner une lettre (W, ou I et J), d’où une petite perte d’information.
- **Sécurité nulle** : chaque lettre est **toujours** remplacée par le même couple. C’est une substitution monoalphabétique déguisée (seule l’écriture des symboles change). L’analyse de fréquences s’applique directement : le couple le plus fréquent est sans doute E. Avec la grille publique de l’énoncé, il n’y a même aucun secret.

> [!tip] L’idée à retenir
> Changer la **forme** des symboles (lettres, chiffres, dessins) ne change rien à la sécurité : tant qu’une lettre du clair donne toujours le même symbole, les fréquences trahissent le message.

## Exercice 3 — Chiffrement par permutation (dent de scie)

> [!enonce] Exercice 3 (Permutation)
> Écriture en dent de scie : on prend une lettre sur deux du mot, puis le reste.
>
> 1. Chiffrer « MASTERLIMOGES ».
> 2. Quelle permutation transforme le message en son chiffré ?
> 3. Pour un message de $m$ lettres, combien de chiffrements par permutation ?
> 4. Pseudo-code (message vu comme une chaîne indexée).
> 5. Généraliser (chiffrement par transposition).

**1. Chiffrer « MASTERLIMOGES ».** On numérote les 13 lettres à partir de 0 :

| position | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| lettre | M | A | S | T | E | R | L | I | M | O | G | E | S |

On prend d’abord les positions **paires** (0, 2, 4, …, 12) : M S E L M G S ; puis les positions **impaires** (1, 3, …, 11) : A T R I O E.

**MASTERLIMOGES → MSELMGSATRIOE.**

On peut le voir comme une écriture « en dent de scie » sur deux lignes, qu’on lit ensuite ligne par ligne : les lettres paires en haut, les impaires en bas.

**2. La permutation.** Notons $\sigma(i)$ la position, **dans le chiffré**, de la lettre qui était en position $i$ dans le clair. Les 7 lettres paires viennent d’abord, dans l’ordre (la lettre $i$ paire est la $i/2$-ième), puis les 6 impaires, à partir de la position 7 :

$$
\sigma(i) = \begin{cases} i / 2 & \text{si } i \text{ est pair} \\ 7 + (i - 1)/2 & \text{si } i \text{ est impair} \end{cases}
$$

| $i$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $\sigma(i)$ | 0 | 7 | 1 | 8 | 2 | 9 | 3 | 10 | 4 | 11 | 5 | 12 | 6 |

Vérification : le T est en position 3 dans le clair ; $\sigma(3) = 7 + 1 = 8$, et dans MSELMGSATRIOE la lettre en position 8 est bien T. Pour un message de $m$ lettres, le 7 devient $\lceil m / 2 \rceil$, le nombre de positions paires.

> [!warn] Ne pas confondre $\sigma$ et $\sigma^{-1}$
> $\sigma$ dit **où va** la lettre $i$ ; $\sigma^{-1}$ dit **d’où vient** la lettre en position $j$ du chiffré. Pour déchiffrer, on applique $\sigma^{-1}$.

**3. Nombre de permutations.** Pour $m$ positions : $m$ choix pour la nouvelle place de la 1re lettre, $m - 1$ pour la 2e, etc. Il y a donc **$m!$** permutations (dont l’identité, inutile). Pour $m = 13$ : $13! = 6\,227\,020\,800$.

Une transposition **conserve les lettres** : les fréquences du chiffré sont exactement celles du français. Un attaquant voit donc tout de suite qu’il s’agit d’une transposition et non d’une substitution.

**4. Pseudo-code** (indices à partir de 1, comme dans l’énoncé : les rangs impairs 1, 3, 5… correspondent aux positions paires 0, 2, 4… de la question 1) :

```text
fonction DentDeScie(m) :                      // m[1..L]
    resultat ← ""
    pour i de 1 à L par pas de 2 : resultat ← resultat + m[i]   // 1, 3, 5, …
    pour i de 2 à L par pas de 2 : resultat ← resultat + m[i]   // 2, 4, 6, …
    renvoyer resultat

fonction DentDeScieInverse(c) :               // c[1..L]
    k ← ⌈L / 2⌉                               // nombre de lettres de rang impair
    pour t de 1 à k :     m[2t − 1] ← c[t]         // la première moitié reprend les rangs impairs
    pour t de 1 à L − k : m[2t]     ← c[k + t]     // la seconde les rangs pairs
    renvoyer m
```

**5. Généralisation : la transposition rectangulaire.** Au lieu d’une lettre sur 2, on prend une lettre sur $k$ : d’abord les positions $0, k, 2k, \dots$, puis $1, k + 1, 2k + 1, \dots$, et ainsi de suite. Cela revient à **écrire le message en lignes de $k$ lettres, puis à le lire en colonnes** : c’est la scytale du cours. La dent de scie est le cas $k = 2$. Avec $k = 3$ :

```grid
%% MASTERLIMOGES écrit en lignes de 3 : on lit colonne après colonne, MTLOS puis AEIG puis SRME
head: col_1 col_2 col_3
M A S
T E R
L I M
O G E
S · ·
```

Lecture en colonnes : MTLOS AEIG SRME, soit **MTLOSAEIGSRME**.

```text
fonction Transposition(m, k) :
    resultat ← ""
    pour colonne de 1 à k :
        i ← colonne
        tant que i ≤ L :
            resultat ← resultat + m[i] ; i ← i + k
    renvoyer resultat
```

On peut encore compliquer en lisant les colonnes dans un **ordre secret** donné par un mot-clef (transposition à clef, comme dans ADFGVX). Mais l’espace des clefs reste petit ($k$, puis $k!$ ordres de colonnes) : la recherche exhaustive marche.

## Exercice 4 — Le chiffre de Vigenère

> [!enonce] Exercice 4 (Vigenère)
> Chaque lettre est décalée selon un vecteur-clé de longueur $k$, répété si nécessaire (**A = 1**).
>
> 1. Si $k = 1$, quel chiffrement retrouve-t-on ?
> 2. Chiffrer VIGENERE avec la clé MASTER.
> 3. Déchiffrer « PNKOWALZDYBAWHXJC » avec la clé VIRUS.
> 4. Si la clé est au moins aussi longue que le message, quel chiffrement retrouve-t-on ? Quels conseils d’utilisation ?

> [!warn] La convention de ce TD : A décale de 1
> Dans ce TD, le décalage d’une lettre de clef est son rang **en commençant à 1** : A décale de 1, B de 2, …, Z de 26 (donc de 0). Dans le cours, c’est A = 0. Les deux conventions donnent des chiffrés différents : il faut toujours lire l’énoncé. Les lettres du **message**, elles, gardent leur rang habituel (A = 0).

**1. Si $k = 1$.** La clef est un seul décalage, répété partout : on retrouve le **chiffre de César**. Vigenère est donc une généralisation de César : $k$ chiffres de César différents qui alternent.

**2. Chiffrer VIGENERE avec MASTER.** Décalages de la clef (A = 1) : M = 13, A = 1, S = 19, T = 20, E = 5, R = 18. La clef fait 6 lettres et le message 8 : on la répète (MASTER**MA**). Pour chaque colonne, on ajoute le rang de la lettre du clair et le décalage, modulo 26 :

| clair | V | I | G | E | N | E | R | E |
|---|---|---|---|---|---|---|---|---|
| rang (A = 0) | 21 | 8 | 6 | 4 | 13 | 4 | 17 | 4 |
| clef | M | A | S | T | E | R | M | A |
| décalage (A = 1) | 13 | 1 | 19 | 20 | 5 | 18 | 13 | 1 |
| somme mod 26 | 8 | 9 | 25 | 24 | 18 | 22 | 4 | 5 |
| chiffré | I | J | Z | Y | S | W | E | F |

Détail d’une case : V + M = 21 + 13 = 34 = 26 + 8, on garde 8, c’est I. **VIGENERE → IJZYSWEF.**

Les trois E du clair donnent Y, W et F : la même lettre est chiffrée différemment selon sa position. C’est ce qui déjoue l’analyse de fréquences simple (Vigenère est **polyalphabétique**).

**3. Déchiffrer PNKOWALZDYBAWHXJC avec VIRUS.** Décalages (A = 1) : V = 22, I = 9, R = 18, U = 21, S = 19. Cette fois on **soustrait**, modulo 26 :

| chiffré | P | N | K | O | W | A | L | Z | D | Y | B | A | W | H | X | J | C |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rang | 15 | 13 | 10 | 14 | 22 | 0 | 11 | 25 | 3 | 24 | 1 | 0 | 22 | 7 | 23 | 9 | 2 |
| clef | V | I | R | U | S | V | I | R | U | S | V | I | R | U | S | V | I |
| décalage | 22 | 9 | 18 | 21 | 19 | 22 | 9 | 18 | 21 | 19 | 22 | 9 | 18 | 21 | 19 | 22 | 9 |
| différence mod 26 | 19 | 4 | 18 | 19 | 3 | 4 | 2 | 7 | 8 | 5 | 5 | 17 | 4 | 12 | 4 | 13 | 19 |
| clair | T | E | S | T | D | E | C | H | I | F | F | R | E | M | E | N | T |

Détail d’une case : P − V = 15 − 22 = −7, et $-7 + 26 = 19$, c’est T. Résultat : « **TEST DECHIFFREMENT** ».

```text
fonction Vigenere(message, clef, sens) :      // sens = +1 pour chiffrer, −1 pour déchiffrer
    t ← 0 ; resultat ← ""
    pour chaque caractère c de message :
        si c est une lettre :
            dec ← ORD(clef[t mod |clef|]) − ORD('A') + 1      // A = 1, B = 2, …
            x ← (ORD(c) − ORD('A') + sens × dec) mod 26
            resultat ← resultat + CHR(x + ORD('A')) ; t ← t + 1
        sinon : resultat ← resultat + c
    renvoyer resultat
```

**4. Clef au moins aussi longue que le message.** La clef n’est alors **jamais répétée** : c’est le **masque jetable** (chiffrement de Vernam). Il est parfaitement sûr (théorème de Shannon, chapitre « Probabilités et entropie ») à trois conditions, qui sont les conseils d’utilisation :

1. la clef est **au moins aussi longue** que le message (sinon elle se répète et l’attaque de Kasiski s’applique) ;
2. elle est tirée **vraiment au hasard** (pas un texte de livre, pas un mot de passe) ;
3. elle ne sert **qu’une seule fois**.

> [!warn] Réutiliser la clef est fatal
> Si $c_1 = m_1 + k$ et $c_2 = m_2 + k$ avec la même clef, alors $c_1 - c_2 = m_1 - m_2$ : la clef a disparu, et deux textes français « soustraits » l’un de l’autre se démêlent assez facilement.

## Exercice 5 — Le chiffre de Playfair

> [!enonce] Exercice 5 (Playfair)
> On construit un tableau 5 × 5 avec le mot-clé (écrit en ligne, sans doublons), puis le reste de l’alphabet (W omis, ou I et J dans la même case). On chiffre les lettres deux par deux :
> - deux lettres identiques dans une paire (ou une lettre seule à la fin) : on insère un X après la première ;
> - même ligne : chaque lettre est remplacée par celle immédiatement à droite (en bouclant) ;
> - même colonne : par celle juste en dessous (en bouclant) ;
> - sinon : les deux lettres forment les coins d’un rectangle, et on prend les coins opposés, sur la même ligne.
>
> 1. Chiffrer BIENVENUE avec le mot-clé PLAYFAIR.
> 2. Déchiffrer « NFEXOKCTFTTOSEQSGBIOQO » avec le mot-clé ALPHABET.

**Construire la grille.** On écrit les lettres du mot-clef sans doublons, puis le reste de l’alphabet dans l’ordre. Pour PLAYFAIR, le second A et le second I disparaissent : P, L, A, Y, F, I, R. On met I et J dans la même case (variante où W reste) :

```grid
%% Grille PLAYFAIR (I et J fusionnés) : positions notées (ligne, colonne)
head: 1 2 3 4 5
side: 1 2 3 4 5
P L A Y F
I R B C D
E G H K M
N O Q S T
U V W X Z
```

**1. Chiffrer BIENVENUE.**

*Étape 1 : découper en paires.* BI EN VE NU E. Il reste un E seul : on ajoute un X, ce qui donne **BI EN VE NU EX**. Aucune paire n’a deux lettres identiques.

*Étape 2 : chiffrer chaque paire.* On repère la position (ligne, colonne) de chaque lettre, on regarde quelle règle s’applique, puis on l’applique.

| Paire | Positions | Règle | Résultat |
|---|---|---|---|
| BI | B (2,3), I (2,1) | même ligne → lettre à droite | B → C, I → R : **CR** |
| EN | E (3,1), N (4,1) | même colonne → lettre en dessous | E → N, N → U : **NU** |
| VE | V (5,2), E (3,1) | rectangle | V garde sa ligne 5 et prend la colonne de E (1) : U ; E garde sa ligne 3 et prend la colonne de V (2) : G → **UG** |
| NU | N (4,1), U (5,1) | même colonne → en dessous | N → U, U → (on boucle en haut) P : **UP** |
| EX | E (3,1), X (5,4) | rectangle | E → (3,4) = K ; X → (5,1) = U : **KU** |

**BIENVENUE → CR NU UG UP KU = CRNUUGUPKU.**

> [!warn] La règle du rectangle
> Chaque lettre **reste sur sa ligne** et prend la **colonne de l’autre** lettre. Pour VE : V est en ligne 5, il prend la colonne de E (colonne 1) : c’est U, et non G.

**2. Déchiffrer avec ALPHABET.** ALPHABET sans doublons donne A, L, P, H, B, E, T. Ici, la variante « on retire W » (I et J dans des cases séparées) donne un texte lisible, alors que la variante I/J fusionnés ne le donne pas : quand on hésite, on essaie les deux, et la bonne est celle qui donne du français.

```grid
%% Grille ALPHABET (W retiré)
head: 1 2 3 4 5
side: 1 2 3 4 5
A L P H B
E T C D F
G I J K M
N O Q R S
U V X Y Z
```

**Règles inversées pour déchiffrer** : même ligne → lettre à **gauche** ; même colonne → lettre **au-dessus** ; rectangle → règle inchangée (elle est son propre inverse).

| Paire | Positions | Règle | Clair |
|---|---|---|---|
| NF | N (4,1), F (2,5) | rectangle : N → (4,5) = S, F → (2,1) = E | SE |
| EX | E (2,1), X (5,3) | rectangle : E → (2,3) = C, X → (5,1) = U | CU |
| OK | O (4,2), K (3,4) | rectangle : O → (4,4) = R, K → (3,2) = I | RI |
| CT | C (2,3), T (2,2) | même ligne → à gauche : C → T, T → E | TE |
| FT | F (2,5), T (2,2) | même ligne → à gauche : F → D, T → E | DE |
| TO | T (2,2), O (4,2) | même colonne → au-dessus : T → L, O → I | LI |
| SE | S (4,5), E (2,1) | rectangle : S → (4,1) = N, E → (2,5) = F | NF |
| QS | Q (4,3), S (4,5) | même ligne → à gauche : Q → O, S → R | OR |
| GB | G (3,1), B (1,5) | rectangle : G → (3,5) = M, B → (1,1) = A | MA |
| IO | I (3,2), O (4,2) | même colonne → au-dessus : I → T, O → I | TI |
| QO | Q (4,3), O (4,2) | même ligne → à gauche : Q → O, O → N | ON |

Clair : SECURITEDELINFORMATION, soit « **SÉCURITÉ DE L’INFORMATION** ».

**Sécurité de Playfair.** Il chiffre des **bigrammes** (paires de lettres) : il y en a $25 \times 24 = 600$ possibles, donc l’analyse des fréquences des lettres seules ne marche plus. Mais l’analyse des fréquences des **bigrammes** (ES, LE, EN, DE…) le casse avec un texte assez long : c’est encore une substitution, simplement sur un alphabet plus gros.

## Bilan du TD 1

| Système | Principe | Nombre de clefs | Attaque |
|---|---|---|---|
| César | décalage de $d$ | 26 | recherche exhaustive |
| Substitution | permutation de l’alphabet | $26!$ | analyse de fréquences |
| Polybe | lettre → (ligne, colonne) | $25!$ | analyse de fréquences (c’est une substitution) |
| Dent de scie / transposition | une lettre sur $k$ | quelques valeurs de $k$ ($m!$ en général) | recherche exhaustive sur $k$, anagrammes |
| Vigenère | $k$ César qui alternent | $26^k$ | Kasiski / indice de coïncidence, puis fréquences |
| Masque jetable | Vigenère, clef aléatoire aussi longue, usage unique | $26^m$ | aucune (sécurité parfaite) |
| Playfair | substitution de bigrammes | $25!$ grilles | fréquences des bigrammes |

> [!exam] À retenir
> - Toujours écrire le tableau rang / décalage / résultat, et ramener chaque résultat entre 0 et 25.
> - César : 25 clefs utiles ; ROT13 est involutif. Substitution : $26!$ clefs, mais cassée par les fréquences.
> - Polybe : une substitution déguisée. Transposition : les lettres ne changent pas, les fréquences non plus.
> - Vigenère du TD : la clef compte **A = 1**. Clef aussi longue, aléatoire, à usage unique : masque jetable.
> - Playfair : rectangle = chaque lettre garde sa ligne et prend la colonne de l’autre.
