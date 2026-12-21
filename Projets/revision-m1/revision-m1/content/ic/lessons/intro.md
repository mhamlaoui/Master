## Pourquoi la cryptologie ?

Chaque fois que tu te connectes à ta banque, envoies un message chiffré de bout en bout ou paies avec une carte, des mécanismes cryptographiques protègent l’échange. Ce chapitre pose le **vocabulaire** et les **idées de base** qui servent dans tout le cours : qui communique, contre qui, avec quels outils, et ce que veut dire « casser » un système.

## La cryptologie et ses personnages

La **cryptologie** est la science du secret. Elle regroupe deux activités opposées :

- la **cryptographie** : concevoir des procédés d’écriture secrète ;
- la **cryptanalyse** : étudier les attaques contre ces procédés.

Elle s’est étendue aux **fonctions de hachage**, qui garantissent qu’un message n’a pas été modifié.

Les personnages sont toujours les mêmes :

- **Alice** veut envoyer un message à **Bob** ;
- **Charlie** (ou **Oscar**) intercepte le message, qui ne lui est pas destiné, et cherche à le lire ou à le modifier.

```mermaid
%% Le scénario de base : le canal est public, Charlie voit passer le chiffré
flowchart LR
  A["Alice<br/>clair m"] -- "chiffre avec la clef" --> C["chiffré c<br/>(canal public)"]
  C -- "déchiffre avec la clef" --> B["Bob<br/>retrouve m"]
  C -.-> O["Charlie<br/>intercepte c,<br/>tente de décrypter"]
  classDef ko fill:#fffff8,stroke:#000010
  class O ko
```

### Le vocabulaire (à utiliser exactement)

| Terme | Sens |
|---|---|
| **clair** | le message d’origine (*plaintext*) |
| **chiffré** | le message transformé (*ciphertext*) |
| **chiffrer** | transformer le clair en chiffré, avec la clef |
| **déchiffrer** | retrouver le clair **avec** la clef (ce que fait Bob) |
| **décrypter** | retrouver le clair **sans** la clef, par cryptanalyse (ce que tente Charlie) |
| **cryptosystème** | un procédé de chiffrement (protocole, algorithme cryptographique) |

> [!warn] On ne dit pas « crypter »
> Déchiffrer = **avec** la clef ; décrypter = **sans** la clef. « Crypter » n’a pas de sens précis : on l’évite.

### Deux grandes familles

**Cryptographie symétrique** (à clef secrète) : la **même clef** sert à chiffrer et à déchiffrer. Alice et Bob doivent donc s’être mis d’accord sur cette clef à l’avance, en secret. Exemples : César, DES, AES, le masque jetable, RC4. On distingue les chiffrements **par blocs** (on découpe le message en blocs de taille fixe) et **à flot** (on chiffre bit par bit, ou octet par octet).

**Cryptographie asymétrique** (à clef publique) : chaque personne a **deux clefs** liées mathématiquement : une **clef publique** que tout le monde connaît et une **clef privée** qu’elle seule connaît. Alice chiffre avec la **clef publique de Bob** ; seul Bob, avec **sa clef privée**, peut déchiffrer. Exemple : RSA.

```svg Symétrique : une seule clef partagée. Asymétrique : la clef publique de Bob chiffre, sa clef privée déchiffre
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 210" width="640">
<defs><marker id="ah-ic1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<text x="160" y="22" text-anchor="middle" style="font-weight:bold">symétrique</text>
<rect x="20" y="45" width="80" height="36" rx="6" class="box"/><text x="60" y="68" text-anchor="middle">Alice</text>
<rect x="220" y="45" width="80" height="36" rx="6" class="box"/><text x="260" y="68" text-anchor="middle">Bob</text>
<path d="M100,63 L218,63" class="ln" marker-end="url(#ah-ic1)"/>
<text x="160" y="56" text-anchor="middle" class="small">c = e_k(m)</text>
<rect x="105" y="105" width="110" height="30" rx="6" class="warn"/><text x="160" y="125" text-anchor="middle" class="small">clef k (secrète)</text>
<path d="M130,105 L75,83" class="ln dash"/><path d="M190,105 L245,83" class="ln dash"/>
<text x="160" y="160" text-anchor="middle" class="small">il faut s’échanger k à l’avance</text>
<text x="480" y="22" text-anchor="middle" style="font-weight:bold">asymétrique</text>
<rect x="340" y="45" width="80" height="36" rx="6" class="box"/><text x="380" y="68" text-anchor="middle">Alice</text>
<rect x="540" y="45" width="80" height="36" rx="6" class="box"/><text x="580" y="68" text-anchor="middle">Bob</text>
<path d="M420,63 L538,63" class="ln" marker-end="url(#ah-ic1)"/>
<text x="480" y="56" text-anchor="middle" class="small">c = e_B(m)</text>
<rect x="340" y="105" width="120" height="30" rx="6" class="ok"/><text x="400" y="125" text-anchor="middle" class="small">publique de Bob</text>
<rect x="500" y="105" width="120" height="30" rx="6" class="ko"/><text x="560" y="125" text-anchor="middle" class="small">privée de Bob</text>
<path d="M390,105 L385,83" class="ln dash"/><path d="M570,105 L575,83" class="ln dash"/>
<text x="480" y="160" text-anchor="middle" class="small">tout le monde peut chiffrer pour Bob,</text>
<text x="480" y="178" text-anchor="middle" class="small">seul Bob peut déchiffrer</text>
</svg>
```

**Stéganographie** : **dissimuler l’existence** du message (dans une image, sous l’encre sympathique, sur le crâne rasé d’un messager dans l’Antiquité). Ce n’est **pas** de la cryptologie : en cryptologie, l’envoi est visible de tous, seul le **contenu** est protégé.

## Le principe de Kerckhoffs

> [!thm] Principe de Kerckhoffs (1883)
> La sécurité d’un cryptosystème ne doit reposer **que sur le secret de la clef**. Le procédé (l’algorithme) peut être connu de l’adversaire.

**Pourquoi c’est raisonnable** : un procédé utilisé par beaucoup de personnes, ou pendant longtemps, finit toujours par être connu (un appareil capturé, un employé qui parle, du code désassemblé). Une clef, elle, se change facilement. Aujourd’hui, on considère même qu’un cryptosystème est d’autant plus **sûr** qu’il est **public**, étudié par des milliers de chercheurs sans qu’on lui trouve d’attaque significative (c’est le cas d’AES). César, au contraire, comptait sur l’ignorance du procédé par ses ennemis : c’est la « sécurité par l’obscurité », à éviter.

> [!exam] Réflexe d’annale
> « On connaît le principe de chiffrement : par transposition… » → la phrase illustre le **principe de Kerckhoffs** : on suppose l’algorithme connu, seule la clef est secrète.

## La formalisation : ce qu’est un cryptosystème

> [!def] Cryptosystème
> Un cryptosystème est la donnée de :
> - un ensemble fini $\mathcal{P}$ des **textes clairs** ;
> - un ensemble fini $\mathcal{C}$ des **textes chiffrés** ;
> - un ensemble fini $\mathcal{K}$ des **clefs** ;
> - pour chaque clef $k \in \mathcal{K}$, une fonction de **chiffrement** $e_k : \mathcal{P} \to \mathcal{C}$ et une fonction de **déchiffrement** $d_k : \mathcal{C} \to \mathcal{P}$ telles que
> $$
> d_k\big(e_k(x)\big) = x \quad \text{pour tout } x \in \mathcal{P}
> $$

**Lecture** : la condition dit simplement que **déchiffrer annule chiffrer** : Bob retrouve bien le message d’Alice.

**Une conséquence** : $e_k$ est **injective** (deux clairs différents donnent deux chiffrés différents). En effet, si $e_k(x) = e_k(x')$, alors en appliquant $d_k$ : $x = d_k(e_k(x)) = d_k(e_k(x')) = x'$. Sinon Bob ne saurait pas lequel des deux messages Alice a voulu dire. D’où $|\mathcal{C}| \ge |\mathcal{P}|$ : il y a au moins autant de chiffrés possibles que de clairs.

En asymétrique, une « clef » de $\mathcal{K}$ est un couple (clef publique, clef privée). $\mathcal{P}$ désigne les « morceaux » de message auxquels on applique le chiffrement (une lettre, un bloc de 64 bits…).

> [!ex] Le chiffre de César, formalisé
> On numérote l’alphabet : a = 0, b = 1, …, z = 25, et on calcule **modulo 26** (on revient à 0 après 25). Chiffrer = décaler de $k$ lettres :
> $$
> e_k(x) = x + k \bmod 26, \qquad d_k(y) = y - k \bmod 26
> $$
> et $\mathcal{P} = \mathcal{C} = \mathcal{K} = \mathbb{Z}/26\mathbb{Z}$ (les entiers de 0 à 25). On vérifie $d_k(e_k(x)) = (x + k) - k = x$.

## Les attaques

On suppose toujours que l’attaquant sait **écouter** (il intercepte le chiffré), **raisonner et calculer**, et **connaît le protocole** (Kerckhoffs). On classe les attaques selon ce qu’il sait **en plus** :

| Attaque | Oscar dispose de… | Exemple |
|---|---|---|
| à **textes chiffrés** seuls | un ou plusieurs chiffrés | analyse des fréquences d’un texte intercepté |
| à **textes clairs connus** | des couples $(x_i, e_k(x_i))$ | un message qui commence toujours par « Heil Hitler » (Enigma) |
| à **clairs choisis**, statique | des couples dont il a choisi les $x_i$ au début | il fait chiffrer une liste de messages préparée |
| à **clairs choisis**, adaptative | il choisit les $x_i$ au fur et à mesure, selon les réponses | il ajuste ses questions |
| à **chiffrés choisis** | il obtient temporairement le clair de chiffrés qu’il choisit | accès momentané à la machine de déchiffrement |

Plus l’attaquant en sait, plus l’attaque est facile. Un bon cryptosystème doit résister **même** aux attaques les plus favorables à l’attaquant.

> [!ex] Midway (1942)
> Les Américains soupçonnent que « AF » désigne Midway dans les messages japonais. Ils envoient en clair par radio un faux message : « Midway manque d’eau douce ». Le poste japonais le retransmet chiffré à son état-major : « AF manque d’eau ». En interceptant ce chiffré, ils obtiennent un couple (clair choisi, chiffré), ce qui confirme le code et aide à casser le système.

**Ce que l’attaquant peut obtenir**, du plus au moins complet :

1. **cassage complet** : il trouve la clef $k$ (donc il peut tout déchiffrer) ;
2. **cassage global** : il sait calculer $d_k$ sans connaître la clef ;
3. **cassage local** : il trouve le clair d’un chiffré particulier ;
4. **cassage partiel** : il obtient quelques informations sur le clair ou la clef (« le message parle d’argent », « la clef est paire »).

## À quoi sert la cryptologie ?

Dès les **boules d’argile sumériennes** (un caillou par mouton, enfermé dans une boule scellée pour qu’on ne puisse pas tricher sur le nombre de bêtes livrées), on retrouve les trois usages :

- **intégrité** : l’information n’a été ni tronquée ni modifiée ;
- **authenticité** : on est certain de son **origine** (c’est bien Alice qui l’a envoyée) ;
- **confidentialité** : un tiers non autorisé n’a pas accès au clair.

La **signature** (non-répudiation) est une authenticité **prouvable à un tiers** : Alice ne peut pas nier avoir envoyé le message, et Bob peut le prouver à un juge.

| Usage | Outil |
|---|---|
| confidentialité | chiffrement symétrique, ou asymétrique avec la **clef publique du destinataire** |
| authenticité, signature | asymétrique : Alice transforme le message avec **sa clef privée**, tout le monde vérifie avec sa clef publique |
| intégrité | **fonction de hachage** : on envoie $m$ et son empreinte $h(m)$ |

**Pourquoi la signature utilise la clef privée de l’expéditeur** : seule Alice connaît sa clef privée, donc seule elle peut produire la signature ; et comme sa clef publique est connue de tous, n’importe qui peut la vérifier. C’est exactement l’inverse du chiffrement (où seul le destinataire doit pouvoir lire).

### Combiner les outils

- **Chiffrement hybride** : la cryptographie asymétrique est lente ; on s’en sert seulement pour **échanger une clef secrète**, puis un chiffrement symétrique (rapide) protège la suite des échanges. C’est ce que fait **HTTPS**.

```mermaid
%% Chiffrement hybride (principe de HTTPS)
sequenceDiagram
  participant A as Alice (navigateur)
  participant B as Bob (serveur)
  B->>A: clef publique de Bob
  Note over A: tire une clef secrète k au hasard
  A->>B: e_B(k) : k chiffrée avec la clef publique
  Note over B: déchiffre avec sa clef privée, obtient k
  A->>B: messages chiffrés avec k (AES, rapide)
  B->>A: réponses chiffrées avec k
```

- **Signature et confidentialité** : Alice envoie $\big(e_B(m),\ d_A(e_B(m))\big)$. Tout le monde peut vérifier la signature avec la clef publique d’Alice ($e_A$), mais seul Bob peut déchiffrer $m$.
- On signe en pratique une **empreinte** : $(m, d_A(h(m)))$. Sinon, avec RSA, un adversaire fabrique facilement des couples (message, signature) valides : il choisit $s$ au hasard et pose $m = e_A(s)$ (voir le chapitre RSA).

### Trois époques

1. **Depuis l’écriture** : secret diplomatique et militaire (César, Vigenère, Enigma).
2. **Depuis les années 1970** : informatique, invention de la **clef publique** (Diffie-Hellman 1976, RSA 1977), usage grand public (cartes à puce, Internet), sécurité fondée sur des **problèmes mathématiques difficiles** (factoriser un grand nombre).
3. **Demain** : l’ordinateur **quantique** menace RSA ; des cryptosystèmes **post-quantiques** (dont certains conçus à Limoges) reposent sur d’autres problèmes qui lui résistent.

> [!exam] À retenir
> - Déchiffrer (avec la clef) ≠ décrypter (sans la clef) ; on ne dit pas « crypter ».
> - Symétrique : une clef partagée ; asymétrique : clef publique pour chiffrer, clef privée pour déchiffrer.
> - Kerckhoffs : seule la clef est secrète, l’algorithme est supposé connu.
> - $d_k(e_k(x)) = x$, donc $e_k$ injective ; attaques à chiffrés seuls, clairs connus, clairs choisis, chiffrés choisis.
> - Intégrité (hachage), authenticité/signature (clef **privée** de l’expéditeur), confidentialité (clef **publique** du destinataire) ; HTTPS = hybride.
