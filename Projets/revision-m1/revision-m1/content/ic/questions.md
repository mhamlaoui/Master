@@ ch=intro lv=1
Quelle est la différence entre déchiffrer et décrypter ?
@ok Déchiffrer se fait avec la clef ; décrypter, c’est retrouver le clair sans la clef
@no Ce sont deux synonymes
@no Décrypter se fait avec la clef ; déchiffrer sans, dans tous les cas de figure, de manière systématique
@no Déchiffrer concerne les nombres, décrypter les lettres, du moins en première approche
@x
Le décryptage est l’œuvre de l’attaquant (Charlie), par cryptanalyse.

@@ ch=intro lv=1
Qu’énonce le principe de Kerckhoffs ?
@ok La sécurité d’un cryptosystème ne doit reposer que sur le secret de la clef
@no L’algorithme de chiffrement doit rester secret, sans la moindre exception possible
@no Une clef doit être au moins aussi longue que le message, dans tous les cas de figure
@no Il faut changer d’algorithme régulièrement
@x
Le protocole peut (et même devrait) être public. Formulé en 1883.

@@ ch=intro lv=1 src="Annale 2024"
« On connaît le principe de chiffrement : par transposition. » Quel principe général cette phrase illustre-t-elle ?
@ans Kerckhoffs | principe de Kerckhoffs | kerckhoff | principe de kerckhoff
@x
On suppose l’algorithme connu de l’attaquant ; seule la clef est secrète.

@@ ch=intro lv=1
Dans un cryptosystème symétrique…
@ok la même clef secrète sert à chiffrer et à déchiffrer
@no on chiffre avec la clef publique du destinataire de manière tout à fait systématique
@no il n’y a pas de clef
@no on signe avec sa clef privée
@x
Exemples : César, DES, AES, masque jetable, RC4.

@@ ch=intro lv=1
Pour envoyer un message confidentiel à Bob avec un système à clef publique, Alice chiffre avec…
@ok la clef publique de Bob
@no la clef privée de Bob
@no sa propre clef privée
@no sa propre clef publique, de façon parfaitement systématique et générale
@x
Seul Bob, avec sa clef privée, peut déchiffrer.

@@ ch=intro lv=2
La stéganographie fait partie de la cryptologie.
@faux
@x
Elle dissimule l’existence du message ; en cryptologie, l’envoi est visible, seul le contenu est protégé.

@@ ch=intro lv=2
Que doivent vérifier les fonctions d’un cryptosystème pour tout clair $x$ et toute clef $k$ ?
@ok $d_k(e_k(x)) = x$
@no $e_k(d_k(x)) = k$
@no $e_k(x) = x$
@no $d_k(x) = e_k(x)$
@x
Conséquence : $e_k$ est injective, donc $|\mathcal{C}| \ge |\mathcal{P}|$.

@@ ch=intro lv=2
Oscar connaît des couples (clair, chiffré) qu’il n’a pas choisis. De quelle attaque s’agit-il ?
@ok Attaque à textes clairs connus
@no Attaque à textes chiffrés seuls
@no Attaque à textes clairs choisis
@no Attaque à textes chiffrés choisis
@x
S’il choisit les clairs, c’est une attaque à clairs choisis (statique ou adaptative).

@@ ch=intro lv=2
À la bataille de Midway (1942), les Américains ont fait chiffrer par les Japonais un message qu’ils avaient eux-mêmes émis. Quel type d’attaque ?
@ok À texte clair choisi
@no À texte chiffré seul, dans tous les cas de figure
@no Par recherche exhaustive
@no Par le milieu
@x
Le couple $(m, e_k(m))$ leur a permis de calculer la clef.

@@ ch=intro lv=2
Quel est le cassage le plus complet ?
@ok Oscar retrouve la clef
@no Oscar obtient la fonction de déchiffrement sans la clef
@no Oscar trouve le clair d’un message
@no Oscar obtient quelques informations sur le clair
@x
Ordre : complet (clef), global ($d_k$), local (un clair), partiel (des informations).

@@ ch=intro lv=1
Quels sont les trois usages essentiels de la cryptologie moderne ?
@ok Intégrité
@ok Authenticité
@ok Confidentialité
@no Compression
@x
La signature (non-répudiation) est une authenticité prouvable à un tiers.

@@ ch=intro lv=2
Pour garantir l’authenticité de son message, Alice le chiffre avec…
@ok sa propre clef privée
@no la clef publique de Bob
@no la clef privée de Bob
@no une clef jetable
@x
Tout le monde vérifie avec la clef publique d’Alice.

@@ ch=intro lv=2
Qu’est-ce que le chiffrement hybride utilisé par HTTPS ?
@ok Un protocole asymétrique échange une clef secrète, puis un protocole symétrique chiffre les échanges
@no Un double chiffrement symétrique
@no Un chiffrement asymétrique de chaque paquet
@no Un hachage suivi d’une signature
@x
Le symétrique est beaucoup plus rapide une fois la clef partagée.

@@ ch=intro lv=2
Avec quel outil vérifie-t-on qu’un fichier téléchargé n’a pas été modifié ?
@ok Une fonction de hachage (comparer l’empreinte)
@no Un chiffrement par transposition, dans tous les cas de figure
@no Le principe de Kerckhoffs, sans la moindre exception possible
@no Une clef publique seule
@x
On calcule $h(m')$ et on le compare à l’empreinte publiée (supposée intacte).

@@ ch=intro lv=2
Quelle menace pèse sur RSA avec les tailles de clefs actuelles ?
@ok L’ordinateur quantique
@no L’analyse fréquentielle
@no Le test de Kasiski
@no Le paradoxe des anniversaires
@x
D’où la cryptographie post-quantique, fondée sur d’autres problèmes (certains travaux à Limoges).

@@ ch=transposition lv=1
Qu’est-ce qu’un chiffrement par transposition ?
@ok Un chiffrement qui change l’ordre des lettres sans changer les lettres
@no Un chiffrement qui remplace chaque lettre par une autre, dans tous les cas de figure
@no Un chiffrement qui ajoute la clef modulo 26, sans la moindre exception possible
@no Un chiffrement à clef publique
@x
La permutation porte sur les positions, pas sur l’alphabet.

@@ ch=transposition lv=1 src="Annale 2024"
Peut-on utiliser l’analyse fréquentielle pour décrypter une transposition ?
@ok Non : les lettres sont inchangées, les fréquences du chiffré sont celles du clair
@no Oui, la lettre la plus fréquente du chiffré correspond à E de manière tout à fait systématique
@no Oui, mais seulement avec Kasiski
@no Non, car la transposition chiffre les fréquences, sans la moindre exception possible
@x
Les fréquences permettent seulement de reconnaître une transposition.

@@ ch=transposition lv=2
La scytale revient à écrire le clair dans un tableau à $k$ lignes puis à…
@ok le lire en colonnes
@no le lire en lignes à l’envers
@no remplacer chaque lettre
@no le lire en diagonale
@x
La clef est le nombre de lignes $k$ (diamètre du bâton), un diviseur de la longueur.

@@ ch=transposition lv=2
Clair `CHIFFREMENTS` écrit dans un tableau de 3 lignes et 4 colonnes, lu en colonnes. Quel est le chiffré ?
@ans CFEHRNIETFMS
@x
Lignes CHIF / FREM / ENTS ; colonnes CFE, HRN, IET, FMS.

@@ ch=transposition lv=3
Dans une transposition rectangulaire à $k$ lignes et $d$ colonnes, la lettre en position $n = dq + r$ du clair arrive en position…
@ok $kr + q$
@no $dq + r$
@no $kq + r$
@no $dr + q$
@x
Ligne $q$, colonne $r$ dans le tableau, donc position $kr + q$ en lisant les colonnes. Soit $t_k(n) = kn + (1 - \ell)\lfloor n/d \rfloor$.

@@ ch=transposition lv=2
Pourquoi la transposition rectangulaire simple est-elle facile à casser ?
@ok L’espace des clefs (les diviseurs de la longueur) est minuscule : la recherche exhaustive suffit
@no L’analyse fréquentielle donne directement la clef
@no La clef est toujours 3
@no Elle est linéaire modulo 26
@x
On essaie $k = 2, 3, \dots$ jusqu’à obtenir un texte lisible.

@@ ch=transposition lv=2 src="Annale 2024"
Avec un mot-clef de 4 lettres distinctes, combien de chiffrés différents peut-on obtenir pour un clair donné ?
@num 24
@x
Le mot-clef définit une permutation des 4 colonnes : $4! = 24$.

@@ ch=transposition lv=3 src="Annale 2024"
Déchiffrez `CTFAUSRIRIUEOTEEINMQ` (transposition à mot-clef `BRAC`, sans espaces).
@ans SECURITEINFORMATIQUE | securite informatique | sécurité informatique
@x
Ordre alphabétique A, B, C, R : les blocs CTFAU, SRIRI, UEOTE, EINMQ sont les colonnes A, B, C, R. Sous B R A C : SECU RITE INFO RMAT IQUE.

@@ ch=transposition lv=3 src="Annale 2024"
Décryptez `ROSR2PMAE4OMT25`, obtenu par transposition à mot-clef de longueur 3 (sans espaces).
@ans PROMOMASTER2425 | promo master 2425
@x
Colonnes ROSR2, PMAE4, OMT25 ; l’ordre (PMAE4, ROSR2, OMT25) donne PRO MOM AST ER2 425.

@@ ch=transposition lv=3 src="Annale 2025"
Décryptez la transposition rectangulaire `CNETVNETNLACSBTECEOIOSAS` (sans espaces).
@ans CESONTBIENTOTLESVACANCES | ce sont bientot les vacances | ce sont bientôt les vacances
@x
Avec 6 lignes : colonnes CNETVN, ETNLAC, SBTECE, OIOSAS ; lecture en lignes CESO NTBI ENTO TLES VACA NCES.

@@ ch=transposition lv=2 src="TD1"
Chiffrez `MASTERLIMOGES` en dent de scie (une lettre sur deux, puis les autres).
@ans MSELMGSATRIOE
@x
Positions paires M S E L M G S, puis impaires A T R I O E.

@@ ch=transposition lv=2 src="TD1"
Combien de chiffrements par permutation des positions existe-t-il pour un message de $m$ lettres ?
@ok $m!$
@no $26!$
@no $2^m$
@no $m^2$
@x
Toutes les permutations des $m$ positions.

@@ ch=transposition lv=2
Comment complique-t-on la transposition rectangulaire avec un mot-clef ?
@ok On lit les colonnes dans l’ordre alphabétique des lettres du mot-clef
@no On remplace chaque lettre par celle du mot-clef, dans tous les cas de figure
@no On ajoute le mot-clef modulo 26
@no On chiffre deux fois
@x
Il y a $d!$ ordres possibles, $d$ restant petit : la recherche exhaustive reste possible.

@@ ch=substitution lv=1
Chiffrez `CESAR` avec le chiffre de César (décalage 3).
@ans FHVDU
@x
C → F, E → H, S → V, A → D, R → U.

@@ ch=substitution lv=1 src="TD1"
Déchiffrez `DOHDMDFWDHVW` (César, décalage 3).
@ans ALEAJACTAEST | alea jacta est
@x
On recule chaque lettre de 3 : *alea jacta est*.

@@ ch=substitution lv=1
Combien de clefs compte le chiffrement par décalage sur 26 lettres ?
@num 26
@x
25 utiles (la clef 0 ne chiffre rien) : la recherche exhaustive casse tout.

@@ ch=substitution lv=1
Quelle est la propriété principale de ROT13 ?
@ok C’est une involution : chiffrer deux fois redonne le clair
@no Il est à sécurité parfaite
@no Il conserve l’ordre alphabétique des mots
@no Il chiffre les chiffres et non les lettres, sans la moindre exception possible
@x
$13 + 13 = 26 \equiv 0 \pmod{26}$ : chiffrement et déchiffrement sont identiques.

@@ ch=substitution lv=2
Dans le chiffrement affine $e(x) = k_1 + k_2 x \bmod 26$, quelle condition doit vérifier $k_2$ ?
@ok Être premier avec 26 (inversible modulo 26)
@no Être pair
@no Être premier
@no Être inférieur à 13 de manière tout à fait systématique
@x
Sinon deux lettres auraient le même chiffré et on ne pourrait pas déchiffrer.

@@ ch=substitution lv=2
Combien d’entiers sont inversibles modulo 26 ?
@num 12
@x
Les impairs non multiples de 13 : 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25. $\varphi(26) = 12$.

@@ ch=substitution lv=2
Combien de clefs compte le chiffrement affine sur 26 lettres ?
@num 312
@x
$26 \times 12 = 312$ : la recherche exhaustive reste faisable.

@@ ch=substitution lv=2
Quel est l’inverse de 5 modulo 26 ?
@num 21
@x
$5 \times 21 = 105 = 4 \times 26 + 1$.

@@ ch=substitution lv=2
Combien de clefs compte une substitution monoalphabétique quelconque sur 26 lettres ?
@ok $26! \approx 4 \times 10^{26}$
@no 312
@no 26
@no $2^{26}$
@x
Recherche exhaustive impossible, mais l’analyse fréquentielle la casse.

@@ ch=substitution lv=2
Qui a inventé l’analyse fréquentielle, vers le IXe siècle ?
@ans Al Kindi | al-kindi | alkindi
@x
Savant arabe ; l’idée : les lettres n’ont pas la même fréquence dans une langue.

@@ ch=substitution lv=1
Quelle est la lettre la plus fréquente en français ?
@ans E
@x
Environ 17 %, loin devant A, S, I, N, T.

@@ ch=substitution lv=2
Pourquoi une attaque à clairs connus casse-t-elle immédiatement une substitution ?
@ok Chaque couple (lettre claire, lettre chiffrée) révèle directement une partie de la permutation
@no Parce que la clef est courte
@no Parce que la substitution est linéaire
@no Elle ne la casse pas
@x
Avec assez de texte, toute la permutation est connue.

@@ ch=substitution lv=2 src="TD1" ctx=td1-polybe
Avec le carré de Polybe classique (W supprimé, A en 11), comment se chiffre la lettre R ?
@ans 43
@x
Ligne 4 (P Q R S T), colonne 3 : P = 41, Q = 42, R = 43.

@@ ch=substitution lv=2 src="TD1"
Quels sont les défauts du carré de Polybe ?
@ok Le message double de longueur
@ok C’est une substitution monoalphabétique : l’analyse fréquentielle s’applique
@no Il nécessite un ordinateur
@no Il est impossible à déchiffrer pour le destinataire
@x
Avantage : un alphabet de 5 symboles, facile à transmettre par signaux.

@@ ch=substitution lv=2 src="TD1"
Dans Playfair, que fait-on quand les deux lettres d’une paire sont sur la même ligne de la grille ?
@ok On remplace chacune par la lettre à sa droite (en bouclant)
@no On les remplace par celles du dessous, selon cette hypothèse de départ
@no On prend les coins opposés du rectangle de manière tout à fait systématique
@no On insère un X
@x
Même colonne : celles du dessous ; sinon : coins opposés ; lettres identiques : on insère X.

@@ ch=substitution lv=3 src="TD1" ctx=td1-playfair
Chiffrez `BIENVENUE` avec Playfair, mot-clef `PLAYFAIR` (I et J confondus, grille remplie en ligne).
@ans CRNUUGUPKU
@x
Grille PLAYF / IRBCD / EGHKM / NOQST / UVWXZ. BI → CR, EN → NU, VE → UG, NU → UP, EX → KU.

@@ ch=substitution lv=2 src="TD2"
Que combine le chiffrement ADFGVX ?
@ok Une substitution (grille 6 × 6) puis une transposition à mot-clef
@no Deux transpositions
@no Un Vigenère et un César
@no Un masque jetable et une substitution, dans absolument tous les cas de figure possibles
@x
Les lettres ADFGVX ont été choisies car elles sont bien distinctes en Morse.

@@ ch=substitution lv=2
Pourquoi les lettres A, D, F, G, V, X ont-elles été choisies pour ADFGVX ?
@ok Elles sont très différentes en Morse, ce qui limite les erreurs de transmission
@no Ce sont les plus fréquentes en allemand, dans tous les cas de figure, dans tous les cas de figure
@no Elles forment un mot de passe
@no Elles sont les initiales des inventeurs, dans tous les cas de figure, en pratique courante
@x
Le chiffré était transmis par radio en Morse.

@@ ch=substitution lv=2
À quelle condition une matrice de Hill $2 \times 2$ est-elle utilisable modulo 26 ?
@ok Son déterminant est premier avec 26
@no Son déterminant est nul, dans tous les cas de figure
@no Elle est symétrique
@no Ses coefficients sont premiers, dans ce cas précis
@x
Il faut pouvoir l’inverser modulo 26.

@@ ch=substitution lv=3 src="TD6"
Chiffrez `JOUR` avec Hill et la matrice $\begin{pmatrix} 1 & 4 \\ 5 & 3 \end{pmatrix}$ (A = 0).
@ans NJKV
@x
JO = (9, 14) → (65, 87) ≡ (13, 9) = NJ ; UR = (20, 17) → (88, 151) ≡ (10, 21) = KV.

@@ ch=substitution lv=2
Quelle attaque casse le chiffrement de Hill ?
@ok Une attaque à clairs connus : $K = C \cdot M^{-1}$
@no L’analyse fréquentielle des lettres seule, du moins en première approche
@no Le test de Kasiski
@no Aucune attaque connue
@x
Le chiffrement est linéaire.

@@ ch=substitution lv=2 src="TD3"
Un César dont l’espace est chiffré en X donne `CXESTXUNXALPHABETXDECALE` après déchiffrement. Quelle était la clef (décalage) ?
@num 12
@x
`OJQEFJGZJMXBTMNQFJPQOMXQ` décalé de −12 donne « C’EST UN ALPHABET DÉCALÉ ».

@@ ch=vigenere lv=1
Pourquoi Vigenère est-il dit polyalphabétique ?
@ok Le décalage dépend de la position : une même lettre claire peut donner des lettres chiffrées différentes
@no Il utilise plusieurs langues
@no Il chiffre les lettres et les chiffres
@no Il utilise plusieurs clefs publiques
@x
Ce n’est donc pas une substitution, et l’analyse fréquentielle directe échoue.

@@ ch=vigenere lv=2
Avec une clef de Vigenère de longueur 1, on retrouve…
@ok le chiffrement de César (décalage)
@no le masque jetable en toute généralité
@no la transposition
@no le chiffrement affine de manière tout à fait systématique
@x
Avec une clef aléatoire aussi longue que le message et à usage unique : le masque jetable.

@@ ch=vigenere lv=2
Chiffrez `VIGENERE` avec Vigenère et la clef `MASTER`, convention du cours (A = 0).
@ans HIYXRVDE
@x
V+M = 21+12 = 33 ≡ 7 (H), I+A = I, G+S = 24 (Y), E+T = 23 (X), N+E = 17 (R), E+R = 21 (V), R+M = 29 ≡ 3 (D), E+A = E.

@@ ch=vigenere lv=3 src="TD1"
Déchiffrez `PNKOWALZDYBAWHXJC` avec la clef `VIRUS` dans la convention du TD (A = 1).
@ans TESTDECHIFFREMENT | test dechiffrement | test déchiffrement
@x
Chaque lettre de clef décale de son rang + 1 : V = 22, I = 9, R = 18, U = 21, S = 19.

@@ ch=vigenere lv=2
Sur quelle observation repose le test de Kasiski ?
@ok Une même séquence claire placée à un écart multiple de la longueur de clef est chiffrée identiquement
@no Les lettres doubles ne sont pas chiffrées
@no La première lettre n’est jamais chiffrée
@no Le chiffré a les mêmes fréquences que le clair
@x
La longueur de la clef divise le pgcd des écarts entre séquences répétées.

@@ ch=vigenere lv=2
Des séquences répétées apparaissent dans un chiffré de Vigenère aux écarts 18, 30 et 42. Quelle longueur de clef est la plus probable ?
@num 6
@x
$\text{pgcd}(18, 30, 42) = 6$ (la clef peut aussi être de longueur 2 ou 3).

@@ ch=vigenere lv=2
Une fois la longueur $t$ de la clef connue, comment poursuit-on l’attaque de Vigenère ?
@ok On découpe le chiffré en $t$ sous-messages (une lettre sur $t$), chacun est un César qu’on casse par les fréquences
@no On applique une transposition
@no On factorise $t$
@no On calcule le pgcd des lettres
@x
L’indice de coïncidence mutuelle donne ensuite les écarts entre lettres de clef.

@@ ch=vigenere lv=2
Quelle valeur prend l’indice de coïncidence d’un texte aux lettres uniformément réparties ?
@ok Environ 0,038 (1/26)
@no Environ 0,076
@no 1
@no 0
@x
Un texte français est autour de 0,076, un anglais autour de 0,066.

@@ ch=vigenere lv=2
Comment évolue l’indice de coïncidence d’un texte après une substitution monoalphabétique ?
@ok Il ne change pas
@no Il double
@no Il tombe à 0,038, la plupart du temps
@no Il devient nul
@x
Les effectifs sont seulement permutés entre les lettres.

@@ ch=vigenere lv=3
Calculez l’indice de coïncidence du texte `AABB`.
@num 0.3333 | 0,3333
@tol 0.002
@x
$\frac{2 \cdot 1 + 2 \cdot 1}{4 \cdot 3} = \frac{4}{12} = \frac13$.

@@ ch=vigenere lv=2
À quoi sert l’indice de coïncidence mutuelle dans la cryptanalyse de Vigenère ?
@ok Trouver les écarts de décalage entre les sous-messages
@no Trouver la longueur du message, dans ce cas précis, dans la quasi-totalité des situations rencontrées
@no Factoriser la clef
@no Détecter une transposition
@x
On décale un sous-message jusqu’à obtenir un indice mutuel proche de 0,076 avec un autre.

@@ ch=vigenere lv=1
Quelles conditions garantissent la sécurité parfaite du masque jetable ?
@ok Clef au moins aussi longue que le message
@ok Clef tirée aléatoirement
@ok Clef utilisée une seule fois
@no Clef publique
@x
Sinon, l’attaque par mot probable ou Kasiski s’applique.

@@ ch=vigenere lv=2
Pourquoi le masque jetable est-il peu utilisé à grande échelle ?
@ok Il faut créer et partager à l’avance d’immenses quantités de clefs aléatoires
@no Il est facile à casser
@no Il est trop lent à calculer, dans tous les cas de figure, de façon parfaitement systématique et générale
@no Il ne marche qu’en binaire
@x
Utilisé pour des cas particuliers comme le « téléphone rouge ».

@@ ch=vigenere lv=1
Que vaut $1 \oplus 1$ ?
@num 0
@x
XOR = addition modulo 2.

@@ ch=vigenere lv=2
Avec le masque jetable binaire, chiffrement et déchiffrement sont la même opération.
@vrai
@x
$(x \oplus k) \oplus k = x$ : modulo 2, addition et soustraction coïncident.

@@ ch=vigenere lv=2 src="TD2"
Écrivez 215 en hexadécimal.
@ans D7 | 0xD7 | d7
@x
$215 = 13 \times 16 + 7$ ; en binaire `11010111`.

@@ ch=vigenere lv=2 src="TD2"
Sur combien de bits s’écrit le nombre 5032 ?
@num 13
@x
$2^{12} = 4096 \le 5032 < 8192 = 2^{13}$ ; `1001110101000`.

@@ ch=vigenere lv=3 src="TD2"
Combien de chiffres décimaux faut-il pour écrire un nombre de 1024 bits ?
@num 309
@x
$1024 \log_{10} 2 \approx 308{,}25$, donc 309 chiffres.

@@ ch=vigenere lv=2
Sur combien de bits le code ASCII code-t-il un caractère ?
@num 7
@x
128 caractères, souvent complétés à 8 bits ; `A` = `0x41`.
