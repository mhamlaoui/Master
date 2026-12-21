## Exercice 1 — Sémaphore et priorités (5 pts)

Le programme (lignes d’affichage et de mesure du temps reconstituées) :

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

### a. À quoi sert la ligne 37 ?

`xSemaphoreCreateBinary()` crée un sémaphore **vide** (valeur 0). Sans ce `xSemaphoreGive`, le premier `xSemaphoreTake` de L ou de H bloquerait **pour toujours** (`portMAX_DELAY`) et aucune tâche n’entrerait jamais en section critique. La ligne 37 **rend le verrou disponible** une première fois, pour que le sémaphore binaire serve de verrou d’exclusion mutuelle.

### b. vTaskDelay ou timestamp ?

- `vTaskDelay(500 / portTICK_PERIOD_MS)` : la tâche passe **Blocked** pendant 500 ms ; le CPU est **rendu** à l’ordonnanceur, qui exécute les autres tâches (ou idle, qui peut mettre en veille).
- La boucle sur le **timestamp** est une **attente active** : la tâche reste **Running/Ready** et **monopolise le CPU** ; elle simule un **travail** (calcul de 250 ms en section critique, de 5 s pour M). Seule une tâche plus prioritaire peut la préempter. Comme elle mesure du temps **écoulé**, une tâche préemptée longtemps sort de sa boucle dès qu’elle reprend la main.

### c. Déroulement (2 pts)

On raisonne sur **un seul cœur**, comme dans le cours (sur ESP32, `xTaskCreate` ne fixe pas le cœur : sur deux cœurs, M et L pourraient s’exécuter en parallèle et masquer le problème).

| Instant | Événement |
|---|---|
| 0 | `setup` (priorité 1) rend le verrou, crée L (priorité 1), puis `vTaskDelay(1)` → L s’exécute et **prend le verrou** ; début de sa section critique de 250 ms |
| ≈ 1 ms | `setup` est de nouveau prête (même priorité que L, partage du temps) ; elle crée **H** (3) qui **préempte** aussitôt, demande le verrou tenu par L → **H bloquée** |
| ≈ 1 ms | `setup` crée **M** (2), qui préempte `setup` et L : **M boucle 5 s** |
| 1 ms → 5 s | M monopolise le CPU ; L (1) ne peut pas finir sa section critique ; **H (3) attend M (2)** |
| ≈ 5 s | M fait `vTaskDelay(500)` → L reprend ; sa boucle est déjà finie (plus de 250 ms écoulées) : elle **rend le verrou** → H se débloque, préempte L, prend le verrou, travaille 250 ms, le rend, dort 500 ms |
| ensuite | M se réveille et reprend 5 s de boucle ; H (prioritaire) passe dès qu’il se réveille si le verrou est libre ; L ne s’exécute que pendant les pauses de M. Chaque fois que M redémarre alors que **L tient le verrou**, H est de nouveau bloquée **jusqu’à 5 s** |

### d. Est-ce normal ?

**Non** : c’est une **inversion de priorité non bornée**. La tâche la plus prioritaire, H, attend pendant que M, moins prioritaire et étrangère au verrou, s’exécute : la durée d’attente de H dépend de **M** et non plus de la seule section critique de L. Avec un watchdog, le système pourrait redémarrer.

**Correction** : remplacer le sémaphore binaire par un **mutex**, qui implémente l’**héritage de priorité** :

```c
lock = xSemaphoreCreateMutex();   // créé disponible : supprimer la ligne 37
```

Quand H se bloque sur le verrou, L hérite temporairement de la priorité 3 : M ne peut plus la préempter, L termine sa section critique (≤ 250 ms) et rend le verrou, puis retombe à la priorité 1. L’attente de H redevient **bornée**. Autres pistes : monter la priorité de L pendant la section critique (plafond), raccourcir la section critique, confier la ressource à une **tâche de service**.

## Exercice 2 — Assembleur et linker (2 pts)

### a. Les registres en bare metal et sous Linux

Oui, ils sont utilisés différemment :

- **Sous Linux**, le programme tourne en mode **utilisateur** : il suit l’ABI (R0–R3 arguments, R0 retour) et les conventions d’appel système (**R7** = numéro, R0–R6 = paramètres, `svc 0`) ; il n’a pas accès aux registres privilégiés (bits de mode du CPSR, coprocesseurs, MMU) ; c’est le **noyau** qui sauvegarde et restaure le contexte lors des interruptions et des changements de tâche.
- **En bare metal**, il n’y a pas d’OS : le code s’exécute en mode **privilégié** et doit tout faire lui-même. Il initialise le **SP de chaque mode** (registres dupliqués), installe la table des vecteurs, **sauvegarde et restaure lui-même** les registres utilisés dans ses ISR (`PUSH {r0-r12, lr}` … `POP`), manipule le CPSR pour masquer les interruptions et accède directement aux **registres des périphériques** par la memory map. Un `svc` ne fait que ce que **son propre** handler prévoit.

### b. Pourquoi distinguer LMA et VMA ?

Parce qu’une section peut être **stockée** à un endroit et **exécutée/utilisée** à un autre. Les variables globales initialisées (`.data`) doivent :

- survivre à l’extinction → stockées en **Flash** : c’est la **LMA** (*Load Memory Address*) ;
- être modifiables → utilisées en **RAM** : c’est la **VMA** (*Virtual Memory Address*), que le linker utilise pour générer le code qui y accède.

Le code de **startup** copie `.data` de sa LMA vers sa VMA avant `main()` (et met `.bss` à zéro : VMA sans LMA). Pour `.text`, LMA et VMA sont confondues (exécution sur place en Flash).

## Exercice 3 — L’interphone (13 pts)

Rappel : afficheur une ligne, boutons **haut** (PIN 3), **bas** (PIN 4), **sonnette** (PIN 5), LED RGB, buzzer, relais de porte (PIN 8). Défilement des noms avec erreur en butée (LED rouge + buzzer 1 s) ; la sonnette appelle l’occupant affiché (buzzer 1 s / 0,5 s × 3, LED verte) ; si l’occupant ouvre, LED verte et relais à 1, sinon LED rouge 2 s puis extinction.

### a. Boutons haut et bas (2 pts)

- broches en entrée avec **pull-up**, **interruption sur front descendant** (appui) : pas de polling ;
- l’**ISR** est minimale : anti-rebond (ignorer un front à moins de 50 ms du précédent), puis `xQueueSendFromISR` d’un **événement** (`EV_HAUT`, `EV_BAS`, `EV_SONNETTE`) dans une **file** ;
- une **tâche automate** bloquée sur `xQueueReceive` traite les événements : elle seule possède l’**index** dans la liste des occupants, met à jour l’afficheur et, en butée, demande le signal d’erreur (LED rouge + buzzer) ;
- éléments FreeRTOS : ISR + **file de messages**, **tâche** automate, **timers logiciels** pour les durées, une tâche pour le buzzer et une pour l’appel ;
- **appui simultané** : pas de problème. Les deux ISR déposent leurs événements dans la file, qui les **sérialise** ; l’unique tâche automate les traite un par un, et elle seule modifie l’index : pas de concurrence. Si deux tâches différentes modifiaient l’index, il faudrait un mutex.

### b. Les temps d’attente (LED, buzzer)

Jamais d’attente active, et jamais de `vTaskDelay` dans l’automate (il ne traiterait plus les boutons) :

- **timers logiciels one-shot** (`xTimerCreate(…, pdFALSE, …)`) : éteindre la LED après 1 s, terminer après les 2 s de LED rouge ou après l’ouverture de la porte. Leurs callbacks sont courtes et non bloquantes ; elles peuvent aussi **poster un événement** dans la file de l’automate ;
- le motif du buzzer (1 s actif / 0,5 s inactif, 3 fois) est confié à une **tâche buzzer** dédiée, bloquée sur une file de commandes, qui peut utiliser `vTaskDelay` sans gêner personne.

### c. L’attente humaine de la fonction d’appel

`appel_occupant()` est **bloquante** pour une durée imprévisible (le temps que l’occupant réponde). On l’exécute dans une **tâche dédiée** de basse priorité, réveillée par l’automate (file contenant le numéro, ou notification). Quand l’appel se termine, cette tâche **renvoie le résultat sous forme d’événement** (`EV_REPONSE_OUI` / `EV_REPONSE_NON`) dans la file de l’automate. Pendant ce temps, l’automate reste réactif (il ignore les boutons dans l’état `APPEL`) et le buzzer sonne en parallèle.

### d. Le code (7 pts)

```c
#include <Arduino.h>
#include <freertos/FreeRTOS.h>
#include <freertos/queue.h>
#include <freertos/timers.h>

#define PIN_HAUT      3
#define PIN_BAS       4
#define PIN_SONNETTE  5
#define PIN_RELAIS    8
#define NB_OCCUPANTS  3
#define ANTI_REBOND   pdMS_TO_TICKS(50)

// Fonctions matérielles fournies par l'énoncé
void afficheur_switch(bool etat);
void afficheur_texte(char *texte);
void buzzer_bip(bool etat);
void LED_RGB(uint8_t rouge, uint8_t vert, uint8_t bleu);
bool appel_occupant(uint8_t numero);
extern char occupants[NB_OCCUPANTS][33];   // 32 caractères complétés d'espaces + '\0'

// Tout ce qui fait évoluer l'interphone passe par cette file d'événements
typedef enum { EV_HAUT, EV_BAS, EV_SONNETTE, EV_REPONSE_OUI, EV_REPONSE_NON, EV_FIN_DELAI } evenement_t;
typedef enum { ETEINT, DEFILEMENT, APPEL, FIN } etat_t;
typedef enum { BIP_ERREUR, SONNERIE } motif_t;

static QueueHandle_t file_evenements;   // ISR, tâche d'appel, timers -> automate
static QueueHandle_t file_buzzer;       // automate -> tâche buzzer
static QueueHandle_t file_appel;        // automate -> tâche d'appel (numéro à appeler)
static TimerHandle_t timer_led;         // éteint la LED rouge d'erreur après 1 s
static TimerHandle_t timer_fin;         // 2 s de LED rouge, ou durée d'ouverture de la porte

/* ---------- Interruptions : le strict minimum ---------- */

static void IRAM_ATTR signaler(evenement_t ev) {
    static TickType_t dernier_appui[3] = {0, 0, 0};
    TickType_t maintenant = xTaskGetTickCountFromISR();
    if (maintenant - dernier_appui[ev] < ANTI_REBOND) return;   // rebond : on ignore
    dernier_appui[ev] = maintenant;

    BaseType_t tache_reveillee = pdFALSE;
    xQueueSendFromISR(file_evenements, &ev, &tache_reveillee);
    if (tache_reveillee) portYIELD_FROM_ISR();
}
static void IRAM_ATTR isr_haut(void)     { signaler(EV_HAUT); }
static void IRAM_ATTR isr_bas(void)      { signaler(EV_BAS); }
static void IRAM_ATTR isr_sonnette(void) { signaler(EV_SONNETTE); }

/* ---------- Callbacks des timers : courtes, jamais bloquantes ---------- */

static void cb_eteindre_led(TimerHandle_t t) { LED_RGB(0, 0, 0); }

static void cb_fin(TimerHandle_t t) {
    evenement_t ev = EV_FIN_DELAI;
    xQueueSend(file_evenements, &ev, 0);   // c'est l'automate qui décide de la suite
}

/* ---------- Tâche buzzer : peut attendre sans gêner l'automate ---------- */

static void tache_buzzer(void *p) {
    motif_t motif;
    for (;;) {
        xQueueReceive(file_buzzer, &motif, portMAX_DELAY);
        int repetitions = (motif == SONNERIE) ? 3 : 1;
        for (int i = 0; i < repetitions; i++) {
            buzzer_bip(true);
            vTaskDelay(pdMS_TO_TICKS(1000));
            buzzer_bip(false);
            if (motif == SONNERIE) vTaskDelay(pdMS_TO_TICKS(500));
        }
    }
}

/* ---------- Tâche d'appel : absorbe l'attente humaine ---------- */

static void tache_appel(void *p) {
    uint8_t numero;
    for (;;) {
        xQueueReceive(file_appel, &numero, portMAX_DELAY);
        bool ouverture = appel_occupant(numero);          // durée imprévisible
        evenement_t ev = ouverture ? EV_REPONSE_OUI : EV_REPONSE_NON;
        xQueueSend(file_evenements, &ev, portMAX_DELAY);
    }
}

/* ---------- Automate : seule tâche à connaître l'état et l'index ---------- */

static void signaler_erreur(void) {
    motif_t m = BIP_ERREUR;
    LED_RGB(255, 0, 0);
    xQueueSend(file_buzzer, &m, 0);
    xTimerReset(timer_led, 0);              // (re)lance l'extinction dans 1 s
}

static void eteindre_interphone(void) {
    digitalWrite(PIN_RELAIS, LOW);
    LED_RGB(0, 0, 0);
    afficheur_switch(false);
}

static void tache_interphone(void *p) {
    etat_t etat = ETEINT;
    uint8_t index = 0;
    evenement_t ev;

    for (;;) {
        xQueueReceive(file_evenements, &ev, portMAX_DELAY);   // dort jusqu'au prochain événement

        switch (etat) {
        case ETEINT:                         // la sonnette est ignorée
            if (ev == EV_HAUT || ev == EV_BAS) {
                index = 0;
                afficheur_switch(true);
                afficheur_texte(occupants[index]);
                etat = DEFILEMENT;
            }
            break;

        case DEFILEMENT:
            if (ev == EV_HAUT) {
                if (index == 0) signaler_erreur();
                else afficheur_texte(occupants[--index]);
            } else if (ev == EV_BAS) {
                if (index == NB_OCCUPANTS - 1) signaler_erreur();
                else afficheur_texte(occupants[++index]);
            } else if (ev == EV_SONNETTE) {
                motif_t m = SONNERIE;
                xTimerStop(timer_led, 0);    // une extinction en attente éteindrait le vert
                LED_RGB(0, 255, 0);
                xQueueSend(file_buzzer, &m, 0);
                xQueueSend(file_appel, &index, 0);
                etat = APPEL;
            }
            break;

        case APPEL:                          // boutons ignorés pendant l'appel
            if (ev == EV_REPONSE_OUI) {
                digitalWrite(PIN_RELAIS, HIGH);                    // LED reste verte
                xTimerChangePeriod(timer_fin, pdMS_TO_TICKS(5000), 0);   // porte ouverte 5 s
                etat = FIN;
            } else if (ev == EV_REPONSE_NON) {
                LED_RGB(255, 0, 0);
                xTimerChangePeriod(timer_fin, pdMS_TO_TICKS(2000), 0);   // rouge pendant 2 s
                etat = FIN;
            }
            break;

        case FIN:
            if (ev == EV_FIN_DELAI) {
                eteindre_interphone();
                etat = ETEINT;
            }
            break;
        }
    }
}

void setup() {
    pinMode(PIN_HAUT, INPUT_PULLUP);
    pinMode(PIN_BAS, INPUT_PULLUP);
    pinMode(PIN_SONNETTE, INPUT_PULLUP);
    pinMode(PIN_RELAIS, OUTPUT);
    eteindre_interphone();

    // Files et timers d'abord : les ISR et les tâches les utilisent
    file_evenements = xQueueCreate(10, sizeof(evenement_t));
    file_buzzer     = xQueueCreate(4, sizeof(motif_t));
    file_appel      = xQueueCreate(1, sizeof(uint8_t));
    timer_led = xTimerCreate("led", pdMS_TO_TICKS(1000), pdFALSE, NULL, cb_eteindre_led);
    timer_fin = xTimerCreate("fin", pdMS_TO_TICKS(2000), pdFALSE, NULL, cb_fin);

    xTaskCreate(tache_interphone, "interphone", 4096, NULL, 3, NULL);
    xTaskCreate(tache_buzzer,     "buzzer",     2048, NULL, 2, NULL);
    xTaskCreate(tache_appel,      "appel",      4096, NULL, 1, NULL);

    attachInterrupt(digitalPinToInterrupt(PIN_HAUT), isr_haut, FALLING);
    attachInterrupt(digitalPinToInterrupt(PIN_BAS), isr_bas, FALLING);
    attachInterrupt(digitalPinToInterrupt(PIN_SONNETTE), isr_sonnette, FALLING);

    vTaskDelete(NULL);   // la tâche setup/loop n'a plus rien à faire
}

void loop() {}
```

Points qui rapportent : une **file** qui sérialise tous les événements, un **automate** unique propriétaire de l’état, des ISR courtes en `…FromISR`, des **timers** pour les durées, l’appel dans une **tâche séparée** qui répond par un événement, la création des files **avant** d’attacher les interruptions. Amélioration possible : un timer d’inactivité (30 s) qui éteint l’afficheur.

### e. L’anti-gêneur : 2 s d’appui sur la sonnette (2 pts)

On surveille **l’appui et le relâchement** (interruption sur `CHANGE`) et on confie la mesure à un **timer one-shot de 2 s** :

- à l’**appui** (broche à 0) : `xTimerResetFromISR(timer_sonnette, …)` démarre le décompte ;
- au **relâchement** avant 2 s : `xTimerStopFromISR(timer_sonnette, …)` : rien ne se passe ;
- si le timer **expire**, le bouton est toujours enfoncé depuis 2 s : sa callback poste `EV_SONNETTE` dans la file. L’automate n’est pas modifié.

```c
static TimerHandle_t timer_sonnette;     // xTimerCreate("sonnette", pdMS_TO_TICKS(2000), pdFALSE, NULL, cb_sonnette)

static void cb_sonnette(TimerHandle_t t) {
    if (digitalRead(PIN_SONNETTE) == LOW) {          // toujours appuyé : appel accepté
        evenement_t ev = EV_SONNETTE;
        xQueueSend(file_evenements, &ev, 0);
    }
}

static void IRAM_ATTR isr_sonnette(void) {           // attachée en CHANGE
    BaseType_t reveil = pdFALSE;
    if (digitalRead(PIN_SONNETTE) == LOW)
        xTimerResetFromISR(timer_sonnette, &reveil); // appui : on lance les 2 s
    else
        xTimerStopFromISR(timer_sonnette, &reveil);  // relâché trop tôt : on annule
    if (reveil) portYIELD_FROM_ISR();
}
```

Variante : mémoriser `xTaskGetTickCountFromISR()` à l’appui et comparer au relâchement (durée ≥ 2000 ms), mais l’appel ne partirait qu’au relâchement.

> [!exam] Les réflexes de l’annale
> - Binaire créé vide → un `Give` initial pour en faire un verrou.
> - Attente active = travail simulé, garde le CPU ; `vTaskDelay` = Blocked.
> - L tient le verrou, M bloque L, H attend : inversion non bornée → **mutex** (héritage).
> - Bare metal : on gère soi-même piles, vecteurs, sauvegarde des registres ; Linux : ABI + `svc`.
> - `.data` : LMA en Flash, VMA en RAM, copie par le startup.
> - Conception : ISR → file → automate unique ; timers pour les durées ; tâches dédiées pour ce qui bloque.
