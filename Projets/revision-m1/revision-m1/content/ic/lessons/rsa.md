## Le problème que résout la clef publique

Avec un chiffrement symétrique (César, DES, AES), Alice et Bob doivent **partager une clef secrète** avant de communiquer. Mais comment se mettre d’accord sur une clef secrète… quand on ne peut communiquer que par un canal espionné ? Et sur Internet, il faudrait une clef différente pour chaque couple de personnes.

En **1976**, Diffie et Hellman proposent une idée révolutionnaire : chaque personne possède **deux** clefs. Une **clef publique**, que tout le monde peut connaître et qui sert à **chiffrer** ; une **clef privée**, que seul son propriétaire connaît et qui sert à **déchiffrer**. Plus besoin de secret partagé à l’avance.

**L’image du cadenas** : Bob distribue des cadenas ouverts (sa clef publique) à qui veut. Alice met son message dans une boîte, la ferme avec un cadenas de Bob et l’envoie. Une fois fermé, le cadenas ne s’ouvre qu’avec la clé que Bob est seul à posséder (sa clef privée). Fermer est facile pour tout le monde ; ouvrir est impossible sans la clé.

> [!def] Fonctions à sens unique et à trappe
> - **à sens unique** : $f(x)$ est facile à calculer, mais retrouver $x$ à partir de $f(x)$ est difficile (« fermer le cadenas ») ;
> - **à trappe** : $f^{-1}$ est difficile à calculer, **sauf** si l’on connaît une information secrète supplémentaire, la **trappe** (« la clé du cadenas »).
>
> Bob publie $f$ (sa clef publique) et garde la trappe (sa clef privée) ; Alice envoie $c = f(m)$.

La sécurité repose sur des problèmes mathématiques **connus de tous**, mais que personne ne sait résoudre rapidement. Un tel système ne peut **pas** être inconditionnellement sûr : avec la clef publique, un attaquant de puissance illimitée pourrait chiffrer tous les clairs possibles jusqu’à retrouver le chiffré intercepté. Sa sécurité est **calculatoire**.

### Les problèmes difficiles utilisés

| Problème | Entrée | Sortie cherchée |
|---|---|---|
| **factorisation** | $n = pq$ | $p$ et $q$ |
| résidu quadratique | $n = pq$, $x$ | $x$ est-il un carré modulo $n$ ? |
| racine carrée modulaire | $n = pq$, $x$ carré | $y$ avec $y^2 \equiv x$ (équivalent à factoriser) |
| **RSA** (racine $e$-ième) | $n$, $e$, $c$ | $m$ avec $m^e \equiv c \pmod n$ |
| **logarithme discret** | un groupe, $g$, $x = g^e$ | l’exposant $e$ |

Connaître la factorisation de $n$ rend faciles les trois premiers (on travaille modulo $p$ et modulo $q$, puis restes chinois) : la factorisation est une **trappe**.

### El Gamal (1984), fondé sur le logarithme discret

Calculer $g^x$ est facile (exponentiation rapide), retrouver $x$ à partir de $g^x$ est difficile. Bob publie $(G, q, g, h = g^x)$ et garde $x$ secret. Pour envoyer $m$, Alice tire un nombre $r$ au hasard et envoie

$$
(c_1, c_2) = (g^r,\ m \cdot h^r)
$$

Bob calcule $c_2 \cdot (c_1^x)^{-1} = m\,g^{xr} \cdot g^{-xr} = m$ : le facteur $h^r = g^{xr}$, qui masquait $m$, s’annule, et seul Bob (qui connaît $x$) peut le calculer à partir de $c_1 = g^r$. Le chiffrement est **probabiliste** (grâce au $r$ aléatoire, un même $m$ a plusieurs chiffrés possibles). On peut utiliser $(\mathbb{Z}/p\mathbb{Z})^\times$ ou les points d’une **courbe elliptique** (clefs plus courtes à sécurité égale).

## RSA (Rivest, Shamir, Adleman, 1977)

### Création des clefs (par Bob)

> [!def] Création des clefs
> 1. choisir deux grands nombres premiers distincts $p$ et $q$ ;
> 2. calculer $n = pq$ (l’**entier RSA**, ou module) et $\varphi(n) = (p-1)(q-1)$ ;
> 3. choisir un exposant $e$ **premier avec $\varphi(n)$** ;
> 4. calculer $d \equiv e^{-1} \pmod{\varphi(n)}$ par l’algorithme d’Euclide étendu ;
> 5. **publier** $(n, e)$ (clef publique) ; **garder secrets** $d$ (clef privée), ainsi que $p$, $q$ et $\varphi(n)$.

**Pourquoi $e$ doit être premier avec $\varphi(n)$** : pour que $e$ ait un inverse $d$ modulo $\varphi(n)$ (chapitre d’arithmétique).

### Chiffrement et déchiffrement

> [!def] Chiffrement et déchiffrement
> Pour un message $m$ (un nombre) avec $0 \le m \le n - 1$ :
> $$
> c = m^e \bmod n \qquad m = c^d \bmod n
> $$

```mermaid
%% Échange RSA : Bob publie (n, e), Alice chiffre, Bob déchiffre avec d
sequenceDiagram
  participant A as Alice
  participant B as Bob
  Note over B: choisit p, q, calcule n, φ(n), e, d
  B->>A: clef publique (n, e)
  Note over A: c = mᵉ mod n
  A->>B: c (Charlie le voit passer)
  Note over B: m = cᵈ mod n
```

> [!ex] Un exemple à la main (petits nombres)
> $p = 5$, $q = 11$ : $n = 55$, $\varphi(n) = 4 \times 10 = 40$. On choisit $e = 3$ (premier avec 40). Euclide étendu : $3 \times 27 = 81 = 2 \times 40 + 1$, donc $d = 27$.
> - **Chiffrer** $m = 7$ : $c = 7^3 = 343 = 6 \times 55 + 13$, donc $c = 13$.
> - **Déchiffrer** : $13^{27} \bmod 55$ par carrés successifs. $13^2 = 169 \equiv 4$ ; $13^4 \equiv 16$ ; $13^8 \equiv 256 \equiv 36$ ; $13^{16} \equiv 36^2 = 1296 \equiv 31$. Comme $27 = 16 + 8 + 2 + 1$ : $13^{27} \equiv 31 \times 36 \times 4 \times 13$. On calcule pas à pas : $31 \times 36 = 1116 \equiv 16$ ; $16 \times 4 = 64 \equiv 9$ ; $9 \times 13 = 117 \equiv 7$. On retrouve bien $m = 7$ ✓.

### Pourquoi ça marche

> [!thm] Correction de RSA
> Pour tout message $0 \le m < n$ : $(m^e)^d \equiv m \pmod n$.

**Preuve.** Comme $ed \equiv 1 \pmod{\varphi(n)}$, il existe un entier $k$ tel que $ed = 1 + k\varphi(n)$.
- **Si $m$ est premier avec $n$** : par le théorème d’Euler, $m^{\varphi(n)} \equiv 1$, donc $m^{ed} = m \cdot (m^{\varphi(n)})^k \equiv m \cdot 1^k = m$.
- **Sinon**, $m$ est un multiple de $p$ (ou de $q$), disons de $p$. Modulo $p$ : les deux côtés valent 0. Modulo $q$ : $m$ est premier avec $q$, et Fermat donne $m^{q-1} \equiv 1$, donc $m^{ed} = m \cdot (m^{q-1})^{k(p-1)} \equiv m$. Par les restes chinois, $m^{ed} \equiv m \pmod{pq}$. ∎

> [!ex] Exemple du cours
> $p = 47$, $q = 71$, $n = 3337$, $\varphi(n) = 3220$, $e = 79$, $d = 1019$ (calculé dans le chapitre d’arithmétique). Le message 688 232 687 est découpé en blocs de 3 chiffres (chacun inférieur à $n$) : $688^{79} \equiv 1570$, $232^{79} \equiv 2756$, $687^{79} \equiv 2091 \pmod{3337}$. On déchiffre en élevant chaque bloc à la puissance 1019 : $1570^{1019} \equiv 688$.

### Sécurité et bonnes pratiques

- **Taille** : $n$ d’au moins 2048 bits aujourd’hui (1024 bits ne suffisent plus).
- **$p$ et $q$ éloignés** (sinon la méthode de Fermat factorise $n$, voir plus bas), et $p \pm 1$, $q \pm 1$ avec un grand facteur premier.
- **L’ordre de $e$** modulo $\varphi(n)$ doit être grand (sinon attaque cyclique).
- **Authentifier la clef publique** : vérifier qu’elle appartient bien au destinataire (sinon un homme du milieu substitue la sienne) ; c’est le rôle des certificats.
- **Ce qui est prouvé** : connaître $\varphi(n)$ **équivaut** à factoriser $n$ (on a $p + q = n - \varphi(n) + 1$ et $pq = n$ : $p$ et $q$ sont les racines d’un polynôme de degré 2) ; retrouver $d$ permet aussi de factoriser. Le **cassage complet** est donc aussi dur que la factorisation. On ne sait pas prouver que **décrypter un message** (calculer une racine $e$-ième) l’est aussi.
- RSA est **beaucoup plus lent** que DES ou AES : on l’utilise pour échanger une clef secrète (**chiffrement hybride**, comme HTTPS).

## La signature RSA

**Le but** : prouver qu’un message vient bien d’Alice, de façon vérifiable par tous. On inverse les rôles des clefs : Alice « chiffre » avec **sa clef privée**, et n’importe qui vérifie avec **sa clef publique**.

$$
s = m^{d_A} \bmod n_A \quad \text{(Alice envoie } (m, s)\text{)}
$$

Bob vérifie avec la clef publique d’Alice : est-ce que $s^{e_A} \bmod n_A = m$ ? Seule Alice connaît $d_A$, donc seule elle peut produire un $s$ qui passe ce test.

```mermaid
%% Signature RSA : clef privée d’Alice pour signer, clef publique d’Alice pour vérifier
flowchart TB
  M["message m"] --> S["signer :<br/>s = m^dA mod nA<br/>(clef privée d’Alice)"]
  S --> P["(m, s) envoyé"]
  P --> V{"vérifier :<br/>s^eA mod nA = m ?<br/>(clef publique)"}
  V -- "oui" --> OK["vient bien d’Alice"]
  classDef ok fill:#fffff7,stroke:#00000f
  class OK ok
```

> [!warn] Falsification existentielle
> Charlie choisit **n’importe quel** nombre $\sigma < n_A$ et calcule $\mu = \sigma^{e_A} \bmod n_A$ avec la clef publique. Le couple $(\mu, \sigma)$ passe la vérification : $\sigma^{e_A} = \mu$. Charlie a fabriqué une « signature d’Alice » valide sur le message $\mu$ ! Il ne contrôle pas $\mu$ (en général sans aucun sens), mais c’est une faille.

> [!thm] Le remède : signer une empreinte
> Alice envoie $(m,\ s = h(m)^{d_A} \bmod n_A)$, où $h$ est une **fonction de hachage** ; Bob vérifie $s^{e_A} \equiv h(m)$. Charlie peut toujours calculer $y = \sigma^{e_A}$, mais il lui faudrait un message $\mu$ tel que $h(\mu) = y$ : c’est le problème de la **préimage**, difficile si $h$ est **à sens unique**.

Pour **signer et chiffrer** : Alice calcule d’abord $m = x^{e_B} \bmod n_B$ (seul Bob pourra lire $x$), puis signe $s = m^{d_A} \bmod n_A$. N’importe qui peut vérifier la signature, sans pouvoir lire $x$.

## Le cryptosystème de Rabin (1979)

**Les clefs.** Bob choisit deux premiers $p$ et $q$ tels que $p \equiv 3 \pmod 4$ et $q \equiv 3 \pmod 4$, calcule $n = pq$ et choisit un paramètre $b < n$. Clef publique : $(n, b)$ ; clef privée : $(p, q)$.

**Chiffrer** : $c = m(m + b) \bmod n$.

**Déchiffrer** revient à retrouver $m$ dans l’équation du second degré $m^2 + bm - c \equiv 0 \pmod n$. Comme au lycée, on passe par le discriminant $\Delta = b^2 + 4c$ et il faut en extraire une **racine carrée modulo $n$**. Sans connaître $p$ et $q$, c’est difficile ; avec eux, c’est facile : on calcule la racine modulo $p$ et modulo $q$ (la condition $\equiv 3 \pmod 4$ donne une formule directe, $\sqrt{a} \equiv a^{(p+1)/4} \pmod p$), puis on recombine par les restes chinois. Il y a **4 racines** possibles (deux signes modulo $p$, deux modulo $q$) : il faut choisir la bonne, par exemple grâce à une redondance ajoutée au message.

**Intérêt** : c’est le premier système asymétrique pour lequel on a **prouvé** que décrypter est aussi difficile que factoriser $n$.

## Les attaques classiques (TD 6)

### Petit espace de messages

Si chaque lettre (0 à 25) est chiffrée **séparément**, il n’y a que 26 chiffrés possibles. Oscar, qui connaît la clef publique, chiffre lui-même les 26 lettres et construit un dictionnaire « chiffré → lettre » : il n’a pas besoin de factoriser !

Exemple avec $n = 18721$, $e = 25$ : Oscar calcule $0^{25} = 0$ (A), $4^{25} \bmod n = 17173$ (E), $13^{25} \bmod n = 4845$ (N), $18^{25} \bmod n = 1437$ (S), $21^{25} \bmod n = 365$ (V)… Le chiffré `365, 0, 4845, 17173, 1437, 1437, 0` se lit alors V, A, N, E, S, S, A : **VANESSA**. En pratique, on commence par les valeurs faciles (0 se chiffre toujours en 0, donc A) et par celles qui se répètent (1437 deux fois de suite : probablement une lettre doublée comme SS).

**Remède** : chiffrer des blocs longs et ajouter un **bourrage aléatoire**, pour que l’espace des messages possibles soit immense.

### L’attaque cyclique

On rechiffre le chiffré : $c, c^e, c^{e^2}, \dots$ Ces valeurs vivent dans un ensemble fini, donc la suite finit par revenir à $c$ : il existe $k$ tel que $c^{e^k} \equiv c$. L’élément juste avant, $c^{e^{k-1}}$, vérifie $(c^{e^{k-1}})^e = c$ : c’est le message $m$ ! On déchiffre donc **en rechiffrant** jusqu’à retomber sur $c$, sans clef privée.

**Quand est-ce dangereux ?** Le nombre de rechiffrements nécessaires dépend de l’**ordre de $e$** (le plus petit $k$ tel que $e^k \equiv 1 \pmod{\varphi(n)}$). S’il est petit, l’attaque est immédiate : pour $n = 493$ et $e = 3$, au plus 12 rechiffrements suffisent pour n’importe quel message. **Remède** : choisir $p$ et $q$ de sorte que l’ordre de $e$ soit très grand (conditions sur les facteurs de $p - 1$ et $q - 1$).

### Des premiers trop proches

Si $q = p + 2$ (premiers jumeaux) : $n + 1 = p(p+2) + 1 = (p + 1)^2$. Pour $n = 4\,112\,783$ : $\sqrt{n + 1} = 2028$, donc $p = 2027$ et $q = 2029$.

Plus généralement, la **méthode de Fermat** exploite l’identité

$$
n = pq = \left(\frac{p+q}{2}\right)^2 - \left(\frac{q-p}{2}\right)^2 = a^2 - b^2 = (a - b)(a + b)
$$

On essaie $a = \lceil \sqrt n \rceil$, puis $a + 1$, $a + 2$… jusqu’à ce que $a^2 - n$ soit un carré parfait $b^2$ ; alors $p = a - b$ et $q = a + b$. Si $p$ et $q$ sont proches, $a = \frac{p+q}{2}$ est à peine plus grand que $\sqrt n$, et on le trouve en quelques essais. Exemple : $n = 4\,112\,783$, $\lceil \sqrt n \rceil = 2028$, $2028^2 - n = 4\,112\,784 - 4\,112\,783 = 1 = 1^2$ : donc $p = 2027$, $q = 2029$ dès le premier essai.

> [!exam] À retenir
> - Clef publique : chiffrer avec la clef **publique** du destinataire, déchiffrer avec sa clef **privée** ; sécurité calculatoire (problèmes difficiles).
> - RSA : $n = pq$, $\varphi = (p-1)(q-1)$, $e$ premier avec $\varphi$, $d = e^{-1} \bmod \varphi$ ; $c = m^e$, $m = c^d$ (preuve : Euler + restes chinois).
> - Exemple : $p = 47$, $q = 71$, $e = 79$, $d = 1019$, $688 \mapsto 1570$.
> - Signature $s = m^{d_A}$, vérification $s^{e_A} = m$ ; falsification $\mu = \sigma^{e_A}$ ; remède : signer $h(m)$ avec $h$ à sens unique.
> - Attaques : petit espace de messages, attaque cyclique (ordre de $e$), premiers proches (Fermat).
