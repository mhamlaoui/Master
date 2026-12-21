## Adressage de groupe : multicast et IGMP

Envoyer le même flux (vidéo à 1,5 Mbit/s) à trois récepteurs en **unicast** triple la capacité utilisée. En **multicast**, l’émetteur envoie une seule fois vers une adresse de groupe de classe D (`224.0.0.0` à `239.255.255.255`) et les routeurs dupliquent le flux uniquement là où il y a des abonnés.

**IGMP** (*Internet Group Management Protocol*) permet à un récepteur d’annoncer qu’il rejoint ou quitte un groupe :

- message encapsulé dans IP avec le **protocole 2**, un **TTL de 1** (il ne sort pas du réseau local) et l’option **Router Alert** (le routeur doit traiter le paquet même s’il ne lui est pas adressé) ;
- les rapports IGMPv3 partent vers le groupe `224.0.0.22` ;
- à réception d’une adhésion, le routeur relaie les paquets du groupe vers le segment concerné ; à la sortie, il arrête.

Un switch qui fait de l’**IGMP snooping** écoute ces messages pour n’envoyer le multicast que sur les ports abonnés, au lieu de l’inonder partout.

## Découverte de services en local : mDNS

**mDNS** (proposé par Apple pour Bonjour, Avahi sous Linux) offre un « DNS sans serveur » pour un réseau local :

- mêmes formats de paquets que le DNS (enregistrements A, MX, SRV…) ; chaque machine possède ses propres enregistrements ;
- domaine **`.local`** ;
- requêtes envoyées au groupe multicast **`224.0.0.251`**, port **5353/UDP** ;
- se combine avec l’auto-configuration **APIPA** (`169.254.0.0/16`) quand il n’y a pas de DHCP.

Microsoft propose UPnP **SSDP** pour le même usage.

L’enregistrement **SRV** (RFC 2782) permet de trouver une machine par le service qu’elle fournit :

```text
_sip._udp.unilim.fr. 43200 IN SRV 10 10 5060 sipserveur.unilim.fr.
```

Service SIP, protocole UDP, durée de vie 12 h, priorité 10 (les plus petites valeurs sont préférées), poids 10 (pour l’équilibrage de charge), port 5060, serveur `sipserveur.unilim.fr`.

## Le DNS

Le DNS traduit les noms en adresses. Il fonctionne sur le **port 53**, en **UDP** pour les requêtes courtes et en **TCP** pour les réponses longues (et les transferts de zone).

### Résolution récursive

Pour résoudre `google.com`, le résolveur local interroge un serveur **racine** (qui renvoie les serveurs du TLD `.com`), puis un serveur **GTLD** (qui renvoie les serveurs de `google.com`), puis le serveur faisant autorité `ns1.google.com` qui donne enfin les adresses. Les serveurs racines sont connus du système (fichier des « root hints »).

```mermaid
%% Résolution de google.com : le résolveur suit les délégations de la racine jusqu’au serveur faisant autorité
sequenceDiagram
  participant R as Résolveur
  participant Ra as Serveur racine
  participant T as Serveur .com
  participant G as ns1.google.com
  R->>Ra: google.com ?
  Ra->>R: voir les serveurs de .com
  R->>T: google.com ?
  T->>R: voir ns1.google.com
  R->>G: google.com ?
  G->>R: A 142.250.x.x
```

### Les enregistrements (Resource Records)

Un RR est un quadruplet `{classe, type, clé, valeur}`, la classe étant `IN` pour Internet.

| Type | Rôle |
|---|---|
| SOA | autorité administrative de la zone (serial, refresh des secondaires, TTL minimum…) |
| NS | serveurs de noms faisant autorité pour le domaine |
| A / AAAA | nom → adresse IPv4 / IPv6 |
| PTR | adresse → nom (résolution inverse) |
| CNAME | alias vers un autre nom |
| MX | serveur de messagerie ; la valeur numérique est une priorité (plus petite = prioritaire) |
| TXT | texte libre : SPF, DKIM, vérification de domaine |
| SRV | localisation d’un service (port, priorité, poids) |
| HINFO | description de la machine, abandonné pour raisons de sécurité |

Le **MX** permet d’écrire `bonnefoi@unilim.fr` plutôt que `bonnefoi@msi.unilim.fr` : l’émetteur ignore quelle machine gère le courrier, on peut la déplacer, et on peut déclarer plusieurs serveurs avec des priorités. Les **MTA** (*Mail Transfer Agent*) consultent le MX puis parlent **SMTP** en tant que clients.

### Résolution inverse

Le DNS est organisé pour aller du nom vers l’adresse. Pour l’inverse, on utilise les adresses **comme des noms** dans le domaine spécial `in-addr.arpa`, en écrivant les octets **à l’envers** (la résolution d’un nom se lit de droite à gauche) :

```bash
dig -x 193.50.185.1      # interroge 1.185.50.193.in-addr.arpa. type PTR
dig +short www.unilim.fr # réponse concise
dig AAAA www.unilim.fr   # IPv6
dig SOA unilim.fr
```

### Au-delà de la simple résolution

- **TTL décroissant et round robin** : des requêtes successives montrent un TTL qui diminue et des réponses multiples dont l’ordre tourne, ce qui répartit la charge entre plusieurs serveurs.
- **Exfiltration par DNS** : on peut faire passer des informations dans des requêtes et des champs TXT vers un serveur complice.
- **DoH** (*DNS over HTTPS*, RFC 8484) : les requêtes passent dans une connexion HTTPS (TLS, HTTP/2) pour les cacher d’un observateur, en GET ou POST, au format binaire (*wireformat*, encodé en base64 URL-safe) ou JSON. Exemple : `https://dns.google/dns-query`.

## ICMP, le protocole de maintenance

**ICMP** contrôle les échanges et sert au diagnostic d’IP. Il est **encapsulé directement dans IP** (protocole 1) et n’a **pas de numéro de port**. Ses messages se répartissent en **messages d’erreur** et **messages de requête**.

| Type | Nom | Usage |
|---|---|---|
| 0 | Echo Reply | réponse à un ping |
| 3 | Destination Unreachable | réseau, hôte ou port inaccessible |
| 5 | Redirect | signale une meilleure route à un hôte |
| 8 | Echo Request | ping |
| 11 | Time Exceeded | TTL tombé à 0 (utilisé par traceroute) |

Beaucoup de machines filtrent aujourd’hui les *echo request* pour être invisibles (mode « stealth »).

### Les attaques qui utilisent ICMP

Reconnaissance :

- **ICMP sweep** : pinguer toute une plage pour trouver les hôtes actifs (nmap le fait automatiquement) ;
- **traceroute** : envoyer des datagrammes avec un TTL croissant ; chaque routeur qui fait tomber le TTL à 0 renvoie un *Time Exceeded* et révèle son adresse ;
- **firewalking** : traceroute pour connaître le nombre $n$ de sauts jusqu’au firewall, puis envoi de paquets d’un protocole donné avec un TTL de $n+1$ : un *Time Exceeded* signifie que le firewall a laissé passer, l’absence de réponse qu’une règle a filtré ;
- **inverse mapping** : envoyer des *echo reply* vers des adresses supposées derrière un firewall qui ne suit pas l’état des requêtes ICMP ; le routeur interne répond *Host Unreachable* pour les hôtes absents, ce qui révèle par déduction ceux qui existent ;
- **OS fingerprinting** : un datagramme UDP avec le bit DF vers un port fermé provoque un *Port Unreachable* dont le format trahit le système de la cible.

Détournement et déni de service :

- **ICMP redirect** : un faux message de redirection fait passer le trafic de la victime par un routeur contrôlé par l’attaquant (MitM) ;
- **ICMP router discovery** : l’attaquant répond par un faux *router advertisement* et devient le routeur par défaut ;
- **paquets surdimensionnés** (*ping of death*) : faisaient planter la pile TCP/IP ;
- **ICMP flood** et **smurf attack** : un *echo request* envoyé en broadcast avec l’adresse source de la victime, qui reçoit toutes les réponses (ne fonctionne plus aujourd’hui) ;
- **tunneling ICMP** : encapsuler du TCP/UDP dans le contenu des paquets ICMP pour sortir d’un réseau filtré, de façon discrète et éventuellement chiffrée.

> [!exam] À retenir
> - IGMP : protocole 2, TTL 1 ; mDNS : `224.0.0.251:5353/UDP`, domaine `.local`.
> - DNS : port 53 UDP et TCP ; MX : petite valeur = prioritaire ; PTR dans `in-addr.arpa` avec les octets inversés.
> - ICMP : pas de ports ; traceroute exploite *Time Exceeded* ; redirect permet un MitM.
