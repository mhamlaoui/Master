### Masques et tailles de blocs

| Préfixe | Masque | Adresses | Hôtes | | Préfixe | Masque | Adresses | Hôtes |
|---|---|---|---|---|---|---|---|---|
| /30 | 255.255.255.252 | 4 | 2 | | /25 | 255.255.255.128 | 128 | 126 |
| /29 | 255.255.255.248 | 8 | 6 | | /24 | 255.255.255.0 | 256 | 254 |
| /28 | 255.255.255.240 | 16 | 14 | | /23 | 255.255.254.0 | 512 | 510 |
| /27 | 255.255.255.224 | 32 | 30 | | /22 | 255.255.252.0 | 1024 | 1022 |
| /26 | 255.255.255.192 | 64 | 62 | | /16 | 255.255.0.0 | 65 536 | 65 534 |

Privées (RFC 1918) : 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. **VLSM** : trier les besoins du plus gros au plus petit, bloc = plus petite puissance de 2 $\ge$ hôtes + 2, placer à la suite. **Agrégation** : plus long préfixe commun.

### Netfilter

| Table | Chaînes | Rôle |
|---|---|---|
| filter | INPUT, FORWARD, OUTPUT | accepter / refuser |
| nat | PREROUTING (DNAT), POSTROUTING (SNAT, MASQUERADE), OUTPUT | traduire les adresses |
| mangle | toutes | modifier (TTL, TOS, MARK) |

Ordre : PREROUTING → routage → INPUT (pour moi) **ou** FORWARD (je route) → POSTROUTING ; OUTPUT pour ce que la machine émet.

```text
iptables -P INPUT DROP ; iptables -P FORWARD DROP
iptables -A INPUT -i lo -j ACCEPT
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth1 -o eth0 -p tcp -s 192.168.1.0/24 --dport 443 -m state --state NEW -j ACCEPT
iptables -t nat -A POSTROUTING -s 192.168.1.0/24 -o eth0 -j MASQUERADE
iptables -t nat -A PREROUTING -i eth0 -p tcp --dport 8022 -j DNAT --to-destination 192.168.1.10:22
sysctl -w net.ipv4.ip_forward=1
```

Le filtrage FORWARD voit les adresses **après** DNAT ; `-A` ajoute à la fin, `-I chaîne 1` insère en tête.

### Namespaces et liens virtuels

```text
ip netns add h1 ; ip link add a type veth peer name b ; ip link set a netns h1
ip netns exec h1 ip link set dev a up ; ip netns exec h1 ip a add dev a 10.0.0.1/24
ip netns exec h1 ip route add default via 10.0.0.254
```

### TCP : timers et congestion

- $\text{EstimatedRTT} = 0{,}875\,\text{EstimatedRTT} + 0{,}125\,\text{SampleRTT}$ ; $\text{DevRTT} = 0{,}75\,\text{DevRTT} + 0{,}25\,|\text{Sample} - \text{Estimated}|$ ; $\text{RTO} = \text{EstimatedRTT} + 4\,\text{DevRTT}$. Timeout : RTO doublé ; pas de mesure sur un segment retransmis (Karn).
- Émission limitée à $\min(\text{CongWin}, \text{RcvWindow})$. Slow start : ×2 par RTT jusqu'à ssthresh, puis +1 MSS par RTT.
- **Tahoe** (toute perte) : ssthresh = CongWin/2, CongWin = 1. **Reno** : 3 ACK dupliqués → ssthresh = CongWin = CongWin/2 (fast recovery) ; timeout → CongWin = 1.
- Débit max ≈ fenêtre / RTT.

### QoS (tc)

Shaping (on retarde, tampon) ≠ policing (on jette). **TBF** : seau de jetons (rate, burst, latency). **HTB** : classes avec `rate` garanti et `ceil` maximal (emprunt) ; `default` = classe par défaut ; filtre `fw` sur une marque posée par `iptables -t mangle … -j MARK --set-mark`.

### Réseaux locaux

Hub : un domaine de collision. Switch : un domaine de collision par port, un domaine de diffusion. Routeur / VLAN : séparent les domaines de diffusion. 802.1Q : étiquette de 4 octets (VLAN ID sur 12 bits). STP : élection de la racine (plus petit identifiant), coupe les boucles.
