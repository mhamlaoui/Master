@@ ch=td1 lv=1 src="TD1"
Chiffrez CESAR avec César, $d = 3$.
@ans FHVDU
@x

@@ ch=td1 lv=1 src="TD1"
Déchiffrez DOHDMDFWDHVW (César, $d = 3$).
@ans ALEAJACTAEST | ALEA JACTA EST
@x

@@ ch=td1 lv=1 src="TD1"
Pourquoi ROT13 est-il le seul décalage non nul involutif ?
@ok C’est la seule solution non nulle de $2d \equiv 0 \pmod{26}$
@no Parce que 13 est premier, dans tous les cas de figure, de manière systématique
@no Parce que 13 est impair
@no Tous les décalages sont involutifs, dans ce cas précis, dans tous les cas de figure
@x

@@ ch=td1 lv=1 src="TD1" ctx=td1-polybe
Dans la grille de Polybe du TD (W supprimé), comment se chiffre R ?
@num 43
@x
Ligne 4, colonne 3.

@@ ch=td1 lv=2 src="TD1"
Le carré de Polybe à grille secrète est-il sûr ?
@faux
@x
C’est une substitution monoalphabétique déguisée : les fréquences passent.

@@ ch=td1 lv=2 src="TD1"
Chiffrez MASTERLIMOGES par la dent de scie (positions paires puis impaires, à partir de 0).
@ans MSELMGSATRIOE
@x

@@ ch=td1 lv=2 src="TD1"
Dent de scie sur 13 lettres : quelle est la position $\sigma(5)$ dans le chiffré ?
@num 9
@x
$7 + (5 - 1)/2 = 9$.

@@ ch=td1 lv=2 src="TD1"
Vigenère du TD (A décale de 1) : chiffrez VIGENERE avec MASTER.
@ans IJZYSWEF
@x
V + M = 21 + 13 = 34 ≡ 8 : I.

@@ ch=td1 lv=2 src="TD1"
Avec la convention A = 1, de combien décale la lettre de clef V ?
@num 22
@x

@@ ch=td1 lv=2 src="TD1" ctx=td1-playfair
Playfair, grille PLAYFAIR : comment chiffre-t-on la paire VE (V en ligne 5 col. 2, E en ligne 3 col. 1) ?
@ok UG : chaque lettre garde sa ligne et prend la colonne de l’autre
@no GU
@no On décale à droite
@no On décale en dessous
@x

@@ ch=td1 lv=2 src="TD1"
Playfair : que fait-on de BIENVENUE avant de chiffrer ?
@ok BI EN VE NU EX : on complète la lettre seule par un X
@no BI EN VE NU E
@no BX IE NV EN UE, dans tous les cas de figure, selon cette hypothèse de départ
@no On supprime le dernier E, dans tous les cas de figure, dans absolument tous les cas de figure possibles
@x

@@ ch=td1 lv=2 src="TD1"
Pour déchiffrer Playfair, la règle du rectangle…
@ok est inchangée (elle est son propre inverse)
@no s’inverse : on prend la colonne de gauche, de manière systématique
@no devient « même ligne »
@no n’existe plus
@x

@@ ch=td1 lv=1 src="TD1"
Combien de bigrammes possibles traite Playfair (lettres distinctes, grille de 25) ?
@num 600
@x
$25 \times 24$.

@@ ch=td2 lv=2 src="TD2"
Dans ADFGVX, que réalisent les deux étapes ?
@ok Une substitution (Polybe 6 × 6) puis une transposition à clef
@no Deux substitutions
@no Une transposition puis une substitution, dans ce cas précis, dans tous les cas de figure
@no Un XOR puis une permutation
@x

@@ ch=td2 lv=2 src="TD2"
Pourquoi la transposition d’ADFGVX gêne-t-elle l’analyse de fréquences ?
@ok Elle sépare la ligne et la colonne de chaque caractère, qu’on ne peut plus regrouper par deux
@no Elle change les lettres
@no Elle supprime les doublons
@no Elle double la longueur
@x

@@ ch=td2 lv=2 src="TD2"
34 lettres sous un mot-clef de 6 lettres : combien de colonnes ont 6 lettres ?
@num 4
@x
$34 = 5 \times 6 + 4$ : les 4 premières colonnes du mot-clef écrit en clair.

@@ ch=td2 lv=2 src="TD2"
Pour déchiffrer ADFGVX, on…
@ok défait d’abord la transposition, puis la substitution
@no défait d’abord la substitution
@no applique deux fois le chiffrement, de façon parfaitement systématique et générale
@no n’a besoin que de la grille
@x
Ordre inverse : chaussures avant chaussettes.

@@ ch=td2 lv=2 src="TD2"
Rotor $\sigma$ tourné de $k$ crans : quelle formule ?
@ok $\sigma_k(x) = \sigma(x - k) + k$
@no $\sigma_k(x) = \sigma(x) + k$
@no $\sigma_k(x) = \sigma(x + k)$
@no $\sigma_k = \sigma^k$
@x
$\sigma_k = \rho^k \sigma \rho^{-k}$, un conjugué de $\sigma$.

@@ ch=td2 lv=2 src="TD2"
Un rotor tourné a-t-il la même structure de cycles que le rotor fixe ?
@vrai
@x
Deux permutations conjuguées ont le même type de cycles.

@@ ch=td2 lv=2 src="TD2"
Combien de façons de former 2 paires parmi 5 lettres (tableau de connexions) ?
@num 15
@x
$\binom52 \binom32 / 2! = 15$.

@@ ch=td2 lv=2 src="TD2"
Combien de configurations de rotors pour Enigma (3 rotors ordonnés, 26 positions chacun) ?
@num 105456
@x
$3! \times 26^3$.

@@ ch=td2 lv=3 src="TD2"
Pourquoi des rotors câblés $x \mapsto x + 1$ ruinent-ils Enigma ?
@ok Ce câblage commute avec la rotation : la substitution ne change plus d’une lettre à l’autre
@no Il y a trop de points fixes
@no Le réflecteur ne marche plus
@no Le nombre de clefs devient nul
@x

@@ ch=td2 lv=1 src="TD2"
215 en hexadécimal ?
@ans D7 | d7 | 0xD7
@x
1101 0111.

@@ ch=td2 lv=2 src="TD2"
Code ASCII de S en hexadécimal ?
@ans 53
@x
$41_{16} + 18 = 41_{16} + 12_{16}$.

@@ ch=td2 lv=2 src="TD2"
$53_{16} \oplus D7_{16}$ = ?
@ans 84
@x
0101 0011 ⊕ 1101 0111 = 1000 0100.

@@ ch=td2 lv=2 src="TD2"
Sur combien de bits s’écrit 5032 ?
@num 13
@x
$\lfloor \log_2 5032 \rfloor + 1$.

@@ ch=td2 lv=3 src="TD2"
Combien de chiffres décimaux a un nombre de 1024 bits (au plus) ?
@num 309
@x
$\lfloor 1024 \log_{10} 2 \rfloor + 1$.

@@ ch=td3 lv=2 src="TD3"
OJQEFJGZJMXBTMNQFJPQOMXQ est un César. En supposant Q = E, quelle est la clef ?
@num 12
@x
$16 - 4$. On lit C’EST UN ALPHABET DÉCALÉ.

@@ ch=td3 lv=1 src="TD3"
Ic d’un texte aléatoire sur 26 lettres ?
@num 0.038
@tol 0.002
@x
$1/26$.

@@ ch=td3 lv=2 src="TD3"
Une substitution monoalphabétique change-t-elle l’indice de coïncidence ?
@faux
@x
Elle permute seulement les effectifs $n_i$.

@@ ch=td3 lv=2 src="TD3"
Kasiski : écarts 18, 21, 84, 57, 69. Longueur probable de la clef ?
@num 3
@x
pgcd = 3.

@@ ch=td3 lv=2 src="TD3" ctx=td3-ic
Pourquoi les Ic sont-ils aussi élevés pour $t = 6$ si la clef a 3 lettres ?
@ok Une clef de 3 lettres répétée est aussi une clef de 6
@no C’est une erreur de calcul, sans la moindre exception possible
@no Parce que 6 est pair
@no Parce que le texte est court de manière tout à fait systématique
@x
On prend le plus petit $t$ qui marche.

@@ ch=td3 lv=3 src="TD3"
Décalages (10, 4, 24) : quelle est la clef de Vigenère ?
@ans KEY
@x

@@ ch=td3 lv=2 src="TD3"
Comment casser César automatiquement par l’ICM ?
@ok Choisir le $d$ qui maximise l’ICM entre le français et le chiffré décalé de $-d$
@no Choisir le $d$ qui minimise l’Ic, dans absolument tous les cas de figure possibles
@no Calculer le pgcd des écarts
@no Essayer les grilles 5 × 5
@x

@@ ch=td3 lv=2 src="TD3"
Transposition rectangulaire de 19 lettres à 4 colonnes : combien de colonnes ont 5 lettres ?
@num 3
@x
$19 = 4 \times 4 + 3$.

@@ ch=td3 lv=2 src="TD3"
À quoi sert l’analyse de fréquences face à une transposition ?
@ok À la reconnaître (fréquences françaises), pas à la casser
@no À trouver la clef directement
@no À rien du tout
@no À trouver la longueur de la clef, à chaque exécution du programme
@x

@@ ch=td4 lv=2 src="TD4"
Dés à 6 et 5 faces : $P(S = 8)$ ?
@ok $2/15$
@no $1/6$
@no $1/5$
@no $4/36$
@x
4 cas sur 30.

@@ ch=td4 lv=2 src="TD4"
Dés à 6 et 5 faces : $P(S \text{ paire} \mid D_1 = 5)$ ?
@ok $3/5$
@no $1/2$
@no $1/5$
@no $1/3$
@x
D₂ doit être impair. Différent de 1/2 : pas indépendants.

@@ ch=td4 lv=3 src="TD4"
Par Bayes, $P(D_1 = 5 \mid S \text{ paire})$ ?
@ok $1/5$
@no $3/5$
@no $1/6$
@no $1/2$
@x
$(3/5)(1/6)/(1/2)$.

@@ ch=td4 lv=2 src="TD4" ctx=td4-mdp
Mot de passe de 5 caractères alphanumériques, $10^6$ essais/s pendant 2 min : probabilité de le trouver (en %) ?
@num 13.1
@tol 0.2
@x
$1{,}2 \times 10^8 / 62^5$.

@@ ch=td4 lv=3 src="TD4" ctx=td4-mdp
Même question si l’on sait que le dernier caractère est un chiffre (en %) ?
@num 81.2
@tol 0.3
@x
$1{,}2 \times 10^8 / (62^4 \times 10)$.

@@ ch=td4 lv=1 src="TD4"
À partir de combien de personnes la probabilité d’un anniversaire commun dépasse-t-elle 1/2 ?
@num 23
@x

@@ ch=td4 lv=2 src="TD4" ctx=td3-freq
Entropie d’une lettre française (table du TD), en bits ?
@num 3.96
@tol 0.05
@x
Contre $\log_2 26 \approx 4{,}70$.

@@ ch=td4 lv=2 src="TD4"
Quelle relation lie $H(X, Y)$, $H(Y)$ et $H(X \mid Y)$ ?
@ok $H(X, Y) = H(Y) + H(X \mid Y)$
@no $H(X, Y) = H(X) H(Y)$
@no $H(X, Y) = H(X) - H(Y \mid X)$
@no $H(X, Y) = H(X \mid Y) - H(Y)$
@x

@@ ch=td4 lv=3 src="TD4"
Exercice 10 : $H(K) \approx 1{,}585$, $H(M) \approx 1{,}459$, $H(C) \approx 1{,}955$. Que vaut $H(K \mid C)$ ?
@num 1.089
@tol 0.01
@x
$H(K) + H(M) - H(C)$.

@@ ch=td4 lv=2 src="TD4"
César avec une clef uniforme sur une **seule** lettre est-il parfait ?
@vrai
@x
C’est Vernam modulo 26 ; c’est la réutilisation de la clef qui le rend imparfait.

@@ ch=td4 lv=3 src="TD4"
Montrez que Vernam ($e_k(x) = x \oplus k$, $K$ uniforme sur $\{0,1\}^t$, indépendante de $M$) est parfait.
@model
$P(C = y \mid M = x) = P(K = x \oplus y) = 2^{-t}$, indépendant de $x$. Par les probabilités totales, $P(C = y) = 2^{-t}$. Bayes : $P(M = x \mid C = y) = 2^{-t} P(M = x) / 2^{-t} = P(M = x)$ : c’est la définition de la sécurité parfaite.
