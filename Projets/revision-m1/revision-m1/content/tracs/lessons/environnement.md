## Le matériel à apporter

| Objet | Pourquoi |
|---|---|
| ordinateur portable, chargeur, **multiprise** | les prises manquent toujours sur ce genre d’événement |
| casque ou écouteurs | les épreuves audio sont injouables sans |
| souris, adaptateur USB-Ethernet | le Wi-Fi sature quand 400 personnes l’utilisent |
| clé USB avec tes outils et scripts | si le réseau tombe ou si un téléchargement échoue |
| carnet, stylos | schémas, calculs, graphes de relations entre personnes |
| eau, nourriture, sucre | 12 heures de concentration se préparent aussi avec le corps |

## Un Linux prêt à l’emploi

Presque tous les outils de CTF tournent sous Linux. Sous Windows ou macOS, installe une **machine virtuelle** (VirtualBox ou VMware ; UTM sur Mac à processeur Apple) avec **Ubuntu** ou **Kali Linux** (Kali a déjà la plupart des outils). Prévois au moins 4 Go de RAM et 40 Go de disque, et **teste-la avant le jour J**.

> [!tip] Sous Windows : WSL
> WSL 2 (Ubuntu dans Windows) suffit pour la ligne de commande et Python. Garde les logiciels graphiques (Wireshark, Ghidra) côté Windows : ils existent aussi pour Windows.

Installation des outils (Ubuntu, Debian ou Kali) :

```bash
# Mise à jour, puis outils de base
sudo apt update && sudo apt upgrade -y
sudo apt install -y python3 python3-pip python3-venv git curl wget jq \
    file xxd binutils binwalk libimage-exiftool-perl steghide foremost \
    wireshark tshark gdb ltrace strace sox audacity \
    hashcat john ruby build-essential

# zsteg : stéganographie dans les images PNG et BMP (outil Ruby)
sudo gem install zsteg
```

| Outil | À quoi il sert | Chapitre |
|---|---|---|
| `file`, `xxd`, `strings` | type réel, octets, texte lisible d’un fichier | Bases |
| `binwalk`, `foremost` | fichiers cachés à l’intérieur d’un autre | Forensique |
| `exiftool` | métadonnées (auteur, date, GPS) | Forensique, OSINT |
| `steghide`, `zsteg` | stéganographie dans les images | Forensique |
| `wireshark`, `tshark` | captures réseau | Forensique |
| `gdb`, `ltrace`, `strace` | observer un programme qui s’exécute | Rétro-ingénierie |
| `hashcat`, `john` | retrouver un mot de passe à partir de son haché | Cryptanalyse |
| `sox`, `audacity` | manipuler et écouter du son | Signal |

## Un environnement Python isolé

On installe les bibliothèques dans un **environnement virtuel** (un dossier qui contient son propre Python et ses propres paquets) pour ne pas abîmer le Python du système.

```bash
python3 -m venv ~/ctf-venv          # créer l'environnement (une seule fois)
source ~/ctf-venv/bin/activate      # l'activer (à chaque nouveau terminal)
pip install --upgrade pip
pip install pwntools pycryptodome sympy gmpy2 z3-solver numpy scipy \
    matplotlib pandas scikit-learn networkx requests beautifulsoup4 \
    pillow opencv-python rdkit
```

> [!tip] Savoir si l’environnement est actif
> Le préfixe `(ctf-venv)` apparaît au début de la ligne du terminal. S’il n’y est pas, `import pwn` échouera : relance `source ~/ctf-venv/bin/activate`.

| Bibliothèque | Usage |
|---|---|
| `pwntools` | dialoguer avec un programme local ou distant, manipuler des octets |
| `pycryptodome` | AES, RSA, `inverse`, `long_to_bytes` |
| `sympy`, `gmpy2` | factorisation, racines entières, arithmétique sur grands nombres |
| `z3-solver` | résoudre des contraintes logiques |
| `numpy`, `scipy`, `matplotlib` | calcul, signal, graphiques |
| `pandas`, `scikit-learn` | données tabulaires, petits modèles |
| `networkx` | graphes de relations |
| `requests`, `beautifulsoup4` | requêtes web et lecture de HTML |
| `pillow`, `opencv-python` | images, pixel par pixel |
| `rdkit` | chimie (molécules) |

## Les logiciels graphiques

| Logiciel | Usage |
|---|---|
| **CyberChef** | couteau suisse d’encodage et de chiffrement dans le navigateur ; télécharge la version hors ligne |
| **Ghidra** | désassembleur et décompilateur gratuit (NSA), pour la rétro-ingénierie |
| **Wireshark** | lecture des captures réseau `.pcap` |
| **Burp Suite Community** | intercepter, modifier et rejouer des requêtes web |
| **Audacity**, **Sonic Visualiser** | écouter, visualiser un son, spectrogramme |
| **VS Code** | écrire vite des scripts |
| **ImHex** (ou `xxd`) | éditeur hexadécimal |

## Organiser le dépôt de l’équipe

Dès la veille, créez un dossier partagé avec une **structure fixe**, pour que chacun sache où poser ses fichiers :

```text
tracs/
  notes.md                  journal commun : qui fait quoi, pistes, flags
  epreuves/
    01-nom-epreuve/
      enonce.txt            énoncé copié-collé
      fichiers/             fichiers fournis, JAMAIS modifiés
      travail/              scripts et essais
      resultat.md           ce qu'on a trouvé, le flag
  outils/                   scripts réutilisables
```

> [!def] La règle d’or des notes
> Ce qui n’est pas écrit n’existe pas. On note aussi les essais **ratés** : « testé base64, échec » évite qu’un coéquipier refasse le même essai une heure plus tard.

Outils de collaboration : un éditeur de notes partagé en temps réel (HedgeDoc, Google Docs, Notion) et un canal de discussion (Discord, Signal).

## Composer l’équipe

Une bonne équipe de 4 ou 5 couvre ces profils (une personne peut en cumuler plusieurs) :

1. **Cryptographie et mathématiques** : arithmétique modulaire, Python. Ton master te place naturellement ici.
2. **Web et réseau** : requêtes HTTP, Burp, Wireshark.
3. **Rétro-ingénierie** : Ghidra, gdb, C et assembleur de base.
4. **Data, signal et algorithmique** : pandas, NumPy, SciPy, scripts rapides.
5. **OSINT et sciences** : méthode de recherche, lecture de documents, chimie.

> [!exam] À retenir
> Désignez un **capitaine**. Il ne résout pas forcément le plus : il suit le classement, répartit les épreuves, relance ceux qui sont bloqués, et gère le temps et les pauses. Préparez la machine, les outils et le dépôt **avant** le jour J : chaque minute d’installation le jour même est une minute perdue.
