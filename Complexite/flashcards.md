@@ ch=demonstration
La méthode en 5 étapes
@back
**On a** (hypothèses dépliées) · **on veut** (conclusion dépliée) · choisir la technique selon la forme · rédiger avec connecteurs · **conclure en citant la définition**.

@@ ch=demonstration
Quand je vois…, je fais…
@back
« il existe » → construire + vérifier · « pour tout » → élément quelconque · « n’est pas » → absurde · ⇔ → deux sens · = → double inclusion · ≠ → un mot témoin · boucle → invariant + variant.

@@ ch=demonstration
Invariant de boucle
@back
Invariant · initialisation · hérédité · sortie (invariant + condition d’arrêt) · **terminaison** (variant entier positif strictement décroissant).

@@ ch=demonstration
Pièges classiques
@back
Exemple ≠ preuve d’un « pour tout » · raisonnement circulaire dans (⇐) · oublier la terminaison · « si M boucle alors… » interdit · sens des flèches · sens des réductions.

@@ ch=denombrabilite
Dénombrable
@back
Fini ou en bijection avec ℕ. ⟺ injection D → ℕ ⟺ surjection ℕ → D. Injection **depuis** D, surjection **vers** D.

@@ ch=denombrabilite
Fonction de Cantor
@back
$\pi(i, j) = \frac{(i+j)(i+j+1)}{2} + i$ : bijection ℕ² → ℕ, diagonale par diagonale. (0,0)→0, (0,1)→1, (1,0)→2.

@@ ch=denombrabilite
Dénombrables / non dénombrables
@back
**Oui** : ℕ, ℤ, ℚ, ℕᵏ, A*, programmes, MT, langages RE. **Non** : ℝ, ]0,1[, ℝ∖ℚ, 𝒫(ℕ), langages, suites binaires, langages non RE.

@@ ch=denombrabilite
Diagonale de Cantor
@back
Supposer la liste $s_0, s_1, \dots$ ; poser $t_n = 1 - s_{n,n}$ ; $t$ diffère de chaque $s_n$ en position $n$. Pour ]0,1[ : décimales 4 ou 5.

@@ ch=denombrabilite
Théorème de Cantor
@back
Aucune surjection E → 𝒫(E) : $D = \{x \mid x \notin f(x)\}$ n’a pas d’antécédent ($a \in D \iff a \notin D$).

@@ ch=denombrabilite
Fonctions non calculables
@back
Machines dénombrables, langages (et fonctions ℕ → {0,1}) non : certains langages ne sont reconnus par aucune machine.

@@ ch=langages
Vocabulaire des langages
@back
Alphabet **fini**, mot **fini**, ε mot vide, A* tous les mots, langage = partie de A*. $|A^n| = |A|^n$.

@@ ch=langages
Prouver ≠, ⊆, =
@back
≠ : un mot dans l’un, pas dans l’autre (justifier). ⊆ : « soit w quelconque ». = : double inclusion. $L(M) = L$ : accepté ⇒ dans L, et dans L ⇒ accepté.

@@ ch=turing
Machine de Turing
@back
Alphabet + □, bande infinie, tête, états finis, transitions $(q, s) \mapsto (q', s', d)$, $d \in \{L, N, R\}$. Arrêt = pas de transition. Accepte = arrêt en $q_y$.

@@ ch=turing
Concevoir une MT
@back
Idée en français → un état par phase/information → tableau avec □ → traces (dont ε) → invariant + variant.

@@ ch=turing
MT pour aⁿb²ⁿ
@back
Épluchage : $q_0$ efface un a, $q_1$ va au bout, $q_2$/$q_3$ effacent deux b, $q_4$ revient. 3 lettres de moins par tour ; $a\,v\,bb \in L \iff v \in L$.

@@ ch=turing
Incrémenteur binaire
@back
$q_0$ va au bout (□ → $q_1$, L) ; $q_1$ : 1 → 0 (retenue, L), 0 ou □ → 1 puis arrêt.

@@ ch=turing
Facteurs 01 (2023)
@back
4 états = parité × « dernier = 0 ». Lire 0 : dernier = 0 ; lire 1 après un 0 : parité change. □ : accepter si pair. |w| + 1 transitions.

@@ ch=turing
Variantes du modèle
@back
k bandes → 1 bande en $c\,t^2$. Non déterministe : accepte si un chemin accepte ; simulation déterministe en $c^{t(n)}$. Church-Turing : la MT est universelle.

@@ ch=registres
Machine à registres
@back
Registres ∈ ℕ non bornés. **R+** : +1. **R−** : si R ≠ 0, −1 (sortie normale), sinon sortie **0**. Registres non-entrées à 0.

@@ ch=registres
Motifs des machines à registres
@back
Transfert X−/Y+ · copie X−/Y+/T+ puis T−/X+ · ×k : X− puis k fois Y+ · soustraction Y−/X− · parité : deux X− consécutifs · produit : boucles imbriquées.

@@ ch=registres
n(n+1)/2 (2025)
@back
B : N− ; S+ ; copie N → S et T ; restauration T → N. Invariant : $T = 0$, $S + \frac{N(N+1)}{2} = \frac{n(n+1)}{2}$.

@@ ch=registres
2ⁿ (2026)
@back
R+ ; puis n fois : R− ; T+ ; T+ (doubler) puis T− ; R+. Invariant $R = 2^{n-N}$ ; trace (3,1),(2,2),(1,4),(0,8).

@@ ch=decidabilite
R et RE
@back
**RE** : arrêt en $q_y$ ssi w ∈ L (boucle permise sinon). **R** : arrêt toujours, bonne réponse. R ⊊ RE ; R stable par complémentaire ; RE non.

@@ ch=decidabilite
Clôtures de RE
@back
∩ : en **série** (M₁ puis M₂). ∪ : en **parallèle** (alternance), sinon M₁ peut boucler. $L \in R \iff L, \overline{L} \in RE$.

@@ ch=decidabilite
Langage diagonal
@back
$L_{diag} = \{w_n \mid M_n \text{ n’accepte pas } w_n\}$ : non RE. Son complémentaire : RE, pas décidable.

@@ ch=decidabilite
Problème de l’arrêt
@back
Indécidable (Turing 1936) : D contrariante (boucle si S dit oui) sur ⟨D⟩ → contradiction. L_arrêt RE (machine universelle), complémentaire non RE.

@@ ch=decidabilite
Théorème de Rice
@back
Toute propriété non triviale de L(M) (vide, fini, contient ε…) est indécidable. Réduction : M′ écrit w, lance M, accepte si arrêt.

@@ ch=calculabilite
Fonction calculable
@back
Partielle : $f(x)\uparrow$ diverge. Calculable : la machine s’arrête avec f(x) si $f(x)\downarrow$, boucle sinon.

@@ ch=calculabilite
Graphe d’une fonction (TD4)
@back
f totale : calculable ⟺ graphe décidable. f partielle : calculable ⟺ graphe RE (recherche entrelacée).

@@ ch=calculabilite
Castor affairé (2025)
@back
β(n) = max T(M) sur les machines à n états. β(2) = 6 (B₂ : 6 pas, bande 11). β connu = chronomètre ⇒ β calculable donnerait l’arrêt : β non calculable.

@@ ch=calculabilite
PCP (2026)
@back
Indécidable (Post 1946) donc ∉ NP. Oui : exhiber une suite ((2,1,1,3) → 101111110). SPCP ($|u_i| = |v_i|$) : oui ⟺ $u_i = v_i$ ∀i, dans P.

@@ ch=complexite
Landau
@back
O : $f \le \alpha g$ à partir d’un rang · Ω : $f \ge \alpha g$ · Θ : les deux · o : $f \le \varepsilon g$ ∀ε · ∼ : $f/g \to 1$.

@@ ch=complexite
Taille des données
@back
Entier ≤ n : O(ln n). Sommets O(n ln n), arêtes O(n² ln n), graphe O(n² ln n), k sommets O(k ln n). Piège : O(valeur) = exponentiel en la taille.

@@ ch=complexite
P et NP
@back
**P** : décidable en temps polynomial. **NP** : témoin de taille polynomiale vérifié en temps polynomial (= NTIME polynomial). P ⊆ NP ⊆ R ; P = NP ouvert.

@@ ch=complexite
Montrer X ∈ NP
@back
Témoin (l’objet qui prouve oui) · taille polynomiale · vérification polynomiale · aucun faux témoin pour les « non ».

@@ ch=npcomplet
Réduction polynomiale
@back
$L_1 \le_p L_2$ : f polynomiale, $x \in L_1 \iff f(x) \in L_2$. Pour montrer X difficile : **connu ≤ₚ X**.

@@ ch=npcomplet
NP-complétude
@back
X ∈ NP + 3-SAT ≤ₚ X (construction, deux sens, coût polynomial). Cook : SAT NP-complet.

@@ ch=npcomplet
2-SAT ∈ P
@back
$a \vee b$ ↦ $\bar a \Rightarrow b$, $\bar b \Rightarrow a$. Insatisfaisable ⟺ ∃x : $x \leadsto \bar x$ et $\bar x \leadsto x$.

@@ ch=npcomplet
3-SAT ≤ₚ CLIQUE
@back
Un sommet par littéral (3k), arêtes sauf même clause ou contradiction, k-clique ⟺ satisfaisable. Une k-clique = un sommet par clause (tiroirs).

@@ ch=npcomplet
Indépendant, couverture
@back
k-clique de G ⟺ indépendant de taille k dans $\bar G$. I indépendant ⟺ V ∖ I couverture.

@@ ch=annales
Graphe de 2023
@back
1 et 2 de degré 2 ; {3,4,5,6,7} unique 5-clique ; 5 quatre-cliques ; pas de 6-clique (seuls 3 et 7 de degré 5).

@@ ch=td2
MT simples (TD 2)
@back
×2 : écrire 0 au bout · quotient par 2 : effacer le dernier bit · reste : ne garder que lui · copier : marquer, transporter (un état par lettre), revenir, démarquer.

@@ ch=td2
Machine de l’exercice 4
@back
Un a et deux b par tour (q₂ exige le second b) : $L = \{a^n b^{2n}\}$ ; aabb et abbb rejetés.

@@ ch=td3
Machines à registres du TD 3
@back
Transfert : colonne R⁻/R⁺ · copie : deux R⁺ puis restauration · ×2 : deux R⁺ · div 2 : deux R⁻ (parité = position) · produit : boucles imbriquées · division : diverge si b = 0.

@@ ch=td4
Graphe et calculabilité
@back
f totale : calculable ⇔ graphe ∈ R. f partielle : calculable ⇔ graphe ∈ RE (sens ⇐ par recherche entrelacée).

@@ ch=td4
Énumérateurs
@back
RE ⇔ énumérateur ; R (infini) ⇔ énumérateur ordonné (ordre militaire). Arrêt : énumérateur non ordonné ; L_diag : aucun.

@@ ch=td1
Dénombrables (TD 1)
@back
Parties d’un dénombrable, $\mathbb Z$, $A \cup B$, $A \times B$ (Cantor $\pi(i,j) = \frac{(i+j)(i+j+1)}{2} + j$), unions dénombrables, $\mathbb Q$, $\Sigma^*$, programmes.

@@ ch=td1
Non dénombrables (TD 1)
@back
Suites binaires, $]0,1[$, $\mathbb R$, irrationnels, $\mathcal P(E)$ (Cantor : $D = \{x \mid x \notin f(x)\}$), langages : par la diagonale.
