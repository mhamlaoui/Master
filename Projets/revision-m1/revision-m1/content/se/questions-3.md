@@ ch=td2 lv=2 src="TD2"
Deux tâches exécutent `local = shared; local++; vTaskDelay(...); shared = local;`. Que constate-t-on ?
@ok Des valeurs en double, des incrémentations perdues et même des retours en arrière
@no Une incrémentation correcte de 1 à chaque affichage
@no Un plantage immédiat
@no Un interblocage
@x
Mise à jour perdue : chaque tâche écrase le travail de l’autre.

@@ ch=td2 lv=2 src="TD2"
Supprimer le `vTaskDelay` entre la lecture et l’écriture corrige-t-il le problème ?
@faux
@x
L’erreur devient rare mais reste possible (préemption, interruption, second cœur).

@@ ch=td2 lv=2 src="TD2"
Quand faut-il créer le mutex qui protège `shared_var` ?
@ok Avant de créer les tâches qui l’utilisent
@no Dans chaque tâche
@no Après la première utilisation
@no Jamais, un sémaphore binaire suffit toujours
@x

@@ ch=td2 lv=2 src="TD2"
Que protège le mot-clé `volatile` ?
@ok Il empêche le compilateur de garder la variable en registre : chaque accès se fait en mémoire
@no Il rend les accès atomiques
@no Il remplace un mutex
@no Il place la variable en flash
@x
Il ne protège pas contre les accès concurrents.

@@ ch=td2 lv=2 src="TD2" ctx=td2-tampon
Dans le TD 2, pourquoi `rang_buffer` doit-il être `volatile` ?
@ok Sinon le compilateur pourrait lire la variable une seule fois avant la boucle de printBuffer et ne jamais voir le tampon se remplir
@no Pour éviter les conditions de course
@no Pour que le tampon soit en RAM
@no Pour accélérer la copie
@x

@@ ch=td2 lv=2 src="TD2" ctx=td2-tampon
Quels défauts présente le programme du tampon partagé ?
@ok Messages tronqués et messages perdus
@ok Conditions de course sur `rang_buffer`
@ok Attente active dans printBuffer
@no Débordement de pile garanti
@x

@@ ch=td2 lv=2 src="TD2"
Sur un ESP32, que provoque une tâche qui fait de l’attente active à la même priorité que les autres ?
@ok La tâche idle ne s’exécute plus et le task watchdog redémarre la carte
@no Rien de particulier
@no Une erreur de compilation immédiatement signalée par le compilateur C utilisé
@no Une nette réduction de la consommation électrique globale de tout le système
@x

@@ ch=td2 lv=2 src="TD2"
Quel outil FreeRTOS remplace avantageusement le tampon partagé ?
@ok Une file de messages (xQueueCreate, xQueueSend, xQueueReceive)
@no Une variable supplémentaire déclarée volatile un peu partout dans le code
@no Un vTaskDelay plus long
@no Une priorité nettement plus haute accordée à la tâche printBuffer
@x
Copie des données, thread-safe, réception bloquante.

@@ ch=td2 lv=2 src="TD2"
Pourquoi `xQueueReceive(file, &msg, portMAX_DELAY)` est-il efficace ?
@ok La tâche est bloquée sans consommer de CPU jusqu’à l’arrivée d’un message
@no Il interroge sans cesse la file en boucle, le plus vite possible, sans jamais dormir
@no Il désactive les interruptions
@no Il augmente la priorité de la tâche
@x

@@ ch=td2 lv=3 src="TD2"
Pourquoi faut-il tester la valeur de retour de `xQueueSend` ?
@ok Pour savoir si le message a été perdu parce que la file est restée pleine
@no Parce qu’il renvoie directement le message reçu à son expéditeur d’origine initial
@no Pour libérer proprement toute la mémoire allouée dynamiquement au tampon partagé
@no Ce n’est pas utile
@x

@@ ch=td3 lv=1 src="TD3"
Que signifie le 3ᵉ argument `pdTRUE` de `xTimerCreate` ?
@ok Timer auto-reload : il se relance automatiquement (périodique)
@no Timer à un seul coup
@no Un timer qui démarre immédiatement et une seule fois dès sa création
@no Un timer logiciel configuré avec une très haute priorité d’exécution
@x

@@ ch=td3 lv=2 src="TD3"
Un timer de 200 ms inverse la LED à chaque déclenchement. Quelle est la fréquence de clignotement (en Hz) ?
@num 2.5
@tol 0.01
@x
Période complète allumé + éteint = 400 ms.

@@ ch=td3 lv=2 src="TD3" ctx=td3-timers
Dans traceCount, à quoi sert l’ID du timer ?
@ok De compteur persistant entre deux appels du callback
@no De simple nom textuel librement donné au timer logiciel créé
@no De période
@no De priorité
@x
`pvTimerGetTimerID` / `vTimerSetTimerID`.

@@ ch=td3 lv=2 src="TD3" ctx=td3-timers
Quelle valeur affiche le premier appel de traceCount (`printf("%08d", timerCount++)` avec ID initial 0) ?
@ok 00000000
@no 00000001 (c’est-à-dire un)
@no 1
@no -1
@x
Post-incrémentation : on affiche l’ancienne valeur.

@@ ch=td3 lv=2 src="TD3"
Dans quel contexte s’exécutent les callbacks des timers logiciels FreeRTOS ?
@ok Dans la tâche démon des timers
@no Dans une interruption matérielle
@no Dans la tâche loop
@no Dans une tâche créée pour chaque timer
@x
D’où l’interdiction d’y bloquer.

@@ ch=td3 lv=2 src="TD3"
Peut-on appeler `vTaskDelay` dans un callback de timer logiciel ?
@faux
@x
Cela bloquerait la tâche démon et retarderait tous les timers.

@@ ch=td3 lv=2 src="TD3" ctx=td3-file
La file du TD 3 contient des `struct message { char count; char *pData; }`. Que copie `xQueueSend` ?
@ok La structure, donc le pointeur, pas la lettre pointée
@no La lettre pointée
@no La totalité complète du grand tableau de données nommé data
@no Rien, car il passe une référence directe à la structure
@x
Correct ici car `data` est globale et jamais modifiée.

@@ ch=td3 lv=2 src="TD3" ctx=td3-file
Quelle lettre est associée au compteur 26 (data[x] = 'A' + x) ?
@ans [
@x
'A' + 26 = '[' (après 'Z').

@@ ch=td3 lv=3 src="TD3"
Producteur : 3 messages toutes les 10 ticks ; consommateur : au moins 4 ticks par message. Que se passe-t-il ?
@ok La file se remplit puis bloque le producteur : le débit est fixé par le consommateur
@no Des messages sont perdus en permanence
@no Le consommateur attend toujours
@no Interblocage
@x
300 msg/s produits contre au plus 250 msg/s consommés.

@@ ch=td3 lv=3 src="TD3" ctx=td3-file
Quel risque présente `xQueueReceive(queue, &dataReceived, 1000)` sans test de retour ?
@ok En cas de timeout, afficher un ancien message ou déréférencer un pointeur non initialisé
@no Aucun
@no Bloquer définitivement
@no Vider la file
@x

@@ ch=td3 lv=3 src="TD3" ctx=td3-file
Pourquoi `char cnt` est-il dangereux dans `&data[cnt++ % DATA_LENGTH]` ?
@ok Si char est signé, il devient négatif après 127 et l’index sort du tableau
@no Il est trop lent
@no Il ne peut pas dépasser 32
@no Il est malencontreusement partagé entre plusieurs tâches concurrentes du système
@x
Utiliser `uint8_t` ou `unsigned`.
