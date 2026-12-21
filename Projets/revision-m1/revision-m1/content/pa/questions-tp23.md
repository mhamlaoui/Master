@@ ch=tp2 lv=1 src="TP 2"
Pour paralléliser la somme des rectangles (calcul de $\pi$ par intégrale), quelle construction OpenMP est la plus efficace ?
@ok `parallel for` avec `reduction(+:somme)`
@no `parallel for` avec `atomic` sur `somme +=`
@no `parallel for` avec `critical` autour de `somme +=`
@no Des `task`, une par rectangle
@x
La réduction donne une copie privée par thread, additionnées une seule fois : une synchronisation par thread au lieu d’une par itération.

@@ ch=tp2 lv=2 src="TP 2"
Pourquoi la version parallèle de Monte-Carlo avec `rand()` est-elle plus lente que la version séquentielle ?
@ok `rand()` utilise un état global protégé par un verrou : les threads s’attendent
@no La fonction `rand()` est plus lente en multithread car elle calcule des nombres bien plus précis
@no La réduction sur le compteur coûte une synchronisation par tirage
@no Les threads tirent tous les mêmes nombres
@x
Il faut un générateur par thread : `rand_r(&graine)` avec une graine différente par thread.

@@ ch=tp2 lv=2 src="TP 2"
Avec le même nombre $n$ d’opérations, quelle méthode donne $\pi$ le plus précisément ?
@ok L’intégrale par la méthode du point milieu (erreur en $1/n^2$)
@no La série de Leibniz, dont l’erreur ne décroît que lentement en $1/n$
@no La méthode de Monte-Carlo, dont l’erreur ne décroît qu’en $1/\sqrt n$
@no Les trois se valent
@x
Mesuré avec $n = 10^8$ : $10^{-13}$, $10^{-8}$ et $10^{-4}$.

@@ ch=tp2 lv=1 src="TP 2"
Combien de contrôles indépendants faut-il pour vérifier une grille de sudoku 9 × 9 ?
@num 27
@x
9 lignes, 9 colonnes, 9 blocs 3 × 3 : du parallélisme de données, combiné par une réduction « et ».

@@ ch=tp2 lv=2 src="TP 2"
La vérification parallèle d’**une** grille de sudoku est-elle scalable ?
@faux
@x
Il n’y a que 27 petits contrôles : au-delà de 27 threads il n’y a plus rien à faire, et le surcoût dépasse vite le calcul. On parallélise plutôt sur de nombreuses grilles.

@@ ch=tp3 lv=1 src="TP 3"
Combien de processus travaillent réellement dans `send_recv` lancé avec `mpirun -np 6` ?
@num 2
@x
Seuls les rangs 0 (envoi) et 1 (réception) font quelque chose ; les autres appellent directement `MPI_Finalize`.

@@ ch=tp3 lv=2 src="TP 3"
Dans `ring`, pourquoi le rang 0 envoie-t-il avant de recevoir ?
@ok Sinon tous les processus attendraient un message en `MPI_Recv` : interblocage
@no Parce que seul le processus de rang 0 connaît la taille totale complète de l’anneau
@no Pour que les messages arrivent dans l’ordre des rangs
@no Parce que l’appel `MPI_Send` serait bloquant pour le processus de rang 0 uniquement
@x
`MPI_Recv` est bloquant : il faut qu’un processus lance la chaîne en envoyant le premier.

@@ ch=tp3 lv=2 src="TP 3" ctx=tp3-arbre
Arbre numéroté comme un tas (racine 1, enfants de $k$ : $2k$ et $2k+1$). Quel est le parent du nœud 11 ?
@num 5
@x
Parent de $k$ : $\lfloor k/2 \rfloor = \lfloor 11/2 \rfloor = 5$. Avec nœud = rang + 1, c’est le rang MPI 4.

@@ ch=tp3 lv=2 src="TP 3" ctx=tp3-arbre
Somme le long de l’arbre avec 10 processus, chaque feuille envoyant son numéro de nœud : que reçoit la racine ?
@num 40
@x
Seules les feuilles injectent une valeur ; les nœuds intermédiaires ne font qu’additionner. Avec 10 nœuds, le nœud $k$ est une feuille si son premier enfant $2k$ n’existe pas, c’est-à-dire $2k > 10$ : nœuds 6 à 10 (le nœud 5 a un seul enfant, 10). La racine reçoit $6 + 7 + 8 + 9 + 10 = 40$.
