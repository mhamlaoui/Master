## Deux façons d’organiser un réseau d’entreprise

Quand on conçoit le réseau d’une organisation (campus, société répartie sur plusieurs bâtiments), on combine deux outils :

- **l’interconnexion par routage (couche 3)** : on définit des sous-réseaux IP (CIDR, VLSM), on les affecte aux différents réseaux locaux et on les relie avec des routeurs qui possèdent des tables de routage ;
- **la commutation (couche 2)** : on découpe un même réseau local en plusieurs parties indépendantes, ce qui crée plusieurs domaines de collision à l’intérieur d’un même domaine de diffusion.

## Domaine de collision, domaine de diffusion

> [!def] Domaine de collision
> Zone du réseau où deux émissions simultanées peuvent entrer en collision. Sur Ethernet partagé, c’est **CSMA/CD** (*Carrier Sense Multiple Access with Collision Detection*) qui gère ce risque : chaque machine écoute le support avant d’émettre, détecte les collisions et retransmet après une attente aléatoire.

> [!def] Domaine de diffusion (broadcast domain)
> Zone maximale dans laquelle une trame envoyée à l’adresse MAC de diffusion `FF:FF:FF:FF:FF:FF` est reçue par tous les hôtes. Les diffusions servent notamment à **ARP** et à **DHCP**.

On limite la taille d’un domaine de diffusion pour des raisons techniques (portée physique, WiFi, longueur de câble) mais aussi administratives : sécurité (isoler des postes), performances (moins de trafic broadcast), application de QoS.

Les collisions existent en Ethernet partagé 10/100 Mbit/s ; elles n’existent plus en Gigabit commuté (full duplex) ni en WiFi (qui utilise CSMA/CA, évitement de collision).

### Les équipements et leurs domaines

```svg Hub, switch et routeur : le switch découpe les collisions port par port mais laisse passer les broadcasts ; seul le routeur sépare les domaines de diffusion
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 250" width="780"><rect x="15" y="20" width="230" height="170" rx="10" class="ok" style="fill-opacity:.35"/><ellipse cx="130" cy="110" rx="108" ry="70" class="ln-ko dash" style="fill:none"/><rect x="100" y="50" width="60" height="30" rx="4" class="box"/><text x="130" y="70" text-anchor="middle" class="small">hub</text><path d="M130,80 L40,130" class="ln"/><rect x="25" y="130" width="30" height="22" rx="3" class="box2"/><path d="M130,80 L95,140" class="ln"/><rect x="80" y="140" width="30" height="22" rx="3" class="box2"/><path d="M130,80 L165,140" class="ln"/><rect x="150" y="140" width="30" height="22" rx="3" class="box2"/><path d="M130,80 L220,130" class="ln"/><rect x="205" y="130" width="30" height="22" rx="3" class="box2"/><text x="130" y="210" text-anchor="middle" class="small">hub : 1 collision, 1 diffusion</text><rect x="265" y="20" width="230" height="170" rx="10" class="ok" style="fill-opacity:.35"/><rect x="350" y="50" width="60" height="30" rx="4" class="acc"/><text x="380" y="70" text-anchor="middle" class="small">switch</text><path d="M380,80 L290,130" class="ln"/><rect x="275" y="130" width="30" height="22" rx="3" class="box2"/><ellipse cx="290" cy="132" rx="24" ry="30" class="ln-ko dash" style="fill:none"/><path d="M380,80 L345,140" class="ln"/><rect x="330" y="140" width="30" height="22" rx="3" class="box2"/><ellipse cx="345" cy="142" rx="24" ry="30" class="ln-ko dash" style="fill:none"/><path d="M380,80 L415,140" class="ln"/><rect x="400" y="140" width="30" height="22" rx="3" class="box2"/><ellipse cx="415" cy="142" rx="24" ry="30" class="ln-ko dash" style="fill:none"/><path d="M380,80 L470,130" class="ln"/><rect x="455" y="130" width="30" height="22" rx="3" class="box2"/><ellipse cx="470" cy="132" rx="24" ry="30" class="ln-ko dash" style="fill:none"/><text x="380" y="210" text-anchor="middle" class="small">switch : 1 collision par port, 1 diffusion</text><rect x="515" y="20" width="120" height="170" rx="10" class="ok" style="fill-opacity:.35"/><rect x="645" y="20" width="120" height="170" rx="10" class="ok" style="fill-opacity:.35"/><circle cx="640" cy="65" r="22" class="warn"/><text x="640" y="70" text-anchor="middle" class="small">R</text><path d="M640,87 L575,98" class="ln"/><rect x="553" y="98" width="44" height="24" rx="4" class="acc"/><text x="575" y="114" text-anchor="middle" class="small">sw</text><path d="M575,122 L545,150" class="ln"/><rect x="530" y="150" width="30" height="22" rx="3" class="box2"/><path d="M575,122 L600,150" class="ln"/><rect x="585" y="150" width="30" height="22" rx="3" class="box2"/><path d="M640,87 L705,98" class="ln"/><rect x="683" y="98" width="44" height="24" rx="4" class="acc"/><text x="705" y="114" text-anchor="middle" class="small">sw</text><path d="M705,122 L680,150" class="ln"/><rect x="665" y="150" width="30" height="22" rx="3" class="box2"/><path d="M705,122 L735,150" class="ln"/><rect x="720" y="150" width="30" height="22" rx="3" class="box2"/><text x="645" y="210" text-anchor="middle" class="small">routeur : 2 domaines de diffusion</text><text x="380" y="240" text-anchor="middle" class="small">fond vert = domaine de diffusion (un broadcast y arrive partout) ; pointillés rouges = domaine de collision</text></svg>
```


| Équipement | Couche | Domaines de collision | Domaines de diffusion | Comportement |
|---|---|---|---|---|
| Hub / répéteur | 1 | 1 seul | 1 seul | répète les bits sur tous les ports, sans intelligence |
| Pont (bridge) | 2 | 1 par port | 1 seul | apprend les adresses MAC, filtre les trames |
| Switch | 2 | 1 par port | 1 seul (sans VLAN) | pont multiport, table MAC → port |
| Routeur | 3 | séparés | séparés | retransmet des datagrammes IP entre réseaux |

> [!tip] Moyen mnémotechnique
> Le switch **coupe les collisions** (chaque port est son propre domaine CSMA/CD) mais **réunit la diffusion** (un broadcast part sur tous les ports). Le routeur **coupe les deux** : il ne relaie pas les broadcasts.

### Cut-through ou store-and-forward

- **Cut-through** : le hub retransmet la trame pendant qu’il la reçoit. Rapide, mais les trames corrompues sont propagées.
- **Store-and-forward** : le switch stocke toute la trame, vérifie le **FCS** (*Frame Check Sequence*, contrôle d’erreur en fin de trame Ethernet), attend que le port de sortie soit libre puis la retransmet. Plus fiable, et plusieurs paires de ports communiquent en parallèle.

### Le routeur

Un routeur récupère les paquets, prend une **décision de forwarding** à partir de sa table de routage, commute un circuit interne entre l’entrée et la sortie choisie puis transmet le paquet. Les routeurs dédiés (Cisco, Juniper, HP, Huawei) utilisent des circuits spécialisés (*Network Flow Engine*) pour atteindre des débits qu’un Linux générique n’atteint pas.

## Le pont (bridge)

Un pont connecte au moins deux domaines de collision, ne crée qu’**un seul domaine de diffusion** et commute les trames d’un segment à l’autre. Il **apprend** les adresses MAC en écoutant les trames qui passent : il construit une table « adresse MAC → port » dont les entrées ont une durée de vie.

Pour chaque trame, selon l’adresse MAC de destination, la trame est :

- **forwarded** : envoyée uniquement vers le segment où se trouve la destination ;
- **filtered** : détruite, car la destination est sur le même segment que la source ;
- **flooded** : envoyée sur tous les segments (destination inconnue, broadcast ou multicast).

> [!ex] Filtrage
> Une trame va de `00:00:0C:DD:DD:DD` vers `00:00:0C:CC:CC:CC`. La table du pont indique que les deux adresses sont sur le port 2 : la trame n’est **pas** retransmise sur le port 1. On évite de diffuser du trafic inutile sur une partie du LAN.

### STP, le protocole d’arbre couvrant

Deux ponts en parallèle créent une **boucle** : une trame est retransmise indéfiniment, les tables MAC deviennent incohérentes (un pont « voit » l’émetteur des deux côtés) et un broadcast sature le réseau.

**STP** (*Spanning Tree Protocol*) désactive dynamiquement les ports redondants : les ponts échangent des trames STP, élisent un pont racine et ne gardent qu’un chemin vers lui (le plus court en nombre de ponts, départagé par un identifiant). Si le lien actif tombe, un port bloqué redevient actif.

- STP : convergence lente (30 à 50 s) ;
- **RSTP** (*Rapid STP*) : convergence en 1 à 2 s ;
- **MSTP** (*Multiple STP*) : plusieurs arbres couvrants, par exemple un par groupe de VLAN, pour utiliser tous les trunks au lieu d’en bloquer un.

> [!warn] Les risques du pont (attaques MitM)
> - **Attaque sur le STP** : l’attaquant se fait élire pont racine et voit passer le trafic.
> - **Usurpation d’adresse MAC** : il émet des trames avec la MAC d’un autre poste pour corrompre la table d’association et recevoir son trafic.
> - **Saturation de la table MAC** (*MAC flooding*) : il émet énormément de trames avec des MAC différentes ; la table déborde et le switch se comporte comme un **hub** en diffusant tout sur tous les ports.

## Les VLAN

> [!def] VLAN (Virtual LAN)
> Un VLAN crée plusieurs **domaines de diffusion logiques** sur un même switch physique. Deux hôtes de VLAN différents ne communiquent pas directement : il faut un **routeur** (ou un « router on a stick », une interface de routeur qui porte plusieurs VLAN).

Avantages : flexibilité (un port est affecté à un VLAN par configuration, une personne change de VLAN sans changer de bureau), sécurité, réduction du trafic broadcast, isolation des services.

### L’étiquetage 802.1Q

Quand plusieurs switches portent les mêmes VLAN, les trames qui circulent entre eux doivent indiquer à quel VLAN elles appartiennent. La norme **IEEE 802.1Q** insère **4 octets** entre l’adresse MAC source et le champ type (la trame maximale passe de 1518 à 1522 octets) :

```svg La trame Ethernet étiquetée 802.1Q : l’étiquette de 4 octets se glisse entre l’adresse MAC source et le champ type
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 108" width="700"><rect x="20" y="30" width="90" height="36" rx="0" class="box"/><text x="65.0" y="53" text-anchor="middle" class="small">MAC dst</text><rect x="110" y="30" width="90" height="36" rx="0" class="box"/><text x="155.0" y="53" text-anchor="middle" class="small">MAC src</text><rect x="200" y="30" width="110" height="36" rx="0" class="acc"/><text x="255.0" y="53" text-anchor="middle" class="small">TPID 0x8100</text><rect x="310" y="30" width="110" height="36" rx="0" class="acc"/><text x="365.0" y="53" text-anchor="middle" class="small">PCP·DEI·VID</text><rect x="420" y="30" width="60" height="36" rx="0" class="box"/><text x="450.0" y="53" text-anchor="middle" class="small">type</text><rect x="480" y="30" width="160" height="36" rx="0" class="box"/><text x="560.0" y="53" text-anchor="middle" class="small">données</text><rect x="640" y="30" width="50" height="36" rx="0" class="box"/><text x="665.0" y="53" text-anchor="middle" class="small">FCS</text><path d="M200,80 L420,80" class="ln-acc"/><text x="310" y="98" text-anchor="middle" class="small t-acc">étiquette 802.1Q : 4 octets (VID sur 12 bits = n° de VLAN)</text></svg>
```

| Champ | Taille | Rôle |
|---|---|---|
| TPID | 16 bits | `0x8100`, identifie une trame 802.1Q |
| PCP | 3 bits | priorité 802.1p (0 à 7) pour la QoS |
| CFI / DEI | 1 bit | compatibilité Token Ring (0 pour Ethernet) |
| VID | 12 bits | identifiant du VLAN, de 0 à 4095 |

Un **trunk** est un lien qui transporte les trames étiquetées de plusieurs VLAN (switch ↔ switch, switch ↔ routeur). Le **double étiquetage « Q-in-Q »** permet à un fournisseur d’ajouter ses propres VLAN par-dessus ceux de son client.

### Modes de VLAN sur un switch

- **Port based** : un port appartient à un seul VLAN ; tout ce qui entre est transmis seulement dans ce VLAN. Sécurité maximale.
- **802.1Q** : chaque port a un VLAN par défaut (**PVID**, *Port VLAN IDentifier*) et une liste de VLAN autorisés.
  - En entrée (*ingress*) : une trame non étiquetée rejoint le PVID ; une trame étiquetée rejoint le VLAN de son VID s’il fait partie de la liste du port, sinon elle est jetée.
  - En sortie (*egress*) : la trame sort étiquetée (*tagged*) ou non (*untagged*) selon la configuration du port.

### VLAN sous Linux

```bash
# interface virtuelle vlan200 au-dessus de eth0, VLAN 200
ip link add link eth0 name vlan200 type vlan id 200
ip link set dev vlan200 up
ip address add dev vlan200 10.1.1.1/24
```

Les trames émises par `vlan200` partent sur `eth0` avec une étiquette 802.1Q ; un `tcpdump` sur `eth0` montre l’encapsulation, un `tcpdump` sur `vlan200` montre des trames « normales ».

> [!exam] À retenir
> - Hub : 1 domaine de collision ; switch : 1 par port ; routeur : sépare aussi la diffusion.
> - Un VLAN = un domaine de diffusion ; passer d’un VLAN à l’autre exige un routeur.
> - 802.1Q : 4 octets, TPID `0x8100`, VID sur 12 bits, PCP sur 3 bits.
> - STP supprime les boucles ; MAC flooding transforme un switch en hub.
