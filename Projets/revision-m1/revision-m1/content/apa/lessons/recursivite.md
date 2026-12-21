## Pourquoi ce chapitre ?

Ce cours d’algorithmique avancée apprend à **concevoir** des algorithmes efficaces et à **prouver** qu’ils sont corrects et rapides. La première grande méthode est de **découper un problème en problèmes plus petits** du même type : c’est la **récursivité**, et sa version la plus célèbre, **diviser pour régner**. On apprend aussi à calculer le coût de tels algorithmes avec le **théorème maître**. Ces idées servent ensuite dans tout le cours (programmation dynamique, séparation et évaluation).

## Qu’est-ce qu’un algorithme ?

> [!def] Algorithme
> Une suite **finie** d’opérations élémentaires constituant un schéma de calcul ou de résolution d’un problème.

| Propriété | Sens |
|---|---|
| **complétude** | fournir toutes les solutions, pour toutes les entrées |
| **correction** | les solutions proposées sont exactes |
| **terminaison** | le calcul termine pour toutes les entrées |
| **déterminisme** | une même entrée donne toujours le même résultat |
| **complexité** | ressources utilisées (temps, mémoire) |
| **robustesse** | tolérance aux erreurs d’entrée |

Trois compétences visées : **analyser** le problème, le **formaliser** (dire précisément ce qu’est une solution), le **résoudre** efficacement.

## Un premier exemple : l’exponentiation rapide

**Le problème** : calculer $x^n$. La méthode naïve multiplie $x$ par lui-même $n - 1$ fois (14 multiplications pour $n = 15$, 22 pour $n = 23$).

**L’idée** : réutiliser les calculs. $x^{14} = x^7 \cdot x^7$ : si on connaît $x^7$, une seule multiplication suffit. En écrivant $n$ en binaire, on parcourt les bits du poids fort au poids faible : on **élève au carré** à chaque bit, et on **multiplie par $x$** si le bit vaut 1.

> [!ex] $n = 15 = 1111_2$
> $x \to x^2 = x \cdot x \to x^3 = x^2 \cdot x \to x^6 = x^3 \cdot x^3 \to x^7 = x^6 \cdot x \to x^{14} = x^7 \cdot x^7 \to x^{15} = x^{14} \cdot x$ : **6 multiplications** au lieu de 14. Pour $n = 23 = 10111_2$ : 7 au lieu de 22.

**Coût** : (nombre de bits − 1) carrés + (nombre de 1 − 1) multiplications, soit au plus $2\lfloor \log_2 n \rfloor$. Passer de $n$ à $\log n$ est le gain typique d’un bon découpage.

## La récursivité

> [!def] Définition récursive
> Une définition dans laquelle intervient **ce que l’on veut définir**. Un algorithme est **récursif** lorsqu’il s’appelle lui-même (sur des données plus petites).

Exemple : la factorielle. $n! = n \times (n-1)!$ : pour calculer $5!$, on calcule $4!$, qui demande $3!$… jusqu’à $0! = 1$, que l’on connaît directement.

Comme une démonstration par récurrence, une fonction récursive a besoin de deux ingrédients :

- des **cas simples** dont la réponse est connue directement (**cas d’arrêt**) ;
- un moyen de résoudre un cas complexe à partir de **cas plus simples** (qui se rapprochent du cas d’arrêt).

> [!warn] Piège
> Sans cas d’arrêt, ou si le problème ne rétrécit pas à chaque appel, la fonction s’appelle à l’infini (et le programme plante par débordement de pile).

| Forme | Exemple |
|---|---|
| **simple** (un appel) | $n! = n \times (n-1)!$, $0! = 1$ |
| **multiple** (plusieurs appels) | $C_n^p = C_{n-1}^{p-1} + C_{n-1}^p$, $C_n^0 = C_n^n = 1$ ; Fibonacci $F(n) = F(n-1) + F(n-2)$ |
| **mutuelle** (deux fonctions s’appellent l’une l’autre) | $\text{pair}(n) = \text{impair}(n-1)$, $\text{impair}(n) = \text{pair}(n-1)$, $\text{pair}(0) = $ vrai |
| **imbriquée** (un appel en argument d’un appel) | la fonction d’Ackermann |

$$
A(m, n) = \begin{cases} n + 1 & \text{si } m = 0 \\ A(m - 1, 1) & \text{si } m > 0, n = 0 \\ A(m - 1, A(m, n - 1)) & \text{sinon} \end{cases}
$$

La fonction d’Ackermann croît plus vite que toute fonction « primitive récursive » (programmable avec des boucles `pour` seulement) : $A(4, 2)$ a 19 729 chiffres.

### L’arbre des appels

Pour une fonction à **appels multiples**, on dessine l’**arbre des appels** : chaque nœud est un appel, ses enfants sont les appels qu’il déclenche.

```mermaid
%% Arbre des appels de F(5) (Fibonacci) : F(3) est calculé 2 fois, F(2) 3 fois
flowchart TB
  F5["F(5)"] --> F4["F(4)"]
  F5 --> F3a["F(3)"]
  F4 --> F3b["F(3)"]
  F4 --> F2a["F(2)"]
  F3a --> F2b["F(2)"]
  F3a --> F1a["F(1)"]
  F3b --> F2c["F(2)"]
  F3b --> F1b["F(1)"]
  F2a --> F1c["F(1)"]
  F2a --> F0a["F(0)"]
  F2b --> F1d["F(1)"]
  F2b --> F0b["F(0)"]
  F2c --> F1e["F(1)"]
  F2c --> F0c["F(0)"]
  classDef ko fill:#fffff8,stroke:#000010
  class F3a,F3b ko
```

On voit le défaut : $F(3)$ est calculé **deux fois**, $F(2)$ **trois fois**. Le nombre d’appels croît comme $F(n)$ lui-même, c’est-à-dire **exponentiellement** (environ $1{,}6^n$). C’est exactement ce que corrige la **programmation dynamique** (chapitre suivant) : mémoriser les résultats déjà calculés.

## Diviser pour régner

**Le principe**, en trois temps :

1. **Diviser** le problème de taille $n$ en $a$ sous-problèmes de taille $n/b$ ;
2. **Régner** : résoudre chaque sous-problème récursivement ;
3. **Combiner** leurs solutions en une solution du problème de départ.

Le coût vérifie une **équation de récurrence** :

$$
T(n) = d(n) + a\,T(n/b) + c(n)
$$

avec $d(n)$ le coût de la division et $c(n)$ celui de la recombinaison.

### Le théorème maître

> [!thm] Théorème maître
> Si $T(n) = a\,T(n/b) + O(n^p)$, on pose $\alpha = \log_b a$. Alors :
> - si $p < \alpha$ : $T(n) = O(n^\alpha)$ (les **feuilles** dominent) ;
> - si $p = \alpha$ : $T(n) = O(n^\alpha \log n)$ (chaque niveau coûte autant) ;
> - si $p > \alpha$ : $T(n) = O(n^p)$ (la **racine** domine).

**D’où vient ce résultat : l’arbre de récursion.** Dessinons tous les appels, niveau par niveau.

```svg L’arbre de récursion de T(n) = a T(n/b) + n^p : au niveau i, aⁱ appels de taille n/bⁱ
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 230" width="620">
<circle cx="200" cy="30" r="16" class="acc"/><text x="200" y="35" text-anchor="middle" class="small">n</text>
<path d="M190,44 L110,86" class="ln"/><path d="M200,46 L200,86" class="ln"/><path d="M210,44 L290,86" class="ln"/>
<circle cx="110" cy="100" r="15" class="box2"/><circle cx="200" cy="100" r="15" class="box2"/><circle cx="290" cy="100" r="15" class="box2"/>
<text x="110" y="104" text-anchor="middle" class="small">n/b</text><text x="200" y="104" text-anchor="middle" class="small">n/b</text><text x="290" y="104" text-anchor="middle" class="small">n/b</text>
<path d="M100,112 L70,150" class="ln"/><path d="M110,115 L110,150" class="ln"/><path d="M120,112 L150,150" class="ln"/>
<path d="M190,112 L170,150" class="ln"/><path d="M210,112 L230,150" class="ln"/><path d="M280,112 L260,150" class="ln"/><path d="M300,112 L330,150" class="ln"/>
<text x="200" y="168" text-anchor="middle" class="small">…  aⁱ nœuds de taille n/bⁱ  …</text>
<text x="200" y="210" text-anchor="middle" class="small">feuilles : a^(log_b n) = n^α nœuds de taille 1</text>
<text x="380" y="35" class="small">niveau 0 : coût n^p</text>
<text x="380" y="104" class="small">niveau 1 : a·(n/b)^p = (a/b^p)·n^p</text>
<text x="380" y="168" class="small">niveau i : (a/b^p)ⁱ·n^p</text>
<text x="380" y="210" class="small">dernier niveau : n^α</text>
</svg>
```

- La profondeur est $\log_b n$ (on divise la taille par $b$ à chaque niveau, jusqu’à 1).
- Au niveau $i$, il y a $a^i$ appels de taille $n/b^i$, chacun coûtant $(n/b^i)^p$ : total $(a/b^p)^i \, n^p$.
- C’est une **suite géométrique** de raison $q = a/b^p$. Or $q > 1 \iff a > b^p \iff \log_b a > p \iff \alpha > p$.
  - si $q < 1$ ($p > \alpha$) : la somme est dominée par le **premier** terme, $n^p$ ;
  - si $q = 1$ ($p = \alpha$) : tous les $\log_b n$ niveaux coûtent $n^p$ : total $n^p \log n$ ;
  - si $q > 1$ ($p < \alpha$) : la somme est dominée par le **dernier** niveau, celui des $a^{\log_b n} = n^{\log_b a} = n^\alpha$ feuilles.

| Algorithme | Récurrence | $\alpha = \log_b a$ | $p$ | Résultat |
|---|---|---|---|---|
| recherche dichotomique | $T(n/2) + O(1)$ | 0 | 0 | $O(\log n)$ |
| tri fusion, tri rapide (cas moyen) | $2T(n/2) + O(n)$ | 1 | 1 | $O(n \log n)$ |
| multiplication de matrices par blocs | $8T(n/2) + O(n^2)$ | 3 | 2 | $O(n^3)$ |
| Strassen | $7T(n/2) + O(n^2)$ | $\log_2 7 \approx 2{,}81$ | 2 | $O(n^{2{,}81})$ |
| Karatsuba (multiplication d’entiers) | $3T(n/2) + O(n)$ | $\log_2 3 \approx 1{,}58$ | 1 | $O(n^{1{,}58})$ |

> [!tip] Méthode d’examen
> 1. Identifier $a$ (nombre d’appels), $b$ (facteur de réduction de la taille), $p$ (coût hors appels en $n^p$).
> 2. Calculer $\alpha = \log_b a$ et comparer à $p$.
> 3. Conclure avec le cas correspondant.

## Tri rapide et tri fusion

Deux classiques de « diviser pour régner », qui placent le travail à des endroits opposés.

**Tri fusion** : la division est **gratuite** (couper le tableau au milieu), tout le travail est dans la **fusion** de deux listes triées (on compare les deux têtes et on prend la plus petite : $\Theta(n)$).

```mermaid
%% Tri fusion de [5, 2, 4, 1] : on coupe, on trie récursivement, on fusionne
flowchart TB
  A["5 2 4 1"] --> B["5 2"]
  A --> C["4 1"]
  B --> B1["5"]
  B --> B2["2"]
  C --> C1["4"]
  C --> C2["1"]
  B1 --> M1["2 5"]
  B2 --> M1
  C1 --> M2["1 4"]
  C2 --> M2
  M1 --> R["1 2 4 5"]
  M2 --> R
  classDef ok fill:#fffff7,stroke:#00000f
  class R ok
```

Toujours $T(n) = 2T(n/2) + \Theta(n) = O(n \log n)$, mais il faut une mémoire auxiliaire $O(n)$ pour fusionner.

**Tri rapide** : le travail est dans la **division** : on choisit un **pivot**, on place à sa gauche les éléments plus petits et à sa droite les plus grands ($\Theta(n)$). Le pivot est alors à sa place définitive, et la recombinaison est gratuite (rien à faire).

```text
TriRapide(t[1..n]) :
    si n ≤ 1 : ne rien faire                       // cas d’arrêt
    sinon :
        choisir un pivot, répartir les éléments autour
        soit p la position finale du pivot
        TriRapide(t[1..p-1]) ; TriRapide(t[p+1..n])
```

- Si le pivot coupe à peu près en deux moitiés : $T(n) = 2T(n/2) + \Theta(n) = O(n \log n)$ (cas moyen).
- Au pire (pivot toujours extrême, par exemple sur un tableau déjà trié avec le premier élément comme pivot) : $T(n) = T(n-1) + \Theta(n) = O(n^2)$. On évite ce cas en choisissant le pivot au hasard.

## L’algorithme de Strassen

On veut multiplier deux matrices $n \times n$. On les découpe en 4 blocs de taille $n/2$ :

$$
\begin{pmatrix} r & s \\ t & u \end{pmatrix} = \begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} e & f \\ g & h \end{pmatrix}
$$

Le produit direct ($r = ae + bg$, $s = af + bh$, $t = ce + dg$, $u = cf + dh$) demande **8** produits de blocs : $T(n) = 8T(n/2) + O(n^2) = O(n^3)$, pas de gain. Strassen trouve une astuce algébrique qui n’en utilise que **7** (au prix de plus d’additions, qui ne coûtent que $O(n^2)$) :

$$
P_1 = a(f - h),\ P_2 = (a + b)h,\ P_3 = (c + d)e,\ P_4 = d(g - e),
$$
$$
P_5 = (a + d)(e + h),\ P_6 = (b - d)(g + h),\ P_7 = (a - c)(e + f)
$$
$$
r = P_5 + P_4 - P_2 + P_6,\ s = P_1 + P_2,\ t = P_3 + P_4,\ u = P_5 + P_1 - P_3 - P_7
$$

**Vérification de $s$** : $P_1 + P_2 = af - ah + ah + bh = af + bh$ ✓.

D’où $T(n) = 7T(n/2) + O(n^2)$ : $\alpha = \log_2 7 \approx 2{,}81 > 2$, donc $T(n) = O(n^{\log_2 7})$. Économiser **un seul** appel récursif sur huit change l’exposant.

> [!exam] À retenir
> - Exponentiation rapide : carrés + multiplications selon les bits, $O(\log n)$.
> - Récursivité : cas d’arrêt + réduction vers des cas plus simples ; arbre des appels (Fibonacci recalcule tout, exponentiel).
> - Théorème maître : comparer $p$ à $\alpha = \log_b a$ (suite géométrique des coûts par niveau).
> - Tri fusion (travail à la fusion) / tri rapide (travail au partage, $O(n^2)$ au pire) : $2T(n/2) + \Theta(n) = O(n \log n)$.
> - Strassen : 7 produits au lieu de 8, $O(n^{\log_2 7})$.
