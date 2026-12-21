## Routage direct ou indirect

Pour envoyer une lettre au voisin de palier, on la glisse sous sa porte (**direct**). Pour une autre ville, on la donne au facteur (**indirect**) : la Poste (le routeur) s’occupe du reste. L’enveloppe (IP) garde toujours l’adresse finale ; seul le « dernier geste » (la MAC) change.

> [!def] Algorithme de choix (sur chaque machine)
> S (adresse $IP_S$, masque $M_S$) veut envoyer à D :
> 1. on calcule $IP_S \,\&\, M_S$ et $IP_D \,\&\, M_S$ (avec le masque **de S**, qui ne connaît pas celui de D) ;
> 2. égaux → **routage direct** : ARP pour obtenir la MAC de D, puis trame vers cette MAC ;
> 3. différents → **routage indirect** : la trame part vers la **MAC du routeur** (passerelle), le datagramme garde l’IP destination D.

```mermaid
%% Ce que fait une machine avant d’envoyer un datagramme (« même réseau » : IP_S & M_S = IP_D & M_S)
flowchart TB
  A[Datagramme pour IP_D] --> B{même réseau ?}
  B -->|oui : même réseau| C[ARP : MAC de D]
  B -->|non| E[ARP : MAC de la passerelle]
  C --> F[Trame vers D]
  E --> G[Trame vers le routeur, IP destination toujours D]
  classDef acc fill:#fffff6,stroke:#00000e
  class B acc
```

> [!ex] Exemple du cours
> S = `164.81.128.34/18`, D = `193.50.185.12`. Le masque /18 de S est `255.255.192.0` : les deux premiers octets sont gardés entiers, le 3ᵉ est coupé (bloc de 64), le 4ᵉ est mis à 0.
> - $S \,\&\, M$ : 128 est un multiple de 64, il reste 128 → `164.81.128.0` ;
> - $D \,\&\, M$ : 185 est dans le bloc 128–191, il devient 128 → `193.50.128.0`.
>
> Les deux résultats sont différents (rien que les deux premiers octets diffèrent) : D n’est pas sur le réseau de S, **routage indirect** vers la passerelle.

```svg Un datagramme qui traverse un routeur : l’enveloppe IP garde la même source et la même destination, mais chaque lien a sa propre trame avec ses propres adresses MAC
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 152" width="720"><defs><marker id="ah-pr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="120" height="50" rx="4" class="box"/><text x="80" y="62" text-anchor="middle">S</text><text x="80" y="80" text-anchor="middle" class="small">164.81.128.34</text><rect x="300" y="40" width="120" height="50" rx="4" class="acc"/><text x="360" y="62" text-anchor="middle">Routeur</text><text x="360" y="80" text-anchor="middle" class="small">passerelle</text><rect x="580" y="40" width="120" height="50" rx="4" class="box"/><text x="640" y="62" text-anchor="middle">D</text><text x="640" y="80" text-anchor="middle" class="small">193.50.185.12</text><path d="M140,65 L298,65" class="ln" marker-end="url(#ah-pr2)"/><path d="M420,65 L578,65" class="ln" marker-end="url(#ah-pr2)"/><text x="220" y="115" text-anchor="middle" class="small t-ko">MAC : S → routeur</text><text x="500" y="115" text-anchor="middle" class="small t-ko">MAC : routeur → D</text><text x="360" y="140" text-anchor="middle" class="small t-ok">IP : S → D (inchangée de bout en bout, seul le TTL baisse)</text></svg>
```

> [!thm] MAC saut par saut, IP de bout en bout
> Si l’IP source d’une trame n’appartient pas au réseau local, la trame a traversé un routeur et sa **MAC source est celle du routeur**. On ne connaît jamais la MAC d’une machine située derrière un routeur.

## ARP : le lien entre IP et MAC

- **Requête ARP** (opération 1) envoyée en **broadcast** `FF:FF:FF:FF:FF:FF` : « Qui a 192.168.1.7 ? Dites-le à 192.168.1.2 ».
- **Réponse ARP** (opération 2) envoyée en **unicast** au demandeur : « 192.168.1.7, c’est moi, ma MAC est … ».
```mermaid
%% Échange ARP : question à tout le monde, réponse à un seul
sequenceDiagram
  participant A as 192.168.1.2
  participant T as Tout le réseau (broadcast)
  participant B as 192.168.1.7
  A->>T: Qui a 192.168.1.7 ? (vers FF:FF:FF:FF:FF:FF)
  T-->>B: la requête arrive à tous
  B->>A: 192.168.1.7 est à ma MAC (unicast)
```

- Le résultat est gardé dans un **cache ARP** (`ip neigh`). ARP ne sert que dans un réseau local.
- **Qui fait un ARP vers qui ?** Chaque trame va seulement jusqu’au prochain équipement IP sur le même réseau local, donc on cherche toujours la MAC de ce prochain équipement :
  - hôte → hôte du même réseau : MAC du destinataire ;
  - hôte → destination lointaine : MAC de la **passerelle** ;
  - routeur → routeur : MAC du **prochain saut** ;
  - dernier routeur → hôte final : MAC du destinataire, sur son réseau.
- **RARP** faisait l’inverse (MAC → IP) ; remplacé par BOOTP puis DHCP.

Le paquet ARP sur Ethernet fait **28 octets** (après les 14 d’Ethernet) : type de matériel, type de protocole, tailles des adresses, opération, MAC et IP de l’émetteur, MAC et IP de la cible (MAC cible à 0 dans une requête).

> [!warn] ARP spoofing
> ARP n’est **pas authentifié**. Un attaquant envoie des réponses ARP non sollicitées « l’IP du routeur, c’est ma MAC » : tout le trafic sortant de la victime passe par lui (homme du milieu). Parades : entrées ARP statiques, inspection ARP dynamique sur les switches.

## La table de routage

Chaque entrée de la table dit : « pour aller vers **tel réseau**, envoie à **tel voisin**, par **telle interface** ». Concrètement :

- un **réseau destination** (adresse + masque) ;
- un **prochain saut** (*next hop*) : l’adresse IP du routeur voisin à qui confier le paquet, ou « direct » si le réseau est branché sur le routeur ;
- l’**interface de sortie**.

La **route par défaut** `0.0.0.0/0` (masque nul, elle correspond à toutes les adresses) traite toutes les destinations qu’aucune autre ligne ne couvre, typiquement « vers Internet ». Chaque routeur ne décide que du **prochain saut**, sans connaître le chemin complet (routage *next hop*, *best effort*).

| Destination | Prochain saut | Interface |
|---|---|---|
| `192.168.1.0/24` | direct | eth0 |
| `10.0.0.0/8` | `192.168.1.254` | eth0 |
| `0.0.0.0/0` | `80.1.2.3` | eth1 |

> [!def] Plus long préfixe (longest prefix match)
> Si plusieurs routes correspondent à une destination, on prend celle dont le **masque est le plus long** (la plus précise). Une route **hôte /32** l’emporte sur un /26, qui l’emporte sur la route par défaut /0. C’est l’outil pour faire une **exception** à une règle générale. Exemple : avec les routes `10.0.0.0/8 via R1` et `10.1.2.0/24 via R2`, un paquet pour `10.1.2.7` correspond aux deux, mais part vers **R2** (24 bits communs contre 8) ; un paquet pour `10.5.0.1` ne correspond qu’à la première, il part vers R1.

Règles pour écrire une table à l’examen :

1. le next hop est **toujours une IP d’un routeur voisin**, sur un réseau directement connecté (jamais une IP lointaine) ;
2. chaque routeur doit connaître une route pour chaque réseau, ou avoir une route par défaut ;
3. un échange marche **dans les deux sens** : vérifier aussi le chemin du retour, routeur par routeur ;
4. attention aux **boucles** : deux routeurs dont les routes par défaut pointent l’un vers l’autre se renvoient les paquets jusqu’à TTL = 0 ;
5. les machines d’un réseau ont comme passerelle le routeur de ce réseau ;
6. le routeur du FAI doit connaître une route **de retour** vers les réseaux internes.

```bash
ip route                                             # afficher
sudo ip route add 10.1.0.0/16 via 192.168.42.1 dev eth0   # réseau via une passerelle
sudo ip route add 115.217.63.10/32 via 192.168.10.253     # route hôte (exception)
sudo ip route add default via 192.168.1.254               # route par défaut
sudo sysctl -w net.ipv4.ip_forward=1                      # transformer une machine en routeur
```

> [!tip] Routage asymétrique
> L’aller et le retour peuvent prendre des chemins différents (c’est voulu dans l’annale pour répartir la charge). Inconvénient : un pare-feu à états qui ne voit qu’un sens (le SYN mais pas le SYN+ACK) peut bloquer la connexion.

Le routage peut aussi être **dynamique** : **RIP** (vecteur de distances, métrique en nombre de sauts) ou **OSPF** (état des liens, Dijkstra). L’examen demande du routage **statique**.

## DNS et DHCP

- **DNS** (*Domain Name System*) : traduit un nom (`www.unilim.fr`) en adresse IP. Aucun serveur ne connaît tout : c’est un système distribué par **délégation**. La racine (13 serveurs racines, chacun répliqué par anycast) sait qui gère `.fr` ; le serveur de `.fr` sait qui gère `unilim.fr` ; ce dernier connaît `www.unilim.fr`.
  - Le *resolver* de la machine demande à un serveur **récursif** (bit **RD**, « récursion demandée ») de faire tout ce parcours à sa place et de lui renvoyer la réponse finale.
  - Port **53/UDP** (TCP pour les grosses réponses et les transferts de zone entre serveurs).
  - Principaux types d’enregistrements : **A** (adresse IPv4), **AAAA** (IPv6), **MX** (serveur de courrier du domaine), **NS** (serveur de noms qui gère le domaine), **PTR** (résolution inverse, adresse → nom), **CNAME** (alias vers un autre nom).
- **DHCP** (UDP, **67** serveur / **68** client) : la machine obtient adresse, masque, passerelle et DNS.

> [!def] Configurer une machine pour Internet
> Il faut **4 informations** : son **adresse IP**, son **masque**, l’adresse de sa **passerelle**, l’adresse d’un **serveur DNS** (`/etc/resolv.conf`).

> [!exam] À retenir
> - Comparer IP & masque (de l’émetteur) : direct → ARP de la destination ; indirect → ARP de la passerelle.
> - Requête ARP en broadcast (op 1), réponse en unicast (op 2), jamais à travers un routeur.
> - Next hop = voisin direct ; plus long préfixe ; vérifier l’aller **et** le retour.
> - 4 paramètres réseau : IP, masque, passerelle, DNS.
