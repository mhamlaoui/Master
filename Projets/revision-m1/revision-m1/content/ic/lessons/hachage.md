## Pourquoi des fonctions de hachage ?

Quand tu télécharges un logiciel, le site affiche souvent une longue suite de chiffres hexadécimaux (« SHA-256 : 3a7f… »). Elle permet de vérifier que le fichier reçu est **exactement** celui qui a été publié, sans un octet modifié. C’est une **empreinte** du fichier, calculée par une **fonction de hachage**. Ces fonctions servent aussi à rendre les signatures sûres (on signe l’empreinte), à stocker des mots de passe, à générer des nombres pseudo-aléatoires. Ce chapitre explique ce qu’on attend d’elles, l’attaque générique des anniversaires, et comment est construite SHA-1.

## Définition

> [!def] Fonction de hachage
> Une fonction de hachage $h : \{0,1\}^* \to \{0,1\}^\ell$ associe à un message de **longueur quelconque** une **empreinte** (ou condensat, haché, *digest*) de longueur **fixe** $\ell$ : 160 bits pour SHA-1, au moins 256 aujourd’hui. Elle est **publique** (pas de clef) et facile à calculer.

```mermaid
%% Une fonction de hachage : n’importe quelle taille en entrée, une taille fixe en sortie
flowchart LR
  A["« abc »<br/>(24 bits)"] --> H["h"]
  B["un film de 4 Go"] --> H
  H --> E["empreinte<br/>de ℓ bits<br/>(toujours la même taille)"]
  classDef acc fill:#fffff6,stroke:#00000e
  class H acc
```

Une **fonction de compression** est une fonction de $\{0,1\}^{\ell + \ell'}$ dans $\{0,1\}^\ell$ : elle réduit une entrée de taille fixe. C’est la brique de base des fonctions de hachage.

**Usages** :
- **intégrité** : on recalcule $h(m')$ sur le message reçu et on compare à l’empreinte annoncée (téléchargements, synchronisation de fichiers) ;
- **signature** : on signe $h(m)$, court, plutôt que $m$ (plus rapide, et cela bloque la falsification RSA) ;
- génération pseudo-aléatoire, stockage de mots de passe.

> [!warn] Les collisions existent forcément
> Il y a une infinité de messages et seulement $2^\ell$ empreintes : par le principe des tiroirs, **beaucoup** de messages ont la même empreinte. On ne demande pas qu’il n’y ait pas de collision, mais qu’il soit **impossible en pratique d’en trouver une**.

## Les trois problèmes difficiles

| Problème | Énoncé | Une fonction qui y résiste est dite… |
|---|---|---|
| (i) **préimage** | étant donné une empreinte $y$, trouver $x$ avec $h(x) = y$ | **à sens unique** |
| (ii) **seconde préimage** | étant donné $x$, trouver $x' \neq x$ avec $h(x') = h(x)$ | **faiblement** résistante aux collisions |
| (iii) **collision** | trouver **deux** messages $x \neq x'$ quelconques avec $h(x) = h(x')$ | **fortement** résistante aux collisions |

**Lire la différence entre (ii) et (iii)** : en (ii), on impose l’un des deux messages (un contrat déjà signé, par exemple) et il faut lui trouver un « jumeau ». En (iii), on choisit librement les deux : c’est plus facile.

> [!thm] Hiérarchie
> - Fortement résistante ⟹ faiblement résistante : si on savait résoudre (ii), on résoudrait (iii) (tirer un $x$ au hasard, puis lui trouver un jumeau).
> - De manière probabiliste, résoudre (i) permet de résoudre (ii) (calculer $h(x)$, puis en chercher une préimage : avec une bonne probabilité, ce n’est pas $x$).
> - La **collision est le problème le plus facile** des trois : la résistance aux collisions est le critère le plus exigeant, donc le plus important.

Un bon haché est aussi **imprévisible** : deux messages qui diffèrent d’un seul caractère ont des empreintes sans aucun rapport (**effet avalanche**). SHA-1(« …gratuite ») = `6153A6FA…` mais SHA-1(« …gratuitE ») = `11F45335…`.

> [!ex] Une fonction à sens unique qui ne résiste pas aux collisions
> Soit $f$ une bijection à sens unique sur $\{0,1\}^m$. On définit $h(x_1 \| x_2) = f(x_1 \oplus x_2)$ (on coupe le message en deux moitiés). $h$ est à sens unique (inverser $h$ demande d’inverser $f$), mais $h(x_2 \| x_1) = h(x_1 \| x_2)$ car le XOR est commutatif : une seconde préimage est immédiate (on échange les deux moitiés).

## L’attaque des anniversaires

Dans un groupe de 23 personnes, il y a plus d’une chance sur deux que deux personnes aient le même anniversaire (voir le chapitre de probabilités). C’est une **collision** de la fonction « date d’anniversaire », qui a 365 valeurs possibles : il a suffi d’environ $\sqrt{365} \approx 19$ personnes.

> [!thm] Paradoxe des anniversaires
> Pour une empreinte de $\ell$ bits ($2^\ell$ valeurs possibles), calculer les empreintes d’environ $2^{\ell/2}$ messages aléatoires donne une collision avec une probabilité d’au moins $1/2$.

**Pourquoi la racine carrée** : avec $k$ messages, il y a $\frac{k(k-1)}{2} \approx \frac{k^2}{2}$ **paires** de messages, et chaque paire a une chance $2^{-\ell}$ de coïncider. On attend une collision quand $\frac{k^2}{2} \approx 2^\ell$, c’est-à-dire $k \approx 2^{\ell/2}$. Le nombre de paires croît comme le carré du nombre de messages : c’est ce qui rend les collisions si faciles.

**Conséquence** : il faut doubler la longueur visée. 160 bits (SHA-1) ne donnent qu’une sécurité de $2^{80}$ opérations contre les collisions ; on exige au moins 256 bits (sécurité $2^{128}$).

## La construction itérée (Merkle-Damgård)

**Le problème** : on sait fabriquer des fonctions de compression (entrée de taille fixe), mais il faut traiter des messages de taille quelconque. **L’idée** : découper le message en blocs et les « avaler » un par un, en gardant un état de $\ell$ bits.

À partir d’une fonction de compression $f : \{0,1\}^{\ell' + \ell} \to \{0,1\}^\ell$ :

1. **compléter** $x$ (par un 1 puis des 0, puis sa longueur) pour obtenir une longueur multiple de $\ell'$, et le découper en blocs : $x_1 \| x_2 \| \dots \| x_n$ ;
2. partir d’une valeur initiale publique $z_0$ et itérer $z_i = f(x_i \| z_{i-1})$ ; l’empreinte est le dernier état $z_n$.

```mermaid
%% Merkle-Damgård : chaque bloc est compressé avec l’état précédent
flowchart TB
  Z0["z₀<br/>(valeur initiale)"] --> F1["f"]
  X1["bloc x₁"] --> F1
  F1 -- "z₁" --> F2["f"]
  X2["bloc x₂"] --> F2
  F2 -- "z₂" --> D["…"]
  D --> FN["f"]
  XN["bloc xₙ<br/>(avec bourrage<br/>et longueur)"] --> FN
  FN --> H["empreinte zₙ"]
  classDef acc fill:#fffff6,stroke:#00000e
  class F1,F2,FN acc
```

**Théorème** : si $f$ résiste aux collisions, $h$ aussi (à condition de coder la longueur du message dans le bourrage). Ainsi, il suffit de bien concevoir la petite fonction $f$.

On peut construire une compression à partir d’un chiffrement par blocs $e_k$ (clef de la taille du bloc), par exemple :

$$
e_k(x) \oplus x,\quad e_k(x) \oplus x \oplus k,\quad e_k(x \oplus k) \oplus x,\quad e_k(x \oplus k) \oplus x \oplus k
$$

(le XOR final avec l’entrée rend l’opération non inversible, même si $e_k$ l’est.)

## SHA-1

- Publiée par le **NIST en 1995** (FIPS 180-1), dérivée de SHA-0 et inspirée de MD4/MD5 (Rivest).
- Messages de moins de $2^{64}$ bits, empreinte de **160 bits** (5 mots de 32 bits $H_0 \dots H_4$), blocs de **512 bits**.
- Attaques théoriques en collision dès 2005, collision effective publiée en 2017 : **abandonnée**.

### Le bourrage (*padding*)

Avant de découper en blocs de 512 bits, on complète le message $m$ de longueur $t$ :

$$
M = m \,\|\, 1 \,\|\, \underbrace{0\dots0}_{z \text{ bits}} \,\|\, \underbrace{t}_{\text{64 bits}}
$$

```svg Bourrage SHA-1 : le message, un bit 1, des 0, puis la longueur sur 64 bits ; le total est un multiple de 512
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 110" width="620">
<rect x="20" y="30" width="220" height="40" class="box2"/><text x="130" y="55" text-anchor="middle">message m (t bits)</text>
<rect x="240" y="30" width="30" height="40" class="acc"/><text x="255" y="55" text-anchor="middle" class="mono">1</text>
<rect x="270" y="30" width="200" height="40" class="box"/><text x="370" y="55" text-anchor="middle">0 … 0 (z bits)</text>
<rect x="470" y="30" width="130" height="40" class="warn"/><text x="535" y="55" text-anchor="middle">t sur 64 bits</text>
<text x="310" y="95" text-anchor="middle" class="small">t + 1 + z + 64 ≡ 0 (mod 512)</text>
</svg>
```

La longueur totale doit être un multiple de 512 : $t + 1 + z + 64 \equiv 0 \pmod{512}$. On en déduit le nombre de zéros :

$$
z \equiv 447 - t \pmod{512}, \qquad 0 \le z \le 511
$$

(car $512 - 1 - 64 = 447$.)

> [!ex] Bourrage
> - $m$ = « abc » : $t = 24$ bits, $z = 447 - 24 = 423$, $|M| = 24 + 1 + 423 + 64 = 512$ : **un** bloc.
> - $t = 448$ : $z \equiv -1 \equiv 511$, $|M| = 1024$ : **deux** blocs (il ne restait plus la place pour le 1 et les 64 bits de longueur).
> - $t = 447$ : $z = 0$, un bloc (pile la bonne taille).

### L’itération

Chaque bloc de 512 bits est découpé en 16 mots $W_0 \dots W_{15}$ de 32 bits, étendus à 80 mots par $W_j = \mathrm{Rotl}^1(W_{j-3} \oplus W_{j-8} \oplus W_{j-14} \oplus W_{j-16})$ ($\mathrm{Rotl}^k$ = rotation circulaire de $k$ bits à gauche). Puis on fait **80 étapes** sur cinq registres $A, B, C, D, E$ (initialisés avec $H_0 \dots H_4$), avec $t = \lfloor j/20 \rfloor$ :

$$
\text{temp} = \mathrm{Rotl}^5(A) + f_t(B, C, D) + E + W_j + K_t \pmod{2^{32}}
$$
$$
E \leftarrow D,\ D \leftarrow C,\ C \leftarrow \mathrm{Rotl}^{30}(B),\ B \leftarrow A,\ A \leftarrow \text{temp}
$$

avec quatre fonctions booléennes : $f_0 = (B \wedge C) \vee (\neg B \wedge D)$ (« choix » : si $B$ alors $C$ sinon $D$), $f_1 = f_3 = B \oplus C \oplus D$ (« parité »), $f_2 = (B \wedge C) \vee (C \wedge D) \vee (D \wedge B)$ (« majorité »), et quatre constantes $K_t$. À la fin du bloc, on ajoute $A \dots E$ à $H_0 \dots H_4$ (modulo $2^{32}$).

## Après SHA-1

- **SHA-2** (FIPS 180-2, 2002) : SHA-256, SHA-384, SHA-512 (le suffixe donne la taille de l’empreinte), même principe itératif de Merkle-Damgård.
- **SHA-3** (FIPS 202, 2015) : principe différent (construction en **éponge**, Keccak), à l’abri des attaques connues sur SHA-1.
- L’**ANSSI** recommande SHA-2 et SHA-3.

> [!exam] À retenir
> - Empreinte de taille fixe, publique, imprévisible (effet avalanche) ; les collisions existent mais doivent être introuvables.
> - Préimage (sens unique), seconde préimage (faible), collision (forte) ; la collision est le problème le plus facile.
> - Anniversaires : environ $2^{\ell/2}$ essais pour une collision (nombre de paires ≈ $k^2/2$).
> - Merkle-Damgård : $z_i = f(x_i \| z_{i-1})$, bourrage avec la longueur.
> - SHA-1 : blocs de 512 bits, empreinte de 160, $z \equiv 447 - t \pmod{512}$, longueur sur 64 bits ; remplacée par SHA-2/SHA-3.
