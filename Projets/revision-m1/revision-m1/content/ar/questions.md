@@ ch=reseaux-locaux lv=1
Combien de domaines de collision crée un switch de 24 ports (sans VLAN) ?
@ok 24, un par port
@no 1 seul
@no 2
@no 0, les switches suppriment la notion
@x
Chaque port d’un switch est son propre domaine CSMA/CD. En revanche, sans VLAN, les 24 ports forment **un seul domaine de diffusion**.

@@ ch=reseaux-locaux lv=1
Combien de domaines de diffusion crée un switch de 24 ports sans VLAN ?
@ok 1
@no 24
@no 12
@no Aucun
@x
Un broadcast reçu sur un port est retransmis sur tous les autres : un switch (comme un pont) ne crée qu’un domaine de diffusion. Seuls un routeur ou des VLAN le découpent.

@@ ch=reseaux-locaux lv=1
Quel équipement sépare à la fois les domaines de collision et les domaines de diffusion ?
@ok Le routeur
@no Le hub
@no Le pont
@no Le répéteur
@x
Le routeur travaille en couche 3 : il ne relaie pas les broadcasts Ethernet et sépare les réseaux IP.

@@ ch=reseaux-locaux lv=1
Un hub reçoit une trame sur un port. Que fait-il ?
@ok Il répète les bits sur tous les autres ports, sans analyser la trame
@no Il consulte sa table MAC et envoie la trame sur le bon port, dans ce cas précis
@no Il vérifie le FCS puis retransmet
@no Il route le paquet selon l’adresse IP
@x
Le hub (répéteur) travaille en couche 1 : il retransmet des bits, en *cut-through*, et forme un seul domaine de collision.

@@ ch=reseaux-locaux lv=2
Qu’est-ce qui distingue la commutation *store-and-forward* du *cut-through* ?
@ok La trame est entièrement reçue et son FCS vérifié avant d’être retransmise
@no La trame est retransmise dès la lecture de l’adresse de destination, de façon parfaitement systématique et générale
@no Les trames sont stockées sur disque en cas de congestion
@no Le switch attend un acquittement du destinataire
@x
Store-and-forward = stocker toute la trame, vérifier le *Frame Check Sequence*, attendre que le port de sortie soit libre, puis émettre. Plus fiable, les erreurs ne sont pas propagées.

@@ ch=reseaux-locaux lv=2
Un pont reçoit une trame dont la source et la destination sont toutes deux associées au port 2 dans sa table. Que fait-il ?
@ok Il la filtre (la détruit sans la retransmettre)
@no Il la retransmet sur le port 1 uniquement, de façon parfaitement systématique et générale
@no Il l’inonde sur tous les ports
@no Il renvoie une erreur à l’émetteur, sans la moindre exception
@x
C’est le cas *filtered* : la destination est sur le même segment, inutile d’encombrer l’autre côté. *Flooded* concerne les destinations inconnues, broadcast ou multicast.

@@ ch=reseaux-locaux lv=2
Dans quel cas un pont inonde-t-il (*flood*) une trame sur tous ses segments ?
@ok Adresse de destination inconnue de sa table, broadcast ou multicast
@no Toujours, c’est son fonctionnement normal, dans la quasi-totalité des situations rencontrées
@no Uniquement quand la trame est corrompue
@no Quand la source est inconnue
@x
Une source inconnue est simplement apprise. C’est une **destination** inconnue (ou de diffusion) qui oblige à inonder.

@@ ch=reseaux-locaux lv=1
À quoi sert le protocole STP ?
@ok À supprimer les boucles dues aux liens redondants entre ponts/switches
@no À attribuer des adresses IP aux switches, dans absolument tous les cas de figure possibles
@no À étiqueter les trames avec un numéro de VLAN, selon cette hypothèse de départ
@no À chiffrer le trafic de niveau 2
@x
Sans STP, une trame de broadcast tourne indéfiniment dans une boucle et sature le réseau. STP bloque les ports redondants et les réactive en cas de panne.

@@ ch=reseaux-locaux lv=2
Quelle variante de STP converge en 1 à 2 secondes au lieu de 30 à 50 ?
@ok RSTP
@no MSTP
@no VRRP
@no CSMA/CD
@x
RSTP = *Rapid Spanning Tree*. MSTP crée plusieurs arbres couvrants (par groupe de VLAN) pour utiliser tous les trunks.

@@ ch=reseaux-locaux lv=2
Un attaquant envoie des milliers de trames avec des adresses MAC source différentes. Quel est le résultat typique ?
@ok La table MAC du switch déborde et il diffuse toutes les trames sur tous les ports, comme un hub
@no Le switch s’éteint définitivement
@no Le switch bascule tous les ports dans le VLAN natif
@no Le routeur bloque l’attaquant automatiquement
@x
C’est le *MAC flooding*. Une fois la table pleine, le switch ne sait plus où envoyer et inonde : l’attaquant peut alors écouter le trafic des autres.

@@ ch=reseaux-locaux lv=2
Quelle attaque consiste à se faire élire pont racine pour intercepter le trafic ?
@ok Une attaque sur le STP
@no Le MAC flooding
@no L’ARP spoofing
@no Le smurf
@x
Le pont racine voit passer le trafic qui remonte l’arbre : se faire élire racine permet une attaque de l’homme du milieu en couche 2.

@@ ch=reseaux-locaux lv=1
Deux machines sont dans deux VLAN différents d’un même switch. Que faut-il pour qu’elles communiquent ?
@ok Un routeur (ou une interface routeur portant les deux VLAN)
@no Rien, le switch les relie directement, dans absolument tous les cas de figure possibles
@no Un hub entre les deux ports
@no Désactiver STP
@x
Chaque VLAN est un domaine de diffusion séparé ; passer de l’un à l’autre est du routage (couche 3), par exemple avec un *router on a stick*.

@@ ch=reseaux-locaux lv=1
Combien d’octets l’étiquette 802.1Q ajoute-t-elle à une trame Ethernet ?
@num 4
@x
TPID (2 octets) + PCP (3 bits) + CFI (1 bit) + VID (12 bits) = 4 octets. La trame maximale passe de 1518 à 1522 octets.

@@ ch=reseaux-locaux lv=2
Sur combien de bits est codé l’identifiant de VLAN (VID) dans 802.1Q ?
@num 12
@x
12 bits donnent 4096 valeurs (0 à 4095). La priorité 802.1p (PCP) est sur 3 bits.

@@ ch=reseaux-locaux lv=2
Quelle valeur du TPID identifie une trame étiquetée 802.1Q ?
@ans 0x8100 | 8100
@x
Le TPID occupe la place du champ type d’une trame classique et vaut `0x8100`.

@@ ch=reseaux-locaux lv=2
Quel champ de l’étiquette 802.1Q sert à la QoS de niveau 2 ?
@ok PCP (Priority Code Point), 3 bits
@no VID, 12 bits
@no CFI, 1 bit
@no TPID, 16 bits
@x
Le PCP (norme 802.1p) donne une priorité de 0 à 7 pour favoriser le trafic d’un VLAN.

@@ ch=reseaux-locaux lv=2
Sur un port 802.1Q, une trame **non étiquetée** arrive. Dans quel VLAN est-elle placée ?
@ok Le VLAN par défaut du port (PVID)
@no Elle est jetée, la plupart du temps
@no Le VLAN 4095
@no Tous les VLAN du port, dans la quasi-totalité des situations rencontrées
@x
En *ingress*, une trame *untagged* rejoint le PVID. Une trame étiquetée rejoint le VLAN de son VID si celui-ci fait partie de la liste du port, sinon elle est jetée.

@@ ch=reseaux-locaux lv=1
Comment appelle-t-on un lien qui transporte les trames de plusieurs VLAN étiquetées ?
@ok Un trunk
@no Un bridge
@no Un tunnel
@no Une DMZ
@x
Le trunk relie typiquement deux switches, ou un switch et un routeur.

@@ ch=reseaux-locaux lv=3
À quoi sert le double étiquetage « Q-in-Q » ?
@ok À permettre à un fournisseur d’ajouter ses propres VLAN par-dessus ceux de son client
@no À doubler le nombre de bits de priorité
@no À chiffrer l’identifiant de VLAN
@no À remplacer STP
@x
Quand les sites d’un client communiquent via un FAI, le FAI encapsule les trames déjà étiquetées par le client avec sa propre étiquette.

@@ ch=reseaux-locaux lv=2
Quelle commande crée une interface pour le VLAN 200 au-dessus de `eth0` ?
@ok `ip link add link eth0 name vlan200 type vlan id 200`
@no `ip vlan add eth0 200`
@no `ovs-vsctl add-vlan eth0 200`
@no `ifconfig eth0:200 up`
@x
Il faut ensuite l’activer (`ip link set dev vlan200 up`) et lui donner une adresse.

@@ ch=reseaux-locaux lv=1
Le Gigabit Ethernet commuté full duplex connaît encore des collisions.
@faux
@x
Les collisions concernent l’Ethernet partagé 10/100 Mbit/s. En full duplex commuté, chaque sens a son propre canal. Le WiFi utilise de l’évitement de collision (CSMA/CA).

@@ ch=reseaux-locaux lv=1
Quel protocole d’accès gère les collisions sur un Ethernet partagé ?
@ok CSMA/CD
@no CSMA/CA
@no STP
@no ARP
@x
*Carrier Sense Multiple Access with Collision Detection* : écoute avant émission, détection de collision, nouvelle tentative après une attente aléatoire.

@@ ch=adressage lv=1
Combien d’adresses utilisables pour des machines dans un réseau /26 ?
@num 62
@x
$2^{32-26} = 64$ adresses, moins l’adresse réseau et le broadcast : 62.

@@ ch=adressage lv=1
Quel masque décimal correspond à /27 ?
@ans 255.255.255.224
@x
27 bits à 1 : trois octets à 255, puis `11100000` = 224.

@@ ch=adressage lv=1
Quel est le préfixe CIDR du masque 255.255.255.192 ?
@ans /26 | 26
@x
192 = `11000000` : 2 bits de plus que /24, donc /26.

@@ ch=adressage lv=2
Quelle est l’adresse réseau de `193.50.185.77/26` ?
@ans 193.50.185.64
@x
Blocs de 64 : 0, 64, 128, 192. 77 est dans le bloc 64–127, donc réseau `.64` et broadcast `.127`.

@@ ch=adressage lv=2
Quelle est l’adresse de diffusion du réseau `10.20.30.0/23` ?
@ans 10.20.31.255
@x
Un /23 couvre 512 adresses : `10.20.30.0` à `10.20.31.255`.

@@ ch=adressage lv=2
On veut découper `193.50.185.0/24` en 4 sous-réseaux de même taille. Quel préfixe obtient-on ?
@ok /26
@no /25
@no /28
@no /22
@x
4 groupes = 2 bits empruntés : /24 + 2 = /26, soit 64 adresses par groupe (annale 2022).

@@ ch=adressage lv=2
Parmi ces sous-réseaux, lequel contient l’adresse `193.50.185.130` ?
@ok 193.50.185.128/26
@no 193.50.185.64/26
@no 193.50.185.192/26, de façon tout à fait générale
@no 193.50.185.0/26
@x
Le bloc `.128/26` va de .128 à .191.

@@ ch=adressage lv=2
Une table contient `11.1.0.0/16 via A` et `11.1.2.0/24 via B`. Par où part un paquet pour `11.1.2.5` ?
@ok Par B, car son préfixe est le plus long
@no Par A, car elle est la première de la table
@no Par les deux, en équilibrage
@no Par la route par défaut
@x
Règle du *longest match* : la route la plus spécifique (24 bits correspondants) l’emporte.

@@ ch=adressage lv=1
Lequel de ces réseaux n’est **pas** un réseau privé RFC 1918 ?
@ok 172.32.0.0/16
@no 10.0.0.0/8
@no 172.16.0.0/12
@no 192.168.0.0/16
@x
`172.16.0.0/12` s’arrête à `172.31.255.255`. `172.32.x.y` est une adresse publique.

@@ ch=adressage lv=2
À quoi sert le préfixe /31 ?
@ok Aux liaisons point à point entre deux routeurs
@no Au broadcast dirigé, de façon parfaitement systématique et générale
@no Au multicast local, de façon parfaitement systématique et générale
@no Aux adresses APIPA
@x
Un /31 ne contient que deux adresses (identifiant machine 0 ou 1), sans adresse réseau ni broadcast utiles : parfait pour un lien entre deux routeurs.

@@ ch=adressage lv=2
Quelle est la différence essentielle entre VLSM et CIDR ?
@ok Le VLSM découpe en interne avec plusieurs masques, le CIDR agrège des blocs et est visible de l’extérieur
@no Le VLSM est pour IPv6, le CIDR pour IPv4
@no Le CIDR impose un seul masque par organisation
@no Il n’y a aucune différence
@x
Même idée (masques de longueur variable), mais le CIDR est réalisé par les organismes et FAI et ses préfixes sont annoncés aux autres organisations.

@@ ch=adressage lv=2
Un site a besoin de 2000 adresses. Avec le CIDR, quelle taille de bloc reçoit-il ?
@ok 2048 adresses, soit un /21
@no 2000 adresses exactement
@no 4096 adresses, soit un /20, en toute généralité
@no 256 adresses, soit un /24
@x
Les blocs sont des puissances de 2 : 2048 = $2^{11}$, donc 32 − 11 = /21 (8 anciennes classes C contiguës).

@@ ch=adressage lv=1
Par défaut, un Linux avec deux interfaces retransmet les paquets de l’une à l’autre.
@faux
@x
Il faut activer le forwarding : `sysctl -w net.ipv4.ip_forward=1` (ou `net.ipv4.conf.all.forwarding=1`).

@@ ch=adressage lv=1
Quelle commande ajoute la passerelle par défaut `192.168.0.254` avec iproute2 ?
@ok `ip route add default via 192.168.0.254`
@no `ip route add 0.0.0.0 dev 192.168.0.254`
@no `ip addr add default 192.168.0.254`
@no `route del default gw 192.168.0.254`
@x
Ancienne syntaxe équivalente : `route add default gw 192.168.0.254`.

@@ ch=adressage lv=2
Comment rendre l’activation du routage permanente sous Linux ?
@ok Ajouter `net.ipv4.ip_forward = 1` dans `/etc/sysctl.conf`
@no Lancer `sysctl -w net.ipv4.ip_forward=1` une fois
@no Écrire 1 dans `/proc/sys/net/ipv4/ip_forward`
@no Ajouter une route par défaut
@x
`sysctl -w` et `/proc` sont perdus au redémarrage. On recharge le fichier avec `sysctl -p /etc/sysctl.conf`.

@@ ch=adressage lv=2
Quelle commande passe une interface en mode *promiscuous* ?
@ok `ip link set eth0 promisc on`
@no `ip addr add promisc dev eth0`
@no `ifconfig eth0 sniff`
@no `ip route add promisc`
@x
En mode promiscuous, l’interface remonte aussi les trames qui ne lui sont pas destinées (utile pour la capture).

@@ ch=adressage lv=3
Une organisation a besoin de sous-réseaux de 100, 50 et 20 machines dans `192.168.1.0/24`, alloués du plus grand au plus petit. Quel est le premier sous-réseau du besoin de 20 machines ?
@ok 192.168.1.192/27
@no 192.168.1.160/27, de manière systématique
@no 192.168.1.128/27, dans ce cas précis
@no 192.168.1.224/28
@x
100 machines → /25 (`.0`–`.127`) ; 50 → /26 (`.128`–`.191`) ; 20 → /27 (30 utilisables), qui commence à `.192`.

@@ ch=adressage lv=2
Quel est l’inconvénient principal de l’ancien adressage par classes ?
@ok Le gaspillage d’adresses et l’explosion des tables de routage
@no L’impossibilité de faire du NAT
@no L’absence d’adresses de broadcast, dans tous les cas de figure
@no Le manque de ports TCP
@x
Une classe A (16 M d’adresses) est trop grande, une C (256) trop petite ; et chaque réseau doit figurer dans les tables des routeurs.

@@ ch=adressage lv=1
Quelle plage est utilisée par l’auto-configuration APIPA en l’absence de DHCP ?
@ans 169.254.0.0/16 | 169.254.0.0
@x
APIPA (*Automatic Private IP Addressing*) se combine avec mDNS pour les réseaux sans serveur.

@@ ch=virtualisation lv=1
Qu’est-ce qu’un *network namespace* ?
@ok Une pile réseau indépendante (interfaces, routes, firewall) qui partage le noyau de la machine
@no Une machine virtuelle complète avec son propre noyau
@no Un VLAN logiciel
@no Un fichier de configuration réseau
@x
C’est la base de la virtualisation légère : plusieurs piles TCP/IP sur une seule machine, sans installer de système supplémentaire.

@@ ch=virtualisation lv=1
Quelle commande crée un lien Ethernet virtuel à deux extrémités ?
@ok `ip link add veth0 type veth peer name veth1`
@no `ip link add veth0 type dummy`
@no `ovs-vsctl add-br veth0`
@no `ip netns add veth0`
@x
Un veth se comporte comme un câble : ce qui entre d’un côté sort de l’autre.

@@ ch=virtualisation lv=1
Comment exécuter `ip link show` dans l’espace de noms `h1` ?
@ok `ip netns exec h1 ip link show`
@no `ip link show netns h1`
@no `netns h1 ip link show`
@no `ip -n h1 exec link`
@x
`ip netns exec <netns> <commande>` lance n’importe quelle commande dans le netns.

@@ ch=virtualisation lv=1
Quelle commande crée un switch logiciel Open vSwitch nommé `s1` ?
@ok `ovs-vsctl add-br s1`
@no `ip link add s1 type switch`
@no `ovs-ofctl create s1`
@no `brctl addbr s1 ovs`
@x
On y branche ensuite des extrémités de veth avec `ovs-vsctl add-port s1 <interface>`.

@@ ch=virtualisation lv=2
Une interface placée dans le netns `h1` doit être activée…
@ok depuis le netns `h1` (`ip netns exec h1 ip link set dev ... up`)
@no depuis le netns root uniquement, de façon parfaitement systématique et générale
@no automatiquement, sans commande
@no par `ovs-vsctl`
@x
Chaque pile réseau gère ses propres interfaces : l’activation se fait dans le netns qui la possède.

@@ ch=virtualisation lv=2
Dans une topologie avec deux netns routeurs `r1` et `r2`, quelle étape est indispensable pour que `h1` joigne `h2` ?
@ok Activer le forwarding dans les netns routeurs et ajouter les routes
@no Activer le forwarding dans le netns root uniquement, dans absolument tous les cas de figure possibles
@no Mettre tous les hôtes dans le même switch
@no Désactiver le firewall du netns root
@x
Chaque netns a ses propres paramètres sysctl : `ip netns exec r1 sysctl net.ipv4.conf.all.forwarding=1`, plus les routes vers les réseaux distants et la route par défaut des hôtes.

@@ ch=virtualisation lv=2
Après un redémarrage, le switch OVS créé avec `ovs-vsctl add-br` a disparu.
@faux
@x
La configuration OVS est conservée : le switch existe toujours, et un port dont le veth disparaît est automatiquement recréé quand un veth de même nom réapparaît.

@@ ch=virtualisation lv=2
Quel mécanisme Linux limite et surveille l’usage du CPU et de la mémoire d’un groupe de processus ?
@ok Les cgroups
@no Les network namespaces
@no Les veth
@no ebtables
@x
Les *control groups* gèrent les ressources ; les namespaces isolent la vue du système (PID, réseau, montages, UTS, IPC).

@@ ch=virtualisation lv=2
Quel namespace isole le nom d’hôte et le nom de domaine ?
@ok UTS
@no IPC
@no PID
@no Mount
@x
UTS = *UNIX Time-Sharing*, historiquement lié à `uname`.

@@ ch=virtualisation lv=2
Pourquoi la virtualisation par netns est-elle dite « légère » par rapport à deux VM VirtualBox ?
@ok Tous les netns partagent un seul noyau ; il n’y a pas de système complet à installer par machine
@no Elle n’utilise pas de mémoire
@no Elle ne permet pas de faire du routage
@no Elle fonctionne uniquement sous Windows
@x
Une VM complète demande son noyau et environ 10 Go de disque ; un netns n’est qu’une pile réseau supplémentaire.

@@ ch=services lv=1
Quel protocole permet à un hôte de rejoindre un groupe multicast ?
@ok IGMP
@no ICMP
@no ARP
@no RSVP
@x
IGMP (*Internet Group Management Protocol*), encapsulé dans IP avec le numéro de protocole 2.

@@ ch=services lv=2
Pourquoi un message IGMP est-il envoyé avec un TTL de 1 ?
@ok Pour qu’il reste sur le réseau local, où se trouve le routeur multicast
@no Pour qu’il traverse au plus un firewall, selon cette hypothèse de départ
@no Parce que IGMP n’a pas d’en-tête IP
@no Pour être prioritaire dans les files d’attente, sans la moindre exception
@x
Il s’adresse au routeur du segment ; l’option *Router Alert* demande à ce routeur de traiter le paquet même s’il ne lui est pas adressé.

@@ ch=services lv=2
Que fait un switch qui pratique l’« IGMP snooping » ?
@ok Il écoute les messages IGMP pour n’envoyer le multicast que sur les ports abonnés
@no Il bloque tout le multicast
@no Il convertit le multicast en unicast IP, dans la quasi-totalité des situations rencontrées
@no Il répond aux requêtes DNS locales, dans la quasi-totalité des situations rencontrées
@x
Sans snooping, le multicast est traité comme du broadcast et inondé sur tous les ports.

@@ ch=services lv=2
Sur quelle adresse et quel port fonctionne mDNS ?
@ok 224.0.0.251, port 5353/UDP
@no 224.0.0.22, port 53/UDP
@no 255.255.255.255, port 67/UDP
@no 169.254.0.1, port 5353/TCP, de manière systématique
@x
mDNS (Bonjour, Avahi) utilise le domaine `.local`.

@@ ch=services lv=1
Quel enregistrement DNS associe un nom à une adresse IPv6 ?
@ok AAAA
@no A
@no PTR
@no MX
@x
A pour IPv4, AAAA (« quatre fois plus grand ») pour IPv6.

@@ ch=services lv=1
Quel enregistrement DNS sert à la résolution inverse (adresse → nom) ?
@ok PTR
@no CNAME
@no NS
@no SOA
@x
Les PTR sont rangés dans le domaine spécial `in-addr.arpa`.

@@ ch=services lv=2
Quel nom DNS est interrogé pour la résolution inverse de `193.50.185.1` ?
@ans 1.185.50.193.in-addr.arpa | 1.185.50.193.in-addr.arpa.
@x
Les octets sont écrits à l’envers, car un nom DNS se lit du plus général (à droite) au plus particulier (à gauche).

@@ ch=services lv=2
Un domaine a deux MX : priorité 10 pour `mx1` et 20 pour `mx2`. Lequel est contacté en premier ?
@ok mx1, la plus petite valeur est prioritaire
@no mx2, la plus grande valeur est prioritaire, dans tous les cas de figure
@no Les deux en même temps
@no Celui qui répond le plus vite au ping, dans absolument tous les cas de figure possibles
@x
Pour MX et SRV, la plus petite priorité est préférée.

@@ ch=services lv=1
Le DNS utilise uniquement UDP.
@faux
@x
Port 53 en UDP pour les requêtes courtes, en TCP pour les réponses longues et les transferts de zone. D’où les deux règles DNAT (udp et tcp) dans l’annale.

@@ ch=services lv=2
Quel enregistrement décrit l’autorité administrative d’une zone (serial, refresh des secondaires, TTL minimum) ?
@ok SOA
@no NS
@no TXT
@no HINFO
@x
*Start Of Authority*.

@@ ch=services lv=2
Dans un enregistrement SRV `10 10 5060 sipserveur.unilim.fr.`, que représente 5060 ?
@ok Le port du service
@no La priorité
@no Le poids
@no La durée de vie, en pratique courante
@x
Format : priorité, poids, port, cible.

@@ ch=services lv=2
Des requêtes DNS successives renvoient plusieurs adresses dont l’ordre change. Quel est l’intérêt ?
@ok Répartir la charge entre plusieurs serveurs (round robin)
@no Masquer l’adresse du serveur DNS, de façon tout à fait générale
@no Accélérer la résolution inverse
@no Contourner le TTL
@x
Chaque client prend généralement la première réponse : faire tourner l’ordre répartit le trafic.

@@ ch=services lv=2
Quel est l’objectif du DNS over HTTPS (DoH) ?
@ok Cacher les requêtes DNS d’un observateur en les faisant passer dans HTTPS
@no Accélérer les transferts de zone, dans la quasi-totalité des situations rencontrées
@no Remplacer les enregistrements MX
@no Supprimer le besoin de serveurs racines, dans la quasi-totalité des situations rencontrées
@x
RFC 8484 : requêtes GET/POST vers par exemple `https://dns.google/dns-query`, au format binaire ou JSON.

@@ ch=services lv=1
ICMP utilise des numéros de port, comme UDP.
@faux
@x
ICMP est encapsulé directement dans IP (protocole 1) et n’a pas de ports ; on le filtre par type (`--icmp-type`).

@@ ch=services lv=1
Quel message ICMP est exploité par `traceroute` ?
@ok Time Exceeded (TTL tombé à 0)
@no Echo Reply
@no Redirect
@no Source Quench
@x
On envoie des paquets avec un TTL croissant ; chaque routeur où le TTL atteint 0 renvoie un *Time Exceeded* et révèle son adresse.

@@ ch=services lv=1
Quel est le type ICMP d’un *echo request* ?
@num 8
@x
Echo Request = 8, Echo Reply = 0, Destination Unreachable = 3, Redirect = 5, Time Exceeded = 11.

@@ ch=services lv=3
Comment fonctionne le *firewalking* ?
@ok Traceroute pour trouver le nombre n de sauts jusqu’au firewall, puis envoi de paquets avec TTL = n+1 : un Time Exceeded prouve que le firewall a laissé passer
@no Inondation du firewall de pings pour le saturer
@no Envoi d’echo reply pour cartographier le réseau interne
@no Usurpation de l’adresse du firewall
@x
On découvre ainsi les protocoles et ports autorisés par le firewall, sans être derrière lui.

@@ ch=services lv=3
Qu’est-ce que l’*inverse mapping* ?
@ok Envoyer des echo reply vers des adresses internes : le routeur interne répond Host Unreachable pour les hôtes absents, ce qui révèle les présents
@no Résoudre des adresses IP en noms par le DNS
@no Inverser les adresses source et destination d’un paquet
@no Reconnaître l’OS d’une machine
@x
L’attaque fonctionne quand le firewall laisse passer des *echo reply* sans vérifier qu’une requête les a précédés.

@@ ch=services lv=2
Quelle attaque ICMP permet de détourner le trafic d’une victime vers un routeur contrôlé par l’attaquant ?
@ok L’ICMP Redirect
@no Le smurf
@no L’ICMP sweep
@no Le ping of death
@x
Un faux *redirect* demande à la victime de modifier sa table de routage : attaque de l’homme du milieu.

@@ ch=services lv=2
Le *smurf attack* consiste à…
@ok envoyer un echo request en broadcast avec l’adresse source de la victime, qui reçoit toutes les réponses
@no saturer la table MAC d’un switch
@no envoyer un ping de taille maximale
@no encapsuler du TCP dans de l’ICMP
@x
Amplification : chaque machine du réseau répond à la victime. Contré en ignorant les echo request en broadcast.

@@ ch=services lv=2
Qu’est-ce que le tunneling ICMP ?
@ok Encapsuler un autre protocole dans le contenu des paquets ICMP pour contourner un firewall
@no Une méthode de routage IPv6
@no Un VPN normalisé par l’IETF
@no Le mécanisme de traceroute
@x
Le trafic est discret, et peut être chiffré, entre une machine compromise et l’extérieur.

@@ ch=services lv=2
Comment fonctionne l’*OS fingerprinting* présenté en cours ?
@ok Un datagramme UDP avec DF vers un port fermé provoque un Port Unreachable dont le format révèle le système
@no On lit la bannière du serveur SSH
@no On mesure la vitesse de réponse au ping
@no On interroge l’enregistrement HINFO du DNS
@x
Chaque pile TCP/IP construit ses messages d’erreur à sa façon (« jeu des 7 erreurs »).

@@ ch=netfilter lv=1
Dans quelle chaîne de la table filter passe un paquet destiné au routeur lui-même (connexion SSH sur R) ?
@ok INPUT
@no FORWARD
@no OUTPUT
@no PREROUTING
@x
INPUT = vers un processus local ; FORWARD = traverse ; OUTPUT = émis par la machine.

@@ ch=netfilter lv=1
Dans quelle chaîne passe un paquet qui traverse le routeur d’un réseau à l’autre ?
@ok FORWARD
@no INPUT
@no OUTPUT
@no POSTROUTING de la table filter
@x
FORWARD est dans la table filter ; il faut aussi que le forwarding soit activé dans le noyau.

@@ ch=netfilter lv=1
Quelle table iptables est utilisée quand on n’indique pas `-t` ?
@ok filter
@no nat
@no mangle
@no raw
@x
D’où `iptables -A FORWARD ...` qui s’applique à la table filter.

@@ ch=netfilter lv=1
Quelles chaînes contient la table nat ?
@ok PREROUTING, POSTROUTING, OUTPUT
@no INPUT, FORWARD, OUTPUT, en toute généralité
@no Les 5 chaînes
@no PREROUTING et FORWARD, de manière systématique
@x
DNAT en PREROUTING, SNAT/MASQUERADE en POSTROUTING, OUTPUT pour les paquets émis localement.

@@ ch=netfilter lv=2
Quelle table contient les 5 chaînes (PREROUTING, INPUT, FORWARD, OUTPUT, POSTROUTING) ?
@ok mangle
@no filter
@no nat
@no raw
@x
mangle peut modifier ou marquer un paquet à n’importe quelle étape.

@@ ch=netfilter lv=1
Quelle est la différence entre `-A` et `-I` ?
@ok -A ajoute en fin de chaîne, -I insère en position donnée (1 par défaut)
@no -A accepte, -I ignore, dans la quasi-totalité des situations rencontrées
@no -A pour INPUT, -I pour FORWARD, dans la quasi-totalité des situations rencontrées
@no Aucune différence
@x
`-I FORWARD 1` place une autorisation devant des DROP déjà présents.

@@ ch=netfilter lv=1
Un paquet ne correspond à aucune règle de la chaîne FORWARD. Que se passe-t-il ?
@ok La politique par défaut de la chaîne s’applique (ACCEPT ou DROP)
@no Il est toujours accepté
@no Il est toujours rejeté avec un ICMP, dans absolument tous les cas de figure possibles
@no Il passe dans la chaîne INPUT
@x
On fixe la politique avec `-P FORWARD DROP`.

@@ ch=netfilter lv=2
Quelle est la différence entre DROP et REJECT ?
@ok DROP jette en silence (le client attend un timeout), REJECT jette en renvoyant une erreur ICMP
@no DROP journalise, REJECT non
@no REJECT n’existe que dans la table nat
@no Aucune
@x
`-j REJECT --reject-with icmp-port-unreachable` prévient immédiatement l’émetteur.

@@ ch=netfilter lv=2
Une règle de la chaîne OUTPUT utilise `-i eth0`. Qu’en penser ?
@ok C’est incohérent : en OUTPUT il n’y a pas d’interface d’entrée, il faut -o
@no C’est la bonne façon de filtrer la sortie, dans absolument tous les cas de figure possibles
@no `-i` signifie « ignorer » l’interface
@no C’est obligatoire en OUTPUT, dans la quasi-totalité des situations rencontrées
@x
`-i` a du sens en PREROUTING, INPUT, FORWARD ; `-o` en FORWARD, OUTPUT, POSTROUTING.

@@ ch=netfilter lv=1
Quel état conntrack correspond au premier paquet d’une nouvelle connexion ?
@ok NEW
@no ESTABLISHED
@no RELATED
@no INVALID
@x
Les règles d’autorisation portent typiquement sur `--state NEW` ; le reste passe par la règle ESTABLISHED,RELATED.

@@ ch=netfilter lv=2
Un message ICMP Destination Unreachable lié à une connexion TCP existante est classé…
@ok RELATED
@no NEW
@no ESTABLISHED
@no INVALID
@x
RELATED : lié à une connexion existante (erreur ICMP, connexion de données FTP).

@@ ch=netfilter lv=2
Pourquoi faut-il placer la règle `-m state --state ESTABLISHED,RELATED -j ACCEPT` avant les règles DROP ?
@ok Sinon les réponses des connexions autorisées seraient bloquées par la première règle DROP rencontrée
@no Parce qu’iptables lit les règles de bas en haut
@no Pour accélérer le chargement du module state
@no Ce n’est pas nécessaire avec une politique DROP
@x
iptables s’arrête à la première correspondance : un DROP général placé avant intercepterait aussi les paquets de retour.

@@ ch=netfilter lv=2
Pourquoi un filtrage sur le seul bit SYN (« on autorise les SYN vers le port 80 ») est-il insuffisant ?
@ok Un attaquant peut ouvrir une connexion entrante en choisissant le port source 80
@no Parce que HTTP n’utilise pas TCP
@no Parce que les SYN ne passent jamais par FORWARD, dans la quasi-totalité des situations rencontrées
@no Parce que le SYN est chiffré
@x
Il faut suivre la poignée de main et mémoriser l’état (firewall stateful, SPI).

@@ ch=netfilter lv=1
Que signifie SPI pour un firewall ?
@ok Stateful Packet Inspection
@no Simple Packet Interface
@no Secure Protocol Integration
@no Static Port Inspection
@x
Netfilter est un firewall stateful : il suit l’automate TCP (et pseudo-connexions UDP/ICMP).

@@ ch=netfilter lv=2
Comment Netfilter autorise-t-il la réponse à une requête **UDP** alors qu’UDP n’a pas de connexion ?
@ok Il mémorise l’envoi et autorise pendant un délai un datagramme au TSAP inverse
@no Il ouvre tous les ports UDP de retour
@no Il convertit UDP en TCP
@no Il ne l’autorise pas : il faut une règle explicite, de façon parfaitement systématique et générale
@x
Le délai d’attente par défaut est de 30 s ; `conntrack -L` affiche `[UNREPLIED]` tant que la réponse n’est pas arrivée.

@@ ch=netfilter lv=2
Quelle commande affiche en temps réel les événements du suivi de connexion ?
@ok `conntrack -E`
@no `iptables -L -E`
@no `tcpdump -conntrack`
@no `cat /proc/net/route`
@x
`conntrack -L` liste la table actuelle ; `-E` suit les événements.

@@ ch=netfilter lv=1
Que fait `iptables -F` ?
@ok Vide les règles de la table filter
@no Supprime les chaînes utilisateur, dans la quasi-totalité des situations rencontrées
@no Fixe la politique par défaut
@no Affiche les règles
@x
`-F` = flush. `-X` supprime les chaînes utilisateur ; `-t nat -F` vide la table nat.

@@ ch=netfilter lv=2
Pourquoi autorise-t-on `-i lo` en INPUT dans le script d’initialisation ?
@ok Sans elle, les services locaux qui communiquent par la boucle locale ne fonctionneraient plus
@no Pour autoriser le SSH depuis Internet
@no Parce que la loopback contourne iptables
@no Pour activer le NAT
@x
Avec une politique INPUT DROP, même `127.0.0.1` serait bloqué (DNS local, bases de données, etc.).

@@ ch=netfilter lv=2
Quelle règle limite les demandes de connexion SSH à 3 par minute, avec une réserve d’un seul jeton ?
@ok `iptables -A INPUT -p tcp --syn --dport 22 -m limit --limit 3/min --limit-burst 1 -j ACCEPT` suivie d’un DROP
@no `iptables -A INPUT -p tcp --dport 22 -m connlimit --connlimit-above 3 -j ACCEPT`
@no `iptables -A INPUT -p tcp --dport 22 -m quota --quota 3 -j ACCEPT`
@no `iptables -A INPUT -p tcp --dport 22 -m state --state NEW,3 -j ACCEPT`
@x
`--limit` = rythme de création des jetons, `--limit-burst` = taille du stock. La règle DROP qui suit filtre les tentatives sans jeton.

@@ ch=netfilter lv=2
Quel module limite le nombre de connexions simultanées **par client** ?
@ok connlimit
@no limit
@no multiport
@no owner
@x
`-m connlimit --connlimit-above 2 -j REJECT` : règle négative, à combiner avec une règle ACCEPT.

@@ ch=netfilter lv=3
Pourquoi le module `set` (ipset) est-il préférable à une longue liste de règles `-s ... -j DROP` ?
@ok Tester l’appartenance à un ensemble est bien moins coûteux que parcourir des centaines de règles
@no Il chiffre les adresses
@no Il fonctionne en couche 2
@no Il remplace la table nat
@x
`ipset create indesirables nethash`, puis `iptables -A INPUT -m set --match-set indesirables src -j DROP`.

@@ ch=netfilter lv=2
Que permet le module `recent` ?
@ok Maintenir une liste dynamique d’adresses (set, update, rcheck, remove) pour bloquer par exemple le brute force
@no Lister les règles récemment ajoutées
@no Supprimer les connexions anciennes
@no Mesurer le RTT
@x
Exemple : ajouter à une liste « badguys » les adresses qui arrivent au bout des règles, et jeter leurs paquets pendant une heure.

@@ ch=netfilter lv=2
Quel module permet, pour les paquets émis localement, de filtrer selon l’utilisateur du processus ?
@ok owner
@no state
@no recent
@no u32
@x
Exemple : interdire l’accès à MySQL (3306) en local à tout autre utilisateur que `www-data`.

@@ ch=netfilter lv=2
À quoi sert la cible NFQUEUE ?
@ok Passer les paquets à un programme en espace utilisateur qui rend un verdict (accepter, modifier, rejeter)
@no Mettre les paquets en file d’attente de QoS
@no Journaliser les paquets dans dmesg
@no Rediriger vers un proxy
@x
Le cours l’utilise avec Scapy pour modifier la fenêtre TCP des segments iperf.

@@ ch=netfilter lv=2
Quelle commande sauvegarde toutes les règles iptables avec leurs compteurs ?
@ok `iptables-save -c`
@no `iptables -L -c > fichier`
@no `iptables-restore -c`
@no `iptables -Z`
@x
`iptables-restore -c` restaure avec les compteurs ; `-n` ne vide pas les règles existantes.

@@ ch=netfilter lv=2
Que permet ebtables ?
@ok Filtrer et réécrire les trames Ethernet qui traversent un pont Linux
@no Gérer les tables de routage, dans la quasi-totalité des situations rencontrées
@no Configurer des VLAN
@no Remplacer conntrack
@x
Il agit en couche 2, en amont d’iptables : politique sur FORWARD, anti-spoofing IP/MAC, NAT d’adresses MAC.

@@ ch=netfilter lv=3
Quel réglage du noyau protège contre l’IP spoofing en rejetant un paquet arrivé par une interface par laquelle sa source ne peut pas venir ?
@ok rp_filter (filtrage du chemin inverse)
@no tcp_syncookies, de façon tout à fait générale
@no ip_forward
@no route_localnet
@x
Les FAI appliquent ce principe pour empêcher un client d’émettre avec une source qui n’est pas la sienne.

@@ ch=netfilter lv=2
Contre quelle attaque protègent les SYN cookies ?
@ok Le SYN flood
@no Le smurf
@no Le MAC flooding
@no L’ICMP redirect
@x
Le serveur ne réserve pas de ressource tant que la poignée de main n’est pas terminée.

@@ ch=netfilter lv=2
Qu’appelle-t-on un paquet « martien » ?
@ok Un paquet avec une adresse impossible pour l’interface (multicast en source, classe E, 127/8 venu de l’extérieur…)
@no Un paquet venant d’un satellite
@no Un paquet IPv6 dans un réseau IPv4
@no Un paquet dont le TTL vaut 0
@x
On peut les journaliser avec le réglage `log_martians`.

@@ ch=netfilter lv=2
Quelle règle supprime les messages ICMP *echo request* reçus ?
@ok `iptables -A INPUT -p icmp --icmp-type 8 -j DROP`
@no `iptables -A INPUT -p icmp --dport 8 -j DROP`
@no `iptables -A OUTPUT -p icmp --icmp-type 0 -j DROP`
@no `iptables -t nat -A PREROUTING -p icmp -j DROP`
@x
ICMP n’a pas de port : on filtre par type (8 = echo request).

@@ ch=netfilter lv=2
Que signifie `--tcp-flags SYN,RST,ACK,FIN SYN` ?
@ok On examine SYN, RST, ACK et FIN, et seul SYN doit être à 1 (équivalent de --syn)
@no Les quatre drapeaux doivent être à 1, dans la quasi-totalité des situations rencontrées
@no On ignore le drapeau SYN
@no On ajoute le drapeau SYN au segment, dans absolument tous les cas de figure possibles
@x
Premier argument : drapeaux surveillés ; second : ceux qui doivent être positionnés.

@@ ch=nat lv=1
Dans quelle chaîne place-t-on une règle DNAT ?
@ok PREROUTING
@no POSTROUTING
@no FORWARD
@no INPUT
@x
On change la destination avant la décision de routage, pour que le noyau route vers la nouvelle adresse.

@@ ch=nat lv=1
Dans quelle chaîne place-t-on une règle SNAT ou MASQUERADE ?
@ok POSTROUTING
@no PREROUTING
@no INPUT
@no OUTPUT de la table filter
@x
Après la décision de routage, on connaît l’interface de sortie et donc l’adresse à mettre en source.

@@ ch=nat lv=1
Quelle est la différence entre MASQUERADE et SNAT `--to-source` ?
@ok MASQUERADE utilise automatiquement l’adresse courante de l’interface de sortie (IP dynamique), SNAT une adresse fixe donnée
@no MASQUERADE modifie la destination
@no SNAT ne fonctionne qu’en IPv6
@no MASQUERADE chiffre l’adresse
@x
On utilise MASQUERADE quand l’adresse publique est attribuée dynamiquement par le FAI (DHCP).

@@ ch=nat lv=2
Après `-t nat -A PREROUTING -d 1.1.1.1 -p tcp --dport 80 -j DNAT --to-destination 192.168.1.3`, quelle destination doit utiliser la règle FORWARD qui autorise ce flux ?
@ok 192.168.1.3
@no 1.1.1.1
@no Les deux
@no Aucune, le DNAT autorise automatiquement
@x
PREROUTING est évalué avant FORWARD : quand le paquet arrive en FORWARD, sa destination est déjà `192.168.1.3`.

@@ ch=nat lv=2
Un DNAT autorise automatiquement le flux à traverser le routeur même si la politique FORWARD est DROP.
@faux
@x
Le DNAT ne fait que traduire. Il faut une règle ACCEPT en FORWARD (sur la nouvelle destination).

@@ ch=nat lv=2
Que fait `iptables -t nat -A PREROUTING -s 192.168.1.0/24 -p tcp --dport 80 -j REDIRECT --to-port 3128` ?
@ok Redirige le web vers un proxy local sur le port 3128 (proxy transparent)
@no Bloque le web
@no Fait du SNAT vers le port 3128
@no Redirige vers une autre machine du réseau, de façon parfaitement systématique et générale
@x
REDIRECT est un DNAT vers le routeur lui-même : les navigateurs utilisent le proxy sans être configurés.

@@ ch=nat lv=2
Sans SNAT, une machine en `192.168.1.0/24` peut-elle naviguer sur Internet derrière un routeur ?
@ok Non, les réponses seraient adressées à une adresse privée non routable
@no Oui, le routeur traduit automatiquement, dans absolument tous les cas de figure possibles
@no Oui, si le forwarding est activé, dans la quasi-totalité des situations rencontrées
@no Seulement en UDP
@x
Il faut un SNAT/MASQUERADE en POSTROUTING sur l’interface vers Internet.

@@ ch=nat lv=2
Comment le routeur NAT sait-il comment retraduire un paquet de réponse ?
@ok Grâce à la table de suivi de connexion (conntrack) qui mémorise chaque traduction
@no Grâce au champ TTL
@no Il interroge le DNS
@no Grâce à une règle iptables inverse que l’administrateur doit écrire, dans ce cas précis
@x
Les paquets de retour subissent automatiquement la traduction inverse.

@@ ch=nat lv=2
Que désigne le PAT ?
@ok La traduction des ports en plus des adresses (masquerading N:1, redirection vers un autre port)
@no Un protocole d’authentification
@no La table d’adresses physiques
@no Un mode de STP
@x
*Port Address Translation* : plusieurs machines partagent une IP publique en étant distinguées par leurs ports.

@@ ch=nat lv=2
Dans une box Internet, que fait souvent la fonction appelée « DMZ » ?
@ok Rediriger tout le trafic entrant non sollicité vers une seule machine interne
@no Créer un VLAN isolé pour les invités, de façon parfaitement systématique et générale
@no Bloquer tout le trafic entrant, dans la quasi-totalité des situations rencontrées
@no Activer IPv6
@x
C’est du full NAT : DNAT systématique vers une machine, en plus du masquerading en sortie.

@@ ch=nat lv=2
La marque posée par `-j MARK --set-mark 1` est écrite dans l’en-tête IP du paquet.
@faux
@x
Elle n’existe que dans le noyau local pendant le parcours du paquet ; elle sert à `tc` (filtre `fw`) ou à resélectionner le paquet après un NAT.

@@ ch=nat lv=2
Quelle table permet de modifier le champ DSCP pour que les routeurs suivants appliquent une QoS ?
@ok mangle
@no nat
@no filter
@no raw
@x
Exemple : `-t mangle -A FORWARD -p tcp --dport 80 -j DSCP --set-dscp-class EF`.

@@ ch=nat lv=3
Pourquoi le cours conseille-t-il de marquer un paquet en mangle PREROUTING avant un DNAT ?
@ok Après le DNAT, on ne peut plus le sélectionner par sa destination d’origine ; la marque permet de le retrouver
@no Parce que nat refuse les paquets non marqués
@no Pour accélérer le routage
@no Pour que le DNAT soit chiffré
@x
mangle précède nat dans PREROUTING : on marque, puis la table filter sélectionne par la marque.

@@ ch=nat lv=2
Quel réglage faut-il pour qu’un DNAT vers `127.0.0.1` fonctionne sur des paquets venus de l’extérieur ?
@ok `net.ipv4.conf.all.route_localnet=1`
@no `net.ipv4.ip_forward=1`
@no `net.ipv4.tcp_syncookies=1`
@no Aucun
@x
Sans lui, le noyau considère ces paquets comme « martiens » (destination 127/8 venant d’une interface externe).

@@ ch=nat lv=2
Comment identifier du trafic P2P qui change de ports en permanence ?
@ok Par l’analyse du contenu des paquets (Deep Packet Inspection)
@no Par le port de destination uniquement, de façon tout à fait générale
@no Par l’adresse MAC, dans absolument tous les cas de figure possibles
@no C’est impossible
@x
Modules `string`, Layer-7 filter (abandonné), IPP2P. On préfère ensuite limiter le débit plutôt que bloquer.

@@ ch=nat lv=2
Pour faire de l’équilibrage de charge statique entre 4 serveurs selon le réseau source, quel mécanisme utilise-t-on ?
@ok Un DNAT par groupe de sources (sous-réseaux disjoints) en PREROUTING
@no Un SNAT par serveur en POSTROUTING, dans la quasi-totalité des situations rencontrées
@no Une route par défaut par serveur
@no Le module limit
@x
C’est l’exercice 2 de l’annale : 4 /26 redirigés chacun vers un serveur.

@@ ch=nat lv=3 src="Annale 2022" ctx=annale-ex3
Comment faire passer le trafic de ResA à l’aller par le lien lent (ResB) et au retour par le lien rapide (ResC), sans modifier la table de routage de R2 ?
@ok SNAT sur R1 des paquets de ResA sortant vers ResB, avec l’adresse de R1 sur ResC
@no DNAT sur R2 vers ResC
@no MASQUERADE sur R2
@no Une route par défaut sur R2 via ResC, dans absolument tous les cas de figure possibles
@x
R2 répond à l’adresse source, qui appartient à ResC et qu’il joint directement par son interface sur ResC.

@@ ch=nat lv=1
Le NAT est invisible vu de l’extérieur du réseau, comme le subnetting.
@faux
@x
Le subnetting et le CIDR sont invisibles de l’extérieur ; le NAT est visible : les machines internes empruntent l’adresse publique du routeur.

@@ ch=tcp lv=1
Quel est le rôle du contrôle de congestion TCP, par opposition au contrôle de flux ?
@ok Protéger le réseau ; il est géré par l’émetteur avec la fenêtre de congestion
@no Protéger le récepteur ; il est géré par le récepteur, dans tous les cas de figure
@no Chiffrer les segments
@no Ordonner les segments reçus
@x
Le contrôle de flux protège le récepteur (fenêtre annoncée RcvWindow). L’émetteur envoie au plus min(CongWin, RcvWindow).

@@ ch=tcp lv=2
Le récepteur annonce une fenêtre de 8 ko et CongWin vaut 32 ko. Combien l’émetteur peut-il avoir de données non acquittées ?
@ok 8 ko
@no 32 ko
@no 40 ko
@no 24 ko
@x
min(CongWin, RcvWindow) = min(32, 8) = 8 ko.

@@ ch=tcp lv=1
En slow start, comment évolue la fenêtre de congestion ?
@ok Elle double à chaque RTT (+1 MSS par ACK reçu)
@no Elle augmente de 1 MSS par RTT
@no Elle reste constante
@no Elle est divisée par 2 à chaque RTT, dans ce cas précis
@x
Croissance exponentielle jusqu’au seuil ssthresh, puis linéaire (congestion avoidance).

@@ ch=tcp lv=2
Que signifie AIMD ?
@ok Additive Increase, Multiplicative Decrease : +1 MSS par RTT, division par 2 à chaque perte
@no Automatic Interval Measurement Delay
@no Adaptive Increase, Maximum Decrease
@no Acknowledge In Main Data
@x
On sonde la capacité de la ligne, ce qui donne un débit en dent de scie.

@@ ch=tcp lv=2
Comment TCP distingue-t-il une congestion « faible » d’une congestion « forte » ?
@ok Faible : 3 ACK dupliqués ; forte : expiration du timer
@no Faible : un paquet ICMP ; forte : un RST
@no Par la valeur du TTL
@no Il ne les distingue jamais
@x
Si des ACK dupliqués arrivent, d’autres segments passent encore : la congestion est modérée. Un timeout signifie que plus rien ne passe.

@@ ch=tcp lv=2
Avec TCP **Tahoe**, que se passe-t-il après 3 ACK dupliqués quand CongWin = 16 MSS ?
@ok ssthresh = 8, CongWin = 1 MSS, fast retransmit puis slow start
@no ssthresh = 8, CongWin = 8 MSS (fast recovery), en toute généralité
@no ssthresh = 16, CongWin = 16 MSS
@no ssthresh = 4, CongWin = 2 MSS
@x
Tahoe ne fait pas de différence entre congestion faible et forte : il repart toujours de 1 MSS.

@@ ch=tcp lv=2
Avec TCP **Reno**, que se passe-t-il après 3 ACK dupliqués quand CongWin = 16 MSS ?
@ok ssthresh = 8, CongWin = 8 MSS (fast recovery), fast retransmit, puis croissance linéaire
@no ssthresh = 8, CongWin = 1 MSS puis slow start
@no ssthresh = 16, CongWin = 32 MSS
@no La connexion est fermée
@x
C’est le fast recovery : on divise par deux au lieu de repartir de 1.

@@ ch=tcp lv=2
Avec TCP Reno, que se passe-t-il sur un **timeout** ?
@ok ssthresh = CongWin/2 et CongWin = 1 MSS, puis slow start (comme Tahoe)
@no CongWin = ssthresh
@no Rien, Reno ignore les timeouts, de façon parfaitement systématique et générale
@no CongWin double
@x
La congestion forte est traitée comme dans Tahoe.

@@ ch=tcp lv=2
Qu’est-ce que le *fast retransmit* ?
@ok Renvoyer le segment perdu dès la réception de 3 ACK dupliqués, sans attendre l’expiration du RTO
@no Envoyer deux copies de chaque segment
@no Doubler la fenêtre de réception
@no Accélérer la poignée de main
@x
Les ACK dupliqués redemandent toujours le même segment : il est presque sûrement perdu.

@@ ch=tcp lv=2
Quelle est la formule du délai de retransmission (RFC 2988) ?
@ok TimeoutInterval = EstimatedRTT + 4 × DevRTT
@no TimeoutInterval = 2 × SampleRTT
@no TimeoutInterval = EstimatedRTT − DevRTT, dans tous les cas de figure
@no TimeoutInterval = RWIN / RTT
@x
Plus les mesures varient, plus la marge de sécurité (4 × DevRTT) est grande.

@@ ch=tcp lv=2
Quelle valeur de α est utilisée dans EstimatedRTT = (1−α)·EstimatedRTT + α·SampleRTT ?
@num 0.125 | 0,125
@x
87,5 % de poids pour l’ancienne estimation, 12,5 % pour la nouvelle mesure.

@@ ch=tcp lv=2
Que fait TCP au RTO quand le timer expire ?
@ok Il le double (timer backoff)
@no Il le divise par deux, de façon parfaitement systématique et générale
@no Il le remet à la valeur initiale
@no Il le laisse inchangé
@x
Puis il retransmet le premier segment non acquitté et redémarre le timer.

@@ ch=tcp lv=3
Pourquoi TCP ne met-il pas à jour le RTT à partir d’un segment retransmis ?
@ok On ne sait pas si l’ACK reçu correspond à l’original ou à la retransmission
@no Parce que le segment retransmis est plus petit
@no Parce que le RTT ne change jamais
@no Parce que la retransmission désactive les timers, dans la quasi-totalité des situations rencontrées
@x
Acquittements ambigus (algorithme de Karn), sauf si l’option Timestamp est utilisée.

@@ ch=tcp lv=1
UDP possède un mécanisme de contrôle de congestion comme TCP.
@faux
@x
Les applications multimédia utilisent UDP pour éviter la réduction de débit et le surcoût de TCP. Le trafic UDP peut congestionner le réseau.

@@ ch=tcp lv=2
Deux connexions TCP partagent un lien de capacité R. Vers quel débit tend chacune ?
@ok R/2
@no R
@no R/4
@no Cela dépend uniquement du RTT
@x
AIMD fait converger vers le partage équitable, mais par connexion : une application qui en ouvre plusieurs est avantagée.

@@ ch=tcp lv=2
À quoi sert ECN ?
@ok Permettre à un routeur de signaler une congestion en marquant le paquet au lieu de le jeter
@no Chiffrer l’en-tête IP
@no Accélérer le slow start
@no Remplacer les numéros de séquence
@x
L’émetteur réagit comme à une perte. ECN est négocié à l’ouverture de connexion.

@@ ch=tcp lv=3
Quelle combinaison des 2 bits ECN signifie « Congestion Encountered » ?
@ok 11
@no 00
@no 10
@no 01
@x
00 : non ECN ; 10 et 01 : transport compatible ECN ; 11 : congestion rencontrée.

@@ ch=tcp lv=2
Qu’apporte l’option SACK ?
@ok Le récepteur indique les blocs reçus après un trou, et l’émetteur ne renvoie que le segment manquant
@no Elle augmente la taille du numéro de séquence
@no Elle supprime le slow start
@no Elle remplace la fenêtre de réception
@x
*Selective Acknowledgment* : on évite de renvoyer des données déjà reçues.

@@ ch=tcp lv=2
Quelle est la formule du débit maximal d’une connexion TCP ?
@ok RWIN / RTT
@no RTT / RWIN
@no RWIN × RTT
@no MSS × RTT
@x
Au plus une fenêtre par aller-retour.

@@ ch=tcp lv=3
Sur un lien Ethernet à 100 Mbit/s avec un RTT de 5 ms, quelle taille de fenêtre (en ko, puissance de 2) le cours retient-il ?
@num 64
@x
BDP = $100\cdot10^6 \times 0{,}005 = 500\,000$ bits ≈ 512 kbit = 64 ko.

@@ ch=tcp lv=2
Pourquoi l’option *window scale* est-elle nécessaire sur les LFN ?
@ok Le champ fenêtre de 16 bits limite la fenêtre à 64 ko, insuffisant quand le produit capacité × délai est grand
@no Pour chiffrer la fenêtre
@no Pour réduire la fenêtre
@no Parce que les LFN n’ont pas de RTT
@x
La fenêtre annoncée est multipliée par $2^{coeff}$.

@@ ch=tcp lv=2
Le récepteur annonce une fenêtre de 5792 avec un *window scale* de 6. Quelle est la fenêtre effective en octets ?
@num 370688
@x
$5792 \times 2^6 = 5792 \times 64 = 370\,688$ octets.

@@ ch=tcp lv=3
À quoi sert PAWS ?
@ok Protéger contre un vieux segment dont le numéro de séquence serait réutilisé après un cycle, grâce aux timestamps
@no Accélérer le slow start
@no Authentifier les segments
@no Calculer la fenêtre de congestion
@x
*Protect Against Wrapped Sequence numbers* : sur un lien rapide, les 32 bits de séquence cyclent vite.

@@ ch=tcp lv=1
Sur quel protocole de transport repose RTP ?
@ok UDP
@no TCP
@no ICMP
@no SCTP obligatoirement
@x
RTP ajoute numéro de séquence, timestamp, type de contenu et identifiants de source.

@@ ch=tcp lv=2
À quoi servent ensemble le numéro de séquence et le timestamp de RTP ?
@ok Détecter les pertes, réordonner les paquets et supprimer la gigue
@no Chiffrer le flux
@no Négocier le codec
@no Contrôler la congestion, dans absolument tous les cas de figure possibles
@x
Le numéro de séquence s’incrémente de 1 par paquet ; le timestamp dépend de l’horloge d’échantillonnage.

@@ ch=tcp lv=2
Qu’est-ce que la gigue (jitter) ?
@ok La variation du délai de transmission des paquets
@no Le taux de pertes
@no Le débit moyen
@no Le temps d’établissement de la connexion, selon cette hypothèse de départ
@x
Une forte gigue désordonne la lecture audio/vidéo ; on la compense par un tampon de lecture.

@@ ch=tcp lv=3
Avec un tampon de lecture, le paquet $i$ émis à $t_i$ doit être joué à $t_i + q$. Que fait le récepteur d’un paquet arrivé après $t_i + q$ ?
@ok Il l’ignore
@no Il le joue immédiatement
@no Il demande une retransmission
@no Il augmente q pour ce paquet uniquement
@x
Les autres paquets sont mis en tampon et joués au rythme régulier avec le retard $q$.

@@ ch=tcp lv=1
Quel codec voix fonctionne à 64 kbit/s ?
@ok G.711
@no G.729
@no H.264
@no MPEG-2
@x
G.729 descend à 8 kbit/s ; H.263/H.264 sont des codecs vidéo.

@@ ch=tcp lv=2
Quelle est la différence entre CBR et VBR ?
@ok CBR : débit constant ; VBR : débit qui varie selon le contenu (plus élevé quand l’image bouge)
@no CBR pour la voix, VBR pour les fichiers
@no CBR utilise TCP, VBR utilise UDP
@no Il n’y en a pas
@x
MPEG-1 est CBR, MPEG-2 autorise le VBR (TNT).

@@ ch=qos lv=1
Pourquoi IntServ (RSVP) ne passe-t-il pas à l’échelle d’Internet ?
@ok Chaque routeur doit mémoriser l’état et la réservation de chaque flux
@no Parce qu’il n’utilise pas IP
@no Parce qu’il est trop imprécis
@no Parce qu’il ne fonctionne qu’en WiFi, dans absolument tous les cas de figure possibles
@x
Il fonctionne à l’échelle d’un gros réseau d’entreprise, pas d’Internet. DiffServ est l’approche dominante.

@@ ch=qos lv=1
Sur quel champ repose DiffServ ?
@ok Le DSCP (6 bits de l’octet TOS de l’en-tête IP)
@no Le VID de 802.1Q, de façon parfaitement systématique et générale
@no Le numéro de port, selon cette hypothèse de départ
@no Le TTL
@x
Les paquets sont marqués d’une classe ; chaque routeur les traite avec des files d’attente.

@@ ch=qos lv=2
Que garantit la classe DiffServ EF (Expedited Forwarding) ?
@ok Un passage avec un délai minimal et sans perte
@no Un débit maximal sans limite, en pratique courante
@no Une réservation de bout en bout par RSVP, en toute généralité
@no Le chiffrement des paquets
@x
EF est destinée aux flux temps réel comme la voix.

@@ ch=qos lv=1
`tc` peut limiter le trafic entrant aussi facilement que le trafic sortant.
@faux
@x
La mise en forme (shaping) ne s’applique qu’en sortie. En entrée, on ne peut que faire du policing (jeter tôt) pour inciter TCP à ralentir.

@@ ch=qos lv=1
On veut limiter le trafic d’un LAN (sur eth0) vers Internet (sur eth1). Sur quelle interface configure-t-on `tc` ?
@ok eth1, l’interface de sortie vers Internet
@no eth0, l’interface du LAN, en pratique courante
@no lo
@no Les deux obligatoirement, dans ce cas précis
@x
tc agit en egress : le trafic vers Internet sort par eth1.

@@ ch=qos lv=1
Quelle est la qdisc par défaut d’une interface Linux ?
@ok pfifo_fast
@no HTB
@no SFQ
@no netem
@x
FIFO à 3 bandes de priorité choisies selon le TOS.

@@ ch=qos lv=2
Dans pfifo_fast, quand la bande 1 est-elle servie ?
@ok Seulement quand la bande 0 est vide
@no En alternance avec la bande 0, dans tous les cas de figure
@no Jamais
@no Avant la bande 0, de façon tout à fait générale
@x
Bande 0 : priorité haute ; bande 2 : servie seulement si 0 et 1 sont vides.

@@ ch=qos lv=2
Quelle qdisc répartit équitablement l’interface entre les conversations, servies à tour de rôle ?
@ok SFQ
@no TBF
@no pfifo
@no RED
@x
*Stochastic Fairness Queuing* : une file par conversation (hachage des TSAP), round robin, et la fonction de hachage est changée régulièrement (`perturb`).

@@ ch=qos lv=2
Pourquoi SFQ change-t-il régulièrement les paramètres de sa fonction de hachage ?
@ok Pour que deux conversations ne restent pas longtemps dans la même file (collision)
@no Pour chiffrer le trafic
@no Pour équilibrer la charge CPU, dans la quasi-totalité des situations rencontrées sans la moindre exception
@no Pour respecter le TOS
@x
Une collision divise le débit des deux conversations ; avec `perturb 10`, elle ne dure que quelques secondes.

@@ ch=qos lv=2
Qu’est-ce qui distingue le *token bucket* du *leaky bucket* ?
@ok Le token bucket autorise des rafales grâce aux jetons accumulés
@no Le leaky bucket est plus rapide
@no Le token bucket jette tous les paquets, sans la moindre exception
@no Aucune différence
@x
Les jetons non utilisés s’accumulent jusqu’à la capacité du seau et permettent d’envoyer brièvement plus vite que le rythme nominal.

@@ ch=qos lv=2
Dans un TBF, que se passe-t-il si les paquets arrivent durablement plus vite que les jetons ?
@ok Les jetons s’épuisent, les paquets sont retardés puis jetés (overlimit)
@no Le seau grandit automatiquement, dans la quasi-totalité des situations rencontrées
@no Les paquets passent sans jeton
@no Le débit des jetons augmente
@x
C’est le troisième cas du seau à jetons.

@@ ch=qos lv=2
Quel est l’intérêt de RED par rapport à une file DropTail ?
@ok Jeter (ou marquer ECN) tôt et au hasard pour que seuls quelques flux ralentissent, au lieu de tous en même temps
@no Ne jamais perdre de paquets
@no Favoriser UDP
@no Supprimer le besoin de TCP
@x
Avec DropTail, tous les flux TCP font un backoff simultané et la ligne est sous-utilisée.

@@ ch=qos lv=1
Dans une classe HTB, que signifient `rate` et `ceil` ?
@ok rate = débit garanti, ceil = débit maximal atteignable en empruntant
@no rate = débit maximal, ceil = débit minimal, de façon tout à fait générale
@no rate = priorité, ceil = taille de file
@no Ce sont des synonymes
@x
`rate 60mbit ceil 100mbit` : 60 garantis, jusqu’à 100 si la bande passante est libre.

@@ ch=qos lv=2
Une classe HTB a `rate 40mbit ceil 40mbit`. Que peut-on en dire ?
@ok Elle est strictement limitée à 40 Mbit/s et ne peut pas emprunter
@no Elle peut monter jusqu’à 80 Mbit/s, dans absolument tous les cas de figure possibles
@no Elle n’a aucun débit garanti, dans absolument tous les cas de figure possibles
@no Elle est invalide
@x
C’est la classe SMTP de l’annale.

@@ ch=qos lv=2
Que signifie `default 10` dans `tc qdisc add dev eth1 root handle 1: htb default 10` ?
@ok Les paquets non classés par un filtre vont dans la classe 1:10
@no La priorité par défaut vaut 10, dans absolument tous les cas de figure possibles
@no Le débit par défaut est de 10 Mbit/s, dans absolument tous les cas de figure possibles
@no 10 classes au maximum
@x
La classe 1:10 est ici la classe « trafic général ».

@@ ch=qos lv=2
Quel filtre tc dirige vers la classe 1:20 les paquets marqués 1 par iptables ?
@ok `tc filter add dev eth1 parent 1: protocol ip prio 10 handle 1 fw flowid 1:20`
@no `tc filter add dev eth1 parent 1: mark 1 class 1:20`
@no `tc class add dev eth1 fwmark 1 classid 1:20`
@no `iptables -t mangle -A FORWARD -j CLASSIFY 1:20`
@x
`handle 1 fw` = paquets dont la fwmark vaut 1 ; `flowid` = classe destination.

@@ ch=qos lv=1
Quelles sont, dans l’ordre, les 4 étapes d’une configuration HTB avec marquage ?
@ok Marquer (mangle MARK), qdisc HTB racine, classes, filtre fw
@no Classes, marquage, qdisc, routage, dans tous les cas de figure
@no qdisc, filtre, DNAT, classes
@no Filtre, marquage, classes, qdisc, dans tous les cas de figure
@x
Mnémotechnique : Mangle MARK → Qdisc HTB → Class → Filter fw.

@@ ch=qos lv=2
Quelle commande ajoute 100 ms de retard ± 75 ms sur eth0 ?
@ok `tc qdisc add dev eth0 root netem delay 100ms 75ms`
@no `tc class add dev eth0 delay 100ms`
@no `iptables -A OUTPUT -j DELAY 100ms`
@no `ip link set eth0 delay 100ms`
@x
netem simule aussi pertes (`loss 0.1%`) et corruption (`corrupt 0.1%`).

@@ ch=qos lv=2
Quelle qdisc classful crée immédiatement les classes 1:1, 1:2 et 1:3 ?
@ok PRIO
@no HTB
@no CBQ
@no SFQ
@x
PRIO est une version configurable de pfifo_fast.

@@ ch=qos lv=3
Comment CBQ estime-t-il le débit d’une interface, et pourquoi est-ce imprécis ?
@ok Par le temps d’inactivité de la carte ; les cartes n’atteignent pas toujours le débit théorique
@no Par le nombre de jetons ; les jetons se perdent
@no Par le TTL ; il varie
@no Par les ACK TCP ; ils sont retardés
@x
Pour passer de 100 à 10 Mbit/s, l’interface doit rester inactive 90 % du temps ; le calcul dépend du pilote et du matériel. HTB dépasse ces limites.

@@ ch=qos lv=2
Quelle commande remet la configuration tc par défaut sur eth1 ?
@ok `tc qdisc del dev eth1 root`
@no `tc qdisc reset eth1`
@no `iptables -t mangle -F`
@no `ip link set eth1 down`
@x
La qdisc racine supprimée, l’interface revient à pfifo_fast.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-ex1
Donnez la configuration initiale du firewall de R bloquant toutes les connexions vers l’extérieur depuis le réseau `10.0.0.0/24` (R : eth0 côté 10.0.0.0/24, eth1 vers Internet).
@model
```bash
iptables -P FORWARD DROP
iptables -A FORWARD -i eth0 -o eth1 -j DROP   # explicite, facultatif
```
La politique DROP de FORWARD refuse tout paquet routé. Les autorisations futures seront insérées **avant** (`-I`), puisque la première règle qui correspond l’emporte.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-ex1
Donnez la configuration permettant de rediriger les connexions HTTPS de la machine `10.0.0.25` à destination de R vers le serveur `164.81.2.34`.
@model
```bash
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 10.0.0.25 --dport 443 \
         -j DNAT --to-destination 164.81.2.34:443
iptables -I FORWARD 1 -i eth0 -o eth1 -p tcp -s 10.0.0.25 -d 164.81.2.34 --dport 443 -j ACCEPT
iptables -I FORWARD 1 -m state --state ESTABLISHED,RELATED -j ACCEPT
```
DNAT en PREROUTING (avant routage) ; la règle FORWARD utilise la **nouvelle** destination ; le retour passe par ESTABLISHED,RELATED.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-ex1
Écrire le programme Python du serveur S (UDP, port 6677, sur R) qui reçoit dans le contenu d’un datagramme l’adresse du serveur voulu, récupère l’adresse de la machine M dans le TSAP d’origine et configure la redirection HTTPS.
@model
```python
import socket, os
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(('', 6677))
while True:
    data, tsap = sock.recvfrom(1024)
    ip_m = tsap[0]                      # adresse de M (TSAP source)
    ip_serveur = data.decode().strip()  # adresse demandée (contenu)
    os.system(f"iptables -t nat -A PREROUTING -i eth0 -p tcp -s {ip_m} --dport 443 "
              f"-j DNAT --to-destination {ip_serveur}:443")
    os.system(f"iptables -I FORWARD 1 -i eth0 -o eth1 -p tcp -s {ip_m} -d {ip_serveur} "
              f"--dport 443 -j ACCEPT")
```
Points attendus : socket `SOCK_DGRAM` (ni listen ni accept), `bind(('', port))`, `recvfrom` qui renvoie `(données, (ip, port))`, `os.system` avec les droits root, insertion en tête de FORWARD.

@@ ch=annale lv=2 src="Annale 2022" ctx=annale-ex2
Découper `193.50.185.0/24` en 4 groupes de même taille et rediriger les connexions HTTP vers `132.67.89.118` de chaque groupe vers un serveur parmi `132.67.89.119` à `.122`.
@model
4 groupes de 64 adresses → **/26** : `.0/26`, `.64/26`, `.128/26`, `.192/26`.
```bash
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.0/26   -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.119:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.64/26  -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.120:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.128/26 -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.121:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.192/26 -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.122:80
iptables -A FORWARD -i eth0 -o eth1 -p tcp -s 193.50.185.0/24 --dport 80 -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
```

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-ex4
Politique de sécurité de R (ResA `172.16.0.0/24` sur eth0, Internet sur eth1) : I. SSH vers R uniquement depuis ResA ; II. HTTP, HTTPS et SMTP de ResA vers Internet ; III. tout le DNS redirigé vers 1.1.1.1 ; IV. tout le reste bloqué. Donnez la configuration en indiquant la politique traitée.
@model
```bash
iptables -F; iptables -t nat -F; iptables -X
iptables -P INPUT DROP; iptables -P FORWARD DROP; iptables -P OUTPUT ACCEPT   # IV
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT   -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -i eth0 -p tcp -s 172.16.0.0/24 --dport 22 -m state --state NEW -j ACCEPT   # I
iptables -t nat -A PREROUTING -i eth0 -p udp --dport 53 -j DNAT --to-destination 1.1.1.1:53  # III
iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 53 -j DNAT --to-destination 1.1.1.1:53  # III
iptables -A FORWARD -i eth0 -o eth1 -p udp -d 1.1.1.1 --dport 53 -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth0 -o eth1 -p tcp -d 1.1.1.1 --dport 53 -m state --state NEW -j ACCEPT
for p in 80 443 25; do                                                                        # II
  iptables -A FORWARD -i eth0 -o eth1 -p tcp -s 172.16.0.0/24 --dport $p -m state --state NEW -j ACCEPT
done
iptables -t nat -A POSTROUTING -s 172.16.0.0/24 -o eth1 -j MASQUERADE                         # NAT sortant
```
SSH vers R → INPUT ; DNS → DNAT puis FORWARD sur 1.1.1.1 ; ResA est privé → MASQUERADE.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-ex4
On veut limiter le trafic général en sortie de ResA à 100 Mbit/s et le trafic SMTP à 40 Mbit/s. Comment faire ?
@model
HTB sur **eth1** (interface de sortie vers Internet, tc agit en egress) :
```bash
iptables -t mangle -A FORWARD -o eth1 -p tcp --dport 25 -j MARK --set-mark 1
tc qdisc add dev eth1 root handle 1: htb default 10
tc class add dev eth1 parent 1:  classid 1:1  htb rate 100mbit
tc class add dev eth1 parent 1:1 classid 1:10 htb rate 60mbit ceil 100mbit
tc class add dev eth1 parent 1:1 classid 1:20 htb rate 40mbit ceil 40mbit
tc filter add dev eth1 parent 1: protocol ip prio 10 handle 1 fw flowid 1:20
```
Quatre étapes : marquer, qdisc, classes, filtre. `rate = ceil` pour SMTP : pas d’emprunt.

@@ ch=annale lv=3 src="Annale 2022" ctx=annale-ex3
Donnez les tables de routage de R1 et R2 de l’exercice 3 (ResA 164.81.10.0/24 sur R1 eth0 ; ResB 10.0.0.0/24 lent entre R1 eth2 .254 et R2 eth2 .253 ; ResC 172.16.0.0/24 rapide entre R1 eth1 .254 et R2 eth0 .253 ; ResD 201.20.18.0/24 sur R2 eth1, FAI 201.20.18.254 ; le trafic de ResA passe par défaut par ResB).
@model
**R1** : 164.81.10.0/24 direct eth0 ; 172.16.0.0/24 direct eth1 ; 10.0.0.0/24 direct eth2 ; **défaut via 10.0.0.253** (eth2, ResB).

**R2** : 172.16.0.0/24 direct eth0 ; 201.20.18.0/24 direct eth1 ; 10.0.0.0/24 direct eth2 ; **164.81.10.0/24 via 10.0.0.254** ; **défaut via 201.20.18.254** (eth1).

Firewalls : FORWARD DROP, autoriser `-p tcp -s 164.81.10.0/24 --state NEW` (seul TCP est autorisé) et `ESTABLISHED,RELATED`.

@@ ch=annale lv=1
Pour une connexion SSH vers le routeur lui-même, on écrit une règle dans la chaîne FORWARD.
@faux
@x
Le routeur est la destination : c’est INPUT. FORWARD ne concerne que le trafic qui le traverse.

@@ ch=annale lv=2 ctx=annale-ex4
Dans l’exercice 4, pourquoi faut-il deux règles DNAT pour le DNS ?
@ok Parce que le DNS utilise UDP et TCP sur le port 53
@no Parce qu’il y a deux serveurs DNS, dans ce cas précis
@no Parce que DNAT ne gère qu’un octet de port, en pratique courante
@no Pour l’IPv4 et l’IPv6
@x
UDP pour les requêtes courtes, TCP pour les réponses longues.
