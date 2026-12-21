## Le principe : mélanger les positions

Il existe deux grandes façons de rendre un message illisible :

- **remplacer** chaque lettre par une autre (c’est la **substitution**, chapitre suivant) ;
- **déplacer** les lettres, sans les changer : c’est la **transposition**.

> [!def] Transposition
> Un chiffrement par transposition **change l’ordre des lettres** du message sans changer les lettres elles-mêmes. La clef décrit une **permutation des positions** : la lettre en position $n$ du clair va en position $t(n)$ du chiffré.

```svg Une transposition déplace les lettres : ce sont les mêmes lettres, dans un autre ordre
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 150" width="480">
<defs><marker id="ah-tr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<text x="10" y="40" class="small">clair</text><text x="10" y="128" class="small">chiffré</text>
<rect x="70" y="20" width="36" height="32" class="box"/><rect x="106" y="20" width="36" height="32" class="box"/><rect x="142" y="20" width="36" height="32" class="box"/><rect x="178" y="20" width="36" height="32" class="box"/><rect x="214" y="20" width="36" height="32" class="box"/><rect x="250" y="20" width="36" height="32" class="box"/>
<text x="88" y="42" text-anchor="middle" class="mono">S</text><text x="124" y="42" text-anchor="middle" class="mono">E</text><text x="160" y="42" text-anchor="middle" class="mono">C</text><text x="196" y="42" text-anchor="middle" class="mono">R</text><text x="232" y="42" text-anchor="middle" class="mono">E</text><text x="268" y="42" text-anchor="middle" class="mono">T</text>
<rect x="70" y="108" width="36" height="32" class="box2"/><rect x="106" y="108" width="36" height="32" class="box2"/><rect x="142" y="108" width="36" height="32" class="box2"/><rect x="178" y="108" width="36" height="32" class="box2"/><rect x="214" y="108" width="36" height="32" class="box2"/><rect x="250" y="108" width="36" height="32" class="box2"/>
<text x="88" y="130" text-anchor="middle" class="mono">S</text><text x="124" y="130" text-anchor="middle" class="mono">C</text><text x="160" y="130" text-anchor="middle" class="mono">E</text><text x="196" y="130" text-anchor="middle" class="mono">E</text><text x="232" y="130" text-anchor="middle" class="mono">R</text><text x="268" y="130" text-anchor="middle" class="mono">T</text>
<path d="M88,54 L88,106" class="ln" marker-end="url(#ah-tr1)"/><path d="M160,54 L126,106" class="ln" marker-end="url(#ah-tr1)"/><path d="M232,54 L162,106" class="ln" marker-end="url(#ah-tr1)"/>
<path d="M124,54 L194,106" class="ln" marker-end="url(#ah-tr1)"/><path d="M196,54 L230,106" class="ln" marker-end="url(#ah-tr1)"/><path d="M268,54 L268,106" class="ln" marker-end="url(#ah-tr1)"/>
<text x="300" y="80" class="small">positions paires d’abord,</text><text x="300" y="96" class="small">puis impaires</text>
</svg>
```

> [!warn] Transposition ≠ substitution
> Dans les deux cas intervient une permutation, mais pas sur le même ensemble : la transposition permute les **positions** des lettres du message ; la substitution permute l’**alphabet** (elle remplace A par une autre lettre partout).

**Conséquence capitale** : comme les lettres ne changent pas, les **fréquences des lettres** du chiffré sont **exactement** celles du clair. Dans un chiffré de texte français, on retrouve beaucoup de E, de S, de A… L’analyse fréquentielle **ne donne pas la clef**, mais elle permet de **reconnaître** qu’on a affaire à une transposition (et pas à une substitution, qui changerait les lettres les plus fréquentes).

## La scytale (Sparte, Ve siècle av. J.-C.)

On enroule une lanière de cuir en spirale autour d’un bâton, on écrit le message **dans le sens de la longueur** du bâton, puis on déroule : la lanière porte une suite de lettres sans aucun sens. Seul quelqu’un qui possède un bâton **de même diamètre** peut la réenrouler et relire le message.

```svg La scytale : la lanière enroulée porte le message écrit le long du bâton ; déroulée, elle ne montre qu’une suite de lettres mélangées
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 200" width="560">
<rect x="30" y="30" width="320" height="90" rx="20" class="box2"/>
<path d="M60,30 L100,120" class="ln"/><path d="M110,30 L150,120" class="ln"/><path d="M160,30 L200,120" class="ln"/><path d="M210,30 L250,120" class="ln"/><path d="M260,30 L300,120" class="ln"/><path d="M310,30 L345,110" class="ln"/>
<text x="92" y="62" text-anchor="middle" class="mono">C</text><text x="142" y="62" text-anchor="middle" class="mono">H</text><text x="192" y="62" text-anchor="middle" class="mono">I</text><text x="242" y="62" text-anchor="middle" class="mono">F</text>
<text x="100" y="98" text-anchor="middle" class="mono">F</text><text x="150" y="98" text-anchor="middle" class="mono">R</text><text x="200" y="98" text-anchor="middle" class="mono">E</text><text x="250" y="98" text-anchor="middle" class="mono">M</text>
<text x="190" y="150" text-anchor="middle" class="small">sur le bâton : on lit CHIF, FREM… le long du bâton</text>
<text x="190" y="170" text-anchor="middle" class="small">le diamètre (nombre de tours) joue le rôle de la clef</text>
<text x="380" y="60" class="small">déroulée :</text>
<text x="380" y="82" class="mono">C F E H R …</text>
<text x="380" y="104" class="small">(lecture « en colonnes »)</text>
</svg>
```

Mathématiquement, cela revient à :

1. écrire le clair **en lignes** dans un tableau à $k$ lignes et $d$ colonnes (le message a $\ell = kd$ lettres) ;
2. lire le tableau **en colonnes** pour obtenir le chiffré.

La **clef** est $k$ (le diamètre du bâton, c’est-à-dire le nombre de lignes), un **diviseur** de $\ell$. On parle aussi de **transposition rectangulaire**.

> [!ex] Transposition rectangulaire
> Clair `CHIFFREMENTS` (12 lettres), $k = 3$ lignes, donc $d = 4$ colonnes. On écrit en lignes :

```grid
%% CHIFFREMENTS écrit en lignes dans un tableau 3 × 4, puis lu en colonnes
side: q=0 q=1 q=2
order: r=0 r=1 r=2 r=3
C H I F
F R E M
E N T S
hlcol: 1
arrows: rows cols
```

On lit les colonnes l’une après l’autre, de haut en bas : `CFE` `HRN` `IET` `FMS` → chiffré **`CFEHRNIETFMS`**.

### Où va chaque lettre ? La formule

Numérotons les positions **à partir de 0**. La lettre en position $n$ du clair est dans la ligne $q$ et la colonne $r$ du tableau, où $n = dq + r$ avec $0 \le r < d$ : c’est la **division euclidienne** de $n$ par $d$ (une ligne contient $d$ lettres, donc $q$ lignes complètes la précèdent, et elle est la $r$-ième de sa ligne).

Dans le chiffré, on lit les colonnes dans l’ordre : avant la colonne $r$, il y a $r$ colonnes complètes de $k$ lettres, soit $kr$ lettres ; puis, dans sa colonne, la lettre est la $q$-ième. Donc :

> [!thm] Position d’une lettre après transposition rectangulaire
> $$
> t_k(n) = kr + q \qquad \text{avec } n = dq + r,\ 0 \le r < d
> $$
> On peut l’écrire sans $r$ : comme $r = n - dq$ et $kd = \ell$, $\ kr + q = kn - kdq + q = kn + (1 - \ell)\,q$, soit
> $$
> t_k(n) = kn + (1 - \ell)\left\lfloor \frac{n}{d} \right\rfloor
> $$
> $t_k$ est une bijection de $\{0, \dots, \ell - 1\}$ sur lui-même.

**Vérification** sur l’exemple : le `H` est en position $n = 1$, donc $q = 0$, $r = 1$ ; il arrive en position $kr + q = 3 \times 1 + 0 = 3$. Dans `CFEHRNIETFMS`, la lettre en position 3 (en comptant à partir de 0) est bien `H` ✓.

### Attaquer une transposition rectangulaire

L’espace des clefs est minuscule : seulement les diviseurs de $\ell$. Une **recherche exhaustive** donne un cassage complet en quelques essais. La sécurité reposait donc sur l’ignorance du procédé, contrairement au principe de Kerckhoffs.

**Méthode pour décrypter** un chiffré de longueur $\ell$ obtenu par lecture en colonnes :

1. lister les diviseurs $k$ de $\ell$ (les nombres de lignes possibles) ;
2. pour chaque $k$, découper le chiffré en morceaux de $k$ lettres : ce sont les **colonnes** ;
3. replacer ces morceaux côte à côte et relire **en lignes** ; s’arrêter quand le texte a un sens.

> [!ex] Annale 2025
> `CNETVNETNLACSBTECEOIOSAS` (24 lettres). On essaie les diviseurs de 24. Avec $k = 6$, les colonnes sont `CNETVN`, `ETNLAC`, `SBTECE`, `OIOSAS` :

```grid
%% Décryptage de l’annale 2025 : quatre colonnes de 6 lettres, relues en lignes
C E S O
N T B I
E N T O
T L E S
V A C A
N C E S
hlrow: 0
```

Lecture en lignes : `CESO NTBI ENTO TLES VACA NCES` → « **ce sont bientôt les vacances** ».

> [!warn] Quand la longueur n’est pas un multiple
> Si le dernier rang du tableau n’est pas plein ($\ell$ n’est pas un multiple de $d$), les colonnes n’ont pas toutes la même hauteur : les $\ell \bmod d$ **premières** colonnes ont une lettre de plus. Il faut en tenir compte en découpant le chiffré (voir le TD 3).

## La transposition à mot-clef

**L’idée** : rendre l’ordre de lecture des colonnes secret. On écrit le clair **en lignes** sous un **mot-clef** de longueur $d$ (une colonne par lettre du mot-clef), puis on lit les colonnes dans l’**ordre alphabétique** des lettres du mot-clef.

> [!ex] Annale 2024 : décrypter avec le mot-clef `BRAC`
> Chiffré `CTFAUSRIRIUEOTEEINMQ` : 20 lettres, mot-clef de 4 lettres, donc 4 colonnes de 5 lettres.
>
> L’ordre alphabétique des lettres de `BRAC` est A, B, C, R. Le chiffré a été lu dans cet ordre : ses 4 morceaux de 5 lettres sont donc, dans l’ordre, les colonnes **A**, **B**, **C**, **R** : `CTFAU`, `SRIRI`, `UEOTE`, `EINMQ`. On les replace sous le mot-clef `B R A C` :

```grid
%% Les colonnes replacées sous BRAC (les numéros donnent l’ordre de lecture)
head: B R A C
order: 2 4 1 3
S E C U
R I T E
I N F O
R M A T
I Q U E
hlcol: 2
```

Lecture en lignes : « **sécurité informatique** ». (La colonne A, surlignée, est la première du chiffré : `CTFAU`.)

- Avec un mot-clef de $d$ lettres distinctes, il y a $d!$ ordres de colonnes possibles ($d! = d \times (d-1) \times \dots \times 1$) : **24** pour $d = 4$, 720 pour $d = 6$.
- L’attaque reste une recherche exhaustive : on teste les longueurs $d$ qui divisent $\ell$, puis les $d!$ ordres, $d$ n’étant jamais très grand. On repère aussi les **bigrammes** fréquents (QU, ES, EN…) pour accoler les bonnes colonnes.

> [!ex] Annale 2024 : clef inconnue de longueur 3
> `ROSR2PMAE4OMT25` : 15 caractères et une clef de 3 lettres, donc 3 colonnes de 5 caractères. On découpe le chiffré en 3 morceaux de 5 : `ROSR2`, `PMAE4`, `OMT25`. On ne sait pas dans quel ordre les replacer : on essaie les $3! = 6$ ordres possibles et on relit chaque fois en lignes (une lettre de chaque colonne). Par exemple, avec l’ordre `ROSR2`, `PMAE4`, `OMT25`, la première ligne donne `RPO`, sans sens. Un seul ordre donne un texte lisible : colonne 1 = `PMAE4`, colonne 2 = `ROSR2`, colonne 3 = `OMT25`. Les lignes sont alors `PRO`, `MOM`, `AST`, `ER2`, `425` → « **PROMO MASTER 2425** ».
>
> **Cassage complet** : on ne connaît pas le mot-clef lui-même, mais la **permutation** (2, 1, 3) des colonnes, qui suffit à tout déchiffrer. Tout mot dont l’ordre alphabétique est celui-là (comme `BAC`) est une clef équivalente.

## La dent de scie

On prend une lettre sur deux (positions paires), puis les autres (positions impaires) :

`MASTERLIMOGES` → positions paires `M S E L M G S`, puis impaires `A T R I O E` → **`MSELMGSATRIOE`**.

C’est une transposition rectangulaire à $k = 2$ colonnes (écrire en lignes de 2, lire en colonnes). Pour un message de $m$ lettres, il existe $m!$ permutations des positions possibles ; les procédés pratiques (rectangulaire, mot-clef) n’en utilisent qu’une toute petite partie, facile à essayer.

```text
// pseudo-code : dent de scie sur une chaîne indexée à partir de 0
chiffre ← ""
pour i de 0 à m-1 par pas de 2 : chiffre ← chiffre + message[i]   // positions paires
pour i de 1 à m-1 par pas de 2 : chiffre ← chiffre + message[i]   // positions impaires
```

> [!exam] À retenir
> - Transposition = permutation des **positions** : les fréquences des lettres sont **inchangées** ; l’analyse fréquentielle ne casse pas, mais permet de **reconnaître** une transposition.
> - Rectangulaire (scytale) : écrire en lignes, lire en colonnes ; $t_k(n) = kr + q$ avec $n = dq + r$.
> - Décrypter : découper le chiffré en colonnes de $k$ lettres et relire en lignes ; tester les diviseurs de $\ell$.
> - Mot-clef : colonnes lues dans l’ordre alphabétique du mot ; $d!$ clefs, recherche exhaustive ; seule la **permutation** compte.
