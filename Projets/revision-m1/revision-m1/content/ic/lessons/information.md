## Pourquoi des probabilités en cryptographie ?

Les chapitres précédents ont montré des systèmes cassés par l’analyse des fréquences. Une question naturelle se pose : **existe-t-il un chiffrement impossible à casser**, même pour un attaquant qui aurait une puissance de calcul illimitée ? Pour y répondre, Claude Shannon (années 1940) a formalisé ce que veut dire « le chiffré ne donne aucune information sur le clair ». Il faut pour cela deux outils : les **probabilités** (pour décrire l’incertitude de l’attaquant) et l’**entropie** (pour mesurer une quantité d’information). Ce chapitre les présente depuis le début, puis démontre que le **masque jetable** est parfaitement sûr.

## Trois notions de sécurité

- **calculatoire** : le meilleur algorithme d’attaque connu demande trop de calculs (par exemple, la recherche exhaustive sur $2^{128}$ clefs est hors de portée) ;
- **prouvable** : casser le système est équivalent à résoudre un problème réputé difficile (factoriser de grands nombres) ;
- **inconditionnelle** : le système résiste à un attaquant de puissance de calcul **illimitée**.

Aucun chiffrement historique par substitution n’est même calculatoirement sûr. La notion étudiée ici, la **sécurité parfaite** (Shannon), est une sécurité inconditionnelle.

## Rappels de probabilités, depuis le début

### Espace probabilisé fini

On lance une expérience aléatoire (un dé, une pièce). L’ensemble des résultats possibles est l’**univers** $S$. Chaque résultat $s$ a une probabilité $p(s) \ge 0$, et la somme vaut 1. Un **événement** $E$ est un ensemble de résultats ; sa probabilité est la somme des probabilités de ses résultats.

- $p(S) = 1$ ; $p(E \cup F) = p(E) + p(F)$ si $E$ et $F$ sont **disjoints** (ne peuvent pas arriver ensemble).
- En cas d’**équiprobabilité** (tous les résultats ont la même chance) : $p(E) = \dfrac{|E|}{|S|}$ (« cas favorables sur cas possibles »).

### Probabilité conditionnelle

**L’idée** : on apprend une information ($F$ est arrivé) ; comment cela change-t-il la probabilité de $E$ ? On restreint l’univers aux résultats de $F$ :

$$
p(E \mid F) = \frac{p(E \cap F)}{p(F)}
$$

(« probabilité de $E$ sachant $F$ »). Deux événements sont **indépendants** si savoir l’un ne change rien sur l’autre : $p(E \mid F) = p(E)$, c’est-à-dire $p(E \cap F) = p(E)\,p(F)$.

> [!thm] Théorème de Bayes
> $$
> p(E \mid F) = \frac{p(F \mid E)\, p(E)}{p(F)}
> $$
> Il permet de « retourner » un conditionnement. Il découle directement de la définition : $p(E \cap F) = p(E \mid F)\,p(F) = p(F \mid E)\,p(E)$.

> [!warn] $p(E \mid F) \neq p(F \mid E)$
> C’est l’erreur la plus courante. Exemple : la probabilité qu’un malade tousse est grande ; la probabilité qu’une personne qui tousse soit gravement malade est faible.

### Espérance et variance

- L’**espérance** $E(X) = \sum_i x_i\, p(X = x_i)$ est la valeur moyenne de $X$ sur un grand nombre d’essais. Elle est linéaire : $E(aX + bY) = aE(X) + bE(Y)$.
- La **variance** $\mathrm{Var}(X) = E\big((X - E(X))^2\big) = E(X^2) - E(X)^2$ mesure la dispersion autour de la moyenne ; l’**écart-type** est $\sigma = \sqrt{\mathrm{Var}(X)}$.
- **Bienaymé-Tchebychev** : $p\big(|X - \mu| \ge \lambda \sigma\big) \le \dfrac{1}{\lambda^2}$ (il est rare de s’écarter de la moyenne de plusieurs écarts-types).

> [!ex] Un dé à 6 faces et un dé à 5 faces (TD 4)
> On lance les deux : $6 \times 5 = 30$ issues équiprobables.
> - **Somme = 8** : (3,5), (4,4), (5,3), (6,2), soit $4/30 = 2/15$.
> - **Somme paire** : les deux dés ont la même parité ; deux pairs : $3 \times 2 = 6$ cas, deux impairs : $3 \times 3 = 9$ cas : $15/30 = 1/2$.
> - **Différents et somme paire** : on retire les 5 doubles des 15 cas : $10/30 = 1/3$.
> - $p(\text{somme} = 8 \mid \text{1er} = 5) = 1/5$ (un seul cas, (5,3), parmi les 5 où le 1er vaut 5).
> - $p(\text{paire} \mid \text{1er} = 5) = 3/5$ (il faut un 2e dé impair) : différent de $1/2$, les événements **ne sont pas indépendants**.
> - Par Bayes : $p(\text{1er} = 5 \mid \text{paire}) = \dfrac{(3/5)(1/6)}{1/2} = \dfrac15$. (Vérification : parmi les 15 cas de somme paire, 3 ont un premier dé égal à 5.)

### Le paradoxe des anniversaires

**Question** : dans un groupe de $k$ personnes, quelle est la probabilité que deux aient le même anniversaire ?

**L’astuce** : calculer le contraire, « toutes les dates sont **différentes** ». La 1re personne a 365 choix, la 2e doit éviter 1 date (364 choix), la 3e en éviter 2… :

$$
p(\text{toutes différentes}) = \frac{365 \times 364 \times \dots \times (365 - k + 1)}{365^k} = \prod_{i=1}^{k-1}\left(1 - \frac{i}{365}\right)
$$

Avec l’inégalité $1 + x \le e^x$, chaque facteur est au plus $e^{-i/365}$, d’où $p \le e^{-(1 + 2 + \dots + (k-1))/365} = e^{-k(k-1)/730}$. Cette probabilité passe sous $1/2$ dès que $k(k-1) > 730 \ln 2 \approx 506$, soit **$k = 23$** (le calcul exact donne 0,507 pour 23 personnes). Pour être **certain**, il faut 366 personnes (principe des tiroirs, sans le 29 février).

> [!tip] Le lien avec le hachage
> Avec $n$ valeurs possibles, une collision apparaît avec une bonne probabilité après environ $\sqrt n$ tirages. Pour une empreinte de $\ell$ bits ($n = 2^\ell$), trouver une collision coûte environ $2^{\ell/2}$ essais : c’est l’**attaque des anniversaires** (chapitre sur le hachage).

## L’entropie : mesurer l’information

### L’intuition par les questions

**Combien de questions oui/non faut-il pour deviner le résultat d’une expérience ?** Pour un dé équilibré à 4 faces, deux questions suffisent (« est-ce 1 ou 2 ? », puis « est-ce le premier ? ») : l’information vaut **2 bits** (00, 01, 10, 11).

Pour un dé **pipé** dont les faces A, B, C, D sortent avec les probabilités $\frac12, \frac14, \frac18, \frac18$, on peut faire mieux en moyenne : on demande d’abord « est-ce A ? » (une chance sur deux de finir tout de suite), puis « est-ce B ? », etc.

```svg Code préfixe pour le dé pipé : les résultats fréquents ont des codes courts
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 220" width="520">
<path d="M80,30 L40,90" class="ln"/><path d="M80,30 L140,90" class="ln"/>
<path d="M140,90 L100,150" class="ln"/><path d="M140,90 L200,150" class="ln"/>
<path d="M200,150 L160,205" class="ln"/><path d="M200,150 L240,205" class="ln"/>
<circle cx="80" cy="30" r="8" class="box"/><circle cx="140" cy="90" r="8" class="box"/><circle cx="200" cy="150" r="8" class="box"/>
<circle cx="40" cy="90" r="16" class="acc"/><text x="40" y="95" text-anchor="middle">A</text>
<circle cx="100" cy="150" r="16" class="acc"/><text x="100" y="155" text-anchor="middle">B</text>
<circle cx="160" cy="205" r="14" class="acc"/><text x="160" y="210" text-anchor="middle">C</text>
<circle cx="240" cy="205" r="14" class="acc"/><text x="240" y="210" text-anchor="middle">D</text>
<text x="52" y="58" class="small">0</text><text x="115" y="58" class="small">1</text><text x="112" y="118" class="small">0</text><text x="175" y="118" class="small">1</text><text x="172" y="178" class="small">0</text><text x="225" y="178" class="small">1</text>
<text x="290" y="60" class="mono">A : 0     (p = 1/2)</text>
<text x="290" y="85" class="mono">B : 10    (p = 1/4)</text>
<text x="290" y="110" class="mono">C : 110   (p = 1/8)</text>
<text x="290" y="135" class="mono">D : 111   (p = 1/8)</text>
<text x="290" y="170" class="small">longueur moyenne :</text>
<text x="290" y="188" class="small">1/2·1 + 1/4·2 + 1/8·3 + 1/8·3 = 1,75 bit</text>
</svg>
```

En moyenne, $\frac12 \cdot 1 + \frac14 \cdot 2 + \frac18 \cdot 3 + \frac18 \cdot 3 = \frac74$ bits : **moins de 2**. On remarque qu’un résultat de probabilité $p_i$ reçoit un code de $-\log_2 p_i$ bits : $\frac12 \to 1$ bit, $\frac14 \to 2$ bits, $\frac18 \to 3$ bits. Un événement **rare** apporte **plus** d’information (il est plus surprenant).

> [!def] Entropie
> Pour une variable aléatoire $X$ dont les valeurs ont les probabilités $p_1, \dots, p_n$ :
> $$
> H(X) = -\sum_{i=1}^{n} p_i \log_2 p_i
> $$
> C’est la **quantité d’information** moyenne apportée par $X$ : le nombre minimal moyen de bits nécessaires pour coder une valeur de $X$. (Par convention, $0 \log_2 0 = 0$.)

**Lecture de la formule** : $-\log_2 p_i$ est l’information (la « surprise ») apportée par le résultat $i$ ; on en fait la **moyenne**, pondérée par les probabilités. Rappel : $\log_2 x = \ln x / \ln 2$, $\log_2 2^k = k$, $\log_2(1/x) = -\log_2 x$.

> [!thm] Majoration
> $$
> 0 \le H(X) \le \log_2 n
> $$
> - $H(X) = 0$ si et seulement si $X$ est **certaine** (une valeur de probabilité 1 : aucune surprise) ;
> - $H(X) = \log_2 n$ si et seulement si la loi est **uniforme** (toutes les valeurs également probables : incertitude maximale).

```svg Entropie d’une pièce qui tombe sur pile avec la probabilité p
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 230" width="500"><path d="M50,190 L360,190" class="ln"/><path d="M50,190 L50,25" class="ln"/><path d="M50.0,190.0 L53.0,177.9 L56.0,168.8 L59.0,160.8 L62.0,153.7 L65.0,147.0 L68.0,140.9 L71.0,135.1 L74.0,129.7 L77.0,124.5 L80.0,119.7 L83.0,115.0 L86.0,110.6 L89.0,106.4 L92.0,102.4 L95.0,98.5 L98.0,94.9 L101.0,91.3 L104.0,88.0 L107.0,84.8 L110.0,81.7 L113.0,78.8 L116.0,76.0 L119.0,73.3 L122.0,70.7 L125.0,68.3 L128.0,66.0 L131.0,63.8 L134.0,61.7 L137.0,59.7 L140.0,57.8 L143.0,56.0 L146.0,54.3 L149.0,52.8 L152.0,51.3 L155.0,49.9 L158.0,48.6 L161.0,47.4 L164.0,46.3 L167.0,45.3 L170.0,44.4 L173.0,43.5 L176.0,42.8 L179.0,42.1 L182.0,41.6 L185.0,41.1 L188.0,40.7 L191.0,40.4 L194.0,40.2 L197.0,40.0 L200.0,40.0 L203.0,40.0 L206.0,40.2 L209.0,40.4 L212.0,40.7 L215.0,41.1 L218.0,41.6 L221.0,42.1 L224.0,42.8 L227.0,43.5 L230.0,44.4 L233.0,45.3 L236.0,46.3 L239.0,47.4 L242.0,48.6 L245.0,49.9 L248.0,51.3 L251.0,52.8 L254.0,54.3 L257.0,56.0 L260.0,57.8 L263.0,59.7 L266.0,61.7 L269.0,63.8 L272.0,66.0 L275.0,68.3 L278.0,70.7 L281.0,73.3 L284.0,76.0 L287.0,78.8 L290.0,81.7 L293.0,84.8 L296.0,88.0 L299.0,91.3 L302.0,94.9 L305.0,98.5 L308.0,102.4 L311.0,106.4 L314.0,110.6 L317.0,115.0 L320.0,119.7 L323.0,124.5 L326.0,129.7 L329.0,135.1 L332.0,140.9 L335.0,147.0 L338.0,153.7 L341.0,160.8 L344.0,168.8 L347.0,177.9 L350.0,190.0" class="ln-acc"/><path d="M200,190 L200,40" class="ln dash"/><text x="50" y="208" text-anchor="middle" class="small">0</text><text x="200" y="208" text-anchor="middle" class="small">1/2</text><text x="350" y="208" text-anchor="middle" class="small">1</text><text x="370" y="194" class="small">p</text><text x="40" y="44" text-anchor="end" class="small">1</text><text x="40" y="194" text-anchor="end" class="small">0</text><text x="58" y="30" class="small">H (bits)</text><text x="210" y="34" class="small t-acc">maximum : pièce équilibrée</text><text x="370" y="120" class="small">p = 0 ou 1 :</text><text x="370" y="136" class="small">aucune surprise,</text><text x="370" y="152" class="small">H = 0</text></svg>
```

| Expérience | Entropie |
|---|---|
| pièce équilibrée | 1 bit |
| dé à 6 faces équilibré | $\log_2 6 \approx 2{,}585$ bits |
| dé tétraédrique pipé ci-dessus | 1,75 bit |
| lettre d’un texte français (fréquences usuelles) | ≈ 3,96 bits (au lieu de $\log_2 26 \approx 4{,}7$) |

Le français est **redondant** : ses lettres apportent moins d’information que des lettres tirées au hasard. C’est cette redondance qu’exploite l’analyse fréquentielle.

## Entropie de deux variables

Quand on observe deux variables $X$ et $Y$ (par exemple le clair et le chiffré), on définit :

- l’**entropie conjointe**, l’information du couple : $H(X, Y) = -\sum_{i,j} p(x_i, y_j) \log_2 p(x_i, y_j)$ ;
- l’**entropie conditionnelle**, l’information que $X$ apporte **encore** quand on connaît déjà $Y$ :
$$
H(X \mid Y) = \sum_j p(y_j)\, H(X \mid Y = y_j) = -\sum_{i,j} p(x_i, y_j) \log_2 p(x_i \mid y_j)
$$

```svg L’information du couple = l’information de Y + ce que X apporte en plus
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 200" width="500">
<circle cx="190" cy="100" r="80" class="box2" style="fill-opacity:0.7"/>
<circle cx="300" cy="100" r="80" class="acc" style="fill-opacity:0.6"/>
<text x="150" y="105" text-anchor="middle">H(X | Y)</text>
<text x="245" y="105" text-anchor="middle" class="small">commun</text>
<text x="340" y="105" text-anchor="middle">H(Y | X)</text>
<text x="130" y="30" text-anchor="middle" class="small">H(X)</text><text x="360" y="30" text-anchor="middle" class="small">H(Y)</text>
<text x="245" y="195" text-anchor="middle" class="small">l’ensemble des deux disques : H(X, Y)</text>
</svg>
```

> [!thm] Relations fondamentales
> $$
> H(X, Y) = H(Y) + H(X \mid Y) \qquad H(X \mid Y) \le H(X) \qquad H(X, Y) \le H(X) + H(Y)
> $$
> Les deux inégalités sont des égalités **si et seulement si** $X$ et $Y$ sont **indépendantes**.

**Lecture** : « l’information du couple = l’information de $Y$ + ce que $X$ apporte de nouveau une fois $Y$ connu ». Et connaître $Y$ ne peut que **diminuer** l’incertitude sur $X$ (ou la laisser identique si $Y$ ne dit rien de $X$).

## Cryptosystème probabilisé

On munit les clairs d’une loi $p_P$ (par exemple les fréquences de la langue) et les clefs d’une loi $p_K$ (souvent uniforme), **indépendantes** (on choisit la clef sans regarder le message). Elles déterminent la loi du chiffré :

$$
p(C = y) = \sum_{k \,:\, y \in e_k(\mathcal{P})} p_K(k)\; p_P\big(d_k(y)\big)
$$

(on additionne, sur toutes les clefs qui peuvent produire $y$, la probabilité de cette clef fois celle du clair correspondant).

> [!thm] Équivoque sur la clef
> Si $P$ et $K$ sont indépendantes :
> $$
> H(K \mid C) = H(K) + H(P) - H(C)
> $$

**Pourquoi** : le clair et la clef déterminent le chiffré, et la clef et le chiffré déterminent le clair. Donc $(K, C)$ contient la même information que $(K, P, C)$, elle-même la même que $(K, P)$. Ainsi $H(K, C) = H(K, P) = H(K) + H(P)$ (indépendance), puis $H(K \mid C) = H(K, C) - H(C)$.

> [!ex] TD 4, exercice 10
> **Données** : trois clairs $a, b, c$ de probabilités $\frac12, \frac13, \frac16$ ; trois clefs équiprobables ($\frac13$ chacune) ; $k_1$ chiffre a, b, c en 1, 2, 3 ; $k_2$ en 2, 3, 4 ; $k_3$ en 3, 4, 1.
>
> **1. Loi du chiffré.** Pour chaque chiffré, on liste les couples (clair, clef) qui le produisent et on additionne $p(\text{clair}) \times p(\text{clef})$ :
> - $C = 1$ : $(a, k_1)$ et $(c, k_3)$ : $\frac12 \cdot \frac13 + \frac16 \cdot \frac13 = \frac16 + \frac1{18} = \frac29$ ;
> - $C = 2$ : $(b, k_1)$ et $(a, k_2)$ : $\frac19 + \frac16 = \frac5{18}$ ;
> - $C = 3$ : $(c, k_1)$, $(b, k_2)$, $(a, k_3)$ : $\frac1{18} + \frac19 + \frac16 = \frac13$ ;
> - $C = 4$ : $(c, k_2)$ et $(b, k_3)$ : $\frac1{18} + \frac19 = \frac16$.
>
> (Contrôle : $\frac29 + \frac5{18} + \frac13 + \frac16 = 1$ ✓.)
>
> **2. Les entropies.** $H(P) = \frac12 \log_2 2 + \frac13 \log_2 3 + \frac16 \log_2 6 \approx 0{,}5 + 0{,}528 + 0{,}431 = 1{,}459$ ; $H(K) = \log_2 3 \approx 1{,}585$ (trois clefs équiprobables) ; $H(C) \approx 1{,}955$ (même formule avec la loi du chiffré).
>
> **3. Équivoque** : $H(K \mid C) = 1{,}585 + 1{,}459 - 1{,}955 \approx 1{,}089$. Ici $H(P \mid C)$ vaut aussi 1,089, car connaître le chiffré et le clair revient à connaître la clef.
>
> **4. Conclusion** : $H(P \mid C) = 1{,}089 < H(P) = 1{,}459$, donc voir le chiffré **réduit** l’incertitude sur le clair : le système n’est pas parfait. Exemple concret : si $C = 1$, le clair ne peut pas être $b$ (aucune clef n’envoie $b$ sur 1).

## La sécurité parfaite

> [!def] Sécurité parfaite (Shannon)
> Le cryptosystème est à sécurité parfaite si, pour tout clair $x$ et tout chiffré $y$ :
> $$
> p(P = x \mid C = y) = p(P = x)
> $$
> Voir le chiffré ne change **en rien** ce que l’attaquant sait du clair. De manière équivalente : $P$ et $C$ sont indépendants, ou encore $H(P \mid C) = H(P)$.

> [!thm] Conditions
> - En sécurité parfaite (avec $p_C(y) > 0$ pour tout $y$) : $|\mathcal{K}| \ge |\mathcal{C}| \ge |\mathcal{P}|$ : **il faut au moins autant de clefs que de messages**.
> - **Théorème de Shannon** : si $|\mathcal{K}| = |\mathcal{C}| = |\mathcal{P}|$, le système est à sécurité parfaite **si et seulement si** toutes les clefs sont **équiprobables** et, pour tout couple $(x, y)$, il existe **une unique** clef $k$ telle que $e_k(x) = y$.
> - En sécurité parfaite, $H(K) \ge H(P)$ : la clef doit contenir au moins autant d’information que le message.

**Pourquoi au moins autant de clefs que de chiffrés** : fixons un clair $x$. Pour la sécurité parfaite, **chaque** chiffré $y$ doit être possible à partir de $x$ (sinon, voir $y$ éliminerait $x$, et $p(P = x \mid C = y) = 0 \neq p(P = x)$). Il faut donc une clef différente pour chaque $y$ : $|\mathcal K| \ge |\mathcal C|$.

### Le masque jetable est parfait

Sur des messages de $t$ bits, $e_k(x) = x \oplus k$ avec une clef $k$ **uniforme** sur $\{0,1\}^t$.

1. Pour un clair $x$ fixé, on obtient $y$ si et seulement si la clef est $k = x \oplus y$ : elle est **unique**.
2. Donc $p(C = y \mid P = x) = p(K = x \oplus y) = 2^{-t}$, **qui ne dépend pas de $x$**.
3. Par les probabilités totales, $p(C = y) = \sum_x 2^{-t}\, p(P = x) = 2^{-t}$ : le chiffré est **uniforme**, quelle que soit la loi du clair.
4. Par Bayes : $p(P = x \mid C = y) = \dfrac{2^{-t}\, p(P = x)}{2^{-t}} = p(P = x)$. C’est la sécurité parfaite. ∎

```grid
%% Masque jetable sur 2 bits : chaque case donne le chiffré x ⊕ k ; chaque chiffré apparaît une seule fois par ligne
head: x\k 00 01 10 11
00 00 01 10 11
01 01 00 11 10
10 10 11 00 01
11 11 10 01 00
hlcol: 0
```

(La première colonne donne le clair $x$, les autres le chiffré pour chaque clef $k$. Dans chaque ligne, les 4 chiffrés sont différents : une clef unique par couple, comme l’exige Shannon.)

### César : parfait sur une lettre, pas sur un message

- Appliqué à **une seule lettre** avec une clef uniforme, César est un masque jetable modulo 26 : pour chaque couple (lettre claire, lettre chiffrée), un seul décalage convient. Il est **parfait**.
- Sur un message de plusieurs lettres chiffrées avec la **même** clef, il **ne l’est pas** : le chiffré `KK` révèle que le clair a deux lettres identiques, donc $p(P = \text{AB} \mid C = \text{KK}) = 0$ alors que $p(P = \text{AB}) > 0$. Autre argument : il n’y a que 26 clefs pour $26^n$ messages, alors qu’il en faudrait au moins autant.
- Le système du dé tétraédrique du cours n’est pas parfait non plus : $H(P \mid C) \approx 1{,}308 < 1{,}75 = H(P)$ ; par exemple $C = 1$ garantit que le clair n’est pas A.

> [!exam] À retenir
> - $p(E \mid F) = p(E \cap F)/p(F)$ ; Bayes retourne le conditionnement ; anniversaires : 23 personnes, collision en $\sqrt n$.
> - $H(X) = -\sum p_i \log_2 p_i$ : information moyenne en bits ; $0 \le H \le \log_2 n$ (maximum si uniforme).
> - $H(X, Y) = H(Y) + H(X \mid Y)$ ; $H(X \mid Y) \le H(X)$ (égalité ⇔ indépendance).
> - $H(K \mid C) = H(K) + H(P) - H(C)$.
> - Parfait ⇔ $p(P = x \mid C = y) = p(P = x)$ ⇔ $H(P \mid C) = H(P)$ ; Shannon : clefs équiprobables + une clef unique par couple ; masque jetable parfait.
