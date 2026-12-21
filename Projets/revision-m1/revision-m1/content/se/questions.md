@@ ch=intro lv=1
Qu’est-ce qui caractérise un système embarqué ?
@ok Un système informatique dédié à une tâche précise, intégré dans un appareil, aux ressources limitées
@no Un ordinateur généraliste installé dans une voiture
@no Un système obligatoirement connecté à Internet
@no Un système qui fonctionne toujours sous Linux
@x
Dédié, contraint (mémoire, énergie, coût) et souvent temps réel.

@@ ch=intro lv=1
Quelle est la différence entre un système embarqué et un objet IoT selon le cours ?
@ok L’IoT utilise toujours une pile TCP/IP
@no L’IoT n’a pas de processeur
@no L’embarqué est toujours plus puissant
@no Il n’y a aucune différence, même pas réseau
@x
« Embarqué vs IoT : c’est la même chose, mais l’IoT utilise toujours une pile TCP/IP. »

@@ ch=intro lv=1
En bare metal, comment le firmware pilote-t-il un périphérique ?
@ok En lisant et écrivant à des adresses de registres mappés en mémoire
@no Uniquement par des appels système explicites adressés au noyau du système
@no Uniquement par des pilotes logiciels chargés dynamiquement au besoin
@no Par des fichiers dans /dev
@x
Écrire à l’adresse = envoyer un ordre ou une donnée ; lire = récupérer un état ou une donnée. Pas de pilote, pas d’OS.

@@ ch=intro lv=1
Comment appelle-t-on la structure d’un programme bare metal où une seule boucle infinie fait tout le travail, sauf les interruptions ?
@ans super loop | superloop | super boucle | boucle infinie
@x
La « Super Loop ».

@@ ch=intro lv=2
Quel composant matériel est indispensable pour faire tourner Linux, et généralement absent des microcontrôleurs ?
@ans MMU | la MMU | memory management unit
@x
La MMU gère la mémoire virtuelle et la protection ; les MCU n’en ont pas (parfois une simple MPU).

@@ ch=intro lv=1
Un système temps réel est avant tout un système…
@ok prévisible : il garantit ses échéances
@no très rapide
@no multicœur
@no en permanence connecté au réseau internet
@x
Temps réel ne veut pas dire rapide : le résultat doit être produit à temps.

@@ ch=intro lv=2
Rater une échéance rend le résultat inutile et dégrade la qualité, sans catastrophe (une image perdue dans une vidéo). Quel type de temps réel ?
@ok Ferme (firm)
@no Dur (hard)
@no Mou (soft)
@no Ce n’est pas du temps réel
@x
Dur = inacceptable (avionique) ; mou = léger retard toléré (transactions en ligne).

@@ ch=intro lv=1
L’avionique et les dispositifs médicaux critiques relèvent du temps réel dur.
@vrai
@x
Une échéance ratée peut être catastrophique.

@@ ch=intro lv=2
Quelle architecture utilise deux bus séparés pour les instructions et les données ?
@ok Harvard
@no Von Neumann
@no CISC
@no Little-endian
@x
On peut lire l’instruction et l’opérande en même temps : idéal pour les DSP (multiply-accumulate).

@@ ch=intro lv=2
Pourquoi l’architecture von Neumann pose-t-elle un problème de sécurité selon le cours ?
@ok Le programme partage la mémoire des données : il peut être modifié (écrasé) après déploiement
@no Elle n’a pas de pile
@no Elle ne gère pas les interruptions
@no Elle chiffre mal les données
@x
Le code est accessible comme une donnée : un débordement peut le réécrire.

@@ ch=intro lv=2
Pour quelle instruction typique des DSP l’architecture Harvard est-elle intéressante ?
@ans multiply-accumulate | multiply accumulate | mac | multiplication-accumulation
@x
Elle récupère simultanément une constante du programme et une valeur (calcul précédent ou ADC).

@@ ch=intro lv=1
Laquelle de ces architectures est de type RISC ?
@ok ARM
@ok RISC-V
@no x86
@no x86-64
@x
x86 est CISC : instructions complexes, plusieurs cycles, code dense.

@@ ch=intro lv=2
Dans un processeur RISC, il faut en général plus d’instructions que sur un CISC pour la même opération, mais chacune est plus simple et plus rapide.
@vrai
@x
Le compilateur rend la programmation directe en assembleur rarement nécessaire.

@@ ch=intro lv=2
Quel est l’intérêt du pipeline ?
@ok Faire travailler chaque étage sur une instruction différente pour qu’une instruction se termine à chaque cycle
@no Exécuter une instruction en un seul étage
@no Supprimer les accès mémoire
@no Augmenter la taille des registres
@x
Fetch, decode, execute… en parallèle sur des instructions successives.

@@ ch=intro lv=2
L’entier 32 bits `0x12345678` est rangé à partir de l’adresse A en **little-endian**. Quel octet trouve-t-on à l’adresse A ?
@ans 0x78 | 78
@x
L’octet de poids faible est à l’adresse la plus basse : `78 56 34 12`.

@@ ch=intro lv=1
Quel ordre est appelé « ordre réseau » ?
@ok Big-endian
@no Little-endian
@no Middle-endian
@no Aucun
@x
D’où les conversions `htonl`/`ntohl`.

@@ ch=intro lv=2 src="TD1"
Les processeurs ARM et RISC-V disposent-ils des mêmes instructions sur toute leur gamme ?
@ok Non : une base commune et des extensions optionnelles (M, A, F, D, C… ou FPU, DSP, Thumb)
@no Oui, toutes les puces ont exactement le même jeu d’instructions
@no Non, chaque puce a un jeu totalement incompatible
@no Oui, mais seulement en 64 bits
@x
Un MCU `RV32IMC` n’a pas de flottants ; un Cortex-M n’a pas de MMU ni forcément de FPU.

@@ ch=intro lv=2 src="TD1"
Que signifie l’extension **C** de RISC-V ?
@ok Instructions compressées sur 16 bits
@no Le calcul cryptographique matériel accéléré
@no Cache
@no Coprocesseur
@x
M = multiplication/division, A = atomiques, F/D = flottants simple/double, V = vectoriel.

@@ ch=intro lv=3 src="TD1"
Comment gère-t-on l’hétérogénéité des jeux d’instructions dans une même famille de processeurs ?
@model
- on indique la cible au **compilateur** (`-march=rv32imac`, `-mcpu=cortex-m4 -mthumb -mfpu=…`), qui n’émet que les instructions disponibles ;
- des **bibliothèques** émulent ce qui manque (division, flottants logiciels) ;
- une instruction absente déclenche une exception **instruction indéfinie** dont le handler peut l’émuler ;
- le logiciel peut détecter les extensions (registre `misa` en RISC-V, registres d’identification en ARM).

@@ ch=intro lv=2
Quel profil ARM vise les microcontrôleurs ?
@ok Cortex-M
@no Cortex-A (applicatif)
@no Cortex-R
@no Cortex-X
@x
A = application (MMU, Linux), R = temps réel, M = microcontrôleur (Thumb).

@@ ch=intro lv=1
Pourquoi les composants d’un système embarqué sont-ils dimensionnés « au plus juste » ?
@ok Le coût unitaire compte énormément sur de grandes séries
@no Parce que les composants puissants n’existent tout simplement pas
@no Pour faciliter les mises à jour
@no Parce que la loi l’impose
@x
Un million d’unités vendues : 1 € de moins par unité = gros impact.

@@ ch=electronique lv=1
Quand une porte XOR renvoie-t-elle 1 ?
@ok Quand ses deux entrées sont différentes
@no Seulement quand ses deux entrées valent toutes les deux 1
@no Quand au moins une des deux entrées vaut 1
@no Quand ses deux entrées valent 0
@x
$a \oplus b = 1 \iff a \neq b$.

@@ ch=electronique lv=1
Comment se comporte un transistor dans un circuit logique ?
@ok Comme un interrupteur commandé par la tension de grille
@no Comme une mémoire permanente et totalement non volatile du circuit
@no Exactement comme une résistance fixe de valeur constante
@no Comme une pile
@x
Le courant passe de la source au drain seulement si la grille est sous tension.

@@ ch=electronique lv=2
Quelles portes sont les plus simples à construire avec des transistors selon le cours ?
@ok Les portes négatives : NAND et NOR
@no Les portes logiques de base ET et OU
@no Le XOR
@no Aucune différence
@x
Une porte positive s’obtient en ajoutant un inverseur ; NAND et NOR sont universelles.

@@ ch=electronique lv=1
Énoncez la loi d’Ohm.
@ans U = R * I | U = R I | U = RI | U = R x I | U=R*I | U=RI
@x
Tension = résistance × intensité.

@@ ch=electronique lv=2
Une LED alimentée en 3,3 V présente une chute de tension de 2 V. Quelle résistance (en ohms) faut-il pour un courant de 10 mA ?
@num 130
@tol 1
@x
$R = (3{,}3 - 2) / 0{,}01 = 130\ \Omega$.

@@ ch=electronique lv=1
Que se passe-t-il lors d’un court-circuit ?
@ok La résistance est quasi nulle, l’intensité devient énorme et les composants brûlent
@no La résistance devient infinie
@no Le courant s’arrête
@no La tension double
@x
« Ils libèrent la fumée magique qui les faisait fonctionner. »

@@ ch=electronique lv=2
En logique TTL, une tension de 1,5 V sur une entrée est interprétée comme…
@ok indéfinie (zone interdite)
@no un 1 logique
@no un 0 logique
@no une erreur de parité détectée
@x
0 si < 0,8 V, 1 si > 2 V, entre les deux : indéfini.

@@ ch=electronique lv=1
En TTL, à partir de quelle tension (en volts) une entrée est-elle lue comme un 1 ?
@num 2
@x
De 2 V à 5 V.

@@ ch=electronique lv=1
Qu’est-ce qu’une entrée « flottante » ?
@ok Une entrée reliée à rien dont la valeur est imprévisible
@no Une entrée analogique codée en virgule flottante sur 32 bits
@no Une entrée analogique
@no Une entrée maintenue en permanence au niveau logique haut 1
@x
Elle capte le bruit ; on la fixe avec une résistance de pull-up ou de pull-down.

@@ ch=electronique lv=1
Un bouton relie une broche à la masse ; la broche a une résistance de pull-up. Que lit-on au repos et pendant l’appui ?
@ok 1 au repos, 0 pendant l’appui
@no 0 au repos, puis 1 pendant l’appui
@no Toujours 1
@no Une valeur flottante
@x
La pull-up tire vers $V_H$ ; l’appui relie la broche à la masse. On détecte le front descendant.

@@ ch=electronique lv=2
Quels sont les deux rôles d’une résistance de pull-up ou de pull-down ?
@ok Fixer une tension interprétable (supprimer la valeur flottante)
@ok Éviter un court-circuit quand l’interrupteur ferme le circuit
@no Amplifier le signal
@no Mémoriser l’état du bouton
@x
Elle force un niveau logique et limite le courant.

@@ ch=electronique lv=2
Pourquoi faut-il un anti-rebond sur un bouton poussoir ?
@ok Une seule pression produit plusieurs fronts en quelques millisecondes
@no Le bouton consomme beaucoup trop d’énergie électrique lorsqu’il est au repos
@no Le bouton est trop lent
@no Pour éviter le court-circuit
@x
On ignore les fronts pendant 20 à 50 ms (logiciel) ou on filtre avec un condensateur.

@@ ch=electronique lv=2
Le 6502 est un processeur 8 bits. Sur combien de bits est son bus d’adresse ?
@num 16
@x
16 bits d’adresse ($A_0$–$A_{15}$), soit 64 Ko adressables ; 8 bits de données.

@@ ch=electronique lv=2
Quelle instruction 6502 correspond à l’octet `EA` ?
@ans NOP
@x
No OPeration : le processeur incrémente seulement son compteur ordinal.

@@ ch=electronique lv=2
Sur le montage 6502 du cours, comment sépare-t-on mémoire et périphériques ?
@ok Le bit d’adresse $A_{15}$ : `$0000–$7FFF` mémoire, `$8000–$FFFF` périphériques
@no Par des instructions machine spéciales d’entrée/sortie entièrement dédiées
@no Par le bit de parité
@no Par un bus physique entièrement séparé pour chaque périphérique connecté
@x
Le premier bit de l’adresse sélectionne le circuit : c’est le principe des E/S mappées en mémoire.

@@ ch=electronique lv=2
Qu’est-ce que la « page zéro » du 6502 ?
@ok Les adresses `$00xx`, accessibles avec un seul octet d’adresse
@no La zone de la pile
@no La ROM de démarrage
@no Les registres de travail internes du processeur central principal
@x
Accès plus court et plus rapide. La pile est en page 1 (`$01xx`).

@@ ch=electronique lv=2
Le 6502 lit les deux octets `2E 06` comme adresse. Quelle adresse est désignée ?
@ans $062E | 062E | 0x062E | 0x62e | 62e
@x
Little-endian : octet de poids faible d’abord.

@@ ch=electronique lv=1
Quelle transmission envoie tous les bits d’un octet en même temps sur 8 fils ?
@ok Parallèle
@no Série
@no Asynchrone
@no Différentielle
@x
La série envoie les bits les uns après les autres sur un seul fil.

@@ ch=electronique lv=2
Sur une liaison série asynchrone au repos, à quel niveau est la ligne ?
@ok Haut
@no Bas
@no Flottant
@no Alternativement haut et bas
@x
Le bit de start (0) fait passer la ligne au niveau bas et déclenche la réception.

@@ ch=electronique lv=2
Combien de bits transitent sur la ligne pour un octet envoyé en 8N1 ?
@num 10
@x
1 bit de start + 8 bits de données + 1 bit de stop.

@@ ch=electronique lv=2
Pourquoi le récepteur UART attend-il une demi-période après le front du bit de start ?
@ok Pour échantillonner chaque bit en son milieu
@no Pour laisser le temps à l’émetteur de calculer la parité
@no Pour synchroniser les horloges par un message
@no Pour éviter le court-circuit
@x
Ensuite il lit un bit à chaque période, au milieu, là où le signal est stable.

@@ ch=peripheriques lv=1
Que fait un circuit DMA ?
@ok Il déplace des données en mémoire sans passer par le processeur
@no Il chiffre les données
@no Il convertit en continu les signaux analogiques en valeurs numériques
@no Il réinitialise entièrement le processeur central et tout le système
@x
Le CPU peut calculer pendant le transfert.

@@ ch=peripheriques lv=2
Dans quel mode le DMA prend-il le contrôle complet du bus au détriment du CPU ?
@ok Burst
@no Cycle-stealing
@no Transparent
@no Polling
@x
Cycle-stealing : négociation ; transparent : seulement quand le CPU n’utilise pas le bus.

@@ ch=peripheriques lv=2
Le mode DMA qui n’utilise le bus que lorsque le CPU ne s’en sert pas s’appelle…
@ans transparent | mode transparent
@x
Aucun ralentissement du CPU, mais transfert plus lent.

@@ ch=peripheriques lv=1
Combien de niveaux distingue un ADC 10 bits ?
@num 1024
@x
$2^{10} = 1024$.

@@ ch=peripheriques lv=2
Quelle est la résolution typique des ADC de microcontrôleur selon le cours ?
@ok 10 à 12 bits
@no environ 1 à 2 bits seulement
@no 32 bits
@no 64 bits
@x
Avec un échantillonnage lent et un jitter important.

@@ ch=peripheriques lv=1
Que signifie la configuration UART « 57600 N 8 1 » ?
@ok 57 600 bauds, pas de parité, 8 bits de données, 1 bit de stop
@no 57 600 octets, nord, 8 fils, 1 maître
@no 57 600 Hz en mode normal, avec 8 esclaves et un unique maître sur le bus
@no 57 600 bits, pas de start, 8 bits, 1 parité
@x
Sans contrôle de flux matériel.

@@ ch=peripheriques lv=1
Combien de fils faut-il pour relier deux appareils en UART (sans contrôle de flux) ?
@num 3
@x
Masse commune, TX de l’un vers RX de l’autre, et inversement.

@@ ch=peripheriques lv=1
Comment relie-t-on les broches TX et RX de deux appareils UART ?
@ok TX de l’un sur RX de l’autre, et réciproquement (croisé)
@no TX sur TX et RX sur RX
@no Les deux broches TX reliées ensemble sur la masse commune
@no Par une simple résistance de tirage (pull-up), uniquement
@x
Ce que l’un émet, l’autre le reçoit.

@@ ch=peripheriques lv=2
Quel bus a été inventé par Bosch pour l’automobile ?
@ans CAN | bus CAN | controller area network
@x
Différentiel, robuste aux parasites, aussi utilisé en usine.

@@ ch=peripheriques lv=2
Que permet l’USB OTG ?
@ok Jouer le rôle d’hôte ou de périphérique
@no Doubler le débit
@no Alimenter en 220 V
@no Chiffrer entièrement la liaison série de bout en bout
@x
OTG = On The Go.

@@ ch=peripheriques lv=1
Pour un capteur sur batterie qui envoie quelques octets de temps en temps, quelle technologie sans fil privilégier ?
@ok Bluetooth Low Energy
@no WiFi
@no Ethernet filaire classique
@no USB
@x
Le WiFi offre un débit élevé mais consomme beaucoup.

@@ ch=peripheriques lv=1
Quels sont les deux fils du bus I2C ?
@ok SCL (horloge) et SDA (données)
@no MOSI et MISO
@no TX et RX
@no Les deux lignes nommées CAN-H et CAN-L
@x
I2C est synchrone, maître/esclaves, half-duplex.

@@ ch=peripheriques lv=2
Dans l’octet d’adresse I2C, que vaut le dernier bit pour une **lecture** ?
@num 1
@x
0 = écriture, 1 = lecture.

@@ ch=peripheriques lv=2
Que se passe-t-il si l’esclave I2C n’acquitte pas (NACK) ?
@ok La communication peut être arrêtée ou réinitialisée
@no Le maître renvoie indéfiniment
@no L’esclave prend entièrement le contrôle du bus partagé
@no Rien du tout, car le protocole I2C n’a pas d’acquittement
@x
Après l’adresse et chaque octet de donnée, l’esclave envoie un bit d’acquittement.

@@ ch=peripheriques lv=1
Quels fils comporte le bus SPI ?
@ok SCLK
@ok MOSI
@ok MISO
@ok SS (un par esclave)
@no SDA
@x
SCLK horloge, MOSI maître → esclave, MISO esclave → maître, SS sélection.

@@ ch=peripheriques lv=2
Comment le maître SPI choisit-il l’esclave avec lequel il communique ?
@ok Par un fil Slave Select dédié à chaque esclave
@no Par une adresse codée sur 7 bits, exactement comme en I2C
@no Par la fréquence d’horloge
@no Par un champ dans la trame
@x
C’est I2C qui utilise des adresses.

@@ ch=peripheriques lv=2
SPI est full duplex, alors que I2C est half-duplex.
@vrai
@x
SPI a deux fils de données (MOSI, MISO) ; I2C partage SDA.

@@ ch=peripheriques lv=2
Quel bus choisir pour un écran rapide à plusieurs dizaines de Mbit/s ?
@ok SPI
@no I2C
@no UART à 9600 bauds
@no CAN
@x
SPI atteint quelques dizaines de Mbit/s ; I2C est plus lent mais n’utilise que 2 fils.

@@ ch=peripheriques lv=1
Que règle-t-on en modifiant le rapport cyclique d’un signal PWM ?
@ok La tension moyenne (vitesse d’un moteur, luminosité d’une LED)
@no La fréquence exacte de l’horloge interne du processeur central principal
@no L’adresse I2C codée sur 7 bits du périphérique esclave concerné et visé
@no La tension maximale
@x
Tension moyenne $= \alpha \times V_{cc}$.

@@ ch=peripheriques lv=2
Un PWM en 3,3 V a un rapport cyclique de 25 %. Quelle est la tension moyenne (en volts) ?
@num 0.825 | 0,825
@tol 0.01
@x
$0{,}25 \times 3{,}3 = 0{,}825$ V.

@@ ch=peripheriques lv=2
Qu’est-ce que le bit-banging ?
@ok Émuler un protocole ou un bus en pilotant les GPIO par logiciel
@no Un mode de veille
@no Une attaque directe visant la mémoire interne du système embarqué
@no Un type d’ADC
@x
Utile pour un bus exotique ou en l’absence de contrôleur matériel.

@@ ch=peripheriques lv=1
Comment la RTC conserve-t-elle l’heure système éteint ?
@ok Grâce à une pile séparée
@no En interrogeant un serveur NTP en permanence
@no Elle ne conserve pas du tout sa valeur
@no Grâce au watchdog
@x
Un objet connecté peut la recaler par NTP.

@@ ch=peripheriques lv=1
À quoi est relié un watchdog ?
@ok Au reset du processeur
@no À une interruption ordinaire
@no Au bus I2C
@no À l’ADC
@x
S’il atteint zéro, le processeur est réinitialisé.

@@ ch=peripheriques lv=2
Que doit faire le logiciel pour éviter qu’un watchdog ne se déclenche ?
@ok Le réarmer (« kick ») régulièrement avant qu’il atteigne zéro
@no Le désactiver au démarrage
@no Lui envoyer une interruption
@no Augmenter régulièrement la fréquence de l’horloge du processeur
@x
S’il n’est plus réarmé, c’est que le système est bloqué : boucle infinie ou interblocage.

@@ ch=peripheriques lv=2
Pourquoi le watchdog est-il essentiel en embarqué ?
@ok Personne n’est là pour redémarrer un système bloqué
@no Il accélère nettement la fréquence du processeur central
@no Il remplace entièrement l’horloge temps réel interne du système
@no Il chiffre le firmware
@x
Il réinitialise automatiquement le système en cas de blocage.

@@ ch=peripheriques lv=1
En prenant le bit 0 d’un compteur incrémenté par une horloge, on divise la fréquence par…
@num 2
@x
Le bit 1 divise par 4, le bit 2 par 8…

@@ ch=peripheriques lv=2
Pourquoi compter le temps avec une boucle logicielle est-il une mauvaise idée ?
@ok Le processeur ne fait rien d’autre pendant ce temps
@no C’est tout bonnement impossible à calculer à l’avance
@no Cela abîme le processeur
@no La boucle d’attente est bien trop rapide pour être mesurée
@x
On utilise un timer matériel qui interrompt le processeur au bon moment.

@@ ch=peripheriques lv=2
Horloge à 80 MHz, diviseur 80, alarme à 500 000. Quelle est la période d’interruption du timer (en ms) ?
@num 500
@x
80 MHz / 80 = 1 MHz, soit 1 µs par pas ; 500 000 µs = 500 ms.

@@ ch=peripheriques lv=2
Quel est l’intérêt d’un coprocesseur cryptographique comme l’ATECC608 ?
@ok Accélérer les opérations asymétriques coûteuses et stocker des clés non extractibles
@no Remplacer la mémoire Flash
@no Compresser les données
@no Augmenter le débit WiFi
@x
Il propose notamment de la cryptographie sur courbes elliptiques.

@@ ch=peripheriques lv=2
Avec quelle précision un récepteur GNSS fournit-il l’heure selon le cours ?
@ok Environ 50 ns
@no Environ 1 s
@no Environ 1 ms
@no Environ 1 minute
@x
GPS, Glonass, Beidou, Galileo donnent la position et l’heure à 50 ns près.

@@ ch=peripheriques lv=2
Quel périphérique est obligatoire pour utiliser de la DRAM ?
@ok Un contrôleur mémoire qui la rafraîchit régulièrement
@no Un simple circuit de chien de garde (watchdog) matériel
@no Un ADC
@no Un DMA
@x
La DRAM perd ses données si elle n’est pas rafraîchie.

@@ ch=programmation lv=1
Dans une super loop, comment une fonction de travail obtient-elle le CPU plus souvent que les autres ?
@ok On l’appelle plusieurs fois dans la boucle
@no On lui attribue une priorité élevée dans l’OS
@no On l’exécute entièrement dans une routine d’interruption
@no C’est impossible
@x
Ordonnancement en tourniquet : l’ordre et le nombre d’appels font la « priorité ».

@@ ch=programmation lv=2
Une fonction de la super loop contient `while (entree == 0);`. Quelles conséquences ?
@ok Les autres fonctions ne s’exécutent plus tant que l’entrée ne change pas
@ok Un interblocage si le changement dépend d’une autre fonction
@ok Une attente active qui gaspille l’énergie
@no Aucune, la boucle est optimisée par le compilateur
@x
Une fonction de travail ne doit jamais bloquer.

@@ ch=programmation lv=1
Comment appelle-t-on le fait de boucler en testant une condition sans rendre le processeur ?
@ans attente active | busy waiting | busy-waiting | attente-active
@x
Le CPU ne peut pas se mettre en veille.

@@ ch=programmation lv=2
Un capteur PIR produit un pic de 200 ms. Quelle fréquence de lecture minimale (en Hz) faut-il pour ne pas le rater ?
@num 10
@x
Intervalle $< d/2 = 100$ ms, soit $f > 2/d = 10$ Hz.

@@ ch=programmation lv=2
Un signal contient des fréquences jusqu’à 4 kHz. À quelle fréquence minimale (en kHz) faut-il l’échantillonner (Nyquist-Shannon) ?
@num 8
@x
Plus de deux fois la fréquence maximale.

@@ ch=programmation lv=2
Quels sont les trois éléments d’un automate à états finis ?
@ok Des états
@ok Des transitions
@ok Des actions
@no Des priorités de tâches
@x
Les états mémorisent les événements déjà reçus ; les transitions se font sur événement ou délai ; les actions agissent sur les sorties.

@@ ch=programmation lv=2
À quoi servent les états d’un automate ?
@ok À mémoriser les événements déjà reçus quand une action dépend d’une combinaison d’événements
@no À stocker les registres du processeur
@no À mesurer le temps
@no À remplacer les interruptions
@x
Exemple : n’ouvrir que si le badge a été lu ET le bouton pressé.

@@ ch=programmation lv=2
Comment un automate réalise-t-il une transition sur délai sans attente active ?
@ok En comparant un instant mémorisé à l’instant courant à chaque passage
@no En plaçant un simple `delay()` bloquant à l’intérieur de la transition d’état
@no En désactivant les interruptions
@no En redémarrant le processeur
@x
La différence indique le temps écoulé.

@@ ch=programmation lv=1
Un sélecteur rotatif garde sa position ; un bouton poussoir ne garde son état que pendant la pression.
@vrai
@x
La position du sélecteur fait partie de l’état ; le poussoir doit être surveillé (polling ou interruption).

@@ ch=programmation lv=2
Qu’est-ce qu’une co-routine ?
@ok Une fonction qui peut se suspendre (yield) en gardant son état et reprendre (resume) plus tard
@no Une interruption matérielle
@no Une tâche préemptive à priorité fixe
@no Une fonction récursive
@x
C’est du multitâche coopératif.

@@ ch=programmation lv=2
Sur NodeMCU, pourquoi `tmr.delay()` dans une boucle provoque-t-il des plantages ?
@ok C’est une attente active : l’OS ne reçoit pas de temps et le watchdog redémarre le système
@no La fonction n’existe pas
@no Elle consomme trop de mémoire
@no Elle désactive le WiFi définitivement
@x
Avec une co-routine et `tmr.alarm`, l’OS récupère la main entre deux étapes.

@@ ch=programmation lv=1
Qu’est-ce qu’une ISR ?
@ok La fonction exécutée lors d’une interruption (Interrupt Service Routine)
@no Un simple registre d’état interne lu par le processeur à chaque cycle machine
@no Un bus série
@no Un type de mémoire
@x
Son adresse est rangée dans le vecteur d’interruptions.

@@ ch=programmation lv=2
Qu’est-ce que le vecteur d’interruptions ?
@ok Une table, à un emplacement fixe, associant à chaque numéro d’interruption l’adresse de son ISR
@no La liste des tâches prêtes
@no Le registre qui masque les interruptions
@no La pile de l’ISR
@x
Lors d’une interruption, le processeur y trouve l’adresse à appeler.

@@ ch=programmation lv=2
Que fait le processeur avant d’exécuter une ISR ?
@ok Il sauvegarde les registres de la fonction interrompue (sur la pile)
@no Il efface intégralement l’ensemble de la mémoire de données vive du système
@no Il redémarre
@no Il attend patiemment la toute fin de la fonction courante en cours d’exécution
@x
Il les restaure à la fin pour reprendre exactement là où il était.

@@ ch=programmation lv=2
Quel est l’inconvénient d’interdire les interruptions imbriquées ?
@ok Une interruption prioritaire doit attendre la fin de l’ISR en cours (latence)
@no Les ISR deviennent impossibles
@no Le processeur central ne peut tout simplement plus jamais être réinitialisé du tout
@no Toutes les interruptions sont perdues
@x
Autoriser l’imbrication réduit la latence, mais complique l’état du système.

@@ ch=programmation lv=2
Plusieurs entrées partagent la même interruption. Qu’est-ce qui définit une forme de priorité entre elles ?
@ok L’ordre dans lequel l’ISR teste les entrées pour trouver celle qui a changé
@no Le numéro de broche le plus petit, imposé d’office par le matériel du circuit
@no L’ordre de câblage
@no Aucune priorité d’interruption distincte n’est réellement configurable du tout ici
@x
La première entrée testée est servie en premier.

@@ ch=programmation lv=1
Que doit faire, idéalement, une ISR ?
@ok Le minimum (positionner un drapeau, envoyer un événement) et rendre la main
@no Absolument tout le traitement complet lié à l’événement, même lorsqu’il est long
@no Attendre la fin des autres tâches
@no Afficher directement un long message de débogage complet sur le port série matériel
@x
On garde une faible latence pour les autres interruptions.

@@ ch=programmation lv=2
Pourquoi déclarer `volatile` une variable modifiée dans une ISR et lue dans la boucle principale ?
@ok Pour que le compilateur relise vraiment la mémoire à chaque accès au lieu de garder une copie en registre
@no Pour la placer en Flash
@no Pour la protéger contre les écritures
@no Pour la rendre plus rapide
@x
Sans `volatile`, la boucle pourrait ne jamais voir le changement.

@@ ch=programmation lv=2
Avec une interruption **déclenchée sur niveau**, que se passe-t-il si l’ISR ne fait pas changer le niveau de la broche ?
@ok L’interruption se redéclenche sans fin
@no Elle est perdue
@no Elle se déclenche une seule fois
@no Le processeur entier redémarre immédiatement
@x
Elle reste active tant que le niveau est maintenu.

@@ ch=programmation lv=2
Une interruption sur front survient alors que les interruptions sont masquées. Que risque-t-on ?
@ok De la perdre, sauf si le contrôleur la mémorise
@no Qu’elle finisse par se répéter indéfiniment sans fin
@no Un court-circuit
@no Rien, les fronts sont toujours mémorisés par le processeur
@x
Le front est un événement instantané.

@@ ch=programmation lv=2
Que fait le « chargeur » avant de démarrer le programme ?
@ok Copier le programme en mémoire, bloquer les interruptions, initialiser les données, préparer la pile
@no Compiler le code source
@no Mettre à jour le firmware par OTA
@no Lancer le watchdog uniquement
@x
La construction (compilation, édition de liens, localisation) a lieu avant, sur le PC.

@@ ch=rtos lv=1
Pourquoi le modèle « tout dans les ISR » passe-t-il mal à l’échelle ?
@ok Les attentes internes aux traitements bloquent le processeur et deux sources similaires deviennent ingérables
@no Les ISR sont interdites en embarqué
@no Les ISR consomment trop de mémoire Flash
@no Les ISR ne peuvent pas lire les entrées
@x
Exemple de la réception série sur deux ports : un RTOS rend les délais à l’ordonnanceur.

@@ ch=rtos lv=2
Dans la réception série avec RTOS, que devient le délai d’attente entre deux bits ?
@ok Du temps rendu au RTOS, qui peut exécuter une autre tâche
@no Une boucle d’attente active
@no Il disparaît
@no Il est entièrement traité par le chien de garde matériel du système
@x
Le RTOS « récupère le délai d’attente de la tâche de réception ».

@@ ch=rtos lv=1
Qu’est-ce que le contexte d’une tâche ?
@ok L’ensemble des valeurs des registres du processeur pendant son exécution
@no Son code source
@no Sa priorité
@no La liste des tâches prêtes
@x
Changer de contexte = remplacer les valeurs des registres (dont le PC).

@@ ch=rtos lv=2
Que contient un TCB ?
@ok L’état, la priorité, le pointeur de pile, les registres sauvegardés de la tâche
@no Le code compilé de la tâche
@no La table des vecteurs d’interruption
@no Les données de toutes les autres tâches
@x
Task Control Block, chaîné avec les TCB précédent et suivant.

@@ ch=rtos lv=2
Quel registre, une fois restauré, fait que le processeur exécute les instructions de la nouvelle tâche ?
@ans PC | program counter | compteur ordinal | le PC | R15
@x
Il pointe désormais sur les instructions de la tâche 2.

@@ ch=rtos lv=1
Dans quel état est une tâche qui attend la fin d’un délai ou un sémaphore (RTOS générique) ?
@ans Waiting | attente | en attente | bloque | bloqué | blocked
@x
FreeRTOS l’appelle Blocked.

@@ ch=rtos lv=2
Dans quel état est une tâche enregistrée auprès du RTOS mais pas encore activée ?
@ok Dormant
@no Ready
@no Waiting
@no Running
@x
`Activate_task` la fait passer à Ready. FreeRTOS : Suspended.

@@ ch=rtos lv=2
Une tâche Ready ne s’exécute pas. Pourquoi ?
@ok Une tâche plus prioritaire est en cours d’exécution (ou elle vient d’être préemptée)
@no Elle attend un sémaphore
@no Elle n’a pas été activée
@no Elle a terminé
@x
Ready = prête à s’exécuter, en file d’attente.

@@ ch=rtos lv=2
Dans le RTOS générique du cours, quelle valeur de priorité est la plus haute ?
@num 0
@x
Plus la valeur est basse, plus la priorité est haute. C’est l’inverse en FreeRTOS !

@@ ch=rtos lv=2
Comment le RTOS ordonnance-t-il deux tâches de même priorité ?
@ok Une file par priorité : la tâche qui devient prête est ajoutée en fin de file (FCFS)
@no Au hasard
@no Par ordre alphabétique des noms
@no La plus ancienne est supprimée
@x
Priority-based First-Come, First-Served.

@@ ch=rtos lv=2
Quels sont les types de handlers d’un RTOS ?
@ok Interrupt handler (ISR)
@ok Cyclic handler (périodique)
@ok Exception handler (erreur d’adressage, arithmétique)
@no Idle handler
@x
Un handler préempte le code courant ; il est en général plus prioritaire que toutes les tâches.

@@ ch=rtos lv=2
Une ISR appelle `Activate_task(1)` pendant que la tâche 2 s’exécute ; la tâche 1 est plus prioritaire. Que se passe-t-il à la fin de l’ISR ?
@ok La tâche 1 s’exécute ; la tâche 2 passe Ready
@no La tâche 2 reprend obligatoirement
@no Le système redémarre
@no La tâche 1 attend sagement la fin de la tâche 2
@x
L’exécution ne retourne pas forcément vers la tâche interrompue.

@@ ch=rtos lv=2
Quelle propriété ont les interruptions **non gérées** par le RTOS ?
@ok Elles ne peuvent appeler aucune API, mais sont plus prioritaires et ont un faible surcoût
@no Elles peuvent appeler toutes les API
@no Elles sont moins prioritaires que les tâches
@no Elles sont interdites
@x
Les interruptions gérées peuvent appeler des API mais coûtent plus cher.

@@ ch=rtos lv=2
Que fait `Terminate_task(id)` ?
@ok Passe la tâche indiquée de Ready ou Waiting à Dormant
@no Passe la tâche appelante à Waiting
@no Supprime définitivement tout le code de la tâche visée
@no Passe la tâche de Dormant à Ready
@x
`Self-terminate_task` fait Running → Dormant pour la tâche appelante.

@@ ch=rtos lv=2
Lors d’un `Release_semaphore`, plusieurs tâches attendent. Laquelle reçoit le jeton ?
@ok La plus prioritaire (la première arrivée à priorité égale)
@no La toute première arrivée, quelle que soit sa priorité réelle
@no Toutes les tâches en même temps
@no Aucune, le compteur augmente
@x
Elle passe de Waiting à Ready.

@@ ch=rtos lv=2
Sémaphore à compteur : lesquelles de ces propriétés sont vraies ?
@ok Une tâche peut rendre un jeton qu’elle n’a pas pris
@ok Une ISR peut rendre un jeton
@ok La valeur initiale peut être 0
@no Un seul jeton peut exister
@x
Ce qui en fait aussi un outil de signalisation.

@@ ch=rtos lv=3
Sémaphore initialisé à 2. A prend, C prend, B demande, D demande, puis A rend. B est plus prioritaire que D. Quel est l’état final ?
@ok B a le jeton et passe Ready, D attend toujours, le compteur vaut 0
@no Le compteur vaut 1 et plus personne ne finit jamais par se réveiller
@no D a le jeton
@no B et D se réveillent tous les deux
@x
Le jeton rendu est donné directement à la tâche en attente la plus prioritaire.

@@ ch=rtos lv=2
La tâche 3 attend le motif `0110`. Le registre d’événement vaut `0000`. La tâche 5 fait `Set_flag(0100)` puis `Set_flag(0010)`. Quand la tâche 3 passe-t-elle Ready ?
@ok Après le second Set_flag, quand le registre vaut 0110
@no Après le premier Set_flag
@no Jamais
@no Immédiatement, dès le tout départ, sans aucun Set_flag
@x
Les tâches 3 et 5 se sont synchronisées sur la construction d’un motif.

@@ ch=rtos lv=2
Une ISR peut appeler `Set_flag` mais pas `Wait_flag`.
@vrai
@x
Une ISR ne doit jamais se mettre en attente.

@@ ch=rtos lv=2
Pourquoi les event flags sont-ils coûteux pour le RTOS ?
@ok Il doit vérifier le motif de chaque tâche en attente : la file n’est pas une simple FIFO
@no Ils utilisent la mémoire Flash
@no Ils désactivent le tick
@no Ils exigent un coprocesseur
@x
Le temps de traitement croît avec le nombre de tâches qui les utilisent.

@@ ch=rtos lv=2
Que se passe-t-il quand le timeout d’une tâche en attente d’un sémaphore expire ?
@ok Elle repasse Ready, quel que soit son rang dans la file d’attente
@no Elle est supprimée
@no Elle finit toujours par prendre le sémaphore concerné de force, sans attendre
@no Le système redémarre
@x
Un bug ou un événement qui n’arrive jamais ne bloque pas le système.

@@ ch=rtos lv=2
Avec l’option **polling**, que renvoie `Acquire_semaphore` si aucun jeton n’est disponible ?
@ok Un échec immédiat, sans mettre la tâche en attente
@no Elle met aussitôt la tâche appelante dans l’état Waiting
@no Elle crée un nouveau jeton
@no Elle redémarre la tâche
@x
C’est un essai non bloquant, utilisable depuis un handler.

@@ ch=rtos lv=2
Une ISR peut appeler `Acquire_semaphore` sans option particulière.
@faux
@x
Seules les tâches appellent les API bloquantes ; les handlers seulement avec l’option polling.

@@ ch=rtos lv=1
Quelle est la période typique du tick d’un RTOS ?
@ok 1 ms
@no 1 s
@no 1 µs
@no 1 minute
@x
Au mieux une centaine de µs sur un processeur rapide.

@@ ch=rtos lv=2
Que fait le RTOS à chaque tick ?
@ok Déclencher les cyclic handlers dont c’est l’heure
@ok Décrémenter les timeouts des tâches en attente
@no Recompiler les tâches
@no Réinitialiser le watchdog matériel automatiquement
@x
Une tâche dont le compteur atteint zéro passe de Waiting à Ready.

@@ ch=rtos lv=2
Quelles sont les conséquences d’un tick très court ?
@ok Une gestion du temps plus précise
@ok Un surcoût plus important et des interruptions masquées plus souvent
@no Moins de changements de contexte
@no Une consommation d’énergie réduite
@x
Diminuer trop le tick réduit l’utilisation efficace du CPU.

@@ ch=rtos lv=2
Pendant le traitement du tick, les interruptions sont en général…
@ok masquées
@no prioritaires
@no doublées
@no transformées en tâches
@x
D’où une dégradation du temps de réponse aux interruptions externes.

@@ ch=rtos lv=1
Citez un avantage de l’utilisation d’un RTOS.
@ok Logiciel modulaire et composants réutilisables
@ok Erreurs plus faciles à isoler
@no Plus aucune mémoire consommée
@no Plus besoin d’interruptions
@x
Il est aussi indispensable pour les piles WiFi et BLE.

@@ ch=rtos lv=3
Expliquez le rôle d’un cyclic handler dans l’exemple de la direction assistée.
@model
Le cyclic handler garantit que la boucle de **contrôle** s’exécute **périodiquement**, à intervalle fixe, quel que soit le reste du travail. L’interruption du capteur doit, elle, être prise en compte en **moins de 1 µs**. Entre deux exécutions, le RTOS donne le CPU à des tâches moins prioritaires (affichage du tableau de bord, autres capteurs). Le handler est directement lié à un phénomène physique temps réel (le moteur de direction).
