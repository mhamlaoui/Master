@@ id=td-stations title="TD glouton, problème 1 : les stations-service"
Étant donné un trajet le long d’une route rectiligne, on veut s’arrêter le moins de fois possible pour faire le plein. On part de la position 0 avec le réservoir plein et on veut atteindre une destination à distance $\Delta$ ; un plein permet de parcourir au plus $\delta$. Il y a $n$ stations aux distances $d_1, \dots, d_n$ du départ.

1. Formaliser et modéliser le problème (forme d’une solution, validité, valeur, optimum).
2. Proposer un algorithme glouton.
3. Prouver son optimalité par déformation : transformer pas à pas une solution optimale $S^{(0)}$ en la solution gloutonne sans augmenter le nombre d’arrêts ($S^{(i)} \to S^{(i+1)}$).

@@ id=td-skis title="TD glouton, problème 2 : l’attribution des skis"
On a $n$ skieurs, le skieur $i$ mesure $r_i$, et $n$ paires de skis, la paire $j$ de longueur $s_j$. On donne une paire à chaque skieur ; si le skieur $i$ reçoit la paire $\alpha(i)$, on veut minimiser $\sum_{i=1}^n (r_i - s_{\alpha(i)})^2$.

1. Modéliser le problème : forme d’une solution, contraintes de validité, valeur, solution optimale.
2. Donner un exemple avec $n = 2$.
3. Deux stratégies gloutonnes : (a) les plus petits skis au plus petit skieur, les 2es plus petits au 2e plus petit, etc. ; (b) associer le skieur et les skis de plus petite différence de taille, puis recommencer sur le reste. Prouver l’optimalité ou donner un contre-exemple.

@@ id=ex-sac-130 title="Exemple du cours : sac à dos de capacité W = 130 kg"
Objets disponibles en autant d’exemplaires qu’on veut (sac à dos entier) :

| $i$ | $v_i$ | $w_i$ | $v_i / w_i$ |
|---|---|---|---|
| 1 | 4 | 33 | ≈ 0,121 |
| 2 | 5 | 49 | ≈ 0,102 |
| 3 | 6 | 60 | 0,100 |
| 4 | 2 | 32 | ≈ 0,063 |

On cherche à maximiser la valeur totale sans dépasser 130 kg.
