## Pourquoi un modèle de machine ?

Pour démontrer qu’un problème est **impossible** à résoudre par un programme, il faut d’abord dire précisément ce qu’est un programme. Les vrais langages (C, Python…) sont trop compliqués pour raisonner dessus. En 1936, Alan Turing propose une machine imaginaire **extrêmement simple**, mais qui sait calculer **tout ce qu’un ordinateur sait calculer**. C’est elle qui sert de définition officielle de « calculable ».

Ce chapitre explique le modèle, montre comment **concevoir** une machine pour un problème donné (c’est l’exercice qui tombe à chaque examen) et comment **prouver** qu’elle est correcte.

## Le modèle, pièce par pièce

Imaginons quelqu’un qui travaille avec un **crayon**, une **gomme** et un **ruban de papier** infini découpé en cases, mais qui ne voit **qu’une seule case à la fois** et n’a qu’une mémoire très limitée (il retient seulement « où il en est », une étape parmi un petit nombre). C’est exactement une machine de Turing (MT).

```svg Une machine de Turing : une bande infinie, une tête de lecture, une unité de contrôle dans un état
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 200" width="560">
<defs><marker id="ah-tm1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs>
<text x="20" y="54" class="small">…</text>
<rect x="40" y="30" width="44" height="40" class="box"/><rect x="84" y="30" width="44" height="40" class="box"/><rect x="128" y="30" width="44" height="40" class="box"/><rect x="172" y="30" width="44" height="40" class="acc"/><rect x="216" y="30" width="44" height="40" class="box"/><rect x="260" y="30" width="44" height="40" class="box"/><rect x="304" y="30" width="44" height="40" class="box"/><rect x="348" y="30" width="44" height="40" class="box"/>
<text x="62" y="56" text-anchor="middle" class="mono">□</text><text x="106" y="56" text-anchor="middle" class="mono">□</text><text x="150" y="56" text-anchor="middle" class="mono">a</text><text x="194" y="56" text-anchor="middle" class="mono">a</text><text x="238" y="56" text-anchor="middle" class="mono">b</text><text x="282" y="56" text-anchor="middle" class="mono">b</text><text x="326" y="56" text-anchor="middle" class="mono">□</text><text x="370" y="56" text-anchor="middle" class="mono">□</text>
<text x="400" y="54" class="small">…</text>
<path d="M194,120 L194,76" class="ln-acc" marker-end="url(#ah-tm1)"/>
<rect x="150" y="120" width="88" height="44" rx="8" class="acc"/>
<text x="194" y="140" text-anchor="middle">état</text><text x="194" y="157" text-anchor="middle" class="mono">q₁</text>
<text x="430" y="40" class="small">bande : cases infinies</text><text x="430" y="56" class="small">dans les deux sens</text>
<text x="250" y="105" class="small">tête : lit et écrit</text><text x="250" y="121" class="small">une case, bouge d’une case</text>
<text x="250" y="150" class="small">unité de contrôle :</text><text x="250" y="166" class="small">un état parmi un nombre fini</text>
</svg>
```

> [!def] Machine de Turing
> Une machine de Turing est formée de :
> - un **alphabet** $A$ (les lettres du mot d’entrée), plus le symbole **blanc** $\square$ qui remplit les cases vides, et éventuellement des **symboles de travail** ($X, Y, A, B, \dots$) pour marquer des cases ;
> - une **bande** infinie dans les deux sens, découpée en cases ; à tout moment, seul un nombre **fini** de cases contient autre chose que $\square$ ;
> - une **tête de lecture/écriture** posée sur une case ;
> - un ensemble **fini** d’**états** $Q$, dont un **état initial** $q_0$ ;
> - une **fonction de transition** : pour chaque couple (état courant $q$, symbole lu $s$), **au plus une** instruction $(q', s', d)$ qui signifie : **écrire** $s'$ dans la case, **déplacer** la tête selon $d$ ($L$ à gauche, $R$ à droite, $N$ sans bouger), **passer** dans l’état $q'$.

Un **pas de calcul** : la machine regarde son état et le symbole sous la tête, cherche l’instruction correspondante, l’exécute. Puis elle recommence.

**Conventions du cours** :

- **Départ** : le mot d’entrée est écrit sur la bande (tout le reste est blanc), la tête est sur la **lettre la plus à gauche**, l’état est $q_0$.
- **Arrêt** : la machine s’arrête quand il n’y a **aucune instruction** pour le couple (état, symbole lu), c’est-à-dire une **case vide** dans le tableau.
- **Accepter** un mot = s’arrêter dans l’état $q_y$ (y pour *yes*). **Rejeter** = s’arrêter dans un autre état (souvent $q_n$, *no*)… ou **ne jamais s’arrêter**.
- **Résultat** d’un calcul (pour une machine qui calcule une fonction) : le mot présent sur la bande à l’arrêt.

On écrit la fonction de transition sous forme de **tableau** : une ligne par état, une colonne par symbole, et dans chaque case l’instruction $(q', s', d)$. On peut aussi la dessiner comme un **graphe** : un rond par état, une flèche étiquetée « lu → écrit, déplacement » par instruction.

> [!tip] La seule mémoire interne, c’est l’état
> Une MT n’a **pas de variables**. Chaque information à retenir (« je transporte un a », « j’ai vu un nombre impair de 1 ») demande **un état par valeur possible**. Tout le reste doit s’écrire sur la bande, par exemple en **marquant** les lettres déjà traitées ($a \to X$).

## Deux premiers exemples du cours

### L’incrémenteur : ajouter 1 à un nombre binaire

**Rappel sur l’addition posée.** Ajouter 1 en binaire, c’est comme en décimal : on part de la droite ; un 1 + 1 donne 0 avec une **retenue**, qui se propage vers la gauche ; le premier 0 rencontré devient 1 et la retenue s’arrête. Exemple : $1011 + 1 = 1100$ (les deux 1 de droite deviennent 0, le 0 devient 1).

**L’idée** : aller au bout du nombre (à droite), puis revenir vers la gauche en transformant les 1 en 0 tant qu’il y a une retenue, jusqu’au premier 0 (ou au blanc à gauche du nombre, s’il n’y avait que des 1), qui devient 1.

| | 0 | 1 | □ |
|---|---|---|---|
| $q_0$ (aller à droite) | $(q_0, 0, R)$ | $(q_0, 1, R)$ | $(q_1, \square, L)$ |
| $q_1$ (propager la retenue) | $(q_2, 1, L)$ | $(q_1, 0, L)$ | $(q_2, 1, L)$ |

$q_2$ n’a aucune instruction : la machine s’y arrête.

```automaton
%% Graphe de l’incrémenteur : chaque flèche porte « lu → écrit, déplacement »
state q₀ "à droite" @ 0,0 initial
state q₁ "retenue" @ 1,0
state q₂ @ 2,0 accept
q₀ -> q₀ : 0 → 0, R | 1 → 1, R
q₀ -> q₁ : □ → □, L
q₁ -> q₁ : 1 → 0, L
q₁ -> q₂ : 0 → 1, L | □ → 1, L
```

**Trace sur 1011** (la case lue est entre crochets) :

| pas | état | bande | action |
|---|---|---|---|
| 0 | $q_0$ | [1]011 | on avance à droite |
| 1–3 | $q_0$ | 1011[□] | arrivé au blanc : demi-tour |
| 4 | $q_1$ | 101[1] | 1 → 0, retenue |
| 5 | $q_1$ | 10[1]0 | 1 → 0, retenue |
| 6 | $q_1$ | 1[0]00 | 0 → 1, fin de la retenue |
| 7 | $q_2$ | 1100 | arrêt : $11 + 1 = 12$ ✓ |

### Le testeur de parité : le mot a-t-il un nombre pair de 1 ?

**L’idée** : lire le mot de gauche à droite en retenant **dans l’état** la parité du nombre de 1 déjà vus. $q_0$ signifie « j’ai vu un nombre pair de 1 », $q_1$ « un nombre impair ». Lire un 0 ne change rien ; lire un 1 fait passer de l’un à l’autre. Au blanc final, on accepte si on est en $q_0$.

| | 0 | 1 | □ |
|---|---|---|---|
| $q_0$ (pair) | $(q_0, 0, R)$ | $(q_1, 1, R)$ | $(q_y, \square, R)$ |
| $q_1$ (impair) | $(q_1, 0, R)$ | $(q_0, 1, R)$ | $(q_n, \square, R)$ |

```automaton
%% Testeur de parité : l’état retient la parité du nombre de 1 lus
state q₀ "pair" @ 0,0 initial
state q₁ "impair" @ 1,0
state q_y @ 0,1 accept
state q_n @ 1,1 reject
q₀ -> q₁ : 1 → 1, R
q₁ -> q₀ : 1 → 1, R
q₀ -> q₀ : 0 → 0, R
q₁ -> q₁ : 0 → 0, R
q₀ -> q_y : □
q₁ -> q_n : □
```

## La méthode de conception (à appliquer à l’examen)

1. **Écrire l’idée en français**, comme si on travaillait avec un crayon et une gomme en ne voyant qu’une case à la fois. Exemple : « j’efface un a au début, puis deux b à la fin, et je recommence ».
2. **Un état par phase** de l’idée (« je vais à droite », « j’efface le dernier b », « je reviens au début ») ; écrire le **sens** de chaque état à côté du tableau.
3. **Remplir le tableau** : pour chaque état, se demander quoi faire pour **chaque symbole**, **y compris le blanc** $\square$. Une case laissée vide = la machine s’arrête (souvent : rejet).
4. **Faire tourner** la machine sur un mot accepté, un mot rejeté, et les **cas limites** : le mot vide $\varepsilon$, une seule lettre.
5. **Prouver** : la **correction** (un invariant : ce que garantit chaque tour) et l’**arrêt** (un variant : une quantité entière qui diminue). C’est ce qu’on attend derrière « $L$ est-il décidable ? ».

## Le modèle d’examen : $L = \{a^n b^{2n} \mid n \in \mathbb{N}\}$ (2025 et 2026)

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

> [!warn] Les oublis qui coûtent des points
> - « La machine reconnaît $L$ » ne suffit pas pour « décidable » : il faut écrire qu’elle **s’arrête toujours**, et pourquoi (le variant).
> - Oublier la colonne $\square$ ou le cas du mot vide ($n = 0$).

### Les variantes du même modèle

- **Changer le nombre de lettres effacées** : $a^n b^n$ (un seul `b` à effacer : on supprime $q_3$), $a^n b^{3n}$ (un état d’effacement de plus), $a^{2n} b^n$ (deux états d’effacement à gauche).
- **Marquer au lieu d’effacer** ($a \to X$, $b \to Y$) quand on a besoin de garder la bande lisible, ou pour trois blocs.

> [!ex] $\{a^n b^n c^n\}$ par marquage
> À chaque tour : marquer un `a` ($\to X$), le premier `b` non marqué ($\to Y$), le premier `c` non marqué ($\to Z$), puis revenir au dernier X. Quand $q_0$ voit un Y, tous les `a` sont marqués : on vérifie qu’il ne reste que des Y et des Z.
>
> | | a | b | c | X | Y | Z | □ |
> |---|---|---|---|---|---|---|---|
> | $q_0$ | $(q_1, X, R)$ | — | — | | $(q_4, Y, R)$ | — | $(q_y, \square, N)$ |
> | $q_1$ | $(q_1, a, R)$ | $(q_2, Y, R)$ | — | | $(q_1, Y, R)$ | — | — |
> | $q_2$ | — | $(q_2, b, R)$ | $(q_3, Z, L)$ | | | $(q_2, Z, R)$ | — |
> | $q_3$ | $(q_3, a, L)$ | $(q_3, b, L)$ | | $(q_0, X, R)$ | $(q_3, Y, L)$ | $(q_3, Z, L)$ | |
> | $q_4$ | — | — | — | | $(q_4, Y, R)$ | $(q_4, Z, R)$ | $(q_y, \square, N)$ |
>
> « — » : arrêt hors de $q_y$, donc rejet. Variant : le nombre de lettres non marquées diminue de 3 par tour. Invariant : en début de tour, la bande est $X^k a^i Y^k b^j Z^k c^l$ (autant de X, de Y et de Z).

**Palindromes sur $\{a, b\}$** : effacer la première lettre en la **retenant dans l’état** ($q_a$ si c’était un `a`, $q_b$ si c’était un `b`), aller au bout, vérifier que la dernière lettre est la même et l’effacer, revenir, recommencer. Il faut **deux familles d’états**, une par lettre à retenir. Mot vide ou une seule lettre restante : accepter. Variant : la longueur diminue de 2.

## Un langage « de lecture » : un nombre pair de facteurs `01` (2023)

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

**Traces** : `0101` : $q_0 \to q_1 \to q_2 \to q_3 \to q_0 \to q_y$ (accepté, deux `01`). `001` : $q_0 \to q_1 \to q_1 \to q_2 \to q_n$ (rejeté). $\varepsilon$ : $q_0 \to q_y$ (zéro est pair).

**Décidable** : par récurrence sur le nombre $k$ de lettres lues, l’état code exactement la parité et la dernière lettre (invariant) ; la tête va à droite à chaque transition, donc la machine s’arrête après exactement $|w| + 1$ transitions. C’est en fait un **automate fini** (la tête ne revient jamais en arrière, rien n’est écrit) : $L$ est même rationnel.

## Des machines qui calculent (TD 2)

Une machine peut aussi **calculer une fonction** : le résultat est ce qui reste sur la bande à l’arrêt.

| Fonction | Idée |
|---|---|
| $\times 2$ en binaire | aller au bout, écrire 0 sur le blanc (décalage à gauche : $101 \to 1010$) |
| quotient / reste de la division par 2 | effacer le dernier bit / ne garder que le dernier bit |
| $+1$ | l’incrémenteur ci-dessus |
| copie $w \mapsto w\,\square\,w$ | marquer la lettre ($a \to A$), la **transporter** (un état « aller » par lettre possible), l’écrire au bout, revenir à la marque ; démarquer à la fin. $\Theta(n^2)$ pas |
| $x\,\square\,y \mapsto x + y$ | répéter « $y \leftarrow y - 1$, $x \leftarrow x + 1$ » jusqu’à $y = 0$, ou addition posée avec retenue |
| étudier une machine donnée | donner le sens de chaque état, la faire tourner sur les mots proposés, deviner $L$, le justifier |

## Variantes du modèle

**Plusieurs bandes.** On peut imaginer une machine avec $k$ bandes et $k$ têtes, qui lit et écrit sur toutes à la fois. Une transition s’écrit alors $(q, a_1, b_1, D_1, \dots, a_k, b_k, D_k, q')$. C’est plus confortable (une bande pour l’entrée, une pour un compteur…), mais pas plus puissant :

> [!thm] Plusieurs bandes (cours 0.17)
> Une MT à $k$ bandes se simule par une MT à **une** bande ; si la première fait $t$ transitions, la seconde en fait au plus $c\,t^2$ (pour une constante $c$).

**Idée de la simulation** : on écrit le contenu des $k$ bandes côte à côte sur une seule bande, séparées par un symbole spécial, avec une marque sur la case de chaque tête. Pour simuler un pas, on parcourt toute la bande pour lire les $k$ symboles marqués, puis on la reparcourt pour faire les écritures. Comme la partie utilisée de la bande a une longueur au plus proportionnelle à $t$, chaque pas simulé coûte $O(t)$, d’où $O(t^2)$ au total. On a donc le droit d’utiliser plusieurs bandes dans une description de machine à l’examen.

> [!thm] Thèse de Church-Turing
> Toute fonction « calculable par un procédé mécanique » l’est par une machine de Turing : la MT (comme le λ-calcul de Church, les machines à registres, ou tout langage de programmation) est un modèle **universel**. C’est une **thèse** (une affirmation sur le monde réel, qu’on ne peut pas démontrer), pas un théorème. Tous les modèles proposés depuis 1936 se sont révélés équivalents.

**Non-déterminisme.** Une machine **non déterministe** peut avoir **plusieurs** instructions possibles pour un même couple (état, symbole) : à chaque pas, elle « choisit ». Elle **accepte** un mot si **au moins une** suite de choix mène à $q_y$. Image : elle essaie toutes les possibilités en parallèle et il suffit qu’une branche réussisse.

```mermaid
%% Une machine non déterministe explore un arbre de choix ; elle accepte si une branche atteint q_y
flowchart TB
  C0["départ"] --> C1["choix 1"]
  C0 --> C2["choix 2"]
  C1 --> C3["rejet"]
  C1 --> C4["rejet"]
  C2 --> C5["q_y : accepté"]
  C2 --> C6["boucle…"]
  classDef ok fill:#fffff7,stroke:#00000f
  classDef ko fill:#fffff8,stroke:#000010
  class C5 ok
  class C3,C4 ko
```

Exemple : une machine non déterministe qui écrit **au hasard** deux nombres $\ge 2$, les multiplie et compare le produit à l’entrée reconnaît les nombres **composés** (non premiers) : si $n$ est composé, une branche devine la bonne factorisation. Une MT non déterministe en temps $t(n)$ se simule par une MT déterministe en temps $c^{t(n)}$ : on parcourt l’arbre des choix branche par branche (le nombre de branches est exponentiel). Le non-déterminisme ne change donc pas **ce qui est calculable**, mais peut-être **le temps** nécessaire (c’est la question P = NP).

**Repères historiques** : machine de Pascal (~1645, additions avec retenues), machine analytique de Babbage (1834, avec Ada Lovelace, première programmeuse), Gödel (1931 : tout système formel assez puissant est incomplet ou contradictoire), Turing et Church (1936 : le problème de l’arrêt est indécidable).

> [!exam] À retenir
> - Une transition : (état, lu) → (nouvel état, écrit, déplacement). Arrêt = **pas de transition** ; accepter = s’arrêter en $q_y$ ; rejeter = $q_n$ **ou boucler**.
> - La seule mémoire interne est l’**état** : une information à retenir = un état par valeur.
> - Conception : idée → un état par phase → tableau **avec □** → traces (dont $\varepsilon$) → invariant + variant.
> - $a^n b^{2n}$ : épluchage, un `a` devant et `bb` derrière par tour, 3 lettres de moins ; décidable car elle s’arrête toujours.
> - Plusieurs bandes : simulation en $c\,t^2$ ; non déterministe : accepte si **une** branche accepte, simulation exponentielle.
