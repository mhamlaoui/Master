## Présentation

**FreeRTOS** est un RTOS libre très répandu (racheté et maintenu par **Amazon**), utilisé notamment sur l’**ESP32** (via ESP-IDF et le cœur Arduino). Vocabulaire par rapport au RTOS générique :

| RTOS générique | FreeRTOS |
|---|---|
| Dormant | **Suspended** |
| Waiting | **Blocked** |
| Ready, Running | Ready, Running |
| 0 = plus haute priorité | **nombre grand = plus haute priorité**, 0 = tâche *idle* |

## Créer une tâche

```c
// Prototype d'une tâche : une fonction qui ne retourne jamais
void maTache(void *parametres) {
    for (;;) {
        // ... travail ...
        vTaskDelay(pdMS_TO_TICKS(100));   // rend le CPU pendant 100 ms
    }
}

TaskHandle_t handle = NULL;
xTaskCreate(maTache,      // fonction de la tâche
            "maTache",    // nom (pour le débogage)
            2048,         // taille de pile (mots en FreeRTOS standard, octets sur ESP-IDF)
            NULL,         // paramètre passé à la fonction
            2,            // priorité
            &handle);     // handle pour agir sur la tâche (ou NULL)
```

- chaque tâche a son **TCB** et sa **pile** de taille **fixe**, réservée à la création : la dépasser **plante** l’application (*stack overflow*) ;
- sur ESP32, `xTaskCreatePinnedToCore(…, coeur)` fixe le cœur (0 = PRO_CPU, 1 = APP_CPU) ;
- avec Arduino, `setup()` et `loop()` s’exécutent dans une tâche de **priorité 1** ; `vTaskDelete(NULL)` à la fin de `setup()` supprime cette tâche quand on n’en a plus besoin ;
- `xTaskCreateStatic` (avec `configSUPPORT_STATIC_ALLOCATION 1`) utilise une pile et un TCB fournis par le programmeur : aucune allocation dynamique.

### Agir sur les tâches

| Fonction | Effet |
|---|---|
| `vTaskDelay(ticks)` | Blocked pendant `ticks` (relatif à l’appel) |
| `vTaskDelayUntil(&dernierReveil, periode)` | Blocked jusqu’à un instant **absolu** : période exacte, sans dérive |
| `vTaskSuspend(h)` / `vTaskSuspend(NULL)` | Suspended (la tâche `h`, ou soi-même) |
| `vTaskResume(h)` / `xTaskResumeFromISR(h)` | Suspended → Ready |
| `vTaskDelete(h)` / `vTaskDelete(NULL)` | supprime la tâche (la mémoire est libérée par la tâche idle) |
| `xTaskGetTickCount()` | nombre de ticks depuis le démarrage |
| `uxTaskPriorityGet(h)` / `vTaskPrioritySet(h, p)` | lire / changer la priorité |
| `taskYIELD()` | céder le CPU aux tâches de même priorité |

## Le temps : ticks

- le temps est découpé en **ticks**, par défaut **1 ms** (`configTICK_RATE_HZ = 1000`) ;
- `portTICK_PERIOD_MS` = durée d’un tick en ms ; `ms / portTICK_PERIOD_MS` ou `pdMS_TO_TICKS(ms)` convertit des millisecondes en ticks ;
- à chaque tick, l’ordonnanceur choisit la tâche Ready **la plus prioritaire** ; à priorité égale, il **alterne** (*time slicing*) ;
- s’il n’y a rien à faire, la tâche **idle** (priorité 0) s’exécute (veille, libération de mémoire).

> [!ex] Lecture d’un chronogramme
> 1. Seule la tâche A (basse priorité) est prête : elle tourne.
> 2. A se bloque (par exemple `vTaskDelay`) : plus aucune tâche n’est prête, c’est la tâche **idle** qui s’exécute.
> 3. A se réveille et rend prêtes les tâches B et C, de même priorité entre elles mais plus prioritaires que A : A est préemptée, et comme B et C ont la même priorité, l’ordonnanceur les **alterne à chaque tick** (*time slicing*).
> 4. Une interruption survient : son ISR passe devant **toutes** les tâches, quelle que soit leur priorité.
> 5. B et C se terminent : A, seule prête, reprend.

### vTaskDelay contre vTaskDelayUntil

```c
// Période réelle = durée du travail + 100 ms : la période dérive
for (;;) { travail(); vTaskDelay(pdMS_TO_TICKS(100)); }

// Période réelle = 100 ms exactement (si le travail dure moins de 100 ms)
TickType_t dernier = xTaskGetTickCount();
for (;;) { travail(); vTaskDelayUntil(&dernier, pdMS_TO_TICKS(100)); }
```

### Délai bloquant contre attente active

```c
vTaskDelay(pdMS_TO_TICKS(250));                     // Blocked : le CPU va aux autres tâches

TickType_t t0 = xTaskGetTickCount() * portTICK_PERIOD_MS;
while (xTaskGetTickCount() * portTICK_PERIOD_MS - t0 < 250);   // attente active : la tâche
                                                    // reste Running et garde le CPU
```

**Ce que montre cet exemple.** Avec `vTaskDelay`, la tâche passe en Blocked : le CPU est **libre** pour les autres tâches pendant le délai. La boucle d’attente active, elle, **occupe le CPU** sans rien faire d’utile (elle simule un calcul de 250 ms) : seule une tâche plus prioritaire peut l’interrompre. Attention aussi à ce qu’elle mesure : elle compare des instants (`millis()`), donc du temps **écoulé**, et non du temps de calcul ; si la tâche est préemptée longtemps, elle sort de la boucle dès qu’elle récupère la main, sans avoir « travaillé » 250 ms.

## Mémoire : pile et tas

- **statiques** (variables globales, `static`) : toute la durée du programme ;
- **pile** : variables locales et arguments, jusqu’au retour de la fonction ;
- **tas** : `malloc`/`free`, à libérer soi-même (sinon fuite mémoire).

La RAM est partagée entre les **piles des tâches** et le **tas**. Allouer et libérer souvent **fragmente** le tas. FreeRTOS propose plusieurs allocateurs :

| Allocateur | Comportement |
|---|---|
| `heap_1` | le plus simple : on alloue, on ne **libère jamais** (moins utile depuis l’allocation statique) |
| `heap_2` | libération possible, **sans fusion** des blocs libres voisins (obsolète) |
| `heap_3` | enveloppe le `malloc`/`free` standard en le rendant **sûr en concurrence** |
| `heap_4` | libération avec **fusion** des blocs contigus, placement à une adresse donnée : le choix par défaut |
| `heap_5` | comme `heap_4`, sur **plusieurs zones** de mémoire non contiguës |

> [!warn] Attention à la diapo
> La diapo du cours décrit `heap_2` comme « protège malloc et free » et `heap_3` comme « libération sans agrégation » : c’est l’inverse dans la documentation FreeRTOS (ci-dessus). Les deux points sûrs : `heap_1` ne libère pas, `heap_4` est le choix recommandé.

## Sémaphores et mutex

```c
#include <semphr.h>

SemaphoreHandle_t sem = xSemaphoreCreateBinary();     // créé VIDE (0) !
SemaphoreHandle_t cpt = xSemaphoreCreateCounting(5, 0);
SemaphoreHandle_t mtx = xSemaphoreCreateMutex();      // créé disponible

xSemaphoreTake(mtx, portMAX_DELAY);       // bloquant, sans limite de temps
// ... section critique ...
xSemaphoreGive(mtx);

if (xSemaphoreTake(sem, 0) == pdTRUE) { } // polling : timeout 0, ne bloque pas
if (xSemaphoreTake(sem, pdMS_TO_TICKS(10)) == pdFALSE) { } // timeout de 10 ms
```

**Sémaphore binaire ou mutex ?** Les deux ressemblent à une boîte à un jeton, mais ils ne servent pas à la même chose. Le **sémaphore binaire** sert à **signaler** (« l’événement est arrivé ») : une ISR le donne, une tâche l’attend. Le **mutex** (*mutual exclusion*) sert à **protéger** une ressource partagée : la tâche qui le prend est la seule à pouvoir le rendre, et le mutex fait **hériter** sa priorité (voir l’inversion de priorité plus bas).

| | Sémaphore binaire | Mutex |
|---|---|---|
| État initial | **vide** : il faut un `Give` avant le premier `Take` | disponible |
| Qui rend ? | n’importe qui, **y compris une ISR** | **la tâche qui l’a pris** |
| Héritage de priorité | **non** | **oui** |
| Usage | **signalisation** (ISR → tâche) | **exclusion mutuelle** |
| Depuis une ISR | `xSemaphoreGiveFromISR` | interdit |

## Files de messages

```c
#include <queue.h>

QueueHandle_t file = xQueueCreate(10, sizeof(int));   // 10 éléments de type int

int n = 42;
if (xQueueSend(file, &n, pdMS_TO_TICKS(10)) != pdTRUE) {
    // file pleine pendant 10 ms
}

int recu;
xQueueReceive(file, &recu, portMAX_DELAY);     // bloquant jusqu'à l'arrivée d'un message
if (xQueueReceive(file, &recu, 0) == pdTRUE) { }   // polling
```

- les éléments sont **copiés** (par valeur) dans la file ;
- `xQueueReceive` bloque si la file est **vide**, `xQueueSend` si elle est **pleine** (jusqu’au timeout) ;
- depuis une ISR : `xQueueSendFromISR`.

## Timers logiciels

```c
#include <timers.h>

void finLED(TimerHandle_t t) {          // callback : courte, JAMAIS bloquante
    digitalWrite(LED, LOW);
}

TimerHandle_t tLED = xTimerCreate("LED",                  // nom
                                  pdMS_TO_TICKS(3000),    // période en ticks
                                  pdFALSE,                // pdFALSE = une fois, pdTRUE = périodique
                                  NULL,                   // identifiant libre
                                  finLED);                // fonction appelée à l'expiration
xTimerStart(tLED, 0);       // démarre, ou redémarre s'il n'a pas encore expiré
xTimerReset(tLED, 0);       // repart pour une période complète
xTimerStop(tLED, 0);
```

- les callbacks s’exécutent dans la **tâche de service des timers** (*daemon*) : elles ne doivent jamais bloquer (pas de `vTaskDelay`) ;
- résolution = **le tick** ; nombre illimité (contrairement aux timers matériels) ;
- `xTimerStartFromISR`, `xTimerStopFromISR` depuis une ISR.

## Délégation d’interruption

L’ISR fait le **minimum** et délègue le travail à une tâche bloquée sur un sémaphore :

1. la tâche B (prioritaire) se bloque sur le sémaphore → A s’exécute ;
2. l’interruption survient : l’ISR met à jour une variable et **rend le sémaphore** ;
3. à la sortie de l’ISR, l’ordonnanceur exécute **B**, débloquée et plus prioritaire que A ;
4. B fait son travail puis se rebloque ; A reprend.

```c
SemaphoreHandle_t semISR;
volatile uint32_t valeur;

void IRAM_ATTR onTimer() {                     // ISR (en IRAM sur ESP32)
    BaseType_t tacheReveillee = pdFALSE;
    valeur = lire_capteur();
    xSemaphoreGiveFromISR(semISR, &tacheReveillee);
    if (tacheReveillee) portYIELD_FROM_ISR(); // changer de contexte tout de suite
}

void traiter(void *p) {
    for (;;) {
        xSemaphoreTake(semISR, portMAX_DELAY); // dort jusqu'à l'interruption
        afficher(valeur);
    }
}
```

Le paramètre `tacheReveillee` indique si une tâche **plus prioritaire** que la tâche interrompue a été réveillée : on demande alors un changement de contexte immédiat en sortie d’ISR.

> [!tip] Règles dans une ISR
> Uniquement les fonctions `…FromISR`, jamais de `vTaskDelay`, jamais d’appel bloquant, jamais de `Serial.print` long.

## Notifications de tâche

Plus **rapides** et plus **légères** en mémoire qu’un sémaphore binaire : chaque tâche possède un compteur de notification.

```c
// Côté tâche qui attend
ulTaskNotifyTake(pdTRUE, portMAX_DELAY);   // dort jusqu'à une notification (pdTRUE : remet à 0)

// Côté émetteur
xTaskNotifyGive(handleTache);              // depuis une tâche
vTaskNotifyGiveFromISR(handleTache, &tacheReveillee);   // depuis une ISR
```

Il faut connaître le **handle** de la tâche à notifier (récupéré à `xTaskCreate`). Une notification n’a qu’un destinataire.

| Besoin | Outil |
|---|---|
| ISR → une tâche, signal simple | **notification** (ou sémaphore binaire) |
| exclusion mutuelle | **mutex** |
| $n$ ressources identiques | sémaphore à compteur |
| transmettre des **données** | **file** |
| action différée ou périodique sans tâche dédiée | **timer logiciel** |
| ressource partagée (port série, écran) | **tâche de service** + file |

## L’inversion de priorité

### Bornée

1. L (basse priorité) prend le verrou ;
2. H (haute) préempte L, puis demande le verrou → **bloquée** ;
3. L reprend, finit sa section critique, rend le verrou → H repart.

H attend **au plus la durée de la section critique** de L : c’est acceptable si la section critique est courte.

### Non bornée

Même scénario, mais une tâche **M** de priorité **intermédiaire** devient prête pendant que H attend : M préempte L (M > L) et s’exécute aussi longtemps qu’elle veut. L ne peut pas finir, donc H attend **M**, une tâche moins prioritaire qui n’a rien à voir avec le verrou. Si M dure trop, le **watchdog** réinitialise tout le système (Mars Pathfinder, 1997).

```svg Chronogramme de l’inversion de priorité non bornée : H attend le verrou de L, mais M, de priorité intermédiaire, empêche L de le rendre
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 210" width="660"><text x="30" y="58" text-anchor="end">H</text><path d="M40,68 L640,68" class="ln" style="stroke-opacity:.3"/><text x="30" y="98" text-anchor="end">M</text><path d="M40,108 L640,108" class="ln" style="stroke-opacity:.3"/><text x="30" y="138" text-anchor="end">L</text><path d="M40,148 L640,148" class="ln" style="stroke-opacity:.3"/><rect x="40" y="120" width="70" height="28" rx="0" class="box2"/><text x="75.0" y="138" text-anchor="middle" class="small">verrou pris</text><rect x="110" y="40" width="50" height="28" rx="0" class="acc"/><rect x="160" y="46" width="310" height="16" class="ko" style="fill-opacity:.35"/><text x="315.0" y="36" text-anchor="middle" class="small">H bloquée (attend le verrou)</text><rect x="200" y="80" width="220" height="28" rx="0" class="warn"/><text x="310.0" y="98" text-anchor="middle" class="small">M préempte L</text><rect x="160" y="120" width="40" height="28" rx="0" class="box2"/><rect x="420" y="120" width="50" height="28" rx="0" class="box2"/><text x="445.0" y="138" text-anchor="middle" class="small">rend</text><rect x="470" y="40" width="130" height="28" rx="0" class="acc"/><text x="535.0" y="58" text-anchor="middle" class="small">H repart</text><path d="M110,30 L110,160" class="ln dash"/><text x="110" y="175" text-anchor="middle" class="small">H prête</text><path d="M200,30 L200,160" class="ln dash"/><text x="200" y="175" text-anchor="middle" class="small">M prête</text><text x="340" y="200" text-anchor="middle" class="small t-ko">H attend M, qui n’a rien à voir avec le verrou : l’attente n’est plus bornée</text></svg>
```

> [!thm] Solutions
> - **héritage de priorité** : avec un **mutex**, L hérite temporairement de la priorité de H tant qu’elle détient le verrou → M ne peut plus la préempter ; l’inversion redevient bornée ;
> - **plafond de priorité** : monter la priorité de L pendant la section critique ;
> - sections critiques **courtes**, ou sans préemption (`taskENTER_CRITICAL`, `vTaskSuspendAll`) ;
> - **tâche de service** : une seule tâche possède la ressource, les autres lui envoient des messages ;
> - un cœur supplémentaire.

## La tâche de service

Le port série est une ressource critique : on le confie à **une seule tâche**, la *service task*. Les autres lui envoient leurs messages par une **file** ; seule elle écrit sur le port. Pour lire, on ajoute une seconde file dans l’autre sens. Plus de verrou, donc plus d’inversion de priorité ni d’interblocage sur cette ressource.

## L’interblocage

Deux tâches prennent deux mutex dans un **ordre différent** : A détient `m1` et attend `m2`, B détient `m2` et attend `m1` → les deux sont bloquées pour toujours (`portMAX_DELAY`). Le `vTaskDelay(1)` entre les deux `Take` suffit à provoquer la situation.

Remèdes : prendre les verrous **toujours dans le même ordre**, utiliser un **timeout** et tout relâcher en cas d’échec, regrouper les ressources sous un seul verrou, ne pas attendre une ressource en en détenant une autre.

> [!exam] À retenir
> - Priorité : plus le nombre est grand, plus c’est prioritaire ; idle = 0.
> - Binaire créé vide → `Give` avant de pouvoir `Take`. Mutex = héritage de priorité, pas en ISR.
> - `vTaskDelay` bloque et libère le CPU ; l’attente active le garde.
> - ISR : `…FromISR` + `portYIELD_FROM_ISR`.
> - Inversion non bornée : L tient le verrou, M bloque L, H attend → mutex.
> - Interblocage : ordre de prise des verrous.
