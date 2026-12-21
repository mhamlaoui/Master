@@ ch=tp1 lv=1 src="TP 1"
Le bouton BOOT est relié à la masse, avec une résistance de tirage vers 3,3 V. Quel niveau logique lit-on quand il est **appuyé** ?
@ok 0 (LOW) : il est active low
@no 1 (HIGH) : il est active high
@no Une valeur aléatoire : la broche est flottante
@no Cela dépend de `INPUT` ou `INPUT_PULLUP`
@x
Appuyé, le bouton relie la broche à 0 V ; relâché, la résistance la tire à 3,3 V.

@@ ch=tp1 lv=2 src="TP 1"
Pourquoi un programme qui détecte le passage HIGH → LOW affiche-t-il parfois plusieurs messages pour un seul appui ?
@ok À cause des rebonds mécaniques du contact, vus comme plusieurs fronts
@no Parce que `digitalRead` est trop lent
@no Parce que la résistance de tirage (pull-up) externe est très mal dimensionnée
@no Parce que la fonction `loop` est exécutée en parallèle sur les deux cœurs
@x
Le contact oscille quelques millisecondes ; l’anti-rebond n’accepte un changement que s’il est stable (50 ms).

@@ ch=tp1 lv=2 src="TP 1"
Avec `IRAM_ATTR`, `mon_isr` est à l’adresse 0x4037799C ; sans, à 0x4201CBA8. Où est-elle rangée sans l’attribut ?
@ok En flash, lue à travers le cache (iram0_2_seg)
@no Placée directement en IRAM interne (iram0_0_seg)
@no Placée directement en RAM de données (DRAM) externe
@no En ROM
@x
iram0_2_seg va de 0x42000020 à 0x42800000 : flash mappée. Si le cache est coupé (écriture en flash), l’ISR ne peut plus s’exécuter.

@@ ch=tp1 lv=1 src="TP 1"
`timerBegin(1000000)` puis `timerAlarm(timer, 1000000, true, 0)` : quelle est la période de l’alarme, en secondes ?
@num 1
@x
Le compteur avance à 1 MHz (1 tick = 1 µs) ; 1 000 000 ticks = 1 s, avec rechargement automatique.

@@ ch=tp1 lv=2 src="TP 1"
Dans une routine d’interruption sur ESP32, on peut appeler `Serial.printf` pour afficher un compteur.
@faux
@x
`printf` prend des verrous, peut attendre le port série et est en flash : interdit en ISR. L’ISR note, la boucle affiche.

@@ ch=tp1 lv=2 src="TP 1"
Quelle fonction protège une section critique **dans une ISR** sur l’ESP32 ?
@ok `portENTER_CRITICAL_ISR(&m)`
@no `portENTER_CRITICAL(&m)`
@no `noInterrupts()` seul suffit, même sur deux cœurs
@no `xSemaphoreTake(mutex, portMAX_DELAY)`
@x
Variante `_ISR` dans l’interruption, `portENTER_CRITICAL` dans une tâche ou `loop` ; le spinlock protège aussi contre l’autre cœur.
