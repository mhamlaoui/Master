@@ ch=couches
Champs de démultiplexage (Ethernet, IP)
@back
Type Ethernet : **0800** IPv4, **0806** ARP, **86DD** IPv6. Protocole IP : **1** ICMP, **2** IGMP, **6** TCP, **17** UDP.

@@ ch=couches
TSAP
@back
Couple **(adresse IP, port)**. Une connexion TCP = (TSAP client, TSAP serveur) + protocole.

@@ ch=couches
Plages de ports
@back
**0–1023** bien connus (serveurs, IANA) · **1024–49151** enregistrés · **49152–65535** éphémères (clients).

@@ ch=couches
Ports à connaître
@back
20/21 FTP · 22 SSH · 23 Telnet · 25 SMTP · 53 DNS · 67/68 DHCP · 80 HTTP · 110 POP3 · 123 NTP · 143 IMAP · 443 HTTPS.

@@ ch=couches
TCP vs UDP
@back
**TCP** : connexion, fiable, ordonné, flot d’octets sans frontières, point à point. **UDP** : datagrammes, pertes possibles, broadcast/multicast, en-tête de 8 octets.

@@ ch=couches
Qui parle en premier ?
@back
**Serveur** : SMTP, POP3, SSH (bannière). **Client** : HTTP.

@@ ch=adressage
Adresse MAC
@back
48 bits ; 3 premiers octets = **OUI** (constructeur) ; premier octet **impair** = groupe ; `FF:FF:FF:FF:FF:FF` = broadcast ; valable sur un seul LAN.

@@ ch=adressage
Multicast IPv4 → MAC
@back
`01:00:5E` + bit 0 + **23 derniers bits** de l’IP. 239.129.1.5 → `01:00:5E:01:01:05`. 32 groupes par MAC.

@@ ch=adressage
Adresses IPv4 particulières
@back
Privées 10/8, 172.16/12, 192.168/16 · 127/8 boucle · 0.0.0.0/0 défaut · 255.255.255.255 broadcast local · 169.254/16 auto-config · 224/4 multicast.

@@ ch=adressage
Préfixe maximal à partir de deux machines du même LAN
@back
Nombre de **bits communs** aux deux adresses. 200.9.41.96 et 200.9.44.129 → /21.

@@ ch=adressage
Supernetting vs subnetting
@back
Préfixe **plus court** que la classe = supernetting (regrouper des classes C). **Plus long** = subnetting (sous-réseaux).

@@ ch=routage
Routage direct ou indirect
@back
Comparer $IP_S \& M_S$ et $IP_D \& M_S$ : égaux → ARP de D ; différents → trame vers la MAC de la **passerelle**, IP destination inchangée.

@@ ch=routage
ARP en bref
@back
Requête (op **1**) en **broadcast** ; réponse (op **2**) en **unicast** ; cache `ip neigh` ; jamais à travers un routeur ; non authentifié (spoofing).

@@ ch=routage
Règles d’une table de routage d’examen
@back
Next hop = **voisin direct** · une route par réseau ou une défaut · vérifier **aller et retour** · pas de boucle · route /32 pour une exception · route de retour chez le FAI.

@@ ch=routage
Plus long préfixe
@back
Si plusieurs routes correspondent, la plus **spécifique** gagne : /32 > /26 > /0.

@@ ch=routage
Configurer une machine pour Internet
@back
**IP**, **masque**, **passerelle**, **DNS** (fournis par DHCP, ports 67/68 UDP).

@@ ch=trames
Positions dans une trame
@back
Ethernet 0–13 (type en 12–13) · IP à **14** · transport à $14 + 4 \times \text{IHL}$ (34 si IHL = 5).

@@ ch=trames
Champs IPv4 clés (offsets dans IP)
@back
0 ver/IHL · 2–3 longueur · 4–5 identification · 6–7 drapeaux/offset · **8 TTL** · **9 protocole** · 10–11 checksum · 12–15 src · 16–19 dst.

@@ ch=trames
Drapeaux TCP en hexa
@back
`02` SYN · `12` SYN+ACK · `10` ACK · `18` PSH+ACK · `14` RST+ACK · `11` FIN+ACK.

@@ ch=trames
TTL initial et distance
@back
64 (Linux/macOS), 128 (Windows), 255 (équipements). Routeurs traversés = départ − observé.

@@ ch=trames
Même MAC source, IP sources différentes
@back
C’est un **routeur** (il met sa MAC, garde les IP d’origine).

@@ ch=trames
Trame de 54 octets capturée
@back
Plus courte que le minimum de 60 → capturée **sur l’émetteur**, avant le bourrage.

@@ ch=trames
Somme de contrôle IP
@back
Complément à 1 de la somme des mots de 16 bits (champ à 0, retenues repliées). À la réception, la somme avec le checksum donne **FFFF**. Recalculée à chaque saut (TTL).

@@ ch=fragmentation
Règles de fragmentation
@back
Même **identification** · données multiples de **8** · offset = position/8 · **MF = 1** sauf le dernier · seul le 1er fragment a les ports · réassemblage par le **destinataire**.

@@ ch=fragmentation
Formule des données par fragment
@back
$d = \lfloor (\text{MTU} - 20)/8 \rfloor \times 8$. MTU 1000 → 976 ; MTU 576 → 552 ; MTU 1500 → 1480.

@@ ch=fragmentation
Tailles utiles sur Ethernet
@back
Données UDP max **1472** (1500 − 20 − 8) · MSS TCP **1460** (1500 − 40).

@@ ch=fragmentation
DF = 1 et fragmentation nécessaire
@back
Datagramme détruit + **ICMP type 3, code 4**. Base de la **Path MTU Discovery**.

@@ ch=fragmentation
Tiny fragment attack
@back
Couper l’en-tête TCP en fragments de 8 octets pour cacher les drapeaux au filtre (nmap -f). Parade : réassembler avant de filtrer.

@@ ch=tcp
Poignée de main TCP
@back
**SYN** (seq = x) → **SYN+ACK** (seq = y, ack = x+1) → **ACK** (ack = y+1). ISN aléatoires ; SYN et FIN consomment un numéro.

@@ ch=tcp
Fermeture TCP et TIME_WAIT
@back
4 segments (FIN, ACK, FIN, ACK). Celui qui ferme en premier attend **2 MSL** en TIME_WAIT → « Address already in use », d’où SO_REUSEADDR.

@@ ch=tcp
Interpréter une réponse à un SYN
@back
**SYN+ACK** = port ouvert · **RST+ACK** = port fermé · rien = filtré.

@@ ch=tcp
Fenêtre TCP et débit maximal
@back
Annoncée par le **récepteur**, en octets. Débit max ≈ **fenêtre / RTT** (65 535 o, 100 ms → 5,2 Mbit/s) → Window Scale.

@@ ch=tcp
Nagle et Silly Window Syndrome
@back
SWS : segments minuscules. **Clark** (récepteur) annonce 0 jusqu’à libérer un MSS. **Nagle** (émetteur) accumule les petites écritures ; désactivé par TCP_NODELAY.

@@ ch=tcp
Décomposition du délai
@back
**Transmission** (taille/débit) + **propagation** (distance/2·10⁸ m/s) + traitement + file d’attente.

@@ ch=sockets
Serveur TCP en Python
@back
`socket(AF_INET, SOCK_STREAM)` → `bind(("", port))` → `listen(5)` → `conn, tsap = accept()` → `conn.recv` / `conn.sendall` → `conn.close()`.

@@ ch=sockets
UDP en Python
@back
`socket(AF_INET, SOCK_DGRAM)` → `bind` → `data, tsap = recvfrom(1024)` → `sendto(data, tsap)`. Ni listen ni accept.

@@ ch=sockets
fork dans un serveur
@back
`pid = os.fork()` : **0 dans le fils**. Fils : ferme la socket d’écoute, traite, `sys.exit()`. Père : ferme la socket client, retourne à accept.

@@ ch=sockets
select
@back
`select.select(liste, [], [])` renvoie les sockets prêtes : socket d’écoute → `accept` ; autre → `recv` (b"" = déconnexion, on la retire).

@@ ch=sockets
Erreurs classiques dans un code socket
@back
`bind(a, p)` au lieu d’un tuple · oubli de `listen` · `os.fork` sans () · recv sur la socket d’écoute · boucles sans `if not donnees: break` · str au lieu de bytes · send au lieu de sendall.

@@ ch=applicatifs
Requête HTTP/1.1 minimale
@back
`GET /chemin HTTP/1.1\r\nHost: site\r\n\r\n` : ligne de requête, en-têtes (Host obligatoire), **ligne vide**.

@@ ch=applicatifs
Codes HTTP
@back
**2xx** succès (200) · **3xx** redirection (301, 302, 304) · **4xx** erreur client (403, 404) · **5xx** erreur serveur (500).

@@ ch=applicatifs
HTTP sans état
@back
Sessions par **cookies** (`Set-Cookie` → `Cookie`), champs cachés ou URL. 1.0 : une connexion par requête ; 1.1 : persistante.

@@ ch=applicatifs
Dialogue SMTP
@back
Bannière 220 → `HELO` → `MAIL FROM:` → `RCPT TO:` → `DATA` → message terminé par `.` seul → `QUIT`.

@@ ch=applicatifs
Banner grabbing
@back
Se connecter à un service qui parle en premier (SMTP, POP, SSH) et lire la bannière qui révèle logiciel et version : 1re étape d’un audit.

@@ ch=annale
Annale 2022 : les deux trames
@back
Trame 1 : SSH 22 → **RST+ACK** (port fermé). Trame 2 : HTTPS 443 → **SYN+ACK** (ouvert). Même MAC source = routeur. Clients en /23 au plus. Capture sur le routeur.

@@ ch=annale
Annale 2022 : les 6 erreurs du relais TCP
@back
bind(tuple) · listen · os.fork() · recv sur nouvelle_connexion · `if not donnees: break` · fermetures des sockets (fils : écoute ; père : client).

@@ ch=annale
Annale 2022 : fragmentation de A (1500) vers B (1000)
@back
UDP max 1472. Fragments : 976 o de données (996 total, offset 0, MF 1) puis 504 o (524 total, offset **122**, MF 0).

@@ ch=td2
Lire une trame (TD 2)
@back
Ethernet 14 octets (type à l’octet 12) ; IP à l’octet 14 (IHL × 4) ; transport à 14 + 4 × IHL ; `46` = 4 octets d’options.

@@ ch=td2
Audit du TD 2
@back
200.9.40.0/21 (CIDR) ; 200.9.42.89 web + DNS ; routeur 00:08:20:73:18:3c ; IP source externe ⇒ MAC du routeur ; TTL 64 − sauts.

@@ ch=td2
Attaque par petits fragments
@back
Même identification, MF = 1, offsets de 8 octets : en-tête TCP coupé pour cacher le SYN au filtre (RFC 1858). Défense : réassembler avant de filtrer.
