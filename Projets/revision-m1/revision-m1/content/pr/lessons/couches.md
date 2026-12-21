## Qu’est-ce qu’un protocole ?

Au téléphone : « Allô ? », « Oui, bonjour ! », on parle, « Au revoir », on raccroche. Si l’autre ne répond pas « Allô », on sait qu’il y a un problème. Un protocole réseau, c’est la même chose.

> [!def] Protocole
> Un protocole définit le **format** des messages, leur **ordre** et les **actions** à réaliser à la réception (ou en l’absence de réception : *timeout*). On le représente par un **diagramme de séquence** (*Message Sequence Chart* : les échanges au cours du temps entre processus) ou par un automate.

Deux exemples du cours, sous forme de diagrammes de séquence (le temps s’écoule vers le bas) :

- **SMTP** : le **serveur parle en premier** (`220 ...`), puis `HELO`, `MAIL FROM`, `RCPT TO`, `DATA`, une ligne avec `.` seul, `QUIT` ;
- **HTTP** : le **client parle en premier** (`GET / HTTP/1.0` suivi d’une ligne vide).

```mermaid
%% Dialogue SMTP : c’est le serveur qui parle en premier, chaque commande reçoit un code de réponse
sequenceDiagram
  participant C as Client
  participant S as Serveur SMTP
  S->>C: 220 prêt
  C->>S: HELO client
  S->>C: 250 OK
  C->>S: MAIL FROM, RCPT TO
  S->>C: 250 OK
  C->>S: DATA, texte, ligne « . »
  S->>C: 250 message accepté
  C->>S: QUIT
  S->>C: 221 au revoir
```

## Les couches et l’encapsulation

Le réseau est organisé en **couches**. Chaque couche rend un **service** à la couche du dessus à travers une interface (primitives de service) et dialogue avec la couche de même niveau en face grâce à un protocole.

| OSI | TCP/IP | Unité | Exemples |
|---|---|---|---|
| 7 Application, 6 Présentation, 5 Session | Application | message | HTTP, SMTP, DNS, SSH |
| 4 Transport | Transport | segment / datagramme | TCP, UDP |
| 3 Réseau | Internet | datagramme (paquet) | IP, ICMP |
| 2 Liaison | Accès réseau | trame | Ethernet, WiFi (ARP entre 2 et 3) |
| 1 Physique | | bits | câble, fibre, radio |

**Pourquoi des couches ?** Pour découper un problème énorme (faire communiquer deux programmes à l’autre bout du monde) en petits problèmes indépendants : la couche liaison ne sait rien du web, HTTP ne sait rien des câbles. On peut changer le WiFi pour de la fibre sans toucher au navigateur.

```svg L’encapsulation : en descendant les couches, chaque niveau emballe ce qu’il reçoit dans sa propre enveloppe, comme des poupées russes
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 265" width="820"><defs><marker id="ah-pr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><text x="10" y="44" text-anchor="start" class="small">Application</text><rect x="400" y="20" width="300" height="36" rx="0" class="box"/><text x="550.0" y="43" text-anchor="middle" class="small">données (ex. GET / HTTP/1.0)</text><text x="10" y="100" text-anchor="start" class="small">Transport</text><rect x="310" y="76" width="90" height="36" rx="0" class="acc"/><text x="355.0" y="99" text-anchor="middle" class="small">en-tête TCP</text><rect x="400" y="76" width="300" height="36" rx="0" class="box"/><text x="550.0" y="99" text-anchor="middle" class="small">données</text><text x="10" y="156" text-anchor="start" class="small">Réseau</text><rect x="230" y="132" width="80" height="36" rx="0" class="ok"/><text x="270.0" y="155" text-anchor="middle" class="small">en-tête IP</text><rect x="310" y="132" width="90" height="36" rx="0" class="acc"/><text x="355.0" y="155" text-anchor="middle" class="small">en-tête TCP</text><rect x="400" y="132" width="300" height="36" rx="0" class="box"/><text x="550.0" y="155" text-anchor="middle" class="small">données</text><text x="10" y="212" text-anchor="start" class="small">Liaison</text><rect x="70" y="188" width="80" height="36" rx="0" class="warn"/><text x="110.0" y="211" text-anchor="middle" class="small">Ethernet</text><rect x="150" y="188" width="80" height="36" rx="0" class="ok"/><text x="190.0" y="211" text-anchor="middle" class="small">en-tête IP</text><rect x="230" y="188" width="90" height="36" rx="0" class="acc"/><text x="275.0" y="211" text-anchor="middle" class="small">en-tête TCP</text><rect x="320" y="188" width="300" height="36" rx="0" class="box"/><text x="470.0" y="211" text-anchor="middle" class="small">données</text><rect x="620" y="188" width="40" height="36" rx="0" class="warn"/><text x="640.0" y="211" text-anchor="middle" class="small">FCS</text><path d="M730,30 L730,200" class="ln" marker-end="url(#ah-pr1)"/><text x="745" y="120" text-anchor="start" class="small">émission</text><text x="400" y="255" text-anchor="middle" class="small">à la réception, chaque couche retire son en-tête et lit le champ « ce qui suit » (type, protocole, port)</text></svg>
```

À l’émission, chaque couche ajoute son **en-tête** devant les données reçues : c’est l’**encapsulation**. À la réception, chaque couche retire le sien et transmet le contenu à la bonne couche supérieure.

> [!def] Le chaînage des en-têtes
> Chaque en-tête contient un champ qui indique **ce qui suit** :
> - le **type Ethernet** : `0x0800` IPv4, `0x0806` ARP, `0x86DD` IPv6 ;
> - le **champ protocole d’IP** : 1 ICMP, 2 IGMP, 6 TCP, 17 (`0x11`) UDP ;
> - le **port** TCP ou UDP, qui désigne l’application.
>
> C’est ce chaînage qui permet de décoder une trame. Le FCS (somme de contrôle Ethernet) n’apparaît jamais dans les captures.

ARP est « entre » les couches 2 et 3 : il ne traverse **jamais** un routeur.

## Ports et TSAP

L’adresse IP est l’adresse de l’immeuble, le numéro de port le numéro de l’appartement : le transport (TCP ou UDP) livre au bon programme.

> [!def] TSAP
> Un **TSAP** (*Transport Service Access Point*) est le couple **(adresse IP, numéro de port)**. Une connexion TCP est identifiée par **(TSAP client, TSAP serveur)**, soit 4 valeurs plus le protocole. Un serveur peut donc avoir de nombreuses connexions sur le même port : chaque TSAP client est différent.

- Ports sur **16 bits** (1 à 65 535) : **bien connus** 0–1023 (gérés par l’IANA, réservés au système), **enregistrés** 1024–49 151, **dynamiques / éphémères** 49 152–65 535 (choisis par le système du client).
- Le serveur choisit son port (`bind`) ; le client reçoit un port libre automatiquement.

| Port | Service | Port | Service |
|---|---|---|---|
| 20/21 | FTP | 80 | HTTP |
| 22 | SSH | 110 | POP3 |
| 23 | Telnet | 123 | NTP (UDP) |
| 25 | SMTP | 143 | IMAP |
| 53 | DNS (UDP et TCP) | 443 | HTTPS |
| 67/68 | DHCP serveur/client (UDP) | 5353 | mDNS |

La liste locale est dans `/etc/services`.

## TCP ou UDP

| | TCP | UDP |
|---|---|---|
| Image | un coup de téléphone | une lettre |
| Connexion | oui (ouverture et fermeture) | non |
| Fiabilité | pas de perte, pas de doublon, ordre respecté | pertes et désordre possibles |
| Données | **flot d’octets** continu, sans frontière de message | **datagrammes** séparés, taille limitée |
| Destinataires | 1 seul | 1 ou plusieurs (broadcast, multicast) |
| En-tête | 20 octets minimum | 8 octets |

> [!warn] TCP est un flot
> Deux `send()` de 10 octets peuvent arriver en un seul `recv()` de 20 octets, ou en trois morceaux. Il n’y a **pas de frontière de message** : c’est au protocole applicatif de la définir (fin de ligne `\r\n`, longueur en tête…). TCP ne fait ni broadcast ni multicast.

## Circuit virtuel ou datagramme

- **Circuit virtuel** : un chemin est établi avant l’échange, tous les paquets le suivent dans l’ordre (téléphone, ATM, MPLS) ;
- **Datagramme** : chaque paquet est routé indépendamment, « au mieux » (*best effort*), et peut arriver dans le désordre. C’est le cas d’IP ; TCP reconstruit un circuit virtuel au-dessus.

## Synchronisation des échanges

- **Synchrone** (fax) : l’émetteur attend que le récepteur ait reçu. États connus, mais fort couplage.
- **Asynchrone** (lettre postée) : l’émetteur continue. Indépendance, mais pas d’acquittement.
- **RPC / rendez-vous** (téléphone) : on demande l’exécution d’une fonction à distance et on attend la réponse : c’est le modèle **client/serveur**.

En TP on utilise l’émission et la réception **bloquantes** : `recv()` attend qu’il y ait des données. La réception non bloquante testée en boucle conduit à de l’**attente active** (processeur gaspillé) : à éviter.

> [!exam] À retenir
> - Types Ethernet : 0800 IPv4, 0806 ARP, 86DD IPv6 ; protocoles IP : 1 ICMP, 6 TCP, 17 UDP.
> - TSAP = (IP, port) ; une connexion TCP = 2 TSAP.
> - Ports bien connus < 1024 côté serveur, éphémères côté client.
> - TCP : flot d’octets fiable sans frontières ; UDP : datagrammes, pertes possibles, multicast possible.
