## Pourquoi les arbres de décision ?

Un médecin qui pose un diagnostic procède par **questions successives** : « fièvre ? » → oui → « toux ? » → … Un arbre de décision fait exactement ça, et c’est son grand atout : contrairement à un réseau de neurones, on peut **lire et expliquer** sa décision. Toute la difficulté est de savoir **quelle question poser en premier** : celle qui trie le mieux les exemples. Pour mesurer « trier », on emprunte à la théorie de l’information la notion d’**entropie** (le désordre d’un groupe).

## Définitions

Un **arbre** est un graphe non orienté, acyclique et connexe : un nœud **racine**, des nœuds **internes** (qui ont des enfants) et des **feuilles**. Dans un **arbre de décision**, chaque individu est décrit par des variables ; les **tests** ont lieu dans les nœuds internes, les **décisions** (classes) dans les feuilles. Classer un individu = **descendre** de la racine à une feuille.

- Variable **catégorielle** : une branche par valeur (classification).
- Variable **numérique** : tests par intervalles (régression).

Essayer tous les arbres possibles est impossible (explosion combinatoire) : on construit l’arbre de façon **gloutonne**, de haut en bas (*top-down induction*), par partitions récursives.

## Entropie et gain d’information

Pour un nœud $S$ dont les éléments se répartissent en classes $C_1, \dots, C_m$ avec $p_i = |C_i| / |S|$ :

$$
H(S) = -\sum_{i=1}^m p_i \log_2 p_i
$$

**Pourquoi cette formule ?** $-\log_2 p_i$ mesure la **surprise** de tomber sur la classe $C_i$ : une classe très fréquente ($p_i$ proche de 1) ne surprend pas ($-\log_2 1 = 0$), une classe rare surprend beaucoup. L’entropie est la **surprise moyenne** : elle compte, en bits, le nombre de questions oui/non qu’il faut en moyenne pour deviner la classe d’un élément tiré au hasard.

```svg Entropie d’un groupe à deux classes en fonction de la proportion p de la première : nulle quand le groupe est pur, égale à 1 bit quand il est moitié-moitié
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 470 215" width="470"><path d="M50,190 L400,190" class="ln"/><path d="M50,190 L50,30" class="ln"/><path d="M50.0,190.0 L51.7,183.2 L53.4,177.9 L55.1,173.1 L56.8,168.8 L58.5,164.7 L60.2,160.8 L61.9,157.2 L63.6,153.7 L65.3,150.3 L67.0,147.0 L68.7,143.9 L70.4,140.9 L72.1,138.0 L73.8,135.1 L75.5,132.4 L77.2,129.7 L78.9,127.1 L80.6,124.5 L82.3,122.1 L84.0,119.7 L85.7,117.3 L87.4,115.0 L89.1,112.8 L90.8,110.6 L92.5,108.5 L94.2,106.4 L95.9,104.4 L97.6,102.4 L99.3,100.4 L101.0,98.5 L102.7,96.7 L104.4,94.9 L106.1,93.1 L107.8,91.3 L109.5,89.6 L111.2,88.0 L112.9,86.4 L114.6,84.8 L116.3,83.2 L118.0,81.7 L119.7,80.2 L121.4,78.8 L123.1,77.4 L124.8,76.0 L126.5,74.6 L128.2,73.3 L129.9,72.0 L131.6,70.7 L133.3,69.5 L135.0,68.3 L136.7,67.1 L138.4,66.0 L140.1,64.9 L141.8,63.8 L143.5,62.7 L145.2,61.7 L146.9,60.7 L148.6,59.7 L150.3,58.7 L152.0,57.8 L153.7,56.9 L155.4,56.0 L157.1,55.2 L158.8,54.3 L160.5,53.5 L162.2,52.8 L163.9,52.0 L165.6,51.3 L167.3,50.6 L169.0,49.9 L170.7,49.2 L172.4,48.6 L174.1,48.0 L175.8,47.4 L177.5,46.8 L179.2,46.3 L180.9,45.8 L182.6,45.3 L184.3,44.8 L186.0,44.4 L187.7,43.9 L189.4,43.5 L191.1,43.1 L192.8,42.8 L194.5,42.4 L196.2,42.1 L197.9,41.8 L199.6,41.6 L201.3,41.3 L203.0,41.1 L204.7,40.9 L206.4,40.7 L208.1,40.5 L209.8,40.4 L211.5,40.3 L213.2,40.2 L214.9,40.1 L216.6,40.0 L218.3,40.0 L220.0,40.0 L221.7,40.0 L223.4,40.0 L225.1,40.1 L226.8,40.2 L228.5,40.3 L230.2,40.4 L231.9,40.5 L233.6,40.7 L235.3,40.9 L237.0,41.1 L238.7,41.3 L240.4,41.6 L242.1,41.8 L243.8,42.1 L245.5,42.4 L247.2,42.8 L248.9,43.1 L250.6,43.5 L252.3,43.9 L254.0,44.4 L255.7,44.8 L257.4,45.3 L259.1,45.8 L260.8,46.3 L262.5,46.8 L264.2,47.4 L265.9,48.0 L267.6,48.6 L269.3,49.2 L271.0,49.9 L272.7,50.6 L274.4,51.3 L276.1,52.0 L277.8,52.8 L279.5,53.5 L281.2,54.3 L282.9,55.2 L284.6,56.0 L286.3,56.9 L288.0,57.8 L289.7,58.7 L291.4,59.7 L293.1,60.7 L294.8,61.7 L296.5,62.7 L298.2,63.8 L299.9,64.9 L301.6,66.0 L303.3,67.1 L305.0,68.3 L306.7,69.5 L308.4,70.7 L310.1,72.0 L311.8,73.3 L313.5,74.6 L315.2,76.0 L316.9,77.4 L318.6,78.8 L320.3,80.2 L322.0,81.7 L323.7,83.2 L325.4,84.8 L327.1,86.4 L328.8,88.0 L330.5,89.6 L332.2,91.3 L333.9,93.1 L335.6,94.9 L337.3,96.7 L339.0,98.5 L340.7,100.4 L342.4,102.4 L344.1,104.4 L345.8,106.4 L347.5,108.5 L349.2,110.6 L350.9,112.8 L352.6,115.0 L354.3,117.3 L356.0,119.7 L357.7,122.1 L359.4,124.5 L361.1,127.1 L362.8,129.7 L364.5,132.4 L366.2,135.1 L367.9,138.0 L369.6,140.9 L371.3,143.9 L373.0,147.0 L374.7,150.3 L376.4,153.7 L378.1,157.2 L379.8,160.8 L381.5,164.7 L383.2,168.8 L384.9,173.1 L386.6,177.9 L388.3,183.2 L390.0,190.0" class="ln-acc"/><text x="50" y="206" text-anchor="middle" class="small">0</text><text x="220.0" y="206" text-anchor="middle" class="small">0,5</text><text x="390" y="206" text-anchor="middle" class="small">1</text><text x="42" y="44" text-anchor="end" class="small">1</text><text x="42" y="194" text-anchor="end" class="small">0</text><circle cx="262.5" cy="46.8" r="5" class="ko"/><text x="270.5" y="62.8" class="small t-ko">racine du TD : p = 10/16, H ≈ 0,954</text><text x="220.0" y="32" text-anchor="middle" class="small">50 / 50 : désordre maximal</text><text x="56.8" y="182" class="small t-ok">pur</text><text x="366.2" y="182" class="small t-ok">pur</text><text x="404" y="194" class="small">p</text><text x="54" y="26" class="small">H (bits)</text></svg>
```

$H(S) = 0$ si $S$ est **homogène** (une seule classe) ; $H(S)$ est **maximale** ($\log_2 m$) si les classes sont équilibrées.

Si l’attribut $a$ partage $S$ en $S_1, \dots, S_k$ (une partie par valeur) :

$$
GI(S; a) = H(S) - \sum_{j=1}^k \frac{|S_j|}{|S|}\,H(S_j)
$$

En mots : le **désordre avant** la question, moins le **désordre moyen après** (chaque sous-groupe pesant selon sa taille). Plus le gain est grand, plus la question a « rangé » les exemples.

## ID3 (*Iterative Dichotomiser 3*)

1. Placer tous les exemples dans la racine.
2. Pour le nœud courant, calculer le gain de chaque attribut **pas encore utilisé** sur ce chemin ; tester l’attribut de **gain maximal** ; créer un enfant par valeur.
3. Recommencer sur chaque enfant.
4. Arrêt : nœud homogène ($H = 0$) → feuille ; plus d’attribut → feuille de la **classe majoritaire**.

## Le TD : admis ou non admis

> [!enonce] Énoncé — Arbres de décision
> Des étudiants de première année sont décrits par 3 attributs (Doublant, Série du bac, Mention) et répartis en deux classes, Admis et Non admis.
>
> | Doublant | Série | Mention | Classe |
> |---|---|---|---|
> | Non | Maths | ABien | Admis |
> | Non | Techniques | ABien | Admis |
> | Oui | Sciences | ABien | Non admis |
> | Oui | Sciences | Bien | Admis |
> | Non | Maths | Bien | Admis |
> | Non | Techniques | Bien | Admis |
> | Oui | Sciences | Passable | Non admis |
> | Oui | Maths | Passable | Non admis |
> | Oui | Techniques | Passable | Non admis |
> | Oui | Maths | TBien | Admis |
> | Oui | Techniques | TBien | Admis |
> | Oui | Sciences | TBien | Admis |
> | Oui | Maths | Bien | Admis |
> | Non | Sciences | ABien | Non admis |
> | Non | Maths | TBien | Admis |
> | Non | Maths | Passable | Non admis |
>
> Données de test et de validation : (Oui, Maths, Bien) Admis ; (Non, Sciences, ABien) Non admis ; (Non, Maths, TBien) Admis ; (Non, Maths, Passable) Non admis.
>
> 1. Construire l’arbre de décision avec ID3 à partir des données d’apprentissage, en montrant toutes les étapes de calcul ; dessiner l’arbre final.
> 2. Quelles sont les performances de l’arbre sur les données de test ?
> 3. Construire un arbre élagué avec la méthode CART, en montrant toutes les étapes de calcul.

16 étudiants décrits par *Doublant* (oui/non), *Série* (Maths, Sciences, Techniques) et *Mention* (Passable, ABien, Bien, TBien) ; 10 admis, 6 non admis.

**Étape 1 : entropie de la racine.** Sur 16 étudiants, 10 admis et 6 non admis, donc $p_1 = 10/16 = 0{,}625$ et $p_2 = 6/16 = 0{,}375$ :

$$
H(S) = -0{,}625 \log_2 0{,}625 - 0{,}375 \log_2 0{,}375 = 0{,}625 \times 0{,}678 + 0{,}375 \times 1{,}415 \approx 0{,}954
$$

**Étape 2 : gain de chaque attribut.** Pour chaque attribut, on découpe les 16 étudiants selon sa valeur, on calcule l’entropie de chaque sous-groupe, on fait la moyenne pondérée par la taille, et on la soustrait à 0,954.

*Doublant* : « Non » contient 7 étudiants (5 admis, 2 non), d’entropie $H(5/7) \approx 0{,}863$ ; « Oui » en contient 9 (5 et 4), d’entropie $\approx 0{,}991$. Moyenne pondérée : $\frac{7}{16} \times 0{,}863 + \frac{9}{16} \times 0{,}991 \approx 0{,}935$. Gain : $0{,}954 - 0{,}935 = 0{,}019$ (la question ne trie presque rien).

*Série* : Maths 7 étudiants (5/2, $H \approx 0{,}863$), Techniques 4 (3/1, $H \approx 0{,}811$), Sciences 5 (2/3, $H \approx 0{,}971$). Moyenne : $\frac{7}{16} \times 0{,}863 + \frac{4}{16} \times 0{,}811 + \frac{5}{16} \times 0{,}971 \approx 0{,}883$. Gain $\approx 0{,}071$.

*Mention* : Passable 4 (0/4, pur : $H = 0$), ABien 4 (2/2, $H = 1$), Bien 4 (4/0, $H = 0$), TBien 4 (4/0, $H = 0$). Moyenne : $\frac{4}{16} \times 1 = 0{,}25$. Gain $0{,}954 - 0{,}25 = 0{,}704$.

| Attribut | Répartition (admis / non admis) | Gain |
|---|---|---|
| Doublant | Non 5/2, Oui 5/4 | 0,019 |
| Série | Maths 5/2, Techniques 3/1, Sciences 2/3 | 0,071 |
| **Mention** | Passable 0/4, ABien 2/2, Bien 4/0, TBien 4/0 | **0,704** |

**Étape 3 : on choisit l’attribut de plus grand gain, Mention.** Trois branches sont **pures** et deviennent directement des feuilles : Passable → **Non admis**, Bien → **Admis**, TBien → **Admis**. Seule la branche **ABien** (2 admis, 2 non admis, $H = 1$) est mélangée : on recommence le même travail sur ses 4 étudiants, avec les attributs pas encore utilisés (Doublant et Série).

Les 4 étudiants ABien : (Non, Maths) Admis, (Non, Techniques) Admis, (Oui, Sciences) Non admis, (Non, Sciences) Non admis.

- *Doublant* : Non = 3 étudiants (2/1, $H \approx 0{,}918$), Oui = 1 (pur). Gain $= 1 - \frac34 \times 0{,}918 \approx 0{,}311$.
- *Série* : Maths (1 admis), Techniques (1 admis), Sciences (2 non admis) : trois groupes purs, gain $= 1 - 0 = 1$, le maximum possible.

| Attribut | Gain sur ABien |
|---|---|
| Doublant | 0,311 |
| **Série** | **1** (Maths → Admis, Techniques → Admis, Sciences → Non admis) |

```mermaid
%% L’arbre obtenu par ID3 sur le TD : on lit une décision en descendant de la racine à une feuille
flowchart TB
  M{Mention ?} -->|Passable| N1[Non admis]
  M -->|Bien| A1[Admis]
  M -->|TBien| A2[Admis]
  M -->|ABien| S{Série ?}
  S -->|Maths| A3[Admis]
  S -->|Techniques| A4[Admis]
  S -->|Sciences| N2[Non admis]
  classDef ok fill:#fffff7,stroke:#00000f
  classDef ko fill:#fffff8,stroke:#000010
  classDef acc fill:#fffff6,stroke:#00000e
  class A1,A2,A3,A4 ok
  class N1,N2 ko
  class M,S acc
```

L’attribut *Doublant* n’est jamais utilisé : il n’apporte rien une fois Mention et Série connus.

**Performances sur le test.** On fait descendre chaque exemple de test dans l’arbre : (Oui, Maths, Bien) → Bien → Admis ✓ ; (Non, Sciences, ABien) → ABien → Sciences → Non admis ✓ ; (Non, Maths, TBien) → Admis ✓ ; (Non, Maths, Passable) → Non admis ✓. **0 erreur** (100 %). Attention : ces 4 lignes figurent aussi dans les données d’apprentissage, donc ce score ne prouve pas que l’arbre **généralise** à de nouveaux étudiants.

> [!tip] Calcul rapide d’un gain
> Une branche pure contribue 0 ; une branche équilibrée à 2 classes contribue son poids $|S_j|/|S|$ (car $H = 1$). Pour Mention : $GI = 0{,}954 - \frac{4}{16} \times 1 = 0{,}704$.

## Élagage CART

L’arbre d’ID3 a une **erreur apparente nulle** mais peut **sur-apprendre** (apprentissage « par cœur », mauvaise généralisation). L’élagage remplace des sous-arbres par des feuilles.

Pour chaque nœud interne $p$ :

$$
\alpha(p) = \frac{\delta(p)}{\text{nbf}(p) - 1}
$$

où :

- $\delta(p)$ = le nombre d’erreurs **supplémentaires** (sur les données d’apprentissage) si l’on remplace tout le sous-arbre de $p$ par une seule feuille portant la classe majoritaire ;
- $\text{nbf}(p)$ = le nombre de feuilles de ce sous-arbre.

**Comment le lire.** Élaguer en $p$ supprime $\text{nbf}(p) - 1$ feuilles (le sous-arbre devient une seule feuille) et coûte $\delta(p)$ erreurs. $\alpha(p)$ est donc le **prix à payer en erreurs par feuille supprimée** : on élague d’abord là où ce prix est le plus faible, c’est-à-dire là où le sous-arbre sert le moins.

1. **Phase 1** : $T_0$ = arbre d’ID3 ; $T_{i+1}$ = $T_i$ élagué au nœud de **plus petit $\alpha$** ; jusqu’à $T_{max}$ réduit à une feuille.
2. **Phase 2** : garder, parmi $T_0, \dots, T_{max}$, celui qui fait le **moins d’erreurs sur l’ensemble de validation** (à égalité, le plus petit).

> [!warn] Incohérence du support
> Le pseudo-code du cours choisit le nœud de $\delta$ minimal, alors que la définition (et l’exemple) utilisent $\alpha$ minimal : c’est $\alpha$ qu’il faut minimiser.

**Exemple du cours** (football). On calcule $\alpha$ pour chaque nœud interne de l’arbre complet $T_0$ : $\alpha(\text{racine}) = 1$, $\alpha(1) = 1$, $\alpha(2) = 1/2$, $\alpha(2.1) = 1$. Le plus petit est celui du nœud 2 : on l’élague, ce qui donne $T_1$. On recalcule dans $T_1$ : $\alpha(\text{racine}) = 3/2$, $\alpha(1) = 1$ ; on élague le nœud 1, ce qui donne $T_2$. Il ne reste que la racine, élaguée à son tour : $T_3$ est une simple feuille. Phase 2 : les erreurs sur la validation valent 1, 1, 1, 2 pour $T_0$ à $T_3$. À égalité, on prend le plus petit arbre : **$T_2$**.

**Sur le TD, pas à pas.** L’arbre complet $T_0$ a 6 feuilles (Passable, Bien, TBien, et les trois feuilles Série sous ABien) et fait 0 erreur sur l’apprentissage. Il a deux nœuds internes : ABien et la racine.

1. **Nœud ABien** : son sous-arbre a 3 feuilles. Le remplacer par une feuille (classe majoritaire, ici à égalité 2/2) fait 2 erreurs au lieu de 0 : $\delta = 2$, et $\alpha(\text{ABien}) = \dfrac{2}{3 - 1} = 1$.
2. **Racine** : remplacer tout l’arbre par une feuille « Admis » (majoritaire, 10 sur 16) fait 6 erreurs : $\delta = 6$, $\alpha(\text{racine}) = \dfrac{6}{6 - 1} = 1{,}2$.
3. Le plus petit $\alpha$ est celui d’ABien : on l’élague, c’est **$T_1$** (4 feuilles, 2 erreurs d’apprentissage).
4. Dans $T_1$, il ne reste que la racine : une feuille ferait 6 erreurs au lieu de 2, donc $\delta = 4$ et $\alpha = \dfrac{4}{4 - 1} \approx 1{,}33$. On l’élague : **$T_2$** est la feuille « Admis ».

**Phase 2, validation** (les 4 exemples de test) : $T_0$ fait 0 erreur. $T_1$ fait 0 erreur si sa feuille ABien dit « Non admis » (l’exemple (Non, Sciences, ABien) est non admis), 1 sinon. $T_2$ répond « Admis » à tout et rate les 2 non-admis : 2 erreurs. On garde **$T_1$ avec la feuille « Non admis »** : aussi bon que $T_0$ et plus petit (si l’on avait mis « Admis » sur cette feuille, on garderait $T_0$).

## Défauts des arbres et méthodes d’ensemble

- **Déséquilibre** : parcours plus logarithmique ; équilibrer les classes de la base.
- **Sur-apprentissage** : élagage, profondeur maximale.
- **Instabilité** (variance élevée) : une petite modification des données près de la racine change tout l’arbre. Pas de remède algorithmique : on **moyenne plusieurs arbres**.

```mermaid
%% Bagging : chaque modèle apprend sur un tirage avec remise différent, puis on fait voter
flowchart TB
  D[(Données : n exemples)] --> B1[Tirage 1 avec remise] & B2[Tirage 2 avec remise] & B3[Tirage B avec remise]
  B1 --> G1[Arbre G₁]
  B2 --> G2[Arbre G₂]
  B3 --> G3[Arbre G_B]
  G1 & G2 & G3 --> V{{Vote majoritaire ou moyenne}}
  classDef acc fill:#fffff6,stroke:#00000e
  class V acc
```

**Bagging** (*Bootstrap Aggregating*), en trois temps :

1. **Bootstrap** : on fabrique $B$ nouveaux jeux de données en tirant $n$ points **avec remise** dans le jeu d’origine (un même point peut être tiré plusieurs fois, d’autres jamais) ;
2. on apprend un modèle $G_i$ (par exemple un arbre) sur chacun de ces jeux ;
3. **agrégation** : pour prédire, on fait voter les $B$ modèles (classification) ou on fait la moyenne de leurs réponses (régression).

Chaque arbre fait des erreurs différentes, et le vote les compense en partie. Défaut : les jeux tirés se recouvrent beaucoup, donc les arbres restent **corrélés** (ils se trompent souvent ensemble), ce qui limite le gain.

**Forêts aléatoires** : bagging d’arbres CART où, **à chaque coupure**, on ne cherche le meilleur attribut que parmi $q$ attributs tirés au hasard parmi $p$ (souvent $q \approx \sqrt p$). Les arbres, appris sur des échantillons **et** des attributs différents, sont moins corrélés : la moyenne réduit davantage la variance. Bons résultats en grande dimension, simples, peu de paramètres.

> [!exam] À retenir
> - $H(S) = -\sum p_i \log_2 p_i$ ; $GI(S; a) = H(S) - \sum \frac{|S_j|}{|S|} H(S_j)$ ; ID3 teste l’attribut de gain maximal.
> - TD : racine 0,954 ; gains 0,019 / 0,071 / **0,704** (Mention) ; branche ABien découpée par Série (gain 1).
> - CART : $\alpha(p) = \delta(p)/(\text{nbf} - 1)$, élaguer au plus petit $\alpha$, choisir sur la validation.
> - Bagging = bootstrap + vote ; forêt = bagging + $q$ attributs tirés à chaque nœud.
