## Qu’est-ce que la QoS

La **qualité de service** est la capacité à acheminer un type de trafic donné dans de bonnes conditions de disponibilité, débit, délai, gigue et taux de pertes. Elle sert aussi à garantir un partage équitable (*fair use*) : éviter que quelques utilisateurs (vidéo, P2P) consomment tout. La **neutralité du net** interdit en revanche à un FAI de dégrader le trafic de ses concurrents.

Deux grandes approches.

### Integrated Services (IntServ)

Le réseau simule un **circuit virtuel** : les flux réservent des ressources sur chaque routeur du chemin avec **RSVP** (*Resource ReSerVation Protocol*) ; MPLS fait de la commutation par étiquettes. Chaque routeur mémorise l’état de chaque flux.

- QoS « à grain fin », précise ;
- fonctionne à échelle réduite (gros réseau d’entreprise) mais **ne passe pas à l’échelle d’Internet** : trop d’états à mémoriser, coopération de tous les routeurs nécessaire.

### Differentiated Services (DiffServ)

On reste en mode datagramme. Chaque paquet est **marqué** d’une classe (champ **DSCP**, 6 bits de l’octet TOS) et chaque routeur traite les classes avec des **files d’attente** : le trafic est marqué (*marked*), mesuré (*metered*), régulé (*policed*) et mis en forme (*shaped*). Par exemple une classe normale et une classe **EF** (*Expedited Forwarding*) à transmettre avec un délai minimal et sans perte.

- QoS « à gros grain », moins précise ;
- ajoute peu de complexité au *best effort*, configuration locale à chaque routeur : c’est l’**approche dominante**.

## Les disciplines de file d’attente (qdisc) sous Linux

Une **qdisc** (*queuing discipline*) décide du volume envoyé (*traffic shaping*) et de l’ordre d’envoi selon des priorités.

> [!warn] On ne contrôle que la sortie
> - **Shaping** (mise en forme) : retarder ou jeter des paquets **en sortie** (*egress*) d’une interface. C’est ce que fait `tc`.
> - **Policing** : en **entrée** (*ingress*), on ne maîtrise pas l’émetteur ; on peut seulement jeter tôt les paquets pour que TCP ralentisse (ou marquer avec ECN).
> Conséquence pratique : pour limiter le trafic d’un LAN vers Internet, on configure `tc` sur l’**interface de sortie vers Internet**.

### Qdiscs classless (sans classes)

Elles ne peuvent qu’accepter, retarder, rejeter ou réordonner :

- **pfifo / bfifo** : FIFO avec un tampon limité en nombre de paquets (pfifo) ou en octets (bfifo) ;
- **pfifo_fast** : la qdisc **par défaut**, FIFO avec **3 bandes** de priorité choisies d’après le TOS ; la bande 1 n’est servie que si la bande 0 est vide, la bande 2 seulement si 0 et 1 sont vides (la correspondance TOS → bande est la *priomap*) ;
- **TBF** (*Token Bucket Filter*) : limite le débit d’une interface en autorisant de courtes rafales, peu coûteuse en CPU ;
- **SFQ** (*Stochastic Fairness Queuing*) : une file par conversation (choisie par hachage des TSAP), servies en **round robin** ; la fonction de hachage est changée régulièrement (`perturb`) pour que deux conversations ne restent pas longtemps en collision dans la même file. Utile quand l’interface est saturée ;
- **RED / GRED** (*Random Early Detection*) : pour les backbones à fort débit, en entrée.

### Le seau à jetons

Un seau se remplit de **jetons** à un rythme choisi (*rate*) jusqu’à sa capacité. Chaque paquet consomme un jeton (sous Linux, un jeton = un octet). Trois cas :

1. les paquets arrivent au rythme des jetons : ils passent sans attendre ;
2. ils arrivent moins vite : les jetons s’accumulent et permettront une **rafale** (*burst*) plus rapide que le rythme nominal ;
3. ils arrivent plus vite : les jetons s’épuisent, les paquets sont retardés puis jetés (*overlimit*).

```svg Le seau à jetons : il se remplit à débit constant ; un paquet ne peut partir qu’en consommant des jetons ; un seau plein autorise une rafale
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 225" width="600"><defs><marker id="ah-ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><text x="150" y="20" text-anchor="middle" class="small">jetons ajoutés au rythme rate</text><path d="M150,28 L150,58" class="ln" marker-end="url(#ah-ar3)"/><path d="M95,60 L105,160 L195,160 L205,60" class="ln" style="fill:none;stroke-width:2"/><circle cx="120" cy="148" r="7" class="warn"/><circle cx="140" cy="148" r="7" class="warn"/><circle cx="160" cy="148" r="7" class="warn"/><circle cx="180" cy="148" r="7" class="warn"/><circle cx="120" cy="130" r="7" class="warn"/><circle cx="140" cy="130" r="7" class="warn"/><circle cx="160" cy="130" r="7" class="warn"/><circle cx="180" cy="130" r="7" class="warn"/><circle cx="120" cy="112" r="7" class="warn"/><text x="150" y="182" text-anchor="middle" class="small">capacité = burst</text><rect x="330" y="120" width="50" height="30" rx="4" class="box2"/><rect x="390" y="120" width="50" height="30" rx="4" class="box2"/><rect x="450" y="120" width="50" height="30" rx="4" class="box2"/><text x="415" y="108" text-anchor="middle" class="small">paquets en attente</text><path d="M330,135 L215,135" class="ln" marker-end="url(#ah-ar3)"/><path d="M150,165 L150,205 L320,205" class="ln-ok" marker-end="url(#ah-ar3)"/><text x="420" y="209" text-anchor="middle" class="small t-ok">un paquet sort s’il prend ses jetons</text></svg>
```

Le *leaky bucket* (seau percé) lisse le débit sans permettre de rafale ; le *token bucket* autorise les rafales.

### RED

Une FIFO qui déborde jette les paquets qui arrivent (**DropTail**) ; tous les flux TCP touchés ralentissent ensemble et la ligne devient sous-utilisée. **RED** anticipe : au-delà d’un seuil $min$ de remplissage de la file, chaque paquet a une probabilité croissante d’être **marqué (ECN) ou jeté**, et au-delà de $max$ il l’est presque sûrement. Seuls quelques flux ralentissent, au hasard, et TCP est favorisé par rapport à UDP.

### Qdiscs classful (avec classes)

Le trafic est réparti dans des **classes** par des **filtres** (*classifier*), puis un **ordonnanceur** décide de l’ordre d’envoi. L’organisation est hiérarchique : chaque interface a une qdisc **racine**, chaque classe peut avoir des classes filles ou être une feuille (avec sa propre qdisc, pfifo_fast par défaut). Les éléments sont identifiés par `majeur:mineur`.

- **PRIO** : version configurable de pfifo_fast (plus de bandes, filtres sur autre chose que le TOS) ; elle crée immédiatement les classes `1:1`, `1:2`, `1:3` ;
- **CBQ** (*Class Based Queuing*) : la plus complexe ; elle estime le débit à partir du **temps d’inactivité** de la carte (pour passer de 100 à 10 Mbit/s, l’interface doit rester inactive 90 % du temps), ce qui est imprécis ;
- **HTB** (*Hierarchical Token Bucket*) : dépasse les limites de CBQ ; chaque classe a un débit **garanti** (`rate`) et un **plafond** (`ceil`), et peut **emprunter** la bande passante inutilisée de sa classe parente.

## La commande tc

```bash
tc -s qdisc ls dev eth1              # afficher la qdisc et ses statistiques
tc qdisc del dev eth1 root           # revenir à la configuration par défaut
```

### Les 4 étapes d’une configuration HTB

> [!tip] Mnémotechnique
> **Mangle MARK → Qdisc HTB → Class → Filter fw** (Marquer, Queue, Classer, Filtrer).

Objectif de l’annale : en sortie vers Internet (`eth1`), trafic général limité à 100 Mbit/s, SMTP à 40 Mbit/s.

```bash
# 1. Marquer les paquets SMTP (table mangle)
iptables -t mangle -A FORWARD -o eth1 -p tcp --dport 25 -j MARK --set-mark 1

# 2. Discipline HTB racine ; les paquets non classés vont en 1:10
tc qdisc del dev eth1 root 2>/dev/null
tc qdisc add dev eth1 root handle 1: htb default 10

# 3. Les classes
tc class add dev eth1 parent 1:   classid 1:1  htb rate 100mbit               # plafond global
tc class add dev eth1 parent 1:1  classid 1:10 htb rate 60mbit ceil 100mbit   # général, peut emprunter
tc class add dev eth1 parent 1:1  classid 1:20 htb rate 40mbit ceil 40mbit    # SMTP, strict

# 4. Diriger les paquets marqués 1 vers la classe 1:20
tc filter add dev eth1 parent 1: protocol ip prio 10 handle 1 fw flowid 1:20
```

```mermaid
%% Hiérarchie HTB de l’annale : la classe racine plafonne, les feuilles se partagent la bande passante
flowchart TB
  Q[qdisc racine 1: htb, default 10] --> C1[classe 1:1<br/>rate 100mbit]
  C1 --> C10[classe 1:10 : général<br/>rate 60mbit, ceil 100mbit]
  C1 --> C20[classe 1:20 : SMTP<br/>rate 40mbit, ceil 40mbit]
  F[filtre fw : mark 1] -.-> C20
  M[iptables mangle : SMTP → MARK 1] -.-> F
  classDef acc fill:#fffff6,stroke:#00000e
  classDef ok fill:#fffff7,stroke:#00000f
  class Q acc
  class C10,C20 ok
```

- `rate` : débit garanti ; `ceil` : débit maximal en empruntant au parent ;
- `rate = ceil` : la classe ne peut pas emprunter (limite stricte) ;
- `default 10` : classe des paquets qu’aucun filtre n’a classés ;
- `handle 1 fw` : correspond aux paquets dont la **fwmark** vaut 1.

On peut aussi classer directement avec le filtre **u32** :

```bash
tc filter add dev eth0 protocol ip parent 1:0 prio 1 u32 match ip dport 80 0xffff flowid 1:10
tc filter add dev eth0 parent 1:0 protocol ip prio 1 u32 match ip dst 4.3.2.1/32 flowid 1:1
tc filter add dev eth0 parent 1:0 protocol ip prio 10 u32 match ip tos 0x10 0xff flowid 1:4
```

Le cours insiste : **on n’apprend pas la syntaxe de `tc filter`**, seulement celle d’iptables ; la combinaison iptables (MARK) + `fw` est la méthode à privilégier.

Exemple du cours avec feuilles SFQ : web à 5 Mbit/s, SMTP à 3 Mbit/s (jusqu’à 6), le reste avec un petit débit garanti mais pouvant tout prendre, le tout plafonné à 6 Mbit/s ; chaque classe feuille reçoit `sfq perturb 10` pour partager équitablement entre conversations.

## Simuler un réseau dégradé : netem

```bash
tc qdisc add dev eth0 root netem delay 100ms 75ms   # retard 100 ms ± 75 ms (réordonnancement)
tc qdisc change dev eth0 root netem loss 0.1%        # pertes
tc qdisc change dev eth0 root netem corrupt 0.1%     # corruption
```

**netem** permet de tester une application en conditions « réelles » ; une forte gigue fait chuter le débit de TCP (réordonnancement interprété comme des pertes).

> [!exam] À retenir
> - IntServ/RSVP = réservation, ne passe pas à l’échelle ; DiffServ/DSCP = classes et files, approche dominante.
> - tc agit en **egress** : configurer l’interface de **sortie**.
> - pfifo_fast par défaut, 3 bandes ; TBF limite avec rafales ; SFQ équité par conversation ; RED jette tôt et au hasard.
> - HTB : rate garanti, ceil plafond, rate = ceil → pas d’emprunt ; 4 étapes MARK → qdisc → class → filter fw.
