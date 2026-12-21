@@ ch=intro
Déchiffrer / décrypter
@back
**Déchiffrer** : retrouver le clair **avec** la clef (Bob). **Décrypter** : le retrouver **sans** la clef, par cryptanalyse (Charlie).

@@ ch=intro
Principe de Kerckhoffs
@back
La sécurité ne doit reposer **que sur le secret de la clef** ; l’algorithme peut être public (1883). « On connaît le procédé… » → Kerckhoffs.

@@ ch=intro
Formalisation d’un cryptosystème
@back
$(\mathcal{P}, \mathcal{C}, \mathcal{K}, e_k, d_k)$ avec $d_k(e_k(x)) = x$. $e_k$ injective donc $|\mathcal{C}| \ge |\mathcal{P}|$.

@@ ch=intro
Types d’attaques
@back
Chiffrés seuls · clairs connus · clairs choisis (statique, adaptative) · chiffrés choisis. Résultats : cassage complet (clef), global ($d_k$), local (un clair), partiel.

@@ ch=intro
Les trois usages
@back
**Intégrité** (hachage) · **authenticité** (clef privée de l’expéditeur) · **confidentialité** (clef publique du destinataire). Signature = authenticité prouvable à un tiers.

@@ ch=transposition
Transposition
@back
Permute les **positions** des lettres. Fréquences **inchangées** : l’analyse fréquentielle ne casse pas (elle identifie seulement une transposition).

@@ ch=transposition
Transposition rectangulaire
@back
Écrire en lignes dans $k$ lignes, lire en colonnes. Position $n = dq + r$ → $kr + q$. Décrypter : diviseurs de $\ell$, colonnes de $k$ lettres, relire en lignes.

@@ ch=transposition
Transposition à mot-clef
@back
Colonnes lues dans l’**ordre alphabétique** du mot-clef. $d!$ clefs pour $d$ colonnes (24 pour $d = 4$) : recherche exhaustive + bigrammes.

@@ ch=substitution
César et ROT13
@back
$e_k(x) = x + k \bmod 26$ ; 26 clefs ; César : $k = 3$. ROT13 est une involution (chiffrer = déchiffrer).

@@ ch=substitution
Chiffrement affine
@back
$e(x) = k_1 + k_2 x \bmod 26$, $k_2 \in \{1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25\}$ ; $26 \times 12 = 312$ clefs ; $d(y) = (y - k_1)k_2^{-1}$.

@@ ch=substitution
Inverses modulo 26
@back
1↔1 · 3↔9 · 5↔21 · 7↔15 · 11↔19 · 17↔23 · 25↔25.

@@ ch=substitution
Substitution quelconque
@back
$26! \approx 4 \times 10^{26}$ clefs : exhaustif impossible, mais **analyse fréquentielle** (Al Kindi) : E ≈ 17 %, puis A, S, I, N, T, R. Clairs connus → cassage immédiat.

@@ ch=substitution
Polybe, Playfair, ADFGVX
@back
**Polybe** : lettre → (ligne, colonne), monoalphabétique, double la longueur. **Playfair** : bigrammes (ligne → droite, colonne → dessous, sinon coins). **ADFGVX** : substitution 6×6 + transposition à mot-clef.

@@ ch=substitution
Chiffrement de Hill
@back
$C = KM \bmod 26$ par blocs, $\det K$ premier avec 26. $K^{-1} = \det^{-1}\begin{pmatrix} d & -b \\ -c & a\end{pmatrix}$. Linéaire → cassé par clairs connus.

@@ ch=vigenere
Vigenère
@back
$y_j = x_j + k_{j \bmod t}$ ; polyalphabétique. Cours : A = 0 ; TD : A = 1. Clef de longueur 1 = César.

@@ ch=vigenere
Kasiski
@back
Séquences répétées dans le chiffré → la longueur de clef divise le **pgcd des écarts**. Puis $t$ sous-messages = $t$ César.

@@ ch=vigenere
Indice de coïncidence
@back
$I_c = \sum n_i(n_i - 1)/(n(n-1))$. Aléatoire ≈ 0,038 ; français ≈ 0,076 ; anglais 0,066. Invariant par substitution.

@@ ch=vigenere
Indice de coïncidence mutuelle
@back
$I_c(x, x') = \sum n_i n'_i / (nn')$ : proche de 0,076 si même décalage → donne les écarts entre lettres de clef.

@@ ch=vigenere
Masque jetable
@back
Clef **aussi longue** que le message, **aléatoire**, **usage unique** → sécurité parfaite. En binaire : XOR, chiffrer = déchiffrer.

@@ ch=vigenere
Tailles en bits
@back
Bits de $N$ : $\lfloor \log_2 N \rfloor + 1$ (5032 → 13). $D$ chiffres ≈ $3{,}32\,D$ bits ; 1024 bits ≈ 309 chiffres. ASCII : 7 bits, A = 0x41.

@@ ch=enigma
Nombre de clefs d’Enigma
@back
Rotors : $3! \times 26^3 = 105\,456$. Tableau 6 paires : $26!/(6!\,2^6\,14!) \approx 10^{11}$. Total $\approx 10^{16}$.

@@ ch=enigma
Réflecteur d’Enigma
@back
Chiffrer = déchiffrer (même réglage) ; une lettre n’est **jamais** chiffrée en elle-même (faiblesse).

@@ ch=enigma
Rejewski
@back
Clef de message doublée (`ULJULJ`) → liens 1re/4e lettre → cycles dont les longueurs ne dépendent que des rotors → catalogue, puis **bombe** (reprise par Turing).

@@ ch=enigma
Cycles de permutations
@back
$(1\ 3\ 2\ 4)$ : 1→3→2→4→1. Produit lu **de droite à gauche** : $(1\ 2\ 3\ 4)(1\ 3\ 2\ 4) = (1\ 4\ 2)$. Rotation d’un rotor = conjugaison.

@@ ch=information
Entropie
@back
$H(X) = -\sum p_i \log_2 p_i$ ; $0 \le H \le \log_2 n$, maximum pour la loi uniforme. Pièce : 1 bit ; dé : 2,585 bits.

@@ ch=information
Entropies à deux variables
@back
$H(X, Y) = H(X \mid Y) + H(Y)$ ; $H(X, Y) \le H(X) + H(Y)$ et $H(X \mid Y) \le H(X)$, égalités ssi indépendance.

@@ ch=information
Sécurité parfaite
@back
$p(P = x \mid C = y) = p(P = x)$ ⟺ $H(P \mid C) = H(P)$. Nécessite $|\mathcal{K}| \ge |\mathcal{C}| \ge |\mathcal{P}|$.

@@ ch=information
Théorème de Shannon
@back
Si $|\mathcal{K}| = |\mathcal{C}| = |\mathcal{P}|$ : parfait ⟺ clefs **équiprobables** et **une unique** clef envoie chaque $x$ sur chaque $y$.

@@ ch=information
Équivoque sur la clef
@back
$P$, $K$ indépendantes : $H(K \mid C) = H(K) + H(P) - H(C)$.

@@ ch=information
Paradoxe des anniversaires
@back
23 personnes → plus d’une chance sur deux d’une date commune. Empreinte de $\ell$ bits → collision en $\approx 2^{\ell/2}$ essais.

@@ ch=des
Feistel
@back
$L_i = R_{i-1}$, $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$, échange final. Déchiffrer : même schéma, sous-clefs **inversées** ; $f$ quelconque.

@@ ch=des
Paramètres du DES
@back
Blocs **64** bits · clef **56** + 8 de parité (impaire par octet) · **16** rondes · sous-clefs **48** bits · IP / IP⁻¹. NSA + IBM, 1977.

@@ ch=des
Fonction f du DES
@back
Expansion E (32 → 48) · ⊕ sous-clef · 8 boîtes S (6 → 4, ligne = bits extrêmes, colonne = 4 bits du milieu) · permutation P.

@@ ch=des
Diversification de la clef DES
@back
PC1 (56 bits, $C_0 D_0$) · rotations : 1 cran aux étapes **1, 2, 9, 16**, 2 sinon (cumul 1, 2, 4, 6, 8, 10, 12, 14, 15, 17, …, 28) · PC2 → 48 bits.

@@ ch=des
Clefs faibles
@back
$C_0$, $D_0$ constants → 16 sous-clefs égales → $DES_K = DES_K^{-1}$ (`0101…01`, `FEFE…FE`, `1F1F1F1F0E0E0E0E`, `E0E0E0E0F1F1F1F1`). Moitiés 7-périodiques → $k_1 = k_5 = k_9$.

@@ ch=des
Double et triple DES, AES
@back
Double DES : attaque **par le milieu**. Triple : $DES_{k_1} DES_{k_2}^{-1} DES_{k_1}$, 112 bits. AES (2000, Rijndael) : blocs 128, clefs 128/192/256.

@@ ch=des
Modes de chaînage
@back
**ECB** $y_i = E(x_i)$ · **CBC** $y_i = E(x_i \oplus y_{i-1})$ · **CFB** $y_i = x_i \oplus E(y_{i-1})$ · **OFB** $y_i = x_i \oplus z_i$, $z_i = E(z_{i-1})$. ECB : blocs identiques visibles.

@@ ch=flot
LFSR
@back
Clef = graine + coefficients ; $k_{i+n} = \sum c_{n-j} k_{i+j} \bmod 2$. Période $\le 2^n - 1$, atteinte si polynôme **primitif**. Graine non nulle.

@@ ch=flot
Attaque d’un LFSR
@back
Clair connu : $k = x \oplus y$ ; $n$ bits = graine ; $n$ bits de plus = système linéaire → coefficients. Berlekamp-Massey sans connaître $n$.

@@ ch=flot
RC4
@back
Rivest 1987, table de 256 octets (permutation), SSL/TLS et WEP ; biais statistiques → abandonné.

@@ ch=arithmetique
Euclide étendu et Bézout
@back
pgcd = dernier reste non nul ; en remontant : $au + bv = \text{pgcd}(a, b)$. $a$ inversible mod $n$ ⟺ pgcd = 1, et $a^{-1} = u$.

@@ ch=arithmetique
Indicatrice d’Euler
@back
$\varphi(p) = p - 1$ ; $\varphi(p^e) = (p-1)p^{e-1}$ ; multiplicative ; $\varphi(pq) = (p-1)(q-1)$.

@@ ch=arithmetique
Fermat et Euler
@back
$a^{p-1} \equiv 1 \pmod p$ ($p$ premier, $a$ premier avec $p$). $a^{\varphi(n)} \equiv 1 \pmod n$. On réduit les exposants modulo $\varphi(n)$.

@@ ch=arithmetique
Restes chinois
@back
$m, n$ premiers entre eux : $x \equiv a \bmod m$, $x \equiv b \bmod n$ a une solution unique mod $mn$ : $x = a\,nv + b\,mu$ avec $mu + nv = 1$.

@@ ch=arithmetique
Exponentiation rapide
@back
Bits de l’exposant : un carré par bit, une multiplication par bit à 1. $688^{79}$ : $79 = 64 + 8 + 4 + 2 + 1$.

@@ ch=rsa
Clefs RSA
@back
$n = pq$, $\varphi = (p-1)(q-1)$, $e \wedge \varphi = 1$, $d = e^{-1} \bmod \varphi$. Publique $(n, e)$, privée $d$. $c = m^e$, $m = c^d \bmod n$.

@@ ch=rsa
Exemple RSA du cours
@back
$p = 47$, $q = 71$, $n = 3337$, $\varphi = 3220$, $e = 79$, $d = 1019$ ; $688^{79} \equiv 1570$.

@@ ch=rsa
Sécurité de RSA
@back
$n \ge 1024$–2048 bits ; $p - q$ grand ; $p \pm 1$, $q \pm 1$ avec un grand facteur ; ordre de $e$ grand. Trouver $d$ ou $\varphi(n)$ ⟺ factoriser.

@@ ch=rsa
Signature RSA et falsification
@back
$s = m^{d_A} \bmod n_A$, vérif $s^{e_A} = m$. Falsification : $\mu = \sigma^{e_A}$. Remède : signer $h(m)$ (préimage difficile).

@@ ch=rsa
Attaques RSA du TD
@back
Lettres chiffrées une à une → table des 26 chiffrés (VANESSA). Attaque cyclique : rechiffrer jusqu’à boucler. Jumeaux : $n + 1 = (p+1)^2$.

@@ ch=rsa
El Gamal
@back
Logarithme discret. Publique $(G, g, h = g^x)$ ; chiffré $(g^r, m h^r)$ ; déchiffrement $c_2 (c_1^x)^{-1}$. Probabiliste.

@@ ch=hachage
Propriétés d’une fonction de hachage
@back
**Préimage** (sens unique) · **seconde préimage** (faible) · **collision** (forte). Forte ⟹ faible ; la collision est le problème le plus facile.

@@ ch=hachage
Merkle-Damgård
@back
Compléter, découper, $z_i = f(x_i \| z_{i-1})$ depuis $z_0$ public ; empreinte $z_n$. $f$ résistante → $h$ résistante.

@@ ch=hachage
SHA-1
@back
NIST 1995, blocs **512**, empreinte **160**, 80 étapes. Bourrage : 1, $z \equiv 447 - t \pmod{512}$ zéros, longueur sur 64 bits. Cassée → SHA-2, SHA-3.

@@ ch=annales
Annale 2024 : RSA (95, 25)
@back
$\varphi = 72$, $d = 49 = 25^2 \bmod 72$, $25^3 \equiv 1$ : $c^{e^2} = m$, rechiffrer deux fois décrypte (attaque cyclique).

@@ ch=annales
Annale 2025 : RSA 3737
@back
$\varphi = 3600 = 2^4 3^2 5^2$, $e = 17$ correct, $d = 2753$, $1009^{2753} \equiv 100$. Signature : $s = x^{2753} \bmod 3737$.

@@ ch=td1
Résultats du TD 1
@back
CESAR VAINCRA → FHVDU YDLQFUD · Polybe R = 43 · dent de scie MASTERLIMOGES → MSELMGSATRIOE · Vigenère (A = 1) VIGENERE/MASTER → IJZYSWEF · Playfair BIENVENUE/PLAYFAIR → CRNUUGUPKU.

@@ ch=td2
Rotor et tableau de connexions (TD 2)
@back
$\sigma_k(x) = \sigma(x-k)+k$ (conjugué) ; 2 paires parmi 5 : 15 ; $p$ paires parmi $n$ : $n!/((n-2p)!\,2^p\,p!)$ ; rotors $3!\times 26^3 = 105\,456$.

@@ ch=td3
Attaque d’un Vigenère (TD 3)
@back
Kasiski (pgcd des écarts) → Ic des sous-messages ≈ 0,075 → ICM relatifs puis absolus. Exemple : pgcd 3, clef KEY.

@@ ch=td4
Chiffres clefs du TD 4
@back
$62^5 \approx 9 \times 10^8$ ; 13,1 % puis 81,2 % ; 23 personnes ; lettre française 3,96 bits ; $H(K \mid C) = H(K) + H(M) - H(C)$.
