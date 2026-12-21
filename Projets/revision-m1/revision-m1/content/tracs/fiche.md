### Les cinq réflexes devant un fichier inconnu

```text
file mystere                  # type réel
strings -n 8 mystere | less   # texte lisible dedans
exiftool mystere              # métadonnées (auteur, date, GPS)
binwalk mystere               # fichiers cachés à l'intérieur
xxd mystere | head -20        # premiers octets (signature)
```

### Signatures de fichiers (magic bytes)

| Format | Hexadécimal | Texte |
|---|---|---|
| PNG | `89 50 4E 47` | `.PNG` |
| JPEG | `FF D8 FF` | |
| ZIP / docx | `50 4B 03 04` | `PK..` |
| PDF | `25 50 44 46` | `%PDF` |
| ELF | `7F 45 4C 46` | `.ELF` |
| Gzip | `1F 8B` | |

### Reconnaître un encodage

| Encodage | Signe distinctif |
|---|---|
| hexadécimal | `0-9 a-f`, longueur paire |
| base64 | lettres, chiffres, `+ /`, finit par `=` |
| base32 | `A-Z` et `2-7` |
| binaire | que des 0 et 1 |
| URL | des `%20`, `%3D` |
| morse | points et traits |

Encodage ≠ chiffrement : pas de clé, il suffit de l’inverser. CyberChef → **Magic**.

### Python : octets utiles

```python
bytes.fromhex("48656c6c6f")       # hex -> octets
b"Hi".hex()                       # octets -> hex
int.from_bytes(b"Hi", "big")      # octets -> entier (RSA)
(72).to_bytes(1, "big")           # entier -> octets
"abc".encode() / b"abc".decode()  # str <-> bytes
```

### Cryptanalyse : l’anomalie → l’attaque

| Signe | Attaque |
|---|---|
| texte lettres illisible | César (26 clés), substitution (fréquences), dcode.fr |
| clé XOR 1 octet | essayer les 256 |
| flag connu au début | $k = m \oplus c$ |
| $n$ RSA petit | factordb.com, `sympy.factorint` |
| plusieurs modules RSA | `gcd(n1, n2)` (facteur commun) |
| $e = 3$, message court | racine cubique entière (`gmpy2.iroot`) |
| $p, q$ proches | Fermat ($a \approx \sqrt n$) |
| AES mode ECB | blocs identiques → motifs |
| nonce / IV réutilisé | $c_1 \oplus c_2 = m_1 \oplus m_2$ |
| haché de mot de passe | hashcat / john + rockyou.txt |

RSA une fois $p, q$ connus : `d = pow(e, -1, (p-1)*(q-1))` ; `m = pow(c, d, n)`.

### Web

- lire d’abord : code source (`Ctrl+U`), `robots.txt`, cookies (F12), en-têtes (`curl -i`), messages d’erreur ;
- injection SQL : tester `'` ; `admin' --` ; parade = requête préparée ;
- JWT `entête.charge.signature` : `alg:none` ou signature non vérifiée ;
- IDOR : changer un identifiant dans l’URL.

### Reverse

`file` → `strings | grep -i flag` → lancer → **Ghidra** (chercher `main`, `check`, `verify`) → refaire la transformation à l’envers. `gdb`/`strace`/`ltrace` si le flag est construit en mémoire.

### Forensique

- stégano : données après `IEND` (binwalk), LSB (zsteg), EXIF (exiftool) ;
- archive protégée : `zip2john archive.zip > h ; john --wordlist=rockyou.txt h` ;
- `.pcap` : quel protocole **en clair** ? Wireshark → Suivre le flux TCP, Exporter objets HTTP ;
- docx/xlsx/pptx = ZIP renommé.

### OSINT

Lister → chercher → croiser → **vérifier** → sourcer. Image : EXIF, recherche inversée (Yandex), géoloc. Pseudo : Sherlock. Domaine : `whois`. Opérateurs : `site:`, `filetype:`, `"exact"`, `-exclu`, `intitle:`. Pages disparues : archive.org. **Sources publiques uniquement.**

### Algorithmique : famille → outil

toutes les combinaisons → `itertools` · plus court chemin → `networkx` · contraintes → `z3` · motif texte → `re` · récursif profond → mémoïsation. < quelques millions de cas → force brute.

### Méthode d’équipe

1. 10 premières minutes : lire **toutes** les épreuves + barème, répartir, vérifier les accès.
2. une personne par épreuve ; bloqué 15–20 min sans piste → canal commun.
3. capitaine + tableau de bord (épreuve · points · statut · qui/piste).
4. demander de l’aide = ce qui est demandé + ce qui a été essayé + le point de blocage.
5. fin de journée : **soumettre tous les flags trouvés**, au bon format.

> [!exam] Erreurs à ne pas commettre
> Oublier `file`/`strings`/`exiftool`/`binwalk` · ne pas lire tout l’énoncé · confondre encodage et chiffrement · mauvais format de flag · s’acharner seul · deux personnes sur la même épreuve sans le dire · une piste jamais partagée.
