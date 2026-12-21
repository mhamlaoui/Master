## Ce que travaille ce TD

Ce TD introduit la directive **`task`** d’OpenMP, faite pour le travail **irrégulier** (récursivité, parcours d’arbres, nombre de travaux inconnu à l’avance), puis revient sur la question centrale du parallélisme de boucle : **a-t-on le droit de paralléliser cette boucle ?**

Pour les trois premiers exercices, il faut savoir prévoir **combien de lignes** s’affichent : l’ordre et les numéros de threads changent d’une exécution à l’autre, mais le nombre de lignes est toujours le même. Tous les programmes ont été compilés et exécutés (`gcc -fopenmp`, `OMP_NUM_THREADS=4`) : les sorties montrées sont réelles.

## Les bases dont on a besoin

### Rappel : la région parallèle

`#pragma omp parallel` crée une équipe de $N$ threads, et **chacun exécute tout le bloc**. Un code qui n’est pas partagé (pas de `for`, pas de `sections`, pas de `task`) est donc exécuté **$N$ fois**.

### La directive `task`

`#pragma omp task` **n’exécute pas** le bloc qui suit : elle **crée une tâche**, c’est-à-dire « un morceau de travail à faire, avec ses données », et la dépose dans une réserve commune à l’équipe. N’importe quel thread de l’équipe pourra l’exécuter, plus tard, quand il sera libre.

- Le thread qui rencontre la directive **continue immédiatement** après le bloc : il n’attend pas que la tâche soit faite.
- Les threads libres (par exemple en attente à une barrière) **piochent** des tâches dans la réserve.
- `#pragma omp taskwait` : le thread attend que **toutes les tâches filles qu’il a créées** soient finies (pas les petites-filles, ni les tâches des autres threads).
- À la fin d’une région parallèle (barrière implicite), **toutes** les tâches sont terminées.

Une tâche, c’est un post-it « à faire » collé au tableau : celui qui l’écrit n’est pas forcément celui qui le fera.

### Les variables dans une tâche

Par défaut, une variable privée (ou locale) de la région englobante devient **`firstprivate`** dans la tâche : la tâche emporte **une copie de sa valeur au moment de sa création**. C’est indispensable : la tâche sera exécutée plus tard, quand la variable (par exemple un compteur de boucle `i`) aura changé.

### Le schéma classique

On veut en général qu’**un seul thread crée** les tâches, et que **tous les exécutent** :

```c
#pragma omp parallel          // l'équipe de threads
#pragma omp single            // un seul thread exécute ce bloc : il crée les tâches...
{
    for (int i = 0; i < 10; i++) {
        #pragma omp task      // ... que tout le monde exécute
        travail(i);
    }
}                             // fin de single : barrière, où les autres threads exécutent les tâches
```

## Exercice 1 — Avec et sans `task`

> [!enonce] Énoncé — Exercice 1
> Comparer les deux programmes suivants. Combien de threads vont être utilisés et quel va être leur travail ?
>
> ```c
> /* Programme 1 */
> main() {
>     int i;
>     #pragma omp parallel private(i)
>     {
>         for (i = 0; i < 10; i++) {
>             printf("Task %d: %i\n", omp_get_thread_num(), i);
>         }
>     }
> }
>
> /* Programme 2 */
> main() {
>     int i;
>     #pragma omp parallel private(i)
>     {
>         for (i = 0; i < 10; i++)
>             #pragma omp task
>             {
>                 printf("Task %d: %i\n", omp_get_thread_num(), i);
>             }
>     }
> }
> ```

**Combien de threads ?** Dans les deux programmes, `#pragma omp parallel` est écrit sans précision : le nombre de threads est `OMP_NUM_THREADS`, ou à défaut le nombre de cœurs. Notons-le $N$ (ici $N = 4$).

**Programme 1 (sans `task`) : chaque thread fait toute la boucle.** Il n’y a aucune directive de partage : chacun des $N$ threads exécute la boucle **complète**, avec son propre `i` (privé). Il y a donc $10 \times N = 40$ lignes, et chaque thread affiche son propre numéro avec $i = 0, \dots, 9$. Sortie réelle (début) :

```text
Task 1: 0
Task 1: 1
...
Task 1: 9
Task 2: 0
```

Les 10 lignes d’un même thread sont dans l’ordre, mais les blocs des différents threads s’entremêlent. Le mot « Task » de l’affichage est trompeur : il n’y a **aucune tâche OpenMP** ici.

**Programme 2 (avec `task`) : chaque thread crée 10 tâches.**

- Chaque thread exécute toujours la boucle, mais au lieu d’afficher, il **crée une tâche** par itération : on obtient $10 \times N = 40$ tâches au total, donc **chaque valeur de `i` est traitée $N = 4$ fois**.
- Chaque tâche emporte la valeur de `i` au moment de sa création (`firstprivate`) : les valeurs affichées sont correctes.
- Les tâches sont exécutées par n’importe quel thread : le numéro affiché est celui de **l’exécutant**, pas du créateur.

Sortie réelle : 40 lignes, et chaque valeur de `i` apparaît exactement 4 fois (`Task 0: 0`, `Task 0: 1`, …, `Task 1: 0`, …).

> [!warn] Le travail est fait en double
> Le programme 2 fait le même travail $N$ fois, car **chaque thread crée toutes les tâches**. Pour n’avoir que 10 tâches au total, il fallait ajouter `#pragma omp single` avant la boucle (schéma classique). Les tâches ne partagent pas une boucle toutes seules : c’est le créateur qui décide combien il y en a.

| | programme 1 (sans `task`) | programme 2 (avec `task`) |
|---|---|---|
| threads | $N$ | $N$ |
| qui affiche ? | chaque thread affiche lui-même ses 10 lignes | chaque thread crée 10 tâches ; les $10N$ tâches sont réparties dynamiquement entre les $N$ threads |
| nombre de lignes | $10N$ (40) | $10N$ (40) |
| numéro affiché | celui du thread qui fait la boucle | celui du thread qui exécute la tâche, sans lien avec la boucle |

## Exercice 2 — Tâches dans des sections

> [!enonce] Énoncé — Exercice 2
> Que va produire le code suivant ?
>
> ```c
> int main() {
>     #pragma omp parallel sections
>     {
>         #pragma omp section
>         {
>             int i;
>             for (i = 0; i < 4; i++) {
>                 #pragma omp task
>                 printf("Task %d\n", omp_get_thread_num());
>             }
>         }
>         #pragma omp section
>         {
>             int i;
>             for (i = 0; i < 4; i++) {
>                 #pragma omp task
>                 printf("Task %d\n", omp_get_thread_num());
>             }
>         }
>     }
> }
> ```

**Ce qui se passe, étape par étape.**

1. `parallel sections` crée une équipe de $N$ threads et distribue les **2 sections** : un thread prend la section 1, un thread (le même ou un autre) prend la section 2. Les autres threads n’ont pas de section.
2. Chaque section crée **4 tâches** (sa boucle fait 4 tours) : il y a donc exactement $2 \times 4 = 8$ tâches, donc **8 lignes** « Task … ».
3. Les threads sans section arrivent à la barrière implicite de fin de `sections` ; en attendant, ils **exécutent des tâches** de la réserve. Les tâches sont donc exécutées par n’importe quel thread de l’équipe.

**Sorties réelles** (3 exécutions, 4 threads) :

| exécution | lignes affichées |
|---|---|
| 1 | `Task 3` × 8 |
| 2 | `Task 1` × 5, puis `Task 3`, `Task 0`, `Task 2` |
| 3 | `Task 1` × 5, `Task 0` × 2, `Task 2` |

Le nombre de lignes est **toujours 8** ; la répartition entre threads varie. Dans la première exécution, un seul thread a tout fait : les tâches sont si courtes qu’il a eu le temps de les finir avant que les autres ne se réveillent.

> [!tip] Sections et tâches
> Les sections fixent **qui crée** (2 créateurs), les tâches libèrent **qui exécute** (tout le monde). C’est une façon de combiner du parallélisme de tâches statique (sections) et dynamique (tasks).

## Exercice 3 — Récursivité avec `task` et `taskwait`

> [!enonce] Énoncé — Exercice 3
> Décrire le fonctionnement du programme suivant :
>
> ```c
> int work(int i) {
>     if (i > 0) {
>         #pragma omp parallel
>         {
>             #pragma omp task
>             { work(i - 1); }
>             #pragma omp task
>             { work(i - 1); }
>             #pragma omp taskwait
>             printf("Completed %i\n", i);
>         }
>     }
> }
> void main() { work(3); }
> ```

**Ce que ferait le code en séquentiel.** `work(i)` appelle deux fois `work(i-1)`, puis affiche « Completed i ». C’est un **arbre binaire** de profondeur 3 :

```mermaid
%% Arbre des appels de work(3) : chaque appel en lance deux, jusqu'à work(0) qui ne fait rien
flowchart TD
  A["work(3)"] --> B1["work(2)"]
  A --> B2["work(2)"]
  B1 --> C1["work(1)"]
  B1 --> C2["work(1)"]
  B2 --> C3["work(1)"]
  B2 --> C4["work(1)"]
  C1 --> D1["0"]
  C1 --> D2["0"]
  C2 --> D3["0"]
  C2 --> D4["0"]
  C3 --> D5["0"]
  C3 --> D6["0"]
  C4 --> D7["0"]
  C4 --> D8["0"]
  classDef acc fill:#dbeafe,stroke:#2563eb
  class A acc
```

`taskwait` garantit que « Completed i » n’est affiché qu’**après** que les deux appels `work(i-1)` sont terminés : c’est un **parcours postfixe** (les enfants avant le parent). En séquentiel, il y aurait $1 + 2 + 4 = 7$ lignes.

**Le piège : la région parallèle à l’intérieur de la fonction.** Chaque appel `work(i)` avec $i > 0$ ouvre **sa propre** région `parallel`.

- **Premier niveau** (`work(3)` appelé depuis `main`) : une équipe de $N$ threads. Il n’y a **pas de `single`** : chacun des $N$ threads crée 2 tâches `work(2)`, attend ses tâches, puis affiche « Completed 3 ». Donc « Completed 3 » est affiché $N$ fois, et il y a $2N$ appels `work(2)`.
- **Niveaux suivants** : chaque `work(2)` est exécuté dans une tâche, donc **dans une région déjà parallèle**. Par défaut, le parallélisme imbriqué est désactivé (`omp_get_nested() = 0`, voir TD 1, exercice 7) : la région parallèle interne crée une équipe d’**un seul** thread. Ce thread crée 2 tâches `work(1)` et affiche une fois « Completed 2 ».

**Le décompte.**

| appel | nombre d’appels | taille de l’équipe | lignes affichées |
|---|---|---|---|
| `work(3)` | 1 | $N$ | $N$ « Completed 3 » |
| `work(2)` | $2N$ (2 par thread du premier niveau) | 1 | $2N$ « Completed 2 » |
| `work(1)` | $4N$ (2 par appel de `work(2)`) | 1 | $4N$ « Completed 1 » |
| **total** | | | $N + 2N + 4N = 7N$ |

Exécution réelle avec $N = 4$ : **28 lignes**, soit 16 « Completed 1 », 8 « Completed 2 », 4 « Completed 3 » ✓. Extrait, qui montre l’ordre postfixe :

```text
Completed 1
Completed 1
Completed 2
Completed 1
Completed 1
Completed 2
Completed 3
```

> [!warn] Si l’on active le parallélisme imbriqué
> Avec `OMP_MAX_ACTIVE_LEVELS=4`, chaque niveau crée une équipe de $N$ threads, et chacun refait le travail : $N$ « Completed 3 », $2N^2$ « Completed 2 », $4N^3$ « Completed 1 ». Mesuré avec $N = 2$ : 2, 8 et 32 lignes. Le nombre de threads explose : c’est pour cela que l’imbrication est désactivée par défaut.

**La version correcte.** On ouvre la région parallèle **une seule fois**, avec `single` pour qu’il n’y ait qu’un appel initial, et on ne met **que des tâches** dans la fonction récursive :

```c
void work(int i)
{
    if (i > 0) {
        #pragma omp task
        work(i - 1);                 // premier sous-arbre, en tâche
        #pragma omp task
        work(i - 1);                 // second sous-arbre, en tâche
        #pragma omp taskwait         // attendre les deux sous-arbres
        printf("Completed %i\n", i);
    }
}
int main()
{
    #pragma omp parallel             // une seule équipe de threads
    #pragma omp single               // un seul appel initial
    work(3);
}
```

On obtient alors exactement **7 lignes** (1 « Completed 3 », 2 « Completed 2 », 4 « Completed 1 »), comme en séquentiel, et les 4 threads se partagent les $2 + 4 + 8 = 14$ tâches.

## Exercice 4 — Paralléliser ou non ?

> [!enonce] Énoncé — Exercice 4
> Essayer de paralléliser ces morceaux de code, ou expliquer pourquoi ce n’est pas possible :
>
> ```c
> /* a. */
> for (i = 0; i < sqrt(x); i++) {
>     a[i] = 2.3 * i;
>     if (i < 10)
>         b[i] = a[i];
> }
>
> /* b. */
> flag = 0;
> for (i = 0; i < n && !flag; i++) {
>     a[i] = 2.3 * i;
>     if (a[i] < b[i])
>         flag = 1;
> }
> ```

**Le critère.** Une boucle est parallélisable avec `omp for` si (1) son **nombre d’itérations est connu au départ** (forme dite « canonique » : la borne ne change pas pendant la boucle, pas de sortie anticipée) et (2) **aucune itération ne dépend d’une autre** (aucune ne lit ce qu’une autre écrit, deux itérations n’écrivent pas la même case). On applique ce critère aux deux boucles.

### 4.a — Boucle bornée par `sqrt(x)`

```c
for (i = 0; i < sqrt(x); i++) {
    a[i] = 2.3 * i;
    if (i < 10)
        b[i] = a[i];
}
```

**Les dépendances.** L’itération $i$ écrit `a[i]` et éventuellement `b[i]`, et ne lit que `a[i]`, qu’elle vient d’écrire elle-même. Aucune itération ne lit ou n’écrit la case d’une autre : les itérations sont **indépendantes**.

**La borne.** `sqrt(x)` est réévaluée à chaque test en séquentiel, mais sa valeur ne change pas (`x` n’est pas modifié dans la boucle) : la borne est **invariante**, la boucle est canonique, et le nombre d’itérations est connu avant de commencer.

**Réponse : oui**, on peut paralléliser. Il est plus propre (et plus rapide) de calculer la borne une seule fois :

```c
int borne = (int) ceil(sqrt(x));     // pour i entier : i < sqrt(x)  <=>  i < ceil(sqrt(x))
#pragma omp parallel for
for (int i = 0; i < borne; i++) {
    a[i] = 2.3 * i;
    if (i < 10)
        b[i] = a[i];
}
```

*Vérification réelle* : avec $x = 5 \times 10^{11}$, $\sqrt x \approx 707\,106{,}8$, donc 707 107 itérations ; les tableaux `a` et `b` sont identiques à ceux de la version séquentielle. Le `if (i < 10)` crée un léger déséquilibre (seules les 10 premières itérations écrivent `b`), sans importance.

### 4.b — Boucle avec sortie anticipée

```c
flag = 0;
for (i = 0; i < n && !flag; i++) {
    a[i] = 2.3 * i;
    if (a[i] < b[i])
        flag = 1;
}
```

**Réponse : non**, pas telle quelle, pour deux raisons.

1. **La forme n’est pas canonique.** La condition `i < n && !flag` dépend d’une variable modifiée **dans** la boucle. Le nombre d’itérations n’est pas connu à l’avance, donc OpenMP ne peut pas les répartir entre les threads (GCC refuse même de compiler : `error: invalid controlling predicate`).
2. **Il y a une dépendance de contrôle.** Savoir si l’itération $i$ doit s’exécuter dépend du résultat de **toutes les itérations précédentes** (aucune ne doit avoir mis `flag` à 1). Le séquentiel s’arrête après la première itération $k$ telle que `a[k] < b[k]`, et n’écrit **pas** `a[k+1]`, `a[k+2]`…

> [!warn] Retirer `!flag` ne suffit pas
> Si l’on retire simplement `!flag` et qu’on parallélise, on calcule **toutes** les cases de `a` : le résultat n’est plus le même (des cases qui devaient rester intactes sont écrites), et `flag` devient une course critique (inoffensive ici, car tous écrivent 1, mais c’est une mauvaise habitude).

**Une réécriture en deux passes qui donne exactement le même résultat.**

1. Chercher en parallèle le **plus petit indice $k$** qui déclenche le flag, avec une réduction `min`. On ne lit que `b`, et on recalcule $2{,}3\,i$ sans écrire `a`.
2. Écrire en parallèle `a[0..k]` : cette boucle est désormais canonique et ses itérations indépendantes.

```c
int premier = n;                                  // n = "jamais déclenché"
#pragma omp parallel for reduction(min:premier)
for (int i = 0; i < n; i++)
    if (2.3 * i < b[i] && i < premier)
        premier = i;                              // candidat au plus petit indice

int fin = (premier < n) ? premier + 1 : n;        // nombre d'itérations du séquentiel
#pragma omp parallel for
for (int i = 0; i < fin; i++)
    a[i] = 2.3 * i;
flag = (premier < n);
```

*Vérification réelle* (déclenchement en $i = 654\,321$, $n = 10^6$) : séquentiel et parallèle donnent `flag = 1`, font 654 322 itérations et produisent un tableau `a` identique.

**Est-ce rentable ?** Pas toujours : la première passe parcourt **tout** le tableau, même si le séquentiel s’arrêtait très tôt. Si l’arrêt est souvent précoce, le séquentiel est meilleur. OpenMP 4.0 propose aussi `#pragma omp cancel for` pour interrompre une boucle parallèle, mais les threads ont alors déjà traité une partie des itérations suivantes : on perd la garantie « rien n’est écrit après $k$ ».

## Bilan du TD 3

| notion | à retenir |
|---|---|
| `task` | crée un travail différé, exécuté par n’importe quel thread de l’équipe ; variables `firstprivate` par défaut |
| `taskwait` | attend les tâches filles du thread courant |
| schéma type | `parallel` + `single` (un créateur) + `task` (tous exécutent) |
| sans `single` | chaque thread crée toutes les tâches : travail fait $N$ fois |
| `parallel` imbriqué | désactivé par défaut : l’équipe interne n’a qu’un thread |
| exercice 3 | $7N$ lignes : $N$, $2N$, $4N$ « Completed 3, 2, 1 » |
| boucle canonique | borne invariante (4.a : oui) ; pas de sortie anticipée (4.b : non sans réécriture) |

> [!exam] À retenir
> - `task` = travail différé, exécuté par n’importe quel thread ; schéma `parallel` + `single` + `task`.
> - Sans `single`, chaque thread crée toutes les tâches : travail fait $N$ fois.
> - `taskwait` attend les tâches filles ; une région `parallel` dans une fonction récursive donne $7N$ lignes avec l’imbrication désactivée.
> - Paralléliser une boucle : nombre d’itérations connu au départ, aucune dépendance entre itérations (ni de données, ni de contrôle).
