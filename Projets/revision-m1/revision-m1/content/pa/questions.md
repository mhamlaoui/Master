@@ ch=architectures lv=1
Dans la taxonomie de Flynn, à quel modèle correspond un GPU ou une instruction AVX ?
@ok SIMD
@no SISD
@no MISD
@no MIMD
@x
Une seule instruction appliquée à plusieurs données simultanément.

@@ ch=architectures lv=1
Quel modèle de Flynn correspond à un cluster de machines indépendantes ?
@ok MIMD
@no SIMD
@no MISD
@no SISD
@x
Plusieurs flots d’instructions sur plusieurs flots de données : le modèle le plus général.

@@ ch=architectures lv=2
Quel modèle de Flynn n’a pas de réalisation pratique ?
@ok MISD
@no SIMD
@no MIMD
@no SISD
@x
Plusieurs instructions sur une seule donnée (exemple théorique : tester un nombre premier avec un diviseur par processeur).

@@ ch=architectures lv=1
Quel outil correspond à la programmation en mémoire **distribuée** ?
@ok MPI
@no OpenMP
@no AVX
@no pthreads
@x
En mémoire distribuée, chaque processus a sa mémoire : on échange des messages (MPI). OpenMP vise la mémoire partagée.

@@ ch=architectures lv=1
Principal risque de la programmation en mémoire partagée ?
@ok Deux threads écrivent la même variable en même temps (condition de course)
@no Le coût des messages réseau
@no L’impossibilité totale d’utiliser efficacement plusieurs cœurs de calcul à la fois
@no La perte de messages
@x
L’avantage est la simplicité (pas de copie), l’inconvénient les conflits d’accès qu’il faut synchroniser.

@@ ch=architectures lv=2
Que signifie NUMA ?
@ok Le temps d’accès à la mémoire dépend de la position de la mémoire par rapport au processeur
@no Tous les processeurs accèdent à la mémoire en un temps identique
@no Chaque processeur a une mémoire privée inaccessible aux autres
@no Un modèle de GPU
@x
Non Uniform Memory Access. En UMA (ou SMP), l’accès est uniforme.

@@ ch=architectures lv=2
Un processeur multicœur où tous les cœurs accèdent à la mémoire en un temps identique est de type…
@ok UMA / SMP
@no NUMA
@no MISD
@no NOW
@x
SMP = Symmetric MultiProcessing.

@@ ch=architectures lv=2
Que partagent les deux processeurs logiques d’un cœur hyperthreadé ?
@ok Les unités d’exécution (ALU, FPU), les caches et les bus
@no Uniquement les quelques registres internes du cœur processeur
@no Rien du tout, car ce sont en fait deux cœurs physiques distincts
@no Le compteur ordinal
@x
Chacun a son propre état architectural (registres, CO, PSW, interruptions) mais ils partagent la partie exécution : le gain n’est pas un doublement.

@@ ch=architectures lv=2
Pourquoi un cluster utilise-t-il souvent deux réseaux ?
@ok Un réseau lent pour l’administration, un réseau rapide à faible latence pour les applications
@no Un pour IPv4, un pour IPv6
@no Pour la redondance uniquement
@no Un pour les entrées, un pour les sorties
@x
Par exemple InfiniBand pour les échanges entre processus.

@@ ch=architectures lv=2
Comment un GPU utilise-t-il la surface de sa puce par rapport à un CPU ?
@ok Beaucoup plus d’ALU et moins de cache/contrôle, pour maximiser le débit sur des accès réguliers
@no Plus de cache pour la performance par thread
@no Uniquement de la mémoire
@no Les mêmes proportions qu’un CPU
@x
Le CPU optimise la performance par thread (accès irréguliers), le GPU le débit massivement parallèle.

@@ ch=architectures lv=1
Quel niveau de parallélisme exploite OpenMP ?
@ok Les threads partageant la mémoire d’une machine
@no Les différentes machines physiques d’un même cluster
@no Uniquement les unités de calcul vectoriel SIMD du processeur
@no Les unités superscalaires
@x
MPI pour les machines, OpenMP pour les threads, SSE/AVX pour les vecteurs.

@@ ch=architectures lv=2
Qu’est-ce que l’exclusion mutuelle ?
@ok Garantir que deux processus n’exécutent pas en même temps une section critique
@no Retarder volontairement un processus jusqu’à ce qu’une certaine condition devienne vraie
@no Interdire la création de threads
@no Partager un tampon
@x
La synchronisation conditionnelle, elle, retarde un processus jusqu’à une condition (ex. : message entièrement écrit).

@@ ch=architectures lv=2
Producteur/consommateur : quelle synchronisation empêche de lire un message avant qu’il soit entièrement écrit ?
@ok La synchronisation conditionnelle
@no Uniquement l’exclusion mutuelle, rien d’autre du tout
@no Une réduction
@no Le hyperthreading
@x
L’exclusion mutuelle empêche les accès simultanés au tampon ; la synchronisation conditionnelle attend que le message soit complet.

@@ ch=architectures lv=1
Un thread a sa propre mémoire, indépendante de celle de son processus.
@faux
@x
Un thread (processus léger) partage l’espace mémoire du processus qui le contient. C’est un processus qui a sa propre mémoire.

@@ ch=architectures lv=2
Quel phénomène matériel est historiquement à l’origine de la notion de section critique ?
@ok Les interruptions des contrôleurs de périphériques
@no Les caches L3
@no Le réseau local de communication Ethernet classique
@no Les GPU
@x
Une interruption peut survenir pendant la modification d’une variable, et une autre partie du programme peut la modifier.

@@ ch=architectures lv=1
Combien de flottants 32 bits une instruction AVX (256 bits) traite-t-elle à la fois ?
@num 8
@x
SSE : 128 bits = 4 ; AVX : 256 bits = 8 ; AVX-512 : 16.

@@ ch=performance lv=1
Un programme prend 10 min sur 1 processeur et 2 min sur 10. Quelle est son accélération ?
@num 5
@x
$S = T_1/T_p = 10/2 = 5$.

@@ ch=performance lv=1
Même programme (10 min séquentiel, 2 min sur 10 processeurs). Quelle est son efficacité ?
@num 0.5 | 0,5
@x
$E = S/p = 5/10 = 0{,}5$.

@@ ch=performance lv=2
Algo A : S = 5 avec 10 processeurs. Algo B : S = 2,5 avec 3 processeurs. Lequel est le plus efficace ?
@ok B (E ≈ 0,83 contre 0,5)
@no A, car il est plus rapide
@no Les deux ont la même efficacité
@no On ne peut pas savoir
@x
A est plus rapide mais B utilise mieux ses processeurs.

@@ ch=performance lv=1
Selon la loi d’Amdahl, quel est le speedup maximal si 5 % du programme est séquentiel ?
@num 20
@x
$S_{\max} = 1/f = 1/0{,}05 = 20$, quel que soit le nombre de processeurs.

@@ ch=performance lv=2
Quelle est la formule d’Amdahl pour $p$ processeurs avec une fraction séquentielle $f$ ?
@ok $S(p) = \dfrac{1}{f + (1-f)/p}$
@no $S(p) = p \cdot f$
@no $S(p) = \dfrac{p}{f}$
@no $S(p) = f + p(1-f)$
@x
Le temps parallèle est au mieux $f T_1 + (1-f) T_1 / p$.

@@ ch=performance lv=2
Pour accélérer au mieux un programme limité par Amdahl, que faut-il faire en priorité ?
@ok Réduire la fraction séquentielle
@no Ajouter des processeurs
@no Augmenter sensiblement la fréquence du réseau de communication
@no Passer de MPI à OpenMP
@x
Au-delà d’un certain nombre de processeurs, en ajouter ne sert plus à rien.

@@ ch=performance lv=2
Une accélération sur-linéaire ($S > p$) peut s’observer en pratique. Pourquoi ?
@ok Les données découpées tiennent dans les caches des processeurs
@no Les processeurs se mettent à travailler à plus de 100 % de leur fréquence nominale
@no La loi d’Amdahl ne s’applique pas du tout aux programmes parallèles
@no C’est toujours une erreur de mesure
@x
Chaque morceau tient en cache, ce qui accélère les accès mémoire.

@@ ch=performance lv=1
Comment définit-on le coût d’un algorithme parallèle ?
@ok Le produit du temps parallèle par le nombre de processeurs
@no Le prix de la machine
@no Le temps d’exécution séquentiel total, divisé par le nombre p de processeurs
@no Le nombre total de messages réseau échangés entre les processus
@x
$c(n) = t(n) \times p(n)$.

@@ ch=performance lv=2
Quand un algorithme parallèle est-il à coût optimal ?
@ok Quand $p \times T_p$ est du même ordre que le temps du meilleur algorithme séquentiel
@no Quand il utilise le moins de processeurs possible
@no Quand $S = 1$
@no Quand il n’y a aucune communication
@x
Sinon, les processeurs font du travail inutile ou attendent.

@@ ch=performance lv=2
La somme de $n$ nombres sur un arbre de $n-1$ processeurs en $\log_2 n$ étapes est-elle à coût optimal ?
@ok Non : coût $O(n \log n)$ contre $O(n)$ en séquentiel
@no Oui, tout simplement parce qu’elle est plus rapide
@no Oui : coût $O(n)$
@no Non : coût $O(n^2)$
@x
En pipelinant $m$ sommes ($\log_2 n + m - 1$ étapes), le coût devient $O(mn)$ : optimal.

@@ ch=performance lv=2
La recherche d’un élément parmi $n$ avec $N$ processeurs en $O(n/N)$ est à coût optimal.
@vrai
@x
Coût $N \times n/N = O(n)$, comme le séquentiel.

@@ ch=performance lv=3
Avec $f = 0{,}1$, quel speedup obtient-on avec 9 processeurs ?
@num 5
@x
$S = 1/(0{,}1 + 0{,}9/9) = 1/(0{,}1 + 0{,}1) = 5$.

@@ ch=performance lv=2
Que désigne la scalabilité d’un algorithme parallèle ?
@ok Sa capacité à diminuer son temps d’exécution quand on augmente le nombre de processeurs
@no Sa capacité à tourner sur différentes architectures
@no Le nombre de lignes de code
@no Sa précision numérique
@x
Est-ce que $t(n)$ diminue quand $p(n)$ augmente ?

@@ ch=performance lv=2
Pourquoi faut-il préciser ce que représente $T_1$ dans le calcul du speedup ?
@ok Selon qu’on prend le programme parallèle sur 1 processeur ou le meilleur séquentiel, le speedup change
@no Parce que $T_1$ est toujours nul
@no Parce que $T_1$ dépend du réseau
@no Ce n’est pas nécessaire
@x
Le plus honnête est de comparer au meilleur programme séquentiel connu.

@@ ch=performance lv=1
Une efficacité de 1 correspond à une accélération linéaire.
@vrai
@x
$E = S/p = 1$ quand $S = p$ : chaque processeur est actif 100 % du temps.

@@ ch=analyse lv=1
Que représente un arc de A vers B dans un graphe de précédence ?
@ok B ne peut commencer qu’après la fin de A
@no A et B s’exécutent en même temps
@no B envoie un message à A
@no A et B partagent une variable sans dépendance
@x
B utilise le résultat de A.

@@ ch=analyse lv=1
Que donne le chemin critique d’un graphe de précédence ?
@ok Une borne inférieure du temps parallèle, même avec une infinité de processeurs
@no Le nombre total exact de processeurs nécessaires pour le calcul parallèle complet
@no Le temps séquentiel
@no Le nombre total exact de messages réseau échangés pendant toute l’exécution complète
@x
C’est le plus long chemin : ces opérations sont forcément séquentielles.

@@ ch=analyse lv=1
Que donne la largeur d’un graphe de précédence ?
@ok Le nombre maximal d’opérations exécutables simultanément
@no Le temps d’exécution parallèle
@no Le nombre d’arcs
@no Le nombre total d’opérations purement séquentielles restantes
@x
Elle borne le nombre de processeurs utiles.

@@ ch=analyse lv=2
Combien d’étapes faut-il pour multiplier 16 nombres avec un arbre binaire de produits ?
@num 4
@x
$\lceil \log_2 16 \rceil = 4$ niveaux, avec 8 processeurs au premier niveau.

@@ ch=analyse lv=2
Quelle propriété permet de transformer la boucle séquentielle `P = P * a[i]` en arbre parallèle ?
@ok L’associativité de la multiplication
@no La commutativité de l’addition uniquement
@no La distributivité
@no L’existence d’un élément neutre seulement
@x
On peut regrouper les produits deux à deux dans n’importe quel parenthésage.

@@ ch=analyse lv=1
Calculer le carré de chaque case d’un tableau en répartissant les cases entre threads relève du…
@ok parallélisme de données
@no parallélisme fonctionnel
@no modèle MISD
@no parallélisme de tâches dépendantes
@x
La même opération sur des données différentes.

@@ ch=analyse lv=1
Un thread gère le réseau pendant qu’un autre gère l’affichage : c’est du…
@ok parallélisme fonctionnel (de contrôle)
@no un parallélisme portant uniquement sur les données
@no SIMD
@no pipeline vectoriel
@x
Des tâches différentes et indépendantes.

@@ ch=analyse lv=2
Que se passe-t-il si les tâches sont trop petites par rapport à leur temps de lancement ?
@ok Le surcoût de lancement ralentit l’exécution
@no L’accélération obtenue devient alors sur-linéaire
@no Le chemin critique disparaît
@no Absolument rien, car le grain n’a ici aucune importance
@x
Il faut que $T_l$ soit négligeable devant $T_{exe}$ : on augmente le grain.

@@ ch=analyse lv=2
Pour deux instructions S1 puis S2, $M(S_1) \cap L(S_2) \neq \emptyset$ indique…
@ok une dépendance vraie (RAW)
@no une anti-dépendance (WAR)
@no une dépendance de sortie (WAW)
@no aucune dépendance
@x
S2 lit une variable écrite par S1 : Read After Write.

@@ ch=analyse lv=2
Pour S1 puis S2, $L(S_1) \cap M(S_2) \neq \emptyset$ indique…
@ok une anti-dépendance (WAR)
@no une dépendance vraie (RAW)
@no une dépendance de sortie (WAW)
@no une réduction
@x
S2 écrit une variable lue par S1 : Write After Read.

@@ ch=analyse lv=2
Pour S1 puis S2, $M(S_1) \cap M(S_2) \neq \emptyset$ indique…
@ok une dépendance de sortie (WAW)
@no une dépendance vraie
@no une anti-dépendance
@no une barrière
@x
Les deux écrivent la même variable : Write After Write.

@@ ch=analyse lv=2
La boucle `for (i = 2; i < n; i++) tab[i] = tab[i-1] + tab[i-2];` donne-t-elle un résultat correct avec `#pragma omp parallel for` ?
@ok Non, chaque itération dépend des deux précédentes (dépendance vraie portée par la boucle)
@no Oui, OpenMP gère les dépendances automatiquement
@no Oui, si on utilise schedule(static, 10)
@no Oui, car tab est partagé
@x
Un thread peut calculer `tab[20]` avant que `tab[18]` et `tab[19]` soient calculés par un autre thread (TD 1, exercice 3).

@@ ch=analyse lv=2
`a = b + 1; c = a * 2;` : ces deux instructions peuvent-elles s’exécuter en parallèle ?
@ok Non, la seconde lit `a` écrit par la première (RAW)
@no Oui, car elles ne partagent absolument aucune variable commune
@no Oui, car c’est une simple anti-dépendance sans aucune conséquence
@no Oui avec une barrière
@x
$M(S_1) = \{a\}$, $L(S_2) = \{a\}$.

@@ ch=analyse lv=2
`x = y + 1; y = 5;` : de quelle dépendance s’agit-il ?
@ok Anti-dépendance (WAR)
@no Dépendance vraie (RAW)
@no Dépendance de sortie (WAW)
@no Aucune
@x
S1 lit `y`, S2 écrit `y` : si on les inversait, S1 lirait la mauvaise valeur.

@@ ch=analyse lv=3
Sur une machine MIMD, `b[i]` dépend de `a[i-1]` et `a[i+1]` calculés dans une boucle précédente. Que faut-il entre les deux boucles ?
@ok Une barrière de synchronisation
@no Rien, l’horloge globale synchronise
@no Une réduction
@no Un MPI_Bcast systématique
@x
Sur SIMD la synchronisation est implicite ; sur MIMD, c’est au programmeur de la mettre.

@@ ch=analyse lv=2
Quels sont les schémas classiques de répartition des données sur $p$ processeurs ?
@ok Par blocs, cyclique, par blocs cycliques
@no De façon totalement aléatoire, uniquement
@no Par priorité
@no Par adresse MAC
@x
Pour une matrice $n \times n$, chaque processeur est propriétaire de $n/p$ lignes.

@@ ch=analyse lv=3
T3 dépend de T1 et T2 ; T1 dure 1, T2 dure 3, T3 dure 1 (unités Texe). Avec 2 processeurs, quelle est l’accélération ?
@ok 5/4
@no 5/3
@no 2
@no 1
@x
Séquentiel : 5. Parallèle : T1 et T2 en même temps (3), puis T3 (1) = 4. $S = 5/4$, $E = 5/8$.

@@ ch=analyse lv=2
Le placement optimal des tâches sur les processeurs est un problème…
@ok NP-complet
@no linéaire
@no résolu par OpenMP automatiquement
@no sans importance sur mémoire distribuée
@x
On utilise des heuristiques, souvent empiriques.

@@ ch=modeles lv=1
Que signifie PRAM ?
@ok Parallel Random Access Machine
@no Parallel Register Access Memory
@no Private RAM
@no Processor Random Allocation Model
@x
C’est le modèle SIMD à mémoire partagée.

@@ ch=modeles lv=1
Dans le modèle CREW, comment se font les accès à la mémoire ?
@ok Lectures concurrentes, écritures exclusives
@no Des lectures exclusives, mais des écritures concurrentes
@no Tout est exclusif
@no Dans ce cas, absolument tout devient concurrent
@x
Concurrent Read Exclusive Write.

@@ ch=modeles lv=2
Quel modèle PRAM est le plus puissant ?
@ok CRCW
@no EREW
@no CREW
@no ERCW
@x
Il autorise les accès concurrents en lecture et en écriture (avec une règle d’arbitrage).

@@ ch=modeles lv=2
Combien d’étapes faut-il en EREW pour diffuser une valeur de $P_1$ à $N$ processeurs ?
@ok $\log_2 N$
@no $N$
@no 1
@no $N/2$
@x
Le nombre de processeurs qui connaissent la valeur double à chaque étape.

@@ ch=modeles lv=2
Recherche de $x$ parmi $n$ enregistrements en EREW avec $N$ processeurs : temps au pire ?
@ok $\log_2 N + n/N + 1$
@no $n$
@no $n/N$
@no $\log_2 n$
@x
Diffusion de $x$, recherche dans les sous-fichiers, écriture du résultat.

@@ ch=modeles lv=3
En CREW, la recherche de $x$ prend $n/N + 2$ étapes. Pourquoi faut-il un modèle CRCW si $x$ est présent plusieurs fois ?
@ok Plusieurs processeurs peuvent vouloir écrire la réponse en même temps
@no Parce que l’opération de lecture devient alors complètement exclusive aux autres
@no Parce que la variable $x$ change constamment de valeur au cours du temps
@no Ce n’est pas nécessaire
@x
Il faut alors des écritures concurrentes.

@@ ch=modeles lv=2
Citez une règle possible pour arbitrer des écritures concurrentes en CRCW.
@ok Le processeur de plus petit numéro est prioritaire
@no Le dernier arrivé gagne toujours
@no L’écriture est purement et simplement annulée et le programme s’arrête
@no On écrit une valeur aléatoire
@x
Autres règles : écriture autorisée seulement si toutes les valeurs sont égales, ou écriture de la somme.

@@ ch=modeles lv=2
Pourquoi la mémoire partagée PRAM est-elle peu réaliste pour $N$ et $M$ grands ?
@ok Le coût du circuit d’accès croît comme $N \times f(M)$
@no Parce que les lectures concurrentes y sont strictement impossibles
@no Parce qu’elle consomme trop de messages
@no Parce que les différents processeurs fonctionnent de façon asynchrone
@x
On découpe donc la mémoire en blocs avec des commutateurs, au prix d’un modèle moins puissant.

@@ ch=modeles lv=2
Dans un hypercube, quand deux processeurs sont-ils reliés ?
@ok Quand leurs numéros en binaire diffèrent d’un seul bit
@no Uniquement quand leurs numéros de thread sont consécutifs
@no Toujours
@no Uniquement quand leurs numéros de thread sont tous les deux pairs
@x
Chaque nœud a $\log_2 N$ voisins.

@@ ch=modeles lv=2
Combien de voisins a chaque nœud d’un hypercube de 16 processeurs ?
@num 4
@x
$\log_2 16 = 4$ (dimension 4).

@@ ch=modeles lv=2
Combien de processeurs a un arbre binaire complet de $d = 4$ niveaux ?
@num 15
@x
$N = 2^d - 1 = 15$.

@@ ch=modeles lv=2
Pour quel calcul le réseau shuffle-exchange est-il particulièrement adapté ?
@ok La transformée de Fourier rapide (FFT)
@no Le tri à bulles
@no La recherche purement séquentielle, un élément à la fois
@no Le calcul de PGCD
@x
La connexion perfect shuffle correspond à un décalage circulaire des bits du numéro.

@@ ch=modeles lv=3
Dans un perfect shuffle de $N = 8$ processeurs, à qui est relié $P_5$ ?
@ok $P_3$
@no $P_{10}$
@no $P_6$
@no $P_4$
@x
$i = 5 \ge N/2$, donc $j = 2i + 1 - N = 11 - 8 = 3$. En binaire, $101 \to 011$ : décalage circulaire à gauche.

@@ ch=modeles lv=2
Combien d’étapes pour faire 10 sommes de 16 nombres en pipeline sur un arbre ?
@num 13
@x
$\log_2 n + m - 1 = 4 + 10 - 1 = 13$.

@@ ch=modeles lv=1
La somme de $n$ nombres sur un arbre binaire de processeurs prend $\log_2 n$ étapes.
@vrai
@x
Chaque niveau additionne les résultats de ses deux fils et transmet au père.

@@ ch=modeles lv=2
Dans le modèle MIMD, quels problèmes faut-il résoudre en plus de l’écriture de l’algorithme ?
@ok Placement des processus, équilibrage de charge, minimisation des communications
@no Uniquement le choix du langage
@no La synchronisation parfaite d’une horloge globale commune entre tous les nœuds du cluster
@no Aucun
@x
Le placement est NP-complet ; il peut être statique ou dynamique.

@@ ch=openmp lv=1
Avec quelle option compile-t-on un programme OpenMP avec gcc ?
@ans -fopenmp
@x
`gcc -Wall -fopenmp -o prog source.c`, avec `#include <omp.h>`.

@@ ch=openmp lv=1
Que se passe-t-il à la fin d’une région `#pragma omp parallel` ?
@ok Les threads se synchronisent (join) et seul le maître continue
@no Les threads continuent alors chacun leur exécution indépendamment
@no Le programme s’arrête
@no Un nouveau processus est créé
@x
C’est le « join » du modèle fork-join, avec une barrière implicite.

@@ ch=openmp lv=1
Quel est le numéro du thread maître ?
@num 0
@x
`omp_get_thread_num()` renvoie 0 pour le maître.

@@ ch=openmp lv=1
Une directive `#pragma omp for` crée de nouveaux threads.
@faux
@x
Les directives de partage du travail (for, sections, single) répartissent le travail entre les threads d’une région parallèle existante.

@@ ch=openmp lv=1
Par défaut, une variable déclarée **avant** une région parallèle est…
@ok partagée
@no privée
@no firstprivate
@no threadprivate
@x
Les variables déclarées dans le bloc sont privées ; le compteur d’une boucle `omp for` est privé.

@@ ch=openmp lv=2
Quelle est la différence entre `private(x)` et `firstprivate(x)` ?
@ok firstprivate initialise chaque copie avec la valeur de x avant la région ; private laisse la copie non initialisée
@no private initialise à 0, firstprivate à 1
@no firstprivate rend x partagée
@no Aucune
@x
Dans les deux cas, la variable originale n’est pas modifiée en sortie.

@@ ch=openmp lv=2
Que fait `lastprivate(x)` ?
@ok La valeur de la dernière itération (dans l’ordre séquentiel) est recopiée dans x en sortie
@no x est partagée pendant la dernière itération
@no x est détruite à la fin
@no x garde la valeur du dernier thread qui a terminé
@x
C’est l’itération logiquement dernière, pas le thread le plus lent.

@@ ch=openmp lv=2
Quel est l’intérêt de `default(none)` ?
@ok Obliger à déclarer explicitement le statut de chaque variable, pour éviter les oublis
@no Rendre toutes les variables privées
@no Désactiver OpenMP
@no Supprimer les barrières
@x
Le compilateur refuse toute variable dont le statut n’est pas précisé.

@@ ch=openmp lv=1
Quelle différence entre `single` et `master` ?
@ok single : le premier thread arrivé, avec barrière finale ; master : le thread 0, sans barrière
@no single : le thread 0 ; master : le premier arrivé
@no single a une barrière au début, master à la fin
@no Aucune
@x
On utilise single quand les autres threads ont besoin du résultat.

@@ ch=openmp lv=2
Quand préférer `schedule(dynamic)` à `schedule(static)` ?
@ok Quand les itérations ont des durées très variables
@no Seulement quand toutes les itérations durent exactement le même temps
@no Oui toujours, car il n’engendre absolument aucun surcoût
@no Jamais avec un parallel for
@x
dynamic équilibre mieux la charge mais coûte en gestion ; static n’a aucun surcoût pour des itérations uniformes.

@@ ch=openmp lv=2
20 itérations, 5 threads, `schedule(static)` sans taille de bloc. Combien d’itérations par thread ?
@num 4
@x
Les itérations sont découpées en blocs égaux et consécutifs : 0–3 au thread 0, 4–7 au thread 1…

@@ ch=openmp lv=2
20 itérations, 5 threads, `schedule(static, 3)`. Quel thread exécute l’itération 16 ?
@num 0
@x
L’itération 16 est dans le bloc $\lfloor 16/3 \rfloor = 5$, et le bloc 5 va au thread $5 \bmod 5 = 0$ (distribution cyclique).

@@ ch=openmp lv=2
Que fait la clause `nowait` sur une directive `for` ?
@ok Elle supprime la barrière implicite de fin de boucle
@no Elle empêche les threads d’attendre une entrée clavier
@no Elle rend la boucle séquentielle
@no Elle supprime purement et simplement la création des threads
@x
Les threads passent à la suite sans attendre les autres ; le travail suivant doit être indépendant.

@@ ch=openmp lv=2
Que fait `collapse(2)` sur deux boucles imbriquées ?
@ok Fusionne les deux boucles en un seul espace d’itérations réparti entre les threads
@no Exécute la boucle interne deux fois
@no Crée systématiquement deux régions parallèles entièrement imbriquées l’une dans l’autre
@no Supprime la boucle interne
@x
C’est la meilleure approche pour paralléliser des boucles parfaitement imbriquées.

@@ ch=openmp lv=2
Que renvoie `omp_get_num_threads()` appelé hors de toute région parallèle ?
@num 1
@x
Hors région parallèle, seul le maître s’exécute.

@@ ch=openmp lv=1
Quelle fonction mesure le temps réel écoulé en OpenMP ?
@ok omp_get_wtime()
@no clock()
@no omp_get_time()
@no time_omp()
@x
On calcule `t2 - t1` ; elle prend en compte le temps utilisateur, système et les ralentissements.

@@ ch=openmp lv=1
Quelle variable d’environnement fixe le nombre de threads sans recompiler ?
@ans OMP_NUM_THREADS
@x
`export OMP_NUM_THREADS=8`.

@@ ch=openmp lv=2
Que fait `#pragma omp threadprivate(i)` ?
@ok Chaque thread garde sa propre copie de la variable globale i, persistante entre les régions parallèles
@no i devient partagée entre tous les threads
@no i est détruite à la fin de la région
@no i est privée seulement dans une boucle
@x
La copie du thread maître est celle qu’on voit dans la partie séquentielle.

@@ ch=openmp lv=2
À quoi sert la clause `copyin(i)` sur une région parallèle ?
@ok Initialiser la copie threadprivate de chaque thread avec la valeur du maître
@no Recopier à chaque tour la valeur de la variable i dans un fichier texte sur le disque
@no Rendre i partagée
@no Recopier automatiquement la valeur finale calculée dans l’unique thread maître final
@x
Sans copyin, les copies threadprivate des autres threads ne reçoivent pas la valeur du maître.

@@ ch=openmp lv=3
Que fait `#pragma omp single copyprivate(i)` suivi de `i = 2;` (i threadprivate) ?
@ok Un thread affecte i = 2 puis la valeur est diffusée aux copies de tous les autres threads
@no Seul le thread 0 voit i = 2
@no Tous les threads affectent i = 2 en même temps
@no Erreur de compilation
@x
copyprivate diffuse la valeur obtenue dans le single aux variables privées des autres threads (TP 1, exercice 3).

@@ ch=openmp lv=2
TP 1 : `int i = -1;` puis dans une région parallèle `i = omp_get_thread_num(); ... printf("%d", i);`. Pourquoi un thread peut-il afficher le numéro d’un autre ?
@ok i est partagée : les threads écrasent mutuellement leur valeur
@no La fonction omp_get_thread_num serait tout simplement buguée ici
@no La fonction d’affichage printf n’est en réalité pas du tout thread-safe
@no Parce que i vaut -1
@x
Plus on met de travail entre l’écriture et l’affichage, plus c’est visible. Correction : `private(i)`.

@@ ch=openmp lv=2
TD 1 (`omp_workshare1`) : avec `schedule(dynamic, chunk)` et chunk = 10, comment sont réparties les 100 itérations ?
@ok Par blocs de 10, chaque thread libre prenant le bloc suivant ; l’attribution change d’une exécution à l’autre
@no 10 threads font chacun 10 itérations dans l’ordre
@no Le thread 0 fait tout
@no Les itérations sont distribuées une par une dans l’ordre des threads
@x
dynamic attribue les blocs à la demande : la répartition dépend de la vitesse de chaque thread.

@@ ch=openmp lv=2
TD 1 (`omp_workshare2`) : deux sections avec `nowait`. Que fait un thread qui n’a pas eu de section ?
@ok Il passe directement à la suite (« Thread X done. ») sans attendre la fin des sections
@no Il attend la fin des deux sections
@no Il exécute une section en double
@no Il termine le programme
@x
Le nowait supprime la barrière de fin de sections.

@@ ch=openmp lv=3
TD 1 (`omp_mm.c`) : comment est répartie la multiplication de matrices avec `#pragma omp for schedule(static, chunk)` sur la boucle i ?
@ok Les lignes de C sont distribuées par blocs de chunk lignes de façon cyclique ; chaque thread calcule entièrement ses lignes
@no Chaque thread calcule une colonne
@no Chaque thread calcule un élément c[i][j] au hasard
@no Seul le thread 0 calcule, les autres initialisent
@x
Les boucles j et k sont exécutées séquentiellement par le thread propriétaire de la ligne i ; i, j, k sont privées.

@@ ch=openmp lv=2
Parallélisme imbriqué : quelle affirmation est vraie ?
@ok Seules les régions parallèles (avec le mot-clé parallel) peuvent être imbriquées
@no On peut imbriquer deux `omp for` sans parallel
@no Le nombre de threads reste constant
@no On peut tout à fait mettre une clause nowait sur la barrière implicite de fin de région
@x
Le nombre de threads croît exponentiellement ; on préfère souvent collapse.

@@ ch=openmp lv=1
Quelle forme combinée est équivalente à une région parallèle contenant uniquement une boucle partagée ?
@ok `#pragma omp parallel for`
@no `#pragma omp for parallel`
@no `#pragma omp single for`
@no `#pragma omp task for`
@x
Elle permet aussi au compilateur d’optimiser en connaissant à la fois la région et le travail.

@@ ch=openmp lv=2
OpenMP vérifie que les itérations d’une boucle `parallel for` sont indépendantes.
@faux
@x
OpenMP ne garantit ni ne vérifie l’indépendance : c’est la responsabilité du programmeur.

@@ ch=synchro lv=1
Pourquoi `compteur++` sur une variable partagée dans un `parallel for` donne-t-il un résultat faux ?
@ok Lire, incrémenter et écrire n’est pas indivisible : des incréments se perdent
@no compteur est privée
@no Les différents threads ne s’exécutent en réalité absolument jamais en même temps
@no Le compilateur optimiseur finit par supprimer purement l’instruction concernée
@x
Deux threads lisent 5, écrivent 6 : un incrément est perdu.

@@ ch=synchro lv=1
Quelle est la différence entre `critical` et `atomic` ?
@ok critical protège n’importe quel bloc ; atomic se limite à une opération simple mais est bien plus rapide
@no atomic protège un bloc, critical une instruction
@no critical est plus rapide
@no Aucune
@x
atomic utilise une instruction matérielle.

@@ ch=synchro lv=1
Pour sommer les éléments d’un tableau en parallèle, quelle solution est la plus efficace ?
@ok `reduction(+:somme)`
@no `critical` autour de l’addition
@no `atomic` sur l’addition
@no Un verrou autour de l’addition
@x
Chaque thread accumule localement sans synchronisation ; les copies sont combinées une seule fois à la fin.

@@ ch=synchro lv=2
TP 1 : on déclare `total` en `private` dans la boucle de somme. Que vaut `total` après la boucle ?
@ok Sa valeur d’avant la boucle : les copies privées ne sont pas recopiées
@no La somme correcte
@no La somme finale totale telle que calculée par le tout dernier thread actif
@no Une valeur totalement aléatoire et imprévisible lors de chaque exécution
@x
Les copies privées sont non initialisées et détruites à la sortie ; il faudrait une réduction.

@@ ch=synchro lv=2
Que fait `#pragma omp barrier` ?
@ok Chaque thread attend que tous les threads de l’équipe l’atteignent avant de continuer
@no Elle empêche la création de threads
@no Elle termine la région parallèle
@no Elle protège une section critique
@x
Elle est implicite à la fin de parallel, for, sections et single (sauf nowait).

@@ ch=synchro lv=2
`master` est suivi d’une barrière implicite.
@faux
@x
Contrairement à single. Il faut une barrière explicite si les autres doivent attendre le résultat du maître.

@@ ch=synchro lv=2
TP 1, exercice 4 : master affiche « thread master », puis barrier, puis single affiche « Thread single ». Quel ordre est garanti ?
@ok « thread master » puis « Thread single », chacun une fois
@no « Thread single » peut sortir avant « thread master »
@no « thread master » est affiché par chaque thread
@no « Thread single » est affiché par le thread 0 obligatoirement
@x
La barrière explicite garantit l’ordre ; single est exécuté par le premier thread qui arrive.

@@ ch=synchro lv=2
Quelle est la différence entre `omp_set_lock` et `omp_test_lock` ?
@ok set_lock bloque jusqu’à obtenir le verrou ; test_lock essaie, renvoie vrai s’il l’a pris et faux sinon, sans bloquer
@no set_lock libère le verrou
@no test_lock détruit le verrou
@no Aucune
@x
Avec test_lock, un thread peut faire autre chose en attendant.

@@ ch=synchro lv=2
Dans quel ordre utilise-t-on les fonctions de verrou ?
@ok init, puis set/unset autour de la section, puis destroy
@no les quatre opérations set, init, destroy puis enfin unset
@no destroy, init, set
@no unset, set, init
@x
`omp_init_lock`, `omp_set_lock`/`omp_unset_lock`, `omp_destroy_lock`.

@@ ch=synchro lv=2
Que permettent les verrous `_nest_` (par exemple `omp_set_nest_lock`) ?
@ok Le même thread peut reprendre plusieurs fois le verrou
@no Plusieurs threads détiennent alors le même verrou exactement en même temps
@no Les verrous sont imbriqués dans des tâches seulement
@no Ils ne bloquent jamais
@x
Utile pour des fonctions récursives protégées par un verrou.

@@ ch=synchro lv=2
Qu’est-ce qu’une directive orpheline ?
@ok Une directive de partage écrite dans une fonction appelée depuis une région parallèle
@no Une directive sans accolades
@no Une région parallèle sans thread
@no Une directive ignorée par le compilateur
@x
Elle s’active si la fonction est appelée en parallèle et reste séquentielle sinon.

@@ ch=synchro lv=2
TD 1 (`omp_reduction.c`) : que vaut `sum` pour $\sum_{i=0}^{99} a_i b_i$ avec $a_i = b_i = i$ ?
@num 328350
@x
$\sum i^2 = \frac{99 \cdot 100 \cdot 199}{6} = 328\,350$, avec `reduction(+:sum)` le résultat est correct.

@@ ch=synchro lv=2
À quoi sert la directive `flush` ?
@ok Garantir que tous les threads voient la même valeur d’une variable en mémoire
@no Forcer le vidage complet du tampon de sortie interne de la fonction printf standard
@no Supprimer une variable
@no Terminer les tâches
@x
C’est une opération de cohérence de la vue mémoire.

@@ ch=synchro lv=2
À quoi sert la directive `ordered` ?
@ok Exécuter un bloc dans l’ordre séquentiel des itérations d’une boucle parallèle
@no Trier un tableau
@no Ordonner d’office tous les threads par leur numéro dès le démarrage du programme
@no Remplacer schedule(static)
@x
La boucle doit porter la clause `ordered`.

@@ ch=synchro lv=3
Histogramme (TD 2) : pourquoi `histogramme[data[i]]++` en `parallel for` est-il faux ?
@ok Deux threads peuvent incrémenter la même case en même temps
@no data est privée
@no Les valeurs dépassent 1023
@no La directive parallel for ne fonctionne pas du tout sur les tableaux
@x
C’est une condition de course sur les cases de l’histogramme.

@@ ch=synchro lv=3
Quelle est la solution la plus performante pour l’histogramme en OpenMP ?
@ok Un histogramme local par thread, puis fusion des histogrammes locaux (ou réduction sur tableau)
@no Un critical autour de chaque incrément
@no Un atomic sur chaque incrément
@no Un seul thread qui fait tout
@x
On évite toute synchronisation dans la boucle ; la fusion ne coûte que 1024 opérations par thread.

@@ ch=synchro lv=3
Qu’est-ce que le faux partage (false sharing) ?
@ok Des threads écrivent dans des cases différentes mais situées dans la même ligne de cache, ce qui la fait aller-retour entre les cœurs
@no Deux threads partagent une variable privée
@no Une variable partagée par erreur
@no Un verrou mal libéré
@x
Les performances s’effondrent sans erreur de résultat ; les copies locales l’évitent.

@@ ch=synchro lv=2
Un verrou autour de `total += array[i]` se comporte comme…
@ok une section critique : correct mais lent
@no une réduction, à la fois parfaitement correcte et rapide
@no un atomic : faux
@no rien : il est ignoré
@x
TP 1, exercice 7.

@@ ch=taches lv=1
Quand les tâches OpenMP sont-elles utiles plutôt que `parallel for` ?
@ok Pour une récursion, une liste chaînée ou une structure irrégulière dont on ne connaît pas le nombre d’éléments
@no Pour une boucle régulière de taille connue
@no Pour une réduction simple
@no Jamais
@x
Les tâches sont créées à la volée et placées dans un pool.

@@ ch=taches lv=2
Quel est le schéma habituel de création de tâches ?
@ok Une région parallèle, puis un `single` dans lequel un thread crée les tâches exécutées par tous
@no Chaque thread crée toutes les tâches
@no Un `for` dans lequel chaque itération est un `parallel`
@no Un `master` sans région parallèle
@x
Sinon chaque thread créerait les mêmes tâches.

@@ ch=taches lv=2
Pourquoi écrire `#pragma omp task firstprivate(n)` dans le parcours d’une liste chaînée ?
@ok Pour que la tâche garde la valeur de n au moment de sa création
@no Pour pouvoir partager la variable n entre toutes les tâches créées
@no Pour que n soit modifiée par la tâche
@no Ce n’est pas utile
@x
Quand la tâche s’exécute, la variable de boucle a peut-être déjà avancé.

@@ ch=taches lv=2
Que garantit `taskwait` ?
@ok Que les tâches enfants directes de la tâche courante sont terminées
@no Que l’ensemble de toutes les tâches créées par le programme sont terminées
@no Que l’ensemble des tâches descendantes à tous les niveaux sont terminées
@no Que les threads sont détruits
@x
Pour attendre aussi les descendants, on utilise `taskgroup`.

@@ ch=taches lv=2
Quelle construction attend la fin de toutes les tâches créées dans un bloc, descendants compris ?
@ok taskgroup
@no taskwait
@no barrier dans la tâche
@no taskyield
@x
Une tâche petite-fille peut encore s’exécuter après un taskwait, pas après la fin d’un taskgroup.

@@ ch=taches lv=2
Que fait `#pragma omp taskloop` ?
@ok Découpe une boucle en tâches, avec une barrière implicite à la fin
@no Crée automatiquement exactement une seule tâche distincte par thread
@no Exécute en réalité toute la boucle entièrement de façon séquentielle
@no Équivaut à parallel for
@x
Il règle le problème de granularité d’une tâche par itération (grainsize, num_tasks).

@@ ch=taches lv=2
Pourquoi le Fibonacci récursif avec une tâche par appel est-il plus lent que le séquentiel ?
@ok Il crée un nombre exponentiel de tâches minuscules dont le surcoût dépasse le gain
@no En aucun cas les tâches créées ne peuvent jamais être définies de façon récursive ici
@no Il y a un deadlock
@no Le résultat est faux
@x
On limite avec `if(n > seuil)`.

@@ ch=taches lv=2
Que se passe-t-il si on supprime le `taskwait` dans le Fibonacci parallèle ?
@ok Le résultat est faux : x + y est calculé avant que les tâches aient fini
@no Le programme obtenu est à la fois bien plus rapide et parfaitement correct
@no Le compilateur refuse
@no Deadlock
@x
Il faut attendre les deux tâches enfants avant de renvoyer la somme.

@@ ch=taches lv=3
Dans `fib`, pourquoi faut-il `#pragma omp task shared(x)` ?
@ok Par défaut x serait firstprivate dans la tâche et le résultat calculé serait perdu
@no Pour accélérer le calcul
@no Parce que x est global
@no Ce n’est pas nécessaire
@x
Une variable locale non partagée est firstprivate par défaut dans une tâche.

@@ ch=taches lv=2
Que fait la clause `if(taille > SEUIL)` sur une tâche ?
@ok Si la condition est fausse, le code s’exécute immédiatement dans le thread courant sans créer de tâche
@no Elle supprime la tâche
@no Elle crée deux tâches
@no Elle rend la tâche prioritaire
@x
On évite le surcoût de création pour les petits travaux.

@@ ch=taches lv=2
`depend(in: A) depend(out: B)` sur une tâche signifie…
@ok qu’elle lit A (attend la tâche qui produit A) et écrit B
@no qu’elle écrit A et lit B
@no qu’elle doit s’exécuter impérativement avant toutes les autres
@no rien, depend est ignoré
@x
On exprime ainsi directement le graphe de précédence.

@@ ch=taches lv=2
Deux tâches ont toutes deux `depend(in: A)` et des sorties différentes. Peuvent-elles s’exécuter en parallèle ?
@ok Oui, une fois A produit, elles ne dépendent pas l’une de l’autre
@no Non, car deux lectures simultanées de la variable A se bloquent mutuellement
@no Seulement avec taskwait
@no Non, car la clause depend sérialise systématiquement l’exécution toujours
@x
Seules les combinaisons écriture/lecture ou écriture/écriture créent un ordre.

@@ ch=taches lv=2
Quelle clause permet aux tâches de contribuer à une réduction ?
@ok `in_reduction` dans un `taskgroup task_reduction`
@no Une clause `reduction` placée directement sur la directive task seule
@no `atomic`
@no `copyprivate`
@x
`#pragma omp taskgroup task_reduction(+:result)` puis `#pragma omp task in_reduction(+:result)`.

@@ ch=taches lv=1
Combien de flottants 32 bits traite un registre AVX-512 ?
@num 16
@x
512 / 32 = 16.

@@ ch=taches lv=1
Combien de flottants 32 bits traite un registre SSE ?
@num 4
@x
128 / 32 = 4.

@@ ch=taches lv=2
Que fait `#pragma omp simd` ?
@ok Demande au compilateur de vectoriser la boucle avec des instructions SIMD
@no Crée des threads
@no Déporte et envoie toute l’exécution de la boucle sur le processeur graphique GPU
@no Supprime automatiquement l’ensemble des dépendances entre toutes les tâches
@x
On peut l’associer à `aligned(a, b : 32)` et `nontemporal(a)`.

@@ ch=taches lv=2
Quelle option gcc active les instructions AVX2 ?
@ans -mavx2
@x
Par exemple `gcc -fopenmp -O3 -mavx2 -o prog prog.c`.

@@ ch=taches lv=3
Comment vérifier qu’un exécutable contient des instructions vectorielles AVX ?
@ok `objdump -d prog` et chercher les instructions commençant par `v` (vaddps…)
@no `ldd prog`
@no `gcc -v`
@no `omp_get_num_procs()`
@x
`objdump -d omp_avx | cut -f 3 | grep '^v' | head`.

@@ ch=taches lv=2
Combiner `parallel for` et `simd` exploite…
@ok deux niveaux : les cœurs (threads) et les unités vectorielles de chaque cœur
@no deux machines physiques bien distinctes au sein d’un seul et même grand cluster
@no le GPU et le CPU
@no uniquement la mémoire cache locale privée de chacun des cœurs du processeur central
@x
On répartit des blocs entre threads, puis chaque bloc est vectorisé.

@@ ch=taches lv=2
Les tâches sont intéressantes pour paralléliser une boucle régulière de 1 000 000 d’itérations très courtes.
@faux
@x
Une tâche par itération coûte beaucoup trop ; `omp for` (ou taskloop avec un grain adapté) convient mieux.

@@ ch=mpi lv=1
Que renvoie `MPI_Comm_rank` ?
@ok L’identifiant du processus dans le communicateur
@no Le nombre de processus
@no Le temps écoulé
@no Le numéro d’identification du nœud physique courant
@x
Les rangs vont de 0 à taille − 1.

@@ ch=mpi lv=1
Quel communicateur regroupe par défaut tous les processus lancés ?
@ans MPI_COMM_WORLD
@x
On peut créer d’autres communicateurs pour des sous-groupes.

@@ ch=mpi lv=1
Quelles fonctions doivent encadrer tout programme MPI ?
@ok MPI_Init et MPI_Finalize
@no MPI_Start et MPI_Stop
@no MPI_Open et MPI_Close
@no MPI_Begin et MPI_End
@x
MPI_Init rejoint la machine parallèle, MPI_Finalize la quitte proprement.

@@ ch=mpi lv=1
Que représente le paramètre `count` de `MPI_Send` ?
@ok Le nombre d’éléments du type indiqué
@no Le nombre d’octets
@no Le rang MPI du processus destinataire final
@no Le numéro du message
@x
Pour envoyer 100 entiers : `count = 100`, `type = MPI_INT`.

@@ ch=mpi lv=1
À quoi sert le tag d’un message MPI ?
@ok Distinguer plusieurs messages échangés entre les mêmes processus
@no Chiffrer le message
@no Indiquer la taille exacte, en nombre d’octets, du message à transmettre
@no Identifier le communicateur
@x
Comme l’objet d’un courrier.

@@ ch=mpi lv=2
Comment recevoir un message de n’importe quel expéditeur, puis savoir qui l’a envoyé ?
@ok Source `MPI_ANY_SOURCE`, puis lire `status.MPI_SOURCE`
@no Source `-1`, puis lire le tag
@no Il est tout bonnement impossible de le savoir à l’avance
@no Utiliser MPI_Bcast
@x
Le status contient aussi le tag (`status.MPI_TAG`).

@@ ch=mpi lv=2
Deux messages envoyés par P1 à P2 arrivent-ils dans l’ordre d’envoi ?
@ok Oui, le lien entre deux processus est FIFO
@no Non, jamais
@no Seulement s’ils possèdent tous exactement le même tag
@no Seulement en non bloquant
@x
En revanche, l’ordre entre messages venant de processus différents n’est pas garanti.

@@ ch=mpi lv=2
P0 reçoit un message de P1 et un de P2. L’ordre d’arrivée est-il garanti ?
@ok Non, deux émetteurs différents : aucun ordre garanti
@no Oui, par rang croissant
@no Oui, toujours strictement par leur ordre d’envoi global
@no Oui, si les tags sont égaux
@x
L’ordre causal n’est pas respecté (distances, disponibilité des liens) : non-déterminisme.

@@ ch=mpi lv=2
Quand `MPI_Send` (bloquant standard) retourne-t-il ?
@ok Quand le tampon d’envoi peut être réutilisé (le message a quitté l’émetteur)
@no Uniquement quand le processus destinataire a effectivement lu tout le message
@no Immédiatement, sans condition
@no Quand tous les processus ont fini
@x
Cela ne prouve pas que le destinataire a reçu le message.

@@ ch=mpi lv=2
Quel est l’intérêt de `MPI_Isend` et `MPI_Irecv` ?
@ok Calculer pendant que les données circulent (recouvrement calcul/communication)
@no Garantir le strict respect de l’ordre d’arrivée de l’ensemble des messages échangés
@no Envoyer à tous les processus
@no Remplacer MPI_Init
@x
Il faut ensuite `MPI_Wait` (ou `MPI_Test`) avant d’utiliser les tampons.

@@ ch=mpi lv=2
Que fait `MPI_Wait(&req, &status)` ?
@ok Bloque jusqu’à la fin de la communication non bloquante associée à req
@no Met le processus appelant en pause pendant un certain temps fixe prédéterminé
@no Attend tous les processus
@no Annule la requête
@x
`MPI_Test` vérifie sans bloquer.

@@ ch=mpi lv=1
Deux processus font chacun `MPI_Send` vers l’autre puis `MPI_Recv`. Quel risque ?
@ok Un deadlock : chacun attend que l’autre reçoive
@no Une perte de message
@no Un même message qui finit par être reçu deux fois de suite
@no Aucun
@x
Il peut ne pas se produire pour de petits messages mis en tampon : bug latent.

@@ ch=mpi lv=2
Laquelle de ces solutions n’évite PAS le deadlock de deux Send face à face ?
@ok Augmenter la taille des messages
@no Alterner les rôles selon la parité du rang
@no Utiliser MPI_Sendrecv
@no Utiliser MPI_Isend / MPI_Irecv
@x
Au contraire, de gros messages ne sont plus mis en tampon et le blocage se produit.

@@ ch=mpi lv=1
Quelle collective envoie la même donnée de root à tous les processus ?
@ok MPI_Bcast
@no MPI_Scatter
@no MPI_Gather
@no MPI_Reduce
@x
Diffusion, y compris vers root lui-même.

@@ ch=mpi lv=1
Quelle collective découpe un tableau de root et envoie la i-ème part au processus i ?
@ok MPI_Scatter
@no MPI_Bcast
@no MPI_Gather
@no MPI_Allreduce
@x
C’est la distribution ; Gather est l’opération inverse.

@@ ch=mpi lv=1
Quelle collective rassemble sur root les valeurs distinctes de chaque processus ?
@ok MPI_Gather
@no MPI_Reduce
@no MPI_Bcast
@no MPI_Barrier
@x
Reduce combinerait les valeurs (somme, max…) au lieu de les garder séparées.

@@ ch=mpi lv=2
Quelle est la différence entre MPI_Reduce et MPI_Allreduce ?
@ok Avec Allreduce, tous les processus reçoivent le résultat ; avec Reduce, seulement root
@no Allreduce n’accepte que MPI_SUM
@no Reduce est non bloquant
@no Aucune
@x
Allreduce n’a pas de paramètre root.

@@ ch=mpi lv=2
Toutes les communications collectives doivent être appelées par tous les processus du communicateur.
@vrai
@x
Sinon, les processus qui l’appellent attendent indéfiniment.

@@ ch=mpi lv=2
Dans un anneau de 6 processus, quel est le voisin de gauche (ouest) du rang 0 ?
@num 5
@x
$(0 - 1 + 6) \bmod 6 = 5$. Le `+ taille` évite un résultat négatif.

@@ ch=mpi lv=1
Quelle formule donne le voisin de droite dans un anneau ?
@ok (rang + 1) % taille
@no rang + 1
@no (rang - 1) % taille
@no taille - rang
@x
Le dernier processus a pour voisin de droite le processus 0.

@@ ch=mpi lv=2
Pourquoi écrit-on `(rang - 1 + taille) % taille` et non `(rang - 1) % taille` ?
@ok En C, `-1 % taille` vaut -1 : on ajoute taille pour rester positif
@no Pour accélérer le calcul
@no Parce que MPI numéroterait à tort tous les processus en partant de 1
@no C’est équivalent
@x
L’opérateur % du C conserve le signe du dividende.

@@ ch=mpi lv=2
Que se passe-t-il pour un envoi vers `MPI_PROC_NULL` ?
@ok Rien : l’opération réussit immédiatement sans communication
@no Le programme plante
@no Le même message est alors diffusé à tous les processus du communicateur
@no Le message va au rang 0
@x
Pratique pour les extrémités d’une chaîne qui n’ont qu’un voisin.

@@ ch=mpi lv=2
Pourquoi ne pas mesurer le temps d’un programme MPI avec `clock()` ?
@ok clock() mesure le temps CPU d’un processus, pas le temps réel écoulé
@no clock() n’existe pas en C
@no clock() est trop précis
@no La fonction clock() enverrait elle-même des messages réseau entre processus
@x
On utilise `MPI_Wtime()`, souvent après une `MPI_Barrier`.

@@ ch=mpi lv=2
Quelle commande compile un programme MPI en C ?
@ans mpicc
@x
`mpicc -o prog prog.c`, puis `mpirun -np 4 ./prog` (ou `srun` sous SLURM).

@@ ch=mpi lv=2
Dans le modèle SPMD…
@ok tous les processus exécutent le même programme et se différencient par leur rang
@no dans ce modèle, chaque processus exécute un programme totalement différent des autres
@no un seul processus calcule
@no les processus partagent leur mémoire
@x
En MPMD, des programmes différents tournent sur différents processeurs.

@@ ch=mpi lv=2
Quel est l’effet d’une MPI_Barrier mal placée ou trop fréquente ?
@ok Elle réduit le parallélisme en forçant tout le monde à attendre le plus lent
@no Elle accélère le programme
@no Elle provoque systématiquement une perte définitive de plusieurs messages importants
@no Aucun effet
@x
À utiliser seulement quand c’est nécessaire (mesure du temps, phases dépendantes).

@@ ch=mpi lv=2
Quelle opération MPI utiliser pour que tous les processus connaissent la somme globale de leurs valeurs ?
@ok MPI_Allreduce avec MPI_SUM
@no MPI_Reduce avec MPI_SUM
@no MPI_Gather
@no MPI_Scatter
@x
Reduce ne donnerait le résultat qu’à root.

@@ ch=mpi lv=3
Quelle bibliothèque fournit l’algèbre linéaire (LAPACK) pour les machines à mémoire distribuée ?
@ok ScaLAPACK
@no BLAS niveau 1
@no OpenMP
@no CUDA
@x
ScaLAPACK s’appuie sur PBLAS (calcul) et BLACS (communications).

@@ ch=mpi lv=2
Comment rendre déterministe le traitement de messages venant de plusieurs émetteurs ?
@ok En imposant à la réception la source et le tag attendus, dans l’ordre voulu
@no En utilisant la constante spéciale MPI_ANY_SOURCE absolument partout dans le code
@no En envoyant les messages plus vite
@no C’est impossible
@x
C’est la primitive de réception qui fixe l’ordre de traitement.

@@ ch=mpi lv=2
Quelle fonction combine un envoi et une réception pour éviter un deadlock ?
@ans MPI_Sendrecv
@x
Pratique pour les échanges entre voisins d’un anneau.

@@ ch=annale lv=2 src="Annale 2024" ctx=annale-dijkstra
Dans l’annale (graphe à 6 nœuds, départ $n_0$), quelle est la distance finale de $n_4$ ?
@num 49
@x
$n_0 \to n_2$ (15) $\to n_1$ (35) $\to n_5$ (41) $\to n_4$ (49).

@@ ch=annale lv=2 src="Annale 2024" ctx=annale-dijkstra
Dans l’annale, quel nœud est sélectionné à la deuxième itération de Dijkstra ?
@ok $n_2$ (distance 15)
@no $n_1$ (distance 40)
@no $n_3$
@no $n_5$
@x
Après $n_0$, les distances provisoires sont $n_1 = 40$ et $n_2 = 15$ : le minimum est $n_2$.

@@ ch=annale lv=2 src="Annale 2024" ctx=annale-dijkstra
Pourquoi a-t-on besoin de MAX_INT dans `distanceMin` ?
@ok Il représente l’infini : distance d’un nœud non atteint et valeur initiale du minimum
@no C’est la taille du tableau
@no Il sert de compteur de boucle
@no Il remplace TRUE
@x
Toute distance réelle est plus petite, et on évite d’additionner à l’infini (`distance[u] != MAX_INT`).

@@ ch=annale lv=2 src="Annale 2024"
Pourquoi la boucle principale de Dijkstra (sur les étapes) ne peut-elle pas être parallélisée ?
@ok Chaque étape dépend du nœud sélectionné et des distances mises à jour à l’étape précédente
@no Parce qu’elle contient un printf
@no Parce que N est trop petit
@no Elle peut l’être sans problème
@x
Dépendance vraie portée par la boucle externe.

@@ ch=annale lv=2 src="Annale 2024"
Quelles boucles de Dijkstra peut-on paralléliser avec OpenMP ?
@ok La recherche du minimum (réduction) et la mise à jour des voisins
@no Uniquement la toute première phase d’initialisation complète du programme
@no La boucle sur les étapes
@no Aucune
@x
Parallélisme de données à l’intérieur de chaque étape.

@@ ch=annale lv=3 src="Annale 2024"
Pour paralléliser Dijkstra, quelles données sont partagées entre threads ?
@ok graphe, distance, ensembleSPT et le nœud sélectionné u
@no Les indices de boucle
@no La valeur minimum locale calculée séparément par chaque thread
@no Aucune
@x
Les indices de boucle et les minima locaux sont privés.

@@ ch=annale lv=2 src="Annale 2024"
Les tâches OpenMP sont-elles intéressantes pour paralléliser Dijkstra ?
@ok Non : les boucles sont régulières et de taille connue, omp for suffit et coûte moins cher
@no Oui, toujours
@no Oui, car Dijkstra est récursif
@no Oui, pour la recherche du minimum uniquement
@x
Les tâches conviennent aux structures irrégulières ; ici le grain est trop fin.

@@ ch=annale lv=3 src="Annale 2024"
Expliquez la parallélisation OpenMP de Dijkstra et donnez le code.
@model
- Boucle sur les étapes **séquentielle** (dépendance d’une étape à la suivante).
- Dans chaque étape : recherche du minimum en `omp for` avec un minimum **local** par thread, combiné en `critical` ; barrière ; un `single` marque le nœud ; mise à jour des voisins en `omp for` (cases distinctes, pas de conflit).
- Partagé : `graphe`, `distance`, `ensembleSPT`, `u`, `min` ; privé : indices, minimum local.
- Région parallèle créée **une seule fois** autour de la boucle des étapes.

```c
#pragma omp parallel shared(graphe, distance, ensembleSPT, u, min)
for (int etape = 0; etape < N - 1; etape++) {
    #pragma omp single
    { min = MAX_INT; u = -1; }
    int min_local = MAX_INT, u_local = -1;
    #pragma omp for nowait
    for (int v = 0; v < N; v++)
        if (!ensembleSPT[v] && distance[v] <= min_local) { min_local = distance[v]; u_local = v; }
    #pragma omp critical
    if (u_local != -1 && (u == -1 || min_local < min)) { min = min_local; u = u_local; }
    #pragma omp barrier
    #pragma omp single
    ensembleSPT[u] = TRUE;
    #pragma omp for
    for (int v = 0; v < N; v++)
        if (!ensembleSPT[v] && graphe[u][v] && distance[u] + graphe[u][v] < distance[v])
            distance[v] = distance[u] + graphe[u][v];
}
```

@@ ch=annale lv=3 src="Annale 2024"
La parallélisation de Dijkstra est-elle à coût optimal ?
@model
Séquentiel : $O(N^2)$. Avec $p$ threads : chaque étape coûte $O(N/p)$ de calcul plus $O(p)$ de synchronisation (section critique traversée par chaque thread), donc $T_p = O(N^2/p + Np)$ et un coût $p\,T_p = O(N^2 + N p^2)$.
Coût optimal tant que $p^2 = O(N)$ (environ $p \le \sqrt N$). Pour un petit graphe comme celui de l’énoncé, la synchronisation domine : ni rentable ni optimal.

@@ ch=annale lv=2 src="Annale 2024" ctx=annale-anneau
Donnez le code qui intègre un nœud dans l’anneau MPI et calcule ses voisins est et ouest.
@model
```c
MPI_Init(&argc, &argv);
MPI_Comm_rank(MPI_COMM_WORLD, &rang);
MPI_Comm_size(MPI_COMM_WORLD, &taille);
int voisin_est   = (rang + 1) % taille;
int voisin_ouest = (rang - 1 + taille) % taille;
if (taille == 1) voisin_est = voisin_ouest = MPI_PROC_NULL;
```
Le nombre de nœuds est choisi au lancement (`mpirun -np N`). `MPI_PROC_NULL` pour un voisin inexistant.

@@ ch=annale lv=3 src="Annale 2024" ctx=annale-anneau
Chaque nœud de l’anneau reçoit `coefficient` de ses deux voisins. Les réceptions sont-elles synchronisées, ordonnées, identifiables ? Comment éviter les retards ?
@model
- Pas synchronisées : un `MPI_Send` standard retourne quand le tampon est réutilisable.
- Pas d’ordre garanti : les deux messages viennent de processus **différents** (FIFO seulement entre deux mêmes processus).
- Identifiables : par la source explicite, ou `status.MPI_SOURCE` avec `MPI_ANY_SOURCE`.
- Un `MPI_Recv` bloquant sur l’ouest peut attendre alors que le message de l’est est déjà arrivé.

Remède : réceptions non bloquantes puis attente globale :
```c
MPI_Request req[2];
MPI_Irecv(&de_ouest, 1, MPI_INT, voisin_ouest, TAG, MPI_COMM_WORLD, &req[0]);
MPI_Irecv(&de_est,   1, MPI_INT, voisin_est,   TAG, MPI_COMM_WORLD, &req[1]);
MPI_Waitall(2, req, MPI_STATUSES_IGNORE);
```

@@ ch=annale lv=2 src="Annale 2024" ctx=annale-anneau
Quelle opération MPI utiliser pour que le premier nœud récupère la variable flottante `resultat` de chaque nœud ?
@ok MPI_Gather vers le rang 0
@no MPI_Bcast depuis le rang 0
@no MPI_Scatter
@no MPI_Allreduce
@x
`MPI_Gather(&resultat, 1, MPI_FLOAT, resultats, 1, MPI_FLOAT, 0, MPI_COMM_WORLD);` : les valeurs restent distinctes.
