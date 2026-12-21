## Ce que travaille ce TD

On passe d’OpenMP (des threads qui partagent la mémoire) à **MPI** (des processus séparés qui s’envoient des messages). Le TD fait lire deux programmes et répondre, pour chacun, à deux questions : **que fait-il ?** et **quelle est la structure de communication ?** Le premier programme distribue le travail à la demande (modèle maître/ouvriers, communications point à point), le second le répartit d’avance et combine les résultats avec des communications collectives.

Les deux programmes ont été compilés avec `mpicc` (Open MPI) et exécutés avec `mpirun` : les sorties montrées sont réelles.

## Les bases dont on a besoin

### OpenMP contre MPI

| | OpenMP (TD 1 à 3) | MPI |
|---|---|---|
| unité d’exécution | threads d’un même processus | **processus** séparés |
| mémoire | partagée | **distribuée** : chacun a la sienne |
| échange de données | lire ou écrire une variable commune | **envoyer et recevoir des messages** |
| machines | une seule | une ou plusieurs (cluster) |

MPI (*Message Passing Interface*) est une bibliothèque. On lance **le même programme $p$ fois** ; chaque copie (un processus) connaît son numéro, son **rang**, de 0 à $p - 1$. Le programme contient des `if (rank == …)` pour que chaque processus joue un rôle différent : c’est le modèle **SPMD** (*Single Program, Multiple Data*).

```text
mpicc -o prog prog.c          # compilation (gcc + bibliothèque MPI)
mpirun -np 5 ./prog 100 10    # lance 5 processus, de rang 0 à 4, avec les arguments 100 et 10
```

### Les fonctions de base

| fonction | rôle |
|---|---|
| `MPI_Init(&argc, &argv)` | démarre MPI (à appeler en premier) |
| `MPI_Comm_rank(comm, &rank)` | mon rang, de 0 à $p - 1$ |
| `MPI_Comm_size(comm, &p)` | nombre total de processus $p$ |
| `MPI_Finalize()` | termine MPI (à appeler à la fin, **par tous**) |
| `MPI_COMM_WORLD` | le communicateur qui contient tous les processus lancés |

### Communication point à point

```c
MPI_Send(&buf, count, type, dest, tag, comm);
MPI_Recv(&buf, count, type, source, tag, comm, &status);
```

- `buf`, `count`, `type` : l’adresse des données, combien d’éléments, de quel type (`MPI_INT`, `MPI_LONG_LONG`…).
- `dest` / `source` : le rang du destinataire / de l’émetteur attendu. `MPI_ANY_SOURCE` accepte un message de n’importe qui.
- `tag` : une étiquette entière, choisie par le programmeur, pour distinguer des types de messages. `MPI_ANY_TAG` accepte n’importe quelle étiquette.
- `status` : après réception, `status.MPI_SOURCE` et `status.MPI_TAG` disent **qui** a envoyé, et **avec quelle étiquette**.

> [!warn] Recv est bloquant
> `MPI_Recv` attend tant que le message n’est pas arrivé. Chaque `Send` doit correspondre à un `Recv` (même communicateur, source, destination et tag compatibles), sinon le programme se bloque définitivement : c’est un **interblocage** (*deadlock*).

### Communications collectives

Tous les processus du communicateur appellent **la même fonction** :

- `MPI_Bcast` (diffusion) : la racine envoie une valeur à tous ;
- `MPI_Reduce` (réduction) : on combine (somme, maximum…) une valeur venant de chaque processus, et le résultat arrive chez la racine ;
- `MPI_Allreduce` : une réduction dont le résultat arrive chez tout le monde.

## Exercice 1 — Le modèle maître/ouvriers (Master/Workers)

> [!enonce] Énoncé — Exercice 1 (modèle Master/Workers)
> On veut calculer la somme d’une liste d’entiers (par exemple 100 entiers du tableau `elements`) avec plusieurs processus simultanés. Une solution : un processus **maître** distribue les données, collecte les résultats et synchronise ; les processus **workers** calculent chacun une partie. Exemple d’application (somme de 1 à N, chaque worker sommant M nombres à la fois) :
>
> ```c
> int main(int argc, char *argv[]) {
>     int rank, nprocs;
>     MPI_Init(&argc, &argv);
>     MPI_Comm_rank(MPI_COMM_WORLD, &rank);
>     MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
>     if (argc != 3) {
>         if (rank == 0) printf("Usage : N M (somme de 1..N, M nombres par worker)\n");
>         MPI_Finalize();
>         return 1;
>     }
>     if (rank == 0) mastercode(atoi(argv[1]), atoi(argv[2]));
>     else workercode();
>     MPI_Finalize();
>     return 0;
> }
>
> void mastercode(int n, int m) {
>     int i, who, nprocs, task[2], whomax, num = 1, *counts;
>     long long answer, sum = 0;
>     int answers_to_receive = (n - 1) / m + 1, received_answers = 0;
>     MPI_Status status;
>     MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
>     whomax = nprocs - 1;                          /* envoi initial des tâches */
>     if (whomax > answers_to_receive) whomax = answers_to_receive;
>     for (who = 1; who <= whomax; who++) {
>         task[0] = num; task[1] = num + m - 1;
>         if (task[1] > n) task[1] = n;
>         MPI_Send(&task[0], 2, MPI_INT, who, 1, MPI_COMM_WORLD);
>         num += m;
>     }
>     while (received_answers < answers_to_receive) {
>         MPI_Recv(&answer, 1, MPI_LONG_LONG, MPI_ANY_SOURCE, 1, MPI_COMM_WORLD, &status);
>         who = status.MPI_SOURCE;
>         sum += answer;
>         received_answers++;
>         if (num <= n) {                           /* encore du travail : on relance ce worker */
>             task[0] = num; task[1] = num + m - 1;
>             if (task[1] > n) task[1] = n;
>             MPI_Send(&task[0], 2, MPI_INT, who, 1, MPI_COMM_WORLD);
>             num += m;
>         }
>     }
>     counts = malloc(sizeof(int) * (nprocs - 1));  /* fin : tag 2, puis statistiques (tag 7) */
>     for (who = 1; who < nprocs; who++) {
>         MPI_Send(&task[0], 1, MPI_INT, who, 2, MPI_COMM_WORLD);
>         MPI_Recv(&counts[who - 1], 1, MPI_INT, who, 7, MPI_COMM_WORLD, &status);
>     }
>     printf("The sum of the integers from 1..%d is %lld\n", n, sum);
>     for (i = 1; i < nprocs; i++) printf("%6d %8d\n", i, counts[i - 1]);
> }
>
> void workercode() {
>     int i, task[2], count = 0;
>     long long answer;
>     MPI_Status status;
>     MPI_Recv(&task[0], 2, MPI_INT, 0, MPI_ANY_TAG, MPI_COMM_WORLD, &status);
>     if (status.MPI_TAG != 2) {
>         while (1) {
>             answer = 0;
>             for (i = task[0]; i <= task[1]; i++) answer += i;
>             count++;
>             MPI_Send(&answer, 1, MPI_LONG_LONG, 0, 1, MPI_COMM_WORLD);
>             MPI_Recv(&task[0], 2, MPI_INT, 0, MPI_ANY_TAG, MPI_COMM_WORLD, &status);
>             if (status.MPI_TAG == 2) break;
>         }
>     }
>     MPI_Send(&count, 1, MPI_INT, 0, 7, MPI_COMM_WORLD);
> }
> ```
>
> (a) Commenter l’exemple : que fait-il ?
>
> (b) Quelle est la structure de communication ?

### Q1.a — Que fait le programme ?

**Le but.** Calculer $1 + 2 + \dots + N$ en découpant la somme en **paquets de $M$ nombres** : $[1, M]$, $[M + 1, 2M]$, etc. Chaque paquet est calculé par un ouvrier (*worker*), et le maître (*master*) additionne les résultats.

**`main`.**

1. Initialisation MPI : chaque processus récupère son rang et le nombre total de processus.
2. Il faut exactement deux arguments, $N$ et $M$. Sinon, **seul le rang 0** affiche l’aide (sinon le message serait affiché $p$ fois), et **tous** terminent proprement avec `MPI_Finalize`.
3. Le rang 0 devient le **maître** : il lit $N$ et $M$ et appelle `mastercode`. Tous les autres deviennent des **ouvriers** et appellent `workercode`. Les ouvriers n’ont pas besoin de $N$ et $M$ : ils recevront leur travail par message.

**`mastercode`, en quatre phases.**

1. **Compter les paquets.** Le nombre de paquets est $\lceil N/M \rceil$, écrit `(n - 1)/m + 1` en division entière (cette formule arrondit au-dessus). Pour $N = 100$, $M = 10$ : $(99)/10 + 1 = 9 + 1 = 10$ paquets. Pour $N = 1000$, $M = 7$ : $999/7 + 1 = 142 + 1 = 143$ paquets.
2. **Distribution initiale.** Le maître envoie un paquet `[num, num + M − 1]` (2 entiers, **tag 1**) à chaque ouvrier, du rang 1 au rang $p - 1$. S’il y a moins de paquets que d’ouvriers, seuls les premiers (`whomax`) en reçoivent. Le dernier paquet est **tronqué à $N$** (`if (task[1] > n) task[1] = n`). Après chaque envoi, `num` avance de $M$.
3. **Boucle principale.** Tant que toutes les réponses ne sont pas arrivées : le maître attend une réponse de **n’importe quel** ouvrier (`MPI_ANY_SOURCE`, tag 1), l’ajoute à la somme, regarde **qui** a répondu (`status.MPI_SOURCE`), et **lui** renvoie aussitôt le paquet suivant, s’il en reste (`if (num <= n)`).
4. **Terminaison.** Quand toutes les réponses sont arrivées, le maître envoie à chaque ouvrier un message **tag 2** (« c’est fini » ; le contenu n’a pas d’importance, d’où un seul entier envoyé alors que l’ouvrier en attend 2 : envoyer **moins** d’éléments que le récepteur n’en attend est permis, l’inverse non). Puis il reçoit de chacun le nombre de paquets qu’il a traités (**tag 7**) et affiche tout.

**`workercode`.**

1. L’ouvrier attend un premier message du maître (source 0), avec `MPI_ANY_TAG`, car ce peut être un travail (tag 1) ou **directement la fin** (tag 2, s’il n’y avait pas assez de paquets pour lui).
2. Tant qu’il reçoit du travail : il somme les entiers de `task[0]` à `task[1]`, incrémente son compteur, envoie le résultat au maître (tag 1), et attend le message suivant. Si le tag vaut 2, il sort de la boucle.
3. Il envoie au maître le nombre de paquets traités (tag 7) et termine.

**Exécution réelle :**

```text
$ mpirun -np 5 ./master_worker 100 10
The sum of the integers from 1..100 is 5050
The work was divided using 10 summations per worker
 WORKER calculations
     1        2
     2        4
     3        2
     4        2
```

**Vérification.** $1 + 2 + \dots + 100 = \frac{100 \times 101}{2} = 5050$ ✓, et $2 + 4 + 2 + 2 = 10$ paquets ✓. Avec les arguments `1000 7`, on obtient la somme $\frac{1000 \times 1001}{2} = 500\,500$ et des paquets répartis par exemple 34, 34, 35, 40 (total 143). La répartition **change d’une exécution à l’autre** : les ouvriers les plus rapides reçoivent plus de travail.

> [!tip] Un équilibrage de charge dynamique
> C’est l’équivalent de `schedule(dynamic)` en OpenMP : on ne décide pas à l’avance qui fait quoi, on donne du travail **à celui qui vient de finir**. Si un ouvrier tourne sur une machine lente, il fera simplement moins de paquets.

### Q1.b — La structure de communication

C’est une **étoile** (topologie centralisée) : le maître au centre, chaque ouvrier ne parle qu’au maître. Il n’y a **aucune communication entre ouvriers**.

```mermaid
%% Topologie en étoile : chaque ouvrier n'échange qu'avec le maître (rang 0)
flowchart LR
  M(("maître<br/>rang 0"))
  M --> W1["ouvrier 1"]
  W1 -.-> M
  M --> W2["ouvrier 2"]
  W2 -.-> M
  M --> W3["ouvrier 3"]
  W3 -.-> M
  M --> W4["ouvrier 4"]
  W4 -.-> M
  classDef acc fill:#dbeafe,stroke:#2563eb
  class M acc
```

Flèches pleines : du maître vers un ouvrier (travail, tag 1 ; fin, tag 2). Flèches pointillées : d’un ouvrier vers le maître (résultat, tag 1 ; compteur, tag 7).

Déroulement dans le temps, pour un ouvrier :

```mermaid
%% Échanges entre le maître et un ouvrier, dans l'ordre chronologique
sequenceDiagram
  participant M as maître (rang 0)
  participant W as ouvrier w
  M->>W: tâche [1, 10] (tag 1)
  Note right of W: calcule la somme
  W->>M: résultat (tag 1)
  M->>W: tâche suivante (tag 1)
  W->>M: résultat (tag 1)
  M->>W: fin (tag 2)
  W->>M: compteur de paquets (tag 7)
```

- Uniquement des communications **point à point** (`MPI_Send` / `MPI_Recv`).
- Les **tags servent de protocole** : 1 = travail ou résultat, 2 = fin, 7 = statistiques.
- `MPI_ANY_SOURCE` côté maître : il traite les réponses **dans l’ordre où elles arrivent**, pas dans l’ordre des rangs. C’est ce qui rend l’équilibrage dynamique possible.

> [!warn] Les limites du programme
> - Avec `mpirun -np 1`, il n’y a **aucun ouvrier** : le maître attend une réponse qui ne viendra jamais. Testé : le programme se bloque indéfiniment (interblocage). Il faut $p \ge 2$.
> - Le maître est un **goulot d’étranglement** : tout passe par lui. Si les paquets sont très petits ($M$ petit), il passe son temps à communiquer ; s’ils sont très gros, l’équilibrage est mauvais. Le choix de $M$ est un compromis.
> - Le maître ne calcule pas lui-même : sur 5 processus, 4 travaillent.

## Exercice 2 — Réduction et diffusion

> [!enonce] Énoncé — Exercice 2 (diffusion et réduction)
> Commenter l’exemple suivant : que fait-il ? Quelle est la structure de communication ?
>
> ```c
> int main(int argc, char *argv[]) {
>     int nprocs, rank, i, mysum, sum, imin, imax;
>     const int N = 60;
>     MPI_Init(&argc, &argv);
>     MPI_Comm_rank(MPI_COMM_WORLD, &rank);
>     MPI_Comm_size(MPI_COMM_WORLD, &nprocs);
>     printf("Hello, this is process %d of a total of %d\n", rank, nprocs);
>     /* somme des 60 premiers entiers, chaque processus en fait une part
>        (on suppose N divisible par nprocs) */
>     imin = (N / nprocs) * rank + 1;
>     imax = imin + N / nprocs - 1;
>     mysum = 0;
>     for (i = imin; i <= imax; i++) mysum += i;
>     MPI_Reduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD);
>     if (rank == 0) printf("process zero reports: sum is %d\n", sum);
>     MPI_Bcast(&sum, 1, MPI_INT, 0, MPI_COMM_WORLD);
>     printf("process %d reports: mysum is %d and sum is %d\n", rank, mysum, sum);
>     MPI_Allreduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, MPI_COMM_WORLD);
>     printf("process %d reports again: mysum is %d and sum is %d\n", rank, mysum, sum);
>     MPI_Finalize();
>     return 0;
> }
> ```

### Q2.a — Que fait le programme ?

Il calcule $1 + 2 + \dots + 60$ en répartissant les nombres **par blocs égaux, décidés d’avance** (répartition statique).

**Étape 1 — Chaque processus calcule sa part, sans aucune communication.** Avec $p$ processus, le processus de rang $r$ somme les entiers de

$$
i_{\min} = \frac{N}{p}\,r + 1 \qquad \text{à} \qquad i_{\max} = i_{\min} + \frac{N}{p} - 1
$$

Avec $p = 4$, chaque bloc fait $60 / 4 = 15$ nombres :

| rang | $i_{\min}$ | $i_{\max}$ | `mysum` |
|---|---|---|---|
| 0 | 1 | 15 | $\frac{15 \times 16}{2} = 120$ |
| 1 | 16 | 30 | $345$ |
| 2 | 31 | 45 | $570$ |
| 3 | 46 | 60 | $795$ |

(*Calcul d’une ligne* : la somme de 16 à 30 est (nombre de termes) × (moyenne du premier et du dernier) $= 15 \times \frac{16 + 30}{2} = 15 \times 23 = 345$.)

**Étape 2 — `MPI_Reduce`** additionne (`MPI_SUM`) les `mysum` de tous les processus et place le total dans `sum` **chez le rang 0 seulement** : $120 + 345 + 570 + 795 = 1830$. Chez les autres, `sum` n’est pas défini.

**Étape 3 — `MPI_Bcast`** envoie la valeur de `sum` du rang 0 à tous les autres. Tous les processus appellent la même fonction : pour le rang 0 (la racine) c’est un envoi, pour les autres une réception. Après cet appel, tout le monde connaît le total.

**Étape 4 — `MPI_Allreduce`** fait les deux en un seul appel (réduction + diffusion), plus efficacement. Il n’y a pas de racine à préciser, puisque le résultat arrive partout.

```c
MPI_Reduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, 0, MPI_COMM_WORLD);  // total chez le rang 0
MPI_Bcast(&sum, 1, MPI_INT, 0, MPI_COMM_WORLD);                     // le rang 0 l'envoie à tous
MPI_Allreduce(&mysum, &sum, 1, MPI_INT, MPI_SUM, MPI_COMM_WORLD);   // les deux en un appel
```

**Exécution réelle** (`mpirun -np 4`, lignes triées ; l’ordre réel des affichages entre processus est quelconque) :

```text
Hello, this is process 0 of a total of 4          (x4, un par processus)
process zero reports: sum is 1830
process 0 reports: mysum is 120 and sum is 1830
process 1 reports: mysum is 345 and sum is 1830
process 2 reports: mysum is 570 and sum is 1830
process 3 reports: mysum is 795 and sum is 1830
process 0 reports again: mysum is 120 and sum is 1830   (idem pour 1, 2, 3)
```

**Vérification.** $1 + \dots + 60 = \frac{60 \times 61}{2} = 1830$ ✓. Les autres opérations possibles de réduction sont `MPI_MAX`, `MPI_MIN`, `MPI_PROD`…

> [!warn] L’hypothèse « $N$ divisible par $p$ »
> Le code la suppose (commentaire de l’énoncé). Testé avec `-np 7` : $60 / 7 = 8$ en division entière, donc chaque processus somme 8 nombres, en tout $1..56$, et on obtient $\frac{56 \times 57}{2} = 1596$ au lieu de 1830 : les nombres 57 à 60 sont **oubliés**. Correction possible : donner le reste au dernier processus, `if (rank == nprocs - 1) imax = N;`.

> [!warn] Une collective est appelée par tous
> Si l’on écrivait `if (rank == 0) MPI_Bcast(...)`, les autres processus ne participeraient pas, et le programme se bloquerait. Et ne pas oublier `MPI_Finalize()` à la fin.

### Q2.b — La structure de communication

Uniquement des **communications collectives**, toutes dans `MPI_COMM_WORLD` :

| collective | schéma | où arrive le résultat |
|---|---|---|
| `MPI_Reduce` | **tous vers un**, avec calcul (somme) | chez la racine (rang 0) |
| `MPI_Bcast` | **un vers tous** | chez tout le monde |
| `MPI_Allreduce` | **tous vers tous** (= Reduce + Bcast) | chez tout le monde |

> [!tip] Pourquoi les collectives sont plus efficaces
> La bibliothèque MPI n’implémente pas une réduction comme $p - 1$ messages vers le rang 0 : elle utilise un **arbre** (0 et 1 combinent, 2 et 3 combinent, puis les deux résultats se combinent), ce qui fait $\log_2 p$ étapes au lieu de $p - 1$. C’est pourquoi les collectives sont plus efficaces que des boucles de `Send`/`Recv` écrites à la main, et `Allreduce` plus efficace que `Reduce` suivi de `Bcast`.

## Comparaison des deux exercices

| | Exercice 1 (maître/ouvriers) | Exercice 2 (Reduce/Bcast) |
|---|---|---|
| répartition du travail | **dynamique**, par paquets de $M$ | **statique**, blocs de $N/p$ |
| communications | point à point, en étoile | collectives |
| rôles | un maître + des ouvriers | tous identiques (SPMD pur) |
| équilibrage | s’adapte aux machines lentes | suppose des processus de même vitesse |
| coût | beaucoup de messages | quelques collectives |

> [!exam] À retenir
> - MPI : processus à mémoire distribuée, échange par messages ; même programme, rôle selon le rang.
> - `Send`/`Recv` : point à point, `Recv` bloquant ; `tag` et `status` pour savoir quoi et de qui ; `MPI_ANY_SOURCE` = recevoir du premier qui répond, base de l’équilibrage dynamique.
> - Maître/ouvriers : étoile ; tags = protocole (1 travail, 2 fin, 7 statistiques) ; maître = goulot d’étranglement ; il faut $p \ge 2$.
> - `Reduce` (tous → racine), `Bcast` (racine → tous), `Allreduce` (les deux) : appelées par **tous** les processus.
> - Découpage statique : vérifier que $N$ est divisible par $p$ (sinon 1596 au lieu de 1830 avec 7 processus).
