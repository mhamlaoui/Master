### Complexité des récurrences

**Théorème maître** pour $T(n) = a\,T(n/b) + \Theta(n^d)$ :

| cas | résultat |
|---|---|
| $d > \log_b a$ | $T(n) = \Theta(n^d)$ |
| $d = \log_b a$ | $T(n) = \Theta(n^d \log n)$ |
| $d < \log_b a$ | $T(n) = \Theta(n^{\log_b a})$ |

Exemples : tri fusion $2T(n/2) + n = \Theta(n \log n)$ ; recherche dichotomique $T(n/2) + 1 = \Theta(\log n)$ ; Karatsuba $3T(n/2) + n = \Theta(n^{1{,}58})$.

Minorer un naïf exponentiel : comparer à Fibonacci ($T(n) \ge \varphi^{n-2}$) ou à $T(n) \ge 2T(n-1)$.

### Programmation dynamique : la méthode

1. **Sous-problème** : définir $T'(\ldots)$ en mots (préfixe, suffixe, longueur restante…).
2. **Récurrence** + cas de base (justifier la **sous-structure optimale**).
3. Naïf récursif → exponentiel (sous-problèmes recalculés).
4. **Mémoïsation** (tableau + « déjà calculé ? ») ou **itératif** (ordre de remplissage compatible avec les dépendances).
5. Coût = nombre de cases × coût d'une case. **Reconstruction** de la solution en mémorisant les choix.

| Problème | Récurrence | Coût |
|---|---|---|
| Distance d'édition | $T'(i,j) = \min\big(S(a_i,b_j) + T'(i{+}1,j{+}1),\ D(a_i) + T'(i{+}1,j),\ I(b_j) + T'(i,j{+}1)\big)$ | $O(nm)$ |
| Découpe de barre | $T'(n) = \max_{1 \le i \le n} (p_i + T'(n - i))$, $T'(0) = 0$ | $O(n^2)$ |
| Sous-chaîne commune | $\ell_{i,j} = 1 + \ell_{i+1,j+1}$ si $x_i = y_j$, sinon 0 ; réponse $\max \ell_{i,j}$ | $O(nm)$ |
| Rendu de monnaie | $M(s) = 1 + \min_{p \le s} M(s - p)$, $M(0) = 0$ | $O(s \cdot k)$ |

### Gloutons

- Choix localement optimal **sans retour en arrière**. Preuve d'optimalité : **échange** (on transforme une solution optimale en la solution gloutonne sans la dégrader) ou « le glouton reste toujours en tête ».
- Stations-service : rouler le plus loin possible ; s'arrêter seulement si la suivante est hors de portée.
- Contre-exemple classique : pièces {1, 3, 4}, montant 6 (glouton 3 pièces, optimum 2).

### Séparation et évaluation

Arbre des solutions partielles ; **borne** optimiste à chaque nœud ; on **élague** une branche dont la borne est moins bonne que la meilleure solution déjà trouvée. Le choix de la borne et de l'ordre d'exploration (meilleur d'abord, profondeur) fait toute l'efficacité.
