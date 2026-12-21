## Vue d’ensemble

Un microcontrôleur ne contient pas qu’un processeur (CPU) : autour de lui, sur la même puce, se trouvent des **périphériques**, des circuits spécialisés qui font chacun un travail précis (compter le temps, convertir une tension, envoyer des octets sur un fil…). Leur intérêt est de **décharger le CPU** : pendant qu’un périphérique travaille, le processeur fait autre chose, et le périphérique le prévient quand il a fini (par une interruption). Le CPU les pilote en lisant et écrivant dans leurs **registres**, des cases mémoire à des adresses fixes.

| Périphérique | Rôle |
|---|---|
| **Contrôleur d’interruptions** | reçoit les demandes des périphériques, gère leurs **priorités**, les transmet au CPU |
| **DMA** | copie des zones mémoire **sans le CPU** |
| **ADC** | numérise une tension analogique |
| **UART** | liaison série asynchrone basse vitesse |
| **USB** | série haut débit, classes de périphériques |
| **CAN** | bus robuste de l’automobile et de l’industrie |
| **WiFi / BLE** | communication sans fil |
| **I2C / SPI** | bus vers les capteurs et composants |
| **GPIO / PWM** | broches d’entrée/sortie, signaux à rapport cyclique |
| **RTC** | heure et date, sur pile séparée |
| **Timers / watchdog** | compter le temps, réinitialiser un système bloqué |
| **Contrôleur mémoire** | rafraîchir la DRAM, gérer la Flash |
| **Coprocesseur crypto** | chiffrement, signature, stockage de clés |
| **GNSS** | position et heure (GPS, Glonass, Beidou, Galileo) à 50 ns près |

## DMA

> [!def] DMA (*Direct Memory Access*)
> Circuit qui déplace des données entre mémoire et périphériques **indépendamment du processeur**, qui peut calculer pendant ce temps.

**Pourquoi un DMA ?** Imaginons que l’UART reçoive 1000 octets. Sans DMA, le CPU doit lire chaque octet dans le registre de l’UART puis l’écrire en mémoire : 1000 allers-retours pendant lesquels il ne fait rien d’autre. Avec un DMA, on lui dit une fois « copie 1000 octets de l’UART vers ce tableau », et il prévient le CPU à la fin.

**Le problème du bus.** Le CPU et le DMA utilisent le même **bus** (les fils qui relient processeur, mémoire et périphériques), et un seul peut s’en servir à un instant donné. Il y a trois façons de partager :

- **burst** (rafale) : le DMA prend le contrôle **complet** du bus, au détriment du CPU ;
- **cycle-stealing** (vol de cycles) : négociation, le DMA prend un cycle de temps en temps ;
- **transparent** : le DMA n’utilise le bus que quand le CPU ne s’en sert pas.

## Convertisseur analogique-numérique

Un capteur (température, lumière…) fournit une **tension** qui varie de façon continue ; le processeur ne manipule que des nombres. L’**ADC** (*Analog to Digital Converter*) fait la traduction. Un ADC de $n$ bits découpe la plage de tension $[0, V_{ref}]$ en $2^n$ petits intervalles égaux, et renvoie le numéro (le **code**) de l’intervalle où tombe la tension. La largeur d’un intervalle est le **quantum** $q$ : c’est la plus petite variation de tension que l’ADC sait distinguer. Résolution typique sur microcontrôleur : **10 à 12 bits**, avec un échantillonnage lent et un *jitter* (irrégularité des instants de mesure) important.

$$
q = \frac{V_{ref}}{2^n} \qquad V \approx \text{code} \times q
$$

> [!ex] ADC 10 bits sous 3,3 V
> $2^{10} = 1024$ niveaux, donc un quantum $q = 3{,}3/1024 \approx 3{,}2$ mV : deux tensions qui diffèrent de moins de 3,2 mV peuvent donner le même code. Pour retrouver la tension à partir du code, on multiplie : le code 512 correspond à $512 \times 3{,}2 \text{ mV} \approx 1{,}65$ V (la moitié de la plage, logique puisque 512 est la moitié de 1024).

## Liaisons série et bus

### UART

**Série** veut dire que les bits sont envoyés **l’un après l’autre** sur un seul fil (au lieu de 8 fils en parallèle). **Asynchrone** veut dire qu’il n’y a **pas de fil d’horloge** commun : l’émetteur et le récepteur se sont mis d’accord à l’avance sur la vitesse, exprimée en **bauds** (nombre de symboles, ici de bits, par seconde : à 9600 bauds, un bit dure environ 104 µs). Chaque octet est encadré par un **bit de start** (qui réveille le récepteur et lui donne le top de départ) et un ou deux **bits de stop**.

La configuration s’écrit sous forme abrégée, par exemple **« 57600 8N1 »** : 57 600 bauds, **8** bits de données, **N**o parity (pas de bit de parité pour détecter les erreurs), **1** bit de stop. Vitesses usuelles : de 9600 à 115 200 bauds (norme RS-232).

**Trois fils** suffisent : une masse commune (référence de tension), et deux fils de données croisés, le **TX** (*transmit*, ce que j’envoie) de l’un relié au **RX** (*receive*, ce que je reçois) de l’autre, et inversement. Relier TX à TX est l’erreur classique : les deux parlent dans le même fil et personne n’écoute.

### USB

Série haut débit avec des **classes** : HID (clavier, souris), stockage de masse, son, tunnel TCP/IP… **USB OTG** (*On The Go*) permet d’être hôte ou périphérique.

### CAN

Bus inventé par **Bosch** pour relier les calculateurs d’une voiture, aussi utilisé en usine. Signal **différentiel**, très robuste aux parasites, arbitrage par priorité des messages.

### WiFi et BLE

- **WiFi** : échanges continus, débit élevé, données de taille quelconque, mais **gourmand en énergie** ; antenne externe ou gravée sur le PCB.
- **BLE** : échanges **intermittents**, faible débit, petites données, **très faible consommation**.

### I2C

- **synchrone** : contrairement à l’UART, un fil transporte une **horloge** (fournie par le maître) ; le récepteur lit le bit de données à chaque top d’horloge, pas besoin de s’accorder sur une vitesse ;
- **2 fils** : **SCL** (*Serial Clock*, l’horloge) et **SDA** (*Serial Data*, les données) ;
- **half-duplex** : les données circulent dans les deux sens, mais **pas en même temps** (un seul fil de données, chacun son tour, comme un talkie-walkie) ;
- maître/esclaves, plusieurs esclaves sur le même bus, chacun identifié par une **adresse** (une partie fixée par le constructeur, une partie configurable par broches) ;
- l’octet d’adresse contient l’adresse sur 7 bits suivie du **bit de sens** : **0 = écriture**, **1 = lecture**. Exemple : un capteur d’adresse `0x48` = `100 1000`. Pour lui écrire, le maître envoie `1001000` suivi de 0, soit `1001 0000` = `0x90` ; pour le lire, `1001 0001` = `0x91`. Autrement dit, l’octet vaut « adresse × 2 + bit de sens » ;
- trame : **start**, octet d’adresse, **ACK** de l’esclave, octet de données, ACK, …, **stop**. Sans acquittement (NACK), la communication est arrêtée ou réinitialisée.

```svg Le bus I2C : tous les composants partagent SDA et SCL ; le maître commence chaque trame par l’adresse de l’esclave visé
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 230" width="740"><rect x="20" y="60" width="90" height="60" rx="4" class="acc"/><text x="65" y="95" text-anchor="middle">maître</text><rect x="200" y="150" width="120" height="40" rx="4" class="box"/><text x="260" y="175" text-anchor="middle" class="small">capteur 0x48</text><path d="M240,80 L240,150 M280,100 L280,150" class="ln"/><rect x="350" y="150" width="120" height="40" rx="4" class="box"/><text x="410" y="175" text-anchor="middle" class="small">EEPROM 0x50</text><path d="M390,80 L390,150 M430,100 L430,150" class="ln"/><rect x="500" y="150" width="120" height="40" rx="4" class="box"/><text x="560" y="175" text-anchor="middle" class="small">écran 0x3C</text><path d="M540,80 L540,150 M580,100 L580,150" class="ln"/><path d="M110,80 L620,80" class="ln-acc" style="stroke-width:2.5"/><path d="M110,100 L620,100" class="ln-ok" style="stroke-width:2.5"/><text x="630" y="84" text-anchor="start" class="small t-acc">SDA (données)</text><text x="630" y="104" text-anchor="start" class="small t-ok">SCL (horloge)</text><text x="370" y="220" text-anchor="middle" class="small">I2C : deux fils partagés, chaque esclave est choisi par son adresse</text></svg>
```

### SPI

- proposé par Motorola dans les années 80, **synchrone** (horloge fournie par le maître), **full duplex** : deux fils de données séparés, donc le maître et l’esclave envoient **en même temps** (comme un téléphone), jusqu’à quelques dizaines de Mbit/s ;
- **4 fils** :
  - **SCLK** : l’horloge, fournie par le maître ;
  - **MOSI** (*Master Out, Slave In*) : données du maître vers l’esclave ;
  - **MISO** (*Master In, Slave Out*) : données de l’esclave vers le maître ;
  - **SS** (*Slave Select*) : **un fil par esclave**, **actif à l’état bas** (le maître met le fil à 0 V pour dire « c’est à toi que je parle »). Avec 3 esclaves, il faut donc $3 + 3 = 6$ fils ;
- c’est le maître qui initie tous les transferts.

```svg Le bus SPI : le maître fournit l’horloge, MOSI et MISO transportent les données dans les deux sens, et un fil SS par esclave sélectionne le destinataire
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 235" width="660"><rect x="20" y="40" width="90" height="150" rx="4" class="acc"/><text x="65" y="120" text-anchor="middle">maître</text><path d="M110,60 L560,60" class="ln-ok" style="stroke-width:2"/><text x="118" y="56" text-anchor="start" class="small">SCLK</text><path d="M110,80 L560,80" class="ln-acc" style="stroke-width:2"/><text x="118" y="76" text-anchor="start" class="small">MOSI</text><path d="M110,100 L560,100" class="ln-ko" style="stroke-width:2"/><text x="118" y="96" text-anchor="start" class="small">MISO</text><rect x="300" y="130" width="120" height="50" rx="4" class="box"/><text x="360" y="160" text-anchor="middle" class="small">esclave 1</text><path d="M320,60 L320,130" class="ln" style="stroke-opacity:.6"/><path d="M355,80 L355,130" class="ln" style="stroke-opacity:.6"/><path d="M390,100 L390,130" class="ln" style="stroke-opacity:.6"/><path d="M110,150 L200,150 L200,200 L360,200 L360,180" class="ln dash" style="fill:none"/><text x="118" y="146" text-anchor="start" class="small">SS1</text><rect x="480" y="130" width="120" height="50" rx="4" class="box"/><text x="540" y="160" text-anchor="middle" class="small">esclave 2</text><path d="M500,60 L500,130" class="ln" style="stroke-opacity:.6"/><path d="M535,80 L535,130" class="ln" style="stroke-opacity:.6"/><path d="M570,100 L570,130" class="ln" style="stroke-opacity:.6"/><path d="M110,175 L210,175 L210,200 L540,200 L540,180" class="ln dash" style="fill:none"/><text x="118" y="171" text-anchor="start" class="small">SS2</text><text x="330" y="225" text-anchor="middle" class="small">SPI : horloge et deux lignes de données partagées, un fil SS (actif à 0) par esclave</text></svg>
```

| | I2C | SPI |
|---|---|---|
| Fils | 2 | 3 + 1 par esclave |
| Sélection | par adresse (protocole) | par fil SS |
| Duplex | half | full |
| Débit | ~100 kbit/s à quelques Mbit/s | dizaines de Mbit/s |
| Acquittement | oui (ACK/NACK) | non |

Les composants I2C/SPI ont leur propre mémoire et leur propre rythme : le CPU lit le résultat quand il veut, ce qui le **décharge** de leurs interruptions.

## GPIO et PWM

- **GPIO** : broche configurable en entrée (avec pull-up/pull-down éventuel) ou en sortie.
- **PWM** (*Pulse Width Modulation*, modulation de largeur d’impulsion) : un signal qui alterne entre 0 et $V_{cc}$ à **fréquence fixe**, dont on règle le **rapport cyclique** $\alpha$ = (durée à l’état haut) / (période). Si le signal change assez vite, l’appareil branché (moteur, LED) ne « voit » que la **tension moyenne** $\alpha \times V_{cc}$. Exemple : sous 5 V, un PWM à 25 % (haut pendant 1 ms, bas pendant 3 ms, période 4 ms) donne en moyenne $0{,}25 \times 5 = 1{,}25$ V : le moteur tourne au quart de sa vitesse. Usages : vitesse d’un moteur, luminosité d’une LED, télécommandes 433 MHz ou infrarouge.
- **bit-banging** : émuler un bus exotique en pilotant les GPIO par logiciel.

## Timers et watchdog

> [!def] Timer matériel
> **Compteur** incrémenté ou décrémenté au rythme d’une horloge, **indépendant du CPU**. Le bit 0 d’un compteur divise la fréquence d’horloge par 2, le bit 1 par 4… Quand il atteint une valeur programmée, il peut **déclencher une interruption**.

Compter le temps avec une boucle logicielle fonctionne (cycles par itération × fréquence) mais **monopolise le processeur**. Consulter régulièrement le timer, c’est encore du polling. La bonne solution : laisser le timer **interrompre** le processeur au bon moment.

> [!ex] Période d’interruption d’un timer
> L’horloge du microcontrôleur bat à 80 MHz (80 millions de tops par seconde). Le **diviseur** (*prescaler*) 80 ne laisse passer qu’un top sur 80 : le timer compte donc à $80\,\text{MHz} / 80 = 1$ MHz, soit un pas toutes les 1 µs. Avec une **alarme** (valeur à atteindre) de 1 000 000, il faut $1\,000\,000 \times 1\,\mu\text{s} = 1$ s : une interruption **par seconde**. Formule générale :
> $$
> T = \frac{\text{diviseur} \times \text{alarme}}{f_{horloge}}
> $$

- **fast timers** : mesurer la durée d’une impulsion ou générer un PWM.

> [!def] Watchdog
> Timer **relié au reset** du processeur (et non à une interruption), programmé pour décompter depuis une valeur vers zéro. Le logiciel doit le **réarmer** (*kick*, « nourrir le chien ») régulièrement. S’il atteint zéro, le système est considéré bloqué (boucle infinie, interblocage) et le processeur est **réinitialisé**. Essentiel en embarqué, où personne n’est là pour appuyer sur reset.

## RTC et heure

La **RTC** maintient l’heure et la date grâce à une **pile séparée**, même système éteint. Un objet connecté peut la recaler par **NTP**.

## Coprocesseur cryptographique

Réalise chiffrement, déchiffrement et signature, surtout **asymétriques** (coûteux pour le CPU), et peut conserver des **clés figées** dans sa mémoire, non extractibles (exemple : **ATECC608**, courbes elliptiques).

> [!exam] À retenir
> - DMA : burst / cycle-stealing / transparent.
> - UART 57600 8N1 : 3 fils, TX ↔ RX croisés.
> - I2C : 2 fils (SCL, SDA), adresse + bit R/W (0 écriture, 1 lecture), ACK. SPI : 4 fils (SCLK, MOSI, MISO, SS par esclave), full duplex.
> - PWM : rapport cyclique ; tension moyenne $\alpha V_{cc}$.
> - Watchdog = timer relié au **reset**, à réarmer avant zéro.
