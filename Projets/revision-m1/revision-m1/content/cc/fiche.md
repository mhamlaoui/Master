### Dénombrabilité

| Ensemble | Statut | Argument |
|---|---|---|
| $\mathbb N \times \mathbb N$, $\mathbb Z$, $\mathbb Q$ | dénombrable | Cantor $\pi(i, j) = \frac{(i+j)(i+j+1)}{2} + i$ |
| $A^*$ (mots sur un alphabet fini) | dénombrable | ordre militaire (longueur, puis alphabétique) |
| machines de Turing, programmes | dénombrable | codage par un mot |
| $\mathcal P(\mathbb N)$, $\mathcal P(A^*)$ (langages), $\mathbb R$, $\{0,1\}^{\mathbb N}$ | **non** dénombrable | diagonale de Cantor |

Conséquence : il existe des langages qu'aucune machine ne reconnaît (plus de langages que de machines).

### Machines

- **Turing** : $\delta(q, a) = (q', b, D)$ avec $D \in \{L, R, N\}$ ; s'arrête quand aucune transition ne s'applique (ou en $q_y$ / $q_n$).
- **Registres** : $R^+$ (une sortie) et $R^-$ (sortie normale si $R \neq 0$, sortie **0** sinon). Boucle « tant que $R > 0$ » = un $R^-$ en tête. Preuve : **invariant** en haut de la boucle + **variant** (le compteur décroît) + trace.
- Les deux modèles calculent les mêmes fonctions (thèse de Church-Turing).

### Décidabilité

| | $R$ (décidable) | $RE$ (reconnaissable) |
|---|---|---|
| la machine… | s'arrête toujours, répond juste | s'arrête en $q_y$ ssi $w \in L$ (peut boucler sinon) |
| union, intersection | oui | oui (union **en parallèle**, entrelacement) |
| complémentaire | oui (échanger $q_y$, $q_n$) | **non** |

$L \in R \iff L \in RE$ et $\overline L \in RE$. $L_{diag} \notin RE$ ; arrêt $\in RE \setminus R$ ; $\overline{\text{arrêt}} \notin RE$.

**Rice** : toute propriété non triviale du **langage reconnu** est indécidable (pas les propriétés du texte de la machine).

**Énumérateurs** : $L \in RE \iff$ énumérable ; $L$ infini : $L \in R \iff$ énumérable **dans l'ordre**.

$f$ totale calculable $\iff$ son graphe est décidable ; $f$ partielle calculable $\iff$ graphe reconnaissable.

### Complexité

- $f = O(g)$ : $\exists c, n_0,\ \forall n \ge n_0,\ f(n) \le c\,g(n)$ ; $\Theta$ = $O$ dans les deux sens.
- Taille d'un entier $n$ : $\log_2 n$ bits (un algorithme en $O(n)$ sur la **valeur** est exponentiel en la taille !).
- **P** : résolu en temps polynomial. **NP** : certificat de taille polynomiale **vérifiable** en temps polynomial.
- $L_1 \le_p L_2$ : $f$ polynomiale avec $x \in L_1 \iff f(x) \in L_2$.
- **NP-complet** = dans NP + NP-difficile. Cook : SAT est NP-complet. 2-SAT $\in$ P, 3-SAT NP-complet.
- Méthode : (1) $X \in$ NP ; (2) construction depuis 3-SAT ; (3) taille polynomiale ; (4) ⇒ ; (5) ⇐ ; (6) conclusion.
- NP-complets à citer : SAT, 3-SAT, CLIQUE, ENSEMBLE INDÉPENDANT, COUVERTURE PAR SOMMETS, SUBSET-SUM, chemin hamiltonien, 3-coloration, voyageur de commerce (décision).
