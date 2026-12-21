## Pourquoi ce chapitre ?

La calculabilité répond à la question « **peut-on** résoudre ce problème avec une machine ? ». La complexité pose la question suivante : « **en combien de temps** ? ». Un algorithme qui demanderait des milliards d’années n’est pas plus utile qu’un algorithme qui n’existe pas. On va donc classer les problèmes selon le temps nécessaire, et rencontrer la grande question ouverte de l’informatique : **P = NP ?**. Elle est aussi au cœur de la cryptographie : la sécurité de RSA repose sur l’idée qu’un problème (factoriser) est difficile alors que sa vérification est facile.

## Mesurer la vitesse de croissance : les notations de Landau

On veut comparer des algorithmes **indépendamment** de la machine (un ordinateur deux fois plus rapide divise tous les temps par 2) et pour les **grandes** entrées (pour les petites, tout va vite). On ne garde donc que **l’ordre de grandeur** de la croissance : on ignore les constantes multiplicatives et les termes négligeables.

```svg Croissance comparée : log n, n, n², 2ⁿ
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 260" width="460">
<path d="M50,220 L430,220" class="ln"/><path d="M50,220 L50,20" class="ln"/>
<text x="430" y="240" text-anchor="end" class="small">taille n →</text>
<text x="56" y="28" class="small">temps</text>
<path d="M50,220 C80,200 120,190 430,175" class="ln-ok"/>
<path d="M50,220 L430,120" class="ln-acc"/>
<path d="M50,220 C200,215 330,150 400,30" class="ln" style="stroke:var(--dg-warn);stroke-width:2"/>
<path d="M50,219 C200,218 250,200 285,25" class="ln-ko"/>
<text x="435" y="178" class="small t-ok">log n</text>
<text x="435" y="122" class="small t-acc">n</text>
<text x="404" y="34" class="small" style="fill:var(--dg-warn)">n²</text>
<text x="290" y="30" class="small t-ko">2ⁿ</text>
</svg>
```

Dans les définitions suivantes, $f$ et $g$ sont des fonctions positives de $n$ (la taille de l’entrée).

| Notation | Définition | Lecture |
|---|---|---|
| $f \in O(g)$ | il existe $\alpha > 0$ et $n_0$ tels que $f(n) \le \alpha\, g(n)$ pour tout $n \ge n_0$ | $f$ ne croît **pas plus vite** que $g$ |
| $f \in \Omega(g)$ | il existe $\alpha > 0$ tel que $f(n) \ge \alpha\, g(n)$ pour $n$ assez grand | $f$ croît **au moins aussi vite** |
| $f \in \Theta(g)$ | $\alpha\, g(n) \le f(n) \le \beta\, g(n)$ pour $n$ assez grand | **même ordre** (à la fois $O$ et $\Omega$) |
| $f \in o(g)$ | pour tout $\varepsilon > 0$, $f(n) \le \varepsilon\, g(n)$ pour $n$ assez grand | $f$ est **négligeable** devant $g$ |
| $f \sim g$ | $f(n)/g(n) \to 1$ | **équivalentes** |

**Lire la définition de $O$** : « à partir d’un certain rang $n_0$, $f$ reste sous la courbe de $g$ multipliée par une constante $\alpha$ ». On autorise la constante (pour ignorer la vitesse de la machine) et le rang (pour ignorer les petites entrées).

> [!ex] Montrer que $3n^2 + 5n + 7 \in O(n^2)$
> La définition dit « **il existe** $\alpha$ et $n_0$ » : on doit les **exhiber**. Pour $n \ge 1$, on a $n \le n^2$ et $1 \le n^2$, donc $5n \le 5n^2$ et $7 \le 7n^2$. En additionnant : $3n^2 + 5n + 7 \le 3n^2 + 5n^2 + 7n^2 = 15 n^2$. Avec $\alpha = 15$ et $n_0 = 1$, la définition est vérifiée. ∎

**Règle pratique** : dans un polynôme, seul le terme de plus haut degré compte : $3n^2 + 5n + 7 \in \Theta(n^2)$.

**Les grandes familles de coûts** : **logarithmique** $\Theta(\log n)$, **polynomial** $\Theta(n^k)$, **exponentiel** $\Theta(2^{n^k})$. Pour fixer les idées, à un milliard d’opérations par seconde : $n^2$ avec $n = 10^6$ prend 17 minutes ; $2^n$ avec $n = 100$ prend environ $4 \times 10^{13}$ ans.

## Mesurer la taille d’une donnée

La complexité se mesure en fonction de la **taille** de l’entrée, c’est-à-dire de la **longueur du mot** écrit sur la bande. Le **temps** est le nombre de transitions de la machine.

**Point crucial** : un entier $n$ s’écrit en binaire sur environ $\log_2 n$ bits. Sa **taille** est donc $\log_2 n$, beaucoup plus petite que sa **valeur** $n$. (Un nombre de 100 chiffres a une valeur gigantesque, mais une taille de 333 bits seulement.)

| Donnée | Taille |
|---|---|
| un entier $\le n$ | $O(\log n)$ bits |
| une liste de $n$ sommets numérotés de 1 à $n$ | $n$ entiers de $O(\log n)$ bits : $O(n \log n)$ |
| une liste d’arêtes | au plus $\frac{n(n-1)}{2}$ arêtes de $O(\log n)$ bits chacune : $O(n^2 \log n)$ |
| un graphe | sommets + arêtes : $O(n^2 \log n)$ |
| un sous-ensemble de $k$ sommets | $O(k \log n)$ |

**Règle** : taille = (nombre d’entiers à écrire) × $O(\log$ de la plus grande valeur$)$.

> [!warn] Le piège « pseudo-polynomial »
> Tester si $n$ est premier en essayant tous les diviseurs de 2 à $n - 1$ coûte environ $n$ divisions. Cela semble « linéaire »… mais $n$ est la **valeur** de l’entrée, pas sa taille ! En fonction de la taille $t = \log_2 n$, on a $n = 2^t$ : l’algorithme est **exponentiel**. Un algorithme polynomial en la *valeur* d’un nombre est dit pseudo-polynomial.

## La classe P : ce qu’on sait résoudre vite

> [!def] P
> **P** est la classe des problèmes de **décision** (langages) qu’une machine de Turing **décide en temps polynomial** en la taille de l’entrée : il existe $k$ tel que, pour toute entrée de taille $n$, la machine s’arrête après au plus $O(n^k)$ transitions.

**Pourquoi « polynomial » ?** Parce que cette notion est **robuste** : tous les modèles raisonnables (MT à une ou plusieurs bandes, machines à registres, ordinateurs réels) se simulent mutuellement avec un surcoût polynomial (par exemple $t \to c\,t^2$ pour plusieurs bandes). Être dans P ne dépend donc pas du modèle. Et en pratique, polynomial ≈ faisable, exponentiel ≈ infaisable pour les grandes tailles.

**Exemples** (en la taille des nombres) : addition (linéaire), multiplication et division euclidienne (quadratiques), exponentiation modulaire (cubique), tri ($n \log n$) ; comparer deux entiers, tester si $a$ divise $b$, si $\text{pgcd}(a, b) = 1$ (Euclide), la **primalité** (dans P depuis l’algorithme AKS, 2002 : résultat difficile).

**Contre-exemple présumé** : trouver un diviseur non trivial d’un entier composé (**factoriser**) ne semble pas faisable en temps polynomial, mais personne ne l’a prouvé. C’est sur cette difficulté que repose RSA.

## La classe NP : ce qu’on sait vérifier vite

**L’idée** : pour beaucoup de problèmes, **trouver** une solution semble difficile, mais **vérifier** une solution proposée est facile. Exemple : trouver un diviseur de 391 demande de chercher ; vérifier que 17 divise 391 ($391 = 17 \times 23$) se fait en une division.

> [!def] NP
> $L$ est dans **NP** s’il existe une machine $M$ (le **vérificateur**) et des polynômes $p$, $q$ tels que :
> - pour tout $x \in L$, il existe un **témoin** (ou certificat) $w$ de taille au plus $p(|x|)$ tel que $M(x, w) = 1$ ;
> - pour tout $x \notin L$, $M(x, w) = 0$ pour **tout** $w$ (aucun faux témoin ne passe) ;
> - $M(x, w)$ calcule en temps au plus $q(|x|)$.

```mermaid
%% Le vérificateur d’un problème NP
flowchart LR
  X["instance x"] --> V["vérificateur M<br/>(temps polynomial)"]
  W["témoin w<br/>(taille polynomiale)"] --> V
  V -- "1 : w prouve que x ∈ L" --> O["oui"]
  V -- "0" --> N["ce témoin ne convient pas"]
  classDef ok fill:#fffff7,stroke:#00000f
  class O ok
```

> [!warn] NP ne veut pas dire « non polynomial »
> **NP** signifie « **N**on déterministe **P**olynomial » : la réponse oui se **vérifie** en temps polynomial (avec l’aide d’un témoin). Les problèmes de P sont dans NP !

> [!def] Squelette : montrer que $X \in$ NP
> 1. **Témoin** : pour une instance positive, l’objet qui prouve la réponse oui (la clique, l’affectation, le diviseur…) ;
> 2. **Taille** : il est de taille polynomiale en $|x|$ ;
> 3. **Vérification** : un algorithme polynomial vérifie que le témoin convient (le décrire et donner son coût) ;
> 4. **Instances négatives** : si la réponse est non, aucun objet ne passe la vérification.

> [!ex] Les nombres composés sont dans NP (cours 2.6)
> - **Témoin** : un diviseur $d$ de $n$ avec $1 < d < n$.
> - **Taille** : $d < n$, donc $O(\log n)$ bits, c’est-à-dire au plus la taille de l’entrée.
> - **Vérification** : une division euclidienne de $n$ par $d$ (reste nul ?), quadratique en $\log n$.
> - **Instances négatives** : si $n$ est premier, aucun $d$ strictement entre 1 et $n$ ne le divise : aucun témoin ne passe.

**Autres exemples** : **SAT** (une formule logique est-elle satisfaisable ? Témoin : une affectation des variables), **SUBSET-SUM** (un sous-ensemble d’entiers de somme donnée ? Témoin : le sous-ensemble), **CLIQUE** (le graphe a-t-il $k$ sommets tous reliés entre eux ? Témoin : les $k$ sommets).

### Le lien avec le non-déterminisme

Une MT **non déterministe** reconnaît $L$ en temps $t(n)$ si, pour tout $x \in L$ de taille $n$, **une** suite de choix l’amène à accepter en au plus $t(n)$ transitions. On note $\text{NTIME}(t(n))$ la classe correspondante.

> [!thm] Deux définitions équivalentes de NP (cours 2.8)
> $$
> NP = \bigcup_{c \in \mathbb{N}} \text{NTIME}(n^c)
> $$
> **Pourquoi** : la suite des choix d’une machine non déterministe qui accepte **est** un témoin (on peut la rejouer pour vérifier). Réciproquement, une machine non déterministe peut « deviner » un témoin bit par bit, puis lancer le vérificateur.

Une MT non déterministe en temps $t(n)$ se simule de façon déterministe en temps $c^{t(n)}$ (3 bandes : la donnée, la suite de choix en cours d’essai, le travail ; on essaie toutes les suites de choix une par une) : c’est **exponentiel**. Personne ne sait faire beaucoup mieux en général : c’est la question P = NP.

### P, NP, co-NP

```svg Les classes de complexité (si P ≠ NP, ce que tout le monde croit)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 230" width="520">
<ellipse cx="200" cy="115" rx="160" ry="95" class="box2"/>
<ellipse cx="320" cy="115" rx="160" ry="95" class="box" style="fill-opacity:0.6"/>
<ellipse cx="260" cy="115" rx="65" ry="50" class="acc"/>
<text x="110" y="70" text-anchor="middle" style="font-weight:bold">NP</text>
<text x="410" y="70" text-anchor="middle" style="font-weight:bold">co-NP</text>
<text x="260" y="112" text-anchor="middle" style="font-weight:bold">P</text>
<text x="260" y="132" text-anchor="middle" class="small">tri, pgcd, primalité</text>
<text x="110" y="120" text-anchor="middle" class="small">SAT, CLIQUE</text>
<text x="110" y="138" text-anchor="middle" class="small">composés</text>
<text x="410" y="120" text-anchor="middle" class="small">non-SAT</text>
<text x="410" y="138" text-anchor="middle" class="small">(insatisfaisable)</text>
</svg>
```

- $P \subseteq NP$ : pour un problème de P, le témoin peut être vide, le vérificateur décide seul.
- **co-NP** : les problèmes dont le **complémentaire** est dans NP. Exemples : « cette formule est-elle **insatisfaisable** ? » (un témoin de « non » est une affectation qui marche, mais on ne connaît pas de témoin court de « oui »).
- $P \subseteq NP \cap co\text{-}NP$.
- **$P = NP$ ?** : question **ouverte**, l’un des sept problèmes du millénaire (un million de dollars). Si $P = NP$, tout ce qui se vérifie vite se trouverait vite… et RSA s’effondrerait.
- Tout problème de NP est **décidable** : on essaie tous les témoins de taille au plus $p(|x|)$ (il y en a un nombre fini).

> [!exam] À retenir
> - $f \in O(g)$ : **exhiber** $\alpha$ et $n_0$ ; seul le terme dominant compte.
> - Taille d’un entier = nombre de **bits** ($\log_2$ de la valeur) ; graphe $O(n^2 \log n)$ ; piège pseudo-polynomial.
> - P : décidable en temps polynomial (notion robuste).
> - NP : témoin de taille polynomiale + vérification polynomiale + aucun faux témoin. NP = NTIME polynomial.
> - $P \subseteq NP \cap co\text{-}NP$ ; P = NP ouvert.
