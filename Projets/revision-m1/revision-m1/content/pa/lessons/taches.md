## Pourquoi des tâches

`parallel for` suppose qu’on connaît le nombre d’itérations. Pour une **récursion** (arbres, tri rapide), une **liste chaînée** ou une structure irrégulière, on crée plutôt des **tâches** à la volée.

> [!def] Tâche OpenMP
> `#pragma omp task` crée une unité de travail placée dans un **pool de tâches**. Tous les threads de l’équipe (y compris celui qui l’a créée) prennent des tâches dans le pool jusqu’à le vider.

```mermaid
%% Le pool de tâches : un thread crée, tous exécutent
flowchart TB
  S[thread single :<br/>parcourt la liste] -->|task| P[(pool de tâches)]
  P --> T0[thread 0]
  P --> T1[thread 1]
  P --> T2[thread 2]
  P --> T3[thread 3]
  classDef acc fill:#fffff6,stroke:#00000e
  class P acc
```

Schéma type : une région parallèle crée l’équipe, **un seul thread** (`single`) crée les tâches, tous les exécutent.

```c
void traiter_liste(noeud_t *tete) {
    #pragma omp parallel
    #pragma omp single                       // un seul thread parcourt la liste
    {
        for (noeud_t *n = tete; n != NULL; n = n->suivant) {
            #pragma omp task firstprivate(n) // une tâche par nœud
            traiter(n);
        }
        #pragma omp taskwait                 // attendre la fin des tâches
    }
}
```

`firstprivate(n)` est indispensable : la tâche doit garder la valeur de `n` au moment de sa **création**, pas celle qu’aura la variable quand elle s’exécutera.

## Synchroniser les tâches

- `#pragma omp taskwait` : attend la fin des tâches **enfants directes** de la tâche courante (pas des petits-enfants) ;
- `#pragma omp taskgroup { ... }` : attend la fin de **toutes** les tâches créées dans le bloc, descendantes comprises ;
- `#pragma omp taskloop` : découpe une boucle en tâches (taille réglable par `grainsize` ou `num_tasks`), avec une **barrière implicite** à la fin. Il résout le problème de la granularité trop fine d’une tâche par itération.

> [!ex] Ordre d’affichage
> Dans un `single`, une tâche affiche « Hello », une autre « world! », puis le thread affiche « Bye ». Sans `taskwait`, « Bye » peut sortir **avant** les deux autres ; avec `taskwait` avant le `printf("Bye")`, il sort toujours en dernier. Si « Hello » est une tâche petite-fille, elle peut encore s’afficher après un `taskwait` : seul `taskgroup` attend les descendants.

## Contrôler la granularité : la clause if

```c
#define SEUIL 100
#pragma omp task if (taille > SEUIL)
traiter(bloc);       // si taille <= SEUIL, exécuté immédiatement par le thread courant
```

### Le contre-exemple de Fibonacci

```c
long fib(int n) {
    long x, y;
    if (n < 2) return n;
    #pragma omp task shared(x) if (n > 30)
    x = fib(n - 1);
    #pragma omp task shared(y) if (n > 30)
    y = fib(n - 2);
    #pragma omp taskwait              // sans lui, x + y est calculé trop tôt : résultat FAUX
    return x + y;
}
// appel : #pragma omp parallel puis #pragma omp master (ou single) printf("%ld", fib(N));
```

- Sans seuil, on crée un nombre exponentiel de tâches minuscules : le surcoût de création dépasse le gain et le programme est **plus lent** qu’en séquentiel.
- Sans `taskwait`, on additionne `x` et `y` avant qu’ils soient calculés : **valeur fausse**.
- `shared(x)` est nécessaire : par défaut, une variable locale est `firstprivate` dans une tâche et le résultat serait perdu.
- Plus le seuil est élevé (`n > 35`, `n > 40`), moins on crée de tâches et plus le temps diminue, jusqu’à un équilibre.

## Les dépendances : depend

```c
int A, B, C;
#pragma omp task depend(out: A)              // T1 produit A
calcul_A(&A);
#pragma omp task depend(in: A) depend(out: B) // T2 attend T1
calcul_B(A, &B);
#pragma omp task depend(in: A) depend(out: C) // T3 attend T1, en parallèle de T2
calcul_C(A, &C);
#pragma omp task depend(in: B, C)            // T4 attend T2 et T3
final(B, C);
```

`in` : la tâche lit ; `out` : elle écrit ; `inout` : les deux. On décrit ainsi directement le **graphe de précédence**.

## Réduction sur des tâches

```c
int result = 0;
#pragma omp parallel
#pragma omp single
#pragma omp taskgroup task_reduction(+: result)
{
    #pragma omp task in_reduction(+: result)
    result += calcul(1);
    #pragma omp task in_reduction(+: result)
    result += calcul(2);
}
```

## Le SIMD

> [!def] SIMD
> *Single Instruction Multiple Data* : des registres **vectoriels** larges contiennent plusieurs valeurs, et une seule instruction les traite toutes.

| Jeu d’instructions | Registres | Flottants 32 bits traités ensemble |
|---|---|---|
| SSE | 128 bits | 4 |
| AVX / AVX2 | 256 bits | 8 |
| AVX-512 | 512 bits | 16 |

Trois façons de vectoriser :

- les **intrinsèques** (`#include <immintrin.h>`, `_mm256_add_ps`…) compilés avec `-mavx2` ;
- la **directive** `#pragma omp simd` qui demande au compilateur de vectoriser la boucle, avec `aligned(a, b, c : 32)` si les tableaux sont alignés et `nontemporal(a)` (OpenMP 5) pour éviter de polluer le cache ;
- la combinaison des deux niveaux : `parallel for` pour répartir les blocs entre cœurs, `simd` à l’intérieur de chaque bloc.

```c
#pragma omp parallel for
for (int i = 0; i < N; i += 8) {
    #pragma omp simd aligned(a, b, c : 32)
    for (int j = 0; j < 8; j++)
        a[i + j] = b[i + j] * s + c[i + j];   // 8 opérations par instruction
}
```

```bash
gcc -fopenmp -O3 -mavx2 -o prog prog.c
objdump -d prog | cut -f 3 | grep '^v' | head   # vérifier les instructions vectorielles (vaddps…)
```

> [!exam] À retenir
> - Tâches : `parallel` + `single` pour créer, tout le monde exécute.
> - `taskwait` = enfants directs ; `taskgroup` = tous les descendants ; `taskloop` = barrière implicite.
> - `if(seuil)` évite les tâches trop petites (Fibonacci sans seuil : plus lent que le séquentiel).
> - SSE 4, AVX 8, AVX-512 16 flottants.
