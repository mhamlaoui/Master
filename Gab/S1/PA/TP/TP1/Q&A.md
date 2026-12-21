1-a)Le programme affiche chaque valeur parallele puid la valeur séquentielle. On a donc des threads de 1 à 11 qui s'executent en parallèle et le dernier thread le 11e affiche la valeur séquentielle.

1-b) Le temps d'execution d'un thread augmente si on augmente OCCUPATION car le processeur est plus occupé par les taches.

1-c) OCCUPATION est une constante de test et non un paraamètre qui est utilisé par OpenMP, le nombre de thread n'est pas controlé et il y a un data race sur i.

2-a) les valeurs parallèle sont toutes les mêmes mis à paaart la dernière qui est -1 d'où la valeur séquentielle qui est -1.



2-b) cette fois la valeur parallèle et séquentielle. En comparaison avec le second programme le i étant privatisé il n'est pas  impacté au changement de coeur ce qui fait que l'on a pour tous les coeurs la valeur 0 mis à part le dernier qui à une valeur correspondant à un espace mémoire visiblement. L'affichage du i séquentielle produit l'affichage de la valeur à laquelle il à été initialisé.

---

Explications détaillées (exercices 1, 2, 2b)

⚠️ Bug dans ex1.c : le fichier ne compile pas tel quel.
- `export OMP_NUM_THREADS=4` est une commande de terminal (bash), pas du C : ça se tape dans le shell avant de lancer le programme, jamais dans le fichier .c.
- `#define OCCUPATION 10:` a un `:` en trop après le 10.
La version corrigée (celle du sujet) utilise `#define OCCUPATION 1` et pas de ligne `export` dans le fichier.

Exercice 1 — le tableau i, PAS threadprivate

`int i = -1;` est une variable normale, partagée : il n'y a qu'une seule case mémoire pour i, et tous les threads écrivent dedans en même temps.

Dans le bloc parallel, chaque thread fait `i = omp_get_thread_num();` (écrit son propre numéro dans la case commune, donc écrase ce que les autres ont écrit), puis une boucle vide qui "occupe" le CPU pendant OCCUPATION itérations, puis affiche i.

Le problème : entre l'écriture de i et son affichage, un autre thread peut avoir écrasé la valeur entre-temps → c'est une course de données (data race) : plusieurs threads lisent/écrivent la même variable sans se coordonner, donc le résultat n'est pas prévisible.

1-a) `./mon_programme | sort` : les valeurs affichées ne sont pas forcément 0,1,2,3,4,5 chacune une fois ; parfois un numéro apparaît deux fois, un autre pas du tout. C'est la preuve du data race. Le `| sort` sert juste à trier la sortie pour repérer plus facilement les doublons/absences.

1-b) Augmenter OCCUPATION (10, 100, 1000...) fait deux choses : la boucle vide prend plus de temps CPU (le temps d'exécution du thread augmente), et ça laisse plus de "temps" entre l'écriture et la lecture de i, donc plus de chances qu'un autre thread écrase i entre-temps → on observe plus de confusions dans les valeurs affichées.

1-c) Correction : rendre i privée à chaque thread au lieu de partagée, par exemple `#pragma omp parallel private(i)`, ou encore mieux déclarer i à l'intérieur du bloc parallèle (`int i = omp_get_thread_num();`) pour qu'elle soit automatiquement locale à chaque thread.

Exercice 2 (ex2.c) — threadprivate + copyin

i est threadprivate (ligne 4-5) : chaque thread a son propre "carnet" i, séparé des autres.

`i = -1;` se passe avant la région parallèle : seul le chef (thread principal) écrit -1 dans son propre carnet.

`#pragma omp parallel copyin(i)` : sans copyin, chaque nouveau thread aurait un i non initialisé (valeur indéterminée) dans son carnet, car ce sont des carnets jamais remplis. La clause copyin(i) dit : "avant de commencer, recopie la valeur du carnet du chef (-1) dans le carnet de tout le monde" → tous les threads affichent -1.

Le chef réaffiche ensuite son propre i (toujours -1, personne ne l'a modifié) → "La valeur séquentielle est -1".

Comparaison avec 2-a (sans copyin) : sans copyin, chaque thread a un i non initialisé — rien n'est garanti par la norme OpenMP, la valeur observée (souvent 0 en pratique pour une variable globale) dépend de l'implémentation, ce n'est pas fiable.

Exercice 2b (ex2b.c) — private(i) classique (pas threadprivate)

`int i = -1;` est une variable locale normale, initialisée à -1, dans le chef.

`#pragma omp parallel private(i)` : chaque thread reçoit sa propre copie temporaire de i, complètement neuve, qui n'hérite PAS de la valeur -1 du chef. C'est différent du carnet permanent de threadprivate : ici c'est une copie jetable, recréée à chaque région parallèle, et jamais initialisée — elle contient n'importe quoi qui traînait en mémoire (d'où des valeurs aberrantes possibles, avec un warning du compilateur "'i' is used uninitialized").

C'est un piège volontaire du sujet : private ne copie PAS la valeur d'avant, contrairement à ce qu'on pourrait croire.

Le chef réaffiche ensuite son i original (déclaré hors du bloc parallèle), jamais touché par la région parallèle (la copie privée était une variable différente) → il affiche bien -1, la valeur qu'il avait avant d'entrer dans le parallèle.

Différence clé threadprivate (ex2) vs private (ex2b) :
- threadprivate : variable globale, persiste entre régions parallèles ; valeur initiale des threads indéfinie sauf si copyin (alors = valeur du chef).
- private : variable locale au bloc parallèle, recréée à chaque fois ; valeur initiale TOUJOURS indéfinie, même avec une valeur précédente qui existait avant le bloc.
- Point commun : dans les deux cas, ce qui se passe dans le bloc parallèle (sur la copie privée/threadprivate d'un thread) ne modifie jamais la variable i du chef en dehors du bloc — sauf si on utilise explicitement copyin (en entrée) ou copyprivate/variable partagée (en sortie) pour faire le lien.

3)  Ligne par ligne

Lignes 1-2 : on importe des boîtes à outils (stdio.h pour printf, omp.h pour le parallélisme).

Ligne 4-5 : on crée une variable i, mais on dit un truc spécial : threadprivate. Ça veut dire : chaque travailleur (chaque thread) a sa PROPRE variable i, séparée des autres. Ce n'est pas une variable partagée — c'est comme si chaque personne avait son propre carnet avec un i écrit dedans, et personne ne voit le carnet des autres.

Ligne 9 : i -= 1. À ce moment, il n'y a qu'une seule personne qui travaille (le programme n'a pas encore lancé les autres threads). Cette personne, c'est le "chef" (thread principal). Son i valait 0 au départ, donc après i -= 1, son i vaut -1.

Ligne 10 : #pragma omp parallel. C'est ici que la magie commence : le chef appelle une équipe (disons 12 personnes sur ta machine). Chacune de ces 12 personnes va exécuter le bloc { ... } (lignes 11 à 18) en même temps, chacune avec son propre i (souviens-toi, threadprivate).

Ligne 12 : #pragma omp single copyprivate(i). Ça veut dire : "parmi les 12 personnes, une seule (au hasard, la plus rapide) va faire ce bloc". Les autres attendent.

Ligne 14 : la personne choisie fait i = 2. Donc son i à elle vaut maintenant 2.

Le copyprivate(i) : c'est l'instruction importante. Ça dit : "la valeur que cette personne vient de calculer (i = 2), recopie-la dans le carnet i de TOUT LE MONDE" (les 11 autres personnes + elle-même). Du coup, après cette étape, les 12 personnes ont toutes i = 2 dans leur propre carnet.

Ligne 17 : chaque personne (les 12) affiche printf("Ma valeur parallele est %d\n", i). Comme elles ont toutes i = 2 maintenant, elles affichent toutes :
Ma valeur parallele est 2
→ D'où les 12 lignes identiques que tu vois.

Ligne 18 : la fin du bloc parallèle (}) est une barrière : ça veut dire que tout le monde doit finir et attendre les autres avant de continuer. Une fois que les 12 ont fini, l'équipe se dissout, et il ne reste plus que le chef (comme au début).

Ligne 19 : le chef, tout seul maintenant, fait le dernier printf. Son i à lui a été mis à jour par le copyprivate (il fait partie des 12), donc son i vaut 2 aussi. Il affiche :
La valeur séquentielle est 2

Résumé en une phrase

Une personne calcule i = 2, elle refile cette valeur à tout le monde (copyprivate), tout le monde l'affiche (12 fois), puis quand l'équipe se dissout, le chef (qui a aussi reçu la valeur) l'affiche une dernière fois tout seul — donc à chaque fois i vaut 2 partout, y compris à la fin.

4)

---

6) ex6.c — carre() et la somme des éléments (total)

6-a) `int total=0;` déclarée avant la boucle, `total += tab[i];` dans la boucle, sans rien préciser d'autre :

```c
int total=0;
#pragma omp parallel for
for(int i=0; i<taille; i++){
    tab[i] = tab[i] * tab[i];
    total += tab[i];
}
```

`total` est déclarée avant le `#pragma omp parallel for`, donc elle est partagée par défaut entre tous les threads (une seule case mémoire pour tout le monde).

En sortie de boucle, `total` est fausse, et change d'une exécution à l'autre (généralement plus petite que la vraie somme). Pourquoi : `total += tab[i]` n'est pas une seule instruction atomique pour le CPU, ça se décompose en lire total / additionner / réécrire total. Si deux threads font ça en même temps sur la même case mémoire, l'un peut lire l'ancienne valeur pendant que l'autre est en train d'écrire la sienne → une addition est perdue. C'est une course de données (data race), exactement comme le i de l'exercice 1.

6-b) On rajoute juste `private(total)` :

```c
#pragma omp parallel for private(total)
```

En sortie de boucle, `total` vaut n'importe quoi (une valeur indéterminée, sans rapport avec la somme attendue).

Pourquoi : `private(total)` dit à OpenMP que chaque thread doit avoir sa propre copie de `total`, complètement indépendante de la variable d'origine — et cette copie n'est PAS initialisée à 0 (elle ne récupère pas la valeur d'avant le pragma, comme pour le i de l'exercice 2b). Chaque thread accumule donc sa portion de somme dans sa copie à lui, mais à la fin de la boucle parallèle toutes ces copies sont détruites : la variable `total` d'origine (celle qu'on retourne) n'a jamais été modifiée, elle garde la valeur qui traînait en mémoire avant.

6-c) Section critique : un bloc de code protégé par un verrou, qu'un seul thread à la fois peut exécuter (les autres attendent leur tour) :

```c
int total=0;
#pragma omp parallel for
for(int i=0; i<taille; i++){
    tab[i] = tab[i] * tab[i];
    #pragma omp critical
    {
        total += tab[i];
    }
}
```

Cette fois `total` est correcte : plus de data race puisqu'un seul thread modifie `total` à la fois.

Côté performances : c'est plus lent, d'autant plus qu'on augmente le nombre de threads ou la taille du tableau. Chaque passage dans la section critique force une synchronisation (verrou/mutex) : les threads font la queue pour accéder à `total`, ce qui annule une bonne partie du gain apporté par la parallélisation — dans le pire cas, ça peut même être plus lent que la version séquentielle.

6-d) Opération atomique, on remplace `critical` par `atomic` :

```c
#pragma omp atomic
total += tab[i];
```

Résultat toujours correct, mais plus rapide qu'avec `critical`. Différence : `critical` protège un bloc de code arbitraire (potentiellement plusieurs instructions), avec un verrou générique assez coûteux ; `atomic` ne protège qu'une seule opération simple (ici une addition sur un int) et peut s'appuyer directement sur une instruction atomique du processeur, beaucoup plus légère qu'un verrou complet. `atomic` est donc plus rapide, mais ne s'applique qu'à des opérations simples, contrairement à `critical` qui accepte n'importe quel bloc.

6-e) Clause de réduction :

```c
int total=0;
#pragma omp parallel for reduction(+:total)
for(int i=0; i<taille; i++){
    tab[i] = tab[i] * tab[i];
    total += tab[i];
}
```

Résultat correct également, et c'est la version la plus rapide des trois (critical / atomic / reduction).

Mérites par rapport à `critical`/`atomic` : avec `reduction(+:total)`, chaque thread reçoit sa propre copie privée de `total`, initialisée à 0 (contrairement au `private` de la question b, ici l'initialisation correspond à l'opérateur de réduction, `+` → 0), et accumule sa partie du calcul sans aucune synchronisation pendant toute la boucle. Ce n'est qu'à la toute fin, une seule fois, qu'OpenMP fusionne (additionne) automatiquement les copies de tous les threads dans la variable d'origine. Il n'y a donc aucun verrou ni instruction atomique répétée à chaque itération (contrairement à `critical`/`atomic` qui payent le coût de synchronisation à chaque tour de boucle) : `reduction` est à la fois correcte et la plus performante, c'est la solution recommandée pour ce genre d'accumulation.

---

7) ex6.c vs ex7.c — critical/atomic/reduction vs verrou explicite (omp_lock_t)

ex7.c fait la même chose que la version 6-c (section critique) de carre(), mais avec un verrou géré à la main au lieu du mot-clé `critical` :

```c
omp_lock_t lock;
double calcul( double* array, int length ){
    double total = 0.0;
    #pragma omp parallel for
    for ( int i=0; i<length; i++ ){
        omp_set_lock( &lock );
        total += array[i];
        omp_unset_lock( &lock );
    }
    return total;
}
// dans main : omp_init_lock avant, omp_destroy_lock après
```

Sur le fond, `omp_set_lock`/`omp_unset_lock` autour de `total += array[i]` fait exactement la même chose qu'un `#pragma omp critical` : un seul thread à la fois peut exécuter l'addition, les autres attendent que le verrou se libère. Le résultat est correct dans les deux cas (6-c et ex7), pour la même raison : plus de data race sur `total`.

Différences entre les deux façons d'écrire ça :

- `#pragma omp critical` (sans nom) est un raccourci fourni par OpenMP : il utilise en interne un verrou implicite, unique et global pour tout le programme. Ça veut dire que si on avait deux sections critiques non nommées à deux endroits différents du programme (protégeant deux variables totalement différentes), elles se bloqueraient mutuellement pour rien, alors qu'elles n'ont rien à voir l'une avec l'autre.
- `omp_lock_t lock;` (ex7) est un verrou explicite, déclaré et géré par le programmeur : on l'initialise (`omp_init_lock`), on le prend/le relâche soi-même autour de la zone à protéger (`omp_set_lock`/`omp_unset_lock`), et on le détruit à la fin (`omp_destroy_lock`). L'avantage, c'est qu'on peut créer plusieurs verrous indépendants (un par variable/ressource), donc protéger `total` sans jamais bloquer d'autres sections critiques sans rapport ailleurs dans le programme — plus fin que le verrou global de `critical`.
- En contrepartie, le verrou explicite est plus verbeux et plus dangereux à utiliser : il faut penser à l'initialiser avant usage et le détruire après, et surtout ne jamais oublier un `omp_unset_lock` (sinon deadlock garanti, les autres threads attendent indéfiniment) — alors qu'avec `critical`, OpenMP gère l'acquisition/libération automatiquement, sans risque d'oubli.

Côté performances : `omp_set_lock`/`omp_unset_lock` et `critical` reposent tous les deux sur un verrou (mutex) et ont un coût de synchronisation comparable à chaque itération — dans les deux cas c'est nettement plus lent qu'`atomic` (qui utilise une instruction atomique matérielle légère) et surtout que `reduction` (aucune synchronisation pendant la boucle, fusion une seule fois à la fin). Donc ex7, comme 6-c, illustre la version "correcte mais lente" du problème ; il ne devient intéressant par rapport à `critical` que quand on a besoin de plusieurs verrous distincts dans le même programme, pas pour la performance pure.