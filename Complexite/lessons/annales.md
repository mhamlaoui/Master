## Comment utiliser ce chapitre

Ce chapitre corrige **en entier** les trois sujets disponibles (20 décembre 2023, 17 décembre 2025, session 2 du 10 juin 2026). Pour chaque question : l’énoncé, ce qu’on cherche, la réponse rédigée comme sur une copie, et le raisonnement qui y mène, avec les traces d’exécution. Les trois sujets se ressemblent beaucoup : une machine de Turing, une machine à registres, puis un exercice de preuve (NP-complétude, RE, castor affairé ou PCP).

> [!tip] Lire un sujet de calculabilité
> Les questions s’**enchaînent** : la question $k + 1$ utilise presque toujours la question $k$. Quand une question commence par « En déduire », la réponse tient souvent en deux lignes qui citent la question précédente.

### Les rappels indispensables

- **Machine de Turing** : une bande infinie de cases (symboles ou blanc □), une tête qui lit, écrit puis se déplace (L à gauche, R à droite, N sur place), un nombre fini d’états, et un **tableau de transitions** : la case (état $q$, symbole lu $s$) contient le triplet (nouvel état, symbole écrit, déplacement). Elle s’arrête quand aucune transition n’est prévue ; on utilise $q_y$ (accepté) et $q_n$ (rejeté).
- **$L$ est RE** (reconnaissable) : une machine s’arrête en $q_y$ exactement sur les mots de $L$ ; sur les autres, elle rejette **ou ne s’arrête jamais**. **$L$ est décidable** : une machine s’arrête **toujours**, en $q_y$ si $w \in L$, en $q_n$ sinon.
- **Machine à registres** : des registres entiers ; un sommet $R^+$ ajoute 1 à $R$ ; un sommet $R^-$ retire 1 si $R \ne 0$ et suit la flèche normale, sinon suit la flèche « 0 ». Les registres autres que l’entrée valent 0 au départ.
- **NP** : les instances positives ont un **témoin** de taille polynomiale, vérifiable en temps polynomial. **Réduction** $L_1 \le_p L_2$ : une transformation $f$ calculable en temps polynomial telle que $x \in L_1 \iff f(x) \in L_2$. **NP-complet** : dans NP, et un problème NP-complet connu s’y réduit.
- **Taille d’un entier** $\le n$ : $O(\log n)$ bits.

## Examen du 20 décembre 2023

### A. Machine de Turing : nombre pair de facteurs `01`

> [!enonce] Exercice A
> $A = \{0, 1\}$ et $L$ est l’ensemble des mots contenant un nombre **pair** de facteurs `01` (zéro compte comme pair). Q1. Écrire une machine de Turing qui accepte $w \in A^*$ si et seulement si $w \in L$. Q2. Le langage $L$ est-il décidable ?

**Comprendre le langage sur des exemples.** Un **facteur** est un bloc de lettres **consécutives**. On compte les occurrences de `01` :

| mot | $\varepsilon$ | `1100` | `01` | `0101` | `01101` | `010101` |
|---|---|---|---|---|---|---|
| nombre de `01` | 0 | 0 | 1 | 2 | 2 | 3 |
| dans $L$ ? | oui | oui | non | oui | oui | non |

**Q1 — La machine.**

On veut accepter les mots sur $\{0, 1\}$ qui contiennent un nombre **pair** de fois le facteur `01`. Exemples : `0101` (deux fois) ✓, `001` (une fois) ✗, `110` (zéro fois) ✓.

**Quelles informations retenir ?** En lisant de gauche à droite, il suffit de savoir :

1. la **parité** du nombre de `01` déjà vus (pair ou impair) ;
2. si **le dernier symbole lu est un 0** (car un `01` se termine au moment où on lit un 1 juste après un 0).

Cela fait $2 \times 2 = 4$ situations, donc **4 états**. Lire un 0 ne change pas la parité ; lire un 1 la change seulement si le dernier symbole était 0.

| | 0 | 1 | □ | sens |
|---|---|---|---|---|
| $q_0$ | $(q_1, 0, R)$ | $(q_0, 1, R)$ | $(q_y, \square, N)$ | pair, dernier ≠ 0 (ou rien lu) |
| $q_1$ | $(q_1, 0, R)$ | $(q_2, 1, R)$ | $(q_y, \square, N)$ | pair, dernier = 0 |
| $q_2$ | $(q_3, 0, R)$ | $(q_2, 1, R)$ | $(q_n, \square, N)$ | impair, dernier ≠ 0 |
| $q_3$ | $(q_3, 0, R)$ | $(q_0, 1, R)$ | $(q_n, \square, N)$ | impair, dernier = 0 |

```automaton
%% Les 4 états : (parité du nombre de 01, dernier symbole = 0 ?) ; en vert, les états où le blanc final mène à q_y
state q₀ "pair" @ 0,0 initial accept
state q₁ "pair, 0" @ 1,0 accept
state q₂ "impair" @ 1,1
state q₃ "impair, 0" @ 0,1
q₀ -> q₀ : 1
q₀ -> q₁ : 0
q₁ -> q₁ : 0
q₁ -> q₂ : 1 (un 01 de plus)
q₂ -> q₂ : 1 loop=bottom
q₂ -> q₃ : 0
q₃ -> q₃ : 0 loop=bottom
q₃ -> q₀ : 1 (un 01 de plus)
```

*Comment lire le tableau.* Lire un 0 ne change pas la parité, et on retient « dernier = 0 » (on va en $q_1$ ou $q_3$). Lire un 1 inverse la parité **seulement si** le dernier symbole était 0 (de $q_1$ on va en $q_2$, de $q_3$ en $q_0$ : on vient de voir un `01`), et ne change rien sinon. Lire □ veut dire que le mot est fini : on accepte si la parité est paire ($q_0$ ou $q_1$). La tête va toujours à droite et la machine n’écrit rien de nouveau.

**Vérification sur `0101`** (deux `01`, doit être accepté) :

| étape | état | bande (case lue entre crochets) | action |
|---|---|---|---|
| 0 | $q_0$ | [0]101□ | lit 0 → $q_1$, R |
| 1 | $q_1$ | 0[1]01□ | lit 1 → $q_2$ (premier `01`, impair), R |
| 2 | $q_2$ | 01[0]1□ | lit 0 → $q_3$, R |
| 3 | $q_3$ | 010[1]□ | lit 1 → $q_0$ (deuxième `01`, pair), R |
| 4 | $q_0$ | 0101[□] | lit □ → $q_y$ : **accepté** |

Sur `001` : $q_0 \to q_1 \to q_1 \to q_2 \to q_n$, rejeté (un seul `01`) ✓. Sur le mot vide, la tête lit directement □ en $q_0$ et va en $q_y$ ✓ (zéro est pair).

> [!warn] Pièges
> Ne pas oublier la colonne □ (c’est elle qui décide), ni le mot vide ; compter les **`01`**, pas les 0 ni les 1 : `0011` ne contient qu’un seul `01`.

**Q2 — Décidable ? Oui.**

- **Invariant** (par récurrence sur le nombre de lettres lues) : après avoir lu un préfixe $p$ de $w$, l’état code exactement la parité du nombre de `01` dans $p$ et le fait que la dernière lettre de $p$ soit un 0.
- **Arrêt** : la tête avance à droite à chaque transition. Sur un mot $w$, la machine lit les $|w|$ lettres puis le blanc qui suit, et s’arrête alors dans $q_y$ ou $q_n$ : exactement $|w| + 1$ transitions.
- **Conclusion** : la machine s’arrête sur **toute** entrée, dans $q_y$ si $w \in L$ et dans $q_n$ sinon : $L$ est décidable. (Cette machine lit de gauche à droite sans écrire : c’est un automate fini, $L$ est même rationnel.)

### B. Cliques (Q3 à Q10)

> [!enonce] Exercice B, première partie
> Un graphe $G = (V, E)$ ; une $k$-clique est un ensemble de $k$ sommets reliés deux à deux. Le problème (K) demande : « $G$ admet-il une $k$-clique ? ».
> Q3. Pour le graphe dessiné (7 sommets), y a-t-il des 4-cliques, des 5-cliques (combien ?), des 6-cliques ? Q4. Taille (en $O(\cdot)$) de la liste des sommets d’un graphe à $n$ sommets ? Q5. Taille maximale de la liste des arêtes ? Q6. Taille d’un graphe à $n$ sommets ? Q7. Taille d’un sous-ensemble de $k$ sommets ? Q8. Donner un algorithme décidant si un sous-ensemble $K$ est une clique. Q9. Son coût ? Q10. Le problème K est-il dans NP ?

**Q3 — Les cliques du graphe.**

*Étape 1 : lire les arêtes.* Le contour de l’heptagone donne 1–2, 2–3, 3–4, 4–5, 5–6, 6–7, 7–1. Les diagonales sont 7–3, 7–4, 7–5, 6–3, 6–4, 5–3. Cela fait 13 arêtes (lues sur la photo du sujet : vérifie-les sur ta copie ; la méthode reste la même).

```svg Le graphe de la Q3 : la 5-clique {3, 4, 5, 6, 7} en bleu
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 280" width="500"><path d="M170,30 L256,71" class="ln"/><path d="M256,71 L277,164" class="ln"/><path d="M84,71 L170,30" class="ln"/><path d="M277,164 L218,239" class="ln-acc"/><path d="M218,239 L122,239" class="ln-acc"/><path d="M122,239 L63,164" class="ln-acc"/><path d="M63,164 L84,71" class="ln-acc"/><path d="M84,71 L277,164" class="ln-acc"/><path d="M84,71 L218,239" class="ln-acc"/><path d="M84,71 L122,239" class="ln-acc"/><path d="M63,164 L277,164" class="ln-acc"/><path d="M63,164 L218,239" class="ln-acc"/><path d="M122,239 L277,164" class="ln-acc"/><circle cx="170" cy="30" r="16" class="box"/><text x="170" y="35" text-anchor="middle">1</text><circle cx="256" cy="71" r="16" class="box"/><text x="256" y="76" text-anchor="middle">2</text><circle cx="277" cy="164" r="16" class="acc"/><text x="277" y="169" text-anchor="middle">3</text><circle cx="218" cy="239" r="16" class="acc"/><text x="218" y="244" text-anchor="middle">4</text><circle cx="122" cy="239" r="16" class="acc"/><text x="122" y="244" text-anchor="middle">5</text><circle cx="63" cy="164" r="16" class="acc"/><text x="63" y="169" text-anchor="middle">6</text><circle cx="84" cy="71" r="16" class="acc"/><text x="84" y="76" text-anchor="middle">7</text><text x="320" y="110" class="small">degrés : 1 et 2 → 2</text><text x="320" y="130" class="small">4, 5, 6 → 4 ; 3 et 7 → 5</text><text x="320" y="160" class="small t-acc">{3, 4, 5, 6, 7} : 5-clique</text></svg>
```

*Étape 2 : les degrés* (nombre de voisins de chaque sommet) :

| sommet | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| voisins | 2, 7 | 1, 3 | 2, 4, 5, 6, 7 | 3, 5, 6, 7 | 3, 4, 6, 7 | 3, 4, 5, 7 | 1, 3, 4, 5, 6 |
| degré | 2 | 2 | 5 | 4 | 4 | 4 | 5 |

*Étape 3 : l’argument clé.* Dans une $k$-clique, chaque sommet est relié aux $k - 1$ autres : son degré est **au moins $k - 1$**. Les sommets 1 et 2 (degré 2) ne peuvent donc appartenir à aucune clique de taille 4 ou plus. Les 4-cliques et 5-cliques sont à chercher dans $\{3, 4, 5, 6, 7\}$.

*Étape 4 : tester $\{3, 4, 5, 6, 7\}$.* Les $\binom52 = 10$ paires 3–4, 3–5, 3–6, 3–7, 4–5, 4–6, 4–7, 5–6, 5–7, 6–7 sont toutes des arêtes : c’est une 5-clique.

**Réponse.**

- **5-cliques : une seule**, $\{3, 4, 5, 6, 7\}$ (une 5-clique ne peut pas contenir 1 ou 2, et c’est le seul ensemble de 5 sommets restant).
- **4-cliques : exactement 5.** Tout sous-ensemble d’une clique est une clique, d’où les $\binom54 = 5$ cliques $\{3,4,5,6\}$, $\{3,4,5,7\}$, $\{3,4,6,7\}$, $\{3,5,6,7\}$, $\{4,5,6,7\}$. Il n’y en a pas d’autre, puisque 1 et 2 sont exclus.
- **6-cliques : aucune.** Il faudrait 6 sommets de degré au moins 5 ; seuls 3 et 7 le sont.

**Q4 à Q7 — Tailles des données.** Un numéro de sommet entre 1 et $n$ s’écrit sur $O(\log n)$ bits. Chaque réponse est donc « nombre d’entiers à écrire × $O(\log n)$ ».

- **Q4** — La liste des sommets : $n$ numéros, soit $O(n \log n)$.
- **Q5** — La liste des arêtes : au plus toutes les paires, $n(n-1)/2 = O(n^2)$ arêtes, chacune formée de deux numéros : $O(n^2 \log n)$.
- **Q6** — Le graphe (sommets + arêtes) : $O(n \log n) + O(n^2 \log n) = O(n^2 \log n)$ (le terme dominant l’emporte).
- **Q7** — Un sous-ensemble de $k$ sommets : $k$ numéros, $O(k \log n)$. Comme $k \le n$, c’est polynomial (et même plus petit) par rapport à la taille du graphe.

**Q8 — Vérifier qu’un ensemble $K$ est une clique.** On applique la définition : on teste chaque paire de sommets de $K$ en cherchant si elle figure dans la liste des arêtes.

```text
EstClique(K = [v1, ..., vk], E) :
    pour i de 1 à k :
        pour j de i+1 à k :                      // chaque paire une seule fois
            trouve <- faux
            pour chaque arête (a, b) de E :
                si (a = vi et b = vj) ou (a = vj et b = vi) :
                    trouve <- vrai
            si non trouve : renvoyer NON         // une paire n'est pas reliée
    renvoyer OUI                                 // toutes les paires sont reliées
```

Pour le problème K, on vérifie aussi que $K$ contient bien $k$ sommets **distincts**.

**Q9 — Le coût.** On multiplie les trois boucles :

- nombre de paires testées : $k(k-1)/2 = O(k^2)$ ;
- pour chaque paire, on parcourt $E$, qui a au plus $O(n^2)$ arêtes ;
- chaque comparaison de deux numéros coûte $O(\log n)$.

Total : $O(k^2 n^2 \log n)$, et comme $k \le n$, c’est $O(n^4 \log n)$ : **polynomial** en la taille du graphe.

**Q10 — K est-il dans NP ? Oui.** Pour prouver « $X \in$ NP », il faut un témoin qui vérifie trois conditions :

1. si la réponse est OUI, il existe un témoin de **taille polynomiale** : ici le témoin est la clique $K$ elle-même, de taille $O(k \log n)$ (Q7) ;
2. on le **vérifie en temps polynomial** : algorithme de Q8, en $O(k^2 n^2 \log n)$ (Q9) ;
3. si la réponse est NON (pas de $k$-clique), **aucun** ensemble ne passe la vérification.

Donc K ∈ NP.

> [!warn] NP ne veut pas dire « non polynomial »
> NP signifie « Non-déterministe Polynomial » : une solution se **vérifie** en temps polynomial. La **trouver** peut être très long (tester les $\binom nk$ sous-ensembles), cela ne change rien à l’appartenance à NP.

### B (suite). Réduction de 3-SAT à K (Q11 à Q20)

> [!enonce] Exercice B, seconde partie
> À une instance $S$ de 3-SAT à $k$ clauses, on associe le graphe $G_S$ : un sommet par littéral de chaque clause, et une arête entre deux sommets **sauf** s’ils sont dans la même clause ou s’ils sont contradictoires ($x$ et $\bar x$). Q11. Les trois sommets marqués en rouge forment une 3-clique : en déduire une affectation qui satisfait $S$. Q12. Même chose avec les sommets verts. Q13. Montrer que toute $k$-clique de $G_S$ a un sommet dans chaque clause. Q14. En déduire : si $G_S$ a une $k$-clique, $S$ est satisfaisable. Q15. Réciproquement, d’une affectation qui satisfait $S$, déduire une $k$-clique. Q16. Taille de $S$ ? Q17. Montrer que la taille de $G_S$ est polynomiale en celle de $S$. Q18. Esquisser un algorithme de construction de $G_S$. Q19. Son coût est-il polynomial ? Q20. Que conclure pour K ?

**Le but de toute cette partie.** Montrer que K est **NP-complet**. On sait déjà K ∈ NP (Q10) ; il reste à transformer n’importe quelle instance $S$ de 3-SAT en un graphe $G_S$ tel que

$$
S \text{ est satisfaisable} \iff G_S \text{ possède une } k\text{-clique} \quad (k = \text{nombre de clauses})
$$

et à montrer que cette transformation se calcule en temps polynomial.

**L’intuition de la construction.** Une arête entre deux sommets veut dire « ces deux littéraux **peuvent être vrais en même temps** » (ils ne sont pas dans la même clause et ne se contredisent pas). Une $k$-clique correspond donc à un choix d’**un littéral vrai par clause**, sans contradiction : c’est une affectation qui satisfait tout.

**Un exemple** (la photo du sujet est en noir et blanc, on ne distingue pas les sommets rouges et verts ; la méthode est identique) : $S = (x_1 \vee x_2 \vee x_3) \wedge (\bar x_1 \vee x_2 \vee \bar x_3) \wedge (x_1 \vee \bar x_2 \vee x_3)$, $k = 3$.

```svg G_S pour 3 clauses : en bleu, une 3-clique qui correspond à x₁ = 1, x₂ = 1
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 350" width="560"><path d="M90,70 L470,210" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,70" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,140" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L470,210" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,140 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L470,70" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L470,140" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,210 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,70 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,70 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,140 L360,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,210 L200,300" class="ln" style="stroke-opacity:0.35"/><path d="M470,210 L280,300" class="ln" style="stroke-opacity:0.35"/><path d="M90,70 L470,140" class="ln-acc" style=""/><path d="M90,70 L200,300" class="ln-acc" style=""/><path d="M470,140 L200,300" class="ln-acc" style=""/><circle cx="90" cy="70" r="17" class="acc"/><text x="90" y="75" text-anchor="middle">x₁</text><circle cx="90" cy="140" r="17" class="box"/><text x="90" y="145" text-anchor="middle">x₂</text><circle cx="90" cy="210" r="17" class="box"/><text x="90" y="215" text-anchor="middle">x₃</text><circle cx="470" cy="70" r="17" class="box"/><text x="470" y="75" text-anchor="middle">x̄₁</text><circle cx="470" cy="140" r="17" class="acc"/><text x="470" y="145" text-anchor="middle">x₂</text><circle cx="470" cy="210" r="17" class="box"/><text x="470" y="215" text-anchor="middle">x̄₃</text><circle cx="200" cy="300" r="17" class="acc"/><text x="200" y="305" text-anchor="middle">x₁</text><circle cx="280" cy="300" r="17" class="box"/><text x="280" y="305" text-anchor="middle">x̄₂</text><circle cx="360" cy="300" r="17" class="box"/><text x="360" y="305" text-anchor="middle">x₃</text><text x="40" y="40" class="small">clause 1</text><text x="420" y="40" class="small">clause 2</text><text x="250" y="340" class="small">clause 3</text></svg>
```

**Q11 — D’une clique à une affectation.** *Méthode à connaître par cœur* : pour chaque sommet de la clique, on rend son littéral vrai (un sommet $x_i$ donne $x_i = 1$, un sommet $\bar x_i$ donne $x_i = 0$), puis on vérifie chaque clause.

Avec la clique bleue $\{x_1$ (clause 1), $x_2$ (clause 2), $x_1$ (clause 3)$\}$ : on pose $x_1 = 1$, $x_2 = 1$ ; $x_3$ n’apparaît pas, on lui donne une valeur quelconque (0). Vérification :

- clause 1 : $x_1 \vee x_2 \vee x_3 = 1 \vee 1 \vee 0 = 1$ ;
- clause 2 : $\bar x_1 \vee x_2 \vee \bar x_3 = 0 \vee 1 \vee 1 = 1$ ;
- clause 3 : $x_1 \vee \bar x_2 \vee x_3 = 1 \vee 0 \vee 0 = 1$.

Les trois clauses sont vraies. Cela fonctionne parce que la clique prend un littéral dans chaque clause, et que ces littéraux ne se contredisent pas (sinon il n’y aurait pas d’arête entre eux).

**Q12 — Une autre clique.** Le même raisonnement donne une (autre) affectation qui satisfait $S$. Par exemple, la clique $\{x_3$ (clause 1), $\bar x_1$ (clause 2), $x_3$ (clause 3)$\}$ donne $x_3 = 1$, $x_1 = 0$, et $x_2$ libre ; clause 1 vraie grâce à $x_3$, clause 2 grâce à $\bar x_1$, clause 3 grâce à $x_3$. Deux sommets de la clique peuvent porter le même littéral ($x_3$ deux fois) : ils ne sont pas contradictoires, donc ils sont bien reliés. Des cliques différentes peuvent donner des solutions différentes.

**Q13 — Une $k$-clique a un sommet dans chaque clause.** *Idée : le principe des tiroirs.* Soit $K$ une $k$-clique de $G_S$.

1. Par construction, deux sommets d’une même clause ne sont **jamais** reliés. Dans une clique, tous les sommets sont reliés deux à deux : $K$ contient donc **au plus un** sommet de chaque clause.
2. $K$ compte $k$ sommets, répartis dans $k$ clauses à raison d’au plus un par clause. S’il manquait une clause, $K$ aurait au plus $k - 1$ sommets : impossible.

Donc $K$ contient **exactement un** sommet de chaque clause.

**Q14 — Clique ⇒ satisfaisable.** Soit $K$ une $k$-clique. Pour chaque sommet de $K$, on rend son littéral vrai ; les variables absentes de $K$ reçoivent une valeur quelconque.

- **L’affectation est bien définie** : $K$ ne peut pas contenir à la fois un sommet $x_i$ et un sommet $\bar x_i$, puisque ces deux sommets ne sont pas reliés alors que tous ceux d’une clique le sont. On ne demande donc jamais $x_i = 1$ et $x_i = 0$ en même temps.
- **Chaque clause est vraie** : d’après Q13, chaque clause a un sommet dans $K$, dont le littéral a été rendu vrai ; une clause est un « ou », elle est donc vraie.

Donc $S$ est satisfaisable.

**Q15 — Satisfaisable ⇒ clique.** Fixons une affectation qui satisfait $S$. Chaque clause est vraie, donc contient au moins un littéral vrai : on en choisit un par clause et on prend le sommet correspondant. On obtient $k$ sommets. Deux d’entre eux, $u$ et $v$ :

- sont dans des clauses **différentes** (un sommet par clause) ;
- ne sont **pas contradictoires** : ils sont tous deux vrais, et $x_j$ et $\bar x_j$ ne peuvent pas être vrais simultanément.

Aucune des deux exceptions de la construction ne s’applique : $u$ et $v$ sont reliés. Les $k$ sommets sont reliés deux à deux : c’est une $k$-clique.

*Bilan de Q14 et Q15* : $S$ satisfaisable $\iff$ $G_S$ a une $k$-clique. C’est la partie « oui ⟺ oui » de la réduction ; il reste le coût (Q16 à Q19).

**Q16 — Taille de $S$.** $S$ a $k$ clauses ; chaque clause est formée de 3 numéros de variables (il y a au plus $3k$ variables, donc chaque numéro fait $O(\log k)$ bits) et de 3 bits de négation. Une clause a une taille $O(\log k)$, et le total est $O(k \log k)$.

**Q17 — Taille de $G_S$.** $G_S$ a $n = 3k$ sommets. D’après Q6, sa taille est $O(n^2 \log n) = O(9k^2 \log(3k)) = O(k^2 \log k)$. En notant $s = k \log k$ la taille de $S$ : pour $k \ge 3$, $\log k \ge 1$, donc $k^2 \log k \le k^2 (\log k)^2 = s^2$. La taille de $G_S$ est $O(s^2)$ : **polynomiale** (quadratique) en celle de $S$.

**Q18 — L’algorithme de construction.** On numérote les sommets : le $j$-ème littéral ($j = 1, 2, 3$) de la clause $i$ reçoit le numéro $3(i - 1) + j$ (les sommets 1, 2, 3 viennent de la clause 1, les sommets 4, 5, 6 de la clause 2, etc.). Pour un sommet $a$ : clause$(a) = \lceil a/3 \rceil$, var$(a)$ son numéro de variable, bit$(a)$ = 0 pour $x$, 1 pour $\bar x$.

```text
Construire(S) :                                  // S = k clauses
    V <- [1, 2, ..., 3k]
    E <- liste vide
    pour a de 1 à 3k :
        pour b de a+1 à 3k :
            si clause(a) = clause(b) : on passe                    // même clause
            sinon si var(a) = var(b) et bit(a) != bit(b) : on passe // x et non x
            sinon : ajouter (a, b) à E
    renvoyer (G_S = (V, E), k)
```

**Q19 — Le coût.** Il y a $3k(3k - 1)/2 = O(k^2)$ paires $(a, b)$ ; pour chacune, quelques comparaisons d’entiers $\le 3k$ ($O(\log k)$) et éventuellement l’écriture d’une arête ($O(\log k)$). Total $O(k^2 \log k)$ : polynomial en la taille $O(k \log k)$ de $S$. (Sur une machine de Turing, les déplacements de la tête multiplient ce coût par un polynôme : il reste polynomial.)

**Q20 — Conclusion.** D’après Q14 et Q15, $S$ est satisfaisable si et seulement si $(G_S, k)$ a une $k$-clique ; d’après Q17 à Q19, la transformation $S \mapsto (G_S, k)$ se calcule en temps polynomial. Donc **3-SAT $\le_p$ K**. Or 3-SAT est NP-complet et K ∈ NP (Q10) : **K est NP-complet**.

> [!warn] Le sens de la réduction
> Pour montrer que K est difficile, on réduit un problème **connu comme difficile** (3-SAT) **vers** K : 3-SAT $\le_p$ K. Le sens inverse ne prouverait rien sur la difficulté de K.

## Examen du 17 décembre 2025

### A. Machine de Turing pour $L = \{a^n b^{2n} \mid n \in \mathbb{N}\}$

> [!enonce] Exercice A
> Q1. Écrire une machine de Turing (à une seule bande) qui reconnaît le langage $L = \{a^n b^{2n} \mid n \in \mathbb{N}\}$. Q2. Le langage $L$ est-il décidable ?

**Q1 — La machine.**

**Les mots de $L$** : $\varepsilon$ ($n = 0$), `abb` ($n = 1$), `aabbbb` ($n = 2$)… Pas dans $L$ : `ab`, `abbb`, `bba`, `abab`.

**L’idée : on épluche le mot comme un oignon.** On efface un `a` au début, deux `b` à la fin, et on recommence avec ce qui reste. Si tout s’efface proprement jusqu’au mot vide, le mot était dans $L$ ; si à un moment ce n’est pas possible (un `b` au début, pas assez de `b` à la fin…), il n’y était pas.

**Pourquoi ça marche** : un mot de $L$ non vide s’écrit $a^n b^{2n} = a \cdot \big(a^{n-1} b^{2(n-1)}\big) \cdot bb$. Retirer un `a` devant et `bb` derrière donne $a^{n-1}b^{2(n-1)}$, qui est encore dans $L$. Et réciproquement, si $v \in L$ alors $a\,v\,bb \in L$.

```svg Un tour d’épluchage : on efface le premier a et les deux derniers b
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 130" width="520">
<rect x="40" y="20" width="36" height="34" class="ko"/><rect x="76" y="20" width="36" height="34" class="box"/><rect x="112" y="20" width="36" height="34" class="box"/><rect x="148" y="20" width="36" height="34" class="box"/><rect x="184" y="20" width="36" height="34" class="box"/><rect x="220" y="20" width="36" height="34" class="ko"/><rect x="256" y="20" width="36" height="34" class="ko"/>
<text x="58" y="42" text-anchor="middle" class="mono">a</text><text x="94" y="42" text-anchor="middle" class="mono">a</text><text x="130" y="42" text-anchor="middle" class="mono">b</text><text x="166" y="42" text-anchor="middle" class="mono">b</text><text x="202" y="42" text-anchor="middle" class="mono">b</text><text x="238" y="42" text-anchor="middle" class="mono">b</text><text x="274" y="42" text-anchor="middle" class="mono">b</text>
<text x="310" y="42" class="small">← le mot de départ (n = 2… s’il est dans L)</text>
<rect x="76" y="80" width="36" height="34" class="acc"/><rect x="112" y="80" width="36" height="34" class="acc"/><rect x="148" y="80" width="36" height="34" class="acc"/><rect x="184" y="80" width="36" height="34" class="acc"/>
<text x="94" y="102" text-anchor="middle" class="mono">a</text><text x="130" y="102" text-anchor="middle" class="mono">b</text><text x="166" y="102" text-anchor="middle" class="mono">b</text><text x="202" y="102" text-anchor="middle" class="mono">b</text>
<text x="310" y="102" class="small">← ce qui reste : on recommence</text>
</svg>
```

**La machine** (on efface en écrivant $\square$) :

| | a | b | □ | rôle de l’état |
|---|---|---|---|---|
| $q_0$ | $(q_1, \square, R)$ | $(q_n, b, N)$ | $(q_y, \square, N)$ | début d’un tour : effacer le premier a |
| $q_1$ | $(q_1, a, R)$ | $(q_1, b, R)$ | $(q_2, \square, L)$ | aller au bout à droite |
| $q_2$ | $(q_n, a, N)$ | $(q_3, \square, L)$ | $(q_n, \square, N)$ | effacer le dernier b |
| $q_3$ | $(q_n, a, N)$ | $(q_4, \square, L)$ | $(q_n, \square, N)$ | effacer l’avant-dernier b |
| $q_4$ | $(q_4, a, L)$ | $(q_4, b, L)$ | $(q_0, \square, R)$ | revenir au début du mot restant |

**Lecture des cas de rejet** : en $q_0$, un `b` au début (le mot ne commence pas par `a`) ; en $q_2$ ou $q_3$, un `a` ou un blanc là où on attendait un `b` (il n’y a pas deux `b` à la fin).

```automaton
%% Graphe de la machine aⁿb²ⁿ (les flèches vers q_n sont omises)
state q₀ @ 0,0 initial
state q₁ @ 1,0
state q₂ @ 2,0
state q₃ @ 2,1
state q₄ @ 1,1
state q_y @ 0,1 accept
q₀ -> q₁ : a → □, R
q₁ -> q₁ : a, b : R
q₁ -> q₂ : □ → □, L
q₂ -> q₃ : b → □, L
q₃ -> q₄ : b → □, L
q₄ -> q₄ : a, b : L loop=bottom
q₄ -> q₀ : □ → □, R
q₀ -> q_y : □
```

**Trace sur `abb`** (accepté) :

| pas | état | bande | |
|---|---|---|---|
| 0 | $q_0$ | [a]bb | on efface le a |
| 1 | $q_1$ | □[b]b | on va au bout |
| 3 | $q_1$ | □bb[□] | demi-tour |
| 4 | $q_2$ | □b[b] | on efface le dernier b |
| 5 | $q_3$ | □[b]□ | on efface l’avant-dernier b |
| 6 | $q_4$ | [□]□□ | on revient |
| 7 | $q_0$ | [□] | plus rien : $q_y$, **accepté** |

**Trace sur `ab`** (rejeté) : $q_0$ efface le `a` ; $q_1$ va au bout ; $q_2$ efface le `b` ; $q_3$ lit un blanc au lieu d’un deuxième `b` : arrêt en $q_n$.

> [!thm] Correction et décidabilité
> **Un tour.** Partant de $q_0$ avec un mot $u$ sur la bande : si $u = \varepsilon$, la machine accepte ; si $u$ commence par `b`, elle rejette ; si $u = a\,u'$, elle efface ce `a`, va au bout, vérifie que $u'$ finit par `bb` (sinon elle rejette en $q_2$ ou $q_3$) ; si $u' = v\,bb$, elle efface ces deux `b` et revient en $q_0$ avec $v$ sur la bande. **Un tour remplace $a\,v\,bb$ par $v$.**
>
> **Invariant.** $a\,v\,bb \in L \iff v \in L$. Donc, à chaque passage en $q_0$ : « le mot restant est dans $L$ ⟺ le mot de départ est dans $L$ ».
>
> **Terminaison (variant).** Chaque tour efface 3 lettres et ne fait qu’un aller-retour sur un mot fini : le nombre de lettres restantes, entier positif, diminue strictement. Il y a au plus $|w|/3 + 1$ tours.
>
> **Conclusion.** Arrêt en $q_y$ : le mot restant est $\varepsilon \in L$, donc $w \in L$. Arrêt en $q_n$ : le mot restant n’est pas dans $L$, donc $w \notin L$. La machine s’arrête sur **toute** entrée, dans $q_y$ si $w \in L$ et dans $q_n$ sinon : **$L$ est décidable**. ∎

**Q2 — Décidable ? Oui**, d’après l’encadré ci-dessus : la machine s’arrête sur **toute** entrée (chaque tour efface 3 lettres ou s’arrête en $q_n$, et ne fait qu’un aller-retour sur une portion finie de la bande : au plus $|w|/3 + 1$ tours), dans $q_y$ si $w \in L$ et dans $q_n$ sinon.

> [!warn] Les oublis qui coûtent des points
> - « La machine reconnaît $L$ » ne suffit pas pour « décidable » : il faut écrire qu’elle **s’arrête toujours**, et pourquoi (le variant).
> - Oublier la colonne $\square$ ou le cas du mot vide ($n = 0$).

### B. Machine à registres calculant $n(n+1)/2$

> [!enonce] Exercice B
> Q3. Dessiner une machine à registres qui prend en entrée un entier $n$ et calcule $\dfrac{n(n+1)}{2} = \sum_{k=1}^{n} k$.

**Rappel** : $\frac{n(n+1)}{2} = 1 + 2 + \dots + n$ (pour $n = 3$ : $1 + 2 + 3 = 6$).

**L’idée** : on ajoute à $S$ successivement $n$, puis $n - 1$, …, puis 1. Le registre $N$ sert de compteur et indique combien ajouter. À chaque tour : on retire 1 à $N$ (qui passe de $v$ à $v - 1$) et on ajoute 1 à $S$, puis on **copie** $N$ dans $S$ (ce qui ajoute $v - 1$ de plus) en le sauvegardant dans $T$, puis on restaure $N$. Total ajouté pendant le tour : $1 + (v - 1) = v$.

Registres : $N$ (entrée $n$), $S$ (résultat), $T$ (sauvegarde).

```regmachine
%% n(n+1)/2 : à chaque tour, on ajoute à S la valeur courante de N, puis N diminue de 1
debut -> B @ 0,0
B: N- -> s1 | 0 -> fin @ 0,1
s1: S+ -> C @ 0,2
C: N- -> s2 | 0 -> R @ 0,3
s2: S+ -> t1 @ 0,4
t1: T+ -> C @ 0,5
R: T- -> n1 | 0 -> B @ 1,3
n1: N+ -> R @ 1,4
fin @ 1,1
```

La même machine en texte :

```text
B : N-  (si 0 -> fin)     // tour principal : N passe de v à v-1
    S+                     // on ajoute 1 à S
C : N-  (si 0 -> R)        // copie : N vidé dans S et dans T
    S+ ; T+ ; retour à C
R : T-  (si 0 -> B)        // restauration : T vidé dans N
    N+ ; retour à R
```

**Trace pour $n = 3$** (valeurs à chaque passage en $B$) :

| passage en $B$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $N$ | 3 | 2 | 1 | 0 |
| $S$ | 0 | 3 | 5 | 6 |
| $T$ | 0 | 0 | 0 | 0 |

On ajoute 3, puis 2, puis 1 : $S = 6 = \frac{3 \times 4}{2}$ ✓. On remarque que $S + \frac{N(N+1)}{2}$ vaut toujours 6 : $0 + 6$, $3 + 3$, $5 + 1$, $6 + 0$. C’est l’invariant.

> [!thm] Correction par invariant
> **Invariant** au sommet $B$ : $T = 0$ et $S + \dfrac{N(N+1)}{2} = \dfrac{n(n+1)}{2}$.
>
> **Initialisation** : au premier passage, $N = n$, $S = T = 0$, et $0 + \frac{n(n+1)}{2} = \frac{n(n+1)}{2}$ ✓.
>
> **Hérédité** : supposons qu’on passe en $B$ avec $N = v > 0$, $S = s$, $T = 0$ et l’invariant vrai. Le sommet $N^-$ donne $N = v - 1$ ; $S^+$ donne $S = s + 1$. La boucle de copie vide $N$ en ajoutant $v - 1$ à $S$ et à $T$ : $S = s + v$, $T = v - 1$, $N = 0$. La restauration vide $T$ dans $N$ : $N = v - 1$, $T = 0$. Au passage suivant en $B$ :
> $$
> S + \frac{N(N+1)}{2} = s + v + \frac{(v-1)v}{2} = s + \frac{2v + v^2 - v}{2} = s + \frac{v(v+1)}{2}
> $$
> qui vaut $\frac{n(n+1)}{2}$ par hypothèse ✓.
>
> **Sortie** : on sort par l’arc 0 de $B$ quand $N = 0$ ; l’invariant donne $S + 0 = \frac{n(n+1)}{2}$ ✓.
>
> **Terminaison** : les boucles internes vident un registre de valeur finie ; $N$ diminue de 1 à chaque tour principal, il y a donc exactement $n$ tours. ∎

### C. Problèmes de classe RE

> [!enonce] Exercice C
> $L_1$ et $L_2$ sont deux langages de classe RE. Q4. Montrer que $L_1 \cap L_2$ est de classe RE. Q5. En est-il de même pour $L_1 \cup L_2$ ? Q6. Montrer que l’ensemble des langages de classe RE est dénombrable. Q7. L’ensemble des langages n’appartenant pas à la classe RE est-il dénombrable ?

**Ce qu’on sait.** Il existe des machines $M_1$ et $M_2$ qui s’arrêtent en $q_y$ exactement sur les mots de $L_1$ (resp. $L_2$) et qui, sur les autres mots, **rejettent ou ne s’arrêtent jamais**. Toute la difficulté de l’exercice est là.

**Q4 — L’intersection.**

> [!thm] $L_1, L_2 \in RE \Rightarrow L_1 \cap L_2 \in RE$
> Soient $M_1$, $M_2$ des machines qui reconnaissent $L_1$ et $L_2$. On construit $M$ qui, sur $w$ : recopie $w$ sur une deuxième bande ; simule $M_1$ sur $w$ ; si $M_1$ s’arrête en $q_y$, simule $M_2$ sur la copie, et s’arrête en $q_y$ si $M_2$ le fait.
> - Si $w \in L_1 \cap L_2$ : $M_1$ accepte en temps fini, puis $M_2$ aussi : $M$ accepte.
> - Si $w \notin L_1$ : $M_1$ rejette ou boucle, donc $M$ n’atteint jamais $q_y$. Si $w \in L_1$ mais $w \notin L_2$ : idem avec $M_2$.
>
> Donc $M$ s’arrête en $q_y$ si et seulement si $w \in L_1 \cap L_2$ : elle reconnaît $L_1 \cap L_2$ (et plusieurs bandes se simulent à une bande). ∎

**Pourquoi « en série » suffit ici** : pour accepter, il faut que **les deux** acceptent. Si $M_1$ boucle, le mot n’est pas dans $L_1$, donc pas dans l’intersection : boucler est alors un comportement autorisé.

```mermaid
%% Intersection : M₁ puis M₂ (en série)
flowchart LR
  W["w"] --> M1["M₁ sur w"]
  M1 -- "q_y" --> M2["M₂ sur w"]
  M2 -- "q_y" --> Y["accepter"]
  M1 -. "rejette ou boucle" .-> X["jamais q_y"]
  classDef ok fill:#fffff7,stroke:#00000f
  class Y ok
```

**Q5 — L’union : oui, mais en parallèle.**

> [!thm] $L_1, L_2 \in RE \Rightarrow L_1 \cup L_2 \in RE$
> **Piège** : « d’abord $M_1$, puis $M_2$ » ne marche pas : si $w \in L_2$ mais $w \notin L_1$ et que $M_1$ boucle sur $w$, on ne lance jamais $M_2$, et on rate un mot de l’union.
>
> **La bonne construction** : $M$ copie $w$ sur deux bandes puis exécute **en alternance** une transition de $M_1$, une transition de $M_2$, etc. Dès que l’une atteint $q_y$, $M$ s’arrête en $q_y$.
> - Si $w \in L_1$ : $M_1$ accepte en $t$ transitions ; $M$ accepte en au plus $2t$ étapes, même si $M_2$ boucle (de même si $w \in L_2$).
> - Si $w \notin L_1 \cup L_2$ : aucune des deux n’accepte, $M$ n’atteint jamais $q_y$. ∎

```mermaid
%% Union : M₁ et M₂ en alternance (en parallèle) ; la première qui accepte gagne
flowchart LR
  W["w"] --> P["alterner un pas de M₁<br/>et un pas de M₂"]
  P -- "M₁ atteint q_y" --> Y["accepter"]
  P -- "M₂ atteint q_y" --> Y
  classDef ok fill:#fffff7,stroke:#00000f
  class Y ok
```

**Q6 — Les langages RE forment un ensemble dénombrable.** *Idée* : chaque langage RE provient d’au moins une machine de Turing, et il n’y a qu’une infinité **dénombrable** de machines (une machine est décrite par un texte fini).

1. **Les machines sont dénombrables.** Une machine $M$ est entièrement décrite par un mot fini $\langle M \rangle$ sur $\{0, 1\}$ (son tableau de transitions encodé). L’application $M \mapsto \langle M \rangle$ est une injection de l’ensemble des machines dans $\{0, 1\}^*$, qui est dénombrable. Donc l’ensemble des machines est dénombrable.
2. **Une surjection.** L’application $\Phi : M \mapsto L(M)$ (le langage reconnu par $M$) va de l’ensemble des machines dans l’ensemble des langages RE, et elle est **surjective** : par définition, tout langage RE est reconnu par une machine.
3. **Conclusion.** L’image d’un ensemble dénombrable par une surjection est dénombrable (on numérote les machines, et on associe à chaque langage RE le plus petit numéro d’une machine qui le reconnaît : c’est une injection dans $\mathbb{N}$).

L’ensemble des langages RE est donc dénombrable (et infini : chaque singleton $\{w\}$ est RE).

**Q7 — Les langages non RE : non dénombrables.** Par l’absurde, supposons cet ensemble dénombrable.

- L’ensemble de **tous** les langages sur $A$ est $\mathcal{P}(A^*)$. Comme $A^*$ est infini dénombrable, $\mathcal{P}(A^*)$ est en bijection avec $\mathcal{P}(\mathbb{N})$, qui **n’est pas** dénombrable (argument diagonal de Cantor).
- Or l’ensemble de tous les langages est la réunion des langages RE et des langages non RE. Ce serait une réunion de deux ensembles dénombrables (Q6 et l’hypothèse), donc un ensemble dénombrable : **contradiction**.

L’ensemble des langages non RE n’est donc pas dénombrable : « presque tous » les langages ne sont même pas semi-décidables.

### D. La machine $B_2$ (castor affairé)

> [!enonce] Exercice D
> Alphabet $\{1\}$ ; on part d’une bande entièrement blanche dans l’état $q_0$, et la machine s’arrête en atteignant $q_f$. $T(M)$ est le nombre de transitions avant l’arrêt (0 si la machine ne s’arrête jamais) ; $\mathcal{M}_n$ est l’ensemble des machines à $n$ états non finaux, et $\beta(n) = \max_{M \in \mathcal{M}_n} T(M)$. Q8. Exécuter la machine $B_2$ jusqu’à son arrêt : contenu final de la bande, valeur de $T(B_2)$. Q9. Montrer que $\beta(2) \ge 6$. Q10. Soit $M \in \mathcal{M}_n$ ; on suppose $\beta(n)$ connu : montrer qu’on peut déterminer si $M$ s’arrête. Q11. En déduire que $\beta$ n’est pas calculable.

**L’idée** : parmi toutes les machines à $n$ états qui finissent par s’arrêter quand on les lance sur une bande vide, laquelle travaille **le plus longtemps** ? Le nombre maximal de pas, $\beta(n)$, est un nombre bien défini (il y a un nombre fini de machines à $n$ états). Pourtant, **aucun programme ne peut le calculer**.

> [!def] Cadre
> Alphabet $\{1\}$ (la bande ne contient que des □ et des 1), départ sur **bande blanche** dans l’état $q_0$, arrêt en atteignant l’état $q_f$. $T(M)$ = nombre de transitions avant l’arrêt (on pose 0 si la machine ne s’arrête jamais). $\mathcal{M}_n$ = l’ensemble des machines à $n$ états non finaux : il est **fini**. On définit
> $$
> \beta(n) = \max_{M \in \mathcal{M}_n} T(M)
> $$

> [!ex] La machine $B_2$
> | | □ | 1 |
> |---|---|---|
> | $q_0$ | $(q_1, \square, L)$ | $(q_f, 1, L)$ |
> | $q_1$ | $(q_0, 1, R)$ | $(q_1, 1, L)$ |

**Trace** (les cases sont numérotées à partir de la position de départ 0 ; la case lue est entre crochets) :

| pas | état | bande (cases −2 à 0) | action |
|---|---|---|---|
| 0 | $q_0$ | □ □ [□] | lit □ : va à gauche, $q_1$ |
| 1 | $q_1$ | □ [□] □ | lit □ : écrit 1, va à droite, $q_0$ |
| 2 | $q_0$ | □ 1 [□] | lit □ : va à gauche, $q_1$ |
| 3 | $q_1$ | □ [1] □ | lit 1 : va à gauche |
| 4 | $q_1$ | [□] 1 □ | lit □ : écrit 1, va à droite, $q_0$ |
| 5 | $q_0$ | 1 [1] □ | lit 1 : $q_f$ |
| 6 | $q_f$ | 1 1 □ | arrêt |

Bande finale `11`, **$T(B_2) = 6$**.

- **$\beta(2) \ge 6$** : $B_2$ est une machine à 2 états non finaux et $T(B_2) = 6$ ; or $\beta(2)$ est le **maximum** des $T(M)$ sur $\mathcal{M}_2$, donc il est au moins égal à 6. Pour minorer un maximum, **un seul exemple** suffit.

> [!thm] Si on connaissait $\beta(n)$, on déciderait l’arrêt des machines de $\mathcal{M}_n$ (Q10)
> $\beta(n)$ sert de **chronomètre** : on simule $M$ sur bande blanche pendant **au plus $\beta(n)$ transitions** ; si elle atteint $q_f$, on répond « elle s’arrête », sinon « elle ne s’arrête pas ».
> - L’algorithme s’arrête toujours (au plus $\beta(n)$ pas simulés).
> - Il répond juste : si $M$ s’arrêtait, ce serait après $T(M) \le \beta(n)$ transitions (définition du maximum), donc pendant la simulation. Si elle ne s’est pas arrêtée après $\beta(n)$ pas, elle ne s’arrêtera jamais.

> [!thm] $\beta$ n’est pas calculable (Q11)
> Supposons qu’une machine calcule $\beta$. Pour une machine $M$ quelconque, on compte ses $n$ états non finaux, on calcule $\beta(n)$, puis on applique Q10 : on déciderait l’**arrêt sur bande blanche**. Or ce problème est indécidable (de $(M, w)$ on fabrique $M_w$ qui écrit $w$ puis lance $M$ : décider l’arrêt sur bande blanche déciderait l’arrêt). Contradiction. ∎

Valeurs connues : $\beta(2) = 6$, $\beta(3) = 21$, $\beta(4) = 107$, $\beta(5) = 47\,176\,870$. $\beta$ croît plus vite que **toute** fonction calculable.

## Session 2 du 10 juin 2026

### A. Machine de Turing pour $\{a^n b^{2n}\}$

> [!enonce] Exercice A
> Soit $A = \{a, b\}$. Q1. Écrire une machine de Turing sur l’alphabet $A$ qui reconnaît le langage $\{a^n b^{2n} \mid n \in \mathbb{N}\}$.

C’est exactement la question A de décembre 2025 : reprendre la machine à 5 états, sa trace et sa justification ci-dessus. Cet exercice tombe à chaque session : retiens la technique « effacer un symbole à gauche, deux à droite, et recommencer ». Elle s’adapte à $a^n b^n$ (un seul `b` à effacer), à $a^n b^{3n}$ (trois) ou à $a^{2n} b^n$ (deux `a`, un `b`) : il suffit d’ajouter ou de retirer des états « efface encore un symbole ».

### B. Machine à registres calculant $2^n$

> [!enonce] Exercice B
> Q2. Dessiner une machine à registres qui prend en entrée un entier $n$ et calcule $2^n$.

**L’idée** : $2^n = 2 \times 2 \times \dots \times 2$ ($n$ fois). On met $R$ à 1 ($= 2^0$), puis on **double** $R$ exactement $n$ fois. Doubler $R$ : vider $R$ dans $T$ avec **deux** $T^+$ par $R^-$ (donc $T = 2R$), puis vider $T$ dans $R$.

```regmachine
%% 2ⁿ : R part de 1 et est doublé N fois
debut -> P @ 0,0
P: R+ -> B @ 0,1
B: N- -> D | 0 -> fin @ 0,2
D: R- -> t1 | 0 -> E @ 0,3
t1: T+ -> t2 @ 0,4
t2: T+ -> D @ 0,5
E: T- -> r1 | 0 -> B @ 1,3
r1: R+ -> E @ 1,4
fin @ 1,2
```

```text
début -> R+ -> B : N-  (si 0 -> fin)
D : R-  (si 0 -> E) ; T+ ; T+ ; retour à D     // T = 2R, R = 0
E : T-  (si 0 -> B) ; R+ ; retour à E          // R = T, T = 0
```

- **Invariant** en $B$ : $T = 0$ et $R = 2^{n - N}$.
- **Initialisation** : $R = 1 = 2^0$ et $N = n$, donc $2^{n - n} = 1$ ✓.
- **Hérédité** : un tour fait $N \leftarrow N - 1$ et $R \leftarrow 2R = 2 \cdot 2^{n - N} = 2^{n - (N-1)}$ ✓.
- **Sortie** : $N = 0$, donc $R = 2^n$ ✓.
- **Trace** pour $n = 3$ : $(N, R) = (3, 1), (2, 2), (1, 4), (0, 8)$.

**Trace détaillée pour $n = 3$** (valeurs à chaque passage au sommet $B$ ; $T$ y vaut toujours 0) :

| moment | $N$ | $R$ | ce qui vient de se passer |
|---|---|---|---|
| après le $R^+$ initial | 3 | 1 | $R = 2^0$ |
| fin du tour 1 | 2 | 2 | $N^-$, puis $R$ vidé dans $T$ ($T = 2$), puis $T$ vidé dans $R$ |
| fin du tour 2 | 1 | 4 | même chose : $R$ doublé |
| fin du tour 3 | 0 | 8 | $R$ doublé |
| $N^-$ lit 0 | 0 | 8 | sortie vers fin : $R = 8 = 2^3$ ✓ |

Pour $n = 0$, le premier $N^-$ sort immédiatement et $R = 1 = 2^0$ ✓.

### C. Le problème de correspondance de Post (PCP)

> [!enonce] Exercice C
> Un **domino** porte un mot en haut ($u_i$) et un mot en bas ($v_i$). On aligne des dominos (chacun réutilisable) selon une suite $S$, et on lit tout le haut $U(S)$ et tout le bas $V(S)$. Question : existe-t-il une suite qui utilise chaque domino au moins une fois et telle que $U(S) = V(S)$ ? Q3. Montrer que la réponse est oui pour les dominos $\left[\frac{1}{111}\right], \left[\frac{10111}{10}\right], \left[\frac{10}{0}\right]$. Q4. Montrer que la réponse est non pour $\left[\frac{12}{21}\right], \left[\frac{23}{32}\right], \left[\frac{1}{1}\right]$. Q5. Le PCP est-il dans NP ? Q6. (SPCP : $|u_i| = |v_i|$ pour tout $i$) Montrer que la réponse est oui si et seulement si $u_i = v_i$ pour tout $i$. Q7. En déduire que SPCP est décidable. Q8. SPCP est-il dans P ?

**Q3 — Chercher une solution.** *Méthode* : on construit la suite domino par domino en surveillant le **retard**, le morceau qu’une ligne a en plus de l’autre. À chaque étape, la ligne la plus courte doit être un **préfixe** (un début) de la plus longue, sinon c’est une impasse.

1. Premier domino : $d_3$ est impossible (le haut commence par 1, le bas par 0). Essayons $d_2$ : haut `10111`, bas `10`. Le bas a un retard de `111`.
2. Il faut un domino dont le bas commence par des 1 : $d_1$ (bas `111`). Haut `101111`, bas `10111` : le haut a une lettre d’avance.
3. Encore $d_1$ : haut `1011111`, bas `10111111` : c’est le bas qui a une lettre d’avance (un `1`).
4. Enfin $d_3$ (haut `10`, bas `0`) : haut `101111110`, bas `101111110`. **Égalité.**

```svg La solution (2, 1, 1, 3) : les deux lignes ont la même longueur et les mêmes lettres
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 120" width="470"><rect x="30" y="20" width="120" height="34" class="acc"/><text x="90.0" y="42" text-anchor="middle" class="mono">10111</text><rect x="150" y="20" width="24" height="34" class="acc"/><text x="162.0" y="42" text-anchor="middle" class="mono">1</text><rect x="174" y="20" width="24" height="34" class="acc"/><text x="186.0" y="42" text-anchor="middle" class="mono">1</text><rect x="198" y="20" width="48" height="34" class="acc"/><text x="222.0" y="42" text-anchor="middle" class="mono">10</text><rect x="30" y="54" width="48" height="34" class="box2"/><text x="54.0" y="76" text-anchor="middle" class="mono">10</text><rect x="78" y="54" width="72" height="34" class="box2"/><text x="114.0" y="76" text-anchor="middle" class="mono">111</text><rect x="150" y="54" width="72" height="34" class="box2"/><text x="186.0" y="76" text-anchor="middle" class="mono">111</text><rect x="222" y="54" width="24" height="34" class="box2"/><text x="234.0" y="76" text-anchor="middle" class="mono">0</text><text x="54.0" y="106" text-anchor="middle" class="small">d₂</text><text x="114.0" y="106" text-anchor="middle" class="small">d₁</text><text x="186.0" y="106" text-anchor="middle" class="small">d₁</text><text x="234.0" y="106" text-anchor="middle" class="small">d₃</text><text x="266" y="42" class="small">U = 101111110</text><text x="266" y="76" class="small">V = 101111110</text></svg>
```

La suite $(2, 1, 1, 3)$ utilise chacun des trois dominos et donne $U = V = 101111110$ : la réponse est **oui**. (L’énoncé parle de « quatre dominos » : coquille, ou allusion aux 4 dominos de la solution.)

**Q4 — Pourquoi la réponse est non.** *Observation clé* : dans chaque domino, le haut et le bas ont la **même longueur** (2 et 2, 2 et 2, 1 et 1). Quand on aligne des dominos, le haut et le bas avancent donc exactement du même nombre de lettres : chaque domino occupe **les mêmes positions** en haut et en bas.

Soit $S$ une suite qui utilise chaque domino au moins une fois ; elle utilise en particulier $d_1$ ou $d_2$. Soit $j$ la position du **premier** domino de $S$ qui n’est pas $d_3$. Avant lui, il n’y a que des $d_3 = \left[\frac{1}{1}\right]$ : les $j - 1$ premières lettres de $U$ et de $V$ valent toutes 1, et le domino $s_j$ commence à la même position $j$ en haut et en bas.

- Si $s_j = d_1$ : la $j$-ème lettre de $U$ est 1 (début de `12`), celle de $V$ est 2 (début de `21`).
- Si $s_j = d_2$ : la $j$-ème lettre de $U$ est 2, celle de $V$ est 3.

Dans les deux cas $U(S) \ne V(S)$. Aucune suite ne convient : la réponse est **non**.

**Q5 — PCP ∉ NP.**

1. **Tout problème de NP est décidable.** Si $L \in$ NP, avec des témoins de taille au plus $p(|x|)$ vérifiables en temps $q(|x|)$, alors pour décider $x \in L$ on essaie tous les témoins de taille $\le p(|x|)$ (ils sont en nombre fini) : on répond oui si l’un est accepté. C’est exponentiel, mais ça termine toujours.
2. **Le PCP est indécidable** (théorème de Post, 1946 : des dominos peuvent « simuler » le calcul d’une machine de Turing, donc savoir résoudre le PCP permettrait de décider l’arrêt).

Si le PCP était dans NP, il serait décidable : contradiction. Donc **PCP ∉ NP**.

> [!warn] « Mais une solution se vérifie facilement ! »
> C’est vrai : étant donné $S$, calculer $U(S)$ et $V(S)$ et les comparer est rapide. Mais pour être dans NP, il faut aussi que le témoin ait une **taille polynomiale** en la taille des dominos. Or la plus courte solution peut être gigantesque (certaines instances de quelques dominos ont une plus courte solution de plusieurs centaines d’éléments), et rien ne borne sa longueur.

**Q6 — SPCP : oui ⟺ $u_i = v_i$ pour tout $i$.** Il y a deux sens à prouver.

- **(⇐)** Si $u_i = v_i$ pour tout $i$, la suite $S = (1, 2, \dots, n)$ utilise chaque domino une fois et $U(S) = u_1 \cdots u_n = v_1 \cdots v_n = V(S)$ : la réponse est oui.
- **(⇒)** Soit $S = (s_1, \dots, s_k)$ une solution qui utilise tous les dominos. Comme chaque domino a ses deux mots de même longueur, pour tout $j$ : $|u_{s_1} \cdots u_{s_j}| = |v_{s_1} \cdots v_{s_j}|$. Le $j$-ème domino occupe donc les **mêmes positions** dans $U(S)$ et dans $V(S)$. Comme $U(S) = V(S)$, les lettres à ces positions coïncident : $u_{s_j} = v_{s_j}$ pour tout $j$. Chaque domino $i$ apparaît dans $S$, donc $u_i = v_i$ pour tout $i$.

(Q4 était un cas particulier de ce raisonnement : $d_1$ vérifie `12` ≠ `21`, donc la réponse est non.)

**Q7 — SPCP est décidable.** D’après Q6, l’algorithme suivant répond correctement : pour $i$ de 1 à $n$, comparer $u_i$ et $v_i$ lettre par lettre ; répondre oui s’ils sont tous égaux, non sinon. Le nombre de dominos et leurs longueurs sont finis : l’algorithme s’arrête toujours, avec la bonne réponse.

**Q8 — SPCP est dans P.** L’algorithme de Q7 fait au plus $\sum_i |u_i|$ comparaisons de lettres : un nombre **linéaire** en la taille $N$ de l’entrée. Même sur une machine de Turing à une bande, les allers-retours de la tête donnent au pire $O(N^2)$ transitions : polynomial. **SPCP ∈ P.**

> [!tip] La morale de l’exercice
> Un problème indécidable (PCP) peut avoir un **cas particulier** très facile (SPCP, linéaire). C’est la contrainte « même longueur » qui supprime tout décalage entre le haut et le bas, et avec lui toute la difficulté.

## Fiche méthode : les réflexes de l’examen

| on te demande… | réflexe |
|---|---|
| écrire une MT | 1) une phrase d’idée ; 2) le tableau états × symboles, colonne □ comprise ; 3) le sens de chaque état ; 4) une trace sur un mot accepté et sur un mot rejeté |
| « $L$ est-il décidable ? » | donner une MT (ou un algorithme) et justifier qu’elle **s’arrête toujours** (variant) et répond juste (invariant) |
| machine à registres | registres auxiliaires à 0 ; copier $X$ : vider $X$ en incrémentant $Y$ et $T$, puis vider $T$ dans $X$ ; doubler : deux $T^+$ par $R^-$ ; donner une trace et un invariant |
| clôture de RE | ∩ : les machines l’une après l’autre ; ∪ : en parallèle (pas alternés), sinon on reste bloqué dans une boucle infinie |
| dénombrable ? | machines = mots finis, donc dénombrables ; image d’un dénombrable par une surjection : dénombrable ; $\mathcal{P}(\mathbb{N})$ et l’ensemble des langages : non dénombrables ; réunion de deux dénombrables : dénombrable |
| $X \in$ NP ? | témoin + taille polynomiale + vérification polynomiale ; si $X$ est indécidable, $X \notin$ NP |
| $X$ NP-complet ? | $X \in$ NP, et un problème NP-complet connu $\le_p X$ : transformation polynomiale, « oui ⟺ oui » prouvé dans les deux sens |
| tailles en $O(\cdot)$ | (nombre d’entiers) × $O(\log(\text{valeur max}))$ ; graphe : $O(n^2 \log n)$ |
| « $f$ n’est pas calculable » | par l’absurde : si $f$ était calculable, on déciderait le problème de l’arrêt |
