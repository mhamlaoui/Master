## La méthode

> [!enonce] Énoncé du TD 2 — Audit réseau par analyse de trames
> L’analyse de ces trames doit permettre de comprendre comment est configuré ce réseau et quels services il offre. Pour chaque trame, deux hypothèses : (1) elle est passée par un routeur ; (2) elle n’est pas passée par un routeur. Laquelle semble être la bonne, et pourquoi ?

- Un dump se lit par lignes de 16 octets ; on compte les octets **à partir de 0** ; un champ de 2 octets se lit en **big-endian** (`08 06` = 0x0806).
- Encapsulation : **Ethernet** (14 octets : MAC destination 0–5, MAC source 6–11, type 12–13 : 0800 IPv4, 0806 ARP) → **IP** à l’octet 14 (longueur d’en-tête = IHL × 4) → **TCP/UDP** à l’octet 14 + 4 × IHL.
- Trames de 42 ou 54 octets : capturées **avant** le bourrage à 60 octets, donc sur la machine émettrice ; le FCS n’apparaît jamais.

> [!tip] Routeur ou pas ?
> Les MAC ne valent que sur le lien local ; un routeur les remplace. Si l’**IP source n’est pas dans le réseau local**, la MAC source est celle du **routeur**. Le **TTL** aide : départ à 64 (Linux, macOS), 128 (Windows) ou 255, moins 1 par routeur.

## 1.a — Une réponse ARP

> [!enonce] Énoncé — Question 1.a
> À quoi correspond la trame suivante ? Décrire précisément son contenu.
>
> ```text
> 0000  00 04 74 C5 01 F0 00 C0 97 B0 D1 E0 08 06 00 01
> 0010  08 00 06 04 00 02 00 C0 97 B0 D1 E0 C8 09 2C 81
> 0020  00 04 74 C5 01 F0 C8 09 29 60
> ```
>
> Que peut-on apprendre sur la configuration IP du réseau ? Quelle est la taille maximale du préfixe de ce réseau ? Respecte-t-il la notion de classe ? Justifier.

```
0000  00 04 74 C5 01 F0 00 C0  97 B0 D1 E0 08 06 00 01
0010  08 00 06 04 00 02 00 C0  97 B0 D1 E0 C8 09 2C 81
0020  00 04 74 C5 01 F0 C8 09  29 60
```

| Octets | Valeur | Sens |
|---|---|---|
| 12–13 | 08 06 | ARP |
| 14–17 | 00 01 / 08 00 | Ethernet / IPv4 |
| 18–19 | 06 04 | MAC sur 6 octets, IP sur 4 |
| 20–21 | 00 02 | **réponse** (1 = requête) |
| 22–31 | 00:c0:97:b0:d1:e0, C8 09 2C 81 | émetteur **200.9.44.129** |
| 32–41 | 00:04:74:c5:01:f0, C8 09 29 60 | cible **200.9.41.96** |

200.9.44.129 répond à 200.9.41.96 (qui l’a demandé juste avant) en **unicast**. ARP ne traverse **jamais** un routeur : hypothèse 2, même réseau local, et la machine n’a fait d’ARP que pour une adresse qu’elle croit locale.

**Préfixe** : 41 = 00101 001, 44 = 00101 100 : 8 + 8 + 5 = **21 bits communs**, donc préfixe **au plus /21** (réseau 200.9.40.0/21 ou plus large). **Classe** : 200 ∈ [192, 223] → classe C, masque naturel /24 ; or les deux machines sont dans deux /24 différents : le réseau **ne respecte pas les classes** (regroupement CIDR, *supernetting*).

## 1.b — Un SYN vers un serveur web

> [!enonce] Énoncé — Question 1.b
> À quoi correspond la trame suivante ? Décrire précisément son contenu.
>
> ```text
> 0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 45 00
> 0010  00 28 00 01 00 00 3C 06 DE 07 A4 51 0A 14 C8 09
> 0020  2A 59 08 05 00 50 00 00 00 00 00 00 00 00 50 02
> 0030  20 00 E6 C5 00 00
> ```
>
> Avec l’hypothèse choisie, que peut-on apprendre sur la configuration IP du réseau, sur le rôle de certaines machines et sur les services disponibles ?

```
0000  00 22 AA 0E 00 12 00 08  20 73 18 3C 08 00 45 00
0010  00 28 00 01 00 00 3C 06  DE 07 A4 51 0A 14 C8 09
0020  2A 59 08 05 00 50 00 00  00 00 00 00 00 00 50 02
0030  20 00 E6 C5 00 00
```

**Le décodage, champ par champ.** On applique la méthode : Ethernet de 0 à 13, IP à partir de 14, et TCP à partir de $14 + 4 \times \text{IHL}$.

| octets | valeur | champ | sens |
|---|---|---|---|
| 0–5 | 00 22 AA 0E 00 12 | MAC destination | 00:22:aa:0e:00:12 |
| 6–11 | 00 08 20 73 18 3C | MAC source | 00:08:20:73:18:3c |
| 12–13 | 08 00 | type | IPv4 |
| 14 | 45 | version, IHL | IPv4, IHL = 5, en-tête de $5 \times 4 = 20$ octets |
| 16–17 | 00 28 | longueur totale | $0x28 = 40$ octets (20 IP + 20 TCP, pas de données) |
| 18–21 | 00 01 00 00 | identification, drapeaux, offset | non fragmenté |
| 22 | 3C | TTL | $0x3C = 60$ |
| 23 | 06 | protocole | TCP |
| 26–29 | A4 51 0A 14 | IP source | 164.81.10.20 |
| 30–33 | C8 09 2A 59 | IP destination | 200.9.42.89 |
| 34–35 | 08 05 | port source | $0x0805 = 2053$ (port éphémère) |
| 36–37 | 00 50 | port destination | $0x50 = 80$ (HTTP) |
| 38–45 | 00 … 00 | séquence, acquittement | 0 et 0 |
| 46 | 50 | longueur d’en-tête TCP | $5 \times 4 = 20$ octets |
| 47 | 02 | drapeaux | `0000 0010` : seul **SYN** est à 1 |
| 48–49 | 20 00 | fenêtre | $0x2000 = 8192$ |

C’est donc le **premier paquet** d’une ouverture de connexion TCP (SYN) de 164.81.10.20 vers le port 80 de 200.9.42.89.

**Ce qu’on en déduit.**

- La source n’est pas dans 200.9.40.0/21 : la trame a traversé un **routeur** (TTL 60 : environ 4 routeurs depuis 64).
- 200.9.42.89 (MAC 00:22:aa:0e:00:12) est dans le réseau et reçoit du HTTP depuis l’extérieur : **serveur web** public.
- 00:08:20:73:18:3c est la MAC du **routeur** du réseau, pas celle de 164.81.10.20 (qu’on ne verra jamais).

## 1.c — Une requête DNS

> [!enonce] Énoncé — Question 1.c
> À quoi correspond la trame suivante ? Décrire précisément son contenu.
>
> ```text
> 0000  00 22 AA 0E 00 12 00 08 20 73 18 3C 08 00 46 00
> 0010  00 39 00 01 00 00 3F 11 08 83 C8 09 23 C0 C8 09
> 0020  2A 59 94 04 00 00 04 0A 00 35 00 21 DA F8 00 00
> 0030  01 00 00 01 00 00 00 00 00 00 04 63 6B 6F 69 02
> 0040  66 72 00 00 01 00 01
> ```
>
> Les réponses déjà données sont-elles compatibles avec l’hypothèse de la question (a) ? Que peut-on apprendre sur la configuration IP, le rôle des machines et les services ? En conclusion, faire la synthèse des informations apprises par l’analyse de ces trames.

```
0000  00 22 AA 0E 00 12 00 08  20 73 18 3C 08 00 46 00
0010  00 39 00 01 00 00 3F 11  08 83 C8 09 23 C0 C8 09
0020  2A 59 94 04 00 00 04 0A  00 35 00 21 DA F8 00 00
0030  01 00 00 01 00 00 00 00  00 00 04 63 6B 6F 69 02
0040  66 72 00 00 01 00 01
```

**Le décodage, champ par champ.** Attention au premier piège : l’octet 14 vaut `46`, pas `45`.

| octets | valeur | champ | sens |
|---|---|---|---|
| 0–13 | | Ethernet | mêmes MAC qu’en 1.b, type 0800 (IPv4) |
| 14 | 46 | version, IHL | IHL = 6 : en-tête IP de $6 \times 4 = 24$ octets, donc 4 octets d’**options** |
| 16–17 | 00 39 | longueur totale | $0x39 = 57$ octets |
| 22 | 3F | TTL | $0x3F = 63$ |
| 23 | 11 | protocole | $0x11 = 17$ : **UDP** |
| 26–29 | C8 09 23 C0 | IP source | 200.9.35.192 |
| 30–33 | C8 09 2A 59 | IP destination | 200.9.42.89 |
| 34–37 | 94 04 00 00 | option IP | type $0x94 = 148$ : **Router Alert** (RFC 2113), longueur 4 |
| 38–39 | 04 0A | port source UDP | $0x040A = 1034$ |
| 40–41 | 00 35 | port destination | $0x35 = 53$ : **DNS** |
| 42–43 | 00 21 | longueur UDP | $0x21 = 33$ octets (8 d’en-tête + 25 de DNS) |
| 46–47 | 00 00 | identifiant DNS | 0 |
| 48–49 | 01 00 | drapeaux DNS | requête (QR = 0), **RD = 1** (récursion demandée) |
| 50–51 | 00 01 | nombre de questions | 1 |
| 52–57 | 00 … 00 | réponses, autorités, additionnels | 0 |
| 58–66 | 04 63 6B 6F 69 02 66 72 00 | nom demandé | `04` puis 4 lettres « ckoi », `02` puis « fr », `00` = fin : **ckoi.fr** |
| 67–70 | 00 01 00 01 | type, classe | type A (adresse IPv4), classe IN |

*Vérification des longueurs* : $24 \text{ (IP)} + 33 \text{ (UDP)} = 57$ ✓ ; et $12 \text{ (en-tête DNS)} + 9 \text{ (nom)} + 4 \text{ (type et classe)} = 25$ ✓.

C’est une **requête DNS** : 200.9.35.192 demande au serveur 200.9.42.89 l’adresse IPv4 de ckoi.fr.

200.9.35.192 (3ᵉ octet 35, hors de 40–47) vient d’un autre réseau, par le **même routeur** (même MAC) et **un seul saut** (TTL 63) : un réseau voisin. Cela exclut un préfixe /20 (200.9.32.0/20 contiendrait 35) : avec 1.a, le réseau est **exactement 200.9.40.0/21**. 200.9.42.89 est aussi **serveur DNS**.

**Synthèse** : réseau 200.9.40.0/21 (2 046 hôtes, 8 classes C regroupées) ; machines 200.9.41.96, 200.9.44.129, et le serveur web + DNS 200.9.42.89 ; un routeur (MAC 00:08:20:73:18:3c) vers Internet et un réseau voisin 200.9.35.0 ; 80/TCP et 53/UDP accessibles de l’extérieur.

## 2 — Deux fragments suspects

> [!enonce] Énoncé — Question 2
> À quoi correspondent les deux trames suivantes ?
>
> ```text
> 0000  00 22 AA 01 21 31 00 D0 F1 10 12 13 08 00 45 00
> 0010  00 1C 02 37 20 00 23 06 D9 2F C1 32 B9 12 C9 1B
> 0020  59 15 08 10 01 BB 00 00 00 00
>
> 0000  00 22 AA 01 21 31 00 D0 F1 10 12 13 08 00 45 00
> 0010  00 1C 02 37 20 01 23 06 D9 2E C1 32 B9 12 C9 1B
> 0020  59 15 00 00 00 00 50 02 20 00
> ```
>
> Que peut-on apprendre sur leur contenu ? Sont-elles liées ?

**Le décodage.** Les deux trames ont le même en-tête Ethernet et le même début d’en-tête IP ; on lit les champs qui comptent (octet 14 = `45`, donc en-tête IP de 20 octets, données à partir de l’octet 34) :

| Champ | Trame 1 | Trame 2 |
|---|---|---|
| longueur totale | `00 1C` = 28 (20 d’en-tête + **8** de données) | 28 |
| identification | 0x0237 | 0x0237 |
| drapeaux / offset | `20 00` : MF = 1, offset 0 | `20 01` : MF = 1, offset 1 × 8 = **8** |
| TTL, protocole | 35, TCP | 35, TCP |
| source → destination | 193.50.185.18 → 201.27.89.21 | idem |

**Comment lire les drapeaux et l’offset.** Les 2 octets 20–21 contiennent 3 bits de drapeaux puis 13 bits d’offset. `20 00` = `001 0 0000 0000 0000` : le 3ᵉ bit (**MF**, *More Fragments*) vaut 1, l’offset vaut 0. `20 01` : MF = 1 et offset 1, en **unités de 8 octets**, donc ce fragment commence à l’octet 8 des données d’origine.

**Sont-elles liées ? Oui.** Même identification (0x0237), mêmes adresses, même protocole : ce sont **deux fragments du même datagramme**. Le premier porte les octets 0 à 7 des données, le second les octets 8 à 15 ; MF = 1 sur les deux, donc au moins un autre fragment suit.

**Le contenu, remis bout à bout.** Les données d’origine commencent par un en-tête TCP :

| octets TCP | fragment | valeur | champ |
|---|---|---|---|
| 0–1 | 1 | 08 10 | port source $0x0810 = 2064$ |
| 2–3 | 1 | 01 BB | port destination $0x01BB = 443$ (HTTPS) |
| 4–7 | 1 | 00 00 00 00 | numéro de séquence 0 |
| 8–11 | 2 | 00 00 00 00 | acquittement 0 |
| 12 | 2 | 50 | en-tête TCP de 20 octets |
| 13 | 2 | 02 | drapeaux : **SYN** |
| 14–15 | 2 | 20 00 | fenêtre 8192 |
| 16–19 | 3ᵉ fragment, non capturé | | somme de contrôle, pointeur urgent |

C’est un SYN de 40 octets **qu’aucune MTU n’obligeait à fragmenter**, découpé en morceaux de 8 octets : l’**attaque par petits fragments** (*tiny fragment attack*, RFC 1858). Le premier fragment contient les ports mais **pas les drapeaux** : un filtre qui n’examine que lui ne voit pas le SYN, et les suivants passent sans en-tête TCP. `nmap -f` fait exactement cela. Défenses : rejeter les fragments TCP d’offset 1 (RFC 1858), et **réassembler avant de filtrer** (Netfilter avec suivi de connexion).

> [!exam] À retenir
> - Ethernet 14 octets, IP à l’octet 14, transport à 14 + 4 × IHL ; `46` = 4 octets d’options.
> - ARP ne traverse pas les routeurs ; IP source hors réseau ⇒ MAC source = routeur ; TTL = 64 − sauts.
> - Préfixe maximal = bits communs de deux adresses du même lien ; préfixe ≠ masque de classe ⇒ CIDR.
> - Fragments : même identification, MF = 1 sauf le dernier, offset en unités de 8 octets ; en-tête TCP découpé = attaque.
