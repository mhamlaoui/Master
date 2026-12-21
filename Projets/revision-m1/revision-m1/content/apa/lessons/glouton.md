## Pourquoi les algorithmes gloutons ?

La programmation dynamique explore **tous** les sous-problèmes. Parfois, c’est inutile : il existe un critère simple qui indique directement le bon choix à chaque étape (« prendre la plus grosse pièce », « prendre la réunion qui finit le plus tôt »). Un algorithme **glouton** applique ce critère sans jamais revenir en arrière. C’est très rapide, mais **dangereux** : un choix qui semble bon sur le moment peut mener à une mauvaise solution. Tout l’enjeu est donc de **prouver** qu’un glouton est optimal, ou de trouver un **contre-exemple**.

## La méthode gloutonne

Dans un problème d’optimisation combinatoire, on **construit la solution incrémentalement** en faisant à chaque étape le **choix localement le meilleur**, sans jamais revenir en arrière. On n’explore qu’une petite partie des solutions : c’est rapide, mais il faut **prouver** que des choix localement optimaux mènent à une solution globalement optimale.

| Méthode | Principe | Forme |
|---|---|---|
| diviser pour régner | sous-problèmes **indépendants**, combinés | récursif |
| programmation dynamique | sous-problèmes **redondants**, mémorisés | récursif puis itératif |
| glouton | un choix à chaque étape, solution construite pas à pas | itératif |

> [!def] Les deux propriétés qui garantissent l’optimalité
> - **Sous-structure optimale** (dépend du **problème**) : une solution optimale contient des solutions optimales de sous-problèmes.
> - **Choix glouton** (dépend de l’**algorithme**) : il existe une solution optimale qui **commence par le choix glouton**.

## Les emplois du temps (sélection d’activités)

$n$ évènements, le $i$-ème débute à $d_i$ et finit à $f_i$ ; $i$ et $j$ sont **incompatibles** si $d_i \le d_j < f_i$ ou $d_j \le d_i < f_j$. Objectif : un **maximum** d’évènements compatibles. Une solution $S = \{i_1, \dots, i_p\}$ ordonnée dans le temps est valide si $f_{i_k} \le d_{i_{k+1}}$ ; sa valeur est $p$.

**Glouton** : trier par **date de fin croissante** (puis par début), et prendre chaque évènement compatible avec le dernier choisi.

**L’intuition** : choisir l’évènement qui **libère la salle le plus tôt** laisse le plus de temps possible pour les suivants.

```svg Huit évènements triés par date de fin : le glouton prend A (fin 4), puis D (début 5), puis H (début 8)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 250" width="640"><path d="M60,20 L60,238" class="ln dash" style="stroke-opacity:0.3"/><text x="60" y="14" text-anchor="middle" class="small">0</text><path d="M100,20 L100,238" class="ln dash" style="stroke-opacity:0.3"/><text x="100" y="14" text-anchor="middle" class="small">1</text><path d="M140,20 L140,238" class="ln dash" style="stroke-opacity:0.3"/><text x="140" y="14" text-anchor="middle" class="small">2</text><path d="M180,20 L180,238" class="ln dash" style="stroke-opacity:0.3"/><text x="180" y="14" text-anchor="middle" class="small">3</text><path d="M220,20 L220,238" class="ln dash" style="stroke-opacity:0.3"/><text x="220" y="14" text-anchor="middle" class="small">4</text><path d="M260,20 L260,238" class="ln dash" style="stroke-opacity:0.3"/><text x="260" y="14" text-anchor="middle" class="small">5</text><path d="M300,20 L300,238" class="ln dash" style="stroke-opacity:0.3"/><text x="300" y="14" text-anchor="middle" class="small">6</text><path d="M340,20 L340,238" class="ln dash" style="stroke-opacity:0.3"/><text x="340" y="14" text-anchor="middle" class="small">7</text><path d="M380,20 L380,238" class="ln dash" style="stroke-opacity:0.3"/><text x="380" y="14" text-anchor="middle" class="small">8</text><path d="M420,20 L420,238" class="ln dash" style="stroke-opacity:0.3"/><text x="420" y="14" text-anchor="middle" class="small">9</text><path d="M460,20 L460,238" class="ln dash" style="stroke-opacity:0.3"/><text x="460" y="14" text-anchor="middle" class="small">10</text><path d="M500,20 L500,238" class="ln dash" style="stroke-opacity:0.3"/><text x="500" y="14" text-anchor="middle" class="small">11</text><rect x="100" y="28" width="120" height="18" rx="4" class="ok"/><text x="46" y="42" text-anchor="end" class="small">A</text><rect x="180" y="54" width="80" height="18" rx="4" class="box2"/><text x="46" y="68" text-anchor="end" class="small">B</text><rect x="60" y="80" width="240" height="18" rx="4" class="box2"/><text x="46" y="94" text-anchor="end" class="small">C</text><rect x="260" y="106" width="80" height="18" rx="4" class="ok"/><text x="46" y="120" text-anchor="end" class="small">D</text><rect x="180" y="132" width="240" height="18" rx="4" class="box2"/><text x="46" y="146" text-anchor="end" class="small">E</text><rect x="260" y="158" width="160" height="18" rx="4" class="box2"/><text x="46" y="172" text-anchor="end" class="small">F</text><rect x="300" y="184" width="160" height="18" rx="4" class="box2"/><text x="46" y="198" text-anchor="end" class="small">G</text><rect x="380" y="210" width="120" height="18" rx="4" class="ok"/><text x="46" y="224" text-anchor="end" class="small">H</text><text x="520" y="60" class="small t-ok">choisis :</text><text x="520" y="78" class="small t-ok">A, D, H</text></svg>
```

Déroulé : A finit le premier (4) → choisi. B (début 3), C (0) commencent avant 4 → rejetés. D commence à 5 ≥ 4 → choisi (fin 7). E, F, G commencent avant 7 → rejetés. H commence à 8 ≥ 7 → choisi. Résultat : **3 évènements**, et on ne peut pas faire mieux.

> [!thm] Preuve d’optimalité par déformation (échange)
> Soit $S = \{i_1, \dots, i_p\}$ la solution gloutonne et $S_0 = \{j_1, \dots, j_q\}$ une solution optimale ($q \ge p$). On construit $S_l = \{i_1, \dots, i_l, j_{l+1}, \dots, j_q\}$.
> - **Récurrence** : si $S_l$ est valide et optimale, $S_{l+1}$ l’est aussi. Le glouton a choisi $i_{l+1}$ qui finit **le plus tôt** parmi les évènements compatibles avec $i_l$ ; or $j_{l+1}$ en fait partie, donc $f_{i_{l+1}} \le f_{j_{l+1}} \le d_{j_{l+2}}$ : on peut remplacer $j_{l+1}$ par $i_{l+1}$. Même nombre d’évènements $q$.
> - **Fin** : $S_p = \{i_1, \dots, i_p, j_{p+1}, \dots, j_q\}$ est optimale. Si $q > p$, $j_{p+1}$ serait compatible avec $i_p$ et le glouton l’aurait ajouté : contradiction. Donc $p = q$ et $S$ est optimale. ∎

Complexité : tri en $\Theta(n \log n)$ puis parcours en $\Theta(n)$.

> [!warn] Les mauvais critères
> Prendre l’évènement qui **commence** le plus tôt, ou le plus **court**, ne marche pas en général (un évènement très long qui commence tôt bloque tout).

## Le rendu de monnaie

Système $\{1, 5, 10, 20, 50\}$ ; rendre $m$ avec le **moins de pièces** possible. **Glouton** : prendre la plus grande pièce $\le m$, recommencer. $m = 89$ : $50 + 20 + 10 + 5 + 1 + 1 + 1 + 1$ (8 pièces).

- **Sous-structure optimale** : si $S$ est optimale pour $m$, $S \setminus \{i_1\}$ est optimale pour $m - i_1$ (sinon on améliorerait $S$).
- **Choix glouton** : il faut montrer qu’une solution optimale contient toujours la plus grande pièce $\le m$. On commence par remarquer ce qu’une solution optimale **ne contient jamais** :
  - 5 pièces de 1 (on les remplacerait par une pièce de 5 : moins de pièces) ; donc au plus 4 pièces de 1 ;
  - 2 pièces de 5 (remplaçables par une de 10) ; donc au plus 1 pièce de 5 ;
  - 2 pièces de 10 (une de 20) ; donc au plus 1 pièce de 10 ;
  - 3 pièces de 20, ni 10 + 20 + 20 (remplaçables par 50 + 10, ou par 50) ; donc au plus 2 pièces de 20, et pas avec une de 10.

  On en déduit le **montant maximal** qu’une solution optimale peut atteindre **sans** une pièce donnée : sans pièce de 5, au plus $4 \times 1 = 4$ ; sans pièce de 10, au plus $4 + 5 = 9$ ; sans pièce de 20, au plus $9 + 10 = 19$ ; sans pièce de 50, au plus $4 + 5 + 20 + 20 = 49$. Par exemple, pour $m = 89 \ge 50$, une solution optimale ne peut pas se passer de la pièce de 50 (sans elle, on ne dépasse pas 49) : elle commence donc par 50, comme le glouton.
- **Preuve** par récurrence sur le nombre $p$ de pièces d’une solution optimale, en combinant les deux propriétés.

> [!warn] Contre-exemple : $\{1, 4, 6\}$ et $m = 8$
> Le glouton donne $6 + 1 + 1$ (3 pièces) alors que $4 + 4$ (2 pièces) est meilleur : la propriété du choix glouton n’est pas vérifiée. On utilise alors la programmation dynamique : $N(m) = 1 + \min_{c \le m} N(m - c)$.

## L’algorithme de Dijkstra

Plus courts chemins depuis une **source** $s$ dans un graphe orienté pondéré à **poids positifs ou nuls**.

```text
d[v] ← ∞ pour tout v ; d[s] ← 0 ; p[v] ← s
E ← ∅ ; F ← V
tant que F ≠ ∅ :
    u ← sommet de F tel que d[u] est minimal        // le choix glouton
    F ← F \ {u} ; E ← E ∪ {u}
    pour chaque successeur v de u :
        si d[v] > d[u] + w(u, v) :                   // relâchement
            d[v] ← d[u] + w(u, v) ; p[v] ← u
```

> [!ex] Dijkstra déroulé depuis $s$

```automaton
%% Le graphe de l’exemple (poids sur les arcs)
state s @ 0,0.5 initial mark
state a @ 1,0
state b @ 1,1
state c @ 2,0
state t @ 3,0.5
s -> a : 4
s -> b : 1
b -> a : 2
b -> c : 5
a -> c : 1
a -> t : 6
c -> t : 3
```

```grid
%% Valeurs de d après chaque extraction (en vert : le sommet extrait, dont la distance est définitive)
head: extrait d(s) d(a) d(b) d(c) d(t)
side: départ 1 2 3 4 5
· 0 ∞ ∞ ∞ ∞
s 0 4 1 ∞ ∞
b 0 3 1 6 ∞
a 0 3 1 4 9
c 0 3 1 4 7
t 0 3 1 4 7
ok: 1,1 2,3 3,2 4,4 5,5
```

Lecture : en extrayant $b$ (distance 1), on relâche $b 	o a$ : $1 + 2 = 3 < 4$, donc $d(a)$ passe à 3 (le détour par $b$ est plus court que l’arc direct). Puis $a$ améliore $c$ ($3 + 1 = 4 < 6$), et $c$ améliore $t$ ($4 + 3 = 7 < 9$). Plus court chemin vers $t$ : $s 	o b 	o a 	o c 	o t$, de longueur 7 (on le lit à l’envers avec les prédécesseurs : $p[t] = c$, $p[c] = a$, $p[a] = b$, $p[b] = s$).

- $p[v]$ est le **prédécesseur** de $v$ sur un plus court chemin ; on reconstruit le chemin récursivement : `Chemin(p, s, u) : si u ≠ s : Chemin(p, s, p[u]) ; afficher u` ;
- **coût** avec un tableau : $|V|$ extractions du minimum en $O(|V|)$ + $|A|$ relâchements en $O(1)$, soit $O(|V|^2)$ ; avec un tas : $O((|V| + |A|) \log |V|)$.

> [!thm] Invariant
> Au début de chaque tour : $F = V \setminus E$ et $d[u] = \delta(s, u)$ pour tout $u \in E$. Quand $u$ est extrait, tout chemin de $s$ à $u$ doit **sortir** de $E$ ; le minimum de $d$ sur $F$ est la longueur minimale d’un chemin qui sort de $E$, donc $\delta(s, u) \ge d[u]$ ; et $d[u]$ est la longueur d’un vrai chemin, donc $\delta(s, u) \le d[u]$.

> [!warn] Poids négatifs
> Avec un arc de poids négatif, l’invariant tombe (un détour par un arc négatif peut raccourcir un chemin déjà « fixé ») : il faut Bellman-Ford.

> [!exam] À retenir
> - Glouton = choix local, itératif ; optimalité à prouver (sous-structure optimale + choix glouton, ou déformation).
> - Activités : fin la plus tôt, $\Theta(n \log n)$.
> - Monnaie : glouton optimal pour $\{1, 5, 10, 20, 50\}$, faux pour $\{1, 4, 6\}$ ($m = 8$).
> - Dijkstra : minimum de $d$ sur $F$, relâchement, $O(|V|^2)$, poids positifs.
