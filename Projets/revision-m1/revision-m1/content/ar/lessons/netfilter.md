## Ce que décide un firewall

Quand un datagramme arrive sur une interface, une décision est prise **avant** qu’il n’entre dans la pile TCP/IP locale :

- s’il est **destiné à la machine**, il passe en **INPUT** : il est filtré (et éventuellement modifié) puis remis au processus concerné ;
- si la machine est un routeur et que le paquet **ne lui est pas destiné**, il est **retransmis** (FORWARD) vers une interface de sortie choisie par la table de routage, avec éventuellement des modifications (QoS, traduction d’adresses) ;
- les paquets **créés par la machine** elle-même sortent par **OUTPUT**.

## Pourquoi il faut un firewall « stateful »

Objectif : autoriser le web **sortant** depuis `172.16.42.24`, interdire le web **entrant**.

1. **« On bloque les paquets entrants, on autorise les sortants »** : ne marche pas. Une connexion TCP contient des segments dans les deux sens (requête `GET`, réponse `200 OK`, ACK, PUSH…).
2. **« On laisse passer les données et on contrôle seulement les SYN vers/depuis le port 80 »** : un attaquant choisit le **port source 80** pour sa connexion entrante ; son SYN vient du port 80 et passe !
3. **On suit la poignée de main TCP et on mémorise un état** : on n’autorise que les SYN partant de `172.16.42.24`, on mémorise la connexion (état **NEW**), on laisse revenir le SYN/ACK, puis tous les segments de la connexion devenue **ESTABLISHED** ; on oublie l’état à l’échange des FIN ou après inactivité.

```mermaid
%% Ce que mémorise un firewall stateful pendant une connexion web sortante
sequenceDiagram
  participant PC as 172.16.42.24
  participant FW as Firewall
  participant W as Serveur web :80
  PC->>FW: SYN vers :80
  Note over FW: autorisé par une règle, état NEW mémorisé
  FW->>W: SYN
  W->>FW: SYN + ACK
  Note over FW: correspond à l’état : ESTABLISHED
  FW->>PC: SYN + ACK
  PC->>W: données, ACK… (ESTABLISHED, laissés passer)
  Note over FW: un SYN venant de l’extérieur ne correspond à rien : rejeté
```

C’est la **SPI**, *Stateful Packet Inspection*. Sous Linux, c’est **Netfilter**, piloté par la commande `iptables` (et `ip6tables` pour IPv6).

## Tables et chaînes

Netfilter place des **hooks** (crochets) aux différentes étapes du traitement d’un paquet. Chaque **table** regroupe un type d’opération, et contient des **chaînes** correspondant aux hooks :

| Table | Chaînes | Rôle |
|---|---|---|
| **filter** (défaut) | INPUT, FORWARD, OUTPUT | accepter ou refuser |
| **nat** | PREROUTING, POSTROUTING, OUTPUT | traduire les adresses et ports (DNAT, SNAT, MASQUERADE) |
| **mangle** | les 5 chaînes | modifier des champs (TTL, TOS/DSCP) ou marquer (MARK) |
| raw | PREROUTING, OUTPUT | contourner le suivi de connexion (NOTRACK) |

### Le parcours d’un paquet

```mermaid
%% Le parcours d’un paquet dans Netfilter : la décision de routage sépare INPUT (pour moi) de FORWARD (à faire suivre)
flowchart TB
  IN([paquet reçu]) --> PRE[PREROUTING<br/>nat : DNAT]
  PRE --> R1{routage :<br/>pour moi ?}
  R1 -->|oui| INP[INPUT<br/>filter]
  INP --> P[processus local]
  R1 -->|non| FWD[FORWARD<br/>filter]
  P --> OUT[OUTPUT<br/>nat, filter]
  OUT --> POST[POSTROUTING<br/>nat : SNAT, MASQUERADE]
  FWD --> POST
  POST --> SORTIE([paquet émis])
  classDef acc fill:#fffff6,stroke:#00000e
  classDef ok fill:#fffff7,stroke:#00000f
  class R1 acc
  class INP,FWD,OUT ok
```

En texte, les trois trajets possibles :

- **paquet à retransmettre** : PREROUTING → routage → FORWARD → POSTROUTING ;
- **paquet destiné au routeur** : PREROUTING → routage → INPUT → processus ;
- **paquet émis par le routeur** : processus → OUTPUT → POSTROUTING.

> [!warn] La règle qui fait perdre des points
> **PREROUTING est évalué avant la décision de routage.** Le DNAT change donc la destination **avant** que le noyau choisisse où envoyer le paquet, et **avant FORWARD**. Dans la règle FORWARD, il faut filtrer sur la **nouvelle** adresse de destination (après DNAT), pas sur l’adresse d’origine.

## La commande iptables

```text
iptables [-t TABLE] -A|-I [N]|-D|-R CHAÎNE [CRITÈRES] -j CIBLE
```

| Option | Sens |
|---|---|
| `-A` | ajouter la règle **à la fin** de la chaîne |
| `-I CHAÎNE N` | insérer en position N (1 = en tête, valeur par défaut) |
| `-D` / `-R` | supprimer / remplacer une règle |
| `-L -v -n` | lister avec les compteurs, sans résolution DNS |
| `-F` | vider (*flush*) une chaîne ou une table |
| `-P CHAÎNE CIBLE` | politique par défaut (ACCEPT ou DROP) |
| `-N nom` / `-X` | créer / supprimer une chaîne utilisateur |
| `-Z` | remettre les compteurs à zéro |

Critères usuels :

```bash
-i eth0              # interface d’entrée (n’a pas de sens en OUTPUT)
-o eth1              # interface de sortie (n’a pas de sens en INPUT)
-p tcp|udp|icmp      # protocole
-s 10.0.0.0/24       # source
-d 192.168.1.1       # destination
--dport 443          # port destination (avec -p tcp ou udp)
--sport 1024:65535   # plage de ports source
--syn                # segment avec SYN seul (demande de connexion)
--tcp-flags SYN,RST,ACK,FIN SYN   # drapeaux surveillés, puis ceux qui doivent être à 1
--icmp-type 8        # echo request
! -s 10.0.0.1        # négation
-m state --state NEW,ESTABLISHED,RELATED   # module de suivi d’état
```

Cibles : `ACCEPT`, `DROP` (jeter en silence, le client attend un timeout), `REJECT --reject-with icmp-port-unreachable` (jeter en prévenant), `DNAT`, `SNAT`, `MASQUERADE`, `REDIRECT`, `MARK`, `LOG --log-prefix "FW: "`, `RETURN` (revenir à la chaîne appelante).

### Ordre d’évaluation

> [!def] Première correspondance
> Les règles d’une chaîne sont parcourues **dans l’ordre** ; la **première** qui correspond décide. Si aucune ne correspond, c’est la **politique** de la chaîne qui s’applique.

D’où les réflexes : les ACCEPT spécifiques **avant** les DROP généraux, la règle `ESTABLISHED,RELATED` **avant** tout DROP, et `-I FORWARD 1` pour insérer une autorisation devant des DROP déjà présents.

## Les états du suivi de connexion (conntrack)

| État | Signification |
|---|---|
| NEW | premier paquet d’un nouveau flux |
| ESTABLISHED | paquet d’une connexion déjà vue dans les deux sens |
| RELATED | flux lié à une connexion existante : erreur ICMP, connexion de données FTP |
| INVALID | paquet qui ne correspond à aucun état attendu |

Le suivi s’applique aussi à UDP et ICMP, qui n’ont pas de connexion : Netfilter mémorise l’envoi et autorise **pendant un délai** (30 s par défaut pour UDP) le retour au **TSAP inverse** ; un *echo request* ICMP crée un état NEW puis ESTABLISHED pour la réponse ; une erreur ICMP liée à un flux TCP/UDP est RELATED. On consulte la table avec `conntrack -L` (ou `/proc/net/ip_conntrack` sur les vieux noyaux) et on suit les événements en direct avec `conntrack -E`.

## Le script d’initialisation type

```bash
#!/bin/bash
# 1. Partir d’un état propre
iptables -F                 # table filter
iptables -t nat -F
iptables -t mangle -F
iptables -X                 # chaînes utilisateur

# 2. Politiques par défaut : verrouillage maximal
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT   # le routeur peut émettre

# 3. Règles socles, toujours en premier
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT   -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT

# 4. Puis les autorisations précises (une connexion = un NEW autorisé)
iptables -A INPUT -i eth0 -p tcp -s 172.16.0.0/24 --dport 22 -m state --state NEW -j ACCEPT
```

## Modules utiles

- **multiport** : `-m multiport --dport http,https` ;
- **limit** : `--limit 3/min --limit-burst 1` ; un jeton est créé au rythme `limit`, on en stocke au plus `limit-burst`. Exemple : une seule demande de connexion SSH toutes les 20 s, les autres sont jetées par une règle DROP qui suit ;
- **connlimit** : `--connlimit-above 2 -j REJECT` limite le nombre de connexions simultanées **par client** (règle négative, à associer à un ACCEPT) ;
- **hashlimit** : limitation par client grâce à une table de hachage (`--hashlimit 1/min --hashlimit-mode srcip`), règle positive compatible avec une politique DROP ;
- **recent** : liste dynamique d’adresses (`--set`, `--update --seconds 3600`, `--rcheck`, `--remove`), idéal contre le brute force SSH ou pour bannir des « bad guys » ;
- **string** : recherche d’un motif dans le contenu (`--algo bm|kmp`, `--hex-string "|05|query|09|yahooapis|03|com|"`), lent et source de faux positifs ;
- **set** : tester l’appartenance à un ensemble `ipset` (`ipset create indesirables nethash`, puis `-m set --match-set indesirables src -j DROP`), bien plus efficace qu’une longue liste de règles ;
- **length** : `-m length --length 86:0xffff` contre le *ping of death* ;
- **owner** : pour les paquets locaux, filtrer selon l’utilisateur du processus (`! --uid-owner www-data`) ;
- **u32** : tester des octets précis de l’en-tête (`"3&0xE0=0x20"` pour le drapeau MF) ;
- **quota**, **nth**, **random** : quotas de volume, répartition de connexions ;
- cibles **TARPIT** (piéger une connexion sans consommer de ressources) et **NFQUEUE** (passer les paquets à un programme en espace utilisateur, par exemple Scapy, qui rend un verdict).

Sauvegarde et restauration : `iptables-save` (`-c` pour garder les compteurs, `-t` pour une table) et `iptables-restore` (`-n` pour ne pas effacer les règles existantes).

## Filtrer au niveau 2 : ebtables

**ebtables** applique des règles aux trames qui traversent un **pont** Linux, avant iptables :

```bash
ebtables -P FORWARD DROP
ebtables -A FORWARD -p IPv4 -j ACCEPT
ebtables -A FORWARD -p ARP -j ACCEPT
ebtables -A FORWARD -p IPv4 --ip-protocol 1 -j DROP                       # ICMP
ebtables -A FORWARD -p IPv4 --ip-src 172.16.2.5 -s ! 00:11:22:33:44:55 -j DROP   # anti-spoofing
```

ebtables sait aussi réécrire les adresses MAC (table `nat`) et répondre automatiquement aux requêtes ARP (ce qui permet… un MitM).

## Durcissement de la pile TCP/IP

Quelques réglages `sysctl` classiques sur une machine exposée :

- désactiver le forwarding si la machine n’est pas un routeur ;
- ignorer les *echo request* en broadcast (anti-smurf) ;
- refuser le routage par la source (*source routing*) ;
- activer les **SYN cookies** contre le SYN flood ;
- ignorer et ne pas envoyer d’ICMP redirect ;
- activer le filtrage de chemin inverse (**rp_filter**) contre l’IP spoofing : un paquet arrivé par `eth0` avec une source qui ne peut venir que d’`eth1` est rejeté ;
- journaliser les paquets « **martiens** » (adresses impossibles : multicast, classe E, 127/8 venu de l’extérieur).

Pour IPv6, la consigne du cours est de **tout bloquer** tant qu’on ne l’utilise pas, en gardant le ping et le *Neighbour Discovery*.

> [!exam] À retenir
> - filter : INPUT/FORWARD/OUTPUT ; nat : PREROUTING (DNAT) / POSTROUTING (SNAT).
> - Première règle qui correspond, sinon la politique.
> - `ESTABLISHED,RELATED` avant les DROP ; les autorisations ne portent que sur `NEW`.
> - Après un DNAT, la règle FORWARD utilise la nouvelle destination.
