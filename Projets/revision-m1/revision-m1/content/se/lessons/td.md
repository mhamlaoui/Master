## Questions de cours

### 1. Timers matériels

> [!enonce] Énoncé — Question 1
> (a) Pourquoi disposer de *timers* matériels est-il intéressant ?
>
> (b) Quel intérêt par rapport à une tâche FreeRTOS ?

**a. Pourquoi un timer matériel est-il intéressant ?** Il compte **indépendamment du CPU**, au rythme d’une horloge précise (résolution de l’ordre de la µs, voire du cycle). Il déclenche une **interruption** à l’instant exact voulu, génère un PWM ou mesure une impulsion, sans consommer de temps processeur ni dépendre de l’ordonnanceur.

**b. Par rapport à une tâche FreeRTOS ?** Une tâche (ou un timer logiciel) a la résolution du **tick** (1 ms), et son instant de réveil dépend des **priorités** et de la charge : *jitter*. L’ISR d’un timer matériel passe **devant toutes les tâches**. En revanche, les timers matériels sont **peu nombreux** (4 sur l’ESP32) alors que les timers logiciels sont illimités. La bonne combinaison : timer matériel + ISR courte qui **délègue** le traitement à une tâche.

### 2. Un port série sur un IoT ?

> [!enonce] Énoncé — Question 2
> La présence d’un port série est-elle toujours nécessaire sur un objet connecté (IoT) ? Donner des arguments pour et contre.

| Pour | Contre |
|---|---|
| débogage, journaux, console de secours | **surface d’attaque** : un accès physique donne souvent une console privilégiée, permet d’extraire ou de reflasher le firmware |
| flasher le firmware en usine | broches, composants et énergie en plus sur des millions d’unités |
| fonctionne sans réseau, très simple | inutile en production si l’OTA et la journalisation réseau existent |

En pratique : présent sur les cartes de développement, **désactivé ou protégé** (mot de passe, fusibles) en production.

### 3. Mêmes instructions sur toute la gamme ARM et RISC-V ?

> [!enonce] Énoncé — Question 3
> (a) Les processeurs ARM et RISC-V disposent-ils des mêmes instructions sur toute leur gamme ?
>
> (b) Comment est-ce géré ?

**Non.** Les deux architectures définissent une **base** et des **extensions optionnelles** : RISC-V `RV32I` + M, A, F, D, C, V… (un MCU `RV32IMC` n’a pas de flottants) ; ARM en profils A, R et M, avec Thumb, FPU, DSP, NEON optionnels.

**Gestion** : on indique la cible au **compilateur** (`-march`, `-mcpu`, `-mfpu`), qui n’émet que les instructions disponibles ; des bibliothèques **émulent** le reste (division, flottants logiciels) ; une instruction absente provoque une **exception** « instruction indéfinie » dont le handler peut l’émuler ; le logiciel peut interroger les extensions présentes (registre `misa` en RISC-V, registres d’identification en ARM).

### 4. Une tâche qui ne sert que plus tard

> [!enonce] Énoncé — Question 4
> (a) Si une tâche FreeRTOS doit démarrer plus tard dans la vie du système, faut-il la créer au démarrage ? Pourquoi ?
>
> (b) Comment l’activer au moment où on en a besoin ?

**a. Faut-il la créer au démarrage ?** Ce n’est pas obligatoire, mais c’est **préférable** en embarqué : la mémoire (pile, TCB) est réservée une fois pour toutes, on sait dès le démarrage si elle tient en RAM, et on évite les allocations dynamiques tardives (fragmentation du tas, échec d’allocation en pleine exploitation).

**b. Comment l’activer au bon moment ?** Elle démarre **bloquée** sur un sémaphore, une file ou une notification (`ulTaskNotifyTake(pdTRUE, portMAX_DELAY)`), et on la réveille avec `xTaskNotifyGive(handle)` ou `xSemaphoreGive`. Autre possibilité : la créer puis `vTaskSuspend(handle)`, et `vTaskResume(handle)` le moment venu. Dernière option, la créer à ce moment avec `xTaskCreate`.

### 5. Entrelacer T1, T2, T3

> [!enonce] Énoncé — Question 5
> (a) Comment entrelacer l’exécution de plusieurs tâches $T_1$, $T_2$, $T_3$ qui s’exécutent indéfiniment ?
>
> (b) Comment faire si l’on veut en plus contrôler l’ordre de passage, par exemple $T_1 \to T_2 \to T_3 \to T_1 \to T_2 \to \dots$ ?

**a.** Les trois tâches ont la **même priorité** : l’ordonnanceur les alterne à chaque tick (*time slicing*). Elles peuvent aussi rendre la main elles-mêmes (`vTaskDelay`, `taskYIELD`).

**b. Imposer l’ordre T1 → T2 → T3 → T1** : un **jeton** qui circule. Trois sémaphores binaires (ou notifications) : chaque tâche attend le sien, travaille, puis donne celui de la suivante. Au départ, seul le jeton de T1 est donné.

```c
SemaphoreHandle_t jeton[3];          // jeton[i] autorise la tâche i

void tache(void *p) {
    int i = (int)(intptr_t)p;        // numéro de la tâche : 0, 1 ou 2
    for (;;) {
        xSemaphoreTake(jeton[i], portMAX_DELAY);   // attendre mon tour
        travail(i);
        xSemaphoreGive(jeton[(i + 1) % 3]);        // passer la main à la suivante
    }
}

void setup() {
    for (int i = 0; i < 3; i++) jeton[i] = xSemaphoreCreateBinary();   // créés vides
    for (int i = 0; i < 3; i++) xTaskCreate(tache, "T", 2048, (void *)(intptr_t)i, 1, NULL);
    xSemaphoreGive(jeton[0]);        // T1 commence
}
```

## Exercice 6 — L’horloge ESP32 avec écran partagé

> [!enonce] Énoncé — Question 6
> Un ESP32 est installé dans un boîtier avec :
>
> - un écran LCD de deux lignes de 16 caractères, qui affiche en permanence un tampon de 32 caractères ; `void write_screen(char *buffer);` met à jour ce tampon ;
> - une LED rouge sur une broche GPIO en sortie ;
> - un bouton poussoir sur une broche GPIO en entrée.
>
> Travail de l’ESP32 :
>
> - l’heure HH:MM s’affiche sur la seconde ligne, mise à jour toutes les minutes ;
> - l’appui sur le bouton allume la LED pendant 3 s, affiche « START WORK » sur la première ligne et déclenche la tâche `task_work()` ;
> - l’écran doit afficher les messages de `task_work()` sur la ligne 1 tout en continuant à afficher l’heure sur la ligne 2 ;
> - le travail de `task_work()` peut prendre plusieurs minutes.
>
> Définir l’organisation FreeRTOS :
>
> (a) La mise à jour de l’écran peut-elle créer des conflits ? Lesquels ?
>
> (b) Comment gérer le lien entre le bouton et la LED ? Y a-t-il des risques ?
>
> (c) Comment déclencher `task_work()` avec l’appui sur le bouton ?
>
> (d) Comment bloquer la prise en compte du bouton tant que `task_work()` s’exécute ?
>
> (e) Comment gérer la mise à jour de l’heure ?
>
> (f) Avec quels éléments de FreeRTOS gérer les composants matériels et leurs interactions ?

Rappel : écran 2 × 16 caractères affichant en permanence un tampon de 32 caractères (`write_screen`), une LED, un bouton ; heure HH:MM sur la ligne 2 chaque minute ; le bouton allume la LED 3 s, affiche « START WORK » en ligne 1 et lance `task_work()`, qui peut écrire en ligne 1 pendant plusieurs minutes.

**a. Conflits sur l’écran ?** Oui : deux tâches (l’horloge pour la ligne 2, `task_work`/le bouton pour la ligne 1) modifient le **même tampon**. Si l’une est préemptée au milieu de sa mise à jour, l’autre réécrit le tampon complet : on obtient un affichage **incohérent** ou une mise à jour **perdue** (*race condition*). Le tampon est une **ressource partagée**.

**b. Bouton et LED ?** L’appui déclenche une **ISR** sur front (le bouton n’est pas surveillé par polling) qui réveille une tâche (sémaphore ou notification) ; l’extinction après 3 s est confiée à un **timer logiciel one-shot** (ou à un `vTaskDelay` dans une tâche dédiée), **jamais** à une attente dans l’ISR. Risques : les **rebonds** (plusieurs interruptions pour un appui → anti-rebond), un nouvel appui pendant les 3 s (`xTimerReset` relance la durée), une ISR trop longue.

**c. Déclencher `task_work` ?** Elle est créée au démarrage et attend sur `ulTaskNotifyTake(pdTRUE, portMAX_DELAY)` ; le gestionnaire du bouton fait `xTaskNotifyGive(handle_work)` (`vTaskNotifyGiveFromISR` depuis l’ISR).

**d. Ignorer le bouton pendant le travail ?** Un état « occupé » : le gestionnaire du bouton ne notifie que si `task_work` est en attente (drapeau positionné par `task_work`, ou `eTaskGetState(handle_work) == eBlocked`). On peut aussi détacher l’interruption pendant le travail et la rattacher à la fin. Attention : une notification reçue pendant le travail serait mémorisée et relancerait immédiatement le travail ; il faut l’effacer à la fin (`xTaskNotifyStateClear`, `ulTaskNotifyValueClear`) avant de se remettre en attente.

**e. Mise à jour de l’heure ?** Une tâche périodique avec **`vTaskDelayUntil`** (60 000 ms, sans dérive, contrairement à `vTaskDelay`) ou un **timer logiciel auto-reload** de 60 s. L’heure vient de la RTC ou de NTP ; il est judicieux de caler le premier réveil sur le changement de minute.

**f. Les éléments FreeRTOS :**

| Besoin | Élément |
|---|---|
| écran partagé | **tâche de service** « écran », seule à appeler `write_screen`, alimentée par une **file** de messages `{ligne, texte}` (ou un **mutex**, avec héritage de priorité) |
| bouton | **ISR** sur front + **notification** (ou sémaphore binaire) vers la tâche bouton |
| LED 3 s | **timer logiciel one-shot** (callback : LED éteinte) |
| `task_work` | tâche bloquée sur une **notification**, qui envoie ses messages à la file de l’écran |
| horloge | tâche avec `vTaskDelayUntil` ou **timer auto-reload** 60 s qui envoie « HH:MM » à la file de l’écran |

```c
typedef struct { uint8_t ligne; char texte[17]; } msg_ecran_t;
QueueHandle_t file_ecran;

void tache_ecran(void *p) {               // seule propriétaire du tampon
    char tampon[33];
    memset(tampon, ' ', 32); tampon[32] = '\0';
    msg_ecran_t m;
    for (;;) {
        xQueueReceive(file_ecran, &m, portMAX_DELAY);
        memcpy(tampon + 16 * m.ligne, m.texte, strnlen(m.texte, 16));   // ligne 0 ou 1
        write_screen(tampon);
    }
}
```

## Exercice 7 — Deux mutex, deux tâches

> [!enonce] Énoncé — Question 7
> Soit le programme suivant. Décrire le fonctionnement des tâches à l’aide d’un chronogramme. Tout fonctionne-t-il bien ?
>
> ```c
> #define APPCPU 1
> static SemaphoreHandle_t mutex_1;
> static SemaphoreHandle_t mutex_2;
>
> void doTaskA(void *parameters) {
>     while (1) {
>         xSemaphoreTake(mutex_1, portMAX_DELAY);
>         vTaskDelay(1 / portTICK_PERIOD_MS);
>         xSemaphoreTake(mutex_2, portMAX_DELAY);
>         vTaskDelay(500 / portTICK_PERIOD_MS);
>         xSemaphoreGive(mutex_2);
>         xSemaphoreGive(mutex_1);
>         vTaskDelay(500 / portTICK_PERIOD_MS);
>     }
> }
>
> void doTaskB(void *parameters) {
>     while (1) {
>         xSemaphoreTake(mutex_2, portMAX_DELAY);
>         vTaskDelay(1 / portTICK_PERIOD_MS);
>         xSemaphoreTake(mutex_1, portMAX_DELAY);
>         vTaskDelay(500 / portTICK_PERIOD_MS);
>         xSemaphoreGive(mutex_1);
>         xSemaphoreGive(mutex_2);
>         vTaskDelay(500 / portTICK_PERIOD_MS);
>     }
> }
>
> void setup() {
>     mutex_1 = xSemaphoreCreateMutex();
>     mutex_2 = xSemaphoreCreateMutex();
>     xTaskCreatePinnedToCore(doTaskA, "Task A", 1024, NULL, 2, NULL, APPCPU);
>     xTaskCreatePinnedToCore(doTaskB, "Task B", 1024, NULL, 1, NULL, APPCPU);
>     vTaskDelete(NULL);
> }
>
> void loop() { }
> ```

```c
// Tâche A (priorité 2)              // Tâche B (priorité 1)
Take(mutex_1);                       Take(mutex_2);
vTaskDelay(1 ms);                    vTaskDelay(1 ms);
Take(mutex_2);                       Take(mutex_1);
vTaskDelay(500 ms);                  vTaskDelay(500 ms);
Give(mutex_2); Give(mutex_1);        Give(mutex_1); Give(mutex_2);
vTaskDelay(500 ms);                  vTaskDelay(500 ms);
```

Les deux tâches sont sur le **même cœur** (APP_CPU). Chronogramme :

| Instant | Événement |
|---|---|
| $t_0$ | `setup` (priorité 1) crée A (priorité 2) : A préempte `setup`, prend **mutex_1**, puis `vTaskDelay(1)` → bloquée |
| $t_0^+$ | `setup` reprend, crée B (priorité 1), se supprime ; B prend **mutex_2**, puis `vTaskDelay(1)` → bloquée ; idle |
| $t_0 + 1$ ms | A se réveille, demande **mutex_2** (tenu par B) → bloquée ; B hérite de la priorité 2 (mutex), sans effet utile |
| $t_0 + 1$ ms | B se réveille, demande **mutex_1** (tenu par A) → bloquée |
| ensuite | A attend B, B attend A, avec `portMAX_DELAY` : **interblocage** définitif ; seule la tâche idle tourne |

**Non, rien ne fonctionne** : c’est le cas d’école de l’**interblocage** (attente circulaire, chacun détient une ressource et attend celle de l’autre). Le `vTaskDelay(1)` entre les deux prises garantit que chaque tâche a pris son premier verrou avant que l’autre demande le second.

**Corrections** : prendre les mutex **dans le même ordre** dans les deux tâches (mutex_1 puis mutex_2) ; ou utiliser un **timeout** (`xSemaphoreTake(mutex_2, pdMS_TO_TICKS(10))`) et, en cas d’échec, rendre mutex_1, attendre un peu et recommencer ; ou protéger les deux ressources par **un seul** mutex.

> [!exam] Les réflexes du TD
> - Timer matériel = précision + ISR prioritaire ; tâche = résolution du tick.
> - Tâche « plus tard » : créée au démarrage, bloquée sur une notification.
> - Ordre imposé : jeton circulant (sémaphores en anneau).
> - Ressource partagée → tâche de service + file, ou mutex.
> - Deux verrous pris dans un ordre différent → interblocage.
