## Pourquoi ce chapitre ?

C’est le cœur du cours : on y montre qu’il existe des problèmes **qu’aucun programme ne pourra jamais résoudre**, quel que soit l’ordinateur et le temps dont on dispose. Le plus célèbre est le **problème de l’arrêt** : « ce programme finit-il par s’arrêter ? ». Pour y arriver, il faut d’abord distinguer deux niveaux de « résoudre un problème » : **décider** et **reconnaître**.

## Décider et reconnaître

Rappel : un problème de décision est vu comme un **langage** $L$ (l’ensemble des instances dont la réponse est oui). Une machine de Turing qui reçoit un mot $w$ peut, à la fin, se trouver dans trois situations : elle s’arrête dans $q_y$ (« oui »), elle s’arrête dans un autre état (« non »), ou elle **ne s’arrête jamais**.

> [!def] Les classes R et RE
> - $L$ est **décidable** ($L \in$ **R**, on dit aussi récursif) s’il existe une MT qui **s’arrête toujours**, dans $q_y$ si $w \in L$ et dans $q_n$ sinon. C’est un vrai **algorithme** : il répond toujours, et juste.
> - $L$ est **reconnaissable** ($L \in$ **RE**, on dit aussi semi-décidable, récursivement énumérable, acceptable) s’il existe une MT qui **s’arrête dans $q_y$ si et seulement si** $w \in L$. Si $w \notin L$, elle peut s’arrêter dans $q_n$ **ou tourner indéfiniment**.
> - $L$ est **indécidable** s’il n’est pas décidable.

**Image** : un **juge** *décide* : il rend toujours un verdict, coupable ou non coupable. Un **détective** *reconnaît* : s’il y a un coupable, il finira par le trouver ; mais s’il n’y en a pas, il peut chercher toute sa vie. Et en le regardant chercher, on ne sait jamais s’il est sur le point de trouver ou s’il cherchera éternellement.

```svg Les classes de langages emboîtées, avec un exemple dans chacune
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 270" width="600">
<rect x="10" y="10" width="580" height="250" rx="14" class="box"/>
<rect x="30" y="40" width="360" height="200" rx="12" class="box2"/>
<rect x="50" y="80" width="180" height="140" rx="10" class="acc"/>
<text x="580" y="34" text-anchor="end" style="font-weight:bold">tous les langages</text>
<text x="380" y="62" text-anchor="end" style="font-weight:bold">RE (reconnaissables)</text>
<text x="140" y="104" text-anchor="middle" style="font-weight:bold">R (décidables)</text>
<text x="140" y="135" text-anchor="middle" class="small">aⁿb²ⁿ, aⁿbⁿcⁿ</text>
<text x="140" y="155" text-anchor="middle" class="small">nombres premiers</text>
<text x="140" y="175" text-anchor="middle" class="small">tout langage fini</text>
<text x="310" y="135" text-anchor="middle" class="small">problème de l’arrêt</text>
<text x="310" y="155" text-anchor="middle" class="small">complémentaire de L_diag</text>
<text x="310" y="175" text-anchor="middle" class="small">correspondance de Post</text>
<text x="490" y="135" text-anchor="middle" class="small">L_diag</text>
<text x="490" y="155" text-anchor="middle" class="small">non-arrêt</text>
<text x="490" y="175" text-anchor="middle" class="small">(complémentaire de l’arrêt)</text>
</svg>
```

> [!thm] Propriétés de base
> 1. $R \subseteq RE$ : une machine qui décide $L$ le reconnaît aussi. L’inclusion est **stricte** (l’arrêt est dans RE mais pas dans R).
> 2. $L \in R \Rightarrow \overline{L} \in R$ : il suffit d’**échanger** $q_y$ et $q_n$ (ça marche car la machine s’arrête toujours).
> 3. RE est stable par intersection et par union, mais **pas** par complémentaire.
> 4. $L \in R \iff L \in RE$ **et** $\overline{L} \in RE$.

> [!warn] Pourquoi échanger $q_y$ et $q_n$ ne marche pas pour RE
> Si la machine boucle sur certains mots hors de $L$, après l’échange elle boucle encore sur ces mots : elle ne les accepte pas, alors qu’ils sont dans $\overline{L}$. L’échange ne fonctionne que pour une machine qui **s’arrête toujours**.

## L’outil indispensable : la recherche entrelacée

**Le problème.** On a deux machines à lancer sur le même mot, et chacune peut tourner indéfiniment. Si on lance la première « jusqu’au bout », on risque d’attendre pour toujours sans jamais lancer la seconde.

**La solution** (*dovetailing*, « assemblage en queue d’aronde ») : on avance **un pas sur la première, un pas sur la seconde, un pas sur la première**, etc. Si l’une des deux s’arrête au bout de $t$ pas, on s’en aperçoit après au plus $2t$ étapes, **même si l’autre ne s’arrête jamais**.

```svg Recherche entrelacée : on alterne les pas de M₁ et de M₂
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 140" width="560">
<text x="10" y="45" class="small">M₁</text><text x="10" y="95" class="small">M₂</text>
<g>
<rect x="50" y="28" width="40" height="26" class="acc"/><rect x="130" y="28" width="40" height="26" class="acc"/><rect x="210" y="28" width="40" height="26" class="acc"/><rect x="290" y="28" width="40" height="26" class="acc"/><rect x="370" y="28" width="40" height="26" class="acc"/>
<rect x="90" y="78" width="40" height="26" class="box2"/><rect x="170" y="78" width="40" height="26" class="box2"/><rect x="250" y="78" width="40" height="26" class="box2"/><rect x="330" y="78" width="40" height="26" class="ok"/>
</g>
<text x="70" y="46" text-anchor="middle" class="small">1</text><text x="150" y="46" text-anchor="middle" class="small">2</text><text x="230" y="46" text-anchor="middle" class="small">3</text><text x="310" y="46" text-anchor="middle" class="small">4</text><text x="390" y="46" text-anchor="middle" class="small">5</text>
<text x="110" y="96" text-anchor="middle" class="small">1</text><text x="190" y="96" text-anchor="middle" class="small">2</text><text x="270" y="96" text-anchor="middle" class="small">3</text><text x="350" y="96" text-anchor="middle" class="small">q_y !</text>
<text x="425" y="46" class="small">… M₁ boucle peut-être</text>
<text x="380" y="96" class="small t-ok">M₂ accepte : on s’arrête</text>
<text x="50" y="128" class="small">temps →</text>
</svg>
```

On a le droit de **simuler une machine pendant $t$ pas** puis de reprendre la main (on compte les pas sur une bande auxiliaire), même si elle ne s’arrêterait jamais. On n’a **jamais** le droit d’écrire « si $M$ ne s’arrête pas, alors… » : on ne peut pas détecter qu’une machine boucle.

## Les preuves de clôture (annale 2025)

### Intersection : on lance les machines l’une après l’autre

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

### Union : il faut les lancer en parallèle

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

### Décidable = reconnaissable et co-reconnaissable

> [!thm] $L \in R \iff L \in RE$ et $\overline{L} \in RE$
> **(⇒)** Une machine qui décide $L$ le reconnaît ; en échangeant $q_y$ et $q_n$, elle décide (donc reconnaît) $\overline{L}$.
>
> **(⇐)** Soient $M_1$ qui reconnaît $L$ et $M_2$ qui reconnaît $\overline{L}$. On les exécute **en alternance** sur $w$. Or tout mot est soit dans $L$, soit dans $\overline{L}$ : l’une des deux machines accepte forcément en temps fini. Si c’est $M_1$, on s’arrête en $q_y$ ; si c’est $M_2$, en $q_n$. Cette machine s’arrête **toujours** et répond juste : elle décide $L$. ∎

**Image** : deux détectives, l’un cherche une preuve de culpabilité, l’autre une preuve d’innocence. L’un des deux finira forcément par trouver : ensemble, ils forment un juge.

**Autres clôtures** : R est stable par union, intersection, complémentaire, concaténation, étoile. RE est stable par concaténation (on essaie en parallèle toutes les façons de couper $w = uv$ et on lance $M_1(u)$, $M_2(v)$ en entrelacé). RE **n’est pas** stable par complémentaire : sinon, d’après le théorème précédent, tout langage RE serait décidable ; or l’arrêt est RE et pas décidable.

## La diagonale appliquée aux machines : un premier langage non reconnaissable

Les mots sur un alphabet forment un ensemble dénombrable : on peut les numéroter $w_0, w_1, w_2, \dots$ Les machines de Turing aussi : $M_0, M_1, M_2, \dots$ On imagine un tableau infini : à la ligne $i$, colonne $j$, on note si $M_i$ accepte le mot $w_j$.

```svg Le tableau « Mᵢ accepte-t-elle wⱼ ? » et sa diagonale
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 210" width="640">
<text x="130" y="24" text-anchor="middle" class="small">w₀</text><text x="190" y="24" text-anchor="middle" class="small">w₁</text><text x="250" y="24" text-anchor="middle" class="small">w₂</text><text x="310" y="24" text-anchor="middle" class="small">w₃</text>
<text x="70" y="54" class="small">M₀</text><text x="70" y="94" class="small">M₁</text><text x="70" y="134" class="small">M₂</text><text x="70" y="174" class="small">M₃</text>
<rect x="105" y="34" width="50" height="32" class="acc"/><rect x="165" y="74" width="50" height="32" class="acc"/><rect x="225" y="114" width="50" height="32" class="acc"/><rect x="285" y="154" width="50" height="32" class="acc"/>
<text x="130" y="55" text-anchor="middle">oui</text><text x="190" y="55" text-anchor="middle">non</text><text x="250" y="55" text-anchor="middle">oui</text><text x="310" y="55" text-anchor="middle">non</text>
<text x="130" y="95" text-anchor="middle">non</text><text x="190" y="95" text-anchor="middle">non</text><text x="250" y="95" text-anchor="middle">oui</text><text x="310" y="95" text-anchor="middle">oui</text>
<text x="130" y="135" text-anchor="middle">oui</text><text x="190" y="135" text-anchor="middle">oui</text><text x="250" y="135" text-anchor="middle">oui</text><text x="310" y="135" text-anchor="middle">non</text>
<text x="130" y="175" text-anchor="middle">non</text><text x="190" y="175" text-anchor="middle">oui</text><text x="250" y="175" text-anchor="middle">non</text><text x="310" y="175" text-anchor="middle">oui</text>
<text x="360" y="60" class="small">diagonale : M₀ accepte w₀ ? oui</text>
<text x="360" y="80" class="small">M₁ accepte w₁ ? non → w₁ ∈ L_diag</text>
<text x="360" y="100" class="small">M₂ accepte w₂ ? oui</text>
<text x="360" y="120" class="small">M₃ accepte w₃ ? oui</text>
<text x="360" y="150" class="small">L_diag prend le contraire</text>
<text x="360" y="168" class="small">de la diagonale</text>
</svg>
```

On définit le langage qui prend **le contraire de la diagonale** :

$$
L_{diag} = \{w_n \mid M_n \text{ n’accepte pas } w_n\}
$$

> [!thm] $L_{diag}$ n’est pas reconnaissable (cours 1.2)
> Supposons par l’absurde qu’une machine reconnaisse $L_{diag}$. Elle figure dans la liste : c’est $M_k$ pour un certain $k$. Que se passe-t-il pour le mot $w_k$ ?
> - par définition de $L_{diag}$ : $w_k \in L_{diag} \iff M_k$ **n’accepte pas** $w_k$ ;
> - comme $M_k$ reconnaît $L_{diag}$ : $w_k \in L_{diag} \iff M_k$ **accepte** $w_k$.
>
> Les deux phrases se contredisent. Donc aucune machine ne reconnaît $L_{diag}$ : $L_{diag} \notin RE$. ∎

Son complémentaire $\overline{L_{diag}} = \{w_n \mid M_n \text{ accepte } w_n\}$ est **reconnaissable** : sur $w$, on trouve $n$ tel que $w = w_n$ (en énumérant les mots), on construit $M_n$ et on l’exécute sur $w_n$ ; on accepte si elle accepte. Mais il n’est **pas décidable** : sinon son complémentaire $L_{diag}$ serait décidable, donc reconnaissable.

## La machine universelle

Une machine de Turing est décrite par un tableau fini : on peut l’**encoder** par un mot $\langle M \rangle$ sur $\{0, 1\}$ (par exemple le texte du tableau en ASCII ; à un mot mal formé, on associe une machine qui boucle). Une machine est donc **aussi une donnée**.

La **machine universelle** $U$ prend en entrée le code $\langle M \rangle$ d’une machine et une donnée $d$, et **simule** $M$ sur $d$ :

$$
U(\langle M \rangle, d) = M(d)
$$

C’est l’ancêtre de l’ordinateur à programme enregistré : un **interpréteur**, qui exécute n’importe quel programme qu’on lui donne en entrée.

## Le problème de l’arrêt

**La question** : peut-on écrire un programme $S$ qui, à qui on donne n’importe quel programme $M$ et n’importe quelle entrée $w$, répond toujours (en temps fini) « oui, $M$ s’arrête sur $w$ » ou « non, $M$ boucle » ? Ce serait un outil formidable (détecter tous les bugs de boucle infinie). Turing a prouvé que c’est **impossible**.

> [!thm] L’arrêt est indécidable (Turing, 1936)
> Supposons par l’absurde qu’il existe une machine $S$ telle que $S(\langle M \rangle, w)$ s’arrête toujours et répond oui si et seulement si $M$ s’arrête sur $w$.
>
> On construit la machine « contrariante » $D$ qui, sur une entrée $x$ : exécute $S(x, x)$ (« la machine de code $x$ s’arrête-t-elle sur son propre code ? ») ; si $S$ répond oui, $D$ **boucle** ; si $S$ répond non, $D$ **s’arrête**.
>
> Exécutons $D$ sur son propre code $\langle D \rangle$ :
> - si $D$ s’arrête sur $\langle D \rangle$, alors $S(\langle D \rangle, \langle D \rangle)$ répond oui, donc $D$ boucle : contradiction ;
> - si $D$ ne s’arrête pas sur $\langle D \rangle$, alors $S$ répond non, donc $D$ s’arrête : contradiction.
>
> Dans les deux cas c’est impossible : $S$ n’existe pas. ∎

```mermaid
%% La machine contrariante D fait toujours le contraire de ce que S prédit
flowchart LR
  X["entrée x"] --> S{"S(x, x) :<br/>la machine x s’arrête<br/>sur x ?"}
  S -- "oui" --> B["D boucle"]
  S -- "non" --> A["D s’arrête"]
  classDef ko fill:#fffff8,stroke:#000010
  class B ko
```

**Pourquoi c’est une diagonale** : $D$ est construite pour différer de chaque machine $M$ sur l’entrée $\langle M \rangle$, comme la suite de Cantor diffère de chaque suite sur la diagonale.

$L_{arrêt} = \{\langle M \rangle \# w \mid M \text{ s’arrête sur } w\}$ est **reconnaissable** ($U$ simule $M$ sur $w$ et accepte quand elle s’arrête) mais **pas décidable**. Par conséquent, son **complémentaire n’est pas reconnaissable** (sinon l’arrêt serait dans RE ∩ co-RE = R). C’est le point de départ de toutes les preuves d’indécidabilité par **réduction**.

## Les réductions : propager l’indécidabilité

**Le principe** : pour montrer qu’un nouveau problème $Y$ est indécidable, on montre que **si on savait décider $Y$, on saurait décider l’arrêt**. Concrètement, on transforme toute question d’arrêt « $M$ s’arrête-t-elle sur $w$ ? » en une question sur $Y$ qui a la même réponse.

> [!ex] L’arrêt sur bande blanche
> **Problème** : « $M$ s’arrête-t-elle quand on la lance sur une bande vide ? »
>
> **Réduction** : à partir de $(M, w)$, on fabrique la machine $M_w$ qui écrit $w$ sur la bande puis lance $M$. Alors $M_w$ s’arrête sur bande blanche ⟺ $M$ s’arrête sur $w$. Si on savait décider l’arrêt sur bande blanche, on l’appliquerait à $M_w$ et on déciderait l’arrêt. Impossible : l’arrêt sur bande blanche est indécidable.

## Le théorème de Rice

> [!thm] Rice
> Toute propriété **non triviale** du **langage reconnu** par une machine est indécidable. « Non triviale » veut dire : vraie pour certaines machines et fausse pour d’autres. Exemples : « $L(M)$ est vide », « $L(M)$ est fini », « $\varepsilon \in L(M)$ », « $L(M)$ est décidable ».

**Ce que Rice dit en pratique** : on ne peut pas écrire d’analyseur qui détermine automatiquement, pour tout programme, une propriété de **son comportement** (ce qu’il accepte). Attention, cela ne concerne pas les propriétés du **texte** du programme (« a-t-il plus de 10 états ? » est décidable).

**Exemple de réduction** pour « $L(M) \neq \varnothing$ » : à $(M, w)$, on associe la machine $M'$ qui, sur **toute** entrée, efface tout, écrit $w$, exécute $M$, et accepte si $M$ s’arrête. Alors $M'$ accepte tous les mots si $M$ s’arrête sur $w$, et aucun sinon : $L(M') \neq \varnothing \iff M$ s’arrête sur $w$.

> [!exam] À retenir
> - **RE** : s’arrête en $q_y$ **si et seulement si** $w \in L$ (peut boucler sinon) ; **R** : s’arrête **toujours** et répond juste.
> - Intersection **en série**, union **en parallèle** (entrelacement) ; R = RE ∩ co-RE (deux détectives font un juge).
> - $L_{diag}$ : non RE (diagonale). Arrêt : RE mais non décidable (machine contrariante) ; son complémentaire n’est pas RE.
> - Réduction : (M, w) ↦ instance de $Y$ avec la même réponse ; si $Y$ était décidable, l’arrêt le serait.
> - Rice : toute propriété non triviale du **langage reconnu** est indécidable.
> - Jamais « si $M$ boucle alors… ».
