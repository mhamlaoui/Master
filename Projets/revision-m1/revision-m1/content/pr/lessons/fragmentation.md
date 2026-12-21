## MTU et fragmentation

On déménage une armoire trop large pour la porte : on la démonte, on numérote les planches (**offset**), on marque chaque carton « suite au prochain » (**MF = 1**) sauf le dernier, et chaque carton porte l’adresse complète (chaque fragment a son propre en-tête IP). On ne remonte l’armoire qu’à l’arrivée : **seul le destinataire final réassemble**.

> [!def] MTU
> La **MTU** (*Maximum Transfer Unit*) est la taille maximale du **contenu d’une trame** sur un réseau : 1500 octets en Ethernet. Un datagramme plus gros que la MTU du lien de sortie est découpé en **fragments**, qui sont eux-mêmes des datagrammes IP complets.

Les règles :

- chaque fragment reçoit **son propre en-tête IP** (20 octets) avec la **même identification**, la même source, la même destination et le même protocole ;
- la taille des données de chaque fragment (sauf le dernier) est un **multiple de 8** ;
- **offset** = position des données du fragment dans les données d’origine, **divisée par 8** ;
- **MF = 1** sur tous les fragments sauf le dernier ; si le datagramme fragmenté était déjà un fragment avec MF = 1, **tous** ses morceaux gardent MF = 1 ;
- la **longueur totale** est recalculée pour chaque fragment ;
- **seul le premier fragment** contient l’en-tête TCP/UDP (donc les ports !) ;
- les routeurs **ne réassemblent pas** ; les fragments peuvent prendre des chemins différents. Le destinataire lance un temporisateur de réassemblage : s’il manque un fragment à l’expiration, **tout est jeté** ;
- si **DF = 1** et que la fragmentation est nécessaire, le routeur détruit le datagramme et renvoie un **ICMP type 3, code 4**.

## La méthode de calcul

```svg Le datagramme de 4000 octets de données découpé pour un réseau de MTU 1500 : trois fragments de 1480, 1480 et 1040 octets, d’offsets 0, 185 et 370
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 192" width="740"><rect x="20" y="30" width="600.0" height="34" rx="0" class="box"/><text x="320.0" y="52" text-anchor="middle" class="small">données d’origine : 4000 octets (dont l’en-tête TCP/UDP)</text><path d="M20,64 L50,100" class="ln dash"/><rect x="20" y="100" width="30" height="34" rx="0" class="warn"/><text x="35" y="122" text-anchor="middle" class="small">IP</text><rect x="50" y="100" width="222.0" height="34" rx="0" class="acc"/><text x="161.0" y="122" text-anchor="middle" class="small">1480 octets</text><text x="146.0" y="152" text-anchor="middle" class="small mono">offset 0 · MF = 1</text><path d="M242,64 L314,100" class="ln dash"/><rect x="284.0" y="100" width="30" height="34" rx="0" class="warn"/><text x="299.0" y="122" text-anchor="middle" class="small">IP</text><rect x="314.0" y="100" width="222.0" height="34" rx="0" class="acc"/><text x="425.0" y="122" text-anchor="middle" class="small">1480 octets</text><text x="410.0" y="152" text-anchor="middle" class="small mono">offset 185 · MF = 1</text><path d="M464,64 L578,100" class="ln dash"/><rect x="548.0" y="100" width="30" height="34" rx="0" class="warn"/><text x="563.0" y="122" text-anchor="middle" class="small">IP</text><rect x="578.0" y="100" width="156.0" height="34" rx="0" class="acc"/><text x="656.0" y="122" text-anchor="middle" class="small">1040 octets</text><text x="641.0" y="152" text-anchor="middle" class="small mono">offset 370 · MF = 0</text><text x="360" y="182" text-anchor="middle" class="small">offset = position des données ÷ 8 ; chaque fragment a son propre en-tête IP de 20 octets</text></svg>
```

**Pourquoi des multiples de 8 ?** Le champ offset ne fait que 13 bits alors qu’un datagramme peut atteindre 65 535 octets (16 bits) : on compte donc la position par paquets de $2^3 = 8$ octets. Conséquence : chaque fragment (sauf le dernier) doit contenir un nombre de données divisible par 8.

1. Données à transporter : $D$ = longueur totale − en-tête IP. **L’en-tête UDP/TCP fait partie des données** d’IP.
2. Données maximales par fragment : $d = \left\lfloor \dfrac{\text{MTU} - 20}{8} \right\rfloor \times 8$.
3. Fragments de $d$ octets, puis le reste. Offsets : $0,\ d/8,\ 2d/8, \ldots$ Taille de chaque fragment = données + 20.
4. Vérifier : la somme des données vaut $D$.

> [!ex] 4020 octets sur un réseau de MTU 1500
> 1. **Données à transporter** : le datagramme fait 4020 octets dont 20 d’en-tête, donc $D = 4000$ octets de données.
> 2. **Données par fragment** : la MTU laisse $1500 - 20 = 1480$ octets pour les données ; 1480 est déjà un multiple de 8 ($1480 = 185 \times 8$), donc $d = 1480$.
> 3. **Découpage** : $4000 = 1480 + 1480 + 1040$. Les **offsets** sont les positions de départ divisées par 8 : le 1ᵉʳ fragment commence à l’octet 0 (offset 0), le 2ᵉ à l’octet 1480 (offset $1480/8 = 185$), le 3ᵉ à l’octet 2960 (offset $2960/8 = 370$). Chaque fragment a sa taille de données + 20 octets d’en-tête.
>
> | Fragment | Données | Taille | Offset | MF |
> |---|---|---|---|---|
> | 1 | 1480 | 1500 | 0 | 1 |
> | 2 | 1480 | 1500 | 185 | 1 |
> | 3 | 1040 | 1060 | 370 | 0 |

> [!ex] Re-fragmentation
> Le fragment n°1 (1500 octets, offset 0, MF = 1) traverse ensuite un réseau de MTU 576.
> - Données par morceau : $576 - 20 = 556$, arrondi au multiple de 8 inférieur : $d = 552$.
> - Les 1480 octets de données se découpent en $552 + 552 + 376$ ; longueurs totales $572$, $572$, $396$.
> - Offsets : $0$, $552/8 = 69$, $1104/8 = 138$.
> - **MF = 1 pour les trois** : même le dernier morceau n’est pas la fin du datagramme d’origine (il reste les fragments 2 et 3).
>
> Les offsets sont toujours comptés par rapport au datagramme **d’origine** : si l’on re-fragmentait le fragment 2 (offset 185), ses morceaux auraient les offsets $185$, $185 + 69 = 254$, $185 + 138 = 323$.

> [!ex] Annale : UDP de taille maximale de A (MTU 1500) vers B (MTU 1000)
> 1. **Dans le réseau de A**, le plus gros datagramme sans fragmentation fait 1500 octets : $1500 - 20$ (en-tête IP) $- 8$ (en-tête UDP) $= 1472$ octets de données applicatives.
> 2. **Pour IP**, les données à transporter sont tout ce qui suit l’en-tête IP, en-tête UDP compris : $1472 + 8 = 1480$ octets.
> 3. **Dans le réseau de B** (MTU 1000) : $d = \lfloor 980/8 \rfloor \times 8 = 122 \times 8 = 976$. Les 1480 octets se découpent en $976 + 504$, offsets $0$ et $976/8 = 122$.
>
> | Fragment | Données IP | Taille | Offset | MF |
> |---|---|---|---|---|
> | 1 | 976 (dont 8 d’en-tête UDP) | 996 | 0 | 1 |
> | 2 | 504 | 524 | 122 | 0 |

## Éviter la fragmentation

La fragmentation coûte cher, et la perte d’un seul fragment fait perdre tout le datagramme. Deux mécanismes :

- **Path MTU Discovery** : l’émetteur met **DF = 1** et diminue la taille quand il reçoit un ICMP « fragmentation nécessaire » ;
- en TCP, la **MSS** annoncée dans le SYN (**1460** = 1500 − 20 − 20 sur Ethernet) évite de fabriquer des segments trop gros.

À retenir : données UDP max sur Ethernet = $1500 - 20 - 8 = 1472$ ; MSS TCP = $\text{MTU} - 40 = 1460$.

## La fragmentation comme attaque (TD 2)

> [!ex] Deux fragments suspects
> On observe deux trames de 42 octets.
> - Même identification `0237` et même source `193.50.185.18` : ce sont deux morceaux du **même** datagramme.
> - Drapeaux `2000` = `0010 0000 0000 0000` : MF = 1, offset 0 ; puis `2001` : MF = 1, offset 1, soit 8 octets. Les deux fragments transportent donc les octets 0 à 7 puis 8 à 15 des données IP.
> - Mis bout à bout, ces 16 octets forment le début d’un en-tête TCP : ports `08 10` = 2064 vers `01 BB` = 443, et dans le second fragment, l’octet de drapeaux vaut `02` = **SYN** (une demande de connexion).

Un datagramme de 40 octets n’a **aucune raison** d’être fragmenté. Couper l’en-tête TCP en morceaux de 8 octets, c’est la **tiny fragment attack** (RFC 1858) : un filtre qui n’examine que le premier fragment ne voit pas les drapeaux, et le SYN passe. C’est ce que fait `nmap -f`. Parades : rejeter les fragments TCP d’offset 1, **réassembler avant de filtrer** (Netfilter avec suivi de connexion).

Autres attaques : les fragments **chevauchants** (*Teardrop*) et les fragments **jamais complétés** (épuisement des tampons de réassemblage).

> [!exam] À retenir
> - $d = \lfloor(\text{MTU}-20)/8\rfloor \times 8$ ; offset en unités de 8 ; MF = 1 sauf le dernier ; même identification.
> - L’en-tête UDP/TCP compte dans les données IP et n’est que dans le premier fragment.
> - DF = 1 + fragmentation nécessaire → ICMP 3/4.
> - Données UDP max sur Ethernet : 1472 ; MSS : 1460.
