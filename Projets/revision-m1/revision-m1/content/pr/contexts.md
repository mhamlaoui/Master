@@ id=td2-arp title="TD 2, trame 1.a"
À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 04 74 C5 01 F0 00 C0 97 B0 D1 E0 08 06 00 01
0010  08 00 06 04 00 02 00 C0 97 B0 D1 E0 C8 09 2C 81
0020  00 04 74 C5 01 F0 C8 09 29 60
```

Que peut-on apprendre sur la configuration IP du réseau ? Quelle est la taille maximale du préfixe de ce réseau ? Respecte-t-il la notion de classe ? Justifier.

@@ id=td2-syn title="TD 2, trame 1.b"
À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 45 00
0010  00 28 00 01 00 00 3C 06 DE 07 A4 51 0A 14 C8 09
0020  2A 59 08 05 00 50 00 00 00 00 00 00 00 00 50 02
0030  20 00 E6 C5 00 00
```

Avec l’hypothèse choisie, que peut-on apprendre sur la configuration IP du réseau, sur le rôle de certaines machines et sur les services disponibles ?

@@ id=td2-dns title="TD 2, trame 1.c"
À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 46 00
0010  00 39 00 01 00 00 3F 11 08 83 C8 09 23 C0 C8 09
0020  2A 59 94 04 00 00 04 0A 00 35 00 21 DA F8 00 00
0030  01 00 00 01 00 00 00 00 00 00 04 63 6B 6F 69 02
0040  66 72 00 00 01 00 01
```

Les réponses déjà données sont-elles compatibles avec l’hypothèse de la question (a) ? Que peut-on apprendre sur la configuration IP, le rôle des machines et les services ? En conclusion, faire la synthèse des informations apprises par l’analyse de ces trames.

@@ id=td2-trames title="TD 2 : les trois trames de l’audit"
**Trame 1.a**

À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 04 74 C5 01 F0 00 C0 97 B0 D1 E0 08 06 00 01
0010  08 00 06 04 00 02 00 C0 97 B0 D1 E0 C8 09 2C 81
0020  00 04 74 C5 01 F0 C8 09 29 60
```

Que peut-on apprendre sur la configuration IP du réseau ? Quelle est la taille maximale du préfixe de ce réseau ? Respecte-t-il la notion de classe ? Justifier.

**Trame 1.b**

À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 45 00
0010  00 28 00 01 00 00 3C 06 DE 07 A4 51 0A 14 C8 09
0020  2A 59 08 05 00 50 00 00 00 00 00 00 00 00 50 02
0030  20 00 E6 C5 00 00
```

Avec l’hypothèse choisie, que peut-on apprendre sur la configuration IP du réseau, sur le rôle de certaines machines et sur les services disponibles ?

**Trame 1.c**

À quoi correspond la trame suivante ? Décrire précisément son contenu.

```text
0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 46 00
0010  00 39 00 01 00 00 3F 11 08 83 C8 09 23 C0 C8 09
0020  2A 59 94 04 00 00 04 0A 00 35 00 21 DA F8 00 00
0030  01 00 00 01 00 00 00 00 00 00 04 63 6B 6F 69 02
0040  66 72 00 00 01 00 01
```

Les réponses déjà données sont-elles compatibles avec l’hypothèse de la question (a) ? Que peut-on apprendre sur la configuration IP, le rôle des machines et les services ? En conclusion, faire la synthèse des informations apprises par l’analyse de ces trames.

@@ id=td2-fragments title="TD 2, question 2 : deux fragments suspects"
À quoi correspondent les deux trames suivantes ?

```text
0000  00 22 AA 01 21 31 00 D0 F1 10 12 13 08 00 45 00
0010  00 1C 02 37 20 00 23 06 D9 2F C1 32 B9 12 C9 1B
0020  59 15 08 10 01 BB 00 00 00 00

0000  00 22 AA 01 21 31 00 D0 F1 10 12 13 08 00 45 00
0010  00 1C 02 37 20 01 23 06 D9 2E C1 32 B9 12 C9 1B
0020  59 15 00 00 00 00 50 02 20 00
```

Que peut-on apprendre sur leur contenu ? Sont-elles liées ?

@@ id=td3-fragmentation title="TD 3, exercice 1 : fragmentation entre Kathleen et Joe"
Kathleen envoie à Joe une lettre de **8 ko** (TCP). La connexion traverse 3 liens : **Link 1** (Kathleen – R1), MTU = **512 octets** ; **Link 2** (R1 – R2), MTU = **1500 octets** ; **Link 3** (R2 – Joe), MTU = **256 octets**. Les en-têtes IP font **20 octets**, les en-têtes TCP **20 octets** et les en-têtes des trames, pour les 3 types de liens, **30 octets**. Chaque datagramme IP est émis avec un identifiant incrémenté de 1 par rapport au précédent.

a. Combien de **datagrammes** sont générés par l’ordinateur de Kathleen dans la couche IP ? b. Combien de **fragments** Joe reçoit-il dans la couche IP ? Expliquer le calcul. c. Décrire les en-têtes des 4 premiers datagrammes et du dernier datagramme que Joe reçoit, en indiquant uniquement : taille du datagramme, identifiant, offset et drapeaux (identifiant du premier datagramme émis par Kathleen : **672**). d. Que se passe-t-il si le **dernier datagramme se perd** sur le lien 3 ? Combien de datagrammes IP seront retransmis par l’ordinateur de Kathleen ? Combien de fragments retransmis Joe va-t-il recevoir ?

@@ id=td3-voip title="TD 3, exercice 2 : lecture différée en VoIP"
Session de voix sur IP (RTP sur UDP) entre A et B : chaque paquet est numéroté ; l’utilisateur sur A commence à parler au temps 0 ; A envoie un paquet toutes les **20 ms** ; B utilise le contenu de chaque paquet avec un retard fixe **$q = 210$ ms**. Les paquets arrivent sur B aux temps : 1 : 195 ms ; 2 : 245 ; 3 : 270 ; 4 : 295 ; 5 : 300 ; 6 : 310 ; 7 : 340 ; 8 : 380 ; 9 : 385 ; 10 : 405 ms. Sur le graphe : premier paquet $t_1 = 20$, première arrivée $r_1 = 195$, première utilisation $p_1 = 230$.

a. Pourquoi certains paquets risquent-ils d’être **ignorés** ? b. Compléter le tableau en indiquant le temps d’utilisation de chacun des paquets reçus, et les paquets reçus mais ignorés.

@@ id=annale-trames title="Annale 2022, exercice 1 : les deux trames"
Soient les trames suivantes, capturées au sein du même réseau local :

```text
trame 1
0000  24 11 45 AB 39 A5 4C 6D 58 23 68 A8 08 00 45 00
0010  00 28 AA 8E 00 00 3F 06 6B D8 C1 32 B9 11 C9 11
0020  22 14 00 16 4F E2 00 00 00 00 00 00 00 01 50 14
0030  00 00 FA 6D 00 00
trame 2
0000  01 56 BC AB 10 20 4C 6D 58 23 68 A8 08 00 45 00
0010  00 28 64 62 00 00 3E 06 86 E8 A4 51 01 19 C9 11
0020  23 0A 01 BB 28 10 00 00 00 00 00 00 00 01 50 12
0030  00 00 F4 80 00 00
```

a. Que peut-on apprendre de ces trames sur la configuration du réseau, les matériels qui communiquent et les services utilisés ? Justifier. (6 pts) b. Sur quelle machine du réseau cette capture a-t-elle pu avoir lieu ? (1 pt)

@@ id=annale-relais title="Annale 2022, exercice 2 : le relais TCP"
Soit le programme suivant. Décrire ce qu’il fait et corriger les erreurs qui s’y sont glissées.

```python
#!/usr/bin/python
import os,socket,sys

adresse_hote = ''
numero_port = 6800
tsap_relais = ('',6789)
ma_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM, socket.IPPROTO_TCP)
ma_socket.bind(adresse_hote, numero_port)

while 1:
    (nouvelle_connexion, depuis) = ma_socket.accept()
    pid = os.fork
    if (not pid) :
        socket_relais = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        socket_relais.connect(tsap_relais)
        pid2 = os.fork()
        if pid2 :
            while 1:
                donnees = ma_socket.recv(1024)
                socket_relais.send(donnees)
            nouvelle_connexion.close()
            socket_relais.close()
            sys.exit()
        else :
            while 1:
                donnees = socket_relais.recv(1024)
                nouvelle_connexion.sendall(donnees)
            socket_relais.close()
            nouvelle_connexion.close()
            sys.exit()
ma_socket.close()
```

@@ id=annale-routage title="Annale 2022, exercice 3 : quatre routeurs en carré"
Quatre routeurs A, B, C, D, configurés comme dans le tableau ci-dessous ; le routeur du FAI est 193.50.185.254/24. a. Donner l’adresse de chacun des réseaux Res1, Res2, Res3, Res4. (1 pt) b. Les machines de Res1 et Res2 échangent des quantités de trafic symétriques : donner les tables de routage qui répartissent la charge sur deux chemins différents (un chemin pour Res1 → Res2, un autre pour Res2 → Res1), tout en permettant l’accès à Internet à Res1, Res2, Res3 et Res4. (3 pts) c. La machine M (115.217.63.10/26, dans Res1) peut-elle être joignable depuis Res2 par le même chemin que celui emprunté par ses paquets vers Res2 ? Donner les modifications de routage. (2 pts) d. Peut-on empêcher les machines de Res4 d’accéder à Internet ? (1 pt)

| | eth0 | eth1 | eth2 | eth3 |
|---|---|---|---|---|
| RouteurA | 192.168.10.254 | 192.168.20.254 | 115.217.63.126/26 (Res2) | |
| RouteurB | 192.168.10.253 | 192.168.40.254 | 115.217.63.254/26 (Res4) | |
| RouteurC | 192.168.20.253 | 115.217.63.190/26 (Res3) | 193.50.185.25 (FAI) | 192.168.30.254 |
| RouteurD | 115.217.63.62/26 (Res1) | 192.168.40.253 | 192.168.30.253 | |

```svg La topologie de l’exercice 3 : quatre routeurs reliés en carré par des réseaux privés, chacun desservant un réseau public /26
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-70 0 800 310" width="800"><path d="M170,70 L170,250" class="ln"/><text x="178.0" y="164.0" text-anchor="start" class="small mono">192.168.10.0</text><path d="M170,70 L470,70" class="ln"/><text x="320.0" y="62.0" text-anchor="middle" class="small mono">192.168.20.0</text><path d="M170,250 L470,250" class="ln"/><text x="320.0" y="242.0" text-anchor="middle" class="small mono">192.168.40.0</text><path d="M470,70 L470,250" class="ln"/><text x="478.0" y="164.0" text-anchor="start" class="small mono">192.168.30.0</text><path d="M170,70 L40,70" class="ln dash"/><rect x="-15" y="55" width="110" height="30" rx="4" class="ok"/><text x="40" y="75" text-anchor="middle" class="small">Res2</text><circle cx="170" cy="70" r="24" class="acc"/><text x="170" y="75" text-anchor="middle">A</text><path d="M170,250 L40,250" class="ln dash"/><rect x="-15" y="235" width="110" height="30" rx="4" class="ok"/><text x="40" y="255" text-anchor="middle" class="small">Res4</text><circle cx="170" cy="250" r="24" class="acc"/><text x="170" y="255" text-anchor="middle">B</text><path d="M470,70 L470,20" class="ln dash"/><rect x="415" y="5" width="110" height="30" rx="4" class="ok"/><text x="470" y="25" text-anchor="middle" class="small">Res3</text><circle cx="470" cy="70" r="24" class="acc"/><text x="470" y="75" text-anchor="middle">C</text><path d="M470,250 L600,250" class="ln dash"/><rect x="545" y="235" width="110" height="30" rx="4" class="ok"/><text x="600" y="255" text-anchor="middle" class="small">Res1</text><circle cx="470" cy="250" r="24" class="acc"/><text x="470" y="255" text-anchor="middle">D</text><path d="M494,70 L600,70" class="ln dash"/><rect x="600" y="52" width="90" height="36" rx="4" class="warn"/><text x="645" y="75" text-anchor="middle" class="small">FAI</text><text x="345" y="300" text-anchor="middle" class="small">tous les réseaux Res sont des /26 de 115.217.63.0/24 ; Internet n’est joignable que par C</text></svg>
```

@@ id=annale-frag title="Annale 2022, exercice 4 : fragmentation"
Un datagramme UDP est envoyé d’un réseau A dont la MTU est de 1500 octets (le plus grand datagramme IP qui peut y circuler fait 1500 octets) vers un réseau B dont la MTU est de 1000 octets. a. Quelle est la taille maximale des données d’un paquet UDP dans le réseau A ? (1 pt) b. Comment un paquet UDP de taille maximale est-il fragmenté à son arrivée dans B ? Donner la taille de chaque fragment et la valeur de chaque offset. (2 pts)

@@ id=ex-frag-4020 title="Exemple : un datagramme de 4020 octets"
Un datagramme IP de **4020 octets** (dont 20 octets d’en-tête) arrive sur un réseau de **MTU 1500**. Rappels : chaque fragment porte son propre en-tête de 20 octets ; les données d’un fragment (sauf le dernier) sont un multiple de 8 ; l’offset est compté en blocs de 8 octets.

@@ id=ex-refrag title="Exemple : re-fragmentation d’un fragment"
Un fragment IP (offset 0, drapeau MF = 1) transporte **1480 octets de données** (plus 20 octets d’en-tête). Il entre dans un réseau de **MTU 576** et doit être fragmenté à nouveau.
