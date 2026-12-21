@@ id=magic-bytes ch=bases title="Reconnaître un fichier à sa signature"
On ne fait jamais confiance à l’extension : le vrai type d’un fichier se lit dans ses **premiers octets** (*magic bytes*). Complète la fonction qui identifie un format à partir de son début.

```trou-python
SIGNATURES = {
    bytes.fromhex("89504E47"): "PNG",
    bytes.fromhex("FFD8FF"): "JPEG",
    bytes.fromhex("504B0304"): "ZIP (ou docx, xlsx, jar...)",
    bytes.fromhex("25504446"): "PDF",
    bytes.fromhex("7F454C46"): "ELF (exécutable Linux)",
}

def identifier(donnees):
    """Renvoie le format si le début des octets correspond à une signature connue."""
    for signature, nom in SIGNATURES.items():
        if donnees.startswith([[signature]]):     # le fichier commence-t-il par cette signature ?
            return nom
    return "inconnu"


# 'GIF87a...' n'est dans aucune signature ; un PDF renommé .jpg reste un PDF
print(identifier(bytes.fromhex("89504E470D0A1A0A")))
print(identifier(b"%PDF-1.7 ..."))
---test---
assert identifier(bytes.fromhex("89504E470D0A")) == "PNG"
assert identifier(b"PK\x03\x04blabla") == "ZIP (ou docx, xlsx, jar...)"
assert identifier(b"%PDF-1.4") == "PDF"
assert identifier(b"rien") == "inconnu"
```

@@ id=encodage-chaine ch=bases title="Retirer des couches d’encodage"
Beaucoup d’épreuves empilent les encodages. Ici, le flag a été passé en hexadécimal, puis le résultat en base64. On retire **une couche à la fois**.

```trou-python
import base64

secret = "NTQ1MjQxNDM1MzdiNjMzMDc1NjM2ODY1NzM3ZA=="

# Couche 1 : base64 -> on obtient une chaîne de chiffres hexadécimaux
etape1 = base64.b64decode(secret)
print("après base64 :", etape1)           # b'54524143...' : ça ressemble à de l'hex

# Couche 2 : hexadécimal -> octets lisibles
flag = bytes.fromhex(etape1.[[decode]]())   # les octets hex sont du texte : on les décode d'abord
print("flag :", flag)
---test---
assert flag == b"TRACS{c0uches}"
```

@@ id=xor-un-octet ch=crypto title="Casser un XOR à clé d’un octet"
Un XOR à clé d’un seul octet n’a que **256 clés possibles** : on les essaie toutes et on garde celle qui redonne le flag. Rappel : `a ^ k ^ k == a`.

```trou-python
chiffre = bytes.fromhex("1610030111393a72303f")

def casser(chiffre):
    for cle in range([[256]]):                        # les 256 valeurs d'un octet
        clair = bytes(o ^ [[cle]] for o in chiffre)   # XOR de chaque octet avec la clé testée
        if clair.startswith(b"TRACS{"):               # on reconnaît le flag
            return cle, clair
    return None


cle, clair = casser(chiffre)
print(f"clé = {cle} (0x{cle:02x}) -> {clair}")
---test---
cle, clair = casser(chiffre)
assert cle == 0x42 and clair == b"TRACS{x0r}"
assert bytes(o ^ cle for o in clair) == chiffre      # le XOR est réversible
```

@@ id=xor-clair-connu ch=crypto title="XOR à clé répétée avec début de clair connu"
La clé est répétée sous le message (octet $i$ chiffré avec `cle[i % len]`). Comme tout flag commence par `TRACS{`, on retrouve le début de la clé par $k = m \oplus c$, puis on la voit se répéter.

```trou-python
chiffre = bytes.fromhex("10151206173c30292118212034222720213a")
connu = b"TRACS{"

# cle = chiffre XOR clair, sur la partie connue
debut_cle = bytes(c ^ m for c, m in zip(chiffre, [[connu]]))
print("début de clé :", debut_cle)        # b'DGSEDG' : la clé 'DGSE' se répète

cle = b"DGSE"
flag = bytes(chiffre[i] ^ cle[i % [[len(cle)]]] for i in range(len(chiffre)))
print("flag :", flag)
---test---
assert debut_cle == b"DGSEDG"
assert flag == b"TRACS{cle_repetee}"
```

@@ id=rsa-facteur-commun ch=crypto title="RSA : deux clés qui partagent un facteur"
Quand deux modules RSA partagent un même facteur premier (mauvais aléa), le **pgcd** le retrouve instantanément — même pour des nombres énormes. Ensuite on reconstruit la clé privée et on déchiffre.

```trou-python
from math import gcd

def inverse(a, n):
    """Inverse modulaire par Euclide étendu (pow(a, -1, n) en Python 3.8+)."""
    return pow(a, -1, n)

n1 = 3233      # = p * q1
n2 = 4087      # = p * q2  (même p)
e, c = 17, 2790

p = [[gcd(n1, n2)]]          # le facteur commun aux deux modules
q = n1 // p
phi = (p - 1) * (q - 1)
d = inverse(e, [[phi]])      # clé privée : inverse de e modulo phi(n1)
m = pow(c, d, [[n1]])        # déchiffrement : c^d mod n1
print("p =", p, "q =", q, "d =", d, "message =", m)
---test---
assert p == 61 and q == 53
assert pow(pow(42, e, n1), d, n1) == 42     # chiffrer puis déchiffrer redonne le message
```

@@ id=rsa-petit-e ch=crypto title="RSA : petit exposant, message court"
Avec $e = 3$ et un message court, $m^3$ peut être plus petit que $n$ : le modulo n’agit pas, $c = m^3$ exactement, et la **racine cubique entière** rend le message. (C’est pour ça que le vrai RSA ajoute un remplissage aléatoire.)

```trou-python
def racine_entiere(c, e):
    """Plus grand entier r tel que r**e <= c, par recherche dichotomique."""
    bas, haut = 0, c
    while bas < haut:
        milieu = (bas + haut + 1) // 2
        if milieu ** e <= c:
            bas = milieu
        else:
            haut = milieu - 1
    return bas


e = 3
m = int.from_bytes(b"TRACS", "big")
c = m ** e                                   # n est si grand que c < n : pas de modulo effectif
r = racine_entiere(c, [[e]])                 # racine cubique entière
print(r == m, r.to_bytes(5, "big"))
---test---
r = racine_entiere(c, e)
assert r == m and r.to_bytes(5, "big") == b"TRACS"
```

@@ id=morse ch=signal title="Décoder du morse"
Le morse code chaque lettre par des points et des traits. Un espace sépare les lettres, trois espaces séparent les mots.

```trou-python
MORSE = {
    ".-": "a", "-...": "b", "-.-.": "c", "-..": "d", ".": "e", "..-.": "f",
    "--.": "g", "....": "h", "..": "i", ".---": "j", "-.-": "k", ".-..": "l",
    "--": "m", "-.": "n", "---": "o", ".--.": "p", "--.-": "q", ".-.": "r",
    "...": "s", "-": "t", "..-": "u", "...-": "v", ".--": "w", "-..-": "x",
    "-.--": "y", "--..": "z",
}

def decoder(texte):
    mots = texte.strip().split("   ")              # 3 espaces = séparation de mots
    resultat = []
    for mot in mots:
        lettres = [MORSE.get(code, "?") for code in mot.split([[" "]])]   # 1 espace = séparation de lettres
        resultat.append("".join(lettres))
    return " ".join(resultat)


print(decoder(".... . .-.. .-.. ---   - .-. .- -.-. ..."))
---test---
assert decoder(".... . .-.. .-.. ---") == "hello"
assert decoder("... --- ...") == "sos"
assert decoder(".... ..   .-.. .-") == "hi la"
```

@@ id=jwt ch=web title="Décoder un jeton JWT"
Un JWT a trois parties séparées par des points : `entête.charge.signature`, chacune en base64url **sans remplissage**. On remet le remplissage avant de décoder.

```trou-python
import base64, json

jeton = "eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoidXNlciIsInVzZXIiOiJhZ2VudCJ9.sig"

def decoder_partie(partie):
    # base64url : remettre les '=' manquants (longueur multiple de 4)
    partie += "=" * (-len(partie) % [[4]])
    return json.loads(base64.urlsafe_b64decode(partie))

entete_b64, charge_b64, signature = jeton.split([["."]])
entete = decoder_partie(entete_b64)
charge = decoder_partie(charge_b64)
print("algorithme :", entete["alg"])
print("rôle :", charge["role"])
---test---
assert entete == {"alg": "HS256"}
assert charge["role"] == "user" and charge["user"] == "agent"
```

@@ id=graphe ch=algo title="Plus court chemin dans un réseau de relations"
Le scénario de TRACS demande souvent de relier des personnes. Un **graphe** le modélise, et un parcours en largeur (BFS) donne le plus court chemin.

```trou-python
from collections import deque

RELATIONS = [
    ("Alice", "Bob"), ("Bob", "Claire"), ("Claire", "David"),
    ("Alice", "Eve"), ("Eve", "David"), ("Bob", "Eve"),
]

def voisins(graphe, personne):
    proches = set()
    for a, b in graphe:
        if a == personne: proches.add(b)
        if b == personne: proches.add(a)     # relation non orientée : les deux sens
    return proches

def plus_court_chemin(graphe, depart, cible):
    file = deque([[[[depart]]]])              # file de chemins à explorer (ici : le chemin [depart])
    vus = {depart}
    while file:
        chemin = file.popleft()              # on explore le plus ancien d'abord (= en largeur)
        dernier = chemin[-1]
        if dernier == cible:
            return chemin
        for v in voisins(graphe, dernier):
            if v not in vus:
                vus.add(v)
                file.append(chemin + [v])
    return None


print(plus_court_chemin(RELATIONS, "Alice", "David"))
---test---
chemin = plus_court_chemin(RELATIONS, "Alice", "David")
assert chemin[0] == "Alice" and chemin[-1] == "David"
assert len(chemin) == 3     # Alice -> Eve -> David (plus court que par Bob/Claire)
```

@@ id=z3 ch=algo title="Résoudre une énigme logique avec z3"
Pour une énigme à contraintes (« qui est coupable ? »), on traduit chaque phrase en contrainte et on laisse le solveur chercher. On simule ici z3 avec une petite force brute pour que l’exercice tourne sans la bibliothèque.

```trou-python
from itertools import permutations

# Trois suspects, trois positions dans la file (1, 2, 3). Indices :
#  - Alice n'est pas première
#  - Bob est juste devant Claire
# Qui est en position 1 ?
suspects = ["Alice", "Bob", "Claire"]

def respecte_contraintes(position):
    # position[nom] = place dans la file
    if position["Alice"] == 1:
        return False                          # Alice pas première
    if position["Bob"] + 1 != position[[["Claire"]]]:
        return False                          # Bob juste devant Claire
    return True

solutions = []
for ordre in permutations([1, 2, 3]):
    position = dict(zip(suspects, ordre))
    if respecte_contraintes(position):
        solutions.append(position)

premier = [nom for nom, p in solutions[0].items() if p == [[1]]][0]
print("solution :", solutions[0], "-> premier :", premier)
---test---
assert len(solutions) == 1
assert premier == "Bob"
```
