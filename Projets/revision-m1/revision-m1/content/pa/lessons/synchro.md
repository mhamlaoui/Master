## La condition de course (race condition)

Quand plusieurs threads modifient la même variable partagée sans protection, le résultat dépend de l’ordre d’exécution.

```c
int compteur = 0;
#pragma omp parallel for
for (int i = 0; i < N; i++)
    compteur++;          // FAUX : lire, incrémenter, écrire n’est pas indivisible
```

```svg Une exécution possible de compteur++ par deux threads : les deux lisent la même valeur, le second écrase le résultat du premier
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 245" width="620"><text x="150" y="22" text-anchor="middle" class="small">thread 0</text><text x="450" y="22" text-anchor="middle" class="small">thread 1</text><text x="300" y="22" text-anchor="middle" class="small">compteur</text><rect x="80" y="40" width="140" height="30" rx="4" class="box2"/><text x="150" y="60" text-anchor="middle" class="small">T0 lit 5</text><rect x="275" y="40" width="50" height="30" rx="0" class="box"/><text x="300" y="60" text-anchor="middle" class="small mono">5</text><rect x="380" y="84" width="140" height="30" rx="4" class="box2"/><text x="450" y="104" text-anchor="middle" class="small">T1 lit 5</text><rect x="275" y="84" width="50" height="30" rx="0" class="box"/><text x="300" y="104" text-anchor="middle" class="small mono">5</text><rect x="80" y="128" width="140" height="30" rx="4" class="box2"/><text x="150" y="148" text-anchor="middle" class="small">T0 écrit 6</text><rect x="275" y="128" width="50" height="30" rx="0" class="box"/><text x="300" y="148" text-anchor="middle" class="small mono">6</text><rect x="380" y="172" width="140" height="30" rx="4" class="box2"/><text x="450" y="192" text-anchor="middle" class="small">T1 écrit 6</text><rect x="275" y="172" width="50" height="30" rx="0" class="ko"/><text x="300" y="192" text-anchor="middle" class="small mono">6</text><text x="300" y="232" text-anchor="middle" class="small t-ko">on attendait 7 : l’incrément de T0 est écrasé (lire-calculer-écrire n’est pas indivisible)</text></svg>
```

Deux threads lisent 5, calculent 6 et écrivent 6 : un incrément est perdu. Le résultat final est inférieur à $N$ et change d’une exécution à l’autre.

## Les directives de synchronisation

OpenMP en propose cinq : `critical`, `atomic`, `barrier`, `ordered`, `flush`. Le programmeur doit éviter les **inter-blocages** qu’elles peuvent provoquer.

### critical

```c
#pragma omp critical
compteur++;              // un seul thread à la fois dans ce bloc
```

Les threads qui arrivent attendent que la section soit libre. Elle protège **n’importe quel bloc** de code.

### atomic

```c
#pragma omp atomic
compteur++;              // opération indivisible
```

Limitée à une **opération simple** sur une variable (`x++`, `x += v`, `x = x * v`… ; variantes `atomic update` par défaut, `read`, `write`, `capture`), mais bien **plus rapide** que `critical` (de l’ordre de 5 à 10 fois), car elle utilise une instruction matérielle.

### barrier

`#pragma omp barrier` : chaque thread attend que **tous** les threads de l’équipe atteignent la barrière, puis tous repartent. Elle est implicite à la fin de `parallel`, `for`, `sections`, `single` (sauf `nowait`), mais pas de `master`.

> [!ex] TP 1, exercice 4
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
> « thread master » est affiché une fois par le thread 0. Grâce à la barrière explicite, « Thread single » est toujours affiché **après**, une seule fois, par le premier thread qui arrive (pas forcément le 0). Sans la barrière, `master` n’en ayant pas, l’ordre ne serait pas garanti.

### ordered et flush

- `ordered` (avec la clause `ordered` sur la boucle) : exécute un bloc dans l’**ordre séquentiel** des itérations.
- `flush` : garantit que tous les threads voient la **même valeur** de la variable en mémoire (cohérence de la vue mémoire).

## Les verrous (locks)

Pour une synchronisation plus fine, les fonctions `omp_fonction_lock(omp_lock_t *)` avec *fonction* = `init`, `destroy`, `set`, `unset`, `test` :

```c
omp_lock_t verrou;
omp_init_lock(&verrou);
#pragma omp parallel shared(verrou)
{
    int id = omp_get_thread_num();
    omp_set_lock(&verrou);          // bloquant : attend que le verrou soit libre
    printf("Thread %d\n", id);
    omp_unset_lock(&verrou);
}
omp_destroy_lock(&verrou);
```

- `omp_set_lock` est **bloquant** ;
- `omp_test_lock` est **non bloquant** : il prend le verrou et renvoie vrai s’il est libre, renvoie faux sinon (le thread peut faire autre chose en attendant) ;
- les versions `_nest_` (`omp_set_nest_lock`…) permettent au même thread de reprendre plusieurs fois le verrou.

## Les directives orphelines

Une directive de partage (par exemple `#pragma omp for`) peut être écrite **dans une fonction** appelée depuis une région parallèle : elle s’active à l’exécution quand la fonction est appelée en parallèle, et reste séquentielle sinon. Utile pour écrire des fonctions de bibliothèque utilisables dans les deux cas.

> [!ex] TD 1, `omp_orphan.c`
> `main` ouvre `#pragma omp parallel` et appelle `dotprod()`, qui contient `#pragma omp for reduction(+:sum)`. Les itérations du produit scalaire sont **réparties** entre les threads de l’équipe (et non dupliquées) et `sum` (globale, donc partagée) reçoit le total : $\sum_{i=0}^{99} i^2 = 328\,350$.

## Comparer les solutions pour une somme (TP 1, exercice 6)

On veut sommer les cases d’un tableau dans la boucle parallèle :

1. **variable partagée sans protection** : résultat faux et variable (condition de course) ;
2. **`private(total)`** : chaque thread a sa copie non initialisée et la copie originale n’est jamais mise à jour : en sortie, `total` vaut sa valeur d’avant la boucle ;
3. **`critical`** : correct mais **très lent**, tous les threads se sérialisent à chaque itération ;
4. **`atomic`** : correct, plus rapide que critical, mais encore une synchronisation par itération ;
5. **`reduction(+:total)`** : correct et **le plus efficace** : chaque thread accumule localement sans synchronisation, et les copies sont combinées **une seule fois** à la fin.

Un verrou autour de `total += array[i]` (exercice 7) se comporte comme `critical` : correct mais lent.

## L’histogramme (TD 2)

On compte les occurrences de valeurs sur 10 bits (0 à 1023) dans un tableau d’échantillons. Version naïve :

```c
#pragma omp parallel for
for (int i = 0; i < n; i++)
    histogramme[data[i]]++;        // FAUX : deux threads peuvent incrémenter la même case
```

Solutions, de la moins bonne à la meilleure :

- `#pragma omp atomic` sur l’incrément : correct, mais une opération atomique par échantillon et des conflits sur les cases fréquentes ;
- **histogrammes locaux** puis fusion : chaque thread remplit son propre tableau de 1024 cases sans synchronisation, puis on additionne les histogrammes locaux (une seule fois par case, protégé ou par réduction) ;
- `reduction(+:histogramme[:1024])` (réduction sur un tableau, OpenMP 4.5) : le compilateur fait exactement les histogrammes locaux et la fusion.

```c
int histogramme[1024] = {0};
#pragma omp parallel
{
    int local[1024] = {0};               // privé : déclaré dans le bloc
    #pragma omp for nowait
    for (int i = 0; i < n; i++)
        local[data[i]]++;                // aucun conflit
    for (int v = 0; v < 1024; v++) {
        #pragma omp atomic
        histogramme[v] += local[v];      // 1024 opérations par thread seulement
    }
}
```

> [!warn] Faux partage (false sharing)
> Des cases voisines d’un tableau partagé sont dans la même ligne de cache : si deux threads écrivent dans des cases différentes mais voisines, la ligne fait des allers-retours entre les cœurs et les performances s’effondrent. Les copies locales l’évitent.

> [!exam] À retenir
> - critical : n’importe quel bloc, lent ; atomic : opération simple, rapide ; reduction : la meilleure solution pour accumuler.
> - `private(total)` ne transmet rien en sortie de région.
> - Une barrière explicite est nécessaire après `master` si les autres doivent attendre.
> - Histogramme : copies locales puis fusion.
