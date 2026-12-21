@@ id=amdahl ch=performance title="Amdahl et Gustafson en Python"
Avec une fraction séquentielle $f$ (la part du temps qui ne se parallélise pas) et $p$ processeurs :

- **Amdahl** (taille de problème fixe) : $S(p) = \dfrac{1}{f + \frac{1 - f}{p}}$, qui plafonne à $1/f$ ;
- **Gustafson** (le problème grossit avec $p$, temps fixe) : $S(p) = f + p(1 - f) = p - f(p - 1)$.

L'**efficacité** est $E = S / p$.

```trou-python
def amdahl(f, p):
    return 1 / (f + [[(1 - f) / p]])


def gustafson(f, p):
    return [[f + p * (1 - f) ‖ p - f * (p - 1)]]


def efficacite(S, p):
    return [[S / p]]


for p in (1, 2, 4, 8, 16, 64, 1024):
    S = amdahl(0.1, p)
    print(f"p = {p:5}  Amdahl {S:6.2f} (E = {efficacite(S, p):.2f})  Gustafson {gustafson(0.1, p):8.1f}")
print("plafond d'Amdahl pour f = 0.1 :", 1 / 0.1)
---test---
assert abs(amdahl(0.1, 4) - 1 / 0.325) < 1e-9
assert amdahl(0.0, 8) == 8 and amdahl(1.0, 8) == 1
assert abs(gustafson(0.1, 10) - 9.1) < 1e-9
assert amdahl(0.05, 10**9) < 20
```

Question à se poser : combien de processeurs faut-il pour atteindre une accélération de 8 avec $f = 0{,}05$ ?

```exec-python
def amdahl(f, p):
    return 1 / (f + (1 - f) / p)

p = 1
while amdahl(0.05, p) < 8:
    p += 1
print("il faut", p, "processeurs ; efficacité :", round(amdahl(0.05, p) / p, 2))
```

@@ id=schedule ch=openmp title="Qui exécute quelle itération ? (schedule static)"
Avec `schedule(static, c)`, OpenMP découpe les itérations en **paquets de $c$** et les distribue **à tour de rôle** : paquet 0 au thread 0, paquet 1 au thread 1, …, puis on recommence. Sans $c$ (`schedule(static)`), chaque thread reçoit **un seul bloc contigu** d'environ $n/p$ itérations.

```trou-python
def thread_static_chunk(i, c, p):
    """Thread qui exécute l'itération i avec schedule(static, c) et p threads."""
    paquet = [[i // c]]                 # numéro du paquet qui contient i
    return [[paquet % p]]               # distribution à tour de rôle


def thread_static(i, n, p):
    """schedule(static) sans taille : blocs contigus de ceil(n / p) itérations."""
    taille = [[(n + p - 1) // p]]       # arrondi supérieur de n / p
    return i // taille


n, p = 10, 3
print("static, 2 :", [thread_static_chunk(i, 2, p) for i in range(n)])
print("static    :", [thread_static(i, n, p) for i in range(n)])
---test---
assert [thread_static_chunk(i, 2, 3) for i in range(10)] == [0, 0, 1, 1, 2, 2, 0, 0, 1, 1]
assert [thread_static_chunk(i, 1, 4) for i in range(6)] == [0, 1, 2, 3, 0, 1]
assert [thread_static(i, 10, 3) for i in range(10)] == [0, 0, 0, 0, 1, 1, 1, 1, 2, 2]
```

@@ id=histogramme ch=td2 title="Histogramme parallèle sans course critique"
Problème du TD 2 : `histo[v]++` fait trois opérations (lire, ajouter, écrire). Deux threads qui tombent sur la même case perdent des incréments. Trois solutions, de la plus lente à la plus rapide : `critical`, `atomic`, et la **réduction de tableau** (chaque thread a sa copie privée, OpenMP additionne les copies à la fin).

```trou-c
#include <omp.h>
#define NB_CASES 1024

void histo_atomic(const int *donnees, long n, long *histo) {
    #pragma omp parallel for
    for (long i = 0; i < n; i++) {
        #pragma omp [[atomic]]               // incrément indivisible
        histo[donnees[i]]++;
    }
}

void histo_reduction(const int *donnees, long n, long *histo) {
    // une copie privée de histo[0..1023] par thread, sommées à la fin
    #pragma omp parallel for reduction([[+]]:[[histo[:NB_CASES] ‖ histo[:1024]]])
    for (long i = 0; i < n; i++)
        histo[donnees[i]]++;
}

void histo_local(const int *donnees, long n, long *histo) {
    #pragma omp parallel
    {
        long local[NB_CASES] = {0};          // histogramme privé au thread
        #pragma omp for [[nowait]]           // pas besoin d'attendre les autres ici
        for (long i = 0; i < n; i++)
            local[donnees[i]]++;
        for (int v = 0; v < NB_CASES; v++) {
            #pragma omp atomic
            histo[v] += [[local[v]]];        // fusion : une seule mise à jour par case et par thread
        }
    }
}
```

@@ id=pi-reduction ch=tp2 title="Calcul de π par la méthode des rectangles"
$\pi = \int_0^1 \frac{4}{1 + x^2}\,dx$. On découpe $[0, 1]$ en $n$ rectangles de largeur $h = 1/n$ et on évalue la fonction au **milieu** de chaque rectangle. La somme est une **réduction** : chaque thread accumule une somme privée, OpenMP les additionne.

```trou-c
#include <stdio.h>
#include <omp.h>

int main(void) {
    const long n = 100000000;
    const double h = 1.0 / n;
    double somme = 0.0;
    double t0 = omp_get_wtime();

    #pragma omp parallel for [[reduction(+:somme)]]
    for (long i = 0; i < n; i++) {
        double x = (i + [[0.5]]) * h;        // milieu du rectangle i (variable privée : déclarée dans la boucle)
        somme += 4.0 / (1.0 + x * x);
    }
    double pi = somme * [[h]];

    printf("pi = %.12f en %.3f s avec %d threads\n", pi, omp_get_wtime() - t0, omp_get_max_threads());
    return 0;
}
```

La même méthode en Python, pour vérifier la convergence :

```exec-python
for n in (10, 100, 1000, 100000):
    h = 1 / n
    pi = h * sum(4 / (1 + ((i + 0.5) * h) ** 2) for i in range(n))
    print(n, pi)
```

@@ id=fib-taches ch=taches title="Fibonacci avec des tâches OpenMP"
Une **tâche** est un morceau de travail mis dans une file ; n'importe quel thread de l'équipe peut la prendre. Schéma classique : un seul thread (`single`) lance la récursion, chaque appel crée deux tâches, et `taskwait` attend les deux résultats avant de les additionner. En dessous d'un seuil, on calcule en séquentiel : créer une tâche coûte plus cher que `fib(20)`.

```trou-c
long fib(int n) {
    if (n < 2) return n;
    if (n < 20) return fib(n - 1) + fib(n - 2);   // seuil : séquentiel
    long x, y;
    #pragma omp task shared([[x]])                 // x doit être partagée pour récupérer le résultat
    x = fib(n - 1);
    #pragma omp task shared(y)
    y = fib(n - 2);
    #pragma omp [[taskwait]]                       // attendre les deux tâches filles
    return x + y;
}

int main(void) {
    long r;
    #pragma omp parallel
    {
        #pragma omp [[single]]                     // un seul thread lance la récursion
        r = fib(40);
    }
    printf("%ld\n", r);
}
```

@@ id=mpi-somme ch=mpi title="Somme d'un tableau avec MPI_Scatter et MPI_Reduce"
Le processus 0 possède le tableau. `MPI_Scatter` en donne une part égale à chaque processus (lui compris), chacun somme sa part, puis `MPI_Reduce` additionne les sommes partielles **sur le processus 0**.

```trou-c
#include <mpi.h>
#include <stdio.h>
#include <stdlib.h>
#define N 1000000

int main(int argc, char **argv) {
    int rang, p;
    MPI_Init(&argc, &argv);
    MPI_Comm_rank(MPI_COMM_WORLD, &[[rang]]);
    MPI_Comm_size(MPI_COMM_WORLD, &p);

    int part = N / p;                         // on suppose N divisible par p
    double *tout = NULL;
    if (rang == [[0]]) {
        tout = malloc(N * sizeof(double));
        for (int i = 0; i < N; i++) tout[i] = 1.0;
    }
    double *morceau = malloc(part * sizeof(double));
    MPI_Scatter(tout, part, MPI_DOUBLE, morceau, [[part]], MPI_DOUBLE, 0, MPI_COMM_WORLD);

    double locale = 0.0, totale = 0.0;
    for (int i = 0; i < part; i++) locale += morceau[i];
    MPI_[[Reduce]](&locale, &totale, 1, MPI_DOUBLE, [[MPI_SUM]], 0, MPI_COMM_WORLD);

    if (rang == 0) printf("somme = %.0f\n", totale);
    free(morceau); free(tout);
    MPI_[[Finalize]]();
    return 0;
}
```
