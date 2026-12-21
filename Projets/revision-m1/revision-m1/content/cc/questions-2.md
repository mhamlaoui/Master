@@ ch=decidabilite lv=1
Qu’est-ce qu’un langage décidable ?
@ok Une MT s’arrête sur toute entrée : $q_y$ si $w \in L$, sinon $q_n$
@no Il existe une MT qui accepte ses mots mais peut boucler sur les autres
@no Il est fini
@no Il est reconnu par un humain
@x
C’est un vrai algorithme (classe R).

@@ ch=decidabilite lv=1
Qu’est-ce qu’un langage récursivement énumérable (RE) ?
@ok Une MT s’arrête dans $q_y$ si et seulement si $w \in L$
@no Il existe une MT qui s’arrête toujours, sur toute entrée possible
@no Il est fini
@no Son complémentaire est un langage fini, donc décidable
@x
On dit aussi reconnaissable, semi-décidable, acceptable.

@@ ch=decidabilite lv=1
Tout langage décidable est RE.
@vrai
@x
R ⊊ RE : l’arrêt est RE mais pas décidable.

@@ ch=decidabilite lv=2
Si $L$ est décidable, son complémentaire l’est aussi.
@vrai
@x
On échange les états $q_y$ et $q_n$ de la machine qui décide $L$.

@@ ch=decidabilite lv=2
RE est stable par complémentaire.
@faux
@x
Sinon tout langage RE serait décidable (R = RE ∩ co-RE) ; or l’arrêt est RE et indécidable.

@@ ch=decidabilite lv=2
Quelle caractérisation relie R et RE ?
@ok $L \in R \iff L \in RE$ et $\overline{L} \in RE$
@no $L \in R \iff L \in RE$, tout simplement
@no $L \in RE \iff \overline{L} \in R$ dans tous les cas
@no $R = RE$ en général
@x
(⇐) on exécute en alternance les deux machines : l’une accepte forcément.

@@ ch=decidabilite lv=2 src="Annale 2025"
Pour montrer que $L_1 \cap L_2$ est RE, comment combine-t-on $M_1$ et $M_2$ ?
@ok En série : si $M_1$ accepte, simuler ensuite $M_2$ sur l’entrée
@no En alternance stricte entre les deux machines, obligatoirement
@no En prenant systématiquement le complémentaire des deux langages
@no C’est impossible
@x
Si $w \notin L_1 \cap L_2$, l’une rejette ou boucle : $M$ n’atteint jamais $q_y$, ce qui est permis.

@@ ch=decidabilite lv=2 src="Annale 2025"
Pourquoi « d’abord $M_1$, puis $M_2$ » ne marche-t-il pas pour $L_1 \cup L_2$ ?
@ok Si $w \in L_2 \setminus L_1$ et que $M_1$ boucle, on ne lance jamais $M_2$
@no Parce que la machine $M_2$ est en pratique bien plus lente que la machine $M_1$
@no Parce que l’union de deux langages RE n’est pas RE
@no En réalité, cet ordre fonctionne très bien
@x
Il faut exécuter les deux en alternance (recherche entrelacée).

@@ ch=decidabilite lv=2
Qu’est-ce que la recherche entrelacée (dovetailing) ?
@ok Avancer chaque simulation d’un pas, à tour de rôle
@no Exécuter les machines l’une après l’autre jusqu’au bout
@no Deviner la bonne machine
@no Arrêter de force une machine qui se met à boucler sans fin
@x
On a le droit de simuler $t$ pas puis de reprendre la main.

@@ ch=decidabilite lv=2
Comment est défini le langage diagonal $L_{diag}$ ?
@ok $\{w_n \mid M_n \text{ n’accepte pas } w_n\}$
@no $\{w_n \mid M_n \text{ accepte } w_n\}$
@no L’ensemble des mots de longueur paire
@no L’ensemble des machines de Turing qui finissent par s’arrêter
@x
On énumère mots et machines, et on « inverse la diagonale ».

@@ ch=decidabilite lv=2
$L_{diag}$ est-il reconnaissable ?
@ok Non : $M_k$ donnerait $w_k \in L_{diag} \iff w_k \notin L_{diag}$
@no Oui, il est bien reconnaissable, mais certainement pas décidable
@no Oui, ce langage est tout à fait décidable par un algorithme simple
@no On ne sait pas
@x
Son complémentaire, lui, est RE mais pas décidable.

@@ ch=decidabilite lv=2
Le complémentaire de $L_{diag}$ est…
@ok reconnaissable mais pas décidable
@no décidable, et même dans la classe P
@no ni reconnaissable ni co-reconnaissable
@no vide par construction
@x
On construit $M_n$ et on l’exécute sur $w_n$ ; s’il était décidable, $L_{diag}$ le serait aussi.

@@ ch=decidabilite lv=1
Que fait la machine de Turing universelle ?
@ok Elle simule la machine $\langle M \rangle$ sur la donnée $d$
@no Elle décide l’arrêt de toute machine
@no Elle calcule toutes les fonctions possibles en temps polynomial
@no Elle n’existe pas
@x
$U(\langle M \rangle, d) = M(d)$ : c’est un interpréteur.

@@ ch=decidabilite lv=1
Qui a démontré l’indécidabilité du problème de l’arrêt, et quand ?
@ok Turing, 1936
@no Gödel, 1931
@no Cook, 1971
@no Cantor, 1891
@x
Church a obtenu un résultat équivalent avec le λ-calcul la même année.

@@ ch=decidabilite lv=3
Dans la preuve de l’indécidabilité de l’arrêt, que fait la machine contrariante $D$ sur l’entrée $x$ ?
@ok Elle exécute $S(x, x)$ puis fait l’inverse : boucle si oui
@no Elle accepte toujours
@no Elle simule $x$ sur lui-même et fait exactement la même chose
@no Elle s’arrête systématiquement si la routine $S$ répond oui
@x
$D$ sur $\langle D \rangle$ s’arrête ⟺ elle ne s’arrête pas : contradiction.

@@ ch=decidabilite lv=2
Le langage de l’arrêt $\{\langle M \rangle \# w \mid M \text{ s’arrête sur } w\}$ est…
@ok RE mais pas décidable
@no décidable par un algorithme simple
@no non RE, comme son complémentaire
@no un langage fini
@x
La machine universelle le reconnaît ; son complémentaire n’est donc pas RE.

@@ ch=decidabilite lv=2
Le complémentaire du langage de l’arrêt est-il RE ?
@ok Non : l’arrêt serait alors RE et co-RE, donc décidable
@no Oui, il est reconnaissable, exactement comme l’arrêt lui-même
@no Oui, et il est même décidable
@no On ne sait pas le dire
@x
R = RE ∩ co-RE.

@@ ch=decidabilite lv=2
Que dit le théorème de Rice ?
@ok Toute propriété non triviale de $L(M)$ est indécidable
@no Tout langage RE est en réalité décidable algorithmiquement
@no Le problème de l’arrêt est effectivement reconnaissable (RE)
@no SAT est NP-complet
@x
« $L(M)$ est vide », « $L(M)$ est fini »… sont indécidables.

@@ ch=decidabilite lv=3
Comment réduire l’arrêt à « $L(M') \neq \emptyset$ » ?
@ok Associer à $(M, w)$ une $M'$ qui lance $M$ sur $w$ et accepte si elle s’arrête
@no Prendre directement $M' = M$, sans rien y changer du tout, puis tester
@no Tester $M$ uniquement sur le mot vide
@no Compter le nombre d’états de $M$
@x
$L(M') \neq \emptyset \iff M$ s’arrête sur $w$.

@@ ch=decidabilite lv=3
Montrez que si $L$ et $\overline{L}$ sont RE, alors $L$ est décidable.
@model
Soient $M_1$ qui reconnaît $L$ et $M_2$ qui reconnaît $\overline{L}$. Sur $w$, on exécute **en alternance** une transition de $M_1$ et une de $M_2$. Tout mot est dans $L$ ou dans $\overline{L}$, donc l’une des deux machines atteint $q_y$ en un temps fini. Si c’est $M_1$, on s’arrête en $q_y$ ; si c’est $M_2$, en $q_n$. La machine s’arrête toujours et répond juste : par définition, $L$ est décidable.

@@ ch=calculabilite lv=1
Que signifie $f(x) \uparrow$ ?
@ok $f$ n’est pas définie en $x$ (elle diverge)
@no $f(x)$ prend une valeur extrêmement grande
@no $f$ est croissante au point $x$
@no $f(x)$ vaut exactement 0
@x
$f(x) \downarrow$ : $f$ converge en $x$.

@@ ch=calculabilite lv=2
Une fonction partielle $f$ est calculable si une machine…
@ok rend $f(x)$ quand $f(x) \downarrow$, et diverge quand $f(x) \uparrow$
@no s’arrête toujours
@no affiche systématiquement la valeur 0 lorsque $f(x) \uparrow$
@no calcule la fonction $f$ en temps toujours polynomial, pour toute entrée
@x
La machine diverge exactement là où $f$ diverge.

@@ ch=calculabilite lv=2 src="TD4"
Pour $f$ totale, $f$ est calculable si et seulement si son graphe $C = \{(n, f(n))\}$ est…
@ok décidable
@no RE seulement
@no fini
@no vide
@x
(⇐) on teste $i = 0, 1, 2, \dots$ avec la machine qui décide $C$.

@@ ch=calculabilite lv=3 src="TD4"
Pour $f$ partielle, pourquoi faut-il entrelacer les tests $M_C(n, i)$ ?
@ok $M_C(n, i)$ peut boucler et bloquer une recherche séquentielle
@no Pour que la recherche entrelacée aille nettement plus vite au total
@no Parce que $C$ est fini
@no Ce n’est en réalité pas du tout nécessaire de procéder de la sorte
@x
À l’étape $t$, on exécute $M_C(n, i)$ pendant $t$ pas pour chaque $i \le t$.

@@ ch=calculabilite lv=2
$L$ est RE si et seulement s’il existe…
@ok un énumérateur de $L$
@no un énumérateur ordonné de $L$
@no un automate fini
@no une machine qui s’arrête toujours
@x
Pour $L$ infini, un énumérateur **ordonné** caractérise les langages décidables.

@@ ch=calculabilite lv=2 src="Annale 2025" ctx=annale25-castor
Combien de transitions effectue la machine $B_2$ avant de s’arrêter ?
@num 6
@x
$T(B_2) = 6$, la bande finale contient `11`.

@@ ch=calculabilite lv=2 src="Annale 2025" ctx=annale25-castor
Que contient la bande à la fin de l’exécution de $B_2$ ?
@ans 11
@x
Deux 1 consécutifs, la tête sur celui de gauche.

@@ ch=calculabilite lv=2 src="Annale 2025" ctx=annale25-castor
Comment prouve-t-on $\beta(2) \ge 6$ ?
@ok $T(B_2) = 6$, et $\beta(2)$ majore tous les $T(M)$
@no En testant toutes les machines à exactement 2 états
@no Par récurrence
@no On ne peut pas
@x
Une minoration d’un maximum se prouve avec un seul exemple.

@@ ch=calculabilite lv=3 src="Annale 2025"
Si $\beta(n)$ est connu, comment décider si $M \in \mathcal{M}_n$ s’arrête sur bande blanche ?
@ok La simuler pendant $\beta(n)$ pas : sinon, elle ne s’arrêtera jamais
@no Simuler $M$ jusqu’à ce qu’elle finisse par s’arrêter d’elle-même
@no Compter ses états
@no C’est impossible même avec $\beta(n)$
@x
$\beta(n)$ sert de chronomètre : toute machine de $\mathcal{M}_n$ qui s’arrête le fait en au plus $\beta(n)$ pas.

@@ ch=calculabilite lv=2 src="Annale 2025"
Pourquoi la fonction du castor affairé $\beta$ n’est-elle pas calculable ?
@ok Sinon on déciderait l’arrêt sur bande blanche, qui est indécidable
@no Parce que cette fonction n’est définie pour absolument aucun entier
@no Parce que cette fonction croît beaucoup trop vite pour être stockée en mémoire
@no Elle est en réalité parfaitement calculable
@x
On calculerait $\beta(n)$ puis on simulerait $\beta(n)$ pas.

@@ ch=calculabilite lv=1
Que vaut $\beta(2)$ ?
@num 6
@x
$\beta(3) = 21$, $\beta(4) = 107$, $\beta(5) = 47\,176\,870$.

@@ ch=calculabilite lv=2
Le problème de correspondance de Post (PCP) est…
@ok indécidable (Post, 1946)
@no dans P
@no NP-complet
@no décidable mais exponentiel
@x
Des dominos peuvent simuler les configurations d’une MT.

@@ ch=calculabilite lv=2 src="Session 2 2026"
Dominos $\left[\frac{1}{111}\right], \left[\frac{10111}{10}\right], \left[\frac{10}{0}\right]$ : quelle suite d’indices est une solution ?
@ok (2, 1, 1, 3)
@no (1, 2, 3)
@no (3, 2, 1)
@no (1, 3, 2, 1)
@x
$U = V = 101111110$.

@@ ch=calculabilite lv=2 src="Session 2 2026"
Pourquoi le PCP n’est-il pas dans NP ?
@ok Tout problème de NP est décidable, or le PCP est indécidable
@no Parce qu’une solution candidate est bien trop longue à vérifier
@no Parce qu’il appartient en réalité à la classe P des problèmes faciles
@no Il est en réalité dans NP
@x
Rien ne borne polynomialement la longueur de la plus courte solution.

@@ ch=calculabilite lv=2 src="Session 2 2026"
Pour SPCP (dominos avec $|u_i| = |v_i|$), quand la réponse est-elle oui ?
@ok Si et seulement si $u_i = v_i$ pour tout domino $i$
@no Toujours
@no Jamais
@no S’il existe au moins un domino qui vérifie l’égalité $u_i = v_i$
@x
Chaque domino occupe les mêmes positions en haut et en bas. SPCP ∈ P.

@@ ch=calculabilite lv=2 src="Session 2 2026"
Dominos $\left[\frac{12}{21}\right], \left[\frac{23}{32}\right], \left[\frac{1}{1}\right]$ : le PCP a-t-il une solution utilisant chaque domino ?
@ok Non : hors $\left[\frac11\right]$, tout domino déséquilibre les longueurs
@no Oui, la suite d’indices (3, 1, 2) donne la même chaîne en haut et en bas
@no Oui, la suite d’indices (1, 2, 3) recolle parfaitement le haut et le bas
@no On ne peut pas le savoir en général
@x
Un cas particulier d’un problème indécidable peut se trancher par un argument structurel.

@@ ch=complexite lv=1
Que signifie $f \in O(g)$ ?
@ok $f(n) \le \alpha\, g(n)$ pour $n \ge n_0$, un $\alpha$ fixé
@no $f(n) = g(n)$ pour tout $n$
@no $f(n)/g(n) \to 1$
@no $f(n) \ge g(n)$ pour tout $n$ suffisamment grand, sans exception
@x
$f \sim g$ correspond à $f/g \to 1$.

@@ ch=complexite lv=2
Pour montrer $3n^2 + 5n + 7 \in O(n^2)$ avec $n_0 = 1$, quelle constante $\alpha$ convient ?
@num 15
@x
$5n \le 5n^2$ et $7 \le 7n^2$ pour $n \ge 1$, donc $3n^2 + 5n + 7 \le 15n^2$.

@@ ch=complexite lv=2
Que signifie $f \in \Theta(g)$ ?
@ok $f \in O(g)$ et $f \in \Omega(g)$
@no $f \in o(g)$ strictement
@no $f$ et $g$ sont exactement égales
@no $f$ est une fonction exponentielle
@x
Même ordre de grandeur à constantes près.

@@ ch=complexite lv=1
Sur combien de bits s’écrit un entier inférieur ou égal à $n$ ?
@ok $O(\ln n)$
@no $O(n)$
@no $O(n^2)$
@no $O(1)$
@x
Environ $\log_2 n$ chiffres binaires.

@@ ch=complexite lv=2 src="Annale 2023"
Quelle est la taille de la liste des arêtes d’un graphe à $n$ sommets (au maximum) ?
@ok $O(n^2 \ln n)$
@no $O(n \ln n)$
@no $O(n)$
@no $O(2^n)$
@x
Au plus $n(n-1)/2$ arêtes, chacune deux numéros de $O(\ln n)$ bits.

@@ ch=complexite lv=2 src="Annale 2023"
Quelle est la taille d’un sous-ensemble de $k$ sommets d’un graphe à $n$ sommets ?
@ok $O(k \ln n)$
@no $O(n^2)$
@no $O(k^2)$
@no $O(\ln k)$
@x
$k$ numéros inférieurs à $n$.

@@ ch=complexite lv=2
Tester tous les diviseurs de $n$ jusqu’à $n - 1$ est un algorithme…
@ok exponentiel en la taille de l’entrée
@no strictement linéaire en la taille de l’entrée fournie
@no polynomial
@no constant
@x
$n$ opérations alors que la taille est $\log_2 n$ : $n = 2^{\text{taille}}$.

@@ ch=complexite lv=1
Qu’est-ce que la classe P ?
@ok Les problèmes de décision résolubles en temps polynomial
@no Les problèmes sans solution
@no Les problèmes vérifiables en temps polynomial
@no Les problèmes résolus par des machines non déterministes
@x
Exemples : comparer, tester la divisibilité, pgcd, primalité.

@@ ch=complexite lv=2
Lesquels de ces problèmes sont dans P ?
@ok Tester si $\text{pgcd}(a, b) = 1$
@ok Tester si $a$ divise $b$
@ok Tester si $n$ est premier
@no Trouver un diviseur non trivial (factoriser), à notre connaissance
@x
La primalité est dans P (AKS, 2002) ; la factorisation n’est pas connue polynomiale.

@@ ch=complexite lv=1
Que signifie NP ?
@ok Non déterministe polynomial : une solution se vérifie vite
@no Non polynomial, par opposition à la classe P des problèmes faciles
@no Non prouvable dans la logique classique du premier ordre usuelle
@no Un tout nouveau type de problème
@x
Erreur classique : NP ne veut pas dire « non polynomial ».

@@ ch=complexite lv=2
Quels sont les ingrédients pour montrer qu’un problème est dans NP ?
@ok Un témoin de taille polynomiale pour chaque instance positive
@ok Une vérification en temps polynomial
@ok Aucun faux témoin pour les instances négatives
@no Un algorithme qui trouve la solution en temps polynomial
@x
Trouver vite donnerait P ; NP demande seulement de vérifier vite.

@@ ch=complexite lv=2
Quel témoin montre que les nombres composés sont dans NP ?
@ok Un diviseur $d$ avec $1 < d < n$
@no La décomposition en binaire
@no Un nombre premier plus grand que $n$
@no Aucun
@x
Taille $O(\ln n)$, vérification par une division.

@@ ch=complexite lv=1
A-t-on P ⊆ NP ?
@vrai
@x
Le vérificateur peut ignorer le témoin et décider seul.

@@ ch=complexite lv=1
La question P = NP est…
@ok ouverte
@no résolue : P = NP
@no résolue : P ≠ NP
@no sans intérêt
@x
C’est l’un des problèmes du millénaire.

@@ ch=complexite lv=2
Que vaut NP en termes de machines non déterministes ?
@ok $\bigcup_c \text{NTIME}(n^c)$
@no $\text{NTIME}(2^n)$
@no $\text{DTIME}(n)$
@no L’ensemble de tous les langages RE existants
@x
La suite de choix de la machine non déterministe est le témoin.

@@ ch=complexite lv=2
Quel est le coût de la simulation déterministe d’une MT non déterministe en temps $t(n)$ ?
@ok Exponentiel : $c^{t(n)}$
@no $t(n)$
@no $t(n)^2$
@no Cette simulation est tout simplement impossible
@x
On énumère les suites de choix sur une bande auxiliaire.

@@ ch=complexite lv=2
Qu’est-ce que co-NP ?
@ok Les problèmes dont le complémentaire est dans NP
@no Les problèmes strictement plus faciles que ceux de NP
@no Les problèmes non NP
@no Les problèmes NP-complets les plus difficiles de tous
@x
P ⊆ NP ∩ co-NP.

@@ ch=complexite lv=2
Tout problème de NP est décidable.
@vrai
@x
On essaie tous les témoins de taille bornée, en nombre fini.

@@ ch=npcomplet lv=1
Que signifie $L_1 \le_p L_2$ ?
@ok Une $f$ polynomiale telle que $x \in L_1 \iff f(x) \in L_2$
@no $L_1 \subseteq L_2$
@no $L_1$ est plus long que $L_2$
@no Le langage $L_2$ se résout strictement plus vite que $L_1$ en pratique
@x
Savoir résoudre $L_2$ permet de résoudre $L_1$ : $L_2$ est au moins aussi difficile.

@@ ch=npcomplet lv=1
Qu’est-ce qu’un problème NP-complet ?
@ok Un problème de NP auquel tout NP se réduit
@no Un problème qui n’appartient surtout pas à la classe NP
@no Un problème de P
@no Un problème totalement indécidable, hors de NP
@x
Si un seul était dans P, on aurait P = NP.

@@ ch=npcomplet lv=1
Quel est le premier problème démontré NP-complet ?
@ans SAT | le probleme SAT | satisfiabilite | satisfaisabilite
@x
Théorème de Cook (1971).

@@ ch=npcomplet lv=2
Pour prouver que $X$ est NP-complet, on montre $X \in$ NP et…
@ok un NP-complet connu se réduit à $X$ (ex. 3-SAT $\le_p X$)
@no $X \le_p$ 3-SAT
@no $X$ est dans P
@no le problème $X$ est en réalité tout à fait indécidable en général
@x
On part toujours du problème connu difficile.

@@ ch=npcomplet lv=2
Montrer $X \le_p$ 3-SAT prouve que $X$ est NP-difficile.
@faux
@x
Cela montre seulement que $X$ n’est pas plus difficile que 3-SAT.

@@ ch=npcomplet lv=2
2-SAT est…
@ok dans P
@no NP-complet
@no indécidable
@no hors de NP
@x
Graphe des implications : insatisfaisable ssi $x \leadsto \bar x$ et $\bar x \leadsto x$ pour une variable $x$.

@@ ch=npcomplet lv=2
À quelles implications équivaut la clause $a \vee b$ ?
@ok $\bar a \Rightarrow b$ et $\bar b \Rightarrow a$
@no $a \Rightarrow b$ et $b \Rightarrow a$, de manière parfaitement réciproque
@no $a \Rightarrow \bar b$
@no Aucune
@x
Elles forment le graphe des implications de 2-SAT.

@@ ch=npcomplet lv=2
Une instance 2-SAT est insatisfaisable si et seulement si…
@ok une variable $x$ a un chemin $x \to \bar x$ et un chemin $\bar x \to x$
@no le graphe a un cycle
@no il y a plus de clauses que de variables
@no une variable apparaît deux fois
@x
On vérifie l’accessibilité en temps polynomial.

@@ ch=npcomplet lv=2 src="Annale 2023"
Dans la réduction 3-SAT → CLIQUE, quels sommets ne sont pas reliés ?
@ok Deux littéraux de la même clause
@ok Deux littéraux contradictoires ($x$ et $\bar x$)
@no Deux littéraux de clauses différentes compatibles
@no Tous les sommets sont reliés
@x
On cherche une $k$-clique, $k$ étant le nombre de clauses.

@@ ch=npcomplet lv=2 src="Annale 2023"
Combien de sommets a le graphe $G_S$ associé à une instance 3-SAT à $k$ clauses ?
@ok $3k$
@no $k$
@no $k^2$
@no $2^k$
@x
Un sommet par littéral de chaque clause.

@@ ch=npcomplet lv=2 src="Annale 2023"
Pourquoi une $k$-clique de $G_S$ contient-elle exactement un sommet par clause ?
@ok Les sommets d’une même clause ne sont pas reliés : un par clause
@no Par hasard
@no Parce que $G_S$ est complet
@no Ce n’est pas vrai
@x
Principe des tiroirs.

@@ ch=npcomplet lv=3 src="Annale 2023"
Montrez que si $S$ est satisfaisable, $G_S$ a une $k$-clique.
@model
Soit une affectation qui satisfait $S$. Dans chaque clause, on choisit un littéral **vrai** et son sommet : on obtient $k$ sommets, un par clause. Deux d’entre eux sont dans des clauses différentes, et ils ne sont pas contradictoires (deux littéraux vrais ne peuvent pas être $x$ et $\bar x$) : ils sont donc reliés. Les $k$ sommets sont deux à deux reliés : c’est une $k$-clique.

@@ ch=npcomplet lv=3 src="Annale 2023"
Montrez que si $G_S$ a une $k$-clique, $S$ est satisfaisable.
@model
Soit $K$ une $k$-clique. On rend vrai le littéral de chaque sommet de $K$ ($x_i \mapsto x_i = 1$, $\bar x_i \mapsto x_i = 0$), les autres variables valant 0. C’est bien défini : $K$ ne contient pas à la fois $x_i$ et $\bar x_i$ (non reliés). D’après le lemme, chaque clause a exactement un sommet dans $K$, dont le littéral est vrai : chaque clause est satisfaite, donc $S$ l’est.

@@ ch=npcomplet lv=2
$G$ a une $k$-clique si et seulement si son complémentaire $\bar G$ a…
@ok un ensemble indépendant de taille $k$
@no une $k$-clique
@no une couverture par sommets de taille exactement $k$
@no un cycle hamiltonien
@x
Construire $\bar G$ coûte $O(n^2)$ : CLIQUE $\le_p$ INDÉPENDANT.

@@ ch=npcomplet lv=2
$I$ est un ensemble indépendant de $G = (V, E)$ si et seulement si…
@ok $V \setminus I$ est une couverture par sommets
@no l’ensemble $I$ forme nécessairement une grande clique
@no $V \setminus I$ est lui aussi un ensemble indépendant
@no l’ensemble $I$ est vide
@x
Donc indépendant de taille $k$ ⟺ couverture de taille $n - k$.

@@ ch=npcomplet lv=2
Lesquels de ces problèmes sont NP-complets ?
@ok 3-SAT
@ok CLIQUE
@ok SUBSET-SUM
@no 2-SAT
@x
2-SAT est dans P.

@@ ch=npcomplet lv=3
Dans la preuve du théorème de Cook, que représentent les variables $Q_{t,k}$ ?
@ok « la machine est dans l’état $q_k$ à l’étape $t$ »
@no « la cellule numéro $t$ contient le symbole numéro $k$ »
@no « la tête est en position $k$ »
@no le nombre de clauses
@x
$P_{s,t,i}$ : contenu des cellules ; $R_{s,t}$ : position de la tête.

@@ ch=annales lv=2 src="Annale 2023" ctx=annale23-graphe
Combien de 5-cliques le graphe de l’annale 2023 contient-il ?
@num 1
@x
$\{3, 4, 5, 6, 7\}$ ; 1 et 2 sont de degré 2.

@@ ch=annales lv=2 src="Annale 2023" ctx=annale23-graphe
Combien de 4-cliques le graphe de l’annale 2023 contient-il ?
@num 5
@x
Les $\binom54 = 5$ sous-ensembles de la 5-clique ; 1 et 2 (degré 2) sont exclus.

@@ ch=annales lv=2 src="Annale 2023" ctx=annale23-graphe
Pourquoi un sommet de degré 2 n’appartient-il à aucune 4-clique ?
@ok Dans une $k$-clique, chaque sommet a au moins $k - 1$ voisins
@no Parce qu’il est numéroté 1 ou 2
@no Parce que le graphe est planaire
@no Il peut y appartenir
@x
Il faudrait un degré au moins 3.

@@ ch=annales lv=2 src="Annale 2023"
Quel est le coût de l’algorithme qui vérifie qu’un ensemble de $k$ sommets est une clique (liste d’arêtes) ?
@ok $O(k^2 n^2 \ln n)$
@no $O(k)$
@no $O(2^n)$
@no $O(n!)$
@x
$k^2/2$ paires × $O(n^2)$ arêtes × comparaisons en $O(\ln n)$ : polynomial, donc K ∈ NP.

@@ ch=annales lv=3 src="Annale 2025"
Écrivez la table d’une MT qui décide $\{a^n b^{2n}\}$.
@model
| | a | b | □ |
|---|---|---|---|
| $q_0$ | $(q_1, \square, R)$ | $(q_n, b, N)$ | $(q_y, \square, N)$ |
| $q_1$ | $(q_1, a, R)$ | $(q_1, b, R)$ | $(q_2, \square, L)$ |
| $q_2$ | $(q_n, a, N)$ | $(q_3, \square, L)$ | $(q_n, \square, N)$ |
| $q_3$ | $(q_n, a, N)$ | $(q_4, \square, L)$ | $(q_n, \square, N)$ |
| $q_4$ | $(q_4, a, L)$ | $(q_4, b, L)$ | $(q_0, \square, R)$ |

$q_0$ efface le premier a, $q_1$ va au bout, $q_2$ et $q_3$ effacent les deux derniers b, $q_4$ revient. Décidable : 3 lettres de moins par tour, invariant $a\,v\,bb \in L \iff v \in L$.

@@ ch=annales lv=3 src="Annale 2025"
Pourquoi le langage $\{a^n b^{2n}\}$ est-il décidable ?
@model
La machine par épluchage remplace à chaque tour $a\,v\,bb$ par $v$ (ou s’arrête). **Invariant** : à chaque passage en $q_0$, le mot restant est dans $L$ si et seulement si le mot de départ l’est. **Terminaison** : chaque tour efface 3 lettres, le nombre de lettres (entier positif) diminue strictement, donc au plus $|w|/3 + 1$ tours. **Correction** : arrêt en $q_y$ ⟹ mot restant $\varepsilon \in L$ ⟹ $w \in L$ ; arrêt en $q_n$ ⟹ mot restant hors de $L$ ⟹ $w \notin L$. La machine s’arrête toujours et répond juste : $L$ est décidable.

@@ ch=annales lv=2 src="Session 2 2026" ctx=session26-2n
Trace de la machine $2^n$ pour $n = 3$ : que vaut $R$ quand $N = 1$ au sommet B ?
@num 4
@x
$(N, R) = (3, 1), (2, 2), (1, 4), (0, 8)$.
