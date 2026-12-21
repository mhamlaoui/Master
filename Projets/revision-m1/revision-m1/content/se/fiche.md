### Électronique et bits

- Loi d'Ohm $U = RI$ ; puissance $P = UI$. LED : $R = (V_{cc} - V_{LED}) / I$.
- Pull-up : broche au repos à 1, l'appui la tire à 0 (bouton **actif bas**, front descendant à l'appui).
- Bits : mettre à 1 `r | (1 << n)` ; à 0 `r & ~(1 << n)` ; inverser `r ^ (1 << n)` ; lire `(r >> n) & 1`.
- Registres de périphérique : `volatile` (le matériel les change), accès par adresse fixe (memory map).

### Bus et liaisons

| Liaison | Fils | Horloge | Particularité |
|---|---|---|---|
| UART | TX, RX, masse | non (bauds convenus, ex. 115200 8N1) | TX de l'un sur RX de l'autre |
| I²C | SDA, SCL | oui (maître) | adresses sur 7 bits, plusieurs esclaves sur 2 fils, pull-up |
| SPI | MOSI, MISO, SCK, CS | oui (maître) | full duplex, un CS par esclave, rapide |
| CAN | CAN_H, CAN_L | non | différentiel, arbitrage par identifiant (automobile) |

PWM : $f = f_{\text{horloge}} / ((\text{PSC} + 1)(\text{ARR} + 1))$, rapport cyclique $= \text{CCR} / (\text{ARR} + 1)$. Watchdog : redémarre la carte si le programme ne le « nourrit » plus. DMA : copie mémoire ↔ périphérique sans le CPU.

### Superloop, interruptions, RTOS

- ISR **courte** : noter l'événement (drapeau `volatile`, sémaphore, notification), traiter dans la boucle ou une tâche. Pas de `printf`, pas d'appel bloquant ; ISR en IRAM sur ESP32 (`IRAM_ATTR`).
- États d'une tâche : Dormant → Ready → Running ⇄ Waiting (API bloquante / événement ou timeout). La tâche prête la plus prioritaire s'exécute (préemption).
- Tick : plus court = meilleure résolution, mais plus de surcharge.
- Inversion de priorité : une tâche haute attend un mutex tenu par une basse, préemptée par une moyenne. Remède : **héritage de priorité** (mutex FreeRTOS).

### FreeRTOS

```c
xTaskCreate(fonction, "nom", pile, param, priorite, &handle);   vTaskDelete(NULL);
vTaskDelay(pdMS_TO_TICKS(100));          vTaskDelayUntil(&dernier, pdMS_TO_TICKS(100));  // période fixe
QueueHandle_t q = xQueueCreate(10, sizeof(message_t));
xQueueSend(q, &msg, attente);            xQueueReceive(q, &msg, portMAX_DELAY);           // copie
SemaphoreHandle_t m = xSemaphoreCreateMutex();      // section critique, héritage de priorité
SemaphoreHandle_t s = xSemaphoreCreateBinary();     // signal (ISR -> tâche)
SemaphoreHandle_t c = xSemaphoreCreateCounting(5, 0);
xSemaphoreTake(m, portMAX_DELAY);        xSemaphoreGive(m);
xSemaphoreGiveFromISR(s, &reveil);       if (reveil) portYIELD_FROM_ISR();
TimerHandle_t t = xTimerCreate("t", pdMS_TO_TICKS(500), pdTRUE, NULL, rappel);  xTimerStart(t, 0);
```

### ARM

| Registre | Rôle |
|---|---|
| R0–R3 | arguments et valeur de retour |
| R13 = SP | pointeur de pile |
| R14 = LR | adresse de retour (`BL` y range l'adresse suivante) |
| R15 = PC | vaut l'adresse de l'instruction **+ 8** (pipeline) |
| CPSR | drapeaux N, Z, C, V ; I/F (masquage IRQ/FIQ) ; T (Thumb) ; mode |

Instruction 32 bits : condition (4 bits, `1110` = toujours), opcode, S (mettre à jour le CPSR), Rn, Rd, opérande 2 (12 bits). Thumb : instructions 16 bits, code plus compact.

### Bare metal

| Section | Contenu | LMA (stockage) | VMA (exécution) |
|---|---|---|---|
| `.text` | code | flash | flash |
| `.rodata` | constantes | flash | flash |
| `.data` | variables globales initialisées | flash | RAM (recopiée au démarrage) |
| `.bss` | variables globales à 0 | — | RAM (mise à 0 au démarrage) |

Le code de démarrage : pile, recopie de `.data`, mise à zéro de `.bss`, puis `main`. Le script du linker place les sections (MEMORY, SECTIONS, `>RAM AT>FLASH`) et fournit les symboles de début et de fin.
