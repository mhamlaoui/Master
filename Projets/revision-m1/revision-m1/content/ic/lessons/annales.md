## Comment utiliser ce chapitre

Les deux sujets (décembre 2024 et décembre 2025, 1h30, calculatrice et trois feuilles A4 autorisées) reprennent les mêmes thèmes : une **transposition** à décrypter, un calcul sur le **DES** ou les **modes de chaînage**, un **Bézout** ou des **restes chinois**, un **RSA complet** et une question de **signature** ou d’**entropie**.

Pour chaque question, on donne l’énoncé, ce que l’on cherche, puis la réponse rédigée comme on l’attend sur une copie, avec tous les calculs intermédiaires. Les méthodes générales sont expliquées dans les chapitres de cours correspondants (transposition, DES, arithmétique, RSA, information). Essaie d’abord chaque question seul, puis compare.

## Examen de décembre 2024

### Exercice 1 — Transpositions

> [!enonce] Exercice 1
> 1. Voici un message chiffré : `CTFAUSRIRIUEOTEEINMQ`. On connaît le principe de chiffrement : par transposition, avec permutation des colonnes selon un mot-clef.
>    a) Quel principe général de la cryptographie la phrase précédente illustre-t-elle ? b) Peut-on utiliser l’analyse fréquentielle ? Justifier. c) Déchiffrer le message, sachant que le mot-clef est « BRAC ». d) Avec un mot-clef de longueur 4, combien y a-t-il de chiffrés possibles pour un clair donné ?
> 2. Le chiffré `ROSR2PMAE4OMT25` a été obtenu par transposition avec permutation des colonnes selon un mot-clef de longueur 3. Pouvez-vous décrypter ce message ? Réussir le cassage complet du protocole ?

**Rappel du procédé (transposition à mot-clef).** On écrit le clair **en lignes** sous le mot-clef, puis on lit les colonnes **dans l’ordre alphabétique des lettres du mot-clef**. Pour déchiffrer, on fait l’inverse : on découpe le chiffré en colonnes, on les replace sous le mot-clef, et on relit en lignes.

**1. a) Le principe.** « On connaît le principe de chiffrement » : l’attaquant connaît la méthode, seule la clef est secrète. C’est le **principe de Kerckhoffs** : la sécurité doit reposer uniquement sur le secret de la clef.

**1. b) L’analyse fréquentielle.** **Non**, elle ne permet pas de casser : une transposition ne change pas les lettres, seulement leurs positions. Les fréquences du chiffré sont donc exactement celles du clair, et ne disent rien sur la permutation des colonnes. Elles permettent seulement de **vérifier** qu’on a affaire à une transposition (fréquences « françaises », E en tête).

**1. c) Déchiffrer avec BRAC.**

*Étape 1 — L’ordre de lecture.* On classe les lettres du mot-clef par ordre alphabétique : A (3e colonne), B (1re), C (4e), R (2e). Le chiffré contient donc les colonnes **dans l’ordre A, B, C, R**.

*Étape 2 — La taille des colonnes.* 20 lettres pour 4 colonnes : chaque colonne fait $20 / 4 = 5$ lettres. On découpe : `CTFAU` (colonne A), `SRIRI` (colonne B), `UEOTE` (colonne C), `EINMQ` (colonne R).

*Étape 3 — Replacer sous le mot-clef et lire en lignes :*

```grid
%% Chaque bloc de 5 lettres retourne sous sa lettre du mot-clef ; on lit ensuite en lignes
head: B R A C
order: 2 4 1 3
S E C U
R I T E
I N F O
R M A T
I Q U E
hlcol: 2
```

(La ligne de numéros indique dans quel ordre les colonnes apparaissaient dans le chiffré.) Lecture en lignes : SECU RITE INFO RMAT IQUE, soit « **SÉCURITÉ INFORMATIQUE** ».

**1. d) Nombre de chiffrés possibles.** Un mot-clef de 4 lettres distinctes ne sert qu’à définir **un ordre de lecture** des 4 colonnes, c’est-à-dire une permutation de 4 éléments. Il y en a $4! = 4 \times 3 \times 2 \times 1 = 24$. Deux mots-clefs qui ont le même ordre alphabétique (BRAC et DSCE, par exemple) donnent le même chiffré. Il y a donc **24 chiffrés possibles** pour un clair donné.

**2. Décrypter `ROSR2PMAE4OMT25`.**

*Étape 1 — Découper.* 15 caractères et un mot-clef de longueur 3 : 3 colonnes de $15 / 3 = 5$ caractères, `ROSR2`, `PMAE4` et `OMT25`. On ne sait pas dans quel ordre elles doivent être replacées.

*Étape 2 — Recherche exhaustive.* Il n’y a que $3! = 6$ ordres possibles : on les essaie tous et on relit en lignes.

| ordre des colonnes | lecture en lignes |
|---|---|
| ROSR2, PMAE4, OMT25 | RPO OMM SAT RE2 245 |
| ROSR2, OMT25, PMAE4 | ROP OMM STA R2E 254 |
| **PMAE4, ROSR2, OMT25** | **PRO MOM AST ER2 425** |
| PMAE4, OMT25, ROSR2 | POR MMO ATS E2R 452 |
| OMT25, ROSR2, PMAE4 | ORP MOM TSA 2RE 524 |
| OMT25, PMAE4, ROSR2 | OPR MMO TAS 2ER 542 |

Une seule ligne a du sens : « **PROMO MASTER 2425** » (la promotion de Master 2024-25).

*Étape 3 — Le cassage est complet.* On a retrouvé la **permutation** : la 1re colonne du chiffré (`ROSR2`) est la 2e colonne du tableau, la 2e (`PMAE4`) est la 1re, la 3e reste la 3e. Avec cette permutation, on peut déchiffrer tous les autres messages : c’est l’équivalent de la clef. On ne connaît pas le mot-clef exact, mais n’importe quel mot de même ordre alphabétique (par exemple BAC : A est lu en premier, il est en 2e position) convient. Le protocole est donc entièrement cassé.

### Exercice 2 — Clef DES `463D8AD56B349B46`

> [!enonce] Exercice 2
> 1. On considère la clef DES (en hexadécimal) $K$ = `463D8AD56B349B46`. a) Donner l’écriture de $K$ en binaire. b) Justifier que $K$ est une clef DES valide. c) Appliquer la permutation $PC_1$ à $K$. Que remarque-t-on en séparant la chaîne obtenue en paquets de 7 bits ? d) Déterminer la sous-clef $K_1$.
> 2. Le décalage sur les bits des deux moitiés de $PC_1(K)$ est d’un cran aux étapes 1, 2, 9 et 16, de deux crans aux autres étapes. a) De combien est le décalage par rapport à $PC_1(K)$ aux étapes 1, 5 et 9 ? b) Qu’en déduit-on pour $K_1$, $K_5$ et $K_9$ ? c) Peut-on trouver un lien similaire entre trois autres des 16 sous-clefs ?

**1. a) Binaire.** Chaque chiffre hexadécimal donne 4 bits (4 = `0100`, 6 = `0110`, 3 = `0011`, D = `1101`, 8 = `1000`, A = `1010`, 5 = `0101`, B = `1011`, 9 = `1001`). On traduit chiffre par chiffre, octet par octet :

```grid
%% Les 8 octets de la clef, un par ligne ; la dernière colonne (bit 8) est le bit de parité
head: b1 b2 b3 b4 b5 b6 b7 b8
side: 46 3D 8A D5 6B 34 9B 46
0 1 0 0 0 1 1 0
0 0 1 1 1 1 0 1
1 0 0 0 1 0 1 0
1 1 0 1 0 1 0 1
0 1 1 0 1 0 1 1
0 0 1 1 0 1 0 0
1 0 0 1 1 0 1 1
0 1 0 0 0 1 1 0
hlcol: 7
```

**1. b) Validité.** Une clef DES fait 64 bits, mais seuls 56 servent : le 8e bit de chaque octet est un **bit de parité**, choisi pour que chaque octet contienne un nombre **impair** de 1. On compte les 1 de chaque octet :

| octet | 46 | 3D | 8A | D5 | 6B | 34 | 9B | 46 |
|---|---|---|---|---|---|---|---|---|
| nombre de 1 | 3 | 5 | 3 | 5 | 5 | 3 | 5 | 3 |

Tous les nombres sont impairs : la parité est correcte, **la clef est valide**.

**1. c) $PC_1(K)$.** $PC_1$ retire les 8 bits de parité et range les 56 bits restants en deux moitiés de 28 bits, $C_0$ et $D_0$. D’après la table de $PC_1$ (57, 49, 41, 33, 25, 17, 9, 1, 58, …), $C_0$ lit les **colonnes b1, b2, b3** du tableau ci-dessus **de bas en haut** (octet 8 vers octet 1), puis la moitié basse de la colonne b4 ; $D_0$ lit de même les colonnes b7, b6, b5 et le reste de b4. On obtient :

$$
C_0 = \texttt{0100110 0100110 0100110 0100110}, \qquad D_0 = \texttt{1101010 1101010 1101010 1101010}
$$

**Ce qu’on remarque :** en paquets de 7 bits, $C_0$ est formé de **4 fois le même paquet**, et $D_0$ aussi. Chaque moitié est **périodique de période 7** : la décaler de 7 crans (ou d’un multiple de 7) ne la change pas.

**1. d) La sous-clef $K_1$.** À l’étape 1, on fait tourner chaque moitié d’**un cran vers la gauche** (le premier bit passe à la fin) :

$$
C_1 = \texttt{1001100100110010011001001100}, \qquad D_1 = \texttt{1010101101010110101011010101}
$$

Puis $PC_2$ choisit 48 des 56 bits de $C_1 D_1$, dans l’ordre fixé par sa table (14, 17, 11, 24, 1, 5, …). Résultat, en paquets de 6 bits (un par boîte S) :

$$
K_1 = \texttt{001011 001000 011111 000000 011010 010110 010100 011110} = \texttt{2C87C069651E}
$$

**2. a) Décalages cumulés.** À chaque étape, on décale **la moitié de l’étape précédente**. Par rapport à $C_0 D_0$, le décalage total est donc la somme des décalages des étapes déjà faites (1 cran aux étapes 1, 2, 9, 16, 2 crans sinon) :

| étape | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| décalage de l’étape | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |
| décalage cumulé | **1** | 2 | 4 | 6 | **8** | 10 | 12 | 14 | **15** | 17 | 19 | 21 | 23 | 25 | 27 | 28 |
| cumulé mod 7 | 1 | 2 | 4 | 6 | 1 | 3 | 5 | 0 | 1 | 3 | 5 | 0 | 2 | 4 | 6 | 0 |

Aux étapes 1, 5 et 9, le décalage cumulé vaut **1, 8 et 15** (étape 5 : $1 + 1 + 2 + 2 + 2 = 8$ ; étape 9 : $8 + 2 + 2 + 2 + 1 = 15$).

**2. b) $K_1 = K_5 = K_9$.** $1$, $8$ et $15$ ont le même reste modulo 7 ($8 = 7 + 1$, $15 = 14 + 1$). Comme les moitiés sont 7-périodiques, décaler de 8 ou de 15 crans revient à décaler de 1 cran : $C_1 = C_5 = C_9$ et $D_1 = D_5 = D_9$. Les sous-clefs sont obtenues en appliquant la même $PC_2$ à la même chaîne, donc $K_1 = K_5 = K_9$.

**2. c) D’autres liens.** Il suffit de chercher, dans la dernière ligne du tableau, les étapes qui ont le même reste modulo 7. Le reste 0 apparaît trois fois, aux étapes 8, 12 et 16 (décalages 14, 21 et 28) : **$K_8 = K_{12} = K_{16}$** (et même égales aux moitiés de départ, non décalées). On trouve aussi des paires : $K_2 = K_{13}$, $K_3 = K_{14}$, $K_4 = K_{15}$, $K_6 = K_{10}$, $K_7 = K_{11}$.

> [!warn] Pourquoi c’est grave
> Cette clef ne produit que **7 sous-clefs différentes** au lieu de 16. Ce n’est pas une « clef faible » au sens strict du DES (où les 16 sous-clefs sont identiques), mais sa structure périodique réduit la diversité des tours, ce qui facilite certaines attaques. Une bonne clef doit être tirée au hasard.

### Exercice 3 — Bézout et changements de clefs

> [!enonce] Exercice 3
> Alice change sa clef RSA tous les 25 jours, Bob tous les 31 jours. a) Déterminer une relation de Bézout entre 25 et 31, en détaillant l’algorithme utilisé. b) Sachant qu’Alice change sa clef aujourd’hui et que Bob a changé la sienne il y a trois jours, déterminer dans combien de jours ils changeront leur clef le même jour.

**a) Relation de Bézout.** On cherche des entiers $u, v$ tels que $25u + 31v = 1$ (possible car $\text{pgcd}(25, 31) = 1$). On utilise l’**algorithme d’Euclide étendu**.

*Descente (Euclide) :* on divise le plus grand par le plus petit, puis le diviseur par le reste, jusqu’à obtenir le reste 1 :

$$
31 = 1 \times 25 + 6, \qquad 25 = 4 \times 6 + 1
$$

*Remontée :* on exprime 1 à partir de la dernière ligne, puis on remplace le reste 6 grâce à la première ligne ($6 = 31 - 25$) :

$$
1 = 25 - 4 \times 6 = 25 - 4 \times (31 - 25) = 5 \times 25 - 4 \times 31
$$

*Vérification :* $5 \times 25 - 4 \times 31 = 125 - 124 = 1$ ✓.

**b) Le premier jour commun.** On compte les jours à partir d’aujourd’hui (jour 0).

- Alice change aux jours $0, 25, 50, \dots$ : les jours $x$ avec $x \equiv 0 \pmod{25}$.
- Bob a changé au jour $-3$, puis change aux jours $28, 59, 90, \dots$ : les jours $x$ avec $x \equiv -3 \equiv 28 \pmod{31}$.

On cherche le plus petit $x > 0$ vérifiant les deux conditions. On écrit $x = 25k$ (condition d’Alice) et on reporte dans celle de Bob :

$$
25k \equiv 28 \pmod{31}
$$

Pour isoler $k$, il faut l’**inverse de 25 modulo 31**. La relation de a) le donne : $5 \times 25 - 4 \times 31 = 1$, donc $5 \times 25 \equiv 1 \pmod{31}$, c’est-à-dire $25^{-1} \equiv 5$. On multiplie les deux côtés par 5 :

$$
k \equiv 5 \times 28 = 140 \pmod{31}, \qquad 140 = 4 \times 31 + 16, \qquad \text{donc } k \equiv 16
$$

Le plus petit $k$ positif est 16, d’où $x = 25 \times 16 = 400$.

*Vérification :* $400 = 16 \times 25$ ✓ (jour d’Alice) et $400 = 12 \times 31 + 28$ ✓ (jour de Bob). Ils changeront de clef le même jour **dans 400 jours**, puis tous les $25 \times 31 = 775$ jours (théorème des restes chinois : la solution est unique modulo 775).

### Exercice 4 — RSA avec $(n, e) = (95, 25)$

> [!enonce] Exercice 4
> La clef publique RSA de Bob est $(n, e) = (95, 25)$. Alice envoie un message $m$ entier entre 0 et 94. a) Quel message $c$ Alice envoie-t-elle ? b) Calculer $\varphi(n)$. c) Déterminer la clef secrète $d$ de Bob. d) Comment Bob déchiffre-t-il $c$ ? e) Vérifier que $25^2 \equiv d \pmod{\varphi(n)}$. f) Qu’en déduit-on pour $25^3 \bmod \varphi(n)$ ?

**a) Le chiffré.** Alice utilise la clef **publique** de Bob : $c = m^{25} \bmod 95$.

**b) $\varphi(n)$.** On factorise : $95 = 5 \times 19$, deux nombres premiers. Pour $n = pq$, $\varphi(n) = (p - 1)(q - 1)$ :

$$
\varphi(95) = 4 \times 18 = 72
$$

**c) La clef secrète.** $d$ est l’inverse de $e$ modulo $\varphi(n)$ : on cherche $d$ avec $25d \equiv 1 \pmod{72}$. Euclide étendu entre 72 et 25 :

$$
72 = 2 \times 25 + 22, \qquad 25 = 1 \times 22 + 3, \qquad 22 = 7 \times 3 + 1
$$

On remonte en remplaçant successivement $3 = 25 - 22$, puis $22 = 72 - 2 \times 25$ :

$$
1 = 22 - 7 \times 3 = 22 - 7(25 - 22) = 8 \times 22 - 7 \times 25 = 8(72 - 2 \times 25) - 7 \times 25 = 8 \times 72 - 23 \times 25
$$

Donc $-23 \times 25 \equiv 1 \pmod{72}$ : $d \equiv -23 \equiv 72 - 23 = 49$. *Vérification :* $25 \times 49 = 1225 = 17 \times 72 + 1$ ✓. La clef secrète est $d = 49$.

**d) Le déchiffrement.** Bob calcule $m = c^{49} \bmod 95$ (avec sa clef **secrète**).

**e) $25^2 \equiv d$.** $25^2 = 625$, et $625 = 8 \times 72 + 49$, donc $25^2 \equiv 49 = d \pmod{72}$ ✓.

**f) $25^3$ et ses conséquences.** On multiplie le résultat de e) par 25 :

$$
25^3 = 25^2 \times 25 \equiv 49 \times 25 = 1225 \equiv 1 \pmod{72}
$$

(le même calcul qu’à la vérification de c). On dit que $e$ est d’**ordre 3** modulo $\varphi(n)$. Conséquence : comme $e^3 \equiv 1 \pmod{\varphi(n)}$, on a $m^{e^3} \equiv m \pmod n$ (même raison que pour $m^{ed} \equiv m$). Or chiffrer le chiffré deux fois de plus donne :

$$
\big((c^{e})^{e}\big) = c^{e^2} = (m^{e})^{e^2} = m^{e^3} \equiv m \pmod{95}
$$

Donc **n’importe qui** (Charlie inclus) retrouve le clair en chiffrant deux fois le chiffré avec la clef **publique**, sans connaître $d$. C’est l’**attaque cyclique** : une clef RSA dont l’exposant $e$ a un petit ordre modulo $\varphi(n)$ est très mauvaise.

### Exercice 5 — Signature RSA

> [!enonce] Exercice 5
> Alice signe ses messages avec sa clef secrète RSA $d_A$ (module $n_A$) : pour un message $m$, elle calcule $s = m^{d_A} \bmod n_A$ et envoie $(m, s)$. a) Comment Bob vérifie-t-il que le message provient bien d’Alice ? b) Charlie se donne un entier $\sigma < n_A$. Avec la clef publique $(n_A, e_A)$ d’Alice, comment obtenir un message $\mu$ (sans aucun sens) dont $\sigma$ est la signature par Alice ? c) Alice ajoute une fonction de hachage à son protocole. Comment doit-elle s’y prendre, et quelle propriété de cette fonction empêche ce genre d’attaque ?

**a) Vérification.** Bob utilise la clef **publique** d’Alice : il calcule $s^{e_A} \bmod n_A$ et vérifie qu’il retrouve $m$. Cela marche car $s^{e_A} = m^{d_A e_A} \equiv m$ ; seule Alice, qui connaît $d_A$, a pu fabriquer un tel $s$.

**b) La falsification de Charlie.** Charlie fait le calcul de vérification **à l’envers** : il part de la signature et fabrique le message qui va avec. Il choisit $\sigma$ et calcule

$$
\mu = \sigma^{e_A} \bmod n_A
$$

Le couple $(\mu, \sigma)$ passe la vérification de Bob, puisque $\sigma^{e_A} \equiv \mu$. Charlie ne choisit pas le message (il obtient un nombre sans signification), mais il a bien produit une signature valide d’Alice sans connaître $d_A$ : c’est une **falsification existentielle**.

**c) Avec une fonction de hachage.** Alice signe l’**empreinte** du message au lieu du message : $s = h(m)^{d_A} \bmod n_A$, et envoie $(m, s)$. Bob calcule $h(m)$ et vérifie $s^{e_A} \equiv h(m) \pmod{n_A}$.

Charlie peut toujours calculer $y = \sigma^{e_A} \bmod n_A$, mais ce $y$ doit maintenant être l’empreinte d’un message : il lui faudrait trouver $\mu$ tel que $h(\mu) = y$. Si $h$ est **résistante à la préimage** (à sens unique : impossible en pratique de trouver un antécédent d’une empreinte donnée), l’attaque échoue.

## Examen de décembre 2025

### Exercice 1 — Transposition rectangulaire

> [!enonce] Exercice 1
> Voici un message chiffré : `CNETVNETNLACSBTECEOIOSAS`. On connaît le principe de chiffrement : une transposition rectangulaire. a) Quel principe général de la cryptographie la phrase précédente illustre-t-elle ? b) Peut-on utiliser l’analyse fréquentielle ? Justifier. c) Décrypter le message (tout début de cryptanalyse bien expliqué sera pris en compte).

**a)** Principe de **Kerckhoffs** (on connaît le procédé, pas la clef).

**b)** Non, pour la même raison qu’en 2024 : une transposition conserve les lettres, donc les fréquences. Elle ne renseigne pas sur la taille du tableau.

**c) Décrypter.**

*Le procédé.* Le clair a été écrit **en lignes** dans un tableau de $k$ lignes, puis lu **en colonnes**. La clef est la taille du tableau.

*Étape 1 — Les tailles possibles.* Le chiffré a 24 lettres. Si le tableau est plein, son nombre de lignes $k$ divise 24 : $k \in \{2, 3, 4, 6, 8, 12\}$. Il y a donc très peu de clefs : recherche exhaustive.

*Étape 2 — Essayer chaque $k$.* On coupe le chiffré en colonnes de $k$ lettres, on les place côte à côte, et on relit en lignes :

| $k$ (lignes) | colonnes | lecture en lignes |
|---|---|---|
| 2 | CN ET VN ET … | CEVENASTCOOANTNTLCBEEISS |
| 3 | CNE TVN ETN LAC … | CTELSEOSNVTABCIAENNCTEOS |
| 4 | CNET VNET NLAC SBTE … | CVNSCONNLBESEEATOATTCEIS |
| **6** | **CNETVN ETNLAC SBTECE OIOSAS** | **CESONTBIENTOTLESVACANCES** |
| 8 | CNETVNET NLACSBTE CEOIOSAS | CNCNLEEAOTCIVSONBSETATES |
| 12 | CNETVNETNLAC SBTECEOIOSAS | CSNBETTEVCNEEOTINOLSAACS |

*Étape 3 — Le tableau qui marche ($k = 6$) :*

```grid
%% Le chiffré coupé en 4 colonnes de 6 lettres ; la lecture en lignes donne le clair
head: col_1 col_2 col_3 col_4
C E S O
N T B I
E N T O
T L E S
V A C A
N C E S
```

Lecture en lignes : CESO NTBI ENTO TLES VACA NCES, soit « **CE SONT BIENTÔT LES VACANCES** ».

*Un bon début de cryptanalyse,* si l’on manque de temps : le chiffré commence par C, et la lettre qui suit C dans le clair est la première de la 2e colonne. On cherche donc la taille $k$ pour laquelle la $(k+1)$-e lettre forme un bigramme probable avec C : pour $k = 6$, c’est E (« CE »), et la suite S, O confirme (« CESO… »). On peut aussi chercher un mot probable (VACANCES) dont les lettres doivent se retrouver espacées régulièrement dans le chiffré.

### Exercice 2 — Entropie de deux numérations

> [!enonce] Exercice 2
> On tire un entier $n$ entre 0 et 999 au hasard (équiprobabilité) ; $n = 100c + 10d + u$ (centaines, dizaines, unités).
>
> 1. Écriture positionnelle en base 10 ($c$ n’apparaît que s’il est non nul, $d$ que si $c$ ou $d$ est non nul). $N$ = nombre de chiffres de l’écriture de $n$. a) Valeurs et loi de $N$. b) Espérance de $N$.
> 2. $Z$ = un chiffre choisi au hasard dans l’écriture de $n$ ; on admet que $Z$ est uniforme sur 0…9. a) Entropie de $Z$. b) En déduire le nombre moyen de bits pour écrire $n$.
> 3. Numération romaine (I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, pas de symbole pour 0 ; 1 à 9 s’écrivent I, II, III, IV, V, VI, VII, VIII, IX, et de même pour les dizaines avec X, L et les centaines avec C, D). $I, V, X, L, C, D$ comptent les utilisations de chaque symbole. a) Loi de $V$, montrer $E(V) = 0{,}6$. b) Loi de $I$, montrer $E(I) = 1{,}4$. c) $Y$ = nombre de symboles pour écrire $n$ : espérance de $Y$.
> 4. $S$ = un symbole choisi au hasard dans l’écriture romaine, avec $P(S = \text{I}) = P(\text{X}) = P(\text{C}) = 7/30$ et $P(S = \text{V}) = P(\text{L}) = P(\text{D}) = 1/10$. a) Entropie de $S$. b) Nombre moyen de bits pour écrire $n$ en chiffres romains.

**1. a) La loi de $N$.** Il y a 1000 entiers équiprobables. On compte combien s’écrivent avec 1, 2 ou 3 chiffres :

- 1 chiffre : 0 à 9, soit **10** nombres ;
- 2 chiffres : 10 à 99, soit **90** nombres ;
- 3 chiffres : 100 à 999, soit **900** nombres.

$$
P(N = 1) = \frac{10}{1000} = 0{,}01, \qquad P(N = 2) = \frac{90}{1000} = 0{,}09, \qquad P(N = 3) = \frac{900}{1000} = 0{,}9
$$

**1. b) L’espérance.** $E(N) = \sum k\,P(N = k)$ :

$$
E(N) = 1 \times 0{,}01 + 2 \times 0{,}09 + 3 \times 0{,}9 = 0{,}01 + 0{,}18 + 2{,}7 = 2{,}89 \text{ chiffres}
$$

**2. a) Entropie de $Z$.** Loi uniforme sur 10 chiffres : $H(Z) = \log_2 10 \approx 3{,}32$ bits.

**2. b) Bits par nombre.** Chaque chiffre coûte en moyenne $H(Z)$ bits, et il y a en moyenne $E(N)$ chiffres :

$$
E(N) \times H(Z) \approx 2{,}89 \times 3{,}32 \approx 9{,}6 \text{ bits}
$$

C’est proche du minimum théorique : 1000 valeurs équiprobables ont une entropie de $\log_2 1000 \approx 9{,}97$ bits. (On passe légèrement en dessous car l’écriture sans zéros initiaux est de longueur variable, et le modèle « $Z$ uniforme » est une approximation.)

**3. Numération romaine.** Chaque position (unités, dizaines, centaines) s’écrit de la même façon, avec un chiffre uniforme de 0 à 9 et deux symboles : celui de type « un » (I, X ou C) et celui de type « cinq » (V, L ou D). Voici les unités, avec le nombre de chaque symbole :

```grid
%% Écriture romaine des unités 0 à 9 : nombre de I, de V et de symboles au total
head: chiffre écriture nb_de_I nb_de_V total
0 · 0 0 0
1 I 1 0 1
2 II 2 0 2
3 III 3 0 3
4 IV 1 1 2
5 V 0 1 1
6 VI 1 1 2
7 VII 2 1 3
8 VIII 3 1 4
9 IX 1 (X) 2
```

*a) Loi de $V$ et $E(V)$.* Le symbole V n’apparaît que dans l’écriture des **unités**, et au plus une fois. On lit la colonne « nb de V » du tableau :

- $V = 0$ pour les chiffres 0, 1, 2, 3 et 9 (« rien », I, II, III, IX) : 5 cas sur 10 ;
- $V = 1$ pour les chiffres 4, 5, 6, 7 et 8 (IV, V, VI, VII, VIII) : 5 cas sur 10.

Donc $P(V = 0) = P(V = 1) = 5/10 = 0{,}5$ et

$$
E(V) = 0 	imes 0{,}5 + 1 	imes 0{,}5 = 0{,}5
$$

> [!warn] Erreur dans l’énoncé
> L’énoncé demande de montrer $E(V) = 0{,}6$ : c’est **faux**, la bonne valeur est $0{,}5$. Le corrigé de l’enseignant le signale explicitement (« il y a une erreur dans l’énoncé »). À l’examen, on donne la valeur juste en expliquant le calcul, puis on utilise les valeurs fournies par l’énoncé pour les questions suivantes, comme le fait le corrigé.

*b) Loi de $I$ et $E(I)$.* On lit la colonne « nb de I » : la valeur 0 pour les chiffres 0 et 5 (2 cas), 1 pour 1, 4, 6, 9 (4 cas), 2 pour 2 et 7 (2 cas), 3 pour 3 et 8 (2 cas) :

$$
E(I) = 0 \times \frac{2}{10} + 1 \times \frac{4}{10} + 2 \times \frac{2}{10} + 3 \times \frac{2}{10} = \frac{0 + 4 + 4 + 6}{10} = 1{,}4
$$

*c) Espérance de $Y$.* Le nombre total de symboles est la somme des six compteurs, et l’espérance d’une somme est la somme des espérances. Le corrigé utilise **les résultats de l’énoncé** ($E(I) = E(X) = E(C) = 1{,}4$ et $E(V) = E(L) = E(D) = 0{,}6$) :

$$
E(Y) = E(I) + E(V) + E(X) + E(L) + E(C) + E(D) = 3 	imes (1{,}4 + 0{,}6) = 6 	ext{ symboles}
$$

Ce total de 6 est d’ailleurs juste malgré l’erreur sur $E(V)$ : la colonne « total » du tableau fait $0 + 1 + 2 + 3 + 2 + 1 + 2 + 3 + 4 + 2 = 20$ symboles pour 10 chiffres, soit 2 par position, et il y a 3 positions. (Le dixième « manquant » de $E(V)$ est le second symbole de IX, qui est un X, compté dans la position suivante.)

> [!warn] Une autre approximation de l’énoncé
> L’énoncé ne prévoit pas de symbole M (1000). Or les nombres de 900 à 999 s’écrivent avec **CM** (900 = 1000 − 100) : le M apparaît dans leur écriture. Le corrigé le fait remarquer, mais garde le modèle de l’énoncé (six symboles I, V, X, L, C, D) pour la suite.

**4. a) Entropie de $S$.** Les trois symboles de type « un » ont chacun la probabilité $1{,}4 / 6 = 7/30$, les trois de type « cinq » la probabilité $0{,}6 / 6 = 1/10$ :

$$
H(S) = 3 \times \frac{7}{30}\log_2\frac{30}{7} + 3 \times \frac{1}{10}\log_2 10 \approx 3 \times 0{,}2333 \times 2{,}100 + 3 \times 0{,}1 \times 3{,}322 \approx 1{,}470 + 0{,}997 = 2{,}47 \text{ bits}
$$

**4. b) Bits par nombre.** En moyenne $E(Y) = 6$ symboles de $H(S)$ bits chacun :

$$
6 \times 2{,}47 \approx 14{,}8 \text{ bits}
$$

**Conclusion.** Il faut environ 14,8 bits en romain contre 9,6 en écriture positionnelle : la numération romaine est beaucoup moins efficace (plus de symboles, chacun portant moins d’information).

### Exercice 3 — ECB ou CBC ?

> [!enonce] Exercice 3
> Une image est encodée en brut, 4 octets par pixel (rouge, vert, bleu, transparence). Le code obtenu (tous les octets à la suite) est chiffré par DES avec deux modes de chaînage différents, ce qui donne deux images. Laquelle a été obtenue en mode ECB ? Argumenter.

**Étape 1 — Combien de pixels par bloc ?** Le DES chiffre des blocs de 64 bits = 8 octets. Un pixel fait 4 octets, donc **un bloc = 2 pixels**.

**Étape 2 — Ce que fait ECB.** En mode ECB (*Electronic Code Book*), chaque bloc est chiffré **indépendamment**, avec la même clef : deux blocs clairs identiques donnent deux blocs chiffrés identiques.

**Étape 3 — Conséquence sur l’image.** Dans une zone de couleur uniforme (le fond, une surface de même couleur), tous les pixels sont identiques, donc tous les blocs de 2 pixels aussi. En ECB, ils donnent tous le **même bloc chiffré** : la zone reste uniforme (d’une autre couleur), et les **contours** des formes restent visibles. En mode chaîné (CBC), chaque bloc est combiné par XOR avec le chiffré du bloc précédent avant d’être chiffré : deux blocs clairs identiques donnent des chiffrés différents, et l’image ressemble à un **bruit uniforme**.

**Réponse.** L’image chiffrée dans laquelle on devine encore la silhouette de l’image d’origine a été obtenue en **ECB** ; celle qui ressemble à de la neige uniforme a été obtenue avec le mode chaîné.

### Exercice 4 — RSA modulo 3737

> [!enonce] Exercice 4
> Alice chiffre un message $m$ avec la clef publique $(n, e)$ de Bob, $n = pq$.
>
> 1. Rappeler les propriétés essentielles que doivent satisfaire $p$, $q$, $e$.
> 2. $n = 3737 = 37 \times 101$, $e = 17$, le chiffré est $c = 1009$. a) Décomposer $\varphi(3737)$ en produit de puissances de nombres premiers. Le choix de $e$ est-il correct ? b) Retrouver la clef secrète $d$. c) Comment Bob déchiffre-t-il $c$ ? (on ne demande pas de terminer le calcul)
> 3. Comment Bob signe-t-il un message $x$ entre 0 et 3736 qu’il envoie à Alice ?

**1. Les propriétés.**

- $p$ et $q$ sont des nombres **premiers distincts** et **grands** (au moins 1024 bits chacun aujourd’hui, pour un module de 2048 bits), pour que la factorisation de $n$ soit impossible en pratique.
- Ils ne doivent pas être trop proches ($|p - q|$ grand), sinon la factorisation de Fermat les trouve ; $p - 1$ et $q - 1$ doivent avoir de grands facteurs premiers (contre la méthode $p - 1$ de Pollard).
- $e$ doit être **premier avec** $\varphi(n) = (p - 1)(q - 1)$ (sinon $d$ n’existe pas), avec $1 < e < \varphi(n)$, et d’**ordre grand** modulo $\varphi(n)$ (contre l’attaque cyclique vue en 2024).

**2. a) $\varphi(3737)$.** $\varphi(3737) = (37 - 1)(101 - 1) = 36 \times 100 = 3600$. On décompose : $36 = 2^2 \times 3^2$ et $100 = 2^2 \times 5^2$, donc

$$
\varphi(3737) = 2^4 \times 3^2 \times 5^2
$$

$e = 17$ est premier et n’apparaît pas dans cette décomposition, donc $\text{pgcd}(17, 3600) = 1$ : le choix de $e$ est **correct**.

**2. b) La clef secrète.** On cherche $d$ avec $17d \equiv 1 \pmod{3600}$. Euclide étendu :

$$
3600 = 211 \times 17 + 13, \qquad 17 = 1 \times 13 + 4, \qquad 13 = 3 \times 4 + 1
$$

(*Détail* : $211 \times 17 = 3587$ et $3600 - 3587 = 13$.) On remonte en remplaçant $4 = 17 - 13$ puis $13 = 3600 - 211 \times 17$ :

$$
1 = 13 - 3 \times 4 = 13 - 3(17 - 13) = 4 \times 13 - 3 \times 17 = 4(3600 - 211 \times 17) - 3 \times 17 = 4 \times 3600 - 847 \times 17
$$

Donc $d \equiv -847 \equiv 3600 - 847 = 2753 \pmod{3600}$. *Vérification :* $17 \times 2753 = 46\,801 = 13 \times 3600 + 1$ ✓. La clef secrète est $d = 2753$.

**2. c) Le déchiffrement.** Bob calcule

$$
m = 1009^{2753} \bmod 3737
$$

par **exponentiation rapide** (carrés successifs : 2753 s’écrit `101011000001` en binaire, donc 11 élévations au carré et 4 multiplications), ou plus vite en calculant séparément modulo 37 et modulo 101 puis en recombinant par les **restes chinois**. (Le calcul complet donne $m = 100$, et l’on vérifie bien $100^{17} \bmod 3737 = 1009$.)

> [!warn] Modulo $n$, pas modulo $\varphi(n)$
> Les calculs sur les **messages** ($c^d$, $x^d$, $s^e$) se font modulo $n = 3737$. On ne travaille modulo $\varphi(n) = 3600$ que sur les **exposants** (pour trouver $d$). Le corrigé manuscrit écrit « mod 3600 » à cet endroit : c’est un lapsus, il faut lire « mod 3737 » (de même, en 2024, Bob calcule $c^{49} \bmod 95$, et non mod 72).

**3. La signature.** Bob signe avec **sa clef privée** : il calcule $s = x^{2753} \bmod 3737$ et envoie $(x, s)$. Alice vérifie avec la clef **publique** de Bob que $s^{17} \bmod 3737 = x$. Pour éviter la falsification de l’exercice 5 de 2024, il vaut mieux signer l’empreinte : $s = h(x)^{2753} \bmod 3737$.

> [!exam] Les réflexes des annales
> - « On connaît le procédé » → **Kerckhoffs** ; transposition → les fréquences ne servent qu’à la reconnaître.
> - Transposition rectangulaire : essayer les diviseurs de la longueur, couper en colonnes, relire en lignes. À mot-clef : colonnes lues dans l’ordre alphabétique du mot-clef.
> - DES : parité **impaire** par octet ; décalages cumulés 1, 2, 4, 6, 8, 10, 12, 14, 15, 17, …, 28 ; une clef à moitiés périodiques répète ses sous-clefs.
> - Bézout : Euclide (descente) puis remontée, et **toujours vérifier**. Inverse modulaire = coefficient de Bézout.
> - RSA : $\varphi(n) = (p-1)(q-1)$, $d = e^{-1} \bmod \varphi(n)$, ordre de $e$ (attaque cyclique) ; signature avec la clef privée, hachage contre la falsification.
> - ECB : blocs identiques → chiffrés identiques → l’image reste visible.
