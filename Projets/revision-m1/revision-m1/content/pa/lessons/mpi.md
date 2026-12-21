## Le passage de messages

Un **NOW** (*Network Of Workstations*) est un ensemble de machines autonomes qui communiquent uniquement par **échange de messages** sur un réseau. Il n’y a pas de synchronisation au niveau des instructions ; ce sont les messages qui contrôlent le programme parallèle et leurs chemins qui définissent une topologie **virtuelle**.

Deux façons d’organiser les programmes :

- **MPMD** (*Multiple Program Multiple Data*) : des programmes différents sur chaque processeur ; un processus maître lance les autres (création **dynamique**) ;
- **SPMD** (*Single Program Multiple Data*) : un seul programme pour tous, chacun prend un chemin différent selon son rang ; tous démarrent en même temps (création **statique**). C’est le modèle habituel de MPI.

## Les notions de base

- **Processus** : chaque processus MPI a sa propre mémoire ; ils ne partagent rien et doivent s’envoyer des messages.
- **Communicateur** : groupe de processus qui peuvent communiquer ; par défaut `MPI_COMM_WORLD` (tous). Il définit la portée (intra- ou inter-groupe) et un **contexte** : un message envoyé dans un contexte ne peut pas être reçu dans un autre (utile pour les bibliothèques).
- **Rang** : identifiant d’un processus dans le communicateur, de 0 à taille − 1.
- **Tag** : étiquette entière pour distinguer des messages entre les mêmes processus.

> [!tip] Analogie
> MPI est un système postal : chaque processus est une maison dont l’adresse est le rang, le tag est l’objet du courrier.

```c
#include <mpi.h>
#include <stdio.h>

int main(int argc, char *argv[]) {
    int rang, taille;
    MPI_Init(&argc, &argv);                    // rejoindre la machine parallèle
    MPI_Comm_rank(MPI_COMM_WORLD, &rang);      // qui suis-je ?
    MPI_Comm_size(MPI_COMM_WORLD, &taille);    // combien sommes-nous ?
    printf("Je suis %d sur %d\n", rang, taille);   // affichage local à chaque nœud
    MPI_Finalize();                            // quitter proprement
    return 0;
}
```

```bash
mpicc -o prog prog.c
mpirun -np 4 ./prog          # en local
srun ./prog                  # sur un cluster SLURM (script avec #SBATCH --ntasks 4)
```

Un message est un **tableau d’éléments d’un type MPI** : `MPI_CHAR`, `MPI_INT`, `MPI_LONG`, `MPI_FLOAT`, `MPI_DOUBLE`, `MPI_UNSIGNED`, `MPI_BYTE`, `MPI_PACKED`… Le type doit correspondre entre l’envoi et la réception.

## Communications point à point

```c
MPI_Send(&buf, count, type, dest, tag, comm);
MPI_Recv(&buf, count, type, source, tag, comm, &status);
```

- `count` est un nombre d’**éléments** (pas d’octets) ;
- `source` peut valoir `MPI_ANY_SOURCE`, `tag` peut valoir `MPI_ANY_TAG` ;
- `status` (`MPI_Status`) renseigne `status.MPI_SOURCE`, `status.MPI_TAG`, l’erreur et la taille ; `MPI_STATUS_IGNORE` si inutile.

Garanties du lien logique entre deux processus : **pas de perte** et ordre **FIFO**. En revanche, deux messages envoyés par **des processus différents** peuvent arriver dans n’importe quel ordre : l’ordre causal n’est pas respecté (distances et disponibilité des liens différentes), d’où du **non-déterminisme**. Pour l’éviter, c’est la **réception** qui impose l’ordre de traitement : on reçoit explicitement de telle source avec tel tag.

### Bloquant, non bloquant, synchrone

- **Synchrone (rendez-vous)** : l’émetteur attend que le récepteur soit prêt ; il est sûr que le message est reçu, mais l’attente peut être longue.
- **Asynchrone** : l’émetteur envoie dès qu’il est prêt et n’attend jamais ; le récepteur attend éventuellement l’arrivée.
- **Bloquant** : `MPI_Send` retourne quand le tampon d’envoi peut être réutilisé (le message a quitté l’émetteur, ce qui ne prouve pas qu’il est reçu) ; `MPI_Recv` retourne quand le message est arrivé et copié dans le tampon.
- **Non bloquant** : `MPI_Isend` / `MPI_Irecv` lancent la communication et rendent la main immédiatement ; on termine avec `MPI_Wait` (attendre) ou `MPI_Test` (vérifier). Cela permet le **recouvrement calcul/communication**.

```c
MPI_Request req_s, req_r;
MPI_Isend(envoi, 100, MPI_INT, dest, 0, MPI_COMM_WORLD, &req_s);
MPI_Irecv(recu, 100, MPI_INT, source, 0, MPI_COMM_WORLD, &req_r);
calcul_independant();                       // pendant que les données circulent
MPI_Wait(&req_s, MPI_STATUS_IGNORE);
MPI_Wait(&req_r, MPI_STATUS_IGNORE);        // recu[] est maintenant utilisable
```

## Le deadlock

```c
// P0 et P1 exécutent le même code : DEADLOCK possible
MPI_Send(&data, 1, MPI_INT, autre, 0, MPI_COMM_WORLD);
MPI_Recv(&data, 1, MPI_INT, autre, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
```

Chacun attend que l’autre reçoive : blocage mutuel, qu’on ne peut arrêter que par `Ctrl-C`/`kill`. Il **peut ne pas se produire** pour de petits messages, si MPI les met en tampon : c’est un bug latent qui dépend de la taille des messages.

```mermaid
%% Deadlock : chacun est bloqué dans son envoi en attendant que l’autre reçoive
sequenceDiagram
  participant P0
  participant P1
  P0-)P1: MPI_Send (attend une réception…)
  P1-)P0: MPI_Send (attend une réception…)
  Note over P0,P1: aucun n’arrive jamais à son MPI_Recv : blocage
```

Solutions :

1. **alterner les rôles** : le rang pair envoie puis reçoit, le rang impair reçoit puis envoie ;
2. `MPI_Sendrecv(&envoi, ..., dest, ..., &recu, ..., source, ...)` : envoi et réception combinés ;
3. communications **non bloquantes** (`MPI_Isend`/`MPI_Irecv` puis `MPI_Wait`).

## Communications collectives

Elles impliquent **tous** les processus du communicateur, qui doivent **tous** les appeler.

| Fonction | Effet |
|---|---|
| `MPI_Barrier(comm)` | synchronisation : tout le monde attend le dernier (bloquant, réduit le parallélisme) |
| `MPI_Bcast(&buf, n, type, root, comm)` | **diffusion** : la même donnée de root vers tous (y compris lui-même) |
| `MPI_Scatter(...)` | **distribution** : root découpe un tableau en $p$ parts, la $i$-ème va au processus $i$ |
| `MPI_Gather(...)` | **rassemblement** : chacun envoie sa part, root concatène (inverse de Scatter) |
| `MPI_Reduce(&s, &r, n, type, op, root, comm)` | **réduction** : root reçoit l’opération appliquée à toutes les valeurs |
| `MPI_Allreduce(&s, &r, n, type, op, comm)` | comme Reduce, mais tous reçoivent le résultat |

```svg Les quatre collectives principales sur 4 processus : ce que contient chaque processus avant et après l’appel
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 690 170" width="690"><text x="75" y="18" text-anchor="middle" class="small t-acc">Bcast</text><text x="8" y="48" text-anchor="start" class="small">P0</text><rect x="30" y="30" width="44" height="22" rx="0" class="box"/><text x="52" y="46" text-anchor="middle" class="small mono">a</text><rect x="104" y="30" width="44" height="22" rx="0" class="ok"/><text x="126" y="46" text-anchor="middle" class="small mono">a</text><text x="8" y="76" text-anchor="start" class="small">P1</text><rect x="30" y="58" width="44" height="22" rx="0" class="box2"/><text x="52" y="74" text-anchor="middle" class="small mono"></text><rect x="104" y="58" width="44" height="22" rx="0" class="ok"/><text x="126" y="74" text-anchor="middle" class="small mono">a</text><text x="8" y="104" text-anchor="start" class="small">P2</text><rect x="30" y="86" width="44" height="22" rx="0" class="box2"/><text x="52" y="102" text-anchor="middle" class="small mono"></text><rect x="104" y="86" width="44" height="22" rx="0" class="ok"/><text x="126" y="102" text-anchor="middle" class="small mono">a</text><text x="8" y="132" text-anchor="start" class="small">P3</text><rect x="30" y="114" width="44" height="22" rx="0" class="box2"/><text x="52" y="130" text-anchor="middle" class="small mono"></text><rect x="104" y="114" width="44" height="22" rx="0" class="ok"/><text x="126" y="130" text-anchor="middle" class="small mono">a</text><text x="89" y="66" text-anchor="middle">→</text><text x="245" y="18" text-anchor="middle" class="small t-acc">Scatter</text><text x="178" y="48" text-anchor="start" class="small">P0</text><rect x="200" y="30" width="44" height="22" rx="0" class="box"/><text x="222" y="46" text-anchor="middle" class="small mono">abcd</text><rect x="274" y="30" width="44" height="22" rx="0" class="ok"/><text x="296" y="46" text-anchor="middle" class="small mono">a</text><text x="178" y="76" text-anchor="start" class="small">P1</text><rect x="200" y="58" width="44" height="22" rx="0" class="box2"/><text x="222" y="74" text-anchor="middle" class="small mono"></text><rect x="274" y="58" width="44" height="22" rx="0" class="ok"/><text x="296" y="74" text-anchor="middle" class="small mono">b</text><text x="178" y="104" text-anchor="start" class="small">P2</text><rect x="200" y="86" width="44" height="22" rx="0" class="box2"/><text x="222" y="102" text-anchor="middle" class="small mono"></text><rect x="274" y="86" width="44" height="22" rx="0" class="ok"/><text x="296" y="102" text-anchor="middle" class="small mono">c</text><text x="178" y="132" text-anchor="start" class="small">P3</text><rect x="200" y="114" width="44" height="22" rx="0" class="box2"/><text x="222" y="130" text-anchor="middle" class="small mono"></text><rect x="274" y="114" width="44" height="22" rx="0" class="ok"/><text x="296" y="130" text-anchor="middle" class="small mono">d</text><text x="259" y="66" text-anchor="middle">→</text><text x="415" y="18" text-anchor="middle" class="small t-acc">Gather</text><text x="348" y="48" text-anchor="start" class="small">P0</text><rect x="370" y="30" width="44" height="22" rx="0" class="box"/><text x="392" y="46" text-anchor="middle" class="small mono">a</text><rect x="444" y="30" width="44" height="22" rx="0" class="ok"/><text x="466" y="46" text-anchor="middle" class="small mono">abcd</text><text x="348" y="76" text-anchor="start" class="small">P1</text><rect x="370" y="58" width="44" height="22" rx="0" class="box"/><text x="392" y="74" text-anchor="middle" class="small mono">b</text><rect x="444" y="58" width="44" height="22" rx="0" class="box2"/><text x="466" y="74" text-anchor="middle" class="small mono"></text><text x="348" y="104" text-anchor="start" class="small">P2</text><rect x="370" y="86" width="44" height="22" rx="0" class="box"/><text x="392" y="102" text-anchor="middle" class="small mono">c</text><rect x="444" y="86" width="44" height="22" rx="0" class="box2"/><text x="466" y="102" text-anchor="middle" class="small mono"></text><text x="348" y="132" text-anchor="start" class="small">P3</text><rect x="370" y="114" width="44" height="22" rx="0" class="box"/><text x="392" y="130" text-anchor="middle" class="small mono">d</text><rect x="444" y="114" width="44" height="22" rx="0" class="box2"/><text x="466" y="130" text-anchor="middle" class="small mono"></text><text x="429" y="66" text-anchor="middle">→</text><text x="585" y="18" text-anchor="middle" class="small t-acc">Reduce (+)</text><text x="518" y="48" text-anchor="start" class="small">P0</text><rect x="540" y="30" width="44" height="22" rx="0" class="box"/><text x="562" y="46" text-anchor="middle" class="small mono">1</text><rect x="614" y="30" width="44" height="22" rx="0" class="ok"/><text x="636" y="46" text-anchor="middle" class="small mono">10</text><text x="518" y="76" text-anchor="start" class="small">P1</text><rect x="540" y="58" width="44" height="22" rx="0" class="box"/><text x="562" y="74" text-anchor="middle" class="small mono">2</text><rect x="614" y="58" width="44" height="22" rx="0" class="box2"/><text x="636" y="74" text-anchor="middle" class="small mono"></text><text x="518" y="104" text-anchor="start" class="small">P2</text><rect x="540" y="86" width="44" height="22" rx="0" class="box"/><text x="562" y="102" text-anchor="middle" class="small mono">3</text><rect x="614" y="86" width="44" height="22" rx="0" class="box2"/><text x="636" y="102" text-anchor="middle" class="small mono"></text><text x="518" y="132" text-anchor="start" class="small">P3</text><rect x="540" y="114" width="44" height="22" rx="0" class="box"/><text x="562" y="130" text-anchor="middle" class="small mono">4</text><rect x="614" y="114" width="44" height="22" rx="0" class="box2"/><text x="636" y="130" text-anchor="middle" class="small mono"></text><text x="599" y="66" text-anchor="middle">→</text><text x="340" y="160" text-anchor="middle" class="small">root = P0 ; à gauche de la flèche avant l’appel, à droite après</text></svg>
```

Opérations : `MPI_SUM`, `MPI_PROD`, `MPI_MAX`, `MPI_MIN`, `MPI_LAND`, `MPI_LOR`…

D’autres schémas globaux existent : la **transposition** (chaque processus fait une distribution) et le **commérage** (à la fin, tous connaissent les $n$ informations : `MPI_Allgather`).

> [!tip] Mnémotechnique
> Bcast : je crie à tout le monde. Scatter : je disperse des morceaux différents. Gather : je récolte. Reduce : je récolte et je calcule. Allreduce : tout le monde reçoit le résultat.

```c
double somme_locale = calcul_partiel(rang, taille), somme_totale;
MPI_Reduce(&somme_locale, &somme_totale, 1, MPI_DOUBLE, MPI_SUM, 0, MPI_COMM_WORLD);
if (rang == 0) printf("Somme = %f\n", somme_totale);
```

## La topologie en anneau

```c
int est   = (rang + 1) % taille;           // voisin de droite
int ouest = (rang - 1 + taille) % taille;  // + taille : évite -1 pour le rang 0
```

```svg Un anneau de 4 processus : chacun envoie à son voisin est ; le modulo referme l’anneau entre P3 et P0
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 200" width="560"><defs><marker id="ah-pa2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><path d="M178,58 L212,92" class="ln-acc" marker-end="url(#ah-pa2)"/><path d="M212,128 L178,162" class="ln-acc" marker-end="url(#ah-pa2)"/><path d="M142,162 L108,128" class="ln-acc" marker-end="url(#ah-pa2)"/><path d="M108,93 L142,58" class="ln-acc" marker-end="url(#ah-pa2)"/><circle cx="160" cy="40" r="20" class="box"/><text x="160" y="45" text-anchor="middle" class="small">P0</text><circle cx="230" cy="110" r="20" class="box"/><text x="230" y="115" text-anchor="middle" class="small">P1</text><circle cx="160" cy="180" r="20" class="box"/><text x="160" y="185" text-anchor="middle" class="small">P2</text><circle cx="90" cy="110" r="20" class="box"/><text x="90" y="115" text-anchor="middle" class="small">P3</text><text x="300" y="90" text-anchor="start" class="small mono">est = (rang + 1) % taille</text><text x="300" y="115" text-anchor="start" class="small mono">ouest = (rang − 1 + taille) % taille</text><text x="300" y="140" text-anchor="start" class="small">pour P0 : est = P1, ouest = P3</text></svg>
```

Pour 4 processus : P0 – P1 – P2 – P3 – P0. Si l’anneau est **ouvert** (une chaîne où les extrémités n’ont qu’un voisin), on met `MPI_PROC_NULL` comme voisin manquant : une communication avec `MPI_PROC_NULL` ne fait rien.

## Mesurer le temps

```c
MPI_Barrier(MPI_COMM_WORLD);      // partir tous ensemble
double t1 = MPI_Wtime();          // temps réel (horloge murale) en secondes
travail();
double t2 = MPI_Wtime();
if (rang == 0) printf("Temps = %.4f s\n", t2 - t1);
```

Ne pas utiliser `clock()`, qui mesure le temps **CPU** d’un seul processus.

## Les bibliothèques spécialisées

- **BLAS** (*Basic Linear Algebra Subroutines*) : niveau 1 vecteurs, niveau 2 matrice-vecteur, niveau 3 matrice-matrice ;
- **LAPACK** : systèmes linéaires, moindres carrés, valeurs propres, factorisations (utilise BLAS 3), pour mémoire partagée ;
- **ScaLAPACK** : LAPACK pour mémoire distribuée, avec **PBLAS** (BLAS parallèles sur matrices distribuées en blocs cycliques) et **BLACS** (communications pour l’algèbre linéaire).

> [!exam] À retenir
> - Init/Comm_rank/Comm_size/Finalize ; Send(buf, n, type, dest, tag, comm) ; Recv(…, source, tag, comm, &status).
> - FIFO entre deux processus, aucun ordre garanti entre émetteurs différents.
> - Deux Send bloquants face à face → deadlock : alterner, Sendrecv ou Isend/Irecv.
> - Anneau : `(rang+1)%taille` et `(rang-1+taille)%taille`.
> - Reduce vers root, Allreduce vers tous, Gather pour collecter des valeurs distinctes.
