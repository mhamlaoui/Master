@@ ch=reseaux-locaux
Domaine de collision
@back
Zone où deux émissions simultanées entrent en collision (géré par **CSMA/CD**). Un switch en crée **un par port**.

@@ ch=reseaux-locaux
Domaine de diffusion
@back
Zone où une trame vers `FF:FF:FF:FF:FF:FF` est reçue par tous (ARP, DHCP). Découpé par un **routeur** ou des **VLAN**.

@@ ch=reseaux-locaux
Hub, pont, switch, routeur : couches OSI
@back
Hub : couche 1 (bits) · pont et switch : couche 2 (trames, table MAC) · routeur : couche 3 (datagrammes IP).

@@ ch=reseaux-locaux
Les 3 sorts possibles d’une trame dans un pont
@back
**Forwarded** (vers le seul segment de la destination), **filtered** (destination sur le même segment), **flooded** (destination inconnue, broadcast, multicast).

@@ ch=reseaux-locaux
STP, RSTP, MSTP
@back
STP supprime les boucles (30–50 s de convergence) · RSTP converge en 1–2 s · MSTP gère plusieurs arbres (par groupe de VLAN).

@@ ch=reseaux-locaux
3 attaques sur les ponts/switches
@back
Se faire élire **pont racine** (attaque STP) · **usurper une MAC** · **MAC flooding** (la table déborde, le switch devient un hub).

@@ ch=reseaux-locaux
Étiquette 802.1Q : champs et tailles
@back
4 octets : **TPID** 16 bits (`0x8100`) · **PCP** 3 bits (priorité 802.1p) · **CFI** 1 bit · **VID** 12 bits (0–4095).

@@ ch=reseaux-locaux
PVID
@back
*Port VLAN IDentifier* : VLAN par défaut d’un port 802.1Q, où vont les trames **non étiquetées** reçues.

@@ ch=reseaux-locaux
Trunk
@back
Lien qui transporte les trames étiquetées de **plusieurs VLAN** (switch ↔ switch ou switch ↔ routeur).

@@ ch=reseaux-locaux
Créer le VLAN 200 sur eth0 sous Linux
@back
`ip link add link eth0 name vlan200 type vlan id 200` puis `ip link set dev vlan200 up` et `ip addr add ...`.

@@ ch=adressage
Nombre de machines utilisables dans un /n
@back
$2^{32-n} - 2$ (on retire l’adresse réseau et le broadcast). /24 → 254, /26 → 62, /27 → 30, /30 → 2.

@@ ch=adressage
Adresse réseau et broadcast de `A/n`
@back
Réseau = `A ET masque` (bits machine à 0) ; broadcast = bits machine à 1.

@@ ch=adressage
Méthode du « nombre magique »
@back
Taille de bloc = $256 -$ valeur du masque dans l’octet concerné. /26 → 64 : sous-réseaux à 0, 64, 128, 192.

@@ ch=adressage
Réseaux privés RFC 1918
@back
`10.0.0.0/8` · `172.16.0.0/12` (172.16 → 172.31) · `192.168.0.0/16`.

@@ ch=adressage
Longest match
@back
Parmi les routes qui correspondent, on prend celle au **préfixe le plus long** (la plus spécifique). La route par défaut /0 en dernier.

@@ ch=adressage
VLSM vs CIDR
@back
Même idée (masques variables). **VLSM** : découpage interne. **CIDR** : agrégation de blocs par les FAI, **visible de l’extérieur**.

@@ ch=adressage
Activer le routage sous Linux
@back
`sysctl -w net.ipv4.ip_forward=1` (temporaire) ; `net.ipv4.ip_forward = 1` dans `/etc/sysctl.conf` + `sysctl -p` (permanent).

@@ ch=adressage
Ajouter une route et la passerelle (iproute2)
@back
`ip route add 10.0.0.0/24 via 192.168.1.254` · `ip route add default via 192.168.0.254`.

@@ ch=adressage
Préfixe /31
@back
Liaison **point à point** entre deux routeurs : 2 adresses, pas de réseau ni broadcast.

@@ ch=virtualisation
Créer deux hôtes netns reliés par un switch (étapes)
@back
`ip netns add h1/h2` → `ovs-vsctl add-br s1` → `ip link add h1-eth0 type veth peer name s1-h1` → `ip link set h1-eth0 netns h1` → `ovs-vsctl add-port s1 s1-h1` → activer (root puis netns) → adresses.

@@ ch=virtualisation
Exécuter une commande dans un netns
@back
`ip netns exec <netns> <commande>`, par exemple `ip netns exec h1 ping 10.0.0.2`.

@@ ch=virtualisation
cgroups vs namespaces
@back
**cgroups** : limiter/surveiller les ressources (CPU, mémoire, I/O). **namespaces** : isoler la vue (mount, PID, IPC, UTS, network, user).

@@ ch=services
IGMP
@back
Adhésion/sortie d’un groupe multicast. Protocole IP **2**, **TTL 1**, option *Router Alert*. Un switch fait de l’**IGMP snooping**.

@@ ch=services
mDNS
@back
DNS sans serveur pour le LAN (Bonjour/Avahi) : groupe **224.0.0.251**, port **5353/UDP**, domaine **.local**.

@@ ch=services
Enregistrements DNS essentiels
@back
A (IPv4) · AAAA (IPv6) · PTR (inverse) · CNAME (alias) · MX (courrier, petite valeur = prioritaire) · NS · SOA · TXT (SPF, DKIM) · SRV.

@@ ch=services
Résolution inverse de 193.50.185.1
@back
`dig -x 193.50.185.1` → interroge `1.185.50.193.in-addr.arpa` de type **PTR** (octets inversés).

@@ ch=services
DNS : quels protocoles de transport ?
@back
Port **53** : **UDP** pour les requêtes courtes, **TCP** pour les réponses longues et les transferts de zone.

@@ ch=services
Types ICMP à connaître
@back
0 Echo Reply · 3 Destination Unreachable · 5 Redirect · 8 Echo Request · 11 Time Exceeded.

@@ ch=services
Attaques ICMP de reconnaissance
@back
**ICMP sweep**, **traceroute** (Time Exceeded), **firewalking** (TTL = n+1), **inverse mapping** (echo reply → Host Unreachable), **OS fingerprinting** (Port Unreachable).

@@ ch=services
Attaques ICMP de détournement / DoS
@back
**Redirect** et **router discovery** (MitM), **ping of death**, **ICMP flood / smurf** (broadcast avec la source de la victime), **tunneling ICMP**.

@@ ch=netfilter
Tables Netfilter et leurs chaînes
@back
**filter** : INPUT, FORWARD, OUTPUT · **nat** : PREROUTING, POSTROUTING, OUTPUT · **mangle** : les 5 · **raw** : PREROUTING, OUTPUT.

@@ ch=netfilter
Parcours d’un paquet retransmis
@back
PREROUTING (DNAT) → **routage** → FORWARD (filter) → POSTROUTING (SNAT).

@@ ch=netfilter
Règle d’or de l’ordre des règles
@back
Première règle qui correspond = décision ; sinon la **politique** (`-P`). ACCEPT spécifiques et `ESTABLISHED,RELATED` **avant** les DROP.

@@ ch=netfilter
`-A` / `-I` / `-D` / `-F` / `-P` / `-X` / `-Z`
@back
Ajouter en fin · insérer (position 1 par défaut) · supprimer · vider · politique · supprimer les chaînes utilisateur · remettre les compteurs à zéro.

@@ ch=netfilter
États conntrack
@back
**NEW** (1er paquet) · **ESTABLISHED** (connexion vue dans les deux sens) · **RELATED** (erreur ICMP, données FTP) · **INVALID**.

@@ ch=netfilter
Script d’initialisation d’un firewall
@back
Flush (`-F`, `-t nat -F`, `-X`) → politiques `INPUT/FORWARD DROP`, `OUTPUT ACCEPT` → `-i lo -j ACCEPT` → `ESTABLISHED,RELATED` en INPUT et FORWARD → autorisations `NEW`.

@@ ch=netfilter
DROP vs REJECT
@back
**DROP** : jette en silence (le client attend un timeout). **REJECT** : jette en renvoyant une erreur ICMP.

@@ ch=netfilter
Module limit : `--limit` et `--limit-burst`
@back
`--limit` = rythme de création des jetons d’autorisation ; `--limit-burst` = nombre maximal de jetons stockés. À suivre d’un DROP.

@@ ch=netfilter
connlimit, hashlimit, recent, set
@back
**connlimit** : connexions simultanées par client · **hashlimit** : débit par client (règle positive) · **recent** : liste dynamique d’IP · **set** : appartenance à un ipset.

@@ ch=netfilter
ebtables
@back
Firewall de **niveau 2** sur un pont Linux (avant iptables) : filtrage par protocole, anti-spoofing IP/MAC, NAT de MAC.

@@ ch=netfilter
Durcissement sysctl classique
@back
Pas de forwarding inutile · ignorer echo en broadcast (smurf) · refuser source routing · **SYN cookies** · ignorer/ne pas envoyer ICMP redirect · **rp_filter** · log des martiens.

@@ ch=nat
SNAT vs DNAT
@back
**SNAT** : change la source, en **POSTROUTING** (après routage). **DNAT** : change la destination, en **PREROUTING** (avant routage).

@@ ch=nat
MASQUERADE
@back
SNAT qui prend automatiquement l’adresse **courante** de l’interface de sortie : pour une IP publique dynamique (FAI, DHCP).

@@ ch=nat
Piège du DNAT + FORWARD
@back
La règle FORWARD doit utiliser la **nouvelle** destination : PREROUTING (DNAT) est évalué avant FORWARD.

@@ ch=nat
REDIRECT
@back
DNAT vers le routeur lui-même : proxy transparent (`--dport 80 -j REDIRECT --to-port 3128`).

@@ ch=nat
Formes de NAT
@back
1:1 · 1:N (une privée vers un pool) · N:1 (**masquerading** si c’est l’IP du routeur) · N:N. **PAT** : on traduit aussi les ports.

@@ ch=nat
Table mangle : que modifie-t-on ?
@back
**TOS/DSCP** (priorité), **TTL** (`--ttl-set/dec/inc`), **MARK** (marque interne au noyau, pour tc ou le filtrage après NAT).

@@ ch=nat
Routage asymétrique (annale ex. 3)
@back
Sur R1 : SNAT des paquets de ResA sortant par le lien **lent** avec l’adresse de R1 sur le lien **rapide** → R2 répond par le lien rapide.

@@ ch=tcp
Contrôle de flux vs contrôle de congestion
@back
Flux : protège le **récepteur** (RcvWindow annoncée). Congestion : protège le **réseau**, géré par l’**émetteur** (CongWin). Envoi ≤ min(CongWin, RcvWindow).

@@ ch=tcp
Slow start et congestion avoidance
@back
CongWin < ssthresh : **×2 par RTT** (+1 MSS par ACK). CongWin ≥ ssthresh : **+1 MSS par RTT**.

@@ ch=tcp
Tahoe sur une perte
@back
ssthresh = CongWin/2 ; **CongWin = 1 MSS** ; fast retransmit ; slow start. (Même réaction pour 3 ACK dupliqués et timeout.)

@@ ch=tcp
Reno sur 3 ACK dupliqués
@back
ssthresh = CongWin/2 ; **CongWin = ssthresh** (fast recovery) ; fast retransmit ; croissance linéaire. Sur timeout : comme Tahoe.

@@ ch=tcp
Calcul du timeout TCP
@back
EstimatedRTT = 7/8·EstimatedRTT + 1/8·SampleRTT ; DevRTT = 3/4·DevRTT + 1/4·|Sample − Estimated| ; **Timeout = EstimatedRTT + 4·DevRTT**. Expiration : RTO × 2.

@@ ch=tcp
ECN : les 4 valeurs
@back
00 non-ECT · 10 ECT(0) · 01 ECT(1) · **11 CE** (congestion rencontrée). Le routeur marque au lieu de jeter.

@@ ch=tcp
Débit maximal TCP et BDP
@back
Débit max = **RWIN / RTT**. Fenêtre idéale = **capacité × RTT** (BDP). 100 Mbit/s × 5 ms → 64 ko.

@@ ch=tcp
RTP : champs clés
@back
Sur UDP. **Numéro de séquence** (pertes, ordre) · **timestamp** (gigue, synchro) · **payload type** · **SSRC/CSRC**.

@@ ch=tcp
Tampon de lecture anti-gigue
@back
Le paquet $i$ émis à $t_i$ est joué à $t_i + q$ ; s’il arrive après, il est **ignoré**. Grand $q$ = moins de pertes mais plus de latence.

@@ ch=qos
IntServ vs DiffServ
@back
**IntServ** : réservation par flux (RSVP), grain fin, ne passe pas à l’échelle. **DiffServ** : marquage DSCP + files, gros grain, **dominant**.

@@ ch=qos
Shaping vs policing
@back
**Shaping** : retarder/jeter en **sortie** (ce que fait tc). **Policing** : jeter en **entrée** pour faire ralentir TCP.

@@ ch=qos
Qdiscs classless
@back
pfifo/bfifo · **pfifo_fast** (défaut, 3 bandes TOS) · **TBF** (limite + rafales) · **SFQ** (équité par conversation) · **RED** (rejet précoce aléatoire).

@@ ch=qos
Qdiscs classful
@back
**PRIO** (pfifo_fast configurable) · **CBQ** (temps d’inactivité, imprécis) · **HTB** (rate garanti, ceil plafond, emprunt au parent).

@@ ch=qos
Les 4 étapes HTB
@back
1. `iptables -t mangle ... -j MARK --set-mark 1` · 2. `tc qdisc add ... root handle 1: htb default 10` · 3. `tc class add ... rate ... ceil ...` · 4. `tc filter ... handle 1 fw flowid 1:20`.

@@ ch=qos
HTB : rate = ceil
@back
La classe est **strictement limitée** et ne peut pas emprunter la bande passante libre de son parent.

@@ ch=qos
netem
@back
Simuler un mauvais réseau : `tc qdisc add dev eth0 root netem delay 100ms 75ms` · `loss 0.1%` · `corrupt 0.1%`.

@@ ch=annale
Répartition de l’annale janvier 2022
@back
Ex.1 DNAT + serveur Python UDP (5) · Ex.2 équilibrage CIDR /26 + DNAT (3) · Ex.3 routage asymétrique + SNAT (4) · Ex.4 politique complète + QoS HTB (8).

@@ ch=annale
Serveur UDP Python : les 4 points notés
@back
`socket(AF_INET, SOCK_DGRAM)` · `bind(('', 6677))` · `data, tsap = recvfrom(1024)` avec `ip_m = tsap[0]` · `os.system("iptables ...")` (root).

@@ ch=td1
Préfixe d’une plage / réseau d’une adresse
@back
Bits communs entre première et dernière adresse du bloc complet ; réseau = adresse ET masque (plus grand multiple de la taille du bloc).

@@ ch=td1
Agrégation 172.19.16.0/24 → 172.19.63.0/24
@back
172.19.16.0/20 + 172.19.32.0/19 (un bloc doit être aligné sur sa taille).

@@ ch=td1
Table de routage de R2 (TD 1)
@back
Directs : réseau I, Vente, FAI. Admin/Direction/Prod via 192.168.1.253 (résumables en 96/21 + 104/22). Défaut via 193.50.255.254.

@@ ch=td15
Virtualiser un réseau
@back
`ip netns add` (machine), `ovs-vsctl add-br` (switch), `ip link add … type veth peer name …` (câble), `ip link set … netns`, `ovs-vsctl add-port`, puis adresses, `ip_forward`, routes aller et retour.

@@ ch=td15
Internet et DNS depuis un netns
@back
Lien vers l’espace racine, routes par défaut, `ip_forward` et MASQUERADE dans la racine ; DNS : `/etc/netns/h1/resolv.conf`.

@@ ch=td2
Firewall avec DMZ
@back
Internet → DMZ : services publics (.208:80/443, .209:25) ; DMZ → Internet ; interne → DMZ et Internet ; DMZ ↛ interne ; politique DROP + ESTABLISHED,RELATED.

@@ ch=td2
Trace iptables
@back
`iptables -nvL FORWARD` ; 40 octets/paquet = SYN nu ; REJECT inutile sous une politique DROP (renseigne l’attaquant : nmap closed au lieu de filtered).

@@ ch=td2
SSH contre le brute force
@back
`-m recent --name SSH --set` puis `-m recent --name SSH --update --seconds 60 --hitcount 4 -j DROP` (par source) ; `limit` est global.
