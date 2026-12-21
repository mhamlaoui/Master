## Pourquoi un RTOS ?

Prenons la **réception série** logicielle : une interruption sur front descendant (bit de start) lance un code qui attend une demi-période, lit le bit, attend une période, lit le suivant… huit fois. Pendant ces attentes **internes au code de réception**, le processeur ne fait rien. Avec **deux ports série**, le modèle « tout dans les ISR » ne passe plus à l’échelle.

Avec un **RTOS** :

- on crée deux instances d’une **tâche** de réception, une par port ;
- le délai d’attente de chaque tâche est **rendu au RTOS**, qui l’utilise pour exécuter l’autre tâche ;
- le RTOS gère l’interruption, déclenche la tâche, et **partage le temps** entre les tâches.

> [!def] Rôle du RTOS
> - exploiter efficacement le matériel en **basculant** d’une tâche à l’autre ;
> - fournir des **services** aux tâches (délais, synchronisation, communication, mémoire).

| Avantages | Inconvénients |
|---|---|
| logiciel **modulaire**, composants réutilisables | plus dur à programmer correctement |
| plus fiable : erreurs isolées | coût en mémoire et en cycles (ordonnanceur, tick) |
| tâches concurrentes, priorités | les ISR restent prioritaires sur toutes les tâches |
| travail réparti dans une équipe | retards en cascade possibles (*lag*) |
| indispensable pour WiFi et BLE | |

## Tâches et handlers

- **Tâche** : application gérée par le RTOS, qui contrôle son lancement, sa terminaison, sa préemption… Elle peut appeler les **API** du RTOS.
- **Handler** : code exécuté en **interrompant** le code courant : *interrupt handler* (ISR), *cyclic handler* (périodique), *exception handler* (erreur d’adressage, division par zéro). Un handler a une priorité **supérieure** à toutes les tâches et s’exécute en général **interruptions masquées**.

## Changement de contexte

> [!def] Contexte
> Ensemble des **valeurs des registres** du processeur pendant l’exécution d’une tâche (dont le PC et le pointeur de pile).

Passer de la tâche 1 à la tâche 2 :

1. sauvegarder les registres de la tâche 1 dans la zone mémoire de cette tâche ;
2. restaurer les registres de la tâche 2 dans le processeur ;
3. le PC pointe maintenant sur les instructions de la tâche 2.

Le **dispatch** transfère le droit d’exécution d’une tâche à une autre ; il inclut un changement de contexte.

Le **TCB** (*Task Control Block*) décrit chaque tâche : état, priorité, pointeur de pile, registres sauvegardés, compteur de timeout, pointeurs vers les TCB précédent et suivant (listes chaînées).

## Les états d’une tâche

```automaton
%% Les quatre états d’une tâche et les événements qui la font passer de l’un à l’autre
state Dormant @ 0,0 initial
state Ready @ 1.6,0
state Running @ 3.2,0 mark
state Waiting @ 2.4,1.4
Dormant -> Ready : Activate_task
Ready -> Running : dispatch
Running -> Ready : préemption
Running -> Waiting : API bloquante
Waiting -> Ready : événement | timeout
```

Il faut ajouter deux transitions vers **Dormant** : `Terminate_task` (depuis Ready ou Waiting) et `Self-terminate` (depuis Running).

- **Running** : la tâche a le CPU ; une seule à la fois (par cœur), la plus prioritaire des prêtes.
- **Ready** : prête, mais une tâche plus prioritaire s’exécute (ou elle vient d’être préemptée).
- **Waiting** : attend un événement (fin d’un délai, sémaphore, message…) ; elle a abandonné son droit à s’exécuter.
- **Dormant** : enregistrée auprès du RTOS mais pas encore activée.

## Ordonnancement par priorité

- chaque tâche a une **priorité fixée** à l’initialisation ;
- le RTOS choisit la tâche **la plus prioritaire** parmi les **Ready** ;
- dans le RTOS générique du cours, **plus la valeur est basse, plus la priorité est haute** (0 = la plus haute) ;
- à priorité égale : **une file par priorité**, la tâche qui devient prête va **en fin de file** : *priority-based First-Come, First-Served* ;
- avec **préemption** : le RTOS a le droit d’**arracher** le processeur à une tâche en cours, soit parce qu’une tâche plus prioritaire vient de devenir prête, soit parce que la tâche a épuisé sa tranche de temps (*timeslice*). Sans préemption, une tâche garde le CPU jusqu’à ce qu’elle le rende d’elle-même (elle se bloque ou se termine).

> [!warn] Ne pas confondre avec FreeRTOS
> En **FreeRTOS**, c’est l’inverse : **plus le nombre est grand, plus la tâche est prioritaire** ; 0 est la priorité de la tâche *idle*. Lire l’énoncé : l’annale utilise H = 3, M = 2, L = 1.

## Interruptions et API

Une ISR qui appelle `Activate_task(1)` passe la tâche 1 de Dormant à Ready. À la fin de l’ISR, l’ordonnanceur peut choisir la tâche 1 si elle est plus prioritaire que la tâche interrompue : l’exécution **ne revient pas forcément** à la tâche interrompue.

| Interruptions **gérées** par le RTOS | **Non gérées** |
|---|---|
| peuvent appeler (certaines) API | aucun appel d’API possible |
| ISR courte, traitement délégué à une tâche, cascades faciles | code indépendant du RTOS |
| surcoût important | faible surcoût, **plus prioritaires** |

> [!ex] Direction assistée
> Un *cyclic handler* garantit le contrôle à intervalle régulier ; l’interruption du capteur doit être prise en compte en **moins de 1 µs**. Entre deux, le RTOS exécute des tâches moins prioritaires : affichage du tableau de bord, lecture d’autres capteurs.

## Les services du RTOS générique

| API | Effet |
|---|---|
| `Activate_task(id)` | Dormant → Ready |
| `Self-terminate_task` | Running → Dormant (la tâche appelante) |
| `Terminate_task(id)` | Ready ou Waiting → Dormant |
| `Delay(t)` | Running → Waiting pendant $t$, puis Ready |
| `Acquire_semaphore(id)` / `Release_semaphore(id)` | prendre / rendre un jeton |
| `Wait_flag(id, motif)` / `Set_flag(id, motif)` | attendre / positionner des bits d’événement |
| `Send_message` / `Receive_message` | boîte aux lettres (*mailbox*) |
| `Acquire_fixed_memory_block` | pool mémoire de blocs fixes |
| `Sleep` / `Wakeup(id)` | s’endormir / réveiller une tâche |
| `Change_priority`, `Rotate_ready_queue` | modifier l’ordonnancement |
| `Disable/Enable_dispatch`, `Lock/Unlock_CPU` | sections critiques |

### Sémaphores

**L’image du sémaphore** : une boîte qui contient des **jetons**. Pour utiliser la ressource, une tâche doit prendre un jeton ; quand elle a fini, elle le remet. S’il n’y a plus de jeton, la tâche attend son tour. Avec un seul jeton, une seule tâche à la fois peut utiliser la ressource (exclusion mutuelle).

- `Acquire_semaphore` : si un jeton est disponible, l’appel réussit ; sinon la tâche passe en **Waiting** dans la file du sémaphore.
- `Release_semaphore` : si des tâches attendent, le jeton est donné à la **plus prioritaire** (FCFS à priorité égale), qui passe Ready ; sinon le compteur augmente.
- **Sémaphore à compteur** : $n$ jetons ; une tâche peut rendre un jeton qu’elle n’a pas pris ; **une ISR peut rendre** un jeton ; la valeur initiale peut être **0** (sémaphore de signalisation).

> [!ex] Compteur
> Un sémaphore à 2 jetons, quatre tâches A, B, C, D.
> 1. A prend un jeton : il en reste 1. C prend un jeton : il en reste 0.
> 2. B demande un jeton : il n’y en a plus, B passe en **Waiting**. D demande aussi : Waiting.
> 3. A rend son jeton. Comme des tâches attendent, le jeton n’est pas remis dans la boîte : il est donné **directement** à la plus prioritaire des tâches en attente (disons B), qui passe Ready. Le compteur reste donc à 0, et D attend toujours.

Usages : **exclusion mutuelle** sur une ressource partagée, et **signalisation** (« lever un drapeau ») entre tâches ou depuis une ISR.

### Event flags

Une table de registres d’événements ; chaque tâche attend un **motif de bits**.

> [!ex] Synchronisation sur un motif
> 1. La tâche 3 appelle `Wait_flag(3, 0110)` : « je veux que les bits 1 et 2 du registre d’événements n° 3 soient à 1 ». Le registre vaut `0000`, le motif n’est pas atteint : la tâche 3 passe en **Waiting**.
> 2. La tâche 5 appelle `Set_flag(3, 0100)` : le registre devient `0100`. Seul le bit 2 est à 1, la tâche 3 continue d’attendre.
> 3. La tâche 5 appelle `Set_flag(3, 0010)` : le registre devient `0110`, le motif est complet, la tâche 3 passe **Ready**.

- une ISR **peut** appeler `Set_flag`, **pas** `Wait_flag` ;
- le RTOS doit tester le motif de chaque tâche en attente : la file n’est pas une simple FIFO, d’où un **coût élevé** qui croît avec le nombre de tâches.

### Timeout et polling

Les API qui mettent en Waiting acceptent :

- un **timeout** : à son expiration, la tâche repasse Ready **quel que soit son rang** dans la file. Un bug ou un événement qui n’arrive jamais ne bloque pas le système ;
- une option de **polling** : la tâche n’est **jamais** mise en Waiting ; l’appel renvoie un échec si la ressource n’est pas disponible (essai **non bloquant**).

> [!warn] Ce que les handlers n’ont pas le droit de faire
> Seules les **tâches** peuvent appeler les API bloquantes. Une ISR ou un cyclic handler doit finir le plus vite possible (interruptions masquées) : il ne peut les appeler qu’avec l’option **polling**.

## Le tick

> [!def] Tick
> Interruption **périodique** qui sert d’unité de temps au RTOS (*tick interval*), généralement **1 ms**, au mieux une centaine de µs sur un processeur rapide.

À chaque tick, le RTOS :

- déclenche les *cyclic handlers* dont c’est l’heure ;
- décrémente les **timeouts** des TCB ; à zéro, la tâche passe de Waiting à Ready et change de file.

Pendant ce travail, les **interruptions sont masquées**, et sa durée dépend de la taille des files (les event flags coûtent cher).

> [!thm] Le compromis du tick
> - tick **court** → gestion du temps **plus précise** ;
> - tick **court** → **surcoût** plus grand : tâches interrompues plus souvent, interruptions masquées plus souvent, réactivité dégradée.
>
> Efficacité CPU = temps alloué à l’application / temps consommé par l’OS.

> [!exam] À retenir
> - Contexte = valeurs des registres ; TCB = fiche de la tâche.
> - États : Dormant, Ready, Running, Waiting.
> - RTOS générique : 0 = plus haute priorité ; FreeRTOS : nombre grand = plus haute.
> - Release_semaphore → jeton à la tâche en attente la plus prioritaire.
> - Les handlers n’appellent pas d’API bloquante (sauf option polling).
> - Tick court : précis mais coûteux.
