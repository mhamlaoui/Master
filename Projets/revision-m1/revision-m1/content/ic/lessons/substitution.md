## Le principe : remplacer les lettres

Un chiffrement par **substitution** remplace chaque lettre (ou chaque groupe de lettres) par une autre, selon une règle fixée par la clef. Les positions ne bougent pas, ce sont les **lettres qui changent**. On parle de substitution :

- **monoalphabétique** si une lettre donnée est **toujours** remplacée par la même lettre (César, affine, substitution quelconque, Polybe) ;
- **polygrammique** si l’on remplace des **groupes** de lettres (Playfair, Hill) ;
- **polyalphabétique** si le remplacement d’une lettre **change** selon sa position (Vigenère, chapitre suivant).

### Les lettres comme des nombres

Pour écrire les chiffrements avec des formules, on numérote l’alphabet à partir de 0 :

| A | B | C | D | E | F | G | H | I | J | K | L | M |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| **N** | **O** | **P** | **Q** | **R** | **S** | **T** | **U** | **V** | **W** | **X** | **Y** | **Z** |
| 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 |

Quand on décale au-delà de Z, on revient à A : c’est le **calcul modulo 26**. Comme sur une horloge (où 11 h + 3 h = 2 h), on ne garde que le **reste de la division par 26** : $23 + 3 = 26 \equiv 0$, donc X + 3 = A. L’ensemble $\{0, 1, \dots, 25\}$ muni de ce calcul se note $\mathbb{Z}/26\mathbb{Z}$.

> [!warn] Les restes négatifs
> $2 - 5 = -3$ : pour revenir entre 0 et 25, on ajoute 26 : $-3 \equiv 23$, donc C − 5 = X. En Python `-3 % 26` vaut bien 23, mais en C il vaut −3 : attention en programmant.

## Le chiffre de César (chiffrement par décalage)

**Idée** : décaler chaque lettre de $k$ positions dans l’alphabet. César utilisait $k = 3$.

$$
e_k(x) = x + k \bmod 26 \qquad d_k(y) = y - k \bmod 26
$$

```grid
%% César avec k = 3 : chaque lettre du clair (ligne du haut) est remplacée par celle du dessous
side: clair chiffré clair chiffré
A B C D E F G H I J K L M
D E F G H I J K L M N O P
N O P Q R S T U V W X Y Z
Q R S T U V W X Y Z A B C
hl: 3,10 3,11 3,12
```

- Exemple avec $k = 3$ : C (2) devient $2 + 3 = 5$, soit F ; E (4) devient 7, soit H ; et R (17) devient 20, soit U. Ainsi `CESAR VAINCRA` → `FHVDU YDLQFUD`. Dans l’autre sens, `DOHDMDFWDHVW` déchiffré (on retire 3) donne `ALEAJACTAEST` (*alea jacta est*, « le sort en est jeté »). Les cases surlignées du tableau montrent le retour au début de l’alphabet : X (23) + 3 = 26 ≡ 0, soit A.
- **26 clefs** possibles (dont une inutile, $k = 0$) : un attaquant les essaie toutes en quelques minutes et garde celle qui donne un texte lisible. La **recherche exhaustive** casse complètement le système, même avec le chiffré seul.
- **ROT13** ($k = 13$) est une **involution** : chiffrer deux fois redonne le clair. En effet, chiffrer deux fois revient à décaler de $13 + 13 = 26$, et $26 \equiv 0 \pmod{26}$ : on n’a rien décalé du tout. Chiffrer et déchiffrer sont donc la même opération. C’est le seul décalage non nul qui ait cette propriété : il faut $2k \equiv 0 \pmod{26}$, c’est-à-dire $2k$ multiple de 26, donc $k = 13$.

```text
// pseudo-code avec ORD (code ASCII) et CHR (sa réciproque), lettres majuscules
pour chaque lettre c du message :
    x ← ORD(c) - ORD('A')                      // rang de la lettre, entre 0 et 25
    chiffre ← chiffre + CHR( (x + k) mod 26 + ORD('A') )
```

> [!warn] Oublier le modulo
> Écrire `CHR(ORD(c) + k)` sans se ramener à 0..25 : pour X et $k = 3$, on obtient le caractère de code 91, `[`, et non A.

## Le chiffrement affine

**Idée** : au lieu d’ajouter seulement une constante, on **multiplie** aussi. La clef est un couple $k = (k_1, k_2)$ :

$$
e_k(x) = k_1 + k_2\, x \bmod 26 \qquad d_k(y) = (y - k_1)\,k_2^{-1} \bmod 26
$$

**D’où vient la formule de déchiffrement ?** On part de $y = k_1 + k_2 x$ et on isole $x$ : $y - k_1 = k_2 x$, puis on « divise » par $k_2$. Modulo 26, diviser par $k_2$ veut dire **multiplier par son inverse** $k_2^{-1}$, le nombre tel que $k_2 \times k_2^{-1} \equiv 1 \pmod{26}$.

**Pourquoi $k_2$ doit être inversible modulo 26** : sinon deux lettres différentes peuvent donner le même chiffré, et Bob ne pourrait plus déchiffrer. Exemple avec $k_2 = 2$ : A (0) → 0 et N (13) → $26 \equiv 0$ : A et N sont chiffrés pareil.

Un nombre $a$ est inversible modulo 26 si et seulement s’il est **premier avec 26** (pas de diviseur commun autre que 1). Comme $26 = 2 \times 13$, ce sont les nombres **impairs** et **non multiples de 13** :

$$
(\mathbb{Z}/26\mathbb{Z})^\times = \{1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\}
$$

| $a$ | 1 | 3 | 5 | 7 | 9 | 11 | 15 | 17 | 19 | 21 | 23 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $a^{-1}$ | 1 | 9 | 21 | 15 | 3 | 19 | 7 | 23 | 11 | 5 | 17 | 25 |

(Vérification : $3 \times 9 = 27 \equiv 1$, $5 \times 21 = 105 = 4 \times 26 + 1 \equiv 1$.)

Il y a $26 \times 12 = 312$ clefs (26 choix de $k_1$, 12 choix de $k_2$) : la recherche exhaustive marche encore. Avec **deux** couples (clair, chiffré) connus, on obtient deux équations $y_1 = k_1 + k_2 x_1$ et $y_2 = k_1 + k_2 x_2$ ; en les soustrayant, $y_1 - y_2 = k_2 (x_1 - x_2)$, d’où $k_2$, puis $k_1$.

> [!ex] Clef (3, 5)
> `AFFINE` : A = 0 → $3 + 5 \times 0 = 3$ (D) ; F = 5 → $3 + 25 = 28 \equiv 2$ (C) ; I = 8 → $43 \equiv 17$ (R) ; N = 13 → $68 \equiv 16$ (Q) ; E = 4 → $23$ (X). Chiffré : `DCCRQX`.
> Déchiffrement avec $5^{-1} = 21$ : C = 2 → $(2 - 3) \times 21 = -21 \equiv 5$ = F ✓.

## La substitution quelconque

**Idée** : la clef est une **permutation** $\sigma$ de l’alphabet, c’est-à-dire un tableau qui associe à chaque lettre une autre lettre, toutes différentes (par exemple A → Q, B → W, C → E…). $e_\sigma(x) = \sigma(x)$, $d_\sigma(y) = \sigma^{-1}(y)$.

- **Nombre de clefs** : 26 choix pour l’image de A, 25 pour celle de B (une lettre est déjà prise), etc. : $26! \approx 4 \times 10^{26}$. Même 10 millions d’ordinateurs testant chacun un milliard de clefs par seconde mettraient plus de 1000 ans : la **recherche exhaustive est impossible**.
- Pourtant, une attaque à **clairs connus** casse immédiatement (chaque couple révèle une partie de $\sigma$)…
- … et l’**analyse fréquentielle** (Al-Kindi, IXe siècle) casse même avec le **chiffré seul** : chaque lettre est toujours remplacée par la même, donc les **fréquences sont conservées**, seulement attribuées à d’autres lettres.

> [!tip] Le nombre de clefs ne mesure pas la sécurité
> Un grand nombre de clefs empêche la recherche exhaustive, mais ne suffit pas : $26!$ clefs et pourtant cassé à la main par les fréquences.

### Les fréquences du français

```svg Fréquence des lettres dans un texte français (table du TD 3) : E écrase toutes les autres
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 230" width="540"><path d="M34,200 L516,200" class="ln"/><rect x="44" y="40.16" width="26" height="159.84" class="acc"/><text x="57.0" y="218" text-anchor="middle" class="mono">E</text><text x="57.0" y="35.16" text-anchor="middle" class="small" style="font-size:10.5px">17,76</text><rect x="78" y="125.92999999999999" width="26" height="74.07000000000001" class="box2"/><text x="91.0" y="218" text-anchor="middle" class="mono">S</text><text x="91.0" y="120.92999999999999" text-anchor="middle" class="small" style="font-size:10.5px">8,23</text><rect x="112" y="130.88" width="26" height="69.12" class="box2"/><text x="125.0" y="218" text-anchor="middle" class="mono">A</text><text x="125.0" y="125.88" text-anchor="middle" class="small" style="font-size:10.5px">7,68</text><rect x="146" y="131.51" width="26" height="68.49000000000001" class="box2"/><text x="159.0" y="218" text-anchor="middle" class="mono">N</text><text x="159.0" y="126.50999999999999" text-anchor="middle" class="small" style="font-size:10.5px">7,61</text><rect x="180" y="134.3" width="26" height="65.7" class="box2"/><text x="193.0" y="218" text-anchor="middle" class="mono">T</text><text x="193.0" y="129.3" text-anchor="middle" class="small" style="font-size:10.5px">7,3</text><rect x="214" y="134.93" width="26" height="65.07000000000001" class="box2"/><text x="227.0" y="218" text-anchor="middle" class="mono">I</text><text x="227.0" y="129.93" text-anchor="middle" class="small" style="font-size:10.5px">7,23</text><rect x="248" y="138.71" width="26" height="61.29" class="box2"/><text x="261.0" y="218" text-anchor="middle" class="mono">R</text><text x="261.0" y="133.71" text-anchor="middle" class="small" style="font-size:10.5px">6,81</text><rect x="282" y="145.55" width="26" height="54.449999999999996" class="box2"/><text x="295.0" y="218" text-anchor="middle" class="mono">U</text><text x="295.0" y="140.55" text-anchor="middle" class="small" style="font-size:10.5px">6,05</text><rect x="316" y="146.99" width="26" height="53.01" class="box2"/><text x="329.0" y="218" text-anchor="middle" class="mono">L</text><text x="329.0" y="141.99" text-anchor="middle" class="small" style="font-size:10.5px">5,89</text><rect x="350" y="151.94" width="26" height="48.06" class="box2"/><text x="363.0" y="218" text-anchor="middle" class="mono">O</text><text x="363.0" y="146.94" text-anchor="middle" class="small" style="font-size:10.5px">5,34</text><rect x="384" y="167.6" width="26" height="32.4" class="box2"/><text x="397.0" y="218" text-anchor="middle" class="mono">D</text><text x="397.0" y="162.6" text-anchor="middle" class="small" style="font-size:10.5px">3,6</text><rect x="418" y="170.12" width="26" height="29.88" class="box2"/><text x="431.0" y="218" text-anchor="middle" class="mono">C</text><text x="431.0" y="165.12" text-anchor="middle" class="small" style="font-size:10.5px">3,32</text><rect x="452" y="170.84" width="26" height="29.160000000000004" class="box2"/><text x="465.0" y="218" text-anchor="middle" class="mono">P</text><text x="465.0" y="165.84" text-anchor="middle" class="small" style="font-size:10.5px">3,24</text><rect x="486" y="175.52" width="26" height="24.48" class="box2"/><text x="499.0" y="218" text-anchor="middle" class="mono">M</text><text x="499.0" y="170.52" text-anchor="middle" class="small" style="font-size:10.5px">2,72</text><text x="430" y="40" class="small">en % des lettres</text></svg>
```

> [!def] À connaître
> **E** ≈ 17 %, puis S, A, N, T, I, R, U, L, O (de 5 à 8 % chacune) ; K et W sont quasi absents. L’**espace** représente environ 17 % des caractères d’un texte qui en contient. Bigrammes fréquents : ES, LE, EN, DE, RE, NT, ON, ER ; lettres doublées : SS, EE, LL, TT, NN. Le Q est presque toujours suivi de U.

**Méthode de décryptage d’une substitution** :

1. compter les lettres du chiffré ; associer la plus fréquente à E (ou à l’espace s’il est chiffré) ;
2. repérer les **petits mots** (LE, LA, DE, ET, UN, QUE, LES) et les apostrophes (L’, D’, QU’), surtout si les espaces sont conservés ;
3. compléter les **mots longs** devinables grâce aux lettres déjà trouvées ;
4. **vérifier** chaque hypothèse ailleurs dans le texte (ne jamais remplacer une lettre parce que ça arrange un seul mot).

> [!ex] TD 3, exercice 1
> `OJQEFJGZJMXBTMNQFJPQOMXQ` (César, espace mal codé). En testant les 26 décalages, $k = 12$ donne `CXESTXUNXALPHABETXDECALE` : « C’EST UN ALPHABET DÉCALÉ », l’espace ayant été chiffré en X. Plus rapide : Q apparaît 4 fois ; si Q = E, alors $k = 16 - 4 = 12$.

## Le carré de Polybe (IIe siècle av. J.-C.)

On place 25 lettres dans une grille 5 × 5 (on supprime le W, ou on met I et J dans la même case) ; chaque lettre est remplacée par le couple (numéro de ligne, numéro de colonne).

```grid
%% Le carré de Polybe : R est en ligne 4, colonne 3, donc R → 43
head: 1 2 3 4 5
side: 1 2 3 4 5
A B C D E
F G H I J
K L M N O
P Q R S T
U V X Y Z
hl: 3,2
```

- `CARRE` → 13 11 43 43 15 ; `23 24 44 45 35 43 24 15 34 22 43 15 13` → « HISTORIEN GREC » (Polybe était justement un historien grec).
- La **clef** est la disposition des lettres dans la grille ($25!$ possibilités), par exemple remplie à partir d’un mot-clef puis du reste de l’alphabet.
- **Avantages** : l’alphabet est réduit à 5 symboles, faciles à transmettre (torches, signaux, coups frappés sur un mur). **Défauts** : le message **double de longueur**, et c’est toujours une **substitution monoalphabétique** (une lettre donne toujours le même couple) : l’analyse fréquentielle s’applique directement.

## Playfair (1854)

**Idée** : chiffrer les lettres **deux par deux** (des **bigrammes**), pour brouiller les fréquences des lettres seules. On remplit une grille 5 × 5 avec le mot-clef (sans doublons), puis le reste de l’alphabet. On découpe le clair en paires, puis :

1. deux lettres identiques dans une paire (ou une lettre seule à la fin) : on insère un **X** ;
2. les deux lettres sont sur la même **ligne** : chacune est remplacée par celle à sa **droite** (en revenant au début si besoin) ;
3. sur la même **colonne** : par celle **en dessous** (en bouclant) ;
4. sinon, elles forment les coins d’un **rectangle** : chacune est remplacée par le coin **de sa propre ligne**, dans la colonne de l’autre lettre.

> [!ex] `BIENVENUE` avec le mot-clef `PLAYFAIR` (I et J fusionnés)

```grid
%% Grille PLAYFAIR. La paire VE forme un rectangle : V → U (ligne de V, colonne de E), E → G (ligne de E, colonne de V)
P L A Y F
I R B C D
E G H K M
N O Q S T
U V W X Z
hl: 4,1 2,0
ok: 4,0 2,1
```

On découpe : BI EN VE NU E**X** (le E seul est complété par un X).
- **BI** : même ligne → lettres à droite : C, R → `CR`.
- **EN** : même colonne → lettres en dessous : N, U → `NU`.
- **VE** : rectangle → V garde sa ligne et prend la colonne de E : U ; E garde sa ligne et prend la colonne de V : G → `UG`.
- **NU** : même colonne → en dessous : U, puis on boucle en haut : P → `UP`.
- **EX** : rectangle → `KU`.

Chiffré : **`CRNUUGUPKU`**. Pour déchiffrer : même ligne → lettre à **gauche**, même colonne → lettre **au-dessus**, rectangle → inchangé (la règle est son propre inverse).

Playfair chiffre des **bigrammes** : il y a $25 \times 24 = 600$ bigrammes possibles, l’analyse des lettres seules ne suffit plus. Mais l’analyse des fréquences des **bigrammes** (ES, LE, EN…) le casse avec un texte assez long : c’est encore une substitution, sur un alphabet plus gros.

## ADFGVX (1918)

Utilisé par l’armée allemande en 1918, il combine **deux** étapes :

1. **substitution** : une grille 6 × 6 (26 lettres + 10 chiffres) dont les lignes et colonnes sont nommées A, D, F, G, V, X ; chaque caractère devient deux lettres (ligne, colonne) ;
2. **transposition** à mot-clef du résultat (on écrit en lignes sous le mot-clef, on lit les colonnes dans l’ordre alphabétique).

```mermaid
%% ADFGVX : une substitution suivie d’une transposition (surchiffrement)
flowchart LR
  M["clair<br/>a t t a q u e"] --> S["substitution<br/>(Polybe 6 × 6)<br/>a → DV …"]
  S --> T["transposition<br/>à mot-clef"]
  T --> C["chiffré"]
  classDef acc fill:#fffff6,stroke:#00000e
  class S,T acc
```

**Pourquoi combiner** : la transposition **sépare les deux moitiés** de chaque caractère (sa ligne et sa colonne se retrouvent dans deux colonnes différentes, donc loin l’une de l’autre). L’attaquant ne peut plus regrouper les symboles par deux pour faire son analyse de fréquences. C’est l’ancêtre direct des chiffrements modernes, qui enchaînent substitutions et permutations. Les lettres A, D, F, G, V, X ont été choisies parce qu’elles sont **très différentes en Morse**, ce qui limite les erreurs de transmission radio.

## Le chiffrement de Hill (polygrammique, 1929)

**Idée** : chiffrer des **blocs** de $n$ lettres d’un coup, en les mélangeant par un calcul matriciel. La clef est une matrice $K$ de taille $n \times n$, **inversible modulo 26**. Un bloc est vu comme un vecteur $M$ de $n$ nombres :

$$
C = K \cdot M \bmod 26 \qquad M = K^{-1} \cdot C \bmod 26
$$

**Rappel (produit matrice × vecteur, $n = 2$)** : $\begin{pmatrix} a & b \\ c & d \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} ax + by \\ cx + dy \end{pmatrix}$. Chaque lettre chiffrée dépend des **deux** lettres du bloc.

**Inverse d’une matrice 2 × 2** : pour $K = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$,
$$
K^{-1} = (ad - bc)^{-1} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \bmod 26
$$
Elle existe si et seulement si le **déterminant** $ad - bc$ est inversible modulo 26 (premier avec 26). On vérifie en multipliant : $\begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix} = \begin{pmatrix} ad - bc & 0 \\ 0 & ad - bc \end{pmatrix}$, d’où le facteur $(ad - bc)^{-1}$.

> [!ex] $K = \begin{pmatrix} 1 & 4 \\ 5 & 3 \end{pmatrix}$
> **Chiffrer** `JOUR`. On découpe en blocs de 2 lettres, et chaque bloc devient un vecteur de deux nombres.
> - Bloc `JO` = (9, 14). Première composante : $1 \times 9 + 4 \times 14 = 9 + 56 = 65$, et $65 = 2 \times 26 + 13$, donc $13$ = N. Seconde : $5 \times 9 + 3 \times 14 = 45 + 42 = 87 = 3 \times 26 + 9$, donc $9$ = J. Le bloc devient `NJ`.
> - Bloc `UR` = (20, 17) : $20 + 68 = 88 \equiv 10$ (K) et $100 + 51 = 151 \equiv 21$ (V). Le bloc devient `KV`.
>
> Donc `JOUR` → `NJKV`.
>
> **Inverser la clef**, en suivant la formule :
> 1. déterminant : $\det K = 1 \times 3 - 4 \times 5 = -17$, et $-17 + 26 = 9$, donc $\det K \equiv 9$ ;
> 2. inverse du déterminant : $9^{-1} = 3$, car $9 \times 3 = 27 \equiv 1$ (voir la table des inverses) ;
> 3. on échange $a$ et $d$, on change le signe de $b$ et $c$, et on multiplie par 3 : $K^{-1} = 3\begin{pmatrix} 3 & -4 \\ -5 & 1 \end{pmatrix} = \begin{pmatrix} 9 & -12 \\ -15 & 3 \end{pmatrix}$ ;
> 4. on ramène entre 0 et 25 ($-12 + 26 = 14$, $-15 + 26 = 11$) : $K^{-1} \equiv \begin{pmatrix} 9 & 14 \\ 11 & 3 \end{pmatrix}$.
>
> **Déchiffrer** `PVGT` avec $K^{-1}$ : `PV` = (15, 21) donne $9 \times 15 + 14 \times 21 = 429 \equiv 13$ (N) et $11 \times 15 + 3 \times 21 = 228 \equiv 20$ (U) ; `GT` = (6, 19) donne $54 + 266 = 320 \equiv 8$ (I) et $66 + 57 = 123 \equiv 19$ (T). Résultat : `NUIT`.

**Sécurité.** Une même lettre ne se chiffre pas toujours de la même façon : son chiffré dépend aussi de sa voisine dans le bloc. L’analyse fréquentielle des lettres seules ne marche donc pas. Mais le chiffrement est **linéaire** (ce n’est qu’un produit de matrice), ce qui le rend fragile à une attaque à **clairs connus** : si l’on connaît $n$ blocs clairs et leurs chiffrés, on les range en colonnes dans deux matrices $M$ et $C$. On a alors $C = K M$, donc $K = C\,M^{-1}$ (à condition que $M$ soit inversible modulo 26) : on retrouve la clef par un simple calcul.

> [!exam] À retenir
> - Lettres = nombres modulo 26 ; César : $x + k$, 26 clefs, recherche exhaustive.
> - Affine : $k_1 + k_2 x$, $k_2$ **inversible** (impair, non multiple de 13), $12 \times 26 = 312$ clefs ; déchiffrer = multiplier par $k_2^{-1}$.
> - Substitution quelconque : $26!$ clefs mais cassée par l’**analyse fréquentielle** (E ≈ 17 %).
> - Polybe : coordonnées, toujours monoalphabétique ; Playfair : bigrammes (ligne → droite, colonne → dessous, rectangle → coin de sa ligne) ; ADFGVX : substitution + transposition ; Hill : matrice inversible modulo 26, cassé par clairs connus.
