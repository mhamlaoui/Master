@@ ch=comprendre lv=1
Qui organise TRACS ?
@ok La DGSE avec ViaRézo
@no L’ANSSI, dans le cadre du France Cybersecurity Challenge inter-écoles
@no La DGA, qui organise par ailleurs le challenge ouvert DG’Hack
@no Le ministère des Armées, avec plusieurs grandes écoles d’ingénieurs
@x
TRACS est le Tournoi de Renseignement et d’Analyse de CentraleSupélec, organisé par la DGSE (renseignement extérieur) avec ViaRézo. À ne pas confondre avec le FCSC (ANSSI) ou le DG’Hack (DGA).

@@ ch=comprendre lv=1
Qu’est-ce qu’un flag dans un CTF ?
@ok Une chaîne secrète cachée dans l’épreuve, à soumettre au format exact
@no Un drapeau numérique à capturer sur le serveur d’une équipe adverse
@no Un compte administrateur dont on prend le contrôle pour valider l’épreuve
@no Un point de pénalité infligé quand on soumet une mauvaise réponse
@x
Le flag, par exemple `TRACS{...}`, valide l’épreuve. Une bonne réponse mal formatée (casse, accolades, préfixe) est refusée : toujours vérifier le format avant de soumettre.

@@ ch=comprendre lv=2
Quelle est la bonne première action devant une épreuve ?
@ok Lire tout l’énoncé jusqu’à la dernière ligne
@no Lancer tout de suite une attaque par force brute sur le service distant
@no Ouvrir le binaire dans Ghidra et lire le code assembleur ligne par ligne
@no Demander un indice aux organisateurs avant même d’avoir rien essayé
@x
Le format du flag et un indice décisif se trouvent souvent en fin d’énoncé. On lit tout, on inventorie ce qu’on a, puis on applique les réflexes de départ.

@@ ch=bases lv=1
Quelle différence entre un encodage et un chiffrement ?
@ok Un encodage n’a pas de clé : il suffit de le reconnaître pour l’inverser
@no Un encodage protège mieux les données, car il n’utilise pas de clé réutilisable
@no Un chiffrement ne s’applique qu’aux images, l’encodage seulement au texte
@no Aucune différence : les deux mots désignent exactement la même opération
@x
Base64, hexadécimal, morse sont des encodages : aucune clé. Passer du temps à « casser » du base64 comme un chiffrement est l’erreur classique du débutant.

@@ ch=bases lv=2
Un fichier `photo.jpg` commence par les octets `50 4B 03 04`. Qu’est-ce que c’est en réalité ?
@ok Une archive ZIP (ou un docx, xlsx, jar…)
@no Une véritable image JPEG
@no Un exécutable Linux au format ELF
@no Un document PDF, qui commence normalement par les octets `%PDF`
@x
`50 4B 03 04` (`PK..`) est la signature d’une archive ZIP. L’extension ment ; la signature (magic bytes), lue par `file` ou `xxd | head`, dit le vrai type. JPEG commencerait par `FF D8 FF`.

@@ ch=bases lv=2
Une zone d’un fichier BMP a une entropie proche de 8 bits par octet. Qu’est-ce que cela suggère ?
@ok Des données chiffrées ou compressées y sont probablement cachées
@no C’est une zone d’image très colorée, une entropie élevée y est donc normale
@no Le fichier est corrompu à cet endroit et cette zone est devenue illisible
@no C’est un bloc de texte en français, qui a naturellement une forte entropie
@x
Le texte a une entropie de 4 à 5, les données chiffrées ou compressées proche de 8. Une forte entropie là où on n’en attend pas trahit souvent un fichier caché (`binwalk -E` trace l’entropie).

@@ ch=bases lv=2
En Python, que vaut `b"TRACS"[0]` ?
@ans 84
@x
Sur un objet `bytes`, l’indexation renvoie un **entier** (le code de l’octet), pas un caractère : `T` vaut 84. Sur un `str`, `"TRACS"[0]` renverrait `"T"`. Bien distinguer texte et octets est essentiel en crypto.

@@ ch=crypto lv=1
Quelle est la première question à se poser devant une épreuve de cryptanalyse ?
@ok Qu’est-ce qui cloche dans la façon dont c’est utilisé ?
@no Quelle puissance de calcul me faut-il pour casser l’algorithme par force brute ?
@no Comment factoriser directement à la main un module RSA de 2048 bits ?
@no Quelle faiblesse mathématique inconnue affecte l’algorithme AES lui-même ?
@x
On ne casse jamais l’algorithme : on exploite une erreur d’utilisation (clé courte, nombre mal choisi, valeur réutilisée, mode inadapté). On liste les paramètres et on cherche l’anomalie.

@@ ch=crypto lv=2
On dispose de deux modules RSA `n1` et `n2` différents. Quel calcul tenter en premier ?
@ok Le pgcd de n1 et n2, qui révèle un éventuel facteur premier commun
@no La racine carrée du produit n1 × n2, qui donnerait directement les facteurs
@no La somme n1 + n2, dont la factorisation est plus simple que celle de chacun
@no Le produit n1 × n2, pour obtenir un module bien plus facile à factoriser
@x
Un mauvais générateur d’aléa fait parfois partager un même premier à deux clés. `gcd(n1, n2)` le trouve instantanément, même sur 2048 bits, et casse les deux clés d’un coup.

@@ ch=crypto lv=2
Pourquoi un chiffrement AES en mode ECB est-il dangereux ?
@ok Deux blocs de clair identiques donnent deux blocs chiffrés identiques, donc les motifs de l’image restent visibles
@no Il repose sur une clé de seulement 8 bits, triviale à énumérer entièrement
@no Il est beaucoup plus lent que les autres modes, ce qui le rend inutilisable
@no Il ne fonctionne que sur du texte et corrompt silencieusement les binaires
@x
ECB chiffre chaque bloc de 16 octets indépendamment. Une image chiffrée en ECB laisse voir sa forme, et on peut repérer ou réordonner des blocs. CBC ou GCM corrigent cela en chaînant les blocs.

@@ ch=crypto lv=3
Un message est chiffré en RSA avec `e = 3`, et on sait que le clair est très court. Quelle attaque ?
@ok La racine cubique entière du chiffré, car m³ peut être plus petit que n
@no La factorisation de n par la méthode de Fermat, car p et q sont proches
@no L’attaque de Wiener, qui exploite un exposant privé d anormalement petit
@no Un oracle de remplissage sur le déchiffrement effectué par le serveur
@x
Si `m³ < n`, le modulo n’agit pas : `c = m³` exactement, et `gmpy2.iroot(c, 3)` rend m. C’est pourquoi le vrai RSA ajoute un remplissage aléatoire (OAEP) avant de chiffrer.

@@ ch=crypto lv=2
La clé d’un chiffrement XOR fait un seul octet. Comment la retrouver ?
@ok Essayer les 256 valeurs d’octet possibles, une par une, et garder le résultat redevenu lisible
@no Factoriser la clé comme on le ferait pour un module RSA classique
@no Calculer le pgcd entre le chiffré et la clé pour la déduire directement
@no C’est impossible sans disposer du message clair complet au préalable
@x
Un octet n’a que 256 valeurs. On teste chacune, on XOR, et on garde le texte lisible (ou celui qui commence par `TRACS{`). Le XOR étant réversible, retrouver la clé suffit à tout déchiffrer.

@@ ch=web lv=1
Comment tester simplement si un champ est vulnérable à l’injection SQL ?
@ok Saisir une apostrophe seule et voir si le serveur renvoie une erreur SQL
@no Envoyer une image volumineuse pour saturer la base de données du serveur
@no Recharger la page plusieurs fois jusqu’à ce qu’une erreur finisse par surgir
@no Changer la langue du navigateur pour atteindre une version non protégée du site
@x
Une `'` seule casse la syntaxe d’une requête non protégée, ce qui provoque une erreur SQL visible. La parade (côté développeur) est la requête préparée : la donnée n’est jamais collée dans le code de la requête.

@@ ch=web lv=2
Un JWT déclare `"alg": "none"`. Pourquoi est-ce dangereux ?
@ok Le serveur peut accepter un jeton sans signature, donc on modifie la charge
@no Le jeton devient beaucoup plus long et lent à décoder côté serveur
@no Cela chiffre le jeton deux fois, ce qui finit par corrompre sa charge utile
@no Le cookie de session expire aussitôt et déconnecte l’utilisateur courant
@x
Avec `alg: none` (ou une signature non vérifiée côté serveur), on peut changer la charge (par exemple `role: user` en `role: admin`) sans connaître la clé. jwt.io permet de décoder et manipuler le jeton.

@@ ch=reverse lv=1
Quel réflexe tenter en tout premier sur un binaire ?
@ok file, puis strings | grep -i flag, puis lancer le programme
@no Ouvrir tout de suite l’assembleur et le lire intégralement ligne par ligne
@no Recompiler le programme depuis ses sources
@no Le supprimer et en réclamer un autre
@x
Beaucoup d’épreuves faciles tombent avec `strings` seul : le flag ou un indice est laissé en clair. On passe à Ghidra (lecture du décompilé) seulement ensuite.

@@ ch=forensique lv=2
Devant une capture réseau `.pcap`, quelle est la bonne première question ?
@ok Quel protocole est en clair (HTTP, FTP, Telnet, DNS) ?
@no Quelle est la taille totale du fichier de capture, en octets ?
@no Combien de paquets contient la capture ?
@no Quelle est l’adresse MAC du routeur par défaut du réseau ?
@x
Les protocoles en clair transportent souvent identifiants et fichiers lisibles directement, contrairement à HTTPS. Dans Wireshark, « Suivre le flux TCP » reconstitue la conversation, et « Exporter des objets HTTP » récupère les fichiers transférés.

@@ ch=forensique lv=1
Où peut se cacher un fichier dans une image PNG ?
@ok Après le marqueur IEND, dans les bits de poids faible, ou dans les métadonnées
@no Uniquement dans le nom du fichier, jamais à l’intérieur de l’image elle-même
@no Seulement dans la couleur de fond, modifiée d’une nuance imperceptible
@no Nulle part : le format PNG ne permet pas de dissimuler d’autres données
@x
`binwalk` trouve un fichier ajouté après `IEND`, `zsteg` lit les bits de poids faible des pixels, `exiftool` lit les métadonnées. Un écart entre taille attendue et taille réelle est un bon indice.

@@ ch=osint lv=2
Quelle règle distingue l’OSINT d’une intrusion illégale ?
@ok On n’utilise que des sources publiques, sans contourner de protection
@no On peut deviner le mot de passe d’un compte dès lors que c’est pour une épreuve
@no On peut entrer dans un compte privé du moment qu’on connaît le nom de la personne
@no Pendant un CTF tout est permis, puisque le cadre est explicitement pédagogique
@x
L’OSINT se limite à l’information déjà publiée et librement accessible. Contourner un mot de passe, entrer dans un compte privé ou se faire passer pour la personne n’est plus de l’OSINT : c’est une intrusion, hors-jeu et illégale.

@@ ch=osint lv=2
Quel outil vérifie automatiquement un pseudonyme sur des centaines de sites ?
@ans Sherlock
@x
`sherlock pseudonyme` teste un identifiant sur des centaines de réseaux. Beaucoup de gens réutilisent le même pseudo partout, ce qui permet de croiser les comptes d’une même personne.

@@ ch=data lv=2
Un jeu de données contient des colonnes `x` et `y`. Avant toute statistique, que faire ?
@ok Tracer les points : un message peut n’apparaître qu’au tracé
@no Calculer la moyenne de chaque colonne pour résumer tout de suite les données
@no Supprimer les lignes en double, qui faussent forcément l’analyse qui suit
@no Trier le tableau par ordre alphabétique de la première colonne de valeurs
@x
Un message caché dans des coordonnées forme parfois un dessin ou du texte, invisible dans le tableau mais évident sur un nuage de points (penser à un repère orthonormé). L’œil repère ce qu’un calcul manque.

@@ ch=signal lv=1
Quel est le réflexe commun à toute épreuve de signal ?
@ok Transformer ce qu’on entend en quelque chose qu’on peut voir (spectrogramme)
@no Augmenter le volume au maximum pour percevoir les détails les plus faibles
@no Convertir le fichier son en PDF pour l’ouvrir dans un lecteur de documents
@no Supprimer toutes les basses fréquences, qui ne portent jamais d’information
@x
Du texte ou un dessin est souvent écrit dans les fréquences d’un son : invisible à l’oreille, visible sur un spectrogramme. On teste aussi d’écouter à l’envers et de changer la vitesse.

@@ ch=algo lv=2
Un problème demande d’essayer tous les codes de 4 chiffres. Quel outil ?
@ok itertools.product, pour générer les combinaisons proprement
@no networkx, en modélisant les codes comme un plus court chemin dans un graphe
@no Un réseau de neurones entraîné à prédire le code à quatre chiffres le plus probable
@no Une injection SQL sur le service qui vérifie le code
@x
`itertools.product("0123456789", repeat=4)` génère les 10 000 codes sans boucles imbriquées. Avec moins de quelques millions de cas, une force brute s’écrit en trois lignes et suffit.

@@ ch=algo lv=2
Pour résoudre une énigme logique à contraintes (« qui est coupable ? »), quel outil est le plus adapté ?
@ok Un solveur de contraintes comme z3, qui déduit la solution à partir des indices
@no pandas, en filtrant le tableau des suspects selon chacun des indices
@no Wireshark, pour repérer l’indice décisif au milieu d’une capture réseau
@no exiftool, pour lire un indice dissimulé dans les métadonnées d’un fichier
@x
On traduit chaque phrase de l’énoncé en contrainte et `z3` trouve une solution (ou prouve qu’il n’y en a pas). C’est plus rapide et plus sûr que raisonner à la main, et z3 gère aussi entiers, bits et chaînes.

@@ ch=chimie lv=2
On te donne la formule brute d’une molécule. Quel est le réflexe ?
@ok La chercher sur PubChem, la base publique qui relie formule brute, nom, structure et propriétés
@no La synthétiser en laboratoire pour en mesurer les propriétés réelles
@no La chauffer doucement et identifier la substance à la couleur de sa flamme
@no Calculer son pH de tête à partir de la seule formule brute fournie
@x
Les épreuves de chimie en CTF sont de la lecture de données, pas de l’expérimentation. PubChem relie une formule, un nom, une structure ou un spectre à une fiche complète ; le flag en est souvent tiré.

@@ ch=social lv=2
À partir du profil d’une cible, comment préparer une attaque par dictionnaire ciblée ?
@ok Générer une liste de mots de passe probables à partir du profil (outil cupp)
@no Envoyer un courriel à la cible pour lui demander directement son mot de passe
@no Essayer par force brute tous les mots de passe possibles de douze caractères
@no Pirater le fournisseur d’accès de la cible pour intercepter ses identifiants
@x
Les mots de passe humains contiennent souvent une date, un nom de proche ou une référence personnelle. Un outil comme cupp en fait un dictionnaire ciblé, bien plus efficace que `rockyou.txt` sur un haché fourni. On analyse le profil ; on ne contacte personne.

@@ ch=equipe lv=1
Combien de temps rester bloqué seul avant d’en parler à l’équipe ?
@ok Environ 15 à 20 minutes sans aucune piste
@no Toute la journée s’il le faut, par fierté de résoudre l’épreuve seul
@no Dès la première seconde de l’épreuve
@no Jusqu’à la fin de la compétition
@x
Au-delà de 15-20 minutes sans piste, s’acharner seul fait perdre du temps à toute l’équipe. On signale sur le canal commun en précisant ce qui est demandé, ce qui a été essayé, et le point de blocage.

@@ ch=equipe lv=1
À la fin de la journée, quelle vérification est indispensable ?
@ok Que tous les flags trouvés ont bien été soumis, au bon format
@no Que l’ordinateur de chaque équipier est bien éteint
@no Que le règlement complet de l’épreuve a bien été relu une dernière fois
@no Que les autres équipes du tournoi ont elles aussi terminé leurs épreuves
@x
Un flag trouvé mais jamais soumis ne rapporte aucun point. On vérifie aussi le format exact (casse, accolades, préfixe), et on garde une marge en fin de journée pour les épreuves faciles repérées mais non traitées.

@@ ch=equipe lv=2
Comment demander de l’aide efficacement à l’équipe ?
@ok En disant ce qu’on cherche, ce qu’on a essayé et où l’on bloque
@no En signalant seulement « je suis bloqué » sur le canal commun de l’équipe
@no En changeant d’épreuve sans prévenir l’équipe
@no En reprenant l’épreuve depuis le tout début pour en refaire chaque étape
@x
« Je suis bloqué sur Web 2 » n’aide personne. « Injection SQL trouvée sur le login, mais `'` filtré, je cherche un contournement » permet à n’importe qui de proposer une piste en quelques secondes.

@@ ch=environnement lv=1
Pourquoi travailler dans un environnement Python isolé (venv) pour le CTF ?
@ok Pour installer les bibliothèques propres à l’épreuve sans jamais abîmer le Python du système
@no Parce que Python refuse de démarrer tant qu’aucun venv n’a été activé
@no Pour chiffrer ses scripts et les protéger des autres équipes du tournoi
@no Pour accélérer sensiblement les calculs lourds pendant les épreuves
@x
`python3 -m venv ~/ctf-venv` crée un dossier avec son propre Python et ses paquets. On l’active avec `source ~/ctf-venv/bin/activate` (le préfixe `(ctf-venv)` apparaît) ; `import pwn` échoue si on oublie de l’activer.

@@ ch=environnement lv=1
Quel matériel est indispensable pour les épreuves audio le jour J ?
@ok Un casque ou des écouteurs
@no Une imprimante
@no Un second écran
@no Un micro-casque professionnel, pour réenregistrer proprement les sons analysés
@x
Les épreuves de signal exigent souvent d’écouter un fichier (spectrogramme, morse, message à l’envers) : sans casque, elles sont injouables, et le son dérangerait les voisins. Prévoir aussi multiprise, adaptateur Ethernet et de quoi manger.

@@ ch=environnement lv=2
Pourquoi lancer un binaire d’épreuve inconnu dans une machine virtuelle ?
@ok Pour l’isoler : un programme malveillant n’atteint pas la machine principale
@no Parce que les binaires d’épreuve ne s’exécutent correctement que sous VirtualBox
@no Pour qu’il tourne nettement plus vite que sur le système d’exploitation hôte
@no Ce n’est jamais nécessaire tant que le binaire provient bien des organisateurs
@x
Un binaire fourni par une épreuve (reverse) ou un fichier `.pkl` (data science) peut exécuter du code arbitraire. On l’exécute dans une VM jetable, jamais sur son système principal, pour contenir les dégâts éventuels.
