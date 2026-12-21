## L’ouverture : la poignée de main en trois temps

**L’idée** : avant de parler, chacun doit savoir que l’autre l’entend et connaître le numéro à partir duquel il va compter les octets. Comme au téléphone : « tu m’entends ? » – « oui, et toi tu m’entends ? » – « oui ».

```mermaid
%% Poignée de main TCP : chaque SYN « consomme » un numéro, d’où les acquittements x+1 et y+1
sequenceDiagram
  participant C as Client (connect)
  participant S as Serveur (listen / accept)
  Note over C: SYN_SENT
  C->>S: SYN, seq = x
  Note over S: SYN_RCVD
  S->>C: SYN + ACK, seq = y, ack = x + 1
  Note over C: ESTABLISHED
  C->>S: ACK, ack = y + 1
  Note over S: ESTABLISHED
```

- Chaque côté ouvre une **demi-connexion** ; le serveur combine son SYN et son ACK dans un seul segment (*piggybacking*) : 3 échanges au lieu de 4.
- Les **numéros de séquence initiaux** (ISN) sont **aléatoires** : on évite l’injection de segments par un attaquant qui devinerait les numéros.
- Le **SYN et le FIN consomment chacun un numéro de séquence**, comme s’ils étaient un octet de données. Exemple : le client envoie SYN avec seq = 1000 ; le serveur répond SYN+ACK avec ack = **1001** (« j’ai bien reçu ton octet 1000, le SYN, j’attends le 1001 ») et son propre seq = 5000 ; le client termine par ACK avec ack = 5001. Le premier octet de données du client portera le numéro 1001.
- Ouverture **passive** (serveur : `listen`/`accept`) et **active** (client : `connect`).
- Pare-feu : « **qui envoie le SYN est le client** ». Bloquer les SYN entrants suffit à interdire les connexions venant de l’extérieur.

## La fermeture et les états

Fermeture en **4 segments** (FIN, ACK, FIN, ACK) car chaque sens se ferme indépendamment : on peut avoir fini d’envoyer et continuer à recevoir (*half-close*).

```mermaid
%% Fermeture TCP en quatre segments : chaque sens se ferme séparément
sequenceDiagram
  participant A as A (ferme en premier)
  participant B as B
  A->>B: FIN
  Note over A: FIN_WAIT_1
  B->>A: ACK
  Note over A: FIN_WAIT_2
  Note over B: CLOSE_WAIT (peut encore envoyer)
  B->>A: FIN
  Note over B: LAST_ACK
  A->>B: ACK
  Note over A: TIME_WAIT pendant 2 MSL
```

Celui qui ferme en premier passe par l’état **TIME_WAIT** pendant **2 MSL** (environ 30 s à 2 min) : un vieux segment retardé ne doit pas être pris pour un segment d’une nouvelle connexion sur les mêmes TSAP. C’est pourquoi relancer aussitôt un serveur donne « *Address already in use* », d’où l’option `SO_REUSEADDR`.

États à connaître : LISTEN, SYN_SENT, SYN_RCVD, ESTABLISHED, FIN_WAIT_1, FIN_WAIT_2, CLOSE_WAIT, LAST_ACK, TIME_WAIT, CLOSED (visibles avec `ss -tan` ou `netstat`).

> [!def] RST
> Envoyé quand un segment arrive pour une connexion qui **n’existe pas** (par exemple un SYN vers un port fermé : réponse **RST+ACK** avec ack = seq du SYN + 1), ou pour couper brutalement. Un RST n’est **pas acquitté**.
> En audit : **SYN+ACK = port ouvert**, **RST = port fermé**, pas de réponse = filtré par un pare-feu.

## La fiabilité

- Le récepteur acquitte en indiquant le **prochain octet attendu** (acquittement **cumulatif**).
- L’émetteur arme un temporisateur (RTO, calculé à partir du RTT mesuré) ; à expiration sans acquittement, il **réémet**.
- Les doublons sont éliminés grâce aux numéros de séquence ; les segments hors ordre sont rangés à leur place dans le tampon de réception et l’application ne reçoit que des données **dans l’ordre**.

## Le contrôle de flux : la fenêtre glissante

Sans fenêtre, l’émetteur envoie un segment puis attend son acquittement : un seul segment par RTT, le tuyau est presque vide. Avec une fenêtre de $W$ octets, il peut avoir $W$ octets « en vol » sans acquittement.

```svg La fenêtre glissante vue par l’émetteur : les octets 7 à 11 sont « en vol », 12 à 15 peuvent partir sans attendre, au-delà il faut attendre un acquittement
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 162" width="700"><rect x="20" y="40" width="30" height="34" rx="0" class="ok"/><text x="35" y="62" text-anchor="middle" class="small">1</text><rect x="50" y="40" width="30" height="34" rx="0" class="ok"/><text x="65" y="62" text-anchor="middle" class="small">2</text><rect x="80" y="40" width="30" height="34" rx="0" class="ok"/><text x="95" y="62" text-anchor="middle" class="small">3</text><rect x="110" y="40" width="30" height="34" rx="0" class="ok"/><text x="125" y="62" text-anchor="middle" class="small">4</text><rect x="140" y="40" width="30" height="34" rx="0" class="ok"/><text x="155" y="62" text-anchor="middle" class="small">5</text><rect x="170" y="40" width="30" height="34" rx="0" class="ok"/><text x="185" y="62" text-anchor="middle" class="small">6</text><text x="110" y="100" text-anchor="middle" class="small">acquittés</text><rect x="200" y="40" width="30" height="34" rx="0" class="acc"/><text x="215" y="62" text-anchor="middle" class="small">7</text><rect x="230" y="40" width="30" height="34" rx="0" class="acc"/><text x="245" y="62" text-anchor="middle" class="small">8</text><rect x="260" y="40" width="30" height="34" rx="0" class="acc"/><text x="275" y="62" text-anchor="middle" class="small">9</text><rect x="290" y="40" width="30" height="34" rx="0" class="acc"/><text x="305" y="62" text-anchor="middle" class="small">10</text><rect x="320" y="40" width="30" height="34" rx="0" class="acc"/><text x="335" y="62" text-anchor="middle" class="small">11</text><text x="275" y="100" text-anchor="middle" class="small">envoyés, non acquittés</text><rect x="350" y="40" width="30" height="34" rx="0" class="box2"/><text x="365" y="62" text-anchor="middle" class="small">12</text><rect x="380" y="40" width="30" height="34" rx="0" class="box2"/><text x="395" y="62" text-anchor="middle" class="small">13</text><rect x="410" y="40" width="30" height="34" rx="0" class="box2"/><text x="425" y="62" text-anchor="middle" class="small">14</text><rect x="440" y="40" width="30" height="34" rx="0" class="box2"/><text x="455" y="62" text-anchor="middle" class="small">15</text><text x="410" y="100" text-anchor="middle" class="small">envoyables tout de suite</text><rect x="470" y="40" width="30" height="34" rx="0" class="box"/><text x="485" y="62" text-anchor="middle" class="small">16</text><rect x="500" y="40" width="30" height="34" rx="0" class="box"/><text x="515" y="62" text-anchor="middle" class="small">17</text><rect x="530" y="40" width="30" height="34" rx="0" class="box"/><text x="545" y="62" text-anchor="middle" class="small">18</text><rect x="560" y="40" width="30" height="34" rx="0" class="box"/><text x="575" y="62" text-anchor="middle" class="small">19</text><rect x="590" y="40" width="30" height="34" rx="0" class="box"/><text x="605" y="62" text-anchor="middle" class="small">20</text><rect x="620" y="40" width="30" height="34" rx="0" class="box"/><text x="635" y="62" text-anchor="middle" class="small">21</text><rect x="650" y="40" width="30" height="34" rx="0" class="box"/><text x="665" y="62" text-anchor="middle" class="small">22</text><text x="575" y="100" text-anchor="middle" class="small">interdits (hors fenêtre)</text><path d="M200,30 L200,84 M470,30 L470,84" class="ln-acc" style="stroke-width:3"/><path d="M200,22 L470,22" class="ln-acc"/><text x="335" y="16" text-anchor="middle" class="small t-acc">fenêtre annoncée par le récepteur (9 octets ici)</text><text x="200" y="128" text-anchor="middle" class="small mono">LastByteAcked</text><text x="470" y="128" text-anchor="middle" class="small mono">LastByteAcked + fenêtre</text><text x="350" y="152" text-anchor="middle" class="small">chaque ACK fait glisser la fenêtre vers la droite</text></svg>
```

> [!def] Fenêtre TCP
> Exprimée en **octets** (pas en segments), annoncée par le **récepteur** dans chaque segment (place libre dans son tampon), elle varie au cours du temps et existe dans les deux sens. L’émetteur envoie entre `LastByteAcked` et `LastByteAcked + fenêtre`. Une fenêtre à 0 bloque l’émetteur, qui sonde périodiquement.

> [!thm] Débit maximal
> $$
> \text{débit}_{\max} \approx \frac{\text{fenêtre}}{\text{RTT}}
> $$
> **Pourquoi ?** En un aller-retour (RTT), l’émetteur ne peut envoyer au plus qu’une fenêtre avant de recevoir le premier acquittement qui l’autorise à continuer.
> Fenêtre maximale sur 16 bits = 65 535 octets ; avec RTT = 100 ms : $65\,535/0{,}1 \approx 655$ ko/s ≈ **5,2 Mbit/s**, quel que soit le débit du lien. D’où l’option **Window Scale** (facteur multiplicatif négocié dans le SYN).

## Les petits segments

- **Silly Window Syndrome** (« syndrome de la fenêtre stupide ») : si l’application réceptrice lit les données octet par octet, le récepteur libère 1 octet à la fois et annonce une fenêtre de 1 octet ; l’émetteur envoie alors un segment avec 1 octet utile et 40 octets d’en-têtes (IP + TCP), soit 97 % de gaspillage. **Solution de Clark** (côté récepteur) : continuer d’annoncer une fenêtre **nulle** tant qu’il n’y a pas assez de place libre (au moins un MSS, ou la moitié du tampon).
- **Algorithme de Nagle** (côté émetteur) : tant qu’il reste des données non acquittées, accumuler les petites écritures au lieu d’envoyer des petits segments. On le désactive avec **TCP_NODELAY** (jeux, SSH interactif).
- **PSH** : traverser les tampons (émission et remise immédiates). **URG** + pointeur urgent : données à traiter en priorité (Ctrl-C en Telnet).
- Mode **interactif** (segments d’un octet, SSH) contre mode **en masse** (segments pleins, transfert de fichier).

## Les options

Négociées dans le SYN : **MSS** (taille max des données d’un segment), **Window Scale**, **SACK** (acquitter des blocs non contigus, RFC 2018), **Timestamp** (mesure du RTT, RFC 1323). Le **keepalive** garde la connexion vivante à travers un NAT ou un pare-feu.

Le **contrôle de congestion** (différent du contrôle de flux : il protège le réseau, pas le récepteur) utilise une fenêtre de congestion : démarrage lent (*slow start*), puis augmentation linéaire et division par 2 en cas de perte.

## Les métriques

- **Latence** : temps de passage de l’émetteur au récepteur (difficile à mesurer : horloges non synchronisées).
- **RTT** : temps aller-retour, mesuré par l’émetteur seul (`ping`, option Timestamp). Latence ≈ RTT/2 si le chemin est symétrique.
- **Gigue** (*jitter*) : variation de la latence, $J = \text{latence}(n) - \text{latence}(n-1)$. Cruciale en temps réel : « mieux vaut une forte latence stable qu’une faible latence qui varie » (on compense par un tampon de lecture).
- **Débit** : quantité de données par seconde (attention : 1 octet = 8 bits).

> [!def] Décomposition du délai
> **Transmission** (taille / débit du lien) + **propagation** (distance / vitesse, environ $2\cdot10^8$ m/s dans le cuivre ou la fibre) + **traitement** + **file d’attente**.

> [!ex] Fichier de 1 Mo sur 10 Mbit/s et 2000 km
> - **Transmission** (le temps de « pousser » tous les bits sur le câble) : 1 Mo = $8 \cdot 10^6$ bits, à $10^7$ bits/s, soit $8\cdot10^6 / 10^7 = 0{,}8$ s.
> - **Propagation** (le temps que le premier bit parcoure la distance) : $2\,000$ km $= 2\cdot10^6$ m, à $2\cdot10^8$ m/s, soit $10^{-2}$ s $= 10$ ms.
>
> Pour un gros fichier, c’est la **transmission** qui domine (0,8 s contre 10 ms) ; pour un petit message (un SYN de 60 octets, transmis en 48 µs), c’est la **propagation**.

> [!exam] À retenir
> - SYN, SYN+ACK, ACK ; ISN aléatoires ; SYN et FIN consomment un numéro.
> - Fermeture en 4 segments ; TIME_WAIT = 2 MSL chez celui qui ferme en premier.
> - SYN+ACK = ouvert, RST = fermé, rien = filtré.
> - Débit max = fenêtre / RTT (65 535 o et 100 ms → 5,2 Mbit/s).
