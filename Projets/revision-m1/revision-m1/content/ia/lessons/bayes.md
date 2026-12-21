## Pourquoi Bayes ?

Le matin, tu vois des nuages : vas-tu être en retard ? Tu raisonnes en **probabilités** : « quand il pleut, le train est souvent en retard » et « en général, il y a peu de retards ». Le théorème de Bayes est la règle mathématique qui combine ces deux informations pour **retourner** une probabilité : à partir de $P(\text{indices} \mid \text{classe})$, que l’on sait compter dans les données, il donne $P(\text{classe} \mid \text{indices})$, celle qui nous intéresse pour décider.

> [!def] D’où vient la formule ?
> La probabilité que deux événements arrivent ensemble s’écrit de deux façons : $P(A \text{ et } B) = P(A \mid B)\,P(B) = P(B \mid A)\,P(A)$. On divise par $P(B)$ : $P(A \mid B) = \dfrac{P(B \mid A)\,P(A)}{P(B)}$. C’est tout le théorème.

## Le théorème de Bayes

Pour un vecteur de caractéristiques $X = (x_1, \dots, x_n)$ et une classe candidate $c$ :

$$
P(Y = c \mid X) = \frac{P(X \mid Y = c)\;P(Y = c)}{P(X)}
$$

| Terme | Nom | Sens |
|---|---|---|
| $P(Y = c \mid X)$ | **a posteriori** | probabilité de la classe sachant les caractéristiques |
| $P(X \mid Y = c)$ | **vraisemblance** | probabilité d’observer ces caractéristiques dans la classe $c$ |
| $P(Y = c)$ | **a priori** | fréquence de la classe dans la population |
| $P(X)$ | évidence | probabilité d’observer ces caractéristiques |

## L’hypothèse naïve

**Le problème.** Il faudrait estimer $P(x_1, \dots, x_n \mid c)$, la probabilité de **toute la combinaison** de caractéristiques dans la classe $c$. Avec 100 variables oui/non, il existe $2^{100}$ combinaisons possibles (plus que le nombre d’atomes de la Terre) : on n’aura jamais assez de données pour les compter, la plupart n’apparaîtront même jamais.

**La solution « naïve ».** On suppose que les variables sont **indépendantes une fois la classe connue**. Cela permet de découper la grosse probabilité en un produit de petites probabilités, chacune facile à compter (une seule variable à la fois) :

$$
P(x_1, \dots, x_n \mid Y = c) = \prod_{j=1}^n P(x_j \mid Y = c)
$$

| Indépendance | Indépendance conditionnelle |
|---|---|
| connaître $x_1$ n’apprend **rien** sur $x_2$ : $P(x_1 \mid x_2) = P(x_1)$ | $x_1$ et $x_2$ peuvent être très **corrélées**, mais seulement à cause de leur **cause commune** $Y$ : $P(x_1 \mid x_2, Y) = P(x_1 \mid Y)$ |
| loto à Paris et météo à Tokyo | sol mouillé et parapluies : sachant qu’il pleut, l’un n’apprend plus rien sur l’autre |

L’hypothèse est **fausse en pratique** (dans un texte, les mots dépendent les uns des autres), mais elle rend le calcul possible et marche souvent bien.

## La règle de décision

$$
\hat y = \arg\max_{c} \; P(Y = c) \prod_{j=1}^n P(x_j \mid Y = c)
$$

**Comment lire cette formule.** Pour chaque classe $c$, on calcule un **score** : la probabilité a priori de la classe, multipliée par la vraisemblance de chaque caractéristique observée. La notation $\arg\max_c$ signifie « la classe $c$ qui donne le plus grand score » : c’est la classe prédite.

**Pourquoi $P(X)$ a disparu ?** Dans la formule de Bayes, on divise par $P(X)$, mais c’est **le même nombre pour toutes les classes** (il ne dépend pas de $c$). Diviser tous les scores par le même nombre ne change pas lequel est le plus grand : on peut l’ignorer pour décider. Les scores obtenus ne sont donc pas des probabilités (ils ne somment pas à 1). Si l’on veut de vraies probabilités, on divise chaque score par **la somme de tous les scores**.

## TD : retard SNCF

> [!enonce] TD Naïve Bayes, exercice 1 — Retard SNCF
> On prédit le retard d’un train d’après $x_1$ = météo (Pluie, Soleil) et $x_2$ = heure (Pointe, Creuse). Historique de 10 trajets : **Retard** (4) : 2 × (Pluie, Pointe), 1 × (Soleil, Pointe), 1 × (Pluie, Creuse) ; **Heure** (6) : 3 × (Soleil, Creuse), 2 × (Soleil, Pointe), 1 × (Pluie, Creuse). Nouveau train : Pluie, Pointe. On utilise $P(C \mid x_1, x_2) \propto P(C)\,P(x_1 \mid C)\,P(x_2 \mid C)$.
>
> 1. Calculer $P(\text{Retard})$ et $P(\text{Heure})$.
> 2. Calculer $P(\text{Pluie} \mid \text{Retard})$, $P(\text{Pointe} \mid \text{Retard})$, $P(\text{Pluie} \mid \text{Heure})$, $P(\text{Pointe} \mid \text{Heure})$.
> 3. Calculer les scores non normalisés $S_{\text{Retard}}$ et $S_{\text{Heure}}$.
> 4. Normaliser ($S_{\text{Retard}} / (S_{\text{Retard}} + S_{\text{Heure}})$) : probabilités finales en pourcentage et décision.

**Correction.** Les 10 trajets : **Retard** (4 trajets) : 2 × (Pluie, Pointe), 1 × (Soleil, Pointe), 1 × (Pluie, Creuse) ; **À l’heure** (6 trajets) : 3 × (Soleil, Creuse), 2 × (Soleil, Pointe), 1 × (Pluie, Creuse). Nouveau train : (Pluie, Pointe).

```svg Arbre du TD SNCF : on sépare d’abord les trajets par classe (a priori), puis on compte les indices dans chaque groupe (vraisemblances) ; le score multiplie le long de chaque branche
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 262" width="580"><defs><marker id="ah-by1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="230" y="10" width="120" height="44" rx="6" class="box"/><text x="290.0" y="29" text-anchor="middle">10 trajets</text><text x="290.0" y="46" text-anchor="middle" class="small"></text><rect x="60" y="90" width="150" height="44" rx="6" class="ko"/><text x="135.0" y="109" text-anchor="middle">Retard : 4</text><text x="135.0" y="126" text-anchor="middle" class="small">a priori 0,4</text><rect x="370" y="90" width="150" height="44" rx="6" class="ok"/><text x="445.0" y="109" text-anchor="middle">À l’heure : 6</text><text x="445.0" y="126" text-anchor="middle" class="small">a priori 0,6</text><path d="M260,54 L160,88" class="ln" marker-end="url(#ah-by1)"/><path d="M320,54 L420,88" class="ln" marker-end="url(#ah-by1)"/><rect x="10" y="180" width="120" height="44" rx="6" class="box2"/><text x="70.0" y="199" text-anchor="middle">Pluie : 3/4</text><text x="70.0" y="216" text-anchor="middle" class="small"></text><rect x="140" y="180" width="120" height="44" rx="6" class="box2"/><text x="200.0" y="199" text-anchor="middle">Pointe : 3/4</text><text x="200.0" y="216" text-anchor="middle" class="small"></text><rect x="320" y="180" width="120" height="44" rx="6" class="box2"/><text x="380.0" y="199" text-anchor="middle">Pluie : 1/6</text><text x="380.0" y="216" text-anchor="middle" class="small"></text><rect x="450" y="180" width="120" height="44" rx="6" class="box2"/><text x="510.0" y="199" text-anchor="middle">Pointe : 2/6</text><text x="510.0" y="216" text-anchor="middle" class="small"></text><path d="M110,134 L75,178" class="ln" marker-end="url(#ah-by1)"/><path d="M160,134 L198,178" class="ln" marker-end="url(#ah-by1)"/><path d="M420,134 L382,178" class="ln" marker-end="url(#ah-by1)"/><path d="M470,134 L508,178" class="ln" marker-end="url(#ah-by1)"/><text x="135" y="250" text-anchor="middle" class="small t-ko">score 0,4 × 3/4 × 3/4 = 0,225</text><text x="445" y="250" text-anchor="middle" class="small t-ok">score 0,6 × 1/6 × 2/6 ≈ 0,033</text></svg>
```

1. **A priori** : on compte la proportion de chaque classe parmi les 10 trajets : $P(R) = 4/10 = 0{,}4$ et $P(H) = 6/10 = 0{,}6$.
2. **Vraisemblances** : on se place **à l’intérieur d’une classe** et on compte. Parmi les 4 trajets en retard, combien sous la pluie ? 2 (Pluie, Pointe) + 1 (Pluie, Creuse) = 3, donc $P(\text{Pluie} \mid R) = 3/4$. Combien en heure de pointe ? 2 + 1 = 3, donc $P(\text{Pointe} \mid R) = 3/4$. Parmi les 6 trajets à l’heure : 1 sous la pluie, donc $P(\text{Pluie} \mid H) = 1/6$ ; 2 en pointe, donc $P(\text{Pointe} \mid H) = 2/6 = 1/3$.
3. **Scores** (a priori × vraisemblance de chaque indice observé) : $S_R = 0{,}4 \times 0{,}75 \times 0{,}75 = 0{,}225$ ; $S_H = 0{,}6 \times \tfrac16 \times \tfrac13 = \tfrac{0{,}6}{18} \approx 0{,}0333$.
4. **Normalisation** : la somme des scores vaut $0{,}225 + 0{,}0333 = 0{,}2583$. Donc $P(R \mid \text{Pluie, Pointe}) = 0{,}225/0{,}2583 \approx$ **87,1 %** et $P(H \mid \text{Pluie, Pointe}) = 0{,}0333/0{,}2583 \approx 12{,}9$ %. Décision : **retard**.

## Bayes multinomial et lissage de Laplace

**Pour classer du texte** (spam, phishing), chaque caractéristique est un **mot**. On estime $P(w \mid c)$ en comptant combien de fois le mot $w$ apparaît dans tous les messages de la classe $c$, divisé par le **nombre total de mots** de cette classe (version « multinomiale »). L’a priori $P(c)$, lui, se compte toujours en **nombre de messages**. Exemple : si les messages de phishing contiennent 4 mots au total dont 2 fois « urgent », $P(\text{urgent} \mid \text{phishing}) = 2/4$.

> [!warn] Le problème de la probabilité nulle
> Un mot jamais vu dans une classe donne $P(w \mid c) = 0$ et **annule tout le score** de la classe, quels que soient les autres indices. Ne pas avoir observé un mot dans un petit échantillon ne le rend pas impossible.

**Lissage de Laplace** ($\alpha = 1$) : on fait comme si chaque mot du vocabulaire $V$ avait été vu **une fois de plus** dans chaque classe. Au numérateur on ajoute 1 ; au dénominateur, on ajoute $|V|$ (le nombre de mots différents du vocabulaire), puisqu’on a ajouté une occurrence pour chacun d’eux. Plus aucune probabilité n’est nulle :

$$
P(w_i \mid c) = \frac{\text{count}(w_i, c) + 1}{\text{total\_mots}(c) + |V|}
$$

> [!enonce] TD Naïve Bayes, exercice 2 — Anti-phishing et lissage de Laplace
> Corpus : Phishing M1 « urgent compte urgent », M2 « mot-de-passe » ; Légitime M3 « réunion », M4 « compte réunion », M5 « urgent réunion ». Vocabulaire $V$ = {urgent, compte, mot-de-passe, réunion}. On classe $M_{test}$ = « urgent mot-de-passe » par $\hat y = \arg\max_c P(c) \prod_i P(w_i \mid c)$ (Bayes multinomial).
>
> 1. Calculer $P(P)$ et $P(L)$.
> 2. (a) $P(\text{urgent} \mid P)$ et $P(\text{mot-de-passe} \mid P)$ ; (b) $P(\text{mot-de-passe} \mid L)$ ; (c) que se passe-t-il pour la classe Légitime ? Pourquoi est-ce un défaut majeur ?
> 3. Lissage de Laplace $P(w_i \mid c) = \dfrac{\text{count}(w_i, c) + 1}{\text{total\_mots}(c) + |V|}$ : (a) recalculer les quatre vraisemblances ; (b) scores des deux classes ; (c) prédiction finale.
> 4. (a) Pourquoi « naïf » ? Quelle hypothèse forte ? (b) Avec 500 mots, le produit s’arrondit à 0 : comment transformer l’équation de décision ?

> [!ex] TD anti-phishing
> **Les comptes.** Phishing : M1 « urgent compte urgent » (3 mots) et M2 « mot-de-passe » (1 mot), soit 4 mots, dont « urgent » 2 fois et « mot-de-passe » 1 fois. Légitime : M3 « réunion », M4 « compte réunion », M5 « urgent réunion », soit 5 mots, dont « urgent » 1 fois et « mot-de-passe » 0 fois. Vocabulaire : $|V| = 4$ mots. Message à classer : « urgent mot-de-passe ».
> 1. **A priori** (en documents) : 2 messages de phishing sur 5, donc $P(P) = 0{,}4$ ; $P(L) = 3/5 = 0{,}6$.
> 2. **Sans lissage** : $P(\text{urgent} \mid P) = 2/4$, $P(\text{mdp} \mid P) = 1/4$, mais $P(\text{mdp} \mid L) = 0/5 = 0$. Le score de la classe Légitime contient ce facteur 0, il **vaut 0** quoi qu’il arrive : un seul mot inconnu suffit à éliminer la classe. C’est absurde avec si peu de données.
> 3. **Avec Laplace** : phishing, dénominateur $4 + 4 = 8$ : $P(\text{urgent} \mid P) = (2+1)/8 = 3/8$, $P(\text{mdp} \mid P) = (1+1)/8 = 2/8$. Légitime, dénominateur $5 + 4 = 9$ : $P(\text{urgent} \mid L) = (1+1)/9 = 2/9$, $P(\text{mdp} \mid L) = (0+1)/9 = 1/9$.
> 4. **Scores** : $S_P = 0{,}4 \times \tfrac38 \times \tfrac28 = 0{,}0375$ ; $S_L = 0{,}6 \times \tfrac29 \times \tfrac19 = \tfrac{1{,}2}{81} \approx 0{,}0148$. Le plus grand est $S_P$ : **phishing**.

## Passage au logarithme

Multiplier des centaines de probabilités < 1 provoque un **sous-dépassement** (*underflow* : la machine arrondit à 0). Le logarithme étant **strictement croissant**, on maximise plutôt :

$$
\hat y = \arg\max_c \Big[\log P(c) + \sum_i \log P(w_i \mid c)\Big]
$$

On additionne des logarithmes (des nombres négatifs de taille raisonnable) au lieu de multiplier des probabilités qui s’écrasent vers 0. Comme le logarithme est croissant, la classe qui a le plus grand score a aussi le plus grand log-score : la décision est la même. Exemple avec le TD : $\ln 0{,}0375 = \ln 0{,}4 + \ln \tfrac38 + \ln \tfrac28 = -0{,}92 - 0{,}98 - 1{,}39 = -3{,}28$, contre $\ln 0{,}0148 \approx -4{,}21$ pour Légitime : phishing gagne toujours.

> [!exam] À retenir
> - $\hat y = \arg\max_c P(c)\prod_j P(x_j \mid c)$, $P(X)$ ignoré ; normaliser en divisant par la somme des scores.
> - Naïf = indépendance conditionnelle des variables sachant la classe.
> - Laplace : $(\text{count} + 1)/(\text{total} + |V|)$ ; log pour éviter l’underflow.
