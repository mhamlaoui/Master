## Le squelette d’un firewall stateful

```bash
sysctl -w net.ipv4.ip_forward=1          # le routeur transfère les paquets
iptables -F ; iptables -t nat -F          # repartir d'une configuration propre
iptables -P INPUT DROP                    # politique : liste blanche
iptables -P OUTPUT DROP
iptables -P FORWARD DROP
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT   # toutes les réponses
# puis une règle NEW par flux autorisé, avec -i, -o, -s, -d, -p, --dport
```

- **FORWARD** : ce qui **traverse** le routeur (tout ce TD) ; INPUT/OUTPUT : le routeur lui-même.
- Les règles sont testées **dans l’ordre**, la première qui correspond décide ; sinon la **politique** s’applique.
- `-i` et `-o` fixent le **sens** ; `-s` empêche l’**usurpation** (un paquet entrant par l’interface interne doit avoir une source interne) ; `-d` + `--dport` limitent au **service** précis.
- États : **NEW** (premier paquet, SYN), **ESTABLISHED**, **RELATED** (ICMP d’erreur, données FTP).

## Exercice 1 — Firewall avec DMZ

> [!enonce] Énoncé — Exercice 1
> Une société dispose de **137.204.212.0/24** : une DMZ 137.204.212.128/25 (serveur web 137.204.212.208, serveur mail 137.204.212.209) derrière l’interface **eth0** du routeur-filtre, le réseau interne 137.204.212.0/25 (hôtes A 137.204.212.11 et B 137.204.212.7) derrière **eth2**, et Internet derrière **eth1**. Deux niveaux de sécurité : les hôtes internes doivent être protégés des accès non autorisés depuis Internet ; les serveurs de la DMZ doivent être accessibles depuis l’extérieur. Le firewall doit être configuré de sorte que :
>
> - toute connexion initiée de l’extérieur vers la DMZ soit autorisée si l’adresse et le port de destination correspondent à un serveur public ;
> - toute connexion initiée depuis la DMZ vers Internet soit autorisée ;
> - toute connexion initiée depuis le réseau interne vers la DMZ ou Internet soit autorisée ;
> - tout le reste soit bloqué.
>
> (N’importe quelle adresse se note 0.0.0.0/0.) Donner la configuration du firewall.

Réseau 137.204.212.0/24 : **DMZ** 137.204.212.128/25 sur **eth0** (web .208, mail .209), **interne** 137.204.212.0/25 sur **eth2**, **Internet** sur **eth1**.

```svg Architecture à trois pattes : le firewall sépare Internet, la DMZ (serveurs publics) et le réseau interne
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 255" width="720"><defs><marker id="ah-ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><circle cx="350" cy="120" r="34" class="warn"/><text x="350" y="125" text-anchor="middle" class="small">firewall</text><rect x="0" y="92" width="160" height="56" rx="8" class="box"/><text x="80" y="117" text-anchor="middle">Internet</text><text x="80" y="135" text-anchor="middle" class="small">eth1</text><path d="M317.6,120.0 L160,120" class="ln"/><rect x="540" y="32" width="160" height="56" rx="8" class="acc"/><text x="620" y="57" text-anchor="middle">DMZ .128/25</text><text x="620" y="75" text-anchor="middle" class="small">eth0 : web .208, mail .209</text><path d="M382.4,102.0 L540,60" class="ln"/><rect x="540" y="162" width="160" height="56" rx="8" class="ok"/><text x="620" y="187" text-anchor="middle">Interne .0/25</text><text x="620" y="205" text-anchor="middle" class="small">eth2</text><path d="M382.4,141.0 L540,190" class="ln"/><text x="350" y="30" text-anchor="middle" class="small t-acc">Internet → DMZ : seulement .208:80/443 et .209:25</text><text x="350" y="245" text-anchor="middle" class="small t-ko">DMZ → Interne : interdit (un serveur compromis ne doit pas atteindre le LAN)</text></svg>
```

| Initiée par ↓ / vers → | Internet | DMZ | Interne |
|---|---|---|---|
| **Internet** | – | oui, seulement .208:80/443 et .209:25 | non |
| **DMZ** | oui | – | **non** |
| **Interne** | oui | oui | – |

```bash
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
# Internet -> DMZ : services publics uniquement
iptables -A FORWARD -i eth1 -o eth0 -p tcp -d 137.204.212.208 --dport 80  -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth1 -o eth0 -p tcp -d 137.204.212.208 --dport 443 -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth1 -o eth0 -p tcp -d 137.204.212.209 --dport 25  -m state --state NEW -j ACCEPT
# DMZ -> Internet
iptables -A FORWARD -i eth0 -o eth1 -s 137.204.212.128/25 -m state --state NEW -j ACCEPT
# Interne -> DMZ et Internet
iptables -A FORWARD -i eth2 -o eth0 -s 137.204.212.0/25 -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth2 -o eth1 -s 137.204.212.0/25 -m state --state NEW -j ACCEPT
```

**Comment lire ces règles.** La politique de FORWARD est DROP (squelette ci-dessus) : tout ce qui n’est pas explicitement autorisé est jeté. On n’écrit donc que des règles ACCEPT, une par case « oui » du tableau.

- **La première règle** accepte tous les paquets d’une connexion **déjà acceptée** (ESTABLISHED) ou liée à une connexion acceptée (RELATED, par exemple un message ICMP d’erreur). Grâce à elle, il suffit ensuite d’autoriser le **premier paquet** (NEW) d’une connexion dans le bon sens : les réponses passent automatiquement. Elle est placée en tête car c’est elle qui correspond à l’immense majorité des paquets.
- **Internet → DMZ** : seulement le premier paquet vers le port 80 ou 443 du serveur web (.208), ou vers le port 25 du serveur mail (.209). `-i eth1 -o eth0` impose le sens (entrée côté Internet, sortie côté DMZ).
- **DMZ → Internet** : les serveurs peuvent ouvrir des connexions vers l’extérieur (le serveur mail doit envoyer le courrier). `-s 137.204.212.128/25` vérifie que la source est bien une adresse de la DMZ (contre l’usurpation d’adresse).
- **Interne → DMZ et Internet** : les hôtes internes peuvent tout initier.
- **Rien d’autre** : en particulier aucune règle Internet → interne ni DMZ → interne, que la politique DROP bloque.

**Pourquoi DMZ → interne est interdit.** C’est le principe même de la DMZ : les serveurs publics sont les machines les plus exposées. Si l’un d’eux est compromis, il ne doit pas pouvoir servir de **rebond** pour attaquer le réseau interne.

> [!warn] Deux pièges
> Ouvrir `-d 137.204.212.208` **sans port** expose tous les services du serveur. Oublier la règle **ESTABLISHED,RELATED** : les SYN passent mais aucune réponse ne revient.

## Exercice 2 — Lire une trace

> [!enonce] Énoncé — Exercice 2
> Soit la trace suivante :
>
> ```text
> Chain FORWARD (policy DROP 345 packets, 23678 bytes)
>  pkts bytes target  prot opt in   out  source        destination
>    57  2280 REJECT  tcp  --  eth1 eth2 210.12.56.35  164.81.45.78  tcp dpt:22 reject-with tcp-reset
> ```
>
> (a) Quelle commande a fourni cette trace ?
>
> (b) Donner la commande iptables qui a défini cette règle.
>
> (c) Cette règle a-t-elle déjà été utilisée ?
>
> (d) La règle est-elle bien adaptée à la *policy* ?
>
> (e) Qu’indiquerait nmap s’il auditait ce firewall ?

```
Chain FORWARD (policy DROP 345 packets, 23678 bytes)
 pkts bytes target prot opt in   out  source        destination
   57  2280 REJECT tcp  --  eth1 eth2 210.12.56.35  164.81.45.78  tcp dpt:22 reject-with tcp-reset
```

**Lire la trace, colonne par colonne.** `Chain FORWARD` : la chaîne des paquets qui **traversent** le routeur. `policy DROP 345 packets, 23678 bytes` : la politique par défaut est de **jeter**, et elle a déjà jeté 345 paquets. Puis une seule règle : `pkts` et `bytes` sont ses compteurs, `target` l’action (REJECT), `prot` le protocole (tcp), `in`/`out` les interfaces d’entrée et de sortie, puis la source, la destination et les options (`dpt:22` = port de destination 22, celui de SSH ; `reject-with tcp-reset` = répondre par un segment RST).

**(a) La commande.** `iptables -nvL FORWARD` : `-L` liste les règles de la chaîne, `-v` ajoute les compteurs et les interfaces (sans `-v`, les colonnes `pkts`, `bytes`, `in`, `out` n’apparaissent pas), `-n` affiche les adresses et ports en numérique, sans résolution DNS.

**(b) La règle.** On relit chaque colonne et on la traduit en option :

```bash
iptables -A FORWARD -i eth1 -o eth2 -p tcp -s 210.12.56.35 -d 164.81.45.78 --dport 22 \
         -j REJECT --reject-with tcp-reset
```

**(c) A-t-elle déjà servi ?** Oui : ses compteurs ne sont pas nuls, 57 paquets et 2 280 octets. On peut même deviner lesquels : $2280 / 57 = 40$ octets par paquet, c’est-à-dire exactement un en-tête IP (20 octets) + un en-tête TCP (20 octets), **sans données**. Ce sont des **SYN**, des demandes d’ouverture de connexion SSH répétées : un scan ou une tentative de force brute depuis 210.12.56.35.

**(d) Est-elle adaptée à la politique ? Non**, pour trois raisons :

- la politique est déjà DROP : ces paquets auraient été **jetés de toute façon**, la règle ne bloque rien de plus ;
- au lieu de jeter en silence, elle **répond** par un RST : l’attaquant apprend qu’un firewall filtre spécifiquement ce port pour lui (et il reçoit une réponse immédiate au lieu d’attendre) ;
- elle ne vise qu’une seule source, alors que la politique couvre déjà toutes les autres.

Il vaut mieux la supprimer (`iptables -D FORWARD …`), ou la remplacer par un DROP, éventuellement précédé d’une règle LOG pour garder une trace des tentatives.

**(e) Ce qu’indiquerait nmap.** nmap envoie un SYN sur chaque port et classe le port selon la réponse (tableau ci-dessous). Depuis 210.12.56.35, le port 22 de 164.81.45.78 apparaît **closed** (le firewall répond RST à la place du serveur) et tous les autres ports **filtered** (pas de réponse, à cause du DROP). Depuis n’importe quelle autre adresse, tout est **filtered**. Ce port « closed » isolé au milieu de ports filtrés trahit l’existence d’une règle particulière.

| Réponse à un SYN | État nmap |
|---|---|
| SYN/ACK | open |
| RST | closed |
| rien, ou ICMP unreachable | filtered |

**DROP ou REJECT** : vers l’extérieur, DROP (l’attaquant n’apprend rien et attend des timeouts) ; vers ses propres utilisateurs, REJECT (échec immédiat). `iptables -Z` remet les compteurs à zéro.

## Exercice 3 — Le firewall d’une PME

> [!enonce] Énoncé — Exercice 3
> Une PME : réseau interne **172.16.0.0/12** (serveur 172.16.0.50) derrière **eth0** du routeur (172.16.0.254), Internet derrière **eth1** (175.17.33.45). Politique : autoriser intérieur → extérieur ; bloquer extérieur → intérieur ; autoriser depuis l’extérieur l’accès à 172.16.0.50 pour le web (http, https) et ssh.
>
> (a) Dans quel type de réseau est installé le serveur 172.16.0.50 ? Donner la configuration Netfilter (commandes iptables) conforme à la politique.
>
> La PME achète le réseau **175.17.33.128/25** et reconfigure : réseau interne 175.17.33.128/25 (serveur 175.17.33.129) derrière eth0 (175.17.33.254), eth1 toujours en 175.17.33.45.
>
> (b) Donner la nouvelle configuration iptables conforme à la même politique.
>
> (c) Protéger l’accès SSH de 175.17.33.129 contre les attaques par force brute : quelle(s) commande(s) iptables ?

**Q3.a** : réseau interne **172.16.0.0/12** sur eth0 (routeur 172.16.0.254), Internet sur eth1 (175.17.33.45). 172.16.0.0/12 est une plage **privée** (RFC 1918) : il faut du **NAT**.

```bash
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
# Intérieur -> extérieur, avec traduction de la source
iptables -A FORWARD -i eth0 -o eth1 -s 172.16.0.0/12 -m state --state NEW -j ACCEPT
iptables -t nat -A POSTROUTING -o eth1 -s 172.16.0.0/12 -j SNAT --to-source 175.17.33.45
# Publication du serveur : DNAT puis autorisation
iptables -t nat -A PREROUTING -i eth1 -d 175.17.33.45 -p tcp -m multiport --dports 80,443,22 \
         -j DNAT --to-destination 172.16.0.50
iptables -A FORWARD -i eth1 -o eth0 -d 172.16.0.50 -p tcp -m multiport --dports 80,443,22 \
         -m state --state NEW -j ACCEPT
```

> [!warn] DNAT avant FORWARD
> Le DNAT a lieu en **PREROUTING** : la règle FORWARD doit viser l’adresse **traduite** (172.16.0.50). Le DNAT seul n’ouvre rien : c’est FORWARD qui décide. Avec une IP publique dynamique, on remplace SNAT par **MASQUERADE**.

**Q3.b** : avec 175.17.33.128/25 (adresses **publiques**), plus de NAT : simple routage et filtrage.

```bash
iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -i eth0 -o eth1 -s 175.17.33.128/25 -m state --state NEW -j ACCEPT
iptables -A FORWARD -i eth1 -o eth0 -d 175.17.33.129 -p tcp -m multiport --dports 80,443,22 \
         -m state --state NEW -j ACCEPT
iptables -I FORWARD 1 -i eth1 -s 175.17.33.128/25 -j DROP   # anti-usurpation
```

**Q3.c — SSH contre le brute force** : limiter les **nouvelles connexions par source**.

```bash
iptables -I FORWARD 3 -i eth1 -d 175.17.33.129 -p tcp --dport 22 -m state --state NEW \
         -m recent --name SSH --set
iptables -I FORWARD 4 -i eth1 -d 175.17.33.129 -p tcp --dport 22 -m state --state NEW \
         -m recent --name SSH --update --seconds 60 --hitcount 4 -j DROP
```

`--set` mémorise la source sans bloquer ; `--update --seconds 60 --hitcount 4` jette à partir de la 4ᵉ tentative en 60 s et relance le compteur. Variante **limit** (`-m limit --limit 3/min --limit-burst 3 -j ACCEPT` puis DROP) : mais elle est **globale** (toutes sources confondues), donc un attaquant bloque aussi l’administrateur ; `recent` ou `hashlimit` comptent **par source**. La vraie protection reste côté serveur : clés SSH, `PermitRootLogin no`, fail2ban.

> [!exam] À retenir
> - Squelette : politiques DROP, ESTABLISHED,RELATED, puis les NEW autorisés avec `-i -o -s -d --dport`.
> - DMZ : Internet → services publics seulement ; DMZ ↛ interne.
> - Adresses privées : SNAT/MASQUERADE en POSTROUTING, DNAT en PREROUTING, filtrer sur l’adresse traduite.
> - 40 octets par paquet = SYN nu ; REJECT → closed, DROP → filtered.
> - Brute force : `-m recent --set` puis `--update --seconds --hitcount -j DROP`.
