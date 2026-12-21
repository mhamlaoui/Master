@@ ch=architectures
Taxonomie de Flynn
@back
**SISD** (séquentiel) · **SIMD** (GPU, AVX) · **MISD** (théorique) · **MIMD** (multiprocesseurs, clusters).

@@ ch=architectures
Mémoire partagée vs distribuée
@back
**Partagée** : variables communes, threads, OpenMP, risque de conflits. **Distribuée** : mémoire privée, messages, MPI, coût réseau mais passe à l’échelle.

@@ ch=architectures
UMA / SMP vs NUMA
@back
**UMA/SMP** : même temps d’accès mémoire pour tous les processeurs. **NUMA** : la mémoire « proche » est plus rapide.

@@ ch=architectures
Hyperthreading
@back
Deux **processeurs logiques** par cœur : chacun a ses registres et son flot d’instructions, mais ils **partagent** ALU, FPU, caches et bus.

@@ ch=architectures
CPU vs GPU
@back
**CPU** : caches et contrôle, accès irréguliers, performance par thread. **GPU** : un maximum d’ALU, accès réguliers, débit massivement parallèle (CUDA).

@@ ch=architectures
Niveaux de parallélisme (gros → fin)
@back
Machines (MPI) → processeurs (SMP) → threads (OpenMP) → unités superscalaires → vecteurs SIMD (SSE/AVX).

@@ ch=architectures
Exclusion mutuelle vs synchronisation conditionnelle
@back
**Exclusion mutuelle** : une seule entité en section critique. **Synchronisation conditionnelle** : attendre qu’une condition soit vraie.

@@ ch=performance
Accélération et efficacité
@back
$S = T_1 / T_p$ · $E = S / p$ (entre 0 et 1). Linéaire : $S = p$.

@@ ch=performance
Loi d’Amdahl
@back
$S(p) = \dfrac{1}{f + (1-f)/p}$ et $S_{\max} = 1/f$. 5 % de séquentiel → au plus ×20.

@@ ch=performance
Coût et coût optimal
@back
Coût $= p \times T_p$. **Optimal** si du même ordre que le temps du **meilleur séquentiel**.

@@ ch=performance
Accélération sur-linéaire
@back
$S > p$ : contredit Amdahl en apparence, mais possible grâce aux **caches** (chaque morceau de données tient en cache).

@@ ch=analyse
Chemin critique et largeur d’un graphe de précédence
@back
**Chemin critique** (plus long chemin) = borne inférieure du temps parallèle. **Largeur** = nombre maximal d’opérations simultanées.

@@ ch=analyse
Somme / produit de n éléments en parallèle
@back
Arbre binaire grâce à l’**associativité** : $\lceil \log_2 n \rceil$ étapes avec $n/2$ processeurs.

@@ ch=analyse
Conditions de Bernstein
@back
$M(S_1)\cap L(S_2)=\emptyset$ (sinon **RAW**, vraie) · $L(S_1)\cap M(S_2)=\emptyset$ (sinon **WAR**, anti) · $M(S_1)\cap M(S_2)=\emptyset$ (sinon **WAW**, sortie).

@@ ch=analyse
Grain et degré de parallélisme
@back
**Grain** : taille moyenne des tâches (doit rendre le lancement négligeable). **Degré** : nombre de processeurs utilisables à un instant.

@@ ch=analyse
Parallélisme de données vs fonctionnel
@back
**Données** : même opération sur des éléments différents (boucle). **Fonctionnel** : tâches différentes en même temps.

@@ ch=modeles
PRAM : les 4 sous-classes
@back
**EREW**, **CREW**, **ERCW**, **CRCW** (Exclusive/Concurrent Read puis Write). CRCW le plus puissant.

@@ ch=modeles
Diffusion en EREW
@back
Le nombre de processeurs qui connaissent la valeur **double** à chaque étape : $\log_2 N$ étapes.

@@ ch=modeles
Hypercube
@back
$N = 2^q$ nœuds ; liaison si les numéros binaires diffèrent d’**un bit** ; $q = \log_2 N$ voisins par nœud.

@@ ch=modeles
Perfect shuffle
@back
$P_i \to P_{2i}$ si $i < N/2$, $P_{2i+1-N}$ sinon : **décalage circulaire** du numéro binaire. + échanges = shuffle-exchange (FFT).

@@ ch=modeles
Sommes sur un arbre
@back
1 somme de $n$ nombres : $\log_2 n$ étapes. $m$ sommes **pipelinées** : $\log_2 n + m - 1$ (coût optimal).

@@ ch=openmp
Modèle fork-join
@back
Le maître (thread 0) crée une équipe à `#pragma omp parallel` (**fork**), tous exécutent le bloc, synchronisation à la fin (**join**), le maître continue.

@@ ch=openmp
Statut par défaut des variables
@back
Déclarée **avant** la région → **partagée** ; déclarée **dans** le bloc → privée ; compteur d’`omp for` → privé.

@@ ch=openmp
private / firstprivate / lastprivate
@back
**private** : copie non initialisée · **firstprivate** : copie initialisée avec la valeur d’avant · **lastprivate** : valeur de la dernière itération recopiée en sortie.

@@ ch=openmp
single vs master
@back
**single** : premier thread arrivé + barrière implicite. **master** : thread 0, **sans** barrière.

@@ ch=openmp
schedule : static, dynamic, guided
@back
**static** : blocs fixés à l’avance (cycliques avec une taille), sans surcoût · **dynamic,k** : le premier libre prend le bloc suivant · **guided** : blocs décroissants.

@@ ch=openmp
schedule(static, k) : quel thread pour l’itération i ?
@back
Bloc $b = \lfloor i/k \rfloor$, thread $b \bmod p$.

@@ ch=openmp
threadprivate, copyin, copyprivate
@back
**threadprivate** : copie globale par thread, persistante · **copyin** : initialise les copies avec la valeur du maître · **copyprivate** (sur single) : diffuse la valeur aux autres.

@@ ch=openmp
Fonctions OpenMP essentielles
@back
`omp_get_thread_num` · `omp_get_num_threads` · `omp_get_max_threads` · `omp_get_num_procs` · `omp_set_num_threads` · `omp_get_wtime` · `omp_in_parallel`.

@@ ch=openmp
nowait et collapse
@back
**nowait** : supprime la barrière implicite de fin de directive. **collapse(2)** : fusionne deux boucles imbriquées en un seul espace d’itérations.

@@ ch=synchro
critical vs atomic vs reduction
@back
**critical** : tout bloc, lent · **atomic** : opération simple, rapide (matériel) · **reduction** : copies locales combinées une fois, le plus efficace.

@@ ch=synchro
Les 5 directives de synchronisation
@back
`critical`, `atomic`, `barrier`, `ordered`, `flush`.

@@ ch=synchro
Verrous OpenMP
@back
`omp_init_lock` → `omp_set_lock` (bloquant) / `omp_test_lock` (non bloquant) → `omp_unset_lock` → `omp_destroy_lock`. Versions `_nest_` réentrantes.

@@ ch=synchro
Directive orpheline
@back
Directive de partage (ex. `omp for`) dans une **fonction** appelée depuis une région parallèle ; séquentielle si appelée hors région.

@@ ch=synchro
Histogramme parallèle (TD 2)
@back
Histogramme **local** par thread sans synchronisation, puis **fusion** (atomic sur 1024 cases) ou `reduction(+:hist[:1024])`.

@@ ch=synchro
Faux partage (false sharing)
@back
Écritures de threads différents dans la **même ligne de cache** : allers-retours entre cœurs, performances effondrées.

@@ ch=taches
Créer des tâches : le schéma type
@back
`#pragma omp parallel` → `#pragma omp single` (un thread crée) → `#pragma omp task firstprivate(...)` → tous les threads exécutent le pool.

@@ ch=taches
taskwait vs taskgroup vs taskloop
@back
**taskwait** : enfants directs · **taskgroup** : tous les descendants · **taskloop** : boucle découpée en tâches + barrière implicite.

@@ ch=taches
Fibonacci avec des tâches : les 3 leçons
@back
Sans **seuil** (`if(n>30)`) → plus lent que le séquentiel · sans **taskwait** → faux · sans **shared(x)** → résultat perdu (firstprivate par défaut).

@@ ch=taches
depend(in/out/inout)
@back
Exprime le graphe de précédence : une tâche `in: A` attend la tâche `out: A`. Deux `in: A` peuvent tourner en parallèle.

@@ ch=taches
SSE, AVX, AVX-512
@back
128 bits = **4** flottants · 256 bits = **8** · 512 bits = **16**. `#pragma omp simd aligned(a,b:32)`, compiler avec `-mavx2`.

@@ ch=mpi
Squelette MPI
@back
`MPI_Init` → `MPI_Comm_rank(MPI_COMM_WORLD, &rang)` → `MPI_Comm_size(..., &taille)` → travail → `MPI_Finalize`. Compilation `mpicc`, lancement `mpirun -np N`.

@@ ch=mpi
Signatures Send / Recv
@back
`MPI_Send(&buf, count, type, dest, tag, comm)` · `MPI_Recv(&buf, count, type, source, tag, comm, &status)`.

@@ ch=mpi
Ordre des messages MPI
@back
**FIFO** entre deux mêmes processus. **Aucun ordre** garanti entre émetteurs différents → non-déterminisme ; la réception fixe l’ordre.

@@ ch=mpi
Bloquant vs non bloquant
@back
`MPI_Send` retourne quand le tampon est réutilisable. `MPI_Isend`/`MPI_Irecv` rendent la main tout de suite → `MPI_Wait`/`MPI_Test`. Recouvrement calcul/communication.

@@ ch=mpi
Deadlock MPI : solutions
@back
Deux Send bloquants face à face. Solutions : **alterner** selon la parité du rang, **MPI_Sendrecv**, **Isend/Irecv + Wait**.

@@ ch=mpi
Collectives MPI
@back
**Barrier** · **Bcast** (même donnée à tous) · **Scatter** (parts différentes) · **Gather** (collecte) · **Reduce** (combinaison vers root) · **Allreduce** (vers tous).

@@ ch=mpi
Voisins dans un anneau
@back
Est : `(rang + 1) % taille` · Ouest : `(rang - 1 + taille) % taille`. Voisin inexistant : `MPI_PROC_NULL`.

@@ ch=mpi
Mesurer le temps en MPI
@back
`MPI_Barrier` puis `t1 = MPI_Wtime()` … `t2 = MPI_Wtime()`. Pas `clock()` (temps CPU d’un seul processus).

@@ ch=annale
Dijkstra de l’annale : résultat
@back
Depuis $n_0$ : distance = {0, 35, 15, 45, 49, 41}, en N − 1 = 5 itérations (ordre : n0, n2, n1, n5, n3).

@@ ch=annale
Dijkstra + OpenMP : ce qui est parallélisable
@back
Boucle des étapes **séquentielle**. Dans chaque étape : **minimum** (local par thread + critical) et **mise à jour des voisins** (`omp for`, cases distinctes). Pas de tâches.

@@ ch=annale
Collecter une valeur de chaque nœud sur le rang 0
@back
`MPI_Gather(&resultat, 1, MPI_FLOAT, resultats, 1, MPI_FLOAT, 0, MPI_COMM_WORLD)`.

@@ ch=td1
Programmes du TD 1
@back
hello : N lignes, ordre quelconque · dynamic,10 : paquets au premier libre · Fibonacci : dépendance → faux · sections : un bloc par thread · reduction : 328 350 · orpheline : `omp for` dans une fonction.

@@ ch=td2
Histogramme parallèle
@back
Naïf : faux (courses) · atomic : juste mais 11 × plus lent · histogrammes locaux + fusion : ×2 · `reduction(+:histo[:1024])`. Synchroniser le moins souvent possible.

@@ ch=td3
Tâches OpenMP
@back
`task` différée, variables firstprivate ; `taskwait` attend les filles ; `parallel` + `single` + `task`. work(3) avec parallel interne : 7N lignes ; version correcte : 7.

@@ ch=td3
Boucle canonique
@back
Borne invariante (sqrt(x) : oui) ; pas de sortie anticipée (`&& !flag` : non, réécrire en deux passes avec `reduction(min:…)`).

@@ ch=td4
Master/workers MPI
@back
Étoile, point à point, tags 1/2/7, `MPI_ANY_SOURCE` → équilibrage dynamique ; `-np 1` = interblocage ; master goulot.

@@ ch=td4
Collectives MPI (TD 4)
@back
`MPI_Reduce` (tous → racine), `MPI_Bcast` (racine → tous), `MPI_Allreduce` (= les deux) ; appelées par tous ; N non divisible par p : 1596 au lieu de 1830.

@@ ch=tp1
Clauses de données du TP 1
@back
`private` : non initialisée · `firstprivate` : copie · `threadprivate` + `copyin` : copie du maître · `single copyprivate` : diffusion · somme : critical < atomic < reduction.
