@@ ch=enigma lv=1
Quels sont les trois éléments du brouilleur d’Enigma ?
@ok Le tableau de connexions
@ok Les rotors
@ok Le réflecteur
@no Le carré de Polybe
@x
Clavier → brouilleur → écran d’ampoules.

@@ ch=enigma lv=2
Combien de dispositions (positions et ordres) offrent trois rotors d’Enigma ?
@num 105456
@x
$26^3 = 17\,576$ positions × $3! = 6$ ordres.

@@ ch=enigma lv=2
Quel composant d’Enigma rend la recherche exhaustive impossible ?
@ok Le tableau de connexions (environ $10^{11}$ façons d’apparier 6 paires)
@no Le réflecteur
@no Le clavier
@no Le tout premier rotor de la machine, celui situé le plus à droite, uniquement
@x
Total : $105\,456 \times 100\,391\,791\,500 \approx 10^{16}$ clefs.

@@ ch=enigma lv=2
Quelles sont les conséquences du réflecteur d’Enigma ?
@ok Chiffrer et déchiffrer sont la même opération (avec la même clef)
@ok Une lettre n’est jamais chiffrée en elle-même
@no Le chiffré est deux fois plus long
@no Les rotors ne tournent plus
@x
La seconde propriété est une faiblesse exploitée par les cryptanalystes.

@@ ch=enigma lv=2 src="TD2"
Combien y a-t-il de façons de former 2 paires (non ordonnées) parmi 5 lettres ?
@num 15
@x
$\binom52 \binom32 / 2! = 10 \times 3 / 2 = 15$.

@@ ch=enigma lv=2
Quelle erreur de procédure a permis à Rejewski de casser Enigma ?
@ok La clef de message de 3 lettres était envoyée deux fois, chiffrée avec la clef du jour
@no Les opérateurs utilisaient toujours la même clef du jour pendant un an
@no Le réflecteur était absent
@no Le tableau de connexions n’était pas utilisé
@x
Les lettres 1 et 4 (2 et 5, 3 et 6) chiffraient la même lettre : elles formaient des cycles.

@@ ch=enigma lv=3
Pourquoi les longueurs des cycles de Rejewski étaient-elles si utiles ?
@ok Elles ne dépendaient que de la disposition des rotors, pas du tableau de connexions
@no Elles donnaient directement le message clair
@no Elles révélaient le tableau de connexions
@no Elles indiquaient la date
@x
Un catalogue des 105 456 dispositions permettait de retrouver celle du jour.

@@ ch=enigma lv=1
Comment s’appelait la machine de cryptanalyse inventée par Rejewski et reprise par Turing ?
@ans bombe | la bombe
@x
Six machines Enigma en parallèle, une par ordre des rotors.

@@ ch=enigma lv=2
Que vaut le produit de cycles $(1\ 2\ 3\ 4)(1\ 3\ 2\ 4)$ (lu de droite à gauche) ?
@ok $(1\ 4\ 2)$
@no $(1\ 2\ 4\ 3)$
@no $\mathrm{id}$
@no $(1\ 3)(2\ 4)$
@x
1 → 3 → 4, 4 → 1 → 2, 2 → 4 → 1, 3 → 2 → 3.

@@ ch=enigma lv=2
Que vaut $(1\ 2\ 3\ 4)(1\ 2\ 3\ 4)$ ?
@ok $(1\ 3)(2\ 4)$
@no $(1\ 4\ 2)$
@no $\mathrm{id}$
@no $(1\ 2\ 3\ 4)$
@x
1 → 2 → 3, 3 → 4 → 1, 2 → 3 → 4, 4 → 1 → 2.

@@ ch=enigma lv=3 src="TD2"
Les trois rotors sont câblés en simple décalage ($1 \to 2, \dots, 26 \to 1$). Que devient Enigma ?
@ok Une substitution fixe : tourner les rotors ne change rien, l’analyse fréquentielle la casse
@no Un masque jetable parfait
@no Un Vigenère de période 17 576
@no Une machine impossible à déchiffrer
@x
La rotation (conjugaison par un décalage) laisse un décalage inchangé.

@@ ch=information lv=1
Quelle est l’entropie d’un lancer de pièce équilibrée ?
@num 1
@x
$-2 \times \frac12 \log_2 \frac12 = 1$ bit.

@@ ch=information lv=1
Quelle est l’entropie d’un lancer de dé équilibré à 6 faces (en bits) ?
@num 2.585 | 2,585
@tol 0.01
@x
$\log_2 6 \approx 2{,}585$.

@@ ch=information lv=2
Un dé à 4 faces a pour probabilités $\frac12, \frac14, \frac18, \frac18$. Quelle est son entropie ?
@num 1.75 | 1,75
@tol 0.001
@x
$\frac12 \cdot 1 + \frac14 \cdot 2 + 2 \cdot \frac18 \cdot 3 = \frac74$.

@@ ch=information lv=2
Pour une variable à $n$ valeurs, quand l’entropie est-elle maximale ?
@ok Quand la loi est uniforme ; elle vaut alors $\log_2 n$
@no Uniquement quand une seule valeur possède la probabilité 1
@no Jamais, elle est constante, du moins en première approche
@no Quand $n = 2$
@x
$0 \le H(X) \le \log_2 n$.

@@ ch=information lv=2
Que représente l’entropie d’une variable aléatoire ?
@ok Le nombre minimal moyen de bits pour coder une de ses valeurs
@no Son espérance
@no Sa variance
@no Le nombre total de l’ensemble de ses différentes valeurs possibles
@x
C’est la quantité d’information qu’elle contient.

@@ ch=information lv=2
Quelle relation lie l’entropie conjointe et l’entropie conditionnelle ?
@ok $H(X, Y) = H(X \mid Y) + H(Y)$
@no $H(X, Y) = H(X) \times H(Y)$
@no $H(X \mid Y) = H(X) + H(Y)$
@no $H(X, Y) = H(X) - H(Y)$
@x
Et $H(X, Y) \le H(X) + H(Y)$, avec égalité si et seulement si $X$ et $Y$ sont indépendantes.

@@ ch=information lv=2
Quand a-t-on $H(X \mid Y) = H(X)$ ?
@ok Quand $X$ et $Y$ sont indépendantes
@no Quand $X = Y$
@no Toujours
@no Jamais
@x
Sinon $H(X \mid Y) < H(X)$ : connaître $Y$ renseigne sur $X$.

@@ ch=information lv=2
Combien de personnes faut-il pour avoir plus d’une chance sur deux que deux d’entre elles partagent leur anniversaire ?
@num 23
@x
$k(k-1) > 730 \ln 2 \approx 506$ dès $k = 23$.

@@ ch=information lv=2
Énoncez le théorème de Bayes.
@ok $p(E \mid F) = \dfrac{p(F \mid E)\, p(E)}{p(F)}$
@no $p(E \mid F) = p(E)\, p(F)$
@no $p(E \cap F) = p(E) + p(F)$
@no $p(E \mid F) = p(F \mid E)$
@x
Il relie les deux probabilités conditionnelles.

@@ ch=information lv=2 src="TD4"
On lance un dé à 6 faces et un dé à 5 faces. Quelle est la probabilité que la somme vaille 8 ?
@num 0.1333 | 0,1333
@tol 0.002
@x
(3,5), (4,4), (5,3), (6,2) : $4/30 = 2/15$.

@@ ch=information lv=2 src="TD4"
Avec ces deux dés (6 et 5 faces), quelle est la probabilité que le premier vaille 5 sachant que la somme est paire ?
@num 0.2 | 0,2
@tol 0.001
@x
$p(\text{paire}) = \frac12$, $p(\text{1er} = 5 \cap \text{paire}) = \frac16 \cdot \frac35 = \frac1{10}$, d’où $\frac15$.

@@ ch=information lv=2
Quand un cryptosystème est-il à sécurité parfaite ?
@ok Quand $p(P = x \mid C = y) = p(P = x)$ pour tous $x, y$
@no Quand la clef est publique
@no Quand le chiffré est plus long que le clair
@no Uniquement quand la recherche exhaustive prend plus d’une année entière
@x
Équivalent : $H(P \mid C) = H(P)$ ; le chiffré n’apporte aucune information.

@@ ch=information lv=2
Dans un système à sécurité parfaite, quelle inégalité est vraie ?
@ok $|\mathcal{K}| \ge |\mathcal{C}| \ge |\mathcal{P}|$
@no $|\mathcal{K}| < |\mathcal{P}|$
@no $|\mathcal{C}| < |\mathcal{P}|$
@no $|\mathcal{K}| = 1$
@x
Il faut au moins autant de clefs que de messages (et $H(K) \ge H(P)$).

@@ ch=information lv=3
Énoncez le théorème de Shannon sur la sécurité parfaite (cas $|\mathcal{K}| = |\mathcal{C}| = |\mathcal{P}|$).
@model
Si $|\mathcal{K}| = |\mathcal{C}| = |\mathcal{P}|$ et $p(C = y) > 0$ pour tout $y$, le système est à sécurité parfaite **si et seulement si** :
- toutes les clefs sont **équiprobables** ;
- pour tout couple $(x, y) \in \mathcal{P} \times \mathcal{C}$, il existe **une unique** clef $k$ telle que $e_k(x) = y$.

Le masque jetable binaire le vérifie ($k = x \oplus y$) dès que les clefs sont tirées au hasard.

@@ ch=information lv=2 src="TD4"
Le chiffrement de César appliqué à un message de plusieurs lettres avec une même clef est-il parfait ?
@ok Non : par exemple un chiffré à deux lettres identiques révèle que le clair a deux lettres identiques
@no Oui, toujours
@no Oui, si la clef est 13
@no Non, car il a 26! clefs
@x
Sur une seule lettre avec une clef uniforme, en revanche, c’est un masque jetable : parfait.

@@ ch=information lv=2
Si $P$ et $K$ sont indépendantes, que vaut $H(K \mid C)$ ?
@ok $H(K) + H(P) - H(C)$
@no $H(K) - H(P)$
@no $H(C) - H(K)$
@no 0
@x
Le clair et la clef déterminent le chiffré, la clef et le chiffré déterminent le clair.

@@ ch=information lv=2
Quelle est la différence entre sécurité calculatoire et inconditionnelle ?
@ok Calculatoire : trop de calculs pour l’attaquant ; inconditionnelle : sûr même avec une puissance illimitée
@no Il n’y en a pas
@no Calculatoire : prouvée mathématiquement ; inconditionnelle : testée en pratique
@no Inconditionnelle : uniquement pour RSA
@x
La sécurité prouvable ramène l’attaque à un problème difficile connu.

@@ ch=des lv=1
Quelle est la taille d’un bloc DES ?
@num 64
@x
Clef de 64 bits dont 56 utiles, 16 rondes, sous-clefs de 48 bits.

@@ ch=des lv=1
Combien de bits de la clef DES sont réellement utiles ?
@num 56
@x
8 bits (le dernier de chaque octet) servent à la parité.

@@ ch=des lv=1
Combien de rondes compte le DES ?
@num 16
@x
Chaque ronde utilise une sous-clef de 48 bits.

@@ ch=des lv=2
Dans un réseau de Feistel, comment calcule-t-on $L_i$ et $R_i$ ?
@ok $L_i = R_{i-1}$, $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$
@no $L_i = L_{i-1} \oplus k_i$, $R_i = R_{i-1}$
@no $L_i = f(L_{i-1})$, $R_i = f(R_{i-1})$
@no $L_i = R_{i-1} \oplus k_i$, $R_i = L_{i-1}$
@x
On échange les moitiés à la fin.

@@ ch=des lv=2
Comment déchiffre-t-on avec un réseau de Feistel ?
@ok Avec le même schéma, en utilisant les sous-clefs dans l’ordre inverse
@no Simplement en inversant directement la fonction interne $f$ de chaque tour
@no Avec un autre algorithme
@no En chiffrant deux fois
@x
$f$ n’a jamais besoin d’être inversible.

@@ ch=des lv=2
Quelle parité doivent avoir les octets d’une clef DES ?
@ok Impaire : un nombre impair de 1 par octet
@no Paire
@no Aucune contrainte
@no Lorsque tous les octets sont strictement égaux
@x
Le bit de parité est le dernier de chaque octet.

@@ ch=des lv=2 src="TD5"
L’octet `DE` d’une clef DES a-t-il une parité correcte ?
@ok Non : 11011110 contient 6 uns, il faut le corriger en DF
@no Oui
@no Non, car il faut d’abord le corriger pour obtenir à la place EE
@no On ne peut pas savoir
@x
La clef `1ADEC028FF342A8B` corrigée est `1ADFC129FE342A8A`.

@@ ch=des lv=2
Combien de bits entrent et sortent d’une boîte S du DES ?
@ok 6 bits en entrée, 4 en sortie
@no 4 en entrée, 6 en sortie, dans tous les cas de figure
@no 8 en entrée, 8 en sortie
@no 32 bits en entrée, puis 48 bits en sortie
@x
Les 8 boîtes ramènent 48 bits à 32. C’est la partie non linéaire du DES.

@@ ch=des lv=2
Comment lit-on une boîte S sur l’entrée $b_1 b_2 b_3 b_4 b_5 b_6$ ?
@ok Ligne = $b_1 b_6$, colonne = $b_2 b_3 b_4 b_5$
@no Ligne = $b_1 b_2$, colonne = $b_3 b_4 b_5 b_6$
@no Ligne = $b_5 b_6$, colonne = $b_1 b_2 b_3 b_4$
@no Ligne = $b_1$, colonne = le reste, sans la moindre exception possible
@x
Exemple : `101110` → ligne 2, colonne 7.

@@ ch=des lv=2 src="TD5" ctx=des-s1
Quelle est la sortie de S1 pour l’entrée `011001` (en décimal) ?
@num 9
@x
Ligne `01` = 1, colonne `1100` = 12 ; ligne 1 de S1 : 0 15 7 4 14 2 13 1 10 6 12 11 **9** …

@@ ch=des lv=2
Que fait l’expansion E dans la fonction $f$ du DES ?
@ok Elle étend les 32 bits de la moitié droite à 48 bits en dupliquant certains bits
@no Elle réduit 48 bits à 32
@no Elle chiffre la clef
@no Elle se contente uniquement de permuter entre eux tous les octets de la clef secrète fournie
@x
On peut alors xorer avec la sous-clef de 48 bits.

@@ ch=des lv=2
Aux étapes 1, 2, 9 et 16 de la diversification de la clef DES, de combien de crans tournent les moitiés ?
@num 1
@x
Deux crans aux autres étapes ; au total 28.

@@ ch=des lv=2 src="Annale 2024" ctx=des-decalages
Quel est le décalage cumulé des moitiés de $PC1(K)$ à l’étape 9 ?
@num 15
@x
$1 + 1 + 2 \times 6 + 1 = 15$.

@@ ch=des lv=2
Quel est le décalage cumulé après les 16 étapes ?
@num 28
@x
Chaque moitié de 28 bits revient à sa position de départ.

@@ ch=des lv=3 src="Annale 2024" ctx=des-decalages
Les moitiés $C_0$ et $D_0$ d’une clef sont périodiques de période 7. Quelles sous-clefs sont égales à $k_1$ ?
@ok $k_5$ et $k_9$
@no $k_2$ et $k_3$
@no $k_{16}$ seulement
@no Aucune
@x
Décalages cumulés 1, 8, 15, tous congrus à 1 modulo 7. De même $k_8 = k_{12} = k_{16}$.

@@ ch=des lv=2
Qu’est-ce qu’une clef DES faible (auto-duale) ?
@ok Une clef dont les 16 sous-clefs sont égales, de sorte que chiffrer et déchiffrer coïncident
@no Une clef de parité paire
@no Une clef de moins de 56 bits
@no Une clef publique
@x
Exemples : `0101010101010101`, `FEFEFEFEFEFEFEFE`.

@@ ch=des lv=2
Pourquoi le DES n’est-il plus sûr ?
@ok Sa clef de 56 bits permet une recherche exhaustive (réalisée dès 1997)
@no Ses boîtes S sont linéaires
@no Il n’a que 2 rondes
@no Il a été formellement prouvé rigoureusement équivalent au chiffre de César
@x
Remplacé par l’AES (2000), avec des clefs de 128, 192 ou 256 bits.

@@ ch=des lv=2
Comment est défini le triple DES du cours ?
@ok $DES_{k_1} \circ DES_{k_2}^{-1} \circ DES_{k_1}$, clef de 112 bits
@no Trois DES avec la même clef
@no $DES_{k_1} \circ DES_{k_2}$
@no Un simple algorithme DES appliqué sur de grands blocs de 192 bits
@x
Avec $k_2 = k_1$, on retrouve le DES simple (compatibilité).

@@ ch=des lv=2
Quelle attaque rend le double DES presque aussi faible qu’un DES simple ?
@ans attaque par le milieu | meet in the middle | meet-in-the-middle | par le milieu
@x
On chiffre le clair avec toutes les $k_1$, on déchiffre le chiffré avec toutes les $k_2$ et on cherche la valeur intermédiaire commune.

@@ ch=des lv=1
Quel est l’inconvénient principal du mode ECB ?
@ok Deux blocs clairs identiques donnent deux blocs chiffrés identiques
@no Il n’est pas parallélisable
@no Il nécessite une IV secrète
@no Il propage sans fin les erreurs de transmission à tout le reste du message
@x
Les motifs du clair restent visibles (image chiffrée dont on voit les contours).

@@ ch=des lv=2
Quelle est la formule de chiffrement du mode CBC ?
@ok $y_i = DES_k(x_i \oplus y_{i-1})$, $y_0 = IV$
@no $y_i = DES_k(x_i)$
@no $y_i = x_i \oplus DES_k(y_{i-1})$
@no $y_i = x_i \oplus z_i$ avec $z_i = DES_k(z_{i-1})$
@x
Respectivement : ECB, CFB, OFB pour les trois autres.

@@ ch=des lv=2
Quels modes n’utilisent jamais $DES_k^{-1}$, même pour déchiffrer ?
@ok CFB
@ok OFB
@no ECB
@no CBC
@x
Ils produisent un masque xoré au message, comme un chiffrement à flot.

@@ ch=des lv=2
Quels modes permettent de déchiffrer en parallèle selon le cours ?
@ok CBC
@ok CFB
@no OFB
@no Aucun
@x
Chaque bloc clair ne dépend que de deux blocs chiffrés reçus. (ECB l’est aussi trivialement.)

@@ ch=des lv=2 src="Annale 2025"
Une image chiffrée en DES laisse encore voir ses contours. Quel mode a été utilisé ?
@ans ECB
@x
Les zones uniformes donnent des blocs identiques, chiffrés identiquement.

@@ ch=des lv=2
L’IV des modes chaînés doit être…
@ok différente pour chaque message, mais pas forcément secrète
@no secrète mais identique et réutilisée pour tous les messages
@no égale à la clef
@no nulle
@x
Elle peut être construite à partir de la date et transmise en clair.

@@ ch=flot lv=1
Qu’est-ce qu’un chiffrement à flot ?
@ok Un chiffrement qui additionne au clair, bit à bit, une suite chiffrante produite par un générateur
@no Un chiffrement par blocs de 64 bits
@no Un chiffrement à clef publique
@no Une transposition
@x
Le masque jetable en est la version parfaite.

@@ ch=flot lv=2
Quelle est la période maximale de la suite produite par un LFSR de longueur $n$ ?
@ok $2^n - 1$
@no $2^n$
@no $n$
@no $n^2$
@x
La séquence nulle de $n$ bits ne peut pas apparaître.

@@ ch=flot lv=2
LFSR de longueur 4 : quelle est sa période maximale ?
@num 15
@x
$2^4 - 1 = 15$, atteinte si le polynôme de rétroaction est primitif.

@@ ch=flot lv=2
Pourquoi la graine d’un LFSR ne doit-elle pas être nulle ?
@ok Par linéarité, tous les bits suivants seraient nuls
@no Le registre à décalage finirait par se bloquer physiquement
@no Elle doit être un nombre premier, en pratique courante
@no Pour respecter Kerckhoffs
@x
Le clair ne serait pas chiffré.

@@ ch=flot lv=2
Quelle propriété du polynôme de rétroaction garantit une période maximale ?
@ok Être primitif
@no Être de degré pair
@no Avoir une racine dans $\mathbb{F}_2$
@no Être réductible
@x
Irréductible : la suite ne peut pas venir d’un LFSR plus court ; primitif : période $2^n - 1$.

@@ ch=flot lv=2
Combien de bits de clair connu suffisent pour casser un LFSR de longueur $n$ connue ?
@ok $2n$
@no $n$
@no $2^n$
@no $n^2$
@x
$n$ bits donnent la graine, $n$ autres un système linéaire en $c_1, \dots, c_n$.

@@ ch=flot lv=2
Quel algorithme trouve le plus petit LFSR produisant une suite donnée ?
@ans Berlekamp-Massey | berlekamp massey | berlekamp
@x
Il n’a pas besoin de connaître la longueur à l’avance.

@@ ch=flot lv=3
LFSR avec $s = 0101$ et $k_{i+4} = k_i + k_{i+3}$. Quels sont les 4 bits qui suivent la graine ?
@ans 1001
@x
$k_4 = k_0 + k_3 = 0 + 1 = 1$, $k_5 = k_1 + k_4 = 1 + 1 = 0$, $k_6 = k_2 + k_5 = 0 + 0 = 0$, $k_7 = k_3 + k_6 = 1 + 0 = 1$. Suite : 0101 **1001** 0001 111.

@@ ch=flot lv=2
Comment rend-on des LFSR plus sûrs dans la pratique ?
@ok En combinant plusieurs LFSR par une opération non linéaire
@no En les rendant plus courts
@no En publiant les coefficients
@no En utilisant simplement une graine initiale entièrement nulle
@x
CSS (DVD) combine 2 LFSR, Bluetooth E0 en combine 4 ; ils restent attaquables.

@@ ch=flot lv=2
Qui a conçu RC4 et où a-t-il été utilisé ?
@ok Rivest (1987) ; SSL/TLS et WEP
@no Shannon ; Enigma, la plupart du temps
@no NSA et IBM ; DES
@no Les cryptographes Daemen et Rijmen ; l’AES
@x
Des biais statistiques l’ont fait abandonner.

@@ ch=flot lv=2
Sur quoi repose le générateur de RC4 ?
@ok Une table de 256 octets contenant une permutation de 0 à 255
@no Un simple registre à décalage LFSR d’une longueur de 128 bits
@no Une boîte S du DES, dans tous les cas de figure, de façon tout à fait générale
@no La factorisation
@x
Initialisée par la graine, puis mélangée à chaque octet produit.
