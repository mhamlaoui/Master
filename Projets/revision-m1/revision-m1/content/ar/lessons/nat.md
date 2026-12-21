## Pourquoi le NAT

Il n’y a plus d’adresses IPv4 publiques libres. Le **NAT** (*Network Address Translation*) réécrit les adresses IP des paquets qui traversent un routeur, ce qui permet de **partager** une adresse publique entre de nombreuses machines en adressage privé (RFC 1918 : `10/8`, `172.16/12`, `192.168/16`). C’est le fonctionnement des box Internet.

Effet secondaire utile : les machines internes ne sont **pas joignables directement** depuis Internet, sauf configuration explicite du routeur.

Pour fonctionner, le routeur NAT doit garder la trace de **toutes** les connexions TCP et UDP qui le traversent (adresses, ports, protocole, état, délais) afin de traduire les réponses en sens inverse : c’est le **connection tracking**, le même mécanisme que le firewall stateful.

## Les formes de traduction

- **1:1** : une adresse privée ↔ une adresse publique ;
- **1:N** : une adresse privée est traduite, connexion par connexion, vers une adresse prise dans un ensemble (vie privée) ;
- **N:1** : plusieurs adresses privées vers une seule publique ; si c’est l’adresse du routeur, on parle de **masquerading** ;
- **N:N** : plusieurs privées vers un ensemble de publiques.

Le **PAT** (*Port Address Translation*) change aussi les **ports** : en N:1, deux machines internes qui utilisent le même port source sont distinguées par un port différent côté public ; en DNAT, on peut rediriger vers un port différent du port demandé.

## SNAT : modifier la source

> [!def] SNAT (Source NAT)
> Réécriture de l’adresse **source**, dans la chaîne **POSTROUTING** de la table nat, c’est-à-dire **après** la décision de routage : on connaît alors l’interface de sortie et on peut mettre l’adresse par laquelle le routeur sera joint en retour.

Sans SNAT, une connexion d’une machine privée vers Internet est impossible : les réponses ne seraient pas routables vers une adresse privée.

Trois variantes :

```bash
# SNAT statique : adresse publique fixe
iptables -t nat -A POSTROUTING -s 192.168.1.0/24 -o eth1 -j SNAT --to-source 1.2.3.1

# SNAT dynamique : un ensemble d’adresses (la moins récemment utilisée ou au hasard)
iptables -t nat -A POSTROUTING -s 192.168.1.0/24 -o eth1 -j SNAT --to-source 1.2.3.1-1.2.3.10

# MASQUERADE : l’adresse courante de l’interface de sortie (IP attribuée par le FAI, DHCP)
iptables -t nat -A POSTROUTING -s 192.168.1.0/24 -o eth1 -j MASQUERADE
```

```svg SNAT : à l’aller, le routeur remplace la source privée par son adresse publique et note la connexion ; au retour, il remet l’adresse privée
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 265" width="740"><defs><marker id="ah-ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="150" height="60" rx="4" class="box"/><text x="95" y="65" text-anchor="middle">PC privé</text><text x="95" y="85" text-anchor="middle" class="small mono">192.168.1.3</text><rect x="295" y="30" width="150" height="80" rx="4" class="acc"/><text x="370" y="62" text-anchor="middle">routeur NAT</text><text x="370" y="82" text-anchor="middle" class="small mono">public : 1.1.1.1</text><rect x="570" y="40" width="150" height="60" rx="4" class="box"/><text x="645" y="65" text-anchor="middle">serveur web</text><text x="645" y="85" text-anchor="middle" class="small mono">2.2.2.2</text><path d="M170,150 L293,150" class="ln" marker-end="url(#ah-ar1)"/><text x="231.5" y="128" text-anchor="middle" class="small mono ">src 192.168.1.3:5000</text><text x="231.5" y="143" text-anchor="middle" class="small mono ">dst 2.2.2.2:80</text><path d="M445,150 L568,150" class="ln" marker-end="url(#ah-ar1)"/><text x="506.5" y="128" text-anchor="middle" class="small mono t-ko">src 1.1.1.1:5000</text><text x="506.5" y="143" text-anchor="middle" class="small mono t-ko">dst 2.2.2.2:80</text><path d="M570,215 L447,215" class="ln" marker-end="url(#ah-ar1)"/><text x="508.5" y="193" text-anchor="middle" class="small mono ">src 2.2.2.2:80</text><text x="508.5" y="208" text-anchor="middle" class="small mono ">dst 1.1.1.1:5000</text><path d="M295,215 L172,215" class="ln" marker-end="url(#ah-ar1)"/><text x="233.5" y="193" text-anchor="middle" class="small mono t-ko">src 2.2.2.2:80</text><text x="233.5" y="208" text-anchor="middle" class="small mono t-ko">dst 192.168.1.3:5000</text><text x="370" y="140" text-anchor="middle" class="small t-ko">SNAT</text><text x="370" y="205" text-anchor="middle" class="small t-ko">retour : le conntrack</text><text x="370" y="220" text-anchor="middle" class="small t-ko">défait la traduction</text><text x="370" y="255" text-anchor="middle" class="small">en rouge : ce que le routeur a réécrit (POSTROUTING à l’aller, automatique au retour)</text></svg>
```

> [!ex] Ce qui se passe
> `192.168.1.3` ouvre une connexion vers `2.2.2.2`. Le routeur remplace la source par `1.1.1.1`, son adresse publique de sortie, et mémorise la connexion. Quand la réponse revient vers `1.1.1.1`, il réécrit automatiquement la destination en `192.168.1.3`.

## DNAT : modifier la destination

> [!def] DNAT (Destination NAT)
> Réécriture de l’adresse (et éventuellement du port) de **destination**, dans la chaîne **PREROUTING**, **avant** la décision de routage : le noyau route ensuite le paquet vers la nouvelle destination.

Sans DNAT, une connexion initiée depuis Internet vers une machine privée est impossible, ce qui est une bonne protection. On s’en sert pour publier un serveur interne : c’est le **port forwarding**.

```bash
# Les connexions SSH arrivant sur le port 65521 du routeur vont vers le serveur interne
iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 65521 \
         -j DNAT --to-destination 192.168.1.3:22
# Et il faut l’autoriser à traverser (nouvelle destination !)
iptables -A FORWARD -i eth1 -p tcp -d 192.168.1.3 --dport 22 -m state --state NEW -j ACCEPT
```

```svg DNAT (port forwarding) : le client vise le port 65521 du routeur, qui réécrit la destination vers le serveur interne avant de router
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 212" width="740"><defs><marker id="ah-ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="150" height="60" rx="4" class="box"/><text x="95" y="65" text-anchor="middle">client Internet</text><text x="95" y="85" text-anchor="middle" class="small mono">2.2.2.2</text><rect x="295" y="30" width="150" height="80" rx="4" class="acc"/><text x="370" y="62" text-anchor="middle">routeur NAT</text><text x="370" y="82" text-anchor="middle" class="small mono">public : 1.1.1.1</text><rect x="570" y="40" width="150" height="60" rx="4" class="box"/><text x="645" y="65" text-anchor="middle">serveur SSH interne</text><text x="645" y="85" text-anchor="middle" class="small mono">192.168.1.3</text><path d="M170,150 L293,150" class="ln" marker-end="url(#ah-ar2)"/><text x="231.5" y="128" text-anchor="middle" class="small mono ">src 2.2.2.2:40000</text><text x="231.5" y="143" text-anchor="middle" class="small mono ">dst 1.1.1.1:65521</text><path d="M445,150 L568,150" class="ln" marker-end="url(#ah-ar2)"/><text x="506.5" y="128" text-anchor="middle" class="small mono t-ko">src 2.2.2.2:40000</text><text x="506.5" y="143" text-anchor="middle" class="small mono t-ko">dst 192.168.1.3:22</text><text x="370" y="140" text-anchor="middle" class="small t-ko">DNAT</text><text x="370" y="185" text-anchor="middle" class="small">PREROUTING : la destination change AVANT le routage,</text><text x="370" y="202" text-anchor="middle" class="small">donc la règle FORWARD doit viser 192.168.1.3:22</text></svg>
```

Les réponses de `192.168.1.3` sont automatiquement ré-écrites avec la source publique du routeur grâce au conntrack.

### Full NAT et « DMZ » des box

Le **full NAT** (*full cone NAT*) associe toujours la même adresse publique à la même adresse privée, dans les deux sens. Les box appellent souvent « DMZ » le fait de rediriger **tout** le trafic entrant non sollicité vers une seule machine interne.

### Proxy transparent : REDIRECT

```bash
iptables -t nat -A PREROUTING -s 192.168.1.0/24 -p tcp --dport 80 -j REDIRECT --to-port 3128
```

`REDIRECT` est un DNAT vers le routeur lui-même : les requêtes web passent par le proxy (cache, filtrage de contenus) installé sur le routeur, même si les navigateurs ne sont pas configurés pour.

### Une utilisation atypique

Un service n’écoute que sur `127.0.0.1:9200`. On l’expose quand même :

```bash
sysctl -w net.ipv4.conf.all.route_localnet=1
iptables -t nat -A PREROUTING -p tcp --dport 4000 -j DNAT --to 127.0.0.1:9200
```

Sans `route_localnet`, le noyau jette le paquet comme « martien » (venu de l’extérieur avec une destination en 127/8).

## La table mangle

La table **mangle** modifie certains champs :

- **TOS / DSCP** : changer la priorité du datagramme pour que les routeurs suivants appliquent une QoS (`-j DSCP --set-dscp-class EF`) ;
- **TTL** : `--ttl-set`, `--ttl-dec`, `--ttl-inc`. Diminuer le TTL empêche certains paquets de sortir, l’augmenter masque le passage par le routeur (`-j TTL --ttl-inc 1`) ;
- **MARK** : poser une **marque interne au noyau** sur le paquet.

> [!def] La marque (fwmark)
> `-j MARK --set-mark 1` associe une valeur au paquet pendant son parcours dans la pile TCP/IP. Elle **n’est pas écrite dans l’en-tête** : elle n’existe que dans le noyau local. On s’en sert pour diriger le paquet vers une classe de QoS (`tc filter ... handle 1 fw`) ou pour le sélectionner plus tard alors que le NAT a modifié ses adresses (mangle passe avant nat en PREROUTING).

## Classer les flux pénibles : le P2P

Les protocoles pair-à-pair changent de ports et d’interlocuteurs, et consomment beaucoup de débit. Pour les identifier, il faut regarder le **contenu** des paquets (*Deep Packet Inspection*) : module `string`, ancien **Layer-7 filter** (abandonné à cause des débits), **IPP2P**. On préfère ensuite les **ralentir** par la QoS plutôt que de les jeter.

## Les cas types de l’annale

### DNAT d’une connexion HTTPS

```bash
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 10.0.0.25 --dport 443 \
         -j DNAT --to-destination 164.81.2.34:443
iptables -I FORWARD 1 -i eth0 -o eth1 -p tcp -s 10.0.0.25 -d 164.81.2.34 --dport 443 -j ACCEPT
```

### Équilibrage de charge statique par groupe de sources

```bash
# 193.50.185.0/24 découpé en 4 /26, chaque groupe vers un serveur
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.0/26 -d 132.67.89.118 --dport 80 \
         -j DNAT --to-destination 132.67.89.119:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.64/26 -d 132.67.89.118 --dport 80 \
         -j DNAT --to-destination 132.67.89.120:80
# ... .128/26 vers .121, .192/26 vers .122
iptables -A FORWARD -i eth0 -o eth1 -p tcp -s 193.50.185.0/24 --dport 80 -j ACCEPT
```

### Routage asymétrique par SNAT

Pour que les réponses reviennent par un autre lien (plus rapide) que l’aller, R1 remplace la source des paquets qui partent par le lien lent par **sa propre adresse sur le lien rapide** ; R2 répond à cette adresse, qu’il joint directement par le lien rapide. Aucune modification de la table de routage de R2 n’est nécessaire.

```bash
iptables -t nat -A POSTROUTING -s 164.81.10.0/24 -o eth2 -j SNAT --to-source 172.16.0.254
```

> [!exam] À retenir
> - DNAT → PREROUTING (avant routage) ; SNAT et MASQUERADE → POSTROUTING (après routage).
> - MASQUERADE = SNAT avec l’adresse courante de l’interface de sortie (IP dynamique).
> - REDIRECT = DNAT vers le routeur lui-même (proxy transparent).
> - La marque MARK reste dans le noyau ; elle sert à tc et au filtrage après NAT.
