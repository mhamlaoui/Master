@@ ch=couches lv=1
Que définit un protocole réseau ?
@ok Le format des messages, leur ordre et les actions à la réception
@no Uniquement le support physique : câblage, connecteurs et tensions électriques
@no La vitesse du processeur qui traite les paquets
@no Le langage de programmation des applications
@x
On le représente par un diagramme de séquence ou un automate.

@@ ch=couches lv=1
Dans SMTP, qui parle en premier ?
@ok Le serveur (bannière 220)
@no Le client (HELO)
@no Les deux en même temps
@no Le serveur DNS
@x
En HTTP, c’est au contraire le client qui parle en premier (GET …).

@@ ch=couches lv=1
Quelle valeur du type Ethernet désigne IPv4 ?
@ans 0x0800 | 0800 | 08 00
@x
0806 = ARP, 86DD = IPv6.

@@ ch=couches lv=1
Quel type Ethernet désigne ARP ?
@ans 0x0806 | 0806 | 08 06
@x
ARP est encapsulé directement dans Ethernet, pas dans IP.

@@ ch=couches lv=1
Quel numéro de protocole IP désigne TCP ?
@num 6
@x
1 = ICMP, 2 = IGMP, 6 = TCP, 17 = UDP.

@@ ch=couches lv=1
Quel numéro de protocole IP désigne UDP ?
@num 17
@x
En hexadécimal dans un dump : `11`.

@@ ch=couches lv=1
Qu’est-ce qu’un TSAP ?
@ok Le couple (adresse IP, numéro de port)
@no Une adresse MAC
@no Un protocole de routage dynamique comme OSPF
@no Le numéro de séquence initial de la connexion TCP
@x
Une connexion TCP est identifiée par deux TSAP (client et serveur) et le protocole.

@@ ch=couches lv=2
Comment un serveur web peut-il gérer plusieurs connexions simultanées sur le même port 80 ?
@ok Chaque connexion a son propre couple (TSAP client, TSAP serveur)
@no Il ouvre un port différent par client
@no Il refuse les connexions supplémentaires
@no Grâce à l’adresse MAC du client
@x
Le TSAP serveur est le même, mais l’adresse ou le port éphémère du client change.

@@ ch=couches lv=1
Quelle plage contient les ports « bien connus » ?
@ok 0 à 1023
@no 1024 à 49151
@no 49152 à 65535
@no 0 à 65535
@x
Gérés par l’IANA, ils désignent les services serveurs.

@@ ch=couches lv=1
Quel port utilise SSH ?
@num 22
@x
21 FTP, 23 Telnet, 25 SMTP.

@@ ch=couches lv=1
Quel port utilise HTTPS ?
@num 443
@x
80 pour HTTP.

@@ ch=couches lv=1
Quel port utilise POP3 ?
@num 110
@x
IMAP utilise 143.

@@ ch=couches lv=2
Quels ports utilise DHCP ?
@ok 67 (serveur) et 68 (client), en UDP
@no 53 en UDP et TCP
@no 80 et 443
@no 20 et 21
@x
DHCP fournit adresse, masque, passerelle et DNS.

@@ ch=couches lv=1
TCP préserve les frontières de message : deux send() de 10 octets donnent toujours deux recv() de 10 octets.
@faux
@x
TCP est un flot d’octets : ils peuvent arriver en un seul recv de 20 octets ou en plusieurs morceaux.

@@ ch=couches lv=1
Lequel de ces protocoles permet le multicast ?
@ok UDP
@no TCP
@no Les deux
@no Aucun
@x
TCP ne fait que du point à point.

@@ ch=couches lv=2
Quelle est la taille de l’en-tête UDP ?
@num 8
@x
Port source, port destination, longueur, checksum : 4 × 2 octets.

@@ ch=couches lv=2
Pourquoi la réception non bloquante testée en boucle est-elle déconseillée ?
@ok Elle provoque de l’attente active qui gaspille le processeur
@no Elle fait perdre des paquets dès que le tampon de réception est plein
@no Elle n’existe pas en Python
@no Elle bloque tout le trafic réseau
@x
On préfère une réception bloquante, ou select pour surveiller plusieurs sockets.

@@ ch=couches lv=2
Le modèle client/serveur correspond à quel mode de synchronisation ?
@ok Le rendez-vous / RPC : on demande un traitement et on attend la réponse
@no Le mode asynchrone : on envoie une requête sans jamais attendre de réponse
@no La diffusion générale d’un même message à toutes les machines du réseau local
@no Le mode synchrone sans réponse
@x
Comme un appel téléphonique.

@@ ch=couches lv=2
IP fonctionne en mode…
@ok datagramme : chaque paquet est routé indépendamment
@no circuit virtuel : tous les paquets suivent un chemin établi
@no connecté
@no synchrone
@x
TCP reconstruit un service fiable et ordonné au-dessus.

@@ ch=couches lv=1
ARP peut traverser un routeur.
@faux
@x
ARP est limité au réseau local (entre les couches 2 et 3).

@@ ch=adressage lv=1
Sur combien de bits est codée une adresse MAC ?
@num 48
@x
6 octets, notés en hexadécimal.

@@ ch=adressage lv=1
Que représentent les 3 premiers octets d’une adresse MAC ?
@ok L’OUI, l’identifiant du constructeur
@no Le numéro du réseau IP auquel la carte est rattachée
@no L’identifiant du VLAN configuré sur le port du commutateur
@no Les premiers octets de l’adresse IP de la machine
@x
Les 3 suivants numérotent la carte.

@@ ch=adressage lv=2
Une adresse MAC dont le premier octet vaut 01 est…
@ok une adresse de groupe (multicast)
@no une adresse unicast réservée aux équipements Cisco
@no l’adresse de broadcast du réseau local
@no invalide
@x
Le bit de poids faible du premier octet (I/G) à 1 indique un groupe : premier octet impair.

@@ ch=adressage lv=2
Quel préfixe MAC est utilisé pour le multicast IPv4 ?
@ans 01:00:5E | 01-00-5E | 01005E
@x
Suivi d’un bit à 0 et des 23 derniers bits de l’adresse IP de groupe.

@@ ch=adressage lv=3
Quelle adresse MAC correspond au groupe multicast 239.129.1.5 ?
@ans 01:00:5E:01:01:05 | 01-00-5E-01-01-05
@x
129 = 1000 0001, on retire le bit de poids fort → 01 ; puis 1 et 5.

@@ ch=adressage lv=3
Combien de groupes IP multicast partagent la même adresse MAC ?
@num 32
@x
5 bits de l’adresse IP de groupe sont perdus dans la conversion : $2^5 = 32$.

@@ ch=adressage lv=1
Quel masque correspond au préfixe /18 ?
@ans 255.255.192.0
@x
18 bits à 1 : 255.255 puis 11000000 = 192.

@@ ch=adressage lv=2
Quelle est l’adresse réseau de 172.20.37.200/20 ?
@ans 172.20.32.0 | 172.20.32.0/20
@x
Blocs de 16 dans le 3e octet : 37 est dans le bloc 32–47.

@@ ch=adressage lv=2
Combien de machines dans un réseau /20 ?
@num 4094
@x
$2^{12} - 2 = 4094$.

@@ ch=adressage lv=2
200.9.41.96 et 200.9.44.129 échangent une réponse ARP. Quel est le préfixe maximal de leur réseau ?
@ok /21
@no /24
@no /16
@no /22
@x
ARP ne traverse pas de routeur : même réseau. 41 = 00101 001 et 44 = 00101 100 : 8 + 8 + 5 = 21 bits communs.

@@ ch=adressage lv=2 ctx=td2-trames
Le réseau 200.9.40.0/21 respecte-t-il les classes ?
@ok Non : 200 est une classe C (/24), un /21 regroupe 8 classes C (supernetting)
@no Oui : 200 relève de la classe B, dont le masque réseau par défaut vaut /16 bits
@no Oui, c’est une classe C standard en /24
@no Non, c’est une classe A
@x
Préfixe plus court que la classe = supernetting.

@@ ch=adressage lv=1
Que désigne 127.0.0.1 ?
@ok La boucle locale : les paquets ne sortent pas de la machine
@no La passerelle par défaut vers laquelle sortent les paquets du réseau
@no L’adresse de broadcast du réseau local
@no Une adresse publique routable sur Internet
@x
Tout 127.0.0.0/8 est réservé à la boucle locale.

@@ ch=adressage lv=2
Dans une table de routage, que signifie 0.0.0.0/0 ?
@ok La route par défaut
@no Une route invalide, jamais insérée dans la table
@no L’adresse du réseau local directement connecté
@no L’adresse de broadcast général
@x
Elle correspond à toutes les destinations, mais avec le préfixe le plus court.

@@ ch=adressage lv=2
À quoi sert 255.255.255.255 ?
@ok Broadcast sur le réseau local sans connaître son adresse de réseau
@no Le masque associé à la route par défaut 0.0.0.0/0 dans la table de routage
@no L’adresse de la boucle locale interne à la machine
@no Une adresse de groupe multicast
@x
Utilisée par exemple par un client DHCP au démarrage.

@@ ch=adressage lv=1
Quelle adresse est privée ?
@ok 172.20.1.1
@no 172.32.1.1
@no 193.50.185.1
@no 8.8.8.8
@x
172.16.0.0/12 va de 172.16 à 172.31.

@@ ch=adressage lv=2
Un routeur relié à 3 réseaux possède…
@ok 3 adresses IP, une par interface
@no une seule adresse IP partagée par toutes ses interfaces
@no aucune adresse IP, car il travaille en couche 2
@no trois adresses MAC strictement identiques
@x
Une adresse par interface, chacune dans le réseau concerné.

@@ ch=adressage lv=2
Une adresse vue derrière un routeur (TTL décrémenté) permet de conclure…
@ok qu’elle n’appartient pas au réseau local
@no qu’elle appartient forcément au même réseau local que l’observateur
@no que son préfixe réseau est nécessairement un /32
@no rien du tout
@x
Le préfixe ne peut pas être assez court pour la contenir.

@@ ch=routage lv=1
S = 164.81.128.34/18 veut joindre 193.50.185.12. Routage direct ou indirect ?
@ok Indirect : S & M = 164.81.128.0 ≠ D & M = 193.50.128.0
@no Direct, car les deux adresses commencent toutes deux par le même premier octet
@no Impossible : réseaux de classes différentes
@no Direct si le DNS répond
@x
On compare avec le masque de l’émetteur.

@@ ch=routage lv=1
Lors d’un routage indirect, vers quelle adresse MAC part la trame ?
@ok Celle de la passerelle (routeur)
@no Celle de la machine destination finale
@no Le broadcast
@no Celle du serveur DNS
@x
Le datagramme garde l’IP destination finale ; seule la MAC change à chaque saut.

@@ ch=routage lv=1
Comment est envoyée une requête ARP ?
@ok En broadcast FF:FF:FF:FF:FF:FF
@no En unicast directement vers l’adresse MAC du routeur
@no En multicast sur le groupe 224.0.0.1 (tous les hôtes)
@no Encapsulée dans un segment TCP fiable
@x
« Qui a 192.168.1.7 ? » : tout le monde doit l’entendre.

@@ ch=routage lv=1
Comment est envoyée une réponse ARP ?
@ok En unicast au demandeur
@no En broadcast à toutes les machines du réseau local
@no Vers la passerelle par défaut du réseau
@no Elle n’est jamais envoyée en retour
@x
Opération 2, directement à l’émetteur de la requête.

@@ ch=routage lv=2
Quelle est la valeur du champ opération d’une requête ARP ?
@num 1
@x
1 = requête, 2 = réponse.

@@ ch=routage lv=2
Quelle commande affiche le cache ARP sous Linux ?
@ans ip neigh | ip neighbour | ip neighbor | arp -a | arp -n
@x
Le cache garde les associations IP → MAC un certain temps.

@@ ch=routage lv=2
Pourquoi l’ARP spoofing est-il possible ?
@ok ARP n’est pas authentifié : on peut forger de fausses réponses
@no ARP est chiffré avec une clé trop courte, cassable en force brute
@no Les routeurs relaient les requêtes ARP d’un réseau à l’autre
@no ARP s’appuie sur TCP, vulnérable au vol de session
@x
L’attaquant se fait passer pour le routeur et intercepte le trafic (homme du milieu).

@@ ch=routage lv=2
Quel protocole a remplacé RARP pour obtenir une adresse IP ?
@ok BOOTP puis DHCP
@no Le protocole ARP, qui fait l’inverse MAC vers IP
@no Le protocole ICMP et ses messages de redirection
@no Une requête DNS inverse (PTR)
@x
RARP faisait MAC → IP.

@@ ch=routage lv=1
Dans une table de routage, le prochain saut doit être…
@ok l’adresse d’un routeur voisin sur un réseau directement connecté
@no l’adresse de la machine destination finale, où qu’elle se trouve sur Internet
@no n’importe quel routeur situé sur le chemin
@no l’adresse MAC du routeur de sortie
@x
Un routeur ne décide que du prochain saut.

@@ ch=routage lv=1
Une route hôte /32 et une route /26 correspondent toutes deux à une destination. Laquelle est utilisée ?
@ok La /32, car son préfixe est le plus long
@no La /26, parce qu’elle couvre une plage d’adresses plus large
@no Celle qui a été ajoutée en premier dans la table
@no Les deux, en alternance
@x
C’est le moyen de faire une exception à une règle générale.

@@ ch=routage lv=2
Deux routeurs ont leur route par défaut qui pointe l’un vers l’autre. Que se passe-t-il pour une destination inconnue ?
@ok Les paquets font des allers-retours jusqu’à ce que le TTL tombe à 0
@no Les paquets finissent par être livrés au routeur du fournisseur d’accès
@no Les routeurs détectent la boucle et la cassent automatiquement
@no Rien de particulier
@x
Il faut toujours vérifier qu’il n’y a pas de boucle.

@@ ch=routage lv=2
Quel inconvénient présente le routage asymétrique ?
@ok Un pare-feu à états qui ne voit qu’un sens bloque la connexion
@no Il est tout simplement impossible à réaliser avec le protocole IP
@no Il double la valeur du champ TTL à chaque passage
@no Il empêche le fonctionnement d’ARP sur le lien
@x
Le pare-feu voit le SYN mais pas le SYN+ACK, ou l’inverse.

@@ ch=routage lv=1
Quelles sont les 4 informations nécessaires à une machine pour accéder à Internet ?
@ok Son adresse IP, son masque, sa passerelle, un serveur DNS
@no Son adresse MAC, son masque de sous-réseau, son port et son nom d’hôte
@no La table de routage complète de l’ensemble de l’Internet mondial
@no Son adresse IP uniquement
@x
DHCP fournit ces quatre paramètres.

@@ ch=routage lv=2
Que signifie le bit RD dans une requête DNS ?
@ok Récursion demandée
@no Réponse définitive
@no Requête directe
@no Route par défaut
@x
Le résolveur demande au serveur de faire toute la résolution pour lui.

@@ ch=routage lv=2
Quel protocole de routage dynamique utilise le nombre de sauts comme métrique ?
@ok RIP
@no OSPF
@no ARP
@no ICMP
@x
OSPF est à état des liens (Dijkstra).

@@ ch=routage lv=1
Quelle commande ajoute une route vers 10.1.0.0/16 via 192.168.42.1 ?
@ok `ip route add 10.1.0.0/16 via 192.168.42.1`
@no `ip addr add 10.1.0.0/16 dev eth0 via 192.168.42.1`
@no `route 10.1.0.0 via 192.168.42.1 add`
@no `ip link add 10.1.0.0/16`
@x
On peut préciser l’interface avec `dev eth0`.

@@ ch=routage lv=2
Pourquoi le routeur du FAI doit-il connaître une route vers les réseaux internes ?
@ok Sinon les réponses venant d’Internet ne pourraient pas revenir
@no Pour pouvoir effectuer la traduction d’adresses (NAT) des paquets sortants
@no Uniquement pour résoudre les requêtes ARP locales
@no Ce n’est pas nécessaire
@x
Il faut toujours vérifier le chemin de retour.

@@ ch=trames lv=1
Combien d’octets fait l’en-tête Ethernet (sans FCS) ?
@num 14
@x
6 (MAC destination) + 6 (MAC source) + 2 (type).

@@ ch=trames lv=1
À quel octet de la trame commence l’en-tête IP ?
@num 14
@x
Juste après l’en-tête Ethernet (octets 0 à 13).

@@ ch=trames lv=1
Le premier octet de l’en-tête IP vaut 45. Que signifie-t-il ?
@ok IPv4, en-tête de 5 × 4 = 20 octets
@no IPv4 avec un en-tête de 45 octets au total
@no Un datagramme IPv6 encapsulé dans IPv4
@no Un TTL de 69
@x
4 bits de version, 4 bits d’IHL en mots de 32 bits.

@@ ch=trames lv=1
Le champ longueur totale vaut 00 28. Combien d’octets fait le datagramme ?
@num 40
@x
0x28 = 40 : 20 d’en-tête IP + 20 d’en-tête TCP, aucune donnée.

@@ ch=trames lv=2
Le champ drapeaux/offset vaut 40 00. Que signifie-t-il ?
@ok DF = 1 (ne pas fragmenter), pas de fragmentation
@no MF = 1 avec un offset nul : premier d’une série de fragments
@no Un offset de 64 octets dans le datagramme
@no Datagramme corrompu
@x
0100 0000 0000 0000 : le bit DF est positionné.

@@ ch=trames lv=2
Le champ drapeaux/offset vaut 20 01. Que signifie-t-il ?
@ok MF = 1 et offset = 1 : données à partir de l’octet 8
@no DF = 1 avec un offset de 1, interdisant la fragmentation
@no Il s’agit du fragment final du datagramme
@no Un TTL qui vaut 1
@x
L’offset est en unités de 8 octets.

@@ ch=trames lv=1
À quel octet de l’en-tête IP se trouve le TTL ?
@ok À l’octet 8 (octet 22 de la trame)
@no À l’octet 0, tout au début de l’en-tête IP
@no À l’octet 12, juste avant les adresses
@no À l’octet 20
@x
Puis le protocole à l’octet 9 et le checksum aux octets 10–11.

@@ ch=trames lv=2
Un paquet arrive avec un TTL de 62 sur le réseau local. Combien de routeurs a-t-il probablement traversés depuis un serveur Linux ?
@num 2
@x
Valeur de départ 64 (Linux), 128 (Windows), 255 (équipements réseau).

@@ ch=trames lv=1
Quelle valeur de l’octet de drapeaux TCP indique SYN + ACK ?
@ans 12 | 0x12
@x
ACK = 0x10, SYN = 0x02.

@@ ch=trames lv=1
Quelle valeur de l’octet de drapeaux TCP indique RST + ACK ?
@ans 14 | 0x14
@x
ACK = 0x10, RST = 0x04.

@@ ch=trames lv=1
Un serveur répond SYN+ACK à un SYN. Que peut-on conclure ?
@ok Le port est ouvert, le service accepte la connexion
@no Le port est fermé : le service refuse toute nouvelle connexion
@no Le port est filtré par un pare-feu
@no La connexion vient de se terminer
@x
Un RST+ACK indiquerait un port fermé.

@@ ch=trames lv=2
Quel octet de l’en-tête TCP contient la longueur de l’en-tête, et que vaut 50 ?
@ok L’octet 12 ; 0x50 → 5 mots de 32 bits = 20 octets
@no L’octet 0 ; cela indique un en-tête de 50 octets
@no L’octet 13, qui contient les 50 drapeaux de contrôle
@no L’octet 2 ; il désigne le port 80
@x
Les 4 bits de poids fort donnent la longueur en mots de 32 bits.

@@ ch=trames lv=1
Le port destination d’un segment vaut 00 50. Quel service est visé ?
@ok HTTP (port 80)
@no SSH, le service d’administration à distance
@no HTTPS, la version chiffrée du web
@no DNS, la résolution de noms
@x
0x0050 = 80.

@@ ch=trames lv=2
Quelle est la taille minimale d’une trame Ethernet hors FCS ?
@num 60
@x
64 avec le FCS. Une capture de 54 octets a été prise sur l’émetteur, avant le bourrage.

@@ ch=trames lv=2
Deux trames ont la même MAC source mais des adresses IP sources différentes. Qu’en déduire ?
@ok La MAC source est celle d’un routeur qui relaie plusieurs sources
@no C’est forcément une usurpation d’adresse (spoofing) malveillante
@no Ce sont deux cartes réseau d’une même machine
@no Les deux trames sont corrompues
@x
Un routeur met sa propre MAC en source et conserve les IP d’origine.

@@ ch=trames lv=2
Sur un réseau commuté, une capture contient des trames vers plusieurs MAC destination différentes, toutes de la même MAC source. Où a-t-elle probablement été faite ?
@ok Sur la machine émettrice (souvent le routeur) ou un port miroir
@no Sur chacune des machines destinataires, qui reçoivent chacune leur trame
@no Sur un serveur DNS du réseau
@no Impossible à déterminer
@x
Une machine ne voit que ses propres trames et les broadcasts.

@@ ch=trames lv=2
Dans un échange, comment identifier le serveur ?
@ok C’est le côté qui utilise le port bien connu (< 1024)
@no C’est la machine dont l’adresse IP est numériquement la plus grande
@no C’est celle dont le paquet a le plus petit TTL
@no C’est toujours l’adresse de destination
@x
Et c’est le client qui envoie le SYN.

@@ ch=trames lv=2
Combien d’octets d’en-tête DNS précèdent la question ?
@num 12
@x
Identifiant, drapeaux, puis 4 compteurs de 2 octets.

@@ ch=trames lv=2
Comment est codé le nom ckoi.fr dans une question DNS ?
@ok 04 63 6B 6F 69 02 66 72 00
@no 63 6B 6F 69 2E 66 72 (le point gardé tel quel)
@no 07 63 6B 6F 69 66 72 (longueur totale en tête)
@no La chaîne ckoi.fr suivie d’un octet nul 00
@x
Chaque label est précédé de sa longueur, le nom se termine par 00.

@@ ch=trames lv=3
Comment vérifie-t-on la somme de contrôle d’un en-tête IP à la réception ?
@ok En additionnant tous les mots de 16 bits, checksum compris : on doit trouver FFFF
@no En recalculant un CRC32 sur l’ensemble de l’en-tête
@no En comparant la somme obtenue avec la valeur du TTL
@no Elle n’est en réalité jamais vérifiée
@x
L’émetteur place le complément à 1 de la somme (calculée avec le champ à 0).

@@ ch=trames lv=2
Pourquoi la somme de contrôle IP est-elle recalculée par chaque routeur ?
@ok Parce que le TTL change à chaque saut
@no Parce que l’adresse destination change
@no Parce que les données changent
@no Elle ne l’est pas
@x
Elle ne porte que sur l’en-tête.

@@ ch=trames lv=2
Sur quoi porte la somme de contrôle TCP ?
@ok Un pseudo-en-tête (IP source, IP destination, protocole, longueur) plus l’en-tête TCP et les données
@no Uniquement l’en-tête IP qui précède le segment
@no Seulement les données applicatives transportées
@no L’en-tête Ethernet de la trame
@x
UDP fait de même (checksum facultatif en IPv4).

@@ ch=trames lv=1
Un datagramme UDP vers un port fermé provoque…
@ok un ICMP Destination Unreachable (port unreachable)
@no un segment TCP RST, pour signaler le refus de connexion
@no un SYN+ACK d’acceptation
@no rien du tout
@x
RST est propre à TCP.

@@ ch=trames lv=1
Quel type ICMP correspond à Echo Reply ?
@num 0
@x
8 = Echo Request.

@@ ch=fragmentation lv=1
Quelle est la MTU d’Ethernet ?
@num 1500
@x
Taille maximale du contenu d’une trame.

@@ ch=fragmentation lv=1
Qui réassemble les fragments IP ?
@ok Uniquement le destinataire final
@no Chaque routeur traversé, au fur et à mesure du chemin
@no Le tout premier routeur rencontré après la source
@no Le serveur DNS interrogé au départ
@x
Les fragments peuvent prendre des chemins différents.

@@ ch=fragmentation lv=1
En quelle unité est exprimé l’offset d’un fragment ?
@ok En unités de 8 octets
@no En octets simples, comptés un par un
@no En bits pris individuellement
@no En mots de 32 bits comme l’en-tête
@x
D’où des données de taille multiple de 8 (sauf le dernier fragment).

@@ ch=fragmentation lv=1
Quel drapeau vaut 1 sur tous les fragments sauf le dernier ?
@ans MF | More Fragments
@x
DF interdit la fragmentation.

@@ ch=fragmentation lv=2
Quel champ permet de savoir que plusieurs fragments appartiennent au même datagramme ?
@ok L’identification, avec la source, la destination, le protocole
@no Le champ TTL, identique sur tous les fragments d’un datagramme
@no Le numéro de port source commun aux fragments
@no La somme de contrôle de l’en-tête
@x
Les ports ne sont que dans le premier fragment.

@@ ch=fragmentation lv=2 ctx=ex-frag-4020
Un datagramme de 4020 octets (en-tête de 20) arrive sur un réseau de MTU 1500. Combien de fragments ?
@num 3
@x
4000 octets de données : 1480 + 1480 + 1040.

@@ ch=fragmentation lv=2 ctx=ex-frag-4020
Dans l’exemple précédent, quel est l’offset du troisième fragment ?
@num 370
@x
2960 / 8 = 370.

@@ ch=fragmentation lv=2
Quelle est la taille maximale des données UDP dans un datagramme sur Ethernet ?
@num 1472
@x
1500 − 20 (IP) − 8 (UDP).

@@ ch=fragmentation lv=2
Quelle MSS TCP annonce-t-on sur Ethernet ?
@num 1460
@x
1500 − 20 (IP) − 20 (TCP).

@@ ch=fragmentation lv=3 ctx=ex-refrag
Un fragment (offset 0, MF = 1) de 1480 octets de données est re-fragmenté sur un réseau de MTU 576. Que vaut MF sur le dernier morceau ?
@ok 1, car ce morceau n’est pas la fin du datagramme d’origine
@no 0, puisqu’il s’agit du dernier morceau de cette re-fragmentation
@no Il n’y a pas de bit MF dans ce cas
@no Cela dépend uniquement du TTL
@x
Seul le morceau contenant la fin du datagramme original a MF = 0.

@@ ch=fragmentation lv=3 ctx=ex-refrag
Même re-fragmentation (MTU 576) : combien d’octets de données par fragment ?
@num 552
@x
$\lfloor (576 - 20)/8 \rfloor \times 8 = \lfloor 556/8 \rfloor \times 8 = 552$.

@@ ch=fragmentation lv=2
Que fait un routeur qui doit fragmenter un datagramme marqué DF = 1 ?
@ok Il le détruit et renvoie un ICMP Destination Unreachable, code 4 (fragmentation nécessaire)
@no Il le fragmente quand même en ignorant le bit DF
@no Il le met en file d’attente jusqu’à libération du lien
@no Il réduit simplement le TTL du datagramme
@x
C’est le principe exploité par la Path MTU Discovery.

@@ ch=fragmentation lv=2
Que se passe-t-il si un fragment manque à l’expiration du temporisateur de réassemblage ?
@ok Tout le datagramme est jeté
@no Le destinataire demande le fragment manquant
@no Les fragments reçus sont livrés
@no Le routeur renvoie le fragment
@x
IP ne retransmet rien ; c’est au protocole supérieur (TCP) de réémettre.

@@ ch=fragmentation lv=2
L’en-tête UDP se trouve dans chaque fragment.
@faux
@x
Il fait partie des données IP et n’est que dans le premier fragment.

@@ ch=fragmentation lv=3
Qu’est-ce que la *tiny fragment attack* ?
@ok Découper l’en-tête TCP en tout petits fragments pour qu’un filtre ne voie pas les drapeaux dans le premier
@no Envoyer des datagrammes bien plus gros que la MTU du lien
@no Fragmenter massivement les requêtes DNS pour saturer le résolveur
@no Réduire artificiellement la MTU d’un lien réseau
@x
Parade : rejeter les fragments TCP d’offset 1, réassembler avant de filtrer.

@@ ch=fragmentation lv=2
Qu’est-ce que la Path MTU Discovery ?
@ok L’émetteur met DF = 1 et réduit la taille selon les ICMP reçus
@no Un protocole de routage dynamique qui mesure la bande passante
@no La fragmentation effectuée directement par le destinataire final
@no Une option de requête DNS pour les gros paquets
@x
On évite ainsi la fragmentation sur le chemin.

@@ ch=fragmentation lv=2
Pourquoi un datagramme TCP de 40 octets fragmenté en morceaux de 8 octets est-il suspect ?
@ok Rien ne justifie de fragmenter si peu : c’est un contournement de filtre
@no Parce que les segments TCP ne sont jamais censés être fragmentés
@no Parce que la MTU minimale autorisée est de 40 octets
@no Ce comportement est parfaitement normal
@x
C’est ce que fait `nmap -f`.

@@ ch=tcp lv=1
Quelles sont les trois étapes de l’ouverture d’une connexion TCP ?
@ok SYN, SYN+ACK, ACK
@no SYN, ACK, FIN
@no HELLO, ACK, DATA
@no SYN, SYN, ACK
@x
Le serveur combine son SYN et son ACK (piggybacking).

@@ ch=tcp lv=2
Le client envoie SYN avec seq = 1000. Que vaut l’ack du SYN+ACK du serveur ?
@num 1001
@x
Le SYN consomme un numéro de séquence.

@@ ch=tcp lv=2
Pourquoi les numéros de séquence initiaux sont-ils aléatoires ?
@ok Pour empêcher un attaquant de deviner les numéros et d’injecter des segments
@no Pour accélérer l’établissement de la connexion TCP
@no Pour compresser les données échangées ensuite
@no Par pure convention, sans raison particulière
@x
Ils évitent aussi la confusion avec d’anciennes connexions.

@@ ch=tcp lv=1
Combien de segments faut-il pour fermer proprement une connexion TCP ?
@num 4
@x
FIN, ACK, FIN, ACK : chaque sens se ferme indépendamment.

@@ ch=tcp lv=2
Qui passe par l’état TIME_WAIT ?
@ok Celui qui ferme la connexion en premier
@no Celui qui ferme la connexion en tout dernier
@no Les deux extrémités de la connexion simultanément
@no Le routeur situé sur le chemin
@x
Pendant 2 MSL, pour qu’un vieux segment retardé ne pollue pas une nouvelle connexion.

@@ ch=tcp lv=2
Pourquoi relancer aussitôt un serveur donne-t-il « Address already in use » ?
@ok D’anciennes connexions sont encore en TIME_WAIT sur ce port
@no Le port est déjà occupé en permanence par le service DNS local
@no Le serveur a oublié d’appeler la méthode listen()
@no Un pare-feu bloque ce port
@x
On utilise l’option `SO_REUSEADDR`.

@@ ch=tcp lv=2
Que reçoit un client qui envoie un SYN vers un port TCP fermé ?
@ok RST + ACK
@no SYN + ACK
@no Rien, jamais
@no ICMP Time Exceeded
@x
Pas de réponse du tout signale plutôt un filtrage par pare-feu.

@@ ch=tcp lv=1
Un RST est acquitté par le destinataire.
@faux
@x
Un RST coupe la connexion et n’est pas acquitté.

@@ ch=tcp lv=1
L’acquittement TCP indique…
@ok le prochain octet attendu (acquittement cumulatif)
@no le numéro de séquence du tout dernier segment reçu correctement
@no la taille actuelle du tampon de réception
@no le numéro de port de la connexion
@x
Tout ce qui précède est considéré comme reçu.

@@ ch=tcp lv=1
Qui annonce la fenêtre TCP de contrôle de flux ?
@ok Le récepteur, selon la place libre dans son tampon
@no L’émetteur, en fonction du débit qu’il souhaite atteindre
@no Le routeur intermédiaire le plus chargé
@no Le serveur DNS
@x
Elle est exprimée en octets et varie au cours du temps.

@@ ch=tcp lv=2
Avec une fenêtre de 65 535 octets et un RTT de 100 ms, quel est le débit maximal en Mbit/s (arrondi au dixième) ?
@num 5.2 | 5,2
@tol 0.06
@x
$65\,535 / 0{,}1 \approx 655$ ko/s, soit environ 5,2 Mbit/s.

@@ ch=tcp lv=2
Pourquoi l’option Window Scale existe-t-elle ?
@ok Le champ fenêtre sur 16 bits plafonne à 65 535 octets
@no Pour pouvoir réduire la fenêtre en cas de congestion
@no Pour chiffrer la valeur de la fenêtre annoncée
@no Pour remplacer la négociation de la MSS
@x
La fenêtre est multipliée par un facteur négocié dans le SYN.

@@ ch=tcp lv=2
Que fait l’algorithme de Nagle ?
@ok Il accumule les petites écritures tant que des données ne sont pas acquittées, au lieu d’envoyer des petits segments
@no Il chiffre chaque segment avant de l’envoyer sur le réseau
@no Il calcule en continu le temps d’aller-retour (RTT)
@no Il ferme les connexions inactives depuis trop longtemps
@x
On le désactive avec TCP_NODELAY pour les applications interactives.

@@ ch=tcp lv=2
Qu’est-ce que le Silly Window Syndrome ?
@ok Fenêtres et segments minuscules : peu de données utiles
@no Une fenêtre annoncée bien trop grande pour le récepteur
@no Une perte répétée de paquets sur un lien saturé
@no Un défaut connu du système d’exploitation Windows
@x
Solution de Clark côté récepteur, Nagle côté émetteur.

@@ ch=tcp lv=2
Que demande le drapeau PSH ?
@ok Une émission et une remise immédiates à l’application, sans attendre de remplir les tampons
@no La fermeture immédiate et propre de la connexion
@no La retransmission du dernier segment envoyé
@no Une priorité accrue sur le réseau
@x
URG signale des données urgentes avec un pointeur.

@@ ch=tcp lv=2
Quelles options sont typiquement négociées dans le SYN ?
@ok MSS, Window Scale, SACK, Timestamp
@no Les champs TTL, DF et MF de l’en-tête IP
@no Les numéros de port source et destination
@no Un cookie et un identifiant de session
@x
SACK acquitte des blocs non contigus, Timestamp mesure le RTT.

@@ ch=tcp lv=2
Quelle est la différence entre contrôle de flux et contrôle de congestion ?
@ok Le contrôle de flux protège le récepteur, le contrôle de congestion protège le réseau
@no Ce sont deux noms pour exactement le même mécanisme
@no Le contrôle de flux protège le réseau, pas le récepteur
@no Le contrôle de congestion est géré par le récepteur
@x
La congestion utilise une fenêtre de congestion côté émetteur (slow start, AIMD).

@@ ch=tcp lv=2
Qu’est-ce que la gigue (jitter) ?
@ok La variation de la latence d’un paquet à l’autre
@no Le temps d’aller-retour moyen mesuré sur la connexion
@no Le débit moyen constaté sur le lien
@no Le nombre total de pertes
@x
« Mieux vaut une forte latence stable qu’une faible latence qui varie » pour le temps réel.

@@ ch=tcp lv=2
Un fichier de 1 Mo est envoyé sur un lien de 10 Mbit/s. Quel est le temps de transmission en secondes ?
@num 0.8 | 0,8
@x
$8 \cdot 10^6$ bits / $10^7$ bit/s = 0,8 s.

@@ ch=tcp lv=2
Quel est le temps de propagation sur 2000 km de fibre (environ 2·10⁸ m/s), en millisecondes ?
@num 10
@x
$2\cdot10^6 / 2\cdot10^8 = 0{,}01$ s.

@@ ch=tcp lv=2
Pour un petit message comme un SYN, quel délai domine sur une longue distance ?
@ok La propagation
@no La transmission
@no Le traitement
@no Aucun
@x
Pour un gros fichier, c’est la transmission qui domine.

@@ ch=tcp lv=1
Sur un pare-feu, comment interdire les connexions TCP venant de l’extérieur tout en autorisant celles sortantes ?
@ok Bloquer les SYN entrants (qui envoie le SYN est le client)
@no Bloquer tous les segments ACK qui transitent par le pare-feu
@no Bloquer l’ensemble des ports éphémères
@no Bloquer ARP
@x
Les réponses aux connexions sortantes contiennent SYN+ACK, pas un SYN seul.

@@ ch=sockets lv=1
Quel est le bon appel pour attacher une socket au port 6800 sur toutes les interfaces ?
@ok `s.bind(('', 6800))`
@no `s.bind('', 6800)`
@no `s.bind(6800)`
@no `s.listen('', 6800)`
@x
bind prend un seul argument : un tuple (adresse, port).

@@ ch=sockets lv=1
Quelle méthode faut-il appeler avant accept() sur une socket serveur TCP ?
@ans listen | listen()
@x
Elle configure la file d’attente des connexions.

@@ ch=sockets lv=1
Que renvoie `accept()` ?
@ok Une nouvelle socket dédiée au client, et son TSAP
@no Les données déjà envoyées par le client connecté
@no L’adresse IP du serveur local
@no Un simple booléen de réussite
@x
On ne parle jamais au client avec la socket d’écoute.

@@ ch=sockets lv=1
Que renvoie `recv()` quand l’autre côté a fermé la connexion ?
@ok Une chaîne d’octets vide b""
@no None
@no Une exception systématiquement
@no -1
@x
D’où le test `if not donnees: break`.

@@ ch=sockets lv=2
Quelle est la différence entre `send()` et `sendall()` ?
@ok send peut n’envoyer qu’une partie ; sendall envoie tout
@no sendall diffuse les données à tous les clients connectés
@no send est réservé aux sockets UDP uniquement
@no Il n’y a aucune différence entre les deux
@x
send renvoie le nombre d’octets réellement envoyés.

@@ ch=sockets lv=1
Quel type de socket crée-t-on pour UDP ?
@ans SOCK_DGRAM | socket.SOCK_DGRAM
@x
SOCK_STREAM pour TCP.

@@ ch=sockets lv=2
En UDP, quelle méthode permet de recevoir un datagramme et l’adresse de son émetteur ?
@ans recvfrom | recvfrom()
@x
Et sendto pour répondre au TSAP reçu.

@@ ch=sockets lv=1
Une socket UDP serveur doit appeler listen() et accept().
@faux
@x
UDP n’a pas de connexion : bind puis recvfrom/sendto.

@@ ch=sockets lv=1
Après `pid = os.fork()`, que vaut pid dans le processus fils ?
@num 0
@x
Le père reçoit le PID du fils.

@@ ch=sockets lv=2
Dans un serveur fork, que doit faire le fils après avoir traité son client ?
@ok Fermer les sockets et terminer par sys.exit()
@no Retourner dans la boucle d’accept pour servir d’autres clients
@no Fermer uniquement la socket d’écoute héritée du père
@no Rien
@x
Sinon le fils se met à accepter des clients lui aussi.

@@ ch=sockets lv=2
Dans un serveur fork, que doit faire le père après le fork ?
@ok Fermer sa copie de la socket client et retourner à accept
@no Fermer la socket d’écoute principale du serveur
@no Attendre la fin complète du fils avant d’accepter un autre client
@no Lire lui-même les données envoyées par le client
@x
Le fils, lui, ferme la socket d’écoute.

@@ ch=sockets lv=2
Qu’arrive-t-il aux fils terminés si le père n’appelle jamais os.wait() ?
@ok Ils restent à l’état de zombies
@no Ils sont automatiquement relancés par le système
@no Ils provoquent l’arrêt complet du serveur
@no Ils continuent d’accepter des clients
@x
On peut aussi ignorer le signal SIGCHLD.

@@ ch=sockets lv=2
`pid = os.fork` sans parenthèses : quelle conséquence ?
@ok On affecte la fonction au lieu de l’appeler ; aucun processus n’est créé et `not pid` est faux
@no Le fork s’exécute normalement et crée bien un fils
@no Python lève immédiatement une erreur de syntaxe
@no Le processus père se transforme en processus fils
@x
Erreur présente dans l’annale.

@@ ch=sockets lv=2
À quoi sert `select.select()` ?
@ok Surveiller plusieurs sockets et ne traiter que celles prêtes, sans se bloquer sur une seule
@no Choisir le serveur DNS le plus rapide à répondre
@no Sélectionner automatiquement un port local libre
@no Chiffrer les données qui transitent sur la socket
@x
Si la socket prête est la socket d’écoute, c’est une nouvelle connexion.

@@ ch=sockets lv=2
Avec select, comment détecte-t-on la déconnexion d’un client ?
@ok Sa socket est signalée prête et recv renvoie b""
@no select lève une exception dès que le client se déconnecte
@no La socket disparaît automatiquement de la liste surveillée
@no On ne peut pas
@x
On la retire alors de la liste surveillée et on la ferme.

@@ ch=sockets lv=2
Pourquoi faut-il des verrous ou sémaphores avec les threads ?
@ok Les threads partagent la mémoire ; il faut la protéger
@no Parce que les threads ne partagent aucune donnée entre eux
@no Pour accélérer les communications réseau du serveur
@no Pour fermer proprement les sockets ouvertes
@x
`acquire()` / `release()` autour de la section critique.

@@ ch=sockets lv=2
Pourquoi faut-il une fonction de lecture ligne par ligne pour SMTP ou HTTP ?
@ok recv() ne respecte pas les lignes : un appel peut renvoyer une demi-ligne ou plusieurs lignes
@no Parce que ces protocoles transportent des données binaires
@no Parce que recv() ne lit jamais qu’un seul octet à la fois
@no Ce n’est en réalité pas du tout nécessaire
@x
On lit jusqu’à trouver la fin de ligne \r\n.

@@ ch=sockets lv=2
Quelle option permet de relancer immédiatement un serveur sur le même port ?
@ans SO_REUSEADDR
@x
`s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)`.

@@ ch=sockets lv=2
Quelle option faut-il activer pour envoyer un datagramme UDP en broadcast ?
@ans SO_BROADCAST
@x
`s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)`.

@@ ch=sockets lv=2
Pourquoi `socket.send("bonjour")` échoue-t-il en Python 3 ?
@ok Une socket transporte des octets : il faut b"bonjour" ou "bonjour".encode()
@no Parce que la méthode send() n’existe pas en Python 3
@no Parce que la chaîne « bonjour » est trop courte
@no Parce qu’il faut impérativement utiliser sendto()
@x
Le réseau ne transporte que des octets.

@@ ch=applicatifs lv=1
Quel en-tête est obligatoire dans une requête HTTP/1.1 ?
@ans Host | Host:
@x
Plusieurs sites peuvent partager une même adresse IP.

@@ ch=applicatifs lv=1
Qu’est-ce qui termine les en-têtes d’une requête HTTP ?
@ok Une ligne vide
@no Un point seul sur une ligne
@no Le mot END
@no La fermeture de la connexion
@x
C’est en SMTP qu’un point seul termine le message (DATA).

@@ ch=applicatifs lv=1
HTTP est un protocole sans état. Comment maintient-on une session ?
@ok Avec des cookies (Set-Cookie puis Cookie), des champs cachés ou des URL particulières
@no Grâce à l’adresse MAC de la carte réseau du client
@no En s’appuyant sur la valeur du champ TTL des paquets
@no C’est tout simplement impossible en HTTP
@x
Le serveur envoie Set-Cookie, le client le renvoie dans l’en-tête Cookie.

@@ ch=applicatifs lv=1
Quelle différence entre HTTP/1.0 et HTTP/1.1 sur les connexions ?
@ok 1.0 : une connexion par requête ; 1.1 : connexions persistantes
@no En 1.1, les échanges ne reposent plus du tout sur le protocole TCP
@no La version 1.0 chiffre les échanges, pas la 1.1
@no Aucune différence notable
@x
En 1.0, le serveur ferme la connexion à la fin de la réponse.

@@ ch=applicatifs lv=1
Où sont placés les paramètres d’un formulaire envoyé en GET ?
@ok Dans l’URL (?champ=valeur&…)
@no Dans le corps de la requête
@no Dans un cookie obligatoirement
@no Dans l’en-tête Host
@x
En POST, ils sont dans le corps.

@@ ch=applicatifs lv=1
Que signifie le code de réponse HTTP 404 ?
@ok Ressource introuvable
@no Succès
@no Redirection permanente
@no Erreur interne du serveur
@x
4xx = erreur du client, 5xx = erreur du serveur.

@@ ch=applicatifs lv=2
Que signifie un code 301 ?
@ok La ressource a été déplacée définitivement (redirection)
@no L’accès à la ressource demandée est strictement interdit au client
@no Une erreur interne est survenue côté serveur
@no La requête est mal formée
@x
Les codes 3xx sont des redirections.

@@ ch=applicatifs lv=2
Quel en-tête HTTP indique le type de contenu de la réponse ?
@ans Content-Type | Content-Type:
@x
Par exemple `text/html; charset=utf-8` (types MIME).

@@ ch=applicatifs lv=1
Qu’est-ce que le banner grabbing ?
@ok Se connecter à un service qui parle en premier et lire sa bannière, qui révèle souvent le logiciel et sa version
@no Voler le cookie de session d’un utilisateur connecté
@no Saturer un serveur de requêtes jusqu’au déni de service
@no Intercepter les trames ARP du réseau local
@x
SMTP, POP3 et SSH envoient une bannière dès la connexion.

@@ ch=applicatifs lv=2
Quelle commande SMTP précède l’envoi du contenu du message ?
@ok DATA
@no SEND
@no BODY
@no QUIT
@x
Ordre : HELO/EHLO, MAIL FROM, RCPT TO, DATA, message terminé par « . », QUIT.

@@ ch=applicatifs lv=2
Quelle commande liste les ports TCP en écoute avec les processus associés sous Linux ?
@ok `ss -tlnp`
@no `ip route`
@no `dig -x`
@no `tcpdump -l`
@x
`netstat -tlnp` sur les systèmes plus anciens.

@@ ch=applicatifs lv=2
À quoi sert l’option `-sV` de nmap ?
@ok Détecter les versions des services
@no Lancer un scan des ports en mode UDP
@no Fragmenter les paquets pour contourner un filtre
@no Afficher l’aide en ligne de la commande
@x
`-sS` = scan SYN, `-f` = fragmenter les paquets.

@@ ch=applicatifs lv=2
Sur quelle adresse et quel port fonctionne SSDP (UPnP) ?
@ok 239.255.255.250:1900 en UDP
@no 224.0.0.251:5353 en UDP (c’est le mDNS)
@no 255.255.255.255:67 en broadcast
@no 127.0.0.1:80 en boucle locale
@x
C’est du « HTTP sur UDP » en multicast.

@@ ch=applicatifs lv=1
Pour lire la version d’un serveur web, faut-il attendre sa bannière après connexion ?
@ok Non, HTTP attend la requête du client ; on lit l’en-tête Server de la réponse
@no Oui, comme SMTP il envoie sa bannière dès la connexion
@no Oui, mais seulement après un délai de 5 secondes
@no Non, c’est tout simplement impossible
@x
HTTP ne parle qu’après une requête.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-trames
Trame 1 de l’annale : que révèlent les octets `00 16` (port source) et `14` (drapeaux) ?
@ok Le serveur SSH (port 22) répond RST+ACK : connexion refusée, port fermé
@no Le serveur HTTPS accepte et établit la connexion demandée
@no Le client ouvre une nouvelle connexion SSH vers le serveur
@no Il s’agit d’une simple requête DNS
@x
Port source bien connu = serveur ; 0x14 = ACK + RST.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-trames
Trame 2 de l’annale : que révèlent `01 BB` (port source) et `12` (drapeaux) ?
@ok Le serveur HTTPS (443) répond SYN+ACK : le service est ouvert
@no Le serveur SSH refuse la connexion entrante en renvoyant un RST
@no Un client envoie un SYN pour ouvrir une connexion
@no Il s’agit d’une fermeture de connexion
@x
2e étape de la poignée de main.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-trames
Dans l’annale, que représente la MAC 4C:6D:58:23:68:A8, présente comme source dans les deux trames ?
@ok La passerelle (routeur) du réseau local
@no Le serveur SSH distant qui a répondu au client
@no Le serveur HTTPS distant contacté par le client
@no Un poste client du réseau local
@x
Même MAC source pour deux IP sources externes différentes.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-trames
Dans l’annale, quel est le préfixe maximal du réseau des clients 201.17.34.20 et 201.17.35.10 ?
@ok /23
@no /24
@no /22
@no /16
@x
34 = 0010001 0 et 35 = 0010001 1 : 23 bits communs.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-trames
Sur quelle machine la capture de l’annale a-t-elle eu lieu ?
@ok Sur le routeur (ou un port miroir), car les trames vont vers deux MAC différentes depuis le même émetteur
@no Sur le poste client 201.17.34.20 du réseau local
@no Directement sur le serveur SSH distant interrogé
@no Sur le serveur DNS du réseau
@x
Les trames de 54 octets (< 60) confirment une capture sur l’émetteur.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-trames
Analysez les deux trames de l’annale : configuration du réseau, machines et services (6 pts).
@model
- Deux **réponses de serveurs** à des clients locaux (ports source 22 et 443, destinations éphémères).
- Trame 1 : `193.50.185.17:22` → `201.17.34.20` drapeaux `14` = **RST+ACK** (ack = 1) : SSH refusé, port fermé.
- Trame 2 : `164.81.1.25:443` → `201.17.35.10` drapeaux `12` = **SYN+ACK** : HTTPS ouvert, connexion en cours.
- **Même MAC source** `4C:6D:58:23:68:A8` pour deux IP externes : c’est la **passerelle** du réseau.
- Les deux clients sont dans le même réseau, préfixe **au plus /23** (34 et 35 partagent 7 bits), adresses publiques (pas de NAT).
- TTL 63 et 62 (départ 64) : serveurs à 1 et 2 routeurs.
- Détail : MAC destination de la trame 2 commençant par `01` = adresse de groupe, incohérente pour un SYN+ACK.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-relais
Que fait le programme Python de l’annale (ports 6800 et 6789) ?
@ok Un relais TCP : il accepte des clients sur 6800 et copie les données dans les deux sens vers le service local du port 6789
@no Un serveur web qui sert des pages sur le port 6800
@no Un scanner qui teste les ports 6789 et 6800
@no Un client DNS qui résout des noms de domaine
@x
Un processus copie client → service, un autre service → client.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-relais
Listez et corrigez les erreurs du relais TCP de l’annale.
@model
1. `ma_socket.bind(adresse_hote, numero_port)` → `bind((adresse_hote, numero_port))` (un tuple).
2. Ajouter `ma_socket.listen(5)` après le bind.
3. `pid = os.fork` → `os.fork()`.
4. `donnees = ma_socket.recv(1024)` → `nouvelle_connexion.recv(1024)` (socket du client, pas d’écoute).
5. Boucles `while 1` sans sortie : ajouter `if not donnees: break`, sinon les close/exit ne sont jamais atteints.
6. Descripteurs : le fils ferme `ma_socket`, le père ferme `nouvelle_connexion` à chaque tour (et ne ferme pas la socket d’écoute).

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-routage
Dans l’annale, quelle est l’adresse du réseau Res2 (RouteurA eth2 = 115.217.63.126/26) ?
@ans 115.217.63.64/26 | 115.217.63.64
@x
Blocs de 64 : 126 est dans le bloc 64–127.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-routage
Dans l’annale, quelle est l’adresse du réseau Res4 (RouteurB eth2 = 115.217.63.254/26) ?
@ans 115.217.63.192/26 | 115.217.63.192
@x
254 est dans le bloc 192–255.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-routage
Pour que M (115.217.63.10, dans Res1) soit joint depuis Res2 par le chemin A → B → D, quelle route ajoute-t-on sur RouteurA ?
@ok 115.217.63.10/32 via 192.168.10.253
@no 115.217.63.0/26 via 192.168.10.253
@no 0.0.0.0/0 via 192.168.10.253
@no 115.217.63.10/32 via 192.168.20.253
@x
La route hôte /32 l’emporte sur la /26 vers Res1 via C (plus long préfixe), uniquement pour M.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-routage
Comment empêcher Res4 (derrière RouteurB uniquement) d’accéder à Internet sans toucher aux autres réseaux ?
@ok Supprimer la route par défaut de RouteurB (en gardant les routes internes) ou filtrer sur RouteurC
@no Supprimer la route par défaut présente sur le RouteurC
@no Modifier le masque de sous-réseau du réseau Res4
@no Éteindre complètement le RouteurA
@x
Les autres réseaux ne passent pas par B pour aller sur Internet.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-frag
Un datagramme UDP de taille maximale venant d’un réseau de MTU 1500 entre dans un réseau de MTU 1000. Quel est l’offset du second fragment ?
@num 122
@x
Données par fragment : $\lfloor 980/8 \rfloor \times 8 = 976$ ; offset = 976 / 8 = 122.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-frag
Dans le même exercice, quelle est la taille totale du second fragment ?
@num 524
@x
1480 − 976 = 504 octets de données + 20 d’en-tête IP.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-routage
Donnez les tables de routage (routes non directes) permettant Res1 → Res2 par D → B → A et Res2 → Res1 par A → C → D, avec Internet via C.
@model
- **A** : Res1 `.0/26` via 192.168.20.253 (C) ; Res3 `.128/26` et 192.168.30.0/24 via C ; Res4 `.192/26` et 192.168.40.0/24 via 192.168.10.253 (B) ; défaut via C.
- **B** : Res1 et 192.168.30.0/24 via 192.168.40.253 (D) ; Res2, Res3 et 192.168.20.0/24 via 192.168.10.254 (A) ; défaut via A.
- **C** : Res1, Res4 et 192.168.40.0/24 via 192.168.30.253 (D) ; Res2 et 192.168.10.0/24 via 192.168.20.254 (A) ; défaut via 193.50.185.254 (FAI).
- **D** : Res2 `.64/26` via 192.168.40.254 (B) ; Res4 et 192.168.10.0/24 via B ; Res3 et 192.168.20.0/24 via 192.168.30.254 (C) ; défaut via C.

Le FAI doit connaître 115.217.63.0/24 via 193.50.185.25.
