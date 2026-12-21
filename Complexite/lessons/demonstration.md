## Pourquoi ce chapitre ?

En calculabilité, presque toutes les questions d’examen commencent par « Montrer que… ». On ne demande pas un calcul, mais un **raisonnement** qui convainc un lecteur exigeant. Ce chapitre explique, depuis le début, ce qu’est une démonstration, comment trouver par où commencer, et quelles « recettes » utiliser selon la forme de la question. Les autres chapitres s’en servent sans arrêt.

## Une démonstration, c’est un trajet

Une démonstration ressemble à un itinéraire :

- un **point de départ** : ce qu’on te donne (les **hypothèses**) ;
- une **arrivée** : ce qu’on te demande (la **conclusion**) ;
- des **pas autorisés** entre les deux. Chaque phrase doit être justifiée par l’une de ces trois choses : une **définition**, un **résultat du cours** (ou d’une question précédente), ou une **conséquence logique** des phrases déjà écrites.

```mermaid
%% Une démonstration : partir des hypothèses, arriver à la conclusion par des pas justifiés
flowchart LR
  H["Hypothèses<br/>(ce qu’on a)"] --> P1["pas 1<br/>par définition"]
  P1 --> P2["pas 2<br/>d’après le cours"]
  P2 --> P3["pas 3<br/>donc…"]
  P3 --> C["Conclusion<br/>(ce qu’on veut)"]
  classDef acc fill:#fffff6,stroke:#00000e
  class H,C acc
```

> [!tip] Pourquoi on bloque
> On bloque presque toujours parce qu’on n’a pas écrit **noir sur blanc ce que veut dire la conclusion**. « Montrer que $L$ est décidable » ne dit pas quoi faire tant qu’on n’a pas remplacé « décidable » par sa définition : « il existe une machine de Turing qui s’arrête sur tout mot, en acceptant exactement les mots de $L$ ». Là, on sait quoi faire : **construire** cette machine.

## Un peu de logique, depuis zéro

Les énoncés mathématiques sont construits avec quelques mots-outils. Savoir les lire, c’est savoir quoi démontrer.

### « Pour tout » et « il existe »

- **« pour tout $x$, $P(x)$ »** (noté $\forall x,\ P(x)$) : la propriété $P$ est vraie pour **chaque** $x$, sans exception. Pour la démontrer, on ne peut pas tester tous les $x$ un par un (il y en a souvent une infinité) : on prend un $x$ **quelconque**, sur lequel on ne suppose rien d’autre que ce que dit l’énoncé, et on montre $P(x)$. Comme on n’a rien utilisé de particulier sur ce $x$, le raisonnement vaut pour tous.
- **« il existe $x$ tel que $P(x)$ »** (noté $\exists x,\ P(x)$) : au moins un $x$ convient. Pour le démontrer, le plus simple est d’en **donner un** (on dit qu’on l’**exhibe**) et de vérifier qu’il marche.

> [!ex] Lire un énoncé
> « $A$ est dénombrable » veut dire « **il existe** une fonction injective $f : A \to \mathbb N$ ». Pour le prouver, on doit donc **construire** une telle fonction, puis **vérifier** qu’elle est injective, c’est-à-dire : **pour tous** $a, b \in A$, si $f(a) = f(b)$ alors $a = b$.

### Nier un énoncé

Pour raisonner par l’absurde ou trouver un contre-exemple, il faut savoir écrire le **contraire** d’un énoncé. Les règles :

| Énoncé | Sa négation |
|---|---|
| pour tout $x$, $P(x)$ | il existe $x$ tel que **non** $P(x)$ (un contre-exemple) |
| il existe $x$ tel que $P(x)$ | pour tout $x$, **non** $P(x)$ |
| $P$ et $Q$ | non $P$ **ou** non $Q$ |
| $P$ ou $Q$ | non $P$ **et** non $Q$ |
| si $P$ alors $Q$ | $P$ **et** non $Q$ |

> [!ex] Exemple
> « Toute machine s’arrête sur le mot vide » est faux dès qu’on trouve **une** machine qui ne s’arrête pas sur le mot vide. Un seul contre-exemple suffit à détruire un « pour tout ».

### L’implication et l’équivalence

- **« si $P$ alors $Q$ »** ($P \Rightarrow Q$) : chaque fois que $P$ est vrai, $Q$ l’est aussi. On le démontre en **supposant** $P$ et en déduisant $Q$.
- **« $P$ si et seulement si $Q$ »** ($P \iff Q$) : $P \Rightarrow Q$ **et** $Q \Rightarrow P$. Il y a **deux** démonstrations à faire.
- La **contraposée** de $P \Rightarrow Q$ est « non $Q \Rightarrow$ non $P$ ». Elle est **équivalente** (c’est la même affirmation dite autrement) : parfois plus facile à démontrer.

> [!warn] La réciproque n’est pas la contraposée
> La **réciproque** de $P \Rightarrow Q$ est $Q \Rightarrow P$ : ce n’est **pas** la même chose. « S’il pleut, le sol est mouillé » est vrai ; « si le sol est mouillé, il pleut » est faux (on a pu arroser).

## La méthode en 5 étapes

1. **« On a : »** écrire les hypothèses, **traduites avec les définitions**. « $L$ est reconnaissable » devient « il existe une MT qui s’arrête dans l’état d’acceptation si et seulement si $w \in L$ ». « $A$ est dénombrable » devient « il existe une injection $f : A \to \mathbb{N}$ ».
2. **« On veut : »** écrire la conclusion, dépliée elle aussi. « $L_1 \cup L_2$ est reconnaissable » devient « je dois **construire** une machine $M$ et prouver : $M$ accepte $w$ $\iff$ $w \in L_1 \cup L_2$ ».
3. Regarder la **forme logique** de « on veut » (il existe ? pour tout ? n’est pas ? équivalence ?) et **choisir la technique** (tableau ci-dessous).
4. **Rédiger** : une idée par phrase, reliées par des connecteurs (*donc*, *or*, *par définition de*, *d’après la question précédente*).
5. **Conclure en citant la définition** : « … donc $M$ reconnaît $L_1 \cup L_2$ : par définition, $L_1 \cup L_2$ est reconnaissable. » Le correcteur cherche cette phrase.

> [!tip] Au brouillon : deux colonnes ON A | ON VEUT
> « il existe » dans ON VEUT → **construire** quelque chose. « pour tout » → prendre un élément **quelconque**. « n’existe pas », « n’est pas » → penser d’abord à l’**absurde**.

## Quelle technique choisir ?

```mermaid
%% Choisir sa technique d’après la forme de « on veut »
flowchart LR
  E["« il existe », « est décidable / RE »,<br/>« est calculable »"] --> E1["construire l’objet, puis vérifier"]
  T["« pour tout x »"] --> T1["soit x quelconque…"]
  N["« n’est pas », « il n’existe aucun »"] --> N1["par l’absurde<br/>(diagonale, arrêt, réduction)"]
  EQ["« P ⇔ Q »"] --> EQ1["deux sens séparés"]
  EG["« A = B » (ensembles)"] --> EG1["double inclusion"]
  M["« la machine calcule… »"] --> M1["invariant + variant"]
  classDef acc fill:#fffff6,stroke:#00000e
  class E1,T1,N1,EQ1,EG1,M1 acc
```

| La question ressemble à… | Technique |
|---|---|
| « montrer que X existe », « $L$ est décidable / RE », « $f$ est calculable », « $X \in$ NP » | **construction** : exhiber l’objet (machine, algorithme, injection, témoin) puis **vérifier** ses propriétés |
| « pour tout $x$, $P(x)$ » | **élément quelconque** : « Soit $x$ quelconque », sans rien supposer de plus |
| « n’est pas dénombrable », « n’est pas RE », « n’est pas calculable », « il n’existe aucun… » | **par l’absurde**, souvent avec la diagonale ou le problème de l’arrêt |
| « $P \iff Q$ » | **deux sens séparés**, avec un titre pour chacun |
| « $A = B$ » (ensembles, langages) | **double inclusion** ; « $A \neq B$ » : **un seul mot** dans l’un et pas dans l’autre |
| propriété d’une machine après $k$ tours | **récurrence** ou **invariant de boucle** |
| « la propriété est fausse en général » | **contre-exemple** précis, calculé entièrement |
| « $Y$ est indécidable / non calculable » | **réduction** : si $Y$ était décidable, l’arrêt le serait |
| « $Y$ est NP-complet » | $Y \in$ NP (témoin) + un NP-complet connu se réduit à $Y$ |
| « En déduire… » | utiliser la question précédente : « D’après la question $k$… » |

## Les techniques, une par une, sur des exemples

### 1. La construction : $\mathbb{Z}$ est dénombrable

**On veut** : il existe une bijection (ou au moins une surjection) de $\mathbb N$ sur $\mathbb Z$, autrement dit une façon de **numéroter** tous les entiers relatifs $0, \pm1, \pm2, \dots$ avec $0, 1, 2, \dots$

**L’idée** : on ne peut pas numéroter « d’abord tous les positifs, puis les négatifs » (on n’arriverait jamais aux négatifs). On **alterne** : $0, 1, -1, 2, -2, 3, -3, \dots$

**La construction** : $f(n) = -\dfrac{n}{2}$ si $n$ est pair, $f(n) = \dfrac{n+1}{2}$ si $n$ est impair.

| $n$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| $f(n)$ | 0 | 1 | −1 | 2 | −2 | 3 | −3 |

**La vérification** (la partie qu’on oublie) : les pairs $0, 2, 4, \dots$ sont envoyés sur $0, -1, -2, \dots$ (chaque entier négatif ou nul exactement une fois) ; les impairs $1, 3, 5, \dots$ sur $1, 2, 3, \dots$ (chaque entier positif exactement une fois). Ces deux images sont disjointes et recouvrent $\mathbb{Z}$. Donc $f$ est une bijection : $\mathbb{Z}$ est dénombrable. ∎

> [!warn] Construire ne suffit pas
> Donner la formule de $f$ sans **vérifier** qu’elle est bijective, c’est la moitié de la réponse. Une construction se termine toujours par « vérifions que… ».

### 2. Le raisonnement par l’absurde : $\mathbb{R} \setminus \mathbb{Q}$ n’est pas dénombrable

**Le principe** : on veut montrer qu’une affirmation $A$ est vraie. On **suppose le contraire** (non $A$) et on en tire des conséquences jusqu’à tomber sur quelque chose de **faux** (une contradiction). Comme un raisonnement correct ne peut pas mener au faux à partir du vrai, c’est que la supposition « non $A$ » était fausse : donc $A$ est vraie.

> [!def] Squelette d’un raisonnement par l’absurde
> Supposons par l’absurde que [la négation de ce qu’on veut]. Alors [conséquences]. Or [fait connu contraire]. Contradiction : donc [ce qu’on voulait]. ∎

**Exemple.** Supposons $\mathbb{R} \setminus \mathbb{Q}$ (les irrationnels) dénombrable. Comme $\mathbb{R} = \mathbb{Q} \cup (\mathbb{R} \setminus \mathbb{Q})$ et que $\mathbb{Q}$ est dénombrable (cours), $\mathbb{R}$ serait la réunion de deux ensembles dénombrables, donc dénombrable (cours). Or $\mathbb{R}$ n’est pas dénombrable (Cantor). Contradiction : $\mathbb{R} \setminus \mathbb{Q}$ n’est pas dénombrable. ∎

**Pourquoi l’absurde est naturel ici** : « n’est pas dénombrable » veut dire « il **n’existe aucune** injection vers $\mathbb N$ ». On ne peut pas tester toutes les fonctions possibles. En supposant qu’il en existe une, on obtient au contraire un objet concret avec lequel travailler.

### 3. Les deux sens d’une équivalence

Pour montrer $P \iff Q$ :

- **(⇒)** Supposons $P$. […] Donc $Q$.
- **(⇐)** Supposons $Q$. […] Donc $P$.

> [!warn] Piège
> Dans le sens (⇐), on n’a **plus le droit** d’utiliser $P$ : c’est ce qu’on cherche. Erreur classique : démontrer deux fois le même sens. Relis la première ligne de chaque sens : l’hypothèse doit changer.

### 4. La double inclusion : montrer que deux ensembles sont égaux

Deux ensembles $A$ et $B$ sont égaux quand chacun est contenu dans l’autre : $A \subseteq B$ **et** $B \subseteq A$. Pour montrer $A \subseteq B$, on prend un élément quelconque de $A$ et on montre qu’il est dans $B$.

> [!ex] Exemple sur des langages
> Montrer que $\{a\}^* \cdot \{a\}^* = \{a\}^*$.
> - ($\subseteq$) Soit $w \in \{a\}^* \cdot \{a\}^*$ : $w = a^i a^j = a^{i+j}$, donc $w \in \{a\}^*$.
> - ($\supseteq$) Soit $w = a^n \in \{a\}^*$ : $w = a^n \cdot \varepsilon$ avec $a^n \in \{a\}^*$ et $\varepsilon = a^0 \in \{a\}^*$, donc $w \in \{a\}^* \cdot \{a\}^*$. ∎
>
> Pour montrer que deux ensembles sont **différents**, un seul élément suffit : il est dans l’un et pas dans l’autre.

### 5. Récurrence et invariant de boucle : prouver qu’une machine calcule bien

**La récurrence** sert à prouver une propriété $P(n)$ pour tous les entiers $n \ge 0$ :

1. **Initialisation** : on prouve $P(0)$.
2. **Hérédité** : on prend un $n$ quelconque, on **suppose** $P(n)$ vrai, et on prouve $P(n+1)$.

**Pourquoi ça marche** : $P(0)$ est vrai ; l’hérédité appliquée à $n = 0$ donne $P(1)$ ; appliquée à $n = 1$, elle donne $P(2)$ ; etc. On peut atteindre n’importe quel entier, comme on monte un escalier marche après marche.

**L’invariant de boucle** est une récurrence appliquée aux tours d’une boucle. C’est **la** technique pour prouver qu’une machine (à registres, de Turing) calcule ce qu’on veut.

> [!def] Squelette : invariant de boucle
> - **Invariant** : « au début du $k$-ième passage dans [le sommet de la boucle], on a $I_k$ » (une formule reliant les registres) ;
> - **Initialisation** : $I_0$ est vraie avec les valeurs de départ ;
> - **Hérédité** : si $I_k$ est vraie et que la machine refait un tour, $I_{k+1}$ est vraie ;
> - **Sortie** : quand la boucle s’arrête, l’invariant + la condition de sortie donnent le résultat ;
> - **Terminaison** : une quantité **entière positive** qui **diminue strictement** à chaque tour (le **variant**) : elle ne peut pas diminuer indéfiniment, donc la boucle s’arrête.

> [!ex] Exemple complet : la machine qui double
> La boucle « tant que $R_1 > 0$ : $R_1 \leftarrow R_1 - 1$ ; $R_2 \leftarrow R_2 + 2$ », avec $R_1 = n$ et $R_2 = 0$ au départ.
> - **Invariant** : $2R_1 + R_2 = 2n$.
> - **Initialisation** : $2n + 0 = 2n$ ✓.
> - **Hérédité** : un tour transforme $(R_1, R_2)$ en $(R_1 - 1, R_2 + 2)$, et $2(R_1 - 1) + (R_2 + 2) = 2R_1 + R_2 = 2n$ ✓.
> - **Sortie** : la boucle s’arrête quand $R_1 = 0$ ; l’invariant donne alors $R_2 = 2n$ ✓.
> - **Terminaison** : $R_1$ est un entier positif qui diminue de 1 à chaque tour.

Image à retenir : l’invariant, c’est « argent en poche + argent dépensé = budget de départ » ; le variant, c’est l’argent en poche, un entier positif qui ne peut pas diminuer indéfiniment.

### 6. La diagonale de Cantor

**L’idée** : on suppose avoir une **liste complète** de tous les objets d’un certain type ; on fabrique un objet qui **diffère du $n$-ième objet en sa $n$-ième position**. Il ne peut être nulle part dans la liste (il diffère de chacun), ce qui contredit « la liste est complète ».

```svg La diagonale : on change le n-ième chiffre de la n-ième suite
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 210" width="470">
<text x="20" y="40" class="small">suite 0</text><text x="20" y="72" class="small">suite 1</text><text x="20" y="104" class="small">suite 2</text><text x="20" y="136" class="small">suite 3</text>
<g class="mono">
<rect x="90" y="22" width="34" height="28" class="acc"/><rect x="124" y="22" width="34" height="28" class="box"/><rect x="158" y="22" width="34" height="28" class="box"/><rect x="192" y="22" width="34" height="28" class="box"/>
<rect x="90" y="54" width="34" height="28" class="box"/><rect x="124" y="54" width="34" height="28" class="acc"/><rect x="158" y="54" width="34" height="28" class="box"/><rect x="192" y="54" width="34" height="28" class="box"/>
<rect x="90" y="86" width="34" height="28" class="box"/><rect x="124" y="86" width="34" height="28" class="box"/><rect x="158" y="86" width="34" height="28" class="acc"/><rect x="192" y="86" width="34" height="28" class="box"/>
<rect x="90" y="118" width="34" height="28" class="box"/><rect x="124" y="118" width="34" height="28" class="box"/><rect x="158" y="118" width="34" height="28" class="box"/><rect x="192" y="118" width="34" height="28" class="acc"/>
</g>
<text x="107" y="41" text-anchor="middle" class="mono">0</text><text x="141" y="41" text-anchor="middle" class="mono">1</text><text x="175" y="41" text-anchor="middle" class="mono">1</text><text x="209" y="41" text-anchor="middle" class="mono">0</text>
<text x="107" y="73" text-anchor="middle" class="mono">1</text><text x="141" y="73" text-anchor="middle" class="mono">1</text><text x="175" y="73" text-anchor="middle" class="mono">0</text><text x="209" y="73" text-anchor="middle" class="mono">0</text>
<text x="107" y="105" text-anchor="middle" class="mono">0</text><text x="141" y="105" text-anchor="middle" class="mono">0</text><text x="175" y="105" text-anchor="middle" class="mono">0</text><text x="209" y="105" text-anchor="middle" class="mono">1</text>
<text x="107" y="137" text-anchor="middle" class="mono">1</text><text x="141" y="137" text-anchor="middle" class="mono">0</text><text x="175" y="137" text-anchor="middle" class="mono">1</text><text x="209" y="137" text-anchor="middle" class="mono">1</text>
<text x="240" y="137" class="small">…</text><text x="150" y="168" class="small">⋮</text>
<text x="20" y="196" class="small t-acc">nouvelle suite</text>
<text x="107" y="196" text-anchor="middle" class="mono t-acc">1</text><text x="141" y="196" text-anchor="middle" class="mono t-acc">0</text><text x="175" y="196" text-anchor="middle" class="mono t-acc">1</text><text x="209" y="196" text-anchor="middle" class="mono t-acc">0</text>
<text x="270" y="60" class="small">on lit la diagonale 0, 1, 0, 1, …</text>
<text x="270" y="80" class="small">et on inverse chaque chiffre :</text>
<text x="270" y="100" class="small">1, 0, 1, 0, …</text>
<text x="270" y="130" class="small">la nouvelle suite diffère de la suite n</text>
<text x="270" y="150" class="small">au moins en position n : elle n’est</text>
<text x="270" y="170" class="small">pas dans la liste.</text>
</svg>
```

La même idée prouve que $\mathcal{P}(\mathbb{N})$ et $\mathbb{R}$ ne sont pas dénombrables, que le langage diagonal $L_{diag}$ n’est pas reconnaissable, et que le problème de l’arrêt est indécidable.

### 7. La réduction (indécidable, non calculable)

**L’idée** : pour montrer qu’un problème $Y$ est **impossible** à résoudre par une machine, on montre que **si** on savait résoudre $Y$, **alors** on saurait résoudre un problème qu’on sait déjà impossible (le problème de l’arrêt). C’est un raisonnement par l’absurde.

> [!def] Squelette : réduction au problème de l’arrêt
> Supposons par l’absurde que $Y$ soit décidable, par une machine $M_Y$. On construit l’algorithme qui, sur une machine $M$ et un mot $w$, [fabrique une entrée de $Y$ et appelle $M_Y$]. Il s’arrête toujours et répond oui si et seulement si $M$ s’arrête sur $w$ : il décide l’arrêt, qui est indécidable. Contradiction. ∎

```mermaid
%% Réduction : une boîte qui résoudrait Y permettrait de résoudre l’arrêt
flowchart LR
  I["(M, w)"] --> T["transformation<br/>calculable"]
  T --> Y["boîte supposée<br/>pour Y"]
  Y --> R["oui ⇔ M s’arrête sur w"]
  classDef ko fill:#fffff8,stroke:#000010
  class Y ko
```

> [!warn] Le sens de la réduction
> On réduit **le problème connu impossible** (l’arrêt) **vers** le nouveau problème $Y$. Le faire dans l’autre sens ne prouve rien : montrer que $Y$ se ramène à l’arrêt dit seulement que $Y$ n’est « pas plus dur » que l’arrêt.

## Le vocabulaire qui rapporte des points

| Phrase | Usage |
|---|---|
| « Soit $x \in A$ quelconque. » | démontrer un « pour tout » |
| « Par définition de … » | remplacer un mot (dénombrable, RE, clique) par sa définition |
| « D’après la question $k$ / la proposition du cours… » | citer un résultat acquis |
| « Supposons par l’absurde que … » / « Contradiction. » | ouvrir et fermer l’absurde |
| « Réciproquement, … » | attaquer le sens (⇐) |
| « Il suffit de montrer que … » | ramener à une question plus simple |
| « … ce qui conclut. » ∎ | fin, après la phrase qui cite la définition |

> [!warn] Les pièges classiques
> - **Vérifier sur un exemple** ne démontre pas un « pour tout » (mais un exemple suffit pour « il existe » ou pour un contre-exemple).
> - Utiliser ce qu’on veut démontrer (raisonnement **circulaire**), surtout dans le sens (⇐).
> - Oublier la **terminaison** : « $L$ est décidable » exige que la machine s’arrête **toujours**.
> - Écrire « exécuter $M$ ; si elle ne s’arrête pas, alors… » : **interdit**, on ne peut jamais détecter qu’une machine boucle (c’est le problème de l’arrêt).
> - Confondre injection et surjection dans le **sens des flèches**.
> - **Réduire dans le mauvais sens** (indécidabilité, NP-complétude).

> [!exam] À retenir
> - ON A / ON VEUT avec les définitions **dépliées** ; conclure en **citant la définition**.
> - « il existe » → construire **et vérifier** ; « pour tout » → élément quelconque ; « n’est pas » → absurde ; « ⇔ » → deux sens ; « = » → double inclusion.
> - Négation : « pour tout » devient « il existe », et inversement ; « si $P$ alors $Q$ » se nie en « $P$ et non $Q$ ».
> - Machines : **invariant** (ce qui ne change pas) + **variant** (entier positif qui diminue).
> - Diagonale : différer du $n$-ième objet en position $n$. Réduction : de l’arrêt **vers** le nouveau problème.
