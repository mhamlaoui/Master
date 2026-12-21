@@ ch=td5 lv=1 src="TD5"
Dans une clef DES, combien de 1 doit contenir chaque octet ?
@ok Un nombre impair
@no Un nombre pair, selon cette hypothèse de départ
@no Exactement 4
@no Aucune contrainte
@x
Le dernier bit de chaque octet est un bit de **parité impaire**.

@@ ch=td5 lv=2 src="TD5"
L’octet `C0` d’une clef DES a une parité incorrecte. Par quel octet le remplace-t-on ?
@ans C1
@x
`C0` = `1100 0000` contient 2 uns (pair) : on inverse le dernier bit, `1100 0001` = `C1`.

@@ ch=td5 lv=2 src="TD5"
Appliquée à un texte de 64 caractères écrit en lignes dans une grille 8 × 8, la permutation IP revient à…
@ok Une transposition rectangulaire : relire les colonnes 2, 4, 6, 8, 1, 3, 5, 7 de bas en haut
@no Une substitution monoalphabétique
@no Un chiffrement de Vigenère de clef 8
@no Relire les lignes dans l’ordre inverse
@x
La 1ʳᵉ ligne de IP (58, 50, …, 2) est la colonne 2 lue de bas en haut, etc.

@@ ch=td5 lv=2 src="TD5"
Pour calculer $K_1$, de combien de crans tourne-t-on $C_0$ et $D_0$ ?
@num 1
@x
Un cran aux étapes 1, 2, 9 et 16, deux crans aux autres. On tourne **séparément** chaque moitié de 28 bits, puis on applique PC2.

@@ ch=td5 lv=2 src="TD5"
$R$ = `AF3216A3` et $K_1$ commence par `B2`. Quelle est l’entrée (6 bits) de la boîte S1 ?
@ans 011001
@x
$E(R)$ commence par le bit 32 de $R$ (1) puis les bits 1 à 5 (`10101`) : `110101`. Les 6 premiers bits de $K_1$ sont `101100`. XOR : `011001`, et S1 donne 9.

@@ ch=td5 lv=3 src="TD5"
Pourquoi une clef dont $C_0$ et $D_0$ sont constants vérifie-t-elle $DES_K = DES_K^{-1}$ ?
@ok Les rotations ne changent rien, donc les 16 sous-clefs sont égales, et la liste inversée (déchiffrement) est la même
@no Parce que PC1 annule la clef
@no Parce que les boîtes S deviennent l’identité
@no Parce que IP et IP⁻¹ se compensent
@x
Déchiffrer = même algorithme avec les sous-clefs dans l’ordre inverse.

@@ ch=td5 lv=3 src="TD5"
Si $C_0$ = `0101…01`, pourquoi $C_i \oplus C_{17-i}$ = `111…1` ?
@ok Les décalages cumulés $s_i$ et $s_{17-i}$ diffèrent d’un nombre impair, et tourner un mot alterné d’un nombre impair de crans donne son complémentaire
@no Parce que $C_{17-i} = C_i$
@no Parce que PC2 inverse les bits
@no Parce que 28 est pair
@x
$s_{17-i} - s_i$ vaut 27, 25, 21, 17, 13, 9, 5, 1 : toujours impair.

@@ ch=td5 lv=2 src="TD5"
En mode OFB, de quoi a besoin le destinataire pour déchiffrer ?
@ok De $DES_k$ seulement, pour recalculer la suite des masques à partir de l’IV
@no De $DES_k^{-1}$
@no Des blocs clairs précédents, dans tous les cas de figure, la plupart du temps
@no D’aucune clef
@x
$x_i = y_i \oplus z_i$ avec $z_1 = DES_k(IV)$ et $z_{i+1} = DES_k(z_i)$.

@@ ch=td5 lv=2 src="TD5"
Quelle est la formule de déchiffrement du mode CBC ?
@ok $x_i = DES_k^{-1}(y_i) \oplus y_{i-1}$
@no $x_i = DES_k(y_i) \oplus y_{i-1}$
@no $x_i = DES_k^{-1}(y_i \oplus y_{i-1})$
@no $x_i = y_i \oplus DES_k(y_{i-1})$
@x
On isole $x_i$ dans $y_i = DES_k(x_i \oplus y_{i-1})$ : d’abord $DES_k^{-1}$, puis le XOR.

@@ ch=td6 lv=1 src="TD6"
Combien y a-t-il de chiffrements linéaires $x \mapsto ax \bmod 26$ inversibles ?
@num 12
@x
$a$ impair et non multiple de 13 : 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25.

@@ ch=td6 lv=2 src="TD6"
Que vaut $7690^{-2} \bmod 9987$ ?
@num 13
@x
$7690^{-1} \equiv 100$ (Euclide étendu), puis $100^2 = 10\,000 = 9987 + 13$.

@@ ch=td6 lv=2 src="TD6"
Quel est l’inverse modulo 26 de $\begin{pmatrix} 13 & 4 \\ 6 & 13 \end{pmatrix}$ ?
@ok $\begin{pmatrix} 13 & 24 \\ 10 & 13 \end{pmatrix}$
@no $\begin{pmatrix} 13 & 22 \\ 20 & 13 \end{pmatrix}$
@no $\begin{pmatrix} 13 & 4 \\ 6 & 13 \end{pmatrix}$
@no Elle n’est pas inversible de manière tout à fait systématique
@x
$\det = 145 \equiv 15$, $15^{-1} = 7$, puis $7 \times \begin{pmatrix} 13 & -4 \\ -6 & 13 \end{pmatrix} \bmod 26$.

@@ ch=td6 lv=3 src="TD6"
`conversation` est chiffré en `SUDOOLOSZHIB` par Hill 2 × 2. Quelle est la première ligne de la clef ?
@ok (21, 2)
@no (1, 5)
@no (1, 4)
@no (5, 3)
@x
Avec les blocs `nv`, `er` (matrice inversible, $\det \equiv 7$) : $K = C M^{-1} = \begin{pmatrix} 21 & 2 \\ 1 & 5 \end{pmatrix}$.

@@ ch=td6 lv=2 src="TD6"
Que vaut $3^{5032} \bmod 50$ ?
@num 41
@x
$\varphi(50) = 20$, $5032 = 251 \times 20 + 12$, donc $3^{5032} \equiv 3^{12} = 531\,441 \equiv 41$.

@@ ch=td6 lv=2 src="TD6"
Nombre maximal de multiplications de l’exponentiation rapide pour $x^n$ ?
@ok $2\lfloor \log_2 n \rfloor$
@no $\lfloor \log_2 n \rfloor$
@no $n - 1$
@no $\sqrt n$
@x
Un carré par bit après le premier, plus une multiplication par bit à 1.

@@ ch=td6 lv=3 src="TD6"
$n = 493$, $e = 3$ : plus petit $k$ tel que $m^{3^k} \equiv m$ pour tout $m$ (attaque cyclique) ?
@num 12
@x
$493 = 17 \times 29$ ; il faut $3^k \equiv 1$ modulo 16 (ordre 4) et modulo 28 (ordre 6) : $\text{ppcm}(4, 6) = 12$.

@@ ch=td6 lv=2 src="TD6"
Pour $n = pq$ avec $q = p + 2$, que vaut $n + 1$ ?
@ok $(p + 1)^2$
@no $p^2 + 2$
@no $(p + 2)^2$
@no $2p + 1$
@x
$p(p + 2) + 1 = p^2 + 2p + 1$ : une racine carrée suffit à factoriser.
