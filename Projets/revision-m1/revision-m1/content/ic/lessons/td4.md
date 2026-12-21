## Ce que travaille ce TD

Ce TD donne les outils mathématiques pour répondre à une question précise : **quand peut-on dire qu’un chiffrement ne révèle rien ?** On commence par des probabilités élémentaires (dés, mots de passe, anniversaires), on définit ensuite l’**entropie** (une mesure de l’incertitude), et on termine par la **sécurité parfaite** de Shannon : Vernam est parfait, César ne l’est pas, et un système parfait demande une clef au moins aussi « riche » que le message.

### Les outils dont on a besoin

**Probabilités finies.** L’**univers** $\Omega$ est l’ensemble des résultats possibles d’une expérience ; un **événement** est une partie de $\Omega$ (par exemple « la somme est paire »). Quand tous les résultats ont la même chance (**équiprobabilité**), on compte :

$$
P(E) = \frac{|E|}{|\Omega|} = \frac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}
$$

**Probabilité conditionnelle.** La probabilité de $A$ **sachant** $B$ (avec $P(B) > 0$) est

$$
P(A \mid B) = \frac{P(A \cap B)}{P(B)}
$$

Concrètement, « sachant $B$ » veut dire : on ne regarde plus que les cas où $B$ est vrai, et on compte parmi eux ceux où $A$ est vrai aussi.

- $A$ et $B$ sont **indépendants** si $P(A \cap B) = P(A)\,P(B)$, c’est-à-dire $P(A \mid B) = P(A)$ : savoir $B$ ne change rien sur $A$.
- **Formule de Bayes** : $P(A \mid B)\,P(B) = P(B \mid A)\,P(A)$. Elle sert à « retourner » un conditionnement.
- **Probabilités totales** : si $B_1, \dots, B_m$ découpent $\Omega$ en morceaux disjoints, $P(A) = \sum_j P(A \cap B_j)$.

**L’entropie de Shannon.** Si $X$ prend les valeurs $x_1, \dots, x_n$ avec les probabilités $p_1, \dots, p_n$ :

$$
H(X) = -\sum_{i \,:\, p_i \ne 0} p_i \log_2 p_i \quad \text{(en bits)}
$$

*Ce que ça mesure.* $H(X)$ est l’incertitude sur $X$, ou encore le nombre moyen de bits nécessaires pour coder sa valeur au mieux. Une valeur de probabilité $p$ « coûte » $-\log_2 p$ bits : un événement rare ($p$ petit) apporte beaucoup d’information, un événement certain ($p = 1$) n’en apporte aucune ($\log_2 1 = 0$). $H$ est la **moyenne** de ce coût.

Règles de calcul : $\log_2(ab) = \log_2 a + \log_2 b$, $\log_2(1/a) = -\log_2 a$, $\log_2(2^k) = k$, et sur calculatrice $\log_2 x = \ln x / \ln 2$.

Résultats du cours utilisés :

- $0 \le H(X) \le \log_2 n$, avec égalité à droite si et seulement si $X$ est **uniforme** ;
- entropie d’un couple : $H(X, Y) = -\sum_{i,j} p_{i,j} \log_2 p_{i,j}$, où $p_{i,j} = P(X = x_i \text{ et } Y = y_j)$ ;
- entropie conditionnelle : $H(X \mid Y) = -\sum_{i,j} p_{i,j} \log_2 p(x_i \mid y_j)$ (l’incertitude qui reste sur $X$ quand on connaît $Y$).

**L’inégalité de Jensen** (l’outil des preuves). $\log_2$ est concave : pour des poids $a_i > 0$ de somme 1,

$$
\sum_i a_i \log_2 x_i \le \log_2\Big(\sum_i a_i x_i\Big)
$$

avec égalité si et seulement si tous les $x_i$ sont égaux. (Géométriquement : la courbe de $\log_2$ est au-dessus de ses cordes.)

**Cryptosystème et sécurité parfaite.** On note $M$ le clair, $K$ la clef et $C$ le chiffré, vus comme des variables aléatoires ; $M$ et $K$ sont **indépendants** (on choisit la clef sans regarder le message). Le système est **parfait** si, pour tout clair $x$ et tout chiffré $y$ :

$$
P(M = x \mid C = y) = P(M = x)
$$

Autrement dit : voir le chiffré ne change pas ce que l’on sait du clair, même pour un attaquant de puissance de calcul infinie.

## Exercice 1 — Probabilités conditionnelles

> [!enonce] Exercice 1
> On lance un dé à 6 faces et un dé à 5 faces. 1. Loi de probabilité. 2. $P(\text{somme} = 8)$. 3. $P(\text{somme paire})$. 4. Probabilité d’obtenir deux nombres différents de somme paire. 5. $P(\text{somme} = 8 \mid D_1 = 5)$. 6. $P(\text{somme paire} \mid D_1 = 5)$. 7. $P(D_1 = 5 \mid \text{somme paire})$.

**1. La loi.** Dé à 6 faces : $P(D_1 = i) = 1/6$ pour $i = 1, \dots, 6$. Dé à 5 faces : $P(D_2 = j) = 1/5$ pour $j = 1, \dots, 5$. Pour les deux dés ensemble, un résultat est un **couple** $(i, j)$ :

$$
\Omega = \{1, \dots, 6\} \times \{1, \dots, 5\}, \qquad |\Omega| = 6 \times 5 = 30, \qquad P(i, j) = \frac{1}{6} \times \frac{1}{5} = \frac{1}{30}
$$

*Pourquoi un produit ?* Les deux dés sont indépendants, donc la probabilité d’un couple est le produit des probabilités. Tous les couples ont la même probabilité $1/30$ : pour toutes les questions suivantes, on peut **compter des cases**. Voici le tableau des sommes (lignes : $D_1$, colonnes : $D_2$) ; les cases de somme 8 sont en vert :

```grid
%% Les 30 résultats possibles : chaque case est la somme D1 + D2, toutes équiprobables (1/30)
head: D2=1 D2=2 D2=3 D2=4 D2=5
side: D1=1 D1=2 D1=3 D1=4 D1=5 D1=6
2 3 4 5 6
3 4 5 6 7
4 5 6 7 8
5 6 7 8 9
6 7 8 9 10
7 8 9 10 11
ok: 2,4 3,3 4,2 5,1
```

**2. Somme égale à 8.** Les cases (3, 5), (4, 4), (5, 3) et (6, 2), soit 4 cases sur 30 :

$$
P(S = 8) = \frac{4}{30} = \frac{2}{15}
$$

**3. Somme paire.** Une somme est paire quand les deux dés ont **la même parité**. On compte les deux cas séparément :

- deux pairs : $D_1 \in \{2, 4, 6\}$ (3 choix) et $D_2 \in \{2, 4\}$ (2 choix), soit $3 \times 2 = 6$ cases ;
- deux impairs : $D_1 \in \{1, 3, 5\}$ (3 choix) et $D_2 \in \{1, 3, 5\}$ (3 choix), soit $3 \times 3 = 9$ cases.

$$
P(S \text{ paire}) = \frac{6 + 9}{30} = \frac{15}{30} = \frac{1}{2}
$$

**4. Nombres différents et somme paire.** On part des 15 cases de somme paire et on retire les **doubles** (1, 1), (2, 2), (3, 3), (4, 4), (5, 5) : ce sont 5 cases, toutes de somme paire. Il reste $15 - 5 = 10$ cases :

$$
P = \frac{10}{30} = \frac{1}{3}
$$

**5. Somme 8 sachant $D_1 = 5$.** On restreint l’univers à la ligne $D_1 = 5$ : 5 cases, (5, 1) à (5, 5). Une seule donne 8 : (5, 3). Avec la formule :

$$
P(S = 8 \mid D_1 = 5) = \frac{P(S = 8 \text{ et } D_1 = 5)}{P(D_1 = 5)} = \frac{1/30}{5/30} = \frac{1}{5}
$$

**6. Somme paire sachant $D_1 = 5$.** $D_1 = 5$ est impair ; pour une somme paire, il faut $D_2$ impair : $\{1, 3, 5\}$, soit 3 cases sur les 5 de la ligne :

$$
P(S \text{ paire} \mid D_1 = 5) = \frac{3}{5}
$$

*Remarque.* $3/5 \ne 1/2 = P(S \text{ paire})$ : les événements « somme paire » et « $D_1 = 5$ » **ne sont pas indépendants**. La cause est le dé à 5 faces, qui a plus de faces impaires (3) que paires (2).

**7. $D_1 = 5$ sachant somme paire.** On « retourne » le conditionnement avec Bayes, en réutilisant les résultats des questions 3 et 6 et $P(D_1 = 5) = 1/6$ :

$$
P(D_1 = 5 \mid S \text{ paire}) = \frac{P(S \text{ paire} \mid D_1 = 5)\,P(D_1 = 5)}{P(S \text{ paire})} = \frac{\frac{3}{5} \times \frac{1}{6}}{\frac{1}{2}} = \frac{3}{30} \times 2 = \frac{1}{5}
$$

*Vérification par comptage :* parmi les 15 cases de somme paire, 3 ont $D_1 = 5$ ; $3/15 = 1/5$ ✓.

> [!warn] $P(A \mid B) \ne P(B \mid A)$
> Ici $P(S \text{ paire} \mid D_1 = 5) = 3/5$ mais $P(D_1 = 5 \mid S \text{ paire}) = 1/5$. Confondre les deux est l’erreur la plus fréquente en probabilités.

## Exercice 2 — Mot de passe

> [!enonce] Exercice 2
> Un mot de passe a 5 caractères alphanumériques ; une machine teste $10^6$ possibilités par seconde. Probabilité de le trouver en moins de 2 minutes ? Et si l’on sait que le dernier caractère est un chiffre ?

**Étape 1 — Compter les mots de passe possibles.** « Alphanumérique » = minuscules a…z (26) + majuscules A…Z (26) + chiffres 0…9 (10) = **62 caractères**. Chacune des 5 positions a 62 choix, indépendamment des autres :

$$
N = 62 \times 62 \times 62 \times 62 \times 62 = 62^5 = 916\,132\,832
$$

**Étape 2 — Ce que la machine teste en 2 minutes.** 2 minutes = 120 secondes :

$$
10^6 \times 120 = 1{,}2 \times 10^8 = 120\,000\,000 \text{ mots de passe}
$$

**Étape 3 — La probabilité.** Le mot de passe a été choisi au hasard, uniformément. La machine essaie 120 millions de mots de passe **différents** ; la probabilité que le bon soit parmi eux est la proportion couverte :

$$
P = \frac{120\,000\,000}{916\,132\,832} \approx 0{,}131 = 13{,}1\,\%
$$

**Si le dernier caractère est un chiffre.** La dernière position n’a plus que 10 choix au lieu de 62 :

$$
N' = 62^4 \times 10 = 147\,763\,360, \qquad P' = \frac{120\,000\,000}{147\,763\,360} \approx 81{,}2\,\%
$$

> [!tip] Ce qu’il faut en retenir
> Une seule information partielle divise l’espace de recherche par $62 / 10 = 6{,}2$ et fait passer la probabilité de 13 % à 81 %. C’est pourquoi les règles du type « une majuscule au début, un chiffre à la fin » affaiblissent les mots de passe : l’attaquant les connaît aussi.

## Exercice 3 — Paradoxe des anniversaires

> [!enonce] Exercice 3
> Combien de personnes faut-il réunir pour être sûr que deux d’entre elles soient nées le même jour ? Et pour que cela arrive avec une probabilité supérieure à $1/2$ ? (On utilisera $1 + x \le e^x$.)

**Pour être sûr : le principe des tiroirs.** Avec 366 jours possibles (29 février compris), 367 personnes contiennent forcément deux personnes nées le même jour : on ne peut pas ranger 367 chaussettes dans 366 tiroirs sans en mettre deux dans le même. Sans le 29 février, 366 personnes suffisent. Avec une personne de moins, ce n’est pas garanti (chacun peut avoir son jour).

**Avec une probabilité supérieure à 1/2 — la modélisation.** On exclut le 29 février (365 jours) et on suppose les dates uniformes et indépendantes. Pour un groupe de $k$ personnes, un résultat est la liste de leurs $k$ dates :

$$
\Omega = \{1, \dots, 365\}^k, \qquad |\Omega| = 365^k
$$

**L’astuce : passer à l’événement contraire.** « Au moins deux dates identiques » est compliqué à compter (deux personnes, trois, deux paires…). Son contraire, « toutes les dates sont distinctes », est facile : 365 choix pour la première personne, 364 pour la deuxième (une date est prise), 363 pour la troisième, etc. :

$$
|\{\text{dates distinctes}\}| = 365 \times 364 \times \dots \times (365 - k + 1) \quad (k \text{ facteurs})
$$

On divise par $365^k$ en répartissant un 365 sous chaque facteur :

$$
P(\text{au moins 2 identiques}) = 1 - \frac{365}{365} \times \frac{364}{365} \times \dots \times \frac{365 - k + 1}{365} = 1 - \prod_{i=1}^{k-1}\Big(1 - \frac{i}{365}\Big)
$$

**Calcul exact.** En faisant le produit pour $k = 22$ puis $k = 23$, on trouve 0,476 puis **0,507**. Il suffit donc de **23 personnes**, ce qui surprend tout le monde (d’où le mot « paradoxe »).

**La majoration demandée.** Avec $x = -i/365$, l’inégalité $1 + x \le e^x$ donne $1 - \frac{i}{365} \le e^{-i/365}$. Tous les termes sont positifs, on peut multiplier ces inégalités entre elles :

$$
\prod_{i=1}^{k-1}\Big(1 - \frac{i}{365}\Big) \le \prod_{i=1}^{k-1} e^{-i/365} = \exp\Big(-\sum_{i=1}^{k-1}\frac{i}{365}\Big) = \exp\Big(-\frac{k(k-1)}{730}\Big) \le \exp\Big(-\frac{(k-1)^2}{730}\Big)
$$

(on a utilisé $1 + 2 + \dots + (k - 1) = k(k-1)/2$, puis $k(k - 1) \ge (k - 1)^2$). En passant à « 1 moins » ce produit :

$$
P(\text{au moins 2 identiques}) \ge 1 - \exp\Big(-\frac{(k-1)^2}{730}\Big)
$$

Cette borne dépasse $1/2$ dès que

$$
\exp\Big(-\frac{(k-1)^2}{730}\Big) \le \frac{1}{2} \iff \frac{(k-1)^2}{730} \ge \ln 2 \iff k \ge 1 + \sqrt{730 \ln 2} \approx 23{,}5
$$

Donc **24 personnes suffisent à coup sûr** d’après la majoration ; le calcul exact montre que 23 suffisent déjà (la majoration perd un peu).

> [!exam] Lien avec les fonctions de hachage
> Avec $n$ valeurs possibles, une collision apparaît avec probabilité $\ge 1/2$ après environ $\sqrt n$ tirages ($\approx 1{,}18\sqrt n$). Pour un haché de $\ell$ bits, $n = 2^\ell$ : une collision coûte environ $2^{\ell/2}$ calculs. SHA-1 (160 bits) n’offre donc que 80 bits de sécurité contre les collisions.

## Exercice 4 — Entropie d’un dé et d’une pièce

> [!enonce] Exercice 4
> Calculer l’entropie d’un lancer de dé (non pipé) et d’un lancer de pièce.

**Le dé.** $X$ = numéro de la face, $P(X = i) = 1/6$ pour les 6 faces. Les 6 termes de la somme sont identiques :

$$
H(X) = -\sum_{i=1}^{6} \frac{1}{6}\log_2\frac{1}{6} = -6 \times \frac{1}{6}\log_2\frac{1}{6} = -\log_2\frac{1}{6} = \log_2 6 \approx 2{,}585 \text{ bits}
$$

**La pièce.** $P(\text{Pile}) = P(\text{Face}) = 1/2$ :

$$
H = -2 \times \frac{1}{2}\log_2\frac{1}{2} = \log_2 2 = 1 \text{ bit}
$$

**Interprétation.** Un pile ou face, c’est exactement un bit (0 ou 1). Un dé, c’est un peu plus de 2 bits : 2 bits ne codent que 4 valeurs, 3 bits en codent 8. En regroupant plusieurs lancers dans un même code, on peut descendre en moyenne à 2,585 bits par lancer, mais jamais en dessous. Pour une loi uniforme sur $n$ valeurs, on trouve toujours $H = \log_2 n$, qui est le maximum possible.

## Exercice 5 — Entropie du français

> [!enonce] Exercice 5
> Calculer l’entropie d’un texte en français à partir des fréquences des lettres.

$X$ = la lettre lue à une position choisie au hasard dans un texte français. On prend la table de fréquences du TD 3, convertie en proportions : $p(E) = 0{,}1776$, $p(S) = 0{,}0823$, $p(A) = 0{,}0768$, etc. On calcule le terme $-p \log_2 p$ de chaque lettre puis on additionne :

| lettre | E | S | A | N | T | I | … |
|---|---|---|---|---|---|---|---|
| $p$ | 0,1776 | 0,0823 | 0,0768 | 0,0761 | 0,0730 | 0,0723 | … |
| $-p\log_2 p$ | 0,443 | 0,297 | 0,284 | 0,283 | 0,276 | 0,274 | … |

(Exemple du premier terme : $\log_2 0{,}1776 = \ln 0{,}1776 / \ln 2 \approx -2{,}493$, donc $-0{,}1776 \times (-2{,}493) \approx 0{,}443$. Les lettres de fréquence nulle, K et W dans cette table, ne comptent pas.) La somme des 24 termes donne :

$$
H(X) \approx 3{,}96 \text{ bits par lettre}
$$

**Interprétation.** Il faut environ 4 bits par lettre pour coder un texte français de façon optimale lettre par lettre, contre $\log_2 26 \approx 4{,}70$ bits si les 26 lettres étaient équiprobables. Le français est **redondant** : il contient moins d’information que son alphabet ne le permettrait. En tenant compte aussi des bigrammes, des mots et du sens, l’entropie réelle tombe vers 1 à 1,5 bit par lettre. C’est cette redondance qui rend possible la cryptanalyse statistique du TD 3.

## Exercice 6 — $H(X, Y) = H(Y) + H(X \mid Y)$

> [!enonce] Exercice 6
> Montrer que $H(X, Y) = H(Y) + H(X \mid Y)$, puis que $H(X \mid Y) \le H(X)$, avec égalité si et seulement si $X$ et $Y$ sont indépendants.

**Notations.** $p(x_i) = P(X = x_i)$, $p(y_j) = P(Y = y_j)$, $p_{i,j} = P(X = x_i \text{ et } Y = y_j)$, et $p(x_i \mid y_j) = p_{i,j} / p(y_j)$.

**Un lemme : les marginales.** $X$ prend toujours exactement une valeur, donc les événements $\{X = x_1\}, \dots, \{X = x_n\}$ découpent $\Omega$ en morceaux disjoints. L’événement $\{Y = y_j\}$ se découpe de même en $\{Y = y_j \text{ et } X = x_1\}, \dots, \{Y = y_j \text{ et } X = x_n\}$, d’où, en additionnant :

$$
p(y_j) = \sum_{i=1}^{n} p_{i,j} \qquad \text{(et de même } p(x_i) = \sum_j p_{i,j}\text{)}
$$

**La preuve de la formule.** On part de la définition de $H(X \mid Y)$ et on utilise $\log_2(a/b) = \log_2 a - \log_2 b$ :

$$
H(X \mid Y) = -\sum_{i,j} p_{i,j}\log_2\frac{p_{i,j}}{p(y_j)} = -\sum_{i,j} p_{i,j}\log_2 p_{i,j} + \sum_{i,j} p_{i,j}\log_2 p(y_j)
$$

Le premier morceau est exactement $H(X, Y)$. Dans le second, $\log_2 p(y_j)$ ne dépend pas de $i$ : on le sort de la somme sur $i$, et il reste $\sum_i p_{i,j} = p(y_j)$ par le lemme :

$$
\sum_{i,j} p_{i,j}\log_2 p(y_j) = \sum_j \log_2 p(y_j)\underbrace{\sum_i p_{i,j}}_{= p(y_j)} = \sum_j p(y_j)\log_2 p(y_j) = -H(Y)
$$

Donc $H(X \mid Y) = H(X, Y) - H(Y)$, c’est-à-dire $H(X, Y) = H(Y) + H(X \mid Y)$. En mots : « l’information du couple = l’information de $Y$ + ce que $X$ apporte en plus une fois $Y$ connu ».

**Le corollaire $H(X \mid Y) \le H(X)$, en deux étapes.**

*Étape 1 : $H(X, Y) \le H(X) + H(Y)$.* Avec le lemme, $H(X) + H(Y) = -\sum_{i,j} p_{i,j}\log_2\big(p(x_i)\,p(y_j)\big)$ (on a réécrit chaque somme simple comme une somme double). On fait la différence, puis on applique Jensen avec les poids $p_{i,j}$ (de somme 1) :

$$
H(X, Y) - H(X) - H(Y) = \sum_{i,j} p_{i,j}\log_2\frac{p(x_i)\,p(y_j)}{p_{i,j}} \le \log_2\Big(\sum_{i,j} p_{i,j}\,\frac{p(x_i)\,p(y_j)}{p_{i,j}}\Big)
$$

$$
= \log_2\Big(\sum_{i,j} p(x_i)\,p(y_j)\Big) \le \log_2\Big(\sum_i p(x_i) \times \sum_j p(y_j)\Big) = \log_2(1 \times 1) = 0
$$

(La somme ne porte que sur les $p_{i,j} > 0$, d’où le « $\le$ » de la deuxième ligne.) Il y a égalité dans Jensen si et seulement si tous les rapports $p(x_i)p(y_j)/p_{i,j}$ sont égaux ; en les sommant, leur valeur commune vaut 1, donc $p_{i,j} = p(x_i)\,p(y_j)$ : c’est exactement l’**indépendance** de $X$ et $Y$.

*Étape 2.* On combine avec la formule démontrée :

$$
H(X \mid Y) = H(X, Y) - H(Y) \le H(X) + H(Y) - H(Y) = H(X)
$$

avec égalité dans les mêmes cas, c’est-à-dire si et seulement si $X$ et $Y$ sont indépendants.

> [!tip] À retenir
> « Conditionner diminue l’entropie » : apprendre quelque chose ne peut jamais augmenter l’incertitude en moyenne.

## Exercice 7 — Sécurité parfaite et entropie

> [!enonce] Exercice 7
> Montrer que $P(x \mid y) = P(x)$ pour tout clair $x$ et tout chiffré $y$ si et seulement si $H(M) = H(M \mid C)$.

**L’idée.** Les deux conditions disent la même chose, « $M$ et $C$ sont indépendants », l’une en langage de probabilités, l’autre en langage d’entropie. On relie chacune à l’indépendance.

- **Côté probabilités.** $P(M = x \mid C = y) = P(M = x)$ pour tous $x, y$. En multipliant par $P(C = y)$, cela équivaut à $P(M = x \text{ et } C = y) = P(M = x)\,P(C = y)$ pour tous $x, y$ : c’est la définition de « $M$ et $C$ indépendants ».
- **Côté entropie.** D’après le corollaire de l’exercice 6, $H(M \mid C) = H(M)$ si et seulement si $M$ et $C$ sont indépendants.

Les deux conditions sont équivalentes à la même chose, donc équivalentes entre elles. ∎

## Exercice 8 — Vernam est parfait

> [!enonce] Exercice 8
> Montrer que le chiffrement de Vernam (masque jetable) est parfait.

**Le système.** Clairs, chiffrés et clefs sont des suites de $t$ bits : $\{0, 1\}^t$. On chiffre par $e_k(x) = x \oplus k$ (XOR bit à bit). La clef $K$ est **uniforme** ($P(K = k) = 2^{-t}$ pour chacune des $2^t$ clefs) et **indépendante** de $M$. On veut montrer $P(M = x \mid C = y) = P(M = x)$.

**Étape 1 — $P(C = y \mid M = x)$.** Si le clair est $x$, on obtient le chiffré $y$ si et seulement si la clef vaut $k = x \oplus y$ (car $x \oplus k = y \iff k = x \oplus y$, en faisant XOR $x$ des deux côtés). Il y a donc **une seule** clef qui convient. Comme $K$ est indépendante de $M$ :

$$
P(C = y \mid M = x) = P(K = x \oplus y) = 2^{-t}
$$

Ce résultat **ne dépend pas de $x$** : c’est le point clé.

**Étape 2 — $P(C = y)$.** Par les probabilités totales, en découpant selon la valeur du clair :

$$
P(C = y) = \sum_x P(C = y \mid M = x)\,P(M = x) = 2^{-t}\sum_x P(M = x) = 2^{-t} \times 1 = 2^{-t}
$$

Le chiffré est uniforme, **quelle que soit la loi du clair**.

**Étape 3 — Bayes.** On retourne le conditionnement :

$$
P(M = x \mid C = y) = \frac{P(C = y \mid M = x)\,P(M = x)}{P(C = y)} = \frac{2^{-t}\,P(M = x)}{2^{-t}} = P(M = x)
$$

C’est la définition de la sécurité parfaite. ∎

*Autre preuve, par le théorème de Shannon du cours :* $|K| = |C| = |M|$, les clefs sont équiprobables, et pour chaque couple $(x, y)$ il existe une unique clef ($x \oplus y$) qui envoie $x$ sur $y$.

> [!warn] Les trois hypothèses
> La preuve utilise que la clef est **uniforme**, **indépendante** du clair et utilisée **une seule fois** (le modèle chiffre un seul message). Si l’une de ces hypothèses tombe, la preuve tombe aussi : réutiliser le masque permet de calculer $x_1 \oplus x_2 = y_1 \oplus y_2$.

## Exercice 9 — César n’est pas parfait

> [!enonce] Exercice 9
> Montrer que le chiffrement de César n’est pas parfait.

**Attention au modèle.** Si l’on chiffre **une seule lettre** avec une clef uniforme parmi 26, César est parfait : c’est exactement Vernam modulo 26 (pour chaque couple clair/chiffré, une unique clef). Ce qui n’est pas parfait, c’est César tel qu’on l’utilise : **la même clef pour tout un message**.

**Contre-exemple.** Prenons des messages de 2 lettres, et supposons que le clair AB ait une probabilité non nulle (par exemple, loi uniforme sur tous les couples de lettres). On observe le chiffré CC. Un décalage déplace toutes les lettres de la même quantité, donc **deux lettres différentes restent différentes** après chiffrement. A et B sont différentes, leurs chiffrés aussi : AB ne peut jamais donner CC. Donc

$$
P(M = \text{AB} \mid C = \text{CC}) = 0 \ne P(M = \text{AB}) > 0
$$

La sécurité parfaite exige l’égalité pour **tous** les couples ; elle est violée ici. ∎

**Argument par comptage.** Pour des messages de $n \ge 2$ lettres, il y a $26$ clefs mais $26^n$ clairs : $|K| = 26 < 26^n = |M|$. Or un lemme du cours dit qu’un système parfait vérifie $|K| \ge |M|$ (pour une loi qui donne une probabilité non nulle à tous les clairs). Pas assez de clefs, donc pas de sécurité parfaite.

> [!tip] Ce que révèle César
> Le chiffré de César révèle les **différences** entre lettres. C’est cette fuite qui permet la recherche exhaustive du TD 3 : parmi les 26 déchiffrements, un seul « ressemble à du français ».

## Exercice 10 — Calcul complet d’entropies

> [!enonce] Exercice 10
> $M = \{a, b, c\}$, $C = \{1, 2, 3, 4\}$, $K = \{k_1, k_2, k_3\}$. Les clefs sont équiprobables et indépendantes du clair ; $P(a) = 1/2$, $P(b) = 1/3$, $P(c) = 1/6$. La table de chiffrement est donnée ci-dessous. Calculer $H(M)$, $H(K)$, $H(C)$, $H(K \mid C)$, $H(M \mid C)$.

```grid
%% Table de chiffrement : la case (clef, clair) donne le chiffré
head: a b c
side: k1 k2 k3
1 2 3
2 3 4
3 4 1
```

**$H(M)$ et $H(K)$.** On applique la définition, en écrivant $-\log_2(1/n) = \log_2 n$ :

$$
H(M) = -\frac{1}{2}\log_2\frac{1}{2} - \frac{1}{3}\log_2\frac{1}{3} - \frac{1}{6}\log_2\frac{1}{6} = \frac{1}{2} + \frac{\log_2 3}{3} + \frac{\log_2 6}{6} \approx 0{,}5 + 0{,}528 + 0{,}431 = 1{,}459 \text{ bit}
$$

$$
H(K) = \log_2 3 \approx 1{,}585 \text{ bit} \quad \text{(loi uniforme sur 3 clefs)}
$$

**La loi de $C$.** Chaque case (clef $k$, clair $m$) du tableau a la probabilité $P(K = k)\,P(M = m) = \frac{1}{3}P(m)$, grâce à l’indépendance. Pour obtenir $P(C = y)$, on additionne toutes les cases qui donnent le chiffré $y$ :

| $y$ | cases qui donnent $y$ | $P(C = y)$ |
|---|---|---|
| 1 | $(k_1, a)$, $(k_3, c)$ | $\frac{1}{3}\big(\frac{1}{2} + \frac{1}{6}\big) = \frac{2}{9} = \frac{4}{18}$ |
| 2 | $(k_1, b)$, $(k_2, a)$ | $\frac{1}{3}\big(\frac{1}{3} + \frac{1}{2}\big) = \frac{5}{18}$ |
| 3 | $(k_1, c)$, $(k_2, b)$, $(k_3, a)$ | $\frac{1}{3}\big(\frac{1}{6} + \frac{1}{3} + \frac{1}{2}\big) = \frac{1}{3} = \frac{6}{18}$ |
| 4 | $(k_2, c)$, $(k_3, b)$ | $\frac{1}{3}\big(\frac{1}{6} + \frac{1}{3}\big) = \frac{1}{6} = \frac{3}{18}$ |

*Vérification :* $\frac{4 + 5 + 6 + 3}{18} = 1$ ✓. Puis :

$$
H(C) = -\frac{2}{9}\log_2\frac{2}{9} - \frac{5}{18}\log_2\frac{5}{18} - \frac{1}{3}\log_2\frac{1}{3} - \frac{1}{6}\log_2\frac{1}{6} \approx 0{,}482 + 0{,}513 + 0{,}528 + 0{,}431 = 1{,}955 \text{ bit}
$$

**$H(K \mid C)$.** Le cours donne, quand $M$ et $K$ sont indépendants, $H(K \mid C) = H(K) + H(M) - H(C)$.

*Pourquoi cette formule ?* Le couple (clef, clair) détermine le chiffré, et le couple (clef, chiffré) détermine le clair. Connaître $(K, C)$ revient donc à connaître $(K, M)$ : $H(K, C) = H(K, M) = H(K) + H(M)$ (indépendance). Ensuite $H(K \mid C) = H(K, C) - H(C)$ par l’exercice 6.

$$
H(K \mid C) \approx 1{,}585 + 1{,}459 - 1{,}955 = 1{,}089 \text{ bit}
$$

**$H(M \mid C)$.** On calcule la loi du clair **pour chaque chiffré observé**, avec $P(m \mid y) = P(m \text{ et } y) / P(y)$. Exemple pour $y = 1$ : la seule case qui donne 1 avec le clair $a$ est $(k_1, a)$, de probabilité $\frac{1}{3} \times \frac{1}{2} = \frac{1}{6}$, donc

$$
P(a \mid 1) = \frac{1/6}{2/9} = \frac{9}{12} = \frac{3}{4}
$$

On fait de même pour toutes les cases, puis on calcule l’entropie de chaque ligne :

| $y$ | $P(a \mid y)$ | $P(b \mid y)$ | $P(c \mid y)$ | $H(M \mid C = y)$ |
|---|---|---|---|---|
| 1 | 3/4 | 0 | 1/4 | 0,811 |
| 2 | 3/5 | 2/5 | 0 | 0,971 |
| 3 | 1/2 | 1/3 | 1/6 | 1,459 |
| 4 | 0 | 2/3 | 1/3 | 0,918 |

$H(M \mid C)$ est la **moyenne** de ces entropies, pondérée par la probabilité de chaque chiffré :

$$
H(M \mid C) = \sum_y P(y)\,H(M \mid C = y) = \frac{2}{9}(0{,}811) + \frac{5}{18}(0{,}971) + \frac{1}{3}(1{,}459) + \frac{1}{6}(0{,}918) \approx 1{,}089 \text{ bit}
$$

**Conclusion.** $H(M \mid C) \approx 1{,}089 < 1{,}459 = H(M)$ : voir le chiffré diminue l’incertitude sur le clair, donc **le système n’est pas parfait**. On le voit aussi directement : si $C = 1$, on sait que le clair n’est pas $b$.

On remarque $H(K \mid C) = H(M \mid C)$. C’est normal ici : une fois $C$ connu, chaque clef possible donne un seul clair et réciproquement (dans chaque colonne du tableau, les chiffrés sont tous différents), donc deviner la clef revient à deviner le clair.

## Exercice 11 — $H(K \mid C) \ge H(M \mid C)$ et $H(K) \ge H(M)$

> [!enonce] Exercice 11
> Montrer que $H(K \mid C) \ge H(M \mid C)$ pour tout cryptosystème. En cas de confidentialité parfaite ($H(M \mid C) = H(M)$), montrer que $H(K) \ge H(C)$ et $H(K) \ge H(M)$. Quelle est la signification de ce résultat ?

**$H(K \mid C) \ge H(M \mid C)$ pour tout cryptosystème.** On s’appuie sur la règle de l’exercice 6, $H(X, Y) = H(Y) + H(X \mid Y)$, appliquée à des triplets.

- Connaissant $K$ et $C$, on calcule $M = d_K(C)$ : il ne reste aucune incertitude sur $M$, donc $H(M \mid K, C) = 0$, et $H(M, K, C) = H(K, C) + H(M \mid K, C) = H(K, C)$.
- D’autre part, $H(M, K, C) = H(M, C) + H(K \mid M, C) \ge H(M, C)$, car une entropie est toujours $\ge 0$.

Donc $H(K, C) \ge H(M, C)$. On retranche $H(C)$ des deux côtés (exercice 6 : $H(K, C) - H(C) = H(K \mid C)$, idem pour $M$) :

$$
H(K \mid C) \ge H(M \mid C)
$$

*En mots :* retrouver la clef permet de retrouver le clair, l’inverse n’est pas toujours vrai. La clef est donc toujours au moins aussi difficile à deviner que le message.

**Cas parfait : $H(K) \ge H(M)$.** Si $H(M \mid C) = H(M)$, on enchaîne l’inégalité précédente et « conditionner diminue l’entropie » (exercice 6) :

$$
H(M) = H(M \mid C) \le H(K \mid C) \le H(K)
$$

**Cas parfait : $H(K) \ge H(C)$.** En système parfait, $M$ et $C$ sont indépendants (exercice 7), donc $H(C) = H(C \mid M)$. Une fois $M$ connu, le chiffré n’est plus qu’une fonction de la clef ($C = e_K(M)$), et appliquer une fonction ne crée pas d’information : $H(C \mid M) \le H(K \mid M)$. Enfin $K$ et $M$ sont indépendants, donc $H(K \mid M) = H(K)$. Bilan :

$$
H(C) = H(C \mid M) \le H(K \mid M) = H(K)
$$

**Signification.**

> [!exam] Le théorème de Shannon (1949)
> Pour un chiffrement parfait, **la clef doit contenir au moins autant d’information que le message**. Concrètement : il faut une clef aléatoire au moins aussi longue que le message, et ne jamais la réutiliser. C’est le masque jetable, et c’est pourquoi la sécurité parfaite est si peu pratique ; les systèmes modernes (AES, RSA) se contentent d’une sécurité **calculatoire** (impossible à casser en temps raisonnable).

## Bilan du TD 4

| Notion | Résultat clé | Exemple du TD |
|---|---|---|
| Conditionnelle | $P(A \mid B) = P(A \cap B)/P(B)$ ; Bayes pour retourner | dés : 3/5 contre 1/5 |
| Mot de passe | probabilité = essais / taille de l’espace | $62^5 \approx 9 \times 10^8$ : 13,1 %, puis 81,2 % |
| Anniversaires | $1 - \prod(1 - i/n)$ ; collision après $\approx \sqrt n$ tirages | 23 personnes |
| Entropie | $H = -\sum p_i \log_2 p_i \le \log_2 n$ | dé 2,585 ; pièce 1 ; français 3,96 |
| Chaînage | $H(X, Y) = H(Y) + H(X \mid Y)$ ; $H(X \mid Y) \le H(X)$ | preuve par Jensen |
| Cryptosystème | $H(K \mid C) = H(K) + H(M) - H(C)$ ; $H(K \mid C) \ge H(M \mid C)$ | ex. 10 : 1,089 bit |
| Parfait | $H(M \mid C) = H(M)$, impose $H(K) \ge H(M)$ | Vernam oui ; César (même clef sur plusieurs lettres) non |
