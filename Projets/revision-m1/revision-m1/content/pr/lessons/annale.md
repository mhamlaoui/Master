## Exercice 1 — Analyse de trafic (7 pts)

> [!enonce] Exercice 1 — Audit réseau et analyse de trafic (examen de décembre 2022)
> Soient les trames suivantes, capturées au sein du même réseau local :
>
> ```text
> trame 1
> 0000  24 11 45 AB 39 A5 4C 6D 58 23 68 A8 08 00 45 00
> 0010  00 28 AA 8E 00 00 3F 06 6B D8 C1 32 B9 11 C9 11
> 0020  22 14 00 16 4F E2 00 00 00 00 00 00 00 01 50 14
> 0030  00 00 FA 6D 00 00
> trame 2
> 0000  01 56 BC AB 10 20 4C 6D 58 23 68 A8 08 00 45 00
> 0010  00 28 64 62 00 00 3E 06 86 E8 A4 51 01 19 C9 11
> 0020  23 0A 01 BB 28 10 00 00 00 00 00 00 00 01 50 12
> 0030  00 00 F4 80 00 00
> ```
>
> a. Que peut-on apprendre de ces trames sur la configuration du réseau, les matériels qui communiquent et les services utilisés ? Justifier. (6 pts) b. Sur quelle machine du réseau cette capture a-t-elle pu avoir lieu ? (1 pt)

### Décodage

On applique la méthode du TD 2 : Ethernet de l’octet 0 à 13 (MAC destination, MAC source, type), IP à partir de l’octet 14 (`45` : en-tête de 20 octets), donc TCP à partir de l’octet 34. Chaque champ de plusieurs octets se lit en big-endian (`00 16` = $0x16 = 22$).

| Champ | Trame 1 | Trame 2 |
|---|---|---|
| MAC destination | `24:11:45:AB:39:A5` | `01:56:BC:AB:10:20` |
| MAC source | `4C:6D:58:23:68:A8` | `4C:6D:58:23:68:A8` (**la même**) |
| Type | `08 00` IPv4 | `08 00` IPv4 |
| IHL / longueur totale | 20 o / `00 28` = 40 o | 20 o / 40 o |
| Drapeaux / offset | `00 00` : pas de fragmentation | idem |
| TTL | `3F` = 63 | `3E` = 62 |
| Protocole | `06` TCP | `06` TCP |
| IP source | `C1 32 B9 11` = **193.50.185.17** | `A4 51 01 19` = **164.81.1.25** |
| IP destination | `C9 11 22 14` = **201.17.34.20** | `C9 11 23 0A` = **201.17.35.10** |
| Port source | `00 16` = **22 (SSH)** | `01 BB` = **443 (HTTPS)** |
| Port destination | `4F E2` = 20450 (éphémère) | `28 10` = 10256 (éphémère) |
| Seq / ack | 0 / 1 | 0 / 1 |
| En-tête TCP | `50` → 20 o, aucune donnée | idem |
| Drapeaux | `14` = **RST + ACK** | `12` = **SYN + ACK** |

### a. Ce qu’on apprend (6 pts)

- Ce sont deux **réponses de serveurs** (port source bien connu) à des **clients du réseau local** (ports éphémères en destination).
- **Trame 1** : le serveur SSH `193.50.185.17` répond **RST+ACK** au SYN du client `201.17.34.20` (ack = 1 = seq du SYN + 1) : le port 22 est **fermé**, connexion refusée.
- **Trame 2** : le serveur HTTPS `164.81.1.25` répond **SYN+ACK** au client `201.17.35.10` : le service est **ouvert**, la connexion est en cours d’établissement (2e étape de la poignée de main).
- Les IP sources sont **extérieures** et les deux trames ont **la même MAC source avec des IP sources différentes** : `4C:6D:58:23:68:A8` est la **passerelle** (routeur) du réseau local.
- Les deux clients reçoivent leurs trames du même routeur sur la même interface : ils sont dans le **même réseau local**. Bits communs : $34 = 0010001\,0$, $35 = 0010001\,1$, soit $8 + 8 + 7 = 23$ bits : préfixe **au plus /23** (`201.17.34.0/23` ou plus large). Ce sont des adresses **publiques** : pas de NAT, les machines sont joignables depuis Internet.
- **TTL** : avec un départ à 64, le serveur SSH est à 1 routeur (le routeur local) et le serveur HTTPS à 2 routeurs. `193.50.185.x` est le réseau du FAI de l’exercice 3.
- Détail qui montre qu’on sait lire une MAC : la MAC destination de la trame 2 commence par `01` (**impair**), en principe une adresse de **groupe**, incohérente pour un SYN+ACK unicast. On peut le signaler (trame forgée ou adresse fabriquée pour l’exercice).

### b. Où a eu lieu la capture ? (1 pt)

Sur un réseau commuté, chaque machine ne voit que ses propres trames. Les deux trames vont vers **deux MAC différentes** mais viennent du **même émetteur** : la capture a été faite **sur le routeur** `4C:6D:58:23:68:A8` (côté réseau local), ou sur un port miroir du switch. Autre indice : les trames font **54 octets** (< 60), capturées avant le bourrage, donc **sur la machine émettrice**.

## Exercice 2 — Le relais TCP (3 pts)

> [!enonce] Exercice 2 — Programmation réseau
> Soit le programme suivant. Décrire ce qu’il fait et corriger les erreurs qui s’y sont glissées.
>
> ```python
> #!/usr/bin/python
> import os,socket,sys
>
> adresse_hote = ''
> numero_port = 6800
> tsap_relais = ('',6789)
> ma_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM, socket.IPPROTO_TCP)
> ma_socket.bind(adresse_hote, numero_port)
>
> while 1:
>     (nouvelle_connexion, depuis) = ma_socket.accept()
>     pid = os.fork
>     if (not pid) :
>         socket_relais = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
>         socket_relais.connect(tsap_relais)
>         pid2 = os.fork()
>         if pid2 :
>             while 1:
>                 donnees = ma_socket.recv(1024)
>                 socket_relais.send(donnees)
>             nouvelle_connexion.close()
>             socket_relais.close()
>             sys.exit()
>         else :
>             while 1:
>                 donnees = socket_relais.recv(1024)
>                 nouvelle_connexion.sendall(donnees)
>             socket_relais.close()
>             nouvelle_connexion.close()
>             sys.exit()
> ma_socket.close()
> ```

**Ce que fait le programme : un relais (proxy) TCP.** On le suit dans l’ordre d’exécution :

1. Il crée une socket TCP, l’attache au port **6800** de toutes les interfaces (`''`) et attend des clients (`accept`).
2. Pour chaque client accepté, il crée un **fils** (`fork`). Le père retourne aussitôt attendre le client suivant ; le fils s’occupe de ce client.
3. Le fils ouvre une **seconde** connexion TCP, vers le TSAP `('', 6789)` : le service qui écoute sur le port 6789 de la machine locale.
4. Le fils se dédouble encore (`pid2 = os.fork()`) : un processus lit ce que **le client** envoie et le recopie vers **le service** ; l’autre lit ce que **le service** répond et le recopie vers **le client**. Il faut deux processus car chaque `recv` est bloquant : un seul processus ne pourrait pas attendre sur les deux connexions à la fois.

Le client croit parler au port 6800, mais il dialogue en réalité avec le service du port 6789. Usages : redirection de port, contournement d’un filtrage (seul le 6800 est ouvert), ou point d’écoute pour observer l’échange.

**Les erreurs** :

1. ligne 8 : `bind(adresse_hote, numero_port)` → `bind((adresse_hote, numero_port))` (un tuple) ;
2. après la ligne 8 : ajouter `ma_socket.listen(5)` ;
3. ligne 12 : `pid = os.fork` → `os.fork()` (sinon on n’appelle pas la fonction et `not pid` est toujours faux) ;
4. ligne 19 : `ma_socket.recv(1024)` → `nouvelle_connexion.recv(1024)` (pas la socket d’écoute) ;
5. boucles infinies lignes 18–20 et 25–27 : ajouter `if not donnees: break` pour sortir quand un côté ferme, sinon les `close`/`exit` ne sont jamais atteints ;
6. ligne 31 et gestion des descripteurs : le **père** doit fermer `nouvelle_connexion` à chaque tour (et ne pas fermer la socket d’écoute), le **fils** doit fermer `ma_socket`.

```python
#!/usr/bin/python3
import os, socket, sys

tsap_relais = ('', 6789)
ma_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM, socket.IPPROTO_TCP)
ma_socket.bind(('', 6800))                       # (1) tuple
ma_socket.listen(5)                              # (2)

while 1:
    (nouvelle_connexion, depuis) = ma_socket.accept()
    pid = os.fork()                              # (3) appel
    if not pid:                                  # fils : gère ce client
        ma_socket.close()                        # (6)
        socket_relais = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        socket_relais.connect(tsap_relais)
        pid2 = os.fork()
        if pid2:                                 # sens client -> service
            while 1:
                donnees = nouvelle_connexion.recv(1024)   # (4)
                if not donnees: break                     # (5)
                socket_relais.sendall(donnees)
        else:                                    # sens service -> client
            while 1:
                donnees = socket_relais.recv(1024)
                if not donnees: break                     # (5)
                nouvelle_connexion.sendall(donnees)
        socket_relais.close()
        nouvelle_connexion.close()
        sys.exit()
    nouvelle_connexion.close()                   # (6) le père ferme sa copie
```

## Exercice 3 — Tables de routage (7 pts)

> [!enonce] Exercice 3
> Quatre routeurs A, B, C, D, configurés comme dans le tableau ci-dessous ; le routeur du FAI est 193.50.185.254/24. a. Donner l’adresse de chacun des réseaux Res1, Res2, Res3, Res4. (1 pt) b. Les machines de Res1 et Res2 échangent des quantités de trafic symétriques : donner les tables de routage qui répartissent la charge sur deux chemins différents (un chemin pour Res1 → Res2, un autre pour Res2 → Res1), tout en permettant l’accès à Internet à Res1, Res2, Res3 et Res4. (3 pts) c. La machine M (115.217.63.10/26, dans Res1) peut-elle être joignable depuis Res2 par le même chemin que celui emprunté par ses paquets vers Res2 ? Donner les modifications de routage. (2 pts) d. Peut-on empêcher les machines de Res4 d’accéder à Internet ? (1 pt)

| | eth0 | eth1 | eth2 | eth3 |
|---|---|---|---|---|
| RouteurA | 192.168.10.254 | 192.168.20.254 | 115.217.63.126/26 (Res2) | |
| RouteurB | 192.168.10.253 | 192.168.40.254 | 115.217.63.254/26 (Res4) | |
| RouteurC | 192.168.20.253 | 115.217.63.190/26 (Res3) | 193.50.185.25 (FAI) | 192.168.30.254 |
| RouteurD | 115.217.63.62/26 (Res1) | 192.168.40.253 | 192.168.30.253 | |

```svg La topologie de l’exercice 3 : quatre routeurs reliés en carré par des réseaux privés, chacun desservant un réseau public /26
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 0 800 310" width="800"><path d="M170,70 L170,250" class="ln"/><text x="178.0" y="164.0" text-anchor="start" class="small mono">192.168.10.0</text><path d="M170,70 L470,70" class="ln"/><text x="320.0" y="62.0" text-anchor="middle" class="small mono">192.168.20.0</text><path d="M170,250 L470,250" class="ln"/><text x="320.0" y="242.0" text-anchor="middle" class="small mono">192.168.40.0</text><path d="M470,70 L470,250" class="ln"/><text x="478.0" y="164.0" text-anchor="start" class="small mono">192.168.30.0</text><path d="M170,70 L40,70" class="ln dash"/><rect x="-15" y="55" width="110" height="30" rx="4" class="ok"/><text x="40" y="75" text-anchor="middle" class="small">Res2 .64/26</text><circle cx="170" cy="70" r="24" class="acc"/><text x="170" y="75" text-anchor="middle">A</text><path d="M170,250 L40,250" class="ln dash"/><rect x="-15" y="235" width="110" height="30" rx="4" class="ok"/><text x="40" y="255" text-anchor="middle" class="small">Res4 .192/26</text><circle cx="170" cy="250" r="24" class="acc"/><text x="170" y="255" text-anchor="middle">B</text><path d="M470,70 L470,20" class="ln dash"/><rect x="415" y="5" width="110" height="30" rx="4" class="ok"/><text x="470" y="25" text-anchor="middle" class="small">Res3 .128/26</text><circle cx="470" cy="70" r="24" class="acc"/><text x="470" y="75" text-anchor="middle">C</text><path d="M470,250 L600,250" class="ln dash"/><rect x="545" y="235" width="110" height="30" rx="4" class="ok"/><text x="600" y="255" text-anchor="middle" class="small">Res1 .0/26</text><circle cx="470" cy="250" r="24" class="acc"/><text x="470" y="255" text-anchor="middle">D</text><path d="M494,70 L600,70" class="ln dash"/><rect x="600" y="52" width="90" height="36" rx="4" class="warn"/><text x="645" y="75" text-anchor="middle" class="small">FAI</text><text x="345" y="300" text-anchor="middle" class="small">tous les réseaux Res sont des /26 de 115.217.63.0/24 ; Internet n’est joignable que par C</text></svg>
```

Les quatre routeurs forment un **carré** : A–B (192.168.10), A–C (192.168.20), B–D (192.168.40), C–D (192.168.30). Internet est uniquement derrière C (FAI `193.50.185.254`).

### a. Adresses des réseaux (1 pt)

Chaque réseau Res est en /26 : $32 - 26 = 6$ bits d’hôte, donc des blocs de $2^6 = 64$ adresses, qui commencent à 0, 64, 128 ou 192 dans le dernier octet. On retrouve le bloc de chaque réseau à partir de l’adresse de l’interface de routeur qui y est branchée (plus grand multiple de 64 inférieur ou égal) :

| réseau | interface connue | calcul | adresse du réseau |
|---|---|---|---|
| Res1 | D eth0 = 115.217.63.62 | $62 = 0 \times 64 + 62$ | **115.217.63.0/26** |
| Res2 | A eth2 = 115.217.63.126 | $126 = 1 \times 64 + 62$ | **115.217.63.64/26** |
| Res3 | C eth1 = 115.217.63.190 | $190 = 2 \times 64 + 62$ | **115.217.63.128/26** |
| Res4 | B eth2 = 115.217.63.254 | $254 = 3 \times 64 + 62$ | **115.217.63.192/26** |

Chaque routeur a pris la **dernière adresse d’hôte** de son réseau (le broadcast étant la suivante : .63, .127, .191, .255).

### b. Répartir la charge entre Res1 et Res2 (3 pts)

**Choisir les deux chemins.** Res1 est derrière D, Res2 derrière A. Dans le carré, il y a deux chemins entre D et A : par B (D → B → A) ou par C (D → C → A). On en prend un dans chaque sens : **Res1 → Res2 par D → B → A** et **Res2 → Res1 par A → C → D**.

**Construire les tables.** Chaque routeur connaît déjà ses réseaux directement connectés. Pour chaque autre réseau, on choisit le voisin vers lequel envoyer, en respectant les deux chemins imposés ; la **passerelle** est l’adresse du voisin **sur le réseau qui les relie** (par exemple, pour aller de A vers C, on utilise 192.168.20.253, l’adresse de C sur 192.168.20.0/24). Pour Internet, tout le monde doit converger vers C, le seul routeur relié au FAI. Routes à ajouter (en gras, celles qui créent l’asymétrie) :

| Routeur | Destination | Passerelle |
|---|---|---|
| A | Res1 `115.217.63.0/26` | **192.168.20.253** (C) |
| A | Res3 `.128/26`, 192.168.30.0/24 | 192.168.20.253 (C) |
| A | Res4 `.192/26`, 192.168.40.0/24 | 192.168.10.253 (B) |
| A | défaut | 192.168.20.253 (C) |
| B | Res1 `.0/26`, 192.168.30.0/24 | 192.168.40.253 (D) |
| B | Res2 `.64/26`, Res3 `.128/26`, 192.168.20.0/24 | 192.168.10.254 (A) |
| B | défaut | 192.168.10.254 (A) |
| C | Res1 `.0/26`, Res4 `.192/26`, 192.168.40.0/24 | 192.168.30.253 (D) |
| C | Res2 `.64/26`, 192.168.10.0/24 | 192.168.20.254 (A) |
| C | défaut | 193.50.185.254 (FAI) |
| D | Res2 `.64/26` | **192.168.40.254** (B) |
| D | Res4 `.192/26`, 192.168.10.0/24 | 192.168.40.254 (B) |
| D | Res3 `.128/26`, 192.168.20.0/24 | 192.168.30.254 (C) |
| D | défaut | 192.168.30.254 (C) |

**Vérification des deux chemins.** Un paquet de Res1 vers Res2 arrive sur D, qui l’envoie à B (192.168.40.254) ; B l’envoie à A (192.168.10.254) ; A livre sur Res2 (directement connecté). Un paquet de Res2 vers Res1 arrive sur A, qui l’envoie à C (192.168.20.253) ; C l’envoie à D (192.168.30.253) ; D livre sur Res1. Les deux sens empruntent bien des chemins différents.

**Le retour depuis Internet.** Le routeur du FAI doit aussi connaître `115.217.63.0/24` via `193.50.185.25` (l’adresse de C chez le FAI), sinon aucune réponse d’Internet ne revient vers nos réseaux.

### c. M (115.217.63.10) joignable depuis Res2 par le même chemin que M → Res2 (2 pts)

**Oui.** Les paquets de M vers Res2 suivent D → B → A (question b). On veut que les paquets de Res2 vers M suivent le même chemin à l’envers, A → B → D, alors que la table de A envoie tout Res1 vers C.

**La modification.** Sur **A**, on ajoute une route **hôte** (un /32, une seule adresse) :

```bash
ip route add 115.217.63.10/32 via 192.168.10.253     # vers B
```

**Pourquoi ça marche.** Pour un paquet à destination de 115.217.63.10, deux routes de A correspondent : `115.217.63.0/26 via C` et `115.217.63.10/32 via B`. Par la règle du **plus long préfixe**, la /32 est plus spécifique et l’emporte, **uniquement pour M** ; les autres machines de Res1 restent atteintes via C. B sait déjà joindre Res1 via D : le trajet Res2 → M devient A → B → D. Rien à changer ailleurs.

### d. Empêcher Res4 d’accéder à Internet (1 pt)

Oui : Res4 n’a que B comme sortie. On **supprime la route par défaut de B** (en gardant les routes vers Res1, Res2, Res3 et les réseaux internes), ou on retire sur C la route de retour vers Res4, ou on filtre avec un pare-feu sur C (plus propre). Les autres réseaux ne passent pas par B pour aller sur Internet : ils ne sont pas touchés.

## Exercice 4 — Fragmentation (3 pts)

> [!enonce] Exercice 4
> Un datagramme UDP est envoyé d’un réseau A dont la MTU est de 1500 octets (le plus grand datagramme IP qui peut y circuler fait 1500 octets) vers un réseau B dont la MTU est de 1000 octets. a. Quelle est la taille maximale des données d’un paquet UDP dans le réseau A ? (1 pt) b. Comment un paquet UDP de taille maximale est-il fragmenté à son arrivée dans B ? Donner la taille de chaque fragment et la valeur de chaque offset. (2 pts)

**a. Taille maximale des données UDP dans A.** Le datagramme IP fait au plus 1500 octets. On retire l’en-tête IP (20 octets, sans options) puis l’en-tête UDP (8 octets) :

$$
1500 - 20 - 8 = 1472 \text{ octets de données}
$$

**b. La fragmentation dans B.**

*Étape 1 — Ce qu’il faut découper.* Le routeur fragmente la **partie données du datagramme IP**, c’est-à-dire tout ce qui suit l’en-tête IP : $1500 - 20 = 1480$ octets (l’en-tête UDP de 8 octets **compris** : pour IP, c’est une donnée comme une autre). Chaque fragment reçoit son propre en-tête IP de 20 octets.

*Étape 2 — La taille des données par fragment.* Un fragment fait au plus 1000 octets, donc au plus $1000 - 20 = 980$ octets de données. Mais l’offset se compte en **unités de 8 octets** : la taille des données de chaque fragment (sauf le dernier) doit être un **multiple de 8**. Le plus grand multiple de 8 inférieur ou égal à 980 est $\lfloor 980 / 8 \rfloor \times 8 = 122 \times 8 = 976$.

*Étape 3 — Les fragments.* Le premier porte les octets 0 à 975 des données (976 octets), le second les $1480 - 976 = 504$ restants, à partir de l’octet 976, soit un offset de $976 / 8 = 122$ :

| Fragment | Données IP | Taille totale | Offset | MF |
|---|---|---|---|---|
| 1 | 976 (8 d’en-tête UDP + 968 de données) | 996 | 0 | 1 |
| 2 | 504 | 524 | 976 / 8 = **122** | 0 |

Vérification : $976 + 504 = 1480$. Les deux fragments ont la **même identification** ; seul le premier porte les ports UDP.

> [!exam] Les réflexes de l’annale
> - Justifier chaque information par les octets lus.
> - Même MAC source + IP sources différentes = routeur.
> - Next hop toujours voisin direct ; vérifier aller et retour ; route /32 pour une exception.
> - $d = \lfloor(\text{MTU}-20)/8\rfloor \times 8$, offset en unités de 8.
