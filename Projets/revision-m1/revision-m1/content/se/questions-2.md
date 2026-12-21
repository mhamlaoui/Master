@@ ch=freertos lv=1
En FreeRTOS, quelle tâche est la plus prioritaire : priorité 1 ou priorité 3 ?
@ok Priorité 3
@no Priorité 1
@no Elles sont équivalentes
@no Cela dépend de l’ordre de création
@x
En FreeRTOS, plus le nombre est grand, plus la tâche est prioritaire. 0 est la priorité de la tâche idle.

@@ ch=freertos lv=1
Quel est l’équivalent FreeRTOS de l’état « Waiting » du RTOS générique ?
@ans Blocked | bloque | bloqué | etat blocked
@x
Et Dormant devient Suspended.

@@ ch=freertos lv=2
Quel est l’équivalent FreeRTOS de l’état « Dormant » ?
@ok Suspended
@no Blocked
@no Ready
@no Deleted
@x
`vTaskSuspend` / `vTaskResume` font entrer et sortir de cet état.

@@ ch=freertos lv=1
Dans `xTaskCreate(f, "nom", 2048, NULL, 2, &h)`, que représente 2048 ?
@ok La taille de la pile de la tâche
@no La priorité
@no La période d’activation en millisecondes
@no La taille du tas
@x
En mots en FreeRTOS standard, en octets sur ESP-IDF. Le 2 est la priorité, `&h` reçoit le handle.

@@ ch=freertos lv=2
Que se passe-t-il si une tâche dépasse la taille de pile allouée à sa création ?
@ok Elle écrase d’autres zones mémoire et l’application plante
@no La pile de la tâche s’agrandit automatiquement toute seule au besoin
@no La tâche est mise en pause
@no Le tas fournit automatiquement de la place supplémentaire au besoin
@x
La pile est une zone fixe réservée à `xTaskCreate`.

@@ ch=freertos lv=2
Avec Arduino sur ESP32, à quelle priorité s’exécutent `setup()` et `loop()` ?
@num 1
@x
D’où `vTaskDelete(NULL)` à la fin de `setup()` pour supprimer cette tâche si elle est inutile.

@@ ch=freertos lv=2
Que fait `vTaskDelete(NULL)` ?
@ok Supprime la tâche appelante
@no Supprime toutes les tâches du système
@no Supprime la tâche idle
@no Ne fait rien
@x
`NULL` désigne la tâche courante (de même pour `vTaskSuspend(NULL)`).

@@ ch=freertos lv=1
Avec un tick de 1 ms, combien vaut `500 / portTICK_PERIOD_MS` ?
@num 500
@x
`portTICK_PERIOD_MS` = 1 : 500 ms = 500 ticks.

@@ ch=freertos lv=2
Avec `configTICK_RATE_HZ = 100`, combien de ticks fait `pdMS_TO_TICKS(250)` ?
@num 25
@x
Un tick dure 10 ms : 250 / 10 = 25.

@@ ch=freertos lv=2
Une tâche travaille 30 ms puis appelle `vTaskDelay(pdMS_TO_TICKS(100))` dans sa boucle. Quelle est sa période réelle (en ms) ?
@num 130
@x
`vTaskDelay` est relatif à l’appel : travail + délai. `vTaskDelayUntil` donnerait 100 ms.

@@ ch=freertos lv=2
Quelle fonction donne une période exacte, sans dérive ?
@ok vTaskDelayUntil
@no vTaskDelay
@no taskYIELD
@no vTaskSuspend, bloquant
@x
Elle attend jusqu’à un instant absolu calculé à partir du dernier réveil.

@@ ch=freertos lv=1
Que devient une tâche qui appelle `vTaskDelay` ?
@ok Elle passe Blocked et rend le CPU à l’ordonnanceur
@no Elle continue à utiliser le CPU en boucle, en permanence
@no Elle est supprimée
@no Elle passe à l’état Suspended jusqu’à un vTaskResume explicite
@x
Le CPU va aux autres tâches ou à la tâche idle.

@@ ch=freertos lv=2
Une boucle `while (tick_ms() - t0 < 250);` dans une tâche…
@ok garde le CPU : seule une tâche plus prioritaire peut la préempter
@ok simule un travail (une section critique de 250 ms)
@no rend le CPU aux tâches de priorité inférieure
@no est équivalente à vTaskDelay(250)
@x
C’est une attente active. Elle mesure du temps écoulé, pas du temps CPU.

@@ ch=freertos lv=2
Que fait l’ordonnanceur FreeRTOS avec deux tâches Ready de même priorité, la plus haute ?
@ok Il les alterne à chaque tick (time slicing)
@no Il exécute toujours la première créée
@no Il les exécute en parallèle sur un seul cœur
@no Il supprime la seconde
@x
`configUSE_TIME_SLICING` est actif par défaut.

@@ ch=freertos lv=2
Quel allocateur FreeRTOS ne permet jamais de libérer la mémoire ?
@ok heap_1
@no heap_2
@no heap_4
@no heap_5
@x
Le plus simple, moins utile depuis l’allocation statique (`xTaskCreateStatic`).

@@ ch=freertos lv=2
Quel allocateur fusionne les blocs libres contigus et est recommandé par défaut ?
@ok heap_4
@no heap_1
@no heap_2
@no heap_3
@x
heap_5 fait de même sur plusieurs zones de mémoire non contiguës.

@@ ch=freertos lv=2
Pourquoi des allocations et libérations répétées posent-elles problème ?
@ok Elles fragmentent le tas et accélèrent la collision entre tas et pile
@no Elles effacent la Flash
@no Elles désactivent complètement le tick système périodique du noyau temps réel
@no Elles modifient en permanence les priorités de toutes les tâches actives
@x
D’où les allocateurs avec fusion (heap_4) ou l’allocation statique.

@@ ch=freertos lv=1
Dans quel état est un sémaphore créé par `xSemaphoreCreateBinary()` ?
@ok Vide (0) : il faut un Give avant le premier Take
@no Disponible (1)
@no Supprimé
@no Verrouillé d’emblée par la tâche créatrice, comme un mutex
@x
Le mutex, lui, est créé disponible.

@@ ch=freertos lv=2
Que fait `xSemaphoreTake(sem, 0)` ?
@ok Essaie de prendre le sémaphore sans bloquer (polling)
@no Bloque indéfiniment
@no Rend le sémaphore
@no Supprime définitivement le sémaphore et sa file d’attente
@x
Elle renvoie `pdTRUE` si le sémaphore a été pris, `pdFALSE` sinon. `portMAX_DELAY` attend sans limite.

@@ ch=freertos lv=2
Quelles différences entre un mutex et un sémaphore binaire ?
@ok Le mutex implémente l’héritage de priorité
@ok Le mutex doit être rendu par la tâche qui l’a pris
@ok Le mutex ne s’utilise pas depuis une ISR
@no Le mutex est créé vide
@x
Binaire = signalisation (ISR → tâche) ; mutex = exclusion mutuelle.

@@ ch=freertos lv=2
Pour qu’une ISR réveille une tâche, quel outil n’est pas adapté ?
@ok Un mutex
@no Un sémaphore binaire
@no Une notification de tâche
@no Une file de messages
@x
Un mutex ne se rend pas depuis une ISR et doit être rendu par son détenteur.

@@ ch=freertos lv=2
Dans une file FreeRTOS, les éléments sont…
@ok copiés par valeur
@no passés par référence obligatoirement
@no compressés
@no chiffrés
@x
`xQueueCreate(longueur, taille_element)` ; on envoie l’adresse de la variable à copier.

@@ ch=freertos lv=2
Quand `xQueueReceive(file, &x, portMAX_DELAY)` bloque-t-il ?
@ok Quand la file est vide, jusqu’à l’arrivée d’un message
@no Quand la file est entièrement pleine, sans aucune place libre
@no Jamais
@no Toujours pendant exactement un seul tick d’horloge système
@x
`xQueueSend` bloque, lui, si la file est pleine (jusqu’au timeout).

@@ ch=freertos lv=2
Dans `xTimerCreate("t", pdMS_TO_TICKS(3000), pdFALSE, NULL, cb)`, que signifie `pdFALSE` ?
@ok Le timer est one-shot : il n’expire qu’une fois
@no Le timer est désactivé
@no Le timer est périodique
@no La fonction de rappel ne sera jamais appelée du tout
@x
`pdTRUE` = auto-reload (périodique).

@@ ch=freertos lv=2
Dans quel contexte s’exécutent les callbacks des timers logiciels ?
@ok Dans la tâche de service des timers : elles ne doivent jamais bloquer
@no Directement dans une routine d’interruption (ISR) matérielle du système
@no Dans la tâche idle
@no Dans la tâche applicative ayant créé le timer, à l’origine, directement
@x
Pas de `vTaskDelay` ni d’attente sur une file dans une callback.

@@ ch=freertos lv=2
Que fait `xTimerStart` sur un timer qui n’a pas encore expiré ?
@ok Il le redémarre
@no Rien
@no Il le supprime
@no Il double sa période
@x
Utile pour prolonger une durée (LED rallumée à chaque appui).

@@ ch=freertos lv=2
Quelle est la résolution d’un timer logiciel FreeRTOS ?
@ok Le tick
@no La microseconde
@no Le cycle d’horloge
@no La seconde
@x
Pour une précision supérieure, il faut un timer matériel.

@@ ch=freertos lv=1
Dans une ISR, quelle fonction utiliser pour rendre un sémaphore ?
@ans xSemaphoreGiveFromISR | xSemaphoreGiveFromISR()
@x
Seules les fonctions `…FromISR` sont autorisées dans une ISR.

@@ ch=freertos lv=2
À quoi sert le paramètre `&tacheReveillee` de `xSemaphoreGiveFromISR` ?
@ok Indiquer qu’une tâche plus prioritaire que la tâche interrompue a été réveillée, pour changer de contexte en sortie d’ISR
@no Compter le nombre d’interruptions
@no Désactiver le watchdog
@no Indiquer l’adresse de l’ISR
@x
Si vrai, `portYIELD_FROM_ISR()` bascule immédiatement vers cette tâche.

@@ ch=freertos lv=2
Qu’appelle-t-on la délégation d’interruption ?
@ok L’ISR fait le minimum et rend un sémaphore qui réveille une tâche chargée du traitement
@no L’ISR appelle une autre ISR
@no Le watchdog traite l’interruption
@no L’interruption est ignorée
@x
La prise en compte est très courte et le traitement se fait en concurrence avec les autres tâches.

@@ ch=freertos lv=2
Pourquoi les notifications de tâche sont-elles intéressantes ?
@ok Plus rapides et plus légères en mémoire qu’un sémaphore binaire
@no Elles peuvent réveiller plusieurs tâches bloquées en même temps au total
@no Elles transportent de gros blocs de données
@no Elles remplacent le tick
@x
Il faut le handle de la tâche destinataire ; une seule tâche reçoit la notification.

@@ ch=freertos lv=2
Quelle fonction endort une tâche jusqu’à la réception d’une notification ?
@ans ulTaskNotifyTake | ulTaskNotifyTake()
@x
`ulTaskNotifyTake(pdTRUE, portMAX_DELAY)` ; on la réveille avec `xTaskNotifyGive` ou `vTaskNotifyGiveFromISR`.

@@ ch=freertos lv=2
Dans l’inversion de priorité **bornée**, combien de temps la tâche H attend-elle au plus ?
@ok La durée de la section critique de L
@no Indéfiniment
@no La durée totale d’exécution de la tâche M
@no Un tick
@x
L reprend, finit sa section critique et rend le verrou.

@@ ch=freertos lv=2
Qu’est-ce qui rend une inversion de priorité **non bornée** ?
@ok Une tâche M de priorité intermédiaire préempte L pendant que H attend le verrou tenu par L
@no Deux tâches de même priorité
@no Un mutex au lieu d’un sémaphore
@no Un tick trop court
@x
H attend alors M, qui n’a rien à voir avec le verrou ; le watchdog peut tout redémarrer.

@@ ch=freertos lv=2
Comment l’héritage de priorité résout-il l’inversion non bornée ?
@ok L prend temporairement la priorité de H tant qu’elle détient le verrou, donc M ne peut plus la préempter
@no H prend la priorité de L
@no M est supprimée
@no Le verrou est donné à H de force
@x
C’est ce que fait un mutex FreeRTOS (`xSemaphoreCreateMutex`).

@@ ch=freertos lv=2
Qu’est-ce qu’une tâche de service ?
@ok Une tâche seule propriétaire d’une ressource (port série), à qui les autres envoient des messages par une file
@no La tâche idle
@no La tâche des timers
@no Une ISR
@x
Plus de verrou sur la ressource : ni inversion de priorité ni interblocage.

@@ ch=freertos lv=2
A prend mutex_1 puis mutex_2 ; B prend mutex_2 puis mutex_1. Quel risque ?
@ok Un interblocage
@no Une inversion de priorité bornée
@no Un dépassement de pile
@no Aucun
@x
Chacune détient un verrou et attend celui de l’autre.

@@ ch=freertos lv=2
Comment éviter l’interblocage de deux tâches qui utilisent deux mutex ?
@ok Prendre les mutex toujours dans le même ordre
@ok Utiliser un timeout et tout relâcher en cas d’échec
@ok Protéger les deux ressources par un seul mutex
@no Augmenter la taille des piles
@x
On casse l’attente circulaire.

@@ ch=freertos lv=1
Que fait la tâche idle ?
@ok Elle s’exécute quand aucune autre tâche n’est prête (veille, libération de mémoire des tâches supprimées)
@no Elle a la plus haute priorité
@no Elle gère les interruptions
@no Elle n’existe pas en FreeRTOS
@x
Sa priorité est 0.

@@ ch=freertos lv=2
Sur ESP32, que permet `xTaskCreatePinnedToCore` ?
@ok Choisir le cœur sur lequel s’exécute la tâche
@no Créer une nouvelle tâche totalement dépourvue de pile
@no Créer une ISR
@no Fixer la priorité de la tâche au niveau maximum
@x
0 = PRO_CPU, 1 = APP_CPU.

@@ ch=freertos lv=3
Quel outil FreeRTOS choisir pour : (1) une ISR qui réveille une tâche, (2) une exclusion mutuelle, (3) transmettre des données, (4) une action différée de 3 s ?
@model
1. une **notification** (ou un sémaphore binaire) ;
2. un **mutex** (héritage de priorité) ;
3. une **file de messages** (copie par valeur) ;
4. un **timer logiciel one-shot** (callback courte, non bloquante).

@@ ch=arm lv=1
Quel registre ARM est le pointeur de pile ?
@ok R13 (SP)
@no R14 (LR), le registre de lien de retour
@no R15 (PC)
@no R0
@x
R13 = SP, R14 = LR, R15 = PC.

@@ ch=arm lv=1
Que contient le registre LR (R14) ?
@ok L’adresse de retour d’une fonction
@no Le sommet de la pile
@no L’instruction actuellement en cours d’exécution
@no Les drapeaux de condition du processeur
@x
`BL` y range l’adresse de l’instruction suivante.

@@ ch=arm lv=1
Quel registre ARM est le compteur ordinal ?
@ans R15 | PC | r15 | program counter
@x
R15 = PC.

@@ ch=arm lv=2
Quel bit du CPSR vaut 1 quand le résultat d’une comparaison est égal ?
@ans Z
@x
`CMP` fait une soustraction : Z = 1 si le résultat est nul. `BEQ` saute si Z = 1.

@@ ch=arm lv=2
Que signifie le bit I du CPSR à 1 ?
@ok Les IRQ sont masquées
@no Le processeur est en mode Thumb
@no Le résultat est négatif
@no Il y a eu une retenue
@x
F masque les FIQ, A les aborts, T indique le mode Thumb.

@@ ch=arm lv=2
Que signifie le bit T du CPSR à 1 ?
@ok Le processeur exécute des instructions Thumb (16 bits)
@no Les interruptions externes sont toutes temporairement masquées
@no Le mode est privilégié
@no Il y a eu un dépassement arithmétique signé de type overflow
@x
Thumb : code plus compact, typique des Cortex-M.

@@ ch=arm lv=2
Quels sont les trois étages du pipeline ARMv7 ?
@ok Fetch, decode, execute
@no Load, store, puis enfin branch
@no Read, write, flush
@no Compile, link, run
@x
Une instruction sort à chaque cycle.

@@ ch=arm lv=2
Une instruction `LDR pc, [pc, #0]` est à l’adresse `0x8000`. Quelle valeur de PC est utilisée lors de son exécution ?
@ans 0x8008 | 8008
@x
Pipeline à 3 étages : PC = adresse de l’instruction + 8.

@@ ch=arm lv=2
Une instruction `LDR r0, [pc, #off]` est à l’adresse 0 et la donnée à l’adresse 20. Que vaut `off` ?
@num 12
@x
$20 - (0 + 8) = 12$ : le PC a deux instructions d’avance.

@@ ch=arm lv=1
Quelle est la taille des instructions ARM, en 32 comme en 64 bits ?
@ok 32 bits
@no 64 bits
@no 16 bits
@no Variable de 8 à 120 bits
@x
Sauf en mode Thumb (16 bits).

@@ ch=arm lv=2
Que signifie le premier chiffre hexadécimal `e` dans une instruction comme `e3a00001` ?
@ok Exécution inconditionnelle (condition « toujours »)
@no L’opcode complet de l’instruction MOV correspondante
@no Le registre R14
@no Le mode Thumb
@x
Les 4 bits de poids fort sont le champ condition, évalué sur le CPSR.

@@ ch=arm lv=2
Que fait l’instruction `e3a00001` ?
@ok mov r0, #1
@no add r0, r0, #1
@no ldr r0, [r1]
@no bx lr
@x
Condition `e`, type registre + immédiat, opcode MOV, destination R0, immédiat 1.

@@ ch=arm lv=2
Pourquoi ne peut-on pas charger une adresse 32 bits quelconque en une seule instruction ARM ?
@ok L’instruction fait elle-même 32 bits : il ne reste que 12 à 16 bits pour une valeur
@no Les registres font 16 bits
@no La mémoire est en 64 bits
@no Les adresses sont toujours nulles
@x
On utilise l’adressage relatif au PC (literal pool) ou un registre.

@@ ch=arm lv=2
En quoi `LDR r1, =helloworld` est-il transformé par l’assembleur ?
@ok En un chargement relatif au PC (`ldr r1, [pc, #déc]`) depuis une constante placée près du code
@no En 4 instructions MOV
@no En un appel système
@no En une instruction de 64 bits
@x
Le décalage sur 12 bits est calculé à l’assemblage.

@@ ch=arm lv=2
Quelle instruction appelle une fonction en sauvegardant l’adresse de retour dans LR ?
@ans BL | bl | branch with link
@x
`BX lr` effectue le retour.

@@ ch=arm lv=2
Une fonction appelée par `BL` appelle elle-même une autre fonction avec `BL`. Que faut-il faire ?
@ok Sauvegarder LR sur la pile avant l’appel et le restaurer avant le retour
@no Rien du tout, car LR est automatiquement sauvegardé tout seul par le matériel
@no Utiliser R15 à la place de LR
@no Désactiver les interruptions
@x
Le second `BL` écrase LR : `PUSH {lr}` … `POP {lr}` (ou `POP {pc}`).

@@ ch=arm lv=2
Quelles instructions ARM manipulent plusieurs registres en mémoire d’un coup, utilisées pour la pile ?
@ok LDM et STM
@no MOV et MVN (deux registres)
@no BL et BX
@no MRS et MSR
@x
`PUSH` et `POP` sont des pseudo-instructions qui s’appuient sur elles.

@@ ch=arm lv=2
Combien de modes d’exécution compte un processeur ARM classique ?
@num 7
@x
usr (non privilégié), fiq, irq, svc, abt, und, sys.

@@ ch=arm lv=2
Dans quel mode le processeur passe-t-il au reset et lors d’un appel système ?
@ok svc (supervisor)
@no le mode usr (utilisateur)
@no irq
@no und
@x
`svc` = Software Interrupt.

@@ ch=arm lv=2
Pourquoi le mode FIQ est-il plus rapide que le mode IRQ ?
@ok Il dispose de ses propres registres R8 à R12 : pas besoin de les sauvegarder
@no Il désactive la mémoire
@no Il s’exécute en Thumb obligatoirement
@no Il ignore la table des vecteurs
@x
En plus de SP, LR et SPSR dupliqués comme les autres modes d’exception.

@@ ch=arm lv=2
Qu’est-ce que le SPSR ?
@ok La copie sauvegardée du CPSR dans un mode d’exception
@no Le pointeur de pile réservé au mode utilisateur (user)
@no Un registre de données
@no La table des vecteurs
@x
Restauré dans le CPSR à la sortie du handler.

@@ ch=arm lv=2
Que fait le matériel à l’entrée d’une exception ?
@ok Sauver l’adresse de retour dans LR du mode
@ok Copier le CPSR dans le SPSR du mode
@ok Changer de mode et masquer les interruptions, puis sauter dans la table des vecteurs
@no Sauvegarder automatiquement R0 à R12 sur la pile
@x
La sauvegarde des registres généraux est à la charge du handler.

@@ ch=arm lv=2
Dans un appel système Linux ARM, quel registre contient le numéro de l’appel ?
@ans R7 | r7
@x
Paramètres dans R0 à R6, valeur de retour dans R0, puis `svc 0`.

@@ ch=arm lv=2
Pourquoi un programme utilisateur passe-t-il par `svc 0` plutôt que de sauter directement dans le code du noyau ?
@ok Il n’a pas accès à ce code ; svc bascule en mode privilégié et le noyau choisit le traitement selon un numéro
@no Parce que c’est plus rapide
@no Parce que le noyau est en Thumb
@no Parce que le code du noyau est sur une autre machine
@x
Le noyau peut être mis à jour sans casser le programme, qui ne connaît qu’un numéro.

@@ ch=arm lv=2
Qu’est-ce que la latence d’interruption ?
@ok Le temps entre le changement du signal externe et le fetch de la première instruction du handler
@no La durée totale de l’ISR
@no Le temps de démarrage du processeur
@no La période du tick
@x
On la réduit par l’imbrication et les priorités.

@@ ch=arm lv=3
Que permet le barrel shifter du chemin de données ARM ?
@model
La seconde opérande, qui passe par le **bus B**, traverse un registre à décalage avant l’ALU : on peut la **décaler gratuitement** dans la même instruction, par exemple `ADD r0, r1, r2, LSL #2` ($r0 = r1 + 4 \times r2$), ou `LDR r0, [r1, r2, LSL #2]` pour indexer un tableau d’entiers.

@@ ch=baremetal lv=1
Que fournit un OS qu’on n’a pas en bare metal ?
@ok L’initialisation de la pile et des données
@ok Des abstractions (fichiers, mémoire continue) et des appels système
@no Un processeur
@no Des registres
@x
En bare metal, il n’y a d’abstractions que celles que le programmeur écrit.

@@ ch=baremetal lv=2
À quoi sert une bibliothèque comme newlib ?
@ok Fournir une bibliothèque C standard adaptée à l’embarqué
@no Remplacer le linker
@no Simuler entièrement le comportement d’un processeur cible
@no Chiffrer intégralement le firmware stocké en mémoire Flash interne
@x
Il faut parfois écrire les fonctions de bas niveau (écrire un caractère sur l’UART).

@@ ch=baremetal lv=1
Un registre a l’adresse locale `0xA3` dans un bloc fonctionnel placé à `0x2000`. À quelle adresse le logiciel y accède-t-il ?
@ans 0x20A3 | 20A3
@x
Adresse de base + offset du CSR.

@@ ch=baremetal lv=2
Que signifie CSR dans la description d’un périphérique ?
@ok Control and Status Registers
@no Central Stack Register (pile)
@no Code Section Relocation table
@no Clock Signal Rate
@x
Leur carte précise les champs de bits et leurs règles d’accès.

@@ ch=baremetal lv=2
Pourquoi déclare-t-on `volatile` un pointeur vers un registre de périphérique ?
@ok Pour que chaque lecture et écriture atteigne réellement le périphérique, sans être supprimée ni fusionnée par le compilateur
@no Pour le placer en Flash
@no Pour le rendre constant
@no Pour accélérer l’accès
@x
Le compilateur ne sait pas que la valeur peut changer « toute seule ».

@@ ch=baremetal lv=2
Quelle expression met le bit 3 d’un registre à 0 sans toucher aux autres ?
@ok REG &= ~(1 << 3);
@no REG |= (1 << 3); // mise à 1 du bit
@no REG ^= (1 << 3);
@no REG = 0;
@x
`|=` met à 1, `^=` inverse.

@@ ch=baremetal lv=1
Quel est le rôle du locator ?
@ok Assigner des adresses absolues aux sections selon la memory map, d’après le linker script
@no Compiler le C en assembleur
@no Déboguer le programme
@no Effacer la Flash
@x
Il produit un exécutable installable sur la cible.

@@ ch=baremetal lv=2
Quelle commande du linker script définit les régions de mémoire (origine, taille) ?
@ans MEMORY
@x
`ENTRY` = point d’entrée, `SECTIONS` = sections de sortie et placement.

@@ ch=baremetal lv=2
Que définit la commande `ENTRY` d’un linker script ?
@ok Le point d’entrée du programme (souvent Reset_Handler), utilisé aussi par GDB
@no La taille de la RAM
@no L’ordre des sections
@no La pile
@x
Elle n’est pas obligatoire, mais nécessaire pour déboguer avec GDB.

@@ ch=baremetal lv=2
Qu’est-ce que la LMA d’une section ?
@ok L’adresse où elle est stockée dans l’image chargée (en Flash)
@no L’adresse mémoire où elle est réellement utilisée à l’exécution
@no La taille totale occupée par la section de code concernée en mémoire
@no L’adresse de la pile
@x
Load Memory Address. La VMA est l’adresse d’exécution.

@@ ch=baremetal lv=2
Pour la section `.data`, où sont la LMA et la VMA ?
@ok LMA en Flash, VMA en RAM
@no LMA en RAM et VMA en Flash, soit l’inverse exact
@no Les deux en Flash
@no Les deux en RAM
@x
Les valeurs initiales doivent survivre à l’extinction, mais les variables doivent être modifiables.

@@ ch=baremetal lv=2
La section `.bss` a une LMA en Flash.
@faux
@x
Ses variables sont non initialisées (mises à zéro) : rien à stocker, elle n’a qu’une VMA.

@@ ch=baremetal lv=2
Pour `.text`, la LMA et la VMA sont en général…
@ok identiques (le code s’exécute sur place en Flash)
@no toujours radicalement différentes l’une de l’autre
@no inexistantes
@no en RAM
@x
`AT>` peut alors être omis.

@@ ch=baremetal lv=2
Qui copie `.data` de la Flash vers la RAM ?
@ok Le code de startup, avant main()
@no Le linker (éditeur de liens), au moment de la compilation
@no Le processeur automatiquement au reset
@no Le watchdog
@x
Il utilise les symboles `_sdata`, `_edata` et l’adresse de chargement exportés par le linker script.

@@ ch=baremetal lv=2
Que représente le symbole `.` dans un linker script ?
@ok Le location counter, l’adresse courante (il suit les VMA)
@no La fin du fichier
@no La pile
@no Le répertoire de travail courant du projet de compilation
@x
Il augmente automatiquement de la taille de chaque section ; on peut l’affecter.

@@ ch=baremetal lv=2
Comment le programme C récupère-t-il une adresse définie dans le linker script, comme `_etext` ?
@ok En la déclarant comme symbole `extern`
@no Par un appel système spécifique du noyau
@no En lisant le contenu d’un fichier sur le disque
@no C’est impossible
@x
Un symbole est le nom d’une adresse dans la table des symboles.

@@ ch=baremetal lv=2
La fin de `.rodata` tombe à `0xC3`. Que fait `. = ALIGN(4);` ?
@ok Ajoute un octet de remplissage : l’adresse passe à 0xC4
@no Ramène l’adresse à 0xC0
@no Multiplie systématiquement chaque adresse de section par 4
@no Ne change rien
@x
Les accès à des mots non alignés sont lents ou interdits sur un processeur 32 bits.

@@ ch=baremetal lv=2
Avec `char *chaine = "Ceci est une chaine.\n";` en variable globale, combien d’octets la copie de `.data` déplace-t-elle pour cette variable ?
@num 4
@x
Seul le pointeur est dans `.data` ; la chaîne est dans `.rodata`.

@@ ch=baremetal lv=2
Que fait le code de startup ?
@ok Installe la table des vecteurs
@ok Initialise les piles
@ok Copie .data et met .bss à zéro
@ok Appelle main()
@x
Il est écrit en général en assembleur et dépend de l’architecture.

@@ ch=baremetal lv=2
Qu’est-ce qu’un fichier objet relogeable ?
@ok Un fichier de code machine qui n’utilise pas encore d’adresses absolues
@no Un fichier exécutable final, entièrement prêt à être lancé directement sur la cible
@no Un fichier source C
@no Une image disque
@x
Le linker reloge : il réécrit les adresses selon le placement final.

@@ ch=baremetal lv=2
Qu’est-ce qu’un cross-compilateur ?
@ok Un compilateur qui produit du code pour une autre architecture que celle sur laquelle il tourne
@no Un compilateur multi-langages
@no Un compilateur qui vérifie la sécurité
@no Un interpréteur
@x
Exemple : `arm-none-eabi-gcc` sur un PC x86.

@@ ch=baremetal lv=2
À quoi sert le device tree pour Linux ?
@ok Décrire la memory map et les périphériques de la carte pour charger les bons pilotes
@no Stocker le système de fichiers
@no Remplacer le bootloader
@no Gérer les priorités des tâches
@x
Fichier `.dtb`, lisible avec `dtc` ; les périphériques apparaissent dans `/dev`.

@@ ch=baremetal lv=2
Quelle option du linker produit un rapport avec l’adresse de chaque section et symbole ?
@ans -Map | -map | -Map=fichier | -Map=memoire.map
@x
`ld -Map=memoire.map`. `objdump -t` affiche la table des symboles.

@@ ch=td lv=2 src="TD1"
Pourquoi un timer matériel est-il plus précis qu’un réveil par une tâche FreeRTOS ?
@ok Il compte indépendamment du CPU et son ISR passe devant toutes les tâches, alors qu’une tâche dépend du tick et des priorités
@no Il est programmé en Python
@no Il n’a pas de limite de nombre
@no Il ne génère jamais d’interruption
@x
En revanche les timers matériels sont peu nombreux (4 sur ESP32).

@@ ch=td lv=2 src="TD1"
Quel est le principal argument **contre** un port série actif sur un objet IoT en production ?
@ok Une surface d’attaque : console privilégiée, extraction ou reflashage du firmware par accès physique
@no Il est impossible de le câbler
@no Il consomme plus qu’un module WiFi
@no Il empêche les mises à jour OTA
@x
Il est utile pour le débogage et le flashage, mais souvent désactivé ou protégé en production.

@@ ch=td lv=2 src="TD1"
Une tâche ne servira que plus tard dans la vie du système. Quelle approche est préférable en embarqué ?
@ok La créer au démarrage, bloquée sur une notification ou un sémaphore
@no La créer puis la supprimer en boucle, sans arrêt, à chaque itération
@no La simuler dans une ISR
@no Créer d’emblée toutes les tâches directement dans la fonction loop() principale
@x
La mémoire est réservée une fois pour toutes, sans allocation dynamique tardive.

@@ ch=td lv=2 src="TD1"
Comment forcer l’ordre d’exécution T1 → T2 → T3 → T1 de trois tâches infinies ?
@ok Un jeton qui circule : chaque tâche attend son sémaphore, travaille, puis donne celui de la suivante
@no Leur donner trois priorités différentes
@no Utiliser le même mutex pour les trois
@no Appeler taskYIELD dans chacune
@x
Au départ, seul le sémaphore de T1 est donné.

@@ ch=td lv=2 src="TD1" ctx=td1-horloge
L’écran de l’ESP32 affiche un tampon unique de 32 caractères modifié par la tâche horloge et par task_work. Quel problème ?
@ok Une concurrence sur une ressource partagée : affichage incohérent ou mise à jour perdue
@no Aucun, l’écran est rapide
@no Un dépassement de pile garanti
@no Une inversion de priorité obligatoire
@x
Solution : tâche de service « écran » alimentée par une file, ou mutex.

@@ ch=td lv=2 src="TD1"
Pour rafraîchir l’heure chaque minute sans dérive, on utilise…
@ok vTaskDelayUntil (ou un timer logiciel auto-reload de 60 s)
@no Un simple vTaskDelay(60000) placé juste après le calcul complet
@no une boucle d’attente active
@no l’ISR du bouton
@x
`vTaskDelay` ajoute la durée du traitement à chaque période.

@@ ch=td lv=3 src="TD1" ctx=td1-horloge
Comment ignorer le bouton tant que task_work s’exécute ?
@model
- un **état occupé** : le gestionnaire du bouton ne notifie `task_work` que si elle est en attente (drapeau positionné par `task_work`, ou état `eBlocked`) ;
- ou **détacher l’interruption** pendant le travail et la rattacher à la fin ;
- attention : une notification reçue pendant le travail est **mémorisée** et relancerait le travail ; il faut l’effacer (`xTaskNotifyStateClear`, `ulTaskNotifyValueClear`) avant de se remettre en attente.

@@ ch=td lv=2 src="TD1" ctx=td1-mutex
Dans l’exercice 7, A (priorité 2) prend mutex_1 puis mutex_2 ; B (priorité 1) prend mutex_2 puis mutex_1, avec un `vTaskDelay(1)` entre les deux prises. Que se passe-t-il ?
@ok Un interblocage définitif : A attend mutex_2 tenu par B, B attend mutex_1 tenu par A
@no Tout fonctionne grâce à l’héritage de priorité
@no A s’exécute seule indéfiniment
@no B est supprimée
@x
L’héritage de priorité ne résout pas une attente circulaire.

@@ ch=td lv=2 src="TD1" ctx=td1-mutex
Dans l’exercice 7, à quoi sert le `vTaskDelay(1)` entre les deux `xSemaphoreTake` ?
@ok Il garantit que chaque tâche a pris son premier mutex avant que l’autre demande le second
@no À éviter l’interblocage
@no À laisser le watchdog se réarmer
@no À changer la priorité
@x
Il rend l’interblocage systématique.

@@ ch=td lv=3 src="TD1" ctx=td1-horloge
Avec quels éléments FreeRTOS organiser l’ESP32 (écran partagé, bouton, LED 3 s, task_work, horloge) ?
@model
- **écran** : une tâche de service, seule à appeler `write_screen`, alimentée par une **file** `{ligne, texte}` (ou un mutex) ;
- **bouton** : ISR sur front + **notification**/sémaphore, avec anti-rebond ;
- **LED** : **timer logiciel one-shot** de 3 s (callback : LED éteinte), relancé par `xTimerReset` ;
- **task_work** : créée au démarrage, bloquée sur `ulTaskNotifyTake`, envoie ses messages à la file de l’écran ;
- **horloge** : tâche avec `vTaskDelayUntil(60 s)` ou timer auto-reload, qui envoie « HH:MM » à la file de l’écran.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-inversion
À quoi sert `xSemaphoreGive(lock)` juste après `lock = xSemaphoreCreateBinary()` ?
@ok À rendre le verrou disponible : un sémaphore binaire est créé vide et le premier Take bloquerait pour toujours
@no À supprimer le sémaphore
@no À donner la priorité maximale à la tâche L
@no Rien, c’est une ligne inutile
@x
Avec un mutex (créé disponible), cette ligne serait inutile.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-inversion
Dans l’annale, quelle est la différence entre `vTaskDelay` et la boucle sur le timestamp ?
@ok vTaskDelay bloque la tâche et rend le CPU ; la boucle est une attente active qui garde le CPU et simule un travail
@no Aucune différence
@no La boucle bloque la tâche ; vTaskDelay garde le CPU
@no vTaskDelay est réservé aux ISR
@x
Seule une tâche plus prioritaire peut préempter la boucle.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-inversion
Dans l’annale, H (3) attend le verrou tenu par L (1) pendant que M (2) boucle 5 s. Comment s’appelle ce phénomène ?
@ans inversion de priorite non bornee | inversion de priorité non bornée | inversion de priorite | inversion de priorité | priority inversion | unbounded priority inversion
@x
H attend M, une tâche moins prioritaire étrangère au verrou.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-inversion
Combien de temps H peut-elle rester bloquée dans le programme de l’annale ?
@ok Jusqu’à environ 5 s, la durée de la boucle de M
@no Au plus 250 ms
@no Au plus 1 tick
@no Elle n’est jamais réellement bloquée, à aucun moment
@x
L ne peut pas finir sa section critique tant que M monopolise le CPU.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-inversion
Quelle modification du code corrige l’inversion de priorité de l’annale ?
@ok Remplacer xSemaphoreCreateBinary par xSemaphoreCreateMutex (et supprimer le Give initial)
@no Ajouter un vTaskDelay dans M
@no Donner la priorité 3 à M
@no Supprimer la tâche H
@x
Le mutex fait hériter L de la priorité de H : l’attente redevient bornée (≤ 250 ms).

@@ ch=annale lv=3 src="Annale 2023"
En bare metal, les registres sont-ils utilisés différemment que sous Linux ? Pourquoi ?
@model
Oui. Sous **Linux**, le programme est en mode **utilisateur** : il suit l’ABI (R0–R3 arguments, R0 retour) et la convention des appels système (R7 = numéro, `svc 0`) ; il n’accède pas aux registres privilégiés ; le **noyau** sauvegarde le contexte lors des interruptions.
En **bare metal**, il n’y a pas d’OS : le code est **privilégié** et doit initialiser le **SP de chaque mode** (registres dupliqués), installer la table des vecteurs, **sauvegarder et restaurer lui-même** les registres dans ses ISR, gérer le CPSR (masquage) et accéder directement aux registres des périphériques par la memory map.

@@ ch=annale lv=3 src="Annale 2023"
Pourquoi le linker distingue-t-il LMA et VMA ?
@model
Une section peut être **stockée** à un endroit et **utilisée** à un autre. Les variables initialisées (`.data`) doivent survivre à l’extinction → stockées en **Flash** (LMA), mais être modifiables → utilisées en **RAM** (VMA, adresses générées dans le code). Le **startup** copie `.data` de la LMA vers la VMA avant `main()` ; `.bss` n’a qu’une VMA (mise à zéro) ; pour `.text`, LMA = VMA.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-interphone
Dans l’interphone, comment traiter les boutons haut et bas ?
@ok ISR sur front avec anti-rebond qui envoie un événement dans une file lue par une tâche automate
@no Une boucle de polling dans chaque tâche
@no Un vTaskDelay dans l’ISR
@no Un mutex par bouton
@x
L’automate est la seule tâche à modifier l’index de la liste.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-interphone
Dans l’interphone, appuyer sur haut et bas simultanément pose-t-il problème ?
@ok Non : la file sérialise les événements et une seule tâche modifie l’index
@no Oui : l’index du tableau partagé est à chaque fois systématiquement corrompu à coup sûr
@no Oui : le système redémarre
@no Non, car tous les boutons de la carte sont câblés en pull-down interne au MCU
@x
Il faudrait un mutex si deux tâches modifiaient l’index.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-interphone
Comment gérer efficacement les durées de la LED et du buzzer dans l’interphone ?
@ok Des timers logiciels one-shot et une tâche buzzer dédiée, sans attente dans l’automate
@no Un vTaskDelay dans l’automate
@no Une attente active dans l’ISR
@no Des boucles for vides
@x
L’automate doit rester réactif aux boutons.

@@ ch=annale lv=2 src="Annale 2023" ctx=annale-interphone
Comment gérer l’attente humaine de `appel_occupant()` ?
@ok L’exécuter dans une tâche dédiée qui renvoie le résultat sous forme d’événement à l’automate
@no L’appeler dans l’ISR de la sonnette
@no L’appeler dans la callback d’un timer
@no L’appeler dans l’automate en bloquant tous les boutons
@x
Une callback de timer ne doit jamais bloquer ; l’automate doit rester réactif.

@@ ch=annale lv=3 src="Annale 2023" ctx=annale-interphone
Comment imposer 2 s d’appui sur la sonnette avant de déclencher l’appel (anti-gêneur) ?
@model
Interruption sur **CHANGE** de la broche sonnette :
- à l’**appui** : démarrer un **timer one-shot de 2 s** (`xTimerResetFromISR`) ;
- au **relâchement** : l’arrêter (`xTimerStopFromISR`) ;
- si le timer **expire**, le bouton est enfoncé depuis 2 s : la callback (après vérification que la broche est toujours basse) poste `EV_SONNETTE` dans la file de l’automate, qui n’a pas à changer.

Variante : mémoriser le tick à l’appui et comparer au relâchement (≥ 2000 ms), mais l’appel ne partirait qu’au relâchement.

@@ ch=annale lv=3 src="Annale 2023" ctx=annale-interphone
Esquissez l’architecture FreeRTOS complète de l’interphone.
@model
- **ISR** des trois boutons (front descendant, pull-up, anti-rebond) → `xQueueSendFromISR` d’un événement ;
- **tâche automate** (priorité haute) bloquée sur la file : états `ETEINT`, `DEFILEMENT`, `APPEL`, `FIN` ; seule propriétaire de l’index ; affichage, LED, relais ;
- **tâche buzzer** alimentée par une file de motifs (1 s une fois ; 1 s / 0,5 s × 3), qui peut faire des `vTaskDelay` ;
- **tâche d’appel** (basse priorité) : reçoit le numéro, appelle `appel_occupant()`, renvoie `EV_REPONSE_OUI/NON` ;
- **timers one-shot** : extinction de la LED d’erreur (1 s), fin après 2 s de LED rouge ou après l’ouverture de la porte (événement `EV_FIN_DELAI`) ;
- files et timers créés **avant** d’attacher les interruptions ; `vTaskDelete(NULL)` en fin de `setup()`.
