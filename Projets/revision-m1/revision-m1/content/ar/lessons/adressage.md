## Pourquoi on a cassé les classes

Les adresses IPv4 font 32 bits, soit environ 4 milliards d’adresses. L’organisation historique en **classes** en gaspillait énormément :

| Classe | Premiers bits | Plage du 1er octet | Masque par défaut | Adresses par réseau |
|---|---|---|---|---|
| A | `0` | 0 – 127 | /8 | 16 777 216 |
| B | `10` | 128 – 191 | /16 | 65 536 |
| C | `110` | 192 – 223 | /24 | 256 |
| D | `1110` | 224 – 239 | — | multicast |
| E | `1111` | 240 – 255 | — | réservé |

Une classe A est beaucoup trop grande, une classe C trop petite, une classe B encore trop grande. En plus, la hiérarchie à deux niveaux `<réseau>.<machine>` oblige les routeurs à connaître tous les réseaux : les tables de routage explosent (mémoire, algorithmes, échanges entre routeurs propices aux erreurs).

Les solutions apportées :

- **subnetting** : découper le réseau reçu en sous-réseaux internes, invisibles de l’extérieur ;
- **supernetting / CIDR** : supprimer les classes et allouer des blocs de taille variable, agrégés dans les tables de routage ;
- **NAT** : partager une adresse publique entre des machines en adressage privé (visible de l’extérieur, contrairement aux deux précédents) ;
- **IPv6** : passer à des adresses sur 128 bits.

## Masque et notation CIDR

> [!def] Masque de sous-réseau
> Mot de 32 bits avec des **1** à la place de l’identifiant réseau (et sous-réseau) et des **0** à la place de l’identifiant machine. `255.255.255.0` signifie que les 24 premiers bits désignent le réseau.

La notation **CIDR** écrit directement le nombre de bits de la partie réseau : `164.81.55.0/24` désigne un réseau, `164.81.55.12/24` une machine de ce réseau.

Pour une adresse `A/n` :

**Pourquoi ces formules ?** Avec $32-n$ bits pour numéroter les machines, on a $2^{32-n}$ numéros possibles ; deux sont réservés : tous les bits à 0 (le nom du réseau lui-même) et tous à 1 (l’adresse « tout le monde », le broadcast).

- **adresse réseau** = `A ET masque` (on met à 0 les $32-n$ bits machine) ;
- **adresse de diffusion** = adresse réseau avec tous les bits machine à 1 ;
- **nombre d’adresses** = $2^{32-n}$, **machines utilisables** = $2^{32-n}-2$ (on retire réseau et broadcast).

| Préfixe | Masque | Adresses | Utilisables |
|---|---|---|---|
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |

Le préfixe **/31** est réservé aux liaisons point à point entre routeurs (identifiant machine 0 ou 1, pas de broadcast).

> [!ex] Calcul complet
> `193.50.185.77/26` : le masque est `255.255.255.192`. Dans le dernier octet, $77 = 0100\,1101_2$ ; on garde les 2 bits de poids fort : $0100\,0000_2 = 64$.
> Réseau `193.50.185.64`, broadcast `193.50.185.127`, machines de `.65` à `.126`.

> [!tip] Méthode rapide (le « nombre magique »)
> Dans l’octet où tombe le masque, la taille de bloc vaut $256 - \text{valeur du masque}$. Pour /26, $256-192 = 64$ : les sous-réseaux commencent à 0, 64, 128, 192. L’adresse réseau est le plus grand multiple de 64 inférieur ou égal à l’octet de l’adresse.

## Subnetting et VLSM

Pour découper un réseau en $k$ sous-réseaux de même taille, on « emprunte » des bits à la partie machine pour numéroter les sous-réseaux. Avec $s$ bits, on peut numéroter $2^s$ sous-réseaux ; il faut donc le plus petit $s$ tel que $2^s \ge k$, c’est-à-dire $s = \lceil \log_2 k \rceil$. Le préfixe passe de $n$ à $n + s$, et chaque sous-réseau a $2^{32 - n - s}$ adresses.

Exemple : 6 sous-réseaux dans un /24. Il faut $2^s \ge 6$, donc $s = 3$ (2 bits ne donneraient que 4 sous-réseaux). On obtient des /27 de $2^5 = 32$ adresses : 8 sous-réseaux disponibles, dont 6 utilisés.

> [!ex] Annale 2022, exercice 2
> Découper `193.50.185.0/24` en 4 groupes de même taille : $256/4 = 64$ adresses par groupe, soit des **/26** :
> `.0/26` (0 à 63), `.64/26` (64 à 127), `.128/26` (128 à 191), `.192/26` (192 à 255).

Le **VLSM** (*Variable Length Subnet Masks*, RFC 1009) autorise plusieurs masques dans la même organisation : on adapte la taille de chaque sous-réseau à son besoin réel au lieu de tout découper en /26 ou tout en /22. Méthode : on trie les besoins du plus grand au plus petit et on alloue les blocs dans cet ordre, chaque bloc commençant sur un multiple de sa taille.

```svg Un exemple de découpage VLSM d’un /24 : des sous-réseaux de tailles différentes, alignés chacun sur leur taille, jusqu’aux /30 des liaisons entre routeurs
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 710 135" width="710"><rect x="20.0" y="40" width="332.8" height="40" rx="0" class="acc"/><text x="186.4" y="65" text-anchor="middle" class="small">/25 : 126 machines</text><text x="20.0" y="98" text-anchor="middle" class="small mono">0</text><rect x="352.8" y="40" width="166.4" height="40" rx="0" class="ok"/><text x="436.0" y="65" text-anchor="middle" class="small">/26 : 62</text><text x="352.8" y="98" text-anchor="middle" class="small mono">128</text><rect x="519.2" y="40" width="83.2" height="40" rx="0" class="warn"/><text x="560.8000000000001" y="65" text-anchor="middle" class="small">/27 : 30</text><text x="519.2" y="98" text-anchor="middle" class="small mono">192</text><rect x="602.4" y="40" width="41.6" height="40" rx="0" class="box2"/><text x="623.1999999999999" y="65" text-anchor="middle" class="small">/28</text><text x="602.4" y="98" text-anchor="middle" class="small mono">224</text><rect x="644.0" y="40" width="20.8" height="40" rx="0" class="box"/><text x="654.4" y="65" text-anchor="middle" class="small">/29</text><rect x="664.8000000000001" y="40" width="10.4" height="40" rx="0" class="ko"/><text x="670.0000000000001" y="65" text-anchor="middle" class="small"></text><rect x="675.2" y="40" width="10.4" height="40" rx="0" class="ko"/><text x="680.4000000000001" y="65" text-anchor="middle" class="small"></text><text x="685.6" y="98" text-anchor="middle" class="small mono">256</text><text x="670.0" y="30" text-anchor="middle" class="small">/30 /30</text><text x="353" y="125" text-anchor="middle" class="small">chaque bloc commence sur un multiple de sa taille : on alloue du plus grand au plus petit</text></svg>
```

> [!warn] Vieux routeurs « classful »
> La RFC 950 n’autorisait qu’un seul masque par organisation, et les vieux routeurs évitaient le sous-réseau « tout à zéro » et « tout à un ». Aujourd’hui on utilise tous les sous-réseaux.

## CIDR et agrégation de routes

Le **CIDR** (*Classless InterDomain Routing*, RFC 1519) alloue des blocs de taille variable, en puissances de 2 : un site qui a besoin de 2000 adresses reçoit 2048 adresses (8 anciennes classes C contiguës), un site de 8000 adresses en reçoit 8192 (32 classes C). Les adresses sont distribuées par zone géographique par les **RIR** (*Regional Internet Registries* : RIPE NCC pour l’Europe, ARIN, LACNIC, APNIC, AfriNIC). Un routeur hors d’Europe peut ainsi envoyer tout `194.x.y.z` et `195.x.y.z` vers l’Europe avec une seule route.

CIDR et VLSM reposent sur la même idée, mais le VLSM est interne à une organisation alors que le CIDR est réalisé par les fournisseurs et **visible de l’extérieur** : les préfixes agrégés sont annoncés aux autres organisations.

### Longest match

> [!def] Règle du préfixe le plus long
> Quand plusieurs routes correspondent à une destination, le routeur choisit celle dont le **préfixe est le plus long** (la plus spécifique). La route par défaut `0.0.0.0/0` correspond à tout mais n’est choisie qu’en dernier recours.

> [!ex] Longest match
> Table : `11.1.0.0/16` via A et `11.1.2.0/24` via B. Un datagramme pour `11.1.2.5` part vers **B** (24 bits communs contre 16).

## Adresses privées

Les réseaux privés de la **RFC 1918** ne sont pas routés sur Internet et s’utilisent derrière un NAT :

- `10.0.0.0/8`
- `172.16.0.0/12` (de 172.16 à 172.31)
- `192.168.0.0/16`

À connaître aussi : `127.0.0.0/8` (boucle locale), `169.254.0.0/16` (APIPA, auto-configuration en l’absence de DHCP), `224.0.0.0/4` (multicast).

## Configurer une machine Linux

Les commandes « anciennes » (paquet net-tools) :

```bash
ifconfig -a                          # toutes les interfaces
sudo ifconfig eth0 192.168.1.1/24 up # adresse + activation
sudo dhclient eth0                   # configuration par DHCP (-r pour libérer)
sudo route add default gw 192.168.1.254 eth0
sudo route add -net 172.16.10.0/24 gw 192.168.1.254
```

Les commandes « modernes » (iproute2), à privilégier :

```bash
ip addr                              # adresses de toutes les interfaces
ip link set eth0 up                  # activer (down pour désactiver)
ip link set eth0 promisc on          # mode promiscuous
ip link set eth0 mtu 1500            # changer la MTU
sudo ip addr add 172.16.0.1/24 dev tap0
ip route                             # table de routage
ip route add 10.0.0.0/24 via 193.233.7.65   # route via un routeur
ip route add 10.0.0.0/24 dev eth1           # réseau directement connecté
ip route add default via 192.168.0.254      # passerelle par défaut
ip route del 10.0.0.0/24
```

### Transformer Linux en routeur

Par défaut, le noyau **ne retransmet pas** les paquets d’une interface à l’autre. Il faut activer le forwarding :

```bash
sudo sysctl -w net.ipv4.ip_forward=1          # ou net.ipv4.conf.all.forwarding=1
echo 1 > /proc/sys/net/ipv4/ip_forward        # équivalent via /proc
# permanent : ajouter net.ipv4.ip_forward = 1 dans /etc/sysctl.conf
sudo sysctl -p /etc/sysctl.conf               # recharger le fichier
```

> [!exam] À retenir
> - Utilisables = $2^{32-n} - 2$ ; réseau = adresse ET masque ; broadcast = bits machine à 1.
> - 4 groupes égaux dans un /24 → /26 (64 adresses chacun).
> - Longest match : la route la plus spécifique gagne.
> - Sans `ip_forward=1`, un Linux à deux interfaces n’est pas un routeur.
