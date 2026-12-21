@@ ch=td1 lv=1 src="TD1" ctx=td1-hello
Combien de lignes « Hello World » affiche omp_hello.c avec OMP_NUM_THREADS=4 ?
@num 4
@x
Chaque thread de l’équipe exécute le bloc parallèle.

@@ ch=td1 lv=1 src="TD1"
Que renvoie `omp_get_num_threads()` en dehors d’une région parallèle ?
@num 1
@x

@@ ch=td1 lv=2 src="TD1" ctx=td1-hello
Pourquoi `tid` doit-il être `private` dans omp_hello.c ?
@ok Sinon les threads écraseraient le numéro les uns des autres dans une variable commune
@no Pour que le programme compile
@no Pour l’initialiser à 0
@no Pour accélérer l’affichage
@x

@@ ch=td1 lv=2 src="TD1"
`schedule(dynamic, 10)` sur 100 itérations : comment sont-elles distribuées ?
@ok En 10 paquets de 10, chacun donné au premier thread libre
@no En 10 paquets fixes attribués d’avance à tour de rôle aux threads
@no Exactement une seule itération de boucle attribuée par thread actif
@no Tout au thread 0
@x

@@ ch=td1 lv=2 src="TD1"
Quand préférer `schedule(static)` ?
@ok Quand toutes les itérations ont le même coût
@no Quand les itérations ont des coûts très variables
@no Toujours
@no Jamais
@x
static : répartition fixe sans coût ; dynamic : s’adapte, mais une synchronisation par paquet.

@@ ch=td1 lv=2 src="TD1"
Le calcul de Fibonacci par `parallel for` sur `tab[i] = tab[i-1] + tab[i-2]` donne-t-il le bon résultat ?
@faux
@x
Dépendance de flot portée par la boucle : le résultat est faux et change d’une exécution à l’autre.

@@ ch=td1 lv=2 src="TD1"
Quelle condition rend une boucle parallélisable avec `omp for` ?
@ok Aucune itération ne lit ce qu’une autre écrit, et deux itérations n’écrivent pas la même case
@no La boucle compte moins de 1000 itérations
@no Les variables sont toutes partagées
@no La boucle n’appelle pas de fonction
@x
OpenMP ne vérifie rien : c’est au programmeur de garantir l’indépendance.

@@ ch=td1 lv=2 src="TD1"
Avec 4 threads et 2 `section`, combien de threads au plus calculent ?
@num 2
@x
Chaque section est exécutée une fois par un seul thread ; un thread rapide peut même prendre les deux.

@@ ch=td1 lv=2 src="TD1"
Quel est l’effet de `nowait` sur un `sections` ?
@ok Supprime la barrière implicite de fin : les threads continuent sans attendre
@no Supprime les sections
@no Il rend d’office toutes les sections parallèles du code strictement séquentielles
@no Interdit la réduction
@x

@@ ch=td1 lv=2 src="TD1"
`reduction(+:sum)` sur $\sum_{i=0}^{99} i \cdot i$ : quel résultat ?
@num 328350
@x
$99 \times 100 \times 199 / 6$, quel que soit le nombre de threads.

@@ ch=td1 lv=2 src="TD1"
Avec `reduction(+:sum)`, à quoi est initialisée la copie privée de chaque thread ?
@num 0
@x
L’élément neutre de l’addition.

@@ ch=td1 lv=2 src="TD1"
Qu’est-ce qu’une directive orpheline ?
@ok Une directive de partage (`omp for`) placée dans une fonction appelée depuis une région parallèle
@no Une région parallèle sans thread
@no Une directive ignorée par le compilateur
@no Une section sans `sections`
@x
Elle s’applique dynamiquement à l’équipe appelante ; hors région, elle s’exécute en séquentiel.

@@ ch=td1 lv=1 src="TD1"
Quelle fonction donne le nombre de cœurs disponibles ?
@ok `omp_get_num_procs()`
@no `omp_get_num_threads()`
@no `omp_get_max_threads()`
@no `omp_in_parallel()`
@x

@@ ch=td1 lv=2 src="TD1"
On demande 4 threads sur une machine à 2 cœurs. Que se passe-t-il ?
@ok Les 4 threads sont créés et se partagent les cœurs, sans gain de vitesse
@no Seuls 2 threads sont créés
@no Le programme une fois compilé refuse tout simplement de démarrer correctement
@no Les threads concernés sont alors exécutés environ deux fois plus vite qu’avant
@x

@@ ch=td1 lv=3 src="TD1" ctx=td1-mm
omp_mm.c, 62 lignes, `schedule(static, 10)`, 4 threads : quelles lignes calcule le thread 0 ?
@ok 0–9 et 40–49
@no 0–15
@no 0–9 seulement
@no 0–9, 40–49 et 60–61
@x
Blocs de 10 en tourniquet : 0 (0–9), 1 (10–19), 2 (20–29), 3 (30–39), puis 0 (40–49)…

@@ ch=td1 lv=2 src="TD1" ctx=td1-mm
Dans omp_mm.c, pourquoi `j` et `k` doivent-ils être privés ?
@ok Chaque thread parcourt ses propres boucles internes ; partagés, les threads se voleraient les compteurs
@no Pour la réduction
@no Pour initialiser les matrices
@no Ce n’est pas nécessaire
@x

@@ ch=td2 lv=1 src="TD2"
Pourquoi `histo[donnees[i]]++` en `parallel for` est-il faux ?
@ok Deux itérations peuvent incrémenter la même case : lecture-ajout-écriture concurrentes, des comptages sont perdus
@no Les indices sont hors bornes
@no `++` est interdit en OpenMP
@no Les données ne sont pas lues
@x

@@ ch=td2 lv=2 src="TD2"
Quelle est la taille du fichier data.bin de 1024 entiers écrits avec `struct.pack('i', v)` ?
@num 4096
@x
4 octets par entier.

@@ ch=td2 lv=2 src="TD2"
La version `atomic` de l’histogramme est-elle plus rapide que le séquentiel ?
@faux
@x
Correcte mais environ 11 fois plus lente : une synchronisation par élément.

@@ ch=td2 lv=2 src="TD2"
Quelle est la bonne stratégie pour l’histogramme parallèle ?
@ok Un histogramme local par thread, puis une fusion finale
@no Une section critical placée autour de chaque incrémentation
@no Un atomic sur chaque incrémentation
@no Diviser les valeurs possibles entre les threads et relire tout le tableau
@x
Ou `reduction(+:histo[:1024])` depuis OpenMP 4.5.

@@ ch=td2 lv=2 src="TD2"
Quelle clause effectue une réduction sur tout un tableau `histo` de 1024 cases ?
@ok `reduction(+:histo[:1024])`
@no `reduction(+:histo)`
@no `reduction(histo:+)`
@no `atomic(histo)`
@x

@@ ch=td2 lv=1 src="TD2"
Quelle fonction OpenMP mesure le temps écoulé ?
@ans omp_get_wtime | omp_get_wtime()
@x

@@ ch=td2 lv=2 src="TD2"
Temps séquentiel 0,064 s, parallèle 0,027 s. Quelle accélération (à 0,1 près) ?
@num 2.37
@tol 0.1
@x
$S = T_1 / T_p$.

@@ ch=td2 lv=2 src="TD2"
Qu’est-ce que le faux partage ?
@ok Des données privées de threads différents dans la même ligne de cache, que les cœurs se disputent
@no Une variable partagée par erreur
@no Une réduction mal écrite
@no Un verrou oublié
@x

@@ ch=td2 lv=2 src="TD2"
Sur seulement 1024 échantillons, quelle version est la plus rapide ?
@ok La version séquentielle
@no Les histogrammes locaux
@no La version atomic
@no La version naïve
@x
La création des threads coûte plus que le calcul.

@@ ch=td3 lv=1 src="TD3"
Que fait `#pragma omp task` ?
@ok Crée une tâche différée qu’un thread quelconque de l’équipe exécutera
@no Exécute le bloc immédiatement, directement par le thread courant lui-même
@no Crée une nouvelle équipe de threads
@no Attend toutes les tâches
@x

@@ ch=td3 lv=1 src="TD3"
Que garantit `#pragma omp taskwait` ?
@ok Que les tâches filles créées par le thread courant sont terminées
@no Que l’ensemble de toutes les tâches créées par le programme sont bien terminées
@no Que les petites-filles sont terminées
@no Que l’ensemble de tous les threads ont bien atteint une même barrière
@x

@@ ch=td3 lv=2 src="TD3"
Par défaut, une variable privée de la région englobante devient quoi dans une tâche ?
@ok firstprivate
@no shared
@no private non initialisée
@no threadprivate
@x
La tâche emporte la valeur au moment de sa création.

@@ ch=td3 lv=2 src="TD3" ctx=td3-ex1
Programme avec `parallel private(i)`, boucle de 10 et `task` devant le printf, N = 4 threads : combien de tâches sont créées ?
@num 40
@x
Chaque thread exécute la boucle et crée 10 tâches.

@@ ch=td3 lv=2 src="TD3" ctx=td3-ex1
Que faut-il ajouter pour que la boucle ne crée que 10 tâches au total ?
@ok `#pragma omp single` avant la boucle
@no `#pragma omp barrier`
@no `nowait`
@no `#pragma omp taskwait`
@x

@@ ch=td3 lv=2 src="TD3" ctx=td3-ex2
`parallel sections` avec 2 sections créant chacune 4 tâches : combien de lignes « Task » ?
@num 8
@x
La répartition entre threads varie, pas le nombre.

@@ ch=td3 lv=3 src="TD3" ctx=td3-ex3
work(3) avec une région parallel dans la fonction, N = 4, parallélisme imbriqué désactivé : combien de lignes au total ?
@num 28
@x
N « Completed 3 » + 2N « Completed 2 » + 4N « Completed 1 » = 7N.

@@ ch=td3 lv=2 src="TD3" ctx=td3-ex3
Avec la version correcte (`parallel` + `single` dans main, seulement des `task` dans work), combien de lignes affiche work(3) ?
@num 7
@x
1 + 2 + 4.

@@ ch=td3 lv=2 src="TD3" ctx=td3-ex3
Dans quel ordre s’affichent les « Completed » grâce à taskwait ?
@ok Postfixe : les enfants avant le parent
@no En préfixe : le nœud parent est traité avant tous ses enfants
@no Aléatoire, sans contrainte
@no Par ordre croissant de thread
@x

@@ ch=td3 lv=2 src="TD3"
La boucle `for (i = 0; i < sqrt(x); i++) { a[i] = 2.3*i; if (i < 10) b[i] = a[i]; }` est-elle parallélisable ?
@vrai
@x
Itérations indépendantes, borne invariante : boucle canonique.

@@ ch=td3 lv=2 src="TD3"
Pourquoi la boucle `for (i = 0; i < n && !flag; i++)` ne peut-elle pas être parallélisée telle quelle ?
@ok Forme non canonique (condition dépendant d’une variable modifiée) et dépendance de contrôle
@no Parce qu’elle utilise un tableau
@no Parce que n est trop grand
@no Parce que 2.3 est un flottant
@x

@@ ch=td3 lv=3 src="TD3"
Quelle réduction permet de trouver en parallèle le premier indice qui déclenche le flag ?
@ok `reduction(min:premier)`
@no `reduction(+:premier)`
@no `reduction(max:premier)`
@no `reduction(&&:premier)`
@x

@@ ch=td4 lv=1 src="TD4"
MPI échange les données par…
@ok des messages entre processus à mémoire distribuée
@no des variables globales partagées entre tous les threads
@no des fichiers temporaires
@no des signaux Unix
@x

@@ ch=td4 lv=1 src="TD4"
Que signifie SPMD ?
@ok Single Program, Multiple Data : le même programme lancé plusieurs fois, chaque copie selon son rang
@no Single Processor, Multiple Disks
@no Shared Program, Multiple Devices
@no Sequential Program, Multiple Data
@x

@@ ch=td4 lv=2 src="TD4" ctx=td4-master
Combien de paquets traite le master pour N = 1000 et M = 7 ?
@num 143
@x
`(n - 1)/m + 1` = ⌈1000/7⌉.

@@ ch=td4 lv=2 src="TD4" ctx=td4-master
Pourquoi le master reçoit-il avec `MPI_ANY_SOURCE` ?
@ok Pour traiter les réponses dans l’ordre d’arrivée et redonner du travail au premier worker libre
@no Pour diffuser à tous
@no Parce que les workers n’ont pas de rang
@no Pour éviter les tags
@x
C’est ce qui permet l’équilibrage de charge dynamique.

@@ ch=td4 lv=2 src="TD4" ctx=td4-master
Quel tag signale la fin du travail dans le programme master/workers ?
@num 2
@x
1 = travail ou résultat, 2 = fin, 7 = statistiques.

@@ ch=td4 lv=2 src="TD4" ctx=td4-master
Quelle est la structure de communication du master/workers ?
@ok Une étoile : chaque worker ne communique qu’avec le master
@no Un anneau
@no Un arbre binaire équilibré de communication entre processus
@no Tous vers tous
@x

@@ ch=td4 lv=2 src="TD4" ctx=td4-master
Que se passe-t-il avec `mpirun -np 1 ./master_worker 100 10` ?
@ok Interblocage : le master attend une réponse d’aucun worker
@no La somme totale est calculée uniquement par le thread master
@no Une véritable erreur de compilation levée par le compilateur OpenMP
@no Le résultat est 0
@x

@@ ch=td4 lv=2 src="TD4"
Après `MPI_Reduce(..., MPI_SUM, 0, ...)`, qui connaît la somme ?
@ok Le rang 0 seulement
@no Tous les processus
@no Le dernier rang
@no Personne
@x
`MPI_Allreduce` la donne à tous.

@@ ch=td4 lv=2 src="TD4"
Quelle collective équivaut à `MPI_Reduce` suivi de `MPI_Bcast` ?
@ans MPI_Allreduce
@x

@@ ch=td4 lv=3 src="TD4" ctx=td4-reduce
Somme de 1 à 60 répartie avec `imin = (N/nprocs)*rank + 1`, lancée sur 7 processus : quel total obtient-on ?
@num 1596
@x
60/7 = 8 : on somme 1..56 ; 57 à 60 sont oubliés (attendu : 1830).

@@ ch=td4 lv=2 src="TD4" ctx=td4-reduce
Que se passe-t-il si seul le rang 0 appelle `MPI_Bcast` ?
@ok Le programme se bloque : une collective doit être appelée par tous
@no Le processus de rang 0 reçoit lui aussi sa propre valeur en retour, inutilement
@no Les autres reçoivent quand même
@no Rien
@x

@@ ch=tp1 lv=2 src="TP1"
`int i = -1; #pragma omp parallel { i = omp_get_thread_num(); ... printf(i); }` : pourquoi certains numéros s’affichent-ils deux fois ?
@ok `i` est partagée : un autre thread l’écrase entre l’écriture et l’affichage
@no La fonction `omp_get_thread_num` finit par renvoyer plusieurs numéros en doublon
@no Le printf est bufferisé
@no Il y a tout simplement beaucoup plus de threads lancés que de cœurs disponibles
@x

@@ ch=tp1 lv=2 src="TP1"
Que fait `copyin(i)` sur une variable `threadprivate` ?
@ok Initialise la copie de chaque thread avec la valeur du maître
@no Recopie toutes les valeurs des threads dans le thread maître à la toute fin
@no Rend d’office la variable concernée partagée entre tous les threads
@no Supprime la variable
@x

@@ ch=tp1 lv=2 src="TP1"
`int i = -1; #pragma omp parallel private(i)` : que vaut `i` dans les threads au début de la région ?
@ok Une valeur indéterminée
@no -1
@no 0
@no Le numéro du thread
@x
`private` ne copie pas la valeur d’avant (c’est le rôle de `firstprivate`).

@@ ch=tp1 lv=2 src="TP1" ctx=tp1-ex3
Dans l’ex. 3 (`single copyprivate(i)` avec `i = 2`), que vaut la valeur séquentielle affichée après la région ?
@num 2
@x
copyprivate diffuse la valeur à toutes les copies, y compris celle du maître.

@@ ch=tp1 lv=2 src="TP1"
Quelle différence entre `master` et `single` ?
@ok `master` : thread 0 sans barrière implicite ; `single` : un thread quelconque avec barrière à la fin
@no Aucune
@no `single` exécute le bloc sur tous les threads
@no `master` a une barrière, pas `single`
@x

@@ ch=tp1 lv=2 src="TP1"
Que donne `private(total)` pour la somme des carrés ?
@ok Un résultat faux : les copies ne sont pas initialisées et le total d’origine n’est jamais mis à jour
@no Le bon résultat
@no Une erreur de compilation
@no Le bon résultat mais lentement
@x

@@ ch=tp1 lv=2 src="TP1"
Classez du plus lent au plus rapide pour accumuler `total` : critical, atomic, reduction.
@ok critical, atomic, reduction
@no reduction, atomic, critical
@no atomic, critical, reduction
@no critical, reduction, atomic
@x

@@ ch=tp1 lv=2 src="TP1"
Quel est l’inconvénient d’un `#pragma omp critical` sans nom ?
@ok Il utilise un verrou global unique : deux sections critiques sans rapport se bloquent mutuellement
@no Il n’est pas correct
@no Il ne fonctionne qu’avec 2 threads
@no Il désactive la réduction
@x

@@ ch=tp1 lv=3 src="TP1" ctx=tp1-quicksort
Dans le quicksort du TP, `#pragma omp task` est placé devant le printf seulement. Le tri est-il parallèle ?
@faux
@x
Les appels récursifs restent exécutés par le thread courant ; il faut mettre `quicksort(...)` dans la tâche.

@@ ch=tp1 lv=3 src="TP1"
Écrivez un quicksort parallèle avec des tâches OpenMP.
@model
```c
void quicksort(int *t, int g, int d) {
    if (g < d) {
        int p = partitionner(t, g, d, g + (d - g) / 2);
        #pragma omp task
        quicksort(t, g, p - 1);
        #pragma omp task
        quicksort(t, p + 1, d);
        #pragma omp taskwait
    }
}
int main() {
    #pragma omp parallel
    #pragma omp single
    quicksort(t, 0, n - 1);
}
```
Ajouter un seuil (tri séquentiel en dessous d’une taille) pour éviter les tâches minuscules.
