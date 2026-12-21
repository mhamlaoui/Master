@@ ch=intro
Système embarqué
@back
Système informatique **dédié** à une tâche, intégré dans un appareil, aux ressources **limitées** (mémoire, énergie, coût) et aux contraintes strictes (temps réel, fiabilité). IoT = embarqué + **pile TCP/IP**.

@@ ch=intro
Bare metal / RTOS / Linux embarqué
@back
**Bare metal** : super loop + registres mappés en mémoire, pas d’OS. **RTOS** : tâches ordonnancées par priorité. **Linux** : exige une **MMU**.

@@ ch=intro
Temps réel dur, ferme, mou
@back
**Dur** : échéance ratée inacceptable (avionique). **Ferme** : résultat inutile, qualité dégradée (multimédia). **Mou** : léger retard toléré (transactions).

@@ ch=intro
Harvard vs von Neumann
@back
**Harvard** : bus séparés instructions/données, lecture simultanée → DSP (multiply-accumulate). **Von Neumann** : un seul bus, plus simple, code modifiable (risque de sécurité).

@@ ch=intro
RISC vs CISC
@back
**RISC** (ARM, RISC-V) : instructions simples, taille fixe, rapides, plus nombreuses. **CISC** (x86) : instructions complexes, plusieurs cycles, code dense.

@@ ch=intro
Little-endian
@back
Octet de **poids faible à l’adresse la plus basse** : `0x12345678` → `78 56 34 12`. ARM, x86, 6502. Big-endian = ordre réseau.

@@ ch=intro
Extensions RISC-V
@back
Base `RV32I`/`RV64I` + **M** mul/div, **A** atomiques, **F/D** flottants, **C** compressées 16 bits, **V** vectoriel. Gérées par le compilateur (`-march`), l’émulation logicielle ou une exception.

@@ ch=electronique
Loi d’Ohm et pannes
@back
$U = R \times I$. Circuit ouvert (R infinie, pas de courant) · court-circuit (R ≈ 0, intensité énorme) · R trop grande (pas assez de courant).

@@ ch=electronique
Niveaux TTL
@back
**0** de 0 à 0,8 V · **indéfini** de 0,8 à 2 V · **1** de 2 à 5 V.

@@ ch=electronique
Pull-up / pull-down
@back
**Pull-up** : résistance vers $V_H$ → 1 au repos. **Pull-down** : vers la masse → 0 au repos. Suppriment la valeur **flottante** et évitent le **court-circuit**. Bouton à la masse + pull-up : appui = 0.

@@ ch=electronique
Le 6502
@back
8 bits, bus d’adresse **16 bits**, little-endian, 1975. Registres A, X, Y, S (pile en `$01xx`), PC, P (N V Z C). `EA` = NOP. Page zéro = `$00xx`.

@@ ch=electronique
Trame UART 8N1
@back
Repos à **1** · start (0) · 8 bits de données (LSB d’abord) · stop (1) → **10 bits par octet**. Échantillonnage au milieu de chaque bit. 9600 bauds → 960 octets/s.

@@ ch=peripheriques
Modes du DMA
@back
**Burst** : prend tout le bus · **cycle-stealing** : vole des cycles · **transparent** : seulement quand le CPU n’utilise pas le bus.

@@ ch=peripheriques
ADC
@back
$n$ bits → $2^n$ niveaux, quantum $q = V_{ref}/2^n$. Typiquement 10–12 bits. 10 bits sous 3,3 V : $q \approx 3{,}2$ mV.

@@ ch=peripheriques
UART « 57600 N 8 1 »
@back
57 600 bauds, pas de parité, 8 bits, 1 stop. **3 fils** : masse, TX→RX, RX←TX (croisés).

@@ ch=peripheriques
I2C
@back
Synchrone, **2 fils** : SCL (horloge), SDA (données), half-duplex. Adresse 7 bits + bit **R/W** (0 écriture, 1 lecture). Start, adresse, **ACK**, données, ACK, stop.

@@ ch=peripheriques
SPI
@back
Motorola, synchrone, **full duplex**, dizaines de Mbit/s. **SCLK**, **MOSI** (maître→esclave), **MISO** (esclave→maître), **SS** (un fil par esclave).

@@ ch=peripheriques
CAN, USB, WiFi, BLE
@back
**CAN** : Bosch, automobile, différentiel robuste. **USB** : classes (HID, stockage), OTG hôte/périphérique. **WiFi** : débit, gourmand. **BLE** : intermittent, très basse consommation.

@@ ch=peripheriques
PWM
@back
Fréquence fixe, **rapport cyclique** $\alpha$ variable ; tension moyenne $\alpha V_{cc}$. Moteurs, LED, télécommandes.

@@ ch=peripheriques
Période d’un timer matériel
@back
$T = \text{diviseur} \times \text{alarme} / f_{horloge}$. 80 MHz, diviseur 80, alarme $10^6$ → 1 s.

@@ ch=peripheriques
Watchdog
@back
Timer relié au **reset** ; le logiciel doit le **réarmer** (kick) avant zéro. S’il expire : système bloqué (boucle infinie, interblocage) → reset.

@@ ch=programmation
Super loop et polling
@back
Boucle infinie en tourniquet ; chaque fonction lit ses entrées. Une boucle d’attente bloque tout (interblocage possible) et gaspille l’énergie (**busy waiting**).

@@ ch=programmation
Fréquence d’échantillonnage
@back
Pic de durée $d$ : lire toutes les $d_m < d/2$, soit $f > 2/d$. Nyquist : $f_e > 2 f_{max}$.

@@ ch=programmation
Automate à états finis
@back
**États** (mémoriser les événements reçus) + **transitions** (événement ou délai) + **actions** (sur les sorties). Représente le comportement du système.

@@ ch=programmation
Déroulement d’une interruption
@back
Numéro → **vecteur d’interruptions** → adresse de l’**ISR**. Sauvegarde des registres, ISR, restauration, reprise. ISR **courte** : un drapeau `volatile` ou un événement.

@@ ch=programmation
Niveau vs front
@back
**Niveau** : se redéclenche tant que le niveau dure (il faut le faire changer). **Front** : une seule fois à la transition ; perdue si masquée à cet instant (sauf mémorisation).

@@ ch=rtos
États d’une tâche (RTOS générique)
@back
**Dormant** → (Activate) **Ready** → (dispatch) **Running** → (API bloquante) **Waiting** → (événement, timeout) Ready. Running → Ready par préemption.

@@ ch=rtos
Contexte, dispatch, TCB
@back
**Contexte** = valeurs des registres (dont PC, SP). **Dispatch** = donner le CPU à une autre tâche (avec changement de contexte). **TCB** = état, priorité, pile, registres sauvegardés.

@@ ch=rtos
Priorité dans le RTOS générique
@back
**0 = la plus haute** ; une file par priorité, ajout en fin de file : *priority-based FCFS*. (FreeRTOS : l’inverse !)

@@ ch=rtos
Sémaphore à compteur
@back
$n$ jetons ; Acquire sans jeton → Waiting ; Release donne le jeton à la tâche en attente **la plus prioritaire**. Une ISR peut rendre ; valeur initiale 0 possible.

@@ ch=rtos
Event flags
@back
`Wait_flag(id, motif)` attend un motif de bits ; `Set_flag(id, bits)` le complète. ISR : Set oui, Wait non. Coûteux : un test de motif par tâche en attente.

@@ ch=rtos
Timeout et polling
@back
**Timeout** : la tâche repasse Ready à l’expiration, quel que soit son rang. **Polling** : jamais mis en attente, échec immédiat ; seule option permise aux handlers.

@@ ch=rtos
Le tick
@back
Interruption périodique (~1 ms) : cyclic handlers, décrément des timeouts, interruptions masquées pendant le traitement. Court = précis mais coûteux.

@@ ch=freertos
Priorités FreeRTOS
@back
**Plus le nombre est grand, plus c’est prioritaire.** 0 = idle. Arduino : setup/loop en priorité 1. Dormant → **Suspended**, Waiting → **Blocked**.

@@ ch=freertos
xTaskCreate
@back
`xTaskCreate(fonction, "nom", pile, param, priorité, &handle)`. Pile fixe (mots ; octets sur ESP-IDF) : la dépasser plante. ESP32 : `xTaskCreatePinnedToCore(…, cœur)`.

@@ ch=freertos
vTaskDelay vs vTaskDelayUntil
@back
`vTaskDelay` : relatif, période = travail + délai (dérive). `vTaskDelayUntil(&dernier, période)` : absolu, période exacte. Les deux bloquent (CPU rendu).

@@ ch=freertos
Allocateurs heap_1 à heap_5
@back
1 : jamais libéré · 2 : libération sans fusion (obsolète) · 3 : malloc/free standard rendus thread-safe · **4** : fusion des blocs (par défaut) · 5 : comme 4 sur plusieurs zones.

@@ ch=freertos
Binaire vs mutex
@back
**Binaire** : créé **vide**, rendu par n’importe qui (ISR comprise), signalisation. **Mutex** : créé disponible, rendu par son détenteur, **héritage de priorité**, pas en ISR.

@@ ch=freertos
Files FreeRTOS
@back
`xQueueCreate(n, taille)`, `xQueueSend(q, &x, délai)`, `xQueueReceive(q, &x, délai)`. Copie par valeur ; Receive bloque si vide, Send si pleine. ISR : `xQueueSendFromISR`.

@@ ch=freertos
Timers logiciels
@back
`xTimerCreate(nom, période, pdFALSE one-shot / pdTRUE périodique, id, callback)`, `xTimerStart`, `xTimerReset`, `xTimerStop`. Callback dans la tâche des timers : **jamais bloquante**. Résolution = tick.

@@ ch=freertos
Délégation d’interruption
@back
ISR : `xSemaphoreGiveFromISR(sem, &reveil)` puis `if (reveil) portYIELD_FROM_ISR()`. Tâche : `xSemaphoreTake(sem, portMAX_DELAY)` puis traitement.

@@ ch=freertos
Notifications
@back
Plus rapides et légères qu’un binaire. `ulTaskNotifyTake(pdTRUE, portMAX_DELAY)` / `xTaskNotifyGive(h)` / `vTaskNotifyGiveFromISR(h, &reveil)`. Un seul destinataire (son handle).

@@ ch=freertos
Inversion de priorité
@back
**Bornée** : H attend la section critique de L. **Non bornée** : M (intermédiaire) préempte L → H attend M (reset du watchdog possible). Remède : **mutex** (héritage), plafond, tâche de service.

@@ ch=freertos
Interblocage
@back
A tient m1 et attend m2, B tient m2 et attend m1. Remèdes : **même ordre** de prise, timeout + relâcher, un seul verrou.

@@ ch=arm
Registres ARM
@back
R0–R12 généraux (R0–R3 arguments, R0 retour) · **R13 SP** · **R14 LR** · **R15 PC** · **CPSR** : N Z C V, I (IRQ masquées), F (FIQ), T (Thumb), mode.

@@ ch=arm
PC et pipeline
@back
Pipeline 3 étages (fetch, decode, execute) : à l’exécution, **PC = adresse + 8** (Thumb : + 4). Décalage = cible − (adresse + 8).

@@ ch=arm
Format d’une instruction
@back
32 bits : condition (4, `e` = toujours) · type d’opérande (3) · opcode (4) · S (1) · Rn (4) · Rd (4) · opérande 2 (12). `e3a00001` = `mov r0, #1`.

@@ ch=arm
BL, BX et LR
@back
`BL f` : saut + adresse de retour dans **LR**. `BX lr` : retour. Fonction qui appelle une fonction : **sauver LR** sur la pile (`PUSH {lr}` / `POP {pc}`).

@@ ch=arm
Modes ARM
@back
**usr** (non privilégié) · **fiq** · **irq** · **svc** (reset, appel système) · **abt** · **und** · **sys**. SP, LR, SPSR dupliqués ; FIQ duplique aussi R8–R12 ; 37 registres.

@@ ch=arm
Appel système Linux ARM
@back
**R7** = numéro (4 = write, 1 = exit), R0–R6 = paramètres, `svc 0`, retour dans R0. Le noyau s’exécute en mode privilégié.

@@ ch=baremetal
Memory map
@back
Comment le logiciel accède au matériel : adresse de **base** du bloc + **offset** du CSR (`0x2000 + 0xA3 = 0x20A3`). Pointeurs `volatile`.

@@ ch=baremetal
Manipuler des bits
@back
`|= (1<<n)` met à 1 · `&= ~(1<<n)` met à 0 · `^= (1<<n)` inverse · `& (1<<n)` teste · `(R >> lsb) & ((1<<l)-1)` extrait un champ.

@@ ch=baremetal
Commandes du linker script
@back
**ENTRY** (point d’entrée) · **MEMORY** (régions, origine, taille) · **SECTIONS** (fusion, ordre, placement) · KEEP · ALIGN · `AT>` (région de chargement). `.` = location counter.

@@ ch=baremetal
LMA et VMA
@back
**LMA** = où c’est **stocké** (Flash) ; **VMA** = où c’est **utilisé** (RAM). `.data` : LMA Flash, VMA RAM, copiée par le startup. `.bss` : VMA seule, mise à 0. `.text` : LMA = VMA.

@@ ch=baremetal
Code de startup
@back
Avant `main()` : table des vecteurs, piles de chaque mode, copie de `.data` Flash → RAM, mise à zéro de `.bss`, appel de `main()`. En assembleur.

@@ ch=td
TD : ordre imposé T1 → T2 → T3
@back
Jeton circulant : trois sémaphores binaires, chaque tâche `Take(le sien)`, travaille, `Give(celui de la suivante)`. Au départ, seul celui de T1 est donné.

@@ ch=td
TD : écran partagé de l’ESP32
@back
Tampon unique modifié par deux tâches → incohérence. **Tâche de service** écran + file `{ligne, texte}` ; bouton = ISR + notification ; LED = timer one-shot 3 s ; heure = `vTaskDelayUntil` 60 s.

@@ ch=annale
Annale 2023 : exercice 1
@back
Ligne 37 : un binaire est créé vide. Attente active = travail simulé. L tient le verrou, M (5 s) bloque L, H attend : **inversion non bornée** → `xSemaphoreCreateMutex()`.

@@ ch=annale
Annale 2023 : interphone
@back
ISR boutons → **file** → **automate** unique (ETEINT, DEFILEMENT, APPEL, FIN) · tâche **buzzer** · tâche **appel** qui répond par un événement · **timers one-shot** · anti-gêneur : timer 2 s lancé à l’appui, arrêté au relâchement.

@@ ch=td2
Mise à jour perdue
@back
Lire – modifier – écrire non protégé : doublons, pertes, retours en arrière. Correction : mutex créé avant les tâches, section critique courte.

@@ ch=td2
volatile contre mutex
@back
`volatile` : relire en mémoire (compilateur). Mutex : exclusion mutuelle (concurrence). L’un ne remplace pas l’autre.

@@ ch=td2
Tampon partagé → file
@back
Courses, troncatures, pertes, attente active (watchdog ESP32) ; une file : copie, thread-safe, `xQueueReceive` bloquant, retour de `xQueueSend` vérifié.

@@ ch=td3
Timers logiciels (TD 3)
@back
`xTimerCreate(nom, pdMS_TO_TICKS(p), pdTRUE, ID, cb)` ; callback dans la tâche démon, court et non bloquant ; ID utilisable comme compteur.

@@ ch=td3
File de structures avec pointeur
@back
La file copie la structure (le pointeur), pas la donnée pointée ; consommateur lent → file pleine → producteur bloqué ; tester le retour de `xQueueReceive`.
