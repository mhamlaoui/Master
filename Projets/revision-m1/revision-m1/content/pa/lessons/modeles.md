## Le modèle PRAM (SIMD à mémoire partagée)

**Pourquoi des modèles ?** Pour concevoir et comparer des algorithmes parallèles, on a besoin d’une machine « idéale » simplifiée, comme on raisonne en algorithmique classique sur une machine abstraite qui fait une opération par étape. On compte alors le nombre d’**étapes** (chacune durant une unité de temps).

**Rappel de vocabulaire** : **SIMD** (*Single Instruction, Multiple Data*) veut dire que tous les processeurs exécutent **la même instruction** au même moment, chacun sur ses propres données (comme une classe qui fait la même dictée) ; **MIMD** (*Multiple Instruction, Multiple Data*) veut dire que chaque processeur exécute son propre programme.

Le modèle **SM SIMD** (*Shared Memory*, mémoire partagée) est connu sous le nom de **PRAM** (*Parallel Random Access Machine*) :

- $N$ processeurs identiques, qui exécutent tous la même instruction (un flot d’instructions unique) ;
- exécution **synchrone** : une horloge globale fait avancer tout le monde au même pas ;
- une **mémoire partagée** par laquelle ils communiquent : pour envoyer une valeur à $P_j$, le processeur $P_i$ l’écrit dans une case connue de $P_j$, qui la lit à l’étape suivante.

Quand plusieurs processeurs accèdent à la **même case au même moment**, il faut des règles. On distingue quatre sous-classes, nommées par deux lettres : la première pour la **lecture**, la seconde pour l’**écriture** ; **E** = *Exclusive* (un seul processeur à la fois sur une case), **C** = *Concurrent* (plusieurs en même temps autorisés).

| Modèle | Lecture | Écriture |
|---|---|---|
| **EREW** | exclusive | exclusive |
| **CREW** | concurrente | exclusive |
| **ERCW** | exclusive | concurrente |
| **CRCW** | concurrente | concurrente |

Les lectures concurrentes ne posent pas de problème. Pour les écritures concurrentes, il faut une règle : priorité au plus petit numéro de processeur, écriture autorisée seulement si tous écrivent la même valeur, ou écriture de la somme des valeurs.

### Exemple 1 : recherche d’un élément

Un fichier de $n$ enregistrements, on cherche $x$. En SISD : $n$ comparaisons au pire.

En **EREW** avec $N \le n$ processeurs :

1. **diffusion** de $x$ : en EREW, deux processeurs ne peuvent pas lire la même case en même temps, donc on ne peut pas faire lire $x$ à tous d’un coup. On le propage par **doublement** : à l’étape 1, $P_1$ (qui connaît $x$) l’écrit pour $P_2$ ; à l’étape 2, $P_1$ l’écrit pour $P_3$ **et** $P_2$ pour $P_4$ ; à l’étape 3, ces 4 processeurs informent 4 autres… Le nombre de processeurs qui connaissent $x$ passe de 1 à 2, 4, 8… Il en faut $N$, donc $\log_2 N$ étapes (avec $N = 16$ : 4 étapes) ;
2. chaque processeur cherche dans son sous-fichier de taille $n/N$ : $n/N$ étapes ;
3. le processeur qui a trouvé écrit la réponse : 1 étape.

Total au pire : $\log_2 N + n/N + 1$. En **CREW**, les lectures concurrentes remplacent les diffusions en $\log_2 N$ par une seule étape. Si $x$ peut être présent plusieurs fois, il faut **CRCW** pour garder ce temps (plusieurs écritures simultanées).

### Exemple 2 : simuler une écriture concurrente en EREW

**Le problème** : $N$ processeurs veulent écrire chacun une valeur $a_i$ dans la même case $A$, avec la règle « l’écriture n’est autorisée que si toutes les valeurs sont égales ». Une machine EREW n’a pas le droit à l’écriture concurrente : comment la simuler ?

**La méthode** (comme un tournoi) : à la première étape, on compare les valeurs deux par deux ($a_i$ avec $a_{i+N/2}$), chaque comparaison étant faite par un processeur différent, en parallèle ; on obtient $N/2$ résultats « égales / différentes ». On recommence sur ces résultats, en divisant à chaque fois leur nombre par 2. Après $\log_2 N$ étapes, il ne reste qu’un résultat : $P_1$ sait si toutes les valeurs étaient égales, et écrit si c’est le cas. Une lecture concurrente se simule de la même façon (par diffusion), aussi en $\log_2 N$ étapes. **Conclusion** : une machine CRCW peut être simulée par une EREW, au prix d’un facteur $\log_2 N$ sur le temps.

### Réalisme

**Le problème** : pour que n’importe lequel des $N$ processeurs puisse accéder à n’importe laquelle des $M$ cases en une étape, il faut un circuit d’accès énorme, d’un coût de l’ordre de $N \times f(M)$ (pour chaque processeur, un circuit capable d’atteindre $M$ cases). Pour $N$ et $M$ grands, c’est irréalisable.

**Le compromis** : on découpe la mémoire en $R$ blocs, et on relie chaque processeur à chaque bloc par un commutateur (*switch*), soit $N \times R$ commutateurs. Coût : $R \times f(M/R)$ pour les blocs plus $N R$ fois le coût d’un switch, bien moins cher. Mais un bloc ne sert qu’un processeur à la fois : deux processeurs qui veulent deux cases **différentes du même bloc** doivent attendre leur tour. La machine est donc moins puissante que la PRAM idéale.

## SIMD avec réseau d’interconnexion

Autre solution : il n’y a plus de mémoire partagée. Chaque processeur a sa **propre mémoire** ($M/N$ cases chacun), et les processeurs communiquent en s’envoyant des valeurs par des **liens** directs. Relier chaque processeur à tous les autres (graphe complet, $N(N-1)/2$ liens) est trop coûteux : on utilise des réseaux **faiblement couplés**, où chaque processeur n’a que quelques voisins. Une valeur qui doit aller loin passe alors de voisin en voisin (routage), ce qui coûte des étapes.

- **chaîne (1D)** et **anneau** ;
- **grille (2D)** : le processeur $(i, j)$ est relié à ses voisins de ligne et de colonne ;
- **arbre binaire complet** : $d$ niveaux, $N = 2^d - 1$ processeurs ;
- **perfect shuffle** (« mélange parfait », comme on bat un jeu de cartes en intercalant les deux moitiés) : $N = 2^q$ processeurs ; $P_i$ est relié à $P_{2i}$ si $i < N/2$, et à $P_{2i+1-N}$ sinon. **Lecture en binaire** : l’écriture de $j$ est celle de $i$ **décalée circulairement d’un bit vers la gauche**. Exemple avec $N = 8$ : $P_3 = 011$ est relié à $P_6 = 110$ ; $P_5 = 101$ (ici $5 \ge 4$) est relié à $P_{2 \times 5 + 1 - 8} = P_3 = 011$. Si l’on ajoute des liens d’**échange** entre chaque processeur pair et son suivant ($P_0$–$P_1$, $P_2$–$P_3$…), on obtient le réseau **shuffle-exchange**, adapté au calcul parallèle de la **FFT** ;
- **hypercube** de dimension $q$ : $N = 2^q$ processeurs numérotés en binaire sur $q$ bits ; $P_i$ est relié à $P_j$ **si et seulement si** leurs numéros diffèrent d’**un seul bit**. Exemple avec $q = 3$ ($N = 8$, un cube) : $P_5 = 101$ est relié à $P_4 = 100$, $P_7 = 111$ et $P_1 = 001$ (on change un bit à la fois). Chaque nœud a donc $q = \log_2 N$ voisins, et deux nœuds quelconques sont à distance au plus $q$ (le nombre de bits qui diffèrent) ;

### Somme de $n$ nombres sur un arbre

On place les $n$ nombres sur les **feuilles** d’un arbre binaire de processeurs : $n/2$ feuilles (deux nombres chacune) et $\log_2 n$ niveaux.

1. Étape 1 : chaque feuille additionne ses deux nombres et envoie le résultat à son père.
2. Étapes suivantes : chaque nœud interne reçoit les sommes de ses deux fils, les additionne et transmet à son propre père.
3. Après $\log_2 n$ étapes, la **racine** détient la somme totale.

Avec $n = 8$ : 4 feuilles calculent 4 sommes partielles, puis 2 nœuds en font 2, puis la racine fait la dernière : 3 étapes ($\log_2 8 = 3$) au lieu de 7 additions successives en séquentiel.

```svg Somme sur un arbre de processeurs : chaque nœud additionne ce que lui envoient ses deux fils ; la racine a le résultat après log₂ n étapes
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 730 245" width="730"><path d="M67.5,204 L105.0,176" class="ln"/><path d="M142.5,204 L105.0,176" class="ln"/><path d="M217.5,204 L255.0,176" class="ln"/><path d="M292.5,204 L255.0,176" class="ln"/><path d="M367.5,204 L405.0,176" class="ln"/><path d="M442.5,204 L405.0,176" class="ln"/><path d="M517.5,204 L555.0,176" class="ln"/><path d="M592.5,204 L555.0,176" class="ln"/><path d="M105.0,144 L180.0,116" class="ln"/><path d="M255.0,144 L180.0,116" class="ln"/><path d="M405.0,144 L480.0,116" class="ln"/><path d="M555.0,144 L480.0,116" class="ln"/><path d="M180.0,84 L330.0,56" class="ln"/><path d="M480.0,84 L330.0,56" class="ln"/><circle cx="67.5" cy="220" r="16" class="box"/><text x="67.5" y="225" text-anchor="middle" class="small">3</text><circle cx="142.5" cy="220" r="16" class="box"/><text x="142.5" y="225" text-anchor="middle" class="small">1</text><circle cx="217.5" cy="220" r="16" class="box"/><text x="217.5" y="225" text-anchor="middle" class="small">4</text><circle cx="292.5" cy="220" r="16" class="box"/><text x="292.5" y="225" text-anchor="middle" class="small">1</text><circle cx="367.5" cy="220" r="16" class="box"/><text x="367.5" y="225" text-anchor="middle" class="small">5</text><circle cx="442.5" cy="220" r="16" class="box"/><text x="442.5" y="225" text-anchor="middle" class="small">9</text><circle cx="517.5" cy="220" r="16" class="box"/><text x="517.5" y="225" text-anchor="middle" class="small">2</text><circle cx="592.5" cy="220" r="16" class="box"/><text x="592.5" y="225" text-anchor="middle" class="small">6</text><circle cx="105.0" cy="160" r="16" class="acc"/><text x="105.0" y="165" text-anchor="middle" class="small">4</text><circle cx="255.0" cy="160" r="16" class="acc"/><text x="255.0" y="165" text-anchor="middle" class="small">5</text><circle cx="405.0" cy="160" r="16" class="acc"/><text x="405.0" y="165" text-anchor="middle" class="small">14</text><circle cx="555.0" cy="160" r="16" class="acc"/><text x="555.0" y="165" text-anchor="middle" class="small">8</text><text x="660" y="165" text-anchor="start" class="small">étape 1</text><circle cx="180.0" cy="100" r="16" class="acc"/><text x="180.0" y="105" text-anchor="middle" class="small">9</text><circle cx="480.0" cy="100" r="16" class="acc"/><text x="480.0" y="105" text-anchor="middle" class="small">22</text><text x="660" y="105" text-anchor="start" class="small">étape 2</text><circle cx="330.0" cy="40" r="16" class="acc"/><text x="330.0" y="45" text-anchor="middle" class="small">31</text><text x="660" y="45" text-anchor="start" class="small">étape 3</text></svg>
```

**Pour $m$ sommes** de $n$ nombres, on **pipeline** comme sur une chaîne de montage : dès que les feuilles ont transmis la première somme partielle, elles commencent la deuxième, pendant que le niveau au-dessus traite la première. La première somme sort après $\log_2 n$ étapes, puis il en sort **une à chaque étape** : durée totale $\log_2 n + (m - 1)$.

## Le modèle MIMD

C’est le modèle le plus général : $N$ processeurs, chacun avec son propre flot d’instructions et ses propres données. Ils communiquent soit par une **mémoire partagée** (avec les mêmes sous-classes EREW, CREW… que la PRAM), soit par un **réseau d’interconnexion** (anneau, grille, hypercube…).

Un algorithme MIMD s’écrit comme un ensemble de **processus** qui communiquent (par mémoire partagée ou par messages), en général $n$ processus pour $N \le n$ processeurs. Il faut alors résoudre plusieurs problèmes :

- le **placement** : quel processus sur quel processeur ? (problème NP-complet en général), décidé à l’avance (statique) ou pendant l’exécution (dynamique) ;
- l’**équilibrage de charge** : que tous les processeurs aient à peu près autant de travail ;
- **minimiser les communications** et leur routage, qui coûtent cher.

> [!exam] À retenir
> - EREW, CREW, ERCW, CRCW : E = exclusif, C = concurrent, d’abord la lecture puis l’écriture.
> - Diffusion en EREW : $\log_2 N$ étapes (doublement).
> - Hypercube : liaison si un seul bit diffère, $\log_2 N$ voisins.
> - Somme en arbre : $\log_2 n$ ; $m$ sommes pipelinées : $\log_2 n + m - 1$.
