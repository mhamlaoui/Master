@@ ch=projet lv=1 src="Feuille de route"
Quel est le critère de réussite du projet ?
@ok Un firmware vulnérable est bloqué par le pipeline ; sa version corrigée est validée, signée et résiste à l’audit
@no Le pipeline compile en moins de 5 minutes
@no Tous les firmwares passent le pipeline sans erreur
@no Le firmware tourne sur les trois cartes
@x
La plateforme doit prouver qu’elle **distingue** un firmware dangereux d’un firmware sain, puis qu’elle mène le sain jusqu’à la signature et l’audit.

@@ ch=projet lv=1 src="Feuille de route"
Quel est le pôle de Gabriel TURLEQUE dans le groupe ?
@ok Pipeline CI/CD : automatisation des étapes et intégration des outils d’analyse statique
@no Infrastructure : serveurs, réseau, sauvegardes
@no Cibles et compilation : firmwares de test
@no Sécurité et audit : règles, secrets, tests
@x
Lucas : infrastructure ; Léonie : cibles et compilation ; Fabien : sécurité et audit.

@@ ch=projet lv=1 src="Feuille de route"
Les attaques matérielles physiques font partie du périmètre du projet.
@faux
@x
La feuille de route les exclut explicitement : on se concentre sur la chaîne logicielle.

@@ ch=projet lv=1 src="Guide"
Quel règlement européen rend obligatoires la sécurité dès la conception et la traçabilité des produits connectés ?
@ok Le Cyber Resilience Act (CRA)
@no Le RGPD
@no La directive Dockerfile nommée Machines
@no Le DMA
@x
Le CRA impose notamment la gestion des vulnérabilités, les mises à jour de sécurité et le SBOM.

@@ ch=projet lv=2 src="Feuille de route"
Pourquoi héberger la plateforme sur un serveur Proxmox à 3iL plutôt que dans un cloud public ?
@ok Pour garder la confidentialité du code et des secrets et maîtriser l’isolation réseau
@no Parce que le cloud ne permet pas de faire de la CI
@no Parce que Proxmox est plus rapide que tout cloud
@no Parce que les conteneurs Docker ne fonctionnent absolument jamais correctement dans le cloud
@x
Le code source et les clés sont sensibles ; sur nos serveurs on contrôle réseau, accès et journaux sans dépendre d’un tiers.

@@ ch=embarque lv=1 src="Guide"
Compiler sur un PC x86 un programme destiné à un microcontrôleur ARM s’appelle…
@ok la compilation croisée
@no l’étape finale d’édition de liens
@no l’émulation
@no le bootstrapping
@x
On utilise une **toolchain croisée** (ex. `arm-none-eabi-gcc`) : elle tourne sur x86 mais produit du code ARM.

@@ ch=embarque lv=1 src="Guide"
Quel système correspond à la cible Raspberry Pi de l’architecture ?
@ok Linux embarqué construit avec Buildroot
@no FreeRTOS avec ESP-IDF
@no Zephyr en bare-metal
@no Absolument aucun système d’exploitation (bare-metal)
@x
ESP32 : FreeRTOS/ESP-IDF ; Raspberry Pi : Linux/Buildroot ; Zephyr/QEMU : RTOS et bare-metal.

@@ ch=embarque lv=2 src="Guide"
Pourquoi l’ASLR n’a-t-elle pas de sens sur un Cortex-M classique ?
@ok Il n’a pas de MMU : pas de mémoire virtuelle pour placer le programme à une adresse aléatoire
@no Parce que le Cortex-M n’a pas de pile
@no Parce que le firmware est chiffré
@no Parce que l’ASLR est interdite par le CRA
@x
Sur MCU on s’appuie plutôt sur les canaris, la **MPU** et TrustZone-M.

@@ ch=securite lv=1 src="Guide"
Une CVE est…
@ok l’identifiant public d’une vulnérabilité précise dans un produit précis
@no une grande catégorie générale de faiblesse logicielle (comme « débordement de tampon »)
@no un simple score chiffré de gravité compris entre 0 et 10 inclus, appelé CVSS
@no un outil d’analyse statique
@x
CWE = catégorie de faiblesse ; CVSS = score de gravité ; CVE = un cas concret recensé.

@@ ch=securite lv=1 src="Guide"
Que signifient les trois lettres de la triade CIA ?
@ok Confidentialité, Intégrité, Disponibilité
@no Contrôle, Identification, Authentification
@no Chiffrement, Intégrité, Audit
@no Confiance, Isolation, Accès
@x
*Confidentiality, Integrity, Availability*.

@@ ch=securite lv=1 src="Guide"
Un canari de pile sert à…
@ok détecter qu’un débordement a écrasé la zone située avant l’adresse de retour
@no chiffrer la pile
@no empêcher purement et simplement toute écriture de données dans la pile d’exécution
@no accélérer considérablement la vitesse de tous les appels de fonction du programme
@x
Une valeur placée avant l’adresse de retour est vérifiée au `return` : si elle a changé, le programme s’arrête au lieu de sauter vers une adresse contrôlée par l’attaquant.

@@ ch=securite lv=2 src="Guide"
Pour signer un firmware, on utilise…
@ok la clé privée du fabricant ; l’objet vérifie avec la clé publique
@no la clé publique du fabricant ; l’objet vérifie alors avec la clé privée correspondante
@no une clé symétrique partagée par tous les objets
@no une fonction de hachage seule
@x
La clé privée reste secrète (HSM) ; la clé publique peut être gravée dans chaque objet sans risque.

@@ ch=securite lv=1 src="Guide"
SHA-256 est un algorithme de chiffrement : on peut retrouver le message à partir de l’empreinte.
@faux
@x
C’est une fonction de **hachage**, à sens unique : elle sert à vérifier l’intégrité, pas à cacher.

@@ ch=securite lv=2 src="Guide"
Quelle fonction C est le symptôme typique d’un débordement de tampon ?
@ok strcpy
@no strncmp
@no snprintf
@no memset
@x
`strcpy` copie jusqu’au zéro final sans connaître la taille de la destination ; on lui préfère `snprintf` ou une copie bornée.

@@ ch=devsecops lv=1 src="Guide"
Que signifie « shift left » ?
@ok Déplacer les contrôles de sécurité vers le début du cycle de développement
@no Donner systématiquement la priorité aux développeurs plutôt qu’à l’exploitation
@no Supprimer les tests de fin de cycle
@no Faire tourner tout le pipeline sur des serveurs situés à gauche du réseau d’entreprise
@x
Une faille trouvée à la conception coûte bien moins cher qu’une faille trouvée sur des milliers d’objets déployés.

@@ ch=devsecops lv=1 src="Guide"
Une quality gate est…
@ok une condition de passage : si elle échoue, le pipeline s’arrête
@no un rapport envoyé à l’encadrant
@no une machine qui exécute les jobs
@no un simple fichier de sortie produit automatiquement par le pipeline
@x
Le runner exécute ; l’artefact est produit ; la quality gate **bloque**.

@@ ch=devsecops lv=1 src="Guide"
Quelle est la différence entre une image et un conteneur ?
@ok L’image est le modèle figé ; le conteneur est une image en cours d’exécution
@no Ce sont deux noms pour la même chose
@no Le conteneur serait le fichier, tandis que l’image serait le processus en cours
@no L’image contiendrait tout le noyau complet du système, tandis que le conteneur non
@x
Comme une recette (image) et le plat qui cuit (conteneur).

@@ ch=devsecops lv=2 src="Guide"
Pourquoi référencer l’image de compilation par `@sha256:…` plutôt que par `:24.04` ?
@ok Une étiquette peut pointer vers un contenu différent avec le temps ; l’empreinte garantit le même contenu
@no Parce que les étiquettes sont interdites dans GitLab
@no Pour que l’image soit chiffrée
@no Pour télécharger l’image plus vite
@x
C’est une condition des **builds reproductibles**.

@@ ch=devsecops lv=1 src="Guide"
Dans Kubernetes/k3s, quelle est la plus petite unité que l’on déploie ?
@ok Le pod
@no Le nœud
@no Le namespace
@no Le Deployment
@x
Un pod contient un ou plusieurs conteneurs ; dans le projet, un pod jetable par job CI.

@@ ch=devsecops lv=2 src="Guide"
Quel objet Kubernetes sert de pare-feu entre pods ?
@ok NetworkPolicy
@no RBAC
@no Secret
@no Ingress
@x
RBAC règle **qui a le droit de faire quoi** sur l’API ; NetworkPolicy règle **qui peut parler à qui** sur le réseau.

@@ ch=architecture lv=1 src="Guide"
Quelle zone est la seule autorisée à accéder à la clé de signature ?
@ok La zone de signature (HSM + service de signature)
@no La zone mémoire spécialement dédiée à la compilation du code
@no La forge Git
@no La zone d’audit
@x
Les runners de compilation n’y ont **jamais** accès : ils envoient seulement une empreinte à signer.

@@ ch=architecture lv=2 src="Guide"
Pourquoi la zone d’audit est-elle totalement isolée, sans Internet ?
@ok On y exécute des firmwares potentiellement malveillants ou vulnérables
@no Parce que l’émulateur QEMU ne prend absolument pas en charge le réseau du tout
@no Pour accélérer le fuzzing
@no Parce que tous les rapports d’audit produits sont strictement confidentiels
@x
Un firmware piégé ou un exploit testé ne doit pas pouvoir rebondir vers le reste de la plateforme ni vers l’extérieur.

@@ ch=architecture lv=1 src="Guide"
Le principe selon lequel chaque composant n’a que les droits strictement nécessaires s’appelle…
@ok le moindre privilège
@no la défense en profondeur
@no le shift left
@no la séparation des tâches
@x
Un composant piraté ne cause alors que des dégâts limités.

@@ ch=architecture lv=2 src="Guide"
Comment un job CI prouve-t-il son identité au coffre (Vault/OpenBao) ou au service de signature ?
@ok Avec un jeton JWT/OIDC émis et signé par la CI
@no Avec un mot de passe stocké dans le dépôt Git
@no Avec son adresse IP
@no Avec une clé SSH partagée entre tous les runners
@x
Le jeton est éphémère et dit précisément quel projet, quelle branche, quel tag : pas de secret statique à voler.

@@ ch=architecture lv=1 src="Guide"
Combien de VLAN propose l’architecture (admin, CI, confiance, audit) ?
@num 4

@@ ch=architecture lv=2 src="Guide"
Quel outil suit les CVE des SBOM déjà publiés, pour le suivi après mise sur le marché ?
@ok OWASP Dependency-Track
@no Gitleaks
@no Cppcheck
@no Le logiciel Proxmox Backup Server
@x
Une CVE peut apparaître des mois après la livraison : Dependency-Track réanalyse les SBOM en continu.

@@ ch=menaces lv=1 src="Guide"
Quelle est la première des quatre questions de Shostack ?
@ok Sur quoi travaille-t-on ?
@no Qu’est-ce qui peut mal tourner ?
@no Que fait-on contre ?
@no A-t-on bien travaillé ?
@x
On commence toujours par dessiner le système (DFD).

@@ ch=menaces lv=1 src="Guide"
Dans STRIDE, le « T » de *Tampering* menace…
@ok l’intégrité
@no la confidentialité
@no la disponibilité
@no l’authentification
@x
Exemple : firmware modifié dans la flash. Parade : signature + secure boot.

@@ ch=menaces lv=1 src="Guide"
Un paquet malformé qui fait planter l’objet relève de quelle catégorie STRIDE ?
@ok D — Denial of service
@no I — Information disclosure
@no R — Repudiation
@no S — Spoofing
@x
La disponibilité est touchée ; parades : validation des entrées, watchdog, fuzzing.

@@ ch=menaces lv=2 src="Guide"
Un faux serveur qui envoie une mise à jour à l’objet relève de…
@ok S — Spoofing (usurpation)
@no T — Tampering
@no E — Elevation of privilege
@no R — Repudiation
@x
L’attaquant se fait passer pour quelqu’un d’autre ; parades : TLS avec authentification du serveur et signature du firmware.

@@ ch=menaces lv=2 src="Guide"
Où les menaces se concentrent-elles dans un DFD ?
@ok Sur les flux qui traversent une frontière de confiance
@no Uniquement sur les différents stockages internes de la machine
@no Sur les entités externes
@no De façon parfaitement uniforme sur l’ensemble du diagramme
@x
La frontière sépare ce que l’on contrôle de ce qui peut être hostile.

@@ ch=menaces lv=1 src="Guide"
Le risque se calcule classiquement comme…
@ok probabilité × impact
@no impact − probabilité
@no nombre de CVE × CVSS
@no coût de la parade / impact
@x
On traite d’abord les risques élevés ; on peut réduire, transférer, éviter ou accepter (en documentant).

@@ ch=menaces lv=2 src="Guide"
Quel est l’intérêt principal de pytm par rapport à un outil de dessin ?
@ok Le modèle est du code Python versionné dans Git et peut être rejoué dans le pipeline
@no Il détecte totalement automatiquement l’ensemble des secrets présents dans le code source
@no Il compile le firmware
@no Il fonctionne sans Python
@x
Le modèle de menaces évolue avec le code, comme tout le reste (« threat model as code »).

@@ ch=menaces lv=2 src="Guide"
Pourquoi traduire chaque menace en exigence testable ?
@ok Pour que le pipeline ou l’audit vérifie automatiquement que la parade est bien en place
@no Pour remplir le rapport
@no Parce que STRIDE l’impose
@no Pour éviter d’écrire des tests unitaires
@x
Menace → exigence → test : sinon la modélisation reste un document que personne ne relit.

@@ ch=secureboot lv=1 src="Guide"
Quelle est la racine de confiance du démarrage sécurisé ?
@ok La ROM de démarrage, gravée à la fabrication et immuable
@no Le firmware applicatif
@no Le serveur central distant chargé de distribuer les mises à jour
@no Le bootloader MCUboot
@x
Tout le reste peut être réécrit ; la ROM non. Elle vérifie le bootloader, qui vérifie le firmware.

@@ ch=secureboot lv=1 src="Guide"
Un eFuse peut être remis à 0 si l’on s’est trompé.
@faux
@x
Écriture **unique** et irréversible : d’où l’intérêt de valider en émulation avant de toucher le matériel.

@@ ch=secureboot lv=2 src="Guide"
L’anti-rollback protège contre…
@ok l’installation d’une ancienne version correctement signée mais vulnérable
@no un firmware non signé
@no toute opération de lecture directe de la mémoire flash interne du composant
@no une brusque coupure de courant survenant pendant la mise à jour du firmware
@x
Une vieille version est bien signée : seule une vérification de **version** (compteur en eFuse, `--security-counter` dans MCUboot) la refuse.

@@ ch=secureboot lv=2 src="Guide"
La signature d’un firmware garantit sa confidentialité.
@faux
@x
La signature garantit l’**origine** et l’**intégrité** ; la confidentialité vient du **chiffrement de la flash**.

@@ ch=secureboot lv=2 src="Guide"
Dans une mise à jour A/B, que se passe-t-il si la nouvelle image ne confirme pas son bon fonctionnement ?
@ok Le bootloader revient automatiquement à l’image précédente
@no L’objet connecté reste définitivement bloqué jusqu’à une intervention manuelle
@no Le bootloader efface les deux images
@no La nouvelle image est conservée malgré tout
@x
C’est tout l’intérêt de garder l’ancien emplacement intact.

@@ ch=secureboot lv=1 src="Guide"
Quel bootloader open source vérifie les images signées sous Zephyr ?
@ok MCUboot
@no GRUB
@no U-Boot SPL uniquement
@no esptool
@x
Les images se signent avec `imgtool`.

@@ ch=pipeline lv=1 src="Guide"
Pourquoi placer la détection de secrets en tout premier dans le pipeline ?
@ok C’est le contrôle le plus rapide : un oubli est signalé en secondes, avant une longue compilation
@no Parce que gitleaks a besoin du binaire compilé
@no Parce que c’est obligatoire dans GitLab
@no Parce que les secrets ne peuvent être trouvés qu’après la signature
@x
Du moins cher au plus cher : secrets, SAST, dépendances, build, vérification, signature, audit.

@@ ch=pipeline lv=1 src="Guide"
Un secret commité puis supprimé au commit suivant n’est plus un problème.
@faux
@x
Il reste dans l’historique Git et dans tous les clones : il faut le **révoquer** et en générer un nouveau.

@@ ch=pipeline lv=1 src="Guide"
Que fait un outil SAST ?
@ok Il analyse le code source sans l’exécuter pour repérer des motifs dangereux
@no Il exécute le firmware cible en lui fournissant des entrées totalement aléatoires
@no Il liste les bibliothèques utilisées
@no Il signe les artefacts
@x
Fuzzing = dynamique ; SBOM/SCA = dépendances ; signature = étape 6.

@@ ch=pipeline lv=1 src="Guide"
Que contient un SBOM ?
@ok La liste des composants du logiciel avec leurs versions et licences
@no Le code source complet
@no La liste exhaustive et complète de toutes les vulnérabilités déjà corrigées
@no Les clés de signature
@x
Formats standards : SPDX et CycloneDX ; outils : syft, `west spdx`, `esp-idf-sbom`.

@@ ch=pipeline lv=2 src="Guide"
Qu’est-ce qu’un document VEX ?
@ok Une déclaration justifiée qu’une CVE présente dans une dépendance n’est pas exploitable dans le produit
@no Un format de SBOM concurrent de SPDX
@no Un rapport de fuzzing
@no Une signature post-quantique
@x
Il réduit le bruit de façon traçable plutôt que de masquer l’alerte.

@@ ch=pipeline lv=2 src="Guide"
Quelle option ajoute un canari de pile ?
@ok -fstack-protector-strong
@no -D_FORTIFY_SOURCE=3
@no -Wl,-z,relro,-z,now
@no -fPIE
@x
FORTIFY contrôle les tailles de copies ; RELRO met la GOT en lecture seule ; PIE rend l’ASLR efficace.

@@ ch=pipeline lv=2 src="Guide"
`-D_FORTIFY_SOURCE` n’a d’effet qu’avec une optimisation au moins égale à…
@ok -O1 (on utilise -O2)
@no -O0
@no -Os uniquement
@no -O3 uniquement
@x
Les vérifications reposent sur des informations calculées par l’optimiseur.

@@ ch=pipeline lv=2 src="Guide"
Pourquoi vérifier le binaire avec `checksec` plutôt que de faire confiance aux options de compilation ?
@ok Une option peut être écrasée ou ignorée : seul le binaire final prouve que la protection est présente
@no Parce que checksec ajoute les protections manquantes
@no Parce que les options de compilation ne sont pas versionnées
@no Parce que checksec signe le binaire
@x
On contrôle ce qui sort réellement de la chaîne.

@@ ch=pipeline lv=2 src="Guide"
Quelle variable d’environnement neutralise la date de compilation pour un build reproductible ?
@ok SOURCE_DATE_EPOCH
@no BUILD_TIMESTAMP
@no CI_COMMIT_TAG
@no TZ
@x
Avec `-ffile-prefix-map` (chemins), une image figée par digest et des archives triées.

@@ ch=pipeline lv=1 src="Guide"
À quoi sert un build reproductible ?
@ok Prouver que le binaire signé correspond exactement au code audité
@no Compiler plus vite
@no Réduire autant que possible la taille finale totale du firmware embarqué
@no Éviter d’écrire des tests
@x
Deux runners indépendants doivent obtenir le même binaire bit à bit (comparaison avec `sha256sum` ou diffoscope).

@@ ch=pipeline lv=2 src="Guide"
Dans l’architecture de signature, que reçoit le service de signature de la part du runner ?
@ok L’empreinte (hash) de l’artefact et un jeton JWT/OIDC prouvant qu’il vient d’un pipeline autorisé
@no La clé privée pour signer localement
@no Le code source complet
@no Un mot de passe administrateur
@x
La clé est générée dans le HSM, non exportable ; le runner ne la voit jamais.

@@ ch=pipeline lv=2 src="Guide"
Dans le `.gitlab-ci.yml`, quand le job `sign` s’exécute-t-il ?
@ok Uniquement sur un tag (`if: $CI_COMMIT_TAG`)
@no À chaque push effectué sur n’importe quelle branche du dépôt
@no Uniquement la nuit
@no Juste avant l’étape d’analyse statique du code
@x
On ne signe jamais une branche quelconque.

@@ ch=pipeline lv=3 src="Guide"
Quels algorithmes de signature sont post-quantiques à état, recommandés par la CNSA 2.0 pour le firmware ?
@ok LMS et XMSS
@no ECDSA et Ed25519
@no RSA-3072
@no AES et SHA-256
@x
NIST SP 800-208. ML-DSA (FIPS 204) est post-quantique sans état, encore lourd pour un MCU.

@@ ch=pipeline lv=2 src="Guide"
Une attestation de provenance in-toto / SLSA indique…
@ok quel commit, quel pipeline, quelle image de build et quelles dépendances ont produit l’artefact
@no la liste des CVE corrigées
@no le résultat du fuzzing
@no la clé privée utilisée
@x
Une politique peut refuser tout firmware construit hors de nos runners.

@@ ch=pipeline lv=2 src="Guide"
Pourquoi ne pas rendre bloquants tous les outils dès le premier jour ?
@ok Les faux positifs non triés font perdre confiance et poussent l’équipe à désactiver les contrôles
@no Parce que GitLab limite le nombre de quality gates
@no Parce que les outils ne produisent pas de code de sortie
@no Parce que la sécurité ralentit toujours le projet
@x
Tri initial, suppressions versionnées et justifiées, VEX, puis seuils bloquants.

@@ ch=audit lv=1 src="Guide"
Combien d’étapes compte la méthode OWASP FSTM ?
@num 9

@@ ch=audit lv=1 src="Guide"
Quel outil est présenté comme le candidat idéal pour l’audit automatisé de firmware ?
@ok EMBA
@no Ghidra
@no Proxmox
@no Gitleaks
@x
EMBA enchaîne extraction, recherche de CVE, mots de passe, binaires faibles, SBOM et émulation.

@@ ch=audit lv=2 src="Guide"
Pourquoi Zephyr `native_sim` est-il le levier le plus rentable du projet ?
@ok Le firmware devient un programme Linux, ce qui permet sanitizers (ASan, UBSan) et fuzzing natif
@no Il remplace le secure boot
@no Il signe automatiquement les images
@no Il émule le Wi-Fi de l’ESP32
@x
Pas besoin de carte, exécution très rapide, erreurs mémoire détectées précisément.

@@ ch=audit lv=1 src="Guide"
Une zone de très forte entropie dans un firmware suggère…
@ok des données compressées ou chiffrées
@no du code mort
@no une simple table de chaînes de caractères en clair
@no une zone vide
@x
`binwalk -E` trace la courbe d’entropie.

@@ ch=audit lv=2 src="Guide"
Quelle stratégie de fuzzing en CI est recommandée ?
@ok Une courte session à chaque pipeline et une longue campagne la nuit, avec corpus conservé
@no Une seule campagne de 24 h avant la livraison
@no Uniquement du fuzzing manuel
@no Fuzzer seulement si le SAST ne trouve rien
@x
Le fuzzing ne termine jamais ; le corpus garde la mémoire des entrées intéressantes et des crashs corrigés.

@@ ch=audit lv=2 src="Guide"
Dans un harnais libFuzzer, quelle fonction faut-il écrire ?
@ok LLVMFuzzerTestOneInput(const uint8_t *data, size_t size)
@no main(int argc, char **argv)
@no afl_fuzz_loop()
@no fuzz_init()
@x
Elle est appelée des millions de fois avec des données différentes et transmet les octets à la fonction testée.

@@ ch=audit lv=2 src="Guide"
Parmi ces tests de la chaîne de confiance, lequel doit aboutir à un démarrage réussi ?
@ok Le firmware courant, signé avec la bonne clé et de version supérieure ou égale
@no Un firmware correctement signé puis ensuite modifié ne serait-ce que d’un seul octet
@no Un firmware signé avec une autre clé
@no Une ancienne version du firmware qui était pourtant correctement signée à l’époque
@x
Tous les autres doivent être refusés (signature invalide, clé inconnue, anti-rollback).

@@ ch=audit lv=1 src="Guide"
Que signifie HIL ?
@ok Hardware-in-the-Loop : tests automatisés sur vraies cartes
@no Un système d’exploitation durci du nom de High Integrity Linux
@no Host Isolation Layer
@no Hash Integrity List
@x
Il couvre ce que l’émulation ne voit pas : radio, eFuses, timings.

@@ ch=scenarios lv=1 src="Guide"
Dans le scénario ESP32, quel outil doit détecter l’identifiant Wi-Fi codé en dur ?
@ok Gitleaks
@no Dependency-Track
@no MCUboot
@no Renode
@x
Le `sprintf` non borné est détecté par Semgrep/cppcheck, et le crash du parseur par le fuzzing.

@@ ch=scenarios lv=2 src="Guide"
Quelle faille est injectée dans le scénario Zephyr ?
@ok Un débordement d’entier dans le calcul de longueur
@no Un mot de passe administrateur root laissé par défaut
@no Un service telnet actif
@no Une clé Wi-Fi en clair
@x
Détection : libFuzzer + ASan sous native_sim, clang-tidy.

@@ ch=scenarios lv=2 src="Guide"
Avec des `uint16_t`, que vaut `total = 65000 + 1000` ?
@num 464
@x
66 000 − 65 536 = 464 : le test `total <= sizeof(tampon)` passe alors que `len1` est énorme.

@@ ch=scenarios lv=1 src="Guide"
Quel scénario est conseillé en premier, car le plus simple à émuler entièrement ?
@ok Zephyr (RTOS / bare-metal)
@no ESP32
@no Raspberry Pi
@no Les trois approches menées en parallèle
@x
Livrer un scénario de bout en bout avant d’élargir.

@@ ch=scenarios lv=2 src="Guide"
Sans HSM disponible, quelle est la parade prévue ?
@ok SoftHSM2, qui offre la même interface PKCS#11, en documentant l’écart
@no Stocker la clé dans une variable CI
@no Ne pas signer les firmwares
@no Stocker directement la clé privée dans le dépôt Git versionné, chiffrée
@x
Le TPM 2.0 du serveur peut aussi servir ; la bascule vers un vrai HSM ne change pas le code.

@@ ch=scenarios lv=2 src="Guide"
Un assistant IA intégré à la plateforme peut valider seul une quality gate.
@faux
@x
Garde-fous : ses propositions passent par une merge request relue, il n’a aucun accès aux clés ni au service de signature.
