@@ ch=td2 lv=1 src="TD2"
À quel octet commence l’en-tête IP dans une trame Ethernet ?
@num 14
@x
L’en-tête Ethernet fait 14 octets (sans FCS).

@@ ch=td2 lv=1 src="TD2"
Que vaut le champ type Ethernet `08 06` ?
@ok ARP
@no IPv4
@no IPv6
@no VLAN
@x
0800 = IPv4, 86dd = IPv6.

@@ ch=td2 lv=2 src="TD2" ctx=td2-arp
Dans la trame ARP du TD, le champ opération vaut `00 02`. De quoi s’agit-il ?
@ok D’une réponse ARP
@no D’une requête ARP
@no D’un ARP gratuit
@no D’une requête RARP
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-arp
Quelle est l’adresse IP de l’émetteur de la réponse ARP (C8 09 2C 81) ?
@ans 200.9.44.129
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-arp
Une trame ARP peut-elle avoir traversé un routeur ?
@faux
@x
ARP est limité au lien local.

@@ ch=td2 lv=3 src="TD2" ctx=td2-trames
200.9.41.96 et 200.9.44.129 sont sur le même lien. Quelle est la taille maximale du préfixe du réseau ?
@num 21
@x
41 = 00101 001, 44 = 00101 100 : 21 bits communs.

@@ ch=td2 lv=2 src="TD2" ctx=td2-trames
Le réseau 200.9.40.0/21 respecte-t-il la notion de classe ?
@faux
@x
200 est une classe C (masque naturel /24) ; un /21 regroupe 8 classes C (CIDR).

@@ ch=td2 lv=2 src="TD2" ctx=td2-syn
Le SYN 164.81.10.20 → 200.9.42.89 arrive avec la MAC source 00:08:20:73:18:3c. De qui est-ce la MAC ?
@ok Du routeur du réseau audité
@no De la machine 164.81.10.20, à l’origine du paquet
@no De la machine 200.9.42.89, la destination du paquet
@no Du serveur DNS interrogé pour ce réseau
@x
L’IP source est hors du réseau : la trame a été réémise par le routeur.

@@ ch=td2 lv=2 src="TD2" ctx=td2-syn
Le SYN arrive avec un TTL de 60. Combien de routeurs a-t-il probablement traversés ?
@num 4
@x
Départ à 64 (Linux, macOS).

@@ ch=td2 lv=2 src="TD2" ctx=td2-syn
Quel service propose 200.9.42.89 d’après le SYN vers le port 0x0050 ?
@ok Un serveur web (HTTP)
@no Un serveur SSH d’administration distante
@no Un serveur DNS de résolution de noms
@no Un serveur de messagerie SMTP
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-syn
Le premier octet IP vaut `46`. Que peut-on en déduire ?
@ok L’en-tête IP fait 24 octets : il contient 4 octets d’options
@no Il s’agit d’un datagramme IPv6 directement encapsulé dans de l’IPv4
@no La trame est fragmentée et ce n’est pas le premier morceau
@no Le TTL de ce datagramme vaut 46
@x
IHL = 6 mots de 32 bits.

@@ ch=td2 lv=2 src="TD2" ctx=td2-dns
Quel nom est demandé dans la requête DNS `04 63 6B 6F 69 02 66 72 00` ?
@ans ckoi.fr
@x
Chaque morceau est précédé de sa longueur, 00 termine le nom.

@@ ch=td2 lv=3 src="TD2" ctx=td2-dns
Pourquoi la requête DNS venue de 200.9.35.192 permet-elle de fixer le préfixe à exactement /21 ?
@ok Elle arrive par le routeur, donc 200.9.35.x est hors du réseau : un /20 (32–47) le contiendrait
@no Parce que le TTL observé sur cette requête vaut exactement 63
@no Parce que le protocole DNS fonctionne au-dessus d’UDP
@no Parce que l’option Router Alert force ce préfixe
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-dns
Quelle option IP porte la valeur `94 04 00 00` ?
@ok Router Alert (option 148, RFC 2113)
@no Record Route, qui enregistre les routeurs traversés
@no Timestamp, qui horodate chaque saut du paquet
@no Source Routing
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-fragments
Deux fragments ont la même identification 0x0237, la même source, la même destination et le même protocole. Sont-ils liés ?
@vrai
@x
Ce sont des morceaux du même datagramme.

@@ ch=td2 lv=2 src="TD2" ctx=td2-fragments
Le champ drapeaux/offset vaut `20 01`. Que vaut l’offset en octets ?
@num 8
@x
Offset = 1, en unités de 8 octets ; MF = 1.

@@ ch=td2 lv=3 src="TD2" ctx=td2-fragments
Que révèlent deux fragments de 8 octets découpant l’en-tête TCP d’un SYN de 40 octets ?
@ok Une attaque par petits fragments pour cacher les drapeaux TCP au filtre (RFC 1858)
@no Une MTU anormalement faible configurée sur le lien réseau
@no Une erreur matérielle de la carte réseau émettrice
@no Un transfert HTTPS tout à fait normal
@x
nmap -f produit ce type de fragments.

@@ ch=td2 lv=2 src="TD2"
Comment un firewall moderne se protège-t-il de l’attaque par petits fragments ?
@ok En réassemblant les fragments avant de filtrer (suivi de connexion)
@ok En rejetant les fragments TCP d’offset 1
@no En augmentant la MTU
@no En désactivant ARP
@x

@@ ch=td2 lv=3 src="TD2" ctx=td2-trames
Faites la synthèse de l’audit du TD 2 (trames 1.a, 1.b, 1.c).
@model
- Réseau **200.9.40.0/21** (8 classes C regroupées, hors notion de classe).
- Machines : 200.9.41.96, 200.9.44.129 (réponse ARP), **200.9.42.89** serveur **web** (80/TCP) et **DNS** (53/UDP).
- **Routeur** de MAC 00:08:20:73:18:3c vers Internet (164.81.10.20, TTL 60) et un réseau voisin 200.9.35.0 (TTL 63, un saut).
- Les services 80/TCP et 53/UDP sont joignables de l’extérieur.
