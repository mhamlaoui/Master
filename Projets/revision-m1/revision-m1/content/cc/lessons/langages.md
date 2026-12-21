## Pourquoi parler de mots et de langages ?

Un ordinateur ne manipule que des **suites de symboles** : un programme est un texte, une entrée est une suite d’octets, un nombre s’écrit en binaire. Pour étudier ce que les machines savent faire, on a besoin d’un vocabulaire précis pour ces suites de symboles. C’est le rôle des **mots** et des **langages**.

L’idée centrale de ce chapitre : **tout problème à réponse oui/non peut se voir comme un langage**. « Ce nombre est-il premier ? » devient « ce mot appartient-il à l’ensemble des écritures binaires des nombres premiers ? ». Résoudre le problème, c’est **reconnaître les mots du langage**. Toute la suite du cours repose sur cette traduction.

## Le vocabulaire, pas à pas

### Alphabet et mots

> [!def] Alphabet
> Un **alphabet** (noté $A$ ou $\Sigma$) est un ensemble **fini** et non vide de symboles, appelés **lettres**. Exemples : $\{0, 1\}$ (binaire), $\{a, b\}$, $\{a, \dots, z\}$, la table ASCII.

> [!def] Mot
> Un **mot** sur $A$ est une suite **finie** de lettres de $A$, écrites les unes à la suite des autres. Sur $\{a, b\}$ : `a`, `abba`, `bbb`. La **longueur** $|w|$ est le nombre de lettres : $|abba| = 4$.

Il existe un mot très particulier : le **mot vide**, noté $\varepsilon$ (epsilon), qui ne contient **aucune** lettre. Sa longueur est 0. Il joue pour les mots le rôle que 0 joue pour l’addition.

> [!warn] Le mot vide n’est pas « rien »
> $\varepsilon$ est un vrai mot (un élément de $A^*$). Le langage $\{\varepsilon\}$ contient **un** mot ; le langage vide $\varnothing$ n’en contient **aucun**. Ce sont deux langages différents.

### La concaténation

**Concaténer** deux mots, c’est les écrire l’un après l’autre : la concaténation de `ab` et `ba` est `abba`. On la note par simple juxtaposition : $u \cdot v$ ou $uv$.

- Elle n’est **pas commutative** : `ab`·`ba` = `abba`, mais `ba`·`ab` = `baab`.
- Le mot vide est neutre : $\varepsilon w = w \varepsilon = w$.
- Les longueurs s’ajoutent : $|uv| = |u| + |v|$.
- On note $w^n$ le mot $w$ répété $n$ fois : $a^3 = aaa$, $(ab)^2 = abab$, et $w^0 = \varepsilon$.

### Facteur, préfixe, suffixe

Un **facteur** de $w$ est un morceau de lettres **consécutives** de $w$. Dans `0101`, le facteur `01` apparaît deux fois (positions 1 et 3). Un **préfixe** est un facteur du début, un **suffixe** un facteur de la fin.

### L’ensemble de tous les mots : $A^*$

| Notation | Signification | Exemple sur $A = \{a, b\}$ |
|---|---|---|
| $A^n$ | les mots de longueur exactement $n$ ; il y en a $|A|^n$ | $A^2 = \{aa, ab, ba, bb\}$ : $2^2 = 4$ mots |
| $A^*$ | **tous** les mots finis, $\varepsilon$ compris | $\{\varepsilon, a, b, aa, ab, \dots\}$ |
| $A^+$ | tous les mots **non vides** | $A^* \setminus \{\varepsilon\}$ |

**Pourquoi $|A^n| = |A|^n$ ?** Un mot de longueur $n$, c’est $n$ cases à remplir ; chaque case a $|A|$ choix possibles, indépendamment des autres : $|A| \times |A| \times \dots \times |A|$ ($n$ fois).

### Langage

> [!def] Langage
> Un **langage** sur $A$ est un ensemble de mots sur $A$, c’est-à-dire une **partie** de $A^*$ (fini ou infini).

Exemples sur $\{a, b\}$ : $\varnothing$, $\{\varepsilon\}$, $\{a, ab\}$, l’ensemble des mots qui contiennent autant de $a$ que de $b$, $A^*$ tout entier.

### Opérations sur les langages

Les langages sont des ensembles : on peut faire leur **union** $L_1 \cup L_2$, leur **intersection** $L_1 \cap L_2$, leur **complémentaire** $\overline{L} = A^* \setminus L$. On définit aussi :

- la **concaténation** : $L_1 L_2 = \{uv \mid u \in L_1,\ v \in L_2\}$ (un mot de $L_1$ suivi d’un mot de $L_2$) ;
- l’**étoile de Kleene** : $L^* = \{\varepsilon\} \cup L \cup LL \cup LLL \cup \dots$, toutes les concaténations d’un nombre quelconque (y compris zéro) de mots de $L$.

> [!ex] Exemples d’étoile
> - $\{ab\}^* = \{\varepsilon, ab, abab, ababab, \dots\}$, noté $(ab)^*$.
> - $\{a, b\}^*$ : en enchaînant des $a$ et des $b$ dans n’importe quel ordre, on obtient **tous** les mots : c’est $A^*$. (D’où la notation $A^*$.)
> - $\{a\}^* \{b\}^*$, noté $a^* b^*$ : un bloc de $a$ suivi d’un bloc de $b$.

> [!thm] Combien de mots, combien de langages ?
> Pour un alphabet non vide, $A^*$ est **infini dénombrable** (on peut numéroter les mots dans l’ordre militaire : par longueur, puis alphabétiquement). Mais l’ensemble des langages $\mathcal{P}(A^*)$ est **non dénombrable** (théorème de Cantor). Voir le chapitre sur la dénombrabilité.

## Les langages qu’on rencontre tout le temps

| Langage | Description | Dedans | Pas dedans |
|---|---|---|---|
| $a^* b^* = \{a^i b^j \mid i, j \ge 0\}$ | des $a$, puis des $b$ | $\varepsilon$, `a`, `b`, `aab`, `abbb` | `ba`, `aba` |
| $(ab)^*$ | le bloc `ab` répété | $\varepsilon$, `ab`, `abab` | `a`, `aab`, `ba` |
| $\{a^n b^n \mid n \ge 0\}$ | autant de $a$ que de $b$, les $a$ d’abord | $\varepsilon$, `ab`, `aabb` | `aab`, `abab` |
| $\{a^n b^{2n} \mid n \ge 0\}$ | deux fois plus de $b$ que de $a$ | $\varepsilon$, `abb`, `aabbbb` | `ab`, `aabb` |
| $\{a^n b^n c^n \mid n \ge 0\}$ | trois blocs de même longueur | `abc`, `aabbcc` | `aabc` |
| palindromes | se lisent pareil dans les deux sens | `abba`, `aba`, `a`, $\varepsilon$ | `ab` |
| bien parenthésés | sur $\{(, )\}$, parenthèses correctement fermées | `()`, `(())()` | `)(`, `(()` |

> [!tip] Lire $\{a^n b^n\}$
> Le **même** $n$ apparaît deux fois : il impose une **égalité** entre les deux blocs. $\{a^i b^j\}$ (deux exposants différents) est beaucoup moins contraint : c’est $a^* b^*$. Retenir : $a^n b^n \subsetneq a^* b^*$.

```svg Le mot aabbb découpé : il est dans a*b* mais pas dans {aⁿbⁿ}
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 430 120" width="430">
<rect x="40" y="30" width="40" height="36" class="acc"/><rect x="80" y="30" width="40" height="36" class="acc"/>
<rect x="120" y="30" width="40" height="36" class="warn"/><rect x="160" y="30" width="40" height="36" class="warn"/><rect x="200" y="30" width="40" height="36" class="warn"/>
<text x="60" y="54" text-anchor="middle" class="mono">a</text><text x="100" y="54" text-anchor="middle" class="mono">a</text>
<text x="140" y="54" text-anchor="middle" class="mono">b</text><text x="180" y="54" text-anchor="middle" class="mono">b</text><text x="220" y="54" text-anchor="middle" class="mono">b</text>
<text x="80" y="90" text-anchor="middle" class="small">i = 2</text><text x="180" y="90" text-anchor="middle" class="small">j = 3</text>
<text x="260" y="44" class="small">des a puis des b :</text><text x="260" y="62" class="small t-ok">∈ a*b*</text>
<text x="260" y="88" class="small">2 ≠ 3 :</text><text x="310" y="88" class="small t-ko">∉ {aⁿbⁿ}</text>
</svg>
```

## Prouver des relations entre langages

Les exercices demandent souvent de comparer des langages. Il y a une méthode pour chaque cas.

### Montrer que deux langages sont différents : un mot témoin

Il suffit d’**un seul mot** qui est dans l’un et pas dans l’autre. Mais il faut **justifier les deux appartenances** : pourquoi il est dans le premier, et pourquoi il n’est pas dans le second.

### Montrer une inclusion $L_1 \subseteq L_2$

On ne peut pas vérifier les mots un par un (il y en a une infinité). On écrit : « Soit $w \in L_1$ **quelconque**. Par définition de $L_1$, $w$ s’écrit … ; donc $w \in L_2$. » Comme $w$ était quelconque, c’est vrai pour tous.

### Montrer une égalité : la double inclusion

$L_1 = L_2$ se démontre en prouvant $L_1 \subseteq L_2$ **puis** $L_2 \subseteq L_1$.

> [!tip] Le cas d’une machine
> « La machine $M$ reconnaît $L$ », c’est $L(M) = L$ : une double inclusion déguisée. Il faut montrer que **tout mot accepté est dans $L$** (la machine n’accepte pas trop) **et** que **tout mot de $L$ est accepté** (elle n’oublie personne).

> [!ex] TD 1 : $L_1 = a^* b^*$, $L_2 = (ab)^*$, $L_3 = \{a, b\}^*$
> - **$L_1 \neq L_2$** : le mot `aa` $= a^2 b^0$ est dans $L_1$ ; il n’est pas dans $L_2$, car tout mot non vide de $L_2$ commence par `ab`. (Autre témoin : `abab` est dans $L_2$, mais pas dans $L_1$ car un `a` suit un `b`.)
> - **$L_1 \neq L_3$** : `ba` est dans $L_3$ (c’est un mot sur $\{a, b\}$) mais pas dans $L_1$ (un `b` avant un `a`).
> - **$L_2 \neq L_3$** : `a` est dans $L_3$ mais pas dans $L_2$ (les mots de $L_2$ ont une longueur paire).
> - **Inclusions** : $L_1 \subseteq L_3$ et $L_2 \subseteq L_3$ (tout mot sur $\{a,b\}$ est dans $L_3$), mais ni $L_1 \subseteq L_2$ ni $L_2 \subseteq L_1$ (les témoins `aa` et `abab`).

```mermaid
%% Les trois langages du TD 1 : L₁ et L₂ sont dans L₃, sans être inclus l’un dans l’autre
flowchart TB
  L3["L₃ = {a, b}* : tous les mots"]
  L3 --> L1["L₁ = a*b*<br/>ex. aa, aab"]
  L3 --> L2["L₂ = (ab)*<br/>ex. abab"]
  L1 --- C["communs : ε, ab"]
  L2 --- C
  classDef acc fill:#fffff6,stroke:#00000e
  class C acc
```

## Problèmes de décision = langages

Un **problème de décision** est une question dont la réponse est **oui ou non** : « $n$ est-il premier ? », « ce graphe a-t-il un cycle ? », « ce programme s’arrête-t-il ? ». Chaque cas particulier de la question (un $n$ précis, un graphe précis) s’appelle une **instance**.

Pour qu’une machine traite une instance, on l’**encode** en un mot : un nombre en binaire, un graphe par la liste de ses arêtes, etc. On note $\langle x \rangle$ le codage de $x$. Le problème devient alors le **langage des instances positives** :

| Problème | Langage associé |
|---|---|
| « $n$ est-il premier ? » | $\{\langle n \rangle \mid n \text{ premier}\}$ = $\{10, 11, 101, 111, 1011, \dots\}$ en binaire |
| « $G$ a-t-il une clique de taille $k$ ? » | $\{\langle G, k \rangle \mid G \text{ a une } k\text{-clique}\}$ |
| « $M$ s’arrête-t-elle sur $w$ ? » | $\{\langle M, w \rangle \mid M \text{ s’arrête sur } w\}$ (le problème de l’arrêt) |

**Résoudre le problème** = étant donné un mot, **décider s’il appartient au langage**. C’est pourquoi, dans la suite, on parle indifféremment de « problème décidable » et de « langage décidable ».

> [!exam] À retenir
> - Alphabet **fini**, mot = suite **finie** de lettres, $\varepsilon$ = mot vide (longueur 0), langage = partie de $A^*$.
> - $|A^n| = |A|^n$ ; $A^*$ dénombrable (ordre militaire), $\mathcal{P}(A^*)$ non.
> - Concaténation non commutative ; $L^*$ = concaténations de 0, 1, 2, … mots de $L$.
> - $\neq$ : **un seul mot témoin**, avec les deux justifications ; $\subseteq$ : « soit $w$ quelconque » ; $=$ : **double inclusion**.
> - Un problème de décision = le langage de ses instances positives (encodées en mots).
