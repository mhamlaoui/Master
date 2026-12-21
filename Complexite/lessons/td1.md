## Avant de commencer : la seule définition à connaître

**Pourquoi ce TD ?** Toute la suite du cours repose sur une question : *existe-t-il des problèmes qu’aucun programme ne peut résoudre ?* La réponse vient d’un comptage. On va montrer qu’il y a « autant » de programmes que d’entiers, mais « strictement plus » de langages (de problèmes). Il y a donc forcément des problèmes sans programme. Pour comparer des ensembles infinis, on ne peut pas compter leurs éléments : on cherche des **fonctions** entre eux.

> [!def] Dénombrable
> Un ensemble $A$ est **dénombrable** s’il est fini ou en bijection avec $\mathbb N$. Équivalent, et beaucoup plus pratique :
> $$
> A \text{ dénombrable} \iff \text{il existe une injection } f : A \to \mathbb N
> $$
> Une **injection** donne un numéro différent à chaque élément (deux éléments différents n’ont jamais le même numéro). On n’a pas besoin d’utiliser tous les entiers.

> [!tip] La méthode pour presque tout le TD
> - Montrer que $A$ est dénombrable : **fabriquer une injection** $A \to \mathbb N$, souvent en composant des injections déjà connues (une composée d’injections est une injection).
> - Montrer que $A$ n’est **pas** dénombrable : par l’**absurde**, supposer qu’on a numéroté tous les éléments, puis construire par la **diagonale** un élément qui n’a pas de numéro.

## 1.1 — Dénombrabilité

### Exercice 1 — Sous-ensembles d’un dénombrable

> [!enonce] Exercice 1
> Montrer que tous les sous-ensembles d’un ensemble dénombrable sont dénombrables. On peut donc conclure que tous les sous-ensembles de $\mathbb N$ sont dénombrables.

**L’idée** : si on sait numéroter tous les éléments de $A$, on sait a fortiori numéroter ceux d’une partie $B$ : on leur garde leur numéro.

**Rédaction.** Soit $A$ dénombrable et $B \subseteq A$.
- Si $A$ est fini, $B \subseteq A$ est fini, donc dénombrable.
- Sinon, il existe une bijection $f : A \to \mathbb N$. L’**inclusion** $i_B : B \to A$, $x \mapsto x$, est injective. La composée $f \circ i_B : B \to \mathbb N$ est injective (composée de deux injections) : $B$ est dénombrable.

En particulier, tout sous-ensemble de $\mathbb N$ (les pairs, les premiers…) est dénombrable.

### Exercice 2 — $\mathbb Z$ est-il dénombrable ?

> [!enonce] Exercice 2
> L’ensemble $\mathbb Z$ est-il dénombrable ?

**Oui**, malgré les apparences (il a « deux fois plus » d’éléments que $\mathbb N$). On numérote en **alternant les signes** : 0, 1, −1, 2, −2, 3, −3…

```grid
%% Numérotation de Z : les rangs impairs donnent les positifs, les rangs pairs les négatifs ou nuls
side: n f(n)
0 1 2 3 4 5 6 …
0 1 −1 2 −2 3 −3 …
hlrow: 1
```

$$
f : \mathbb N \to \mathbb Z, \qquad f(n) = \begin{cases} -\dfrac n2 & \text{si } n \text{ est pair} \\[2mm] \dfrac{n+1}{2} & \text{si } n \text{ est impair} \end{cases}
$$

$f$ est une **bijection** : les pairs $0, 2, 4, \dots$ vont sur $0, -1, -2, \dots$, les impairs $1, 3, 5, \dots$ sur $1, 2, 3, \dots$, sans oubli ni doublon. Donc $\mathbb Z$ est dénombrable.

### Exercice 3 — Union, intersection, produit

> [!enonce] Exercice 3
> Si $A$ et $B$ sont deux ensembles dénombrables, montrer que (a) $A \cup B$, (b) $A \cap B$, (c) $A \times B$ sont dénombrables.

On se donne deux injections $f_A : A \to \mathbb N$ et $f_B : B \to \mathbb N$.

**(a) $A \cup B$.** *Idée* : entrelacer les deux listes, $a_0, b_0, a_1, b_1, \dots$ : les éléments de $A$ prennent les numéros **pairs**, ceux de $B$ les **impairs**. Attention aux éléments communs : on ne doit pas les numéroter deux fois.

$$
g : A \cup B \to \mathbb N, \qquad g(x) = \begin{cases} 2 f_A(x) & \text{si } x \in A \\ 2 f_B(x) + 1 & \text{si } x \in B \setminus A \end{cases}
$$

$g$ est injective : deux éléments de $A$ ont des images paires distinctes ($f_A$ injective), deux éléments de $B \setminus A$ des images impaires distinctes, et un pair n’est jamais égal à un impair.

**(b) $A \cap B$** $\subseteq A$, et $A$ est dénombrable : c’est l’exercice 1.

**(c) $A \times B$.** On montre d’abord que $\mathbb N \times \mathbb N$ est dénombrable, en parcourant le tableau infini des couples **diagonale par diagonale** (procédé de Cantor).

```svg Le parcours diagonal de N × N : on numérote les couples diagonale après diagonale, chaque diagonale étant finie
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 320" width="620"><defs><marker id="ah-cc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><path d="M60,40 L60,102" class="ln dash" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M60,102 L165,40" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M165,40 L60,164" class="ln dash" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M60,164 L165,102" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M165,102 L270,40" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M270,40 L60,226" class="ln dash" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M60,226 L165,164" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M165,164 L270,102" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M270,102 L375,40" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M375,40 L60,288" class="ln dash" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M60,288 L165,226" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M165,226 L270,164" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M270,164 L375,102" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><path d="M375,102 L480,40" class="ln-acc" style="stroke-opacity:.8" marker-end="url(#ah-cc1)"/><rect x="28" y="20" width="64" height="40" rx="5" class="acc"/><text x="60" y="37" text-anchor="middle" class="mono">(0,0)</text><text x="60" y="55" text-anchor="middle" class="small t-acc">0</text><rect x="28" y="82" width="64" height="40" rx="5" class="box"/><text x="60" y="99" text-anchor="middle" class="mono">(1,0)</text><text x="60" y="117" text-anchor="middle" class="small t-acc">1</text><rect x="133" y="20" width="64" height="40" rx="5" class="box"/><text x="165" y="37" text-anchor="middle" class="mono">(0,1)</text><text x="165" y="55" text-anchor="middle" class="small t-acc">2</text><rect x="28" y="144" width="64" height="40" rx="5" class="acc"/><text x="60" y="161" text-anchor="middle" class="mono">(2,0)</text><text x="60" y="179" text-anchor="middle" class="small t-acc">3</text><rect x="133" y="82" width="64" height="40" rx="5" class="acc"/><text x="165" y="99" text-anchor="middle" class="mono">(1,1)</text><text x="165" y="117" text-anchor="middle" class="small t-acc">4</text><rect x="238" y="20" width="64" height="40" rx="5" class="acc"/><text x="270" y="37" text-anchor="middle" class="mono">(0,2)</text><text x="270" y="55" text-anchor="middle" class="small t-acc">5</text><rect x="28" y="206" width="64" height="40" rx="5" class="box"/><text x="60" y="223" text-anchor="middle" class="mono">(3,0)</text><text x="60" y="241" text-anchor="middle" class="small t-acc">6</text><rect x="133" y="144" width="64" height="40" rx="5" class="box"/><text x="165" y="161" text-anchor="middle" class="mono">(2,1)</text><text x="165" y="179" text-anchor="middle" class="small t-acc">7</text><rect x="238" y="82" width="64" height="40" rx="5" class="box"/><text x="270" y="99" text-anchor="middle" class="mono">(1,2)</text><text x="270" y="117" text-anchor="middle" class="small t-acc">8</text><rect x="343" y="20" width="64" height="40" rx="5" class="box"/><text x="375" y="37" text-anchor="middle" class="mono">(0,3)</text><text x="375" y="55" text-anchor="middle" class="small t-acc">9</text><rect x="28" y="268" width="64" height="40" rx="5" class="acc"/><text x="60" y="285" text-anchor="middle" class="mono">(4,0)</text><text x="60" y="303" text-anchor="middle" class="small t-acc">10</text><rect x="133" y="206" width="64" height="40" rx="5" class="acc"/><text x="165" y="223" text-anchor="middle" class="mono">(3,1)</text><text x="165" y="241" text-anchor="middle" class="small t-acc">11</text><rect x="238" y="144" width="64" height="40" rx="5" class="acc"/><text x="270" y="161" text-anchor="middle" class="mono">(2,2)</text><text x="270" y="179" text-anchor="middle" class="small t-acc">12</text><rect x="343" y="82" width="64" height="40" rx="5" class="acc"/><text x="375" y="99" text-anchor="middle" class="mono">(1,3)</text><text x="375" y="117" text-anchor="middle" class="small t-acc">13</text><rect x="448" y="20" width="64" height="40" rx="5" class="acc"/><text x="480" y="37" text-anchor="middle" class="mono">(0,4)</text><text x="480" y="55" text-anchor="middle" class="small t-acc">14</text><text x="330" y="240" text-anchor="start" class="small mono">π(i, j) = (i + j)(i + j + 1) / 2 + j</text><text x="330" y="262" text-anchor="start" class="small">diagonale s = i + j : s + 1 couples</text><text x="330" y="284" text-anchor="start" class="small">avant elle : 1 + 2 + … + s = s(s+1)/2</text><text x="330" y="306" text-anchor="start" class="small">en bleu, sous chaque couple : son numéro π(i, j)</text></svg>
```

> [!def] D’où vient la formule ?
> La diagonale numéro $s$ contient les couples $(i, j)$ avec $i + j = s$, soit $s + 1$ couples. Avant elle, on a déjà numéroté les diagonales $0, 1, \dots, s - 1$, qui contiennent $1 + 2 + \dots + s = \frac{s(s+1)}{2}$ couples. Dans la diagonale, on avance selon $j$. D’où
> $$
> \pi(i, j) = \frac{(i + j)(i + j + 1)}{2} + j,
> $$
> une **bijection** de $\mathbb N \times \mathbb N$ sur $\mathbb N$. Exemple : $\pi(1, 1) = \frac{2 \times 3}{2} + 1 = 4$.

On se ramène ensuite à ce cas :
$$
A \times B \xrightarrow{\ (a, b) \mapsto (f_A(a), f_B(b))\ } \mathbb N \times \mathbb N \xrightarrow{\ \pi\ } \mathbb N
$$
La première flèche est injective (car $f_A$ et $f_B$ le sont), la seconde bijective : la composée est une injection, $A \times B$ est dénombrable.

### Exercice 4 — Union dénombrable et rationnels

> [!enonce] Exercice 4
> En utilisant l’exercice 3.c, prouver que :
>
> (a) si les $A_n$, pour $n \in \mathbb N$, sont des ensembles dénombrables, alors $A = \bigcup_{n \in \mathbb N} A_n$ est dénombrable ;
>
> (b) l’ensemble des rationnels $\mathbb Q$ est dénombrable.

**(a) Idée** : on écrit chaque $A_n$ sur une ligne, $A_n = \{a_{n,0}, a_{n,1}, \dots\}$ ; on obtient un tableau infini, qu’on parcourt en diagonale comme $\mathbb N \times \mathbb N$ : $a_{n,k}$ reçoit le numéro $\pi(n, k)$.

**Rédaction.** Pour chaque $n$, on choisit une injection $f_n : A_n \to \mathbb N$. Un élément $x$ peut appartenir à plusieurs $A_n$ : on retient le **plus petit** indice $n(x) = \min\{n \mid x \in A_n\}$, et on pose
$$
g : A \to \mathbb N \times \mathbb N, \qquad g(x) = \big(n(x),\ f_{n(x)}(x)\big).
$$
$g$ est injective : si $g(x) = g(y)$, alors $n(x) = n(y) = n$ et $f_n(x) = f_n(y)$, donc $x = y$. Comme $\mathbb N \times \mathbb N$ est dénombrable (ex. 3.c), $\pi \circ g : A \to \mathbb N$ est injective.

**(b)** Tout rationnel s’écrit de façon **unique** sous forme irréductible $\frac pq$ avec $p \in \mathbb Z$, $q \in \mathbb N^*$, $\operatorname{pgcd}(p, q) = 1$. L’application $\frac pq \mapsto (p, q)$ est donc une injection de $\mathbb Q$ dans $\mathbb Z \times \mathbb N^*$, dénombrable par les exercices 2, 1 et 3.c. Donc $\mathbb Q$ est dénombrable.

> [!warn] Piège
> Sans la forme **irréductible**, $\frac12$ et $\frac24$ auraient deux images différentes : l’application ne serait même pas bien définie. Variante : $\mathbb Q = \bigcup_{q \ge 1} \{\frac pq \mid p \in \mathbb Z\}$, union dénombrable de dénombrables (4.a).

### Exercice 5 — Suites binaires infinies

> [!enonce] Exercice 5
> Soit $S$ l’ensemble des suites binaires infinies. Montrer qu’il n’est pas dénombrable.
>
> *Indice* : raisonner par l’absurde en supposant $S$ dénombrable ; à l’aide d’un procédé diagonal, construire une suite binaire infinie qui n’appartient pas à l’énumération supposée, afin d’aboutir à une contradiction.

**Rédaction.** Par l’absurde, supposons $S$ dénombrable. $S$ est infini, on peut donc énumérer **toutes** ses suites $s_0, s_1, s_2, \dots$, avec $s_n = s_{n,0}\, s_{n,1}\, s_{n,2} \dots$ On construit $t$ en **inversant la diagonale** :
$$
t_n = 1 - s_{n,n} \quad \text{pour tout } n.
$$

```grid
%% Le procédé diagonal : t diffère de chaque sₙ au moins à la position n (cases surlignées)
head: 0 1 2 3 4 …
side: s₀ s₁ s₂ s₃ s₄ t
0 1 1 0 1 …
1 1 0 0 1 …
0 0 0 1 1 …
1 0 1 1 0 …
0 1 0 0 1 …
1 0 1 0 0 …
hl: 0,0 1,1 2,2 3,3 4,4
ok: 5,0 5,1 5,2 5,3 5,4
```

$t$ est une suite binaire infinie, donc $t = s_k$ pour un certain $k$. Mais alors $t_k = s_{k,k}$, alors que par construction $t_k = 1 - s_{k,k} \neq s_{k,k}$. **Contradiction** : $S$ n’est pas dénombrable.

> [!tip] Pourquoi « diagonale » ?
> Pour être sûr que $t$ diffère de **chaque** $s_n$, il suffit qu’il en diffère en **un** endroit ; on choisit l’endroit $n$ pour la suite $s_n$, ce qui revient à lire la diagonale du tableau.

### Exercice 6 — $\mathbb R$ n’est pas dénombrable

> [!enonce] Exercice 6
> Montrer que l’ensemble des réels $\mathbb R$ n’est pas dénombrable.
>
> *Indice* : utiliser le même procédé diagonal pour prouver d’abord que l’intervalle $]0, 1[$ n’est pas dénombrable, puis en déduire le résultat pour $\mathbb R$.

**Étape 1 : $]0, 1[$ n’est pas dénombrable.** Par l’absurde, $]0, 1[ = \{x_0, x_1, \dots\}$, chaque $x_n$ écrit en développement décimal **propre** (sans suite infinie de 9) : $x_n = 0{,}d_{n,0}\,d_{n,1}\,d_{n,2}\dots$ On construit $y = 0{,}e_0 e_1 e_2 \dots$ avec
$$
e_n = \begin{cases} 5 & \text{si } d_{n,n} \neq 5 \\ 4 & \text{si } d_{n,n} = 5 \end{cases}
$$
$y \in\ ]0, 1[$ et, pour tout $n$, $y$ diffère de $x_n$ à la $n$-ième décimale : $y$ n’est pas dans la liste. Contradiction.

> [!warn] Pourquoi seulement les chiffres 4 et 5 ?
> Un même réel peut avoir deux écritures : $0{,}0999\dots = 0{,}1$. En n’utilisant ni 0 ni 9, le développement de $y$ est **unique** : « différer d’une décimale » veut alors bien dire « être un réel différent ».

**Étape 2.** Si $\mathbb R$ était dénombrable, sa partie $]0, 1[$ le serait aussi (exercice 1) : faux. Donc $\mathbb R$ n’est pas dénombrable.

### Exercice 7 — Les irrationnels

> [!enonce] Exercice 7
> Montrer que l’ensemble des nombres irrationnels n’est pas dénombrable.

$\mathbb R = \mathbb Q \cup (\mathbb R \setminus \mathbb Q)$. Si $\mathbb R \setminus \mathbb Q$ était dénombrable, $\mathbb R$ serait l’union de deux dénombrables ($\mathbb Q$ l’est par 4.b), donc dénombrable (3.a) : contradiction avec l’exercice 6.

### Exercice 8 — Théorème de Cantor

> [!enonce] Exercice 8
> Soit $E$ un ensemble non vide. Montrer qu’il n’existe aucune bijection entre $E$ et l’ensemble de ses parties $\mathcal P(E)$.

On montre plus fort : **aucune** application $f : E \to \mathcal P(E)$ n’est surjective. Soit $f$ quelconque ; on pose
$$
D = \{x \in E \mid x \notin f(x)\}.
$$
$D$ est une partie de $E$. Supposons $D = f(a)$ pour un $a \in E$ :
- si $a \in D$, alors par définition de $D$, $a \notin f(a) = D$ : contradiction ;
- si $a \notin D$, alors $a \notin f(a)$, donc par définition $a \in D$ : contradiction.

$D$ n’a pas d’antécédent : $f$ n’est pas surjective, a fortiori pas bijective.

> [!def] Le lien avec l’exercice 5
> C’est encore une diagonale : on regarde si $x$ appartient à **sa propre** image et on fait le contraire. Une suite binaire infinie code une partie de $\mathbb N$ (l’ensemble des positions où elle vaut 1) : $S$ est en bijection avec $\mathcal P(\mathbb N)$, et l’exercice 5 est le cas $E = \mathbb N$.

## 1.2 — Langages

### Trois langages différents

> [!enonce] Langages
> Soit $\Sigma = \{a, b\}$. On considère les trois langages
> $$
> L_1 = a^* b^*, \qquad L_2 = (ab)^*, \qquad L_3 = \{a, b\}^*.
> $$
> Montrer que (a) $L_1 \neq L_2$ ; (b) $L_1 \neq L_3$ ; (c) $L_2 \neq L_3$.

Rappel : $L_1$ = des $a$ **puis** des $b$ ($\varepsilon$, $a$, $bb$, $aab$…) ; $L_2$ = des répétitions de $ab$ ($\varepsilon$, $ab$, $abab$…) ; $L_3$ = **tous** les mots sur $\{a, b\}$.

> [!tip] Méthode
> Pour montrer que deux langages sont **différents**, il suffit d’exhiber **un mot** qui est dans l’un et pas dans l’autre (et d’expliquer pourquoi).

- **(a)** $aa \in L_1$ ($a^2 b^0$) mais $aa \notin L_2$ (les mots de $L_2$ alternent $a$ et $b$). Dans l’autre sens, $abab \in L_2 \setminus L_1$ : aucun des deux n’est inclus dans l’autre.
- **(b)** $ba \in L_3$, mais $ba \notin L_1$ : dans un mot de $L_1$, aucun $a$ ne suit un $b$.
- **(c)** $ba \in L_3$, mais $ba \notin L_2$ : tout mot non vide de $L_2$ commence par $a$.

De plus $L_1 \subsetneq L_3$ et $L_2 \subsetneq L_3$, puisque $L_3$ contient tous les mots.

### Exercice 9 — Mots et langages sur $\Sigma$

> [!enonce] Exercice 9
> Soit $\Sigma$ un alphabet.
>
> (a) L’ensemble $\Sigma^*$ des mots sur $\Sigma$ est-il dénombrable ?
>
> (b) L’ensemble des langages définis sur $\Sigma$ est-il dénombrable ?

**(a) Oui.** On découpe selon la longueur : $\Sigma^* = \bigcup_{n \in \mathbb N} \Sigma^n$, où $\Sigma^n$ (les mots de longueur $n$) est **fini** ($|\Sigma|^n$ éléments). Union dénombrable d’ensembles finis : dénombrable (4.a). Énumération explicite, l’ordre « hiérarchique » (longueur, puis ordre alphabétique) : $\varepsilon, a, b, aa, ab, ba, bb, aaa, \dots$

**(b) Non.** Un langage est une **partie** de $\Sigma^*$ : l’ensemble des langages est $\mathcal P(\Sigma^*)$. Comme $\Sigma^*$ est en bijection avec $\mathbb N$, $\mathcal P(\Sigma^*)$ l’est avec $\mathcal P(\mathbb N)$, qui n’est pas dénombrable (exercices 5 et 8).

### Exercice 10 — Les programmes

> [!enonce] Exercice 10
> L’ensemble des programmes que l’on peut écrire dans un langage de programmation quelconque (par exemple en C) est-il dénombrable ?

**Oui.** Un programme C est un **texte fini** sur un alphabet fini $\Sigma$ (les caractères ASCII). L’ensemble des programmes est donc une partie de $\Sigma^*$, dénombrable (9.a), donc dénombrable (exercice 1).

> [!thm] La conclusion de tout le TD
> Il y a une quantité **dénombrable** de programmes, mais une quantité **non dénombrable** de langages (9.b). Il existe donc des langages (des problèmes de décision) qu’**aucun** programme ne reconnaît : des problèmes indécidables existent forcément. Les TD suivants en exhibent un précis (le langage diagonal, puis le problème de l’arrêt).

> [!exam] À retenir
> - Dénombrable ⇔ injection dans $\mathbb N$ ; une partie d’un dénombrable est dénombrable.
> - $\mathbb Z$ (signes alternés), $\mathbb N \times \mathbb N$ ($\pi(i,j) = \frac{(i+j)(i+j+1)}{2} + j$), unions dénombrables, $\mathbb Q$, $\Sigma^*$, les programmes : **dénombrables**.
> - Suites binaires, $]0,1[$, $\mathbb R$, irrationnels, $\mathcal P(\mathbb N)$, langages : **non dénombrables**, par la **diagonale**.
> - Cantor : $D = \{x \mid x \notin f(x)\}$ n’a pas d’antécédent.
> - Langages différents : exhiber un mot dans l’un et pas dans l’autre.
