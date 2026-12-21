## Pourquoi commencer par là ?

Chaque environnement d’exécution se **compile**, se **sécurise** et s’**attaque** différemment. Avant de parler de pipeline, il faut savoir ce qu’on fabrique : un programme pour une puce minuscule, d’une autre architecture que le PC qui le compile.

## Un microcontrôleur, c’est quoi ?

Un **microcontrôleur** (MCU) est un ordinateur minuscule sur une seule puce, conçu pour une seule tâche, pour quelques euros et quelques milliwatts.

| | PC portable | Carte ESP32 | Raspberry Pi |
|---|---|---|---|
| processeur | plusieurs cœurs à plusieurs GHz | 1 ou 2 cœurs vers 240 MHz | 4 cœurs ARM, 1,5 GHz et plus |
| mémoire vive | 8 à 32 Go | environ 520 Ko | 1 à 8 Go |
| stockage | disque de centaines de Go | flash de 4 Mo en général | carte SD de plusieurs Go |
| système | Windows, Linux, macOS | aucun, ou FreeRTOS | Linux complet |
| rôle | tout faire | une tâche précise | petit ordinateur complet |

Un microcontrôleur contient au minimum : un **processeur** (CPU), de la **RAM** (rapide, vidée à chaque coupure), de la **mémoire flash** (permanente : elle garde le programme sans courant) et des **périphériques** (broches GPIO pour une LED ou un bouton, ports UART, SPI, I2C, Wi-Fi, Bluetooth).

## Qu’est-ce qu’un firmware ?

Le **firmware** (micrologiciel) est le programme enregistré dans la flash. Il se lance dès qu’on alimente l’appareil et ne se termine normalement jamais : comme un réflexe, il lit, décide et agit en boucle.

```c
// Le « Hello World » de l'embarqué : faire clignoter une LED (version simplifiée)
#define PIN_LED 2                         // la LED est branchée sur la broche n° 2

void app_main(void) {
    configurer_broche_en_sortie(PIN_LED); // « cette broche envoie du courant »
    while (1) {                           // un firmware ne se termine jamais
        allumer(PIN_LED);
        attendre_ms(500);                 // une demi-seconde
        eteindre(PIN_LED);
        attendre_ms(500);
    }
}
```

## Du code source au firmware

```mermaid
%% La chaîne de fabrication d’un firmware, que le pipeline automatise
flowchart LR
  A[main.c<br/>code source] -->|compilateur| B[fichiers .o]
  B -->|éditeur de liens| C[programme .elf]
  C -->|conversion| D[image firmware.bin]
  D -->|flashage| E[carte]
  classDef acc fill:#fffff6,stroke:#00000e
  class D acc
```

| Terme | Sens |
|---|---|
| **compilateur** (GCC, Clang) | traduit le code source en instructions machine |
| **éditeur de liens** (*linker*) | assemble les morceaux traduits et les bibliothèques |
| **ELF** | format du programme compilé, avec des informations de débogage (noms de fonctions) |
| **image binaire** (`.bin`) | le contenu brut à écrire en flash : c’est concrètement « le firmware » |
| **flasher** | écrire l’image dans la flash (câble USB ou mise à jour sans fil) |
| **toolchain** | l’ensemble compilateur + linker + outils pour une cible donnée |

> [!def] Compilation croisée
> On compile sur un PC **x86**, mais le programme doit tourner sur une puce **ARM**, **Xtensa** ou **RISC-V** : le compilateur produit des instructions pour une **autre** machine. D’où des chaînes d’outils dédiées, comme `arm-none-eabi-gcc` (ARM, sans système d’exploitation).

| Architecture | Où on la trouve | Dans le projet |
|---|---|---|
| x86-64 | PC et serveurs | machine qui compile et fait tourner QEMU |
| ARM Cortex-M | microcontrôleurs 32 bits | cartes Zephyr, QEMU `cortex_m3` |
| ARM Cortex-A | petits ordinateurs, smartphones | Raspberry Pi |
| Xtensa | puces Espressif | ESP32 d’origine |
| RISC-V | architecture ouverte | ESP32-C3 et variantes |

## Trois façons de faire tourner un firmware

C’est **la** distinction la plus importante du projet.

- **Bare-metal** (« à nu ») : le programme parle directement au matériel, une seule boucle infinie fait tout. *Un cuisinier seul dans sa cuisine* : très simple et léger, mais tout ce qui arrive en même temps doit être prévu à la main.
- **RTOS** (*Real-Time Operating System*) : un tout petit système qui fait tourner plusieurs **tâches** et garantit qu’une tâche urgente est traitée avant une échéance ; l’**ordonnanceur** distribue le processeur. *Un chef de cuisine qui répartit le travail.* Dans le projet : **FreeRTOS** (le plus répandu, sous l’ESP32 via ESP-IDF) et **Zephyr** (moderne, Linux Foundation, outil `west`).
- **Linux embarqué** : un vrai Linux réduit à l’essentiel (noyau, quelques programmes, système de fichiers), fabriqué sur mesure avec **Buildroot** (simple, idéal pour débuter) ou **Yocto** (industriel, plus long à maîtriser). *Un restaurant complet* : beaucoup de possibilités, mais beaucoup de portes d’entrée.

| | Linux embarqué | RTOS (FreeRTOS, Zephyr) | Bare-metal |
|---|---|---|---|
| matériel | Raspberry Pi, SoC Cortex-A avec MMU | ESP32, nRF52, STM32 (Cortex-M, Xtensa, RISC-V) | MCU simple (STM32, AVR, RP2040) |
| construction | Yocto, Buildroot | ESP-IDF, Zephyr (`west`), CMake | Makefile / CMake + `arm-none-eabi` |
| format livré | image disque (bootloader, noyau, rootfs) | binaire flash + partitions | `.bin`, `.hex`, `.elf` |
| mémoire requise | dizaines de Mo | dizaines à centaines de Ko | quelques Ko |
| isolation | processus, MMU, utilisateurs, SELinux | tâches, MPU optionnelle, userspace Zephyr | aucune, ou MPU |
| protections | ASLR, NX, PIE, RELRO, canaris | canaris, MPU, TrustZone-M | canaris, MPU |
| émulation | QEMU (`virt`, `raspi3b`) | QEMU (`mps2-an385`), Renode, `native_sim` | QEMU, Renode, Unicorn |

> [!warn] Mêmes protections partout ? Non
> L’**ASLR** (mélange aléatoire des adresses) existe sous Linux, pas sur un microcontrôleur sans MMU. La compilation durcie sera donc **différente selon la cible**.

## Git et le terminal

Tout le projet repose sur **Git** : un **dépôt** (le projet et son historique), des **commits** (photos du code avec un message), des **branches** (copies parallèles) et des **merge requests** (demandes de fusion relues par un collègue, moment où le pipeline se déclenche).

```bash
pwd                        # où suis-je ?
ls -l                      # liste les fichiers
cd mon_dossier             # entrer dans un dossier (cd .. pour remonter)
cat fichier.txt            # afficher un fichier
grep "mot" fichier.txt     # chercher un mot
file firmware.bin          # deviner le type d'un fichier
sudo apt install qemu-system-arm   # installer un programme (Debian/Ubuntu)
```

> [!exam] À retenir
> - MCU = CPU + RAM (volatile) + flash (permanente) + périphériques.
> - Firmware = programme en flash, boucle infinie ; `.elf` (avec debug) → `.bin` (à flasher).
> - Compilation **croisée** : on compile sur x86 pour ARM, Xtensa ou RISC-V.
> - Bare-metal / RTOS / Linux embarqué : protections et émulation différentes.
