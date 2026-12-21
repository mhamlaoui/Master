## Qu’est-ce que la forensique en CTF

La **forensique** consiste à extraire de l’information cachée dans des fichiers : images, archives, captures réseau, journaux système. L’idée centrale : **les données ne disparaissent pas parce qu’on ne les voit pas à l’écran.** On applique toujours d’abord les cinq réflexes du chapitre Bases (`file`, `strings`, `exiftool`, `binwalk`, `xxd`).

## Stéganographie : cacher dans une image

> [!def] Stéganographie
> Cacher un message **dans** un fichier (souvent une image ou un son) sans que cela se voie, par opposition au chiffrement qui ne cache pas l’existence du message.

| Technique | Comment la détecter / l’extraire |
|---|---|
| données **après la fin** du fichier | un PNG se termine par le marqueur `IEND` ; tout ce qui suit est suspect. `binwalk fichier` le repère, `binwalk -e` l’extrait |
| **bits de poids faible** (LSB) | modifier le dernier bit de chaque pixel ne change presque rien à l’œil mais stocke du texte. `zsteg image.png` sur PNG/BMP |
| **métadonnées EXIF** | commentaire, logiciel, position GPS, souvent un indice laissé exprès. `exiftool image.jpg` |
| `steghide` (avec mot de passe) | `steghide extract -sf image.jpg` (le mot de passe est souvent ailleurs dans l’épreuve) |

> [!tip] L’écart de taille
> Compare la taille attendue (largeur × hauteur × profondeur de couleur) à la taille réelle du fichier. Un gros écart trahit des données cachées. Pour une image, essaie aussi d’en augmenter le contraste ou de séparer les canaux de couleur (un message est parfois dans le seul canal bleu).

## Archives et compression

Une archive ZIP ou 7z peut être protégée par mot de passe, ou en contenir une autre (poupées russes). Le mot de passe se trouve parfois ailleurs dans l’épreuve, ou se teste par dictionnaire si la protection est faible.

```bash
unzip -l archive.zip                               # lister sans extraire
zip2john archive.zip > hash.txt                    # extraire le haché du mot de passe
john --wordlist=rockyou.txt hash.txt               # test par dictionnaire

# Un docx, xlsx, pptx est un ZIP renommé : on l'ouvre comme une archive
mkdir extrait && cd extrait && unzip ../fichier.docx
```

> [!warn] Bombe de décompression
> Méfie-toi d’une archive minuscule qui prétend contenir des téraoctets : `unzip -l` pour **lister** avant d’extraire, jamais une extraction aveugle.

## Lire une capture réseau (.pcap)

Un fichier `.pcap` enregistre tout le trafic observé. **Wireshark** l’ouvre visuellement ; **tshark** fait la même chose en ligne de commande.

```bash
wireshark capture.pcap                             # interface graphique
tshark -r capture.pcap -Y http                     # ne garder que le trafic HTTP
tshark -r capture.pcap -Y "ftp || telnet"          # protocoles en clair
```

Dans Wireshark, **Statistiques → Flux TCP** reconstitue une conversation complète entre deux machines, bien plus lisible que paquet par paquet. **Fichier → Exporter des objets → HTTP** extrait tous les fichiers transférés (images, documents).

> [!exam] À retenir
> Devant un `.pcap`, la première question : **quel protocole est en clair ?** HTTP, FTP, Telnet et DNS transportent souvent des identifiants ou des fichiers lisibles directement, contrairement à HTTPS. On filtre ces protocoles d’abord.

## Les journaux système (logs)

Un journal liste des événements horodatés : connexions, requêtes, erreurs. L’objectif est presque toujours de **repérer l’anomalie** au milieu du bruit normal.

```bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head   # les IP les plus actives
grep -i "failed" auth.log                                     # connexions échouées
grep "2026-01-15 14:" access.log                              # une plage horaire précise
```

Une seule adresse IP qui concentre des milliers de requêtes, une rafale de connexions échouées suivie d’une réussie, une requête vers une URL inhabituelle : c’est souvent là que se trouve l’histoire que l’épreuve raconte.
