## Ce que travaille ce TP

On calcule $\pi$ de trois façons (intégrale, série de Leibniz, Monte-Carlo) et on parallélise chacune avec OpenMP. Pour chaque méthode, il faut **justifier** ses choix : où est le parallélisme, quelles variables posent problème, quelle construction OpenMP coûte le moins de synchronisation. Puis on compare la **précision** des trois méthodes. La seconde partie demande de concevoir (sans forcément coder) la vérification parallèle d’une grille de sudoku.

Tous les programmes ci-dessous ont été compilés (`gcc -O2 -fopenmp`) et exécutés sur une machine à 2 cœurs, avec $10^8$ rectangles, termes ou tirages : les temps et erreurs donnés sont réels.

> [!enonce] Énoncé — Les trois méthodes
> **Méthode 1, par intégrale.** $\dfrac{\pi}{4} = \arctan(1) = \displaystyle\int_0^1 \frac{1}{1 + x^2}\,dx$, d’où $\pi \approx \sum_i \dfrac{4}{1 + x_i^2}\,\Delta x$ avec $x_i = (i + \frac12)\Delta x$ : c’est la somme des aires des rectangles sous $f(x) = \frac{4}{1 + x^2}$. Programme fourni :
>
> ```c
> const int numPoints = 10000000;
> const double deltaX = 1.0/(double)numPoints;
> double pi = 0.0;
> for (int i = 0; i < numPoints; ++i) {
>     double xi = (i + 0.5) * deltaX;
>     pi += 4.0/(1 + xi * xi);
> }
> pi *= deltaX;
> ```
>
> **Méthode 2, formule de Leibniz-Grégory.** $\dfrac{\pi}{4} = 1 - \dfrac13 + \dfrac15 - \dfrac17 + \dfrac19 - \dots$ (alternance de sommes et de différences des inverses des impairs).
>
> **Méthode 3, Monte-Carlo.** On tire des points $(x, y)$ au hasard dans le carré $[0, 1]^2$ ; on compte le nombre $C$ de points tombés dans le disque, sur $T$ tirages. La probabilité de tomber dans le disque vaut $\frac{\text{aire du disque}}{\text{aire du carré}} = \frac{\pi r^2}{4r^2} = \frac{\pi}{4}$, donc $\pi \approx 4\,\frac{C}{T}$. Programme fourni :
>
> ```c
> for (i = 0; i < n; ++i) {
>     x = (double)rand() / RAND_MAX;
>     y = (double)rand() / RAND_MAX;
>     z = x * x + y * y;
>     if (z <= 1) count++;
> }
> pi = (double) count / n * 4;
> ```
>
> a. Donner une version parallèle la plus efficace possible de la méthode 1, en justifiant vos choix. b. Pour la méthode 2 et de grandes valeurs de $n$, y a-t-il un intérêt à précalculer les valeurs impaires ? c. Version parallèle la plus efficace de la méthode 2. d. Pour la méthode 3, les « tasks » peuvent-elles être intéressantes ? e. Version parallèle la plus efficace de la méthode 3. f. Quelle méthode paraît la meilleure compte tenu des limites de calcul d’un ordinateur ? Expliquer.

## a. Méthode 1 (intégrale) en parallèle

**Analyse de la boucle.** On applique le critère du TD 1 : l’itération $i$ calcule $x_i$ à partir de $i$ seulement, puis ajoute un terme à `pi`.

- `xi` est calculé et utilisé dans la même itération : c’est une variable **locale** à l’itération (déclarée dans la boucle, donc privée). Aucune dépendance de ce côté.
- `pi += …` : toutes les itérations écrivent **la même variable**. C’est le seul problème, et c’est exactement une **réduction** (une somme).
- Le nombre d’itérations est connu au départ, et chaque itération coûte la même chose (une multiplication, une addition, une division).

**Les choix et leur justification.**

1. `reduction(+:somme)` : chaque thread accumule dans **sa propre copie** (initialisée à 0), et OpenMP additionne les copies **une seule fois** à la fin. Une seule synchronisation par thread, contre une par itération avec `critical` ou `atomic` (voir TP 1 : `reduction` était 100 fois plus rapide que `critical`).
2. `schedule(static)` : les itérations ont toutes le même coût, une répartition fixée d’avance en blocs contigus est équilibrée et ne coûte rien à l’exécution (`dynamic` ajouterait une synchronisation par paquet, inutile ici).
3. La multiplication par $\Delta x$ est faite **une seule fois**, après la boucle (comme dans le programme d’origine) : $\sum (f(x_i)\,\Delta x) = \Delta x \sum f(x_i)$.

```c
/* Méthode 1 : somme des rectangles sous f(x) = 4 / (1 + x^2) */
double pi_integrale(long n) {
    const double dx = 1.0 / (double)n;
    double somme = 0.0;
    #pragma omp parallel for reduction(+:somme) schedule(static)
    for (long i = 0; i < n; i++) {
        double xi = (i + 0.5) * dx;          /* milieu du rectangle i (privé : déclaré dans la boucle) */
        somme += 4.0 / (1.0 + xi * xi);
    }
    return somme * dx;                       /* multiplication par dx une seule fois */
}
```

*Remarque sur les types* : avec $10^8$ points ou plus, on prend un compteur `long` (un `int` déborde au-delà de $2^{31} \approx 2{,}1 \times 10^9$).

**Mesures** ($10^8$ rectangles) : 0,201 s avec 1 thread, 0,088 s avec 2 threads, soit une accélération $S = 0{,}201 / 0{,}088 \approx 2{,}3$. L’erreur est de l’ordre de $10^{-13}$.

## b. Leibniz : faut-il précalculer les impairs ?

**Non.** Le $k$-ième impair vaut $2k + 1$ : le calculer coûte **une multiplication et une addition**, quelques cycles. Le précalculer dans un tableau obligerait au contraire à :

- **stocker** $n$ valeurs : pour $n = 10^9$ en `double`, 8 Go de mémoire ;
- **relire** ce tableau à chaque itération : un accès mémoire (qui ne tient pas dans le cache) coûte bien plus cher que le calcul de $2k + 1$. La boucle deviendrait limitée par la **bande passante mémoire**, et plusieurs threads se la partageraient : le parallélisme rapporterait encore moins.

En calcul intensif, on préfère **recalculer** une valeur simple plutôt que la lire en mémoire.

## c. Leibniz en parallèle

**Le problème du signe alterné.** Dans la forme naïve, on passe le signe d’une itération à la suivante (`signe = -signe`) : c’est une **dépendance entre itérations**, qui interdit `parallel for`. On s’en débarrasse de deux façons :

- calculer le signe à partir de $k$ : $(-1)^k$ vaut $+1$ si $k$ est pair, $-1$ sinon (`(k % 2 == 0) ? 1.0 : -1.0`) ;
- ou, mieux, **regrouper les termes par paires**, ce qui supprime le signe :

$$
\frac{1}{4k+1} - \frac{1}{4k+3} = \frac{(4k+3) - (4k+1)}{(4k+1)(4k+3)} = \frac{2}{(4k+1)(4k+3)}
$$

d’où $\dfrac{\pi}{4} = \displaystyle\sum_{k \ge 0} \frac{2}{(4k+1)(4k+3)}$ : une somme de termes **tous positifs**, sans test, qui se parallélise exactement comme la méthode 1.

```c
/* Méthode 2 : Leibniz, termes regroupés par paires ; n_paires paires = 2 n_paires termes */
double pi_leibniz(long n_paires) {
    double somme = 0.0;
    #pragma omp parallel for reduction(+:somme) schedule(static)
    for (long k = 0; k < n_paires; k++) {
        double a = 4.0 * k + 1.0;            /* l'impair est recalculé (question b) */
        somme += 2.0 / (a * (a + 2.0));
    }
    return 4.0 * somme;
}
```

Le regroupement a un second avantage : il évite de soustraire des nombres presque égaux, ce qui limite les erreurs d’arrondi.

**Mesures** ($10^8$ termes, donc $5 \times 10^7$ paires) : 0,073 s avec 1 thread, 0,040 s avec 2 threads. L’erreur vaut environ $10^{-8}$ : bien moins bonne que la méthode 1 (voir f).

## d. Monte-Carlo : les tâches sont-elles intéressantes ?

**Non.** Les tâches servent au travail **irrégulier** : récursivité, nombre de travaux inconnu à l’avance, durées très variables. Ici, la boucle a un nombre d’itérations connu, et chaque tirage coûte la même chose (deux nombres aléatoires, un test). Créer une tâche par tirage coûterait bien plus cher que le tirage lui-même ; créer quelques grosses tâches (une par paquet de tirages) reviendrait à refaire à la main ce que `omp for` fait déjà, avec un surcoût de gestion en plus. `parallel for` + `reduction` est la bonne construction.

## e. Monte-Carlo en parallèle

**Deux problèmes dans la boucle d’origine.**

1. `count++` : toutes les itérations écrivent le même compteur. Comme pour les méthodes 1 et 2 : **réduction** `reduction(+:dedans)`.
2. **`rand()`** : c’est le vrai piège. `rand()` utilise un **état caché global** (la graine courante), modifié à chaque appel. Si plusieurs threads l’appellent en même temps :
   - soit l’état n’est pas protégé et les threads se le disputent (course de données, nombres de mauvaise qualité, voire répétés) ;
   - soit la bibliothèque le protège par un **verrou** (c’est le cas de la glibc), et les threads passent leur temps à s’attendre.

*Mesure réelle* de la version naïve (`parallel for` avec `rand()` partagé) : 3,5 s avec 1 thread, **10,1 s avec 2 threads**, trois fois plus lent en parallèle.

**La solution : un générateur par thread.** `rand_r(&graine)` prend son état **en paramètre** : chaque thread a sa propre graine, privée, et aucun partage n’a lieu. Les graines doivent être **différentes** d’un thread à l’autre, sinon tous les threads tireraient la même suite de points (on refait le même travail, et la précision n’augmente pas).

```c
/* Méthode 3 : Monte-Carlo ; chaque thread a SON générateur (rand_r et une graine privée) */
double pi_montecarlo(long n) {
    long dedans = 0;
    #pragma omp parallel reduction(+:dedans)
    {
        /* graine différente par thread, déclarée dans la région : donc privée */
        unsigned int graine = 12345u + 7919u * omp_get_thread_num();
        #pragma omp for schedule(static)
        for (long i = 0; i < n; i++) {
            double x = (double)rand_r(&graine) / RAND_MAX;
            double y = (double)rand_r(&graine) / RAND_MAX;
            if (x * x + y * y <= 1.0) dedans++;          /* dans le quart de disque */
        }
    }
    return 4.0 * (double)dedans / (double)n;
}
```

*Remarque sur le test.* L’énoncé décrit un disque de centre $(0{,}5\,;\,0{,}5)$ et de rayon $0{,}5$ ; le programme fourni teste $x^2 + y^2 \le 1$, c’est-à-dire un **quart de disque** de rayon 1 centré en $(0, 0)$. Les deux marchent : dans les deux cas, la proportion de points dedans tend vers $\pi/4$ (quart de disque : $\frac{\pi \cdot 1^2 / 4}{1} = \frac{\pi}{4}$). La version du programme évite deux soustractions.

**Mesures** ($10^8$ tirages) : 0,998 s avec 1 thread, 0,490 s avec 2 threads (accélération 2,0). L’erreur est de l’ordre de $10^{-4}$ à $10^{-5}$, et change d’une graine à l’autre.

## f. Quelle méthode est la meilleure ?

On compare les erreurs mesurées avec le même nombre $n = 10^8$ d’opérations élémentaires :

| méthode | erreur mesurée | comment l’erreur diminue avec $n$ | pour gagner un chiffre exact |
|---|---|---|---|
| 1. intégrale (point milieu) | $\approx 10^{-13}$ | en $1/n^2$ | $n \times 3{,}2$ |
| 2. Leibniz | $\approx 10^{-8}$ | en $1/n$ | $n \times 10$ |
| 3. Monte-Carlo | $\approx 10^{-4}$ | en $1/\sqrt n$ (statistique) | $n \times 100$ |

**La méthode 1 est la meilleure.**

- **Convergence.** La méthode du point milieu a une erreur en $O(1/n^2)$ : doubler $n$ divise l’erreur par 4. La série de Leibniz converge en $O(1/n)$ : pour une série alternée, l’erreur est majorée par le premier terme oublié, $\frac{1}{2n+1}$ pour $\pi/4$, et vaut en pratique environ $1/n$ sur $\pi$ (avec $n = 10^8$ termes : $10^{-8}$, comme mesuré). Monte-Carlo est statistique : l’écart-type de l’estimation vaut $4\sqrt{p(1-p)/n} \approx 1{,}64/\sqrt n$, donc il faut 100 fois plus de tirages pour gagner un chiffre.
- **Limites de l’ordinateur.** Un `double` a environ 16 chiffres significatifs. La méthode 1 atteint $10^{-13}$ avec $10^8$ points : elle approche cette limite, et au-delà ce sont les **erreurs d’arrondi** de la somme qui dominent (sommer $10^9$ termes accumule des arrondis). Leibniz aurait besoin de $10^{13}$ termes pour atteindre la même précision, ce qui accumulerait encore plus d’arrondis. Monte-Carlo est en plus limité par la **qualité du générateur** : `rand()` ne produit que `RAND_MAX + 1` valeurs différentes ($2^{31}$ avec la glibc), et une période finie.
- **Parallélisme** : les trois se parallélisent aussi bien (réduction). Le critère qui reste est la précision par unité de calcul.

*Pour aller plus loin* : en parallèle, l’ordre des additions change d’une exécution à l’autre (chaque thread somme sa part, puis les parts sont additionnées), donc les derniers chiffres peuvent varier légèrement selon le nombre de threads. C’est visible dans les mesures de la méthode 1 ($6{,}3 \times 10^{-13}$ avec 1 thread, $1{,}2 \times 10^{-13}$ avec 2).

## Exercice 2 — Vérifier un sudoku en parallèle

> [!enonce] Énoncé — Exercice 2
> On voudrait vérifier un sudoku à l’aide d’un programme parallèle (grille complète fournie). a. Proposer une méthode de parallélisation : quel type de parallélisme exploiter ; choisir la cible (OpenMP ou CUDA) en justifiant ; la solution entraîne-t-elle des accès concurrents en écriture ? Est-elle optimale ? b. La solution est-elle « scalable » ? Pourquoi ? c. Le traitement pourrait-il être accéléré dans le cas de la vérification de très nombreuses grilles ? Comment ?

**Rappel.** Une grille est valide si chacune des **9 lignes**, des **9 colonnes** et des **9 blocs** $3 \times 3$ contient exactement les chiffres 1 à 9. Cela fait **27 contrôles**, tous du même type.

### a. La méthode de parallélisation

**Le type de parallélisme.** Les 27 contrôles sont **indépendants** : chacun lit 9 cases de la grille et produit un résultat vrai/faux, sans rien écrire dans la grille. C’est du **parallélisme de données** : la même opération (« ces 9 cases contiennent-elles 1 à 9 ? ») appliquée à 27 groupes de cases différents. Le résultat final est le « et » logique des 27 résultats : une **réduction**.

**Comment faire un contrôle.** On utilise un masque de 9 bits : pour chaque case de valeur $v$, on met le bit $v$ à 1 (`vus |= 1 << v`). Les 9 cases contiennent 1 à 9 si et seulement si les bits 1 à 9 sont tous à 1, c’est-à-dire `vus == 0x3FE` (en binaire `11 1111 1110`). Un doublon laisse forcément un bit à 0.

**Le choix de la cible : OpenMP.** Pour **une** grille, il y a 27 petits contrôles de 9 cases : quelques centaines d’opérations au total.

- Avec **CUDA**, il faudrait copier la grille vers la carte graphique, lancer un noyau, puis rapatrier le résultat : ces transferts et ce lancement coûtent des dizaines de microsecondes, beaucoup plus que le calcul. Le GPU ne serait occupé qu’à 27 threads sur plusieurs milliers.
- Avec **OpenMP**, les données sont déjà en mémoire partagée, aucun transfert n’est nécessaire.

```c
/* Contrôle numéro c (0..26) : 1 si les 9 cases contiennent chacun des chiffres 1..9 */
int controle(int c) {
    int vus = 0;                                   /* bit v à 1 si le chiffre v a été vu */
    for (int k = 0; k < 9; k++) {
        int v;
        if (c < 9)       v = grille[c][k];                                  /* ligne c */
        else if (c < 18) v = grille[k][c - 9];                              /* colonne c-9 */
        else { int b = c - 18;                                              /* bloc b */
               v = grille[3 * (b / 3) + k / 3][3 * (b % 3) + k % 3]; }
        vus |= 1 << v;
    }
    return vus == 0x3FE;                           /* bits 1 à 9 à 1 */
}

int main(void) {
    int valide = 1;
    /* chaque thread fait des contrôles différents ; "et" logique des résultats par réduction */
    #pragma omp parallel for reduction(&&:valide)
    for (int c = 0; c < 27; c++)
        valide = valide && controle(c);
    printf("grille %s\n", valide ? "valide" : "invalide");
}
```

*Comment lire le calcul du bloc* : le bloc $b$ (0 à 8) est en ligne de blocs $b / 3$ et en colonne de blocs $b \bmod 3$ ; sa $k$-ième case (0 à 8) est décalée de $k / 3$ lignes et de $k \bmod 3$ colonnes. Par exemple le bloc 4 (le bloc central) commence en $(3, 3)$.

Testé : la grille de l’énoncé est déclarée **valide** ; en remplaçant le dernier 8 de la première ligne par un 9 (doublon), elle est déclarée **invalide**.

**Accès concurrents en écriture ? Aucun.**

- La grille n’est que **lue** : plusieurs threads peuvent lire la même case en même temps sans danger.
- Chaque contrôle a son masque `vus`, local à la fonction, donc privé.
- Le seul résultat commun, `valide`, est combiné par la clause `reduction(&&:valide)` : chaque thread a sa copie (initialisée à vrai, l’élément neutre du « et »), combinées une seule fois à la fin. Sans réduction, plusieurs threads écriraient `valide` en même temps (course de données).

**Est-ce optimal ?** Le travail total est le même qu’en séquentiel (27 contrôles de 9 cases, 243 lectures), sans travail redondant ni synchronisation pendant les contrôles : c’est optimal **en travail**. Mais il y a si peu de travail que, pour **une** grille, le coût de création des threads (quelques microsecondes) dépasse le calcul : en pratique, la version séquentielle est la plus rapide. On pourrait aussi s’arrêter au premier contrôle faux (`cancel for` en OpenMP 4), mais pour 27 contrôles cela ne vaut pas la peine.

### b. Est-ce « scalable » ?

**Non.** Une solution est scalable si l’on peut accélérer le traitement en ajoutant des processeurs. Ici le travail est découpé en **27 morceaux** seulement : au-delà de 27 threads, les threads supplémentaires n’ont rien à faire. Et même avant, chaque morceau est minuscule : le surcoût (création des threads, réduction finale) grandit avec le nombre de threads alors que le calcul ne grandit pas. Le parallélisme est borné par la **taille fixe** du problème (une grille $9 \times 9$).

### c. Vérifier de très nombreuses grilles

**Oui**, et c’est là que le parallélisme devient rentable : on parallélise **sur les grilles**. Chaque grille est indépendante des autres, c’est du parallélisme « embarrassingly parallel » (sans aucune communication).

- **Avec OpenMP** : `#pragma omp parallel for` sur la boucle des grilles, chaque thread vérifie séquentiellement des grilles entières, et écrit le résultat dans **sa** case d’un tableau `resultat[g]` (cases distinctes : pas de conflit). Le grain est assez gros (243 lectures par grille) et le nombre de grilles assez grand pour occuper tous les cœurs : c’est **scalable** jusqu’au nombre de grilles.
- **Avec CUDA**, ça devient intéressant : on transfère **en une fois** un lot de millions de grilles, ce qui amortit le coût du transfert. Organisation naturelle : **un bloc de threads par grille**, et **27 threads par bloc** (un par contrôle), qui combinent leurs résultats en mémoire partagée du bloc ; ou plus simplement un thread par grille. Des milliers de grilles sont vérifiées simultanément.

> [!exam] À retenir
> - Somme sur une boucle régulière : `parallel for` + `reduction(+:…)` + `schedule(static)` ; multiplier par $\Delta x$ une seule fois.
> - Leibniz : supprimer la dépendance du signe (signe calculé à partir de $k$, ou termes regroupés par paires) ; recalculer $2k+1$ plutôt que le lire en mémoire.
> - Monte-Carlo : `rand()` est partagé (état global, verrou) : un `rand_r` avec une graine **différente** par thread.
> - Tâches : pour le travail irrégulier, pas pour une boucle régulière de petites itérations.
> - Précision : point milieu $O(1/n^2)$ ≫ Leibniz $O(1/n)$ ≫ Monte-Carlo $O(1/\sqrt n)$.
> - Sudoku : 27 contrôles indépendants (parallélisme de données), réduction `&&` ; pas scalable pour une grille, très scalable sur de nombreuses grilles (OpenMP, ou CUDA avec un bloc par grille).
