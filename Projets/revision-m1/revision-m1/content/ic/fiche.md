### Chiffrements classiques

| Chiffre | Chiffrement | Déchiffrement | Nombre de clefs |
|---|---|---|---|
| César | $y = x + k \bmod 26$ | $x = y - k$ | 26 |
| Affine | $y = ax + b \bmod 26$, $\text{pgcd}(a, 26) = 1$ | $x = a^{-1}(y - b)$ | $12 \times 26 = 312$ |
| Substitution | permutation $\sigma$ de l'alphabet | $\sigma^{-1}$ | $26! \approx 4 \cdot 10^{26}$ |
| Vigenère (clef de longueur $t$) | $y_i = x_i + k_{i \bmod t}$ | $x_i = y_i - k_{i \bmod t}$ | $26^t$ |
| Hill ($2 \times 2$) | $Y = KX \bmod 26$, $\det K$ inversible | $X = K^{-1} Y$ | |

**Inverses modulo 26** (seuls les $a$ impairs et $\neq 13$ sont inversibles) :

| $a$ | 1 | 3 | 5 | 7 | 9 | 11 | 15 | 17 | 19 | 21 | 23 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $a^{-1}$ | 1 | 9 | 21 | 15 | 3 | 19 | 7 | 23 | 11 | 5 | 17 | 25 |

Inverse d'une matrice $2 \times 2$ : $\begin{pmatrix} a & b \\ c & d \end{pmatrix}^{-1} = (ad - bc)^{-1} \begin{pmatrix} d & -b \\ -c & a \end{pmatrix} \bmod 26$.

### Cryptanalyse statistique

- Indice de coïncidence : $I_c = \sum_\ell \frac{n_\ell (n_\ell - 1)}{N(N-1)}$ ; ≈ **0,076** en français, **0,038** pour un texte aléatoire. Inchangé par une substitution.
- **Kasiski** : distances entre répétitions d'un même trigramme → la longueur de clef divise leur pgcd.
- Colonne $j$ d'un Vigenère = un César : on aligne la lettre la plus fréquente sur E.
- Français : E ≈ 15 %, puis A, S, I, T, N (≈ 7–8 %), R, U, L, O.

### Information

- Entropie : $H(X) = -\sum p_i \log_2 p_i$, maximale ($\log_2 n$) pour la loi uniforme.
- Secret parfait (Shannon) : $P(M = m \mid C = c) = P(M = m)$ ; masque jetable = clef aléatoire, aussi longue que le message, **jamais réutilisée**.
- Réutiliser une clef de flot : $c_1 \oplus c_2 = m_1 \oplus m_2$.

### DES

Bloc 64 bits, clef 64 bits dont 56 utiles (8 bits de parité), 16 rondes de Feistel :
$L_i = R_{i-1}$, $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$. Déchiffrer = mêmes rondes avec les sous-clefs dans l'ordre inverse.

$f$ : expansion E (32 → 48 bits), $\oplus\, k_i$, 8 boîtes S (6 → 4 bits), permutation P. Boîte S : **ligne** = bits $b_1 b_6$, **colonne** = $b_2 b_3 b_4 b_5$.

```text
S1    0  1  2  3  4  5  6  7  8  9 10 11 12 13 14 15
 0:  14  4 13  1  2 15 11  8  3 10  6 12  5  9  0  7
 1:   0 15  7  4 14  2 13  1 10  6 12 11  9  5  3  8
 2:   4  1 14  8 13  6  2 11 15 12  9  7  3 10  5  0
 3:  15 12  8  2  4  9  1  7  5 11  3 14 10  0  6 13

PC1  C : 57 49 41 33 25 17  9  1 58 50 42 34 26 18 10  2 59 51 43 35 27 19 11  3 60 52 44 36
     D : 63 55 47 39 31 23 15  7 62 54 46 38 30 22 14  6 61 53 45 37 29 21 13  5 28 20 12  4
PC2 : 14 17 11 24  1  5  3 28 15  6 21 10 23 19 12  4 26  8 16  7 27 20 13  2
      41 52 31 37 47 55 30 40 51 45 33 48 44 49 39 56 34 53 46 42 50 36 29 32
Rotations : 1 cran aux étapes 1, 2, 9, 16 ; 2 crans sinon (total 28)
```

| Mode | Chiffrement | Déchiffrement |
|---|---|---|
| ECB | $y_i = E_k(x_i)$ | $x_i = D_k(y_i)$ |
| CBC | $y_i = E_k(x_i \oplus y_{i-1})$, $y_0 = IV$ | $x_i = D_k(y_i) \oplus y_{i-1}$ |
| CFB | $y_i = x_i \oplus E_k(y_{i-1})$ | $x_i = y_i \oplus E_k(y_{i-1})$ |
| OFB | $z_i = E_k(z_{i-1})$, $y_i = x_i \oplus z_i$ | $x_i = y_i \oplus z_i$ |

Double DES : attaque par le milieu en $\approx 2^{57}$ ; triple DES (EDE) : 112 bits effectifs.

### Arithmétique et RSA

- Euclide étendu : $au + bv = \text{pgcd}(a, b)$ ; $a^{-1} \bmod n$ existe ssi $\text{pgcd}(a, n) = 1$.
- $\varphi(p) = p - 1$, $\varphi(pq) = (p-1)(q-1)$, $\varphi(p^k) = p^k - p^{k-1}$ ; Euler : $a^{\varphi(n)} \equiv 1 \pmod n$ si $\text{pgcd}(a, n) = 1$.
- Exponentiation rapide : au plus $2 \lfloor \log_2 e \rfloor$ multiplications.
- **RSA** : $n = pq$, $e \wedge \varphi(n) = 1$, $d = e^{-1} \bmod \varphi(n)$. Chiffrer $c = m^e \bmod n$, déchiffrer $m = c^d \bmod n$. Signer $s = h(m)^d \bmod n$, vérifier $s^e \equiv h(m)$. **Tout se calcule modulo $n$**, sauf $d$ (modulo $\varphi(n)$).

### Hachage

Résistance à la préimage (à partir de $h$, trouver $m$) ; à la seconde préimage (à partir de $m$, trouver $m' \neq m$ de même haché) ; aux collisions (trouver n'importe quels $m \neq m'$). Une fonction résistante aux collisions résiste aussi aux secondes préimages (trouver une seconde préimage fournirait une collision). Paradoxe des anniversaires : collision en $\approx 2^{n/2}$ essais pour un haché de $n$ bits.
