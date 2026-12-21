@@ ch=tdglouton lv=1 src="TD glouton"
Que faut-il pour montrer qu’une stratégie gloutonne n’est pas optimale ?
@ok Un seul contre-exemple
@no Une preuve par récurrence
@no Beaucoup d’exemples où elle échoue souvent
@no Montrer qu’elle est en Θ(n²)
@x

@@ ch=tdglouton lv=2 src="TD glouton"
Pièces 1, 3, 4 et somme 6 : combien de pièces rend le glouton ?
@num 3
@x
4 + 1 + 1, alors que 3 + 3 suffit.

@@ ch=tdglouton lv=1 src="TD stations" ctx=td-stations
Stations-service : quel est le choix glouton ?
@ok La station atteignable la plus éloignée
@no La station-service la plus proche géographiquement
@no La station-service la moins chère de toutes
@no Une station sur deux
@x

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
À quelle condition existe-t-il une solution au problème des stations ?
@ok $d_1 \le \delta$, $d_{i+1} - d_i \le \delta$ pour tout $i$, et $\Delta - d_n \le \delta$
@no $\Delta \le \delta$
@no $n \ge \Delta / \delta$ nécessairement, dans absolument tous les cas possibles
@no Toujours
@x

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
$\Delta = 100$, $\delta = 40$, stations à 20, 35, 50, 70, 85. Combien d’arrêts fait le glouton ?
@num 2
@x
Stations 2 (35 km) et 4 (70 km).

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
Même exemple : quelle est la première station choisie par le glouton (son numéro) ?
@num 2
@x
d₃ = 50 > 40.

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
Complexité de l’algorithme glouton des stations (stations triées) ?
@ok $\Theta(n)$
@no $\Theta(n^2)$
@no $\Theta(n \log n)$
@no $\Theta(2^n)$
@x
L’indice j ne recule jamais.

@@ ch=tdglouton lv=3 src="TD stations" ctx=td-stations
Dans la preuve, pourquoi a-t-on $d_{s_1^g} < d_{s_2^{(0)}}$ ?
@ok Sinon $s_2^{(0)}$ serait atteignable depuis le départ et on aurait une solution en $k - 1$ arrêts
@no Parce que le glouton va le plus loin possible
@no Parce que les indices sont croissants par définition
@no Parce que $\delta > 0$
@x

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
Pourquoi $S^{(1)} = [s_1^g, s_2^{(0)}, \dots]$ est-elle optimale dès qu’elle est valide ?
@ok Elle a la même longueur $k$ que la solution optimale
@no Parce qu’elle procède de manière purement gloutonne
@no Parce qu’elle comporte strictement moins d’arrêts au total
@no Elle ne l’est pas toujours
@x

@@ ch=tdglouton lv=2 src="TD stations" ctx=td-stations
Le glouton « station la plus lointaine » reste-t-il optimal sur une carte en deux dimensions ?
@faux
@x
En 1D, s’arrêter plus loin donne un rayon d’action qui contient l’ancien ; en 2D, on peut finir dans une impasse.

@@ ch=tdglouton lv=1 src="TD skis" ctx=td-skis
Quelle est la forme d’une solution au problème des skis ?
@ok Une permutation α de {1, …, n}
@no Un sous-ensemble de skis
@no Une liste préalablement triée de tailles
@no Un nombre
@x

@@ ch=tdglouton lv=2 src="TD skis" ctx=td-skis
Skieurs (160, 180), skis (140, 165) : valeur de la stratégie « trier et apparier » ?
@num 625
@x
$20^2 + 15^2$.

@@ ch=tdglouton lv=2 src="TD skis" ctx=td-skis
Même exemple : valeur de la stratégie « meilleur couple d’abord » ?
@num 1625
@x
$5^2 + 40^2$.

@@ ch=tdglouton lv=2 src="TD skis" ctx=td-skis
Quelle stratégie est optimale pour les skis ?
@ok Trier skieurs et skis et les apparier dans l’ordre
@no Fixer tout d’abord le couple ayant l’écart minimal
@no Donner systématiquement les plus longs skis au plus petit skieur
@no Aucune stratégie gloutonne
@x

@@ ch=tdglouton lv=2 src="TD skis" ctx=td-skis
Complexité de la stratégie (a) ?
@ok $\Theta(n \log n)$
@no $\Theta(n)$
@no $\Theta(n^3)$
@no $\Theta(n!)$
@x
Deux tris.

@@ ch=tdglouton lv=3 src="TD skis" ctx=td-skis
Après l’échange des skis des skieurs $i+1$ et $j$, que vaut $V(\omega_i) - V(\omega_{i+1})$ ?
@ok $2(r_j - r_{i+1})(s_{\omega_i(i+1)} - s_{i+1})$
@no $(r_j - r_{i+1})^2$
@no $2(r_j + r_{i+1})(s_{\omega_i(i+1)} + s_{i+1})$
@no $0$
@x
Les carrés s’annulent, il reste les doubles produits.

@@ ch=tdglouton lv=3 src="TD skis" ctx=td-skis
Pourquoi ne conclut-on pas $V(\omega_{i+1}) < V(\omega_i)$ ?
@ok $\omega_i$ est déjà optimale : on obtient l’égalité
@no Parce que la différence obtenue est toujours négative
@no Parce que les termes au carré finissent par s’annuler
@no On le conclut
@x

@@ ch=tdglouton lv=2 src="TD skis" ctx=td-skis
Pourquoi peut-on supposer skieurs et skis triés ?
@ok Renuméroter ne change pas le problème, et (a) devient l’identité
@no Parce que l’énoncé du problème les fournit déjà tous triés d’avance
@no Pour réduire la complexité
@no Ce n’est pas permis
@x

@@ ch=tdglouton lv=3 src="TD skis" ctx=td-skis
Rédigez la preuve d’optimalité de la stratégie (a) pour les skis.
@model
Quitte à renuméroter, $r$ et $s$ sont croissants et (a) est l’identité. Soit $\omega_0$ optimale (il y a $n!$ permutations, donc une optimale). Hypothèse : $\omega_i$ optimale et égale à l’identité sur ses $i$ premières cases. Le ski $i+1$ est chez un skieur $j \ge i+1$. Si $j = i+1$, $\omega_{i+1} = \omega_i$. Sinon on échange les skis des skieurs $i+1$ et $j$ : c’est encore une permutation, et $V(\omega_i) - V(\omega_{i+1}) = 2(r_j - r_{i+1})(s_{\omega_i(i+1)} - s_{i+1}) \ge 0$ car $j > i+1$ et $\omega_i(i+1) > i+1$. Comme $\omega_i$ est optimale, il y a égalité et $\omega_{i+1}$ est optimale. Par récurrence, $\omega_n$ = identité est optimale.
