// TP2 - a) Correction de l'exercice 2 du TD2 (copiée telle quelle depuis le sujet)
#define TAILLE_MESSAGE 32

static const uint8_t msg_queue_len = 5;
static QueueHandle_t msg_queue;

void printMessages(void *parameters) {
  char buffer_message[TAILLE_MESSAGE];
  while (1) {
    xQueueReceive(msg_queue, (void *)buffer_message, portMAX_DELAY);
    Serial.println(buffer_message);
  }
}

void sendMessage(void *parameters) {
  int nb_messages = 0;
  char buffer_tache[TAILLE_MESSAGE];
  while (1) {
    sprintf(buffer_tache, "[Depuis 1 message %d]", ++nb_messages);
    xQueueSend(msg_queue, (void *)buffer_tache, portMAX_DELAY);
    vTaskDelay(1000 / portTICK_PERIOD_MS);
  }
}

void sendMessage2(void *parameters) {
  int nb_messages = 0;
  char buffer_tache[TAILLE_MESSAGE];
  while (1) {
    sprintf(buffer_tache, "[Depuis 2 message %d]", ++nb_messages);
    xQueueSend(msg_queue, (void *)buffer_tache, portMAX_DELAY);
    vTaskDelay(500 / portTICK_PERIOD_MS);
  }
}

void setup() {
  delay(1000);
  Serial.begin(115200);
  while (!Serial) delay(10);   // nécessite Tools > USB CDC On Boot : Enabled
  vTaskDelay(1000 / portTICK_PERIOD_MS);
  Serial.println();
  Serial.println("---FreeRTOS Queue Demo---");

  msg_queue = xQueueCreate(msg_queue_len, TAILLE_MESSAGE * sizeof(char));

  xTaskCreate(sendMessage,   "Send Message 1", 4096, NULL, 1, NULL);
  xTaskCreate(sendMessage2,  "Send Message 2", 4096, NULL, 1, NULL);
  xTaskCreate(printMessages, "Print Messages", 4096, NULL, 1, NULL);
}

void loop() {}
