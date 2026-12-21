@@ ch=demonstration lv=1
Quelle technique choisir pour montrer qu’un ensemble n’est pas dénombrable ?
@ok Le raisonnement par l’absurde (souvent avec la diagonale)
@no Un exemple bien choisi qui illustre clairement la propriété
@no La double inclusion des deux ensembles
@no Une récurrence sur la taille de l’ensemble
@x
« n’est pas », « il n’existe aucun » → supposer le contraire et trouver une contradiction.

@@ ch=demonstration lv=1
Pour démontrer « pour tout $x \in A$, $P(x)$ », on…
@ok prend un $x$ quelconque de $A$ et on montre $P(x)$
@no vérifie que $P$ tient sur trois ou quatre exemples
@no suppose d’emblée, à tort, que $P(x)$ est déjà vrai
@no exhibe un $x$ particulier tel que $P(x)$
@x
Un exemple suffit pour « il existe » ou pour un contre-exemple, jamais pour « pour tout ».

@@ ch=demonstration lv=1
Pour montrer que deux langages $L_1$ et $L_2$ sont différents, il suffit…
@ok d’exhiber un mot dans l’un et pas dans l’autre
@no de montrer que leurs deux alphabets sont différents
@no de faire une double inclusion des deux langages
@no de montrer qu’ils sont tous les deux infinis
@x
Pour l’égalité, il faudrait une double inclusion.

@@ ch=demonstration lv=2
Dans la preuve d’une équivalence $P \iff Q$, quelle est l’erreur classique ?
@ok Démontrer deux fois le même sens (utiliser $P$ dans le sens ⇐)
@no Titrer clairement chacun des deux sens distincts de l’équivalence
@no Commencer la preuve par le sens direct ⇒
@no Utiliser une définition du cours
@x
Dans le sens (⇐), l’hypothèse est $Q$ : on n’a plus le droit d’utiliser $P$.

@@ ch=demonstration lv=2
Quelles sont les composantes d’une preuve par invariant de boucle ?
@ok Initialisation
@ok Hérédité (conservation par un tour)
@ok Sortie (invariant + condition d’arrêt donnent le résultat)
@ok Terminaison (un variant entier positif qui diminue strictement)
@x
Oublier la terminaison est l’erreur la plus fréquente quand on veut prouver la décidabilité.

@@ ch=demonstration lv=2
Qu’est-ce qu’un variant de boucle ?
@ok Une quantité entière positive qui diminue strictement à chaque tour
@no Une propriété qui reste vraie à chaque tour de boucle
@no Une variable dont la valeur ne change jamais
@no Le nombre d’états de la machine
@x
Elle ne peut pas diminuer indéfiniment : la boucle termine.

@@ ch=demonstration lv=2
Pourquoi ne peut-on pas écrire « exécuter $M$ ; si elle ne s’arrête pas, alors… » dans un algorithme ?
@ok Détecter qu’une machine boucle est impossible : c’est le problème de l’arrêt
@no Parce que cette simulation serait beaucoup trop lente à exécuter
@no Parce qu’une machine de Turing finit toujours par s’arrêter
@no C’est en réalité parfaitement autorisé
@x
On peut seulement simuler $M$ pendant un nombre borné de pas.

@@ ch=demonstration lv=2
Pour montrer qu’un problème $Y$ est indécidable, on…
@ok suppose $Y$ décidable et on décide alors l’arrêt
@no montre qu’il appartient à la classe NP
@no teste la machine sur toutes les entrées possibles
@no montre que l’ensemble de toutes les instances est fini
@x
C’est une réduction au problème de l’arrêt.

@@ ch=demonstration lv=1
Une preuve se conclut en…
@ok citant la définition de ce qu’on voulait montrer
@no recopiant mot pour mot l’énoncé complet de départ
@no donnant un unique exemple représentatif
@no écrivant « c’est évident »
@x
« … donc $M$ reconnaît $L$ : par définition, $L \in$ RE. » Le correcteur cherche cette phrase.

@@ ch=demonstration lv=2
Vérifier une propriété sur plusieurs exemples démontre qu’elle est vraie pour tout $n$.
@faux
@x
Un exemple sert à prouver « il existe » ou à réfuter (contre-exemple).

@@ ch=denombrabilite lv=1
Qu’est-ce qu’un ensemble dénombrable ?
@ok Un ensemble fini ou en bijection avec $\mathbb{N}$
@no N’importe quel ensemble infini, sans aucune condition
@no Un ensemble dont tous les éléments sont des nombres
@no Un ensemble en bijection avec $\mathbb{R}$
@x
Infini dénombrable : en bijection avec $\mathbb{N}$.

@@ ch=denombrabilite lv=2
$D$ est dénombrable si et seulement s’il existe…
@ok une injection de $D$ dans $\mathbb{N}$
@ok une surjection de $\mathbb{N}$ sur $D$ (pour $D$ non vide)
@no une injection de $\mathbb{N}$ dans $D$
@no une surjection de $D$ sur $\mathbb{N}$
@x
Sens des flèches : injection **depuis** $D$, surjection **vers** $D$.

@@ ch=denombrabilite lv=1
L’ensemble $\mathbb{Z}$ est-il dénombrable ?
@ok Oui : on l’énumère 0, 1, −1, 2, −2, …
@no Non, car il est infini dans les deux sens
@no Seulement sa partie positive est dénombrable
@no Non, puisqu’il contient $\mathbb{N}$
@x
$f(n) = -n/2$ si $n$ pair, $(n+1)/2$ si $n$ impair est une bijection.

@@ ch=denombrabilite lv=2
Que vaut la numérotation de Cantor $\pi(i, j) = \frac{(i+j)(i+j+1)}{2} + i$ pour le couple $(1, 2)$ ?
@num 7
@x
$(1 + 2)(1 + 2 + 1)/2 + 1 = 6 + 1 = 7$.

@@ ch=denombrabilite lv=2
Quel couple $(i, j)$ reçoit le numéro 2 par $\pi(i, j) = \frac{(i+j)(i+j+1)}{2} + i$ ?
@ok $(1, 0)$
@no $(0, 2)$
@no $(2, 0)$
@no $(0, 1)$
@x
Diagonale $i + j = 1$ : $(0,1) \mapsto 1$, $(1,0) \mapsto 2$.

@@ ch=denombrabilite lv=2
Comment montrer que la réunion $A \cup B$ de deux dénombrables est dénombrable ?
@ok Numéros pairs pour $A$, impairs pour $B \setminus A$
@no En additionnant terme à terme les numéros de $A$ et $B$
@no En prenant l’intersection des deux ensembles
@no C’est faux en général
@x
On traite à part les éléments communs pour ne pas les numéroter deux fois.

@@ ch=denombrabilite lv=2
Comment montre-t-on que $\mathbb{Q}$ est dénombrable ?
@ok $p/q$ irréductible injecte $\mathbb{Q}$ dans $\mathbb{Z} \times \mathbb{N}^*$
@no Par l’argument diagonal de Cantor
@no C’est faux : $\mathbb{Q}$ n’est pas dénombrable
@no En l’injectant dans l’ensemble $\mathbb{R}$
@x
Écriture unique avec $\text{pgcd}(p, q) = 1$, $q > 0$.

@@ ch=denombrabilite lv=2
Pourquoi l’ensemble $A^*$ des mots sur un alphabet fini est-il dénombrable ?
@ok C’est une réunion dénombrable des $A^n$, tous finis
@no Parce que chaque mot y est toujours de longueur bornée
@no Parce que l’alphabet sous-jacent est lui-même infini
@no Il ne l’est pas
@x
Ordre « militaire » : ε, a, b, aa, ab, ba, bb, aaa…

@@ ch=denombrabilite lv=2
Pourquoi l’ordre du dictionnaire ne permet-il pas d’énumérer $\{a, b\}^*$ ?
@ok a, aa, aaa, … précèdent tous b : on n’atteint jamais b
@no Parce que l’alphabet sous-jacent contient trop de lettres
@no Parce qu’il ne contient pas le mot vide
@no Parce qu’il est trop lent
@x
Il faut que chaque mot n’ait qu’un nombre fini de prédécesseurs.

@@ ch=denombrabilite lv=1
L’ensemble des programmes C est-il dénombrable ?
@ok Oui : des textes finis sur ASCII, une partie de ASCII*
@no Non, car on peut en écrire une infinité
@no Seulement les programmes qui compilent vraiment sans erreur
@no Non, à cause des entiers non bornés qu’ils peuvent manipuler
@x
De même pour les machines de Turing, codées par des mots $\langle M \rangle$.

@@ ch=denombrabilite lv=2
Dans la preuve diagonale pour les suites binaires $s_0, s_1, \dots$, comment construit-on la suite $t$ ?
@ok $t_n = 1 - s_{n,n}$
@no $t_n = s_{n,n}$
@no $t_n = s_{0,n}$
@no $t_n = 0$ pour tout $n$
@x
$t$ diffère de $s_n$ en position $n$ : elle n’est pas dans la liste.

@@ ch=denombrabilite lv=2
Énoncez le théorème de Cantor.
@ok Pour tout ensemble $E$, il n’existe aucune surjection de $E$ sur $\mathcal{P}(E)$
@no Les ensembles $\mathbb{N}$ et $\mathbb{Z}$ ont le même cardinal
@no Tout ensemble infini est en fait dénombrable
@no L’ensemble $\mathbb{R}$ est dénombrable
@x
Preuve : $D = \{x \mid x \notin f(x)\}$ n’a pas d’antécédent.

@@ ch=denombrabilite lv=3
Dans la preuve du théorème de Cantor, quel ensemble n’a pas d’antécédent par $f : E \to \mathcal{P}(E)$ ?
@ok $D = \{x \in E \mid x \notin f(x)\}$
@no $E$ tout entier
@no $\emptyset$
@no $\{x \mid x \in f(x)\}$
@x
Si $f(a) = D$ : $a \in D \iff a \notin f(a) = D$. Contradiction.

@@ ch=denombrabilite lv=2
Dans la preuve diagonale pour $]0, 1[$, pourquoi n’utilise-t-on que les chiffres 4 et 5 ?
@ok Pour éviter l’ambiguïté $0{,}0999\ldots = 0{,}1$
@no Parce que ce sont deux chiffres pairs consécutifs
@no Pour que le nombre ainsi construit soit rationnel
@no Par pure convention arbitraire
@x
Un nombre a deux développements seulement s’il se termine par des 0 ou des 9.

@@ ch=denombrabilite lv=1
Lesquels de ces ensembles ne sont pas dénombrables ?
@ok $\mathbb{R}$
@ok $\mathcal{P}(\mathbb{N})$
@ok L’ensemble des langages sur $\{a, b\}$
@no $\mathbb{Q}$
@x
$\mathbb{Q}$, $\mathbb{N}^2$, $A^*$, les programmes sont dénombrables.

@@ ch=denombrabilite lv=2
Comment montrer que les irrationnels ne sont pas dénombrables ?
@ok Sinon $\mathbb{R}$ serait une réunion de deux dénombrables
@no Parce que $\sqrt 2$ est un nombre irrationnel et que cela suffit
@no Par une récurrence sur les entiers
@no C’est faux : ils sont dénombrables
@x
Or $\mathbb{R}$ n’est pas dénombrable : contradiction.

@@ ch=denombrabilite lv=2
Pourquoi existe-t-il des fonctions non calculables ?
@ok Les machines sont dénombrables, pas les fonctions $\mathbb{N} \to \{0,1\}$
@no Parce que les ordinateurs ont une mémoire finie
@no Parce que certaines fonctions sont bien trop lentes à calculer
@no Il n’en existe pas
@x
Argument de cardinalité : il prouve l’existence sans exemple.

@@ ch=denombrabilite lv=3 src="Annale 2025"
Pourquoi l’ensemble des langages RE est-il dénombrable ?
@ok $M \mapsto L(M)$ surjecte les machines (dénombrables) sur RE
@no Parce que chaque langage RE est forcément un ensemble fini
@no Parce que la classe RE est entièrement incluse dans la classe R
@no Il ne l’est pas
@x
L’image d’un dénombrable par une surjection est dénombrable.

@@ ch=denombrabilite lv=3 src="Annale 2025"
L’ensemble des langages non RE est-il dénombrable ?
@ok Non : sinon tous les langages formeraient un dénombrable
@no Oui, exactement comme l’ensemble de tous les langages RE
@no Oui, car cet ensemble est vide
@no On ne peut pas le savoir
@x
Or l’ensemble des langages est en bijection avec $\mathcal{P}(\mathbb{N})$.

@@ ch=denombrabilite lv=2
Un sous-ensemble d’un ensemble dénombrable est toujours dénombrable.
@vrai
@x
On compose l’injection $A \to \mathbb{N}$ avec l’inclusion $B \to A$.

@@ ch=langages lv=1
Qu’est-ce qu’un alphabet ?
@ok Un ensemble fini de symboles
@no Un ensemble infini de mots
@no Une suite ordonnée de lettres
@no Un langage particulier
@x
Exemples : $\{0, 1\}$, $\{a, b\}$.

@@ ch=langages lv=1
Qu’est-ce qu’un langage sur un alphabet $A$ ?
@ok Une partie de $A^*$
@no Un mot de longueur infinie
@no Une machine de Turing
@no Un alphabet plus grand
@x
Un ensemble (fini ou infini) de mots finis.

@@ ch=langages lv=1
Combien y a-t-il de mots de longueur 3 sur l’alphabet $\{a, b\}$ ?
@num 8
@x
$|A|^n = 2^3 = 8$.

@@ ch=langages lv=1
Le mot vide appartient-il à $a^* b^*$ ?
@vrai
@x
$\varepsilon = a^0 b^0$.

@@ ch=langages lv=1
Lequel de ces mots appartient à $(ab)^*$ ?
@ok abab
@no aab
@no ba
@no a
@x
$(ab)^* = \{\varepsilon, ab, abab, \dots\}$.

@@ ch=langages lv=2 src="TD1"
Quel mot prouve que $a^* b^* \neq (ab)^*$ ?
@ok aa
@ok abab
@no ε
@no ab
@x
`aa` est dans $a^*b^*$ mais pas dans $(ab)^*$ ; `abab` est dans $(ab)^*$ mais pas dans $a^*b^*$. ε et `ab` sont dans les deux.

@@ ch=langages lv=2 src="TD1"
Quel mot prouve que $(ab)^* \neq \{a, b\}^*$ ?
@ok a
@no ab
@no ε
@no abab
@x
`a` est dans $\{a,b\}^*$ mais pas dans $(ab)^*$ (longueur impaire).

@@ ch=langages lv=2
L’ensemble de tous les langages sur $\{a, b\}$ est dénombrable.
@faux
@x
C’est $\mathcal{P}(A^*)$ avec $A^*$ infini dénombrable : non dénombrable par Cantor.

@@ ch=langages lv=2
Comment prouve-t-on $L(M) = L$ pour une machine $M$ ?
@ok Double inclusion entre mots acceptés et mots de $L$
@no En testant la machine sur quelques mots bien choisis
@no En comptant précisément le nombre d’états de la machine
@no En montrant que le langage $L$ est infini
@x
C’est une double inclusion déguisée.

@@ ch=langages lv=2
Combien de facteurs `01` contient le mot `0101` ?
@num 2
@x
Positions 0–1 et 2–3.

@@ ch=langages lv=1
Comment voit-on un problème de décision comme un langage ?
@ok Le langage des codages de ses instances positives
@no Le langage de toutes les instances, positives comme négatives
@no Un alphabet fini de symboles
@no Une machine de Turing dédiée
@x
Décider le problème = décider l’appartenance à ce langage.

@@ ch=turing lv=1
Quand une machine de Turing s’arrête-t-elle ?
@ok Quand aucune transition n’existe pour l’état et le symbole
@no Quand la tête de lecture finit par atteindre le bout de la bande
@no Après avoir exécuté un nombre de pas fixé à l’avance
@no Quand elle lit une case blanche
@x
La bande est infinie ; une case vide du tableau provoque l’arrêt.

@@ ch=turing lv=1
Quelles sont les composantes d’une machine de Turing ?
@ok Un alphabet et un symbole blanc
@ok Une bande infinie et une tête de lecture
@ok Un ensemble fini d’états et une fonction de transition
@no Une mémoire vive de taille fixe
@x
Chaque transition : écrire, déplacer (L, N, R), changer d’état.

@@ ch=turing lv=1
Que signifie la transition $(q_1, \square, L)$ dans la case (état $q_0$, symbole a) ?
@ok En $q_0$ sur a : écrire □, gauche, aller en $q_1$
@no En $q_1$ lisant □ : écrire a, puis aller à gauche
@no Aller deux fois de suite à gauche
@no Accepter immédiatement le mot
@x
Format : (nouvel état, symbole écrit, déplacement).

@@ ch=turing lv=2
Une machine de Turing qui ne s’arrête pas sur un mot…
@ok rejette ce mot
@no l’accepte
@no est mal définie
@no plante
@x
Accepter = s’arrêter dans $q_y$ ; rejeter = s’arrêter en $q_n$ ou ne jamais s’arrêter.

@@ ch=turing lv=2
Quelle est la seule mémoire interne d’une machine de Turing ?
@ok Son état courant
@no Des variables entières
@no Une pile
@no Un registre accumulateur
@x
Chaque information à retenir demande un état par valeur possible ; le reste s’écrit sur la bande.

@@ ch=turing lv=2
Que fait la machine du cours : $q_0$ : 0 → $(q_0, 0, R)$, 1 → $(q_0, 1, R)$, □ → $(q_1, \square, L)$ ; $q_1$ : 0 → $(q_2, 1, L)$, 1 → $(q_1, 0, L)$, □ → $(q_2, 1, L)$ ?
@ok Elle ajoute 1 au nombre binaire sur la bande
@no Elle multiplie par 2 le nombre entier écrit sur la bande
@no Elle teste la parité du nombre
@no Elle efface entièrement la bande
@x
Aller au bout, puis propager la retenue (1 → 0) jusqu’au premier 0 ou □ qui devient 1.

@@ ch=turing lv=2
Sur l’entrée `1011`, que contient la bande à la fin de l’incrémenteur ?
@ans 1100
@x
$1011_2 + 1 = 1100_2$ (11 + 1 = 12).

@@ ch=turing lv=2
Sur l’entrée `111`, que contient la bande à la fin de l’incrémenteur ?
@ans 1000
@x
Les trois 1 deviennent 0 et le blanc à gauche devient 1.

@@ ch=turing lv=2
Pour la MT qui décide $\{a^n b^{2n}\}$ par épluchage, combien de lettres sont effacées à chaque tour ?
@num 3
@x
Un a au début et deux b à la fin : c’est le variant de terminaison.

@@ ch=turing lv=2
Lesquels de ces mots sont dans $\{a^n b^{2n} \mid n \in \mathbb{N}\}$ ?
@ok ε
@ok abb
@ok aabbbb
@no ab
@x
`ab`, `abbb`, `bba`, `abab` n’y sont pas.

@@ ch=turing lv=3
Quel est l’invariant de la MT qui épluche $a^n b^{2n}$ ?
@ok À chaque passage en $q_0$ : mot restant $\in L \iff$ mot de départ $\in L$
@no Le mot restant est toujours vide
@no Il reste autant de a que de b
@no La tête est toujours à droite
@x
Car $a\,v\,bb \in L \iff v \in L$.

@@ ch=turing lv=2
Pour adapter la MT de $a^n b^{2n}$ à $a^n b^n$, que faut-il changer ?
@ok N’effacer qu’un b à la fin (un état en moins)
@no Effacer les deux a tout au début du mot d’entrée
@no Ajouter une seconde bande de travail auxiliaire
@no Rien du tout
@x
$a^n b^{3n}$ : un état d’effacement de plus ; $a^{2n} b^n$ : deux états à gauche.

@@ ch=turing lv=2
Pour reconnaître $\{a^n b^n c^n\}$, quelle technique utilise-t-on ?
@ok Marquer à chaque tour un a, un b et un c ($X$, $Y$, $Z$)
@no Effacer uniquement les a au début
@no Compter toutes les lettres en binaire directement sur la bande
@no N’utiliser qu’un seul état de travail
@x
Puis vérifier qu’il ne reste que des Y et des Z quand tous les a sont marqués.

@@ ch=turing lv=2
Pourquoi faut-il deux familles d’états pour reconnaître les palindromes sur $\{a, b\}$ ?
@ok Il faut retenir dans l’état la lettre effacée (a ou b)
@no Parce que le mot se divise en deux moitiés symétriques
@no Pour pouvoir aller à la fois à gauche et à droite
@no Il n’en faut en réalité qu’une seule
@x
Une MT n’a pas de variables : l’état mémorise la lettre transportée.

@@ ch=turing lv=2 src="Annale 2023"
Combien d’états de travail faut-il pour la MT « nombre pair de facteurs 01 » ?
@num 4
@x
Parité (2) × « dernier lu = 0 » (2).

@@ ch=turing lv=2 src="Annale 2023"
Combien de transitions la MT « nombre pair de facteurs 01 » effectue-t-elle sur un mot $w$ ?
@ok $|w| + 1$
@no $|w|$
@no $2|w|$
@no $|w|^2$
@x
Elle avance à droite à chaque transition et s’arrête en lisant le blanc final.

@@ ch=turing lv=2 src="Annale 2023" ctx=annale23-mt01
Dans la MT des facteurs 01, que fait la machine dans l’état « impair, dernier = 0 » en lisant 1 ?
@ok Elle passe en « pair, dernier ≠ 0 » (un 01 de plus)
@no Elle reste bloquée dans exactement le même état courant
@no Elle rejette aussitôt le mot
@no Elle passe plutôt dans l’état « impair, dernier ≠ 0 »
@x
$q_3 \xrightarrow{1} q_0$.

@@ ch=turing lv=2
Une MT à $k$ bandes qui fait $t$ transitions peut être simulée par une MT à une bande en…
@ok au plus $c\,t^2$ transitions
@no exactement $t$ transitions au total
@no $2^t$ transitions
@no ce n’est pas possible
@x
On peut donc utiliser plusieurs bandes dans une description de machine.

@@ ch=turing lv=1
Qu’affirme la thèse de Church-Turing ?
@ok Toute fonction « physiquement calculable » l’est par une MT
@no Toute fonction, sans exception, est calculable
@no L’égalité des classes de complexité P et NP
@no Le problème de l’arrêt est décidable
@x
C’est une thèse (non démontrable), pas un théorème.

@@ ch=turing lv=2
Quand une machine de Turing non déterministe accepte-t-elle un mot ?
@ok Si au moins une suite de choix mène à l’état d’acceptation
@no Si toutes les suites de choix possibles finissent par accepter
@no Si la majorité des suites de choix acceptent
@no Jamais, par construction
@x
La simulation déterministe coûte un temps exponentiel $c^{t(n)}$.

@@ ch=turing lv=2
Comment une MT multiplie-t-elle par 2 un nombre écrit en binaire ?
@ok Elle écrit un 0 au bout du nombre
@no Elle double la valeur de chaque bit
@no Elle efface le tout dernier bit
@no C’est tout simplement impossible
@x
Effacer le dernier bit donne le quotient par 2.

@@ ch=turing lv=2
Quel est le coût de la copie $w \mapsto w \square w$ par une MT à une bande ?
@ok $\Theta(n^2)$
@no $\Theta(n)$
@no $\Theta(\log n)$
@no $\Theta(2^n)$
@x
Chaque lettre est transportée sur une distance de l’ordre de $n$.

@@ ch=registres lv=1
Que fait un sommet R− quand le registre R vaut 0 ?
@ok Il ne change rien et sort par la flèche 0
@no Il met la valeur du registre R à exactement −1
@no Il arrête complètement la machine
@no Il ajoute 1 au registre R
@x
Si R ≠ 0, il retire 1 et sort par la flèche normale.

@@ ch=registres lv=1
Que contient un registre d’une machine à registres ?
@ok Un entier naturel non borné
@no Un unique bit, valant 0 ou 1
@no Un entier signé codé sur 32 bits
@no Un mot sur l’alphabet
@x
Les registres non-entrées valent 0 au départ.

@@ ch=registres lv=2
Que fait la boucle « X− / Y+ » ?
@ok Elle transfère X dans Y (puis $X \leftarrow 0$)
@no Elle échange les contenus de X et Y
@no Elle copie X dans Y tout en gardant la valeur de X
@no Elle calcule la différence $X - Y$
@x
Pour garder X, on copie aussi dans un auxiliaire T puis on restaure.

@@ ch=registres lv=2
Comment copier X dans Y sans perdre X ?
@ok Boucle X− / Y+ / T+, puis boucle T− / X+
@no Une simple boucle X− / Y+
@no Une simple boucle Y− / X+
@no C’est tout bonnement impossible à réaliser ainsi
@x
T sert de sauvegarde.

@@ ch=registres lv=2
Comment multiplier un registre X par 3 dans Y ?
@ok Boucle X− suivie de trois sommets Y+
@no Trois boucles successives entières de X− / Y+
@no Une boucle Y− / X+ / X+ / X+
@no Un unique sommet Y+
@x
Chaque unité retirée de X ajoute 3 à Y.

@@ ch=registres lv=2
Comment une machine à registres teste-t-elle la parité de X ?
@ok Deux X− dans une boucle : la sortie 0 empruntée donne la parité
@no Elle divise directement X par 2 en une seule étape
@no Elle lit le dernier bit de l’écriture de X
@no À l’aide d’un sommet spécial dédié
@x
L’information est dans l’endroit du graphe où l’on sort.

@@ ch=registres lv=2 src="Annale 2025" ctx=annale25-nn1
Quel est l’invariant de la machine calculant $n(n+1)/2$ au sommet principal B ?
@ok $T = 0$ et $S + \frac{N(N+1)}{2} = \frac{n(n+1)}{2}$
@no $S = N$
@no $S = n$
@no $N + S = n$
@x
« Ce qui est déjà dans S + ce qu’il reste à ajouter = le total ».

@@ ch=registres lv=2 src="Annale 2025" ctx=annale25-nn1
Machine $n(n+1)/2$ : valeurs de $(N, S)$ au sommet B pour $n = 3$ ? Donnez $S$ au deuxième passage.
@num 3
@x
Passages : $(3, 0)$, $(2, 3)$, $(1, 5)$, $(0, 6)$.

@@ ch=registres lv=2 src="Session 2 2026" ctx=session26-2n
Machine calculant $2^n$ : quel est l’invariant au sommet B ?
@ok $T = 0$ et $R = 2^{n - N}$
@no $R = 2N$
@no $R = n$
@no $R = 2^N$
@x
À la sortie, $N = 0$ et $R = 2^n$.

@@ ch=registres lv=2 src="Session 2 2026" ctx=session26-2n
Dans la machine $2^n$, comment double-t-on R ?
@ok Vider R dans T (deux T+ par R−), puis T dans R
@no Ajouter R à lui-même en une seule et unique opération
@no Avec un unique sommet R+
@no En vidant le registre N dans R
@x
D : R− ; T+ ; T+ puis E : T− ; R+.

@@ ch=registres lv=2
Que fait une machine à registres de division par $b$ si $b = 0$ ?
@ok Elle ne s’arrête pas (fonction partielle)
@no Elle renvoie la valeur 0
@no Elle renvoie directement $a$
@no Elle signale aussitôt une erreur de division
@x
Les fonctions calculées peuvent être partielles.

@@ ch=registres lv=2
Comment simuler une machine à registres par une machine de Turing ?
@ok Une bande par registre (unaire), un état par sommet
@no Un registre entier stocké dans chaque case de la bande
@no C’est impossible à réaliser
@no À l’aide d’une pile auxiliaire
@x
R+ écrit un 1, R− efface un 1 ou prend la sortie 0 sur un blanc.

@@ ch=registres lv=3
Écrivez une machine à registres qui calcule $R_3 \leftarrow R_1 + R_2$.
@model
```text
A : R1-  (si 0 -> B)
    R3+ ; retour à A
B : R2-  (si 0 -> fin)
    R3+ ; retour à B
```
Deux transferts successifs : à la fin $R_3 = R_1 + R_2$ et $R_1 = R_2 = 0$.

@@ ch=registres lv=3
Donnez l’invariant de la machine produit $R_3 = a \times b$ (boucle externe sur $R_2$, sauvegarde dans $R_4$).
@model
En haut de la boucle externe : $R_1 = a$, $R_4 = 0$ et $R_3 = a\,(b - R_2)$. Chaque tour ajoute $a$ à $R_3$ (en sauvegardant dans $R_4$), restaure $R_1$ et diminue $R_2$ de 1. À la sortie ($R_2 = 0$) : $R_3 = ab$. Terminaison : $R_2$ diminue strictement.
