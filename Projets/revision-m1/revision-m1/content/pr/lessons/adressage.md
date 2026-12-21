## L’adresse MAC

> [!def] Adresse MAC
> Adresse matérielle de la carte réseau sur **48 bits** (6 octets), notée `08:22:EF:E3:D0:FF`. Les **3 premiers octets** forment l’**OUI** (identifiant du constructeur : `00:00:0C` Cisco…), les 3 suivants numérotent la carte.

```svg Une adresse MAC : les trois premiers octets identifient le fabricant, les trois suivants la carte
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 96" width="480"><rect x="30" y="30" width="64" height="34" rx="0" class="warn"/><text x="62" y="52" text-anchor="middle" class="mono">08</text><rect x="100" y="30" width="64" height="34" rx="0" class="warn"/><text x="132" y="52" text-anchor="middle" class="mono">22</text><rect x="170" y="30" width="64" height="34" rx="0" class="warn"/><text x="202" y="52" text-anchor="middle" class="mono">EF</text><rect x="240" y="30" width="64" height="34" rx="0" class="box"/><text x="272" y="52" text-anchor="middle" class="mono">E3</text><rect x="310" y="30" width="64" height="34" rx="0" class="box"/><text x="342" y="52" text-anchor="middle" class="mono">D0</text><rect x="380" y="30" width="64" height="34" rx="0" class="box"/><text x="412" y="52" text-anchor="middle" class="mono">FF</text><text x="134" y="86" text-anchor="middle" class="small">OUI : constructeur (3 octets)</text><text x="344" y="86" text-anchor="middle" class="small">numéro de la carte</text><text x="62" y="20" text-anchor="start" class="small">bit I/G = bit de poids faible du 1er octet</text></svg>
```

- Elle est unique mais ne dit **rien de la localisation** de la machine.
- `FF:FF:FF:FF:FF:FF` : **broadcast**, toutes les machines du réseau local.
- Le bit de poids faible du **premier octet** (bit I/G) vaut 1 pour une **adresse de groupe** : un premier octet **impair** (`01`, `33`…) désigne du multicast.
- Une adresse MAC n’a de sens que sur **un seul réseau local** : un routeur remplace les adresses MAC à chaque saut.

### Multicast IPv4 vers MAC

**Le problème** : une machine qui s’abonne à un groupe multicast IP (par exemple un flux vidéo envoyé à `239.129.1.5`) doit reconnaître les trames de ce groupe **dès la carte réseau**, donc par leur adresse MAC. Il faut une règle pour fabriquer une adresse MAC à partir de l’adresse IP de groupe.

**La règle** : on prend le préfixe fixe `01:00:5E` (24 bits, réservé au multicast IPv4), puis un bit à 0, puis les **23 derniers bits** de l’adresse IP de groupe. Total : $24 + 1 + 23 = 48$ bits.

> [!ex] 239.129.1.5
> Les 23 derniers bits de l’adresse IP sont : le 2ᵉ octet **sans son bit de poids fort**, puis les 3ᵉ et 4ᵉ octets en entier.
> - 2ᵉ octet : 129 = `1000 0001`. On enlève le premier bit (il fait partie des 9 bits non recopiés), il reste `000 0001`, précédé du bit à 0 : `0000 0001` = `01`.
> - 3ᵉ octet : 1 = `01` ; 4ᵉ octet : 5 = `05`.
>
> MAC = `01:00:5E:01:01:05`. **Conséquence** : le premier octet de l’IP (toujours 224 à 239 en multicast, donc 4 bits variables) et le bit de poids fort du 2ᵉ octet, soit **5 bits**, sont perdus. $2^5 = 32$ adresses IP de groupe différentes donnent donc la même adresse MAC (par exemple `239.1.1.5` aussi) : la carte laisse passer les 32, et c’est la couche IP qui trie.

## L’adresse IPv4

Une adresse IPv4 fait **32 bits**, écrite en **décimal pointé** : 4 octets séparés par des points, chacun entre 0 et 255 (`164.81.1.4`). Elle se découpe en deux parties : `<identifiant réseau><identifiant machine>`. Toutes les machines d’un même réseau ont la même partie réseau.

Deux façons d’indiquer où est la coupure :

- le **préfixe** `/n` (notation CIDR) : les $n$ premiers bits forment l’identifiant réseau ;
- le **masque** : $n$ bits à 1 suivis de $32 - n$ bits à 0, écrit en décimal pointé. Exemple pour /18 : `11111111.11111111.11000000.00000000`, soit `255.255.192.0` (le 3ᵉ octet `11000000` vaut $128 + 64 = 192$).

Une machine a **une adresse par interface** : un routeur relié à 3 réseaux a 3 adresses.

Pour un réseau /n :

- **adresse réseau** = IP ET masque (bits machine à 0) ;
- **broadcast** = bits machine à 1 ;
- **nombre de machines** = $2^{32-n} - 2$.

**Pourquoi le ET logique ?** Le masque vaut 1 sur la partie réseau et 0 sur la partie machine. Faire « IP ET masque » garde les bits réseau tels quels et met à 0 tous les bits machine : on obtient la première adresse du bloc, l’adresse du réseau. Les $2^{32-n}$ combinaisons des bits machine donnent toutes les adresses du réseau ; on en retire 2 (l’adresse réseau, bits machine à 0, et le broadcast, bits machine à 1).

```svg L’adresse 172.20.37.200/20 en binaire : les 20 premiers bits (préfixe) désignent le réseau, les 12 derniers la machine
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 132" width="720"><rect x="30" y="40" width="20" height="30" rx="0" class="acc"/><text x="40" y="60" text-anchor="middle" class="mono small">1</text><rect x="50" y="40" width="20" height="30" rx="0" class="acc"/><text x="60" y="60" text-anchor="middle" class="mono small">0</text><rect x="70" y="40" width="20" height="30" rx="0" class="acc"/><text x="80" y="60" text-anchor="middle" class="mono small">1</text><rect x="90" y="40" width="20" height="30" rx="0" class="acc"/><text x="100" y="60" text-anchor="middle" class="mono small">0</text><rect x="110" y="40" width="20" height="30" rx="0" class="acc"/><text x="120" y="60" text-anchor="middle" class="mono small">1</text><rect x="130" y="40" width="20" height="30" rx="0" class="acc"/><text x="140" y="60" text-anchor="middle" class="mono small">1</text><rect x="150" y="40" width="20" height="30" rx="0" class="acc"/><text x="160" y="60" text-anchor="middle" class="mono small">0</text><rect x="170" y="40" width="20" height="30" rx="0" class="acc"/><text x="180" y="60" text-anchor="middle" class="mono small">0</text><rect x="200" y="40" width="20" height="30" rx="0" class="acc"/><text x="210" y="60" text-anchor="middle" class="mono small">0</text><rect x="220" y="40" width="20" height="30" rx="0" class="acc"/><text x="230" y="60" text-anchor="middle" class="mono small">0</text><rect x="240" y="40" width="20" height="30" rx="0" class="acc"/><text x="250" y="60" text-anchor="middle" class="mono small">0</text><rect x="260" y="40" width="20" height="30" rx="0" class="acc"/><text x="270" y="60" text-anchor="middle" class="mono small">1</text><rect x="280" y="40" width="20" height="30" rx="0" class="acc"/><text x="290" y="60" text-anchor="middle" class="mono small">0</text><rect x="300" y="40" width="20" height="30" rx="0" class="acc"/><text x="310" y="60" text-anchor="middle" class="mono small">1</text><rect x="320" y="40" width="20" height="30" rx="0" class="acc"/><text x="330" y="60" text-anchor="middle" class="mono small">0</text><rect x="340" y="40" width="20" height="30" rx="0" class="acc"/><text x="350" y="60" text-anchor="middle" class="mono small">0</text><rect x="370" y="40" width="20" height="30" rx="0" class="acc"/><text x="380" y="60" text-anchor="middle" class="mono small">0</text><rect x="390" y="40" width="20" height="30" rx="0" class="acc"/><text x="400" y="60" text-anchor="middle" class="mono small">0</text><rect x="410" y="40" width="20" height="30" rx="0" class="acc"/><text x="420" y="60" text-anchor="middle" class="mono small">1</text><rect x="430" y="40" width="20" height="30" rx="0" class="acc"/><text x="440" y="60" text-anchor="middle" class="mono small">0</text><rect x="450" y="40" width="20" height="30" rx="0" class="ok"/><text x="460" y="60" text-anchor="middle" class="mono small">0</text><rect x="470" y="40" width="20" height="30" rx="0" class="ok"/><text x="480" y="60" text-anchor="middle" class="mono small">1</text><rect x="490" y="40" width="20" height="30" rx="0" class="ok"/><text x="500" y="60" text-anchor="middle" class="mono small">0</text><rect x="510" y="40" width="20" height="30" rx="0" class="ok"/><text x="520" y="60" text-anchor="middle" class="mono small">1</text><rect x="540" y="40" width="20" height="30" rx="0" class="ok"/><text x="550" y="60" text-anchor="middle" class="mono small">1</text><rect x="560" y="40" width="20" height="30" rx="0" class="ok"/><text x="570" y="60" text-anchor="middle" class="mono small">1</text><rect x="580" y="40" width="20" height="30" rx="0" class="ok"/><text x="590" y="60" text-anchor="middle" class="mono small">0</text><rect x="600" y="40" width="20" height="30" rx="0" class="ok"/><text x="610" y="60" text-anchor="middle" class="mono small">0</text><rect x="620" y="40" width="20" height="30" rx="0" class="ok"/><text x="630" y="60" text-anchor="middle" class="mono small">1</text><rect x="640" y="40" width="20" height="30" rx="0" class="ok"/><text x="650" y="60" text-anchor="middle" class="mono small">0</text><rect x="660" y="40" width="20" height="30" rx="0" class="ok"/><text x="670" y="60" text-anchor="middle" class="mono small">0</text><rect x="680" y="40" width="20" height="30" rx="0" class="ok"/><text x="690" y="60" text-anchor="middle" class="mono small">0</text><text x="230" y="28" text-anchor="middle" class="mono">172 . 20 . 37 . 200</text><text x="235" y="92" text-anchor="middle" class="small t-acc">20 bits réseau (préfixe /20)</text><text x="565" y="92" text-anchor="middle" class="small t-ok">12 bits machine</text><text x="360" y="120" text-anchor="middle" class="small">réseau = bits machine à 0 → 172.20.32.0 ; broadcast = bits machine à 1 → 172.20.47.255</text></svg>
```

> [!tip] Taille de bloc
> Dans l’octet « coupé » par le masque, la taille de bloc vaut $256 -$ octet du masque. Masque `.192` → blocs de 64 : `.0`, `.64`, `.128`, `.192`.

> [!ex] 172.20.37.200/20
> 1. **Masque** : /20 = 8 + 8 + 4, donc deux octets pleins puis 4 bits à 1 dans le 3ᵉ octet : `11110000` = 240. Masque `255.255.240.0`.
> 2. **Bloc** : le 3ᵉ octet est coupé ; taille de bloc $256 - 240 = 16$. Les réseaux possibles commencent à 0, 16, 32, 48… Le 3ᵉ octet de l’adresse, 37, est dans le bloc **32 à 47**.
> 3. **Adresse réseau** : les bits machine à 0, soit `172.20.32.0/20`. **Broadcast** : les bits machine à 1, soit la dernière adresse du bloc, `172.20.47.255`.
> 4. **Nombre de machines** : $32 - 20 = 12$ bits machine, $2^{12} - 2 = 4094$.
>
> C’est une adresse **privée** (dans la plage 172.16.0.0 à 172.31.255.255).

## Classes et CIDR

Historiquement : classe A (1er octet 0–127, /8), B (128–191, /16), C (192–223, /24), D (224–239, multicast), E (240–255, réservée). Le **CIDR** abandonne les classes et donne directement le préfixe :

- préfixe **plus court** que la classe = **supernetting** : on regroupe plusieurs réseaux de classe C en un seul. Exemple : `200.9.40.0/21` contient les 8 réseaux /24 de `200.9.40.0` à `200.9.47.0` ($2^{24-21} = 8$) ;
- préfixe **plus long** que la classe = **subnetting** : on découpe un réseau en sous-réseaux plus petits. Exemple : un /24 découpé en quatre /26 de 64 adresses (voir l’annale).

## Adresses particulières

| Adresse | Signification |
|---|---|
| `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | privées (RFC 1918), non routables sur Internet |
| `127.0.0.0/8` | boucle locale : les paquets ne sortent pas de la machine |
| `0.0.0.0` | « moi, sans adresse » au démarrage (BOOTP/DHCP) ; `0.0.0.0/0` = route par défaut |
| `255.255.255.255` | broadcast local sans connaître son réseau |
| `169.254.0.0/16` | auto-configuration quand aucun DHCP ne répond |
| `224.0.0.0/4` | multicast (`224.0.0.1` tous les hôtes, `224.0.0.2` tous les routeurs) |

## Retrouver le préfixe à partir de deux adresses (TD 2)

> [!ex] Deux machines échangent une réponse ARP
> `200.9.41.96` et `200.9.44.129` échangent une réponse ARP. ARP ne traverse pas les routeurs : elles sont **dans le même réseau**. On compare le 3e octet en binaire : $41 = 00101\,001$, $44 = 00101\,100$. Bits communs : $8 + 8 + 5 = 21$.
> Les deux premiers octets (200 et 9) sont identiques, soit 16 bits communs ; dans le 3ᵉ octet, les 5 premiers bits sont communs (`00101`) ; ensuite, ils diffèrent. Donc 21 bits communs : le préfixe vaut **au plus /21** (un préfixe plus long mettrait les deux machines dans des réseaux différents). Réseau `200.9.40.0/21` : le 3ᵉ octet `00101 000` = 40, et le bloc va de `.40.0` à `.47.255`. Remarque : 200 est une classe C (masque « naturel » /24), or les deux machines sont dans deux /24 différents (41 et 44) : le réseau **ne respecte pas les classes**, c’est un supernetting de 8 classes C.

> [!thm] Règle
> Le **préfixe maximal** = nombre de bits communs à deux adresses du même réseau local. Une adresse vue **derrière un routeur** (TTL décrémenté, MAC du routeur) donne une borne dans l’autre sens : elle n’est **pas** dans le réseau, donc le préfixe ne peut pas être assez court pour la contenir.

> [!exam] À retenir
> - MAC : 48 bits, OUI sur 3 octets, premier octet impair = groupe, `FF:FF:FF:FF:FF:FF` = broadcast.
> - Multicast : `01:00:5E` + 23 bits de l’IP.
> - Réseau = IP & masque ; machines = $2^{32-n}-2$.
> - Préfixe maximal = bits communs à deux machines du même LAN.
