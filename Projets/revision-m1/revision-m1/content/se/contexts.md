@@ id=annale-inversion title="Annale 2023, exercice 1 : sémaphore et priorités"
Trois tâches FreeRTOS : L (priorité 1) et H (priorité 3) prennent le même verrou ; M (priorité 2) n’y touche pas.

```c
static SemaphoreHandle_t lock;
TickType_t cs_wait  = 250;     // durée de la section critique (ms)
TickType_t med_wait = 5000;    // durée du travail de M (ms)

void doTaskL(void *parameters) {          // priorité 1
    TickType_t timestamp;
    while (1) {
        xSemaphoreTake(lock, portMAX_DELAY);
        timestamp = xTaskGetTickCount() * portTICK_PERIOD_MS;
        while ((xTaskGetTickCount() * portTICK_PERIOD_MS) - timestamp < cs_wait);   // 250 ms
        xSemaphoreGive(lock);
        vTaskDelay(500 / portTICK_PERIOD_MS);
    }
}
void doTaskM(void *parameters) {          // priorité 2 : ne touche pas au verrou
    TickType_t timestamp;
    while (1) {
        timestamp = xTaskGetTickCount() * portTICK_PERIOD_MS;
        while ((xTaskGetTickCount() * portTICK_PERIOD_MS) - timestamp < med_wait);  // 5 s
        vTaskDelay(500 / portTICK_PERIOD_MS);
    }
}
void doTaskH(void *parameters) { /* comme L, priorité 3 */ }

void setup() {
    lock = xSemaphoreCreateBinary();
    xSemaphoreGive(lock);                                  // ligne 37
    xTaskCreate(doTaskL, "Task L", 1024, NULL, 1, NULL);
    vTaskDelay(1 / portTICK_PERIOD_MS);
    xTaskCreate(doTaskH, "Task H", 1024, NULL, 3, NULL);
    xTaskCreate(doTaskM, "Task M", 1024, NULL, 2, NULL);
    vTaskDelete(NULL);                                     // supprime la tâche setup/loop
}
```

@@ id=annale-interphone title="Annale 2023, exercice 3 : l’interphone"
Un interphone d’immeuble dispose d’un afficheur 1 ligne, de 3 boutons **haut** (PIN 3), **bas** (PIN 4) et **sonnette** (PIN 5), d’une LED RGB (PIN 7), d’un buzzer et d’un relais d’ouverture de porte (PIN 8).

Fonctionnement :
- interphone inutilisé : afficheur éteint ;
- un appui sur « haut » ou « bas » allume l’afficheur, qui montre le nom du premier occupant ; « haut » et « bas » font ensuite défiler la liste ;
- en butée (déjà au premier nom et « haut », ou au dernier et « bas ») : LED rouge et buzzer une fois pendant 1 s ;
- appui sur la sonnette : rien si l’afficheur est éteint ; sinon on appelle l’occupant affiché, le buzzer sonne en cycle 1 s actif / 500 ms inactif répété 3 fois, la LED passe au vert ;
- si l’appel renvoie `true`, la LED reste verte et on ouvre la porte (niveau 1 sur la PIN du relais) ; sinon LED rouge pendant 2 s puis extinction de l’interphone.

Fonctions disponibles :

```c
void afficheur_switch(bool etat);        // allume (true) ou éteint l’afficheur
void afficheur_texte(char *texte);       // affiche au plus 32 caractères
void buzzer_bip(bool etat);              // le buzzer bipe si etat = true
void LED_RGB(uint8_t rouge, uint8_t vert, uint8_t bleu);  // (0,0,0) éteint
bool appel_occupant(uint8_t numero);     // sonne chez l’occupant n° numero, renvoie true s’il ouvre
```

Les noms des occupants sont dans un tableau de chaînes (« Monsieur Durand », « Madame Dupont », « Cabinet dentiste »…).
@@ id=td1-mutex title="TD 1, question 7 : deux mutex, deux tâches"
Soit le programme suivant. Décrire le fonctionnement des tâches à l’aide d’un chronogramme. Tout fonctionne-t-il bien ?

```c
#define APPCPU 1
static SemaphoreHandle_t mutex_1;
static SemaphoreHandle_t mutex_2;

void doTaskA(void *parameters) {
    while (1) {
        xSemaphoreTake(mutex_1, portMAX_DELAY);
        vTaskDelay(1 / portTICK_PERIOD_MS);
        xSemaphoreTake(mutex_2, portMAX_DELAY);
        vTaskDelay(500 / portTICK_PERIOD_MS);
        xSemaphoreGive(mutex_2);
        xSemaphoreGive(mutex_1);
        vTaskDelay(500 / portTICK_PERIOD_MS);
    }
}

void doTaskB(void *parameters) {
    while (1) {
        xSemaphoreTake(mutex_2, portMAX_DELAY);
        vTaskDelay(1 / portTICK_PERIOD_MS);
        xSemaphoreTake(mutex_1, portMAX_DELAY);
        vTaskDelay(500 / portTICK_PERIOD_MS);
        xSemaphoreGive(mutex_1);
        xSemaphoreGive(mutex_2);
        vTaskDelay(500 / portTICK_PERIOD_MS);
    }
}

void setup() {
    mutex_1 = xSemaphoreCreateMutex();
    mutex_2 = xSemaphoreCreateMutex();
    xTaskCreatePinnedToCore(doTaskA, "Task A", 1024, NULL, 2, NULL, APPCPU);
    xTaskCreatePinnedToCore(doTaskB, "Task B", 1024, NULL, 1, NULL, APPCPU);
    vTaskDelete(NULL);
}

void loop() { }
```

@@ id=td1-horloge title="TD 1, question 6 : l’horloge ESP32 avec écran partagé"
Un ESP32 est installé dans un boîtier avec :

- un écran LCD de deux lignes de 16 caractères, qui affiche en permanence un tampon de 32 caractères ; `void write_screen(char *buffer);` met à jour ce tampon ;
- une LED rouge sur une broche GPIO en sortie ;
- un bouton poussoir sur une broche GPIO en entrée.

Travail de l’ESP32 :

- l’heure HH:MM s’affiche sur la seconde ligne, mise à jour toutes les minutes ;
- l’appui sur le bouton allume la LED pendant 3 s, affiche « START WORK » sur la première ligne et déclenche la tâche `task_work()` ;
- l’écran doit afficher les messages de `task_work()` sur la ligne 1 tout en continuant à afficher l’heure sur la ligne 2 ;
- le travail de `task_work()` peut prendre plusieurs minutes.

Définir l’organisation FreeRTOS :

(a) La mise à jour de l’écran peut-elle créer des conflits ? Lesquels ?

(b) Comment gérer le lien entre le bouton et la LED ? Y a-t-il des risques ?

(c) Comment déclencher `task_work()` avec l’appui sur le bouton ?

(d) Comment bloquer la prise en compte du bouton tant que `task_work()` s’exécute ?

(e) Comment gérer la mise à jour de l’heure ?

(f) Avec quels éléments de FreeRTOS gérer les composants matériels et leurs interactions ?

@@ id=td2-tampon title="TD 2, exercice 2 : un tampon partagé pour l’affichage"
Soit l’application FreeRTOS suivante :

```c
#define TAILLEMAX 85
char buffer[TAILLEMAX];
volatile int rang_buffer = 0;          /* (1) */
volatile bool a_afficher = false;

void printDirect(void *parameters) {
    int nb_messages = 0;
    char buffer_tache[128];
    int taille_message = 0;
    while (1) {
        sprintf(buffer_tache, "[Depuis 1 message %d]", ++nb_messages);
        taille_message = strlen(buffer_tache);
        if ((TAILLEMAX - rang_buffer) > taille_message) {
            strncpy(&buffer[rang_buffer], buffer_tache, taille_message);
            rang_buffer += taille_message;
        } else {
            strncpy(&buffer[rang_buffer], buffer_tache, TAILLEMAX - rang_buffer);
            rang_buffer = TAILLEMAX - 1;
        }
        vTaskDelay(1000 / portTICK_PERIOD_MS);
    }
}

/* printDirect2 : identique, avec "[Depuis 2 message %d]" et un délai de 500 ms */

void printBuffer(void *parameters) {
    while (1) {
        if (rang_buffer == (TAILLEMAX - 1)) {
            buffer[rang_buffer] = '\0';
            if (rang_buffer != 0) Serial.println(buffer);
            rang_buffer = 0;
            a_afficher = false;
        }
    }
}

void setup() {
    Serial.begin(115200);
    xTaskCreate(printDirect,  "Tache 1",        2048, NULL, 1, NULL);
    xTaskCreate(printDirect2, "Tache 2",        2048, NULL, 1, NULL);
    xTaskCreate(printBuffer,  "Print Messages", 1024, NULL, 1, NULL);
}

void loop() { }
```

(a) À quoi sert le `volatile` (1) ?

(b) Décrire le fonctionnement.

(c) Est-il correct ?

(d) Est-il efficace ?

(e) Proposer une meilleure version avec les outils de FreeRTOS.

@@ id=td3-timers title="TD 3, exercice 1 : deux timers logiciels"
Que fait le programme suivant ?

```c
#define LED_BUILTIN_PIN 4
TimerHandle_t timerLed, timerTrace;
int ledState = 1;

void toggleLed(TimerHandle_t xTimer) {
    ledState = ledState ^ 1;
    digitalWrite(LED_BUILTIN_PIN, ledState);
}

void traceCount(TimerHandle_t xTimer) {
    int timerCount = (int) pvTimerGetTimerID(xTimer);
    Serial.printf("timerCount = %08d \n\r", timerCount++);
    vTimerSetTimerID(xTimer, (void *) timerCount);
}

void setup(void) {
    pinMode(LED_BUILTIN_PIN, OUTPUT);
    Serial.begin(115200);
    sleep(2);
    Serial.printf("[ Timers ] \n\n\r");
    timerTrace = xTimerCreate("TimerTrace", pdMS_TO_TICKS(500), pdTRUE,
                              (void *) 0,      /* ID utilisé comme compteur, initialisé à 0 */
                              traceCount);     /* fonction de rappel */
    timerLed   = xTimerCreate("TimerLed", pdMS_TO_TICKS(200), pdTRUE,
                              (void *) 0, toggleLed);
    xTimerStart(timerTrace, 0);
    xTimerStart(timerLed, 0);
}

void loop() { }
```

@@ id=td3-file title="TD 3, exercice 2 : producteur et consommateur avec une file"
Que fait le programme suivant ?

```c
#define LED_EXT_PIN 4            /* LED rouge externe */
#define DATA_LENGTH 32
char data[DATA_LENGTH];
QueueHandle_t queue;

struct message {                 /* message échangé dans la file */
    char count;
    char *pData;
};

void taskDataGen(void *pvParameters) {
    char cnt = 0;
    struct message dataToSend;
    while (1) {
        vTaskDelay(10);
        for (int k = 0; k < 3; k++) {          /* trois envois à la suite */
            dataToSend.count = cnt;
            dataToSend.pData = &data[cnt++ % DATA_LENGTH];
            xQueueSend(queue, (void *) &dataToSend, (TickType_t) 100);
        }
    }
}

void taskDataConsum(void *pvParameters) {
    int ledState = 1;
    struct message dataReceived;
    while (1) {
        xQueueReceive(queue, &dataReceived, 1000);
        printf("Data received [ Count: %03d ] [Data: %c ]\n\r",
               dataReceived.count, *(char *) dataReceived.pData);
        for (int x = 0; x < 2; x++) {
            ledState = ledState ^ 1;
            digitalWrite(LED_EXT_PIN, ledState);
            vTaskDelay(2);
        }
    }
}

void setup() {
    pinMode(LED_EXT_PIN, OUTPUT);
    Serial.begin(115200);
    sleep(2);
    Serial.printf("[ Queues ] \n\n\r");
    for (int x = 0; x < DATA_LENGTH; x++) data[x] = 'A' + x;
    queue = xQueueCreate(10, sizeof(struct message));
    xTaskCreate(taskDataConsum, "DataConsumer",  4096, NULL, 1, NULL);
    xTaskCreate(taskDataGen,    "DataGenerator", 4096, NULL, 1, NULL);
}

void loop() { }
```

(Dans l’original, les trois envois sont écrits à la suite, sans boucle.)
