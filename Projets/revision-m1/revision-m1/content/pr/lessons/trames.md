## Le dump hexadécimal

Un dump est une poupée russe : on ouvre l’enveloppe Ethernet (14 octets), on y trouve IP, puis TCP ou UDP, puis les données. Chaque champ est à une **position fixe**, et un champ de l’enveloppe dit quelle est l’enveloppe suivante.

```text
0000  24 11 45 AB 39 A5 4C 6D 58 23 68 A8 08 00 45 00   $.E.9.LmX#h...E.
0010  00 28 AA 8E 00 00 3F 06 6B D8 C1 32 B9 11 C9 11   .(....?.k..2....
```

À gauche, le décalage en hexadécimal (`0010` = 16, `0020` = 32, `0030` = 48), puis 16 octets, puis la version ASCII. On compte **à partir de 0**. Un champ de 2 octets se lit en **big-endian** (ordre réseau) : `00 28` = 40.

Une trame Ethernet fait **au minimum 60 octets** hors FCS (64 avec) et **au maximum 1514** (1518 avec FCS) : MTU = **1500** octets de contenu. Une capture de 54 octets (plus courte que 60) a été prise **sur la machine émettrice**, avant le bourrage ajouté par la carte.

## Ethernet (14 octets)

```svg Une trame TCP/IP sans options : les 54 premiers octets sont des en-têtes à positions fixes ; le chiffre sous chaque bloc est l’octet où il commence
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 780 100" width="780"><rect x="20" y="30" width="140" height="40" rx="0" class="warn"/><text x="90" y="55" text-anchor="middle">Ethernet</text><text x="20" y="88" text-anchor="middle" class="small">0</text><rect x="160" y="30" width="200" height="40" rx="0" class="ok"/><text x="260" y="55" text-anchor="middle">IP</text><text x="160" y="88" text-anchor="middle" class="small">14</text><rect x="360" y="30" width="200" height="40" rx="0" class="acc"/><text x="460" y="55" text-anchor="middle">TCP</text><text x="360" y="88" text-anchor="middle" class="small">34</text><rect x="560" y="30" width="200" height="40" rx="0" class="box"/><text x="660" y="55" text-anchor="middle">données…</text><text x="560" y="88" text-anchor="middle" class="small">54</text><text x="560" y="88" text-anchor="middle" class="small"></text><text x="90.0" y="20" text-anchor="middle" class="small">MAC dst · MAC src · type</text><text x="260" y="20" text-anchor="middle" class="small">… protocole (octet 23) …</text><text x="460" y="20" text-anchor="middle" class="small">ports (octets 34–37)</text></svg>
```


| Octets | Champ |
|---|---|
| 0–5 | MAC destination |
| 6–11 | MAC source |
| 12–13 | type (`08 00` IPv4, `08 06` ARP, `86 DD` IPv6) |

## IPv4 (20 octets sans options, à partir de l’octet 14)

```svg L’en-tête IPv4 dessiné ligne par ligne (32 bits par ligne) : c’est la représentation des RFC, à connaître pour retrouver un champ dans un dump
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 572 244" width="572"><text x="48.0" y="22" text-anchor="middle" class="small">0</text><text x="112.0" y="22" text-anchor="middle" class="small">4</text><text x="176.0" y="22" text-anchor="middle" class="small">8</text><text x="304.0" y="22" text-anchor="middle" class="small">16</text><text x="432.0" y="22" text-anchor="middle" class="small">24</text><text x="544.0" y="22" text-anchor="middle" class="small">31</text><text x="32" y="52.0" text-anchor="end" class="small">0</text><rect x="40" y="30" width="64" height="36" rx="0" class="acc"/><text x="72.0" y="53.0" text-anchor="middle" class="small">version</text><rect x="104" y="30" width="64" height="36" rx="0" class="acc"/><text x="136.0" y="53.0" text-anchor="middle" class="small">IHL</text><rect x="168" y="30" width="128" height="36" rx="0" class="box"/><text x="232.0" y="53.0" text-anchor="middle" class="small">TOS / DSCP</text><rect x="296" y="30" width="256" height="36" rx="0" class="box"/><text x="424.0" y="53.0" text-anchor="middle" class="small">longueur totale</text><text x="32" y="88.0" text-anchor="end" class="small">4</text><rect x="40" y="66" width="256" height="36" rx="0" class="warn"/><text x="168.0" y="89.0" text-anchor="middle" class="small">identification</text><rect x="296" y="66" width="48" height="36" rx="0" class="warn"/><text x="320.0" y="89.0" text-anchor="middle" class="small">drap.</text><rect x="344" y="66" width="208" height="36" rx="0" class="warn"/><text x="448.0" y="89.0" text-anchor="middle" class="small">offset (× 8 octets)</text><text x="32" y="124.0" text-anchor="end" class="small">8</text><rect x="40" y="102" width="128" height="36" rx="0" class="ok"/><text x="104.0" y="125.0" text-anchor="middle" class="small">TTL</text><rect x="168" y="102" width="128" height="36" rx="0" class="ok"/><text x="232.0" y="125.0" text-anchor="middle" class="small">protocole</text><rect x="296" y="102" width="256" height="36" rx="0" class="box"/><text x="424.0" y="125.0" text-anchor="middle" class="small">somme de contrôle</text><text x="32" y="160.0" text-anchor="end" class="small">12</text><rect x="40" y="138" width="512" height="36" rx="0" class="box"/><text x="296.0" y="161.0" text-anchor="middle" class="small">adresse IP source</text><text x="32" y="196.0" text-anchor="end" class="small">16</text><rect x="40" y="174" width="512" height="36" rx="0" class="box"/><text x="296.0" y="197.0" text-anchor="middle" class="small">adresse IP destination</text><text x="296.0" y="232" text-anchor="middle" class="small">en-tête IPv4 sans options : 5 lignes de 4 octets = 20 octets (IHL = 5)</text></svg>
```

| Octet (dans IP) | Champ | Remarque |
|---|---|---|
| 0 | version (4 bits) + IHL (4 bits) | `45` : IPv4, en-tête de $5 \times 4 = 20$ octets |
| 1 | TOS / DSCP + ECN | |
| 2–3 | longueur totale | en-tête + données, max 65 535 |
| 4–5 | identification | identique pour tous les fragments d’un datagramme |
| 6–7 | drapeaux (3 bits : 0, DF, MF) + offset (13 bits) | offset en unités de **8 octets** |
| 8 | TTL | décrémenté à chaque routeur ; à 0 : destruction + ICMP Time Exceeded |
| 9 | protocole | 1 ICMP, 6 TCP, 17 UDP |
| 10–11 | somme de contrôle | sur l’en-tête seul, recalculée à chaque routeur |
| 12–15 | IP source | |
| 16–19 | IP destination | |

> [!ex] Lire le champ drapeaux/offset
> `40 00` = `0100 0000 0000 0000` : DF = 1, MF = 0, offset 0 (« ne pas fragmenter »).
> `20 01` = `0010 0000 0000 0001` : MF = 1, offset = 1, soit 8 octets.

### Le TTL révèle la distance

Les systèmes partent d’un TTL de **64** (Linux, macOS), **128** (Windows) ou **255** (équipements réseau). Nombre de routeurs traversés = valeur de départ − valeur observée. Un TTL de 60 vu sur le réseau local : environ 4 routeurs depuis un Linux.

### La somme de contrôle IP

**À quoi sert-elle ?** À détecter qu’un en-tête a été abîmé en route (un bit inversé par un parasite). L’émetteur calcule un nombre à partir de l’en-tête et le range dans le champ checksum ; le récepteur refait le calcul et vérifie.

**Le calcul, en trois étapes :**

1. on met le champ checksum à 0, puis on découpe l’en-tête (20 octets) en **10 mots de 16 bits** et on les additionne ;
2. la somme peut dépasser 16 bits : on **replie** la retenue, c’est-à-dire qu’on ajoute ce qui dépasse aux 16 bits du bas ;
3. on prend le **complément à 1** du résultat (on inverse tous les bits, ce qui revient à calculer $FFFF - \text{somme}$).

**Vérification à la réception** : le récepteur additionne les 10 mots **checksum compris** (et replie) : il doit trouver `FFFF`. TCP et UDP calculent leur propre checksum de la même façon, sur un **pseudo-en-tête** (IP source, IP destination, protocole, longueur) suivi de leur en-tête et des données.

> [!ex] Calcul (TD 2)
> Les 10 mots de l’en-tête (checksum à `0000`) : `4500` (version, IHL, TOS), `0028` (longueur 40), `0001` (identification), `0000` (drapeaux, offset), `3C06` (TTL 60, protocole 6 = TCP), `0000` (checksum mis à 0), `A451` `0A14` (IP source), `C809` `2A59` (IP destination).
> 1. Somme : $4500 + 0028 + 0001 + 0000 + 3C06 + 0000 + A451 + 0A14 + C809 + 2A59 = 221F6$ (en hexadécimal ; elle dépasse 16 bits).
> 2. Repli : le `2` qui dépasse est rajouté en bas : $21F6 + 2 = 21F8$.
> 3. Complément à 1 : $FFFF - 21F8 = DE07$. C’est la valeur à écrire dans le champ checksum.

## TCP (20 octets sans options)

```svg L’en-tête TCP : les deux ports, les numéros de séquence et d’acquittement, puis l’octet des drapeaux (octet 13)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 572 244" width="572"><text x="48.0" y="22" text-anchor="middle" class="small">0</text><text x="112.0" y="22" text-anchor="middle" class="small">4</text><text x="176.0" y="22" text-anchor="middle" class="small">8</text><text x="304.0" y="22" text-anchor="middle" class="small">16</text><text x="432.0" y="22" text-anchor="middle" class="small">24</text><text x="544.0" y="22" text-anchor="middle" class="small">31</text><text x="32" y="52.0" text-anchor="end" class="small">0</text><rect x="40" y="30" width="256" height="36" rx="0" class="acc"/><text x="168.0" y="53.0" text-anchor="middle" class="small">port source</text><rect x="296" y="30" width="256" height="36" rx="0" class="acc"/><text x="424.0" y="53.0" text-anchor="middle" class="small">port destination</text><text x="32" y="88.0" text-anchor="end" class="small">4</text><rect x="40" y="66" width="512" height="36" rx="0" class="box"/><text x="296.0" y="89.0" text-anchor="middle" class="small">numéro de séquence</text><text x="32" y="124.0" text-anchor="end" class="small">8</text><rect x="40" y="102" width="512" height="36" rx="0" class="box"/><text x="296.0" y="125.0" text-anchor="middle" class="small">numéro d’acquittement</text><text x="32" y="160.0" text-anchor="end" class="small">12</text><rect x="40" y="138" width="64" height="36" rx="0" class="warn"/><text x="72.0" y="161.0" text-anchor="middle" class="small">long.</text><rect x="104" y="138" width="64" height="36" rx="0" class="box"/><text x="136.0" y="161.0" text-anchor="middle" class="small">rés.</text><rect x="168" y="138" width="128" height="36" rx="0" class="ok"/><text x="232.0" y="161.0" text-anchor="middle" class="small">drapeaux</text><rect x="296" y="138" width="256" height="36" rx="0" class="box"/><text x="424.0" y="161.0" text-anchor="middle" class="small">fenêtre</text><text x="32" y="196.0" text-anchor="end" class="small">16</text><rect x="40" y="174" width="256" height="36" rx="0" class="box"/><text x="168.0" y="197.0" text-anchor="middle" class="small">somme de contrôle</text><rect x="296" y="174" width="256" height="36" rx="0" class="box"/><text x="424.0" y="197.0" text-anchor="middle" class="small">pointeur urgent</text><text x="296.0" y="232" text-anchor="middle" class="small">en-tête TCP sans options : 20 octets ; drapeaux = CWR ECE URG ACK PSH RST SYN FIN</text></svg>
```

| Octet (dans TCP) | Champ |
|---|---|
| 0–1 | port source |
| 2–3 | port destination |
| 4–7 | numéro de séquence (rang du premier octet de données) |
| 8–11 | numéro d’acquittement (prochain octet attendu) |
| 12 | longueur d’en-tête (4 bits hauts, en mots de 32 bits) : `50` = 20 octets |
| 13 | drapeaux : CWR ECE **URG ACK PSH RST SYN FIN** |
| 14–15 | fenêtre (octets que l’émetteur de ce segment accepte de recevoir) |
| 16–17 | somme de contrôle |
| 18–19 | pointeur urgent |

| Octet de drapeaux | Signification |
|---|---|
| `02` | SYN : demande de connexion |
| `12` | SYN + ACK : le serveur accepte (port ouvert) |
| `10` | ACK |
| `18` | PSH + ACK : données |
| `14` | RST + ACK : port fermé, connexion refusée |
| `11` | FIN + ACK : fermeture |

## UDP (8 octets) et ICMP

```svg L’en-tête UDP : quatre champs de 2 octets
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 572 136" width="572"><text x="48.0" y="22" text-anchor="middle" class="small">0</text><text x="112.0" y="22" text-anchor="middle" class="small">4</text><text x="176.0" y="22" text-anchor="middle" class="small">8</text><text x="304.0" y="22" text-anchor="middle" class="small">16</text><text x="432.0" y="22" text-anchor="middle" class="small">24</text><text x="544.0" y="22" text-anchor="middle" class="small">31</text><text x="32" y="52.0" text-anchor="end" class="small">0</text><rect x="40" y="30" width="256" height="36" rx="0" class="acc"/><text x="168.0" y="53.0" text-anchor="middle" class="small">port source</text><rect x="296" y="30" width="256" height="36" rx="0" class="acc"/><text x="424.0" y="53.0" text-anchor="middle" class="small">port destination</text><text x="32" y="88.0" text-anchor="end" class="small">4</text><rect x="40" y="66" width="256" height="36" rx="0" class="box"/><text x="168.0" y="89.0" text-anchor="middle" class="small">longueur</text><rect x="296" y="66" width="256" height="36" rx="0" class="box"/><text x="424.0" y="89.0" text-anchor="middle" class="small">somme de contrôle</text><text x="296.0" y="124" text-anchor="middle" class="small">en-tête UDP : seulement 8 octets</text></svg>
```

**UDP** : un en-tête minimal de 4 champs de 2 octets : port source, port destination, longueur (en-tête UDP **et** données), checksum (facultatif en IPv4 : 0 veut dire « pas de checksum »). Un datagramme UDP dont le checksum est faux est jeté **sans prévenir** personne. Un datagramme UDP envoyé vers un port où aucun programme n’écoute provoque en retour un message **ICMP Port Unreachable**.

**ICMP** (protocole 1) transporte les messages de contrôle et d’erreur d’IP. Les types à connaître :

| Type | Nom | Quand |
|---|---|---|
| 8 / 0 | Echo Request / Echo Reply | `ping` (question / réponse) |
| 3 | Destination Unreachable | destination injoignable ; code 3 = port fermé (UDP), code 4 = « fragmentation nécessaire mais DF = 1 » |
| 11 | Time Exceeded | TTL tombé à 0 ; c’est ce qu’exploite `traceroute` pour découvrir chaque routeur |
| 5 | Redirect | un routeur indique à une machine une meilleure passerelle |

## DNS dans UDP

Un message DNS commence par un en-tête de **12 octets** :

- identifiant (2 octets) : le même dans la question et la réponse, pour les associer ;
- drapeaux (2 octets) : `0100` = requête standard avec RD = 1 (récursion demandée), `8180` = réponse ;
- quatre compteurs de 2 octets : nombre de questions, de réponses, d’autorités, d’enregistrements additionnels.

Puis vient la question. Le nom n’est pas écrit avec des points : il est découpé en **labels**, chacun précédé de sa **longueur**, et terminé par `00`. Exemple : `04 63 6B 6F 69 02 66 72 00` se lit « 4 caractères : `ckoi`, 2 caractères : `fr`, fin », soit `ckoi.fr`. Suivent le type demandé (`0001` = A, une adresse IPv4) et la classe (`0001` = IN, Internet).

## La méthode d’analyse

1. **Découper** : Ethernet 0–13, IP à 14, transport à $14 + 4 \times \text{IHL}$ ; longueur totale IP = en-têtes + données.
2. **Nature** : ARP ? IP + TCP/UDP ? Fragment (MF = 1 ou offset ≠ 0) ?
3. **Qui parle à qui** : IP source/destination, ports. Le **port bien connu** (< 1024) désigne le **serveur** ; l’autre est un port éphémère de client.
4. **Quelle étape** : SYN = demande, SYN+ACK = service ouvert, RST+ACK = port fermé, requête/réponse DNS, ARP requête/réponse.
5. **Routeur ou pas** : IP source hors du réseau local → MAC source = routeur. **Même MAC source avec des IP sources différentes** → c’est un routeur.
6. **Distance** : TTL observé contre valeur de départ.
7. **Lieu de la capture** : sur un réseau commuté, une machine ne voit que ses trames (et les broadcasts). Si on voit des trames vers plusieurs MAC destination différentes avec la même MAC source, la capture a été faite **sur l’émetteur** (souvent le routeur) ou sur un port miroir.

> [!ex] Une trame du TD
> Réseau local `200.9.40.0/21`. IPv4, en-tête 20 octets, longueur 40 = 20 + 20 (aucune donnée), TTL `3C` = 60. Source `164.81.10.20` hors du réseau : la trame a traversé un routeur, la MAC source est celle de la passerelle, environ 4 routeurs depuis un Linux. Destination `200.9.42.89` (42 entre 40 et 47) dans le réseau, sollicitée sur le port 80 depuis l’extérieur : un **serveur web** joignable depuis Internet.

> [!exam] Sur la copie
> Toujours **justifier par l’octet** : « le port destination est `00 50` = 80, donc HTTP » vaut des points, « c’est du web » n’en vaut pas. Terminer par une synthèse : réseau, machines et rôles, services, routeur, lieu de la capture.
