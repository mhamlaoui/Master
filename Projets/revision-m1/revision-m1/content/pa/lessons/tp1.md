## Ex. 1 — Une variable partagée écrasée

> [!enonce] Énoncé — Exercice 1
> Compiler avec `gcc -Wall -fopenmp -o prog source.c` (inclure `omp.h`) ; mesurer le temps avec `omp_get_wtime()` ; on peut fixer le nombre de threads au-delà du nombre de cœurs avec `export OMP_NUM_THREADS=8`. Taper le programme suivant :
>
> ```c
> #define OCCUPATION 1
> int i = -1;
> #pragma omp parallel
> {
>     int j;
>     i = omp_get_thread_num();
>     for (j = 0; j < OCCUPATION; j++);
>     printf("La valeur parallele est %d\n", i);
> }
> printf("La valeur sequentielle est %d\n", i);
> ```
>
> (a) Compiler et exécuter (`./mon_programme | sort`) : qu’observe-t-on ?
>
> (b) Faire varier `OCCUPATION` (10, 100, 1000, 10 000, 100 000…) : qu’observe-t-on ?
>
> (c) Comment corriger le problème ?

```c
int i = -1;
#pragma omp parallel
{
    i = omp_get_thread_num();               // tous écrivent la même case
    for (j = 0; j < OCCUPATION; j++);       // occupe le processeur
    printf("La valeur parallele est %d\n", i);
}
printf("La valeur séquentielle est %d\n", i);
```

**(a) Ce qu’on observe.** On s’attend à lire une fois chaque numéro de thread (0, 1, 2, 3 avec 4 threads). En triant la sortie avec `./prog | sort`, on voit au contraire que **certains numéros apparaissent deux fois, et d’autres jamais**, par exemple :

```text
La valeur parallele est 2
La valeur parallele est 3
La valeur parallele est 3
La valeur parallele est 3
La valeur sequentielle est 3
```

*Pourquoi ?* `i` est déclarée **avant** la région parallèle : elle est donc **partagée**, il n’en existe qu’une seule pour tous les threads. Chaque thread fait deux choses : il **écrit** son numéro dans `i`, puis il **lit** `i` pour l’afficher. Entre ces deux instants, un autre thread a pu écrire **son** numéro dans la même case. Le thread affiche alors le numéro d’un autre. C’est une **course de données** (*data race*).

La « valeur séquentielle », affichée après la région, est celle du **dernier thread qui a écrit** dans `i` ; elle change d’une exécution à l’autre.

**(b) En augmentant `OCCUPATION`.** La boucle vide `for (j = 0; j < OCCUPATION; j++);` occupe le processeur **entre l’écriture et l’affichage**. Plus elle est longue, plus la fenêtre pendant laquelle un autre thread peut écraser `i` est large : les confusions deviennent de plus en plus fréquentes, jusqu’à ce que tous les threads affichent le même numéro (celui du dernier écrivain). Avec `OCCUPATION = 1`, la fenêtre est minuscule et l’erreur peut passer inaperçue : c’est ce qui rend ces bugs dangereux. (Attention, avec `-O2`, le compilateur peut supprimer la boucle vide.)

**(c) La correction.** Il faut une variable **par thread** : soit ajouter la clause `private(i)` (`#pragma omp parallel private(i)`), soit déclarer la variable **dans** le bloc, `int i = omp_get_thread_num();`, ce qui la rend privée automatiquement. Chaque thread écrit et lit alors sa propre copie, et chaque numéro apparaît exactement une fois.

> [!warn] Fichier qui ne compile pas
> `export OMP_NUM_THREADS=4` est une commande **shell**, pas du C ; `#define OCCUPATION 10:` a un `:` en trop.

## Ex. 2 et 2b — threadprivate et copyin contre private

> [!enonce] Énoncé — Exercice 2
> Taper le programme suivant :
>
> ```c
> int i;
> #pragma omp threadprivate(i)
> i = -1;
> #pragma omp parallel
> printf("La valeur parallele est %d\n", i);
> printf("La valeur sequentielle est %d\n", i);
> ```
>
> (a) Qu’observe-t-on à l’exécution ?
>
> (b) Ajouter la clause `copyin` : `#pragma omp parallel copyin(i)`. Qu’observe-t-on ?
>
> Essayer ensuite le code suivant ; quelles sont les différences ?
>
> ```c
> int i = -1;
> #pragma omp parallel private(i)
> printf("La valeur parallele est %d\n", i);
> printf("La valeur sequentielle est %d\n", i);
> ```

```c
int i;
#pragma omp threadprivate(i)
int main() {
    i = -1;
    #pragma omp parallel copyin(i)
    printf("La valeur parallele est %d\n", i);    // -1 partout
    printf("La valeur séquentielle est %d\n", i); // -1
}
```

**(a) Avec `threadprivate` seul.** `#pragma omp threadprivate(i)` s’applique à une variable **globale ou statique** : chaque thread en possède **sa propre copie**, qui **persiste** d’une région parallèle à l’autre. La copie du thread maître (thread 0) est la variable « séquentielle ».

- `i = -1` est exécuté avant la région, par le maître seul : il ne modifie **que la copie du maître**.
- Dans la région, le maître affiche donc −1, mais les autres threads affichent leur propre copie, **jamais affectée** par le programme : chaque copie d’une variable `threadprivate` est initialisée comme la variable d’origine au démarrage du programme, c’est-à-dire à 0 pour une globale sans initialisation. Les autres threads affichent donc 0.
- Après la région, on affiche la copie du maître : −1.

**(b) Avec `copyin(i)`.** La clause `copyin(i)` **copie la valeur du maître dans la copie de chaque thread** au début de la région. Tous les threads affichent alors −1, puis la valeur séquentielle est −1 (code ci-dessus).

```c
int i = -1;
#pragma omp parallel private(i)
printf("La valeur parallele est %d\n", i);     // valeur indéterminée (warning « uninitialized »)
printf("La valeur séquentielle est %d\n", i);  // -1 : la variable d'origine n'est pas touchée
```

**Les différences avec `private(i)`.** `private` crée pour chaque thread une copie **neuve**, qui **ne reprend pas** la valeur d’avant la région et qui est **détruite** à la fin de la région :

- dans la région, chaque thread affiche une valeur **indéterminée** (ce qui traînait dans sa pile ; le compilateur avertit « *may be used uninitialized* ») ;
- après la région, on retrouve la variable d’origine, **jamais modifiée** : −1.

| clause | portée | valeur au début de la région | après la région |
|---|---|---|---|
| `private(i)` | variable locale ou globale | indéterminée | copie détruite, l’originale est intacte |
| `firstprivate(i)` | idem | copie de la valeur d’avant | copie détruite |
| `threadprivate(i)` | variable globale ou statique | celle laissée par la région précédente (0 au départ) | chaque copie persiste jusqu’à la région suivante |
| `threadprivate` + `copyin(i)` | idem | copie de la valeur du maître | idem |

## Ex. 3 — copyprivate

> [!enonce] Énoncé — Exercice 3
> Taper le programme suivant, décrire son fonctionnement et ce que font les threads :
>
> ```c
> int i;
> #pragma omp threadprivate(i)
> i = -1;
> #pragma omp parallel
> {
>     #pragma omp single copyprivate(i)
>     i = 2;
>     printf("La valeur parallele est %d\n", i);
> }
> printf("La valeur sequentielle est %d\n", i);
> ```

```c
int i;
#pragma omp threadprivate(i)
i -= 1;                                  // maître : i = -1
#pragma omp parallel
{
    #pragma omp single copyprivate(i)
    i = 2;                               // un seul thread affecte...
    printf("Ma valeur parallele est %d\n", i);   // ...et tous affichent 2
}
printf("La valeur séquentielle est %d\n", i);    // 2
```

**Le fonctionnement, étape par étape.**

1. Avant la région, le maître met **sa** copie de `i` (variable `threadprivate`) à −1.
2. Dans la région, `#pragma omp single` : **un seul thread** (n’importe lequel) exécute `i = 2`, dans **sa** copie. Les autres attendent à la barrière implicite de fin de `single`.
3. La clause `copyprivate(i)` **diffuse** la valeur de la copie de ce thread dans **toutes les autres copies** (y compris celle du maître), juste avant de libérer la barrière.
4. Tous les threads affichent donc « La valeur parallele est 2 ».
5. Après la région, la copie du maître vaut 2 : « La valeur sequentielle est 2 ».

Sans `copyprivate`, seul le thread qui a exécuté le `single` aurait 2 ; les autres afficheraient leur ancienne valeur (−1 pour le maître, 0 pour les autres). `copyprivate` sert typiquement à faire **lire une donnée par un seul thread** (une saisie, un fichier) puis à la donner à tous.

## Ex. 4 — master, barrier, single

> [!enonce] Énoncé — Exercice 4 (barrière de synchronisation)
> Tester le code suivant en faisant varier le nombre de threads (on pourra afficher le numéro du thread). Qu’observe-t-on ?
>
> ```c
> #pragma omp parallel
> {
>     #pragma omp master
>     printf("thread master\n");
>     #pragma omp barrier
>     #pragma omp single
>     printf("Thread single\n");
> }
> ```

```c
#pragma omp parallel
{
    #pragma omp master
    printf("thread master\n");      // le thread 0 seulement, sans barrière implicite
    #pragma omp barrier             // tout le monde attend
    #pragma omp single
    printf("thread single\n");      // un thread quelconque, barrière implicite à la fin
}
```

**Ce qu’on observe**, quel que soit le nombre de threads $N$ : exactement **une** ligne « thread master » puis **une** ligne « thread single », toujours dans cet ordre.

- `#pragma omp master` : le bloc n’est exécuté **que par le thread 0**. Les autres threads le sautent, **sans attendre** (il n’y a pas de barrière implicite après `master`).
- `#pragma omp barrier` : **tous** les threads s’attendent à cet endroit. Personne ne passe tant que tous ne sont pas arrivés, en particulier tant que le maître n’a pas fini son `printf`. C’est ce qui garantit l’ordre des deux lignes.
- `#pragma omp single` : le bloc est exécuté par **un seul thread, n’importe lequel** (le premier qui arrive, pas forcément le 0), et il y a une barrière implicite à la fin.

En affichant le numéro du thread (`omp_get_thread_num()`), on voit que « master » vient toujours du thread 0, alors que « single » vient d’un thread qui change d’une exécution à l’autre. Sans la `barrier`, un thread rapide pourrait exécuter le `single` **avant** que le maître n’ait affiché sa ligne : l’ordre ne serait plus garanti.

## Ex. 5 et 6 — Somme des carrés

> [!enonce] Énoncé — Exercices 5 et 6 (parallélisme de boucle)
> **Exercice 5.** Un tableau de $n$ cases contient des valeurs aléatoires.
>
> (a) Écrire un programme C qui lit la taille sur la ligne de commande, crée le tableau et le remplit de valeurs aléatoires.
>
> (b) Écrire une fonction `carre(...)` qui élève chaque case au carré.
>
> (c) Paralléliser les boucles `for` avec OpenMP.
>
> (d) Afficher le nombre de threads créés. Que remarque-t-on ?
>
> (e) Fixer le nombre de threads de la boucle à 1, 5 puis 10 et mesurer le temps : que constate-t-on ?
>
> (f) Comment modifier le nombre de threads avec `OMP_NUM_THREADS` sans toucher au code ?
>
> **Exercice 6.** On profite de la boucle de `carre()` pour faire la somme des éléments.
>
> (a) Déclarer `int total` avant la boucle et y accumuler la somme. Que vaut `total` en sortie ? Pourquoi ?
>
> (b) Déclarer `total` privée. Que vaut-elle en sortie ? Pourquoi ?
>
> (c) Implémenter correctement la somme avec une section critique. Performances ?
>
> (d) Avec une opération atomique. Comparaison ?
>
> (e) Avec la clause de réduction : mérites par rapport aux solutions précédentes ?

Initialiser un tableau en parallèle (`rand()` n’est pas sûr en multithread, `rand_r` l’est), puis `tab[i] = tab[i] * tab[i]` et accumuler `total` :

| Variante | Résultat | Performance |
|---|---|---|
| `total` partagée, sans rien | **faux**, variable (additions perdues) | – |
| `private(total)` | **faux** : copies non initialisées, détruites ; le `total` d’origine n’est jamais modifié | – |
| `#pragma omp critical` autour de `total +=` | correct | **lent** : un verrou à chaque itération |
| `#pragma omp atomic` | correct | plus rapide (instruction matérielle), opérations simples seulement |
| `reduction(+:total)` | correct | **le plus rapide** : copies initialisées à 0, fusion une seule fois |

**Programme complet** (questions 5.a à 6.e) :

```c
/* TP 1, exercices 5 et 6 : élever un tableau au carré et sommer ses cases avec OpenMP
   Compilation : gcc -Wall -O2 -fopenmp -o carres carres.c
   Exécution   : ./carres 10000000          (taille du tableau en argument) */
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>

/* 5.a : création et remplissage aléatoire (rand_r est sûr en multithread, pas rand) */
long *creer_tableau(long n) {
    long *tab = malloc(n * sizeof(long));
    #pragma omp parallel
    {
        unsigned int graine = 42 + omp_get_thread_num();   /* une graine par thread */
        #pragma omp for
        for (long i = 0; i < n; i++)
            tab[i] = rand_r(&graine) % 100;
    }
    return tab;
}

/* 5.b-c : chaque case est élevée au carré ; 6 : on profite de la boucle pour sommer.
   mode 0 = faux (total partagé), 1 = critical, 2 = atomic, 3 = reduction */
long carre(long *tab, long n, int mode) {
    long total = 0;
    if (mode == 0) {
        #pragma omp parallel for                 /* course critique : résultat faux */
        for (long i = 0; i < n; i++) { tab[i] = tab[i] * tab[i]; total += tab[i]; }
    } else if (mode == 1) {
        #pragma omp parallel for
        for (long i = 0; i < n; i++) {
            tab[i] = tab[i] * tab[i];
            #pragma omp critical                 /* un seul thread à la fois : correct mais lent */
            total += tab[i];
        }
    } else if (mode == 2) {
        #pragma omp parallel for
        for (long i = 0; i < n; i++) {
            tab[i] = tab[i] * tab[i];
            #pragma omp atomic                   /* addition atomique matérielle */
            total += tab[i];
        }
    } else {
        #pragma omp parallel for reduction(+:total)   /* copie privée par thread, fusion à la fin */
        for (long i = 0; i < n; i++) { tab[i] = tab[i] * tab[i]; total += tab[i]; }
    }
    return total;
}

int main(int argc, char *argv[]) {
    long n = (argc > 1) ? atol(argv[1]) : 10000000;
    const char *noms[] = {"partagé (faux)", "critical", "atomic", "reduction"};

    #pragma omp parallel
    #pragma omp single
    printf("%d threads (modifiable avec OMP_NUM_THREADS)\n", omp_get_num_threads());  /* 5.d */

    for (int mode = 0; mode < 4; mode++) {
        long *tab = creer_tableau(n);            /* même graine : même tableau à chaque fois */
        double t0 = omp_get_wtime();
        long total = carre(tab, n, mode);
        printf("%-16s total = %ld  (%.3f s)\n", noms[mode], total, omp_get_wtime() - t0);
        free(tab);
    }
    return 0;
}
```

**Exécution réelle** (4 threads, 2 000 000 de cases) :

| variante | `total` obtenu | temps |
|---|---|---|
| partagé, sans protection | 3 802 373 877 (**faux**, différent à chaque lancement) | – |
| `critical` | 6 568 826 096 | 0,137 s |
| `atomic` | 6 568 826 096 | 0,029 s |
| `reduction(+:total)` | 6 568 826 096 | **0,001 s** |

*Comment lire ces mesures.* Le total partagé est **faux** car `total += …` est une lecture, une addition et une écriture : deux threads qui le font en même temps perdent une des deux additions (presque la moitié ici). Les trois versions protégées donnent le même total, mais à des coûts très différents : `critical` prend un **verrou** à chaque itération (2 millions de prises de verrou), `atomic` utilise une **instruction matérielle** indivisible (moins chère qu’un verrou, mais encore une synchronisation par itération), et `reduction` donne à chaque thread **une copie privée** initialisée à 0, additionnée **une seule fois** à la fin : aucune synchronisation pendant la boucle, d’où un temps plus de 100 fois plus court que `critical`.

- **5.d** : sans précision (ni clause, ni variable d’environnement), OpenMP crée autant de threads que la machine a de **cœurs logiques** (on peut le vérifier avec `omp_get_num_threads()` dans la région).
- **5.e** : fixer le nombre de threads d’une boucle avec la clause `num_threads(k)` (`#pragma omp parallel for num_threads(5)`) ou `omp_set_num_threads(k)` avant la région ; au-delà du nombre de cœurs, le temps ne baisse plus (les threads se partagent les cœurs) et le surcoût de création augmente.
- **5.f** : `export OMP_NUM_THREADS=10` avant de lancer le programme, sans recompiler.

## Ex. 7 — Verrou explicite

> [!enonce] Énoncé — Exercice 7
> Soit le programme suivant. Comparer le résultat au travail précédent.
>
> ```c
> omp_lock_t lock;
>
> double calcul(double *array, int length) {
>     double total = 0.0;
>     #pragma omp parallel for
>     for (int i = 0; i < length; i++) {
>         omp_set_lock(&lock);
>         total += array[i];
>         omp_unset_lock(&lock);
>     }
>     return total;
> }
>
> int main() {
>     double array[1024];
>     omp_init_lock(&lock);
>     calcul(array, 1024);
>     omp_destroy_lock(&lock);
> }
> ```

```c
omp_lock_t lock;
// main : omp_init_lock(&lock); ... omp_destroy_lock(&lock);
#pragma omp parallel for
for (int i = 0; i < length; i++) {
    omp_set_lock(&lock);
    total += array[i];
    omp_unset_lock(&lock);
}
```

**Ce que fait le programme.** Un **verrou** (`omp_lock_t`) est un objet qu’un seul thread peut tenir à la fois. `omp_set_lock` le prend (et attend s’il est déjà pris), `omp_unset_lock` le rend. Entre les deux, un seul thread à la fois exécute `total += array[i]` : il n’y a plus de course de données, le résultat est **juste**. Le verrou doit être créé avant usage (`omp_init_lock`) et détruit à la fin (`omp_destroy_lock`).

**Comparaison avec le travail précédent.**

- C’est **le même effet qu’un `critical`** : une prise de verrou à chaque itération, donc des performances comparables, bien moins bonnes que `reduction` (et `atomic`).
- La différence est la **granularité** : un `critical` **sans nom** utilise un verrou **global unique** pour tout le programme, si bien que deux sections critiques sans rapport entre elles se bloquent mutuellement (on peut les séparer en les nommant, `critical(nom)`). Les verrous explicites permettent d’avoir **un verrou par ressource** (par exemple un par case d’un tableau).
- Le prix : il faut initialiser et détruire le verrou, et ne **jamais oublier** `unset`, sinon les autres threads attendent indéfiniment (interblocage).

(Remarque : dans l’énoncé, `array` n’est pas initialisé, et le résultat de `calcul` n’est pas utilisé ; il faudrait remplir le tableau et afficher le total pour comparer.)

## Ex. 8 — Quicksort avec tâches

> [!enonce] Énoncé — Exercices 8 et 9 (parallélisme de blocs)
> **Exercice 8.** Programmer une version OpenMP de QuickSort à partir de la version séquentielle fournie (`./quicksort 5000000 100`).
>
> **Exercice 9.** Tri fusion : (a) écrire une version C mono-thread ; (b) la paralléliser : diviser le tableau en 2 sous-tableaux, les trier en parallèle, puis fusionner les résultats.

**Le principe du quicksort.** On choisit un **pivot**, on **partitionne** le tableau (les éléments plus petits que le pivot à gauche, les plus grands à droite, le pivot à sa place définitive), puis on trie **récursivement** la partie gauche et la partie droite. Les deux appels récursifs travaillent sur des zones **disjointes** du tableau : ils sont indépendants, on peut les faire en parallèle. C’est un travail irrégulier (la taille des parties dépend des données), le cas idéal pour les **tâches**.

**Le piège du fichier fourni.** Le fichier du TP place `#pragma omp task` devant le **`printf`** seulement : les appels récursifs `quicksort(...)` restent exécutés par le thread courant, donc le tri reste **séquentiel**. La version parallèle met **chaque appel récursif dans une tâche**, avec le schéma classique `parallel` + `single` pour qu’un seul appel initial soit fait :

```c
void quicksort(int *tab, int head, int tail) {
    if (head < tail) {
        int piv = partitionner(tab, head, tail, head + (tail - head) / 2);
        #pragma omp task                          // sous-tableau gauche
        quicksort(tab, head, piv - 1);
        #pragma omp task                          // sous-tableau droit
        quicksort(tab, piv + 1, tail);
        #pragma omp taskwait
    }
}
int main() {
    #pragma omp parallel
    #pragma omp single
    quicksort(tab, 0, n - 1);
}
```

**Pourquoi c’est juste.** Les deux tâches trient des zones disjointes (`head..piv-1` et `piv+1..tail`) : aucune case n’est écrite par deux tâches, il n’y a pas de conflit. Le `taskwait` attend que les deux moitiés soient triées avant de rendre la main (indispensable si l’appelant utilise ensuite le résultat). Les variables `tab`, `head`, `piv`, `tail` sont capturées par valeur (`firstprivate`) au moment de la création de chaque tâche.

**Pourquoi un seuil.** Sans précaution, la récursion crée une tâche pour **chaque** sous-tableau, jusqu’à des sous-tableaux d’un élément : des millions de tâches minuscules dont la création coûte plus cher que le tri. On ajoute un **seuil** : en dessous de 1000 éléments par exemple, on trie séquentiellement (`if (tail - head < 1000) { tri séquentiel; return; }`), ou l’on utilise la clause `if(tail - head > 1000)` sur `task`, qui exécute la tâche immédiatement quand la condition est fausse.

## Ex. 9 — Tri fusion parallèle

Version mono-thread (9.a), puis version où les deux moitiés sont triées **en parallèle** par deux `section` avant la fusion finale (9.b). Les deux moitiés occupent des zones disjointes du tableau (et du tampon) : aucun conflit.

```c
/* TP 1, exercice 9 : tri fusion séquentiel, puis version OpenMP (deux moitiés triées en parallèle)
   Compilation : gcc -Wall -O2 -fopenmp -o fusion fusion.c   ;   ./fusion 5000000 */
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Fusionne t[g..m] et t[m+1..d], déjà triés, à l'aide du tampon tmp */
static void fusionner(int *t, int *tmp, long g, long m, long d) {
    long i = g, j = m + 1, k = g;
    while (i <= m && j <= d) tmp[k++] = (t[i] <= t[j]) ? t[i++] : t[j++];
    while (i <= m) tmp[k++] = t[i++];            /* reste de la moitié gauche */
    while (j <= d) tmp[k++] = t[j++];            /* reste de la moitié droite */
    memcpy(t + g, tmp + g, (d - g + 1) * sizeof(int));
}

/* 9.a : version mono-thread */
void tri_fusion(int *t, int *tmp, long g, long d) {
    if (g >= d) return;
    long m = (g + d) / 2;
    tri_fusion(t, tmp, g, m);
    tri_fusion(t, tmp, m + 1, d);
    fusionner(t, tmp, g, m, d);
}

/* 9.b : on coupe en 2, chaque moitié est triée par un thread différent, puis on fusionne */
void tri_fusion_parallele(int *t, int *tmp, long n) {
    long m = (n - 1) / 2;
    #pragma omp parallel sections
    {
        #pragma omp section
        tri_fusion(t, tmp, 0, m);                /* moitié gauche */
        #pragma omp section
        tri_fusion(t, tmp, m + 1, n - 1);        /* moitié droite : zones disjointes, pas de conflit */
    }                                            /* barrière implicite : les deux moitiés sont triées */
    fusionner(t, tmp, 0, m, n - 1);
}

static int est_trie(int *t, long n) {
    for (long i = 1; i < n; i++) if (t[i - 1] > t[i]) return 0;
    return 1;
}

int main(int argc, char *argv[]) {
    long n = (argc > 1) ? atol(argv[1]) : 5000000;
    int *a = malloc(n * sizeof(int)), *b = malloc(n * sizeof(int)), *tmp = malloc(n * sizeof(int));
    srand(1);
    for (long i = 0; i < n; i++) a[i] = b[i] = rand();

    double t0 = omp_get_wtime();
    tri_fusion(a, tmp, 0, n - 1);
    double t1 = omp_get_wtime();
    tri_fusion_parallele(b, tmp, n);
    double t2 = omp_get_wtime();

    printf("séquentiel : %.3f s (trié : %d)\n", t1 - t0, est_trie(a, n));
    printf("parallèle  : %.3f s (trié : %d)\n", t2 - t1, est_trie(b, n));
    free(a); free(b); free(tmp);
    return 0;
}
```

Résultat mesuré sur 2 000 000 d’entiers : 0,264 s en séquentiel, 0,145 s en parallèle (gain proche de 2, le maximum avec deux sections ; la fusion finale reste séquentielle). Pour aller plus loin, on remplace les sections par des `task` récursives avec un seuil, comme pour le quicksort.

> [!exam] À retenir
> - Variable partagée écrite par tous = course de données.
> - `private` : non initialisée ; `firstprivate` : copie la valeur ; `threadprivate` + `copyin` ; `single copyprivate` diffuse.
> - Somme : critical (lent) < atomic < reduction (le plus rapide).
> - Tâches récursives : la récursion **dans** la tâche, `taskwait`, `parallel` + `single`.
