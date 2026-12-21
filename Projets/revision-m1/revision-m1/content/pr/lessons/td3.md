## Ce que travaille ce TD

Deux mécanismes vus en cours, appliqués sur des chiffres :

1. **La fragmentation IP** le long d’un chemin dont les liens ont des MTU différentes : combien de datagrammes l’émetteur fabrique, comment ils sont découpés en route, ce que contiennent les en-têtes des fragments, et ce qui se passe si un fragment se perd.
2. **La lecture différée d’un flux temps réel** (voix sur IP avec RTP) : pourquoi le récepteur attend un temps fixe avant de jouer chaque paquet, et pourquoi certains paquets arrivés trop tard sont jetés.

## Exercice 1 — Fragmentation

> [!enonce] Énoncé — Exercice 1
> Kathleen envoie à Joe une lettre de **8 ko** (TCP). La connexion traverse 3 liens : **Link 1** (Kathleen – R1), MTU = **512 octets** ; **Link 2** (R1 – R2), MTU = **1500 octets** ; **Link 3** (R2 – Joe), MTU = **256 octets**. Les en-têtes IP font **20 octets**, les en-têtes TCP **20 octets** et les en-têtes des trames, pour les 3 types de liens, **30 octets**. Chaque datagramme IP est émis avec un identifiant incrémenté de 1 par rapport au précédent.
>
> a. Combien de **datagrammes** sont générés par l’ordinateur de Kathleen dans la couche IP ? b. Combien de **fragments** Joe reçoit-il dans la couche IP ? Expliquer le calcul. c. Décrire les en-têtes des 4 premiers datagrammes et du dernier datagramme que Joe reçoit, en indiquant uniquement : taille du datagramme, identifiant, offset et drapeaux (identifiant du premier datagramme émis par Kathleen : **672**). d. Que se passe-t-il si le **dernier datagramme se perd** sur le lien 3 ? Combien de datagrammes IP seront retransmis par l’ordinateur de Kathleen ? Combien de fragments retransmis Joe va-t-il recevoir ?

### Les règles dont on a besoin

**L’emboîtement des en-têtes.** Une trame contient un datagramme IP, qui contient un segment TCP, qui contient les données :

$$
\underbrace{30}_{\text{trame}} + \underbrace{20}_{\text{IP}} + \underbrace{20}_{\text{TCP}} + \text{données}
$$

**L’hypothèse de lecture de la MTU.** L’énoncé donne la taille des en-têtes de **trame** : on comprend donc que la MTU indiquée est la taille **maximale de la trame** sur le lien, en-tête de trame compris. Le plus grand datagramme IP qui passe sur un lien vaut alors **MTU − 30**. (L’autre lecture, plus courante, où la MTU est directement la taille maximale du datagramme IP, est traitée à la fin de l’exercice : la méthode est la même, seuls les nombres changent.)

**Qui fragmente quoi.**

- L’**émetteur** (TCP chez Kathleen) découpe lui-même la lettre en segments assez petits pour son **premier** lien : il ne fabrique jamais de datagramme plus grand que ce que Link 1 accepte. Ces datagrammes ne sont pas des fragments.
- Un **routeur** qui doit faire passer un datagramme sur un lien de MTU plus petite le **fragmente** : il découpe la **partie données** du datagramme (tout ce qui suit l’en-tête IP, en-tête TCP compris) et donne à chaque morceau son propre en-tête IP de 20 octets.
- Chaque fragment (sauf le dernier) porte une quantité de données **multiple de 8**, car l’offset est compté en **unités de 8 octets**.
- Tous les fragments d’un même datagramme gardent **son identifiant** ; le drapeau **MF** (*More Fragments*) vaut 1 sur tous sauf le dernier.
- Seul le **destinataire** (Joe) réassemble ; les routeurs ne recollent jamais les fragments.

### a. Les datagrammes émis par Kathleen

**Étape 1 — La taille maximale d’un datagramme sur Link 1.** $512 - 30 = 482$ octets.

**Étape 2 — Les données utiles par datagramme.** On retire l’en-tête IP et l’en-tête TCP : $482 - 20 - 20 = 442$ octets de lettre par datagramme. (Ce n’est pas une fragmentation : pas de contrainte de multiple de 8 ici.)

**Étape 3 — Le nombre de datagrammes.** On prend 8 ko = $8 \times 1024 = 8192$ octets :

$$
\frac{8192}{442} \approx 18{,}5 \quad \Rightarrow \quad 19 \text{ datagrammes}
$$

- les 18 premiers sont **pleins** : $18 \times 442 = 7956$ octets de lettre, chaque datagramme fait **482 octets** ;
- le 19ᵉ transporte le reste : $8192 - 7956 = 236$ octets de lettre, soit un datagramme de $236 + 20 + 20 = $ **276 octets**.

**Réponse : 19 datagrammes**, d’identifiants 672 à $672 + 18 = 690$.

### b. Les fragments reçus par Joe

**Sur Link 2 (MTU 1500)** : un datagramme peut y faire $1500 - 30 = 1470$ octets. Les datagrammes de Kathleen (482 au plus) passent **sans fragmentation**.

**Sur Link 3 (MTU 256)** : un datagramme peut y faire au plus $256 - 30 = 226$ octets, soit $226 - 20 = 206$ octets de données IP par fragment. Comme cette quantité doit être un **multiple de 8**, on prend le plus grand multiple de 8 inférieur ou égal à 206 :

$$
\left\lfloor \frac{206}{8} \right\rfloor \times 8 = 25 \times 8 = 200 \text{ octets de données par fragment}
$$

R2 doit donc fragmenter chaque datagramme :

- **un datagramme plein** (482 octets) a $482 - 20 = 462$ octets de données IP (les 20 octets d’en-tête TCP + 442 de lettre). Découpage : $200 + 200 + 62$, soit **3 fragments** ;
- **le dernier datagramme** (276 octets) a $276 - 20 = 256$ octets de données IP. Découpage : $200 + 56$, soit **2 fragments**.

$$
18 \times 3 + 1 \times 2 = 54 + 2 = 56 \text{ fragments}
$$

**Réponse : Joe reçoit 56 fragments.**

### c. Les en-têtes des fragments reçus par Joe

Pour chaque fragment : **taille** = 20 (en-tête IP) + données ; **identifiant** = celui du datagramme d’origine ; **offset** = position des données dans le datagramme d’origine, divisée par 8 ; **drapeaux** : DF = 0 (la fragmentation est autorisée), MF = 1 sauf sur le dernier fragment d’un datagramme.

| fragment reçu | taille | identifiant | données (octets du datagramme d’origine) | offset | drapeaux |
|---|---|---|---|---|---|
| 1er | $20 + 200 = 220$ | 672 | 0 à 199 | $0 / 8 = 0$ | MF = 1 |
| 2e | $20 + 200 = 220$ | 672 | 200 à 399 | $200 / 8 = 25$ | MF = 1 |
| 3e | $20 + 62 = 82$ | 672 | 400 à 461 | $400 / 8 = 50$ | MF = 0 (fin de 672) |
| 4e | $20 + 200 = 220$ | 673 | 0 à 199 | 0 | MF = 1 |
| … | | | | | |
| dernier (56e) | $20 + 56 = 76$ | **690** | 200 à 255 | $200 / 8 = 25$ | MF = 0 |

*Vérification du 3e fragment* : $200 + 200 + 62 = 462$ ✓, les données du datagramme 672 sont entièrement couvertes. *Le dernier* : le datagramme 690 (le 19ᵉ, $672 + 18$) est découpé en $200 + 56$ ; son second fragment commence à l’octet 200, donc offset 25, et c’est la fin du datagramme, donc MF = 0.

### d. Si le dernier fragment se perd sur Link 3

**Côté Joe (couche IP).** Joe reçoit le premier fragment du datagramme 690 (MF = 1), mais jamais le second. Il ne peut pas reconstituer le datagramme : au bout du **délai de réassemblage** (quelques dizaines de secondes), il **jette** le fragment reçu (et peut envoyer un message ICMP « temps de réassemblage dépassé »). La couche TCP de Joe ne reçoit donc **jamais** le segment 19.

**Côté Kathleen (couche TCP).** IP ne retransmet rien lui-même : c’est TCP qui s’en charge. Le segment 19 n’étant jamais acquitté, le **temporisateur de retransmission** de Kathleen expire et TCP **renvoie ce segment**. Il est encapsulé dans un **nouveau datagramme IP**, avec un **nouvel identifiant** (le suivant, 691) : ce n’est pas un « fragment manquant » qu’on renvoie, mais un datagramme complet.

**Réponse.**

- Kathleen retransmet **1 datagramme IP** (276 octets, identifiant 691) ;
- il est de nouveau fragmenté par R2 en $200 + 56$ : Joe reçoit **2 fragments** retransmis.

> [!warn] Perdre un fragment, c’est perdre tout le datagramme
> Il suffit qu’un seul fragment se perde pour que **tout** le datagramme soit retransmis, et donc refragmenté. Plus un datagramme est découpé en fragments, plus il a de chances d’être perdu. C’est pourquoi TCP essaie d’éviter la fragmentation (découverte de la MTU du chemin, drapeau DF).

### Variantes selon la lecture de l’énoncé

> [!tip] Si « 8 ko » vaut 8000 octets
> Toujours 19 datagrammes ($8000 / 442 \approx 18{,}1$), mais le dernier ne transporte que $8000 - 7956 = 44$ octets de lettre : datagramme de $44 + 40 = 84$ octets, qui passe sur Link 3 **sans être fragmenté** ($84 \le 226$). Joe reçoit $18 \times 3 + 1 = 55$ fragments ; le dernier a une taille de 84, l’identifiant 690, offset 0, MF = 0. En cas de perte, 1 datagramme retransmis et 1 fragment reçu.

> [!tip] Si la MTU est la taille maximale du datagramme IP
> On ne retire plus les 30 octets de trame. Sur Link 1 : $512 - 40 = 472$ octets de lettre par datagramme, $8192 / 472 \approx 17{,}4$, donc **18 datagrammes** (le dernier transporte 168 octets : 208 octets en tout). Sur Link 3 : $256 - 20 = 236$, multiple de 8 inférieur : **232** octets par fragment. Un datagramme plein (492 octets de données IP) donne $232 + 232 + 28$ : 3 fragments, de tailles 252, 252, 48 et d’offsets 0, 29, 58 ; le dernier (208 octets) passe tel quel. Total : $17 \times 3 + 1 = 52$ fragments ; le dernier reçu a la taille 208, l’identifiant 689, offset 0, MF = 0.

## Exercice 2 — Protocole temps réel et lecture différée

> [!enonce] Énoncé — Exercice 2
> Session de voix sur IP (RTP sur UDP) entre A et B : chaque paquet est numéroté ; l’utilisateur sur A commence à parler au temps 0 ; A envoie un paquet toutes les **20 ms** ; B utilise le contenu de chaque paquet avec un retard fixe **$q = 210$ ms**. Les paquets arrivent sur B aux temps : 1 : 195 ms ; 2 : 245 ; 3 : 270 ; 4 : 295 ; 5 : 300 ; 6 : 310 ; 7 : 340 ; 8 : 380 ; 9 : 385 ; 10 : 405 ms. Sur le graphe : premier paquet $t_1 = 20$, première arrivée $r_1 = 195$, première utilisation $p_1 = 230$.
>
> a. Pourquoi certains paquets risquent-ils d’être **ignorés** ? b. Compléter le tableau en indiquant le temps d’utilisation de chacun des paquets reçus, et les paquets reçus mais ignorés.

### Le principe de la lecture différée

Le son doit être joué **régulièrement**, un échantillon toutes les 20 ms, comme il a été enregistré. Mais les paquets traversent le réseau avec des délais **variables** (files d’attente dans les routeurs) : c’est la **gigue** (*jitter*). Sur le tableau, les écarts entre arrivées vont de 5 ms (paquets 4 et 5) à 50 ms (paquets 1 et 2), alors que l’envoi est parfaitement régulier.

La solution : B ne joue pas un paquet dès qu’il arrive, mais **à heure fixe**, un retard $q$ après son **émission** :

$$
t_i = 20\,i \ \text{(émission du paquet } i\text{)}, \qquad p_i = t_i + q = 20\,i + 210 \ \text{(utilisation)}
$$

Pour le premier paquet : $p_1 = 20 + 210 = 230$ ms, comme sur le graphe. Les paquets sont ensuite joués toutes les 20 ms, régulièrement, quel que soit leur moment d’arrivée : la gigue est absorbée par un **tampon** (le paquet attend dans le tampon entre $r_i$ et $p_i$).

### a. Pourquoi des paquets sont ignorés

Un paquet n’est utile que s’il arrive **avant** son heure d’utilisation ($r_i \le p_i$). S’il arrive après, le son qu’il contient aurait déjà dû être joué : il est trop tard pour l’intercaler, le récepteur **l’ignore** (il comble le trou par un silence ou en répétant le son précédent). C’est le prix d’un retard $q$ fixe : plus $q$ est petit, plus la conversation est réactive, mais plus il y a de paquets trop tardifs ; plus $q$ est grand, moins on perd de paquets, mais plus le décalage gêne la conversation.

Il n’y a **pas de retransmission** : RTP s’appuie sur UDP, et de toute façon un paquet retransmis arriverait encore plus tard.

### b. Le tableau complété

Pour chaque paquet : on calcule $p_i = 20\,i + 210$ et on compare avec l’arrivée $r_i$.

| n° paquet | émission $t_i$ | arrivée $r_i$ | utilisation $p_i$ | $r_i \le p_i$ ? | résultat |
|---|---|---|---|---|---|
| 1 | 20 | 195 | **230** | oui (35 ms d’avance) | joué à 230 ms |
| 2 | 40 | 245 | **250** | oui (5 ms) | joué à 250 ms |
| 3 | 60 | 270 | **270** | oui (juste à temps) | joué à 270 ms |
| 4 | 80 | 295 | 290 | **non** (5 ms de retard) | **ignoré** |
| 5 | 100 | 300 | **310** | oui | joué à 310 ms |
| 6 | 120 | 310 | **330** | oui | joué à 330 ms |
| 7 | 140 | 340 | **350** | oui | joué à 350 ms |
| 8 | 160 | 380 | 370 | **non** (10 ms de retard) | **ignoré** |
| 9 | 180 | 385 | **390** | oui | joué à 390 ms |
| 10 | 200 | 405 | **410** | oui | joué à 410 ms |

**Réponse : les paquets 4 et 8 sont reçus mais ignorés** ; les 8 autres sont joués aux instants 230, 250, 270, 310, 330, 350, 390 et 410 ms.

*Sur le graphe* : la droite des utilisations ($p_i$) est un escalier régulier décalé de 210 ms par rapport à l’escalier d’émission ; un point d’arrivée situé **à droite** de cette droite correspond à un paquet trop tardif.

> [!warn] Paquet 3 : juste à temps
> Le paquet 3 arrive exactement à son heure d’utilisation ($r_3 = p_3 = 270$) : il est **joué** (l’arrivée n’est pas postérieure). Une condition stricte $r_i < p_i$ le ferait ignorer : préciser la convention choisie sur la copie.

> [!exam] À retenir
> - Données IP d’un fragment : multiple de 8 (offset en unités de 8 octets) ; on fragmente **tout ce qui suit l’en-tête IP**, en-tête TCP compris.
> - L’émetteur ne fabrique pas de fragments : TCP découpe selon son premier lien. Les routeurs fragmentent, seul le destinataire réassemble.
> - Ici : 19 datagrammes de 482 octets (le dernier 276), 3 fragments par datagramme plein sur Link 3 (200 + 200 + 62), 56 fragments reçus.
> - Un fragment perdu = datagramme entier perdu ; TCP retransmet le segment dans un **nouveau** datagramme (nouvel identifiant), refragmenté.
> - RTP, lecture différée : $p_i = t_i + q$ ; paquet ignoré si $r_i > p_i$ (ici les paquets 4 et 8).
