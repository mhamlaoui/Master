## Découper le problème

Un problème est découpé en sous-problèmes **indépendants**, résolus simultanément, dont les solutions sont ensuite **combinées**. La démarche ressemble à « diviser pour régner » (algorithmes récursifs, entités indépendantes) ; la combinaison pose le problème des **échanges** entre unités de calcul.

Deux sources de parallélisme :

- **parallélisme de données** : la même opération sur des éléments différents (les itérations indépendantes d’une boucle `for`, par exemple 250 cases d’un tableau de 1000 par thread) ;
- **parallélisme fonctionnel** (ou de contrôle, de tâches) : des tâches **différentes** et indépendantes en même temps (un thread gère le réseau, un autre l’affichage).

## Le graphe de précédence

> [!def] Graphe de précédence
> Graphe orienté sans cycle : les **nœuds** sont les opérations, un **arc** de A vers B signifie que B ne peut commencer qu’après A (B utilise le résultat de A). Il définit un **ordre partiel** : les opérations non ordonnées sont indépendantes et peuvent s’exécuter en parallèle.

On en déduit :

- le **chemin critique** (plus long chemin) : nombre d’opérations nécessairement séquentielles, **borne inférieure** du temps parallèle, même avec une infinité de processeurs ;
- la **largeur** : nombre maximal d’opérations simultanées, donc le nombre de processeurs utiles.

> [!ex] Produit de $n$ éléments
> Écrit `P := P * a[i]` dans une boucle, le graphe est une **chaîne** : $O(n)$, rien à paralléliser. Mais la multiplication est **associative** : on multiplie les éléments deux à deux dans un **arbre binaire**. Niveau 1 : $n/2$ produits en parallèle, niveau 2 : $n/4$… Le chemin critique vaut $\lceil \log_2 n \rceil$, avec $n/2$ processeurs. Pour $n = 16$ : hauteur 4.

```svg Réduction en arbre de 8 nombres : 4 additions simultanées, puis 2, puis 1 ; le chemin critique ne compte que log₂ 8 = 3 étapes
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 730 245" width="730"><path d="M67.5,204 L105.0,176" class="ln"/><path d="M142.5,204 L105.0,176" class="ln"/><path d="M217.5,204 L255.0,176" class="ln"/><path d="M292.5,204 L255.0,176" class="ln"/><path d="M367.5,204 L405.0,176" class="ln"/><path d="M442.5,204 L405.0,176" class="ln"/><path d="M517.5,204 L555.0,176" class="ln"/><path d="M592.5,204 L555.0,176" class="ln"/><path d="M105.0,144 L180.0,116" class="ln"/><path d="M255.0,144 L180.0,116" class="ln"/><path d="M405.0,144 L480.0,116" class="ln"/><path d="M555.0,144 L480.0,116" class="ln"/><path d="M180.0,84 L330.0,56" class="ln"/><path d="M480.0,84 L330.0,56" class="ln"/><circle cx="67.5" cy="220" r="16" class="box"/><text x="67.5" y="225" text-anchor="middle" class="small">3</text><circle cx="142.5" cy="220" r="16" class="box"/><text x="142.5" y="225" text-anchor="middle" class="small">1</text><circle cx="217.5" cy="220" r="16" class="box"/><text x="217.5" y="225" text-anchor="middle" class="small">4</text><circle cx="292.5" cy="220" r="16" class="box"/><text x="292.5" y="225" text-anchor="middle" class="small">1</text><circle cx="367.5" cy="220" r="16" class="box"/><text x="367.5" y="225" text-anchor="middle" class="small">5</text><circle cx="442.5" cy="220" r="16" class="box"/><text x="442.5" y="225" text-anchor="middle" class="small">9</text><circle cx="517.5" cy="220" r="16" class="box"/><text x="517.5" y="225" text-anchor="middle" class="small">2</text><circle cx="592.5" cy="220" r="16" class="box"/><text x="592.5" y="225" text-anchor="middle" class="small">6</text><circle cx="105.0" cy="160" r="16" class="acc"/><text x="105.0" y="165" text-anchor="middle" class="small">4</text><circle cx="255.0" cy="160" r="16" class="acc"/><text x="255.0" y="165" text-anchor="middle" class="small">5</text><circle cx="405.0" cy="160" r="16" class="acc"/><text x="405.0" y="165" text-anchor="middle" class="small">14</text><circle cx="555.0" cy="160" r="16" class="acc"/><text x="555.0" y="165" text-anchor="middle" class="small">8</text><text x="660" y="165" text-anchor="start" class="small">étape 1</text><circle cx="180.0" cy="100" r="16" class="acc"/><text x="180.0" y="105" text-anchor="middle" class="small">9</text><circle cx="480.0" cy="100" r="16" class="acc"/><text x="480.0" y="105" text-anchor="middle" class="small">22</text><text x="660" y="105" text-anchor="start" class="small">étape 2</text><circle cx="330.0" cy="40" r="16" class="acc"/><text x="330.0" y="45" text-anchor="middle" class="small">31</text><text x="660" y="45" text-anchor="start" class="small">étape 3</text></svg>
```

On note les algorithmes parallèles avec `faire étapes i à j en parallèle` (ou `co ... oc`) et `pour i := 1 à n faire en parallèle`.

## Grain et degré

> [!def] Grain
> Taille moyenne des tâches élémentaires. Il doit être adapté à la machine : si lancer une tâche coûte cher, des tâches trop petites ralentissent tout. Si le grain est un programme entier, on fait du système réparti.

> [!def] Degré de parallélisme
> Nombre de processeurs utilisables à un moment donné (degré 1 pour les parties séquentielles). Le degré **maximal** borne le nombre de processeurs utiles ; s’il dépasse nettement le degré **moyen**, des processeurs seront inactifs une partie du temps.

```mermaid
%% Graphe de précédence de l’exemple : T3 attend T1 et T2 ; découper T2 libère du parallélisme
flowchart TB
  subgraph apres [T2 découpée]
    B21[T2,1 : 1] --> B22[T2,2 : 1]
    B21 --> B23[T2,3 : 1]
    B1[T1 : 1] --> B3[T3 : 1]
    B22 --> B3
    B23 --> B3
  end
  subgraph avant [Sans découpage]
    A1[T1 : 1] --> A3[T3 : 1]
    A2[T2 : 3] --> A3
  end
  classDef acc fill:#fffff6,stroke:#00000e
  class A2,B21,B22,B23 acc
```

> [!ex] L’effet du découpage (cours)
> Trois tâches : $T_1$ dure $1\,T_{exe}$, $T_2$ dure $3\,T_{exe}$, $T_3$ dure $1\,T_{exe}$ et ne peut commencer qu’après $T_1$ **et** $T_2$. Le temps de lancement est négligeable. En séquentiel : $1 + 3 + 1 = 5\,T_{exe}$.
> - **Sans découpage**, sur 2 processeurs : $T_1$ et $T_2$ démarrent ensemble ; $T_3$ doit attendre la fin de $T_2$ (instant 3), puis dure 1. Total $T_p = 4\,T_{exe}$. Accélération $S = 5/4 = 1{,}25$, efficacité $E = 1{,}25/2 = 5/8$ (le 1ᵉʳ processeur attend 2 unités sans rien faire).
> - **En coupant $T_2$** en trois morceaux d’une unité, $T_{2,1}$ suivi de $T_{2,2}$ et $T_{2,3}$ (ces deux derniers indépendants) : instant 0–1, $T_1$ et $T_{2,1}$ ; instant 1–2, $T_{2,2}$ et $T_{2,3}$ ; instant 2–3, $T_3$. Total $3\,T_{exe}$, accélération $5/3 \approx 1{,}67$, efficacité $5/6$.
> Le bon découpage améliore l’accélération **et** l’efficacité. L’ordonnancement (au plus tôt, au plus tard) change le nombre de processeurs nécessaires, donc l’efficacité.

Bilan :

- plus il y a de tâches, plus le grain est fin et plus le degré de parallélisme est élevé ;
- une tâche doit être assez grosse pour que son temps de lancement $T_l$ soit négligeable devant son temps d’exécution $T_{exe}$ ;
- les tâches simultanées doivent avoir des durées voisines ;
- sur mémoire distribuée, il faut aussi **placer** les tâches pour minimiser calculs, attentes **et** communications (le placement optimal est un problème NP-complet).

## Répartir les données

Quand les données sont plus nombreuses que les processeurs, on les distribue régulièrement : pour une matrice $n \times n$ sur $p$ processeurs, chacun est **propriétaire** de $n/p$ lignes et responsable des calculs qui les concernent. Trois schémas classiques, illustrés avec 8 lignes sur 2 processeurs :

- **par blocs** : P0 a les lignes 0 à 3, P1 les lignes 4 à 7 (des morceaux contigus) ;
- **cyclique** : P0 a les lignes 0, 2, 4, 6 et P1 les lignes 1, 3, 5, 7 (on distribue comme des cartes) ;
- **par blocs cycliques** : on distribue des paquets de $k$ lignes à tour de rôle (avec $k = 2$ : P0 a 0, 1, 4, 5 et P1 a 2, 3, 6, 7).

Le cyclique équilibre mieux la charge quand le travail varie d’une ligne à l’autre (par exemple une matrice triangulaire, où les dernières lignes sont plus longues).

Sur une machine SIMD, la synchronisation est implicite (horloge commune). Sur une machine **MIMD**, le programmeur doit synchroniser : si `b[i]` dépend de `a[i-1]` et `a[i+1]`, tous les processeurs doivent avoir fini de calculer `a` avant que l’un d’eux commence `b` (une barrière entre les deux boucles).

## Les conditions de Bernstein

Pour une instruction (ou une séquence) $S$, on note $L(S)$ les variables **lues** et $M(S)$ les variables **modifiées**.

> [!thm] Conditions de Bernstein
> Deux séquences $S_1$ puis $S_2$ peuvent s’exécuter en parallèle si et seulement si :
> - $M(S_1) \cap L(S_2) = \emptyset$ (sinon **dépendance vraie**, RAW : $S_2$ lit après que $S_1$ a écrit) ;
> - $L(S_1) \cap M(S_2) = \emptyset$ (sinon **anti-dépendance**, WAR : $S_2$ écrit après que $S_1$ a lu) ;
> - $M(S_1) \cap M(S_2) = \emptyset$ (sinon **dépendance de sortie**, WAW : les deux écrivent).

> [!ex] Dépendance entre itérations
> `pour i = 1 à n-1 : a[i] = a[i-1] + b[i]`
> Prenons deux itérations successives : $S_j$ est `a[j] = a[j-1] + b[j]` et $S_{j+1}$ est `a[j+1] = a[j] + b[j+1]`.
> - $M(S_j) = \{a[j]\}$, $L(S_j) = \{a[j-1], b[j]\}$ ;
> - $M(S_{j+1}) = \{a[j+1]\}$, $L(S_{j+1}) = \{a[j], b[j+1]\}$.
>
> Alors $M(S_j) \cap L(S_{j+1}) = \{a[j]\} \neq \emptyset$ : la première condition est violée, c’est une **dépendance vraie** (l’itération $j+1$ a besoin du résultat de l’itération $j$). Elle est dite **portée par la boucle**, car elle relie deux itérations différentes. On ne peut pas exécuter ces itérations en parallèle telles quelles.
> C’est exactement le cas de la suite de Fibonacci du TD 1 : `tab[i] = tab[i-1] + tab[i-2]` en `parallel for` donne un **résultat faux**, car un thread calcule `tab[20]` avant que `tab[18]` et `tab[19]` soient prêts.

On peut parfois **réécrire** une boucle pour séparer une partie parallélisable (calculs indépendants) d’une partie qui garde une dépendance temporelle (à laisser séquentielle).

## Le coût des communications

Sur une machine à mémoire distribuée, si deux tâches dépendantes sont sur des processeurs différents, le résultat de la première doit être **envoyé** à la seconde. Le meilleur temps vient d’un compromis : minimiser les calculs, les attentes et les communications. Optimisations : déplacer des tâches pour réduire les communications, réordonner les tâches d’un processeur pour qu’il communique pendant qu’il calcule.

> [!exam] À retenir
> - Chemin critique = borne inférieure du temps ; largeur = processeurs utiles.
> - Somme/produit de $n$ éléments en arbre : $\lceil\log_2 n\rceil$ étapes, $n/2$ processeurs.
> - Bernstein : RAW (vraie), WAR (anti), WAW (sortie).
> - Fibonacci en `parallel for` : faux, dépendance vraie entre itérations.
