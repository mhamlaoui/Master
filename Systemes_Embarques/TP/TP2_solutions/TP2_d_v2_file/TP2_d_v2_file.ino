// TP2 - d) VERSION 2 : outil FreeRTOS = FILE DE MESSAGES avec TIMEOUT
//   Une seule tâche (printMessages) touche à la matrice et au port série
//   => plus de ressource partagée => plus besoin de mutex.
//   BLEU dans la zone de la tâche qui a envoyé, VERT quand la file est vide.
#include <Adafruit_NeoPixel.h>

#define LED_PIN        14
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
  int  provenance;
} Message;

typedef struct { int id; int periode_ms; } ParamTache;

static const uint8_t msg_queue_len = 5;
static QueueHandle_t msg_queue;
static ParamTache param1 = {1, 1000};
static ParamTache param2 = {2,  500};

void allumer_zone(int zone, uint32_t couleur) {
  int row_min = (zone == 1 || zone == 3) ? 4 : 0;
  int col_min = (zone >= 2) ? 4 : 0;
  for (int r = row_min; r < row_min + 4; r++)
    for (int c = col_min; c < col_min + 4; c++)
      pixels.setPixelColor(r * 8 + c, couleur);
  pixels.show();
}

void printMessages(void *parameters) {
  Message m;
  while (1) {
    // On attend au plus 100 ms : si rien n'arrive, la file est vide
    if (xQueueReceive(msg_queue, &m, 100 / portTICK_PERIOD_MS) == pdTRUE) {
      allumer_zone(ZONE_PRINT, NOIR);
      Serial.printf("%s depuis la tache %d\n", m.contenu, m.provenance);
      int zone = (m.provenance == 1) ? ZONE_TACHE1 : ZONE_TACHE2;
      allumer_zone(zone, BLEU);
      vTaskDelay(200 / portTICK_PERIOD_MS);
      allumer_zone(zone, NOIR);
    } else {
      allumer_zone(ZONE_PRINT, VERT);   // timeout => file vide
    }
  }
}

// Les tâches d'envoi ne touchent plus du tout aux LEDs
void sendMessage(void *parameters) {
  ParamTache *p = (ParamTache *)parameters;
  int nb_messages = 0;
  Message m;
  m.provenance = p->id;
  while (1) {
    snprintf(m.contenu, TAILLE_MESSAGE, "[message %d]", ++nb_messages);
    xQueueSend(msg_queue, &m, portMAX_DELAY);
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

  msg_queue = xQueueCreate(msg_queue_len, sizeof(Message));
  Serial.println("--- TP2 d v2 (file + timeout) ---");

  xTaskCreate(printMessages, "Print",  4096, NULL,    1, NULL);
  xTaskCreate(sendMessage,   "Send 1", 4096, &param1, 1, NULL);
  xTaskCreate(sendMessage,   "Send 2", 4096, &param2, 1, NULL);
  vTaskDelete(NULL);
}

void loop() {}
