@@ id=ipaddress ch=adressage title="Calculer un sous-réseau avec Python"
Le module standard `ipaddress` fait les calculs d'adressage : adresse de réseau, diffusion, nombre d'hôtes. C'est un bon moyen de **vérifier** un calcul fait à la main (VLSM, masques).

Rappel : pour un préfixe $/p$, il y a $2^{32-p}$ adresses, dont $2^{32-p} - 2$ utilisables (on retire le réseau et la diffusion).

```trou-python
import ipaddress

def resume(cidr):
    reseau = ipaddress.ip_network(cidr, strict=False)   # strict=False : accepte une adresse d'hôte
    return {
        "réseau": str(reseau.network_address),
        "masque": str(reseau.netmask),
        "diffusion": str(reseau.[[broadcast_address]]),
        "hôtes": reseau.num_addresses - [[2]],
        "premier": str(reseau.network_address + 1),
        "dernier": str(reseau.broadcast_address - [[1]]),
    }


print(resume("192.168.10.77/26"))
---test---
r = resume("192.168.10.77/26")
assert r["réseau"] == "192.168.10.64" and r["diffusion"] == "192.168.10.127"
assert r["hôtes"] == 62 and r["masque"] == "255.255.255.192"
assert r["premier"] == "192.168.10.65" and r["dernier"] == "192.168.10.126"
```

@@ id=vlsm ch=td1 title="Découpage VLSM automatique"
Méthode VLSM du TD 1 : on trie les besoins du **plus gros au plus petit**, on donne à chacun le plus petit bloc qui le contient ($2^k - 2 \ge$ hôtes), et on les place les uns à la suite des autres. Commencer par les gros garantit que chaque bloc tombe sur une frontière alignée.

```trou-python
import ipaddress, math

def vlsm(base, besoins):
    """besoins : {nom: nombre d'hôtes}. Renvoie {nom: sous-réseau}."""
    debut = ipaddress.ip_network(base).network_address
    plan = {}
    for nom, hotes in sorted(besoins.items(), key=lambda kv: [[-kv[1]]]):  # du plus gros au plus petit
        taille = 2 ** math.ceil(math.log2(hotes + [[2]]))   # + réseau et diffusion
        prefixe = 32 - int(math.log2(taille))
        plan[nom] = ipaddress.ip_network(f"{debut}/{prefixe}")
        debut = debut + [[taille]]                          # le bloc suivant commence juste après
    return plan


for nom, res in vlsm("172.16.0.0/22", {"A": 300, "B": 100, "C": 50, "D": 2}).items():
    print(nom, res, res.num_addresses - 2, "hôtes")
---test---
plan = vlsm("172.16.0.0/22", {"A": 300, "B": 100, "C": 50, "D": 2})
assert str(plan["A"]) == "172.16.0.0/23"
assert str(plan["B"]) == "172.16.2.0/25"
assert str(plan["C"]) == "172.16.2.128/26"
assert str(plan["D"]) == "172.16.2.192/30"
```

@@ id=firewall ch=netfilter title="Un firewall Netfilter propre"
On construit le firewall d'un routeur : on **vide** tout, on met les politiques par défaut à **DROP** (tout ce qui n'est pas explicitement autorisé est refusé), on autorise le trafic des connexions **déjà établies**, puis on ouvre au cas par cas. Ici : SSH vers le routeur depuis l'administration 172.16.0.0/24 (arrivant par eth0), et le web sortant du LAN 192.168.1.0/24 (eth1) vers Internet (eth0).

```trou-bash
# 1. Repartir de zéro
iptables -F
iptables -X
# 2. Politiques par défaut : on ferme tout ce qui traverse ou arrive
iptables -P INPUT [[DROP]]
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT
# 3. La boucle locale et les réponses aux connexions déjà acceptées
iptables -A INPUT -i [[lo]] -j ACCEPT
iptables -A INPUT -m state --state [[ESTABLISHED,RELATED ‖ RELATED,ESTABLISHED]] -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
# 4. SSH vers le routeur, seulement depuis l'administration
iptables -A [[INPUT]] -i eth0 -p tcp -s 172.16.0.0/24 --dport [[22]] -m state --state NEW -j ACCEPT
# 5. Le LAN peut ouvrir des connexions web vers Internet
iptables -A [[FORWARD]] -i eth1 -o eth0 -p tcp -s 192.168.1.0/24 --dport 443 -m state --state [[NEW]] -j ACCEPT
```

@@ id=nat ch=nat title="NAT sortant et redirection de port"
Deux usages classiques de la table `nat` :
- **SNAT / MASQUERADE** (chaîne POSTROUTING, après le routage) : les machines du LAN sortent avec l'adresse publique du routeur ;
- **DNAT** (chaîne PREROUTING, avant le routage) : un port public du routeur est redirigé vers un serveur interne. Il faut aussi **autoriser** ce trafic dans FORWARD, avec l'adresse **après** traduction.

```trou-bash
# LAN 192.168.1.0/24 derrière eth1 ; Internet sur eth0 (adresse publique dynamique)
iptables -t nat -A [[POSTROUTING]] -s 192.168.1.0/24 -o eth0 -j [[MASQUERADE]]

# Le port 8022 du routeur est redirigé vers le SSH du serveur 192.168.1.10
iptables -t nat -A [[PREROUTING]] -i eth0 -p tcp --dport 8022 -j [[DNAT]] --to-destination 192.168.1.10:22
# Le filtrage voit le paquet APRÈS le DNAT : adresse et port internes
iptables -A FORWARD -i eth0 -o eth1 -p tcp -d [[192.168.1.10]] --dport [[22]] -m state --state NEW -j ACCEPT

# Sans cette ligne, le routeur ne transmet aucun paquet d'une interface à l'autre
sysctl -w net.ipv4.[[ip_forward]]=1
```

@@ id=netns ch=virtualisation title="Deux hôtes virtuels reliés par un câble veth"
Un **namespace réseau** est une pile réseau isolée (ses interfaces, ses routes, son firewall) : un « hôte » virtuel. Une paire **veth** est un câble virtuel à deux bouts. Méthode du cours : créer les hôtes, créer le câble, mettre un bout dans chaque hôte, activer les interfaces, adresser, tester.

```trou-bash
ip netns [[add]] h1
ip netns add h2
# Le câble : deux interfaces reliées entre elles
ip link add h1-eth0 type [[veth]] peer name h2-eth0
# Un bout dans chaque hôte
ip link set h1-eth0 [[netns]] h1
ip link set h2-eth0 netns h2
# Activer (une interface est créée « down »)
ip netns exec h1 ip link set dev h1-eth0 [[up]]
ip netns exec h2 ip link set dev h2-eth0 up
# Adresses dans le même réseau
ip netns [[exec]] h1 ip a add dev h1-eth0 10.0.0.1/24
ip netns exec h2 ip a add dev h2-eth0 10.0.0.2/24
# Test depuis h2
ip netns exec h2 ping -c 1 [[10.0.0.1]]
```

@@ id=htb ch=qos title="Partager un débit avec HTB"
On veut limiter la sortie eth1 à 100 Mbit/s, garantir 60 Mbit/s au trafic général (qui peut emprunter jusqu'à 100), et plafonner strictement SMTP à 40 Mbit/s. Le trafic SMTP est **marqué** par iptables (table mangle), puis le filtre `fw` envoie les paquets marqués dans la bonne classe.

```trou-bash
tc qdisc del dev eth1 root 2>/dev/null
# Racine HTB ; tout ce qui n'est pas classé va dans 1:10
tc qdisc add dev eth1 root handle 1: [[htb]] default [[10]]
tc class add dev eth1 parent 1:   classid 1:1  htb rate 100mbit
tc class add dev eth1 parent 1:1  classid 1:10 htb rate 60mbit [[ceil]] 100mbit   # peut emprunter
tc class add dev eth1 parent 1:1  classid 1:20 htb rate 40mbit ceil [[40mbit]]    # plafond strict
# Marquer SMTP, puis envoyer la marque 1 dans la classe 1:20
iptables -t [[mangle]] -A FORWARD -o eth1 -p tcp --dport 25 -j MARK --set-mark 1
tc filter add dev eth1 parent 1: protocol ip prio 10 handle 1 fw flowid [[1:20]]
```
