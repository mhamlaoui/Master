## Ce que travaille ce TD

L’algorithme des **k plus proches voisins** (k-NN) classe un nouveau point en regardant les points connus qui lui ressemblent le plus. Ce TD montre, sur un exemple médical, le piège principal de cet algorithme : la **distance dépend de l’échelle des variables**, et une variable mesurée en grands nombres écrase les autres. On le voit en refaisant le même calcul avant et après **normalisation**.

> [!tip] La méthode en trois étapes
> 1. **Distance** : calculer la distance euclidienne entre le nouveau point et **chaque** point connu :
>
> $$
> d(a, b) = \sqrt{\sum_{j=1}^{n} (a_j - b_j)^2}
> $$
>
>    (en 2D : $\sqrt{(\text{écart en } x_1)^2 + (\text{écart en } x_2)^2}$, c’est Pythagore).
> 2. **Sélection** : ranger les points du plus proche au plus loin et garder les $k$ premiers.
> 3. **Vote** : la classe prédite est la classe majoritaire parmi ces $k$ voisins.

## L’énoncé

> [!enonce] Exercice — Diagnostic de tumeurs
> Un centre hospitalier classe des tumeurs comme **bénignes** ($y = 0$) ou **malignes** ($y = 1$) avec deux biomarqueurs :
> - $x_1$ : rayon moyen du noyau cellulaire (en µm, typiquement entre 5 et 30) ;
> - $x_2$ : aire de la tumeur (en mm², typiquement entre 100 et 2 500).
>
> Base d’apprentissage ($m = 4$) : $P_1 = (10, 200)$ bénigne ; $P_2 = (12, 300)$ bénigne ; $P_3 = (22, 500)$ maligne ; $P_4 = (25, 600)$ maligne. Un nouveau patient $Q = (12, 420)$ se présente.
>
> 1. **Données brutes** ($k = 1$ et $k = 3$) : (a) calculer $d(Q, P_1), \dots, d(Q, P_4)$ ; (b) donner la classe prédite pour $k = 1$, puis $k = 3$ ; (c) quelle variable domine numériquement le calcul de la distance ? Quel biais cela induit-il ?
> 2. **Normalisation min-max** $x'_j = \dfrac{x_j - \min(x_j)}{\max(x_j) - \min(x_j)}$ : (a) déterminer $\min$ et $\max$ de $x_1$ et $x_2$ ; (b) normaliser $P_1, \dots, P_4$ et $Q$ ; (c) recalculer les distances $d'(Q, P_i)$ ; (d) donner la nouvelle classe pour $k = 1$ et $k = 3$. L’algorithme a-t-il changé d’avis ? Pourquoi ?
> 3. **Analyse** : pourquoi choisit-on des valeurs impaires de $k$ en classification binaire ?

## 1. Classification sur les données brutes

**(a) Distances.** Pour chaque point, on calcule l’écart en $x_1$, l’écart en $x_2$, on les met au carré, on additionne et on prend la racine.

| Point | écart $x_1$ | écart $x_2$ | somme des carrés | distance |
|---|---|---|---|---|
| $P_1 = (10, 200)$ | $12 - 10 = 2$ | $420 - 200 = 220$ | $4 + 48\,400 = 48\,404$ | $\approx 220{,}01$ |
| $P_2 = (12, 300)$ | $0$ | $120$ | $0 + 14\,400 = 14\,400$ | $120{,}00$ |
| $P_3 = (22, 500)$ | $-10$ | $-80$ | $100 + 6\,400 = 6\,500$ | $\approx 80{,}62$ |
| $P_4 = (25, 600)$ | $-13$ | $-180$ | $169 + 32\,400 = 32\,569$ | $\approx 180{,}47$ |

Classement du plus proche au plus loin : $P_3$ (80,62) $<$ $P_2$ (120) $<$ $P_4$ (180,47) $<$ $P_1$ (220,01).

**(b) Classe prédite.**

- $k = 1$ : le plus proche voisin est $P_3$, maligne : **maligne**.
- $k = 3$ : les trois plus proches sont $P_3$ (maligne), $P_2$ (bénigne), $P_4$ (maligne) : 2 voix contre 1, **maligne**.

**(c) Variable dominante.** Regardons la colonne « somme des carrés » : pour $P_1$, l’écart d’aire pèse $48\,400$ et l’écart de rayon seulement $4$. Les aires se comptent en centaines, les rayons en unités : un écart de quelques dizaines de mm² pèse des milliers, un écart de quelques µm pèse quelques unités. L’algorithme décide donc **presque uniquement sur l’aire** et ignore le rayon du noyau, alors que celui-ci est médicalement tout aussi important. C’est le **biais d’échelle** : la variable qui a les plus grands nombres gagne, quelle que soit son importance réelle.

```svg À gauche, les données brutes : l’axe de l’aire domine et Q semble proche de P₃. À droite, après min-max : les deux variables pèsent autant et Q est tout près de P₂
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 290" width="560"><path d="M40,220 L240,220" class="ln"/><path d="M40,220 L40,40" class="ln"/><text x="240" y="236" text-anchor="end" class="small">rayon</text><text x="44" y="34" class="small">aire</text><circle cx="61.1" cy="202.0" r="7" class="ok"/><text x="71.1" y="194.0" class="small">P₁</text><circle cx="82.1" cy="166.0" r="7" class="ok"/><text x="92.1" y="158.0" class="small">P₂</text><circle cx="187.4" cy="94.0" r="7" class="ko"/><text x="197.4" y="86.0" class="small">P₃</text><circle cx="218.9" cy="58.0" r="7" class="ko"/><text x="228.9" y="50.0" class="small">P₄</text><circle cx="82.1" cy="122.8" r="7" class="acc"/><text x="92.1" y="114.8" class="small">Q</text><text x="140.0" y="256" text-anchor="middle" class="small" style="font-weight:bold">brut : le plus proche est P₃ (maligne)</text><path d="M82,123 L187,94" class="ln-acc dash"/><path d="M330,220 L510,220" class="ln"/><path d="M330,220 L330,40" class="ln"/><text x="510" y="236" text-anchor="end" class="small">x′₁</text><text x="334" y="34" class="small">x′₂</text><circle cx="358.6" cy="126.1" r="47.0" class="acc dash" style="fill-opacity:.12"/><circle cx="337.8" cy="212.2" r="7" class="ok"/><text x="347.8" y="204.2" class="small">P₁</text><circle cx="358.6" cy="173.0" r="7" class="ok"/><text x="368.6" y="165.0" class="small">P₂</text><circle cx="463.0" cy="94.8" r="7" class="ko"/><text x="473.0" y="86.8" class="small">P₃</text><circle cx="494.3" cy="55.7" r="7" class="ko"/><text x="504.3" y="47.7" class="small">P₄</text><circle cx="358.6" cy="126.1" r="7" class="acc"/><text x="368.6" y="118.1" class="small">Q</text><text x="420.0" y="256" text-anchor="middle" class="small" style="font-weight:bold">min-max : le plus proche est P₂ (bénigne)</text><text x="140" y="276" text-anchor="middle" class="small">l’aire (des centaines) écrase le rayon (des dizaines)</text></svg>
```

## 2. Normalisation min-max

**(a) Minimum et maximum**, calculés sur les 4 points d’apprentissage (pas sur $Q$, qui est le point à classer) :

$$
\min(x_1) = 10, \quad \max(x_1) = 25 \qquad \min(x_2) = 200, \quad \max(x_2) = 600
$$

**(b) Coordonnées normalisées.** Les formules deviennent $x'_1 = \dfrac{x_1 - 10}{15}$ et $x'_2 = \dfrac{x_2 - 200}{400}$ : chaque variable est ramenée entre 0 (le minimum) et 1 (le maximum).

| | $P_1$ | $P_2$ | $P_3$ | $P_4$ | $Q$ |
|---|---|---|---|---|---|
| $x'_1$ | $0/15 = 0$ | $2/15 \approx 0{,}133$ | $12/15 = 0{,}8$ | $15/15 = 1$ | $2/15 \approx 0{,}133$ |
| $x'_2$ | $0/400 = 0$ | $100/400 = 0{,}25$ | $300/400 = 0{,}75$ | $400/400 = 1$ | $220/400 = 0{,}55$ |

**(c) Nouvelles distances.**

| Point | écart $x'_1$ | écart $x'_2$ | somme des carrés | distance |
|---|---|---|---|---|
| $P_1$ | $0{,}133$ | $0{,}55$ | $0{,}0178 + 0{,}3025 = 0{,}3203$ | $\approx 0{,}566$ |
| $P_2$ | $0$ | $0{,}30$ | $0 + 0{,}09 = 0{,}09$ | $0{,}300$ |
| $P_3$ | $-0{,}667$ | $-0{,}20$ | $0{,}444 + 0{,}04 = 0{,}484$ | $\approx 0{,}696$ |
| $P_4$ | $-0{,}867$ | $-0{,}45$ | $0{,}751 + 0{,}203 = 0{,}954$ | $\approx 0{,}977$ |

Nouveau classement : $P_2$ (0,300) $<$ $P_1$ (0,566) $<$ $P_3$ (0,696) $<$ $P_4$ (0,977).

**(d) Nouvelle classe.**

- $k = 1$ : le plus proche est maintenant $P_2$, bénigne : **bénigne**.
- $k = 3$ : $P_2$ (bénigne), $P_1$ (bénigne), $P_3$ (maligne) : 2 contre 1, **bénigne**.

**L’algorithme a changé d’avis** (maligne → bénigne, pour $k = 1$ comme pour $k = 3$). En données brutes, la distance n’était faite que de l’écart d’aire, ce qui rapprochait artificiellement $Q$ de $P_3$. Une fois les deux variables à la même échelle, le rayon compte autant que l’aire ; or $Q$ a **exactement le même rayon** que $P_2$ et un rayon très proche de $P_1$ : il ressemble aux tumeurs bénignes. La normalisation a révélé l’information portée par $x_1$, que les distances brutes masquaient.

> [!warn] Normaliser avec quoi ?
> Le minimum et le maximum (ou la moyenne et l’écart-type pour la normalisation centrée réduite) se calculent sur les données d’**apprentissage**, puis on applique la même transformation au nouveau point. Ici $Q$ est bien transformé avec 10, 25, 200 et 600.

## 3. Pourquoi un $k$ impair ?

Avec **deux classes**, un $k$ pair peut donner une **égalité** : avec $k = 4$, on peut obtenir 2 voix « bénigne » et 2 voix « maligne », et le vote majoritaire ne tranche pas (il faudrait une règle arbitraire : tirage au sort, plus proche voisin, classe par défaut). Avec un $k$ impair, les voix ne peuvent pas se partager en deux moitiés égales : le vote désigne toujours un gagnant.

> [!exam] À retenir pour le partiel
> - Distance euclidienne : tableau écart $x_1$ / écart $x_2$ / somme des carrés / racine, pour **tous** les points.
> - Classer du plus proche au plus loin, prendre les $k$ premiers, vote majoritaire.
> - Sans normalisation, la variable aux grands nombres domine : biais d’échelle.
> - Min-max avec les min et max de l’apprentissage : $x' = (x - \min)/(\max - \min)$ ; ici l’avis passe de maligne à bénigne.
> - $k$ impair en binaire pour éviter les égalités.
