## Pourquoi de l’arithmétique ?

La cryptographie à clef publique (RSA, Diffie-Hellman, El Gamal) repose entièrement sur des calculs **modulo un entier** : on additionne, multiplie et élève à des puissances, puis on ne garde que le reste d’une division. Ce chapitre rassemble tous les outils nécessaires, depuis le début : congruences, nombres premiers, pgcd et algorithme d’Euclide, inverse modulaire, indicatrice d’Euler, théorème chinois et exponentiation rapide. Ce sont aussi des exercices classiques d’examen (Bézout, restes chinois, calcul de puissances).

## Les congruences : calculer « modulo $n$ »

**L’image de l’horloge** : sur une horloge de 12 heures, 9 h + 5 h = 2 h. On ne garde que le reste de la division par 12. Calculer modulo $n$, c’est pareil avec $n$ positions.

> [!def] Congruence
> Pour un entier $n \ge 2$, on dit que $a$ est **congru** à $b$ modulo $n$, et on écrit $a \equiv b \pmod n$, si les conditions équivalentes suivantes sont vraies :
> - $n$ divise $a - b$ (on note $n \mid a - b$) ;
> - il existe un entier $k$ tel que $a - b = kn$ ;
> - $a$ et $b$ ont le **même reste** dans la division par $n$.

Exemples : $17 \equiv 5 \pmod{12}$ (car $17 - 5 = 12$) ; $-3 \equiv 23 \pmod{26}$ ; $100 \equiv 2 \pmod 7$ (car $100 = 14 \times 7 + 2$).

**Ce qui rend les congruences pratiques** : on peut remplacer un nombre par son reste **à tout moment** d’un calcul d’additions et de multiplications. Si $a \equiv a'$ et $b \equiv b'$, alors $a + b \equiv a' + b'$ et $ab \equiv a'b'$. Par exemple, $123 \times 456 \bmod 10$ : on ne garde que les derniers chiffres, $3 \times 6 = 18 \equiv 8$.

C’est une relation d’**équivalence** ; ses $n$ classes (les restes possibles $0, 1, \dots, n-1$) forment l’ensemble $\mathbb{Z}/n\mathbb{Z}$, dans lequel on additionne et on multiplie comme avec des entiers (c’est un **anneau**).

> [!ex] Quel jour de la semaine est-on né ?
> On a 21 ans aujourd’hui, un mardi, et il y a eu 5 années bissextiles : on est né il y a $n = 21 \times 365 + 5$ jours. Modulo 7 : $365 = 52 \times 7 + 1 \equiv 1$ et $21 \equiv 0$, donc $n \equiv 0 \times 1 + 5 = 5$. Tout se passe comme si l’on était né il y a 5 jours : un **jeudi**.

```svg Les restes modulo 7 disposés en cercle : reculer de n jours revient à reculer de n mod 7 positions
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 250" width="520"><circle cx="150" cy="120" r="80" class="ln"/><circle cx="150" cy="40" r="15" class="acc"/><text x="150" y="45" text-anchor="middle">0</text><text x="150" y="12" text-anchor="middle" class="small">mar</text><circle cx="213" cy="70" r="15" class="box"/><text x="213" y="75" text-anchor="middle">1</text><text x="238" y="54" text-anchor="middle" class="small">lun</text><circle cx="228" cy="138" r="15" class="box"/><text x="228" y="143" text-anchor="middle">2</text><text x="259" y="149" text-anchor="middle" class="small">dim</text><circle cx="185" cy="192" r="15" class="box"/><text x="185" y="197" text-anchor="middle">3</text><text x="199" y="225" text-anchor="middle" class="small">sam</text><circle cx="115" cy="192" r="15" class="box"/><text x="115" y="197" text-anchor="middle">4</text><text x="101" y="225" text-anchor="middle" class="small">ven</text><circle cx="72" cy="138" r="15" class="acc"/><text x="72" y="143" text-anchor="middle">5</text><text x="41" y="149" text-anchor="middle" class="small">jeu</text><circle cx="87" cy="70" r="15" class="box"/><text x="87" y="75" text-anchor="middle">6</text><text x="62" y="54" text-anchor="middle" class="small">mer</text><text x="300" y="80" class="small">7, 14, 21… jours : on retombe</text><text x="300" y="98" class="small">sur le même jour (≡ 0 mod 7)</text><text x="300" y="130" class="small">reculer de n ≡ 5 jours depuis</text><text x="300" y="148" class="small">mardi (0) : on arrive en 5 = jeudi</text></svg>
```

## Les nombres premiers

- Un entier $p \ge 2$ est **premier** s’il a exactement deux diviseurs positifs : 1 et lui-même (2, 3, 5, 7, 11, 13…). On les trouve avec le **crible d’Ératosthène** (on barre les multiples de 2, puis de 3, de 5…).
- Il y en a une **infinité** (Euclide : si on en avait une liste finie, le produit de tous plus 1 n’est divisible par aucun d’eux).
- **Théorème fondamental de l’arithmétique** : tout entier $\ge 2$ s’écrit de façon **unique** comme produit de nombres premiers ($360 = 2^3 \times 3^2 \times 5$).
- $\mathbb{Z}/n\mathbb{Z}$ est un **corps** (tout élément non nul a un inverse) si et seulement si $n$ est premier ; on le note alors $\mathbb{F}_p$. Pour $n = 6$ : $2 \times 3 = 6 \equiv 0$, deux nombres non nuls ont un produit nul, donc ni 2 ni 3 ne peuvent avoir d’inverse.

**Factoriser** un grand entier est difficile : en général, on ne sait guère faire mieux que tester des diviseurs (jusqu’à $\sqrt n$, car un nombre composé a toujours un facteur au plus égal à sa racine), et les meilleurs algorithmes restent trop lents pour des nombres de 600 chiffres. C’est la base de la sécurité de RSA.

## pgcd, algorithme d’Euclide et Bézout

Le **pgcd** de $a$ et $b$ est leur plus grand diviseur commun. $a$ et $b$ sont **premiers entre eux** si $\text{pgcd}(a, b) = 1$ (aucun facteur premier commun). On a aussi $\text{pgcd}(a, b) \times \text{ppcm}(a, b) = |ab|$.

### L’algorithme d’Euclide

> [!thm] Algorithme d’Euclide
> $\text{pgcd}(a, b) = \text{pgcd}(b, a \bmod b)$, et $\text{pgcd}(a, 0) = a$. On fait des divisions successives ; le pgcd est le **dernier reste non nul**.

**Pourquoi c’est vrai** : écrivons $a = qb + r$. Tout diviseur commun de $a$ et $b$ divise $r = a - qb$ ; inversement, tout diviseur commun de $b$ et $r$ divise $a = qb + r$. Les deux couples $(a, b)$ et $(b, r)$ ont donc **les mêmes diviseurs communs**, donc le même pgcd. Comme les restes diminuent strictement, l’algorithme s’arrête.

### Le théorème de Bézout

> [!thm] Bézout
> Il existe des entiers $u, v$ (positifs ou négatifs) tels que $au + bv = \text{pgcd}(a, b)$. En particulier, $a$ et $b$ sont premiers entre eux **si et seulement si** il existe $u, v$ avec $au + bv = 1$.

On obtient $u$ et $v$ en **remontant** les divisions d’Euclide (algorithme d’Euclide **étendu**).

> [!ex] 3220 et 79
> **Descente** (Euclide) :
> - $3220 = 40 \times 79 + 60$
> - $79 = 1 \times 60 + 19$
> - $60 = 3 \times 19 + 3$
> - $19 = 6 \times 3 + 1$
>
> Le dernier reste non nul est 1 : $\text{pgcd} = 1$.
>
> **Remontée** : on part de la dernière égalité et on remplace, un à un, les restes par leur expression trouvée au-dessus :
> $1 = 19 - 6 \times 3$
> $\phantom{1} = 19 - 6 \times (60 - 3 \times 19) = 19 \times 19 - 6 \times 60$
> $\phantom{1} = 19 \times (79 - 60) - 6 \times 60 = 19 \times 79 - 25 \times 60$
> $\phantom{1} = 19 \times 79 - 25 \times (3220 - 40 \times 79) = 1019 \times 79 - 25 \times 3220$.
>
> Donc $79 \times 1019 \equiv 1 \pmod{3220}$ : $79^{-1} \equiv 1019 \pmod{3220}$.

### La méthode du tableau (moins d’erreurs)

On maintient à chaque ligne l’égalité $r_i = a\,u_i + b\,v_i$. On commence avec $(u, v) = (1, 0)$ pour $r = a$ et $(0, 1)$ pour $r = b$ ; puis, à chaque ligne, $q_i$ est le quotient de $r_{i-1}$ par $r_i$, et **on applique la même opération** aux trois colonnes : $r_{i+1} = r_{i-1} - q_i r_i$, $u_{i+1} = u_{i-1} - q_i u_i$, $v_{i+1} = v_{i-1} - q_i v_i$.

```grid
%% Euclide étendu pour 31 et 25 : chaque ligne vérifie r = 31·u + 25·v
head: r q u v
31 · 1 0
25 1 0 1
6 4 1 −1
1 · −4 5
hlrow: 3
```

Lecture : $6 = 31 - 1 \times 25$ donne $(u, v) = (1, -1)$ ; puis $1 = 25 - 4 \times 6$ donne $(0 - 4 \times 1,\ 1 - 4 \times (-1)) = (-4, 5)$. D’où $-4 \times 31 + 5 \times 25 = -124 + 125 = 1$ (annale 2024).

Les autres solutions de Bézout s’écrivent $\left(u - k\frac{b}{d},\ v + k\frac{a}{d}\right)$ pour $k \in \mathbb{Z}$ (avec $d$ le pgcd) : on ajoute à $u$ et on retire à $v$ des quantités qui se compensent.

## Les inverses modulaires

L’**inverse** de $a$ modulo $n$ est un nombre $a^{-1}$ tel que $a \times a^{-1} \equiv 1 \pmod n$. C’est l’équivalent de la division : il sert à résoudre $ax \equiv b$ ($x \equiv a^{-1} b$) et à construire les clefs RSA.

> [!thm] Inversibilité
> $a$ est inversible modulo $n$ $\iff$ $\text{pgcd}(a, n) = 1$. Et si $au + nv = 1$ (Bézout), alors $a^{-1} \equiv u \pmod n$.

**Pourquoi** : si $au + nv = 1$, alors modulo $n$ le terme $nv$ disparaît, et il reste $au \equiv 1$. Réciproquement, si $ab \equiv 1$, alors $ab - 1 = kn$, soit $ab - kn = 1$ : un diviseur commun de $a$ et $n$ diviserait 1.

> [!ex] TD 6
> - $17^{-1} \pmod{101}$ : Euclide donne $101 = 5 \times 17 + 16$, puis $17 = 1 \times 16 + 1$. On remonte : $1 = 17 - 16 = 17 - (101 - 5 \times 17) = 6 \times 17 - 101$. Donc $17^{-1} \equiv 6$ (vérification : $17 \times 6 = 102 = 101 + 1 \equiv 1$).
> - $357^{-1} \pmod{1234}$ : les divisions successives sont $1234 = 3 \times 357 + 163$ ; $357 = 2 \times 163 + 31$ ; $163 = 5 \times 31 + 8$ ; $31 = 3 \times 8 + 7$ ; $8 = 1 \times 7 + 1$. En remontant (ou avec le tableau), on trouve $357 \times 1075 - 311 \times 1234 = 1$, donc $357^{-1} \equiv 1075$.
> - $7690^{-1} \pmod{9987}$ : on trouve $100$, et on le vérifie directement : $7690 \times 100 = 769\,000 = 77 \times 9987 + 1$.

## L’indicatrice d’Euler

> [!def] $\varphi(n)$
> $\varphi(n)$ est le **nombre d’éléments inversibles** de $\mathbb{Z}/n\mathbb{Z}$, c’est-à-dire le nombre d’entiers de $\{0, \dots, n-1\}$ **premiers avec $n$**.

Exemple : pour $n = 10$, les nombres premiers avec 10 sont 1, 3, 7, 9 : $\varphi(10) = 4$.

- $\varphi(p) = p - 1$ pour $p$ premier (tous les nombres de 1 à $p - 1$ sont premiers avec $p$) ;
- $\varphi(p^e) = (p - 1)\,p^{e-1}$ (on retire les $p^{e-1}$ multiples de $p$) ;
- **multiplicative** : $\varphi(mn) = \varphi(m)\varphi(n)$ si $m$ et $n$ sont premiers entre eux (conséquence du théorème chinois) ;
- pour $n = pq$ avec $p \neq q$ premiers : $\varphi(n) = (p - 1)(q - 1)$. **C’est la formule de RSA.**

| $n$ | 26 | 95 | 101 | 3337 | 3737 |
|---|---|---|---|---|---|
| décomposition | 2 × 13 | 5 × 19 | premier | 47 × 71 | 37 × 101 |
| $\varphi(n)$ | 12 | 72 | 100 | 3220 | 3600 |

> [!thm] Fermat et Euler
> - **Petit théorème de Fermat** : si $p$ est premier et $a$ n’est pas un multiple de $p$, alors $a^{p-1} \equiv 1 \pmod p$.
> - **Théorème d’Euler** (généralisation) : si $a$ est premier avec $n$, alors $a^{\varphi(n)} \equiv 1 \pmod n$.

**Idée de la preuve** (théorème de Lagrange) : les inversibles modulo $n$ forment un groupe à $\varphi(n)$ éléments ; les puissances successives de $a$ reviennent à 1 après un certain nombre de pas (l’**ordre** de $a$), et cet ordre divise toujours $\varphi(n)$.

**Conséquence pratique** : pour $a$ premier avec $n$, on peut **réduire les exposants modulo $\varphi(n)$**, puisque $a^{\varphi(n)}$ vaut 1 et ne compte donc pas.

Exemple : $3^{5032} \bmod 50$.

1. $3$ est premier avec $50$, on peut appliquer Euler. $50 = 2 \times 5^2$, donc $\varphi(50) = \varphi(2) \times \varphi(25) = 1 \times (4 \times 5) = 20$ : on a $3^{20} \equiv 1 \pmod{50}$.
2. On divise l’exposant par 20 : $5032 = 251 \times 20 + 12$. Donc $3^{5032} = (3^{20})^{251} \times 3^{12} \equiv 1^{251} \times 3^{12} = 3^{12}$.
3. Il reste à calculer $3^{12}$ modulo 50 par carrés successifs : $3^4 = 81 \equiv 31$ ; $3^8 = 31^2 = 961 \equiv 11$ ; $3^{12} = 3^8 \times 3^4 \equiv 11 \times 31 = 341 \equiv 41$.

Résultat : $3^{5032} \equiv 41 \pmod{50}$.

## Le théorème chinois des restes

**Le problème** : trouver un nombre dont on connaît les restes modulo plusieurs nombres (« un nombre qui laisse 2 quand on le divise par 3 et 3 quand on le divise par 5 »).

```grid
%% Modulo 3 × 5 = 15 : chaque couple (x mod 3, x mod 5) apparaît exactement une fois
side: x mod_3 mod_5
0 1 2 3 4 5 6 7 8 9 10 11 12 13 14
0 1 2 0 1 2 0 1 2 0 1 2 0 1 2
0 1 2 3 4 0 1 2 3 4 0 1 2 3 4
hlcol: 8
```

On lit que $x = 8$ est le seul nombre entre 0 et 14 tel que $x \equiv 2 \pmod 3$ et $x \equiv 3 \pmod 5$. Les 15 couples possibles apparaissent chacun une seule fois : connaître $x$ modulo 15 ou connaître le couple (reste mod 3, reste mod 5), c’est la même information.

> [!thm] Restes chinois
> Si $m$ et $n$ sont premiers entre eux, le système
> $$
> x \equiv a \pmod m, \qquad x \equiv b \pmod n
> $$
> a une **unique** solution modulo $mn$. Avec une relation de Bézout $mu + nv = 1$ :
> $$
> x \equiv a\,nv + b\,mu \pmod{mn}
> $$

**Pourquoi la formule marche** : modulo $m$, le terme $b\,mu$ disparaît (il contient $m$), et $nv = 1 - mu \equiv 1$ ; il reste $x \equiv a$. Symétriquement, modulo $n$, il reste $x \equiv b$. Les nombres $nv$ et $mu$ jouent le rôle d’« interrupteurs » : chacun vaut 1 pour un module et 0 pour l’autre.

**Vérification sur l’exemple** : $m = 3$, $n = 5$, $a = 2$, $b = 3$. Bézout : $3 \times 2 + 5 \times (-1) = 1$, donc $u = 2$, $v = -1$. $x \equiv 2 \times 5 \times (-1) + 3 \times 3 \times 2 = -10 + 18 = 8$ ✓.

Cela se généralise à plusieurs modules premiers entre eux deux à deux. On en déduit que les inversibles se correspondent aussi, d’où la multiplicativité de $\varphi$.

> [!ex] Le bateau de croisière (TD 6)
> $x \equiv 12 \pmod{25}$, $x \equiv 9 \pmod{26}$, $x \equiv 23 \pmod{27}$ (25, 26, 27 sont premiers entre eux deux à deux). On combine les équations **deux par deux**, en remplaçant à chaque fois.
> 1. La 1ʳᵉ équation dit $x = 12 + 25t$. On remplace dans la 2ᵉ : $12 + 25t \equiv 9 \pmod{26}$. Or $25 \equiv -1$, donc $12 - t \equiv 9$, soit $t \equiv 3$. D’où $x = 12 + 25 \times 3 = 87$, modulo $25 \times 26 = 650$ : $x = 87 + 650s$.
> 2. On remplace dans la 3ᵉ : $87 + 650s \equiv 23 \pmod{27}$. Or $87 = 3 \times 27 + 6 \equiv 6$ et $650 = 24 \times 27 + 2 \equiv 2$, donc $6 + 2s \equiv 23$, soit $2s \equiv 17$. L’inverse de 2 modulo 27 est 14 ($2 \times 14 = 28 \equiv 1$), donc $s \equiv 17 \times 14 = 238 \equiv 22$.
> 3. $x = 87 + 650 \times 22 = 14\,387$ (modulo $25 \times 26 \times 27 = 17\,550$).
>
> Il y a donc au minimum **14 387** personnes (vérification : $14\,387 = 575 \times 25 + 12$ ✓).

> [!ex] Système avec coefficients (TD 6)
> On commence par isoler $x$ dans chaque équation, en multipliant par l’inverse du coefficient.
> - $13x \equiv 4 \pmod{99}$ : $13^{-1} \equiv 61$ (car $13 \times 61 = 793 = 8 \times 99 + 1$), donc $x \equiv 4 \times 61 = 244 \equiv 46 \pmod{99}$.
> - $15x \equiv 56 \pmod{101}$ : $15^{-1} \equiv 27$ (car $15 \times 27 = 405 = 4 \times 101 + 1$), donc $x \equiv 56 \times 27 = 1512 \equiv 98 \pmod{101}$.
> - Restes chinois : $x = 46 + 99t$, et $46 + 99t \equiv 98 \pmod{101}$. Comme $99 \equiv -2$, on obtient $-2t \equiv 52$, soit $t \equiv -26 \equiv 75$. Donc $x = 46 + 99 \times 75 = 7471$, et $x \equiv 7471 \pmod{9999}$.

## L’exponentiation rapide

**Le problème** : calculer $688^{79} \bmod 3337$. Multiplier 78 fois serait long ; pour les exposants de RSA (des nombres de 600 chiffres), ce serait impossible.

**L’idée** : écrire l’exposant en **binaire** et utiliser des **carrés successifs**. $79 = 64 + 8 + 4 + 2 + 1 = 1001111_2$, donc

$$
688^{79} = 688^{64} \times 688^{8} \times 688^{4} \times 688^{2} \times 688
$$

et les puissances $688^{2^i}$ s’obtiennent en élevant au carré successivement ($688^2$, puis $(688^2)^2 = 688^4$, etc.).

**Version « de gauche à droite »** : on lit les bits de l’exposant du poids fort vers le poids faible ; à chaque bit, on élève le résultat au carré, et si le bit vaut 1, on multiplie par 688.

```grid
%% 688^79 mod 3337, avec 79 = 1001111 en binaire
head: bit carré ×688_?
1 1 688
0 2827 2827
0 3151 3151
1 1226 2564
1 206 1574
1 1422 595
1 303 1570
hlrow: 6
```

(La colonne « carré » donne le résultat précédent élevé au carré modulo 3337 ; la dernière colonne, le résultat après la multiplication éventuelle.) Résultat : $688^{79} \equiv 1570 \pmod{3337}$, en 6 carrés et 4 multiplications utiles au lieu de 78 multiplications.

```text
// calcule x^e mod n, avec e écrit en binaire (e_k ... e_1 e_0)
resultat ← 1
pour chaque bit de e, du poids fort au poids faible :
    resultat ← resultat² mod n          // un carré par bit
    si bit = 1 : resultat ← resultat × x mod n
```

**Coût** : pour un exposant de $k + 1$ bits, au plus $k$ carrés et $k$ multiplications, soit environ $2\log_2 e$ opérations. Pour un exposant de 2048 bits : environ 4000 multiplications au lieu de $2^{2048}$.

> [!exam] À retenir
> - $a \equiv b \pmod n$ ⇔ même reste ; on réduit à tout moment dans les + et ×.
> - Euclide : $\text{pgcd}(a, b) = \text{pgcd}(b, a \bmod b)$ ; Euclide étendu (remontée ou tableau) → Bézout $au + bv = \text{pgcd}$ → inverse modulaire.
> - $a$ inversible modulo $n$ ⇔ $\text{pgcd}(a, n) = 1$.
> - $\varphi(pq) = (p-1)(q-1)$ ; Euler : $a^{\varphi(n)} \equiv 1$ si $a$ premier avec $n$ (on réduit les exposants modulo $\varphi(n)$).
> - Restes chinois : $x \equiv a\,nv + b\,mu$ avec $mu + nv = 1$.
> - Exponentiation rapide : un carré par bit, une multiplication par bit à 1.
