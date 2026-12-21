@@ ch=comprendre
TRACS, c’est quoi ?
@back
Tournoi de Renseignement et d’Analyse de CentraleSupélec : CTF **scénarisé** et pluridisciplinaire organisé par la **DGSE** et **ViaRézo**, à Paris-Saclay, début décembre. Équipes de 3 à 5 (≥ 1 nationalité française), ~12 h, ~15 épreuves.

@@ ch=comprendre
Encodage contre chiffrement
@back
**Encodage** : pas de clé, il suffit de le reconnaître et de l’inverser (base64, hex, morse). **Chiffrement** : clé secrète. Erreur classique : « casser » du base64 comme un chiffrement.

@@ ch=comprendre
Les cinq réflexes devant un fichier inconnu
@back
`file` (type réel) · `strings -n 8` (texte lisible) · `exiftool` (métadonnées) · `binwalk` (fichiers cachés) · `xxd | head` (premiers octets). Avant toute idée compliquée.

@@ ch=comprendre
Format du flag
@back
Chaîne secrète au format exact donné dans l’énoncé, ex. `TRACS{...}`. Une bonne réponse **mal formatée** (casse, accolades, préfixe) est refusée : toujours vérifier avant de soumettre.

@@ ch=bases
Texte (str) contre octets (bytes)
@back
`"abc"` vs `b"abc"`. En crypto on manipule des **octets**. `"abc".encode()` → `b"abc"` ; `b"abc".decode()` → `"abc"` ; `bytes.fromhex("61")` → `b"a"` ; `int.from_bytes(b, "big")` pour RSA.

@@ ch=bases
Magic bytes à connaître
@back
PNG `89 50 4E 47` · JPEG `FF D8 FF` · ZIP/docx `50 4B 03 04` (`PK`) · PDF `25 50 44 46` (`%PDF`) · ELF `7F 45 4C 46`. L’extension ment ; la signature non.

@@ ch=bases
Reconnaître base64 / base32 / hex
@back
**hex** : `0-9 a-f`, longueur paire. **base64** : lettres, chiffres, `+ /`, finit par `=`, longueur multiple de 4. **base32** : `A-Z 2-7`. **binaire** : que des 0 et 1.

@@ ch=bases
Entropie d’un fichier
@back
Désordre des octets, 0 à 8 bits/octet. Texte ≈ 4–5, exécutable ≈ 5–6, **chiffré ou compressé ≈ 8**. Une zone à ~8 dans un fichier qui ne devrait pas en avoir cache quelque chose. `binwalk -E`.

@@ ch=crypto
La question à se poser en crypto
@back
« Qu’est-ce qui **cloche dans la façon dont c’est utilisé** ? » On n’attaque jamais l’algorithme, mais le paramètre mal choisi : clé courte, nombre petit, valeur réutilisée, mode inadapté.

@@ ch=crypto
Propriétés du XOR
@back
$a \oplus a = 0$, $a \oplus 0 = a$, $(m \oplus k) \oplus k = m$. Réversible. Si on connaît clair **et** chiffré : $k = m \oplus c$. Clé d’un octet : 256 essais.

@@ ch=crypto
RSA : les faiblesses classiques
@back
$n$ petit → factordb · plusieurs modules → **pgcd** (facteur commun) · $e = 3$ et message court → **racine cubique** · $p, q$ proches → **Fermat**. Dès qu’on a $p$ et $q$ : $d = e^{-1} \bmod \varphi(n)$.

@@ ch=crypto
AES : on attaque le mode
@back
**ECB** : blocs identiques → motifs visibles. **CBC** : IV fixe, padding oracle. **CTR/GCM** : **nonce réutilisé** → $c_1 \oplus c_2 = m_1 \oplus m_2$. Jamais l’algorithme, toujours le mode.

@@ ch=crypto
Retrouver un mot de passe haché
@back
Haché = empreinte à sens unique. Base en ligne (crackstation) si sans sel · dictionnaire **hashcat**/**john** avec `rockyou.txt` · force brute si espace petit · dictionnaire ciblé si on connaît la personne.

@@ ch=web
Test d’injection SQL
@back
Entrer `'` seul : si erreur SQL → entrée non protégée. `admin' --` ferme la chaîne et commente la vérif du mot de passe. Parade : requête **préparée** (donnée ≠ code).

@@ ch=web
JWT mal configuré
@back
Jeton `entête.charge.signature` (base64url). Fautes : `alg: "none"`, ou signature non vérifiée côté serveur → on change la charge (`role: admin`). jwt.io pour décoder.

@@ ch=web
IDOR
@back
Ressource identifiée par un numéro d’URL (`/facture?id=1234`) sans vérifier le propriétaire. Changer le numéro donne la ressource d’un autre. Tester : +1, −1, 0, identifiant deviné.

@@ ch=reverse
Premier réflexe en reverse
@back
`file` (32/64, ELF/PE) · `strings | grep -i flag` (flag en clair ?) · lancer le programme. Beaucoup d’épreuves tombent avec `strings` seul. Ensuite **Ghidra** pour lire le décompilé.

@@ ch=reverse
Ghidra
@back
Désassembleur + **décompilateur** gratuit (NSA) : reconstruit un pseudo-C lisible. Chercher `main`, `check`, `verify` dans Symbol Tree. Si l’entrée est transformée avant comparaison : refaire la transformation à l’envers.

@@ ch=forensique
Trois techniques de stéganographie
@back
Données **après la fin** du fichier (binwalk) · **bits de poids faible** des pixels (zsteg) · **métadonnées EXIF** (exiftool). Indice : écart entre taille attendue et taille réelle.

@@ ch=forensique
Devant un .pcap
@back
« Quel protocole est **en clair** ? » HTTP, FTP, Telnet, DNS transportent souvent identifiants et fichiers lisibles. Wireshark → Suivre le flux TCP ; Exporter des objets HTTP. `tshark -r f.pcap -Y http`.

@@ ch=osint
Méthode OSINT
@back
Lister tous les indices → chercher chacun → **croiser** → **vérifier** (homonymie ≠ preuve) → **sourcer**. Image : EXIF, recherche inversée (Yandex), géoloc. Pseudo : Sherlock. Domaine : whois. Uniquement sources publiques.

@@ ch=data
Premier geste en data science
@back
`df.head()`, `df.shape`, `df.describe()`, `df.isna().sum()`. Trier/filtrer/grouper résout beaucoup. L’anomalie est souvent la **valeur rare** (`value_counts().tail()`). Points $(x,y)$ ? **Tracer** : un message peut être dessiné.

@@ ch=signal
Réflexe signal
@back
**Transformer ce qu’on entend en quelque chose qu’on voit** : spectrogramme (du texte dans les hautes fréquences), représentation binaire. Tester aussi : à l’envers, vitesse changée. Échantillonnage > 2× la fréquence max (Shannon).

@@ ch=algo
Reconnaître la famille d’un problème algo
@back
Toutes les combinaisons → `itertools` · plus court chemin → `networkx` · contraintes logiques → `z3` · motif dans du texte → `re` · récursif profond → mémoïsation. Si < quelques millions de cas : force brute.

@@ ch=chimie
Identifier une molécule
@back
Formule brute, masse molaire, structure (groupes : `-OH` alcool, `-COOH` acide, cycle à 6 aromatique), spectre. **PubChem** relie l’indice au nom. Pas d’expérience, juste de la lecture.

@@ ch=social
Mot de passe probable
@back
Contient souvent une **date**, un **nom de proche/animal**, une **référence** du profil. Outil `cupp` → dictionnaire ciblé pour une attaque par dictionnaire sur un haché fourni. Analyser le profil, ne contacter personne.

@@ ch=equipe
Les 15–20 minutes
@back
Bloqué 15–20 min **sans aucune piste** → le signaler au canal commun, ne pas s’acharner seul. Demander de l’aide = dire : ce que l’épreuve demande + ce qui a été essayé + le point de blocage.

@@ ch=equipe
Avant de soumettre, en fin de journée
@back
Vérifier que **tous les flags trouvés ont été soumis** (un flag non soumis = 0 point) et qu’ils sont au bon format. Garder une marge pour les épreuves faciles repérées mais pas traitées.

@@ ch=equipe
Plateformes d’entraînement
@back
**root-me.org** (fr, débutant) · **picoCTF** (débutant) · **cryptohack.org** (crypto) · **OverTheWire/Bandit** (ligne de commande) · **CTFtime.org** (calendrier + write-ups).
