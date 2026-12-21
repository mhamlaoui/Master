@@ id=annale-dijkstra title="Annale 2024, exercice 1 : Dijkstra sur le graphe à 6 nœuds"
Au départ, la distance de chaque nœud au nœud de départ est infinie, sauf pour le nœud de départ (distance nulle), et l’ensemble des nœuds sélectionnés est vide. À chaque itération, on choisit le nœud de distance minimale parmi les nœuds non encore sélectionnés et on l’ajoute aux nœuds sélectionnés ; puis on met à jour la distance de chaque voisin : le minimum entre la distance existante et la somme (distance du nœud sélectionné au départ) + (distance du nœud sélectionné au voisin, lue dans la matrice d’adjacence). Le graphe à 6 nœuds est donné par sa matrice d’adjacence (ci-dessous), avec les prototypes `int distanceMin(int distance[], int ensembleSPT[])` et `void dijkstra(int graphe[N][N], int depart)`.

a. Exécuter l’algorithme à la main et donner le tableau `distance`. En combien d’étapes ? (2 pts) b. Écrire `distanceMin`. Pourquoi a-t-on besoin de `MAX_INT` ? (2 pts) c. Écrire `dijkstra` en version séquentielle. (3 pts) d. Sources de parallélisme exploitables avec OpenMP ? Type de parallélisme ? Données privées, partagées ? Risques d’accès ? Les « tasks » sont-elles intéressantes ? Décrire et coder la parallélisation. (6 pts) e. La solution est-elle à coût optimal ? (1 pt)

```c
#define MAX_INT 32768
#define N 6
int graphe[N][N] = {
    { 0, 40, 15,   0,  0, 0},
    {40,  0, 20,  10, 25, 6},
    {15, 20,  0, 100,  0, 0},
    { 0, 10, 100,  0,  0, 0},
    { 0, 25,  0,   0,  0, 8},
    { 0,  6,  0,   0,  8, 0}};
```

```mermaid
%% Le graphe de l'examen, lu dans la matrice d'adjacence (poids sur les arêtes)
flowchart LR
  n0((n0)) ---|40| n1((n1))
  n0 ---|15| n2((n2))
  n1 ---|20| n2
  n1 ---|10| n3((n3))
  n2 ---|100| n3
  n1 ---|25| n4((n4))
  n1 ---|6| n5((n5))
  n4 ---|8| n5
  classDef acc fill:#dbeafe,stroke:#2563eb
  class n0 acc
```

@@ id=annale-anneau title="Annale 2024, exercice 2 : anneau MPI"
Chaque nœud du cluster a au plus 2 voisins (`voisin_ouest`, `voisin_est`) ; le nombre de nœuds est choisi au lancement. a. Intégrer le nœud dans l’anneau et calculer le rang de chacun de ses voisins. (1 pt) b. Envoyer la valeur entière `coefficient` à chaque voisin, d’abord à l’est, puis à l’ouest. (2 pts) c. À la réception : envoi et réception sont-ils synchronisés ? Les valeurs arrivent-elles dans un ordre prédéfini ? Le nœud sait-il de qui vient chaque valeur ? Retards possibles ? Remèdes, avec les instructions de réception. (2 pts) d. Le premier nœud récupère la valeur flottante `resultat` de chaque nœud : quelle opération MPI ? (1 pt)

@@ id=td1-hello title="TD 1, exercice 1 : omp_hello.c"
Commenter le programme suivant, `omp_hello.c` :

```c
#include <omp.h>
#include <stdio.h>

int main() {
    int nthreads, tid;
    #pragma omp parallel private(nthreads, tid)
    {
        tid = omp_get_thread_num();
        printf("Hello World from thread = %d\n", tid);
        if (tid == 0) {                      /* seul le maître */
            nthreads = omp_get_num_threads();
            printf("Number of threads = %d\n", nthreads);
        }
    }
}
```

@@ id=td1-mm title="TD 1, exercice 8 : omp_mm.c"
Décrire l’organisation des threads pour le programme `omp_mm.c` (produit de matrices $A_{62 \times 15} \times B_{15 \times 7}$) :

```c
#define NRA 62   /* lignes de A */
#define NCA 15   /* colonnes de A */
#define NCB 7    /* colonnes de B */
int main() {
    int tid, nthreads, i, j, k, chunk = 10;
    double a[NRA][NCA], b[NCA][NCB], c[NRA][NCB];
    #pragma omp parallel shared(a,b,c,nthreads,chunk) private(tid,i,j,k)
    {
        tid = omp_get_thread_num();
        if (tid == 0) { nthreads = omp_get_num_threads(); printf("Starting with %d threads\n", nthreads); }
        #pragma omp for schedule(static, chunk)
        for (i = 0; i < NRA; i++) for (j = 0; j < NCA; j++) a[i][j] = i + j;
        #pragma omp for schedule(static, chunk)
        for (i = 0; i < NCA; i++) for (j = 0; j < NCB; j++) b[i][j] = i * j;
        #pragma omp for schedule(static, chunk)
        for (i = 0; i < NRA; i++) for (j = 0; j < NCB; j++) c[i][j] = 0;
        printf("Thread %d starting matrix multiply...\n", tid);
        #pragma omp for schedule(static, chunk)
        for (i = 0; i < NRA; i++) {
            printf("Thread=%d did row=%d\n", tid, i);
            for (j = 0; j < NCB; j++)
                for (k = 0; k < NCA; k++)
                    c[i][j] += a[i][k] * b[k][j];
        }
    }
    /* affichage de la matrice résultat */
}
```

@@ id=td3-ex1 title="TD 3, exercice 1 : avec et sans task"
Comparer les deux programmes suivants. Combien de threads vont être utilisés et quel va être leur travail ?

```c
/* Programme 1 */
main() {
    int i;
    #pragma omp parallel private(i)
    {
        for (i = 0; i < 10; i++) {
            printf("Task %d: %i\n", omp_get_thread_num(), i);
        }
    }
}

/* Programme 2 */
main() {
    int i;
    #pragma omp parallel private(i)
    {
        for (i = 0; i < 10; i++)
            #pragma omp task
            {
                printf("Task %d: %i\n", omp_get_thread_num(), i);
            }
    }
}
```

@@ id=td3-ex2 title="TD 3, exercice 2 : tâches dans des sections"
Que va produire le code suivant ?

```c
int main() {
    #pragma omp parallel sections
    {
        #pragma omp section
        {
            int i;
            for (i = 0; i < 4; i++) {
                #pragma omp task
                printf("Task %d\n", omp_get_thread_num());
            }
        }
        #pragma omp section
        {
            int i;
            for (i = 0; i < 4; i++) {
                #pragma omp task
                printf("Task %d\n", omp_get_thread_num());
            }
        }
    }
}
```

@@ id=td3-ex3 title="TD 3, exercice 3 : récursivité avec task et taskwait"
Décrire le fonctionnement du programme suivant :

```c
int work(int i) {
    if (i > 0) {
        #pragma omp parallel
        {
            #pragma omp task
            { work(i - 1); }
            #pragma omp task
            { work(i - 1); }
            #pragma omp taskwait
            printf("Completed %i\n", i);
        }
    }
}
void main() { work(3); }
```

@@ id=td4-master title="TD 4, exercice 1 : maître et ouvriers"
On veut calculer la somme d’une liste d’entiers (par exemple 100 entiers du tableau `elements`) avec plusieurs processus simultanés. Une solution : un processus **maître** distribue les données, collecte les résultats et synchronise ; les processus **workers** calculent chacun une partie. Exemple d’application (somme de 1 à N, chaque worker sommant M nombres à la fois) :

```c
int main(int argc, char *argv[]) {
    int rank, nprocs;
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
    if (argc != 3) {
        if (rank == 0) printf("Usage : N M (somme de 1..N, M nombres par worker)\n");
        MPI_Finalize();
        return 1;
    }
    if (rank == 0) mastercode(atoi(argv[1]), atoi(argv[2]));
    else workercode();
    MPI_Finalize();
    return 0;
}

void mastercode(int n, int m) {
    int i, who, nprocs, task[2], whomax, num = 1, *counts;
    long long answer, sum = 0;
    int answers_to_receive = (n - 1) / m + 1, received_answers = 0;
    MPI_Status status;
    MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
    whomax = nprocs - 1;                          /* envoi initial des tâches */
    if (whomax > answers_to_receive) whomax = answers_to_receive;
    for (who = 1; who <= whomax; who++) {
        task[0] = num; task[1] = num + m - 1;
        if (task[1] > n) task[1] = n;
        MPI_Send(&task[0], 2, MPI_INT, who, 1, MPI_COMM_WORLD);
        num += m;
    }
    while (received_answers < answers_to_receive) {
        MPI_Recv(&answer, 1, MPI_LONG_LONG, MPI_ANY_SOURCE, 1, MPI_COMM_WORLD, &status);
        who = status.MPI_SOURCE;
        sum += answer;
        received_answers++;
        if (num <= n) {                           /* encore du travail : on relance ce worker */
            task[0] = num; task[1] = num + m - 1;
            if (task[1] > n) task[1] = n;
            MPI_Send(&task[0], 2, MPI_INT, who, 1, MPI_COMM_WORLD);
            num += m;
        }
    }
    counts = malloc(sizeof(int) * (nprocs - 1));  /* fin : tag 2, puis statistiques (tag 7) */
    for (who = 1; who < nprocs; who++) {
        MPI_Send(&task[0], 1, MPI_INT, who, 2, MPI_COMM_WORLD);
        MPI_Recv(&counts[who - 1], 1, MPI_INT, who, 7, MPI_COMM_WORLD, &status);
    }
    printf("The sum of the integers from 1..%d is %lld\n", n, sum);
    for (i = 1; i < nprocs; i++) printf("%6d %8d\n", i, counts[i - 1]);
}

void workercode() {
    int i, task[2], count = 0;
    long long answer;
    MPI_Status status;
    MPI_Recv(&task[0], 2, MPI_INT, 0, MPI_ANY_TAG, MPI_COMM_WORLD, &status);
    if (status.MPI_TAG != 2) {
        while (1) {
            answer = 0;
            for (i = task[0]; i <= task[1]; i++) answer += i;
            count++;
            MPI_Send(&answer, 1, MPI_LONG_LONG, 0, 1, MPI_COMM_WORLD);
            MPI_Recv(&task[0], 2, MPI_INT, 0, MPI_ANY_TAG, MPI_COMM_WORLD, &status);
            if (status.MPI_TAG == 2) break;
        }
    }
    MPI_Send(&count, 1, MPI_INT, 0, 7, MPI_COMM_WORLD);
}
```

(a) Commenter l’exemple : que fait-il ?

(b) Quelle est la structure de communication ?

@@ id=td4-reduce title="TD 4, exercice 2 : diffusion et réduction"
Commenter l’exemple suivant : que fait-il ? Quelle est la structure de communication ?

```c
int main(int argc, char *argv[]) {
    int nprocs, rank, i, mysum, sum, imin, imax;
    const int N = 60;
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &rank);
    MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
    printf("Hello, this is process %d of a total of %d\n", rank, nprocs);
    /* somme des 60 premiers entiers, chaque processus en fait une part
       (on suppose N divisible par nprocs) */
    imin = (N / nprocs) * rank + 1;
    imax = imin + N / nprocs - 1;
    mysum = 0;
    for (i = imin; i <= imax; i++) mysum += i;
    MPI_Reduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD);
    if (rank == 0) printf("process zero reports: sum is %d\n", sum);
    MPI_Bcast(&sum, 1, MPI_INT, 0, MPI_COMM_WORLD);
    printf("process %d reports: mysum is %d and sum is %d\n", rank, mysum, sum);
    MPI_Allreduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, MPI_COMM_WORLD);
    printf("process %d reports again: mysum is %d and sum is %d\n", rank, mysum, sum);
    MPI_Finalize();
    return 0;
}
```

@@ id=tp1-ex3 title="TP 1, exercice 3 : copyprivate"
Taper le programme suivant, décrire son fonctionnement et ce que font les threads :

```c
int i;
#pragma omp threadprivate(i)
i = -1;
#pragma omp parallel
{
    #pragma omp single copyprivate(i)
    i = 2;
    printf("La valeur parallele est %d\n", i);
}
printf("La valeur sequentielle est %d\n", i);
```

@@ id=tp1-quicksort title="TP 1, exercice 8 : quicksort avec tâches"
**Exercice 8.** Programmer une version OpenMP de QuickSort à partir de la version séquentielle fournie (`./quicksort 5000000 100`).

**Exercice 9.** Tri fusion : (a) écrire une version C mono-thread ; (b) la paralléliser : diviser le tableau en 2 sous-tableaux, les trier en parallèle, puis fusionner les résultats.

Structure du fichier fourni (simplifiée) : la directive `task` est placée devant le `printf` seulement.

```c
void quicksort(int *tab, int head, int tail) {
    if (head < tail) {
        int piv = partitionner(tab, head, tail, head + (tail - head) / 2);
        #pragma omp task
        printf("tri de %d à %d\n", head, tail);
        quicksort(tab, head, piv - 1);
        quicksort(tab, piv + 1, tail);
    }
}
```

@@ id=tp3-arbre title="TP 3, exercice 3 : la somme le long d’un arbre"
Les processus MPI forment un arbre binaire numéroté **comme un tas** : nœud = rang MPI + 1, la racine est le nœud 1, les enfants du nœud $k$ sont $2k$ et $2k + 1$ (s’ils existent, c’est-à-dire s’ils sont $\le N$ avec $N$ processus).

- une **feuille** (aucun enfant) envoie son **numéro de nœud** à son parent ;
- un nœud **intermédiaire** reçoit la valeur de chacun de ses enfants, en fait la somme et l’envoie à son parent ;
- la **racine** reçoit les sommes de ses enfants et affiche le total.

```mermaid
%% Exemple avec 7 nœuds : les feuilles 4 à 7 envoient leur numéro, 2 et 3 additionnent et transmettent à 1
flowchart TB
  N4[4] --> N2[2]
  N5[5] --> N2
  N6[6] --> N3[3]
  N7[7] --> N3
  N2 --> N1[1 : racine]
  N3 --> N1
```
