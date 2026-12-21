## Rappels

- Les tâches FreeRTOS partagent la **même mémoire** : lire – modifier – écrire une variable globale sans protection est une **condition de course**.
- **Section critique** : code accédant à une ressource partagée, exécuté par une seule tâche à la fois ; protégée par un **mutex** (`xSemaphoreTake` / `xSemaphoreGive`).
- **`volatile`** interdit au compilateur de garder une variable en registre : chaque accès se fait en mémoire. Il ne protège **rien** contre les accès concurrents (`x++` reste lire-ajouter-écrire).
- « Ne communiquez pas en partageant de la mémoire ; partagez la mémoire en communiquant » : une **file** supprime à la fois les courses et l’attente active.

## Ex. 1 — Deux tâches qui incrémentent une variable

> [!enonce] Énoncé — Exercice 1
> Soit l’application suivante :
>
> ```c
> static int shared_var = 0;
>
> void incTask(void *parameters) {
>     int local_var;
>     while (1) {
>         local_var = shared_var;
>         local_var++;
>         vTaskDelay(random(100, 500) / portTICK_PERIOD_MS);
>         shared_var = local_var;
>         Serial.println(shared_var);
>     }
> }
>
> void setup() {
>     randomSeed(analogRead(0));
>     Serial.begin(115200);
>     vTaskDelay(1000 / portTICK_PERIOD_MS);
>     xTaskCreate(incTask, "Task 1", 1024, NULL, 1, NULL);
>     xTaskCreate(incTask, "Task 2", 1024, NULL, 1, NULL);
>     vTaskDelete(NULL);
> }
>
> void loop() { }
> ```
>
> (a) Fonctionne-t-elle correctement ? Expliquer ce qui se passe.
>
> (b) Comment la corriger ?
>
> (c) Donner le code de la correction.

```c
static int shared_var = 0;
void incTask(void *parameters) {
    int local_var;
    while (1) {
        local_var = shared_var;
        local_var++;
        vTaskDelay(random(100, 500) / portTICK_PERIOD_MS);
        shared_var = local_var;
        Serial.println(shared_var);
    }
}
// setup : deux xTaskCreate(incTask, …, 1, …), puis vTaskDelete(NULL)
```

**a. Non.** Trace réelle : 1, 1, 2, 3, 4, 3, 4, 5, 6, 5, 7, 6… : doublons, **mises à jour perdues** et même **retours en arrière**. Pendant le délai entre la lecture et l’écriture, l’autre tâche lit l’ancienne valeur ; chacune écrase ensuite le travail de l’autre (*lost update*) ; avec des délais aléatoires, une valeur ancienne peut être écrite après une plus récente.

> [!warn] Un bug rare est pire
> Sans `vTaskDelay`, l’erreur devient rare mais reste possible (fin de tranche de temps, interruption, second cœur de l’ESP32) : elle passe les tests.

**b–c.** Faire de « lire – modifier – écrire » une section critique, avec un mutex **créé avant les tâches** :

```c
static SemaphoreHandle_t mutex;
void incTask(void *parameters) {
    int local_var;
    while (1) {
        xSemaphoreTake(mutex, portMAX_DELAY);       // début de section critique
        local_var = shared_var;
        local_var++;
        vTaskDelay(random(100, 500) / portTICK_PERIOD_MS);
        shared_var = local_var;
        Serial.println(shared_var);
        xSemaphoreGive(mutex);                      // fin de section critique
        vTaskDelay(1 / portTICK_PERIOD_MS);         // laisse l'autre tâche prendre le mutex
    }
}
// setup : mutex = xSemaphoreCreateMutex(); AVANT les xTaskCreate
```

Les valeurs se suivent alors 1, 2, 3… Le `vTaskDelay(1)` évite qu’une tâche reprenne aussitôt le mutex. Garder le mutex pendant le délai **sérialise** les deux tâches : une section critique doit être la plus courte possible (ici le délai est entre lecture et écriture, il en fait partie). Variantes : une tâche **propriétaire** de la variable alimentée par une file, ou `taskENTER_CRITICAL` / `portENTER_CRITICAL(&mux)` autour d’un simple `shared_var++` sans délai.

## Ex. 2 — Un tampon partagé pour l’affichage

> [!enonce] Énoncé — Exercice 2
> Soit l’application FreeRTOS suivante :
>
> ```c
> #define TAILLEMAX 85
> char buffer[TAILLEMAX];
> volatile int rang_buffer = 0;          /* (1) */
> volatile bool a_afficher = false;
>
> void printDirect(void *parameters) {
>     int nb_messages = 0;
>     char buffer_tache[128];
>     int taille_message = 0;
>     while (1) {
>         sprintf(buffer_tache, "[Depuis 1 message %d]", ++nb_messages);
>         taille_message = strlen(buffer_tache);
>         if ((TAILLEMAX - rang_buffer) > taille_message) {
>             strncpy(&buffer[rang_buffer], buffer_tache, taille_message);
>             rang_buffer += taille_message;
>         } else {
>             strncpy(&buffer[rang_buffer], buffer_tache, TAILLEMAX - rang_buffer);
>             rang_buffer = TAILLEMAX - 1;
>         }
>         vTaskDelay(1000 / portTICK_PERIOD_MS);
>     }
> }
>
> /* printDirect2 : identique, avec "[Depuis 2 message %d]" et un délai de 500 ms */
>
> void printBuffer(void *parameters) {
>     while (1) {
>         if (rang_buffer == (TAILLEMAX - 1)) {
>             buffer[rang_buffer] = '\0';
>             if (rang_buffer != 0) Serial.println(buffer);
>             rang_buffer = 0;
>             a_afficher = false;
>         }
>     }
> }
>
> void setup() {
>     Serial.begin(115200);
>     xTaskCreate(printDirect,  "Tache 1",        2048, NULL, 1, NULL);
>     xTaskCreate(printDirect2, "Tache 2",        2048, NULL, 1, NULL);
>     xTaskCreate(printBuffer,  "Print Messages", 1024, NULL, 1, NULL);
> }
>
> void loop() { }
> ```
>
> (a) À quoi sert le `volatile` (1) ?
>
> (b) Décrire le fonctionnement.
>
> (c) Est-il correct ?
>
> (d) Est-il efficace ?
>
> (e) Proposer une meilleure version avec les outils de FreeRTOS.

Deux producteurs (`printDirect` toutes les 1 000 ms, `printDirect2` toutes les 500 ms) copient « [Depuis n message k] » dans `buffer[85]` à la position `rang_buffer` ; si le message ne tient plus, ils copient ce qui rentre et mettent `rang_buffer = 84` (signal « plein »). Le consommateur `printBuffer` boucle sur `if (rang_buffer == 84)`, termine la chaîne, l’affiche et remet à 0. Trois tâches de priorité 1.

**a. `volatile`** : `printBuffer` ne modifie pas `rang_buffer` tant que la condition est fausse ; sans `volatile`, le compilateur pourrait la lire **une fois** avant la boucle et ne jamais voir le tampon se remplir.

**c. Correct ? Non.**

1. messages **tronqués** en fin de ligne (« [Dep ») ;
2. messages **perdus** : entre le signal 84 et la réaction de l’afficheur, l’autre producteur copie 1 caractère à la position 84 et remet 84 ;
3. course **entre producteurs** sur `rang_buffer` (lu, utilisé, puis mis à jour sans protection) ;
4. course **avec le consommateur**, qui peut remettre 0 pendant une copie ;
5. le tampon est **lu pendant qu’on l’écrit** (`Serial.println` est lent) ;
6. `a_afficher` ne sert à rien (code mort).

`volatile` ne corrige aucun de ces points : il faut une exclusion mutuelle.

**d. Efficace ? Non.** `printBuffer` fait de l’**attente active** : elle consomme toute sa tranche de temps et ralentit les producteurs ; sur ESP32, la tâche **idle** ne tourne plus et le **task watchdog** redémarre la carte ; le processeur ne dort jamais ; un message peut attendre 2 s avant affichage.

**e. Avec une file de messages**

```c
#define TAILLEMAX 85
#define TAILLE_MSG 32
typedef struct { char texte[TAILLE_MSG]; } message_t;
typedef struct { int numero; int periode_ms; } param_t;
static QueueHandle_t file_messages;                 // seule donnée partagée, thread-safe

void producteur(void *parametres) {
    param_t *p = (param_t *) parametres;
    int nb = 0;
    message_t msg;
    while (1) {
        snprintf(msg.texte, TAILLE_MSG, "[Depuis %d message %d]", p->numero, ++nb);
        if (xQueueSend(file_messages, &msg, pdMS_TO_TICKS(100)) != pdTRUE)
            Serial.println("file pleine : message perdu");     // on le sait, au moins
        vTaskDelay(pdMS_TO_TICKS(p->periode_ms));
    }
}

void afficheur(void *parametres) {
    char ligne[TAILLEMAX];                          // tampon PRIVÉ
    int rang = 0;
    message_t msg;
    while (1) {
        xQueueReceive(file_messages, &msg, portMAX_DELAY);    // bloquée, 0 % de CPU
        int taille = strlen(msg.texte);
        if (rang + taille > TAILLEMAX - 1) {        // ne coupe jamais un message
            ligne[rang] = '\0';
            Serial.println(ligne);
            rang = 0;
        }
        memcpy(&ligne[rang], msg.texte, taille);
        rang += taille;
    }
}

static param_t p1 = {1, 1000}, p2 = {2, 500};
void setup() {
    Serial.begin(115200);
    file_messages = xQueueCreate(10, sizeof(message_t));
    xTaskCreate(producteur, "Tache 1", 2048, &p1, 1, NULL);
    xTaskCreate(producteur, "Tache 2", 2048, &p2, 1, NULL);
    xTaskCreate(afficheur, "Print Messages", 2048, NULL, 1, NULL);
}
```

Tous les messages arrivent, entiers et dans l’ordre. La file **copie** les données et gère l’exclusion mutuelle ; `xQueueReceive` **bloque** sans consommer de CPU ; un échec de `xQueueSend` est **signalé**. Alternatives : *message buffer* (`xMessageBufferCreate`, messages de taille variable) ou mutex + notification.

> [!exam] À retenir
> - Lire/modifier/écrire non protégé : doublons, pertes, retours en arrière ; correction : mutex créé avant les tâches, section critique courte.
> - `volatile` : contre les optimisations du compilateur, pas contre la concurrence.
> - Attente active : CPU à 100 %, idle affamée, watchdog ESP32.
> - File de messages : copie, thread-safe, réception bloquante ; vérifier le retour de `xQueueSend` / `xSemaphoreTake`.
