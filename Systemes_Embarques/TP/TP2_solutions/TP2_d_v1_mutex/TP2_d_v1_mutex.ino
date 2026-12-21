// TP2 - d) VERSION 1 : outil FreeRTOS = MUTEX (chaque tâche pilote ses LEDs)
//   zone 0 = tâche sendMessage 1, zone 1 = tâche sendMessage 2,
//   zone 2 = tâche printMessages, zone 3 = bouton (plus tard)
//   BLEU = envoi (fait par la tâche qui envoie), VERT = file vide, ROUGE = réception
#include <Adafruit_NeoPixel.h>

#define LED_PIN        14   // matrice WS2812 de l'ESP32-S3-Matrix (cf. TP1)
#define LED_COUNT      64
#define LUMINOSITE     10   // NE PAS DEPASSER 10 !
#define TAILLE_MESSAGE 32

#define ZONE_TACHE1 0
#define ZONE_TACHE2 1
#define ZONE_PRINT  2
#define ZONE_BOUTON 3

Adafruit_NeoPixel pixels(LED_COUNT, LED_PIN, NEO_RGB + NEO_KHZ800);
#define ROUGE  pixels.Color(255, 0, 0)
#define VERT   pixels.Color(0, 255, 0)
#define BLEU   pixels.Color(0, 0, 255)
#define BLANC  pixels.Color(255, 255, 255)
#define NOIR   pixels.Color(0, 0, 0)

typedef struct {
  char contenu[TAILLE_MESSAGE];
  int  provenance;            // 1 = tâche 1, 2 = tâche 2
} Message;

typedef struct {               // paramètres passés à chaque tâche d'envoi
  int id;
  int periode_ms;
  int zone;
} ParamTache;

static const uint8_t   msg_queue_len = 5;
static QueueHandle_t   msg_queue;
static SemaphoreHandle_t mutex_leds;   // la matrice est partagée entre 3 tâches

static ParamTache param1 = {1, 1000, ZONE_TACHE1};
static ParamTache param2 = {2,  500, ZONE_TACHE2};

// Colorie une des 4 zones (même découpage que Matrix_zone du TP1)
void allumer_zone(int zone, uint32_t couleur) {
  int row_min = (zone == 1 || zone == 3) ? 4 : 0;
  int col_min = (zone >= 2) ? 4 : 0;
  for (int r = row_min; r < row_min + 4; r++)
    for (int c = col_min; c < col_min + 4; c++)
      pixels.setPixelColor(r * 8 + c, couleur);
  pixels.show();
}

// Version protégée : on ne garde le mutex QUE pendant l'écriture,
// pas pendant le délai (les zones sont disjointes)
void flash_zone(int zone, uint32_t couleur) {
  xSemaphoreTake(mutex_leds, portMAX_DELAY);
  allumer_zone(zone, couleur);
  xSemaphoreGive(mutex_leds);
  vTaskDelay(200 / portTICK_PERIOD_MS);
  xSemaphoreTake(mutex_leds, portMAX_DELAY);
  allumer_zone(zone, NOIR);
  xSemaphoreGive(mutex_leds);
}

void printMessages(void *parameters) {
  Message m;
  while (1) {
    xQueueReceive(msg_queue, &m, portMAX_DELAY);
    Serial.printf("%s depuis la tache %d\n", m.contenu, m.provenance);
    flash_zone(ZONE_PRINT, ROUGE);
    // Plus rien dans la file ? -> zone de printMessages en VERT
    if (uxQueueMessagesWaiting(msg_queue) == 0) {
      xSemaphoreTake(mutex_leds, portMAX_DELAY);
      allumer_zone(ZONE_PRINT, VERT);
      xSemaphoreGive(mutex_leds);
    }
  }
}

// UNE seule fonction pour les deux tâches : le paramètre fait la différence
void sendMessage(void *parameters) {
  ParamTache *p = (ParamTache *)parameters;
  int nb_messages = 0;
  Message m;
  m.provenance = p->id;
  while (1) {
    snprintf(m.contenu, TAILLE_MESSAGE, "[message %d]", ++nb_messages);
    xQueueSend(msg_queue, &m, portMAX_DELAY);   // copie de m dans la file
    flash_zone(p->zone, BLEU);
    vTaskDelay(p->periode_ms / portTICK_PERIOD_MS);
  }
}

void setup() {
  Serial.begin(115200);
  delay(1000);
  pixels.begin();
  pixels.setBrightness(LUMINOSITE);
  pixels.clear();
  pixels.show();

  mutex_leds = xSemaphoreCreateMutex();
  msg_queue  = xQueueCreate(msg_queue_len, sizeof(Message));
  Serial.println("--- TP2 d v1 (mutex) ---");

  xTaskCreate(printMessages, "Print",  4096, NULL,    1, NULL);
  xTaskCreate(sendMessage,   "Send 1", 4096, &param1, 1, NULL);
  xTaskCreate(sendMessage,   "Send 2", 4096, &param2, 1, NULL);
  vTaskDelete(NULL);   // on supprime la tâche setup/loop, inutile
}

void loop() {}
