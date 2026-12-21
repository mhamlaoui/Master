## L’état d’esprit

En compétition, on ne casse **jamais** un algorithme solide bien utilisé : AES ou RSA avec de bons paramètres résistent à tout le monde. Les épreuves reposent sur une **erreur d’utilisation** volontaire : une clé trop courte, un nombre mal choisi, une valeur réutilisée, un mode inadapté.

> [!exam] À retenir
> La première question devant toute épreuve de crypto : **« qu’est-ce qui cloche dans la façon dont c’est utilisé ? »** Liste ce qui est donné (taille de clé, exposant, mode, nombre de messages) et cherche l’anomalie. Ton cours d’IC te donne déjà toute la théorie.

Méthode : **identifier** le système (lettres → classique ; octets → XOR ; grands nombres $n, e, c$ → RSA ; blocs de 16 octets → AES), **lister** les paramètres, **repérer** l’anomalie, **associer** l’anomalie à la faiblesse connue, puis écrire un petit script et vérifier que le résultat a le format du flag.

## César et substitutions

Le chiffre de César décale chaque lettre de $k$ rangs : 26 clés seulement, on les essaie toutes.

```python
def cesar(texte, k):
    """Décale chaque lettre minuscule de k rangs ; le reste est inchangé."""
    out = ""
    for c in texte.lower():
        out += chr((ord(c) - 97 + k) % 26 + 97) if "a" <= c <= "z" else c
    return out

chiffre = "wudfv hvw oh prw gh sdvvh"
for k in range(26):
    print(k, cesar(chiffre, -k))      # on lit les 26 lignes ; la bonne saute aux yeux (k = 3)
```

Une **substitution monoalphabétique** (table quelconque, $26!$ clés) se traite par **analyse de fréquences** : en français E ≈ 15 %, puis A, S, I, N, T. On aligne les lettres fréquentes du chiffré sur celles du français, on devine des mots courts, on corrige à la main. **dcode.fr** et **quipqiup** automatisent cela, et dcode identifie aussi Vigenère, Playfair, Hill… à partir du texte seul (le reste est dans ton cours d’IC).

## XOR : la brique de base

Le OU exclusif (`^` en Python) vaut 1 quand les deux bits diffèrent, et il est **réversible** :

$$
a \oplus a = 0, \qquad a \oplus 0 = a, \qquad (m \oplus k) \oplus k = m
$$

Chiffrer et déchiffrer sont donc la même opération. Surtout, si on connaît le clair **et** le chiffré, on retrouve la clé : $k = m \oplus c$.

**Clé d’un seul octet** : 256 valeurs possibles, on garde celle qui donne du texte lisible (ou qui commence par le flag).

```python
chiffre = bytes.fromhex("1610030111393a72303f")
for cle in range(256):
    clair = bytes(o ^ cle for o in chiffre)
    if clair.startswith(b"TRACS{"):
        print(cle, clair)            # 66 -> b'TRACS{x0r}'
```

**Clé répétée avec début de clair connu** : la clé est répétée sous le message. Comme le flag commence par `TRACS{`, on retrouve le début de la clé :

```python
chiffre = bytes.fromhex("10151206173c30292118212034222720213a")
print(bytes(c ^ m for c, m in zip(chiffre, b"TRACS{")))   # b'DGSEDG' -> clé = DGSE
```

La clé se répète (`DGSE` puis `DG`) : on lit sa longueur (4) et on déchiffre tout.

> [!tip] Longueur de clé inconnue
> Même principe que Vigenère : pour chaque longueur $L$, on découpe le chiffré en $L$ colonnes, et chaque colonne est un XOR à un octet (cassé par fréquence). CyberChef a un module « XOR Brute Force ».

**Réutilisation d’un flot de clé** : deux messages chiffrés avec le même flot donnent $c_1 \oplus c_2 = m_1 \oplus m_2$ — la clé disparaît.

## RSA mal paramétré

Rappel (cours d’IC) : $n = pq$, $\varphi(n) = (p-1)(q-1)$, $d = e^{-1} \bmod \varphi(n)$, $c = m^e \bmod n$, $m = c^d \bmod n$. **Dès qu’on a $p$ et $q$, on reconstruit tout :**

```python
from Crypto.Util.number import inverse, long_to_bytes
d = inverse(e, (p - 1) * (q - 1))
print(long_to_bytes(pow(c, d, n)))      # grand entier -> octets -> flag
```

| Anomalie | Faiblesse | Idée |
|---|---|---|
| $n$ petit (≲ 60 chiffres) | factorisation directe | `sympy.factorint(n)`, ou **factordb.com** |
| plusieurs modules $n_1, n_2$ | facteur commun | $\text{pgcd}(n_1, n_2) = p$ s’ils partagent un premier |
| $e$ petit (3), message court | racine $e$-ième entière | si $m^e < n$, le modulo n’agit pas : $m = \sqrt[e]{c}$ |
| $p$ et $q$ très proches | Fermat | $n = a^2 - b^2$ avec $a$ juste au-dessus de $\sqrt n$ |
| $d$ très petit | Wiener | outil RsaCtfTool |

**Facteur commun** (un mauvais aléa fait partager un premier à deux clés) — le pgcd est instantané même sur 2048 bits :

```python
from math import gcd
p = gcd(n1, n2)                 # ex. gcd(3233, 4087) = 61
q1, q2 = n1 // p, n2 // p       # 53 et 67 : les deux clés tombent
```

**Petit exposant** : avec $e = 3$ et un message court, $m^3$ peut être plus petit que $n$ ; alors $c = m^3$ sans réduction, et la racine cubique entière rend $m$. C’est pour cette raison que le vrai RSA ajoute un remplissage aléatoire (OAEP).

```python
import gmpy2
m, exacte = gmpy2.iroot(c, 3)   # racine cubique entière + « exacte ? »
```

**Fermat** : $n = a^2 - b^2 = (a-b)(a+b)$. On part de $a = \lceil \sqrt n \rceil$ et on monte jusqu’à ce que $a^2 - n$ soit un carré. Ex. $n = 10403$ : $a = 102$ donne $102^2 - 10403 = 1 = 1^2$, donc $p = 101$, $q = 103$.

> [!tip] RsaCtfTool
> Ce dépôt GitHub essaie automatiquement une dizaine de ces attaques à partir de la clé publique ou du chiffré. On lui donne $n$, $e$, $c$ ; souvent il trouve seul.

## AES et les modes

AES chiffre des **blocs de 16 octets**. On ne le casse pas ; on exploite le **mode** :

- **ECB** : chaque bloc chiffré indépendamment, donc deux blocs clairs identiques donnent deux chiffrés identiques. Les motifs restent visibles (une image chiffrée en ECB laisse voir sa forme).
- **CBC** : chaque bloc est XORé au précédent avant chiffrement. Sensible à un IV fixe, et au **padding oracle** (ci-dessous).
- **CTR / GCM** : AES fabrique un flot de clé XORé au message. Un **nonce réutilisé** redonne $c_1 \oplus c_2 = m_1 \oplus m_2$ (voir XOR).

> [!def] Padding oracle
> Le dernier bloc CBC est complété (PKCS#7). Si le serveur répond **différemment** quand ce remplissage est invalide, cette différence suffit, octet par octet, à reconstituer le clair sans la clé. Reconnaître la situation suffit : des outils font le reste.

Vérifie dans l’ordre : le mode est-il indiqué (ECB se repère à des blocs de 16 octets répétés) ? l’IV ou le nonce est-il fixe ou réutilisé ? la clé vient-elle d’un mot de passe faible ? le serveur a-t-il des messages d’erreur différents selon l’échec ?

## Hachage et mots de passe

Un haché (MD5, SHA-1, SHA-256) est une empreinte de taille fixe, **à sens unique**. On « retrouve » un mot de passe haché en hachant des candidats et en comparant :

```bash
hashid 5f4dcc3b5aa765d61d8327deb882cf99        # 32 hex = MD5 (ici "password")
hashcat -m 0 -a 0 hash.txt rockyou.txt         # dictionnaire, mode 0 = MD5
john --wordlist=rockyou.txt hash.txt
```

- un haché **sans sel** de mot de passe courant se retrouve souvent directement sur crackstation.net ;
- un **sel** (valeur aléatoire ajoutée avant hachage, différente par utilisateur) oblige à recalculer le dictionnaire pour chaque sel ;
- la **force brute** n’est raisonnable que si l’espace est petit (code à 4 chiffres).

Quand on connaît la personne cible, on fabrique un dictionnaire sur mesure (chapitre Ingénierie sociale).

## Boîte à outils crypto

| Outil | Usage |
|---|---|
| **CyberChef** | encodages, XOR, César, hachages — tout essayer vite |
| **dcode.fr** | identifie et casse les chiffrements classiques |
| **factordb.com** | à tester **systématiquement** avec un $n$ RSA |
| **RsaCtfTool** | automatise les attaques RSA classiques |
| **SageMath** | arithmétique avancée (courbes elliptiques, réseaux) si une épreuve va plus loin |

> [!exam] À retenir
> Devant une crypto, ne cherche pas à être plus malin que l’algorithme : cherche le **paramètre mal choisi**. Petit $n$ → factordb. Plusieurs clés → pgcd. $e = 3$ → racine. Mode ECB → motifs. Nonce réutilisé → XOR des messages. Haché simple → dictionnaire. Chaque faiblesse a sa signature dans l’énoncé.
