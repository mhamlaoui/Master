## Les outils de calcul

| Notion | Règle |
|---|---|
| taille d’un bloc /n | $2^{32-n}$ adresses, $2^{32-n} - 2$ hôtes (on retire réseau et broadcast) |
| alignement | un bloc /n **commence à un multiple de sa taille** |
| réseau d’une adresse | adresse **ET** masque ; de tête : le plus grand multiple de la taille du bloc |
| préfixe d’une plage | nombre de **bits communs** entre la première et la dernière adresse du bloc complet |
| découper en $2^k$ | emprunter $k$ bits : /n → /(n + k) |
| agréger | deux blocs voisins, de même taille et alignés : /n + /n → /(n − 1) |

| Préfixe | Adresses | Pas | Préfixe | Adresses | Pas |
|---|---|---|---|---|---|
| /30 | 4 | 4 (4ᵉ octet) | /22 | 1 024 | 4 (3ᵉ octet) |
| /28 | 16 | 16 | /20 | 4 096 | 16 |
| /27 | 32 | 32 | /19 | 8 192 | 32 |
| /24 | 256 | 1 (3ᵉ octet) | /18 | 16 384 | 64 |

## Q1.a — Préfixe CIDR d’une plage

> [!enonce] Énoncé — Question 1.a
> Calculer la taille du préfixe réseau (notation CIDR) des plages suivantes (exemple : 10.0.0.1 – 10.255.255.254 → 10.0.0.0/8) :
>
> - 192.168.15.117 – 192.168.15.118
> - 172.16.0.1 – 172.31.255.254
> - 10.1.64.1 – 10.1.127.254
> - 210.44.8.81 – 210.44.8.94

> [!warn] Plage d’hôtes
> Les plages données vont du premier au dernier **hôte** : on ajoute le réseau avant et le broadcast après pour retrouver le bloc complet.

**La méthode.** On écrit en binaire la première et la dernière adresse ; on compte combien de bits sont **identiques au début** : c’est le préfixe $n$. On met ensuite tous les bits suivants à 0 pour obtenir l’adresse réseau. Les octets entiers qui ne changent pas comptent chacun pour 8 bits communs : il suffit de convertir en binaire **l’octet qui change**.

**Plage 1 : 192.168.15.117 – 192.168.15.118.**

- Les trois premiers octets (192.168.15) sont identiques : 24 bits communs.
- Le dernier octet change. En binaire (poids 128, 64, 32, 16, 8, 4, 2, 1) : $117 = 64 + 32 + 16 + 4 + 1$ = `0111 0101` et $118 = 64 + 32 + 16 + 4 + 2$ = `0111 0110`.
- Les 6 premiers bits (`011101`) sont communs, les 2 derniers diffèrent : préfixe $24 + 6 = 30$.
- Adresse réseau : on met les 2 derniers bits à 0, `0111 0100` = 116. Le bloc /30 contient $2^{32-30} = 4$ adresses : 116 (réseau), 117 et 118 (les deux hôtes), 119 (broadcast).

Réponse : **192.168.15.116/30**. C’est la taille typique d’un lien point à point entre deux routeurs (exactement 2 hôtes).

**Plage 2 : 172.16.0.1 – 172.31.255.254.**

- Le 1er octet (172) est identique : 8 bits communs.
- Le 2ᵉ octet va de 16 à 31 : $16$ = `0001 0000` et $31$ = `0001 1111`. Les 4 premiers bits (`0001`) sont communs.
- Préfixe $8 + 4 = 12$ ; adresse réseau 172.16.0.0 (tous les bits suivants à 0).

Réponse : **172.16.0.0/12**. C’est l’une des trois plages privées de la RFC 1918.

**Plage 3 : 10.1.64.1 – 10.1.127.254.**

- Les deux premiers octets (10.1) sont identiques : 16 bits communs.
- Le 3ᵉ octet va de 64 à 127 : $64$ = `0100 0000` et $127$ = `0111 1111`. Seuls les 2 premiers bits (`01`) sont communs.
- Préfixe $16 + 2 = 18$ ; adresse réseau 10.1.64.0.

Réponse : **10.1.64.0/18** ($2^{14} = 16\,384$ adresses, soit 64 blocs de 256).

**Plage 4 : 210.44.8.81 – 210.44.8.94.**

- La plage va du premier au dernier **hôte** : le bloc complet va de 80 (réseau) à 95 (broadcast).
- $80$ = `0101 0000` et $95$ = `0101 1111` : 4 bits communs, préfixe $24 + 4 = 28$.

Réponse : **210.44.8.80/28** (16 adresses, 14 hôtes de .81 à .94).

> [!tip] Le raccourci par la taille
> Le bloc complet de la plage 4 contient $95 - 80 + 1 = 16 = 2^4$ adresses. Or un /n contient $2^{32-n}$ adresses, donc $32 - n = 4$ et $n = 28$. Il reste à vérifier que le début (80) est un **multiple de 16** ($80 = 5 \times 16$) : sinon, ce ne serait pas un bloc valide.

## Q1.b — Sous-réseau d’une adresse (192.168.130.0, masque 255.255.255.224)

> [!enonce] Énoncé — Question 1.b
> Le réseau 192.168.130.0 utilise le masque 255.255.255.224. À quels sous-réseaux appartiennent les adresses 192.168.130.10, .67, .93, .199, .222 et .250 ?

**Étape 1 — Lire le masque.** Les trois premiers octets du masque valent 255 (24 bits à 1). Le dernier vaut $224 = 128 + 64 + 32$ = `1110 0000` : 3 bits à 1 de plus. Le préfixe est donc $24 + 3 = $ **/27**. Il reste $32 - 27 = 5$ bits d’hôte, donc des blocs de $2^5 = 32$ adresses, et les 3 bits empruntés donnent $2^3 = 8$ sous-réseaux :

| n° | réseau | hôtes | broadcast | n° | réseau | hôtes | broadcast |
|---|---|---|---|---|---|---|---|
| 0 | .0 | .1 – .30 | .31 | 4 | .128 | .129 – .158 | .159 |
| 1 | .32 | .33 – .62 | .63 | 5 | .160 | .161 – .190 | .191 |
| 2 | .64 | .65 – .94 | .95 | 6 | .192 | .193 – .222 | .223 |
| 3 | .96 | .97 – .126 | .127 | 7 | .224 | .225 – .254 | .255 |

**Étape 2 — Trouver le réseau d’une adresse.** La règle exacte est **adresse ET masque** (bit à bit). Pour .67 :

```text
    0100 0011   (67)
ET  1110 0000   (224)
  = 0100 0000   (64)   → réseau 192.168.130.64/27
```

De tête, c’est plus rapide : on prend le **plus grand multiple de 32 inférieur ou égal** à l’adresse ($67 = 2 \times 32 + 3$, donc 64).

| Adresse | Calcul
|---|---|---|
| .10 | 0 × 32 + 10 | 192.168.130.0/27 |
| .67 | 2 × 32 + 3 | 192.168.130.64/27 |
| .93 | 2 × 32 + 29 | 192.168.130.64/27 |
| .199 | 6 × 32 + 7 | 192.168.130.192/27 |
| .222 | 6 × 32 + 30 | 192.168.130.192/27 (hôte, le broadcast est .223) |
| .250 | 7 × 32 + 26 | 192.168.130.224/27 |

**Ce qu’il faut remarquer.** .222 est encore un **hôte** du sous-réseau .192 : le broadcast de ce sous-réseau est .223. Les machines .67 et .93 sont dans le **même** sous-réseau : elles se parlent directement, sans routeur. .199 et .250 sont dans des sous-réseaux différents : il leur faut un routeur pour communiquer.

## Q1.c — Agréger 172.19.16.0/24 à 172.19.63.0/24

> [!enonce] Énoncé — Question 1.c
> Regrouper les réseaux 172.19.16.0/24, 172.19.17.0/24, 172.19.18.0/24, …, 172.19.62.0/24, 172.19.63.0/24 en le plus petit nombre de blocs de plus grande taille possible.

**Ce qu’on cherche.** Les deux premiers octets (172.19) ne changent pas ; seul le 3ᵉ octet varie, de 16 à 63, soit $63 - 16 + 1 = 48$ réseaux /24. On veut les regrouper en **blocs alignés** : un bloc de $2^k$ réseaux /24 est un /$(24 - k)$, et il doit **commencer à un multiple de $2^k$** sur le 3ᵉ octet.

**Essai 1 — Un seul bloc ?** 48 n’est pas une puissance de 2 ; le plus petit bloc qui contient 16 à 63 est un bloc de 64 réseaux (un /18). Mais un bloc de 64 commence à un multiple de 64, donc à 0 : il irait de 0 à 63 et contiendrait 0 à 15, qui ne font pas partie de nos réseaux. **Impossible.**

**Essai 2 — On découpe en blocs alignés, du plus grand possible.**

- **16 à 31** : 16 réseaux, et 16 est un multiple de 16. C’est un bloc de $16 = 2^4$ réseaux /24, donc un /$(24 - 4)$ = **/20**. En binaire, 16 à 31 = `0001 xxxx` : 4 bits fixes dans le 3ᵉ octet, $16 + 4 = 20$ ✓.
- **32 à 63** : 32 réseaux, et 32 est un multiple de 32. C’est un bloc de $32 = 2^5$ réseaux, donc un /$(24 - 5)$ = **/19**. En binaire, 32 à 63 = `001x xxxx` : 3 bits fixes, $16 + 3 = 19$ ✓.

Réponse : **172.19.16.0/20 et 172.19.32.0/19** (2 blocs ; on ne peut pas faire moins, puisqu’un seul bloc est impossible).

> [!warn] Bloc mal aligné
> « 172.19.16.0/18 » n’existe pas : un /18 commence sur un multiple de 64. C’est l’erreur la plus fréquente.

## Q1.d — Découper 193.50.192.0/18 en 4

> [!enonce] Énoncé — Question 1.d
> Décomposer l’adresse 193.50.192.0/18 en 4 sous-réseaux et donner les plages d’adresses de chacun.

**Étape 1 — Combien de bits emprunter ?** Pour obtenir 4 sous-réseaux, on emprunte $k$ bits à la partie hôte avec $2^k = 4$, donc $k = 2$ : le préfixe passe de /18 à /$(18 + 2)$ = **/20**.

**Étape 2 — La taille de chaque sous-réseau.** Un /20 laisse $32 - 20 = 12$ bits d’hôte : $2^{12} = 4096$ adresses, soit $4096 / 256 = 16$ valeurs du 3ᵉ octet, et $4096 - 2 = 4094$ hôtes utilisables.

**Étape 3 — Les plages.** Le /18 de départ couvre $2^{14} / 256 = 64$ valeurs du 3ᵉ octet, de 192 à 255. On le coupe en 4 tranches de 16 : 192, 208, 224, 240. Pour chaque tranche, le réseau a tous les bits d’hôte à 0, le broadcast tous à 1 (dernière valeur du 3ᵉ octet, et .255), et les hôtes sont entre les deux :

| Sous-réseau | Premier hôte | Dernier hôte | Broadcast |
|---|---|---|---|
| 193.50.192.0/20 | .192.1 | .207.254 | .207.255 |
| 193.50.208.0/20 | .208.1 | .223.254 | .223.255 |
| 193.50.224.0/20 | .224.1 | .239.254 | .239.255 |
| 193.50.240.0/20 | .240.1 | .255.254 | .255.255 |

*Vérification en binaire du 3ᵉ octet* : 192 = `11 00 0000`, 208 = `11 01 0000`, 224 = `11 10 0000`, 240 = `11 11 0000`. Les deux premiers bits (`11`) viennent du /18 ; les 2 bits empruntés prennent les 4 valeurs 00, 01, 10, 11, une par sous-réseau.

## Exercice 2 — La société 131.17.96.0/19

> [!enonce] Énoncé — Exercice 2 (routage et communication)
> Une société a obtenu le réseau **131.17.96.0/19**. Le schéma de l’énoncé (redessiné ci-dessous, les « ? » et « _ » sont à compléter) relie trois réseaux /22 au routeur R1, le réseau Vente /20 au routeur R2, R1 et R2 par le réseau I, et R2 au FAI.
>
> (a) Compléter les informations manquantes sur le schéma.
>
> (b) Est-il possible de rajouter un nouveau réseau ? Donner son adresse et son préfixe.
>
> (c) Donner la table de routage du routeur R2 qui permet l’accès à Internet. Est-il possible de combiner les destinations accessibles par le routeur R1 ?

```svg Le schéma de l’exercice 2 avec ses trous : adresses des réseaux et des interfaces de routeurs à retrouver
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 770 270" width="770"><rect x="20" y="20" width="150" height="56" rx="6" class="ok"/><text x="95" y="40" text-anchor="middle">Admin</text><text x="95" y="57" text-anchor="middle" class="small mono">131.17.96.0/22</text><text x="95" y="71" text-anchor="middle" class="small mono">R1 : 131.17.__.254</text><path d="M170,48 L270,128" class="ln"/><rect x="20" y="100" width="150" height="56" rx="6" class="ok"/><text x="95" y="120" text-anchor="middle">Direction</text><text x="95" y="137" text-anchor="middle" class="small mono">?/22</text><text x="95" y="151" text-anchor="middle" class="small mono">R1 : 131.17.103.254</text><path d="M170,128 L270,128" class="ln"/><rect x="20" y="180" width="150" height="56" rx="6" class="ok"/><text x="95" y="200" text-anchor="middle">Prod</text><text x="95" y="217" text-anchor="middle" class="small mono">?/22</text><text x="95" y="231" text-anchor="middle" class="small mono">R1 : 131.17.107.___</text><path d="M170,208 L270,128" class="ln"/><circle cx="290" cy="128" r="22" class="warn"/><text x="290" y="133" text-anchor="middle">R1</text><path d="M312,128 L478,128" class="ln"/><text x="395" y="110" text-anchor="middle" class="small mono">réseau I : 192.168.1.0/24</text><text x="395" y="150" text-anchor="middle" class="small mono">R1 = .253 · R2 = .254</text><circle cx="500" cy="128" r="22" class="warn"/><text x="500" y="133" text-anchor="middle">R2</text><rect x="430" y="200" width="150" height="56" rx="6" class="ok"/><text x="505" y="220" text-anchor="middle">Vente</text><text x="505" y="237" text-anchor="middle" class="small mono">?/20</text><text x="505" y="251" text-anchor="middle" class="small mono">R2 : 131.__.127.254</text><path d="M500,150 L505,200" class="ln"/><path d="M522,128 L600,128" class="ln"/><rect x="600" y="90" width="150" height="76" rx="6" class="acc"/><text x="675" y="110" text-anchor="middle">FAI → Internet</text><text x="675" y="128" text-anchor="middle" class="small mono">193.50.128.0/17</text><text x="675" y="143" text-anchor="middle" class="small mono">R2 = 193.50.128.201</text><text x="675" y="158" text-anchor="middle" class="small mono">FAI = 193.50.255.254</text></svg>
```

**Les données.** Le /19 laisse $32 - 19 = 13$ bits machine, soit $2^{13} = 8192$ adresses, ce qui correspond à $8192 / 256 = 32$ valeurs du 3ᵉ octet : de 96 à 127. Les routeurs prennent la dernière adresse d’hôte de chaque réseau (.254).

**La méthode pour retrouver un bloc.** Un /22 laisse 10 bits machine, soit $2^{10} = 1024$ adresses = **4 valeurs** du 3ᵉ octet : un /22 commence donc toujours sur un multiple de 4 du 3ᵉ octet (96, 100, 104…). Un /20 couvre **16** valeurs et commence sur un multiple de 16. Connaissant une adresse du réseau (celle du routeur), on cherche le multiple de 4 (ou de 16) juste en dessous :

- Direction : le routeur est en `.103.254`, et $103 = 4 \times 25 + 3$ : le multiple de 4 juste en dessous est $4 \times 25 = 100$, donc le réseau couvre 100 à 103 ;
- Prod : $107 = 4 \times 26 + 3$, multiple inférieur $104$, réseau 104 à 107 ;
- Vente (/20) : $127 = 16 \times 7 + 15$, multiple de 16 inférieur $112$, réseau 112 à 127.

| Réseau | Indice du schéma | Bloc |
|---|---|---|
| Admin | /22, R1 en 131.17.99.254 | **131.17.96.0/22** (96 – 99) |
| Direction | /22, R1 en 131.17.103.254 ; 103 = 4 × 25 + 3 | **131.17.100.0/22** (100 – 103) |
| Prod | /22, R1 en 131.17.107.x ; 107 = 4 × 26 + 3 | **131.17.104.0/22** (104 – 107), R1 en .107.254 |
| Vente | /20, R2 en 131.17.127.254 ; 127 = 16 × 7 + 15 | **131.17.112.0/20** (112 – 127) |
| réseau I (R1 – R2) | 192.168.1.0/24, R1 = .253, R2 = .254 | interconnexion privée |
| réseau FAI | 193.50.128.0/17, R2 = 193.50.128.201, FAI = 193.50.255.254 | interconnexion |

**Q2.b** : la plage **131.17.108.0/22** (108 – 111, 1 022 hôtes) est libre ; on la branche de préférence sur R1, à côté des autres /22.

**Q2.c — table de routage de R2**

| Destination | Passerelle | Interface | Rôle |
|---|---|---|---|
| 192.168.1.0/24 | directe | 192.168.1.254 | réseau I |
| 131.17.112.0/20 | directe | 131.17.127.254 | Vente |
| 193.50.128.0/17 | directe | 193.50.128.201 | réseau FAI |
| 131.17.96.0/22 | 192.168.1.253 | 192.168.1.254 | Admin via R1 |
| 131.17.100.0/22 | 192.168.1.253 | 192.168.1.254 | Direction via R1 |
| 131.17.104.0/22 | 192.168.1.253 | 192.168.1.254 | Prod via R1 |
| 0.0.0.0/0 | 193.50.255.254 | 193.50.128.201 | défaut vers Internet |

```bash
ip route add 131.17.96.0/22 via 192.168.1.253
ip route add 131.17.100.0/22 via 192.168.1.253
ip route add 131.17.104.0/22 via 192.168.1.253
ip route add default via 193.50.255.254
```

> [!warn] Passerelle joignable
> La passerelle doit être sur un réseau **directement connecté** : 192.168.1.253 (R1 côté réseau I), jamais 131.17.99.254.

**Combiner les routes de R1** (agrégation). Deux blocs peuvent fusionner en un bloc deux fois plus grand s’ils sont **côte à côte** et que le bloc obtenu commence sur un multiple de sa taille.

- 96–99 et 100–103 : ensemble, 96 à 103, soit 8 valeurs (un /21), et 96 est un multiple de 8 : ils fusionnent en **131.17.96.0/21**.
- 104–107 ne peut pas rejoindre ce /21 dans un /20 propre sans prendre aussi 108–111 (un /20 couvre 16 valeurs : 96 à 111). Il reste donc en /22.

On passe de 3 routes à 2. On peut même n’en mettre qu’**une seule**, 131.17.96.0/20 (96 à 111), si l’on accepte d’y inclure le bloc libre 108–111 : un paquet vers une adresse de ce bloc arrivera à R1, qui le jettera faute de réseau. Côté FAI, tout le /19 est derrière R2 : une seule route suffit, 131.17.96.0/19 via 193.50.128.201.

**Règle du plus long préfixe** : si plusieurs routes correspondent, la plus spécifique gagne ; la route par défaut (/0) est le dernier recours.

> [!exam] À retenir
> - Un bloc /n commence à un multiple de $2^{32-n}$ ; hôtes = $2^{32-n} - 2$.
> - Agréger : blocs contigus **et** alignés ; découper : emprunter des bits.
> - Table de routage : réseaux directs, routes via une passerelle voisine, route par défaut.
> - Plan d’adressage : placer derrière un même routeur des blocs contigus pour les résumer.
