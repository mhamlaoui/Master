## Ce que travaille ce TP

On programme une carte **ESP32-S3-Matrix** (Waveshare) avec l’IDE Arduino : lire un bouton (scrutation, résistance de tirage, rebonds), réagir par **interruption**, comprendre **où le linker place** une routine d’interruption (IRAM ou flash), piloter des LED **WS2812** (une seule LED puis la matrice 8 × 8), et utiliser un **timer matériel**, avec une section critique pour les données partagées avec l’ISR.

> [!warn] Ce qui est propre à la carte
> Les numéros de broches ci-dessous sont ceux qu’utilisent les programmes de l’énoncé : **GPIO 14** pour la matrice de LED (`RGB_Control_PIN 14`, exercice 7) et **GPIO 0** pour le bouton BOOT (`Button button1 = {0, …}`, exercice 3). Vérifie-les sur le schéma de la carte (`ESP32-S3-Matrix-Sch.pdf`), c’est ce que demande l’exercice 1.

## Mise en route

> [!enonce] Énoncé — Mise en route
> Télécharger l’IDE Arduino (AppImage), lui donner le droit d’exécution, le lancer ; installer le support des cartes **esp32** d’Espressif dans le gestionnaire de cartes ; choisir la carte **ESP32-S3-Matrix**. Si la carte ne se programme pas : maintenir **BOOT**, appuyer sur **RST**, relâcher **BOOT**.

**Pourquoi la manipulation BOOT + RST fonctionne.** Au démarrage (reset), l’ESP32-S3 lit l’état de quelques broches dites « de configuration » (*strapping pins*), dont **GPIO 0**. Si GPIO 0 est à **1** (cas normal, grâce à la résistance de tirage), il lance le programme en flash ; s’il est à **0** (BOOT maintenu), il démarre dans son **chargeur ROM**, qui attend un nouveau firmware sur le port USB. On s’en sert quand le programme en cours empêche la programmation (plantage en boucle, port USB désactivé…).

**Le réglage « USB CDC On Boot : Enabled »** (exercice 7) fait passer `Serial` et `printf` par le port USB natif de l’ESP32-S3 : c’est ce qui permet de voir les messages dans le moniteur série sans adaptateur.

## Broches GPIO

### Exercice 1 — Lire le schéma

> [!enonce] Énoncé — Exercice 1
> Avec le schéma de la carte : a. trouver la broche de la « guirlande » de LED WS2812 (toute la matrice est en série, pilotée par une seule broche ; l’ESP32 ne pouvant pas alimenter toutes les LED, il pilote un transistor MOSFET DMG1012T-7 qui sert d’interrupteur sur leur alimentation), et celle du bouton BOOT. b. Le bouton est-il *active low* (appuyé = 0) ou *active high* (appuyé = 1) ? Expliquer par rapport aux états électriques.

**a. Les broches.**

- **Matrice WS2812 : GPIO 14.** Les 64 LED sont chaînées : la sortie de données de chacune entre dans la suivante, et une seule broche envoie les couleurs de toutes. L’alimentation des LED ne passe pas par la broche (une LED à pleine puissance consomme environ 60 mA, 64 LED près de 4 A, bien au-delà des quelques dizaines de mA qu’une broche peut fournir) : la broche commande un **MOSFET**, qui joue le rôle d’interrupteur sur le circuit d’alimentation des LED.
- **Bouton BOOT : GPIO 0.**

**b. Le bouton est *active low*.** Sur le schéma, le bouton relie GPIO 0 à la **masse** (GND), et une **résistance de tirage** (*pull-up*) relie GPIO 0 au **+3,3 V**.

- **Bouton relâché** : le circuit vers la masse est ouvert ; la résistance « tire » la broche vers 3,3 V. Électriquement la tension est d’environ 3,3 V : état logique **1** (HIGH).
- **Bouton appuyé** : le bouton relie directement la broche à la masse. La tension tombe à 0 V : état logique **0** (LOW). (La résistance limite alors le courant qui passe de 3,3 V à la masse : $3{,}3\ \text{V} / 10\ \text{k}\Omega = 0{,}33$ mA pour une résistance de 10 kΩ.)

« Active low » veut dire que l’état **actif** (bouton appuyé) correspond au niveau **bas**. C’est le montage le plus courant : il est aussi celui qu’exige la fonction de démarrage de GPIO 0 (1 au repos pour démarrer normalement).

### Exercice 2 — Lire le bouton par scrutation

> [!enonce] Énoncé — Exercice 2
> a. Tester le programme suivant (avec le bon numéro de broche). Que fait-il ? Que se passe-t-il en remplaçant `INPUT` par `INPUT_PULLUP` ? Expliquer.
>
> ```c
> int buttonPin = ;          // numéro de la broche du bouton
> int buttonState = 0;
> void setup() { pinMode(buttonPin, INPUT); }
> void loop() {
>   buttonState = digitalRead(buttonPin);
>   if (buttonState == LOW) { printf("Low\n"); }
> }
> ```
>
> b. Modifier le programme pour qu’il n’affiche qu’une seule fois le message à chaque appui, même si le bouton reste enfoncé. Est-ce que cela marche comme voulu ? Pourquoi ? Le programme détecte-t-il un changement d’état de la broche ?
>
> c. Charger l’exemple *File > Examples > 02.Digital > Debounce*. Que fait-il ? Qu’est-ce que le « debounce » d’un bouton ? Intégrer le debounce au programme précédent. Modéliser par un chronogramme l’évolution des variables (`reading`, `button`…) lors d’un appui.

**a. Ce que fait le programme.** `loop` est exécutée **en boucle, le plus vite possible**. À chaque tour, elle lit l’état de la broche ; si elle vaut LOW (bouton appuyé, puisqu’il est *active low*), elle affiche « Low ». Résultat : tant que le bouton est enfoncé, « Low » s’affiche **des milliers de fois par seconde** ; relâché, plus rien. C’est de la **scrutation** (*polling*) : le processeur passe son temps à interroger la broche.

**`INPUT` ou `INPUT_PULLUP` ?** `INPUT_PULLUP` active en plus une **résistance de tirage interne** à l’ESP32, entre la broche et 3,3 V.

- Sur cette carte, la résistance de tirage **existe déjà** sur le circuit (exercice 1) : avec `INPUT` comme avec `INPUT_PULLUP`, le comportement est le même. La résistance interne se met simplement en parallèle de l’externe.
- Sur une broche **sans** résistance externe, `INPUT` laisse la broche **flottante** quand le bouton est relâché : elle n’est reliée à rien, sa tension dépend des parasites (doigt qui approche, câbles voisins), et `digitalRead` renvoie 0 ou 1 au hasard. On verrait alors des « Low » sans appuyer. `INPUT_PULLUP` fixe la broche à 1 au repos : seul l’appui la fait passer à 0.

**b. Afficher une seule fois par appui : détecter le front.** Il ne faut plus réagir à l’**état** (« le bouton est appuyé ») mais au **changement d’état** (« le bouton vient d’être appuyé »). On mémorise l’état lu au tour précédent et on n’affiche que lors du passage de HIGH à LOW (un **front descendant**) :

```c
const int buttonPin = 0;            // bouton BOOT, active low
int etatPrecedent = HIGH;           // au repos, la broche est à 1

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
}

void loop() {
  int etat = digitalRead(buttonPin);
  if (etatPrecedent == HIGH && etat == LOW) {   // on vient de passer de relâché à appuyé
    printf("Appui\n");
  }
  etatPrecedent = etat;             // on retient l'état pour le tour suivant
}
```

**Est-ce que ça marche comme voulu ? Pas toujours.** Le programme détecte bien un **changement d’état** de la broche, mais parfois il affiche « Appui » **plusieurs fois** pour un seul appui. La cause est mécanique : les **rebonds** (*bounce*). Quand on appuie, les deux lames métalliques du bouton se touchent, rebondissent, se retouchent, plusieurs fois pendant quelques millisecondes. La broche oscille alors entre 0 et 1 avant de se stabiliser. La boucle tourne si vite (en microsecondes) qu’elle voit chaque rebond comme un nouvel appui. Même chose au relâchement.

**c. L’exemple Debounce.** « Debounce » (anti-rebond) veut dire : **ne prendre en compte un changement que s’il est stable** pendant un certain temps (`debounceDelay`, 50 ms dans l’exemple). Le principe de l’exemple :

```c
int reading = digitalRead(buttonPin);          // lecture brute, avec les rebonds
if (reading != lastButtonState) {              // la lecture vient de changer (rebond ou vrai changement)
  lastDebounceTime = millis();                 // on relance le chronomètre
}
if ((millis() - lastDebounceTime) > debounceDelay) {   // pas de changement depuis 50 ms : c'est stable
  if (reading != buttonState) {                // l'état stable a changé
    buttonState = reading;                     // on accepte le nouvel état
    if (buttonState == HIGH) ledState = !ledState;     // (exemple : on bascule une LED)
  }
}
lastButtonState = reading;                     // dernière lecture brute, pour le tour suivant
```

Il y a deux variables d’état : `reading` / `lastButtonState` pour la **lecture brute**, qui suit les rebonds, et `buttonState` pour l’**état validé**, qui ne change que quand la lecture brute est restée identique plus de 50 ms. Chaque rebond relance le chronomètre ; ce n’est qu’une fois le contact stabilisé que les 50 ms peuvent s’écouler.

**Le programme précédent, avec anti-rebond** (bouton *active low*, donc l’appui correspond au passage de `buttonState` à LOW) :

```c
const int buttonPin = 0;
const unsigned long debounceDelay = 50;   // ms de stabilité exigées
int buttonState = HIGH;                    // état validé (au repos : 1)
int lastButtonState = HIGH;                // dernière lecture brute
unsigned long lastDebounceTime = 0;        // instant du dernier changement brut

void setup() {
  pinMode(buttonPin, INPUT_PULLUP);
}

void loop() {
  int reading = digitalRead(buttonPin);
  if (reading != lastButtonState) {
    lastDebounceTime = millis();           // un rebond (ou un vrai changement) : on relance le chrono
  }
  if (millis() - lastDebounceTime > debounceDelay && reading != buttonState) {
    buttonState = reading;                 // changement stable depuis 50 ms : on l'accepte
    if (buttonState == LOW) {
      printf("Appui\n");                   // une seule fois par appui
    }
  }
  lastButtonState = reading;
}
```

**Le chronogramme** d’un appui puis d’un relâchement (échelle de temps en millisecondes, rebonds exagérés) :

```svg Anti-rebond : la lecture brute rebondit, l’état validé ne change qu’après 50 ms de stabilité
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 230" width="640">
<text x="4" y="40" class="small">reading</text><text x="58" y="34" class="small">1</text><text x="58" y="64" class="small">0</text>
<path d="M70,30 H170 V60 H180 V30 H190 V60 H200 V30 H210 V60 H430 V30 H438 V60 H446 V30 H630" class="ln" fill="none"/>
<text x="4" y="120" class="small">button</text><text x="58" y="114" class="small">1</text><text x="58" y="144" class="small">0</text>
<path d="M70,110 H260 V140 H496 V110 H630" class="ln-acc" fill="none"/>
<rect x="210" y="160" width="50" height="14" class="box"/><text x="235" y="190" text-anchor="middle" class="small">50 ms stables</text>
<rect x="446" y="160" width="50" height="14" class="box"/><text x="471" y="190" text-anchor="middle" class="small">50 ms stables</text>
<text x="190" y="20" text-anchor="middle" class="small t-acc">appui : rebonds</text>
<text x="438" y="20" text-anchor="middle" class="small t-acc">relâchement</text>
<text x="266" y="155" class="small t-acc">← « Appui » affiché</text>
<path d="M70,225 H630" class="ln"/><text x="630" y="221" text-anchor="end" class="small">temps</text>
</svg>
```

- `reading` (lecture brute) suit les rebonds : à l’appui elle oscille entre 1 et 0 avant de rester à 0 ; même chose au relâchement.
- `lastDebounceTime` prend la valeur de `millis()` à **chaque** changement de `reading`, donc au dernier rebond.
- `button` (`buttonState`) ne passe à 0 que **50 ms après le dernier rebond** : un seul changement, donc un seul « Appui ». Il repasse à 1 50 ms après le dernier rebond du relâchement.

> [!tip] Le prix de l’anti-rebond
> L’appui est pris en compte avec 50 ms de retard. C’est imperceptible pour un humain (le temps de réaction est d’environ 200 ms), mais il faut le savoir pour un signal rapide.

## Interruptions (IRQ)

### Exercice 3 — Le bouton par interruption

> [!enonce] Énoncé — Exercice 3
> ```c
> struct Button { uint8_t PIN; uint32_t numberKeyPresses; bool pressed; };
> Button button1 = {0, 0, false};
>
> void IRAM_ATTR mon_isr(void* arg) {
>     Button* s = (struct Button *) arg;
>     s->numberKeyPresses += 1;
>     s->pressed = true;
> }
> void setup() {
>     pinMode(button1.PIN, INPUT_PULLUP);
>     attachInterruptArg(digitalPinToInterrupt(button1.PIN), mon_isr, &button1, RISING);
> }
> void loop() {
>     if (button1.pressed) {
>         printf("Button 1 has been pressed %u times\n", button1.numberKeyPresses);
>         button1.pressed = false;
>     }
> }
> ```
> a. Pourquoi met-on `RISING` et non `FALLING` ? b. Que se passe-t-il si l’on déplace l’affichage du compteur dans la fonction d’interruption ? Pourquoi ?

**Ce que fait le programme.** Au lieu de lire le bouton en boucle, on demande au matériel d’**appeler `mon_isr`** automatiquement quand la broche change. `attachInterruptArg` associe la routine à la broche, avec un argument (l’adresse de `button1`) et le type de front qui déclenche. La routine (ISR, *Interrupt Service Routine*) se contente d’incrémenter un compteur et de lever un drapeau ; c’est `loop` qui affiche, quand elle voit le drapeau levé.

**a. `RISING` plutôt que `FALLING`.** Le bouton est *active low* :

- appuyer fait passer la broche de 1 à 0 : **front descendant** (`FALLING`) ;
- relâcher la fait passer de 0 à 1 : **front montant** (`RISING`).

Avec `RISING`, l’interruption se déclenche au **relâchement** du bouton, c’est-à-dire quand l’appui est **terminé** : on compte des appuis complets (un clic = appui puis relâchement), comme un clic de souris qui agit au relâchement. Avec `FALLING`, on compterait au moment où l’on enfonce. Les deux comptent le même nombre d’appuis ; ce qui change, c’est **le moment** de la prise en compte. (Dans les deux cas, les rebonds peuvent déclencher plusieurs interruptions pour un seul appui : le compteur augmente alors de plus de 1.)

*Remarque* : les champs `numberKeyPresses` et `pressed` sont modifiés par l’ISR et lus par `loop` : ils devraient être déclarés **`volatile`**, pour que le compilateur relise vraiment la mémoire à chaque tour de `loop` au lieu de garder une ancienne valeur dans un registre.

**b. L’affichage dans l’ISR.** Le programme **plante** (redémarrage de la carte, message *Guru Meditation Error* ou réveil du *watchdog* d’interruption), ou au mieux bloque le système le temps de l’affichage. Trois raisons :

- **une ISR doit être très courte** : pendant qu’elle s’exécute, les autres interruptions de même niveau sont bloquées, et le reste du programme est suspendu. Un affichage série à 115 200 bauds prend plusieurs millisecondes pour quelques dizaines de caractères ;
- **`printf` n’est pas utilisable en interruption** : il prend des **verrous** (pour partager le port série entre tâches) et peut **attendre** que le tampon de sortie se vide ; or une ISR n’a pas le droit d’attendre ni de bloquer sur un verrou (FreeRTOS l’interdit) ;
- `printf` est en **flash**, alors que le code d’une ISR doit pouvoir s’exécuter même quand le cache de la flash est désactivé (exercice 5).

C’est le schéma à retenir : **l’ISR note l’événement, la boucle principale (ou une tâche) le traite**.

### Exercices 4 et 5 — Où est rangée l’ISR ?

> [!enonce] Énoncé — Exercices 4 et 5
> Avec « Show verbose output », on obtient le chemin du fichier `.elf` ; `nm -C fichier.elf | grep mon_isr` donne l’adresse de la fonction : **`4037799c`** avec `IRAM_ATTR`, **`4201cba8`** sans. Le script du linker (`memory.ld`) contient :
>
> ```text
> iram0_0_seg (RX) : org = (0x40370000 + 0x4000),
>                    len = (((0x403CB700 - (0x40378000 - 0x3FC88000)) - 0x3FC88000) + 0x8000 - 0x4000)
> iram0_2_seg (RX) : org = 0x42000020, len = 0x800000-0x20
> ```
>
> Dans quelle zone mémoire se trouve `mon_isr` a. avec l’attribut `IRAM_ATTR` ? b. sans ? Expliquer pourquoi.

**Étape 1 — Calculer les bornes des deux zones.**

*`iram0_0_seg`* commence à $0x40370000 + 0x4000 = 0x40374000$. Sa longueur se calcule pas à pas :

$$
0x40378000 - 0x3FC88000 = 0x006F0000
$$

$$
0x403CB700 - 0x006F0000 = 0x3FCDB700, \qquad 0x3FCDB700 - 0x3FC88000 = 0x00053700
$$

$$
0x53700 + 0x8000 - 0x4000 = 0x57700
$$

La zone va donc de $0x40374000$ à $0x40374000 + 0x57700 = 0x403CB700$ (environ 350 Ko).

*`iram0_2_seg`* commence à $0x42000020$ et fait $0x800000 - 0x20$ octets : elle va jusqu’à $0x42800000$ (8 Mo).

**Étape 2 — Placer les adresses.**

- **a. Avec `IRAM_ATTR`** : $0x4037799C$ est entre $0x40374000$ et $0x403CB700$ : la fonction est dans **`iram0_0_seg`**, la **RAM interne d’instructions** (IRAM).
- **b. Sans l’attribut** : $0x4201CBA8$ est entre $0x42000020$ et $0x42800000$ : la fonction est dans **`iram0_2_seg`**, c’est-à-dire dans la **flash externe**, vue par le processeur à travers un **cache** (*flash mapped instruction*).

**Pourquoi.** `IRAM_ATTR` demande au compilateur de ranger la fonction dans une section spéciale, que le script du linker place en IRAM. Sans l’attribut, le code va par défaut en flash. Or une ISR doit être en IRAM :

- **disponibilité** : pendant une écriture ou un effacement de la flash (sauvegarde de paramètres, mise à jour OTA…), le **cache de la flash est désactivé**. Une interruption dont le code est en flash ne peut alors pas s’exécuter : le système plante (*Cache disabled but cached memory region accessed*) ;
- **temps de réponse** : en IRAM, l’instruction est lue directement, en temps fixe ; en flash, un **défaut de cache** oblige à aller lire la flash par le bus SPI, ce qui prend beaucoup plus longtemps et de façon imprévisible. Une ISR doit réagir vite et en un temps borné.

L’IRAM est petite (environ 350 Ko ici, contre 8 Mo de flash) : on n’y met que ce qui en a besoin, d’où un attribut explicite plutôt qu’un placement par défaut.

## LED RGB WS2812

### Exercice 6 — Une LED, puis l’arc-en-ciel bloqué par le bouton

> [!enonce] Énoncé — Exercice 6
> a. Comment fonctionne une LED RGB WS2812 ? Installer la bibliothèque Adafruit NeoPixel ; tester :
>
> ```c
> #define RGB_BRIGHTNESS 10   // ATTENTION ne pas dépasser sous peine de détruire l'ESP32
> #define PIN_NEOPIXEL        // la broche trouvée
> void setup() { }
> void loop() {
>   neopixelWrite(PIN_NEOPIXEL, RGB_BRIGHTNESS, 0, 0); delay(1000);   // rouge
>   neopixelWrite(PIN_NEOPIXEL, 0, RGB_BRIGHTNESS, 0); delay(1000);   // vert
>   neopixelWrite(PIN_NEOPIXEL, 0, 0, RGB_BRIGHTNESS); delay(1000);   // bleu
>   neopixelWrite(PIN_NEOPIXEL, 0, 0, 0); delay(1000);                // éteint
> }
> ```
>
> b. Combiner ce programme avec le précédent pour **bloquer l’arc-en-ciel** quand on appuie sur le bouton, avec un traitement par IRQ.

**a. Le fonctionnement d’une WS2812.** Chaque WS2812 contient, dans le même boîtier, trois LED (rouge, vert, bleu) **et un petit circuit de commande** qui règle l’intensité de chacune (par modulation de largeur d’impulsion). Elle a 4 broches : alimentation (5 V), masse, **entrée de données** (DIN) et **sortie de données** (DOUT).

- **Le protocole** utilise un seul fil, sans horloge, à **800 kbit/s** : chaque bit dure 1,25 µs, et c’est la **durée de l’état haut** qui code sa valeur (environ 0,4 µs pour un 0, 0,8 µs pour un 1).
- Chaque LED attend **24 bits** : 8 bits par couleur, dans l’ordre vert, rouge, bleu (GRB) pour la plupart des modèles ; chaque couleur va de 0 (éteinte) à 255.
- **Le chaînage** : la première LED **garde** les 24 premiers bits qu’elle reçoit, puis **retransmet** tous les suivants sur sa sortie, vers la deuxième LED, qui garde les 24 suivants, et ainsi de suite. Pour 64 LED, on envoie $64 \times 24 = 1536$ bits d’affilée, en $1536 \times 1{,}25\ \mu s \approx 1{,}9$ ms.
- **La validation** : quand la ligne reste à 0 assez longtemps (plus de 50 µs, ou 280 µs selon les versions), chaque LED **affiche** la couleur reçue : c’est le signal de *reset*.

Ces durées sont trop précises pour être produites par du code ordinaire : `neopixelWrite` (fournie par le support ESP32 d’Arduino) utilise le périphérique **RMT** de l’ESP32, qui génère les impulsions tout seul. Elle n’envoie qu’**une** couleur : seule la **première** LED de la matrice s’allume.

*Pourquoi limiter la luminosité à 10 ?* La valeur 10 sur 255 limite le courant tiré par les LED ; à pleine puissance, l’ensemble consommerait plus que ce que peut fournir l’alimentation USB et le régulateur de la carte.

**Ce que fait le programme** : la première LED s’allume en rouge pendant 1 s, puis en vert, puis en bleu, puis s’éteint 1 s, et recommence.

**b. Arc-en-ciel bloqué par le bouton.** Le principe : `loop` fait défiler les couleurs tant qu’un drapeau `fige` est faux ; l’ISR du bouton **inverse** ce drapeau (un appui fige, l’appui suivant relance). L’ISR reste minimale : elle ne fait qu’inverser un booléen. Pour éviter qu’un rebond n’inverse le drapeau deux fois, elle ignore les fronts trop rapprochés (`millis()` peut être appelée dans une ISR sur l’ESP32).

```c
#define PIN_NEOPIXEL   14     // matrice WS2812 (première LED)
#define PIN_BOUTON     0      // bouton BOOT, active low
#define LUMINOSITE     10     // ne pas dépasser

volatile bool fige = false;            // modifié par l'ISR, lu par loop : volatile
volatile unsigned long dernierAppui = 0;

void IRAM_ATTR isr_bouton() {
  unsigned long maintenant = millis();
  if (maintenant - dernierAppui > 200) {   // anti-rebond : on ignore les fronts à moins de 200 ms
    fige = !fige;                          // un appui fige, l'appui suivant relance
    dernierAppui = maintenant;
  }
}

/* Couleur d'une teinte de 0 à 255 sur la roue rouge -> vert -> bleu -> rouge,
   ramenée à la luminosité maximale autorisée */
void couleur(uint8_t teinte, uint8_t *r, uint8_t *g, uint8_t *b) {
  uint8_t phase = teinte / 85;                    // 3 tiers de la roue
  uint8_t pos = (teinte % 85) * 3;                // avancement dans le tiers, de 0 à 252
  uint8_t monte = pos * LUMINOSITE / 255;         // composante qui augmente
  uint8_t descend = LUMINOSITE - monte;           // composante qui diminue
  if (phase == 0)      { *r = descend; *g = monte;   *b = 0; }        // rouge -> vert
  else if (phase == 1) { *r = 0;       *g = descend; *b = monte; }    // vert -> bleu
  else                 { *r = monte;   *g = 0;       *b = descend; }  // bleu -> rouge
}

void setup() {
  pinMode(PIN_BOUTON, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_BOUTON), isr_bouton, FALLING);   // à l'appui
}

void loop() {
  static uint8_t teinte = 0;
  if (!fige) {                          // seulement si l'arc-en-ciel n'est pas bloqué
    uint8_t r, g, b;
    couleur(teinte, &r, &g, &b);
    neopixelWrite(PIN_NEOPIXEL, r, g, b);
    teinte++;                           // uint8_t : revient à 0 après 255
  }
  delay(20);                            // un tour de roue en 256 x 20 ms ≈ 5 s
}
```

Pourquoi c’est mieux qu’une scrutation dans `loop` : avec `delay(20)` (ou les `delay(1000)` de la version a), un appui bref pourrait tomber pendant l’attente et être **manqué** ; l’interruption, elle, est prise en compte immédiatement, quoi que fasse `loop`.

### Exercice 7 — La matrice 8 × 8

> [!enonce] Énoncé — Exercice 7
> Que fait le programme suivant ? (Extrait.)
>
> ```c
> #define RGB_Control_PIN 14
> #define RGB_COUNT       64
> Adafruit_NeoPixel pixels(RGB_COUNT, RGB_Control_PIN, NEO_RGB + NEO_KHZ800);
>
> void Matrix_Init() {
>   pixels.begin();
>   pixels.setBrightness(10);   // ATTENTION ne pas dépasser cette valeur
>   memset(Matrix_Data, 1, sizeof(Matrix_Data));
> }
> void Matrix_zone(int zone, int color[3]) {
>   int row_min = 0, row_max = 0, col_min = 0, col_max = 0;
>   switch (zone) {
>     case 0: row_min = 0; row_max = 3; col_min = 0; col_max = 3; break;
>     case 1: row_min = 4; row_max = 7; col_min = 0; col_max = 3; break;
>     case 2: row_min = 0; row_max = 3; col_min = 4; col_max = 7; break;
>     case 3: row_min = 4; row_max = 7; col_min = 4; col_max = 7; break;
>   }
>   for (int row = row_min; row <= row_max; row++)
>     for (int col = col_min; col <= col_max; col++)
>       pixels.setPixelColor(row*8+col, pixels.Color(color[0], color[1], color[2]));
>   pixels.show();
> }
> typedef enum { RED, GREEN, BLUE, BLACK, YELLOW, COLOR_COUNT } Color;
> int RGB[COLOR_COUNT][3] = { [RED] = {255,0,0}, [GREEN] = {0,255,0}, [BLUE] = {0,0,255},
>                             [BLACK] = {0,0,0}, [YELLOW] = {255,165,0} };
> void loop() {
>   static int zone_choisie = 0;
>   static int couleur_choisie = 0;
>   Matrix_zone(zone_choisie, RGB[couleur_choisie]);
>   delay(300);
>   zone_choisie = (zone_choisie + 1) % 4;
>   couleur_choisie = (couleur_choisie + 1) % COLOR_COUNT;
> }
> ```

**Les pièces du programme.**

- **L’objet `pixels`** décrit la guirlande : 64 LED sur la broche 14, ordre des couleurs **RGB** (`NEO_RGB`) et protocole à 800 kHz (`NEO_KHZ800`). `setBrightness(10)` applique un facteur $10/255$ à toutes les couleurs : même « 255 » donne une LED faiblement allumée.
- **La numérotation des LED.** Les 64 LED sont en série ; la LED de la ligne `row` et de la colonne `col` porte le numéro `row * 8 + col` (ligne par ligne : la ligne 0 contient les LED 0 à 7, la ligne 1 les LED 8 à 15, etc.).
- **Les 4 zones** sont les quatre carrés de 4 × 4 LED :

```grid
%% Les 4 zones de la matrice 8 × 8 (numéro de zone dans chaque case)
head: col_0-3 col_4-7
side: lignes_0-3 lignes_4-7
zone_0 zone_2
zone_1 zone_3
```

- **`Matrix_zone(zone, couleur)`** donne la couleur à chacune des 16 LED de la zone avec `setPixelColor` (ce qui ne fait que **remplir un tableau en mémoire**), puis `show()` **envoie** les 64 couleurs à la guirlande. Les LED des autres zones gardent leur couleur précédente.
- **`Matrix_Data`** est rempli de 1 par `memset` mais n’est jamais utilisé : c’est un reste d’un autre programme.

**Le déroulement de `loop`.** Toutes les 300 ms, on colorie une zone, puis on passe à la zone suivante (modulo 4) **et** à la couleur suivante (modulo 5) :

| tour | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | … |
|---|---|---|---|---|---|---|---|---|---|
| zone | 0 | 1 | 2 | 3 | 0 | 1 | 2 | 3 | … |
| couleur | rouge | vert | bleu | noir | jaune | rouge | vert | bleu | … |

Comme 4 zones et 5 couleurs n’ont pas de diviseur commun, chaque zone reçoit à tour de rôle **toutes** les couleurs, et le motif complet se répète tous les $4 \times 5 = 20$ tours, soit $20 \times 0{,}3 = 6$ secondes. « Noir » (0, 0, 0) **éteint** la zone. Le « jaune » $(255, 165, 0)$ est en fait **orange** (165 de vert au lieu de 255).

*Remarque sur `NEO_RGB`* : la plupart des WS2812 attendent l’ordre **GRB**. Si le rouge s’affiche en vert (et inversement), il faut remplacer `NEO_RGB` par `NEO_GRB`.

## Timers

### Exercice 8 — Un timer matériel

> [!enonce] Énoncé — Exercice 8
> ```c
> hw_timer_t *timer = NULL;
> bool tic = false;
> int caracteres = 0;
> void ARDUINO_ISR_ATTR toc() { tic = true; }
> void setup() {
>   Serial.begin(115200);
>   while (!Serial) { delay(10); }
>   timer = timerBegin(1000000);
>   timerAttachInterrupt(timer, &toc);
>   timerAlarm(timer, 1000000, true, 0);
> }
> void loop() {
>   if (tic == true) {
>     Serial.printf("*");
>     tic = false;
>     if (++caracteres == 10) { caracteres = 0; Serial.println(); }
>   }
> }
> ```
> a. À quelle vitesse s’effectue l’affichage ? En quelle unité est défini le timer ? b. Avec `millis()`, afficher le temps mesuré entre chaque « tic ». c. Que se passe-t-il si l’on diminue le temps de déclenchement du timer ? Si l’on met le calcul et l’affichage de la durée dans la fonction d’interruption ? d. Soit le code ci-dessous : que fait-il ? À quoi sert ❶ (`IRAM_ATTR`) ? Que veut dire ❷ (le suffixe `_ISR`) ? Intégrer cette opération dans votre code.
>
> ```c
> portMUX_TYPE m = portMUX_INITIALIZER_UNLOCKED;
> void IRAM_ATTR toc() {
>   portENTER_CRITICAL_ISR(&m);
>   ...
>   portEXIT_CRITICAL_ISR(&m);
> }
> ```

**a. Vitesse et unité.**

- `timerBegin(1000000)` crée un timer dont le compteur avance à **1 000 000 Hz** : il compte en **microsecondes** (1 tick = 1 µs). C’est l’unité dans laquelle on exprime ensuite l’alarme.
- `timerAlarm(timer, 1000000, true, 0)` déclenche une alarme quand le compteur atteint **1 000 000 ticks**, soit $1\,000\,000 \times 1\ \mu s = 1$ s ; `true` = rechargement automatique (*autoreload* : le compteur repart de 0 et l’alarme se répète) ; `0` = nombre de répétitions illimité.
- À chaque alarme, l’ISR `toc` lève le drapeau `tic`, et `loop` affiche une étoile.

**Résultat : une étoile par seconde**, et un retour à la ligne toutes les 10 étoiles (toutes les 10 secondes).

**b. Mesurer l’intervalle entre deux tics.** On note l’instant du tic précédent et on affiche la différence. L’ISR ne fait toujours que lever le drapeau ; la mesure et l’affichage sont dans `loop` :

```c
hw_timer_t *timer = NULL;
volatile bool tic = false;          // partagé avec l'ISR : volatile
unsigned long precedent = 0;        // instant du tic précédent (ms)

void ARDUINO_ISR_ATTR toc() {
  tic = true;
}

void setup() {
  Serial.begin(115200);
  while (!Serial) { delay(10); }
  timer = timerBegin(1000000);              // 1 tick = 1 µs
  timerAttachInterrupt(timer, &toc);
  timerAlarm(timer, 1000000, true, 0);      // toutes les 1 000 000 µs = 1 s
  precedent = millis();
}

void loop() {
  if (tic) {
    tic = false;
    unsigned long maintenant = millis();
    Serial.printf("%lu ms depuis le tic précédent\n", maintenant - precedent);
    precedent = maintenant;
  }
}
```

On lit « 1000 ms » à chaque ligne (parfois 999 ou 1001 : `millis()` a une résolution de 1 ms, et `loop` voit le drapeau un peu après l’interruption).

**c. Ce qui se passe si…**

*On diminue la période du timer* (par exemple `timerAlarm(timer, 100, true, 0)`, soit 100 µs) :

- jusqu’à quelques millisecondes, tout va bien : les étoiles s’affichent plus vite ;
- en dessous, **l’affichage ne suit plus**. À 115 200 bauds, le port série transmet au plus environ 11 500 caractères par seconde, et `Serial.printf` finit par attendre que son tampon se vide. Pendant ce temps, plusieurs tics arrivent, mais `tic` est un simple booléen : il ne mémorise qu’**un** tic, les autres sont **perdus**. On compte moins d’étoiles que d’alarmes ;
- avec une période de quelques microsecondes, le processeur passe presque tout son temps à entrer et sortir de l’ISR (chaque interruption coûte un certain nombre de cycles) : `loop` n’avance plus, et le *watchdog* peut redémarrer la carte.

*On met le calcul et l’affichage dans l’ISR* : comme à l’exercice 3, `Serial.printf` dans une interruption est **interdit** (verrous, attente du port série, code en flash) : plantage ou redémarrage de la carte. Le calcul seul (`millis()` et une soustraction) serait acceptable ; c’est l’**affichage** qui doit rester hors de l’ISR.

**d. La section critique en ISR.**

- **Ce que fait le code.** `portMUX_TYPE m` est un **verrou tournant** (*spinlock*), créé déverrouillé. Entre `portENTER_CRITICAL_ISR(&m)` et `portEXIT_CRITICAL_ISR(&m)`, le code est une **section critique** : sur le cœur courant, les interruptions sont **masquées** (pas d’interruption au milieu), et l’autre cœur de l’ESP32-S3, s’il veut entrer dans une section protégée par le même verrou, **attend** activement. Les deux protections sont nécessaires : l’ESP32-S3 a **deux cœurs**, et masquer les interruptions d’un cœur n’empêche pas l’autre cœur d’accéder à la même variable.
- **❶ `IRAM_ATTR`** : la routine est placée en **IRAM** (exercice 5), pour s’exécuter même quand le cache de la flash est désactivé, et en un temps prévisible. (`ARDUINO_ISR_ATTR` de la version précédente fait la même chose.)
- **❷ le suffixe `_ISR`** : c’est la variante de la section critique **à utiliser dans une routine d’interruption**. Dans une tâche ou dans `loop`, on utilise `portENTER_CRITICAL(&m)` / `portEXIT_CRITICAL(&m)`. Les fonctions de FreeRTOS existent en deux versions, car on ne peut pas faire les mêmes opérations dans une interruption et dans une tâche.

**À quoi ça sert ici.** Avec un simple booléen, l’accès est indivisible, mais dès qu’on partage **plusieurs** données ou une donnée de plus d’un mot (un compteur de tics et l’instant du dernier tic, par exemple), `loop` pourrait lire une valeur à moitié mise à jour par l’ISR. On protège donc la lecture **et** l’écriture par le même verrou. On en profite pour compter les tics, ce qui corrige le problème des tics perdus de la question c :

```c
hw_timer_t *timer = NULL;
portMUX_TYPE verrou = portMUX_INITIALIZER_UNLOCKED;   // verrou partagé ISR / loop
volatile uint32_t nbTics = 0;                          // tics pas encore traités
volatile uint32_t instantTic = 0;                      // millis() du dernier tic
int caracteres = 0;

void IRAM_ATTR toc() {                                 // ❶ en IRAM
  portENTER_CRITICAL_ISR(&verrou);                     // ❷ version pour interruption
  nbTics++;                                            // on compte, au lieu d'un simple drapeau
  instantTic = millis();
  portEXIT_CRITICAL_ISR(&verrou);
}

void setup() {
  Serial.begin(115200);
  while (!Serial) { delay(10); }
  timer = timerBegin(1000000);
  timerAttachInterrupt(timer, &toc);
  timerAlarm(timer, 1000000, true, 0);
}

void loop() {
  uint32_t aTraiter, instant;
  portENTER_CRITICAL(&verrou);         // dans loop : la version SANS _ISR
  aTraiter = nbTics;                   // on copie les données partagées...
  instant = instantTic;
  nbTics = 0;                          // ... et on les remet à zéro, sans être interrompu
  portEXIT_CRITICAL(&verrou);          // section critique la plus courte possible

  while (aTraiter-- > 0) {             // l'affichage se fait HORS de la section critique
    Serial.printf("*");
    if (++caracteres == 10) {
      caracteres = 0;
      Serial.printf("  (dernier tic à %lu ms)\n", (unsigned long)instant);
    }
  }
}
```

**Les règles appliquées** : la section critique ne contient que la copie des variables (quelques instructions) ; l’affichage, long, est fait **après** avoir relâché le verrou ; et comme l’ISR **compte** les tics au lieu de lever un booléen, aucun tic n’est perdu même si l’affichage prend du retard.

> [!exam] À retenir
> - Bouton BOOT sur GPIO 0, *active low* (résistance de tirage vers 3,3 V, bouton vers la masse) ; matrice WS2812 sur GPIO 14, alimentation commutée par un MOSFET.
> - `INPUT_PULLUP` : évite une broche flottante. Détecter un **front** (état précédent ≠ état courant), pas un état ; anti-rebond = accepter un changement stable depuis 50 ms.
> - ISR : courte, en IRAM (`IRAM_ATTR`), variables partagées `volatile`, jamais de `printf` ni d’attente ; l’ISR note, la boucle traite.
> - `IRAM_ATTR` : adresse en `0x4037…` (IRAM interne) ; sans : `0x420…` (flash via cache), inaccessible quand le cache est coupé.
> - WS2812 : 24 bits par LED, une ligne de données à 800 kHz, chaînage (chaque LED garde 24 bits et transmet la suite), validation par un état bas prolongé.
> - Timer : `timerBegin(1000000)` = ticks d’1 µs ; `timerAlarm(…, 1000000, true, 0)` = toutes les secondes, en boucle. Données partagées ISR/boucle : `portENTER_CRITICAL_ISR` dans l’ISR, `portENTER_CRITICAL` ailleurs.
