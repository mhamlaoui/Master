## Pourquoi Vigenère ?

Les substitutions monoalphabétiques tombent toutes devant l’analyse fréquentielle : une lettre est toujours chiffrée de la même façon, donc le E reste la lettre la plus fréquente, simplement déguisée. Au XVIe siècle, Blaise de Vigenère popularise une idée simple : **changer le décalage à chaque lettre**. Le E du clair devient tantôt une lettre, tantôt une autre, et les fréquences sont brouillées. Ce système a été réputé « indéchiffrable » pendant trois siècles, jusqu’à l’attaque de Babbage et Kasiski. Ce chapitre explique le chiffrement, son attaque, l’outil statistique qui l’automatise (l’**indice de coïncidence**) et sa version incassable (le **masque jetable**).

## Le chiffrement de Vigenère

**Idée** : c’est un César dont le **décalage dépend de la position**. On écrit un **mot-clef** sous le clair, répété autant que nécessaire, et on décale chaque lettre du rang de la lettre de clef qui est en dessous.

Si la clef a $t$ lettres $k_0, k_1, \dots, k_{t-1}$, la lettre en position $j$ est décalée par $k_{j \bmod t}$ (on revient au début de la clef toutes les $t$ lettres) :

$$
e_k(x_j) = x_j + k_{j \bmod t} \bmod 26 \qquad d_k(y_j) = y_j - k_{j \bmod t} \bmod 26
$$

> [!ex] `cryptographie` avec la clef `clef` (convention du cours : A = 0)

```grid
%% Vigenère : on additionne chaque lettre du clair et la lettre de clef placée dessous, modulo 26
side: clair rang clef rang somme chiffré
c r y p t o g r a p h i e
2 17 24 15 19 14 6 17 0 15 7 8 4
c l e f c l e f c l e f c
2 11 4 5 2 11 4 5 2 11 4 5 2
4 2 2 20 21 25 10 22 2 0 11 13 6
E C C U V Z K W C A L N G
hlrow: 5
```

Détail d’une case : $y + e = 24 + 4 = 28 \equiv 2$ (C). Remarque : les deux `r` du clair donnent `C` puis `W` ; les deux `c` du chiffré viennent de `r` et de `y`. C’est tout l’intérêt.

> [!warn] Deux conventions
> Le **cours** prend A = 0 (la lettre de clef A ne décale pas). Le **TD 1** prend A = 1 (A décale d’un cran) : `PNKOWALZDYBAWHXJC` déchiffré avec `VIRUS` en convention A = 1 donne `TESTDECHIFFREMENT`. Lire l’énoncé !

- Une même lettre du clair ne donne pas toujours la même lettre chiffrée : Vigenère est **polyalphabétique**, ce n’est **pas** une substitution.
- Il déjoue l’analyse fréquentielle simple (énorme progrès au XVIe siècle).
- Avec une clef de longueur 1, on retrouve **César**. Avec une clef aléatoire au moins aussi longue que le message, utilisée une seule fois, on obtient le **masque jetable** (incassable).

## L’attaque de Babbage et Kasiski (1863)

L’attaque se fait en deux temps : trouver la **longueur** de la clef, puis casser $t$ chiffres de César.

### 1. Trouver la longueur de la clef : le test de Kasiski

**L’observation** : si une même séquence du clair (par exemple « les ») apparaît à deux endroits dont l’écart est un **multiple de $t$**, elle est chiffrée avec les **mêmes** lettres de clef, donc elle donne la **même** séquence chiffrée.

```svg Le même mot « les », à 8 positions d’écart avec une clef de 4 lettres, est chiffré deux fois de la même façon
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 130" width="620">
<text x="10" y="40" class="small">clair</text><text x="10" y="70" class="small">clef</text><text x="10" y="100" class="small">chiffré</text>
<g class="mono">
<text x="70" y="40" class="mono"><tspan class="t-acc" style="font-weight:bold">l e s</tspan> g r a n d <tspan class="t-acc" style="font-weight:bold">l e s</tspan> m o t s</text>
<text x="70" y="70" class="mono">c l e f c l e f c l e f c l e</text>
<text x="70" y="100" class="mono"><tspan class="t-acc" style="font-weight:bold">N P W</tspan> L T L R I <tspan class="t-acc" style="font-weight:bold">N P W</tspan> R Q E W</text>
</g>
<text x="380" y="40" class="small">« les » en positions 0 et 8</text>
<text x="380" y="70" class="small">8 est un multiple de 4 :</text>
<text x="380" y="88" class="small">même morceau de clef « cle »</text>
<text x="380" y="106" class="small">→ même chiffré « NPW »</text>
</svg>
```

On relève donc les séquences de 3 lettres (ou plus) **répétées** dans le chiffré et leurs **écarts**. La longueur $t$ divise (presque toujours) chacun de ces écarts, donc leur **pgcd**.

> [!ex] Écarts
> Séquences répétées aux écarts 18, 30 et 42 : $\text{pgcd}(18, 30, 42) = 6$. La clef a probablement une longueur 6 (ou un diviseur : 2, 3). Une répétition peut être due au hasard : on regarde la tendance sur plusieurs séquences.

### 2. Casser chaque colonne

Une fois $t$ connu, on découpe le chiffré en $t$ **sous-messages** : les lettres de rang $0, t, 2t, \dots$ ; celles de rang $1, t+1, 2t+1, \dots$ ; etc. Toutes les lettres d’un même sous-message ont été chiffrées avec **la même** lettre de clef : chaque sous-message est un simple **César**. Sa lettre la plus fréquente correspond probablement à E, ce qui donne la lettre de clef.

```grid
%% Avec t = 3, on range le chiffré en lignes de 3 : chaque colonne est un César (même lettre de clef)
head: k₀ k₁ k₂
V I Q
L P C
C I L
M S P
O Z C
hlcol: 0
```

## L’indice de coïncidence : un test statistique automatique

### L’idée

On tire **au hasard deux lettres** d’un texte (à deux positions différentes). Quelle est la probabilité qu’elles soient **identiques** ?

- Dans un texte **aléatoire** (chaque lettre avec probabilité $1/26$), tirer deux A a une probabilité $\frac{1}{26} \times \frac{1}{26}$ ; on additionne pour les 26 lettres : $26 \times \frac{1}{26^2} = \frac{1}{26} \approx 0{,}038$.
- Dans un texte **français**, les lettres sont très inégales : tirer deux E a déjà une probabilité $0{,}17^2 \approx 0{,}03$ ! Au total, on trouve environ $0{,}076$, deux fois plus.

> [!def] Indice de coïncidence
> Pour un texte $x$ de longueur $n$, où la lettre $i$ apparaît $n_i$ fois :
> $$
> I_c(x) = \sum_{i = a}^{z} \frac{n_i (n_i - 1)}{n(n - 1)}
> $$

**D’où vient la formule** : il y a $\frac{n(n-1)}{2}$ façons de choisir deux positions parmi $n$ ; parmi elles, $\frac{n_i(n_i - 1)}{2}$ donnent deux fois la lettre $i$. On fait le rapport (les 2 se simplifient) et on additionne sur toutes les lettres. Pour un long texte de fréquences $f_i = n_i/n$, on a $I_c \approx \sum f_i^2$.

| Texte | $I_c$ |
|---|---|
| lettres uniformes (aléatoire) | $\approx 1/26 \approx 0{,}038$ |
| anglais | 0,066 |
| français, allemand | ≈ 0,076 |
| espagnol | 0,078 |

**La propriété clé** : une **substitution** (ou un décalage) ne change pas $I_c$ : elle renomme les lettres, donc permute les $n_i$, et la somme reste la même. Au contraire, Vigenère **mélange** les fréquences (un E devient plusieurs lettres différentes) : $I_c$ chute vers 0,038.

**Usage pour trouver $t$** : pour chaque longueur supposée $t = 1, 2, 3, \dots$, on découpe en $t$ sous-messages et on calcule leur indice. Si $t$ est la bonne longueur, chaque sous-message est un César : ses indices sont proches de **0,076** ; sinon, proches de **0,038**. (Les multiples de la bonne longueur marchent aussi : on prend le plus petit.)

### L’indice de coïncidence mutuelle : trouver les décalages

Pour deux textes $x$ (longueur $n$) et $x'$ (longueur $n'$), on tire une lettre dans chacun :

$$
I_c(x, x') = \sum_{i = a}^{z} \frac{n_i\, n'_i}{n\, n'}
$$

Deux textes français décalés de la **même** quantité ont un indice mutuel proche de 0,076 (les lettres fréquentes coïncident) ; avec des décalages **différents**, il tombe vers 0,03–0,04.

**La méthode** : on fixe un sous-message $c_i$ ; on décale un autre sous-message $c_j$ de $k = 0, 1, \dots, 25$ et on garde le $k$ qui **maximise** $I_c(c_i, c_j^{(k)})$ : c’est l’**écart** entre les lettres de clef $k_j$ et $k_i$. Une fois tous les écarts connus, il ne reste qu’un César à casser (26 essais). En comparant à un texte « théorique » aux fréquences du français, on obtient même chaque décalage directement : la méthode est **entièrement automatique**.

## Le masque jetable (Vernam, 1917)

C’est Vigenère avec une clef **au moins aussi longue que le message** : la clef n’est jamais répétée, Kasiski n’a plus de prise.

> [!thm] Conditions de la sécurité inconditionnelle
> 1. la clef est **au moins aussi longue** que le message ;
> 2. elle est tirée **vraiment au hasard** (pas un texte de livre, pas un mot de passe) ;
> 3. elle ne sert **qu’une seule fois**.
>
> On montre (chapitre « Probabilités et entropie ») que le masque jetable est alors à **sécurité parfaite** : le chiffré ne donne **aucune** information sur le clair.

**Pourquoi chaque condition compte** :
- clef plus courte : elle se répète, et Kasiski s’applique ;
- clef non aléatoire (un livre) : l’attaque par **mot probable** (on suppose « que », « les » à une position, on en déduit un morceau de clef qui doit ressembler à du français) la casse ;
- clef réutilisée : si $c_1 = m_1 + k$ et $c_2 = m_2 + k$, alors $c_1 - c_2 = m_1 - m_2$ **ne dépend plus de la clef**, et deux textes français « soustraits » se démêlent assez facilement.

Les contraintes (fabriquer et transporter de longues clefs aléatoires) limitent l’usage à des cas particuliers, comme le « téléphone rouge » Washington–Moscou.

> [!ex] Masque jetable alphabétique
> `cryptographie` + `algorithmique` (A = 0) : on additionne lettre à lettre modulo 26, comme pour Vigenère mais sans jamais répéter la clef. Première lettre : c (2) + a (0) = 2, C ; deuxième : r (17) + l (11) = 28 ≡ 2, C ; troisième : y (24) + g (6) = 30 ≡ 4, E. Résultat complet : `CCEDKWZYMXXCI`.

### En binaire : le XOR

En informatique, on code le message en **bits** (par exemple en ASCII) et on ajoute la clef **modulo 2**, bit à bit : c’est l’opération **ou exclusif**, notée $\oplus$ (XOR). Elle vaut 1 si les deux bits sont **différents**, 0 s’ils sont égaux.

| $a$ | $b$ | $a \oplus b$ |
|---|---|---|
| 0 | 0 | 0 |
| 0 | 1 | 1 |
| 1 | 0 | 1 |
| 1 | 1 | 0 |

```svg Chiffrer et déchiffrer avec la même opération XOR
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 150" width="520">
<text x="20" y="35" class="small">clair m</text><text x="140" y="35" class="mono">0 1 0 1 0 0 1 1</text>
<text x="20" y="60" class="small">clef k</text><text x="120" y="60" class="mono">⊕ 1 1 0 1 0 1 1 1</text>
<path d="M120,70 L330,70" class="ln"/>
<text x="20" y="90" class="small">chiffré c</text><text x="140" y="90" class="mono t-acc">1 0 0 0 0 1 0 0</text>
<text x="20" y="115" class="small">clef k</text><text x="120" y="115" class="mono">⊕ 1 1 0 1 0 1 1 1</text>
<path d="M120,123 L330,123" class="ln"/>
<text x="20" y="143" class="small">retrouvé</text><text x="140" y="143" class="mono t-ok">0 1 0 1 0 0 1 1</text>
<text x="350" y="60" class="small">S = 0x53, clef 0xD7</text>
<text x="350" y="90" class="small t-acc">c = 0x84</text>
<text x="350" y="143" class="small t-ok">(m ⊕ k) ⊕ k = m</text>
</svg>
```

$$
(x \oplus k) \oplus k = x \oplus (k \oplus k) = x \oplus 0 = x
$$

**Chiffrer et déchiffrer sont la même opération** (modulo 2, additionner et soustraire, c’est pareil ; et $k \oplus k = 0$ pour tout $k$).

### Codage ASCII et tailles

- **ASCII** : 7 bits par caractère (128 caractères), souvent complétés à 8 (un octet) ; `A` = `0x41` = 65, `a` = `0x61` = 97.
- **Hexadécimal** : un chiffre hexadécimal (0–9, A–F) code exactement 4 bits : $215 = 1101\,0111_2 = \text{D7}_{16}$.
- **Exemple.** `SECRET` en ASCII donne les octets `53 45 43 52 45 54` (en hexadécimal). On fait un XOR de chacun avec la même clef d’un octet `D7`. Pour le S : `53` = `0101 0011` et `D7` = `1101 0111` ; bit à bit, on met 1 là où les bits diffèrent : `1000 0100` = `84`. On obtient en tout `84 92 94 85 92 83`. **Remarque** : les deux E donnent tous deux `92`. Une clef d’un seul octet, répétée, chiffre toujours le même caractère de la même façon : c’est une substitution, aussi faible qu’un César.
- **Nombre de bits** d’un entier $N \ge 1$ : $\lfloor \log_2 N \rfloor + 1$ (5032 = `1001110101000`, 13 bits, car $2^{12} = 4096 \le 5032 < 2^{13}$).
- Un nombre de $D$ chiffres décimaux demande environ $D \log_2 10 \approx 3{,}32\,D$ bits (600 chiffres → 1994 bits) ; inversement 1024 bits font environ $1024 \log_{10} 2 \approx 308{,}3$, soit **309 chiffres**. (Chaque chiffre décimal « vaut » environ 3,32 bits.)

> [!exam] À retenir
> - Vigenère = César dont le décalage suit la clef (polyalphabétique) ; deux conventions (A = 0 ou A = 1).
> - Attaque : Kasiski (pgcd des écarts entre répétitions) → longueur $t$ ; puis un César par colonne.
> - $I_c$ = probabilité de tirer deux lettres identiques : 0,038 aléatoire, ≈ 0,076 français ; inchangé par substitution, écrasé par Vigenère. ICM maximal ⇒ même décalage.
> - Masque jetable : clef aussi longue, aléatoire, à usage unique → sécurité parfaite ; réutiliser la clef est fatal.
> - XOR : chiffrer = déchiffrer, $(m \oplus k) \oplus k = m$.
