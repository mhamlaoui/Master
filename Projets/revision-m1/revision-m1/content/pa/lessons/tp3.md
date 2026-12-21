## Ce que travaille ce TP

On monte un petit **cluster MPI** avec les machines de la salle de TP, on teste trois programmes classiques d’échange point à point (envoi simple, ping-pong, anneau), puis on écrit une **somme le long d’un arbre**, d’abord pour 7 nœuds, puis en version générique qui s’adapte au nombre de processus.

Les programmes de l’exercice 2 sont ceux du site *mpitutorial* ; ceux écrits ici ont été compilés avec `mpicc` (Open MPI) et exécutés avec `mpirun` : les sorties montrées sont réelles.

## Mise en place du cluster

> [!enonce] Énoncé — Mise en place
> Activer la connexion SSH par bi-clé (`ssh-keygen`, puis `cp id_rsa.pub authorized_keys` dans `~/.ssh`, tester `ssh localhost` sans mot de passe) ; compiler avec `mpicc -o mon_programme mon_source.c` ; lister les machines allumées (nommées `fst-o-i-211-07.unilim.fr`, etc.) dans un fichier `composition_cluster`, une par ligne ; lancer avec `mpirun -np 5 -hostfile composition_cluster mon_programme` (ou `-host machine1,machine2`). Les hôtes éteints font échouer l’exécution ; il faut se connecter une première fois en SSH à chaque machine.

**Pourquoi SSH par clé ?** `mpirun` lance les processus sur les autres machines **par SSH**. Il ne peut pas taper de mot de passe à notre place : il faut donc que la connexion soit automatique. Le principe :

1. `ssh-keygen` crée une **bi-clé** : une clé privée (`id_rsa`, qui ne quitte jamais votre compte) et une clé publique (`id_rsa.pub`).
2. Copier la clé publique dans `~/.ssh/authorized_keys` dit à SSH : « toute personne qui prouve qu’elle possède la clé privée correspondante peut entrer sur ce compte ».
3. Comme le répertoire personnel est le même sur toutes les machines de la salle (partagé par le réseau), cette autorisation vaut pour **toutes** les machines.
4. La **première** connexion à chaque machine demande de confirmer son empreinte (`yes`) : c’est pour cela qu’il faut s’y connecter une fois à la main. Sinon `mpirun` resterait bloqué sur cette question.

**Le fichier d’hôtes.** `-np 5` fixe le nombre de **processus** ; `-hostfile` dit sur quelles machines les répartir. Les processus sont distribués sur les machines de la liste (plusieurs par machine si elle a plusieurs cœurs). Une machine éteinte de la liste fait échouer tout le lancement.

## Exercice 1 — Tester le cluster

> [!enonce] Énoncé — Exercice 1
> Entrer le programme suivant et vérifier que `MPI_Get_processor_name` affiche bien les différents noms des machines du cluster.
>
> ```c
> MPI_Init(NULL, NULL);
> int world_size;  MPI_Comm_size(MPI_COMM_WORLD, &world_size);
> int world_rank;  MPI_Comm_rank(MPI_COMM_WORLD, &world_rank);
> char processor_name[MPI_MAX_PROCESSOR_NAME];
> int name_len;
> MPI_Get_processor_name(processor_name, &name_len);
> printf("Hello world from processor %s, rank %d out of %d processors\n",
>        processor_name, world_rank, world_size);
> MPI_Finalize();
> ```

**Ce que fait le programme.** Chaque processus récupère le nombre total de processus (`world_size`), son rang (`world_rank`, de 0 à `world_size - 1`) et le **nom de la machine** sur laquelle il tourne, puis affiche une ligne. Avec `mpirun -np 4 -host fst-o-i-211-06,fst-o-i-211-07 …`, on obtient 4 lignes, dans un ordre quelconque, avec deux noms de machines différents :

```text
Hello world from processor fst-o-i-211-06, rank 0 out of 4 processors
Hello world from processor fst-o-i-211-07, rank 2 out of 4 processors
Hello world from processor fst-o-i-211-06, rank 1 out of 4 processors
Hello world from processor fst-o-i-211-07, rank 3 out of 4 processors
```

Si toutes les lignes portent le même nom, les processus ont tous été lancés sur la machine locale : le fichier d’hôtes n’a pas été pris en compte, ou une seule machine est accessible.

## Exercice 2 — Trois programmes d’échange

> [!enonce] Énoncé — Exercice 2
> Récupérer `makefile`, `send_recv.c`, `ping_pong.c` et `ring.c` (dépôt *mpitutorial*, tutoriel *mpi-send-and-receive*). a. Pour `send_recv`, combien de nœuds vont travailler ? b. Dans `ping_pong`, comment sont choisis les « partenaires » ? Le programme peut-il bloquer ? Est-il possible d’ajouter une étiquette différente par ping-pong ? c. Pour `ring`, comment est créé l’anneau ? Pourquoi doit-on modifier le comportement du nœud de rang 0 ? Pouvez-vous ajouter un « token » qui s’incrémente à chaque envoi ? Le nœud 0 peut-il connaître le nombre de nœuds par la valeur du token qu’il reçoit au final ?

### a. `send_recv` : combien de nœuds travaillent ?

Le cœur du programme :

```c
if (world_size < 2) {                       /* il faut au moins 2 processus */
    fprintf(stderr, "World size must be greater than 1\n");
    MPI_Abort(MPI_COMM_WORLD, 1);
}
int number;
if (world_rank == 0) {
    number = -1;
    MPI_Send(&number, 1, MPI_INT, 1, 0, MPI_COMM_WORLD);       /* vers le rang 1, étiquette 0 */
} else if (world_rank == 1) {
    MPI_Recv(&number, 1, MPI_INT, 0, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
    printf("Process 1 received number %d from process 0\n", number);
}
```

**Réponse : 2 nœuds**, quel que soit le nombre de processus lancés. Seul le rang 0 (qui envoie $-1$) et le rang 1 (qui le reçoit et l’affiche) font quelque chose. Les rangs 2 et plus ne passent dans aucune branche du `if` : ils démarrent, puis appellent directement `MPI_Finalize`. Avec un seul processus, le programme s’arrête avec `MPI_Abort`, car il n’y aurait personne à qui envoyer.

### b. `ping_pong` : partenaires, blocage, étiquettes

```c
if (world_size != 2) MPI_Abort(MPI_COMM_WORLD, 1);       /* exactement 2 processus */
int ping_pong_count = 0;
int partner_rank = (world_rank + 1) % 2;                   /* 0 -> 1 et 1 -> 0 */
while (ping_pong_count < PING_PONG_LIMIT) {                /* PING_PONG_LIMIT = 10 */
    if (world_rank == ping_pong_count % 2) {               /* c'est à moi d'envoyer */
        ping_pong_count++;
        MPI_Send(&ping_pong_count, 1, MPI_INT, partner_rank, 0, MPI_COMM_WORLD);
    } else {                                               /* sinon j'attends la balle */
        MPI_Recv(&ping_pong_count, 1, MPI_INT, partner_rank, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
    }
}
```

**Le choix du partenaire.** Le programme exige **exactement 2** processus. Le partenaire est `(rang + 1) % 2` : pour le rang 0, $(0 + 1) \bmod 2 = 1$ ; pour le rang 1, $(1 + 1) \bmod 2 = 0$. Chacun joue avec l’autre.

**Le déroulement.** Le compteur sert de « balle » et dit à qui c’est le tour : quand il est pair, c’est le rang 0 qui envoie, quand il est impair, c’est le rang 1. Tour 1 : compteur 0 (pair), le rang 0 l’incrémente à 1 et l’envoie ; le rang 1 le reçoit. Tour 2 : compteur 1 (impair), le rang 1 l’incrémente à 2 et le renvoie. Et ainsi de suite jusqu’à 10.

**Peut-il bloquer ? Non**, avec 2 processus. À chaque tour, **exactement un** processus envoie et l’autre reçoit : chaque `Recv` a un `Send` correspondant, et les deux processus sont toujours d’accord sur qui doit envoyer, puisqu’ils ont la même valeur du compteur (celui qui reçoit récupère la valeur de l’autre). Les deux sortent de la boucle quand le compteur atteint 10. (Avec un autre nombre de processus, le programme ne bloque pas non plus : il s’arrête avec `MPI_Abort`.)

**Généraliser à plusieurs paires, avec une étiquette par échange.** On peut former des paires (0, 1), (2, 3), (4, 5)… avec `partenaire = rang ^ 1` (le « ou exclusif » avec 1 inverse le bit de poids faible : $2 \to 3$, $3 \to 2$). Il faut alors un nombre **pair** de processus, sinon le dernier n’a pas de partenaire et attendrait indéfiniment. Pour l’étiquette, on prend le **numéro de l’échange** : l’émetteur envoie avec l’étiquette `compteur` (après incrémentation), le récepteur attend l’étiquette `compteur + 1`. Les deux sont cohérents, et un message d’un échange ne peut pas être confondu avec celui d’un autre.

```c
/* Ping-pong par paires (0,1), (2,3)... ; étiquette = numéro de l'échange */
if (taille % 2 != 0) {                                 /* sinon le dernier n'a pas de partenaire */
    if (rang == 0) fprintf(stderr, "Il faut un nombre pair de processus\n");
    MPI_Abort(MPI_COMM_WORLD, 1);
}
int partenaire = rang ^ 1;                             /* 0<->1, 2<->3, ... */
int moi = rang % 2;                                    /* 0 = celui qui commence */
int compteur = 0;
while (compteur < LIMITE) {
    if (moi == compteur % 2) {
        compteur++;
        MPI_Send(&compteur, 1, MPI_INT, partenaire, compteur, MPI_COMM_WORLD);      /* étiquette = n° */
    } else {
        MPI_Recv(&compteur, 1, MPI_INT, partenaire, compteur + 1, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
    }
}
```

Exécution avec 4 processus : les deux paires font leurs 10 échanges en parallèle, chacune de leur côté.

### c. `ring` : l’anneau et le jeton

```c
int token;
if (world_rank != 0) {                                     /* tous sauf 0 : RECEVOIR d'abord */
    MPI_Recv(&token, 1, MPI_INT, world_rank - 1, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
} else {
    token = -1;                                            /* le rang 0 crée le jeton */
}
MPI_Send(&token, 1, MPI_INT, (world_rank + 1) % world_size, 0, MPI_COMM_WORLD);   /* puis ENVOYER */
if (world_rank == 0) {                                     /* le rang 0 reçoit en dernier */
    MPI_Recv(&token, 1, MPI_INT, world_size - 1, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
}
```

**Comment l’anneau est créé.** Il n’y a aucune structure particulière : l’anneau est défini par le **calcul des voisins**. Chaque processus reçoit de son prédécesseur (`rang - 1`) et envoie à son successeur `(rang + 1) % taille`. Le modulo referme l’anneau : le dernier processus (rang `taille - 1`) envoie au rang $(\text{taille} - 1 + 1) \bmod \text{taille} = 0$. Le jeton fait donc $0 \to 1 \to 2 \to \dots \to \text{taille} - 1 \to 0$.

**Pourquoi le rang 0 est traité à part.** `MPI_Recv` est **bloquant**. Si tous les processus commençaient par recevoir, chacun attendrait un message de son prédécesseur, qui lui-même attend… personne n’enverrait jamais rien : **interblocage**. Il faut qu’un processus commence par **envoyer** : c’est le rang 0, qui crée le jeton, l’envoie, et ne reçoit qu’à la fin (le jeton revenu de `taille - 1`).

**Un jeton qui s’incrémente.** On ajoute `jeton++` juste avant chaque envoi, et le rang 0 part de 0. Il envoie 1 au rang 1, qui envoie 2 au rang 2… le dernier rang (`taille - 1`) envoie `taille` au rang 0.

```c
int suivant   = (rang + 1) % taille;            /* voisin à qui j'envoie */
int precedent = (rang - 1 + taille) % taille;   /* voisin dont je reçois (+ taille : jamais négatif) */
if (rang != 0)
    MPI_Recv(&jeton, 1, MPI_INT, precedent, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
else
    jeton = 0;                                  /* le rang 0 crée le jeton */
jeton++;                                        /* chaque envoi incrémente le jeton */
MPI_Send(&jeton, 1, MPI_INT, suivant, 0, MPI_COMM_WORLD);
if (rang == 0) {
    MPI_Recv(&jeton, 1, MPI_INT, precedent, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
    printf("rang 0 : jeton final %d, donc %d noeuds dans l'anneau\n", jeton, jeton);
}
```

Exécution réelle avec 4 processus :

```text
rang 1 : reçu le jeton 1 de 0
rang 2 : reçu le jeton 2 de 1
rang 3 : reçu le jeton 3 de 2
rang 0 : jeton final 4, donc 4 noeuds dans l'anneau
```

**Le rang 0 peut-il connaître le nombre de nœuds ? Oui.** Le jeton a été incrémenté **une fois par envoi**, et il y a exactement un envoi par nœud (chacun envoie une fois à son successeur) : la valeur finale reçue par le rang 0 est le nombre de nœuds de l’anneau. (Si le rang 0 n’incrémente pas, ou si l’on part de $-1$ comme dans le programme d’origine, il faut corriger de 1.) Bien sûr, `MPI_Comm_size` donne déjà cette information ; l’intérêt est de montrer qu’un message peut **accumuler** une information le long de l’anneau.

## Exercice 3 — Somme le long d’un arbre

> [!enonce] Énoncé — Exercice 3
> Écrire un programme réalisant la somme d’entiers en utilisant une structure d’arbre : le nœud 1 est la racine ; ses enfants sont 2 et 3 ; les enfants de 2 sont 4 et 5, ceux de 3 sont 6 et 7. a. Comment chaque nœud va-t-il connaître le rang de son parent ? b. Les nœuds 4, 5, 6 et 7 envoient chacun un entier à leur parent respectif (2 et 3), qui en fait la somme avant de l’envoyer au nœud 1. Écrire un programme MPI réalisant ce travail, en utilisant le rang du nœud feuille comme valeur à transmettre. c. Rendre le code le plus générique possible : définir le rôle de chaque nœud (feuille, intermédiaire, racine) ; permettre la « scalabilité » (s’adapter automatiquement à la taille de l’arbre). Écrire la version scalable.

```mermaid
%% L'arbre de l'énoncé : les feuilles 4 à 7 envoient leur valeur au parent, qui additionne et transmet
flowchart TD
  N1(("1<br/>racine")) --- N2(("2"))
  N1 --- N3(("3"))
  N2 --- N4(("4"))
  N2 --- N5(("5"))
  N3 --- N6(("6"))
  N3 --- N7(("7"))
  classDef acc fill:#dbeafe,stroke:#2563eb
  class N1 acc
```

### a. Le rang du parent

Les nœuds sont numérotés **comme un tas** (numérotation « en largeur » à partir de 1) : les enfants du nœud $k$ sont $2k$ et $2k + 1$. On le vérifie sur le dessin : les enfants de 1 sont 2 et 3, ceux de 2 sont 4 et 5, ceux de 3 sont 6 et 7. Réciproquement, le **parent** du nœud $k$ est $\lfloor k / 2 \rfloor$ (division entière) : $4/2 = 5/2 = 2$, $6/2 = 7/2 = 3$, $2/2 = 3/2 = 1$.

Les rangs MPI commencent à 0, les nœuds du dessin à 1 : on pose **nœud = rang + 1**. Chaque processus calcule donc lui-même son parent et ses enfants à partir de son rang, **sans aucune communication**.

| rang MPI | nœud | rôle | parent (nœud) | enfants (nœuds) |
|---|---|---|---|---|
| 0 | 1 | racine | — | 2, 3 |
| 1 | 2 | intermédiaire | 1 | 4, 5 |
| 2 | 3 | intermédiaire | 1 | 6, 7 |
| 3 à 6 | 4 à 7 | feuilles | 2 ou 3 | — |

### b. et c. Le programme, directement en version générique

**Le rôle de chaque nœud** se déduit de l’existence de ses enfants, pour $N$ processus (donc nœuds 1 à $N$) :

- **feuille** si son premier enfant n’existe pas ($2k > N$) : elle envoie sa valeur (son numéro) à son parent ;
- **intermédiaire** si elle a au moins un enfant et n’est pas la racine : elle reçoit de ses enfants, additionne, envoie le total à son parent ;
- **racine** (nœud 1) : elle reçoit de ses enfants, additionne et affiche.

Un nœud peut n’avoir qu’**un** enfant (par exemple avec 10 nœuds, le nœud 5 n’a que l’enfant 10) : on teste séparément l’existence de chaque enfant. C’est ce qui rend le programme **scalable** : rien n’est écrit en dur, tout dépend de `taille`.

```c
/* TP 3, exercice 3 : somme d'entiers le long d'un arbre binaire, version « scalable »
   Nœud = rang MPI + 1 (racine = 1) ; parent de k : k / 2 ; enfants : 2k et 2k + 1. */
#include <mpi.h>
#include <stdio.h>

int main(int argc, char **argv) {
    MPI_Init(&argc, &argv);
    int rang, taille;
    MPI_Comm_rank(MPI_COMM_WORLD, &rang);
    MPI_Comm_size(MPI_COMM_WORLD, &taille);

    int noeud  = rang + 1;                    /* numéro dans l'arbre, de 1 à taille */
    int gauche = 2 * noeud, droite = 2 * noeud + 1;
    int a_gauche = gauche <= taille;          /* l'enfant existe-t-il ? */
    int a_droite = droite <= taille;

    int somme;
    if (!a_gauche) {
        somme = noeud;                        /* FEUILLE : sa valeur est son numéro */
    } else {
        somme = 0;                            /* INTERMÉDIAIRE ou RACINE : additionne ses enfants */
        int recu;
        MPI_Recv(&recu, 1, MPI_INT, gauche - 1, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);  /* rang = nœud - 1 */
        somme += recu;
        if (a_droite) {
            MPI_Recv(&recu, 1, MPI_INT, droite - 1, 0, MPI_COMM_WORLD, MPI_STATUS_IGNORE);
            somme += recu;
        }
    }

    if (noeud != 1) {                         /* tout le monde sauf la racine envoie au parent */
        int parent = noeud / 2;
        MPI_Send(&somme, 1, MPI_INT, parent - 1, 0, MPI_COMM_WORLD);
    } else {
        printf("racine : somme des feuilles = %d\n", somme);
    }
    MPI_Finalize();
    return 0;
}
```

**Vérification** (exécutions réelles) :

| `-np` | feuilles | somme attendue | affiché |
|---|---|---|---|
| 7 | 4, 5, 6, 7 | $4 + 5 + 6 + 7 = 22$ | 22 |
| 15 | 8 à 15 | $8 + 9 + \dots + 15 = 92$ | 92 |
| 10 | 6, 7, 8, 9, 10 | $6 + 7 + 8 + 9 + 10 = 40$ | 40 |

*Comment trouver les feuilles pour 10 nœuds* : le nœud $k$ est une feuille si $2k > 10$, donc $k \ge 6$. Le nœud 5 a un seul enfant (10), les nœuds 1 à 4 en ont deux.

**Pourquoi l’arbre est intéressant.** La racine ne reçoit que **2 messages**, au lieu de $N - 1$ si toutes les feuilles lui écrivaient directement. Les additions se font **en parallèle** à chaque niveau : avec $N$ nœuds, l’arbre a une hauteur d’environ $\log_2 N$, donc la somme se termine en $\log_2 N$ étapes de communication au lieu de $N - 1$. C’est exactement ce que fait `MPI_Reduce` en interne (TD 4).

*Variante* : si l’on veut que **chaque** nœud apporte sa valeur (et pas seulement les feuilles), on initialise `somme = noeud` pour tout le monde au lieu de `somme = 0` pour les nœuds internes ; la racine obtient alors $1 + 2 + \dots + N$.

> [!exam] À retenir
> - `mpirun` lance les processus par SSH : connexion par clé obligatoire, premier contact manuel avec chaque machine.
> - `send_recv` : 2 processus travaillent, quel que soit `-np`.
> - Ping-pong : partenaire `(rang + 1) % 2`, la parité du compteur dit qui envoie ; pas de blocage ; généralisation `rang ^ 1`, étiquette = numéro d’échange.
> - Anneau : voisins `(rang ± 1) % taille` ; le rang 0 envoie d’abord sinon interblocage ; un jeton incrémenté à chaque envoi revient avec la valeur `taille`.
> - Arbre en tas : parent $k/2$, enfants $2k$ et $2k+1$, nœud = rang + 1 ; rôle déduit de l’existence des enfants ; $\log_2 N$ étapes.
