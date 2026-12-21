## Exercice 1 — Dijkstra et OpenMP (14 pts)

> [!enonce] Exercice 1 — Parallélisation du « Shortest Path Tree » de Dijkstra
> Au départ, la distance de chaque nœud au nœud de départ est infinie, sauf pour le nœud de départ (distance nulle), et l’ensemble des nœuds sélectionnés est vide. À chaque itération, on choisit le nœud de distance minimale parmi les nœuds non encore sélectionnés et on l’ajoute aux nœuds sélectionnés ; puis on met à jour la distance de chaque voisin : le minimum entre la distance existante et la somme (distance du nœud sélectionné au départ) + (distance du nœud sélectionné au voisin, lue dans la matrice d’adjacence). Le graphe à 6 nœuds est donné par sa matrice d’adjacence (ci-dessous), avec les prototypes `int distanceMin(int distance[], int ensembleSPT[])` et `void dijkstra(int graphe[N][N], int depart)`.
>
> a. Exécuter l’algorithme à la main et donner le tableau `distance`. En combien d’étapes ? (2 pts) b. Écrire `distanceMin`. Pourquoi a-t-on besoin de `MAX_INT` ? (2 pts) c. Écrire `dijkstra` en version séquentielle. (3 pts) d. Sources de parallélisme exploitables avec OpenMP ? Type de parallélisme ? Données privées, partagées ? Risques d’accès ? Les « tasks » sont-elles intéressantes ? Décrire et coder la parallélisation. (6 pts) e. La solution est-elle à coût optimal ? (1 pt)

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

### a. Exécution à la main depuis $n_0$ (2 pts)

> [!enonce] Question a
> Exécuter l’algorithme à la main sur le graphe et donner le tableau `distance` résultat. En combien d’étapes l’algorithme arrive-t-il au résultat ?

**Le graphe.** On lit la matrice d’adjacence : `graphe[u][v]` est le poids de l’arête entre $u$ et $v$, et **0 signifie « pas d’arête »** (sauf sur la diagonale). La matrice est symétrique : le graphe n’est pas orienté.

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

**La règle à chaque étape.** (1) Parmi les nœuds **non encore sélectionnés**, on prend celui de **plus petite distance** et on le sélectionne : sa distance est désormais définitive. (2) Pour chacun de ses voisins $v$ non sélectionnés, on regarde si passer par lui raccourcit le chemin : `distance[v] = min(distance[v], distance[u] + graphe[u][v])`.

**Initialisation.** `distance = {0, ∞, ∞, ∞, ∞, ∞}` (le départ $n_0$ est à 0, les autres à l’infini) ; aucun nœud sélectionné.

**Étape 1.** Le non-sélectionné de distance minimale est $n_0$ (0) : on le sélectionne. Ses voisins sont $n_1$ (poids 40) et $n_2$ (poids 15) :

- $n_1$ : $\min(\infty, 0 + 40) = 40$ ;
- $n_2$ : $\min(\infty, 0 + 15) = 15$.

**Étape 2.** Candidats : $n_1$ (40), $n_2$ (15), les autres à ∞. Le minimum est $n_2$ (15) : on le sélectionne. Ses voisins non sélectionnés sont $n_1$ (poids 20) et $n_3$ (poids 100) :

- $n_1$ : $\min(40, 15 + 20) = 35$ (passer par $n_2$ est plus court que l’arête directe) ;
- $n_3$ : $\min(\infty, 15 + 100) = 115$.

**Étape 3.** Candidats : $n_1$ (35), $n_3$ (115), $n_4$ et $n_5$ (∞). Le minimum est $n_1$ (35). Ses voisins non sélectionnés sont $n_3$ (10), $n_4$ (25) et $n_5$ (6) :

- $n_3$ : $\min(115, 35 + 10) = 45$ ;
- $n_4$ : $\min(\infty, 35 + 25) = 60$ ;
- $n_5$ : $\min(\infty, 35 + 6) = 41$.

**Étape 4.** Candidats : $n_3$ (45), $n_4$ (60), $n_5$ (41). Le minimum est $n_5$ (41). Son seul voisin non sélectionné est $n_4$ (poids 8) : $\min(60, 41 + 8) = 49$.

**Étape 5.** Candidats : $n_3$ (45), $n_4$ (49). Le minimum est $n_3$ (45). Ses voisins ($n_1$, $n_2$) sont déjà sélectionnés : rien ne change.

Il ne reste que $n_4$ (49) : il n’a plus de concurrent, sa distance est définitive. Récapitulatif (en gras, le nœud sélectionné à chaque étape) :

| étape | nœud choisi | $n_0$ | $n_1$ | $n_2$ | $n_3$ | $n_4$ | $n_5$ |
|---|---|---|---|---|---|---|---|
| init | — | 0 | ∞ | ∞ | ∞ | ∞ | ∞ |
| 1 | $n_0$ (0) | **0** | 40 | 15 | ∞ | ∞ | ∞ |
| 2 | $n_2$ (15) | 0 | 35 | **15** | 115 | ∞ | ∞ |
| 3 | $n_1$ (35) | 0 | **35** | 15 | 45 | 60 | 41 |
| 4 | $n_5$ (41) | 0 | 35 | 15 | 45 | 49 | **41** |
| 5 | $n_3$ (45) | 0 | 35 | 15 | **45** | 49 | 41 |

**Réponse.** `distance = {0, 35, 15, 45, 49, 41}`, obtenu en **$N - 1 = 5$ étapes** : la boucle principale n’a pas besoin de traiter le dernier nœud restant ($n_4$), dont la distance ne peut plus diminuer (tous les autres nœuds sont définitifs). Par exemple, le plus court chemin vers $n_4$ est $n_0 \to n_2 \to n_1 \to n_5 \to n_4$, de longueur $15 + 20 + 6 + 8 = 49$.

### b. distanceMin (2 pts)

```c
int distanceMin(int distance[], int ensembleSPT[]) {
    int min = MAX_INT, index_min = -1;
    for (int v = 0; v < N; v++)
        if (ensembleSPT[v] == FALSE && distance[v] <= min) {
            min = distance[v];
            index_min = v;
        }
    return index_min;
}
```

**MAX_INT** représente l’**infini** : distance d’un nœud pas encore atteint, et valeur initiale du minimum (toute distance réelle est plus petite). On vérifie aussi `distance[u] != MAX_INT` avant d’additionner pour ne pas dépasser la valeur maximale.

### c. Dijkstra séquentiel (3 pts)

```c
void dijkstra(int graphe[N][N], int depart) {
    int distance[N], ensembleSPT[N];
    for (int i = 0; i < N; i++) {
        distance[i] = MAX_INT;
        ensembleSPT[i] = FALSE;
    }
    distance[depart] = 0;

    for (int etape = 0; etape < N - 1; etape++) {
        int u = distanceMin(distance, ensembleSPT);
        ensembleSPT[u] = TRUE;
        for (int v = 0; v < N; v++)
            if (!ensembleSPT[v] && graphe[u][v] && distance[u] != MAX_INT
                && distance[u] + graphe[u][v] < distance[v])
                distance[v] = distance[u] + graphe[u][v];
    }
}
```

Complexité avec la matrice d’adjacence : $O(N^2)$.

### d. Parallélisation OpenMP (6 pts)

**Sources de parallélisme.** La boucle sur les étapes est **séquentielle** : l’étape $k+1$ dépend du nœud choisi à l’étape $k$ (dépendance vraie). À l’intérieur d’une étape, deux boucles sur les $N$ nœuds sont parallélisables :

1. la **recherche du minimum** : une réduction (minimum avec son indice) ;
2. la **mise à jour des voisins** : chaque itération écrit une case `distance[v]` différente, les itérations sont indépendantes.

C’est du **parallélisme de données**.

**Statut des données.**

- **partagées** : `graphe` (lecture seule), `distance`, `ensembleSPT`, le nœud choisi `u` et le minimum global ;
- **privées** : les indices de boucle `v`, le minimum local et son indice pour chaque thread.

**Risques.** La mise à jour du minimum global par plusieurs threads est une condition de course : on la protège (critical sur le résultat local de chaque thread). Tous les threads doivent connaître `u` avant la mise à jour : barrière. La mise à jour des distances ne pose pas de conflit (cases distinctes, `distance[u]` n’est plus modifiée).

**Les tâches sont-elles intéressantes ? Non.** Les tâches servent au travail **irrégulier** (récursivité, nombre de travaux inconnu à l’avance). Ici les deux boucles sont **régulières** : on connaît leur taille ($N$ itérations) avant de commencer, et chaque itération fait un travail minuscule (une comparaison, une addition). Créer une tâche par itération coûterait bien plus cher que le travail lui-même ; `omp for` répartit ces itérations sans ce surcoût. Enfin, pour $N = 6$, aucun parallélisme n’est rentable (créer les threads coûte plus que tout l’algorithme) : il ne l’est que pour de grands graphes.

```c
void dijkstra(int graphe[N][N], int depart) {
    int distance[N], ensembleSPT[N];
    int u, min;                                    // partagés
    for (int i = 0; i < N; i++) { distance[i] = MAX_INT; ensembleSPT[i] = FALSE; }
    distance[depart] = 0;

    #pragma omp parallel shared(graphe, distance, ensembleSPT, u, min)
    for (int etape = 0; etape < N - 1; etape++) {  // chaque thread parcourt les étapes
        #pragma omp single
        { min = MAX_INT; u = -1; }                 // barrière implicite

        // 1. minimum : chaque thread cherche dans sa portion de nœuds
        int min_local = MAX_INT, u_local = -1;
        #pragma omp for nowait
        for (int v = 0; v < N; v++)
            if (!ensembleSPT[v] && distance[v] <= min_local) {
                min_local = distance[v];
                u_local = v;
            }
        #pragma omp critical
        if (u_local != -1 && (u == -1 || min_local < min)) {
            min = min_local;
            u = u_local;
        }
        #pragma omp barrier                        // u est connu de tous

        #pragma omp single
        ensembleSPT[u] = TRUE;                     // barrière implicite

        // 2. mise à jour des voisins : écritures sur des cases distinctes
        #pragma omp for
        for (int v = 0; v < N; v++)
            if (!ensembleSPT[v] && graphe[u][v] && distance[u] != MAX_INT
                && distance[u] + graphe[u][v] < distance[v])
                distance[v] = distance[u] + graphe[u][v];
    }
}
```

On crée l’équipe de threads **une seule fois** (et non à chaque étape) pour limiter le surcoût.

### e. Coût optimal ? (1 pt)

**Rappel.** Une solution parallèle est **à coût optimal** si son coût $C_p = p \times T_p$ (nombre de processeurs × temps parallèle) est du même ordre que le temps du meilleur algorithme séquentiel.

**Le séquentiel.** Avec la matrice d’adjacence, il y a $N - 1$ étapes, et chacune parcourt les $N$ nœuds deux fois (recherche du minimum, mise à jour) : $T_1 = O(N^2)$.

**Le parallèle avec $p$ threads.** À chaque étape :

- chaque thread traite $N/p$ nœuds dans chacune des deux boucles : $O(N/p)$ ;
- la combinaison des minimums locaux passe par une section critique traversée par les $p$ threads l’un après l’autre : $O(p)$, plus les barrières.

Donc, sur les $N - 1$ étapes :

$$
T_p = O\Big(N \times \big(\tfrac{N}{p} + p\big)\Big) = O\Big(\frac{N^2}{p} + N p\Big), \qquad C_p = p\,T_p = O(N^2 + N p^2)
$$

**Conclusion.** $C_p$ est du même ordre que $N^2$ **tant que $N p^2 = O(N^2)$**, c’est-à-dire $p^2 = O(N)$, soit $p \lesssim \sqrt N$. Dans ce cas la solution est à coût optimal ; au-delà, la synchronisation domine. Pour le petit graphe de l’examen ($N = 6$), ce n’est pas le cas en pratique : les frais fixes (création des threads, barrières) l’emportent.

## Exercice 2 — Anneau MPI (6 pts)

> [!enonce] Exercice 2 — Structure d’anneau sur un cluster MPI
> Chaque nœud du cluster a au plus 2 voisins (`voisin_ouest`, `voisin_est`) ; le nombre de nœuds est choisi au lancement. a. Intégrer le nœud dans l’anneau et calculer le rang de chacun de ses voisins. (1 pt) b. Envoyer la valeur entière `coefficient` à chaque voisin, d’abord à l’est, puis à l’ouest. (2 pts) c. À la réception : envoi et réception sont-ils synchronisés ? Les valeurs arrivent-elles dans un ordre prédéfini ? Le nœud sait-il de qui vient chaque valeur ? Retards possibles ? Remèdes, avec les instructions de réception. (2 pts) d. Le premier nœud récupère la valeur flottante `resultat` de chaque nœud : quelle opération MPI ? (1 pt)

### a. Intégrer le nœud et calculer ses voisins (1 pt)

```c
int rang, taille;
MPI_Init(&argc, &argv);
MPI_Comm_rank(MPI_COMM_WORLD, &rang);
MPI_Comm_size(MPI_COMM_WORLD, &taille);       // choisi au lancement : mpirun -np N

int voisin_est   = (rang + 1) % taille;
int voisin_ouest = (rang - 1 + taille) % taille;
if (taille == 1) voisin_est = voisin_ouest = MPI_PROC_NULL;   // aucun voisin
```

Pour une chaîne ouverte, on utiliserait `MPI_PROC_NULL` pour les voisins manquants des extrémités : les envois et réceptions vers `MPI_PROC_NULL` ne font rien.

### b. Envoyer `coefficient` à l’est puis à l’ouest (2 pts)

```c
MPI_Send(&coefficient, 1, MPI_INT, voisin_est,   TAG_COEF, MPI_COMM_WORLD);
MPI_Send(&coefficient, 1, MPI_INT, voisin_ouest, TAG_COEF, MPI_COMM_WORLD);
```

Tous les nœuds envoient d’abord : avec des envois **bloquants** et sans tampon côté MPI, tout le monde attendrait qu’un voisin reçoive (deadlock). Pour un entier, MPI le met en tampon et ça passe, mais la version sûre utilise `MPI_Isend` puis `MPI_Wait`.

### c. Les réceptions (2 pts)

- **Synchronisation** : non, un `MPI_Send` standard retourne quand le tampon est réutilisable, pas quand le voisin a reçu ; envoi et réception ne sont pas synchronisés.
- **Ordre** : non, les deux messages viennent de **processus différents** ; seul l’ordre FIFO entre deux mêmes processus est garanti.
- **Provenance** : oui, si on reçoit d’une source explicite, ou avec `MPI_ANY_SOURCE` en lisant `status.MPI_SOURCE`.
- **Retards** : si on reçoit d’abord de l’ouest avec un `MPI_Recv` bloquant alors que le message de l’est est déjà arrivé, on attend inutilement.

Remèdes : réceptions **non bloquantes** sur les deux voisins puis attente globale, ou `MPI_ANY_SOURCE` pour traiter dans l’ordre d’arrivée.

```c
int de_ouest, de_est;
MPI_Request req[2];
MPI_Irecv(&de_ouest, 1, MPI_INT, voisin_ouest, TAG_COEF, MPI_COMM_WORLD, &req[0]);
MPI_Irecv(&de_est,   1, MPI_INT, voisin_est,   TAG_COEF, MPI_COMM_WORLD, &req[1]);
MPI_Waitall(2, req, MPI_STATUSES_IGNORE);      // ou MPI_Waitany pour traiter au fil de l’eau
```

### d. Récupérer `resultat` de chaque nœud sur le premier nœud (1 pt)

On veut les valeurs **distinctes** de chaque nœud sur le rang 0 : c’est **`MPI_Gather`** (et non `MPI_Reduce`, qui les combinerait).

```c
float resultats[taille];                       // significatif seulement sur le rang 0
MPI_Gather(&resultat, 1, MPI_FLOAT, resultats, 1, MPI_FLOAT, 0, MPI_COMM_WORLD);
MPI_Finalize();
```

> [!exam] Points qui rapportent
> - Expliquer **pourquoi** la boucle externe de Dijkstra reste séquentielle (dépendance d’une étape à la suivante).
> - Lister clairement privé / partagé et justifier les synchronisations.
> - Justifier le refus des tâches (boucles régulières, grain trop fin).
> - Pour MPI : formule des voisins avec `+ taille`, non-déterminisme entre émetteurs différents, `MPI_Gather` pour collecter.
