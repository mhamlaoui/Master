## Ce que travaille ce TD

Le classifieur **Naïve Bayes** choisit la classe la plus probable en combinant deux informations faciles à compter dans les données : la fréquence de chaque classe, et la fréquence de chaque indice **à l’intérieur** de chaque classe. Le premier exercice déroule la méthode sur des variables simples (météo, heure) ; le second l’applique à du texte (filtre anti-phishing) et montre le piège de la **probabilité nulle** et sa correction, le **lissage de Laplace**.

> [!tip] La méthode
> Le théorème de Bayes donne, pour des indices $X = (x_1, \dots, x_n)$ et une classe $c$ :
>
> $$
> P(c \mid X) = \frac{P(X \mid c)\,P(c)}{P(X)}
> $$
>
> 1. **Hypothèse naïve** : les indices sont indépendants une fois la classe connue, donc $P(X \mid c) = P(x_1 \mid c) \times \dots \times P(x_n \mid c)$.
> 2. **On ignore $P(X)$** : c’est le même dénominateur pour toutes les classes, il ne change pas laquelle gagne.
> 3. **Score** de chaque classe : $S_c = P(c) \times P(x_1 \mid c) \times \dots \times P(x_n \mid c)$ ; la classe prédite est celle du **plus grand score**.
> 4. Pour obtenir de **vraies probabilités**, on divise chaque score par la somme des scores.

Vocabulaire : $P(c)$ est la probabilité **a priori** (avant de regarder les indices) ; $P(x_j \mid c)$ est la **vraisemblance** (la probabilité d’observer cet indice quand on est dans la classe $c$).

## Exercice 1 — Prédiction de retard SNCF

> [!enonce] Exercice 1
> La SNCF veut prédire si un train sera en retard d’après deux variables observées au départ : $x_1$ = météo (Pluie ou Soleil) et $x_2$ = heure de départ (Pointe ou Creuse). Historique de $m = 10$ trajets :
> - **4 trajets en Retard** : 2 × (Pluie, Pointe), 1 × (Soleil, Pointe), 1 × (Pluie, Creuse) ;
> - **6 trajets à l’Heure** : 3 × (Soleil, Creuse), 2 × (Soleil, Pointe), 1 × (Pluie, Creuse).
>
> Un nouveau train part : il **pleut** et c’est l’heure de **pointe**. On utilise $P(C \mid x_1, x_2) \propto P(C) \times P(x_1 \mid C) \times P(x_2 \mid C)$.
>
> 1. **A priori** : calculer $P(\text{Retard})$ et $P(\text{Heure})$.
> 2. **Vraisemblances** : (a) $P(\text{Pluie} \mid \text{Retard})$ et $P(\text{Pointe} \mid \text{Retard})$ ; (b) $P(\text{Pluie} \mid \text{Heure})$ et $P(\text{Pointe} \mid \text{Heure})$.
> 3. **Scores bruts** : (a) $S_{\text{Retard}} = P(\text{Retard}) \times P(\text{Pluie} \mid \text{Retard}) \times P(\text{Pointe} \mid \text{Retard})$ ; (b) $S_{\text{Heure}}$.
> 4. **Normalisation** : calculer $P(\text{Retard} \mid \text{Pluie, Pointe}) = \dfrac{S_{\text{Retard}}}{S_{\text{Retard}} + S_{\text{Heure}}}$ en pourcentage, ainsi que $P(\text{Heure} \mid \text{Pluie, Pointe})$. Quelle est la décision ?

**1. Probabilités a priori.** On compte la proportion de chaque classe dans l’historique :

$$
P(\text{Retard}) = \frac{4}{10} = 0{,}4 \qquad P(\text{Heure}) = \frac{6}{10} = 0{,}6
$$

**2. Vraisemblances.** On se place **à l’intérieur d’une seule classe** et on compte. C’est l’erreur la plus fréquente : diviser par 10 au lieu de diviser par la taille du groupe.

*(a) Dans le groupe Retard (4 trajets).*

- Combien sous la pluie ? 2 (Pluie, Pointe) + 1 (Pluie, Creuse) = 3, donc $P(\text{Pluie} \mid \text{Retard}) = \dfrac34 = 0{,}75$.
- Combien en heure de pointe ? 2 (Pluie, Pointe) + 1 (Soleil, Pointe) = 3, donc $P(\text{Pointe} \mid \text{Retard}) = \dfrac34 = 0{,}75$.

*(b) Dans le groupe Heure (6 trajets).*

- Sous la pluie : seulement 1 (Pluie, Creuse), donc $P(\text{Pluie} \mid \text{Heure}) = \dfrac16 \approx 0{,}167$.
- En pointe : 2 (Soleil, Pointe), donc $P(\text{Pointe} \mid \text{Heure}) = \dfrac26 = \dfrac13 \approx 0{,}333$.

```svg Arbre du TD SNCF : on sépare d’abord les trajets par classe (a priori), puis on compte les indices dans chaque groupe (vraisemblances) ; le score multiplie le long de chaque branche
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 262" width="580"><defs><marker id="ah-by1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="230" y="10" width="120" height="44" rx="6" class="box"/><text x="290.0" y="29" text-anchor="middle">10 trajets</text><text x="290.0" y="46" text-anchor="middle" class="small"></text><rect x="60" y="90" width="150" height="44" rx="6" class="ko"/><text x="135.0" y="109" text-anchor="middle">Retard : 4</text><text x="135.0" y="126" text-anchor="middle" class="small">a priori 0,4</text><rect x="370" y="90" width="150" height="44" rx="6" class="ok"/><text x="445.0" y="109" text-anchor="middle">À l’heure : 6</text><text x="445.0" y="126" text-anchor="middle" class="small">a priori 0,6</text><path d="M260,54 L160,88" class="ln" marker-end="url(#ah-by1)"/><path d="M320,54 L420,88" class="ln" marker-end="url(#ah-by1)"/><rect x="10" y="180" width="120" height="44" rx="6" class="box2"/><text x="70.0" y="199" text-anchor="middle">Pluie : 3/4</text><text x="70.0" y="216" text-anchor="middle" class="small"></text><rect x="140" y="180" width="120" height="44" rx="6" class="box2"/><text x="200.0" y="199" text-anchor="middle">Pointe : 3/4</text><text x="200.0" y="216" text-anchor="middle" class="small"></text><rect x="320" y="180" width="120" height="44" rx="6" class="box2"/><text x="380.0" y="199" text-anchor="middle">Pluie : 1/6</text><text x="380.0" y="216" text-anchor="middle" class="small"></text><rect x="450" y="180" width="120" height="44" rx="6" class="box2"/><text x="510.0" y="199" text-anchor="middle">Pointe : 2/6</text><text x="510.0" y="216" text-anchor="middle" class="small"></text><path d="M110,134 L75,178" class="ln" marker-end="url(#ah-by1)"/><path d="M160,134 L198,178" class="ln" marker-end="url(#ah-by1)"/><path d="M420,134 L382,178" class="ln" marker-end="url(#ah-by1)"/><path d="M470,134 L508,178" class="ln" marker-end="url(#ah-by1)"/><text x="135" y="250" text-anchor="middle" class="small t-ko">score 0,4 × 3/4 × 3/4 = 0,225</text><text x="445" y="250" text-anchor="middle" class="small t-ok">score 0,6 × 1/6 × 2/6 ≈ 0,033</text></svg>
```

**3. Scores bruts.** On multiplie l’a priori par la vraisemblance de chaque indice observé (Pluie et Pointe) :

$$
S_{\text{Retard}} = 0{,}4 \times 0{,}75 \times 0{,}75 = 0{,}225
$$

$$
S_{\text{Heure}} = 0{,}6 \times \frac16 \times \frac13 = \frac{0{,}6}{18} = \frac{1}{30} \approx 0{,}0333
$$

**4. Normalisation et décision.** Les deux scores ne somment pas à 1 (on a ignoré $P(X)$). On divise chacun par leur somme $0{,}225 + 0{,}0333 = 0{,}2583$ :

$$
P(\text{Retard} \mid \text{Pluie, Pointe}) = \frac{0{,}225}{0{,}2583} \approx 0{,}871 = 87{,}1\,\% \qquad P(\text{Heure} \mid \text{Pluie, Pointe}) = \frac{0{,}0333}{0{,}2583} \approx 12{,}9\,\%
$$

Le score de Retard est nettement le plus grand : la décision est **retard**, avec 87 % de probabilité. (Remarque : la somme des deux probabilités fait bien 100 %, c’est la vérification à faire.)

## Exercice 2 — Filtrage anti-phishing et lissage de Laplace

> [!enonce] Exercice 2
> On construit un filtre bayésien naïf qui classe les messages en **Légitime** (L) ou **Phishing** (P). Corpus d’entraînement de 5 messages :
> - Phishing : M1 = « urgent compte urgent », M2 = « mot-de-passe » ;
> - Légitime : M3 = « réunion », M4 = « compte réunion », M5 = « urgent réunion ».
>
> Vocabulaire : $V$ = {urgent, compte, mot-de-passe, réunion}, $|V| = 4$. Le Bayes naïf **multinomial** prédit $\hat y = \arg\max_{c \in \{P, L\}} P(c) \prod_i P(w_i \mid c)$. Nouveau message : $M_{test}$ = « urgent mot-de-passe ».
>
> 1. **A priori** : calculer $P(P)$ et $P(L)$ à partir des documents.
> 2. **Probabilité nulle** : (a) calculer $P(\text{urgent} \mid P)$ et $P(\text{mot-de-passe} \mid P)$ ; (b) calculer $P(\text{mot-de-passe} \mid L)$ ; (c) que se passe-t-il si l’on applique la formule pour la classe Légitime ? Pourquoi est-ce un défaut majeur ?
> 3. **Lissage de Laplace** ($\alpha = 1$) : $P(w_i \mid c) = \dfrac{\text{count}(w_i, c) + 1}{\text{total\_mots}(c) + |V|}$. (a) Recalculer $P(\text{urgent} \mid P)$, $P(\text{mot-de-passe} \mid P)$, $P(\text{urgent} \mid L)$, $P(\text{mot-de-passe} \mid L)$ ; (b) calculer les scores des deux classes pour $M_{test}$ ; (c) donner la prédiction.
> 4. **Analyse** : (a) pourquoi l’algorithme est-il dit « naïf » ? Quelle hypothèse forte fait-il sur le texte ? (b) Pour un mail de 500 mots, le produit de 500 probabilités s’arrondit à 0 : comment transformer l’équation de décision ?

**Préparation : compter les mots de chaque classe.** C’est le tableau à faire avant tout calcul.

| Mot | dans Phishing (M1, M2) | dans Légitime (M3, M4, M5) |
|---|---|---|
| urgent | 2 | 1 |
| compte | 1 | 1 |
| mot-de-passe | 1 | 0 |
| réunion | 0 | 3 |
| **total de mots** | **4** | **5** |

**1. A priori.** Il se compte en **documents** (messages), pas en mots : 2 messages de phishing et 3 légitimes sur 5.

$$
P(P) = \frac25 = 0{,}4 \qquad P(L) = \frac35 = 0{,}6
$$

**2. Le problème de la probabilité nulle.** En Bayes multinomial, $P(w \mid c)$ = nombre d’apparitions du mot dans la classe ÷ nombre total de mots de la classe.

(a) $P(\text{urgent} \mid P) = \dfrac24 = 0{,}5$ et $P(\text{mot-de-passe} \mid P) = \dfrac14 = 0{,}25$.

(b) « mot-de-passe » n’apparaît dans aucun message légitime : $P(\text{mot-de-passe} \mid L) = \dfrac05 = 0$.

(c) Le score de la classe Légitime contient ce facteur nul :

$$
S_L = P(L) \times P(\text{urgent} \mid L) \times \underbrace{P(\text{mot-de-passe} \mid L)}_{= 0} = 0
$$

Le score **s’annule entièrement**, quels que soient les autres indices. C’est un défaut majeur : un seul mot jamais vu dans une classe (souvent simplement parce que le corpus est petit) suffit à **interdire** cette classe. Or ne pas avoir observé un mot dans un petit échantillon ne veut pas dire qu’il est impossible.

**3. Lissage de Laplace.** On fait comme si chaque mot du vocabulaire avait été vu **une fois de plus** dans chaque classe : on ajoute 1 au numérateur, et $|V| = 4$ au dénominateur (une occurrence ajoutée pour chacun des 4 mots).

(a) Pour Phishing, dénominateur $4 + 4 = 8$ ; pour Légitime, $5 + 4 = 9$.

| | Phishing | Légitime |
|---|---|---|
| $P(\text{urgent} \mid c)$ | $\dfrac{2 + 1}{8} = \dfrac38 = 0{,}375$ | $\dfrac{1 + 1}{9} = \dfrac29 \approx 0{,}222$ |
| $P(\text{mot-de-passe} \mid c)$ | $\dfrac{1 + 1}{8} = \dfrac28 = 0{,}25$ | $\dfrac{0 + 1}{9} = \dfrac19 \approx 0{,}111$ |

Plus aucune probabilité n’est nulle.

(b) Scores pour « urgent mot-de-passe » :

$$
S_P = 0{,}4 \times 0{,}375 \times 0{,}25 = 0{,}0375 \qquad S_L = 0{,}6 \times \frac29 \times \frac19 = \frac{1{,}2}{81} = \frac{2}{135} \approx 0{,}0148
$$

(c) $S_P \approx 0{,}0375 > S_L \approx 0{,}0148$ : le message est classé **Phishing** (en normalisant : $0{,}0375 / 0{,}0523 \approx 72\,\%$ de probabilité de phishing).

**4. Analyse théorique.**

(a) **Pourquoi « naïf » ?** L’algorithme suppose que les mots d’un message sont **indépendants les uns des autres une fois la classe connue** :

$$
P(w_1, \dots, w_n \mid c) = P(w_1 \mid c) \times \dots \times P(w_n \mid c)
$$

C’est faux en pratique (la présence d’un mot dépend des mots voisins, de la grammaire, du contexte : « mot » et « passe » vont ensemble), mais c’est ce qui rend le calcul possible : sans cette hypothèse, il faudrait estimer la probabilité de chaque **combinaison** de mots, un nombre astronomique de paramètres.

(b) **Le passage au logarithme.** Multiplier 500 nombres plus petits que 1 donne un résultat si petit que l’ordinateur l’arrondit à 0 (**sous-dépassement**, *underflow*). Comme le logarithme est **strictement croissant**, la classe qui a le plus grand produit a aussi le plus grand logarithme du produit ; et le logarithme d’un produit est la somme des logarithmes :

$$
\hat y = \arg\max_c \Big[\ln P(c) + \sum_{i=1}^{n} \ln P(w_i \mid c)\Big]
$$

On additionne des nombres négatifs de taille raisonnable au lieu de multiplier des nombres qui s’écrasent vers 0. Sur l’exemple : $\ln S_P = \ln 0{,}4 + \ln 0{,}375 + \ln 0{,}25 \approx -0{,}92 - 0{,}98 - 1{,}39 = -3{,}28$ et $\ln S_L \approx -4{,}21$ : Phishing gagne toujours.

> [!exam] À retenir pour le partiel
> - Score $= P(c) \times \prod P(x_j \mid c)$ ; on ignore $P(X)$ ; normaliser en divisant par la somme des scores.
> - Vraisemblances : compter **dans le sous-groupe** de la classe (diviser par la taille du groupe).
> - Texte : a priori en **documents**, vraisemblances en **mots** ; faire d’abord le tableau des comptes.
> - Laplace : $(\text{count} + 1)/(\text{total} + |V|)$ ; évite qu’un mot inconnu annule une classe.
> - Naïf = indépendance conditionnelle ; logarithme contre l’underflow.
