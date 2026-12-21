## Pourquoi ajouter une couche ?

On vient de voir qu’un perceptron seul ne trace qu’**une droite** : il échoue sur le XOR. L’idée géniale est simple : si une droite ne suffit pas, **utilisons-en plusieurs**, puis combinons leurs avis. Les neurones intermédiaires, qu’on ne voit ni en entrée ni en sortie, forment la **couche cachée**. Ce réseau à plusieurs couches s’appelle un **perceptron multicouche** (MLP).

## L’idée

Chaque neurone caché trace **une droite** ; le neurone de sortie **combine** leurs réponses par une opération logique. Avec deux droites, on délimite une **bande**, ce qu’un neurone seul ne peut pas faire.

**Les notations.** Le réseau a deux entrées $x_1, x_2$, deux neurones cachés (numérotés 1 et 2) et un neurone de sortie. Le poids $w_{12}$ se lit « poids du neurone caché **1** pour l’entrée **2** » (premier indice : le neurone, second : l’entrée). Chaque neurone caché calcule son score $z$ puis son **activation** $a = f(z)$ ; ce sont ces activations qui deviennent les entrées du neurone de sortie :

$$
z_1 = w_{11}x_1 + w_{12}x_2 + b_1,\quad a_1 = f(z_1),\qquad z_2 = w_{21}x_1 + w_{22}x_2 + b_2,\quad a_2 = f(z_2)
$$
$$
z_{out} = w_{out,1}\,a_1 + w_{out,2}\,a_2 + b_{out},\qquad y = f(z_{out})
$$

```svg Le réseau qui calcule le XOR : deux neurones cachés (OU et NAND), un neurone de sortie (ET) ; les nombres sur les flèches sont les poids
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 580 250" width="580"><defs><marker id="ah-cc1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><circle cx="60" cy="60" r="24" class="box"/><text x="60" y="65" text-anchor="middle">x₁</text><circle cx="60" cy="180" r="24" class="box"/><text x="60" y="185" text-anchor="middle">x₂</text><circle cx="280" cy="60" r="24" class="acc"/><text x="280" y="65" text-anchor="middle">a₁</text><text x="280" y="102" text-anchor="middle" class="small">OU, b = −0,5</text><circle cx="280" cy="180" r="24" class="acc"/><text x="280" y="185" text-anchor="middle">a₂</text><text x="280" y="222" text-anchor="middle" class="small">NAND, b = 1,5</text><circle cx="500" cy="120" r="24" class="ok"/><text x="500" y="125" text-anchor="middle">y</text><text x="500" y="162" text-anchor="middle" class="small">ET, b = −1,5</text><path d="M84,60 L254,60" class="ln" marker-end="url(#ah-cc1)"/><text x="170" y="52" text-anchor="middle" class="small t-acc">1</text><path d="M84,180 L254,180" class="ln" marker-end="url(#ah-cc1)"/><text x="170" y="197" text-anchor="middle" class="small t-acc">−1</text><path d="M82,70 L257,168" class="ln" marker-end="url(#ah-cc1)"/><text x="205" y="150" text-anchor="middle" class="small t-acc">−1</text><path d="M82,170 L257,72" class="ln" marker-end="url(#ah-cc1)"/><text x="205" y="96" text-anchor="middle" class="small t-acc">1</text><path d="M304,66 L477,112" class="ln" marker-end="url(#ah-cc1)"/><text x="390" y="80" text-anchor="middle" class="small t-acc">1</text><path d="M304,174 L477,128" class="ln" marker-end="url(#ah-cc1)"/><text x="390" y="168" text-anchor="middle" class="small t-acc">1</text><text x="60" y="240" text-anchor="middle" class="small">entrées</text><text x="280" y="240" text-anchor="middle" class="small">couche cachée</text><text x="500" y="240" text-anchor="middle" class="small">sortie</text></svg>
```

> [!warn] Erreur de la diapositive
> Une diapositive du cours écrit $z_{out} = w_{out1} z_1 + w_{out2} z_2 + b_{out}$ : c’est bien **$a_1$ et $a_2$** (les activations) qu’il faut transmettre, sinon le réseau reste linéaire (voir le piège plus bas).

## Le XOR avec une couche cachée

**Le raisonnement logique d’abord.** « Exactement une entrée vaut 1 » se dit aussi : « au moins une vaut 1 » (OU) **et** « pas les deux » (NAND). Or OU, NAND et ET sont chacun faisables par un perceptron (leçon précédente) : il suffit de les brancher.

$$
A \oplus B = (A \text{ OU } B) \text{ ET } \text{NON}(A \text{ ET } B) = \text{ET}(\text{OU}(A, B),\ \text{NAND}(A, B))
$$

| Neurone | Porte | $w$ | $b$ | Frontière |
|---|---|---|---|---|
| caché 1 | OU | $(1, 1)$ | $-0{,}5$ | $x_2 = -x_1 + 0{,}5$ |
| caché 2 | NAND | $(-1, -1)$ | $1{,}5$ | $x_2 = -x_1 + 1{,}5$ |
| sortie | ET | $(1, 1)$ | $-1{,}5$ | $a_1 + a_2 = 1{,}5$ |

**Comment remplir le tableau, sur la ligne $(0, 1)$.**

1. Neurone caché 1 (OU) : $z_1 = 1 \times 0 + 1 \times 1 - 0{,}5 = 0{,}5 \ge 0$, donc $a_1 = 1$.
2. Neurone caché 2 (NAND) : $z_2 = -1 \times 0 - 1 \times 1 + 1{,}5 = 0{,}5 \ge 0$, donc $a_2 = 1$.
3. Neurone de sortie (ET), qui reçoit $a_1$ et $a_2$ : $z_{out} = 1 \times 1 + 1 \times 1 - 1{,}5 = 0{,}5 \ge 0$, donc $y = 1$.

On fait de même pour les trois autres lignes :

| $(x_1, x_2)$ | $z_1$
|---|---|---|---|---|---|---|
| (0, 0) | −0,5 | 0 | 1,5 | 1 | −0,5 | **0** |
| (0, 1) | 0,5 | 1 | 0,5 | 1 | 0,5 | **1** |
| (1, 0) | 0,5 | 1 | 0,5 | 1 | 0,5 | **1** |
| (1, 1) | 1,5 | 1 | −0,5 | 0 | −0,5 | **0** |

```svg À gauche : les deux droites des neurones cachés délimitent une bande qui contient exactement les points de sortie 1. À droite : vus par la couche cachée, les points deviennent séparables par une seule droite (celle du ET)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 260" width="600"><path d="M50,200 L230.0,200" class="ln"/><path d="M50,200 L50,20.0" class="ln"/><text x="230.0" y="216" class="small">x₁</text><text x="42" y="20.0" text-anchor="end" class="small">x₂</text><path d="M50,140.0 L110.0,200 L230.0,200 L230.0,200 L50,20.0 z" class="ok" style="fill-opacity:0.45;stroke:none"/><path d="M38,128 L122,212" class="ln-acc"/><path d="M38,8 L242,212" class="ln-acc"/><text x="116.0" y="194" class="small t-acc">OU</text><text x="194.0" y="146.0" class="small t-acc">NAND</text><circle cx="50" cy="200" r="9" class="ko"/><text x="62" y="218" class="small">(0,0)</text><circle cx="50" cy="80" r="9" class="ok"/><text x="62" y="98" class="small">(0,1)</text><circle cx="170" cy="200" r="9" class="ok"/><text x="182" y="218" class="small">(1,0)</text><circle cx="170" cy="80" r="9" class="ko"/><text x="182" y="98" class="small">(1,1)</text><text x="140.0" y="240" text-anchor="middle" class="small" style="font-weight:bold">entrée (x₁, x₂) : la bande verte</text><path d="M330,200 L510.0,200" class="ln"/><path d="M330,200 L330,20.0" class="ln"/><text x="510.0" y="216" class="small">a₁</text><text x="322" y="20.0" text-anchor="end" class="small">a₂</text><path d="M378,44 L486,152" class="ln-acc"/><circle cx="330" cy="80" r="9" class="ko"/><text x="342" y="98" class="small">(0,0) ↦ (0,1)</text><circle cx="450" cy="80" r="9" class="ok"/><text x="462" y="98" class="small">(0,1), (1,0) ↦ (1,1)</text><circle cx="450" cy="200" r="9" class="ko"/><text x="462" y="218" class="small">(1,1) ↦ (1,0)</text><text x="420.0" y="240" text-anchor="middle" class="small" style="font-weight:bold">après la couche cachée (a₁, a₂)</text></svg>
```

**Lecture géométrique.** Le neurone OU bascule sur la droite $x_1 + x_2 = 0{,}5$, le neurone NAND sur la droite $x_1 + x_2 = 1{,}5$. Ces deux droites parallèles délimitent une **bande** qui contient exactement $(0,1)$ et $(1,0)$, les deux points où XOR vaut 1.

On peut aussi regarder ce que « voit » le neurone de sortie : il ne reçoit pas $(x_1, x_2)$ mais les activations $(a_1, a_2)$. D’après le tableau, les quatre entrées deviennent :

- $(0,0) \mapsto (0,1)$ ; $(0,1) \mapsto (1,1)$ ; $(1,0) \mapsto (1,1)$ ; $(1,1) \mapsto (1,0)$.

Dans ce nouvel espace, les deux points de classe 1 sont **confondus** en $(1,1)$, et une seule droite (celle du ET) les sépare des autres. La couche cachée a **transformé** le problème pour le rendre séparable : c’est précisément le rôle des couches cachées d’un réseau.

**Forme matricielle.** Plutôt que d’écrire chaque neurone à part, on range les poids de la couche cachée dans une matrice $W_1$ : **une ligne par neurone caché**, une colonne par entrée. Les biais vont dans un vecteur $b_1$.

$$
W_1 = \begin{pmatrix} 1 & 1 \\ -1 & -1 \end{pmatrix} \;\begin{matrix}\leftarrow \text{OU} \\ \leftarrow \text{NAND}\end{matrix} \qquad b_1 = \begin{pmatrix} -0{,}5 \\ 1{,}5 \end{pmatrix} \qquad z^{(1)} = W_1 x + b_1, \quad a = f(z^{(1)})
$$

Le produit matrice × vecteur calcule d’un coup les scores des deux neurones (chaque ligne de $W_1$ multipliée par $x$). Exemple avec $x = (1, 0)$ :

- $W_1 x = (1 \times 1 + 1 \times 0\,;\;-1 \times 1 - 1 \times 0) = (1\,;\,-1)$ ;
- $z^{(1)} = (1 - 0{,}5\,;\,-1 + 1{,}5) = (0{,}5\,;\,0{,}5)$, donc $a = (1, 1)$ ;
- sortie : $z_{out} = 1 + 1 - 1{,}5 = 0{,}5$, donc $y = 1$.

> [!warn] Oublier l’activation de la couche cachée
> Que se passe-t-il si l’on transmet les scores $z_1, z_2$ au lieu des activations $a_1, a_2$ ? En développant :
>
> $$
> z_{out} = (x_1 + x_2 - 0{,}5) + (-x_1 - x_2 + 1{,}5) - 1{,}5 = -0{,}5
> $$
>
> Les $x$ s’annulent : la sortie vaut $-0{,}5$ pour **toutes** les entrées, le réseau ne sert plus à rien. C’est un cas particulier d’un fait général : sans activation non linéaire, $W_2(W_1 x + b_1) + b_2 = (W_2 W_1)\,x + (W_2 b_1 + b_2)$, qui est **une seule** couche linéaire. Empiler des couches linéaires n’apporte rien ; c’est l’activation entre les couches qui donne sa puissance au réseau.

## XNOR

XNOR vaut 1 quand les deux entrées sont **égales** : $\text{XNOR} = \text{ET}(A, B) \text{ OU } \text{NOR}(A, B)$.

| Neurone | Porte | $w$ | $b$ |
|---|---|---|---|
| caché 1 | ET | $(1, 1)$ | $-1{,}5$ |
| caché 2 | NOR | $(-1, -1)$ | $0{,}5$ |
| sortie | OU | $(1, 1)$ | $-0{,}5$ |

| $(x_1, x_2)$ | $a_1$ (ET) | $a_2$ (NOR) | $z_{out}$ | $y$ |
|---|---|---|---|---|
| (0, 0) | 0 | 1 | 0,5 | 1 |
| (0, 1) | 0 | 0 | −0,5 | 0 |
| (1, 0) | 0 | 0 | −0,5 | 0 |
| (1, 1) | 1 | 0 | 0,5 | 1 |

**Variante.** XNOR est le contraire de XOR. On peut donc garder la couche cachée du XOR (OU, NAND) et remplacer le ET de sortie par son contraire, un **NAND** : $w_{out} = (-1, -1)$, $b_{out} = 1{,}5$. Le neurone de sortie répond alors 1 partout sauf sur $(a_1, a_2) = (1,1)$, c’est-à-dire sauf sur les entrées où XOR vaut 1.

## Compter les paramètres

Même règle qu’au chapitre précédent, appliquée **couche par couche** : une couche qui reçoit $n_{in}$ valeurs et contient $n_{out}$ neurones a $n_{out} \times n_{in}$ poids (un par couple neurone–entrée) et $n_{out}$ biais (un par neurone). Attention : les entrées d’une couche sont les **sorties de la couche précédente**.

> [!ex] Réseau 10 → 20 → 5 → 1
> On note « 10 → 20 → 5 → 1 » un réseau à 10 entrées, une couche de 20 neurones, une couche de 5 neurones et 1 neurone de sortie.
> - 1ʳᵉ couche : 10 entrées, 20 neurones → $10 \times 20 + 20 = 220$ ;
> - 2ᵉ couche : elle reçoit les 20 sorties de la précédente, 5 neurones → $20 \times 5 + 5 = 105$ ;
> - sortie : 5 entrées, 1 neurone → $5 \times 1 + 1 = 6$.
>
> Total : $220 + 105 + 6 =$ **331 paramètres**. Le réseau du XOR (2 → 2 → 1) en a $(2 \times 2 + 2) + (2 \times 1 + 1) = 6 + 3 = 9$.

> [!exam] À retenir
> - XOR = ET(OU, NAND) : couche cachée OU $(1,1,-0{,}5)$ et NAND $(-1,-1,1{,}5)$, sortie ET $(1,1,-1{,}5)$.
> - Entre deux couches on transmet $a = f(z)$, jamais $z$.
> - Paramètres d’une couche : $n_{out} \times n_{in} + n_{out}$.
