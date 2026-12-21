## Le modèle fork-join

OpenMP programme les machines à **mémoire partagée** avec des **threads**. Il repose sur trois types de constructions : des **directives de compilation** (`#pragma omp ...`), des **fonctions de bibliothèque** et des **variables d’environnement**.

1. Le programme démarre avec un seul thread, le **thread maître** (numéro 0).
2. À `#pragma omp parallel`, le maître crée une équipe de threads : c’est le **fork**.
3. Tous les threads exécutent le bloc.
4. À la fin du bloc, ils se synchronisent avec le maître (**join**, barrière implicite) et s’arrêtent.
5. Le maître reprend seul l’exécution séquentielle.

```svg Le modèle fork-join : le maître crée une équipe de threads au début de la région parallèle, tous se rejoignent à la fin
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 210" width="620"><defs><marker id="ah-pa1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><path d="M20,110 L150,110" class="ln-acc" style="stroke-width:3"/><text x="85" y="98" text-anchor="middle" class="small">maître seul</text><path d="M150,110 C175,110 175,50 200,50 L420,50 C445,50 445,110 470,110" class="ln-acc" style="fill:none;stroke-width:3"/><text x="310" y="44" text-anchor="middle" class="small">thread 0</text><path d="M150,110 C175,110 175,90 200,90 L420,90 C445,90 445,110 470,110" class="ln" style="fill:none;stroke-width:2"/><text x="310" y="84" text-anchor="middle" class="small">thread 1</text><path d="M150,110 C175,110 175,130 200,130 L420,130 C445,130 445,110 470,110" class="ln" style="fill:none;stroke-width:2"/><text x="310" y="124" text-anchor="middle" class="small">thread 2</text><path d="M150,110 C175,110 175,170 200,170 L420,170 C445,170 445,110 470,110" class="ln" style="fill:none;stroke-width:2"/><text x="310" y="164" text-anchor="middle" class="small">thread 3</text><path d="M470,110 L600,110" class="ln-acc" style="stroke-width:3" marker-end="url(#ah-pa1)"/><text x="535" y="98" text-anchor="middle" class="small">maître seul</text><text x="150" y="200" text-anchor="middle" class="small t-acc">fork : #pragma omp parallel</text><text x="470" y="200" text-anchor="middle" class="small t-acc">join : barrière implicite</text></svg>
```

```c
#include <omp.h>
#include <stdio.h>

int main() {
    printf("Début séquentiel\n");                 // le maître seul
    #pragma omp parallel num_threads(4)
    {
        int tid = omp_get_thread_num();          // 0, 1, 2 ou 3
        int nthr = omp_get_num_threads();        // 4
        printf("Thread %d sur %d\n", tid, nthr);
    }                                            // join : barrière implicite
    printf("Fin séquentielle\n");
    return 0;
}
```

```bash
gcc -Wall -fopenmp -O2 -o prog source.c
export OMP_NUM_THREADS=8      # nombre de threads sans recompiler
```

> [!warn] OpenMP ne vérifie rien
> OpenMP ne garantit pas qu’un code peut s’exécuter en parallèle : c’est au programmeur de vérifier l’indépendance des itérations et de protéger les accès partagés.

## Les directives de partage du travail

Elles **ne créent pas de threads** : elles répartissent le travail entre les threads d’une région parallèle (sans elles, chaque thread exécute tout le bloc).

### for

```c
#pragma omp parallel for
for (int i = 0; i < N; i++)
    a[i] = b[i] + c[i];      // les N itérations sont réparties
```

Le compteur de boucle est automatiquement **privé**. Une barrière implicite termine la boucle (sauf `nowait`). La forme combinée `parallel for` permet au compilateur de mieux optimiser.

### sections

```c
#pragma omp parallel sections
{
    #pragma omp section
    { calcul_A(); }          // un thread
    #pragma omp section
    { calcul_B(); }          // un autre, en même temps
}                            // barrière : on attend toutes les sections
```

Avec `nowait`, les threads qui finissent tôt (ou qui n’ont pas eu de section) passent à la suite de la région parallèle sans attendre.

### single et master

| | single | master |
|---|---|---|
| Qui exécute | le **premier** thread qui arrive | uniquement le **thread 0** |
| Barrière à la fin | **oui**, implicite | **non** |
| Usage | les autres ont besoin du résultat | affichage, initialisation non critique |

## La clause schedule

| Politique | Fonctionnement | Quand l’utiliser |
|---|---|---|
| `static` | itérations découpées en blocs égaux attribués à l’avance ; avec `static, k`, blocs de $k$ distribués de façon **cyclique** | itérations de durée égale, surcoût nul |
| `dynamic, k` | le premier thread libre prend le bloc de $k$ suivant | durées variables (matrices creuses, graphes) ; surcoût de gestion |
| `guided, k` | blocs de taille décroissante (au moins $k$) | compromis |

> [!ex] Répartition statique
> 20 itérations, 5 threads, `schedule(static)` : 4 itérations consécutives par thread.
> Avec `schedule(static, 3)` : blocs `0-2` → T0, `3-5` → T1, `6-8` → T2, `9-11` → T3, `12-14` → T4, `15-17` → T0, `18-19` → T1.
> Le bloc $b$ (numéroté à partir de 0) va au thread $b \bmod p$, et l’itération $i$ est dans le bloc $\lfloor i/k \rfloor$.

```svg schedule(static, 3) avec 20 itérations et 5 threads : chaque couleur est un thread, les blocs de 3 sont distribués à tour de rôle
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 140" width="680"><rect x="20" y="30" width="32" height="34" rx="0" class="acc"/><text x="36" y="52" text-anchor="middle" class="small">0</text><rect x="52" y="30" width="32" height="34" rx="0" class="acc"/><text x="68" y="52" text-anchor="middle" class="small">1</text><rect x="84" y="30" width="32" height="34" rx="0" class="acc"/><text x="100" y="52" text-anchor="middle" class="small">2</text><rect x="116" y="30" width="32" height="34" rx="0" class="ok"/><text x="132" y="52" text-anchor="middle" class="small">3</text><rect x="148" y="30" width="32" height="34" rx="0" class="ok"/><text x="164" y="52" text-anchor="middle" class="small">4</text><rect x="180" y="30" width="32" height="34" rx="0" class="ok"/><text x="196" y="52" text-anchor="middle" class="small">5</text><rect x="212" y="30" width="32" height="34" rx="0" class="warn"/><text x="228" y="52" text-anchor="middle" class="small">6</text><rect x="244" y="30" width="32" height="34" rx="0" class="warn"/><text x="260" y="52" text-anchor="middle" class="small">7</text><rect x="276" y="30" width="32" height="34" rx="0" class="warn"/><text x="292" y="52" text-anchor="middle" class="small">8</text><rect x="308" y="30" width="32" height="34" rx="0" class="box"/><text x="324" y="52" text-anchor="middle" class="small">9</text><rect x="340" y="30" width="32" height="34" rx="0" class="box"/><text x="356" y="52" text-anchor="middle" class="small">10</text><rect x="372" y="30" width="32" height="34" rx="0" class="box"/><text x="388" y="52" text-anchor="middle" class="small">11</text><rect x="404" y="30" width="32" height="34" rx="0" class="ko"/><text x="420" y="52" text-anchor="middle" class="small">12</text><rect x="436" y="30" width="32" height="34" rx="0" class="ko"/><text x="452" y="52" text-anchor="middle" class="small">13</text><rect x="468" y="30" width="32" height="34" rx="0" class="ko"/><text x="484" y="52" text-anchor="middle" class="small">14</text><rect x="500" y="30" width="32" height="34" rx="0" class="acc"/><text x="516" y="52" text-anchor="middle" class="small">15</text><rect x="532" y="30" width="32" height="34" rx="0" class="acc"/><text x="548" y="52" text-anchor="middle" class="small">16</text><rect x="564" y="30" width="32" height="34" rx="0" class="acc"/><text x="580" y="52" text-anchor="middle" class="small">17</text><rect x="596" y="30" width="32" height="34" rx="0" class="ok"/><text x="612" y="52" text-anchor="middle" class="small">18</text><rect x="628" y="30" width="32" height="34" rx="0" class="ok"/><text x="644" y="52" text-anchor="middle" class="small">19</text><rect x="40" y="85" width="18" height="18" rx="0" class="acc"/><text x="64" y="99" text-anchor="start" class="small">thread 0</text><rect x="160" y="85" width="18" height="18" rx="0" class="ok"/><text x="184" y="99" text-anchor="start" class="small">thread 1</text><rect x="280" y="85" width="18" height="18" rx="0" class="warn"/><text x="304" y="99" text-anchor="start" class="small">thread 2</text><rect x="400" y="85" width="18" height="18" rx="0" class="box"/><text x="424" y="99" text-anchor="start" class="small">thread 3</text><rect x="520" y="85" width="18" height="18" rx="0" class="ko"/><text x="544" y="99" text-anchor="start" class="small">thread 4</text><text x="340" y="130" text-anchor="middle" class="small">bloc b = ⌊i / 3⌋ attribué au thread b mod 5 : distribution cyclique par blocs</text></svg>
```

## Le statut des variables

> [!def] Partagée ou privée
> Une variable **partagée** (`shared`) a un seul emplacement mémoire pour tous les threads. Une variable **privée** (`private`) a une copie par thread.
> **Par défaut** : les variables déclarées **avant** la région sont partagées ; celles déclarées **dans** le bloc sont privées ; le compteur d’une boucle `for` parallélisée est privé.

| Clause | Effet |
|---|---|
| `private(v)` | copie par thread **non initialisée** ; l’original n’est pas modifié |
| `firstprivate(v)` | copie privée **initialisée** avec la valeur d’avant la région |
| `lastprivate(v)` | copie privée ; la valeur de la **dernière itération** (séquentiellement) est recopiée à la sortie |
| `shared(v)` | un seul emplacement, risque de conflit d’écriture |
| `default(none)` | oblige à déclarer le statut de chaque variable (bonne pratique) |
| `reduction(op:v)` | copie privée initialisée à l’élément neutre, puis combinaison des copies avec `op` (+, *, -, &, \|, min, max…) |
| `nowait` | supprime la barrière implicite de fin de directive |
| `num_threads(n)` | demande $n$ threads |

```c
double sum = 0.0;
#pragma omp parallel for default(none) shared(a, b, n) reduction(+:sum)
for (int i = 0; i < n; i++)
    sum += a[i] * b[i];          // chaque thread accumule dans sa copie
// ici sum contient le total
```

### threadprivate, copyin, copyprivate (TP 1)

- `#pragma omp threadprivate(i)` : une variable **globale/statique** dont chaque thread garde sa propre copie, **persistante** d’une région parallèle à l’autre. La copie du maître est la variable « séquentielle ».
- `copyin(i)` sur `parallel` : initialise la copie threadprivate de chaque thread avec la valeur du **maître**.
- `copyprivate(i)` sur `single` : la valeur affectée par le thread qui exécute le `single` est **diffusée** aux copies privées des autres threads.

> [!ex] La variable partagée du TP 1
> `int i = -1;` puis dans la région parallèle `i = omp_get_thread_num(); printf(..., i);`. Comme `i` est **partagée**, chaque thread écrase la valeur des autres : un thread peut afficher le numéro d’un autre, et la valeur séquentielle finale est celle du dernier qui a écrit. Plus on ajoute de travail entre l’écriture et l’affichage (`OCCUPATION`), plus les erreurs sont visibles. Correction : rendre `i` privée (`private(i)` ou déclaration dans le bloc).

## Boucles imbriquées : collapse et nested

- `collapse(2)` fusionne deux boucles parfaitement imbriquées en un seul espace d’itérations réparti entre les threads : la meilleure approche.
- Le **parallélisme imbriqué** (*nested*) s’active avec `omp_set_nested()` ou `OMP_NESTED`. Le nombre de threads croît exponentiellement ; seules les **régions parallèles** peuvent être imbriquées (pas les directives de partage du travail seules), et `barrier` ou `critical` ne peuvent pas être imbriquées dans une directive de partage.

## Fonctions et variables d’environnement

| Fonction | Rôle |
|---|---|
| `omp_get_thread_num()` | numéro du thread courant (0 = maître) |
| `omp_get_num_threads()` | nombre de threads de l’équipe (1 hors région parallèle) |
| `omp_get_max_threads()` | nombre maximal de threads utilisables |
| `omp_get_num_procs()` | nombre de cœurs disponibles |
| `omp_set_num_threads(n)` | nombre de threads des prochaines régions sans clause `num_threads` |
| `omp_get_wtime()` | temps réel en secondes (faire `t2 - t1`) |
| `omp_in_parallel()` | vrai si appelée dans une région parallèle |
| `omp_get_dynamic()`, `omp_get_nested()` | ajustement dynamique, parallélisme imbriqué activés ? |

Variables d’environnement (noms en majuscules, valeurs insensibles à la casse) : `OMP_NUM_THREADS`, `OMP_SCHEDULE`, `OMP_DYNAMIC`, `OMP_NESTED`, `OMP_THREAD_LIMIT`.

> [!ex] TD 1, `omp_hello.c`
> `#pragma omp parallel private(nthreads, tid)` : chaque thread récupère son `tid` et affiche « Hello World from thread = … » ; seul le thread 0 (`if (tid == 0)`) récupère et affiche le nombre de threads. L’ordre des messages varie d’une exécution à l’autre.

> [!exam] À retenir
> - Les directives de partage (for, sections, single) ne créent pas de threads.
> - single : n’importe quel thread + barrière ; master : thread 0, sans barrière.
> - private = non initialisée ; firstprivate = initialisée ; lastprivate = recopie la dernière itération.
> - static pour des itérations égales, dynamic pour des durées variables.
