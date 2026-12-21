### Mesures de performance

| Mesure | Formule |
|---|---|
| Accélération | $S(p) = T_1 / T_p$ (idéale : $p$) |
| Efficacité | $E(p) = S(p) / p$ (idéale : 1) |
| Amdahl ($f$ séquentiel, taille fixe) | $S(p) = \dfrac{1}{f + (1 - f)/p} \le \dfrac{1}{f}$ |
| Gustafson (taille croissante) | $S(p) = f + p(1 - f)$ |
| Coût | $c(n) = t(n) \times p(n)$ ; **optimal** si $p \times T_p = O(T_{\text{séq}})$ |

Somme de $n$ nombres sur un arbre : $t = O(\log n)$, coût $O(n \log n)$, pas optimal ; $m$ sommes en pipeline : $t = \log_2 n + m - 1$, coût optimal pour $m \gg \log n$.

### Analyse du parallélisme

**Bernstein** ($L$ = lues, $M$ = modifiées) : $S_1 \parallel S_2$ ssi $M_1 \cap L_2 = \emptyset$ (sinon RAW, dépendance vraie), $L_1 \cap M_2 = \emptyset$ (WAR, anti-dépendance), $M_1 \cap M_2 = \emptyset$ (WAW, sortie). WAR et WAW se suppriment en renommant ; RAW non.

PRAM : EREW ⊂ CREW ⊂ CRCW (lectures / écritures exclusives ou concurrentes). Réseaux : anneau (diamètre $p/2$), grille $\sqrt p \times \sqrt p$ (diamètre $2(\sqrt p - 1)$), hypercube de dimension $d$ ($2^d$ nœuds, diamètre $d$).

### OpenMP

```c
#pragma omp parallel for reduction(+:s) schedule(static, 4) private(tmp) shared(a)
#pragma omp critical      // un thread à la fois, n'importe quel bloc (verrou, lent)
#pragma omp atomic        // une mise à jour simple indivisible (x++, x += e)
#pragma omp single        // un seul thread ; barrière implicite à la fin (sauf nowait)
#pragma omp master        // le thread 0 seulement, sans barrière
#pragma omp barrier
#pragma omp for nowait    // pas de barrière en sortie de boucle
#pragma omp task shared(x) / #pragma omp taskwait
#pragma omp simd
```

| Clause | Effet |
|---|---|
| `private(x)` | copie **non initialisée** par thread |
| `firstprivate(x)` | copie initialisée avec la valeur d'avant |
| `lastprivate(x)` | la valeur de la dernière itération est recopiée |
| `shared(x)` | une seule variable pour tous (défaut hors boucle) |
| `reduction(op:x)` | copie privée initialisée au neutre, combinée à la fin |
| `schedule(static, c)` | paquets de $c$ distribués à tour de rôle, fixés d'avance |
| `schedule(dynamic, c)` | paquets distribués à la demande (charge irrégulière) |
| `schedule(guided)` | paquets de taille décroissante |

L'indice d'une boucle `parallel for` est privé ; une variable déclarée dans la boucle aussi. Fonctions : `omp_get_thread_num()`, `omp_get_num_threads()`, `omp_get_wtime()`, `OMP_NUM_THREADS`.

### MPI

```c
MPI_Init(&argc, &argv);  MPI_Comm_rank(MPI_COMM_WORLD, &rang);  MPI_Comm_size(MPI_COMM_WORLD, &p);
MPI_Send(&buf, n, MPI_INT, dest, tag, MPI_COMM_WORLD);
MPI_Recv(&buf, n, MPI_INT, src, tag, MPI_COMM_WORLD, &status);   // MPI_ANY_SOURCE, MPI_ANY_TAG
MPI_Bcast(&buf, n, type, root, comm);           // root -> tous
MPI_Scatter(tout, part, type, morceau, part, type, root, comm);
MPI_Gather(morceau, part, type, tout, part, type, root, comm);
MPI_Reduce(&loc, &tot, 1, MPI_DOUBLE, MPI_SUM, root, comm);   // Allreduce : tous reçoivent
MPI_Barrier(comm);  double t = MPI_Wtime();  MPI_Finalize();
```

Interblocage : deux `MPI_Send` synchrones face à face ; solutions : ordonner (pair envoie d'abord), `MPI_Sendrecv`, ou `MPI_Isend` / `MPI_Irecv` + `MPI_Wait`. Lancement : `mpirun -np 4 ./prog` (`--hostfile` sur un cluster).
