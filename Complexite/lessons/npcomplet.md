## Pourquoi ce chapitre ?

Il existe des milliers de problèmes de NP (emplois du temps, tournées de livraison, sudoku, ordonnancement…) pour lesquels personne ne connaît d’algorithme rapide. Dans les années 1970, on découvre qu’ils sont tous **liés** : beaucoup d’entre eux sont « les plus difficiles de NP », au sens où un algorithme rapide pour l’un donnerait un algorithme rapide pour **tous**. Ce sont les problèmes **NP-complets**. Ce chapitre explique l’outil qui les relie (la **réduction polynomiale**) et déroule entièrement l’exemple d’examen : **CLIQUE** est NP-complet.

## La réduction polynomiale

> [!def] $L_1 \le_p L_2$ (cours 2.10)
> On dit que $L_1$ **se réduit polynomialement** à $L_2$ s’il existe une fonction $f$ **calculable en temps polynomial** telle que, pour tout mot $x$ :
> $$
> x \in L_1 \iff f(x) \in L_2
> $$

**Image** : $f$ est un **traducteur rapide** qui transforme toute question de $L_1$ en une question de $L_2$ **ayant la même réponse**. Si l’on sait résoudre $L_2$ vite, on sait résoudre $L_1$ vite : on traduit, puis on résout. Donc $L_1$ est « plus facile que (ou aussi facile que) » $L_2$.

```mermaid
%% Résoudre L₁ grâce à une réduction vers L₂
flowchart TB
  X["question x pour L₁"] --> F["traduction f (temps polynomial)"]
  F --> FX["question f(x) pour L₂"]
  FX --> A["algorithme pour L₂"]
  A --> R["même réponse que pour x"]
  classDef acc fill:#fffff6,stroke:#00000e
  class F acc
```

**Pourquoi le résultat reste polynomial** : si $f$ coûte $O(n^a)$, alors $f(x)$ a une taille $O(n^a)$ (on ne peut pas écrire plus de symboles qu’on ne fait de pas) ; si l’algorithme pour $L_2$ coûte $O(m^b)$ sur une entrée de taille $m$, le total coûte $O(n^a + n^{ab})$ : encore un polynôme.

> [!def] NP-complet, NP-difficile
> - $L$ est **NP-difficile** si **tout** langage $L'$ de NP vérifie $L' \le_p L$ : $L$ est au moins aussi dur que tous les problèmes de NP.
> - $L$ est **NP-complet** s’il est NP-difficile **et** dans NP : c’est l’un des problèmes les plus durs **de** NP.

**Conséquence** : si un seul problème NP-complet avait un algorithme polynomial, tous les problèmes de NP en auraient un (on s’y réduit, puis on le résout) : on aurait **P = NP**. Comme on n’en a jamais trouvé malgré des décennies d’efforts, prouver qu’un problème est NP-complet est un argument fort pour **ne pas chercher** d’algorithme exact rapide.

## SAT, le premier problème NP-complet

**SAT** (satisfaisabilité) : on dispose de **variables booléennes** $x_1, \dots, x_n$ (valant vrai = 1 ou faux = 0). Un **littéral** est une variable $x_i$ ou sa négation $\bar x_i$. Une **clause** est un « ou » de littéraux, par exemple $(x_1 \vee \bar x_2 \vee x_3)$ : elle est vraie si **au moins un** de ses littéraux est vrai. Une instance de SAT est un ensemble de clauses ; la question est : **existe-t-il une affectation des variables qui rend toutes les clauses vraies en même temps ?** **$n$-SAT** : chaque clause a exactement $n$ littéraux.

> [!ex] Exemple
> $(x_1 \vee x_2) \wedge (\bar x_1 \vee x_2) \wedge (\bar x_2 \vee x_3)$ est satisfaisable : $x_2 = 1$, $x_3 = 1$ ($x_1$ quelconque). En revanche $(x_1) \wedge (\bar x_1)$ ne l’est pas.

> [!thm] Cook (1971, cours 2.11)
> Pour tout langage $L \in$ NP, $L \le_p$ SAT : **SAT est NP-complet**. 3-SAT aussi.

**Idée de la preuve.** Soit $M$ une machine non déterministe qui reconnaît $L$ en temps $T$ polynomial. On **décrit tout son calcul par des variables booléennes** :

- $P_{s,t,i}$ : « la case $s$ contient le symbole $a_i$ à l’étape $t$ » ;
- $Q_{t,k}$ : « la machine est dans l’état $q_k$ à l’étape $t$ » ;
- $R_{s,t}$ : « la tête est sur la case $s$ à l’étape $t$ »,

avec $-T \le s \le T$ et $0 \le t \le T$ (en $T$ étapes, la tête ne peut pas aller plus loin que $T$ cases). Des clauses imposent : une seule position de tête, un seul symbole par case et un seul état à chaque étape ; les conditions initiales ($Q_{0,0}$, $R_{0,0}$, la donnée écrite sur la bande) ; l’acceptation (« à une certaine étape, l’état est $q_y$ ») ; et chaque transition $(q_k, a_i) \to (q_{k'}, a_{i'}, D)$ devient

$$
Q_{t,k} \wedge R_{s,t} \wedge P_{s,t,i} \Rightarrow Q_{t+1,k'} \wedge R_{s\pm1,t+1} \wedge P_{s,t+1,i'}
$$

(une implication « $a \wedge b \Rightarrow c$ » s’écrit comme la clause $\bar a \vee \bar b \vee c$). Le nombre de variables et de clauses est polynomial en $T$, et la formule est satisfaisable **si et seulement si** une exécution de $M$ accepte $x$. ∎

## 2-SAT est facile (dans P)

Avec seulement **deux** littéraux par clause, le problème devient facile. L’astuce : une clause $a \vee b$ dit « au moins un des deux est vrai », c’est-à-dire : **si $a$ est faux, alors $b$ est vrai**, et **si $b$ est faux, alors $a$ est vrai**. Chaque clause donne donc deux **implications** : $\bar a \Rightarrow b$ et $\bar b \Rightarrow a$.

On construit le **graphe des implications** : un sommet par littéral ($x_i$ et $\bar x_i$ pour chaque variable), une flèche pour chaque implication.

```mermaid
%% Graphe des implications de (x₁ ∨ x₂) ∧ (x̄₁ ∨ x₂) ∧ (x̄₂ ∨ x̄₁)
flowchart LR
  nx1["x̄₁"] --> x2["x₂"]
  nx2["x̄₂"] --> x1["x₁"]
  x1 --> x2
  nx2 --> nx1
  x2 --> nx1
  x1 --> nx2
```

**Lecture de l’exemple** : la clause $x_1 \vee x_2$ donne $\bar x_1 \to x_2$ et $\bar x_2 \to x_1$ ; $\bar x_1 \vee x_2$ donne $x_1 \to x_2$ et $\bar x_2 \to \bar x_1$ ; $\bar x_2 \vee \bar x_1$ donne $x_2 \to \bar x_1$ et $x_1 \to \bar x_2$. On voit le chemin $x_1 \to \bar x_2 \to \bar x_1$ : si $x_1$ était vrai, $\bar x_1$ le serait aussi, absurde ; donc $x_1 = 0$. Il n’y a pas de chemin de $\bar x_1$ vers $x_1$ : l’instance est satisfaisable ($x_1 = 0$, $x_2 = 1$).

> [!thm] Critère (cours 2.2–2.3)
> Une instance 2-SAT est **insatisfaisable** si et seulement s’il existe une variable $x$ avec un chemin $x \leadsto \bar x$ **et** un chemin $\bar x \leadsto x$ dans le graphe des implications.

**Pourquoi** : un chemin $x \leadsto \bar x$ signifie « si $x$ est vrai, alors $x$ est faux » : il force $x = 0$. Un chemin $\bar x \leadsto x$ force $x = 1$. Les deux à la fois sont impossibles. La recherche de chemins dans un graphe se fait en temps polynomial (parcours en profondeur, ou puissances de la matrice d’adjacence) : **2-SAT ∈ P**.

3-SAT, lui, est NP-complet : passer de 2 à 3 littéraux par clause fait basculer la difficulté (sauf si P = NP), car une clause à 3 littéraux ne se traduit plus en simples implications.

## Montrer qu’un problème est NP-complet : la méthode

> [!def] Squelette (6 étapes)
> 1. **$X \in$ NP** : témoin, taille polynomiale, vérification polynomiale.
> 2. **Construction** : à toute instance $S$ d’un problème NP-complet connu (souvent 3-SAT), associer une instance $f(S)$ de $X$.
> 3. **$S$ oui ⇒ $f(S)$ oui.**
> 4. **$f(S)$ oui ⇒ $S$ oui** (souvent le sens le plus délicat).
> 5. **Coût polynomial** de la construction.
> 6. **Conclusion** : 3-SAT $\le_p X$ et $X \in$ NP, donc $X$ est NP-complet.

> [!warn] Le sens de la réduction
> On part **toujours du problème connu difficile vers le nouveau** : 3-SAT $\le_p X$. Montrer $X \le_p$ 3-SAT ne prouve rien sur la difficulté de $X$ (cela dit seulement que $X$ n’est pas plus dur que 3-SAT). Et les **deux sens** de l’équivalence (étapes 3 et 4) sont obligatoires : une transformation qui envoie aussi certains « non » sur des « oui » n’est pas une réduction.

## L’exemple complet : CLIQUE est NP-complet (annale 2023)

**Le problème (K)** : « le graphe $G$ a-t-il une **$k$-clique** ? ». Une $k$-clique est un ensemble de $k$ sommets **tous reliés deux à deux** (il y a donc $k(k-1)/2$ arêtes entre eux).

### (1) K est dans NP

- **Témoin** : la clique elle-même (la liste de ses $k$ sommets), de taille $O(k \log n)$.
- **Vérification** : pour chacune des $k(k-1)/2$ paires, chercher l’arête dans la liste des arêtes, en $O(k^2 n^2 \log n)$ : polynomial.
- **Instances négatives** : si $G$ n’a pas de $k$-clique, aucun ensemble de $k$ sommets ne passe la vérification.

### (2) La construction

À une instance $S$ de 3-SAT à $k$ clauses, on associe le graphe $G_S$ :

- **un sommet par littéral de chaque clause** ($3k$ sommets ; un même littéral apparaissant dans deux clauses donne deux sommets) ;
- **une arête entre deux sommets, sauf** s’ils sont dans la **même clause**, ou s’ils sont **contradictoires** ($x_i$ et $\bar x_i$).

On demande si $G_S$ a une $k$-clique (autant de sommets que de clauses).

**Exemple** : $S = (x_1 \vee x_2 \vee x_3) \wedge (\bar x_1 \vee x_2 \vee \bar x_3) \wedge (x_1 \vee \bar x_2 \vee x_3)$, $k = 3$.

```svg G_S pour 3 clauses : en bleu, une 3-clique qui correspond à x₁ = 1, x₂ = 1
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 350" width="560"><path d="M90,70 L470,210" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,70" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,140" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,210" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L470,70" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L470,140" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,70 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,70 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,140 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,210 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,210 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L470,140" class="ln-acc" style=""/><path d="M90,70 L200,300" class="ln-acc" style=""/><path d="M470,140 L200,300" class="ln-acc" style=""/><circle cx="90" cy="70" r="17" class="acc"/><text x="90" y="75" text-anchor="middle">x₁</text><circle cx="90" cy="140" r="17" class="box"/><text x="90" y="145" text-anchor="middle">x₂</text><circle cx="90" cy="210" r="17" class="box"/><text x="90" y="215" text-anchor="middle">x₃</text><circle cx="470" cy="70" r="17" class="box"/><text x="470" y="75" text-anchor="middle">x̄₁</text><circle cx="470" cy="140" r="17" class="acc"/><text x="470" y="145" text-anchor="middle">x₂</text><circle cx="470" cy="210" r="17" class="box"/><text x="470" y="215" text-anchor="middle">x̄₃</text><circle cx="200" cy="300" r="17" class="acc"/><text x="200" y="305" text-anchor="middle">x₁</text><circle cx="280" cy="300" r="17" class="box"/><text x="280" y="305" text-anchor="middle">x̄₂</text><circle cx="360" cy="300" r="17" class="box"/><text x="360" y="305" text-anchor="middle">x₃</text><text x="40" y="40" class="small">clause 1</text><text x="420" y="40" class="small">clause 2</text><text x="250" y="340" class="small">clause 3</text></svg>
```

Les sommets d’une même clause ne sont pas reliés, ni $x_1$ avec $\bar x_1$, $x_2$ avec $\bar x_2$, $x_3$ avec $\bar x_3$. La clique bleue $\{x_1$ (clause 1), $x_2$ (clause 2), $x_1$ (clause 3)$\}$ donne l’affectation $x_1 = 1$, $x_2 = 1$, qui satisfait les trois clauses.

> [!thm] Lemme (Q13) : une $k$-clique contient exactement un sommet par clause
> Deux sommets d’une même clause ne sont jamais reliés : une clique contient **au plus** un sommet par clause. Elle a $k$ sommets répartis dans $k$ clauses : par le principe des **tiroirs**, il y en a **exactement** un par clause.

### (3) Si $G_S$ a une $k$-clique, alors $S$ est satisfaisable (Q14)

On rend vrai le littéral de chaque sommet de la clique ($x_i$ donne $x_i = 1$, $\bar x_i$ donne $x_i = 0$) ; les variables qui n’apparaissent pas sont mises à 0. C’est **bien défini** : la clique ne contient pas à la fois $x_i$ et $\bar x_i$ (ils ne sont pas reliés). Par le lemme, chaque clause possède un sommet dans la clique, dont le littéral est vrai : toutes les clauses sont satisfaites.

### (4) Si $S$ est satisfaisable, alors $G_S$ a une $k$-clique (Q15)

Fixons une affectation qui satisfait $S$. Dans chaque clause, choisissons un littéral **vrai** : on obtient $k$ sommets, un par clause. Deux d’entre eux sont dans des clauses différentes, et ne sont pas contradictoires (deux littéraux vrais en même temps ne peuvent pas être $x$ et $\bar x$) : ils sont donc reliés. C’est une $k$-clique.

### (5) Coût de la construction

$|S| = O(k \log k)$ ; $G_S$ a $3k$ sommets et au plus $\binom{3k}{2}$ arêtes, soit une taille $O(k^2 \log k)$ ; on le construit en examinant les $O(k^2)$ paires de sommets : polynomial.

### (6) Conclusion

3-SAT $\le_p$ K et K ∈ NP : **CLIQUE est NP-complet**. ∎

## Réductions faciles à partir de CLIQUE

- **Ensemble indépendant** ($k$ sommets deux à deux **non** reliés) : $G$ a une $k$-clique ⟺ le **graphe complémentaire** $\bar G$ (on relie exactement les paires qui n’étaient pas reliées) a un indépendant de taille $k$. $\bar G$ se construit en $O(n^2)$.
- **Couverture par sommets** (un ensemble $C$ de sommets qui touche toutes les arêtes) : $I$ est indépendant ⟺ $V \setminus I$ est une couverture (une arête ne peut pas avoir ses deux bouts dans $I$, donc au moins un bout est hors de $I$). Donc indépendant de taille $k$ ⟺ couverture de taille $n - k$.

```svg Une clique de G devient un ensemble indépendant de son complémentaire
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 170" width="520">
<path d="M60,40 L140,40" class="ln-acc"/><path d="M60,40 L100,110" class="ln-acc"/><path d="M140,40 L100,110" class="ln-acc"/><path d="M100,110 L180,130" class="ln"/>
<circle cx="60" cy="40" r="14" class="acc"/><circle cx="140" cy="40" r="14" class="acc"/><circle cx="100" cy="110" r="14" class="acc"/><circle cx="180" cy="130" r="14" class="box"/>
<text x="60" y="45" text-anchor="middle">a</text><text x="140" y="45" text-anchor="middle">b</text><text x="100" y="115" text-anchor="middle">c</text><text x="180" y="135" text-anchor="middle">d</text>
<text x="120" y="162" text-anchor="middle" class="small">G : {a, b, c} est une 3-clique</text>
<path d="M330,40 L450,130" class="ln"/><path d="M410,40 L450,130" class="ln"/>
<circle cx="330" cy="40" r="14" class="acc"/><circle cx="410" cy="40" r="14" class="acc"/><circle cx="370" cy="110" r="14" class="acc"/><circle cx="450" cy="130" r="14" class="box"/>
<text x="330" y="45" text-anchor="middle">a</text><text x="410" y="45" text-anchor="middle">b</text><text x="370" y="115" text-anchor="middle">c</text><text x="450" y="135" text-anchor="middle">d</text>
<text x="390" y="162" text-anchor="middle" class="small">Ḡ : {a, b, c} est indépendant</text>
</svg>
```

- **SUBSET-SUM**, **chemin hamiltonien**, **3-coloration**, **voyageur de commerce** (version décision) : NP-complets (réductions plus longues, à savoir citer).

> [!exam] À retenir
> - $L_1 \le_p L_2$ : $f$ polynomiale, $x \in L_1 \iff f(x) \in L_2$ (même réponse).
> - NP-complet = dans NP + tout NP s’y réduit. Un seul dans P ⇒ P = NP. Cook : SAT est NP-complet.
> - 2-SAT ∈ P (graphe des implications : insatisfaisable ⟺ $x \leadsto \bar x$ et $\bar x \leadsto x$) ; 3-SAT NP-complet.
> - CLIQUE : un sommet par littéral, arêtes sauf même clause ou contradiction ; $k$-clique ⟺ satisfaisable ; un sommet par clause (tiroirs).
> - Toujours réduire **du problème connu vers le nouveau**, et prouver **les deux sens**.
