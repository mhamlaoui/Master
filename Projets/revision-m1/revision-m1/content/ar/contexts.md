@@ id=td1-societe title="TD 1, exercice 2 : la société 131.17.96.0/19"
Une société a obtenu le réseau **131.17.96.0/19**. Le schéma de l’énoncé (redessiné ci-dessous, les « ? » et « _ » sont à compléter) relie trois réseaux /22 au routeur R1, le réseau Vente /20 au routeur R2, R1 et R2 par le réseau I, et R2 au FAI.

(a) Compléter les informations manquantes sur le schéma.

(b) Est-il possible de rajouter un nouveau réseau ? Donner son adresse et son préfixe.

(c) Donner la table de routage du routeur R2 qui permet l’accès à Internet. Est-il possible de combiner les destinations accessibles par le routeur R1 ?

```svg Le schéma de l’exercice 2 avec ses trous : adresses des réseaux et des interfaces de routeurs à retrouver
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 770 270" width="770"><rect x="20" y="20" width="150" height="56" rx="6" class="ok"/><text x="95" y="40" text-anchor="middle">Admin</text><text x="95" y="57" text-anchor="middle" class="small mono">131.17.96.0/22</text><text x="95" y="71" text-anchor="middle" class="small mono">R1 : 131.17.__.254</text><path d="M170,48 L270,128" class="ln"/><rect x="20" y="100" width="150" height="56" rx="6" class="ok"/><text x="95" y="120" text-anchor="middle">Direction</text><text x="95" y="137" text-anchor="middle" class="small mono">?/22</text><text x="95" y="151" text-anchor="middle" class="small mono">R1 : 131.17.103.254</text><path d="M170,128 L270,128" class="ln"/><rect x="20" y="180" width="150" height="56" rx="6" class="ok"/><text x="95" y="200" text-anchor="middle">Prod</text><text x="95" y="217" text-anchor="middle" class="small mono">?/22</text><text x="95" y="231" text-anchor="middle" class="small mono">R1 : 131.17.107.___</text><path d="M170,208 L270,128" class="ln"/><circle cx="290" cy="128" r="22" class="warn"/><text x="290" y="133" text-anchor="middle">R1</text><path d="M312,128 L478,128" class="ln"/><text x="395" y="110" text-anchor="middle" class="small mono">réseau I : 192.168.1.0/24</text><text x="395" y="150" text-anchor="middle" class="small mono">R1 = .253 · R2 = .254</text><circle cx="500" cy="128" r="22" class="warn"/><text x="500" y="133" text-anchor="middle">R2</text><rect x="430" y="200" width="150" height="56" rx="6" class="ok"/><text x="505" y="220" text-anchor="middle">Vente</text><text x="505" y="237" text-anchor="middle" class="small mono">?/20</text><text x="505" y="251" text-anchor="middle" class="small mono">R2 : 131.__.127.254</text><path d="M500,150 L505,200" class="ln"/><path d="M522,128 L600,128" class="ln"/><rect x="600" y="90" width="150" height="76" rx="6" class="acc"/><text x="675" y="110" text-anchor="middle">FAI → Internet</text><text x="675" y="128" text-anchor="middle" class="small mono">193.50.128.0/17</text><text x="675" y="143" text-anchor="middle" class="small mono">R2 = 193.50.128.201</text><text x="675" y="158" text-anchor="middle" class="small mono">FAI = 193.50.255.254</text></svg>
```

@@ id=td15-topologie title="TD 1.5 : topologie virtualisée (h1, r1, r2, h2)"
On construit un réseau **fermé** (sans accès à Internet) composé de 3 réseaux correspondant à 3 switches (s1 : 192.168.10.0/24, s2 : 192.168.20.0/24, internet : 10.0.0.0/24), de deux routeurs r1 et r2 et de deux hôtes h1 et h2, chacun connecté à son réseau s. Adresses : h1-eth0 192.168.10.1/24, r1-eth0 192.168.10.254/24, r1-eth1 10.0.0.1/24, r2-eth1 10.0.0.2/24, r2-eth0 192.168.20.254/24, h2-eth0 192.168.20.1/24.

```svg La topologie du TD : deux réseaux locaux reliés par deux routeurs à travers un réseau « internet » simulé ; sous chaque élément, ses adresses
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 130" width="700"><path d="M40,60 L140,60" class="ln"/><path d="M140,60 L240,60" class="ln"/><path d="M240,60 L350,60" class="ln"/><path d="M350,60 L460,60" class="ln"/><path d="M460,60 L560,60" class="ln"/><path d="M560,60 L660,60" class="ln"/><rect x="14" y="40" width="52" height="40" rx="6" class="box"/><text x="40" y="65" text-anchor="middle" class="small">h1</text><text x="40" y="102" text-anchor="middle" class="small mono">.10.1</text><rect x="110" y="45" width="60" height="30" rx="4" class="acc"/><text x="140" y="65" text-anchor="middle" class="small">s1</text><text x="140" y="102" text-anchor="middle" class="small mono">192.168.10</text><text x="140" y="116" text-anchor="middle" class="small mono">.0/24</text><circle cx="240" cy="60" r="24" class="warn"/><text x="240" y="65" text-anchor="middle" class="small">r1</text><text x="240" y="102" text-anchor="middle" class="small mono">.10.254</text><text x="240" y="116" text-anchor="middle" class="small mono">10.0.0.1</text><rect x="320" y="45" width="60" height="30" rx="4" class="acc"/><text x="350" y="65" text-anchor="middle" class="small">internet</text><text x="350" y="102" text-anchor="middle" class="small mono">10.0.0.0/24</text><circle cx="460" cy="60" r="24" class="warn"/><text x="460" y="65" text-anchor="middle" class="small">r2</text><text x="460" y="102" text-anchor="middle" class="small mono">10.0.0.2</text><text x="460" y="116" text-anchor="middle" class="small mono">.20.254</text><rect x="530" y="45" width="60" height="30" rx="4" class="acc"/><text x="560" y="65" text-anchor="middle" class="small">s2</text><text x="560" y="102" text-anchor="middle" class="small mono">192.168.20</text><text x="560" y="116" text-anchor="middle" class="small mono">.0/24</text><rect x="634" y="40" width="52" height="40" rx="6" class="box"/><text x="660" y="65" text-anchor="middle" class="small">h2</text><text x="660" y="102" text-anchor="middle" class="small mono">.20.1</text></svg>
```

| Interface | Adresse |
|---|---|
| h1-eth0 | 192.168.10.1/24 |
| r1-eth0 (côté s1) | 192.168.10.254/24 |
| r1-eth1 (côté internet) | 10.0.0.1/24 |
| r2-eth1 (côté internet) | 10.0.0.2/24 |
| r2-eth0 (côté s2) | 192.168.20.254/24 |
| h2-eth0 | 192.168.20.1/24 |

Le script du TD crée les espaces de noms (`ip netns add`), les switches Open vSwitch (`ovs-vsctl add-br`) et les câbles virtuels (paires veth), active les interfaces, **mais ne configure ni adresse IP ni route**.

@@ id=td2-dmz title="TD 2, exercice 1 : firewall avec DMZ"
Une société dispose de **137.204.212.0/24** : une DMZ 137.204.212.128/25 (serveur web 137.204.212.208, serveur mail 137.204.212.209) derrière l’interface **eth0** du routeur-filtre, le réseau interne 137.204.212.0/25 (hôtes A 137.204.212.11 et B 137.204.212.7) derrière **eth2**, et Internet derrière **eth1**. Deux niveaux de sécurité : les hôtes internes doivent être protégés des accès non autorisés depuis Internet ; les serveurs de la DMZ doivent être accessibles depuis l’extérieur. Le firewall doit être configuré de sorte que :

- toute connexion initiée de l’extérieur vers la DMZ soit autorisée si l’adresse et le port de destination correspondent à un serveur public ;
- toute connexion initiée depuis la DMZ vers Internet soit autorisée ;
- toute connexion initiée depuis le réseau interne vers la DMZ ou Internet soit autorisée ;
- tout le reste soit bloqué.

(N’importe quelle adresse se note 0.0.0.0/0.) Donner la configuration du firewall.

```svg Architecture à trois pattes : le firewall sépare Internet, la DMZ (serveurs publics) et le réseau interne
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 255" width="720"><defs><marker id="ah-ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><circle cx="350" cy="120" r="34" class="warn"/><text x="350" y="125" text-anchor="middle" class="small">firewall</text><rect x="0" y="92" width="160" height="56" rx="8" class="box"/><text x="80" y="117" text-anchor="middle">Internet</text><text x="80" y="135" text-anchor="middle" class="small">eth1</text><path d="M317.6,120.0 L160,120" class="ln"/><rect x="540" y="32" width="160" height="56" rx="8" class="acc"/><text x="620" y="57" text-anchor="middle">DMZ .128/25</text><text x="620" y="75" text-anchor="middle" class="small">eth0 : web .208, mail .209</text><path d="M382.4,102.0 L540,60" class="ln"/><rect x="540" y="162" width="160" height="56" rx="8" class="ok"/><text x="620" y="187" text-anchor="middle">Interne .0/25</text><text x="620" y="205" text-anchor="middle" class="small">eth2</text><path d="M382.4,141.0 L540,190" class="ln"/><text x="350" y="30" text-anchor="middle" class="small t-acc">Internet → DMZ : seulement .208:80/443 et .209:25</text><text x="350" y="245" text-anchor="middle" class="small t-ko">DMZ → Interne : interdit (un serveur compromis ne doit pas atteindre le LAN)</text></svg>
```

@@ id=td2-trace title="TD 2, exercice 2 : la trace à analyser"
Soit la trace suivante :

```text
Chain FORWARD (policy DROP 345 packets, 23678 bytes)
 pkts bytes target  prot opt in   out  source        destination
   57  2280 REJECT  tcp  --  eth1 eth2 210.12.56.35  164.81.45.78  tcp dpt:22 reject-with tcp-reset
```

(a) Quelle commande a fourni cette trace ?

(b) Donner la commande iptables qui a défini cette règle.

(c) Cette règle a-t-elle déjà été utilisée ?

(d) La règle est-elle bien adaptée à la *policy* ?

(e) Qu’indiquerait nmap s’il auditait ce firewall ?

@@ id=td2-pme title="TD 2, exercice 3 : le firewall d’une PME"
Une PME : réseau interne **172.16.0.0/12** (serveur 172.16.0.50) derrière **eth0** du routeur (172.16.0.254), Internet derrière **eth1** (175.17.33.45). Politique : autoriser intérieur → extérieur ; bloquer extérieur → intérieur ; autoriser depuis l’extérieur l’accès à 172.16.0.50 pour le web (http, https) et ssh.

(a) Dans quel type de réseau est installé le serveur 172.16.0.50 ? Donner la configuration Netfilter (commandes iptables) conforme à la politique.

La PME achète le réseau **175.17.33.128/25** et reconfigure : réseau interne 175.17.33.128/25 (serveur 175.17.33.129) derrière eth0 (175.17.33.254), eth1 toujours en 175.17.33.45.

(b) Donner la nouvelle configuration iptables conforme à la même politique.

(c) Protéger l’accès SSH de 175.17.33.129 contre les attaques par force brute : quelle(s) commande(s) iptables ?

@@ id=annale-ex1 title="Annale 2022, exercice 1 : DNAT piloté par un serveur UDP"
Écrire un programme réalisant le contrôle de la redirection des connexions HTTPS d’une machine donnée : le serveur de contrôle S, basé sur UDP, s’exécute sur le routeur R (port 6677) ; une machine M lui envoie un paquet UDP contenant l’adresse IP du serveur vers lequel elle veut être redirigée ; S obtient l’adresse de M depuis le TSAP d’origine du paquet, extrait l’adresse du serveur du contenu, et configure le firewall de R pour rediriger les connexions HTTPS de M vers ce serveur. R relie le réseau 10.0.0.0/24 (eth0) à Internet (eth1).

a. Configuration initiale du firewall de R bloquant toutes les connexions vers l’extérieur depuis 10.0.0.0/24. (1 pt) b. Configuration redirigeant les connexions HTTPS de 10.0.0.25 à destination de R vers le serveur 164.81.2.34. (1 pt) c. Programme Python du serveur S. (3 pts)

@@ id=annale-ex2 title="Annale 2022, exercice 2 : équilibrage de charge"
On veut réaliser de l’équilibrage de charge par configuration du firewall sur le routeur R (eth0 côté 193.50.185.0/24, eth1 côté 132.67.89.0/24) : découper le réseau 193.50.185.0 en 4 groupes d’adresses de même taille ; rediriger les connexions HTTP vers le serveur 132.67.89.118 depuis une machine de chaque groupe vers l’une des 4 adresses 132.67.89.119, .120, .121, .122. Donner la configuration du firewall.

@@ id=annale-ex3 title="Annale 2022, exercice 3 : routage asymétrique"
Deux routeurs R1 et R2 relient ResA (164.81.10.0/24, derrière R1), ResB (10.0.0.0/24) et ResC (172.16.0.0/24), deux réseaux qui relient R1 et R2, et ResD (201.20.18.0/24, vers Internet, derrière R2 ; routeur du FAI 201.20.18.254). ResC est plus rapide que ResB ; le trafic de ResA passe par défaut par ResB ; seul le trafic TCP est autorisé depuis ResA vers ResD et Internet.

a. Donner la table de routage et la configuration du firewall de R1 et R2. (2 pts) b. Donner une méthode utilisant le firewall permettant au trafic TCP de ResA vers ResD de passer à l’aller par ResB et au retour par ResC. (2 pts)

Adresses des interfaces :

- ResA `164.81.10.0/24` derrière R1 (`eth0` = `.254`) ;
- ResB `10.0.0.0/24`, lien **lent** : R1 `eth2` = `10.0.0.254`, R2 `eth2` = `10.0.0.253` ;
- ResC `172.16.0.0/24`, lien **rapide** : R1 `eth1` = `172.16.0.254`, R2 `eth0` = `172.16.0.253` ;
- ResD `201.20.18.0/24` vers Internet : R2 `eth1` = `201.20.18.35`, FAI `201.20.18.254`.

@@ id=annale-ex4 title="Annale 2022, exercice 4 : politique de sécurité complète"
Le routeur R relie ResA (172.16.0.0/24, eth0 = 172.16.0.254) et ResB (193.50.185.0/24, eth1 = 193.50.185.42) ; le routeur du FAI est 193.50.185.254. Politique de sécurité : i. le routeur est accessible en SSH uniquement depuis ResA ; ii. le trafic de ResA en HTTP, HTTPS et SMTP est autorisé vers Internet ; iii. tout trafic DNS est redirigé vers 1.1.1.1 ; iv. tout le reste est bloqué.

a. Configuration de routage de R. (1 pt) b. Configuration du firewall, en indiquant le numéro de la règle de politique traitée par chaque règle. (4 pts) c. On veut limiter le trafic général en sortie de ResA à 100 Mbit/s par défaut et à 40 Mbit/s pour le SMTP : comment faire ? (3 pts)
