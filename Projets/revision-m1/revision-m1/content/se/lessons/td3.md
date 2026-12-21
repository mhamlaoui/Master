## Ex. 1 — Deux timers logiciels

> [!enonce] Énoncé — Exercice 1
> Que fait le programme suivant ?
>
> ```c
> #define LED_BUILTIN_PIN 4
> TimerHandle_t timerLed, timerTrace;
> int ledState = 1;
>
> void toggleLed(TimerHandle_t xTimer) {
>     ledState = ledState ^ 1;
>     digitalWrite(LED_BUILTIN_PIN, ledState);
> }
>
> void traceCount(TimerHandle_t xTimer) {
>     int timerCount = (int) pvTimerGetTimerID(xTimer);
>     Serial.printf("timerCount = %08d \n\r", timerCount++);
>     vTimerSetTimerID(xTimer, (void *) timerCount);
> }
>
> void setup(void) {
>     pinMode(LED_BUILTIN_PIN, OUTPUT);
>     Serial.begin(115200);
>     sleep(2);
>     Serial.printf("[ Timers ] \n\n\r");
>     timerTrace = xTimerCreate("TimerTrace", pdMS_TO_TICKS(500), pdTRUE,
>                               (void *) 0,      /* ID utilisé comme compteur, initialisé à 0 */
>                               traceCount);     /* fonction de rappel */
>     timerLed   = xTimerCreate("TimerLed", pdMS_TO_TICKS(200), pdTRUE,
>                               (void *) 0, toggleLed);
>     xTimerStart(timerTrace, 0);
>     xTimerStart(timerLed, 0);
> }
>
> void loop() { }
> ```

```c
TimerHandle_t timerLed, timerTrace;
int ledState = 1;

void toggleLed(TimerHandle_t xTimer) {
    ledState = ledState ^ 1;                               // inverse l'état
    digitalWrite(LED_BUILTIN_PIN, ledState);
}

void traceCount(TimerHandle_t xTimer) {
    int timerCount = (int) pvTimerGetTimerID(xTimer);     // l'ID sert de compteur
    Serial.printf("timerCount = %08d \n\r", timerCount++);
    vTimerSetTimerID(xTimer, (void *) timerCount);
}

void setup(void) {
    pinMode(LED_BUILTIN_PIN, OUTPUT);
    Serial.begin(115200);
    sleep(2);
    timerTrace = xTimerCreate("TimerTrace", pdMS_TO_TICKS(500), pdTRUE, (void *) 0, traceCount);
    timerLed   = xTimerCreate("TimerLed",   pdMS_TO_TICKS(200), pdTRUE, (void *) 0, toggleLed);
    xTimerStart(timerTrace, 0);
    xTimerStart(timerLed, 0);
}
void loop() { }
```

**Ce qu’il fait** : après 2 s et l’affichage « [ Timers ] », deux **timers logiciels périodiques** (`pdTRUE` = *auto-reload*) :

| Timer | Période | Action |
|---|---|---|
| TimerLed | 200 ms | inverse la LED : **clignotement à 2,5 Hz** (période complète 400 ms) |
| TimerTrace | 500 ms | affiche `timerCount = 00000000`, puis `00000001`, `00000002`… (2 lignes par seconde) |

- **L’ID du timer** (`void *`, initialisé à 0) sert de **compteur persistant** entre deux appels : on le lit avec `pvTimerGetTimerID`, on l’incrémente, on le réécrit avec `vTimerSetTimerID`. `timerCount++` est une **post-incrémentation** : on affiche l’ancienne valeur.
- Les callbacks ne sont pas des interruptions : ils s’exécutent dans la **tâche démon des timers** (*Tmr Svc*, priorité `configTIMER_TASK_PRIORITY`), un par un. Ils doivent être **courts** et **ne jamais bloquer** (pas de `vTaskDelay`, pas d’attente sur une file pleine), sinon ils retardent tous les autres timers.
- Les commandes (`xTimerStart`…) passent par la **file de commandes** du démon ; le 2ᵉ argument est le temps d’attente si cette file est pleine (0 ici).
- Une fois les timers lancés, `setup` se termine et `loop` est vide : tout le travail est fait par le démon, sans tâche dédiée.

> [!warn] Portabilité du cast
> Convertir un `int` en `void *` fonctionne sur l’ESP32 (pointeurs de 32 bits) ; de façon portable, on passe par `intptr_t`. `sleep(2)` bloque `setup` 2 s (comme `vTaskDelay(pdMS_TO_TICKS(2000))`).

## Ex. 2 — Producteur et consommateur avec une file

> [!enonce] Énoncé — Exercice 2
> Que fait le programme suivant ?
>
> ```c
> #define LED_EXT_PIN 4            /* LED rouge externe */
> #define DATA_LENGTH 32
> char data[DATA_LENGTH];
> QueueHandle_t queue;
>
> struct message {                 /* message échangé dans la file */
>     char count;
>     char *pData;
> };
>
> void taskDataGen(void *pvParameters) {
>     char cnt = 0;
>     struct message dataToSend;
>     while (1) {
>         vTaskDelay(10);
>         for (int k = 0; k < 3; k++) {          /* trois envois à la suite */
>             dataToSend.count = cnt;
>             dataToSend.pData = &data[cnt++ % DATA_LENGTH];
>             xQueueSend(queue, (void *) &dataToSend, (TickType_t) 100);
>         }
>     }
> }
>
> void taskDataConsum(void *pvParameters) {
>     int ledState = 1;
>     struct message dataReceived;
>     while (1) {
>         xQueueReceive(queue, &dataReceived, 1000);
>         printf("Data received [ Count: %03d ] [Data: %c ]\n\r",
>                dataReceived.count, *(char *) dataReceived.pData);
>         for (int x = 0; x < 2; x++) {
>             ledState = ledState ^ 1;
>             digitalWrite(LED_EXT_PIN, ledState);
>             vTaskDelay(2);
>         }
>     }
> }
>
> void setup() {
>     pinMode(LED_EXT_PIN, OUTPUT);
>     Serial.begin(115200);
>     sleep(2);
>     Serial.printf("[ Queues ] \n\n\r");
>     for (int x = 0; x < DATA_LENGTH; x++) data[x] = 'A' + x;
>     queue = xQueueCreate(10, sizeof(struct message));
>     xTaskCreate(taskDataConsum, "DataConsumer",  4096, NULL, 1, NULL);
>     xTaskCreate(taskDataGen,    "DataGenerator", 4096, NULL, 1, NULL);
> }
>
> void loop() { }
> ```
>
> (Dans l’original, les trois envois sont écrits à la suite, sans boucle.)

```c
#define DATA_LENGTH 32
char data[DATA_LENGTH];                          // 'A', 'B', … 'Z', '[', '\', ']', '^', '_', '`'
QueueHandle_t queue;
struct message { char count; char *pData; };

void taskDataGen(void *pvParameters) {
    char cnt = 0;
    struct message dataToSend;
    while (1) {
        vTaskDelay(10);
        // trois fois de suite :
        dataToSend.count = cnt;
        dataToSend.pData = &data[cnt++ % DATA_LENGTH];
        xQueueSend(queue, (void *) &dataToSend, (TickType_t) 100);
        // … (×3)
    }
}

void taskDataConsum(void *pvParameters) {
    int ledState = 1;
    struct message dataReceived;
    while (1) {
        xQueueReceive(queue, &dataReceived, 1000);
        printf("Data received [ Count: %03d ] [Data: %c ]\n\r",
               dataReceived.count, *(char *) dataReceived.pData);
        for (int x = 0; x < 2; x++) {             // deux inversions : une impulsion
            ledState = ledState ^ 1;
            digitalWrite(LED_EXT_PIN, ledState);
            vTaskDelay(2);
        }
    }
}
// setup : data[x] = 'A' + x ; queue = xQueueCreate(10, sizeof(struct message)) ;
//         consommateur puis producteur, priorité 1
```

**Ce qu’il fait** : le producteur envoie, toutes les 10 ticks, **3 messages** contenant un compteur et un **pointeur** vers une lettre du tableau `data` ; le consommateur affiche `Data received [ Count: 000 ] [Data: A ]`, puis `001 B`, `002 C`… (les lettres reviennent à `A` après le 32ᵉ caractère, `` ` ``), et fait une courte impulsion sur la LED (2 inversions de 2 ticks chacune).

**La file copie la structure, pas la donnée pointée** : seul le pointeur est copié. C’est correct ici parce que `data` est **globale** et **jamais modifiée** ; avec un tampon local ou réécrit, le consommateur lirait une donnée périmée ou détruite.

**Débits** (tick de 1 ms) :

| | Débit |
|---|---|
| producteur | 3 messages / 10 ticks = **300 msg/s** |
| consommateur | au moins 4 ticks par message (2 × `vTaskDelay(2)`) + l’affichage : **≤ 250 msg/s** |

Le consommateur est plus lent : la file (10 places) **se remplit**, puis `xQueueSend` **bloque** le producteur (jusqu’à 100 ticks) ; une place se libère toutes les 4 ticks environ, donc pas d’échec en pratique : le **débit global est fixé par le consommateur**. La file sert de tampon et de régulation (contre-pression).

> [!warn] Trois défauts
> - **Retour de `xQueueReceive` non vérifié** : en cas de timeout (1 000 ticks sans message), on afficherait l’ancien message, et au tout premier tour `dataReceived.pData` n’est pas initialisé : déréférencer ce pointeur peut planter.
> - **`char cnt`** : il déborde après 127 (si `char` est signé) ou 255 ; avec un `char` signé, `cnt % 32` devient **négatif** et l’index sort du tableau. Utiliser `uint8_t` ou un `unsigned`.
> - Le retour de `xQueueSend` n’est pas vérifié non plus (message perdu en silence après 100 ticks d’attente).

```c
if (xQueueReceive(queue, &dataReceived, pdMS_TO_TICKS(1000)) == pdTRUE) {
    printf("Data received [ Count: %03u ] [Data: %c ]\n", dataReceived.count, *dataReceived.pData);
} else {
    printf("Aucune donnée depuis 1 s\n");
}
```

> [!exam] À retenir
> - `xTimerCreate(nom, période, auto-reload, ID, callback)` ; callbacks dans la tâche démon : courts, non bloquants ; l’ID peut servir de compteur.
> - Une file copie les structures **par valeur** : un pointeur copié désigne toujours la même donnée.
> - Consommateur plus lent : la file se remplit et bloque le producteur (régulation).
> - Toujours tester le retour de `xQueueReceive` / `xQueueSend` ; attention aux débordements de `char`.
