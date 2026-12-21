## Pourquoi ce chapitre ?

Les chiffrements historiques traitaient des lettres une par une. Les chiffrements modernes traitent des **blocs de bits** (64 ou 128 bits à la fois) en enchaînant de nombreuses **rondes** de substitutions et de permutations, selon l’idée de Shannon : **confusion** (rendre la relation clef–chiffré compliquée) et **diffusion** (chaque bit du clair doit influencer beaucoup de bits du chiffré). Le **DES** (1977) a été le standard mondial pendant 25 ans ; son étude montre la structure de Feistel, la diversification de la clef, les faiblesses d’une clef trop courte, et les **modes de chaînage** qui servent encore avec AES.

## Les réseaux de Feistel : chiffrer avec une fonction qui ne s’inverse pas

**Le problème** : pour déchiffrer, il faut pouvoir inverser chaque étape du chiffrement. Or les fonctions qui mélangent bien les bits sont souvent difficiles (ou impossibles) à inverser. **L’astuce de Feistel** permet d’utiliser une fonction $f$ **quelconque**, même non inversible, et d’obtenir quand même un chiffrement inversible.

**La construction** : on coupe le bloc de $2\ell$ bits en deux moitiés, gauche $L_0$ et droite $R_0$. Puis on fait $r$ **rondes** avec des **sous-clefs** $k_1, \dots, k_r$ :

$$
L_i = R_{i-1} \qquad R_i = L_{i-1} \oplus f(R_{i-1}, k_i)
$$

À la fin, on échange les deux moitiés : $e_k(x) = R_r L_r$.

```svg Une ronde de Feistel : la moitié droite passe à gauche ; la moitié gauche est masquée par f(droite, clef)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 260" width="520">
<defs><marker id="ah-fe1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<rect x="60" y="20" width="120" height="34" rx="4" class="box2"/><text x="120" y="42" text-anchor="middle">Lᵢ₋₁</text>
<rect x="300" y="20" width="120" height="34" rx="4" class="box2"/><text x="360" y="42" text-anchor="middle">Rᵢ₋₁</text>
<path d="M360,54 L360,100" class="ln"/>
<rect x="300" y="100" width="120" height="40" rx="4" class="acc"/><text x="360" y="125" text-anchor="middle">f( · , kᵢ)</text>
<path d="M460,120 L424,120" class="ln" marker-end="url(#ah-fe1)"/><text x="470" y="125" class="small">kᵢ</text>
<path d="M300,120 L136,120" class="ln" marker-end="url(#ah-fe1)"/>
<circle cx="120" cy="120" r="14" class="box"/><text x="120" y="126" text-anchor="middle" style="font-size:18px">⊕</text>
<path d="M120,54 L120,104" class="ln" marker-end="url(#ah-fe1)"/>
<path d="M120,134 L120,170 L360,205 L360,214" class="ln" marker-end="url(#ah-fe1)"/>
<path d="M360,140 L360,170 L120,205 L120,214" class="ln" marker-end="url(#ah-fe1)"/>
<rect x="60" y="216" width="120" height="34" rx="4" class="box2"/><text x="120" y="238" text-anchor="middle">Lᵢ = Rᵢ₋₁</text>
<rect x="280" y="216" width="200" height="34" rx="4" class="box2"/><text x="380" y="238" text-anchor="middle" class="small">Rᵢ = Lᵢ₋₁ ⊕ f(Rᵢ₋₁, kᵢ)</text>
</svg>
```

> [!thm] Déchiffrement d’un réseau de Feistel
> On applique **le même schéma**, avec les sous-clefs **dans l’ordre inverse** ($k_r$ d’abord, $k_1$ en dernier). La fonction $f$ n’a **jamais besoin d’être inversée**.

**Pourquoi ça marche, sur une ronde** : on connaît la sortie $(L_i, R_i)$ et la clef $k_i$. On veut retrouver $(L_{i-1}, R_{i-1})$.
- $R_{i-1} = L_i$ : la moitié droite d’avant est simplement la moitié gauche d’après.
- On peut alors **recalculer** $f(R_{i-1}, k_i)$ (on connaît $R_{i-1}$ et $k_i$), et comme $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$, on obtient $L_{i-1} = R_i \oplus f(R_{i-1}, k_i)$, parce que $a \oplus b \oplus b = a$.

On n’a eu besoin que de **recalculer** $f$, jamais de l’inverser. Avec l’échange final, une ronde de déchiffrement a exactement la même forme qu’une ronde de chiffrement : par récurrence, $L'_i = R_{r-i}$ et $R'_i = L_{r-i}$, et on retrouve $L_0 R_0$. Le même circuit sert donc à chiffrer et à déchiffrer.

## Le DES (Data Encryption Standard)

Conçu par IBM et la NSA, standardisé en **1977** (avec une controverse : la NSA a réduit de moitié la longueur de clef proposée par IBM).

| Paramètre | Valeur |
|---|---|
| bloc | 64 bits (deux moitiés de 32) |
| rondes | 16 rondes de Feistel |
| clef | **56 bits utiles** + 8 bits de parité = 64 bits |
| sous-clefs | 16 sous-clefs de 48 bits |

```mermaid
%% Structure du DES : permutation initiale, 16 rondes de Feistel, échange, permutation inverse
flowchart TB
  X["clair : 64 bits"] --> IP["permutation initiale IP"]
  IP --> R1["ronde 1 (sous-clef k₁)"]
  R1 --> R2["ronde 2 (k₂)"]
  R2 --> D["…"]
  D --> R16["ronde 16 (k₁₆)"]
  R16 --> SW["échange des moitiés"]
  SW --> IPI["IP⁻¹"]
  IPI --> Y["chiffré : 64 bits"]
  K["clef : 64 bits<br/>(56 utiles)"] -.-> KS["diversification<br/>PC1, rotations, PC2"]
  KS -.-> R1
  KS -.-> R16
  classDef acc fill:#fffff6,stroke:#00000e
  class R1,R2,R16 acc
```

**Lire une table de permutation** : les tables du DES se lisent ligne par ligne ; la $n$-ième case indique **d’où vient** le bit placé en position $n$. Par exemple, la 1re case de IP vaut 58 : le 58e bit de l’entrée passe en 1re position. IP n’apporte aucune sécurité (elle est publique) : une transposition n’est sûre que si la permutation est secrète.

### La parité de la clef

Sur 64 bits de clef, le dernier bit de chaque octet est un bit de **parité impaire** : on le choisit pour que chaque octet contienne un **nombre impair de 1**. Il sert à détecter les erreurs de saisie, pas à la sécurité : il reste 56 bits utiles.

> [!ex] TD 5 : corriger la parité de `1ADEC028FF342A8B`
> On compte les 1 de chaque octet et on change le dernier bit si le nombre est pair :
> - `1A` = `0001 1010` : 3 uns, impair, correct ;
> - `DE` = `1101 1110` : 6 uns, pair → on change le dernier bit : `1101 1111` = `DF` ;
> - `C0` = `1100 0000` : 2 uns → `C1` ; `28` = `0010 1000` : 2 uns → `29` ;
> - `FF` = `1111 1111` : 8 uns → `FE` ;
> - `34` = `0011 0100` et `2A` = `0010 1010` : 3 uns chacun, corrects ;
> - `8B` = `1000 1011` : 4 uns → `8A`.
>
> Clef corrigée : `1ADFC129FE342A8A`.

### La fonction $f(R, k_i)$ : le cœur de chaque ronde

```mermaid
%% La fonction f du DES : 32 bits → 48 → 32
flowchart TB
  R["R : 32 bits"] --> E["expansion E<br/>32 → 48"]
  E --> X["⊕ sous-clef kᵢ<br/>(48 bits)"]
  X --> S["8 boîtes S<br/>6 → 4 bits chacune<br/>48 → 32"]
  S --> P["permutation P<br/>32 bits"]
  classDef acc fill:#fffff6,stroke:#00000e
  class S acc
```

1. **Expansion E** : on passe de 32 à 48 bits en **dupliquant** certains bits (pour pouvoir combiner avec une sous-clef de 48 bits) ;
2. **XOR** avec la sous-clef $k_i$ (48 bits) : c’est là qu’intervient la clef ;
3. **8 boîtes S** : on découpe en 8 morceaux de 6 bits ; chaque boîte transforme 6 bits en 4 bits (48 → 32). C’est la **seule partie non linéaire** du DES, celle qui empêche de le résoudre par un système d’équations ;
4. **Permutation P** des 32 bits (diffusion).

```text
E :  32  1  2  3  4  5 |  4  5  6  7  8  9 |  8  9 10 11 12 13 | 12 13 14 15 16 17
     16 17 18 19 20 21 | 20 21 22 23 24 25 | 24 25 26 27 28 29 | 28 29 30 31 32  1
```

### Lire une boîte S

Pour une entrée de 6 bits $b_1 b_2 b_3 b_4 b_5 b_6$ : la **ligne** est donnée par les deux bits extrêmes $b_1 b_6$ (un nombre de 0 à 3), la **colonne** par les quatre bits du milieu $b_2 b_3 b_4 b_5$ (de 0 à 15). La case donne la sortie (de 0 à 15, sur 4 bits).

```text
S1    0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
 0:  14  4 13  1  2 15 11  8  3 10  6 12  5  9  0  7
 1:   0 15  7  4 14  2 13  1 10  6 12 11  9  5  3  8
 2:   4  1 14  8 13  6  2 11 15 12  9  7  3 10  5  0
 3:  15 12  8  2  4  9  1  7  5 11  3 14 10  0  6 13
```

```svg Lecture de S1 sur l’entrée 101110 : ligne = bits extrêmes, colonne = bits du milieu
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 120" width="520">
<rect x="30" y="30" width="34" height="34" class="warn"/><rect x="64" y="30" width="34" height="34" class="acc"/><rect x="98" y="30" width="34" height="34" class="acc"/><rect x="132" y="30" width="34" height="34" class="acc"/><rect x="166" y="30" width="34" height="34" class="acc"/><rect x="200" y="30" width="34" height="34" class="warn"/>
<text x="47" y="52" text-anchor="middle" class="mono">1</text><text x="81" y="52" text-anchor="middle" class="mono">0</text><text x="115" y="52" text-anchor="middle" class="mono">1</text><text x="149" y="52" text-anchor="middle" class="mono">1</text><text x="183" y="52" text-anchor="middle" class="mono">1</text><text x="217" y="52" text-anchor="middle" class="mono">0</text>
<text x="132" y="90" text-anchor="middle" class="small t-acc">colonne 0111 = 7</text>
<text x="132" y="108" text-anchor="middle" class="small" style="fill:var(--dg-warn)">ligne 1…0 = 10 = 2</text>
<text x="260" y="45" class="small">S1[ligne 2][colonne 7] = 11</text>
<text x="260" y="65" class="small">sortie : 1011 (4 bits)</text>
</svg>
```

> [!ex] Lire S1
> - `101110` : ligne `10` = 2, colonne `0111` = 7 → 11 = `1011`.
> - `011001` : ligne `01` = 1, colonne `1100` = 12 → **9** ; `110011` : ligne `11` = 3, colonne `1001` = 9 → **11**.
> - Quelles entrées donnent 12 ? Une par ligne : `010110`, `010101`, `110010`, `100011`. (Chaque ligne d’une boîte S est une permutation de 0..15 : chaque sortie y apparaît une fois, donc chaque sortie a exactement 4 antécédents.)

## La diversification de la clef (key schedule)

À partir de la clef de 64 bits, on fabrique 16 sous-clefs de 48 bits :

1. **PC1** extrait les 56 bits utiles (on ignore les bits 8, 16, …, 64 de parité) et les permute ; on coupe en deux moitiés $C_0$ et $D_0$ de 28 bits ;
2. à chaque étape $i$, chaque moitié subit une **rotation circulaire à gauche** d’**un** cran aux étapes **1, 2, 9 et 16**, de **deux** crans aux autres ;
3. **PC2** extrait 48 bits de $C_i D_i$ (56 bits) : c’est la sous-clef $k_i$.

```mermaid
%% Diversification : PC1, puis à chaque étape une rotation de C et D et une extraction PC2
flowchart TB
  K["clef 64 bits"] --> PC1["PC1 : 56 bits utiles, coupés en C₀ | D₀ (28 + 28)"]
  PC1 --> R1["étape 1 : C₁, D₁ = C₀, D₀ tournés de 1 cran"]
  R1 --> P1["PC2(C₁D₁) = k₁ (48 bits)"]
  R1 --> R2["étape 2 : C₂, D₂ = C₁, D₁ tournés de 1 cran"]
  R2 --> P2["PC2(C₂D₂) = k₂"]
  R2 --> R3["… jusqu’à l’étape 16"]
```

```text
PC1  C : 57 49 41 33 25 17  9 |  1 58 50 42 34 26 18 | 10  2 59 51 43 35 27 | 19 11  3 60 52 44 36
     D : 63 55 47 39 31 23 15 |  7 62 54 46 38 30 22 | 14  6 61 53 45 37 29 | 21 13  5 28 20 12  4

PC2 : 14 17 11 24  1  5 |  3 28 15  6 21 10 | 23 19 12  4 26  8 | 16  7 27 20 13  2
      41 52 31 37 47 55 | 30 40 51 45 33 48 | 44 49 39 56 34 53 | 46 42 50 36 29 32
```

Décalages cumulés par rapport à $C_0 D_0$ :

| étape | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| cran | 1 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 2 | 1 |
| cumul | 1 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 15 | 17 | 19 | 21 | 23 | 25 | 27 | **28** |

Après 16 étapes, chaque moitié a tourné de $4 \times 1 + 12 \times 2 = 28$ crans, soit un tour complet : on revient à $C_0 D_0$. C’est pratique pour déchiffrer (on peut parcourir les sous-clefs à l’envers par des rotations à droite).

> [!ex] Clef classique `133457799BBCDFF1`
> $PC1(K)$ = `1111000 0110011 0010101 0101111` | `0101010 1011001 1001111 0001111` ; après une rotation et PC2 : $k_1$ = `000110 110000 001011 101111 111111 000111 000001 110010`.

### Clefs faibles

Si tous les bits de $C_0$ sont identiques, et tous ceux de $D_0$ aussi, les rotations ne changent rien : les **16 sous-clefs sont égales**. Or déchiffrer = utiliser les sous-clefs dans l’ordre inverse ; si elles sont toutes égales, déchiffrer est identique à chiffrer : $DES_K = DES_K^{-1}$. Chiffrer deux fois rend le clair ! Ces clefs sont dites **faibles** : `0101010101010101`, `FEFEFEFEFEFEFEFE`, `1F1F1F1F0E0E0E0E`, `E0E0E0E0F1F1F1F1`.

Des **paires de clefs semi-faibles** vérifient $DES_{K_1} = DES_{K_2}^{-1}$, comme (`E001E001F101F101`, `01E001E001F101F1`) : un double chiffrement avec elles rend le clair.

Plus généralement, si $C_0$ et $D_0$ sont **périodiques de période 7**, deux étapes dont les décalages cumulés sont congrus modulo 7 donnent la **même sous-clef** (voir l’annale 2024).

> [!ex] Attaque sur une ronde (TD 5)
> On connaît deux couples (6 bits d’entrée de $E(R)$, sortie de S1) : (`011111`, 9) et (`111011`, 6). Comme l’entrée de S1 est $E(R) \oplus k$, chaque antécédent possible de la sortie donne une clef candidate $k = \text{antécédent} \oplus E(R)$.
> - Les entrées de S1 donnant 9 sont `011010`, `011001`, `110100`, `101011` ; xorées avec `011111` : `000101`, `000110`, `101011`, `110100`.
> - Pour 6 : entrées `010100`, `010011`, `101010`, `111101` ; xorées avec `111011` : `101111`, `101000`, `010001`, `000110`.
> - **Intersection** : les 6 premiers bits de $k_1$ sont `000110`.

## Après le DES

- **56 bits, c’est trop peu** : $2^{56} \approx 7 \times 10^{16}$ clefs. En **1997**, des milliers d’ordinateurs coordonnés ont cassé un DES par recherche exhaustive ; aujourd’hui une machine dédiée le fait en quelques heures.
- **AES** (*Advanced Encryption Standard*, NIST, **2000**), alias **Rijndael** (Daemen et Rijmen) : blocs de 128 bits, clefs de 128, 192 ou 256 bits ; ce n’est pas un réseau de Feistel mais un réseau de substitutions-permutations sur les octets.
- **Triple DES** : $DES_{k_1} \circ DES_{k_2}^{-1} \circ DES_{k_1}$, avec une clef de $2 \times 56 = 112$ bits. Avec $k_2 = k_1$, les deux premières opérations s’annulent et on retrouve le DES simple (compatibilité avec les anciens équipements).
- **Pourquoi pas un double DES ?** Il est vulnérable à l’**attaque par le milieu** (*meet-in-the-middle*), à clair connu :

```mermaid
%% Attaque par le milieu sur le double DES : on se rejoint au milieu
flowchart LR
  X["clair x"] -- "chiffrer avec<br/>les 2⁵⁶ clefs k₁" --> M["valeurs<br/>intermédiaires"]
  Y["chiffré y"] -- "déchiffrer avec<br/>les 2⁵⁶ clefs k₂" --> M
  M --> T["une valeur commune<br/>donne (k₁, k₂)"]
  classDef acc fill:#fffff6,stroke:#00000e
  class M acc
```

On chiffre le clair avec toutes les $k_1$ (on stocke les résultats), on déchiffre le chiffré avec toutes les $k_2$, et on cherche une valeur commune. Coût ≈ $2 \times 2^{56}$ opérations, à peine plus qu’un DES simple (mais beaucoup de mémoire), au lieu des $2^{112}$ espérés.

## Les modes de chaînage

Un message long est découpé en blocs $x_1, \dots, x_n$ de 64 bits. Comment les chiffrer ? Le **vecteur d’initialisation** $IV$ (*initial value*) n’est pas secret mais doit être différent pour chaque message.

| Mode | Chiffrement | Déchiffrement |
|---|---|---|
| **ECB** | $y_i = DES_k(x_i)$ | $x_i = DES_k^{-1}(y_i)$ |
| **CBC** | $y_i = DES_k(x_i \oplus y_{i-1})$, $y_0 = IV$ | $x_i = DES_k^{-1}(y_i) \oplus y_{i-1}$ |
| **CFB** | $y_i = x_i \oplus DES_k(y_{i-1})$, $y_0 = IV$ | $x_i = y_i \oplus DES_k(y_{i-1})$ |
| **OFB** | $z_i = DES_k(z_{i-1})$, $z_0 = IV$, $y_i = x_i \oplus z_i$ | $x_i = y_i \oplus z_i$ |

```svg ECB chiffre chaque bloc séparément ; CBC mélange chaque bloc au chiffré précédent
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 260" width="740">
<defs><marker id="ah-mo1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<text x="10" y="20" style="font-weight:bold">ECB</text>
<rect x="40" y="30" width="60" height="26" class="box"/><text x="70" y="48" text-anchor="middle" class="small">x₁</text>
<rect x="140" y="30" width="60" height="26" class="box"/><text x="170" y="48" text-anchor="middle" class="small">x₂</text>
<rect x="240" y="30" width="60" height="26" class="box"/><text x="270" y="48" text-anchor="middle" class="small">x₃</text>
<rect x="40" y="70" width="60" height="26" class="acc"/><text x="70" y="88" text-anchor="middle" class="small">DESₖ</text>
<rect x="140" y="70" width="60" height="26" class="acc"/><text x="170" y="88" text-anchor="middle" class="small">DESₖ</text>
<rect x="240" y="70" width="60" height="26" class="acc"/><text x="270" y="88" text-anchor="middle" class="small">DESₖ</text>
<rect x="40" y="110" width="60" height="26" class="box2"/><text x="70" y="128" text-anchor="middle" class="small">y₁</text>
<rect x="140" y="110" width="60" height="26" class="box2"/><text x="170" y="128" text-anchor="middle" class="small">y₂</text>
<rect x="240" y="110" width="60" height="26" class="box2"/><text x="270" y="128" text-anchor="middle" class="small">y₃</text>
<path d="M70,56 L70,68" class="ln" marker-end="url(#ah-mo1)"/><path d="M170,56 L170,68" class="ln" marker-end="url(#ah-mo1)"/><path d="M270,56 L270,68" class="ln" marker-end="url(#ah-mo1)"/>
<path d="M70,96 L70,108" class="ln" marker-end="url(#ah-mo1)"/><path d="M170,96 L170,108" class="ln" marker-end="url(#ah-mo1)"/><path d="M270,96 L270,108" class="ln" marker-end="url(#ah-mo1)"/>
<text x="40" y="160" class="small t-ko">x₁ = x₃ ⇒ y₁ = y₃ : les motifs restent visibles</text>
<text x="360" y="20" style="font-weight:bold">CBC</text>
<rect x="360" y="30" width="40" height="26" class="warn"/><text x="380" y="48" text-anchor="middle" class="small">IV</text>
<rect x="430" y="30" width="60" height="26" class="box"/><text x="460" y="48" text-anchor="middle" class="small">x₁</text>
<rect x="560" y="30" width="60" height="26" class="box"/><text x="590" y="48" text-anchor="middle" class="small">x₂</text>
<circle cx="460" cy="78" r="10" class="box"/><text x="460" y="83" text-anchor="middle">⊕</text>
<circle cx="590" cy="78" r="10" class="box"/><text x="590" y="83" text-anchor="middle">⊕</text>
<rect x="430" y="104" width="60" height="26" class="acc"/><text x="460" y="122" text-anchor="middle" class="small">DESₖ</text>
<rect x="560" y="104" width="60" height="26" class="acc"/><text x="590" y="122" text-anchor="middle" class="small">DESₖ</text>
<rect x="430" y="150" width="60" height="26" class="box2"/><text x="460" y="168" text-anchor="middle" class="small">y₁</text>
<rect x="560" y="150" width="60" height="26" class="box2"/><text x="590" y="168" text-anchor="middle" class="small">y₂</text>
<path d="M460,56 L460,66" class="ln" marker-end="url(#ah-mo1)"/><path d="M590,56 L590,66" class="ln" marker-end="url(#ah-mo1)"/>
<path d="M380,56 L380,78 L448,78" class="ln" marker-end="url(#ah-mo1)"/>
<path d="M460,88 L460,102" class="ln" marker-end="url(#ah-mo1)"/><path d="M590,88 L590,102" class="ln" marker-end="url(#ah-mo1)"/>
<path d="M460,130 L460,148" class="ln" marker-end="url(#ah-mo1)"/><path d="M590,130 L590,148" class="ln" marker-end="url(#ah-mo1)"/>
<path d="M490,163 L525,163 L525,78 L578,78" class="ln" marker-end="url(#ah-mo1)"/>
<text x="400" y="205" class="small t-ok">chaque bloc dépend de tous les précédents :</text>
<text x="400" y="223" class="small t-ok">deux blocs clairs égaux donnent des chiffrés différents</text>
</svg>
```

- **ECB** : simple et parallélisable, mais **deux blocs clairs identiques donnent deux blocs chiffrés identiques** : on peut dresser un dictionnaire (*code book*), et les motifs du clair restent visibles. À éviter.
- Les trois autres modes **masquent** chaque bloc par le chiffré précédent, ou par la suite des chiffrés de l’IV.
- **CFB** et **OFB** n’utilisent que $DES_k$ (jamais $DES_k^{-1}$) : ils fonctionnent comme un **chiffrement à flot** et permettent de déchiffrer au fur et à mesure. En OFB, le masque $z_i$ ne dépend pas du message : il peut être précalculé.
- **CBC** et **CFB** permettent un **déchiffrement en parallèle** : chaque bloc ne dépend que de deux chiffrés reçus.

> [!ex] L’image chiffrée (annale 2025)
> Une image brute (4 octets par pixel) chiffrée en DES : un bloc de 64 bits = **2 pixels**. Dans les zones de couleur uniforme, tous les blocs sont identiques : en **ECB**, ils donnent tous le même chiffré, et les **contours de l’image restent visibles**. L’image qui ressemble à un bruit uniforme a été chiffrée en mode chaîné (CBC…).

> [!exam] À retenir
> - Feistel : $L_i = R_{i-1}$, $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$ ; déchiffrer = même schéma, sous-clefs inversées, $f$ jamais inversée.
> - DES : blocs de 64, clef de 56 (+ 8 bits de parité impaire), 16 rondes, sous-clefs de 48 ; boîte S 6 → 4 (ligne = bits extrêmes, colonne = bits du milieu).
> - Rotations : 1 cran aux étapes 1, 2, 9, 16, sinon 2 ; cumul 28 = un tour.
> - Clefs faibles : sous-clefs toutes égales ⇒ $DES_K = DES_K^{-1}$. Double DES : attaque par le milieu ; triple DES : 112 bits.
> - ECB : blocs identiques → chiffrés identiques ; CBC/CFB/OFB avec IV.
