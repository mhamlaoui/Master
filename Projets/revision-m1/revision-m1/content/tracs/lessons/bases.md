Ce chapitre contient ce que **tout le monde** dans l’équipe doit maîtriser avant de passer aux spécialités. Si tu pars de zéro, commence ici et ne saute rien.

## La ligne de commande en 15 commandes

| Commande | Ce qu’elle fait |
|---|---|
| `ls -la` | liste les fichiers, y compris cachés (ceux qui commencent par `.`), avec leurs droits |
| `cd dossier` | entre dans un dossier (`cd ..` remonte d’un niveau) |
| `cat fichier` | affiche le contenu d’un fichier texte |
| `less fichier` | parcourt un long fichier (`/mot` pour chercher, `q` pour quitter) |
| `file fichier` | devine le **vrai** type d’un fichier, d’après son contenu |
| `strings fichier` | extrait les suites de caractères lisibles d’un fichier binaire |
| `xxd fichier` | affiche le contenu en hexadécimal, octet par octet |
| `grep -rn "mot" .` | cherche un mot dans tous les fichiers du dossier (`-i` : sans tenir compte de la casse) |
| `find . -name "*.txt"` | trouve des fichiers par nom |
| `head -n 20` / `tail -n 20` | 20 premières / dernières lignes |
| `wc -l fichier` | compte les lignes |
| `sort` puis `uniq -c` | trie, puis compte les lignes identiques consécutives |
| `cut -d"," -f2` | garde la 2e colonne d’un fichier séparé par des virgules |
| `curl -i URL` | fait une requête HTTP et affiche la réponse avec ses en-têtes |
| `nc hôte port` | ouvre une connexion TCP brute vers le service donné par l’épreuve |

### Le tube `|`

Le tube envoie la **sortie** d’une commande à l’**entrée** de la suivante. On construit ainsi des traitements en chaîne, étape par étape :

```bash
# Les 10 adresses IP les plus fréquentes d'un journal web
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -10
```

1. `cut -d' ' -f1` garde le premier mot de chaque ligne (l’adresse IP) ;
2. `sort` trie les IP, pour que les identiques soient côte à côte ;
3. `uniq -c` compte les lignes identiques **consécutives** (d’où le tri avant) ;
4. `sort -rn` trie ces comptes par nombre (`-n`), du plus grand au plus petit (`-r`) ;
5. `head -10` garde les dix premiers.

> [!tip] Construire un tube pas à pas
> Ajoute les commandes une par une en regardant la sortie à chaque fois. Un tube écrit d’un coup qui ne marche pas est difficile à corriger.

## Python : le langage du CTF

Presque toutes les épreuves se terminent par un petit script Python. Le minimum vital :

```python
nombres = [1, 2, 3]                  # liste
age = {"alice": 30, "bob": 25}       # dictionnaire (clé -> valeur)

for n in nombres:                    # boucle
    if n % 2 == 0:                   # condition (% = reste de la division)
        print(n, "est pair")

def double(x):                       # fonction
    return x * 2

with open("fichier.txt") as f:       # lire un fichier texte ligne par ligne
    for ligne in f:
        print(ligne.strip())         # strip() retire le retour à la ligne

with open("image.png", "rb") as f:   # lire un fichier binaire ("rb" = read bytes)
    donnees = f.read()
print(donnees[:8])                   # les 8 premiers octets
```

### Texte (`str`) contre octets (`bytes`)

C’est **la** source d’erreurs numéro un en CTF.

| | `str` (texte) | `bytes` (octets) |
|---|---|---|
| s’écrit | `"abc"` | `b"abc"` |
| contient | des caractères (Unicode) | des nombres de 0 à 255 |
| un élément | `"abc"[0]` vaut `"a"` | `b"abc"[0]` vaut `97` |
| conversion | `"abc".encode()` donne `b"abc"` | `b"abc".decode()` donne `"abc"` |

En cryptographie, on manipule presque toujours des **octets** : un XOR, un chiffrement, un haché travaillent sur des `bytes`. Les conversions utiles :

```python
bytes.fromhex("48656c6c6f")          # b'Hello'   (hexadécimal -> octets)
b"Hello".hex()                       # '48656c6c6f'
int.from_bytes(b"Hi", "big")         # 18537     (octets -> grand entier, pour RSA)
(18537).to_bytes(2, "big")           # b'Hi'
bytes([72, 105])                     # b'Hi'     (liste de nombres -> octets)
list(b"Hi")                          # [72, 105]
```

## Les encodages : l’alphabet du CTF

> [!def] Encodage contre chiffrement
> Un **encodage** change la façon d’écrire une donnée, **sans clé** : il suffit de le reconnaître pour l’inverser. Un **chiffrement** demande une clé secrète. Passer une heure à « casser » du base64 est l’erreur classique du débutant.

| Encodage | Comment le reconnaître | Exemple (`Hello`) |
|---|---|---|
| hexadécimal | uniquement `0-9` et `a-f`, longueur paire | `48656c6c6f` |
| base64 | lettres, chiffres, `+` et `/`, souvent terminé par `=` ou `==`, longueur multiple de 4 | `SGVsbG8=` |
| base32 | majuscules `A-Z` et chiffres `2-7`, souvent des `=` à la fin | `JBSWY3DP` |
| binaire | uniquement des 0 et des 1, par paquets de 8 | `01001000 01100101 …` |
| URL | des `%` suivis de deux chiffres hexadécimaux | `a%20b` = `a b` |
| ROT13 / César | des « mots » à la bonne longueur mais illisibles | `Uryyb` |
| morse | points et traits | `.... . .-.. .-.. ---` |
| décimal ASCII | des nombres entre 32 et 126 | `72 101 108 108 111` |

### Comment marche le base64

1. On prend les octets **par groupes de 3**, soit 24 bits.
2. On coupe ces 24 bits en **4 morceaux de 6 bits** (des nombres de 0 à 63).
3. Chaque morceau devient un caractère de l’alphabet `A–Z a–z 0–9 + /` (64 caractères).
4. S’il reste 1 ou 2 octets à la fin, on complète avec des `=`.

Exemple : `Man` = `01001101 01100001 01101110` → `010011 010110 000101 101110` = 19, 22, 5, 46 → `T W F u`, soit `TWFu`. Et `Ma` (2 octets) donne `TWE=`.

Conséquence : 3 octets deviennent 4 caractères, le base64 est **un tiers plus long** que les données.

### Décoder en Python et en ligne de commande

```python
import base64, binascii, codecs
from urllib.parse import unquote

base64.b64decode("SGVsbG8gVFJBQ1M=")     # b'Hello TRACS'
base64.b32decode("JBSWY3DP")             # b'Hello'
binascii.unhexlify("48656c6c6f")         # b'Hello'
codecs.decode("Uryyb", "rot13")          # 'Hello'
unquote("a%20b")                         # 'a b'
int("01001000", 2)                       # 72, c'est-à-dire 'H'
```

```bash
echo "SGVsbG8gVFJBQ1M=" | base64 -d
echo "48656c6c6f" | xxd -r -p
echo "Uryyb" | tr 'A-Za-z' 'N-ZA-Mn-za-m'      # ROT13
```

> [!tip] Les couches empilées
> Beaucoup d’épreuves empilent plusieurs encodages : `NTQ1MjQxNDM1MzdiNjMzMDc1NjM2ODY1NzM3ZA==` est du base64 qui contient… de l’hexadécimal, qui contient le flag. On retire **une couche à la fois** et on regarde le résultat. La fonction **Magic** de CyberChef essaie automatiquement de deviner la chaîne d’encodages.

## Les fichiers : ne jamais faire confiance à l’extension

Un fichier `photo.jpg` peut être une archive ZIP. Ce qui compte, ce sont ses **premiers octets**, appelés **signature** ou *magic bytes*. La commande `file` les lit pour toi ; `xxd fichier | head` te les montre.

| Format | Début en hexadécimal | En texte |
|---|---|---|
| PNG | `89 50 4E 47 0D 0A 1A 0A` | `.PNG....` |
| JPEG | `FF D8 FF` | |
| GIF | `47 49 46 38` | `GIF8` |
| ZIP (et docx, xlsx, apk, jar) | `50 4B 03 04` | `PK..` |
| PDF | `25 50 44 46` | `%PDF` |
| ELF (exécutable Linux) | `7F 45 4C 46` | `.ELF` |
| 7-Zip | `37 7A BC AF 27 1C` | `7z....` |
| Gzip | `1F 8B` | |

> [!warn] Signature abîmée exprès
> Une épreuve classique donne un fichier dont la signature a été modifiée : `file` répond « data ». On compare les premiers octets à ceux du format attendu, on les corrige avec un éditeur hexadécimal, et l’image s’ouvre.

## L’entropie : mesurer le désordre

L’entropie d’un bloc d’octets mesure à quel point ils sont imprévisibles, en bits par octet (de 0 à 8) :

$$
H = -\sum_{v=0}^{255} p_v \log_2 p_v
$$

où $p_v$ est la proportion de l’octet de valeur $v$ dans le bloc.

| Contenu | Entropie typique |
|---|---|
| une suite du même octet | 0 |
| texte en français | 4 à 5 |
| code exécutable | 5 à 6,5 |
| données **compressées ou chiffrées** | proche de 8 |

Une zone à presque 8 bits par octet au milieu d’un fichier qui ne devrait pas en avoir (une image BMP, un document texte) cache souvent une archive ou des données chiffrées. `binwalk -E fichier` trace l’entropie le long du fichier.

## Les cinq réflexes devant un fichier inconnu

```bash
file mystere                    # 1. quel type réel ?
strings -n 8 mystere | less     # 2. du texte lisible dedans ? (-n 8 : au moins 8 caractères)
exiftool mystere                # 3. des métadonnées (auteur, date, GPS, commentaire) ?
binwalk mystere                 # 4. d'autres fichiers cachés à l'intérieur ?
xxd mystere | head -20          # 5. à quoi ressemblent les premiers octets ?
```

> [!exam] À retenir
> Ces cinq commandes résolvent à elles seules une proportion étonnante d’épreuves faciles. Elles se lancent **avant** toute idée compliquée. Ensuite : reconnaître un encodage sans réfléchir (hex, base64, base32, URL, ROT13), distinguer `str` et `bytes`, et ne jamais croire une extension.
