## Ce que travaille ce TD

On change de rôle : on n’est plus Alice qui chiffre, mais **Oscar l’attaquant**, qui a intercepté un chiffré et ne connaît pas la clef. Il faut **décrypter** (retrouver le clair sans la clef) un César, une substitution quelconque, un Vigenère et une transposition, avec deux armes : la **recherche exhaustive** (essayer toutes les clefs quand il y en a peu) et les **statistiques de la langue** (en français, les lettres n’apparaissent pas au hasard).

Dans tout le TD, l’attaque est « à chiffré seul » (on n’a que le message chiffré), et on applique le **principe de Kerckhoffs** : on connaît la méthode (César, Vigenère…), seule la clef est inconnue.

### Les outils dont on a besoin

**Les fréquences du français.** Dans un texte assez long, E représente environ 17 % des lettres, puis viennent S, A, N, T, I, R, U, L, O (entre 5 et 8 %) ; K et W sont quasi absents. L’espace représente environ 17 % des caractères. Les **bigrammes** (paires de lettres consécutives) les plus fréquents sont ES, LE, EN, DE, RE, NT, ON. Une substitution monoalphabétique change le **nom** des lettres mais pas leurs **fréquences** : une lettre qui apparaît 17 % du temps dans le chiffré est très probablement E (idée d’Al-Kindi, IXe siècle).

**L’indice de coïncidence $I_c$.** On tire au hasard deux lettres d’un texte, à deux positions différentes. $I_c$ est la **probabilité qu’elles soient identiques**. Si le texte a $n$ lettres et que la lettre $i$ apparaît $n_i$ fois :

$$
I_c = \frac{\sum_{i = A}^{Z} n_i (n_i - 1)}{n(n - 1)} \approx \sum_{i = A}^{Z} f_i^2 \qquad (f_i = n_i / n \text{, la fréquence de } i)
$$

*Pourquoi $\sum f_i^2$ ?* La probabilité de tirer deux fois A est $f_A \times f_A$, deux fois B est $f_B^2$, etc. ; on additionne sur toutes les lettres.

- Texte aléatoire (toutes les lettres à $1/26$) : $I_c = 26 \times (1/26)^2 = 1/26 \approx 0{,}038$.
- Texte français : $I_c \approx 0{,}074$ à $0{,}08$ selon la table de fréquences.

Une substitution monoalphabétique **ne change pas** $I_c$ (elle permute juste les $n_i$). Un chiffre polyalphabétique (Vigenère) mélange les fréquences et fait **baisser** $I_c$ vers 0,038. C’est donc un test : « $I_c$ élevé » veut dire « un seul alphabet ».

**L’indice de coïncidence mutuelle (ICM).** On tire une lettre dans un texte $x$ et une lettre dans un texte $y$ ; l’ICM est la probabilité qu’elles soient identiques :

$$
I_c(x, y) = \frac{\sum_i n_i\,n'_i}{n\,n'} = \sum_i f_i\,f'_i
$$

Si $x$ et $y$ sont deux textes français écrits **avec le même alphabet** (même décalage), on retrouve environ 0,075. S’ils sont décalés l’un par rapport à l’autre, l’ICM tombe vers 0,03–0,04. On s’en sert pour **mesurer un décalage**.

## Exercice 1 — César avec un espace mal codé

> [!enonce] Exercice 1
> Décrypter « OJQEFJGZJMXBTMNQFJPQOMXQ » (méthode de César avec une autre clé ; l’espace est mal codé).

**L’idée.** César n’a que 26 clefs : on les essaie **toutes** (recherche exhaustive) et on cherche la ligne qui ressemble à du français. Pour chaque décalage $d$, on retire $d$ à chaque lettre (modulo 26) :

| $d$ | texte obtenu |
|---|---|
| 1 | NIPDEIFYILWASLMPEIOPNLWP |
| 2 | MHOCDHEXHKVZRKLODHNOMKVO |
| 3 | LGNBCGDWGJUYQJKNCGMNLJUN |
| … | … |
| 11 | DYFTUYVOYBMQIBCFUYEFDBMF |
| **12** | **CXESTXUNXALPHABETXDECALE** |
| 13 | BWDRSWTMWZKOGZADSWCDBZKD |

**La réponse.** Avec $d = 12$ on lit C X EST X UN X ALPHABET X DECALE : la lettre X tient la place de l’espace (c’est l’« espace mal codé »). Message : « **C’EST UN ALPHABET DÉCALÉ** », clef $d = 12$ (A est chiffré en M).

**Le raccourci par les fréquences.** Dans le chiffré, J revient 4 fois et Q 4 fois. Si l’on suppose que Q (rang 16) est le chiffré de E (rang 4), on obtient $d = 16 - 4 = 12$ du premier coup. Mais sur un texte aussi court, les statistiques sont fragiles : la recherche exhaustive reste la méthode sûre.

## Exercice 2 — Substitution monoalphabétique

> [!enonce] Exercice 2
> Décrypter un texte (environ 270 caractères) chiffré par substitution monoalphabétique, espaces et ponctuation non chiffrés, à l’aide de la table de fréquences fournie (espace 13,5 %, L 12,4 %, A 8,6 %, F et S 7,9 %, W 6,4 %, D 5,6 %, K 5,2 %…) :
>
> FSCALS WLOFCKLTW OL VAUULSATV WLBTL O’ASBLDKANFKAZSD DZCAFULD LK LCZSZVAJTLD VARFLU GUZVRBADK LDK CZSKFCKL PFW ILSWAR BFSNLW PFKWAFWCIL O’TS PTADDFSK NWZTPL ASOTDKWALU YFVAUAFU PZTW WLUFSCLW TSL LSJTLKL FGFSOZSSLL OLPTAD 40 FSD DTW UF OADPFWAKAZS OL DF SALCL IFWWALK.

Ici, il y a $26!$ clefs : la recherche exhaustive est impossible. On procède comme un détective, en partant des indices les plus sûrs et en **vérifiant chaque hypothèse** sur le reste du texte.

**Étape 1 — La lettre la plus fréquente.** L (12,4 %) est de loin la plus fréquente : on pose **L = E** et on remplace partout.

**Étape 2 — Les petits mots.** Les espaces sont conservés, c’est un énorme cadeau : on voit les mots courts.

- **OL** = « ?E » : très probablement DE (un des bigrammes les plus fréquents), donc **O = D**. Confirmé par O’ASB… = « D’… » et O’TS = « D’?? ».
- **LK** = « E? » : ET, donc **K = T**.
- **LDK** = « E?T » : EST, donc **D = S**.
- **O’TS** = « D’?? » : D’UN, donc **T = U** et **S = N**.
- **FSD** = « ?NS » après « 40 » : ANS (« depuis 40 ans »), donc **F = A** ; puis **UF** = « ?A » = LA, donc **U = L**.
- **DTW** = « SU? » après « 40 ANS » : SUR, donc **W = R**.

> [!warn] Vérifier chaque hypothèse ailleurs
> On ne remplace jamais une lettre « parce que ça arrange » un seul mot. Par exemple, W = R doit rendre WLBTL plausible : on obtient « RE?UE », qui ressemble à REVUE. L’hypothèse tient.

**Étape 3 — Les mots longs qui apparaissent.** Avec E, D, T, S, U, N, A, L, R, le texte devient (les points sont les lettres encore inconnues) : « AN..EN REDA.TEUR DE ..LLEN.U. RE.UE D’.N.EST..AT..NS … DEPU.S 40 ANS SUR LA D.SPAR.T..N DE SA N.E.E … ». On devine alors les mots longs :

- OADPFWAKAZS = « D?SPAR?T?ON » : DISPARITION, donc A = I, P = P, Z = O ;
- FSCALS = « AN?IEN » : ANCIEN, donc C = C ;
- VAUULSATV = « ?ILLENIU? » : MILLENIUM, donc V = M ;
- WLBTL = REVUE, donc B = V ; O’ASBLDKANFKAZSD = D’INVESTIGATIONS, donc N = G ;
- LCZSZVAJTLD = « ECONOMI?UES », donc J = Q ;
- SALCL IFWWALK = « NIECE ?ARRIET », donc I = H ; GUZVRBADK = « ?LOM?VIST », donc G = B et R = K ; YFVAUAFU = « ?AMILIAL », donc Y = F.

**La réponse.**

> ANCIEN RÉDACTEUR DE MILLENIUM, REVUE D’INVESTIGATIONS SOCIALES ET ÉCONOMIQUES, MIKAEL BLOMKVIST EST CONTACTÉ PAR HENRIK VANGER, PATRIARCHE D’UN PUISSANT GROUPE INDUSTRIEL FAMILIAL, POUR RELANCER UNE ENQUÊTE ABANDONNÉE DEPUIS 40 ANS SUR LA DISPARITION DE SA NIÈCE HARRIET.

(C’est le résumé de *Millénium*.) La clef retrouvée, lettre chiffrée → lettre claire :

| chiffré | L | K | O | D | F | S | U | T | W | A | Z | C | V | B | N | J | R | G | P | I | Y |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| clair | E | T | D | S | A | N | L | U | R | I | O | C | M | V | G | Q | K | B | P | H | F |

Les 5 lettres chiffrées E, H, M, Q, X n’apparaissent pas dans le texte : on ne peut pas deviner leur image, mais ce n’est pas nécessaire pour lire le message.

> [!tip] La méthode pour une substitution
> 1. Lettre la plus fréquente = E. 2. Petits mots (DE, ET, EST, LA, LE, UN, LES, D’). 3. Mots longs devinables grâce aux lettres déjà trouvées. 4. Vérifier chaque hypothèse ailleurs. Les espaces non chiffrés facilitent énormément l’attaque : c’est pourquoi on les supprime avant de chiffrer.

## Exercice 3 — Indice de coïncidence

> [!enonce] Exercice 3 (Indice de coïncidence)
> 1. Calculer l’indice de coïncidence théorique du français (répartition fournie).
> 2. Calculer celui du texte de l’exercice 2.
> 3. Calculer l’indice de coïncidence mutuelle entre un message théorique et a) le clair « il est rapide meme tres rapide », b) ce message chiffré par César. En déduire une méthode de déchiffrement automatique du décalage.

**1. $I_c$ théorique du français.** On applique $I_c \approx \sum f_i^2$ avec les fréquences de la table, converties de pourcentages en proportions (E : 17,76 % devient 0,1776) :

$$
I_c = 0{,}1776^2 + 0{,}0823^2 + 0{,}0768^2 + 0{,}0761^2 + \dots + 0{,}0007^2
$$

$$
= 0{,}03154 + 0{,}00677 + 0{,}00590 + 0{,}00579 + 0{,}00533 + 0{,}00523 + \dots \approx 0{,}0801
$$

Le E à lui seul fournit 0,0315, soit **40 %** de l’indice. Le résultat est un peu au-dessus de la valeur du cours (0,076), car cette table surestime légèrement le E ; l’ordre de grandeur est le même : environ **deux fois** l’aléatoire (0,038).

**2. $I_c$ du texte de l’exercice 2.** On ne garde que les **lettres** (on retire l’espace, l’apostrophe, le point et les chiffres) et on renormalise les fréquences pour qu’elles totalisent 100 % (les lettres représentent 84,92 % des caractères) :

$$
I_c \approx \frac{\sum_{\text{lettres}} f_i^2}{\left(\sum_{\text{lettres}} f_i\right)^2} = \frac{12{,}360^2 + 8{,}614^2 + 7{,}865^2 + \dots}{84{,}92^2} \approx 0{,}076
$$

(Avec les comptes exacts, $n = 226$ lettres et la formule $\sum n_i(n_i - 1) / n(n-1)$, on trouve 0,072.) C’est la valeur d’un texte français : cela **confirme** que le chiffrement est monoalphabétique. Sans l’énoncé, on l’aurait déduit de ce calcul.

> [!warn] Garder l’espace dans le calcul
> Avec l’espace (13,5 % à lui seul), on trouve $\sum f_i^2 \approx 0{,}073$, mais ce n’est plus comparable à la valeur théorique, qui est calculée sur les lettres seules.

**3. ICM avec un message théorique.** On calcule $I_c(\text{français}, y) = \sum_i f_i\,f'_i$, où $f_i$ vient de la table du français et $f'_i$ du message $y$.

*a) Le clair « il est rapide meme tres rapide »* (25 lettres). On compte ses lettres :

| lettre | E | I | R | A | P | D | S | T | M | L |
|---|---|---|---|---|---|---|---|---|---|---|
| nombre | 6 | 3 | 3 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |

Chaque lettre contribue (nombre ÷ 25) × (fréquence française) :

$$
I_c = \frac{6 \times 0{,}1776 + 3 \times 0{,}0723 + 3 \times 0{,}0681 + 2 \times (0{,}0768 + 0{,}0324 + 0{,}0360 + 0{,}0823 + 0{,}0730 + 0{,}0272) + 0{,}0589}{25} \approx 0{,}088
$$

C’est élevé (au-dessus de 0,08) : le texte « parle français », ses lettres fréquentes sont celles du français.

*b) Le même message chiffré par César* ($d = 3$) : LO HVW UDSLGH PHPH WUHV UDSLGH. Les fréquences sont les mêmes, mais **attachées aux mauvaises lettres** (H porte maintenant la fréquence de E, alors que H est rare en français). On trouve $I_c(\text{français}, \text{chiffré}) \approx 0{,}032$, la valeur d’un texte « aléatoire ».

**La méthode automatique.** On décale le chiffré de $-d$ pour $d = 0, 1, \dots, 25$, et on calcule à chaque fois l’ICM avec le français. Le bon $d$ est celui qui donne l’ICM **maximal** :

| $d$ | 0 | 1 | 2 | **3** | 4 | 5 | … | 7 | … | 14 |
|---|---|---|---|---|---|---|---|---|---|---|
| ICM | 0,032 | 0,034 | 0,046 | **0,088** | 0,035 | 0,027 | … | 0,067 | … | 0,053 |

Le maximum est nettement en $d = 3$ : la clef est retrouvée sans lire le texte, juste en calculant.

```text
fonction CesarAutomatique(chiffre) :
    f ← fréquences des 26 lettres dans chiffre                  // f[k] = n_k / n
    meilleur_d ← 0 ; meilleur_icm ← −1
    pour d de 0 à 25 :                                           // on essaie les 26 décalages
        icm ← 0
        pour k de 0 à 25 :
            icm ← icm + FR[k] × f[(k + d) mod 26]                // la lettre k du clair devient k + d
        si icm > meilleur_icm : meilleur_icm ← icm ; meilleur_d ← d
    renvoyer meilleur_d, Cesar(chiffre, −meilleur_d)
```

(`FR` = fréquences théoriques du français.) C’est cette brique qu’on réutilise pour chacun des alphabets de Vigenère dans l’exercice suivant.

## Exercice 4 — Cryptanalyse de Vigenère

> [!enonce] Exercice 4
> Décrypter le chiffré de Vigenère suivant (158 lettres) : calculer la longueur de la clé, les décalages entre alphabets (ou de chaque alphabet), puis donner le message et la clé.
>
> VIQLPCCILMSPOZCBXQVIQCIGQPCCHCTEZVSLNWYMGSOMJVEGOR RVLGBSLNIJVICXPCEVNYXNKGGPMOEISXXYCHCFSGHHMSWCKYVM VGKMRFIPCPCCWGVPMXWQSHMEGCWILDUSSPLOJYEXNKWBKYRBIQ WYQSUSOW

**Le plan d’attaque.** (1) Trouver la longueur $t$ de la clef. (2) Découper le chiffré en $t$ sous-messages (une lettre sur $t$) : chacun a été chiffré avec la même lettre de clef, c’est donc un simple César. (3) Casser chaque César.

### Étape 1 — La longueur de la clef : le test de Kasiski

**L’idée.** Une même séquence du clair, chiffrée avec le même morceau de clef, donne la même séquence chiffrée. Cela n’arrive que si l’écart entre les deux positions est un **multiple de la longueur de la clef**. On cherche donc les séquences de 3 lettres qui se répètent dans le chiffré, et l’écart entre leurs positions :

| séquence | écarts | décomposition |
|---|---|---|
| VIQ | 18 | $2 \times 3^2$ |
| PCC | 21 et 84 | $3 \times 7$ et $2^2 \times 3 \times 7$ |
| SLN | 21 | $3 \times 7$ |
| CHC | 57 | $3 \times 19$ |
| XNK | 69 | $3 \times 23$ |

La longueur doit diviser tous ces écarts : $\text{pgcd}(18, 21, 84, 57, 69) = 3$. La clef a probablement **3 lettres** (ou un multiple : 6, 9…).

### Étape 1 bis — Confirmation par l’indice de coïncidence

Pour chaque longueur $t$ supposée, on découpe en $t$ sous-messages et on calcule leur $I_c$. Si $t$ est la bonne longueur, chaque sous-message est un César, donc son $I_c$ est proche de celui du français (environ 0,075) ; sinon, il reste proche de 0,04.

| $t$ | $I_c$ des sous-messages |
|---|---|
| 1 | 0,047 |
| 2 | 0,044 ; 0,049 |
| **3** | **0,058 ; 0,076 ; 0,084** |
| 4 | 0,044 ; 0,049 ; 0,055 ; 0,045 |
| 5 | 0,060 ; 0,044 ; 0,040 ; 0,045 ; 0,039 |
| 6 | 0,074 ; 0,083 ; 0,080 ; 0,046 ; 0,065 ; 0,102 |

Pour $t = 3$, les indices remontent vers le français ; pour 1, 2, 4, 5, ils restent proches de 0,04. Pour $t = 6$, ils sont aussi élevés : c’est normal, une clef de 3 lettres répétée deux fois est aussi une clef de 6. On prend **le plus petit $t$ qui marche** : $t = 3$.

> [!warn] Les petits échantillons fluctuent
> Avec seulement 53 lettres par sous-message, les indices varient (0,058 pour le premier). Il faut regarder la tendance sur toutes les longueurs, pas une valeur isolée.

### Étape 2 — Les décalages

On forme les trois sous-messages : $c_1$ = lettres 1, 4, 7… ; $c_2$ = lettres 2, 5, 8… ; $c_3$ = lettres 3, 6, 9…

**Décalages relatifs (par l’ICM entre sous-messages).** On décale $c_2$ de $-d$ pour tous les $d$, et on garde celui qui maximise $I_c(c_1, c_2 \text{ décalé})$ : à ce moment, $c_1$ et $c_2$ sont écrits avec le même alphabet. Même chose pour $c_3$.

| | meilleur $d$ | ICM | 2e meilleur |
|---|---|---|---|
| $c_2$ par rapport à $c_1$ | 20 | 0,071 | 13 (0,054) |
| $c_3$ par rapport à $c_1$ | 14 | 0,069 | 7 (0,050) |

Donc $k_2 = k_1 + 20$ et $k_3 = k_1 + 14$ (modulo 26) : il ne reste qu’**un** César à casser.

**Décalages absolus** (méthode de l’exercice 3 sur chaque sous-message, ou analyse de fréquences) :

- $c_1$ : la lettre la plus fréquente est V ; l’ICM avec le français est maximal pour $d = 10$ (si V est le chiffré de L : $21 - 11 = 10$), soit la lettre de clef **K** ;
- $c_2$ : la lettre la plus fréquente est I (10 fois) ; si I chiffre E : $d = 8 - 4 = 4$, soit **E** ;
- $c_3$ : la lettre la plus fréquente est C (10 fois) ; si C chiffre E : $d = 2 - 4 = -2 \equiv 24$, soit **Y**.

**Vérification de cohérence** avec les décalages relatifs : $4 - 10 = -6 \equiv 20$ ✓ et $24 - 10 = 14$ ✓. Clef : $(10, 4, 24)$ = **KEY**.

### Étape 3 — Le message

On soustrait K, E, Y, K, E, Y… à chaque lettre :

> LES BLÉS ENCORE VERTS, LES SEIGLES DÉJÀ BLONDS, ACCUEILLAIENT L’HIRONDELLE EN LEUR POT PACIFIQUE ; UN TAS DE VOIX D’OISEAUX CRIAIT VERS LES SILLONS SI DOUCEMENT QU’IL NE FAUT PAS D’AUTRES MUSIQUES.

## Exercice 5 — Transposition

> [!enonce] Exercice 5
> On sait que l’algorithme est un chiffrement par transposition.
>
> 1. Quel principe cette phrase illustre-t-elle ?
> 2. Que penser d’une analyse fréquentielle ?
> 3. Décrypter « NVPUEEOASIRNSOLESAL ».

**1. Le principe.** « On suppose qu’on connaît l’algorithme » : c’est le **principe de Kerckhoffs**. La sécurité ne doit reposer que sur le secret de la clef, pas sur celui de la méthode.

**2. L’analyse fréquentielle.** Elle est **inutile pour trouver la clef** : une transposition déplace les lettres sans les changer, donc les fréquences du chiffré sont exactement celles du clair. Elle sert seulement à **reconnaître** une transposition : un chiffré aux fréquences « françaises » ($I_c \approx 0{,}075$, E en tête) n’a pas subi de substitution. Pour casser, on utilise plutôt les bigrammes (remettre côte à côte des lettres qui forment ES, QU, NT…) et la recherche exhaustive sur la taille du tableau.

**3. Décrypter NVPUEEOASIRNSOLESAL.** Le chiffré a 19 lettres. On suppose une transposition rectangulaire (scytale) : le clair a été écrit **en lignes** dans un tableau à $k$ colonnes, puis lu **en colonnes**. On essaie $k = 2, 3, 4, \dots$ : à chaque fois, on recoupe le chiffré en colonnes, puis on relit en lignes.

| $k$ | lecture en lignes |
|---|---|
| 2 | NRVNPSUOELEEOSAASLI |
| 3 | NAOVSLPIEURSENAESLO |
| **4** | **NEREVONSPASAUSOLEIL** |
| 5 | NESSSVEIOAPORLLUANE |
| 6 | NEAROSVESNLAPOISELU |

*Détail pour $k = 4$.* $19 = 4 \times 4 + 3$ : il faut 5 lignes, dont la dernière n’a que 3 lettres. Les 3 premières colonnes ont donc 5 lettres, la dernière seulement 4. On découpe le chiffré en conséquence : NVPUE | EOASI | RNSOL | ESAL, et on place ces morceaux en colonnes :

```grid
%% Le chiffré découpé en colonnes de 5, 5, 5 et 4 lettres : on lit en lignes NERE VONS PASA USOL EIL
head: col_1 col_2 col_3 col_4
N E R E
V O N S
P A S A
U S O L
E I L ·
```

Lecture en lignes : NERE VONS PASA USOL EIL, soit « **NE RÊVONS PAS AU SOLEIL** » (tableau à 4 colonnes).

> [!warn] Colonnes de longueurs différentes
> Quand $n$ n’est pas un multiple de $k$, les $n \bmod k$ premières colonnes ont une lettre de plus. Si l’on coupe en morceaux égaux, le texte devient illisible.

## Bilan du TD 3

| Chiffrement | Ce qui le trahit | Attaque |
|---|---|---|
| César | 26 clefs seulement | recherche exhaustive, ou $\arg\max_d$ ICM avec le français |
| Substitution | $I_c$ français, fréquences seulement permutées | lettre la plus fréquente = E, petits mots, vérifications |
| Vigenère | $I_c \approx 0{,}04$ | Kasiski (pgcd des écarts) → $I_c$ des sous-messages → ICM pour chaque décalage |
| Transposition | fréquences exactement françaises | essayer les tailles de tableau, bigrammes |

> [!exam] À retenir
> - $I_c = \sum n_i(n_i - 1) / n(n - 1)$ : français ≈ 0,075–0,08, aléatoire $1/26 \approx 0{,}038$ ; inchangé par une substitution.
> - ICM $= \sum f_i f'_i$ : maximal quand les deux textes utilisent le même alphabet.
> - Vigenère : longueur par Kasiski et $I_c$, puis un César par sous-message.
> - Transposition : les fréquences ne changent pas ; essayer les nombres de colonnes, en tenant compte des colonnes plus longues.
