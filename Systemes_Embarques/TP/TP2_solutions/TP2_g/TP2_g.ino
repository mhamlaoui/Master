// TP2 - g) Appuis répétés et rapides : f) + anti-rebond dans l'ISR
#include <Adafruit_NeoPixel.h>

#define LED_PIN        14
#define LED_COUNT      64
#define LUMINOSITE     10   // NE PAS DEPASSER 10 !
#define BOUTON_PIN     0    // bouton BOOT (actif à l'état bas, cf. TP1)
#define TAILLE_MESSAGE 32

#define ZONE_TACHE1 0
#define ZONE_TACHE2 1
#define ZONE_PRINT  2
#define ZONE_BOUTON 3

#define PROV_BOUTON 3

Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_RGB + NEO_KHZ800);
#define ROUGE  pixels.Color(255, 0, 0)
#define VERT   pixels.Color(0, 255, 0)
#define BLEU   pixels.Color(0, 0, 255)
#define BLANC  pixels.Color(255, 255, 255)
#define NOIR   pixels.Color(0, 0, 0)

typedef struct {
  char contenu[TAILLE_MESSAGE];
  int  provenance;            // 1, 2 ou PROV_BOUTON
} Message;

typedef struct { int id; int periode_ms; } ParamTache;

static const uint8_t msg_queue_len = 5;
static QueueHandle_t msg_queue;
static ParamTache param1 = {1, 1000};
static ParamTache param2 = {2,  500};
static TaskHandle_t handle_tache1 = NULL;
static TaskHandle_t handle_tache2 = NULL;

void allumer_zone(int zone, uint32_t couleur) {
  int row_min = (zone == 1 || zone == 3) ? 4 : 0;
  int col_min = (zone >= 2) ? 4 : 0;
  for (int r = row_min; r < row_min + 4; r++)
    for (int c = col_min; c < col_min + 4; c++)
      pixels.setPixelColor(r * 8 + c, couleur);
  pixels.show();
}

// ISR : courte, en IRAM, uniquement des fonctions ...FromISR
void ARDUINO_ISR_ATTR isr_bouton() {
  // anti-rebond logiciel : on ignore tout front < 250 ms après le précédent
  static uint32_t dernier_appui = 0;
  uint32_t maintenant = millis();
  if (maintenant - dernier_appui < 250) return;
  dernier_appui = maintenant;
  BaseType_t reveil = pdFALSE;           // pdFALSE au départ !
  static Message m = { "*** BOUTON ! ***", PROV_BOUTON };
  xQueueSendFromISR(msg_queue, &m, &reveil);   // non bloquant (file pleine => perdu)
  // demande de remise à zéro : chaque tâche remettra SON compteur à 0
  vTaskNotifyGiveFromISR(handle_tache1, &reveil);
  vTaskNotifyGiveFromISR(handle_tache2, &reveil);
  portYIELD_FROM_ISR(reveil);            // bascule tout de suite si une tâche a été réveillée
}

void printMessages(void *parameters) {
  Message m;
  while (1) {
    if (xQueueReceive(msg_queue, &m, 100 / portTICK_PERIOD_MS) == pdTRUE) {
      allumer_zone(ZONE_PRINT, NOIR);
      int zone; uint32_t couleur;
      if (m.provenance == PROV_BOUTON) {
        Serial.printf("%s\n", m.contenu);          // message spécial
        zone = ZONE_BOUTON; couleur = BLANC;
      } else {
        Serial.printf("%s depuis la tache %d\n", m.contenu, m.provenance);
        zone = (m.provenance == 1) ? ZONE_TACHE1 : ZONE_TACHE2;
        couleur = BLEU;
      }
      allumer_zone(zone, couleur);
      vTaskDelay(200 / portTICK_PERIOD_MS);
      allumer_zone(zone, NOIR);
    } else {
      allumer_zone(ZONE_PRINT, VERT);   // file vide
    }
  }
}

void sendMessage(void *parameters) {
  ParamTache *p = (ParamTache *)parameters;
  int nb_messages = 0;      // compteur LOCAL : seule cette tâche y touche
  Message m;
  m.provenance = p->id;
  while (1) {
    snprintf(m.contenu, TAILLE_MESSAGE, "[message %d]", ++nb_messages);
    xQueueSend(msg_queue, &m, portMAX_DELAY);
    // Au lieu de vTaskDelay : on attend une NOTIFICATION avec un timeout = période.
    //  - timeout (0 notif reçue)  -> fonctionnement normal
    //  - notif reçue (bouton)     -> remise à zéro, faite PAR LA TACHE elle-même
    // pdTRUE : on remet le compteur de notifications à 0 => 10 appuis = 1 seul reset
    if (ulTaskNotifyTake(pdTRUE, p->periode_ms / portTICK_PERIOD_MS) > 0) {
      nb_messages = 0;
    }
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  pixels.begin();
  pixels.setBrightness(LUMINOSITE);
  pixels.clear();
  pixels.show();

  // 1) créer la file AVANT d'activer l'interruption qui l'utilise
  msg_queue = xQueueCreate(msg_queue_len, sizeof(Message));
  Serial.println("--- TP2 g ---");

  xTaskCreate(printMessages, "Print",  4096, NULL,    1, NULL);
  // on garde les "handles" pour pouvoir notifier les tâches depuis l'ISR
  xTaskCreate(sendMessage,   "Send 1", 4096, &param1, 1, &handle_tache1);
  xTaskCreate(sendMessage,   "Send 2", 4096, &param2, 1, &handle_tache2);

  // 2) seulement maintenant : le bouton
  pinMode(BOUTON_PIN, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BOUTON_PIN), isr_bouton, RISING);
  vTaskDelete(NULL);
}

void loop() {}
