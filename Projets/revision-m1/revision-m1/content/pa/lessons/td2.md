## Le problème

> [!enonce] Énoncé du TD 2
> On a un tableau d’échantillons sur 10 bits (valeurs entre 0 et 1023). On veut en réaliser l’**histogramme**, c’est-à-dire compter le nombre de fois où chaque valeur apparaît : on parcourt le tableau et, pour chaque valeur rencontrée, on augmente le nombre d’occurrences associé.
>
> Programme Python créant les données :
>
> ```python
> import random, struct, sys
> nom_fichier = 'data.bin'
> nombre_données = 1024
> taille_échantillon = 2**10
> try:
>     f = open(nom_fichier, 'wb')
> except Exception as e:
>     print(e.args)
>     sys.exit(1)
> for i in range(0, nombre_données):
>     f.write(struct.pack('i', random.randint(0, taille_échantillon - 1)))
> f.close()
> ```
>
> Programme Python calculant l’histogramme :
>
> ```python
> import random, struct, sys
> nom_fichier = 'data.bin'
> nombre_données = 1024
> taille_échantillon = 2**10
> try:
>     f = open(nom_fichier, 'rb')
> except Exception as e:
>     print(e.args)
>     sys.exit(1)
> tableau_données = [0] * nombre_données
> rang = 0
> while 1:
>     entier = f.read(4)
>     if not entier:
>         break
>     valeur = struct.unpack('i', entier)[0]
>     tableau_données[rang] = valeur
>     rang += 1
> f.close()
> histogramme = [0] * taille_échantillon
> for v in tableau_données:
>     histogramme[v] += 1
> print(histogramme[:30])
> ```
>
> **Écrire un programme OpenMP optimisé réalisant ce travail.**

## Ce qu’on cherche, et le plan

On veut un programme C + OpenMP qui calcule le même histogramme que le script Python, **juste** (même résultat que la version séquentielle) et **plus rapide** que la version séquentielle. On procède en trois étapes : comprendre les scripts Python, écrire la version séquentielle en C, puis essayer plusieurs parallélisations, de la plus naïve (fausse) à la plus efficace, en mesurant chacune.

## Les bases dont on a besoin

### L’histogramme

On a un tableau `donnees` de $n$ valeurs comprises entre 0 et 1023. On veut un tableau `histo` de 1024 cases tel que `histo[v]` = nombre de fois où la valeur $v$ apparaît. L’algorithme séquentiel est une simple boucle : on lit chaque valeur, et on augmente de 1 la case correspondante.

```c
for (long i = 0; i < n; i++)
    histo[donnees[i]]++;   // on incrémente la case de la valeur lue
```

*Exemple.* Avec `donnees = {3, 0, 3, 5}`, on obtient `histo[0] = 1`, `histo[3] = 2`, `histo[5] = 1`, et 0 partout ailleurs. La somme des cases vaut toujours $n$ (ici 4) : c’est un test de vérification simple.

### Pourquoi c’est difficile à paralléliser

En apparence, les itérations sont indépendantes : l’itération $i$ ne lit que `donnees[i]`. On aurait envie d’écrire simplement `#pragma omp parallel for`. Mais **deux itérations différentes peuvent lire la même valeur**, et donc incrémenter **la même case** de `histo`. Or `histo[v]++` n’est pas une opération unique pour le processeur, c’en sont trois : **lire** la case en mémoire, **ajouter** 1 dans un registre, **écrire** le résultat. Si deux threads font ces trois étapes en même temps sur la même case :

| temps | thread A | thread B |
|---|---|---|
| 1 | lit `histo[4]` → 7 | |
| 2 | | lit `histo[4]` → 7 |
| 3 | calcule 7 + 1, écrit 8 | |
| 4 | | calcule 7 + 1, écrit 8 |

Il y a eu deux incrémentations, mais la case passe de 7 à 8 : **un comptage est perdu**. C’est une **course critique** (*race condition*) : le résultat dépend de l’ordre dans lequel les threads s’entrelacent, et change d’une exécution à l’autre.

### Les outils OpenMP pour s’en protéger

- `#pragma omp critical` : un seul thread à la fois exécute le bloc qui suit. C’est général (n’importe quel code), mais très lent, car c’est un verrou.
- `#pragma omp atomic` : rend une mise à jour simple (`x++`, `x += e`) **indivisible**, grâce à une instruction spéciale du processeur. C’est plus rapide que `critical`, mais chaque opération reste plus lente qu’une incrémentation normale, et les cœurs se disputent les cases.
- **Privatiser** : chaque thread travaille sur **sa propre copie**, et on fusionne les copies à la fin. C’est le principe de la clause `reduction`, qui fonctionne aussi sur les tableaux depuis OpenMP 4.5 : `reduction(+:histo[:1024])`.

> [!tip] La règle d’or de l’optimisation parallèle
> **Synchroniser le moins souvent possible.** Une synchronisation par élément (atomic à chaque incrémentation) coûte très cher ; une synchronisation par thread (une fusion finale) ne coûte presque rien.

### Mesurer le temps

`omp_get_wtime()` renvoie l’heure en secondes (un `double`) : on mesure `fin - debut` autour de la partie calcul. L’**accélération** (*speedup*) est

$$
S = \frac{T_{\text{séquentiel}}}{T_{\text{parallèle}}}
$$

Avec $p$ cœurs, on espère au mieux $S = p$. Si $S < 1$, la version parallèle est plus lente que la séquentielle.

## Étape 1 — Comprendre les scripts Python

**Le générateur** tire 1024 entiers au hasard dans $[0, 1023]$ et les écrit en binaire avec `struct.pack('i', v)`. Le format `'i'` écrit chaque valeur sur **4 octets**, exactement comme un `int` C (little-endian sur x86). Le fichier `data.bin` fait donc $1024 \times 4 = 4096$ octets.

**Le calcul** relit le fichier 4 octets par 4 octets (`f.read(4)`), décode chaque groupe en entier (`struct.unpack`), range les valeurs dans `tableau_données`, puis compte avec `histogramme[v] += 1`.

**Conséquence pour le C.** Comme le fichier contient des `int` bruts, le programme C peut le lire **d’un seul coup** avec `fread`, sans aucune conversion. On calcule d’abord la taille du fichier pour savoir combien d’entiers il contient :

```c
/* Lit tout le fichier d'entiers 32 bits ; renvoie le tableau et sa taille dans *n */
int *lire_donnees(const char *nom, long *n)
{
    FILE *f = fopen(nom, "rb");
    if (f == NULL) { perror(nom); exit(1); }
    fseek(f, 0, SEEK_END);              // on se place à la fin du fichier...
    *n = ftell(f) / sizeof(int);        // ... sa position = la taille en octets ; / 4 = nombre d'entiers
    rewind(f);                          // retour au début
    int *donnees = malloc(*n * sizeof(int));
    if (fread(donnees, sizeof(int), *n, f) != (size_t)*n) { perror("fread"); exit(1); }
    fclose(f);
    return donnees;
}
```

## Étape 2 — Le programme et sa mesure

Le programme principal lit les données, met `histo` à zéro, chronomètre **seulement le calcul**, puis vérifie que la somme de l’histogramme vaut $n$ et affiche les 30 premières cases (pour comparer avec le script Python).

```c
#include <omp.h>
#include <stdio.h>
#include <stdlib.h>

#define TAILLE_ECHANTILLON 1024          /* 2^10 valeurs possibles */

int main(int argc, char *argv[])
{
    const char *nom = (argc > 1) ? argv[1] : "data.bin";
    long n;
    int *donnees = lire_donnees(nom, &n);
    long histo[TAILLE_ECHANTILLON] = {0};

    double debut = omp_get_wtime();
    /* ... une des versions ci-dessous ... */
    double duree = omp_get_wtime() - debut;

    long total = 0;                      // vérification : la somme doit valoir n
    for (int v = 0; v < TAILLE_ECHANTILLON; v++) total += histo[v];
    printf("%ld echantillons, total histo = %ld, temps = %.4f s\n", n, total, duree);
    free(donnees);
    return 0;
}
```

Compilation et exécution :

```text
gcc -O2 -fopenmp -Wall -o histo_omp histo_omp.c
python3 generer.py            # crée data.bin
export OMP_NUM_THREADS=2      # nombre de threads
./histo_omp data.bin
```

Sur `data.bin` (1024 valeurs), toutes les versions affichent les mêmes 30 premières cases que le script Python, **même la version fausse** : avec si peu de données, les conflits sont rares. Pour voir les différences de justesse et de vitesse, on a mesuré sur un gros fichier de **50 millions d’échantillons** (200 Mo), avec 2 cœurs.

## Étape 3 — Les versions, une par une

### Méthode 0 — Séquentiel (la référence)

La boucle simple du début. Temps : **0,056 s**. C’est le temps à battre.

### Méthode 1 — `parallel for` naïf : faux

```c
#pragma omp parallel for
for (long i = 0; i < n; i++)
    histo[donnees[i]]++;          // plusieurs threads peuvent écrire la même case
```

`parallel for` découpe les itérations entre les threads, mais `histo` est **partagé** : c’est exactement la course critique décrite plus haut. Trois exécutions sur 50 millions d’échantillons :

| exécution | total compté | comptages perdus |
|---|---|---|
| 1 | 48 978 676 | 1 021 324 |
| 2 | 47 907 373 | 2 092 627 |
| 3 | 48 341 369 | 1 658 631 |

La somme devrait valoir exactement 50 000 000. Il manque 2 à 4 % des comptages, et **jamais le même nombre** : c’est la signature d’une course critique. En plus, cette version est **6 fois plus lente** que le séquentiel (0,34 s) : les deux cœurs écrivent dans les mêmes lignes de cache et passent leur temps à se les échanger.

### Méthode 2 — `atomic` à chaque incrémentation : juste mais lent

```c
#pragma omp parallel for
for (long i = 0; i < n; i++) {
    #pragma omp atomic
    histo[donnees[i]]++;          // incrémentation indivisible
}
```

Le résultat est juste (50 000 000), mais il faut **0,63 s**, soit **11 fois plus** que le séquentiel. Chaque incrémentation devient une opération atomique (instruction `lock add` sur x86), qui verrouille la ligne de cache : on fait **50 millions de synchronisations**.

> [!warn] « J’ai mis atomic, c’est correct, donc c’est bon »
> Non : l’énoncé demande un programme **optimisé**. Un programme parallèle plus lent que le séquentiel n’a aucun intérêt.

### Méthode 3 — Histogrammes locaux : la bonne solution

```c
#pragma omp parallel
{
    long local[1024] = {0};             // déclaré DANS la région : un histogramme privé par thread

    #pragma omp for nowait
    for (long i = 0; i < n; i++)
        local[donnees[i]]++;            // aucun conflit : personne d'autre n'écrit ici

    for (int v = 0; v < 1024; v++) {    // fusion dans l'histogramme commun
        #pragma omp atomic
        histo[v] += local[v];
    }
}
```

Pourquoi c’est efficace, ligne par ligne :

- `local` est **déclaré à l’intérieur** de la région parallèle : chaque thread en a sa propre copie, sur sa pile. Pendant la boucle, aucun thread ne touche les données d’un autre : **zéro synchronisation**.
- `omp for` partage les $n$ itérations : chaque thread traite environ $n/p$ échantillons (25 millions chacun avec 2 threads).
- `nowait` supprime la barrière de fin de boucle : un thread qui a fini sa part passe directement à la fusion, sans attendre les autres.
- La fusion coûte 1024 additions atomiques **par thread, une seule fois** : $2 \times 1024 = 2048$ synchronisations au lieu de 50 millions, ce qui est négligeable.

Résultat juste, et temps : 0,064 s avec 1 thread, **0,027 s** avec 2 threads. Accélération :

$$
S = \frac{0{,}064}{0{,}027} \approx 2{,}3
$$

(même un peu mieux que 2, grâce aux effets de cache : chaque cœur travaille dans son propre cache). C’est le dépouillement d’un vote à plusieurs : chacun compte sa pile de bulletins sur sa propre feuille, puis on additionne les feuilles à la fin. On ne se met pas à quatre autour d’un seul tableau.

### Méthode 4 — Réduction de tableau (OpenMP ≥ 4.5)

```c
#pragma omp parallel for reduction(+:histo[:1024])
for (long i = 0; i < n; i++)
    histo[donnees[i]]++;
```

C’est **exactement la méthode 3, écrite par OpenMP** à notre place : une copie privée de `histo` par thread, initialisée à 0 (l’élément neutre de `+`), puis la somme de toutes les copies à la fin. `histo[:1024]` désigne la section du tableau de l’indice 0 à 1023 (syntaxe « array section »). Temps : **0,030 s** avec 2 threads (0,067 s avec 1).

## Bilan des mesures

| méthode | juste ? | temps (2 threads) | par rapport au séquentiel |
|---|---|---|---|
| 0. séquentiel | oui | 0,056 s | référence |
| 1. `parallel for` naïf | **non** | 0,34 s | 6 × plus lent |
| 2. `atomic` par élément | oui | 0,63 s | 11 × plus lent |
| 3. histogrammes locaux | oui | **0,027 s** | 2 × plus rapide |
| 4. `reduction` de tableau | oui | 0,030 s | 1,9 × plus rapide |

La réponse attendue au TD est la méthode 3 (ou la 4, si le compilateur supporte OpenMP 4.5).

## Pour aller plus loin

- **Faux partage** (*false sharing*). Si l’on avait rangé les histogrammes locaux dans un tableau partagé `local[nthreads][1024]` d’`int` serrés, la fin de l’histogramme d’un thread et le début de celui du suivant seraient dans la **même ligne de cache** (64 octets), et les cœurs se la disputeraient. Ici chaque histogramme fait 8 Ko et est sur la pile de son thread : le problème est négligeable.
- **Taille des données.** Avec seulement 1024 échantillons (le fichier de l’énoncé), créer les threads (quelques microsecondes) coûte plus que le calcul : la version séquentielle est la plus rapide. Le parallélisme ne vaut le coup que sur de gros volumes.
- **Lecture du fichier.** Sur un vrai gros fichier, la lecture disque prend plus de temps que le calcul. On mesure donc le temps de calcul seul (après `fread`), comme dans le programme.

> [!exam] À retenir
> - `histo[v]++` sur un tableau partagé = course critique (lire, ajouter, écrire), qui perd des comptages.
> - `atomic` : juste, mais une synchronisation par élément, donc plus lent que le séquentiel.
> - Privatisation (un histogramme par thread, fusion finale) ou `reduction(+:t[:N])` : juste et rapide ($p$ fusions au lieu de $n$ synchronisations).
> - Vérifier que la somme de l’histogramme vaut $n$ ; mesurer avec `omp_get_wtime()` sur un gros volume ; accélération $S = T_1/T_p$.
