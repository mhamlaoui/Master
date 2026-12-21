## Ce que fait l’OS… et que le bare metal doit faire

Un OS :

- initialise la **pile** ;
- charge le segment de **code** (`.text`) ;
- charge et initialise les **données** (`.data`), met à zéro les variables non initialisées ;
- fournit des **entrées/sorties** et des **abstractions** : le fichier (le disque ne connaît que des blocs), une mémoire vue comme une zone continue (grâce à la **MMU**), des appels système.

En **bare metal**, il n’y a **aucune abstraction**, sauf celles que le programmeur écrit. Des bibliothèques comme **newlib** offrent une libc pour l’embarqué : soit le matériel est déjà pris en charge, soit il faut écrire en ASM/C les fonctions de bas niveau (écrire un caractère sur l’UART…).

## La memory map

> [!def] Memory map
> Carte qui définit comment le logiciel **accède au matériel** d’un SoC et déclenche ses opérations élémentaires : où se trouvent la ROM de démarrage, la RAM, la Flash et les registres de chaque périphérique.

Elle se construit en deux étapes :

1. chaque **bloc fonctionnel** (une UART…) fournit la carte de ses registres **CSR** (*Control and Status Registers*) à partir d’une adresse 0 : rôle de chaque champ de bits, règles de lecture/écriture/effacement, interruptions, gestion d’énergie ;
2. le bloc est intégré au SoC à une **adresse de base** par le circuit d’interconnexion.

> [!ex] Adresse absolue d’un registre
> Registre local à `0xA3` dans un bloc placé en `0x2000` : le logiciel y accède à `0x2000 + 0xA3 = 0x20A3`.

Régions typiques : **Boot ROM** (là où le CPU démarre), ROM/SRAM internes et registres des périphériques (pages de 64 Ko), E/S mappées (PCIe), **DRAM** (contiguë, vers le haut de la carte). LPAE étend l’espace physique à 40 bits en ARMv7, 48 bits en ARMv8.

```c
// Pilote minimal d'une UART PL011 (plateforme versatilepb)
#define UART0_BASE 0x101f1000
#define DR   0x00                 // Data Register : écrire un caractère
#define FR   0x18                 // Flag Register
#define TXFF (1 << 5)             // bit "FIFO d'émission pleine"

volatile uint32_t *const uart_dr = (uint32_t *)(UART0_BASE + DR);
volatile uint32_t *const uart_fr = (uint32_t *)(UART0_BASE + FR);

void uart_putc(char c) {
    while (*uart_fr & TXFF) {}    // attendre de la place dans la FIFO
    *uart_dr = c;                 // écrire = envoyer au périphérique
}
```

`volatile` empêche le compilateur de supprimer ou fusionner ces accès : chaque lecture/écriture doit vraiment atteindre le périphérique.

### Manipuler des bits de registre

```c
REG |=  (1 << n);      // mettre le bit n à 1
REG &= ~(1 << n);      // mettre le bit n à 0
REG ^=  (1 << n);      // inverser le bit n
if (REG & (1 << n))    // tester le bit n
champ = (REG >> lsb) & ((1 << largeur) - 1);   // extraire un champ de bits
```

## Linker et locator

Le **locator** (rôle de `ld` en embarqué) :

- lit le **linker script** (`.ld`) ;
- rassemble objets et bibliothèques ;
- assigne une **adresse absolue** à chaque section, conformément à la memory map ;
- produit un exécutable **installable** sur la cible.

### Les commandes du linker script

| Commande | Rôle |
|---|---|
| `ENTRY(Reset_Handler)` | point d’entrée dans l’ELF (premier code après le reset) ; facultatif mais utilisé par GDB |
| `MEMORY { … }` | régions de mémoire : nom, attributs, **origine**, **taille** ; le linker détecte les dépassements |
| `SECTIONS { … }` | sections de sortie : fusion des sections d’entrée, ordre, placement dans les régions |
| `KEEP(…)` | ne pas éliminer une section non référencée (table des vecteurs) |
| `ALIGN(n)` | aligner l’adresse courante sur un multiple de $n$ |
| `AT> région` | région de **chargement** (LMA) différente de la région d’exécution |

```text
ENTRY(Reset_Handler)

MEMORY {
    FLASH (rx)  : ORIGIN = 0x08000000, LENGTH = 512K
    SRAM  (rwx) : ORIGIN = 0x20000000, LENGTH = 128K
}

SECTIONS {
    .text : {
        KEEP(*(.isr_vector))     /* table des vecteurs en tête */
        *(.text) *(.rodata)      /* code et constantes de TOUS les fichiers */
        . = ALIGN(4);
        _etext = .;              /* fin du code : début des valeurs de .data en Flash */
    } > FLASH

    .data : {
        _sdata = .;              /* début de .data en RAM (VMA) */
        *(.data)
        . = ALIGN(4);
        _edata = .;
    } > SRAM AT> FLASH           /* exécutée en SRAM, chargée en FLASH */

    .bss : {
        _sbss = .;
        *(.bss) *(COMMON)
        _ebss = .;
    } > SRAM                     /* pas de contenu à charger */

    _stack_top = ORIGIN(SRAM) + LENGTH(SRAM);   /* pile au sommet de la RAM */
}
```

## LMA et VMA

> [!def] LMA et VMA
> - **VMA** (*Virtual Memory Address*) : adresse où la section **se trouve à l’exécution**. Le linker génère le code avec ces adresses.
> - **LMA** (*Load Memory Address*) : adresse où la section est **stockée** dans l’image chargée (Flash). Le locator y place son contenu.

| Section | Contenu | LMA | VMA |
|---|---|---|---|
| `.text`, `.rodata` | code, constantes | Flash | Flash (identiques : on exécute sur place) |
| `.data` | variables globales **initialisées** et modifiables | **Flash** (les valeurs initiales doivent survivre à l’extinction) | **RAM** (il faut pouvoir les modifier) |
| `.bss` | variables **non initialisées** (mises à 0) | **aucune** (rien à stocker) | RAM |

```svg Où vivent les sections : le code reste en Flash, les variables initialisées sont stockées en Flash puis copiées en RAM, .bss n’occupe que de la RAM
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 210" width="560"><text x="110" y="22" text-anchor="middle" class="small">Flash (LMA)</text><text x="450" y="22" text-anchor="middle" class="small">RAM (VMA)</text><rect x="30" y="30" width="160" height="40" rx="0" class="box"/><text x="110" y="55" text-anchor="middle" class="small">.text (code)</text><rect x="30" y="70" width="160" height="40" rx="0" class="box"/><text x="110" y="95" text-anchor="middle" class="small">.rodata</text><rect x="30" y="110" width="160" height="40" rx="0" class="warn"/><text x="110" y="135" text-anchor="middle" class="small">valeurs initiales de .data</text><rect x="370" y="30" width="160" height="40" rx="0" class="warn"/><text x="450" y="55" text-anchor="middle" class="small">.data (copiée)</text><rect x="370" y="70" width="160" height="40" rx="0" class="ok"/><text x="450" y="95" text-anchor="middle" class="small">.bss (mise à 0)</text><rect x="370" y="110" width="160" height="40" rx="0" class="box2"/><text x="450" y="135" text-anchor="middle" class="small">tas ↓  …  ↑ pile</text><defs><marker id="ah-se1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><path d="M190,130 C280,130 280,50 368,50" class="ln-acc" style="fill:none" marker-end="url(#ah-se1)"/><text x="280" y="158" text-anchor="middle" class="small t-acc">copie au démarrage</text><text x="280" y="172" text-anchor="middle" class="small t-acc">(code de startup)</text><text x="280" y="200" text-anchor="middle" class="small">.data : stockée en Flash, utilisée en RAM</text></svg>
```

> [!thm] Pourquoi deux adresses ?
> La Flash est non volatile mais en lecture seule à l’exécution ; la RAM est modifiable mais perdue à l’extinction. Les valeurs initiales de `.data` sont donc stockées en Flash (LMA) et **copiées en RAM** (VMA) au démarrage par le code de **startup**. Sans cette copie, le programme lit de la mémoire non initialisée : dans l’exemple du cours, la chaîne ne s’affiche pas.

`AT> FLASH` peut être omis quand LMA = VMA.

## Location counter et symboles

- le **location counter** `.` vaut l’adresse courante ; il n’existe que dans `SECTIONS` ; il suit les **VMA** et augmente automatiquement de la taille de chaque section ; on peut le fixer (`. = 0x10000;`) ;
- on enregistre des frontières dans des **symboles** : `_etext = .;`. Un symbole est le **nom d’une adresse**, placé dans la table des symboles ; le programme C peut l’utiliser avec `extern`.

```c
// Copier .data de la Flash vers la RAM, puis mettre .bss à zéro
extern uint32_t _etext, _sdata, _edata, _sbss, _ebss;

void startup_copie(void) {
    uint32_t *src = &_etext;              // LMA : valeurs initiales en Flash
    for (uint32_t *dst = &_sdata; dst < &_edata; )
        *dst++ = *src++;                  // vers la VMA en RAM
    for (uint32_t *p = &_sbss; p < &_ebss; )
        *p++ = 0;
}
```

`ld -Map=memoire.map` produit un rapport avec l’adresse de chaque section et symbole ; `objdump -t` affiche la table des symboles, `objdump -h` les sections.

### Alignement

Une constante sur 8 bits peut laisser la fin de `.rodata` à `0xc3`, non multiple de 4. `. = ALIGN(4);` ajoute un octet de remplissage : `_etext` passe à `0xc4`. Sur un processeur 32 bits, les accès à des mots **non alignés** sont lents ou interdits.

> [!ex] Où est la chaîne ?
> `char *chaine = "Ceci est une chaine.\n";` : le **pointeur** (4 octets) est dans `.data`, la chaîne elle-même dans `.rodata`. La copie Flash → RAM ne déplace que 4 octets.

## Le code de startup

Écrit en général en **assembleur**, il s’exécute **avant `main()`** (et l’appelle) :

1. installe la **table des vecteurs** (reset, svc, IRQ…), à l’adresse imposée par le microcontrôleur (`0x08000000` sur un STM32) ;
2. initialise la **pile** de chaque mode du processeur ;
3. copie `.data` de la Flash vers la RAM et met `.bss` à zéro ;
4. appelle `main()` (ou `c_entry()`).

## ELF et chaîne de développement

- **ELF** (*Executable and Linkable Format*) : format de gcc pour les **objets relogeables** (`.o`, sans adresses absolues) et les **exécutables** ; décrit le code, les données, les données en lecture seule, les données non initialisées, organisés en sections. **Reloger** = réécrire les adresses selon le placement final ;
- **cross-compilateur** : compile pour ARM depuis un PC x86 (`arm-none-eabi-gcc`, `-as`, `-ld`, `-objdump`) ; l’ensemble forme la **toolchain** ;
- **QEMU** simule une carte (`qemu-system-arm -M versatilepb -nographic -kernel prog.elf`), **gdb-multiarch** s’y connecte (`target remote localhost:1234`) ;
- **device tree** (`.dtb`, lisible avec `dtc`) : décrit la memory map à **Linux**, qui l’utilise pour charger les bons pilotes et créer les entrées de `/dev`.

> [!exam] À retenir
> - Memory map : adresse de base du bloc + offset du CSR.
> - `ENTRY`, `MEMORY`, `SECTIONS` ; `.` = location counter (suit les VMA).
> - `.data` : LMA en Flash, VMA en RAM, copiée par le startup ; `.bss` : VMA seulement, mise à 0.
> - Startup : vecteurs, piles, copie de `.data`, zéro de `.bss`, appel de `main`.
