## Pourquoi ce chapitre ?

Jusqu’ici, les machines répondaient **oui ou non** (reconnaître un langage). Mais un programme sert aussi à **calculer** : renvoyer un nombre, un mot. Ce chapitre définit précisément ce qu’est une **fonction calculable**, relie cette notion aux langages (par le **graphe** de la fonction), puis présente deux exemples spectaculaires de l’examen : le **castor affairé**, une fonction parfaitement bien définie mais qu’aucun programme ne peut calculer, et le **problème de correspondance de Post**, un jeu de dominos indécidable.

## Fonctions partielles

Un programme peut **ne jamais rendre de résultat** sur certaines entrées (il boucle). Pour en tenir compte, on utilise des fonctions qui ne sont pas forcément définies partout.

> [!def] Fonction partielle
> Une fonction **partielle** $f : E \to F$ associe à certains éléments $x$ de $E$ une valeur $f(x)$, mais pas forcément à tous.
> - Si $f$ est définie en $x$, on dit qu’elle **converge** en $x$ : on note $f(x)\downarrow$ (ou $f(x) = y$).
> - Sinon, elle **diverge** en $x$ : on note $f(x)\uparrow$.
>
> Une fonction définie partout est dite **totale**.

**Exemple** : $n \mapsto n - 1$ sur $\mathbb{N}$ est partielle : elle n’est pas définie en 0 (car $-1 \notin \mathbb N$). La division $(a, b) \mapsto a / b$ diverge pour $b = 0$.

```svg Une fonction partielle : certains éléments n’ont pas d’image
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 180" width="420">
<defs><marker id="ah-calc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<ellipse cx="90" cy="90" rx="45" ry="75" class="box"/><ellipse cx="290" cy="90" rx="45" ry="75" class="box2"/>
<text x="90" y="40" text-anchor="middle">0</text><text x="90" y="75" text-anchor="middle">1</text><text x="90" y="110" text-anchor="middle">2</text><text x="90" y="145" text-anchor="middle">3</text>
<text x="290" y="58" text-anchor="middle">0</text><text x="290" y="93" text-anchor="middle">1</text><text x="290" y="128" text-anchor="middle">2</text>
<path d="M102,71 L278,55" class="ln" marker-end="url(#ah-calc1)"/><path d="M102,106 L278,90" class="ln" marker-end="url(#ah-calc1)"/><path d="M102,141 L278,125" class="ln" marker-end="url(#ah-calc1)"/>
<text x="130" y="40" class="small t-ko">f(0)↑ : pas d’image</text>
<text x="210" y="172" text-anchor="middle" class="small">f(n) = n − 1 sur ℕ</text>
</svg>
```

Deux fonctions partielles sont **égales** si elles divergent exactement sur les mêmes entrées et coïncident partout ailleurs.

## Fonction calculable

> [!def] Fonction calculable
> $f$ est **calculable** s’il existe une machine (de Turing, à registres…) $M$ qui, sur l’entrée $x$ :
> - **s’arrête avec $f(x)$ sur la bande** si $f(x)\downarrow$ ;
> - **ne s’arrête pas** si $f(x)\uparrow$.
>
> On note $f = f_M$ : la fonction calculée par $M$.

**Point important** : la machine doit **diverger exactement là où $f$ diverge**. Une machine qui s’arrêterait avec « erreur » sur une entrée où $f$ n’est pas définie ne calculerait pas $f$ au sens strict.

D’après la thèse de Church-Turing, cette définition ne dépend ni du modèle choisi ni du langage de programmation : « calculable » a un sens absolu.

## Calculabilité et graphe (TD 4)

Le **graphe** d’une fonction est l’ensemble des couples (entrée, sortie) :

$$
C = \{(n, f(n)) \mid f(n)\downarrow\}
$$

Par exemple, le graphe de $n \mapsto 2n$ contient $(0, 0)$, $(1, 2)$, $(2, 4)$… En codant chaque couple par un mot (par exemple $n \# m$), le graphe devient un **langage**. On compare alors deux tâches :

- **calculer** $f$ : à partir de $n$, produire $f(n)$ ;
- **vérifier** : à partir de $(n, m)$, dire si $m = f(n)$, c’est-à-dire décider si $(n, m) \in C$.

> [!thm] Pour $f$ totale : $f$ calculable $\iff C$ décidable
> **(⇒)** Sur $(n, m)$ : calculer $f(n)$ avec la machine $M_f$ (elle s’arrête, car $f$ est **totale**), comparer le résultat à $m$, répondre oui ou non. Cette machine s’arrête toujours : $C$ est décidable.
>
> **(⇐)** Sur $n$ : pour $i = 0, 1, 2, \dots$, exécuter le décideur $M_C$ sur $(n, i)$ ; au premier $i$ accepté, renvoyer $i$.
> - chaque appel à $M_C$ termine, car $C$ est **décidable** ;
> - la boucle termine, car $f$ est **totale** : $f(n)$ existe, et pour $i = f(n)$, $M_C$ accepte ;
> - le résultat est juste : un seul $i$ vérifie $(n, i) \in C$, c’est $f(n)$. ∎

Les **deux** hypothèses servent : sans « totale », la boucle serait infinie ; sans « décidable », un appel à $M_C$ pourrait bloquer avant d’arriver à $f(n)$.

> [!thm] Pour $f$ partielle : $f$ calculable $\iff C$ reconnaissable
> **(⇒)** La même machine qu’au-dessus : si $f(n)\uparrow$, $M_f$ boucle et la machine aussi, ce qui est permis pour un reconnaisseur.
>
> **(⇐)** La recherche « $i = 0, 1, 2, \dots$ jusqu’au bout » casse : $M_C$ peut **boucler** sur un $i < f(n)$ et bloquer toute la recherche. Le remède est la **recherche entrelacée** :
>
> ```text
> pour t = 1, 2, 3, ... :
>     pour i = 0, 1, ..., t :
>         exécuter M_C sur (n, i) pendant au plus t pas
>         si elle a accepté : renvoyer i
> ```
>
> - Chaque étape $t$ est **finie** (au plus $(t+1) \times t$ pas simulés).
> - Si $f(n)\downarrow$ et que $M_C$ accepte $(n, f(n))$ en $T$ pas, on le découvre au plus tard à l’étape $t = \max(T, f(n))$.
> - Si $f(n)\uparrow$, aucun couple n’est jamais accepté : la machine ne s’arrête pas, comme l’exige la définition. ∎

```svg Recherche entrelacée : à l’étape t, on essaie les candidats 0..t pendant t pas chacun
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 190" width="620">
<text x="20" y="30" class="small">candidat i</text>
<text x="120" y="30" text-anchor="middle" class="small">t = 1</text><text x="220" y="30" text-anchor="middle" class="small">t = 2</text><text x="320" y="30" text-anchor="middle" class="small">t = 3</text><text x="420" y="30" text-anchor="middle" class="small">t = 4</text>
<text x="40" y="60" class="small">0</text><text x="40" y="90" class="small">1</text><text x="40" y="120" class="small">2</text><text x="40" y="150" class="small">3</text><text x="40" y="180" class="small">4</text>
<rect x="100" y="46" width="40" height="20" class="box2"/><rect x="100" y="76" width="40" height="20" class="box2"/>
<rect x="200" y="46" width="40" height="20" class="box2"/><rect x="200" y="76" width="40" height="20" class="box2"/><rect x="200" y="106" width="40" height="20" class="box2"/>
<rect x="300" y="46" width="40" height="20" class="box2"/><rect x="300" y="76" width="40" height="20" class="box2"/><rect x="300" y="106" width="40" height="20" class="box2"/><rect x="300" y="136" width="40" height="20" class="box2"/>
<rect x="400" y="46" width="40" height="20" class="box2"/><rect x="400" y="76" width="40" height="20" class="box2"/><rect x="400" y="106" width="40" height="20" class="ok"/>
<text x="120" y="61" text-anchor="middle" class="small">1 pas</text><text x="220" y="61" text-anchor="middle" class="small">2 pas</text><text x="320" y="61" text-anchor="middle" class="small">3 pas</text><text x="420" y="61" text-anchor="middle" class="small">4 pas</text>
<text x="460" y="121" class="small t-ok">accepté : renvoyer 2</text>
<text x="300" y="180" class="small">aucun appel ne peut bloquer la recherche</text>
</svg>
```

## Énumérateurs (TD 4)

Un **énumérateur** est une machine **sans entrée** qui écrit, les uns après les autres, les mots d’un langage $L$ (et seulement eux). Elle peut ne jamais s’arrêter, et écrire un mot plusieurs fois.

- **$L \in RE \iff$ il existe un énumérateur de $L$.** (⇐) Sur $w$, lancer l’énumérateur et accepter si $w$ apparaît. (⇒) Par entrelacement : à l’étape $t$, faire $t$ pas du reconnaisseur sur chacun des $t$ premiers mots (ordre militaire) et écrire ceux qui sont acceptés. Chaque mot de $L$ finit par apparaître.
- **Pour $L$ infini : $L \in R \iff$ il existe un énumérateur ordonné** (qui écrit les mots dans l’ordre militaire). (⇐) Sur $w$, lancer l’énumérateur ; répondre oui s’il écrit $w$, non dès qu’il écrit un mot qui **dépasse** $w$ dans l’ordre. Comme $L$ est infini et que $w$ n’a qu’un nombre fini de prédécesseurs, cela arrive forcément.

## Le castor affairé (annale 2025)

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

## Le problème de correspondance de Post (session 2 2026)

> [!def] PCP
> On dispose d’un ensemble fini de **dominos** $\left[\frac{u_i}{v_i}\right]$ : un mot $u_i$ en haut, un mot $v_i$ en bas. On peut les aligner dans n’importe quel ordre, en réutilisant chaque domino autant de fois qu’on veut (dans la version de l’examen, chacun doit être utilisé au moins une fois). Question : existe-t-il une suite de dominos telle que **la ligne du haut $U$ soit égale à la ligne du bas $V$** ?

**Théorème (Post, 1946)** : le PCP est **indécidable**. Idée de la preuve : on peut fabriquer, à partir d’une machine de Turing et d’un mot, des dominos qui recopient les configurations successives de la machine ; une solution existe si et seulement si la machine s’arrête. Résoudre le PCP résoudrait l’arrêt.

> [!ex] Montrer que la réponse est oui : exhiber une suite
> $d_1 = \left[\frac{1}{111}\right]$, $d_2 = \left[\frac{10111}{10}\right]$, $d_3 = \left[\frac{10}{0}\right]$. La suite $(2, 1, 1, 3)$ donne
> $U = 10111 \cdot 1 \cdot 1 \cdot 10 = 101111110$ et $V = 10 \cdot 111 \cdot 111 \cdot 0 = 101111110$ ✓.

```svg La solution (2, 1, 1, 3) : les deux lignes ont la même longueur et les mêmes lettres
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 120" width="470"><rect x="30" y="20" width="120" height="34" class="acc"/><text x="90.0" y="42" text-anchor="middle" class="mono">10111</text><rect x="150" y="20" width="24" height="34" class="acc"/><text x="162.0" y="42" text-anchor="middle" class="mono">1</text><rect x="174" y="20" width="24" height="34" class="acc"/><text x="186.0" y="42" text-anchor="middle" class="mono">1</text><rect x="198" y="20" width="48" height="34" class="acc"/><text x="222.0" y="42" text-anchor="middle" class="mono">10</text><rect x="30" y="54" width="48" height="34" class="box2"/><text x="54.0" y="76" text-anchor="middle" class="mono">10</text><rect x="78" y="54" width="72" height="34" class="box2"/><text x="114.0" y="76" text-anchor="middle" class="mono">111</text><rect x="150" y="54" width="72" height="34" class="box2"/><text x="186.0" y="76" text-anchor="middle" class="mono">111</text><rect x="222" y="54" width="24" height="34" class="box2"/><text x="234.0" y="76" text-anchor="middle" class="mono">0</text><text x="54.0" y="106" text-anchor="middle" class="small">d₂</text><text x="114.0" y="106" text-anchor="middle" class="small">d₁</text><text x="186.0" y="106" text-anchor="middle" class="small">d₁</text><text x="234.0" y="106" text-anchor="middle" class="small">d₃</text><text x="266" y="42" class="small">U = 101111110</text><text x="266" y="76" class="small">V = 101111110</text></svg>
```

**Méthode pour chercher** : surveiller le **retard** d’une ligne sur l’autre. À chaque étape, la ligne la plus courte doit être un **préfixe** (un début) de la plus longue, sinon c’est perdu. Par exemple $d_3$ ne peut pas commencer : il met 1 en haut et 0 en bas.

> [!ex] Montrer que la réponse est non : un argument structurel
> $d_1 = \left[\frac{12}{21}\right]$, $d_2 = \left[\frac{23}{32}\right]$, $d_3 = \left[\frac{1}{1}\right]$. Chaque domino a un haut et un bas **de même longueur** : il occupe exactement les mêmes positions en haut et en bas. Avant le premier $d_1$ ou $d_2$, on n’a que des $d_3$ (des 1 identiques en haut et en bas) ; ce premier $d_1$ ou $d_2$ place en haut et en bas, à la même position, deux lettres différentes (1 contre 2, ou 2 contre 3). Aucune suite ne convient.

> [!thm] PCP ∉ NP
> Tout problème de NP est **décidable** : on essaie tous les témoins de taille au plus $p(|x|)$, qui sont en nombre fini, et on vérifie chacun en temps $q(|x|)$. Le PCP est indécidable, donc il n’est pas dans NP.

> [!warn] Piège
> « Mais une solution se vérifie vite ! » Oui, mais NP exige aussi un témoin de **taille polynomiale** en l’entrée, et rien ne borne la longueur de la plus courte solution du PCP.

**SPCP** (version où tous les dominos vérifient $|u_i| = |v_i|$) : la réponse est oui **si et seulement si** $u_i = v_i$ pour tout $i$.
- (⇐) la suite $(1, \dots, n)$ convient.
- (⇒) chaque domino occupe les mêmes positions en haut et en bas, donc pour que $U = V$ il faut $u_{s_j} = v_{s_j}$ pour chaque domino utilisé, et chaque domino est utilisé.

Donc SPCP est **décidable**, et même dans **P** (comparer les mots lettre à lettre). Morale : un **cas particulier** d’un problème indécidable peut être facile.

> [!exam] À retenir
> - Calculable : la machine s’arrête avec $f(x)$ quand $f(x)\downarrow$, et **diverge exactement là où $f$ diverge**.
> - $f$ totale : calculable ⟺ graphe **décidable** ; $f$ partielle : calculable ⟺ graphe **reconnaissable** (recherche entrelacée).
> - Énumérateur ⟺ RE ; énumérateur **ordonné** ⟺ décidable (pour $L$ infini).
> - Castor : $T(B_2) = 6$ ; $\beta(n)$ serait un **chronomètre** qui déciderait l’arrêt, donc $\beta$ n’est pas calculable.
> - PCP indécidable, donc ∉ NP ; SPCP ∈ P.
