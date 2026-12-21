## Rappels : les trois notions du TD

Ce TD relie trois façons de « traiter » un problème avec une machine. Commençons par les rappeler précisément.

- $L \in \mathcal R$ (**décidable**) : une machine s’arrête **toujours** ; dans l’état $q_Y$ si $w \in L$, dans l’état $q_N$ sinon.
- $L \in \mathcal{RE}$ (**reconnaissable**) : une machine s’arrête dans $q_Y$ **si et seulement si** $w \in L$ ; si $w \notin L$, elle peut s’arrêter dans $q_N$ **ou boucler**. On a $\mathcal R \subsetneq \mathcal{RE}$.
- Une fonction partielle $f$ est **calculable** : une machine s’arrête avec $f(n)$ sur la bande si $f(n)\downarrow$ (définie), et ne s’arrête pas si $f(n)\uparrow$ (non définie).
- Le **graphe** de $f$ est l’ensemble $C = \{(n, f(n)) \mid f(n)\downarrow\}$, vu comme un langage (en codant le couple par exemple $n \# m$).

> [!warn] Le piège central de tout le TD
> On n’a **jamais** le droit d’écrire « exécuter $M$ ; si elle ne s’arrête pas, alors… » : savoir si une machine s’arrête est justement le problème de l’arrêt, indécidable. Si une machine qu’on utilise peut boucler, il n’y a que deux options : soit on accepte de boucler aussi, soit on ne l’exécute **que pendant $t$ pas** (recherche entrelacée).

## Exercice 1 — $f$ totale : calculable ⇔ graphe décidable

> [!enonce] Énoncé
> Soit $f : \mathbb N \to \mathbb N$ **totale**, de graphe $C = \{(n, f(n)) \mid n \in \mathbb N\}$.
>
> (a) Montrer que si $f$ est calculable, alors $C \in \mathcal R$ (décidable).
>
> (b) Montrer que si $C \in \mathcal R$, alors $f$ est calculable.

**Ce que dit l’énoncé** : calculer $f$ (produire $f(n)$ à partir de $n$) et vérifier $f$ (dire si $m = f(n)$) sont équivalents, quand $f$ est définie partout.

**(a) Sens ⇒ : si $f$ est calculable, $C$ est décidable.** Sur l’entrée $(n, m)$ : exécuter la machine $M_f$ sur $n$ (elle s’arrête, car $f$ est **totale**), comparer le résultat à $m$, s’arrêter dans $q_Y$ s’ils sont égaux, dans $q_N$ sinon. Cette machine s’arrête toujours : $C \in \mathcal R$.

**(b) Sens ⇐ : si $C$ est décidable, $f$ est calculable.** Sur l’entrée $n$ : pour $i = 0, 1, 2, \dots$, exécuter le décideur $M_C$ sur $(n, i)$ (il s’arrête toujours) ; renvoyer le premier $i$ accepté.

- **La boucle termine** car $f(n)$ existe ($f$ totale) : quand $i$ atteint $f(n)$, $M_C$ accepte.
- **Le résultat est juste** car un seul $i$ vérifie $(n, i) \in C$, et c’est $f(n)$.

```mermaid
%% Sens ⇐ : on teste les candidats un par un avec le décideur du graphe
flowchart LR
  N["entrée n"] --> I["i = 0"]
  I --> T{"M_C accepte<br/>(n, i) ?"}
  T -- "non" --> P["i ← i + 1"]
  P --> T
  T -- "oui" --> R["renvoyer i = f(n)"]
  classDef ok fill:#fffff7,stroke:#00000f
  class R ok
```

**Les deux hypothèses servent** : sans « totale », la boucle pourrait être infinie (si $f(n)$ n’existe pas) ; sans « décidable », un appel à $M_C$ pourrait boucler **avant** d’atteindre $f(n)$, et bloquer toute la recherche.

Remarque : en calculabilité, calculer et vérifier sont équivalents. En **complexité**, ce n’est pas le cas (on ne sait pas si trouver est aussi facile que vérifier : c’est l’idée de NP).

## Exercice 2 — $f$ partielle : calculable ⇔ graphe reconnaissable

> [!enonce] Énoncé
> Soit $f : \mathbb N \to \mathbb N$ **partielle**, de graphe $C = \{(n, f(n)) \mid n \in \mathbb N,\ f(n) \text{ définie}\}$.
>
> (a) Montrer que si $f$ est calculable (la MT $M_f$ peut ne pas s’arrêter sur certaines entrées), alors $C \in \mathcal{RE}$.
>
> (b) Montrer que si $C \in \mathcal{RE}$, alors $f$ est calculable.

**(a) Sens ⇒.** La même machine qu’en 1(a). Si $f(n)\uparrow$, $M_f$ boucle et la machine aussi : c’est permis pour un reconnaisseur. Elle s’arrête dans $q_Y$ exactement quand $(n, m) \in C$.

**(b) Sens ⇐.** La recherche naïve de l’exercice 1 peut maintenant **rester bloquée** : $M_C$ n’est qu’un reconnaisseur, il peut boucler sur un candidat $i < f(n)$, et on n’atteindrait jamais $f(n)$. La solution est la **recherche entrelacée** (*dovetailing*) : on n’exécute chaque candidat que pendant un nombre limité de pas, et on augmente cette limite progressivement.

```text
pour t = 1, 2, 3, ... :
    pour i = 0, 1, ..., t :
        exécuter M_C sur (n, i) pendant au plus t pas
        si elle a accepté : renvoyer i
```

```svg À chaque étape t, chaque candidat i ≤ t reçoit un « budget » de t pas
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 170" width="500">
<text x="15" y="25" class="small">candidat</text>
<text x="110" y="25" text-anchor="middle" class="small">t = 1</text><text x="200" y="25" text-anchor="middle" class="small">t = 2</text><text x="290" y="25" text-anchor="middle" class="small">t = 3</text><text x="380" y="25" text-anchor="middle" class="small">t = 4</text>
<text x="40" y="52" class="small">i = 0</text><text x="40" y="80" class="small">i = 1</text><text x="40" y="108" class="small">i = 2</text><text x="40" y="136" class="small">i = 3</text>
<rect x="95" y="40" width="20" height="16" class="box2"/><rect x="95" y="68" width="20" height="16" class="box2"/>
<rect x="185" y="40" width="34" height="16" class="box2"/><rect x="185" y="68" width="34" height="16" class="box2"/><rect x="185" y="96" width="34" height="16" class="box2"/>
<rect x="275" y="40" width="48" height="16" class="box2"/><rect x="275" y="68" width="48" height="16" class="box2"/><rect x="275" y="96" width="48" height="16" class="box2"/><rect x="275" y="124" width="48" height="16" class="box2"/>
<rect x="365" y="40" width="62" height="16" class="box2"/><rect x="365" y="68" width="62" height="16" class="ok"/>
<text x="435" y="81" class="small t-ok">accepte</text>
<text x="15" y="164" class="small">la largeur des barres = le nombre de pas autorisés (t)</text>
</svg>
```

- **Chaque étape est finie** : au plus $(t+1) \times t$ pas simulés.
- **Si $f(n)\downarrow$** : $M_C$ accepte $(n, f(n))$ en un certain nombre $T$ de pas ; à l’étape $t = \max(T, f(n))$, le candidat $f(n)$ est essayé avec un budget suffisant : on renvoie $f(n)$. (Aucun autre candidat ne peut être accepté, car un seul couple $(n, \cdot)$ est dans $C$.)
- **Si $f(n)\uparrow$** : aucun couple n’est jamais accepté, la machine ne s’arrête pas, **comme l’exige la définition** de « calculable ».

## Exercice 3 — Ordre sur les mots et énumérateurs (alphabet $A = \{a, b\}$)

> [!enonce] Énoncé
> Soit $A = \{a, b\}$. Un **énumérateur** de $L$ est une MT sans entrée qui écrit l’un après l’autre tous les mots de $L$ (et seulement eux), sans forcément s’arrêter ; il est **ordonné** s’il les écrit dans l’ordre $\prec$.
>
> (a) Définir un ordre total $\prec$ sur $A^*$.
>
> (b) Construire une MT $S$ qui à tout mot associe son successeur pour $\prec$.
>
> (c) Pour $L$ infini, montrer : $L \in \mathcal R$ si et seulement s’il existe un énumérateur ordonné de $L$.
>
> (d) Pourquoi l’hypothèse « $L$ infini » ?
>
> (e) Montrer : $L \in \mathcal{RE}$ si et seulement s’il existe un énumérateur de $L$.
>
> (f) Donner un langage qui a un énumérateur ordonné.
>
> (g) Donner un langage qui a un énumérateur mais aucun énumérateur ordonné.
>
> (h) Donner un langage qui n’a aucun énumérateur.

### (a) Un ordre total sur $A^*$ : l’ordre « militaire »

**Ce qu’on cherche.** Une façon de ranger **tous** les mots de $A^* = \{\varepsilon, a, b, aa, ab, \dots\}$ en une seule file, de sorte que deux mots soient toujours comparables. On fixe d’abord l’ordre des lettres : $a < b$.

**La définition (celle du tableau).** Soient $x = x_1 x_2 \dots x_t$ (donc $t = |x|$) et $y = y_1 y_2 \dots y_u$ (donc $u = |y|$). On pose $x \prec y$ si :

- **soit** $|x| < |y|$ : le plus court passe devant ;
- **soit** $|x| = |y|$ et il existe une position $i \le |x|$ telle que $x_k = y_k$ pour tout $k < i$ et $x_i < y_i$ : à longueur égale, on compare lettre à lettre comme dans un dictionnaire, et c’est la **première** lettre différente qui décide.

On note $x \preceq y$ pour « $x \prec y$ ou $x = y$ » (au tableau, le même symbole $\prec$ sert aux deux).

> [!ex] Comparer deux mots, étape par étape
> - $ab$ et $bb$ : même longueur (2). Position 1 : $a$ contre $b$, ce sont déjà des lettres différentes, et $a < b$. Donc $ab \prec bb$.
> - $aa$ et $ab$ : même longueur (2). Position 1 : $a = a$, on continue. Position 2 : $a$ contre $b$, $a < b$. Donc $aa \prec ab$.
> - $bb$ et $aaa$ : longueurs 2 et 3. Le plus court passe devant : $bb \prec aaa$, même si $b$ vient après $a$.

On obtient le rangement :

$$
\varepsilon \prec a \prec b \prec aa \prec ab \prec ba \prec bb \prec aaa \prec aab \prec \dots
$$

**Pourquoi c’est un ordre total.** Il faut vérifier quatre propriétés, pour tous mots $x, y, z \in A^*$ :

1. **Réflexivité** : $x \preceq x$. C’est vrai par définition de $\preceq$ ($x = x$).
2. **Antisymétrie** : si $x \preceq y$ et $y \preceq x$, alors $x = y$.
   Supposons $x \neq y$. Si les longueurs sont différentes, on aurait à la fois $|x| < |y|$ et $|y| < |x|$ : impossible. Si les longueurs sont égales, prenons la première position $i$ où ils diffèrent : on aurait à la fois $x_i < y_i$ et $y_i < x_i$ : impossible. Donc $x = y$.
3. **Transitivité** : si $x \preceq y$ et $y \preceq z$, alors $x \preceq z$.
   Les longueurs vérifient $|x| \le |y| \le |z|$. Si l’une des deux inégalités est stricte, $|x| < |z|$ et donc $x \prec z$. Sinon les trois mots ont la même longueur ; notons $i$ la première position où $x$ et $y$ diffèrent, et $j$ celle où $y$ et $z$ diffèrent.
   - Si $i < j$ : avant $i$, $x = y = z$ ; en $i$, $x_i < y_i = z_i$. Donc $x \prec z$.
   - Si $j < i$ : avant $j$, $x = y = z$ ; en $j$, $x_j = y_j < z_j$. Donc $x \prec z$.
   - $i = j$ est impossible : il faudrait $x_i < y_i < z_i$, trois lettres différentes, alors qu’il n’y en a que deux.
4. **Totalité** : pour tous $x, y$, on a $x \preceq y$ ou $y \preceq x$.
   Si les longueurs diffèrent, le plus court est devant. Si elles sont égales et $x \neq y$, il existe une première position $i$ où ils diffèrent, et l’une des deux lettres est plus petite que l’autre.

**La propriété qui sert pour la suite** : chaque mot n’a qu’un **nombre fini de prédécesseurs** (les mots plus courts, il y en a $1 + 2 + 4 + \dots + 2^{n-1} = 2^n - 1$ pour un mot de longueur $n$, plus ceux de même longueur rangés avant lui). En partant de $\varepsilon$ et en passant au suivant encore et encore, on atteint donc **n’importe quel mot** en un nombre fini d’étapes.

L’ordre du dictionnaire seul (lexicographique) ne convient pas : $a \prec aa \prec aaa \prec \dots \prec b$ : il y a une **infinité** de mots avant `b`, on ne l’atteindrait jamais en énumérant.

### (b) La machine $S$ : le successeur d’un mot

> [!enonce] Question (b)
> Écrire une MT $S$ telle que pour tout $w \in A^*$, $S(w)$ = le successeur de $w$ selon $\prec$.

**L’idée.** Lisons `a` comme le chiffre 1 et `b` comme le chiffre 2. Passer au mot suivant revient alors à **ajouter 1** dans une numération « sans zéro » :

- on part du **dernier** caractère (comme quand on pose une addition) ;
- un `b` (le plus grand chiffre) devient `a` et on **retient 1** sur la case de gauche, comme 9 + 1 = 10 ;
- le premier `a` rencontré devient `b` : la retenue est absorbée, c’est fini ;
- si l’on a dépassé le début du mot (tout n’était que des `b`), on écrit un `a` devant : le mot s’allonge d’une lettre.

**La machine du tableau.** La tête part sur la première lettre, dans l’état $q_0$ ; $q_2$ est l’état final ; N signifie « ne pas bouger ».

| | a | b | □ |
|---|---|---|---|
| $q_0$ (aller au bout du mot) | $(q_0, a, R)$ | $(q_0, b, R)$ | $(q_1, □, L)$ |
| $q_1$ (propager la retenue) | $(q_2, b, N)$ | $(q_1, a, L)$ | $(q_2, a, L)$ |

Lecture ligne par ligne :

- $q_0$ avance vers la droite sans rien changer, jusqu’au blanc qui suit le mot ; là, il recule d’une case pour se placer sur la **dernière** lettre et passe en $q_1$.
- $q_1$ sur un `b` : écrit `a` (la retenue continue) et recule d’une case, toujours en $q_1$.
- $q_1$ sur un `a` : écrit `b`, ne bouge plus et termine ($q_2$) : la retenue est absorbée.
- $q_1$ sur un blanc : on est sorti du mot par la gauche, donc il n’y avait que des `b`, tous devenus `a`. On écrit un `a` de plus et on termine.

> [!ex] Trace sur $w = aa$ (le successeur attendu est $ab$)
> | pas | état | bande (case lue entre crochets) | action |
> |---|---|---|---|
> | 0 | $q_0$ | □ [a] a □ | lit a : écrit a, va à droite |
> | 1 | $q_0$ | □ a [a] □ | lit a : écrit a, va à droite |
> | 2 | $q_0$ | □ a a [□] | lit □ : recule, passe en $q_1$ |
> | 3 | $q_1$ | □ a [a] □ | lit a : écrit **b**, ne bouge pas, passe en $q_2$ |
> | 4 | $q_2$ | □ a [b] □ | arrêt : la bande contient $ab$ |

> [!ex] Trace sur $w = bb$ (le successeur attendu est $aaa$, puisque $bb \prec aaa$)
> | pas | état | bande (case lue entre crochets) | action |
> |---|---|---|---|
> | 0 | $q_0$ | □ [b] b □ | lit b : écrit b, va à droite |
> | 1 | $q_0$ | □ b [b] □ | lit b : écrit b, va à droite |
> | 2 | $q_0$ | □ b b [□] | lit □ : recule, passe en $q_1$ |
> | 3 | $q_1$ | □ b [b] □ | lit b : écrit **a** (retenue), recule |
> | 4 | $q_1$ | □ [b] a □ | lit b : écrit **a** (retenue), recule |
> | 5 | $q_1$ | [□] a a □ | lit □ : on est sorti du mot ; écrit **a**, recule, passe en $q_2$ |
> | 6 | $q_2$ | [□] a a a □ | arrêt : la bande contient $aaa$ |

Autres vérifications rapides : $\varepsilon \mapsto a$ ($q_0$ lit tout de suite un blanc, recule, $q_1$ lit un blanc et écrit `a`) ; $a \mapsto b$ ; $ab \mapsto ba$ (le `b` final devient `a`, puis le `a` devient `b`) ; $abb \mapsto baa$.

> [!tip] Variante : remettre la tête au début
> Avec cette machine, la tête s’arrête à l’endroit de la dernière modification. Si l’on veut enchaîner plusieurs appels à $S$ (c’est le cas dans l’énumérateur ci-dessous), il est pratique que la tête revienne au début du mot. On remplace alors l’état final par un état $q_2$ qui recule jusqu’au blanc de gauche :
>
> | | a | b | □ |
> |---|---|---|---|
> | $q_1$ | $(q_2, b, L)$ | $(q_1, a, L)$ | $(q_2, a, L)$ |
> | $q_2$ (revenir au début) | $(q_2, a, L)$ | $(q_2, b, L)$ | $(q_f, □, R)$ |

### (c) Pour $L$ infini : $L \in \mathcal R$ ⇔ il existe un énumérateur ordonné de $L$

**Rappel des deux notions.**

- **Énumérateur de $L$** : une MT **sans entrée** qui écrit, l’un après l’autre, tous les mots de $L$ (et seulement eux), sans forcément s’arrêter. Il est **ordonné** s’il les écrit dans l’ordre $\prec$ : chaque mot écrit est strictement plus grand que le précédent.
- $L \in \mathcal R$ : il existe une machine $M_L$ qui, pour tout $w \in A^*$, **s’arrête toujours** : dans $q_Y$ si $w \in L$, dans $q_N$ si $w \notin L$.

**Sens ⇒ : si $L \in \mathcal R$, on construit un énumérateur ordonné.** On dispose du décideur $M_L$ et de la machine successeur $S$ de la question (b).

```text
w ← ε                                  // le plus petit mot de A*
répéter indéfiniment :
    exécuter M_L(w)                    // s'arrête toujours : M_L est un décideur
    si M_L(w) accepte : écrire w sur la bande de sortie
    w ← S(w)                           // passer au mot suivant selon ≺
```

Pourquoi ça marche :

- **Aucun blocage** : chaque appel à $M_L$ se termine (c’est un décideur) et chaque appel à $S$ aussi. La boucle avance donc sans fin d’un mot au suivant.
- **Tous les mots de $L$ sont écrits** : $w$ parcourt $\varepsilon, S(\varepsilon), S(S(\varepsilon)), \dots$, c’est-à-dire **tous** les mots de $A^*$, et chacun est atteint en un nombre fini d’étapes (il n’a qu’un nombre fini de prédécesseurs, question a). Quand $w \in L$, $M_L$ accepte et $w$ est écrit.
- **Seulement eux** : un mot n’est écrit que si $M_L$ l’a accepté.
- **Dans l’ordre** : $w$ ne fait qu’augmenter selon $\prec$, donc les mots sont écrits dans l’ordre croissant.

> [!warn] Pourquoi il faut un décideur
> Si $M_L$ pouvait boucler sur un mot $w \notin L$, la boucle resterait coincée sur ce $w$ et n’écrirait plus jamais rien, même les mots de $L$ plus grands. C’est exactement ce qui empêche un langage seulement reconnaissable d’avoir un énumérateur ordonné.

**Sens ⇐ : s’il existe un énumérateur ordonné $E$, alors $L \in \mathcal R$.** On construit un décideur pour $L$.

```text
Entrée : w ∈ A*
exécuter E, et pour chaque mot x qu'il écrit :
    si w = x  : accepter              // w a été énuméré : w ∈ L
    si w ≺ x  : rejeter               // E a dépassé w sans l'écrire : w ∉ L
    sinon (x ≺ w) : continuer         // E n'est pas encore arrivé à w
```

Pourquoi ça marche :

- **Les réponses sont justes.** Si $w = x$, $w$ est un mot de $L$. Si $E$ écrit un $x \succ w$ sans avoir écrit $w$ avant, alors $w$ n’apparaîtra jamais : $E$ écrit dans l’ordre croissant, il ne reviendra pas en arrière. Donc $w \notin L$.
- **La machine s’arrête toujours.** $L$ est **infini**, alors que $w$ n’a qu’un nombre **fini** de prédécesseurs. $E$ finit donc par écrire un mot $x$ qui n’est pas un prédécesseur de $w$, c’est-à-dire $x = w$ ou $x \succ w$ : dans les deux cas, on s’arrête.

C’est donc bien un **décideur** : $L \in \mathcal R$.

### (d) Pourquoi l’hypothèse « $L$ infini » ?

Si $L$ est fini, l’énumérateur peut écrire ses derniers mots puis tourner indéfiniment sans plus rien écrire : la machine du sens ⇐ attendrait un mot $v \succ w$ qui ne viendra jamais. (Le résultat reste vrai pour $L$ fini, car tout langage fini est décidable, mais pas par cette construction.)

### (e) $L$ reconnaissable ⇔ il existe un énumérateur

- **⇐** Sur $w$, lancer l’énumérateur et accepter dès qu’il écrit $w$ (si $w \notin L$, on attend indéfiniment, ce qui est permis).
- **⇒** Par **recherche entrelacée** : à l’étape $t$, exécuter le reconnaisseur pendant $t$ pas sur chacun des $t$ premiers mots (ordre militaire), et écrire ceux qui sont acceptés. Chaque mot de $L$ finit par apparaître (éventuellement plusieurs fois, et pas dans l’ordre).

### Bilan

| Classe | Énumérateur | Exemple |
|---|---|---|
| $\mathcal R$ (infini) | **ordonné** | $A^*$, $\{a^n b^n\}$ |
| $\mathcal{RE} \setminus \mathcal R$ | oui, mais **jamais ordonné** | $\{w_n \mid M_n \text{ accepte } w_n\}$, le langage de l’arrêt |
| hors de $\mathcal{RE}$ | **aucun** | $L_{diag} = \{w_n \mid M_n \text{ n’accepte pas } w_n\}$ |

> [!exam] À retenir
> - $f$ totale : calculable ⇔ graphe $\in \mathcal R$ (on teste les candidats un par un) ; $f$ partielle : calculable ⇔ graphe $\in \mathcal{RE}$ (recherche entrelacée).
> - Recherche entrelacée : à l’étape $t$, $t$ pas sur chacun des candidats $0..t$ ; jamais bloquée.
> - Ordre militaire : longueur puis alphabétique ; successeur = « +1 » en base 2 bijective (a = 1, b = 2).
> - $\mathcal{RE}$ ⇔ énumérateur ; $\mathcal R$ (infini) ⇔ énumérateur **ordonné**.
