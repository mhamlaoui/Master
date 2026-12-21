@@ id=bits-registres ch=peripheriques title="Manipuler les bits d'un registre"
Un périphérique se pilote en écrivant dans des **registres** : chaque bit (ou groupe de bits) a un rôle. Les quatre gestes de base, à connaître par cœur (ils s'écrivent pareil en C) :

| Geste | Formule |
|---|---|
| mettre le bit $n$ à 1 | `reg \| (1 << n)` |
| mettre le bit $n$ à 0 | `reg & ~(1 << n)` |
| inverser le bit $n$ | `reg ^ (1 << n)` |
| lire le bit $n$ | `(reg >> n) & 1` |

En Python, les entiers n'ont pas de taille : on garde 32 bits avec `& 0xFFFFFFFF`.

```trou-python
MASQUE_32 = 0xFFFFFFFF

def set_bit(reg, n):
    return reg [[| (1 << n)]]


def clear_bit(reg, n):
    return reg & [[~(1 << n)]] & MASQUE_32


def toggle_bit(reg, n):
    return reg [[^ (1 << n)]]


def lire_bit(reg, n):
    return [[(reg >> n) & 1]]


def ecrire_champ(reg, position, largeur, valeur):
    """Écrit `valeur` dans le champ de `largeur` bits qui commence au bit `position`."""
    masque = ((1 << largeur) - 1) << position     # des 1 sur toute la largeur du champ
    return (reg & ~masque & MASQUE_32) | ((valeur << position) & [[masque]])


reg = 0b1010_0000
print(bin(set_bit(reg, 0)), bin(clear_bit(reg, 7)), bin(toggle_bit(reg, 5)), lire_bit(reg, 5))
print(hex(ecrire_champ(0xFFFF_FFFF, 4, 3, 0b010)))
---test---
assert set_bit(0, 3) == 8 and clear_bit(0xFF, 0) == 0xFE and toggle_bit(0b100, 2) == 0
assert lire_bit(0b1000, 3) == 1 and lire_bit(0b1000, 2) == 0
assert ecrire_champ(0xFFFFFFFF, 4, 3, 0b010) == 0xFFFFFFAF
assert ecrire_champ(0, 8, 4, 0xF) == 0xF00
```

@@ id=pwm ch=peripheriques title="Régler une PWM"
Un timer compte de 0 à **ARR** (la période), puis recommence. La sortie PWM est à 1 tant que le compteur est inférieur à **CCR** : le rapport cyclique vaut $\text{CCR} / (\text{ARR} + 1)$. La fréquence du compteur est l'horloge divisée par le **prescaler** + 1, donc :

$$
f_{\text{PWM}} = \frac{f_{\text{horloge}}}{(\text{PSC} + 1)(\text{ARR} + 1)}
$$

```trou-python
def reglage_pwm(f_horloge, psc, f_voulue, rapport):
    """Renvoie (ARR, CCR) pour la fréquence et le rapport cyclique voulus (rapport entre 0 et 1)."""
    f_compteur = f_horloge / [[(psc + 1)]]
    arr = round(f_compteur / f_voulue) - [[1]]
    ccr = round(rapport * [[(arr + 1)]])
    return arr, ccr


def frequence(f_horloge, psc, arr):
    return f_horloge / ((psc + 1) * (arr + 1))


arr, ccr = reglage_pwm(80_000_000, 79, 1000, 0.25)   # 80 MHz, PSC = 79 -> compteur à 1 MHz
print("ARR =", arr, "CCR =", ccr, "f =", frequence(80_000_000, 79, arr), "Hz")
---test---
assert reglage_pwm(80_000_000, 79, 1000, 0.25) == (999, 250)
assert reglage_pwm(16_000_000, 15, 50, 0.075) == (19999, 1500)   # servomoteur : 50 Hz, 1,5 ms
```

@@ id=superloop ch=programmation title="Un automate de feu tricolore"
Dans une **superloop**, le programme tourne en boucle et un **automate** (machine à états) décide quoi faire selon l'état courant et les événements. On le code avec une table `(état, événement) -> nouvel état` : plus lisible et plus facile à vérifier qu'une cascade de `if`.

```trou-python
TRANSITIONS = {
    ("vert", "fin_tempo"): "orange",
    ("orange", "fin_tempo"): [["rouge"]],
    ("rouge", "fin_tempo"): "vert",
    ("vert", "pieton"): "orange",       # un piéton appuie : on écourte le vert
}
DUREE = {"vert": 30, "orange": 3, "rouge": 20}


def pas(etat, evenement):
    # Un événement sans transition prévue ne change rien
    return TRANSITIONS.get(([[etat, evenement]]), [[etat]])


def simuler(evenements, etat="vert"):
    historique = [etat]
    for e in evenements:
        etat = pas(etat, e)
        historique.append(etat)
    return historique


print(simuler(["fin_tempo", "fin_tempo", "pieton", "fin_tempo", "pieton"]))
---test---
assert simuler(["fin_tempo", "fin_tempo", "fin_tempo"]) == ["vert", "orange", "rouge", "vert"]
assert simuler(["pieton"]) == ["vert", "orange"]
assert simuler(["pieton", "pieton"]) == ["vert", "orange", "orange"]   # ignoré en orange
```

@@ id=freertos-taches ch=freertos title="Deux tâches FreeRTOS et un mutex"
Deux tâches incrémentent le même compteur. Sans protection, les incréments se perdent (lire, ajouter, écrire peuvent être interrompus). Le **mutex** garantit qu'une seule tâche à la fois est dans la section critique ; il gère aussi l'**héritage de priorité**.

Rappel de `xTaskCreate(fonction, nom, taille de pile, paramètre, priorité, handle)`.

```trou-c
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/semphr.h"

static SemaphoreHandle_t mutex;
static volatile long compteur = 0;

void incTask(void *param) {
    for (;;) {
        if (xSemaphoreTake(mutex, [[portMAX_DELAY]]) == pdTRUE) {   // attendre sans limite
            compteur++;                                              // section critique
            [[xSemaphoreGive]](mutex);
        }
        vTaskDelay([[pdMS_TO_TICKS]](10));      // 10 ms : laisser la main aux autres tâches
    }
}

void app_main(void) {
    mutex = [[xSemaphoreCreateMutex]]();
    xTaskCreate(incTask, "Task 1", 2048, NULL, 1, NULL);
    xTaskCreate(incTask, "Task 2", 2048, [[NULL]], 1, NULL);
}
```

@@ id=freertos-file ch=td2 title="Producteur et consommateur avec une file"
Une **file** (queue) transporte des données d'une tâche à l'autre **par copie**. Le consommateur se bloque sur `xQueueReceive` tant que la file est vide : il ne consomme pas de CPU pour rien.

```trou-c
typedef struct {
    int id;
    int valeur;
} message_t;

static QueueHandle_t file;

void producteur(void *param) {
    int id = *(int *) param;
    for (int i = 0;; i++) {
        message_t msg = { .id = id, .valeur = i };
        // copie de msg dans la file ; attend au plus 100 ticks si elle est pleine
        xQueueSend(file, &[[msg]], 100);
        vTaskDelay(pdMS_TO_TICKS(250));
    }
}

void consommateur(void *param) {
    message_t recu;
    for (;;) {
        if (xQueueReceive(file, [[&recu]], portMAX_DELAY) == pdTRUE)
            printf("tâche %d : %d\n", recu.id, recu.valeur);
    }
}

void app_main(void) {
    static int p1 = 1, p2 = 2;                 // static : doivent survivre à app_main
    file = xQueueCreate(10, sizeof([[message_t]]));
    xTaskCreate(producteur, "Prod 1", 2048, &p1, 1, NULL);
    xTaskCreate(producteur, "Prod 2", 2048, &p2, 1, NULL);
    xTaskCreate(consommateur, "Conso", 2048, NULL, [[2]], NULL);   // plus prioritaire : vide la file
}
```

@@ id=isr-semaphore ch=tp1 title="Bouton sur interruption et sémaphore"
Règle d'or : une routine d'interruption (ISR) doit être **très courte**. Elle ne fait que **signaler** l'événement (sémaphore binaire, avec la variante `FromISR`), et c'est une tâche qui fait le travail. Si la tâche réveillée est plus prioritaire que celle qui a été interrompue, on demande un changement de contexte immédiat à la sortie de l'ISR.

```trou-c
// Arduino-ESP32 (comme au TP 1) : FreeRTOS est déjà là, setup() tourne dans une tâche
const int PIN_BOUTON = 0;      // bouton actif à l'état bas (pull-up)
const int PIN_LED = 2;
static SemaphoreHandle_t semISR;

void IRAM_ATTR isr_bouton() {                           // en IRAM, comme vu au TP 1
    BaseType_t tacheReveillee = pdFALSE;
    [[xSemaphoreGiveFromISR]](semISR, &tacheReveillee);   // version utilisable dans une ISR
    if (tacheReveillee)
        [[portYIELD_FROM_ISR]]();                           // basculer tout de suite vers la tâche
}

void tache_bouton(void *param) {
    bool allumee = false;
    for (;;) {
        xSemaphoreTake(semISR, portMAX_DELAY);           // dort jusqu'au prochain appui
        allumee = !allumee;
        digitalWrite(PIN_LED, allumee ? HIGH : LOW);
    }
}

void setup() {
    pinMode(PIN_LED, OUTPUT);
    pinMode(PIN_BOUTON, [[INPUT_PULLUP]]);
    semISR = [[xSemaphoreCreateBinary]]();
    // FALLING : front descendant, c'est-à-dire au moment de l'appui (bouton actif bas)
    attachInterrupt(digitalPinToInterrupt(PIN_BOUTON), isr_bouton, [[FALLING]]);
    xTaskCreate(tache_bouton, "bouton", 2048, NULL, 5, NULL);
}

void loop() {}
```
