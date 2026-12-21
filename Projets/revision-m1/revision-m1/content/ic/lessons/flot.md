## Le principe du chiffrement à flot

Un chiffrement **à flot** chiffre le clair **bit par bit** (ou octet par octet) en l’additionnant (XOR) à une **suite chiffrante** $k_0, k_1, k_2, \dots$ :

$$
y_i = x_i \oplus k_i \qquad x_i = y_i \oplus k_i
$$

Le **masque jetable** en est le modèle parfait (sécurité parfaite), mais sa clef est aussi longue que le message, ce qui est très peu pratique. L’idée est de remplacer la longue clef aléatoire par un **générateur pseudo-aléatoire** (PRG, *pseudo-random generator*) : à partir d’une **graine** courte et secrète (*seed*), il produit une longue suite **déterministe** qui doit **sembler** aléatoire.

```mermaid
%% Chiffrement à flot : la graine secrète produit le masque, ajouté bit à bit au clair
flowchart LR
  G["graine secrète<br/>(quelques octets)"] --> PRG["générateur<br/>pseudo-aléatoire"]
  PRG --> K["suite chiffrante<br/>k₀ k₁ k₂ …"]
  X["clair x₀ x₁ x₂ …"] --> XOR(("⊕"))
  K --> XOR
  XOR --> Y["chiffré y₀ y₁ y₂ …"]
  classDef acc fill:#fffff6,stroke:#00000e
  class PRG acc
```

**Avantages** : très rapide, facile à câbler en matériel, on chiffre au fur et à mesure (pas besoin d’attendre un bloc complet). **Défaut** : ce n’est plus parfait ; la sécurité repose sur la qualité du générateur. Et, comme le masque jetable, il ne faut **jamais** réutiliser la même suite chiffrante pour deux messages.

## Le LFSR (registre à décalage à rétroaction linéaire)

### Le mécanisme

Un LFSR de longueur $n$ est un **registre** de $n$ cases contenant chacune un bit. À chaque top d’horloge :

1. le bit de **gauche sort** : c’est le prochain bit de la suite chiffrante ;
2. les autres bits se **décalent** d’une case vers la gauche ;
3. un nouveau bit **entre à droite** : c’est le **XOR** de certaines cases (celles où le coefficient $c_j$ vaut 1).

```svg LFSR de longueur 4 avec c₁ = c₄ = 1 : le nouveau bit est k_i ⊕ k_{i+3}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 190" width="560">
<defs><marker id="ah-lf1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<rect x="120" y="60" width="60" height="44" class="box2"/><rect x="180" y="60" width="60" height="44" class="box2"/><rect x="240" y="60" width="60" height="44" class="box2"/><rect x="300" y="60" width="60" height="44" class="box2"/>
<text x="150" y="88" text-anchor="middle" class="mono">kᵢ</text><text x="210" y="88" text-anchor="middle" class="mono">kᵢ₊₁</text><text x="270" y="88" text-anchor="middle" class="mono">kᵢ₊₂</text><text x="330" y="88" text-anchor="middle" class="mono">kᵢ₊₃</text>
<path d="M120,82 L50,82" class="ln" marker-end="url(#ah-lf1)"/><text x="20" y="70" class="small">sortie kᵢ</text>
<circle cx="240" cy="150" r="14" class="acc"/><text x="240" y="156" text-anchor="middle" style="font-size:18px">⊕</text>
<path d="M150,104 L150,150 L224,150" class="ln" marker-end="url(#ah-lf1)"/><text x="125" y="130" class="small t-acc">c₄ = 1</text>
<path d="M330,104 L330,150 L256,150" class="ln" marker-end="url(#ah-lf1)"/><text x="338" y="130" class="small t-acc">c₁ = 1</text>
<path d="M254,150 L400,150 L400,30 L380,30 L380,58" class="ln" style="stroke-dasharray:0" marker-end="url(#ah-lf1)"/>
<text x="410" y="95" class="small">nouveau bit</text><text x="410" y="111" class="small">kᵢ₊₄ = kᵢ ⊕ kᵢ₊₃</text>
<text x="240" y="40" text-anchor="middle" class="small">décalage vers la gauche à chaque top ←</text>
</svg>
```

> [!def] LFSR de longueur $n$
> La **clef secrète** est formée de la **graine** $s = (s_0, \dots, s_{n-1})$ et des **coefficients** $c_1, \dots, c_n$ (soit $2n$ bits). La suite est définie par :
> - $k_i = s_i$ pour $0 \le i \le n - 1$ (les $n$ premiers bits sont la graine) ;
> - $k_{i+n} = c_n k_i + c_{n-1} k_{i+1} + \dots + c_1 k_{i+n-1} \bmod 2$, c’est-à-dire $\displaystyle k_{i+n} = \sum_{j=0}^{n-1} c_{n-j}\, k_{i+j} \bmod 2$.

Chaque nouveau bit est une combinaison **linéaire** (des XOR) des $n$ bits précédents. On suppose $c_n = 1$ (sinon le bit $k_i$ le plus ancien ne servirait à rien) et une graine **non nulle** (sinon tous les bits seraient nuls pour toujours).

> [!ex] $n = 4$, graine $s = 0101$, coefficients $c = 1001$
> $c_1 = 1$ et $c_4 = 1$ (les autres nuls), donc $k_{i+4} = k_i + k_{i+3} \bmod 2$.

```grid
%% Évolution du registre : à chaque top, le bit de gauche sort et kᵢ ⊕ kᵢ₊₃ entre à droite
head: kᵢ kᵢ₊₁ kᵢ₊₂ kᵢ₊₃ sort entre
side: t=0 t=1 t=2 t=3 t=4 t=5 t=6 t=7
0 1 0 1 0 1
1 0 1 1 1 0
0 1 1 0 0 0
1 1 0 0 1 1
1 0 0 1 1 0
0 0 1 0 0 0
0 1 0 0 0 0
1 0 0 0 1 1
hlcol: 4
```

Suite produite (la colonne « sort ») :

$$
k = 0101\,1001\,0001\,111\;0101\dots
$$

Elle se répète avec une **période 15** = $2^4 - 1$, le maximum possible pour $n = 4$.

### La période

> [!thm] Période d’un LFSR
> La suite produite par un LFSR de longueur $n$ est périodique (à partir d’un certain rang) de période **au plus $2^n - 1$**.

**Preuve** : le contenu du registre ($n$ bits consécutifs) détermine **toute la suite** à venir. Il n’y a que $2^n$ contenus possibles, dont le contenu nul exclu (il donnerait des 0 pour toujours) : $2^n - 1$. Après au plus $2^n - 1$ tops, un contenu déjà vu revient forcément (principe des tiroirs), et à partir de là tout se répète.

### Le polynôme de rétroaction

On associe aux coefficients le polynôme (à coefficients dans $\mathbb{F}_2 = \{0, 1\}$, avec $1 + 1 = 0$) :

$$
P(X) = c_n X^n + c_{n-1} X^{n-1} + \dots + c_1 X + 1
$$

Ses propriétés algébriques donnent celles de la suite :

- $P$ **irréductible** (il ne se factorise pas) → la suite ne peut pas être produite par un LFSR plus court ;
- $P$ **primitif** ($2^n - 1$ est le plus petit $t$ tel que $P$ divise $X^t - 1$) → période **maximale** $2^n - 1$ pour **toute** graine non nulle.

> [!ex] $P(X) = X^4 + X + 1$ (l’exemple ci-dessus)
> - Pas de racine dans $\mathbb{F}_2$ : $P(0) = 1$ et $P(1) = 1 + 1 + 1 = 1$. Donc pas de facteur de degré 1.
> - Pas divisible par $X^2 + X + 1$ (le seul polynôme irréductible de degré 2) : on fait la division, le reste n’est pas nul. Donc $P$ est **irréductible**.
> - L’ordre de $X$ modulo $P$ divise $2^4 - 1 = 15$ ; il ne vaut ni 1, ni 3, ni 5 ; il vaut donc 15 : $P$ est **primitif**, la période est maximale.

### Les propriétés statistiques (polynôme primitif)

Sur une période de longueur $2^n - 1$ :

- chaque suite **non nulle** de longueur $m \le n$ apparaît exactement $2^{n-m}$ fois ;
- la suite nulle de longueur $m < n$ apparaît $2^{n-m} - 1$ fois ;
- donc il y a $2^{n-1}$ bits à 1 et $2^{n-1} - 1$ bits à 0 (presque équilibré).

**Pourquoi** : sur une période, le registre passe exactement une fois par chacun des $2^n - 1$ contenus non nuls ; une suite de $m$ bits apparaît autant de fois qu’il y a de contenus qui commencent par elle.

Exemple : `010110010001111` contient 8 uns, 7 zéros, 3 fois `00`, 1 fois `000`, et chaque bloc de 4 bits non nul exactement une fois. La suite a **l’air** aléatoire…

### Cryptanalyse : une attaque à clair connu

… mais elle est **linéaire**, et c’est fatal. Pour un LFSR de longueur $n$ connue :

1. clair ⊕ chiffré = la suite chiffrante $k$ (car $x \oplus y = x \oplus x \oplus k = k$) ;
2. les $n$ premiers bits de $k$ donnent la **graine** ;
3. les $n$ bits suivants donnent un **système linéaire** de $n$ équations à $n$ inconnues $c_1, \dots, c_n$ (chaque nouveau bit est une combinaison des $n$ précédents) : on le résout.

**$2n$ bits de clair connu suffisent** à tout casser. L’algorithme de **Berlekamp-Massey** trouve même le plus petit LFSR produisant une suite donnée, sans connaître $n$.

> [!ex] Cours : LFSR de longueur 5
> Clair `101101011110010`, chiffré `011001111111000`.
> 1. **Suite chiffrante** : clair ⊕ chiffré, bit à bit : $1 \oplus 0 = 1$, $0 \oplus 1 = 1$, $1 \oplus 1 = 0$… on obtient $k$ = `110100100001010`.
> 2. **Graine** : les 5 premiers bits, `11010`.
> 3. **Coefficients** : chaque bit à partir du 6ᵉ vérifie $k_{i} = c_1 k_{i-1} \oplus \dots \oplus c_5 k_{i-5}$. Les bits 6 à 10 donnent 5 équations dont les inconnues sont $c_1, \dots, c_5$ ; en les résolvant, on trouve $c = 01001$, c’est-à-dire le polynôme de rétroaction $X^5 + X^2 + 1$.
> 4. **Période** : ce polynôme est irréductible mais pas primitif, la suite se répète au bout de 13 bits seulement, au lieu du maximum $2^5 - 1 = 31$.

**Usage en pratique** : un LFSR est très rapide et peu coûteux, mais pas sûr seul. On combine plusieurs LFSR de façon **non linéaire** : CSS (protection des DVD, deux LFSR additionnés comme des entiers), Bluetooth E0 (quatre LFSR). Ces systèmes restent attaquables bien plus vite que par recherche exhaustive.

## RC4

Conçu par **Rivest** (1987), utilisé dans **SSL/TLS** et le WiFi **WEP**. Il est pensé pour des processeurs 8 bits : son état est une table $T$ de 256 octets, qui contient une **permutation** des nombres 0 à 255, et deux indices $i$, $j$.

```text
// Initialisation à partir de la graine s (au plus 256 octets)
pour i de 0 à 255 : T[i] ← i                 // T = permutation identité
j ← 0
pour i de 0 à 255 :
    j ← (j + T[i] + s[i mod |s|]) mod 256     // la graine mélange la table
    échanger(T[i], T[j])

// Génération du masque (un octet par tour)
i ← 0 ; j ← 0
répéter :
    i ← (i + 1) mod 256
    j ← (j + T[i]) mod 256
    échanger(T[i], T[j])                       // la table continue d’être mélangée
    produire T[(T[i] + T[j]) mod 256]          // octet du masque
```

**Lecture** : l’initialisation mélange la table selon la graine ; ensuite, à chaque tour, on échange deux cases (la table évolue sans cesse) et on produit un octet lu à une position qui dépend des deux cases échangées. Contrairement au LFSR, tout est **non linéaire** (indices calculés à partir du contenu).

On additionne chaque octet du masque au clair (modulo 256 dans le cours, XOR en pratique) ; on déchiffre en le soustrayant. Des **biais** statistiques ont été découverts (par exemple, le 2e octet produit vaut 0 deux fois trop souvent), et WEP, qui l’utilisait mal, a été complètement cassé : RC4 n’est plus conseillé.

> [!exam] À retenir
> - Flot : $y_i = x_i \oplus k_i$, avec un générateur pseudo-aléatoire à la place du masque jetable ; jamais deux fois le même masque.
> - LFSR : le bit de gauche sort, décalage, le XOR des cases sélectionnées entre à droite ; $k_{i+n} = \sum c_{n-j} k_{i+j}$.
> - Période $\le 2^n - 1$ (tiroirs), atteinte si le polynôme est **primitif** ; bonnes statistiques.
> - Linéaire → $2n$ bits de clair connu cassent tout (système linéaire, Berlekamp-Massey).
> - RC4 : table de 256 octets mélangée en permanence ; biais ; abandonné.
