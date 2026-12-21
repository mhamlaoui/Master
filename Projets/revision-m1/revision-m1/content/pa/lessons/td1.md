## Ce que travaille ce TD

Ce TD fait lire et exécuter « dans sa tête » huit petits programmes OpenMP. Pour chacun, il faut dire **ce qui s’affiche**, **ce qui est garanti** (les valeurs calculées) et **ce qui ne l’est pas** (l’ordre des affichages, quel thread fait quoi). On y rencontre toutes les formes de parallélisme du cours : la région parallèle, le partage de boucle (`for`), les blocs différents (`sections`), la réduction, la directive orpheline, et un contre-exemple (Fibonacci) qui montre quand on n’a **pas** le droit de paralléliser.

Tous les programmes ont été compilés et exécutés (`gcc -fopenmp`, `OMP_NUM_THREADS=4`) : les sorties montrées sont de vraies sorties.

## Les bases dont on a besoin

### Processus, thread, mémoire partagée

- Un **processus** est un programme en cours d’exécution, avec sa propre mémoire.
- Un **thread** (fil d’exécution) est une « sous-partie » d’un processus qui exécute du code. Tous les threads d’un processus **partagent la même mémoire** : ils voient les mêmes variables globales et le même tas.
- Sur une machine à plusieurs cœurs, plusieurs threads s’exécutent **vraiment en même temps**.

OpenMP est une façon simple de créer des threads en C : on annote le code avec des directives `#pragma omp …`, et le compilateur fabrique les threads. Sans l’option `-fopenmp`, les directives sont ignorées et le programme reste séquentiel.

```text
gcc -fopenmp -o omp_hello omp_hello.c
export OMP_NUM_THREADS=4      # nombre de threads souhaité
./omp_hello
```

### Le modèle fork/join

```mermaid
%% Le modèle fork/join : un seul thread, puis une équipe pendant la région parallèle, puis à nouveau un seul thread
flowchart LR
  S1["séquentiel<br/>thread 0 seul"] -->|fork| T0["thread 0"]
  S1 -->|fork| T1["thread 1"]
  S1 -->|fork| T2["thread 2"]
  S1 -->|fork| T3["thread 3"]
  T0 --> J{{"barrière<br/>(join)"}}
  T1 --> J
  T2 --> J
  T3 --> J
  J --> S2["séquentiel<br/>thread 0 seul"]
  classDef acc fill:#dbeafe,stroke:#2563eb
  class T0,T1,T2,T3 acc
```

Le programme commence avec **un seul thread** (le *master*, numéro 0). À `#pragma omp parallel`, il crée une **équipe** de threads (*fork*) ; **tous exécutent tout le bloc** qui suit. À la fin du bloc, tout le monde s’attend (**barrière implicite**), puis seul le master continue (*join*).

### Variables partagées et privées

- `shared(x)` : **une seule** variable `x`, la même pour tous les threads.
- `private(x)` : chaque thread a **sa propre copie** de `x`, **non initialisée** (elle ne reprend pas la valeur d’avant la région).
- Par défaut : les variables déclarées **avant** la région sont partagées ; celles déclarées **dedans** sont privées ; l’indice d’une boucle `omp for` est privé.

> [!warn] Course critique
> Deux threads qui écrivent la même variable partagée en même temps provoquent une **course critique** (*race condition*) : le résultat dépend de l’ordre d’exécution, donc il est faux de façon aléatoire.

### Partager le travail

| directive ou clause | effet |
|---|---|
| `#pragma omp for` | découpe les itérations d’une boucle entre les threads de l’équipe |
| `schedule(static, c)` | blocs de `c` itérations distribués **à l’avance**, à tour de rôle (tourniquet) |
| `schedule(dynamic, c)` | blocs de `c` itérations donnés **au premier thread libre**, au fur et à mesure |
| `#pragma omp sections` | des blocs de code **différents** (`section`), chacun exécuté par un seul thread |
| `reduction(+:s)` | chaque thread a un `s` privé initialisé à 0 ; à la fin, on additionne tout dans `s` |
| `nowait` | supprime la barrière implicite à la fin d’un `for` ou de `sections` |

Fonctions utiles : `omp_get_thread_num()` (mon numéro, de 0 à $N - 1$) et `omp_get_num_threads()` (taille de l’équipe).

> [!tip] L’ordre des affichages est toujours imprévisible
> Avec des threads, l’ordre des `printf` change d’une exécution à l’autre : c’est normal, et c’est même une partie de la réponse attendue. Seuls les **résultats calculés** doivent être toujours les mêmes.

## Exercice 1 — omp_hello.c

> [!enonce] Énoncé — Exercice 1
> Commenter le programme suivant, `omp_hello.c` :
>
> ```c
> #include <omp.h>
> #include <stdio.h>
>
> int main() {
>     int nthreads, tid;
>     #pragma omp parallel private(nthreads, tid)
>     {
>         tid = omp_get_thread_num();
>         printf("Hello World from thread = %d\n", tid);
>         if (tid == 0) {                      /* seul le maître */
>             nthreads = omp_get_num_threads();
>             printf("Number of threads = %d\n", nthreads);
>         }
>     }
> }
> ```

**Commentaire ligne par ligne.**

- `#include <omp.h>` déclare les fonctions OpenMP (`omp_get_thread_num`…).
- `#pragma omp parallel private(nthreads, tid)` crée l’équipe de threads ; **chaque thread exécute tout le bloc**. `private(nthreads, tid)` donne à chaque thread ses propres `nthreads` et `tid`. C’est indispensable : avec une seule variable `tid` partagée, les threads écraseraient le numéro les uns des autres, et un thread pourrait afficher le numéro d’un autre.
- `tid = omp_get_thread_num()` : chaque thread récupère son numéro, de 0 à $N - 1$.
- `printf("Hello World …")` : chaque thread affiche son message, il y a donc **$N$ lignes « Hello »**.
- `if (tid == 0) { … }` : seul le thread 0 (le master) récupère et affiche le nombre de threads. C’est une façon manuelle d’obtenir un traitement unique (on pourrait aussi utiliser `#pragma omp master` ou `#pragma omp single`).
- Fin du bloc : barrière implicite, puis fin du programme.

**Exécution réelle (4 threads) :**

```text
Hello World from thread = 3
Hello World from thread = 0
Number of threads = 4
Hello World from thread = 1
Hello World from thread = 2
```

L’ordre des lignes est imprévisible : ici le thread 3 a parlé avant le 0. La **seule garantie** est que « Number of threads » vient **après** le « Hello » du thread 0, car c’est le même thread qui exécute les deux, dans l’ordre du code.

> [!tip] Pourquoi appeler `omp_get_num_threads()` dans la région ?
> En dehors d’une région parallèle, l’équipe ne contient que le master : la fonction renvoie **1**. Il faut donc l’appeler à l’intérieur.

## Exercice 2 — omp_workshare1.c : `schedule(dynamic)`

> [!enonce] Énoncé — Exercice 2
> Quel va être le résultat de ce programme, `omp_workshare1.c` ?
>
> ```c
> #define CHUNKSIZE 10
> #define N 100
> int main() {
>     int nthreads, tid, i, chunk;
>     float a[N], b[N], c[N];
>     for (i = 0; i < N; i++) a[i] = b[i] = i * 1.0;
>     chunk = CHUNKSIZE;
>     #pragma omp parallel shared(a,b,c,nthreads,chunk) private(i,tid)
>     {
>         tid = omp_get_thread_num();
>         if (tid == 0) {
>             nthreads = omp_get_num_threads();
>             printf("Number of threads = %d\n", nthreads);
>         }
>         printf("Thread %d starting...\n", tid);
>         #pragma omp for schedule(dynamic,chunk)
>         for (i = 0; i < N; i++) {
>             c[i] = a[i] + b[i];
>             printf("Thread %d: c[%d]= %f\n", tid, i, c[i]);
>         }
>     }
> }
> ```

**Ce que fait le programme, étape par étape.**

1. Avant la région (séquentiel) : `a[i] = b[i] = i` pour $i = 0, \dots, 99$.
2. `#pragma omp parallel shared(a, b, c, nthreads, chunk) private(i, tid)` : région parallèle ; les tableaux, `nthreads` et `chunk` sont partagés, `i` et `tid` privés.
3. Chaque thread affiche « Thread … starting… » ; le thread 0 affiche aussi le nombre de threads.
4. `#pragma omp for schedule(dynamic, chunk)` avec `chunk = 10` : les 100 itérations sont découpées en **10 paquets de 10** (0 à 9, 10 à 19, …, 90 à 99). Un thread libre prend le paquet suivant ; quand il l’a fini, il en reprend un, jusqu’à épuisement.
5. Dans la boucle : `c[i] = a[i] + b[i] = i + i = 2i`. Chaque itération écrit une case différente de `c` : **pas de conflit**.

**Le résultat.**

- Les **valeurs** sont toujours les mêmes : `c[i] = 2i`, de `c[0]= 0.000000` à `c[99]= 198.000000`.
- Mais **qui calcule quoi**, et dans quel ordre, change à chaque exécution. Dans un paquet, les 10 lignes viennent du même thread et sont dans l’ordre croissant ; les paquets de threads différents s’entrelacent.

Sur une exécution réelle, le thread 1 a fait 9 paquets sur 10 et le thread 2 un seul : la machine n’avait que 2 cœurs, et le thread 1 avait démarré le premier. C’est exactement le principe de `dynamic` : le travail va à qui est disponible.

| `schedule(static, c)` | `schedule(dynamic, c)` |
|---|---|
| répartition fixée d’avance, sans coût à l’exécution | répartition à la demande |
| idéal si toutes les itérations coûtent pareil | s’adapte aux itérations de coût variable |
| | coûte une synchronisation par paquet (« à qui le suivant ? ») |

## Exercice 3 — Fibonacci en parallèle ?

> [!enonce] Énoncé — Exercice 3
> Soit le programme suivant. Fournit-il un résultat correct ? Pourquoi ?
>
> ```c
> #include <stdint.h>
> const int size = 90;
> int main() {
>     uint64_t tab[size];
>     tab[0] = 0;
>     tab[1] = 1;
>     #pragma omp parallel for shared(tab) schedule(static,10)
>     for (int i = 2; i < size; i++)
>         tab[i] = tab[i-1] + tab[i-2];
>     for (int i = 2; i < size; i++)
>         printf("%ld ", tab[i]);
> }
> ```

**Le résultat est-il correct ? Non.** Voici la dernière valeur affichée (`tab[89]`) sur de vraies exécutions :

| exécution | `tab[89]` |
|---|---|
| 1 thread (correct) | 1 779 979 416 004 714 189 |
| 4 threads, essai 1 | 512 428 048 954 703 592 |
| 4 threads, essai 2 | 510 897 478 469 480 168 |
| 4 threads, essai 3 | 513 230 859 892 453 096 |

Le résultat est **faux, et différent à chaque exécution**.

**Pourquoi ? Une dépendance entre itérations.** L’itération $i$ **lit** `tab[i-1]` et `tab[i-2]`, qui sont **écrits** par les itérations $i - 1$ et $i - 2$. Chaque itération a besoin du résultat des précédentes : c’est une **dépendance de flot portée par la boucle**.

Avec `schedule(static, 10)` et 4 threads, les 88 itérations ($i = 2$ à 89) sont distribuées par paquets de 10, à tour de rôle :

```grid
%% Répartition schedule(static,10) des itérations i = 2..89 entre 4 threads
head: thread_0 thread_1 thread_2 thread_3
2..11 12..21 22..31 32..41
42..51 52..61 62..71 72..81
82..89 · · ·
ko: 0,1
```

Le thread 1 commence par `tab[12] = tab[11] + tab[10]`, **en même temps** que le thread 0 calcule `tab[2]`. À ce moment, `tab[10]` et `tab[11]` ne sont pas encore calculés : ils contiennent n’importe quoi (le tableau n’est pas initialisé). L’erreur se propage ensuite à toute la suite des valeurs de ce thread, puis aux suivants.

> [!warn] OpenMP ne vérifie rien
> `parallel for` **affirme** au compilateur que les itérations sont indépendantes. Si c’est faux, le programme compile et s’exécute sans erreur, mais donne un résultat faux. C’est au programmeur de vérifier l’indépendance.

> [!tip] Le critère
> Une boucle est parallélisable si **aucune itération ne lit ce qu’une autre écrit**, et si **deux itérations n’écrivent pas la même case**. La suite de Fibonacci, calculée ainsi, est intrinsèquement séquentielle : $F_i$ ne peut être calculé qu’après $F_{i-1}$. (On peut la paralléliser autrement, par exemple avec la formule matricielle, mais pas avec cette boucle.)

*Remarque.* La valeur correcte $F_{89} \approx 1{,}78 \times 10^{18}$ tient bien sur 64 bits (le maximum d’un `uint64_t` est $\approx 1{,}8 \times 10^{19}$). Comme elle est non signée, il vaudrait mieux l’afficher avec `%lu` (ou `PRIu64`) plutôt que `%ld`.

## Exercice 4 — omp_workshare2.c : les sections

> [!enonce] Énoncé — Exercice 4
> Quel est le résultat de ce programme, `omp_workshare2.c` ?
>
> ```c
> #define N 50
> int main() {
>     int i, nthreads, tid;
>     float a[N], b[N], c[N], d[N];
>     for (i = 0; i < N; i++) { a[i] = i * 1.5; b[i] = i + 22.35; c[i] = d[i] = 0.0; }
>     #pragma omp parallel shared(a,b,c,d,nthreads) private(i,tid)
>     {
>         tid = omp_get_thread_num();
>         if (tid == 0) { nthreads = omp_get_num_threads(); printf("Number of threads = %d\n", nthreads); }
>         printf("Thread %d starting...\n", tid);
>         #pragma omp sections nowait
>         {
>             #pragma omp section
>             {
>                 printf("Thread %d doing section 1\n", tid);
>                 for (i = 0; i < N; i++) { c[i] = a[i] + b[i]; printf("Thread %d: c[%d]= %f\n", tid, i, c[i]); }
>             }
>             #pragma omp section
>             {
>                 printf("Thread %d doing section 2\n", tid);
>                 for (i = 0; i < N; i++) { d[i] = a[i] * b[i]; printf("Thread %d: d[%d]= %f\n", tid, i, d[i]); }
>             }
>         }
>         printf("Thread %d done.\n", tid);
>     }
> }
> ```

**Ce que fait le programme.**

1. Avant la région : `a[i] = 1,5 i`, `b[i] = i + 22,35`, `c[i] = d[i] = 0`.
2. Région parallèle avec 4 threads ; chacun affiche « starting ».
3. `#pragma omp sections` contient **deux** `section` : la section 1 calcule `c[i] = a[i] + b[i]`, la section 2 calcule `d[i] = a[i] × b[i]`. **Chaque section est exécutée une seule fois, par un seul thread** (contrairement au bloc `parallel`, exécuté par tous).
4. Avec 4 threads et 2 sections, **2 threads au plus** travaillent ; les autres n’ont rien à faire.
5. `nowait` : pas de barrière à la fin des sections. Les threads sans section affichent directement « done », sans attendre que les calculs soient finis.

**Le résultat.** Les valeurs sont toujours les mêmes :

$$
c[i] = 1{,}5\,i + (i + 22{,}35) = 2{,}5\,i + 22{,}35, \qquad d[i] = 1{,}5\,i\,(i + 22{,}35)
$$

Par exemple `c[0]= 22.350000` et `d[1]= 1.5 × 23.35 = 35.025002`. Ce qui change, c’est l’**organisation**. Dans l’exécution réelle :

```text
Thread 1 doing section 1
...
Thread 1 doing section 2
...
Thread 2 done.
Thread 1 done.
Thread 0 done.
Thread 3 done.
```

Le thread 1 a pris **les deux** sections : il avait fini la première avant que les autres ne demandent du travail. Rien n’oblige OpenMP à donner une section à chaque thread : une section est donnée au premier thread qui la demande.

> [!tip] `for` ou `sections` ?
> `for` partage **une même boucle** entre threads : c’est le **parallélisme de données**. `sections` fait exécuter **des codes différents** en parallèle : c’est le **parallélisme de tâches** (ou fonctionnel). Le nombre de sections fixe le parallélisme maximal.

*Remarque.* On voit aussi `32.349998` au lieu de 32,35 : c’est l’arrondi des `float` (32,35 n’est pas représentable exactement en binaire), rien à voir avec le parallélisme.

## Exercice 5 — omp_reduction.c

> [!enonce] Énoncé — Exercice 5
> Et celui-ci, `omp_reduction.c` ?
>
> ```c
> int main() {
>     int i, n = 100;
>     float a[100], b[100], sum;
>     for (i = 0; i < n; i++) a[i] = b[i] = i * 1.0;
>     sum = 0.0;
>     #pragma omp parallel for reduction(+:sum)
>     for (i = 0; i < n; i++)
>         sum = sum + (a[i] * b[i]);
>     printf("Sum = %f\n", sum);
> }
> ```

**Ce que calcule le programme.** Avec `a[i] = b[i] = i`, il calcule le produit scalaire

$$
\sum_{i=0}^{99} a_i\,b_i = \sum_{i=0}^{99} i^2
$$

**Le problème que règle `reduction`.** Sans la clause, `sum` serait partagée et `sum = sum + …` serait une course critique : deux threads lisent la même valeur de `sum`, ajoutent chacun leur terme, et l’une des deux écritures écrase l’autre (un terme est perdu). Avec `reduction(+:sum)` :

1. chaque thread reçoit une **copie privée** de `sum`, initialisée à **0** (l’élément neutre de `+`) ;
2. chacun accumule **sa part** des itérations dans sa copie, sans conflit ;
3. à la fin de la boucle, OpenMP **additionne les copies** et ajoute le total à la `sum` d’origine.

**Le résultat.** On utilise la formule $\sum_{i=0}^{n} i^2 = \frac{n(n+1)(2n+1)}{6}$ avec $n = 99$ :

$$
\sum_{i=0}^{99} i^2 = \frac{99 \times 100 \times 199}{6} = \frac{1\,970\,100}{6} = 328\,350
$$

Exécution réelle : `Sum = 328350.000000`, **quel que soit le nombre de threads**.

> [!warn] Réduction et flottants
> Avec des flottants, l’addition n’est pas exactement associative : sur de grandes sommes, une réduction parallèle peut différer de quelques unités d’arrondi du résultat séquentiel, car les additions sont faites dans un autre ordre. Ici tous les nombres sont des entiers représentés exactement en `float`, donc le résultat est exact.

## Exercice 6 — omp_orphan.c : directive orpheline

> [!enonce] Énoncé — Exercice 6
> Comment vont s’organiser les threads dans le programme `omp_orphan.c` ?
>
> ```c
> #define VECLEN 100
> float a[VECLEN], b[VECLEN], sum;
>
> void dotprod() {
>     int i, tid = omp_get_thread_num();
>     #pragma omp for reduction(+:sum)
>     for (i = 0; i < VECLEN; i++) {
>         sum = sum + (a[i] * b[i]);
>         printf("  tid= %d i=%d\n", tid, i);
>     }
> }
> int main() {
>     for (int i = 0; i < VECLEN; i++) a[i] = b[i] = 1.0 * i;
>     sum = 0.0;
>     #pragma omp parallel
>     dotprod();
>     printf("Sum = %f\n", sum);
> }
> ```

**L’organisation des threads.**

- Dans `main`, `#pragma omp parallel` crée l’équipe ; **chaque thread appelle `dotprod()`**.
- Dans `dotprod`, la directive `#pragma omp for` n’est pas écrite **dans** la région parallèle, mais dans une fonction **appelée depuis** elle : c’est une **directive orpheline**. Elle s’applique dynamiquement à l’équipe qui appelle la fonction. Les 100 itérations sont donc **partagées** entre les threads, et non répétées par chacun (sinon on calculerait 4 fois la somme).
- `sum` est une variable **globale**, donc partagée : la clause `reduction(+:sum)` est indispensable.
- `tid` et `i` sont des variables **locales** de la fonction : chaque thread a les siennes, sur sa pile.

**Exécution réelle.** Sans clause `schedule`, la répartition par défaut (avec GCC) est `static` en blocs contigus : avec 4 threads, 25 itérations chacun (thread 0 : $i = 0$ à 24, thread 1 : 25 à 49, thread 2 : 50 à 74, thread 3 : 75 à 99). Les lignes « tid= … i= … » sont entrelacées. Le résultat final est le même qu’à l’exercice 5 : `Sum = 328350.000000`.

> [!tip] L’intérêt d’une directive orpheline
> On écrit une fonction parallélisée une fois pour toutes. Appelée dans une région parallèle, elle partage son travail ; appelée **en dehors**, elle s’exécute simplement en séquentiel (équipe d’un seul thread).

## Exercice 7 — omp_getEnvInfo.c

> [!enonce] Énoncé — Exercice 7
> Ce programme, `omp_getEnvInfo.c`, affiche les informations du contexte parallèle. Expliquer chaque valeur.
>
> ```c
> int main() {
>     int nthreads, tid, procs, maxt, inpar, dynamic, nested;
>     #pragma omp parallel private(nthreads, tid)
>     {
>         tid = omp_get_thread_num();
>         if (tid == 0) {                       /* seul le maître */
>             printf("Thread %d getting environment info...\n", tid);
>             procs    = omp_get_num_procs();
>             nthreads = omp_get_num_threads();
>             maxt     = omp_get_max_threads();
>             inpar    = omp_in_parallel();
>             dynamic  = omp_get_dynamic();
>             nested   = omp_get_nested();
>             printf("Number of processors = %d\n", procs);
>             printf("Number of threads = %d\n", nthreads);
>             printf("Max threads = %d\n", maxt);
>             printf("In parallel? = %d\n", inpar);
>             printf("Dynamic threads enabled? = %d\n", dynamic);
>             printf("Nested parallelism supported? = %d\n", nested);
>         }
>     }
> }
> ```

**Les fonctions d’environnement.**

| fonction | renvoie |
|---|---|
| `omp_get_num_procs()` | le nombre de processeurs (cœurs) disponibles |
| `omp_get_num_threads()` | le nombre de threads de l’équipe courante (1 hors région parallèle) |
| `omp_get_max_threads()` | le nombre de threads qu’aurait la prochaine région parallèle (`OMP_NUM_THREADS`, ou le nombre de cœurs par défaut) |
| `omp_in_parallel()` | 1 si l’on est dans une région parallèle active, 0 sinon |
| `omp_get_dynamic()` | 1 si le système peut ajuster lui-même le nombre de threads (`OMP_DYNAMIC`) |
| `omp_get_nested()` | 1 si les régions parallèles imbriquées créent de nouvelles équipes (`OMP_NESTED`) |

**Exécution réelle** (machine à 2 cœurs, `OMP_NUM_THREADS=4`) :

```text
Thread 0 getting environment info...
Number of processors = 2
Number of threads = 4
Max threads = 4
In parallel? = 1
Dynamic threads enabled? = 0
Nested parallelism supported? = 0
```

**Explication de chaque valeur.**

- `Number of processors = 2` : la machine a 2 cœurs.
- `Number of threads = 4` et `Max threads = 4` : on a demandé 4 threads avec `OMP_NUM_THREADS`. On peut demander **plus de threads que de cœurs** : les threads se partagent alors les cœurs à tour de rôle, sans gain de vitesse.
- `In parallel? = 1` : l’appel est fait à l’intérieur de la région parallèle.
- `Dynamic = 0` et `Nested = 0` : valeurs par défaut (pas d’ajustement automatique, pas de parallélisme imbriqué).

> [!warn] Des variables partagées, mais sans danger
> `procs`, `maxt`, `inpar`… ne sont pas dans le `private` : elles sont partagées. Ce n’est pas un problème ici, car seul le thread 0 les écrit et les lit. (`omp_get_nested` est d’ailleurs dépréciée depuis OpenMP 5.0, au profit de `omp_get_max_active_levels`.)

## Exercice 8 — omp_mm.c : produit de matrices

> [!enonce] Énoncé — Exercice 8
> Décrire l’organisation des threads pour le programme `omp_mm.c` (produit de matrices $A_{62 \times 15} \times B_{15 \times 7}$) :
>
> ```c
> #define NRA 62   /* lignes de A */
> #define NCA 15   /* colonnes de A */
> #define NCB 7    /* colonnes de B */
> int main() {
>     int tid, nthreads, i, j, k, chunk = 10;
>     double a[NRA][NCA], b[NCA][NCB], c[NRA][NCB];
>     #pragma omp parallel shared(a,b,c,nthreads,chunk) private(tid,i,j,k)
>     {
>         tid = omp_get_thread_num();
>         if (tid == 0) { nthreads = omp_get_num_threads(); printf("Starting with %d threads\n", nthreads); }
>         #pragma omp for schedule(static, chunk)
>         for (i = 0; i < NRA; i++) for (j = 0; j < NCA; j++) a[i][j] = i + j;
>         #pragma omp for schedule(static, chunk)
>         for (i = 0; i < NCA; i++) for (j = 0; j < NCB; j++) b[i][j] = i * j;
>         #pragma omp for schedule(static, chunk)
>         for (i = 0; i < NRA; i++) for (j = 0; j < NCB; j++) c[i][j] = 0;
>         printf("Thread %d starting matrix multiply...\n", tid);
>         #pragma omp for schedule(static, chunk)
>         for (i = 0; i < NRA; i++) {
>             printf("Thread=%d did row=%d\n", tid, i);
>             for (j = 0; j < NCB; j++)
>                 for (k = 0; k < NCA; k++)
>                     c[i][j] += a[i][k] * b[k][j];
>         }
>     }
>     /* affichage de la matrice résultat */
> }
> ```

**Ce que calcule le programme.** $C = A \times B$, avec $A$ de taille $62 \times 15$, $B$ de taille $15 \times 7$, donc $C$ de taille $62 \times 7$, et $a_{ij} = i + j$, $b_{ij} = i \times j$. Chaque case est $c_{ij} = \sum_{k=0}^{14} a_{ik}\,b_{kj}$.

**L’organisation des threads.**

- **Une seule** région parallèle contient les **quatre** boucles `omp for` (initialisation de A, de B, de C, puis multiplication) : on évite de créer et détruire l’équipe quatre fois, car la création de threads coûte cher.
- Chaque `omp for` se termine par une **barrière implicite** : la multiplication ne commence que lorsque A, B et C sont **entièrement** initialisées, même si c’est un autre thread qui a initialisé la ligne dont on a besoin. C’est indispensable : le thread qui calcule la ligne $i$ de C lit **toute** la matrice B.
- `schedule(static, 10)` sur la boucle **externe** $i$ (62 lignes) : des blocs de 10 lignes distribués à tour de rôle. Avec 4 threads :

```grid
%% schedule(static,10) sur les 62 lignes de C : blocs de 10 lignes en tourniquet
head: thread_0 thread_1 thread_2 thread_3
0–9 10–19 20–29 30–39
40–49 50–59 60–61 ·
```

C’est ce qu’on observe dans l’exécution réelle (lignes « Thread=… did row=… »).
- `j` et `k` doivent être **privés** : chaque thread parcourt ses propres boucles internes. S’ils étaient partagés, les threads se voleraient les compteurs.
- Il n’y a **aucune course critique** : chaque thread écrit des lignes différentes de C, et ne fait que lire A et B.
- L’affichage final est hors de la région parallèle : il est fait par le master seul.

**Vérification d’une case.** Ligne 0, colonne 1 : $a_{0k} = 0 + k = k$ et $b_{k1} = k \times 1 = k$, donc

$$
c_{0,1} = \sum_{k=0}^{14} k \times k = \frac{14 \times 15 \times 29}{6} = 1015
$$

C’est bien la valeur affichée (`1015.00`), identique quel que soit le nombre de threads.

> [!tip] Équilibrage
> Les 4 boucles sont parfaitement indépendantes d’une itération à l’autre : c’est le cas idéal du parallélisme de données. On partage la boucle **externe** : chaque thread a un gros morceau de travail, donc peu de frais de synchronisation. Le partage est un peu déséquilibré : les threads 0 et 1 ont 20 lignes, le 2 en a 12, le 3 en a 10. Avec `schedule(static)` sans taille de bloc, on aurait 16, 16, 15, 15 : mieux équilibré.

## Bilan du TD 1

| notion | à retenir |
|---|---|
| `parallel` | tous les threads exécutent le bloc ; barrière à la fin |
| `private` / `shared` | copie par thread (non initialisée) / une seule variable pour tous |
| `for` | partage les itérations ; `static,c` en tourniquet fixe, `dynamic,c` au premier libre |
| `sections` | codes différents en parallèle ; une section = un thread ; parallélisme ≤ nombre de sections |
| `reduction(op:x)` | copie privée initialisée à l’élément neutre, combinée à la fin |
| `nowait` | supprime la barrière implicite |
| orpheline | directive `for` dans une fonction appelée depuis une région parallèle |
| dépendance | une itération lit ce qu’une autre écrit → `parallel for` donne un résultat faux (Fibonacci) |
| affichages | ordre toujours imprévisible ; seuls les résultats calculés doivent être déterministes |

> [!exam] À retenir
> - `private` : copie non initialisée ; `reduction(op:x)` : copie initialisée à l’élément neutre puis combinée.
> - `for` partage les itérations (`static,c` en tourniquet, `dynamic,c` au premier libre) ; `sections` : un bloc par thread ; `nowait` supprime la barrière.
> - Dépendance entre itérations (Fibonacci) → résultat faux et non reproductible.
> - Directive orpheline : `omp for` dans une fonction appelée depuis une région parallèle.
