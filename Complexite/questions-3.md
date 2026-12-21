@@ ch=td2 lv=1 src="TD2"
Comment une MT multiplie-t-elle par 2 un entier écrit en binaire ?
@ok Elle va au bout du nombre et écrit un 0 sur le premier blanc
@no Elle recopie le nombre deux fois de suite
@no Elle ajoute 1 à chacun des bits
@no Elle efface le tout dernier bit
@x
Décalage à gauche : 101 → 1010.

@@ ch=td2 lv=1 src="TD2"
Quel est le quotient de la division par 2 de $n$ écrit en binaire ?
@ok $n$ privé de son dernier bit
@no le dernier bit de $n$
@no $n$ suivi d’un 0
@no le premier bit de $n$
@x
$n = 2 \times (b_k \dots b_1)_2 + b_0$.

@@ ch=td2 lv=2 src="TD2" ctx=td2-reste
Machine du reste : quel résultat sur l’entrée 1011 ?
@num 1
@x
Le reste de la division par 2 est le dernier bit : la machine va au bout, garde ce bit et efface tout ce qui est à sa gauche. $1011_2 = 11 = 2 \times 5 + 1$ : il reste `1`.

@@ ch=td2 lv=2 src="TD2"
Pour copier un mot sur {a, b}, pourquoi faut-il des états $q_{1a}$, $q_{2a}$, $q_{1b}$, $q_{2b}$ ?
@ok Pour mémoriser la lettre transportée (l’état est la seule mémoire)
@no Pour aller plus vite
@no Parce que la bande est finie
@no Pour gérer le mot vide
@x
Avec $k$ lettres, $k$ copies des états « aller ».

@@ ch=td2 lv=2 src="TD2" ctx=td2-copie
Pourquoi la machine de copie sur {a} a-t-elle deux états de retour ($q_3$, $q_4$) ?
@ok Au retour, il faut distinguer la copie, le séparateur et l’original
@no Pour effacer la copie
@no Pour compter les lettres
@no Ce n’est pas nécessaire
@x
Au retour, la tête traverse d’abord la **copie**, puis le **séparateur** □, puis l’**original** jusqu’à la dernière marque $A$. En lisant un □, une machine à un seul état de retour ne saurait pas s’il s’agit du séparateur (il faut continuer) ou de la fin. $q_3$ signifie « je suis dans la copie », $q_4$ « j’ai passé le séparateur, je suis dans l’original » : c’est l’état qui mémorise la zone.

@@ ch=td2 lv=2 src="TD2"
Quelle est la complexité de la copie d’un mot de longueur $n$ par une MT à une bande ?
@ok $\Theta(n^2)$ transitions
@no $\Theta(n)$
@no $\Theta(n \log n)$ transitions en tout
@no $\Theta(2^n)$
@x
Un aller-retour d’environ $2n$ cases par lettre.

@@ ch=td2 lv=2 src="TD2" ctx=td2-ex4
Machine de l’exercice 4 : le mot aabb est-il accepté ?
@faux
@x
Chaque tour marque un a et deux b : au 2ᵉ tour, plus de b.

@@ ch=td2 lv=2 src="TD2" ctx=td2-ex4
Machine de l’exercice 4 : le mot abb est-il accepté ?
@vrai
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-ex4
Quel langage accepte la machine de l’exercice 4 ?
@ok $\{a^n b^{2n} \mid n \in \mathbb N\}$
@no $\{a^n b^n \mid n \in \mathbb N\}$
@no $\{a^{2n} b^n\}$
@no $\{(ab)^n\}$
@x
L’état $q_2$ exige un second b.

@@ ch=td2 lv=2 src="TD2" ctx=td2-ex4
Le mot vide est-il accepté par la machine de l’exercice 4 ?
@vrai
@x
$q_0$ lit le blanc et passe en $q_{acc}$ ($n = 0$).

@@ ch=td2 lv=2 src="TD2"
Pour passer de la machine $a^n b^{2n}$ à une machine $a^n b^n$, que change-t-on ?
@ok On repart à gauche après un seul b (on supprime l’état du 2ᵉ b)
@no On ajoute un état qui marque un troisième b
@no On remplace A par B
@no On inverse acceptation et rejet
@x

@@ ch=td2 lv=3 src="TD2"
L’addition par « décrémenter y, incrémenter x » a quelle complexité en la taille de y ?
@ok Exponentielle : y tours, et y ≈ 2^|y|
@no Linéaire en la taille de y
@no Quadratique en la taille de l’écriture de y
@no Constante, indépendante de y
@x
L’addition posée bit à bit est en $\Theta(n^2)$.

@@ ch=td2 lv=2 src="TD2"
Quand y vaut 0, en quoi s’est transformé y avant d’atteindre le séparateur ?
@ok En une suite de 1 (ses 0 sont devenus 1 par emprunt)
@no En une très longue suite de 0 écrite tout au long de la bande
@no Il a déjà été entièrement effacé de la bande de travail
@no Il s’est transformé en x
@x
D’où l’effacement de 1 dans $q_6$.

@@ ch=td2 lv=2 src="TD2"
L’ensemble des machines de Turing sur Σ est…
@ok infini dénombrable
@no fini
@no non dénombrable
@no de la puissance du continu
@x
Réunion dénombrable d’ensembles finis, ou codage injectif dans $\{0,1,\#\}^*$.

@@ ch=td2 lv=3 src="TD2"
Pourquoi existe-t-il des langages acceptés par aucune MT ?
@ok Les langages sont non dénombrables, les MT dénombrables
@no Parce que certaines MT bouclent indéfiniment sans s’arrêter
@no Parce que l’alphabet est fini
@no Parce que la bande de travail est supposée de longueur infinie
@x
$\mathcal P(\Sigma^*)$ est en bijection avec $\mathcal P(\mathbb N)$.

@@ ch=td3 lv=1 src="TD3"
Que fait une colonne $R_i^- / R_j^+$ ?
@ok Elle transfère $R_i$ dans $R_j$ et vide $R_i$
@no Elle copie $R_i$ dans $R_j$ sans jamais le vider
@no Elle échange $R_i$ et $R_j$
@no Elle multiplie $R_i$ par $R_j$
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-soustraction
La machine de soustraction v1 avec $m = 2$, $n = 5$ calcule…
@ok 0, c’est-à-dire max(m − n, 0)
@no −3
@no 3
@no elle ne s’arrête jamais du tout
@x
R3 s’épuise avant R2.

@@ ch=td3 lv=2 src="TD3"
Combien de registres faut-il au minimum pour échanger $R_1$ et $R_2$ ?
@num 3
@x
Un registre auxiliaire à 0.

@@ ch=td3 lv=2 src="TD3"
Pour calculer $2n$, que contient le corps de la boucle $R_1^-$ ?
@ok Deux sommets $R_2^+$
@no Un sommet $R_2^+$
@no Deux sommets $R_1^-$
@no Un sommet $R_2^-$
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-div2
Dans la machine « div 2 », où est mémorisé le reste ?
@ok Dans l’endroit du graphe d’où l’on sort
@no Dans $R_1$
@no Dans un compteur de pas spécialement dédié à cela
@no Il n’est pas calculé
@x
Puis $R_3^+$ si l’on sort au second $R_1^-$.

@@ ch=td3 lv=2 src="TD3" ctx=td3-div2
Machine « div 2 » sur $n = 7$ : que valent $R_2$ et $R_3$ ?
@ok $R_2 = 3$, $R_3 = 1$
@no $R_2 = 3$, $R_3 = 0$
@no $R_2 = 4$, $R_3 = 1$
@no $R_2 = 7$, $R_3 = 0$
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-produit
Dans la machine produit, à quoi sert le registre $R_4$ ?
@ok À sauvegarder $R_1$ pour le restaurer après l’avoir vidé
@no À stocker le résultat
@no À compter les tours
@no Il ne sert à rien
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-produit
Qu’obtient-on si l’on oublie la restauration (*) dans la machine produit ?
@ok $a$ au lieu de $a \times b$
@no $0$
@no $a + b$
@no la machine ne s’arrête pas
@x
Après le premier tour, R1 = 0 et les tours suivants n’ajoutent rien.

@@ ch=td3 lv=2 src="TD3" ctx=td3-division
Division de $a = 8$ par $b = 3$ : que valent le quotient et le reste calculés ?
@ok 2 et 2
@no 3 et 2
@no 2 et 3
@no 2 et 0
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-division
Que fait la machine de division avec $b = 0$ ?
@ok Elle ne s’arrête jamais
@no Elle renvoie la valeur 0
@no Elle renvoie directement a
@no Elle s’arrête en signalant une erreur
@x
La fonction calculée est partielle.

@@ ch=td3 lv=2 src="TD3"
Dans la simulation par une MT à deux bandes, comment décrémente-t-on un registre ?
@ok En effaçant le 1 le plus à gauche
@no En effaçant plutôt le 1 le plus à droite
@no En écrivant un 0 par-dessus le 1
@no En reculant la tête d’une case
@x
La tête reste ainsi sur le premier 1 restant.

@@ ch=td3 lv=2 src="TD3"
Dans la simulation, à quoi correspond un état de la MT ?
@ok À un sommet du graphe de la machine à registres
@no À un registre de la machine
@no À une valeur précise stockée dans un certain registre
@no À un unique pas de calcul élémentaire de la machine
@x
Une bande par registre, un état par sommet.

@@ ch=td4 lv=1 src="TD4"
Une machine qui reconnaît $L$ (RE) doit…
@ok s’arrêter dans $q_Y$ si et seulement si $w \in L$, et peut boucler sinon
@no s’arrêter toujours
@no boucler sur les mots de L
@no s’arrêter dans $q_N$ sur tous les mots hors de L
@x

@@ ch=td4 lv=2 src="TD4"
Pour une fonction totale $f$, $f$ est calculable si et seulement si son graphe est…
@ok décidable
@no reconnaissable seulement
@no fini
@no non reconnaissable
@x

@@ ch=td4 lv=2 src="TD4"
Pour une fonction partielle $f$, $f$ est calculable si et seulement si son graphe est…
@ok reconnaissable
@no décidable
@no co-reconnaissable
@no fini
@x

@@ ch=td4 lv=2 src="TD4"
Pourquoi la recherche « i = 0, 1, 2, … en exécutant $M_C(n, i)$ jusqu’au bout » échoue-t-elle si $C \in RE$ seulement ?
@ok $M_C$ peut boucler sur un $i$ et bloquer la recherche
@no Parce que la fonction $f$ n’est définie pour aucun entier
@no Parce que l’ensemble des candidats $C$ est en fait infini
@no En réalité, elle n’échoue pas
@x
D’où la recherche entrelacée.

@@ ch=td4 lv=2 src="TD4"
Que fait l’étape $t$ de la recherche entrelacée ?
@ok Exécuter au plus $t$ pas de calcul sur chacun des candidats $0..t$
@no Exécuter $M_C$ jusqu’au bout sur le candidat $t$
@no Tester le candidat $t$ pendant 1 pas
@no Attendre $t$ secondes
@x

@@ ch=td4 lv=2 src="TD4"
Quel est le 5ᵉ mot de {a, b}* dans l’ordre militaire (en partant de ε) ?
@ans ab
@x
ε, a, b, aa, ab.

@@ ch=td4 lv=2 src="TD4"
Quel est le successeur de bb pour l’ordre militaire ?
@ans aaa
@x
Que des b : le mot s’allonge.

@@ ch=td4 lv=2 src="TD4"
Quel est le successeur de abb ?
@ans baa
@x
Les b de droite deviennent a, le premier a devient b.

@@ ch=td4 lv=2 src="TD4"
Pourquoi l’ordre lexicographique seul ne permet-il pas d’énumérer {a, b}* ?
@ok Il y a une infinité de mots avant b (a, aa, aaa, …)
@no Parce que cet ordre n’est pas total
@no Parce que cet ordre n’est pas calculable en pratique
@no Parce qu’il place ε tout en dernier
@x

@@ ch=td4 lv=2 src="TD4"
Pour $L$ infini : $L$ décidable si et seulement s’il existe…
@ok un énumérateur ordonné de L
@no un énumérateur quelconque de L
@no une machine à registres dédiée à L
@no aucun énumérateur possible
@x

@@ ch=td4 lv=2 src="TD4"
$L$ est reconnaissable si et seulement s’il existe…
@ok un énumérateur de L
@no un énumérateur ordonné de L
@no un décideur de L
@no un automate fini pour L
@x

@@ ch=td4 lv=3 src="TD4"
Donnez un langage qui possède un énumérateur mais aucun énumérateur ordonné.
@ok Le langage de l’arrêt (ou $\{w_n \mid M_n \text{ accepte } w_n\}$)
@no $A^*$
@no $\{a^n b^n\}$
@no $L_{diag} = \{w_n \mid M_n \text{ n’accepte pas } w_n\}$
@x
Reconnaissable mais non décidable (et infini).

@@ ch=td4 lv=3 src="TD4"
Montrez que si $f$ est totale et que son graphe $C$ est décidable, alors $f$ est calculable.
@model
Sur l’entrée $n$ : pour $i = 0, 1, 2, \dots$, exécuter $M_C(n, i)$ (s’arrête toujours car $C \in \mathcal R$) ; renvoyer le premier $i$ accepté. La boucle termine car $f$ est totale : pour $i = f(n)$, $M_C$ accepte. Le résultat est juste car $(n, i) \in C$ pour un seul $i$, qui est $f(n)$. Donc $f$ est calculable.

@@ ch=td1 lv=1 src="TD1"
Quelle caractérisation de « dénombrable » utilise-t-on dans presque toutes les preuves du TD 1 ?
@ok Il existe une injection de $A$ dans $\mathbb N$
@no Il existe une surjection de $\mathbb N$ dans $A$ qui est injective
@no $A$ est infini
@no $A$ est inclus dans $\mathbb R$
@x
Elle évite de distinguer le cas fini et le cas infini.

@@ ch=td1 lv=1 src="TD1"
Avec la numérotation $f(n) = -n/2$ (n pair), $(n+1)/2$ (n impair), que vaut $f(5)$ ?
@num 3
@x
5 est impair : $(5 + 1)/2 = 3$.

@@ ch=td1 lv=2 src="TD1"
Que vaut la fonction de couplage de Cantor $\pi(2, 1) = \frac{(i+j)(i+j+1)}{2} + j$ ?
@num 7
@x
$s = 3$ : $\frac{3 \times 4}{2} + 1 = 7$.

@@ ch=td1 lv=2 src="TD1"
Pour montrer que $A \cup B$ est dénombrable, pourquoi envoie-t-on $B$ sur $2f_B(x) + 1$ seulement pour $x \in B \setminus A$ ?
@ok Pour ne pas numéroter deux fois un élément commun
@no Pour rendre la fonction totalement surjective sur $\mathbb N$
@no Parce que $B$ est plus petit que $A$
@no Ce n’est pas réellement nécessaire
@x
Un élément de $A \cap B$ reçoit son numéro pair et un seul.

@@ ch=td1 lv=2 src="TD1"
Pourquoi faut-il la forme irréductible $p/q$ pour injecter $\mathbb Q$ dans $\mathbb Z \times \mathbb N^*$ ?
@ok Sinon un même rationnel ($1/2 = 2/4$) aurait plusieurs images
@no Pour que $q$ soit premier
@no Pour que l’application soit surjective
@no Parce que $\mathbb Z$ n’est pas dénombrable
@x
L’écriture irréductible avec $q > 0$ est unique : l’application est bien définie.

@@ ch=td1 lv=2 src="TD1"
Dans le procédé diagonal sur les suites binaires, comment construit-on la suite $t$ ?
@ok $t_n = 1 - s_{n,n}$ pour tout $n$
@no $t_n = s_{n,n}$
@no $t_n = s_{n,n+1}$
@no $t$ est partout égale à la suite nulle
@x
$t$ diffère de chaque $s_n$ à la position $n$.

@@ ch=td1 lv=3 src="TD1"
Pourquoi la diagonale sur $]0,1[$ n’utilise-t-elle que les chiffres 4 et 5 ?
@ok Pour que le développement de $y$ soit unique
@no Pour que le nombre $y$ soit toujours rationnel
@no Pour aller plus vite
@no Parce que 4 + 5 = 9
@x
Sans 0 ni 9, différer d’une décimale signifie bien être un réel différent.

@@ ch=td1 lv=2 src="TD1"
Théorème de Cantor : quelle partie de $E$ n’a pas d’antécédent par $f : E \to \mathcal P(E)$ ?
@ok $D = \{x \in E \mid x \notin f(x)\}$
@no $D = \{x \in E \mid x \in f(x)\}$
@no $E$ lui-même
@no l’ensemble vide
@x
Si $D = f(a)$, alors $a \in D \iff a \notin D$.

@@ ch=td1 lv=1 src="TD1"
Quel mot montre que $L_1 = a^*b^* \neq L_3 = \{a, b\}^*$ ?
@ok $ba$
@no $ab$
@no $aabb$
@no $\varepsilon$
@x
Dans $L_1$, aucun $a$ ne suit un $b$.

@@ ch=td1 lv=2 src="TD1"
L’ensemble des langages sur un alphabet $\Sigma$ est dénombrable.
@faux
@x
C’est $\mathcal P(\Sigma^*)$, en bijection avec $\mathcal P(\mathbb N)$, non dénombrable.

@@ ch=td1 lv=2 src="TD1"
Pourquoi existe-t-il forcément des problèmes indécidables ?
@ok Les programmes sont dénombrables, les langages non
@no Parce que tous les ordinateurs ont une mémoire finie
@no Parce que l’ensemble $\mathbb R$ n’est pas dénombrable du tout
@no Parce que P ≠ NP
@x
Il y a plus de langages que de programmes pour les reconnaître.
