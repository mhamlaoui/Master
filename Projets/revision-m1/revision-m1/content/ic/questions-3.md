@@ ch=arithmetique lv=1
Que signifie $a \equiv b \pmod n$ ?
@ok $n$ divise $a - b$
@no $a$ divise $b$
@no $a = b + n$ exactement
@no $a \times b = n$
@x
De façon équivalente : $a$ et $b$ ont le même reste dans la division par $n$.

@@ ch=arithmetique lv=1
$\mathbb{Z}/n\mathbb{Z}$ est un corps si et seulement si…
@ok $n$ est premier
@no $n$ est pair
@no $n$ est un carré
@no $n = 26$
@x
Pour $n = 6$, $2 \times 3 = 0$ : l’anneau n’est même pas intègre.

@@ ch=arithmetique lv=2
Que vaut $\text{pgcd}(3220, 79)$ ?
@num 1
@x
Euclide : 3220 = 40 × 79 + 60, 79 = 60 + 19, 60 = 3 × 19 + 3, 19 = 6 × 3 + 1.

@@ ch=arithmetique lv=2
Quel est l’inverse de 79 modulo 3220 ?
@num 1019
@x
$1019 \times 79 - 25 \times 3220 = 1$.

@@ ch=arithmetique lv=2
Énoncez le théorème de Bézout.
@ok $a$ et $b$ sont premiers entre eux si et seulement s’il existe $u, v$ entiers avec $au + bv = 1$
@no $a$ divise $b$ si et seulement si $a < b$
@no Tout entier est produit de premiers
@no $a^{p-1} \equiv 1 \pmod p$
@x
Plus généralement $au + bv = \text{pgcd}(a, b)$ a toujours des solutions.

@@ ch=arithmetique lv=2 src="Annale 2024"
Donnez une relation de Bézout entre 25 et 31 sous la forme $u \times 25 + v \times 31 = 1$ : que vaut $u$ (le plus petit positif) ?
@num 5
@x
$31 = 25 + 6$, $25 = 4 \times 6 + 1$ ; $1 = 25 - 4(31 - 25) = 5 \times 25 - 4 \times 31$.

@@ ch=arithmetique lv=1
À quelle condition $a$ est-il inversible modulo $n$ ?
@ok $\text{pgcd}(a, n) = 1$
@no $a < n$
@no $a$ est premier
@no $n$ est premier
@x
Bézout donne alors l’inverse.

@@ ch=arithmetique lv=2 src="TD6"
Calculez $17^{-1} \bmod 101$.
@num 6
@x
$17 \times 6 = 102 = 101 + 1$.

@@ ch=arithmetique lv=3 src="TD6"
Calculez $357^{-1} \bmod 1234$.
@num 1075
@x
Euclide étendu : $357 \times 1075 = 383\,775 = 311 \times 1234 + 1$.

@@ ch=arithmetique lv=2
Que vaut $\varphi(p)$ pour $p$ premier ?
@ok $p - 1$
@no $p$
@no $p + 1$
@no $(p-1)/2$
@x
Tous les entiers de 1 à $p - 1$ sont premiers avec $p$.

@@ ch=arithmetique lv=2
Que vaut $\varphi(pq)$ pour $p, q$ premiers distincts ?
@ok $(p - 1)(q - 1)$
@no $pq - 1$
@no $p + q$
@no $(p + 1)(q + 1)$
@x
$\varphi$ est multiplicative sur les entiers premiers entre eux.

@@ ch=arithmetique lv=2
Calculez $\varphi(3737)$, sachant que $3737 = 37 \times 101$.
@num 3600
@x
$36 \times 100 = 3600 = 2^4 \cdot 3^2 \cdot 5^2$.

@@ ch=arithmetique lv=2
Calculez $\varphi(26)$.
@num 12
@x
$\varphi(2)\varphi(13) = 1 \times 12$.

@@ ch=arithmetique lv=2
Calculez $\varphi(27)$.
@num 18
@x
$\varphi(3^3) = (3 - 1) \times 3^2 = 18$.

@@ ch=arithmetique lv=2
Que dit le petit théorème de Fermat ?
@ok Si $p$ est premier et $a$ premier avec $p$, alors $a^{p-1} \equiv 1 \pmod p$
@no $a^p \equiv 0 \pmod p$ pour tout $a$
@no $a^{p+1} \equiv a \pmod p$ seulement si $a$ est pair
@no Il existe une infinité de premiers de manière tout à fait systématique
@x
Généralisation (Euler) : $a^{\varphi(n)} \equiv 1 \pmod n$ si $a$ est premier avec $n$.

@@ ch=arithmetique lv=2
Calculez $3^{5032} \bmod 50$.
@num 41
@x
$\varphi(50) = 20$ et $5032 \equiv 12 \pmod{20}$ : $3^{12} = 531\,441 \equiv 41 \pmod{50}$.

@@ ch=arithmetique lv=2
Le théorème chinois des restes s’applique au système $x \equiv a \pmod m$, $x \equiv b \pmod n$ quand…
@ok $m$ et $n$ sont premiers entre eux
@no $m = n$
@no $a = b$
@no Les deux nombres $m$ et $n$ sont tous les deux pairs
@x
La solution est alors unique modulo $mn$.

@@ ch=arithmetique lv=3 src="TD6"
Tables de 25 (12 sur la dernière), canots de 26 (9 dans le dernier), groupes de 27 (23 dans le dernier). Nombre minimal de passagers ?
@num 14387
@x
$x \equiv 12 \bmod 25$, $x \equiv 9 \bmod 26$, $x \equiv 23 \bmod 27$ : restes chinois modulo 17 550.

@@ ch=arithmetique lv=3 src="Annale 2024"
Alice change de clef tous les 25 jours (aujourd’hui), Bob tous les 31 jours (il y a 3 jours). Dans combien de jours changeront-ils le même jour ?
@num 400
@x
$x \equiv 0 \pmod{25}$, $x \equiv 28 \pmod{31}$ ; $x = 25k$ avec $k \equiv 28 \times 5 \equiv 16$, soit $x = 400$.

@@ ch=arithmetique lv=2
Combien d’opérations faut-il environ pour calculer $x^e \bmod n$ par exponentiation rapide ?
@ok Environ $2 \log_2 e$ (carrés et multiplications)
@no $e - 1$
@no $e^2$
@no $\sqrt e$
@x
$688^{79}$ : 6 carrés et 4 multiplications au lieu de 78 multiplications.

@@ ch=arithmetique lv=2
Pour calculer $688^{79}$, quelle décomposition de l’exposant utilise-t-on ?
@ok $79 = 64 + 8 + 4 + 2 + 1$
@no $79 = 70 + 9$
@no $79 = 7 \times 11 + 2$
@no $79 = 80 - 1$
@x
On calcule les carrés successifs $688^2, 688^4, \dots, 688^{64}$ et on multiplie ceux qui correspondent aux bits à 1.

@@ ch=rsa lv=1
Qu’est-ce qu’une fonction à sens unique ?
@ok Facile à calculer, difficile à inverser
@no Une fonction difficile à calculer mais facile à inverser ensuite
@no Une bijection linéaire, dans tous les cas de figure
@no Une fonction constante
@x
Avec une brèche secrète (trappe), l’inversion devient facile pour qui la connaît.

@@ ch=rsa lv=1
Sur quel problème difficile repose la sécurité de RSA ?
@ok La factorisation des grands entiers
@no Le logarithme discret
@no Le problème du sac à dos en toute généralité
@no La recherche active de collisions dans la fonction
@x
El Gamal repose sur le logarithme discret.

@@ ch=rsa lv=1
Quelle est la clef publique RSA ?
@ok Le couple $(n, e)$
@no Le nombre $d$
@no Les facteurs $p$ et $q$
@no $\varphi(n)$
@x
$d$, $p$, $q$ et $\varphi(n)$ restent secrets.

@@ ch=rsa lv=1
Comment chiffre-t-on un message $m$ avec RSA ?
@ok $c = m^e \bmod n$
@no $c = m^d \bmod n$
@no $c = m \times e \bmod n$
@no $c = m + e \bmod n$
@x
Déchiffrement : $m = c^d \bmod n$.

@@ ch=rsa lv=2
Quelle condition doit vérifier l’exposant public $e$ ?
@ok Être premier avec $\varphi(n)$
@no Être pair
@no Être égal à $d$
@no Être strictement supérieur au module $n$
@x
Sinon $e$ n’est pas inversible modulo $\varphi(n)$ et $d$ n’existe pas.

@@ ch=rsa lv=2
Comment Bob calcule-t-il sa clef privée $d$ ?
@ok Comme inverse de $e$ modulo $\varphi(n)$, par l’algorithme d’Euclide étendu
@no Comme étant simplement l’inverse de l’exposant $e$ modulo le nombre entier $n$
@no En factorisant $e$, dans tous les cas de figure, dans la quasi-totalité des situations rencontrées
@no $d = n - e$
@x
$ed \equiv 1 \pmod{\varphi(n)}$.

@@ ch=rsa lv=2 src="Annale 2024"
Clef publique $(95, 25)$. Quelle est la clef privée $d$ ?
@num 49
@x
$\varphi(95) = 4 \times 18 = 72$ et $25 \times 49 = 1225 = 17 \times 72 + 1$.

@@ ch=rsa lv=3 src="Annale 2024"
Avec $(n, e) = (95, 25)$, on a $e^3 \equiv 1 \pmod{72}$. Qu’en déduit-on ?
@ok Rechiffrer deux fois un chiffré redonne le clair : $c^{e^2} \equiv m$ (attaque cyclique)
@no La clef est parfaitement sûre
@no Il faut chiffrer trois fois pour déchiffrer
@no $d = 3$
@x
$c^{e^2} = m^{e^3} \equiv m$ : n’importe qui décrypte sans connaître $d$.

@@ ch=rsa lv=2 src="Annale 2025"
$n = 3737$, $e = 17$. Quelle est la clef privée $d$ ?
@num 2753
@x
$\varphi = 3600$ ; $17 \times 2753 = 46\,801 = 13 \times 3600 + 1$.

@@ ch=rsa lv=2
Pourquoi RSA fonctionne-t-il même si $m$ n’est pas premier avec $n$ ?
@ok Grâce au théorème chinois des restes : l’égalité $m^{ed} \equiv m$ est vraie modulo $p$ et modulo $q$
@no Ce cas ne peut pas se produire
@no Parce que $e$ est premier
@no Parce que $d$ est pair
@x
Si $p \mid m$, les deux côtés valent 0 modulo $p$ ; modulo $q$ on applique Fermat.

@@ ch=rsa lv=2
Connaître $\varphi(n)$ pour un entier RSA $n = pq$ permet de…
@ok factoriser $n$
@no rien de plus
@no calculer $e$ seulement
@no casser AES
@x
$p + q = n - \varphi(n) + 1$ et $pq = n$ : $p$ et $q$ sont racines d’un trinôme.

@@ ch=rsa lv=2
Pourquoi utilise-t-on RSA en chiffrement hybride ?
@ok RSA est beaucoup plus lent qu’un chiffrement symétrique ; il sert à échanger la clef secrète
@no RSA ne peut chiffrer que des nombres pairs
@no RSA n’est pas sûr seul
@no Pour respecter Kerckhoffs
@x
Le message est ensuite chiffré en symétrique (DES, AES).

@@ ch=rsa lv=2
Comment Alice signe-t-elle un message $m$ avec RSA ?
@ok $s = m^{d_A} \bmod n_A$ avec sa clef privée
@no $s = m^{e_B} \bmod n_B$
@no $s = m^{e_A} \bmod n_A$
@no $s = m + d_A$
@x
Bob vérifie $s^{e_A} \bmod n_A = m$.

@@ ch=rsa lv=3 src="Annale 2024"
Comment Charlie peut-il fabriquer un message « signé par Alice » sans sa clef privée ?
@ok Il choisit $\sigma$ et calcule $\mu = \sigma^{e_A} \bmod n_A$ : $(\mu, \sigma)$ passe la vérification
@no Il factorise $n_A$
@no Il copie une ancienne signature sur un nouveau message
@no C’est impossible
@x
Il ne contrôle pas $\mu$ (sans sens en général). Remède : signer $h(m)$.

@@ ch=rsa lv=2 src="Annale 2024"
Quelle propriété de la fonction de hachage empêche la falsification $\mu = \sigma^{e_A}$ quand on signe $h(m)$ ?
@ok La résistance à la préimage (fonction à sens unique)
@no La rapidité de calcul
@no La longueur totalement variable de l’empreinte produite
@no La linéarité
@x
Charlie devrait trouver $\mu$ tel que $h(\mu) = \sigma^{e_A}$.

@@ ch=rsa lv=3 src="TD6"
Chaque lettre (A = 0, …, Z = 25) est chiffrée séparément en RSA avec $n = 18721$, $e = 25$. Comment décrypter sans factoriser ?
@ok Chiffrer soi-même les 26 lettres avec la clef publique et comparer
@no C’est impossible
@no Utiliser Kasiski
@no Calculer directement la valeur de $\varphi(18721)$ par de simples essais successifs
@x
`365, 0, 4845, 17173, 1437, 1437, 0` donne VANESSA.

@@ ch=rsa lv=3 src="TD6"
$n = 4\,112\,783$ est le produit de deux premiers jumeaux $p$ et $p + 2$. Que vaut $p$ ?
@num 2027
@x
$n + 1 = (p + 1)^2 = 2028^2$, donc $p = 2027$ et $q = 2029$.

@@ ch=rsa lv=2
Pourquoi faut-il que $p - q$ soit grand ?
@ok Sinon la méthode de Fermat factorise rapidement $n$
@no Pour que $e$ soit petit
@no Pour que $n$ soit pair
@no En réalité, ce n’est absolument pas nécessaire ici
@x
$n = a^2 - b^2$ avec $a = (p+q)/2$ proche de $\sqrt n$.

@@ ch=rsa lv=2
Que se passe-t-il dans l’attaque cyclique ?
@ok On rechiffre le chiffré jusqu’à retomber sur lui : l’avant-dernier terme est le clair
@no On factorise $n$ par divisions successives
@no On recherche des collisions
@no On attaque le générateur aléatoire
@x
Remède : $e$ d’ordre grand modulo $\varphi(n)$.

@@ ch=rsa lv=2
Quelle propriété distingue le cryptosystème de Rabin ?
@ok Décrypter est prouvé équivalent à factoriser $n$
@no Il n’utilise pas de nombres premiers
@no Il est symétrique
@no Il ne fournit qu’une seule racine possible lors du déchiffrement
@x
Le déchiffrement donne 4 racines carrées dont il faut choisir la bonne.

@@ ch=rsa lv=2
Comment Bob déchiffre-t-il un chiffré El Gamal $(c_1, c_2) = (g^r, m h^r)$ avec $h = g^x$ ?
@ok $m = c_2 \cdot (c_1^x)^{-1}$
@no $m = c_1 \cdot c_2$
@no $m = c_2^x$
@no $m = c_1^{-1}$
@x
$c_1^x = g^{rx} = h^r$.

@@ ch=rsa lv=1
Un système à clef publique peut-il être inconditionnellement sûr ?
@ok Non : avec la clef publique, on peut chiffrer tous les clairs jusqu’à retrouver le chiffré
@no Oui, toujours
@no Oui, si la clef fait 2048 bits
@no Seulement RSA
@x
Sa sécurité est au mieux calculatoire ou prouvable.

@@ ch=hachage lv=1
Quelle est la taille de l’empreinte de SHA-1 ?
@num 160
@x
5 mots de 32 bits. SHA-256 produit 256 bits.

@@ ch=hachage lv=1
Qu’est-ce qu’une collision pour une fonction de hachage ?
@ok Deux messages différents ayant la même empreinte
@no Un message sans empreinte, du moins en première approche
@no Deux empreintes totalement différentes pour un seul et même message
@no Une empreinte nulle
@x
Il en existe forcément (ensemble infini vers ensemble fini) ; il doit être difficile d’en trouver.

@@ ch=hachage lv=2
Une fonction de hachage à sens unique résiste à…
@ok la recherche de préimage
@no la recherche de collision, forcément
@no toutes les attaques
@no la compression
@x
Faiblement résistante = seconde préimage ; fortement résistante = collision.

@@ ch=hachage lv=2
Quel est le plus facile des trois problèmes (préimage, seconde préimage, collision) ?
@ok La collision
@no La préimage
@no La seconde préimage
@no Ils sont équivalents
@x
D’où l’importance de la résistance aux collisions.

@@ ch=hachage lv=2
Une fonction fortement résistante aux collisions est aussi faiblement résistante.
@vrai
@x
Par contraposée : savoir résoudre la seconde préimage donne une collision.

@@ ch=hachage lv=2
Pour une empreinte de $\ell$ bits, combien d’essais demande l’attaque des anniversaires pour trouver une collision avec une chance sur deux ?
@ok Environ $2^{\ell/2}$
@no $2^\ell$
@no $\ell^2$
@no $2^{\ell - 1}$
@x
D’où des empreintes d’au moins 256 bits aujourd’hui.

@@ ch=hachage lv=2
Combien d’empreintes faut-il calculer environ pour trouver une collision sur SHA-1 par l’attaque des anniversaires (puissance de 2) ?
@ok $2^{80}$
@no $2^{160}$
@no $2^{40}$
@no $2^{20}$
@x
$2^{160/2} = 2^{80}$.

@@ ch=hachage lv=2
Dans la construction itérée (Merkle-Damgård), comment calcule-t-on l’empreinte ?
@ok $z_i = f(x_i \| z_{i-1})$ à partir d’une valeur initiale $z_0$, l’empreinte est $z_n$
@no On hache chaque bloc séparément et on concatène, dans tous les cas de figure, de façon tout à fait générale
@no On chiffre le message avec RSA, dans tous les cas de figure, selon cette hypothèse de départ
@no On xore tous les blocs
@x
$f$ est une fonction de compression ; le message est d’abord complété.

@@ ch=hachage lv=2
Quelle est la taille des blocs traités par SHA-1 ?
@num 512
@x
Chaque bloc est découpé en 16 mots de 32 bits, étendus à 80 mots.

@@ ch=hachage lv=3
Un message de $t = 100$ bits est complété pour SHA-1. Combien de zéros $z$ ajoute-t-on après le bit 1 ?
@num 347
@x
$z \equiv 447 - t \pmod{512}$, soit $347$ ; total $100 + 1 + 347 + 64 = 512$.

@@ ch=hachage lv=3
Un message de 448 bits est haché avec SHA-1. Combien de blocs de 512 bits contient le message complété ?
@num 2
@x
$z \equiv 447 - 448 \equiv 511$ ; longueur $448 + 1 + 511 + 64 = 1024$.

@@ ch=hachage lv=2
Combien d’étapes compte le traitement d’un bloc par SHA-1 ?
@num 80
@x
4 fonctions $f_t$ (choix, parité, majorité, parité), une par série de 20 étapes.

@@ ch=hachage lv=2
Quelles fonctions de hachage l’ANSSI recommande-t-elle ?
@ok SHA-2 et SHA-3
@no MD5
@no SHA-1
@no CRC32
@x
SHA-1 est cassée en collision (attaque effective publiée en 2017).

@@ ch=hachage lv=3
Avec $f$ bijection à sens unique, $h(x_1 \| x_2) = f(x_1 \oplus x_2)$. Pourquoi $h$ n’est-elle pas faiblement résistante aux collisions ?
@ok $h(x_2 \| x_1) = h(x_1 \| x_2)$ : échanger les moitiés donne une seconde préimage
@no Elle n’est pas à sens unique
@no Elle produit des empreintes de taille variable, dans la quasi-totalité des situations rencontrées
@no Elle est trop lente
@x
Elle est pourtant à sens unique, car $f$ l’est.

@@ ch=hachage lv=2
Quelle est l’utilité d’une fonction de compression construite comme $e_k(x) \oplus x$ ?
@ok Fabriquer une fonction de compression à partir d’un chiffrement par blocs
@no Chiffrer un message de façon réversible, dans ce cas précis, dans ce cas précis
@no Générer des clefs RSA, dans tous les cas de figure, dans la quasi-totalité des situations rencontrées
@no Compresser des images
@x
Le $\oplus x$ empêche d’inverser la compression même en connaissant $k$.

@@ ch=annales lv=2 src="Annale 2024" ctx=annale24-des
La clef DES `463D8AD56B349B46` est-elle valide ?
@ok Oui : chaque octet contient un nombre impair de 1
@no Non : elle a 64 bits
@no Non : la parité est paire
@no On ne peut pas le savoir sans PC1, dans la quasi-totalité des situations rencontrées
@x
46 (3 uns), 3D (5), 8A (3), D5 (5), 6B (5), 34 (3), 9B (5), 46 (3).

@@ ch=annales lv=3 src="Annale 2024" ctx=annale24-des
Que remarque-t-on en découpant $PC1(K)$ en paquets de 7 bits pour $K$ = `463D8AD56B349B46` ?
@ok Chaque moitié de 28 bits est formée de 4 fois le même paquet de 7 bits
@no Tous les bits sont nuls
@no Les paquets sont tous différents, dans tous les cas de figure, dans ce cas précis
@no La moitié droite est l’inverse de la gauche, dans tous les cas de figure
@x
$C_0$ = 4 × `0100110`, $D_0$ = 4 × `1101010` : période 7, d’où $k_1 = k_5 = k_9$ et $k_8 = k_{12} = k_{16}$.

@@ ch=annales lv=2 src="Annale 2025"
Pour $n$ uniforme entre 0 et 999, quelle est l’espérance du nombre de chiffres de son écriture décimale ?
@num 2.89 | 2,89
@tol 0.001
@x
$0{,}01 \times 1 + 0{,}09 \times 2 + 0{,}9 \times 3 = 2{,}89$.

@@ ch=annales lv=3 src="Annale 2025"
Combien de bits faut-il en moyenne pour écrire $n \in [0, 999]$ en écriture positionnelle (chiffres uniformes) ?
@num 9.6 | 9,6
@tol 0.05
@x
$E(N) \times \log_2 10 \approx 2{,}89 \times 3{,}32 \approx 9{,}6$.

@@ ch=annales lv=3 src="Annale 2025"
En chiffres romains (I, V, X, L, C, D), combien de symboles faut-il en moyenne pour écrire $n \in [0, 999]$ ?
@num 6
@x
Par position : 1,4 symbole de type I et 0,6 autre, soit 2 ; trois positions : 6.

@@ ch=annales lv=3 src="Annale 2025"
Quelle est l’entropie (en bits) d’un symbole romain tiré au hasard, avec $p(I) = p(X) = p(C) = 7/30$ et $p(V) = p(L) = p(D) = 1/10$ ?
@num 2.466 | 2,466
@tol 0.01
@x
$0{,}7 \log_2(30/7) + 0{,}3 \log_2 10 \approx 1{,}470 + 0{,}997$. Soit $6 \times 2{,}47 \approx 14{,}8$ bits par nombre.

@@ ch=annales lv=2 src="Annale 2025"
$n = 3737 = 37 \times 101$, $e = 17$. Le choix de $e$ est-il correct ?
@ok Oui : $\varphi(n) = 3600 = 2^4 \cdot 3^2 \cdot 5^2$ et 17 ne le divise pas
@no Non : 17 divise 3600
@no Non : $e$ doit être pair
@no Non : $e$ doit être supérieur à $n$, dans tous les cas de figure, dans absolument tous les cas de figure possibles
@x
Il faut $e$ premier avec $\varphi(n)$.

@@ ch=annales lv=3 src="Annale 2025"
Comment Bob déchiffre-t-il $c = 1009$ (clef $n = 3737$, $d = 2753$) ? Donnez le clair.
@num 100
@x
$m = 1009^{2753} \bmod 3737 = 100$ (exponentiation rapide ou restes chinois) ; on vérifie $100^{17} \equiv 1009$.

@@ ch=annales lv=3 src="Annale 2025"
Quelles propriétés doivent satisfaire $p$, $q$ et $e$ dans RSA ?
@model
- $p$ et $q$ premiers **distincts**, **grands** (au moins 512 à 1024 bits chacun), pas trop proches ($p - q$ grand, contre Fermat), avec $p \pm 1$ et $q \pm 1$ ayant de grands facteurs premiers ;
- $e$ **premier avec** $\varphi(n) = (p-1)(q-1)$ (pour que $d$ existe), $1 < e < \varphi(n)$, d’**ordre grand** modulo $\varphi(n)$ (contre l’attaque cyclique).
