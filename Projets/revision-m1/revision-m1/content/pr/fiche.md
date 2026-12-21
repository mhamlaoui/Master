### Positions dans une trame (Ethernet + IPv4 sans options + TCP)

| Octets (depuis le début de la trame) | Champ |
|---|---|
| 0–5 / 6–11 | MAC destination / MAC source |
| 12–13 | EtherType : `0800` IPv4, `0806` ARP, `86DD` IPv6, `8100` VLAN 802.1Q |
| 14 | version (4 bits) + IHL (× 4 octets) : `45` = IPv4, 20 octets |
| 15 | TOS / DSCP |
| 16–17 | longueur totale du datagramme (en-tête IP compris) |
| 18–19 / 20–21 | identification / drapeaux (R, DF, MF) + offset (× 8 octets) |
| 22 / 23 | TTL / protocole : `01` ICMP, `06` TCP, `11` UDP |
| 24–25 | somme de contrôle de l'en-tête IP |
| 26–29 / 30–33 | IP source / IP destination |
| 34–35 / 36–37 | port source / port destination |
| 38–41 / 42–45 | numéro de séquence / numéro d'acquittement |
| 46 | longueur de l'en-tête TCP (4 bits de poids fort, × 4 octets) |
| 47 | drapeaux : FIN 01, SYN 02, RST 04, PSH 08, ACK 10, URG 20 |
| 48–49 / 50–51 | fenêtre / somme de contrôle TCP |

UDP (8 octets) : ports source et destination, longueur, somme de contrôle. ICMP : type (8 = echo request, 0 = echo reply, 3 = destination injoignable, 11 = TTL expiré), code, somme de contrôle.

**ARP** (28 octets après Ethernet) : type matériel `0001`, type protocole `0800`, tailles `06 04`, opération (`0001` requête, `0002` réponse), MAC et IP de l'émetteur, MAC et IP de la cible. Requête envoyée en diffusion `ff:ff:ff:ff:ff:ff`.

### Calculs

- Somme de contrôle IP : mots de 16 bits additionnés (champ à 0), retenues repliées, complément à 1. Recalculée à chaque routeur (le TTL change).
- **Fragmentation** : $d = \lfloor (\text{MTU} - 20)/8 \rfloor \times 8$ octets de données par fragment ; offset = position ÷ 8 ; MF = 1 sauf au dernier ; seul le destinataire réassemble.
- Débit utile, temps d'émission $= \text{taille} / \text{débit}$, propagation $= \text{distance} / \text{vitesse}$.

### Ports à connaître

| Port | Service | | Port | Service |
|---|---|---|---|---|
| 20/21 | FTP | | 110 | POP3 |
| 22 | SSH | | 143 | IMAP |
| 23 | Telnet | | 443 | HTTPS |
| 25 | SMTP | | 53 | DNS (UDP et TCP) |
| 80 | HTTP | | 67/68 | DHCP (UDP) |

Ports bien connus 0–1023, enregistrés 1024–49151, éphémères au-delà.

### TCP

- Ouverture : SYN (seq = $x$) → SYN+ACK (seq = $y$, ack = $x + 1$) → ACK (ack = $y + 1$). SYN et FIN consomment chacun **un** numéro de séquence.
- Fermeture : FIN / ACK dans chaque sens ; l'initiateur passe par **TIME_WAIT** (2 MSL).
- Fenêtre glissante : l'émetteur n'envoie pas plus que la fenêtre annoncée par le récepteur. Nagle : regrouper les petits segments.
- Options : MSS, window scale, SACK, timestamps.

### Routage et ARP

Même réseau (adresse ET masque identiques) → livraison directe (ARP sur la destination) ; sinon → passerelle (ARP sur la passerelle) : la MAC destination change à chaque saut, les IP ne changent pas (hors NAT). Table de routage : la route au **plus long préfixe** l'emporte.

### Sockets (côté serveur TCP)

`socket` → `bind` → `listen` → `accept` (nouvelle socket par client) → `recv` / `send` → `close`. Côté client : `socket` → `connect`. UDP : `sendto` / `recvfrom`, sans connexion.
