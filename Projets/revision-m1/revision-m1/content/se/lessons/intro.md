## Définition

> [!def] Système embarqué
> Système informatique **dédié à une tâche précise**, intégré dans un appareil plus grand (voiture, machine à laver, capteur industriel, interphone…). Ses ressources sont **limitées** (mémoire, énergie, coût) et ses contraintes **strictes** (temps réel, fiabilité, taille, environnement).

Embarqué et IoT (*Internet of Things*, objets connectés), c’est la même chose, à une différence près : un objet **IoT** communique toujours par une **pile TCP/IP** (il parle le langage d’Internet).

**Deux mots du tableau ci-dessous à connaître :**

- la **MMU** (*Memory Management Unit*) est le circuit qui traduit les adresses « virtuelles » vues par un programme en adresses physiques, et qui empêche un programme d’écrire dans la mémoire d’un autre. Sans MMU (cas de la plupart des microcontrôleurs), le programme manipule directement les vraies adresses : plus simple et plus rapide, mais aucune protection ;
- le **firmware** est le logiciel écrit une fois pour toutes dans la mémoire Flash de l’appareil (« flashé »), par opposition à des applications qu’on installe.

### Embarqué contre ordinateur classique

| Critère | Ordinateur classique | Système embarqué |
|---|---|---|
| Processeur | généraliste, multicœur | souvent un seul cœur, choisi pour la tâche |
| Mémoire | DRAM + SSD, hiérarchie de caches, MMU | SRAM/Flash intégrées à la puce, souvent **pas de MMU**, adressage physique direct |
| Entrées/sorties | périphériques amovibles et génériques | GPIO, ADC, PWM, CAN, I2C/SPI vers capteurs et actionneurs ; le **nombre de broches** est une contrainte |
| Dimensionnement | « en excès » | **au plus juste** : 1 € de moins sur un million d’unités compte |
| Environnement | bureau | températures extrêmes, vibrations, CEM |
| Temps | débit moyen | **faible latence et déterminisme** |
| Énergie | secteur | souvent batterie |
| Logiciel | OS généraliste, applications installées | pas d’OS, RTOS ou Linux embarqué ; **firmware** flashé en usine, mises à jour difficiles (bootloader, OTA) |
| Interface | écran, clavier | minimale ou absente (LED, boutons) |
| Certification | rarement | ISO 26262 (auto), DO-178C (avionique)… |

Le logiciel est souvent développé **avant le silicium** (co-design matériel/logiciel, cartes d’évaluation, simulateurs).

## Trois façons de programmer

1. **Bare metal** (« métal nu », sans système d’exploitation) : une seule **boucle infinie** (la « super loop ») fait tout le travail, sauf ce qui est déclenché par les interruptions. Le programme pilote directement les périphériques par des **registres mappés en mémoire** : chaque périphérique possède des cases à des adresses fixes. **Écrire** à une de ces adresses envoie un ordre ou une donnée au périphérique (par exemple allumer une broche), **lire** récupère un état ou une donnée (par exemple la valeur mesurée par l’ADC). Il n’y a ni pilotes ni OS entre le programme et le matériel.
2. **RTOS** (*Real-Time Operating System*, petit système d’exploitation temps réel) : le programme est découpé en **tâches** indépendantes (une pour lire le capteur, une pour l’écran…), et le noyau décide laquelle s’exécute selon leur **priorité**. Une tâche peut être **périodique** (toutes les 10 ms) ou **sporadique** (en réaction à un événement). Le noyau et les pilotes font l’interface entre l’application et le matériel.
3. **Linux embarqué** : pour les systèmes complexes (écran, réseau, fichiers, nombreuses applications). Linux a besoin d’une **MMU** pour isoler les processus, il faut donc un processeur plus puissant qu’un microcontrôleur.

### Les niveaux de temps réel

> [!def] Temps réel
> Un système est temps réel quand la **justesse** du résultat dépend aussi de l’**instant** où il est produit (respect d’une échéance, *deadline*). Temps réel ne veut pas dire rapide : cela veut dire **prévisible**.

| Type | Échéance ratée | Exemples |
|---|---|---|
| **Dur** (*hard*) | inacceptable, potentiellement catastrophique | avionique, freinage, dispositifs médicaux critiques |
| **Ferme** (*firm*) | résultat inutile, mais pas de catastrophe : baisse de qualité | multimédia (image perdue) |
| **Mou** (*soft*) | un léger retard est toléré | transactions en ligne |

## Les processeurs de l’embarqué

| Famille | Caractéristiques | Usage |
|---|---|---|
| **Application** (MPU) | 32/64 bits, MMU, DSP, multimédia | fait tourner **Linux** |
| **Temps réel** | latence basse, sûreté de fonctionnement | moteurs, robotique, routeurs |
| **Microcontrôleur** (MCU) | CPU + RAM + Flash + périphériques sur une puce, **pas de MMU** | gestion de matériel, aussi en *softcore* dans un FPGA |

Un **SoC** (*System-on-a-Chip*) réunit un cœur et de nombreux périphériques : l’ESP32 intègre deux cœurs, WiFi, Bluetooth LE, un coprocesseur ULP et une multitude de périphériques.

### Von Neumann contre Harvard

- **Von Neumann** : un seul couple de bus (données + adresses) pour les instructions **et** les données. Moins de broches, plus simple, programme modifiable après déploiement… ce qui est aussi un **risque de sécurité** (le code peut être écrasé comme une donnée).
- **Harvard** : deux couples de bus séparés, l’un pour les instructions, l’autre pour les données. On lit l’instruction et l’opérande **en même temps** : idéal pour les **DSP** et leur instruction *multiply-accumulate* (une constante du programme × une valeur issue du calcul précédent ou de l’ADC).

```svg Von Neumann partage un même bus entre instructions et données ; Harvard en a deux et peut lire une instruction et une donnée au même cycle
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 210" width="720"><rect x="20" y="80" width="90" height="50" rx="4" class="acc"/><text x="65" y="110" text-anchor="middle">CPU</text><rect x="220" y="40" width="130" height="40" rx="4" class="ok"/><text x="285" y="65" text-anchor="middle" class="small">instructions</text><rect x="220" y="130" width="130" height="40" rx="4" class="ok"/><text x="285" y="155" text-anchor="middle" class="small">données</text><path d="M110,105 L180,105 M180,60 L180,150 M180,60 L220,60 M180,150 L220,150" class="ln-ko" style="stroke-width:3;fill:none"/><text x="185" y="200" text-anchor="middle" class="small">Von Neumann : un seul bus pour tout</text><rect x="400" y="80" width="90" height="50" rx="4" class="acc"/><text x="445" y="110" text-anchor="middle">CPU</text><rect x="570" y="40" width="130" height="40" rx="4" class="ok"/><text x="635" y="65" text-anchor="middle" class="small">mém. programme</text><rect x="570" y="130" width="130" height="40" rx="4" class="ok"/><text x="635" y="155" text-anchor="middle" class="small">mém. données</text><path d="M490,92 L530,92 L530,60 L570,60" class="ln-acc" style="stroke-width:3;fill:none"/><path d="M490,118 L530,118 L530,150 L570,150" class="ln-ok" style="stroke-width:3;fill:none"/><text x="550" y="200" text-anchor="middle" class="small">Harvard : deux bus, lecture simultanée</text></svg>
```

### RISC contre CISC

- **CISC** (*Complex Instruction Set Computer*, x86) : une seule instruction peut faire beaucoup (par exemple lire une valeur en mémoire, l’additionner à un registre et réécrire le résultat), mais elle prend plusieurs cycles et les instructions ont des tailles variables ; le code est **compact**.
- **RISC** (*Reduced Instruction Set Computer* : ARM, RISC-V, MIPS) : des instructions **simples**, de **taille fixe**, qui s’exécutent en un cycle ; les calculs ne se font qu’entre registres, et des instructions séparées lisent et écrivent la mémoire. La même opération demande donc plusieurs instructions (charger, additionner, ranger), mais chacune est rapide et le processeur est plus simple (donc moins gourmand en énergie, d’où son succès dans l’embarqué). L’assembleur est plus fastidieux à écrire, mais en pratique c’est le compilateur qui s’en charge.

### Le pipeline

Exécuter une instruction demande plusieurs étapes : la **chercher** en mémoire (*fetch*), la **décoder** (comprendre ce qu’elle demande), aller chercher ses opérandes, l’**exécuter**, ranger le résultat. Sans pipeline, on attend qu’une instruction ait fini toutes ses étapes avant de commencer la suivante.

**L’idée du pipeline** est celle d’une chaîne de montage : chaque étape est un poste de travail, et pendant qu’une instruction est exécutée, la suivante est décodée et celle d’après est cherchée. Chaque instruction met toujours plusieurs cycles, mais il en **sort une à chaque cycle**.

**Les aléas** cassent ce rythme : si une instruction a besoin du résultat de la précédente (pas encore calculé), ou après un saut (les instructions déjà chargées derrière ne sont pas les bonnes), il faut attendre ou vider le pipeline : on insère des cycles vides, appelés *bulles*.

```svg Le pipeline à 3 étages : comme une chaîne de montage, chaque étage travaille sur une instruction différente
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 200" width="540"><text x="70" y="78" text-anchor="end" class="small">Fetch</text><text x="70" y="114" text-anchor="end" class="small">Decode</text><text x="70" y="150" text-anchor="end" class="small">Execute</text><text x="110" y="45" text-anchor="middle" class="small">cycle 1</text><rect x="80" y="60" width="60" height="30" rx="0" class="acc"/><text x="110" y="80" text-anchor="middle" class="small">I1</text><text x="190" y="45" text-anchor="middle" class="small">cycle 2</text><rect x="160" y="60" width="60" height="30" rx="0" class="ok"/><text x="190" y="80" text-anchor="middle" class="small">I2</text><rect x="160" y="96" width="60" height="30" rx="0" class="acc"/><text x="190" y="116" text-anchor="middle" class="small">I1</text><text x="270" y="45" text-anchor="middle" class="small">cycle 3</text><rect x="240" y="60" width="60" height="30" rx="0" class="warn"/><text x="270" y="80" text-anchor="middle" class="small">I3</text><rect x="240" y="96" width="60" height="30" rx="0" class="ok"/><text x="270" y="116" text-anchor="middle" class="small">I2</text><rect x="240" y="132" width="60" height="30" rx="0" class="acc"/><text x="270" y="152" text-anchor="middle" class="small">I1</text><text x="350" y="45" text-anchor="middle" class="small">cycle 4</text><rect x="320" y="60" width="60" height="30" rx="0" class="box2"/><text x="350" y="80" text-anchor="middle" class="small">I4</text><rect x="320" y="96" width="60" height="30" rx="0" class="warn"/><text x="350" y="116" text-anchor="middle" class="small">I3</text><rect x="320" y="132" width="60" height="30" rx="0" class="ok"/><text x="350" y="152" text-anchor="middle" class="small">I2</text><text x="430" y="45" text-anchor="middle" class="small">cycle 5</text><rect x="400" y="96" width="60" height="30" rx="0" class="box2"/><text x="430" y="116" text-anchor="middle" class="small">I4</text><rect x="400" y="132" width="60" height="30" rx="0" class="warn"/><text x="430" y="152" text-anchor="middle" class="small">I3</text><text x="270" y="190" text-anchor="middle" class="small">chaque instruction avance d’un étage par cycle : une instruction termine à chaque cycle</text></svg>
```

> [!ex] Pipeline à 3 étages (ARMv7)
> | Cycle | Fetch | Decode | Execute |
> |---|---|---|---|
> | 1 | I1 | | |
> | 2 | I2 | I1 | |
> | 3 | I3 | I2 | I1 |
> | 4 | I4 | I3 | I2 |
>
> Quand I1 s’exécute, le PC pointe déjà deux instructions plus loin (adresse de I1 + 8 en ARM 32 bits).

### Endianness

L’entier 32 bits `0x12345678` est rangé en mémoire, adresses croissantes :

| | A | A+1 | A+2 | A+3 |
|---|---|---|---|---|
| **little-endian** (ARM, x86, 6502) | `78` | `56` | `34` | `12` |
| **big-endian** (« ordre réseau ») | `12` | `34` | `56` | `78` |

```svg Le même entier rangé dans les deux ordres : le little-endian commence par l’octet de poids faible
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 165" width="620"><text x="60" y="22" text-anchor="start" class="small">0x12345678 en mémoire</text><text x="120" y="62" text-anchor="end" class="small">little-endian</text><rect x="130" y="40" width="64" height="32" rx="0" class="acc"/><text x="162" y="61" text-anchor="middle" class="mono">78</text><rect x="200" y="40" width="64" height="32" rx="0" class="box"/><text x="232" y="61" text-anchor="middle" class="mono">56</text><rect x="270" y="40" width="64" height="32" rx="0" class="box"/><text x="302" y="61" text-anchor="middle" class="mono">34</text><rect x="340" y="40" width="64" height="32" rx="0" class="box"/><text x="372" y="61" text-anchor="middle" class="mono">12</text><text x="120" y="112" text-anchor="end" class="small">big-endian</text><rect x="130" y="90" width="64" height="32" rx="0" class="box"/><text x="162" y="111" text-anchor="middle" class="mono">12</text><rect x="200" y="90" width="64" height="32" rx="0" class="box"/><text x="232" y="111" text-anchor="middle" class="mono">34</text><rect x="270" y="90" width="64" height="32" rx="0" class="box"/><text x="302" y="111" text-anchor="middle" class="mono">56</text><rect x="340" y="90" width="64" height="32" rx="0" class="acc"/><text x="372" y="111" text-anchor="middle" class="mono">78</text><text x="162" y="155" text-anchor="middle" class="small">A</text><text x="232" y="155" text-anchor="middle" class="small">A+1</text><text x="302" y="155" text-anchor="middle" class="small">A+2</text><text x="372" y="155" text-anchor="middle" class="small">A+3</text><text x="470" y="66" text-anchor="start" class="small t-acc">octet de poids faible</text><text x="470" y="80" text-anchor="start" class="small t-acc">(78) en premier</text></svg>
```

**Comment s’en souvenir** : *little-endian* = le « petit bout » (l’octet de **poids faible**, `78`) est rangé **en premier**, à l’adresse la plus basse. *Big-endian* = on range dans l’ordre où on écrit le nombre.

**Intérêt du little-endian** : pour lire un entier de 4 octets comme un entier de 1 octet (par exemple pour ne garder que les 8 bits de poids faible), il suffit de lire le **premier** octet, à la même adresse. **Le piège** : deux systèmes d’ordres différents qui échangent des données (sur le réseau, qui est big-endian) doivent convertir, avec `htonl` (*host to network long*) et `ntohl`.

## Un même jeu d’instructions pour toute la gamme ?

Non. ARM et RISC-V définissent une **base** et des **extensions optionnelles** :

- **RISC-V** : base entière `RV32I`/`RV64I` + extensions **M** (multiplication/division), **A** (atomiques), **F/D** (flottants), **C** (instructions compressées 16 bits), **V** (vectoriel)… Un microcontrôleur peut être `RV32IMC` ; le registre `misa` indique les extensions présentes.
- **ARM** : profils **Cortex-A** (application, MMU, Linux), **Cortex-R** (temps réel), **Cortex-M** (microcontrôleur, jeu **Thumb** 16/32 bits) ; FPU, DSP, NEON sont optionnels.

On le gère au **compilateur** (`-march=rv32imac`, `-mcpu=cortex-m4 -mthumb -mfpu=…`), avec des bibliothèques qui émulent ce qui manque (division logicielle) ou en déroutant les instructions absentes vers un gestionnaire d’exception qui les émule.

> [!exam] À retenir
> - Embarqué = dédié, contraint, souvent sans MMU ; IoT = embarqué + TCP/IP.
> - Bare metal (superloop + registres mappés) / RTOS (tâches à priorités) / Linux (MMU).
> - Temps réel = prévisibilité : dur, ferme, mou.
> - Harvard = deux bus, DSP ; von Neumann = un bus, code modifiable.
> - Pipeline ARM 3 étages : PC = instruction + 8.
> - Little-endian : octet de poids faible à l’adresse la plus basse.
