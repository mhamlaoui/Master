## Méthode pour un sujet iptables

1. **Dessiner la topologie** : réseaux, interfaces (`eth0` interne, `eth1` externe…), adresses des routeurs, passerelle du FAI.
2. **Identifier la chaîne** pour chaque besoin :
   - connexion **vers le routeur lui-même** (SSH sur R) → `INPUT` ;
   - trafic qui **traverse** le routeur → `FORWARD` ;
   - changer la **destination** (redirection, port forwarding, DNS forcé) → `-t nat PREROUTING ... -j DNAT` ;
   - changer la **source** (accès Internet depuis du privé, routage asymétrique) → `-t nat POSTROUTING ... -j SNAT/MASQUERADE` ;
   - **marquer** pour la QoS → `-t mangle ... -j MARK`.
3. **Initialiser** : flush, politiques DROP, loopback, `ESTABLISHED,RELATED`.
4. **Une règle `NEW` par flux autorisé**, en précisant interfaces, protocole, ports.
5. **Vérifier l’ordre** et, après un DNAT, la nouvelle destination dans FORWARD.
6. Indiquer pour chaque règle le **numéro de la politique** qu’elle traite (c’est demandé).

## Exercice 1 — DNAT piloté par un serveur UDP (5 pts)

> [!enonce] Exercice 1 (examen de janvier 2022)
> Écrire un programme réalisant le contrôle de la redirection des connexions HTTPS d’une machine donnée : le serveur de contrôle S, basé sur UDP, s’exécute sur le routeur R (port 6677) ; une machine M lui envoie un paquet UDP contenant l’adresse IP du serveur vers lequel elle veut être redirigée ; S obtient l’adresse de M depuis le TSAP d’origine du paquet, extrait l’adresse du serveur du contenu, et configure le firewall de R pour rediriger les connexions HTTPS de M vers ce serveur. R relie le réseau 10.0.0.0/24 (eth0) à Internet (eth1).
>
> a. Configuration initiale du firewall de R bloquant toutes les connexions vers l’extérieur depuis 10.0.0.0/24. (1 pt) b. Configuration redirigeant les connexions HTTPS de 10.0.0.25 à destination de R vers le serveur 164.81.2.34. (1 pt) c. Programme Python du serveur S. (3 pts)

Topologie : R a `eth0` sur `10.0.0.0/24` (interne) et `eth1` vers Internet. Un serveur de contrôle S tourne sur R en UDP, port 6677. Une machine M lui envoie, dans le contenu d’un datagramme, l’adresse du serveur vers lequel elle veut être redirigée ; S récupère l’adresse de M dans le **TSAP d’origine** du paquet et configure le firewall.

**a. Bloquer toutes les connexions vers l’extérieur depuis `10.0.0.0/24` (1 pt)**

```bash
iptables -P FORWARD DROP
iptables -A FORWARD -i eth0 -o eth1 -j DROP   # explicite, facultatif
```

Les autorisations futures devront être **insérées avant** ce DROP (`-I`).

**b. Rediriger les connexions HTTPS de `10.0.0.25` vers `164.81.2.34` (1 pt)**

```bash
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 10.0.0.25 --dport 443 \
         -j DNAT --to-destination 164.81.2.34:443
iptables -I FORWARD 1 -i eth0 -o eth1 -p tcp -s 10.0.0.25 -d 164.81.2.34 --dport 443 -j ACCEPT
iptables -I FORWARD 1 -m state --state ESTABLISHED,RELATED -j ACCEPT
```

Le paquet arrive avec la destination R:443 et repart vers `164.81.2.34:443` ; la règle FORWARD utilise donc `164.81.2.34`. Les réponses sont retraduites par le conntrack.

**c. Le programme du serveur S (3 pts)**

```python
#!/usr/bin/python3
import socket, os

PORT_ECOUTE = 6677
BUFSIZE = 1024

# Socket UDP : pas de listen() ni d'accept()
sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(('', PORT_ECOUTE))          # '' = toutes les interfaces de R

while True:
    data, tsap = sock.recvfrom(BUFSIZE)   # tsap = (ip_source, port_source)
    ip_m = tsap[0]                        # adresse de M : dans le TSAP, pas dans le contenu
    ip_serveur = data.decode().strip()    # adresse demandée : dans le contenu

    os.system(f"iptables -t nat -A PREROUTING -i eth0 -p tcp -s {ip_m} --dport 443 "
              f"-j DNAT --to-destination {ip_serveur}:443")
    os.system(f"iptables -I FORWARD 1 -i eth0 -o eth1 -p tcp -s {ip_m} -d {ip_serveur} "
              f"--dport 443 -j ACCEPT")
```

Points notés : `SOCK_DGRAM`, `bind(('', port))`, `recvfrom` qui renvoie `(données, (ip, port))`, `os.system` (droits root nécessaires), `-I FORWARD 1`.

## Exercice 2 — Équilibrage de charge (3 pts)

> [!enonce] Exercice 2
> On veut réaliser de l’équilibrage de charge par configuration du firewall sur le routeur R (eth0 côté 193.50.185.0/24, eth1 côté 132.67.89.0/24) : découper le réseau 193.50.185.0 en 4 groupes d’adresses de même taille ; rediriger les connexions HTTP vers le serveur 132.67.89.118 depuis une machine de chaque groupe vers l’une des 4 adresses 132.67.89.119, .120, .121, .122. Donner la configuration du firewall.

Découper `193.50.185.0` en 4 groupes égaux : $256/4 = 64$ adresses → **/26**. Chaque groupe est redirigé vers l’un des serveurs `132.67.89.119` à `.122` quand il contacte `132.67.89.118` en HTTP.

| Groupe | Sous-réseau | Plage | Serveur |
|---|---|---|---|
| 1 | 193.50.185.0/26 | .0 – .63 | 132.67.89.119 |
| 2 | 193.50.185.64/26 | .64 – .127 | 132.67.89.120 |
| 3 | 193.50.185.128/26 | .128 – .191 | 132.67.89.121 |
| 4 | 193.50.185.192/26 | .192 – .255 | 132.67.89.122 |

```bash
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.0/26   -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.119:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.64/26  -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.120:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.128/26 -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.121:80
iptables -t nat -A PREROUTING -i eth0 -p tcp -s 193.50.185.192/26 -d 132.67.89.118 --dport 80 -j DNAT --to-destination 132.67.89.122:80
iptables -A FORWARD -i eth0 -o eth1 -p tcp -s 193.50.185.0/24 --dport 80 -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
```

Les groupes étant disjoints, l’ordre des règles DNAT n’a pas d’importance. L’équilibrage est **statique** : un client va toujours vers le même serveur.

## Exercice 3 — Routage asymétrique (4 pts)

> [!enonce] Exercice 3
> Deux routeurs R1 et R2 relient ResA (164.81.10.0/24, derrière R1), ResB (10.0.0.0/24) et ResC (172.16.0.0/24), deux réseaux qui relient R1 et R2, et ResD (201.20.18.0/24, vers Internet, derrière R2 ; routeur du FAI 201.20.18.254). ResC est plus rapide que ResB ; le trafic de ResA passe par défaut par ResB ; seul le trafic TCP est autorisé depuis ResA vers ResD et Internet.
>
> a. Donner la table de routage et la configuration du firewall de R1 et R2. (2 pts) b. Donner une méthode utilisant le firewall permettant au trafic TCP de ResA vers ResD de passer à l’aller par ResB et au retour par ResC. (2 pts)

- ResA `164.81.10.0/24` derrière R1 (`eth0` = `.254`) ;
- ResB `10.0.0.0/24`, lien **lent** : R1 `eth2` = `10.0.0.254`, R2 `eth2` = `10.0.0.253` ;
- ResC `172.16.0.0/24`, lien **rapide** : R1 `eth1` = `172.16.0.254`, R2 `eth0` = `172.16.0.253` ;
- ResD `201.20.18.0/24` vers Internet : R2 `eth1` = `201.20.18.35`, FAI `201.20.18.254`.

Contraintes : le trafic de ResA passe par défaut par ResB ; seul TCP est autorisé de ResA vers ResD et Internet.

**a. Tables de routage**

| R1 : destination | Passerelle | Interface |
|---|---|---|
| 164.81.10.0/24 | direct | eth0 |
| 172.16.0.0/24 | direct | eth1 |
| 10.0.0.0/24 | direct | eth2 |
| défaut | 10.0.0.253 | eth2 (via ResB) |

| R2 : destination | Passerelle | Interface |
|---|---|---|
| 172.16.0.0/24 | direct | eth0 |
| 201.20.18.0/24 | direct | eth1 |
| 10.0.0.0/24 | direct | eth2 |
| 164.81.10.0/24 | 10.0.0.254 | eth2 |
| défaut | 201.20.18.254 | eth1 |

*Comment lire ces tables.* Chaque routeur connaît directement les trois réseaux sur lesquels il a une interface. Il ne lui manque que les réseaux situés **derrière l’autre** routeur :

- R1 ne connaît pas ResD ni Internet : une route **par défaut via R2**, et comme le trafic de ResA doit passer par défaut par ResB, la passerelle est l’adresse de R2 **sur ResB** (10.0.0.253) ;
- R2 ne connaît pas ResA : une route vers 164.81.10.0/24 via R1 sur ResB (10.0.0.254), et sa route par défaut vers le FAI.

**Les firewalls.** Seul TCP est autorisé de ResA vers ResD et Internet. On met une politique DROP sur FORWARD, on laisse passer les paquets des connexions établies, et on n’autorise que le premier paquet TCP venant de ResA :

```bash
# R1 : ce qui vient de ResA (eth0) et part vers ResB (eth2)
iptables -P FORWARD DROP
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth0 -o eth2 -p tcp -s 164.81.10.0/24 -m state --state NEW -j ACCEPT

# R2 : ce qui arrive de ResB (eth2) et part vers ResD / Internet (eth1)
iptables -P FORWARD DROP
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth2 -o eth1 -p tcp -s 164.81.10.0/24 -m state --state NEW -j ACCEPT
```

Un paquet UDP ou ICMP de ResA ne correspond à aucune règle ACCEPT : la politique DROP le jette. Les réponses TCP reviennent grâce à la règle ESTABLISHED.

**b. Aller par ResB, retour par ResC**

Par défaut R2 renvoie les réponses vers ResA par `10.0.0.254`, donc par ResB. Astuce : sur R1, on fait un **SNAT** des paquets de ResA qui sortent par `eth2` avec **l’adresse de R1 sur ResC** :

```bash
iptables -t nat -A POSTROUTING -s 164.81.10.0/24 -o eth2 -j SNAT --to-source 172.16.0.254
```

R2 voit des paquets venant de `172.16.0.254`, adresse qu’il joint **directement** par son interface `eth0` sur ResC : les réponses reviennent par le lien rapide, et R1 « dé-SNAT » vers la machine de ResA. On a obtenu l’asymétrie **sans toucher à la table de routage de R2**.

## Exercice 4 — Politique de sécurité complète (8 pts)

> [!enonce] Exercice 4
> Le routeur R relie ResA (172.16.0.0/24, eth0 = 172.16.0.254) et ResB (193.50.185.0/24, eth1 = 193.50.185.42) ; le routeur du FAI est 193.50.185.254. Politique de sécurité : i. le routeur est accessible en SSH uniquement depuis ResA ; ii. le trafic de ResA en HTTP, HTTPS et SMTP est autorisé vers Internet ; iii. tout trafic DNS est redirigé vers 1.1.1.1 ; iv. tout le reste est bloqué.
>
> a. Configuration de routage de R. (1 pt) b. Configuration du firewall, en indiquant le numéro de la règle de politique traitée par chaque règle. (4 pts) c. On veut limiter le trafic général en sortie de ResA à 100 Mbit/s par défaut et à 40 Mbit/s pour le SMTP : comment faire ? (3 pts)

ResA `172.16.0.0/24` (R `eth0` = `172.16.0.254`), ResB `193.50.185.0/24` (R `eth1` = `193.50.185.42`), FAI `193.50.185.254`.

**a. Routage** : les deux réseaux sont directement connectés ; il reste la route par défaut :

```bash
ip route add default via 193.50.185.254 dev eth1
```

**b. Firewall**

```bash
# Init + politique IV (tout le reste bloqué)
iptables -F; iptables -t nat -F; iptables -t mangle -F; iptables -X
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT   -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT

# I. SSH vers R uniquement depuis ResA (INPUT : c’est le routeur lui-même)
iptables -A INPUT -i eth0 -p tcp -s 172.16.0.0/24 --dport 22 -m state --state NEW -j ACCEPT

# III. Tout le DNS redirigé vers 1.1.1.1 (UDP et TCP), puis autorisé à traverser
iptables -t nat -A PREROUTING -i eth0 -p udp --dport 53 -j DNAT --to-destination 1.1.1.1:53
iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 53 -j DNAT --to-destination 1.1.1.1:53
iptables -A FORWARD -i eth0 -o eth1 -p udp -d 1.1.1.1 --dport 53 -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth0 -o eth1 -p tcp -d 1.1.1.1 --dport 53 -m state --state NEW -j ACCEPT

# II. HTTP, HTTPS, SMTP de ResA vers Internet
for port in 80 443 25; do
  iptables -A FORWARD -i eth0 -o eth1 -p tcp -s 172.16.0.0/24 --dport $port -m state --state NEW -j ACCEPT
done

# ResA est en adressage privé : NAT sortant
iptables -t nat -A POSTROUTING -s 172.16.0.0/24 -o eth1 -j MASQUERADE
```

**Ce que chaque règle traite** (demandé par l’énoncé) : l’initialisation et les politiques DROP réalisent la règle **iv** (tout le reste est bloqué) ; la règle INPUT sur le port 22 réalise la règle **i** (SSH vers le routeur lui-même, donc dans INPUT, et seulement depuis ResA par `eth0`) ; les DNAT et les deux FORWARD vers 1.1.1.1 réalisent la règle **iii** (on change la destination en PREROUTING, puis on autorise la **nouvelle** destination dans FORWARD) ; la boucle sur 80, 443 et 25 réalise la règle **ii**. Le MASQUERADE n’est pas une règle de sécurité : ResA est en adressage privé, il faut traduire la source pour sortir sur Internet.

**c. Limiter le débit.** On utilise `tc` avec un ordonnanceur **HTB** (voir le chapitre QoS). Deux points de méthode :

- `tc` agit sur le trafic **sortant** d’une interface : le trafic qui sort de ResA vers Internet sort de R par **`eth1`**, c’est là qu’on le configure ;
- pour reconnaître le SMTP, on **marque** ses paquets dans la table `mangle`, puis un filtre `tc` envoie les paquets marqués dans une classe dédiée.

```bash
# 1. Marquer le trafic SMTP (port 25) venant de ResA
iptables -t mangle -A FORWARD -i eth0 -o eth1 -p tcp --dport 25 -j MARK --set-mark 1

# 2. Ordonnanceur HTB sur eth1 ; ce qui n'est pas classé va dans la classe 1:10
tc qdisc add dev eth1 root handle 1: htb default 10

# 3. Classe mère : 100 Mbit/s au total
tc class add dev eth1 parent 1:  classid 1:1  htb rate 100mbit ceil 100mbit
# 4. Trafic général : 60 Mbit/s garantis, jusqu'à 100 si la bande est libre
tc class add dev eth1 parent 1:1 classid 1:10 htb rate 60mbit  ceil 100mbit
# 5. SMTP : 40 Mbit/s, sans dépasser 40
tc class add dev eth1 parent 1:1 classid 1:20 htb rate 40mbit  ceil 40mbit

# 6. Les paquets marqués 1 vont dans la classe SMTP
tc filter add dev eth1 parent 1: protocol ip handle 1 fw flowid 1:20
```

Le total ne peut jamais dépasser 100 Mbit/s (plafond de la classe mère), et le SMTP ne peut jamais dépasser 40 Mbit/s (`ceil 40mbit`).

> [!exam] Les 6 pièges de l’annale
> 1. Ordre des règles : `ESTABLISHED,RELATED` et ACCEPT spécifiques avant les DROP.
> 2. Après DNAT en PREROUTING, FORWARD filtre sur la **nouvelle** destination.
> 3. DNAT → PREROUTING.
> 4. SNAT → POSTROUTING.
> 5. MASQUERADE = SNAT dynamique pour une IP fournie par le FAI.
> 6. `tc` agit en sortie : configurer l’interface vers Internet.
