## Pourquoi virtualiser pour apprendre le réseau

Pour expérimenter l’administration réseau, il faut plusieurs machines, des switches, des routeurs. Trois approches :

| Plateforme | Avantages | Inconvénients |
|---|---|---|
| Matériel réel | rapide, « réel » | coûteux, difficile à partager et à reconfigurer, impossible d’avoir tous les constructeurs |
| Simulateur | peu coûteux, flexible, temps artificiel accéléré | ne reproduit pas le vrai système d’exploitation, pas toujours interactif |
| Émulateur | peu coûteux, flexible, assez réel, interactif | plus lent que le matériel, résultats parfois faussés quand on multiplexe beaucoup de communications |

**Virtualisation complète** : deux VM (VirtualBox), chacune avec son noyau et son système (environ 10 Go par VM), reliées par un switch virtuel. Lourd.

**Virtualisation légère** : une seule machine Linux, plusieurs **espaces de noms réseau** et un switch logiciel. Chaque espace de noms a sa propre pile TCP/IP, mais tous partagent le même noyau.

## Les espaces de noms réseau (netns)

> [!def] Network namespace
> Copie indépendante de la pile réseau du noyau : interfaces, adresses, table de routage, règles de firewall, sockets. L’espace de noms **root** est celui de la machine elle-même. Deux netns supplémentaires donnent donc 3 piles TCP/IP sur une seule machine.

Les briques de base :

```bash
ip link add toto type dummy                    # interface factice
ip link add veth0 type veth peer name veth1    # lien virtuel à deux extrémités
ovs-vsctl add-br mon_switch                    # switch Open vSwitch
ovs-vsctl add-port mon_switch veth1            # brancher une extrémité au switch
sysctl -w net.ipv4.conf.all.forwarding=1       # fonction routeur
iptables -t nat -A POSTROUTING -s 10.0.0.0/24 -j MASQUERADE   # NAT
```

Un lien **veth** se comporte comme un câble Ethernet : ce qui entre par une extrémité sort par l’autre.

## Construire deux hôtes reliés par un switch

```bash
sudo -s
ip netns add h1                               # deux « hôtes »
ip netns add h2
ovs-vsctl add-br s1                           # le switch
ip link add h1-eth0 type veth peer name s1-h1 # les câbles
ip link add h2-eth0 type veth peer name s1-h2
ip link set h1-eth0 netns h1                  # une extrémité dans chaque hôte
ip link set h2-eth0 netns h2
ovs-vsctl add-port s1 s1-h1                   # l’autre extrémité sur le switch
ovs-vsctl add-port s1 s1-h2
ip link set dev s1-h1 up                      # activer côté root
ip link set dev s1-h2 up
ip netns exec h1 ip link set dev h1-eth0 up   # activer côté hôtes
ip netns exec h2 ip link set dev h2-eth0 up
ip netns exec h1 ip a add dev h1-eth0 10.0.0.1/24   # couche 3
ip netns exec h2 ip a add dev h2-eth0 10.0.0.2/24
ip netns exec h2 ping -c 1 10.0.0.1           # test
```

```svg Ce que construit le script : deux espaces de noms réseau (les « hôtes »), chacun relié au switch par une paire veth
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 160" width="700"><rect x="20" y="30" width="140" height="90" rx="8" class="box2"/><text x="90" y="50" text-anchor="middle" class="small">netns h1</text><rect x="55" y="80" width="70" height="26" rx="4" class="box"/><text x="90" y="98" text-anchor="middle" class="small mono">h1-eth0</text><rect x="540" y="30" width="140" height="90" rx="8" class="box2"/><text x="610" y="50" text-anchor="middle" class="small">netns h2</text><rect x="575" y="80" width="70" height="26" rx="4" class="box"/><text x="610" y="98" text-anchor="middle" class="small mono">h2-eth0</text><rect x="250" y="40" width="200" height="80" rx="8" class="acc"/><text x="350" y="60" text-anchor="middle" class="small">switch OVS s1 (netns root)</text><rect x="265" y="80" width="70" height="26" rx="4" class="box"/><text x="300" y="98" text-anchor="middle" class="small mono">s1-h1</text><rect x="365" y="80" width="70" height="26" rx="4" class="box"/><text x="400" y="98" text-anchor="middle" class="small mono">s1-h2</text><path d="M125,93 L265,93" class="ln-ok" style="stroke-width:3"/><path d="M435,93 L575,93" class="ln-ok" style="stroke-width:3"/><text x="195" y="85" text-anchor="middle" class="small t-ok">veth</text><text x="505" y="85" text-anchor="middle" class="small t-ok">veth</text><text x="350" y="150" text-anchor="middle" class="small">une paire veth = un câble virtuel : ce qui entre par un bout sort par l’autre</text></svg>
```

Points importants :

- `ip netns exec h1 <commande>` exécute une commande dans le netns `h1` ;
- l’interface d’un netns doit être activée **depuis ce netns** ;
- la création du switch et l’ajout d’un port OVS sont **conservés** au redémarrage (le port est recréé quand un veth de même nom réapparaît) ;
- `ovs-vsctl show` et `ovs-ofctl show s1` vérifient la configuration du switch ;
- `tcpdump -i s1-h1` écoute le trafic d’un hôte depuis le netns root : on y voit les requêtes ARP puis les ICMP echo request/reply ;
- `ip link set dev eth0 address 01:02:03:04:05:06` change l’adresse MAC.

> [!ex] Un vrai service dans un netns
> Dans `h2` : `python -m SimpleHTTPServer` (serveur web sur le port 8000). Dans `h1` : `nmap 10.0.0.2` découvre le port `8000/tcp open`. On peut aussi ouvrir un shell utilisateur dans un netns : `ip netns exec h2 sudo -u pef bash`.

Pour donner à un netns sa propre configuration DNS, on monte un autre fichier par-dessus : `mount --bind /home/rezo/resolv.conf /etc/resolv.conf` (valable seulement pour le shell qui a fait le montage).

## Une topologie avec deux routeurs

Pour deux réseaux reliés par deux routeurs (`h1 — s1 — r1 — internet — r2 — s2 — h2`), la démarche est toujours la même :

1. créer les netns (hôtes **et** routeurs) ;
2. créer un switch OVS par réseau indépendant ;
3. créer chaque lien veth, accrocher une extrémité à un netns, l’autre à un switch ;
4. activer les interfaces (root, routeurs, hôtes) ;
5. configurer les adresses ;
6. ajouter les routes sur les routeurs (`ip r add 192.168.20.0/24 via 10.0.0.2`) et la route par défaut sur les hôtes ;
7. activer le forwarding dans les netns routeurs.

On mesure ensuite le débit avec **iperf** (serveur `iperf -s` sur h2, client `iperf -c` sur h1), on limite le débit avec `tc`, on observe le partage entre flux TCP et UDP.

## Le sandboxing sous Linux

Les netns font partie d’une famille d’outils d’isolation des processus, utilisés pour la sécurité (limiter un programme malveillant, isoler des serveurs) et le cloud (partager une machine entre clients) :

- **limites de ressources** : `nofile` (fichiers ouverts), `nproc` (processus), `locks` (verrous) ;
- **cgroups** (*control groups*) : allouer, prioriser, surveiller l’usage du CPU, de la mémoire, des périphériques bloc (blkio, devices) ;
- **namespaces** : *mount* (points de montage), *PID* (identifiants de processus), *IPC* (communications inter-processus), *UTS* (nom d’hôte et de domaine), *network* (pile réseau), *user*.

Les conteneurs (Docker, LXC) combinent exactement ces mécanismes.

> [!exam] À retenir
> - `ip netns add`, `ip link add ... type veth peer name ...`, `ip link set X netns h1`, `ip netns exec h1 ...`, `ovs-vsctl add-br / add-port`.
> - Un netns = une pile TCP/IP complète et indépendante, même noyau.
> - Un netns routeur a besoin du forwarding activé à l’intérieur du netns.
