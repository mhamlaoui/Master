@@ ch=td1 lv=2 src="TD1"
Quel est le réseau CIDR qui contient la plage 192.168.15.117 – 192.168.15.118 ?
@ans 192.168.15.116/30
@x
117 et 118 partagent 30 bits ; bloc .116 – .119 (2 hôtes, lien point à point).

@@ ch=td1 lv=2 src="TD1"
Quel est le réseau CIDR qui contient la plage 172.16.0.1 – 172.31.255.254 ?
@ans 172.16.0.0/12
@x
2ᵉ octet 16 – 31 = 0001 xxxx : 8 + 4 bits. C’est la plage privée RFC 1918.

@@ ch=td1 lv=2 src="TD1"
Quel est le réseau CIDR qui contient la plage 10.1.64.1 – 10.1.127.254 ?
@ans 10.1.64.0/18
@x
3ᵉ octet 64 – 127 = 01xx xxxx : 16 + 2 bits.

@@ ch=td1 lv=2 src="TD1"
Quel est le réseau CIDR qui contient la plage 210.44.8.81 – 210.44.8.94 ?
@ans 210.44.8.80/28
@x
Bloc complet 80 – 95 : 16 adresses, 80 multiple de 16.

@@ ch=td1 lv=1 src="TD1"
Avec le masque 255.255.255.224, combien d’adresses contient chaque sous-réseau ?
@num 32
@x
224 = 1110 0000 : /27, 5 bits d’hôte.

@@ ch=td1 lv=2 src="TD1"
Masque 255.255.255.224 : à quel sous-réseau appartient 192.168.130.93 ?
@ok 192.168.130.64/27
@no 192.168.130.92/27, dans la quasi-totalité des situations rencontrées
@no 192.168.130.96/27
@no 192.168.130.0/27
@x
93 = 2 × 32 + 29.

@@ ch=td1 lv=2 src="TD1"
Masque 255.255.255.224 : à quel sous-réseau appartient 192.168.130.222 ?
@ok 192.168.130.192/27
@no 192.168.130.224/27
@no 192.168.130.208/27
@no 192.168.130.220/27
@x
222 = 6 × 32 + 30 : encore un hôte (le broadcast est .223).

@@ ch=td1 lv=2 src="TD1"
Masque /27 : 192.168.130.67 et 192.168.130.93 peuvent-elles communiquer sans routeur ?
@vrai
@x
Toutes deux dans 192.168.130.64/27.

@@ ch=td1 lv=3 src="TD1"
Comment agréger au mieux 172.19.16.0/24 à 172.19.63.0/24 ?
@ok 172.19.16.0/20 et 172.19.32.0/19
@no 172.19.16.0/18
@no 172.19.0.0/18
@no 172.19.16.0/19 et 172.19.48.0/20, dans la quasi-totalité des situations rencontrées
@x
Un /18 commence sur un multiple de 64 et inclurait 0 – 15. 16 – 31 forme un /20, 32 – 63 un /19.

@@ ch=td1 lv=2 src="TD1"
On découpe 193.50.192.0/18 en 4 sous-réseaux. Quel préfixe obtient-on ?
@num 20
@x
4 = 2² : on emprunte 2 bits.

@@ ch=td1 lv=2 src="TD1"
Quel est le broadcast du 2ᵉ sous-réseau de 193.50.192.0/18 découpé en 4 ?
@ans 193.50.223.255
@x
Sous-réseaux 192, 208, 224, 240 : le 2ᵉ est 193.50.208.0/20, de .208.0 à .223.255.

@@ ch=td1 lv=2 src="TD1"
Combien d’hôtes dans chaque sous-réseau /20 ?
@num 4094
@x
2¹² − 2.

@@ ch=td1 lv=2 src="TD1" ctx=td1-societe
Le routeur R1 a l’adresse 131.17.103.254 sur le réseau Direction, en /22. Quelle est l’adresse de ce réseau ?
@ans 131.17.100.0/22 | 131.17.100.0
@x
Un /22 commence sur un 3ᵉ octet multiple de 4 : 103 = 4 × 25 + 3.

@@ ch=td1 lv=2 src="TD1" ctx=td1-societe
Le routeur R2 a l’adresse 131.17.127.254 sur le réseau Vente, en /20. Quelle est l’adresse de ce réseau ?
@ans 131.17.112.0/20 | 131.17.112.0
@x
127 = 16 × 7 + 15.

@@ ch=td1 lv=2 src="TD1" ctx=td1-societe
Dans 131.17.96.0/19 (Admin 96/22, Direction 100/22, Prod 104/22, Vente 112/20), quel réseau reste libre ?
@ans 131.17.108.0/22
@x
108 – 111 : 4 /24 alignés.

@@ ch=td1 lv=2 src="TD1" ctx=td1-societe
Dans la table de R2, quelle passerelle pour atteindre Admin (131.17.96.0/22) ?
@ok 192.168.1.253, l’interface de R1 sur le réseau d’interconnexion
@no 131.17.99.254, l’interface de R1 sur Admin, de façon parfaitement systématique et générale
@no 193.50.255.254, le routeur du FAI, dans la quasi-totalité des situations rencontrées
@no aucune, c’est un réseau direct
@x
La passerelle doit être sur un réseau directement connecté à R2.

@@ ch=td1 lv=3 src="TD1" ctx=td1-societe
Comment résumer au mieux les trois /22 situés derrière R1 (96, 100, 104) sans inclure de bloc libre ?
@ok 131.17.96.0/21 et 131.17.104.0/22
@no 131.17.96.0/20, dans ce cas précis
@no 131.17.96.0/22 et 131.17.100.0/21, selon cette hypothèse de départ
@no 131.17.96.0/19
@x
96 – 103 fusionnent (96 multiple de 8) ; 104 – 107 ne peut pas rejoindre sans inclure 108 – 111.

@@ ch=td1 lv=1
Si plusieurs routes correspondent à une destination, laquelle est choisie ?
@ok La plus spécifique (préfixe le plus long)
@no La première de la table, dans ce cas précis
@no La route par défaut
@no Celle de plus petite métrique uniquement, selon cette hypothèse de départ
@x
Règle du plus long préfixe.

@@ ch=td1 lv=3 src="TD1" ctx=td1-societe
Donnez la table de routage de R2 (réseau I 192.168.1.0/24 avec R1 = .253 et R2 = .254, Vente 131.17.112.0/20, FAI 193.50.128.0/17 avec R2 = .128.201 et FAI = 193.50.255.254).
@model
- 192.168.1.0/24, 131.17.112.0/20, 193.50.128.0/17 : directs.
- 131.17.96.0/22, 131.17.100.0/22, 131.17.104.0/22 via 192.168.1.253 (ou 131.17.96.0/21 + 131.17.104.0/22).
- 0.0.0.0/0 via 193.50.255.254.

```bash
ip route add 131.17.96.0/22 via 192.168.1.253
ip route add 131.17.100.0/22 via 192.168.1.253
ip route add 131.17.104.0/22 via 192.168.1.253
ip route add default via 193.50.255.254
```

@@ ch=td15 lv=1 src="TD1.5"
Que crée `ip netns add h1` ?
@ok Un espace de noms réseau : une pile TCP/IP indépendante jouant le rôle d’une machine
@no Un switch virtuel
@no Un câble virtuel
@no Une machine virtuelle complète avec son noyau
@x

@@ ch=td15 lv=1 src="TD1.5"
Que crée `ovs-vsctl add-br s1` ?
@ok Un switch (pont) Open vSwitch
@no Un routeur
@no Un espace de noms, dans tous les cas de figure
@no Une adresse IP, sans la moindre exception
@x

@@ ch=td15 lv=1 src="TD1.5"
Que représente une paire veth ?
@ok Un câble virtuel à deux extrémités
@no Un switch
@no Un routeur
@no Un pare-feu
@x
Ce qui entre par un bout ressort par l’autre.

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Que fait `ip link set h1-eth0 netns h1` ?
@ok Déplace l’extrémité h1-eth0 du câble dans l’espace de noms h1
@no Active l’interface
@no Lui donne une adresse IP
@no La branche sur le switch
@x

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Après le script fourni, h1 peut-il déjà joindre h2 ?
@faux
@x
Tout est câblé et activé au niveau 2, mais aucune adresse ni route n’est configurée.

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Quelle commande permet à r1 de transférer des paquets entre ses interfaces ?
@ok `ip netns exec r1 sysctl -w net.ipv4.ip_forward=1`
@no `ip netns exec r1 ip link set up`
@no `ovs-vsctl set r1 forward=1`
@no `iptables -P FORWARD ACCEPT` dans la racine
@x
ip_forward est propre à chaque netns.

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Quelle route faut-il ajouter sur r1 pour atteindre s2 (192.168.20.0/24) ?
@ok `ip route add 192.168.20.0/24 via 10.0.0.2`
@no `ip route add 192.168.20.0/24 via 192.168.20.254`
@no `ip route add default via 192.168.10.1`
@no Aucune
@x
10.0.0.2 est r2 sur le réseau internet, directement connecté à r1.

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Quelle passerelle par défaut donner à h1 ?
@ans 192.168.10.254
@x
L’adresse de r1 sur s1.

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
h1 envoie un ping à h2, l’écho arrive mais aucune réponse ne revient. Que manque-t-il probablement ?
@ok La route retour sur r2 vers 192.168.10.0/24
@no Une adresse sur lo, dans la quasi-totalité des situations rencontrées
@no Un second switch
@no Le DNS
@x

@@ ch=td15 lv=3 src="TD1.5" ctx=td15-topologie
Pour que `ping 8.8.8.8` réussisse depuis h1, que faut-il ajouter ?
@ok Un lien vers l’espace racine qui possède la vraie connexion et des routes par défaut vers lui
@ok Du NAT (MASQUERADE) dans la racine, car les adresses sont privées
@ok `ip_forward` dans la racine et des routes retour vers les réseaux internes
@no Un fichier resolv.conf uniquement
@x
Le DNS ne sert que pour les noms (FQDN).

@@ ch=td15 lv=2 src="TD1.5" ctx=td15-topologie
Où configurer le serveur DNS utilisé par les commandes lancées avec `ip netns exec h1` ?
@ans /etc/netns/h1/resolv.conf
@x
Monté à la place de /etc/resolv.conf pour ce netns.

@@ ch=td2 lv=1 src="TD2"
Quelle chaîne filtre les paquets qui traversent le routeur ?
@ans FORWARD
@x
INPUT et OUTPUT concernent le routeur lui-même.

@@ ch=td2 lv=2 src="TD2"
Pourquoi ajouter `-m state --state ESTABLISHED,RELATED -j ACCEPT` ?
@ok Pour laisser passer les réponses des connexions déjà autorisées
@no Pour autoriser toutes les nouvelles connexions, en pratique courante
@no Pour bloquer les scans
@no Pour activer le NAT
@x
Sans elle, avec une politique DROP, aucune réponse ne revient.

@@ ch=td2 lv=2 src="TD2" ctx=td2-dmz
Dans la DMZ du TD, quels flux à l’initiative de la DMZ sont autorisés ?
@ok Vers Internet seulement
@no Vers le réseau interne seulement
@no Vers Internet et le réseau interne
@no Aucun
@x
DMZ → interne est interdit : un serveur compromis ne doit pas servir de rebond.

@@ ch=td2 lv=2 src="TD2" ctx=td2-dmz
Pourquoi préciser `-s 137.204.212.0/25` sur la règle qui autorise eth2 → eth1 ?
@ok Pour empêcher l’usurpation d’adresse source
@no Pour accélérer le filtrage
@no C’est obligatoire pour toute règle, dans absolument tous les cas de figure possibles
@no Pour faire du NAT
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-dmz
Pourquoi ne pas écrire `iptables -A FORWARD -i eth1 -d 137.204.212.208 -j ACCEPT` ?
@ok Cela ouvrirait tous les services du serveur web, pas seulement HTTP/HTTPS
@no La syntaxe est invalide
@no Le serveur deviendrait injoignable, dans la quasi-totalité des situations rencontrées
@no Il faut toujours -o
@x

@@ ch=td2 lv=1 src="TD2" ctx=td2-trace
Quelle commande affiche la trace « Chain FORWARD (policy DROP …) » avec compteurs et adresses numériques ?
@ok `iptables -nvL FORWARD`
@no `iptables -S FORWARD`
@no `iptables -t nat -L`
@no `iptables -Z FORWARD`
@x
-n numérique, -v compteurs, -L liste.

@@ ch=td2 lv=2 src="TD2" ctx=td2-trace
Une règle a compté 57 paquets pour 2280 octets. Combien d’octets par paquet ?
@num 40
@x
20 (IP) + 20 (TCP) sans données : des SYN.

@@ ch=td2 lv=3 src="TD2" ctx=td2-trace
Avec une politique FORWARD DROP, que penser de la règle REJECT --reject-with tcp-reset vers le port 22 depuis une seule adresse ?
@ok Elle ne bloque rien de plus et renseigne l’attaquant : à supprimer ou remplacer par DROP
@no Elle est indispensable
@no Elle autorise SSH
@no Elle accélère le firewall
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-trace
Quel état nmap donne un port pour lequel le firewall répond par un RST ?
@ok closed
@no open
@no filtered
@no unfiltered
@x
DROP silencieux → filtered ; SYN/ACK → open.

@@ ch=td2 lv=2 src="TD2"
Vers l’extérieur, préfère-t-on DROP ou REJECT ?
@ok DROP : l’attaquant n’apprend rien et attend des timeouts
@no REJECT : plus poli, dans absolument tous les cas de figure possibles
@no Indifférent
@no REJECT : plus rapide pour l’attaquant, sans la moindre exception
@x
REJECT convient pour ses propres utilisateurs.

@@ ch=td2 lv=2 src="TD2" ctx=td2-pme
Le serveur 172.16.0.50 est dans quel type de réseau ?
@ok Un réseau privé (RFC 1918), qui impose du NAT
@no Un réseau public routable, en toute généralité
@no Une DMZ publique
@no Un réseau de multicast
@x

@@ ch=td2 lv=3 src="TD2" ctx=td2-pme
Après un DNAT de 175.17.33.45:80 vers 172.16.0.50, quelle destination la règle FORWARD doit-elle viser ?
@ok 172.16.0.50
@no 175.17.33.45
@no 0.0.0.0/0
@no 172.16.0.254
@x
Le DNAT a lieu en PREROUTING, avant FORWARD.

@@ ch=td2 lv=2 src="TD2" ctx=td2-pme
Dans quelle chaîne de la table nat place-t-on le SNAT ?
@ans POSTROUTING
@x
Le DNAT se fait en PREROUTING.

@@ ch=td2 lv=2 src="TD2"
Quand préférer MASQUERADE à SNAT ?
@ok Quand l’adresse publique de l’interface est dynamique
@no Pour publier un serveur, dans la quasi-totalité des situations rencontrées
@no Pour filtrer
@no Jamais
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-pme
Avec le réseau public 175.17.33.128/25, faut-il encore du NAT ?
@faux
@x
Adresses publiques : routage et filtrage suffisent.

@@ ch=td2 lv=3 src="TD2" ctx=td2-pme
Que fait `-m recent --name SSH --update --seconds 60 --hitcount 4 -j DROP` ?
@ok Jette les nouvelles connexions d’une source vue au moins 4 fois dans les 60 dernières secondes
@no Autorise 4 connexions par seconde
@no Bloque définitivement l’adresse
@no Journalise sans bloquer
@x
Précédée d’une règle `--set` qui enregistre les sources.

@@ ch=td2 lv=3 src="TD2" ctx=td2-pme
Quel est le défaut du module `limit` pour protéger SSH ?
@ok Il est global : un attaquant qui sature la limite bloque aussi l’administrateur
@no Il ne fonctionne qu’en UDP
@no Il ne peut pas compter par minute, dans la quasi-totalité des situations rencontrées
@no Il désactive le suivi de connexion, dans la quasi-totalité des situations rencontrées
@x
recent ou hashlimit comptent par source.

@@ ch=td2 lv=3 src="TD2" ctx=td2-pme
Donnez la configuration iptables de la PME en adressage privé (interne 172.16.0.0/12 sur eth0, eth1 = 175.17.33.45, serveur 172.16.0.50 pour HTTP, HTTPS, SSH).
@model
```bash
sysctl -w net.ipv4.ip_forward=1
iptables -P FORWARD DROP
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth0 -o eth1 -s 172.16.0.0/12 -m state --state NEW -j ACCEPT
iptables -t nat -A POSTROUTING -o eth1 -s 172.16.0.0/12 -j SNAT --to-source 175.17.33.45
iptables -t nat -A PREROUTING -i eth1 -d 175.17.33.45 -p tcp -m multiport --dports 80,443,22 -j DNAT --to-destination 172.16.0.50
iptables -A FORWARD -i eth1 -o eth0 -d 172.16.0.50 -p tcp -m multiport --dports 80,443,22 -m state --state NEW -j ACCEPT
```
