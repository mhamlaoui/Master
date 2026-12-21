@@ id=ethernet ch=trames title="Lire l'en-tête Ethernet avec struct"
Une trame Ethernet commence par **14 octets** : adresse MAC destination (6), adresse MAC source (6), puis l'**EtherType** sur 2 octets (`0x0800` = IPv4, `0x0806` = ARP, `0x86DD` = IPv6). Les champs réseau sont en **gros-boutiste** (octet de poids fort en premier) : dans `struct`, c'est le préfixe `!`.

Format `struct` : `6s` = 6 octets bruts, `H` = entier non signé de 2 octets.

```trou-python
import struct

def mac(octets):
    return ":".join(f"{o:02x}" for o in octets)


def lire_ethernet(trame):
    dst, src, ethertype = struct.unpack("[[!6s6sH]]", trame[:[[14]]])
    noms = {0x0800: "IPv4", 0x0806: "ARP", 0x86DD: "IPv6"}
    return mac(dst), mac(src), noms.get(ethertype, hex(ethertype))


trame = bytes.fromhex("ffffffffffff 00163e5a1b2c 0806 0001080006040001".replace(" ", ""))
print(lire_ethernet(trame))
---test---
assert lire_ethernet(trame) == ("ff:ff:ff:ff:ff:ff", "00:16:3e:5a:1b:2c", "ARP")
t2 = bytes.fromhex("0026b9aabbcc" "a0b1c2d3e4f5" "0800" + "45" * 20)
assert lire_ethernet(t2) == ("00:26:b9:aa:bb:cc", "a0:b1:c2:d3:e4:f5", "IPv4")
```

@@ id=entete-ip ch=trames title="Décoder un en-tête IPv4"
Rappel des positions dans l'en-tête IPv4 (20 octets sans options) : octet 0 = version (4 bits de poids fort) et IHL (4 bits de poids faible, en mots de 4 octets) ; octets 2–3 = longueur totale ; 8 = TTL ; 9 = protocole (1 ICMP, 6 TCP, 17 UDP) ; 12–15 = source ; 16–19 = destination.

```trou-python
import ipaddress

def lire_ip(entete):
    version = entete[0] [[>> 4]]                # 4 bits de poids fort
    ihl = entete[0] & [[0x0F ‖ 0xF ‖ 15]]       # 4 bits de poids faible
    longueur = int.from_bytes(entete[2:4], "big")
    ttl = entete[[[8]]]
    protocole = {1: "ICMP", 6: "TCP", 17: "UDP"}[entete[9]]
    src = ipaddress.ip_address(entete[[[12:16]]])
    dst = ipaddress.ip_address(entete[16:20])
    return version, ihl * [[4]], longueur, ttl, protocole, str(src), str(dst)


h = bytes.fromhex("450000730000400040 11b861c0a80001c0a800c7".replace(" ", ""))
print(lire_ip(h))
---test---
assert lire_ip(h) == (4, 20, 115, 64, "UDP", "192.168.0.1", "192.168.0.199")
```

@@ id=checksum-ip ch=trames title="La somme de contrôle IP"
Méthode du cours : on met le champ checksum à 0, on additionne les **10 mots de 16 bits** de l'en-tête, on **replie** les retenues (ce qui dépasse 16 bits est rajouté en bas), puis on prend le **complément à 1** (on inverse tous les bits). Le récepteur, lui, additionne l'en-tête complet **avec** le checksum : il doit trouver `0xFFFF`.

```trou-python
def checksum(entete):
    total = 0
    for i in range(0, len(entete), 2):
        mot = (entete[i] << [[8]]) | entete[i + 1]   # deux octets -> un mot de 16 bits
        total += mot
    while total > 0xFFFF:                           # replier les retenues
        total = (total & 0xFFFF) + (total >> [[16]])
    return [[~total & 0xFFFF ‖ 0xFFFF - total ‖ total ^ 0xFFFF]]   # complément à 1 sur 16 bits


h = bytearray.fromhex("4500007300004000401100 00c0a80001c0a800c7".replace(" ", ""))
c = checksum(h)
print(hex(c))
h[10], h[11] = c >> 8, c & 0xFF                     # on range le résultat dans le champ
print("vérification côté récepteur :", hex(checksum(h)))   # 0 = en-tête intact
---test---
assert checksum(bytearray.fromhex("450000730000400040110000c0a80001c0a800c7")) == 0xB861
assert checksum(bytearray.fromhex("45000073000040004011b861c0a80001c0a800c7")) == 0
```

@@ id=fragmentation ch=fragmentation title="Calculer les fragments d'un datagramme"
Méthode du cours pour $D$ octets de données (en-tête IP de 20 octets) et une MTU donnée :
1. données maximales par fragment : $d = \lfloor (\text{MTU} - 20) / 8 \rfloor \times 8$ (un multiple de 8) ;
2. fragments de $d$ octets, puis le reste ;
3. offset = position des données $\div 8$ ; MF = 1 partout sauf sur le dernier.

```trou-python
def fragmenter(donnees, mtu):
    """Renvoie la liste (taille totale, offset, MF) de chaque fragment."""
    d = [[(mtu - 20) // 8 * 8]]                    # multiple de 8
    fragments = []
    position = 0
    while position < donnees:
        taille = min(d, donnees - position)
        dernier = position + taille == donnees
        fragments.append((taille + [[20]], position // [[8]], 0 if dernier else 1))
        position += taille
    return fragments


print(fragmenter(4000, 1500))
print(fragmenter(4000, 1006))
---test---
assert fragmenter(4000, 1500) == [(1500, 0, 1), (1500, 185, 1), (1060, 370, 0)]
assert fragmenter(1000, 1500) == [(1020, 0, 0)]
assert all(t - 20 <= 1006 - 20 and (t - 20) % 8 == 0 for t, _, mf in fragmenter(4000, 1006) if mf)
```

@@ id=drapeaux-tcp ch=tcp title="Décoder les drapeaux TCP"
L'octet 13 de l'en-tête TCP contient les drapeaux, un bit chacun (du poids faible au poids fort) : **FIN** (1), **SYN** (2), **RST** (4), **PSH** (8), **ACK** (16), **URG** (32). Par exemple `0x12` = 16 + 2 = SYN + ACK : c'est la deuxième étape de la poignée de main.

```trou-python
NOMS = ["FIN", "SYN", "RST", "PSH", "ACK", "URG"]

def drapeaux(octet):
    actifs = []
    for i, nom in enumerate(NOMS):
        # Le bit numéro i : on le décale tout à droite, puis on garde ce seul bit
        if [[(octet >> i) & 1 ‖ octet & (1 << i)]]:
            actifs.append(nom)
    return actifs


def etape_poignee(octet):
    d = set(drapeaux(octet))
    if d == {"SYN"}:
        return 1
    if d == {[["SYN", "ACK" ‖ "ACK", "SYN"]]}:
        return 2
    if d == {"ACK"}:
        return 3
    return None


for o in (0x02, 0x12, 0x10, 0x18, 0x11, 0x04):
    print(hex(o), drapeaux(o), etape_poignee(o))
---test---
assert drapeaux(0x12) == ["SYN", "ACK"]
assert drapeaux(0x18) == ["PSH", "ACK"]
assert drapeaux(0x11) == ["FIN", "ACK"]
assert [etape_poignee(o) for o in (0x02, 0x12, 0x10)] == [1, 2, 3]
```

@@ id=serveur-echo ch=sockets title="Un serveur TCP d'écho"
Le schéma d'un serveur TCP est toujours le même : `socket` → `bind` (adresse et port) → `listen` (file d'attente) → `accept` (bloque jusqu'à un client et renvoie une **nouvelle** socket dédiée à ce client) → `recv` / `sendall` → `close`. Ce code se lit et se complète ici ; pour le lancer, copie-le dans un fichier sur ta machine et teste-le avec `nc localhost 5000`.

```trou-pyfile
import socket

# AF_INET = IPv4, SOCK_STREAM = TCP
serveur = socket.socket(socket.AF_INET, socket.[[SOCK_STREAM]])
serveur.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)   # relancer sans attendre
serveur.[[bind]](("0.0.0.0", 5000))
serveur.[[listen]](5)                            # jusqu'à 5 clients en attente
print("En écoute sur le port 5000")

while True:
    client, adresse = serveur.[[accept]]()       # nouvelle socket, dédiée à ce client
    print("Connexion de", adresse)
    with client:
        while True:
            donnees = client.recv(1024)
            if not donnees:                     # 0 octet reçu : le client a fermé
                break
            client.[[sendall]](donnees)         # on renvoie exactement ce qu'on a reçu
```
