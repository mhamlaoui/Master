## Ce que travaille ce TD

Le TD 2 continue les chiffrements historiques avec deux systèmes plus élaborés : **ADFGVX**, qui enchaîne une substitution et une transposition, et **Enigma**, dont la substitution change à chaque lettre grâce à des rotors qui tournent. Il se termine par deux exercices de **codage** (binaire, hexadécimal, ASCII, XOR) et de **taille des nombres**, indispensables pour la cryptographie moderne.

### Les outils dont on a besoin

**Combiner substitution et transposition.** Au TD 1, on a vu que la substitution (qui remplace les symboles) laisse passer les fréquences, et que la transposition (qui déplace les symboles) garde les lettres, donc les fréquences du français. Chacune seule est faible. ADFGVX fait **les deux à la suite** : c’est un **surchiffrement**, l’ancêtre des chiffrements modernes (DES, AES) qui enchaînent substitutions et permutations en plusieurs tours.

**Les permutations et leurs cycles.** Une permutation de $\{1, \dots, n\}$ est une façon de mélanger ces nombres : chacun a une seule image, et chacun est l’image d’un seul autre. On peut l’écrire en tableau ou en **cycles** :

| $x$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $\sigma(x)$ | 3 | 4 | 2 | 1 |

s’écrit $\sigma = (1\;3\;2\;4)$, qui se lit « 1 va sur 3, 3 va sur 2, 2 va sur 4, 4 revient sur 1 ». Un nombre qui ne bouge pas (un **point fixe**) forme un cycle de longueur 1, qu’on peut omettre. **Composer** deux permutations $\tau \circ \sigma$, c’est appliquer d’abord $\sigma$, puis $\tau$ (on lit de droite à gauche, comme pour les fonctions).

**Binaire, hexadécimal, ASCII, XOR.**

- En **binaire** (base 2), chaque position vaut une puissance de 2 : $1101_2 = 8 + 4 + 0 + 1 = 13$.
- En **hexadécimal** (base 16), on utilise 0 à 9 puis A = 10, …, F = 15. Un chiffre hexadécimal représente exactement **4 bits** : $1101\,0111_2 = \text{D7}_{16}$.
- Le code **ASCII** associe un nombre à chaque caractère : `A` = $41_{16}$ = 65, `B` = $42_{16}$, etc.
- Le **XOR** (« ou exclusif », noté $\oplus$) compare deux bits : 1 s’ils sont **différents**, 0 s’ils sont égaux. C’est l’addition modulo 2.

| $a$ | $b$ | $a \oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

La propriété clé : $(m \oplus k) \oplus k = m$, car $k \oplus k = 0$. Chiffrer et déchiffrer sont la **même opération**.

## Exercice 1 — ADFGVX (1918)

> [!enonce] Exercice 1 (ADFGVX)
> 1re étape : chaque caractère est remplacé par ses coordonnées dans une grille 6 × 6 secrète dont les lignes et colonnes sont étiquetées A, D, F, G, V, X (lettres choisies car très différentes en morse). 2e étape : on écrit ce texte en lignes sous un mot-clé, on permute les colonnes pour mettre les lettres du mot-clé dans l’ordre alphabétique, puis on lit colonne par colonne.
>
> 1. Quelle méthode de chiffrement réalise la première partie ? Et la seconde ?
> 2. Chiffrer « ChiffrementADFGVX » avec la clé RAPIDE.
> 3. Quelle est la permutation associée à ce mot-clé ?
> 4. Déchiffrer « AGDXDGXXVXDDVAXXDDVXVGFDXGVGDX » avec le mot-clé MASTER.

La grille de l’énoncé contient 36 cases : 26 lettres et 10 chiffres, d’où le format 6 × 6.

```grid
%% La grille ADFGVX de l’énoncé : la lettre a est en ligne D, colonne V, donc a → DV
head: A D F G V X
side: A D F G V X
8 p 3 d 1 n
l t 4 o a h
7 k b c 5 z
j u 6 w g m
x s v i r 2
9 e y 0 f q
hl: 1,4
```

**1. Que réalise chaque étape ?**

- **Étape 1 : une substitution** monoalphabétique. Chaque caractère est toujours remplacé par le même couple de lettres : c’est un carré de Polybe 6 × 6 dont la grille est secrète. Seule, elle se casse par analyse de fréquences.
- **Étape 2 : une transposition** rectangulaire à clef. Les lettres ne changent pas, seules leurs positions changent, selon l’ordre alphabétique du mot-clef.

**Pourquoi les combiner ?** La transposition **sépare les deux moitiés** de chaque couple : la lettre de ligne et la lettre de colonne d’un même caractère se retrouvent dans deux colonnes différentes, donc loin l’une de l’autre dans le chiffré. L’attaquant ne peut plus regrouper les lettres deux par deux pour faire son analyse de fréquences.

**2. Chiffrer « ChiffrementADFGVX » avec RAPIDE.**

*Étape 1 (substitution).* La grille n’a que des minuscules : on ignore la casse. Pour chaque caractère, on lit l’étiquette de sa ligne puis celle de sa colonne (par exemple c est ligne F, colonne G : FG).

| c | h | i | f | f | r | e | m | e | n | t | a | d | f | g | v | x |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FG | DX | VG | XV | XV | VV | XD | GX | XD | AX | DD | DV | AG | XV | GV | VF | VA |

On obtient 34 lettres : FGDXVGXVXVVVXDGXXDAXDDDVAGXVGVVFVA.

*Étape 2 (transposition).* On écrit ces 34 lettres en lignes de 6 sous le mot-clef RAPIDE. Comme $34 = 5 \times 6 + 4$, il y a 5 lignes pleines et une dernière ligne de 4 lettres seulement. On numérote les colonnes selon l’ordre alphabétique de leurs lettres : A = 1, D = 2, E = 3, I = 4, P = 5, R = 6.

```grid
%% Les 34 lettres écrites en lignes sous RAPIDE ; la ligne « order » donne le rang alphabétique de chaque colonne
head: R A P I D E
order: 6 1 5 4 2 3
F G D X V G
X V X V V V
X D G X X D
A X D D D V
A G X V G V
V F V A · ·
```

On lit ensuite les colonnes **dans l’ordre alphabétique** A, D, E, I, P, R, chacune de haut en bas :

| colonne | A | D | E | I | P | R |
|---|---|---|---|---|---|---|
| lettres | GVDXGF | VVXDG | GVDVV | XVXDVA | DXGDXV | FXXAAV |

Chiffré : **GVDXGFVVXDGGVDVVXVXDVADXGDXVFXXAAV**.

> [!warn] Colonnes de hauteurs différentes
> Quand le message ne remplit pas la dernière ligne, les colonnes n’ont pas toutes la même hauteur : ici D et E n’ont que 5 lettres, les autres 6. Le destinataire doit le savoir pour découper le chiffré. Il le déduit de la longueur : $34 = 5 \times 6 + 4$, donc les **4 premières colonnes du mot-clef écrit en clair** (R, A, P, I) ont une lettre de plus.

**3. La permutation associée à RAPIDE.** On remplace chaque lettre du mot-clef par son rang alphabétique : R A P I D E → 6 1 5 4 2 3. La colonne en position $j$ dans le mot-clef va en position $\pi(j)$ après le tri :

| $j$ | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| $\pi(j)$ | 6 | 1 | 5 | 4 | 2 | 3 |

En cycles : on part de 1, qui va en 6 ; 6 va en 3 ; 3 va en 5 ; 5 va en 2 ; 2 revient en 1. Le 4 (la lettre I) ne bouge pas. Donc $\pi = (1\;6\;3\;5\;2)(4)$. Pour lire le chiffré, on utilise l’inverse : on lit d’abord la colonne 2 (A), puis 5 (D), 6 (E), 4 (I), 3 (P), 1 (R).

> [!warn] Lettres répétées dans le mot-clef
> Si le mot-clef contient deux fois la même lettre (comme ALPHABET), on les départage de gauche à droite : le premier A passe avant le second.

**4. Déchiffrer avec MASTER.** On fait tout **à l’envers** : d’abord défaire la transposition (la dernière étape appliquée), puis la substitution. Comme on enlève ses chaussures avant ses chaussettes.

*Défaire la transposition.* 30 lettres et 6 colonnes : $30 = 6 \times 5$, donc 5 lignes complètes et chaque colonne a 5 lettres. Ordre alphabétique de MASTER : A, E, M, R, S, T. Les 5 premières lettres du chiffré forment donc la colonne A, les 5 suivantes la colonne E, etc. :

| colonne | A | E | M | R | S | T |
|---|---|---|---|---|---|---|
| lettres | AGDXD | GXXVX | DDVAX | XDDVX | VGFDX | GVGDX |

On replace ces colonnes dans l’ordre du mot-clef M A S T E R, puis on lit ligne par ligne :

```grid
%% Les colonnes remises sous MASTER : on lit maintenant en lignes
head: M A S T E R
D A V G G X
D G G V X D
V D F G X D
A X D D V V
X D X X X X
```

Lignes : DAVGGX DGGVXD VDFGXD AXDDVV XDXXXX.

*Défaire la substitution.* On coupe en couples et on lit la grille (1re lettre = ligne, 2e = colonne) :

| DA | VG | GX | DG | GV | XD | VD | FG | XD | AX | DD | VV | XD | XX | XX |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| l | i | m | o | g | e | s | c | e | n | t | r | e | q | q |

Clair : « **LIMOGES CENTRE** ». Les deux q finaux sont du **bourrage** (*padding*) : on a complété le message pour remplir la grille, avec une lettre rare pour ne pas la confondre avec le texte.

## Exercice 2 — Enigma

> [!enonce] Exercice 2 (Enigma)
> Rotor simplifié à 6 contacts, câblé (1-3, 2-2, 3-4, 4-1, 5-6, 6-5).
>
> 1. Dessiner le schéma de montage.
> 2. Chiffrer CDBAFFE, rotor dans la position initiale.
> 3. Modéliser le rotor mathématiquement ; modéliser la combinaison de deux rotors ainsi câblés.
> 4. Tableau de connexions simplifié : 2 paires parmi 5 lettres. Nombre de possibilités ; les énumérer.
> 5. Nombre de clés d’Enigma : 3 rotors placés dans n’importe quel ordre et position de départ, et un tableau échangeant 6 couples de lettres.
> 6. Si chacun des 3 rotors est câblé (1-2, 2-3, …, 25-26, 26-1), que se passe-t-il ?

On identifie les lettres aux numéros : A = 1, B = 2, C = 3, D = 4, E = 5, F = 6.

**1. Schéma de montage.** Chaque contact d’entrée (à gauche) est relié par un fil à un contact de sortie (à droite) : 1 → 3, 2 → 2, 3 → 4, 4 → 1, 5 → 6, 6 → 5. Une lettre qui entre par le contact 1 (A) ressort par le contact 3 (C), etc.

**2. Chiffrer CDBAFFE.**

*Version 1 : le rotor ne bouge pas.* On lit directement le câblage : C (3) → 4 = D ; D (4) → 1 = A ; B (2) → 2 = B ; A (1) → 3 = C ; F (6) → 5 = E ; F → E ; E (5) → 6 = F. Résultat : **DABCEEF**. C’est une simple substitution : les deux F donnent deux E.

*Version 2 : le rotor tourne d’un cran après chaque lettre* (c’est le vrai principe d’Enigma). Après $k$ crans, le rotor applique $\sigma_k(x) = \sigma(x - k) + k$ (modulo 6, en restant entre 1 et 6 ; la formule est justifiée à la question 3). On calcule une fois pour toutes la table des 6 positions :

| cran $k$ | image de 1 | de 2 | de 3 | de 4 | de 5 | de 6 |
|---|---|---|---|---|---|---|
| 0 | 3 | 2 | 4 | 1 | 6 | 5 |
| 1 | 6 | 4 | 3 | 5 | 2 | 1 |
| 2 | 2 | 1 | 5 | 4 | 6 | 3 |
| 3 | 4 | 3 | 2 | 6 | 5 | 1 |
| 4 | 2 | 5 | 4 | 3 | 1 | 6 |
| 5 | 1 | 3 | 6 | 5 | 4 | 2 |

Détail d’une ligne, le cran 1 pour l’entrée 1 : $\sigma_1(1) = \sigma(1 - 1) + 1 = \sigma(0) + 1$ ; or 0 correspond à 6 (modulo 6), et $\sigma(6) = 5$, donc $5 + 1 = 6$.

Puis on chiffre chaque lettre avec le cran correspondant à sa position (1re lettre au cran 0, 2e au cran 1…) :

| lettre | C = 3 | D = 4 | B = 2 | A = 1 | F = 6 | F = 6 | E = 5 |
|---|---|---|---|---|---|---|---|
| cran | 0 | 1 | 2 | 3 | 4 | 5 | 6 ≡ 0 |
| sortie | 4 = D | 5 = E | 1 = A | 4 = D | 6 = F | 2 = B | 6 = F |

**CDBAFFE → DEADFBF.** Cette fois, les deux F donnent F puis B : la même lettre est chiffrée différemment selon sa position. C’est un chiffrement **polyalphabétique**.

> [!warn] Un seul rotor a une période courte
> Après 6 lettres, le rotor a fait un tour complet (cran $6 \equiv 0$) : la 7e lettre est chiffrée comme la 1re. Un seul rotor donne donc un Vigenère de période 6 ; c’est pourquoi Enigma enchaîne trois rotors (période $26^3 = 17\,576$).

**3. Modélisation mathématique.**

*Un rotor fixe* est une permutation de $\{1, \dots, 6\}$ :

$$
\sigma = \begin{pmatrix} 1 & 2 & 3 & 4 & 5 & 6 \\ 3 & 2 & 4 & 1 & 6 & 5 \end{pmatrix} = (1\;3\;4)(5\;6)(2)
$$

*La rotation.* Notons $\rho = (1\;2\;3\;4\;5\;6)$ le décalage d’un cran ($x \mapsto x + 1$ modulo 6). Quand le rotor a tourné de $k$ crans, une lettre qui entre au contact $x$ rencontre le fil qui était au contact $x - k$ ; elle traverse ce fil, puis ressort décalée de $+k$. Donc :

$$
\sigma_k = \rho^k \circ \sigma \circ \rho^{-k} \qquad \text{c’est-à-dire} \qquad \sigma_k(x) = \sigma(x - k) + k \pmod 6
$$

On dit que $\sigma_k$ est un **conjugué** de $\sigma$ : il a la même structure de cycles (un cycle de 3, un échange, un point fixe), seuls les numéros changent.

*Deux rotors en série* $\sigma$ puis $\tau$ : la lettre traverse $\sigma$, puis $\tau$, d’où la composée $\tau \circ \sigma$. Si le premier est au cran $i$ et le second au cran $j$ :

$$
E_{i,j} = (\rho^j \tau \rho^{-j}) \circ (\rho^i \sigma \rho^{-i})
$$

Avec deux rotors câblés comme l’énoncé ($\tau = \sigma$), au cran 0, on applique $\sigma$ deux fois : 1 → 3 → 4 ; 2 → 2 → 2 ; 3 → 4 → 1 ; 4 → 1 → 3 ; 5 → 6 → 5 ; 6 → 5 → 6. Donc $\sigma^2 = (1\;4\;3)$. Le premier rotor avance à chaque lettre, le second d’un cran à chaque tour complet du premier (comme un compteur kilométrique) : on obtient $6 \times 6 = 36$ permutations différentes avant de revenir au départ.

**4. Tableau de connexions : 2 paires parmi 5 lettres.** On choisit la 1re paire parmi les 5 lettres : $\binom52 = 10$ façons ; puis la 2e parmi les 3 lettres restantes : $\binom32 = 3$ façons. Mais l’ordre des deux paires ne compte pas ({AB, CD} est le même tableau que {CD, AB}) : on divise par $2! = 2$.

$$
\frac{\binom52 \binom32}{2!} = \frac{10 \times 3}{2} = 15
$$

Autre façon de compter : on choisit la lettre qui reste seule (5 choix), puis on apparie les 4 autres (3 façons : la première lettre restante a 3 partenaires possibles, et les deux dernières vont ensemble) : $5 \times 3 = 15$. Énumération avec les lettres A à E :

| | | | | |
|---|---|---|---|---|
| AB-CD | AB-CE | AB-DE | AC-BD | AC-BE |
| AC-DE | AD-BC | AD-BE | AD-CE | AE-BC |
| AE-BD | AE-CD | BC-DE | BD-CE | BE-CD |

> [!warn] Oublier de diviser par $2!$
> On trouverait 30 : chaque tableau serait compté deux fois.

**5. Nombre de clefs d’Enigma.**

*Les rotors* : $3! = 6$ ordres possibles pour les 3 rotors, et chacun a 26 positions de départ : $6 \times 26^3 = 105\,456$.

*Le tableau* : 6 paires parmi 26 lettres, même raisonnement qu’en question 4. On choisit les 12 lettres utilisées et les aligne dans un ordre : $26!/14!$ façons ; on divise par $2^6$ car l’ordre dans chacune des 6 paires ne compte pas, et par $6!$ car l’ordre des paires ne compte pas :

$$
\frac{26!}{14!\;6!\;2^6} = 100\,391\,791\,500
$$

*Total* : $105\,456 \times 100\,391\,791\,500 = 10\,586\,916\,764\,424\,000 \approx 10^{16}$ clefs.

C’est le tableau de connexions qui donne l’énorme nombre de clefs ; les rotors n’en donnent que 105 456, ce qui est cassable à la main par une équipe. C’est pourquoi Rejewski a trouvé une attaque qui **sépare** les deux : les longueurs des cycles ne dépendent que des rotors.

**6. Rotors câblés 1-2, 2-3, …, 26-1.** Ce câblage est le simple décalage $\sigma = \rho$ : $x \mapsto x + 1$. Or tourner ce rotor ne change rien :

$$
\sigma_k(x) = \sigma(x - k) + k = (x - k + 1) + k = x + 1
$$

Algébriquement : $\rho^k \rho \rho^{-k} = \rho$ (les puissances de $\rho$ commutent). Les trois rotors appliquent donc toujours $x \mapsto x + 3$, quelle que soit leur position. Enigma se réduit à une substitution **fixe** : elle redevient monoalphabétique et l’analyse de fréquences la casse. Toute la force d’Enigma vient du fait que la substitution change à chaque lettre ; il faut donc un câblage interne **irrégulier**.

## Exercice 3 — Code ASCII et XOR

> [!enonce] Exercice 3 (Code ASCII)
> 1. Écritures binaire et hexadécimale de 215.
> 2. Écriture ASCII de « SECRET » (« A » = 41 en hexadécimal).
> 3. Chiffrer ce message par XOR avec la clé 215.
> 4. Comment déchiffrer ?

**1. 215 en binaire et en hexadécimal.** Pour le binaire, on divise par 2 de façon répétée et on note les restes, qu’on lit ensuite de bas en haut :

| division | quotient | reste |
|---|---|---|
| 215 ÷ 2 | 107 | 1 |
| 107 ÷ 2 | 53 | 1 |
| 53 ÷ 2 | 26 | 1 |
| 26 ÷ 2 | 13 | 0 |
| 13 ÷ 2 | 6 | 1 |
| 6 ÷ 2 | 3 | 0 |
| 3 ÷ 2 | 1 | 1 |
| 1 ÷ 2 | 0 | 1 |

En lisant les restes de bas en haut : $215 = 1101\,0111_2$. Vérification : $128 + 64 + 16 + 4 + 2 + 1 = 215$.

Pour l’hexadécimal, on regroupe les bits par paquets de 4 : $1101 = 13 = \text{D}$ et $0111 = 7$, donc $215 = \text{D7}_{16}$. Vérification : $13 \times 16 + 7 = 215$.

**2. SECRET en ASCII.** `A` vaut $41_{16}$ et les lettres se suivent : on ajoute le rang de la lettre (A = 0), **converti en hexadécimal**.

| lettre | S | E | C | R | E | T |
|---|---|---|---|---|---|---|
| rang | 18 | 4 | 2 | 17 | 4 | 19 |
| hexadécimal | 53 | 45 | 43 | 52 | 45 | 54 |
| binaire | 0101 0011 | 0100 0101 | 0100 0011 | 0101 0010 | 0100 0101 | 0101 0100 |

> [!warn] Convertir avant d’additionner
> Pour S : $41_{16} + 18$. Il faut écrire 18 en hexadécimal ($18 = 16 + 2 = 12_{16}$) avant d’additionner : $41_{16} + 12_{16} = 53_{16}$. Additionner « 41 + 18 = 59 » en mélangeant les bases donne un résultat faux.

**3. Chiffrement XOR avec la clef 215 = D7.** On fait le XOR bit à bit de chaque octet avec $1101\,0111$ (1 là où les bits diffèrent). Détail pour S :

$$
\begin{array}{r} 0101\,0011 \quad (\text{S} = 53) \\ \oplus\; 1101\,0111 \quad (\text{clef} = \text{D7}) \\ \hline 1000\,0100 \quad (= 84_{16}) \end{array}
$$

| lettre | S | E | C | R | E | T |
|---|---|---|---|---|---|---|
| clair | 53 | 45 | 43 | 52 | 45 | 54 |
| chiffré | 84 | 92 | 94 | 85 | 92 | 83 |

**SECRET → 84 92 94 85 92 83** (en hexadécimal). On remarque que les deux E donnent tous les deux 92 : avec une clef d’un seul octet répétée, c’est une substitution monoalphabétique sur les octets, aussi faible qu’un César. Il faudrait une clef aléatoire aussi longue que le message (masque jetable).

**4. Déchiffrer.** On refait **exactement la même opération** : un XOR avec la même clef D7, car $(m \oplus k) \oplus k = m \oplus (k \oplus k) = m \oplus 0 = m$. Exemple : $84 \oplus \text{D7} = 53$, c’est S.

## Exercice 4 — Emplacement mémoire

> [!enonce] Exercice 4 (Emplacement mémoire)
> 1. Écriture binaire de 5032.
> 2. Combien de bits pour ce nombre ? Pouvait-on le prévoir ?
> 3. Combien de bits pour des nombres de 600 chiffres décimaux ?
> 4. Combien de chiffres décimaux pour des nombres de 1024 bits ?

**1. 5032 en binaire.** Autre méthode que les divisions : on retire à chaque fois la plus grande puissance de 2 possible. On a $4096 = 2^{12} \le 5032 < 8192 = 2^{13}$.

- $5032 - 4096 = 936$ ; plus grande puissance $\le 936$ : $512 = 2^9$, reste 424 ;
- $424 - 256 = 168$ ($2^8$) ; $168 - 128 = 40$ ($2^7$) ; $40 - 32 = 8$ ($2^5$) ; $8 - 8 = 0$ ($2^3$).

Donc $5032 = 2^{12} + 2^9 + 2^8 + 2^7 + 2^5 + 2^3$ : on met un 1 aux positions 12, 9, 8, 7, 5, 3 et des 0 ailleurs.

$$
5032 = 1\,0011\,1010\,1000_2
$$

**2. Nombre de bits.** On compte : **13 bits**. Et oui, c’était prévisible : un nombre $N \ge 1$ s’écrit sur $b$ bits exactement quand $2^{b-1} \le N < 2^b$, c’est-à-dire

$$
b = \lfloor \log_2 N \rfloor + 1
$$

Ici $2^{12} \le 5032 < 2^{13}$, donc $\lfloor \log_2 5032 \rfloor = 12$ et $b = 13$.

**3. Nombres de 600 chiffres décimaux.** Un tel nombre est plus petit que $10^{600}$. Il faut $b$ bits tels que $2^b \ge 10^{600}$ ; en prenant le logarithme en base 2 : $b \ge 600 \times \log_2 10 \approx 600 \times 3{,}3219 = 1993{,}2$. Il faut donc **1994 bits**.

Un chiffre décimal « vaut » $\log_2 10 \approx 3{,}32$ bits. Pour RSA, une clef de 2048 bits correspond à un nombre d’environ 617 chiffres.

**4. Chiffres d’un nombre de 1024 bits.** Le plus grand nombre de 1024 bits est $2^{1024} - 1$. Son nombre de chiffres est

$$
\lfloor 1024 \times \log_{10} 2 \rfloor + 1 = \lfloor 1024 \times 0{,}30103 \rfloor + 1 = \lfloor 308{,}25 \rfloor + 1 = 309 \text{ chiffres}
$$

## Bilan du TD 2

| Notion | À retenir |
|---|---|
| ADFGVX | substitution (Polybe 6 × 6 secret) puis transposition à clef ; déchiffrer = défaire dans l’ordre inverse |
| Permutation du mot-clef | rang alphabétique de chaque lettre ; doublons départagés de gauche à droite |
| Colonnes inégales | les $n \bmod k$ premières colonnes du mot-clef écrit en clair ont une lettre de plus |
| Rotor | une permutation $\sigma$ ; tourné de $k$ crans : $\sigma_k = \rho^k \sigma \rho^{-k}$ |
| Plusieurs rotors | composition, de droite à gauche dans l’ordre de traversée |
| Tableau de connexions | $p$ paires parmi $n$ lettres : $\dfrac{n!}{(n - 2p)!\;p!\;2^p}$ |
| Clefs d’Enigma | $3! \times 26^3 \times \dfrac{26!}{14!\,6!\,2^6} \approx 10^{16}$ |
| XOR | $(m \oplus k) \oplus k = m$ : même opération pour chiffrer et déchiffrer |
| Taille | $N$ s’écrit sur $\lfloor \log_2 N \rfloor + 1$ bits et $\lfloor \log_{10} N \rfloor + 1$ chiffres |
