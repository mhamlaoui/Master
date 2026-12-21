@@ id=cesar ch=substitution title="Chiffre de César"
On numérote les lettres de A = 0 à Z = 25. Chiffrer avec la clé $k$, c'est remplacer la lettre $x$ par $(x + k) \bmod 26$ ; déchiffrer, c'est faire $(y - k) \bmod 26$.

En Python, `ord('A')` vaut 65 : `ord(c) - ord('A')` donne donc le numéro de la lettre, et `chr(n + ord('A'))` fait le chemin inverse.

```trou-python
def cesar(texte, k):
    """Chiffre un texte en MAJUSCULES ; les autres caractères restent tels quels."""
    resultat = ""
    for c in texte:
        if "A" <= c <= "Z":
            x = ord(c) - ord("A")            # numéro de la lettre (0 à 25)
            y = [[(x + k) % 26]]             # décalage, en restant dans l'alphabet
            resultat += chr(y + ord("A"))
        else:
            resultat += c
    return resultat


def dechiffre(texte, k):
    # Déchiffrer = chiffrer avec la clé opposée
    return cesar(texte, [[-k ‖ 26 - k]])


print(cesar("ATTAQUE A L'AUBE", 3))
print(dechiffre(cesar("ATTAQUE A L'AUBE", 3), 3))
---test---
assert cesar("ABC", 3) == "DEF"
assert cesar("XYZ", 3) == "ABC"
assert dechiffre("DEF", 3) == "ABC"
assert dechiffre(cesar("BONJOUR", 17), 17) == "BONJOUR"
```

Une fois l'exercice réussi, essaie la **recherche exhaustive** : il n'y a que 26 clés, on les affiche toutes et on lit celle qui donne du français.

```exec-python
def cesar(texte, k):
    return "".join(chr((ord(c) - 65 + k) % 26 + 65) if c.isupper() else c for c in texte)

secret = "FHVDU HVW SDVVH SDU LFL"
for k in range(26):
    print(k, cesar(secret, -k))
```

@@ id=vigenere ch=vigenere title="Chiffre de Vigenère"
Vigenère, c'est un César **différent pour chaque lettre** : la clé `CLE` donne les décalages 2, 11, 4, puis on recommence (2, 11, 4, …). La $i$-ième lettre du texte utilise donc la lettre de clé numéro $i \bmod \ell$, où $\ell$ est la longueur de la clé.

```trou-python
def vigenere(texte, cle, sens=1):
    """sens = 1 pour chiffrer, -1 pour déchiffrer. Texte et clé en majuscules, sans espaces."""
    resultat = ""
    for i, c in enumerate(texte):
        x = ord(c) - ord("A")
        rang = [[i % len(cle)]]                    # lettre de clé utilisée pour la position i
        k = ord(cle[rang]) - ord("A")
        resultat += chr((x + [[sens * k]]) % 26 + ord("A"))
    return resultat


chiffre = vigenere("RENDEZVOUSAMIDI", "CLE")
print(chiffre)
print(vigenere(chiffre, "CLE", sens=-1))
---test---
assert vigenere("AAAA", "CLE") == "CLEC"
assert vigenere("RENDEZVOUS", "CLE") == "TPRFPDXZYU"
assert vigenere(vigenere("BONJOURATOUS", "SECRET"), "SECRET", -1) == "BONJOURATOUS"
```

@@ id=indice-coincidence ch=vigenere title="Indice de coïncidence"
L'indice de coïncidence est la probabilité que **deux lettres tirées au hasard** dans le texte soient identiques :

$$
IC = \sum_{\text{lettres}} \frac{n_\ell (n_\ell - 1)}{N (N - 1)}
$$

Il vaut environ **0,076** pour du français et **0,038** ($\approx 1/26$) pour un texte aléatoire. C'est ce qui permet de trouver la longueur d'une clé de Vigenère : on découpe le texte en colonnes et on cherche la longueur pour laquelle les colonnes « ressemblent à du français ».

```trou-python
from collections import Counter

def indice_coincidence(texte):
    lettres = [c for c in texte.upper() if "A" <= c <= "Z"]
    N = len(lettres)
    compte = Counter(lettres)                     # n_l pour chaque lettre
    paires_identiques = sum([[n * (n - 1)]] for n in compte.values())
    return paires_identiques / ([[N * (N - 1)]])


print(round(indice_coincidence("LE CHIFFREMENT DE VIGENERE RESISTE A L ANALYSE DES FREQUENCES"), 3))
---test---
assert indice_coincidence("AAAA") == 1.0
assert indice_coincidence("ABCD") == 0.0
assert abs(indice_coincidence("AABB") - 4 / 12) < 1e-9
```

Pour aller plus loin : la longueur de clé qui maximise l'IC moyen des colonnes.

```exec-python
from collections import Counter

def ic(t):
    n = len(t); c = Counter(t)
    return sum(v * (v - 1) for v in c.values()) / (n * (n - 1)) if n > 1 else 0

def vigenere(t, k):
    return "".join(chr((ord(c) - 65 + ord(k[i % len(k)]) - 65) % 26 + 65) for i, c in enumerate(t))

clair = ("LACRYPTOGRAPHIEESTUNEDESDISCIPLINESDELACRYPTOLOGIESATTACHANTAPROTEGER"
         "DESMESSAGESASSURANTCONFIDENTIALITEAUTHENTICITEETINTEGRITEENSAPPUYANT"
         "SOUVENTSURDESSECRETSOUCLEFS")
chiffre = vigenere(clair, "MASTER")
for L in range(1, 10):
    colonnes = [chiffre[i::L] for i in range(L)]
    print(L, round(sum(ic(c) for c in colonnes) / L, 3))
```

@@ id=euclide-etendu ch=arithmetique title="Euclide étendu et inverse modulaire"
L'algorithme d'Euclide étendu renvoie $(g, u, v)$ avec $g = \text{pgcd}(a, b)$ et $au + bv = g$ (relation de Bézout). Si $g = 1$, alors $au \equiv 1 \pmod b$ : $u$ est l'**inverse de $a$ modulo $b$**.

Version récursive : $\text{pgcd}(a, b) = \text{pgcd}(b, a \bmod b)$. Si $b u' + (a \bmod b) v' = g$ et $a \bmod b = a - \lfloor a/b \rfloor b$, on regroupe : $a v' + b (u' - \lfloor a/b \rfloor v') = g$.

```trou-python
def euclide_etendu(a, b):
    """Renvoie (g, u, v) avec g = pgcd(a, b) et a*u + b*v = g."""
    if b == 0:
        return (a, [[1]], [[0]])                   # a*1 + 0*0 = a
    g, u1, v1 = euclide_etendu(b, a % b)
    return (g, [[v1]], [[u1 - (a // b) * v1]])


def inverse(a, n):
    g, u, _ = euclide_etendu(a, n)
    if g != 1:
        raise ValueError(f"{a} n'est pas inversible modulo {n}")
    return [[u % n]]                               # on ramène u entre 0 et n-1


print(inverse(17, 26))      # 17 × 23 = 391 = 15 × 26 + 1
print(inverse(357, 1234))
---test---
assert euclide_etendu(240, 46)[0] == 2
g, u, v = euclide_etendu(240, 46); assert 240 * u + 46 * v == g
assert inverse(17, 26) == 23 and (17 * 23) % 26 == 1
assert inverse(3, 7) == 5
assert all(inverse(a, 26) * a % 26 == 1 for a in (1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25))
```

@@ id=expo-rapide ch=arithmetique title="Exponentiation modulaire rapide"
Pour calculer $a^e \bmod n$ sans fabriquer un nombre gigantesque, on lit $e$ en binaire de **droite à gauche** : à chaque étape on élève la base au carré, et on multiplie le résultat par la base quand le bit courant vaut 1. Il faut au plus $2 \lfloor \log_2 e \rfloor$ multiplications.

```trou-python
def puissance_mod(a, e, n):
    resultat = 1
    base = a % n
    while e > 0:
        if [[e % 2 == 1 ‖ e & 1]]:                 # bit de poids faible à 1 ?
            resultat = (resultat * base) % n
        base = [[(base * base) % n ‖ base * base % n]]   # a, a², a⁴, a⁸…
        e = [[e // 2 ‖ e >> 1]]                    # on passe au bit suivant
    return resultat


print(puissance_mod(3, 5032, 100))
---test---
assert puissance_mod(2, 10, 1000) == 24
assert puissance_mod(3, 0, 7) == 1
import random
for _ in range(200):
    a, e, n = random.randrange(1, 10**6), random.randrange(0, 10**6), random.randrange(2, 10**6)
    assert puissance_mod(a, e, n) == pow(a, e, n)
```

@@ id=rsa-jouet ch=rsa title="RSA de A à Z avec de petits nombres"
Rappel de la génération des clés :
1. deux premiers $p$ et $q$, puis $n = pq$ et $\varphi(n) = (p-1)(q-1)$ ;
2. un exposant public $e$ premier avec $\varphi(n)$ ;
3. l'exposant privé $d = e^{-1} \bmod \varphi(n)$.

Chiffrer : $c = m^e \bmod n$. Déchiffrer : $m = c^d \bmod n$. Attention : on calcule **modulo $n$**, et seulement $d$ se calcule modulo $\varphi(n)$.

```trou-python
p, q = 61, 53
n = [[p * q]]
phi = [[(p - 1) * (q - 1)]]
e = 17
d = pow(e, -1, [[phi]])          # Python 3.8+ : pow(e, -1, m) calcule l'inverse modulaire

def chiffrer(m):
    return pow(m, e, [[n]])

def dechiffrer(c):
    return pow(c, [[d]], n)

print("n =", n, "phi =", phi, "d =", d)
c = chiffrer(65)
print("chiffré :", c, "déchiffré :", dechiffrer(c))
---test---
assert n == 3233 and phi == 3120 and d == 2753
assert all(dechiffrer(chiffrer(m)) == m for m in range(0, 3233, 7))
```

@@ id=xor-flot ch=flot title="Chiffrement à flot par XOR (et pourquoi ne jamais réutiliser la clé)"
Un chiffrement à flot fait $c = m \oplus k$ octet par octet. Comme $k \oplus k = 0$, déchiffrer est la même opération. Le piège : si on chiffre **deux messages avec le même flot de clé**, alors $c_1 \oplus c_2 = m_1 \oplus m_2$ : la clé disparaît.

```trou-python
def xor_octets(a, b):
    """XOR octet par octet de deux suites de même longueur."""
    return bytes([[x ^ y]] for x, y in zip(a, b))


cle = bytes([0x3A, 0x91, 0x5C, 0x07, 0xE2, 0x48, 0x10, 0xBB])
m1 = b"ATTAQUER"
m2 = b"RETRAITE"
c1 = xor_octets(m1, cle)
c2 = xor_octets(m2, cle)

# L'attaquant ne connaît pas la clé, seulement c1 et c2 :
fuite = xor_octets(c1, c2)
print(fuite == xor_octets(m1, m2))
# S'il devine m1, il retrouve m2 sans la clé :
print(xor_octets([[fuite]], m1))
---test---
assert xor_octets(xor_octets(m1, cle), cle) == m1
assert xor_octets(fuite, m1) == m2
```
