## Les registres

Le processeur ARM 32 bits dispose de **16 registres** visibles :

| Registre | Rôle |
|---|---|
| **R0–R12** | usage général (R0–R3 : arguments et valeur de retour d’une fonction) |
| **R13 = SP** | pointeur de pile (*stack pointer*) : sommet de la pile, variables locales, sauvegardes |
| **R14 = LR** | registre de lien (*link register*) : **adresse de retour** d’une fonction |
| **R15 = PC** | compteur ordinal (*program counter*) |
| **CPSR** | registre d’état (*Current Program Status Register*) |

### Le CPSR

| Bits | Sens |
|---|---|
| **N** | résultat négatif |
| **Z** | résultat nul (comparaison égale) |
| **C** | retenue (addition), emprunt (soustraction), bit sorti d’un décalage |
| **V** | dépassement de capacité signé |
| **I** | à 1 : **IRQ masquées** |
| **F** | à 1 : **FIQ masquées** |
| **A** | à 1 : *aborts* masqués |
| **T** | à 1 : mode **Thumb** (instructions 16 bits) |
| **J** | Jazelle (bytecode Java, obsolète) |
| **E** | endianness des données |
| **M** | bits de **mode** (user, IRQ, supervisor…) |

Les branchements conditionnels lisent ces bits : `BEQ` saute si Z = 1, `BNE` si Z = 0.

## Le chemin de données

- deux registres sources passent par les bus **A** et **B** ;
- l’opérande du bus B traverse un **barrel shifter** : on peut la **décaler gratuitement** avant l’ALU (`ADD r0, r1, r2, LSL #2`) ;
- le **registre d’adresse** est chargé depuis le PC (pour le *fetch*) ou depuis l’ALU (adresse = base + décalage), avec incrémentation automatique possible (post-incrément de pointeur).

## Le pipeline et la valeur de PC

ARMv7 : pipeline à **3 étages** — **fetch**, **decode**, **execute**. Une instruction sort à chaque cycle.

> [!thm] PC vaut l’adresse de l’instruction + 8
> Quand une instruction s’exécute (étage 3), le PC a déjà avancé de **deux instructions** de 4 octets. Pour `LDR pc, [pc, #0]` à l’adresse `0x8000`, PC vaut `0x8008` au moment de l’exécution. (En Thumb, PC = adresse + 4.)

> [!ex] Calculer un décalage relatif au PC
> Une instruction `LDR r0, [pc, #off]` est à l’adresse 0 et la donnée `addr_var1` à l’adresse 20 (`0x14`).
> $$
> \text{off} = 20 - (0 + 8) = 12
> $$
> L’instruction suivante, à l’adresse 4, charge une donnée à l’adresse 24 : $24 - (4 + 8) = 12$ aussi.

## Le format des instructions

Toutes les instructions font **32 bits**, même en ARM 64 bits (AArch64) :

| Champ | Bits | Rôle |
|---|---|---|
| **Condition** | 4 (31–28) | exécution selon le CPSR ; `1110` = `e` = **toujours** |
| Type d’opérande | 3 | registre, immédiat… |
| **Opcode** | 4 | ADD, MOV, SUB… |
| S | 1 | mettre à jour le CPSR ou non |
| Registre opérande | 4 | Rn |
| Registre destination | 4 | Rd |
| Opérande 2 / immédiat | 12 | registre décalé ou petite constante |

> [!ex] Décoder `e3a00001` = `mov r0, #1`
> `e` = inconditionnel · `001` = registre + immédiat · `1101` = MOV · `0` = ne pas toucher au CPSR · `0000` = (Rn inutilisé) · `0000` = R0 · `000000000001` = immédiat 1.
> On reconnaît les instructions ARM dans un dump : elles commencent presque toutes par `e`.
> (La diapo indique `1110` pour l’opcode de MOV : c’est une coquille, `e3a0` donne bien `1101` après les bits `001`.)

### Charger une adresse de 32 bits ?

Une instruction de 32 bits ne peut pas contenir une adresse de 32 bits (il ne reste que 12 ou 16 bits). Solutions :

- **adressage indirect** : l’adresse est dans un registre ;
- **adressage relatif au PC** : `LDR r1, =etiquette` devient `ldr r1, [pc, #20]` ; l’assembleur range la constante dans un *literal pool* proche du code. Le décalage tient sur **12 bits** (0 à 4095) avec un bit de sens ;
- combiner deux moitiés (MOVW/MOVT) : plus d’instructions.

### Charger et ranger

```text
LDR  r0, [r1]           ; r0 = mémoire[r1]
STR  r0, [r1]           ; mémoire[r1] = r0
LDR  r0, [r1, #4]       ; décalage immédiat
LDR  r0, [r1, r2]       ; décalage par registre
LDR  r0, [r1, r2, LSL #2]   ; registre décalé (indexer un tableau d'entiers)
LDR  r0, [r1, #4]!      ; pré-indexé : r1 += 4 puis accès
LDR  r0, [r1], #4       ; post-indexé : accès puis r1 += 4
```

## La pile et les appels de fonction

- **SP (R13)** pointe sur la pile ; instructions **LDM/STM** (*load/store multiple*), configurables (pile croissante ou décroissante, pleine ou vide) ;
- pseudo-instructions GNU : `PUSH {r0, r5-r12}`, `POP {r0-r4}` ;
- **`BL etiquette`** (*branch with link*) : saute et range l’adresse de l’instruction suivante dans **LR** ;
- **`BX lr`** : retour, saut à l’adresse contenue dans LR.

> [!warn] Fonction qui appelle une fonction
> Le second `BL` **écrase LR** : la première fonction ne saurait plus revenir. Il faut **sauvegarder LR sur la pile** avant l’appel et le restaurer avant le retour :
> ```text
> myfunc:
>     PUSH {r4, lr}       @ sauver LR
>     BL   autre          @ écrase LR
>     POP  {r4, lr}       @ restaurer LR
>     BX   lr             @ retour à l'appelant
> ```
> (ou directement `POP {r4, pc}`).

## Les modes du processeur

Pour protéger l’OS des programmes utilisateurs, il faut au moins deux niveaux de privilège. ARM en a **7 modes** :

| Mode | Activé par |
|---|---|
| **usr** | programmes utilisateur, **non privilégié** |
| **fiq** | interruption **rapide** (une seule source à faible latence) |
| **irq** | interruption matérielle classique (timers…) |
| **svc** | **reset** et **appel système** (`svc`) |
| **abt** | erreur d’accès mémoire |
| **und** | instruction indéfinie |
| **sys** | privilégié, mêmes registres que usr (travail de l’OS) |

- on change de mode en modifiant les bits M du CPSR (en mode privilégié), ou automatiquement sur une exception ;
- **registres dupliqués** (*banked*) : 37 registres au total. Chaque mode d’exception a **son propre SP et LR**, et un **SPSR** (copie sauvegardée du CPSR). Le mode FIQ duplique en plus **R8–R12** : son ISR n’a même pas besoin de les sauvegarder, d’où sa rapidité ;
- usr et sys partagent les mêmes registres.

## Les interruptions côté processeur

C’est le concepteur du SoC qui câble quelle source produit quelle interruption : **SWI/svc** (appel système), **IRQ** (sources génériques), **FIQ** (une source critique).

> [!def] Latence d’interruption
> Intervalle entre le changement du signal externe et le *fetch* de la première instruction du handler. On la réduit avec des interruptions **imbriquées** et des **priorités**.

Masquer/démasquer : lire le CPSR (`MRS`), effacer ou positionner le bit I ou F (`BIC`/`ORR`), réécrire (`MSR`).

### La table des vecteurs

Une table à adresse fixe : pour chaque exception (reset, instruction indéfinie, svc, prefetch abort, data abort, IRQ, FIQ), le processeur saute à son entrée, qui contient un **branchement** vers le handler (`ldr pc, =irq_handler`). Elle est remplie au démarrage (par l’OS ou le code de startup). On place la pile du handler pour qu’un débordement **n’écrase pas** cette table.

### Entrée et sortie d’exception

| Entrée (matériel) | Sortie (handler) |
|---|---|
| adresse de retour → **LR** du mode | LR (corrigé) → **PC** |
| CPSR → **SPSR** du mode | SPSR → **CPSR** (mode et masques d’avant) |
| bits de mode changés, interruptions masquées | interruptions de nouveau autorisées |
| saut dans la table des vecteurs | retour en mode user |

À cause du pipeline, le LR sauvegardé est **en avance** : on revient de 4 octets pour une IRQ/FIQ (`SUBS pc, lr, #4`), de 8 pour un data abort (pour réexécuter l’instruction fautive).

## Un appel système Linux en assembleur

```text
    .global _start
_start:
    MOV  r0, #1              @ 1er paramètre : stdout
    LDR  r1, =helloworld     @ 2e : adresse de la chaîne
    MOV  r2, #13             @ 3e : longueur
    MOV  r7, #4              @ numéro de l'appel système : write
    SVC  0                   @ interruption logicielle : on passe au noyau
    MOV  r0, #0              @ code de retour
    MOV  r7, #1              @ appel système exit
    SVC  0
    .data
helloworld: .ascii "Hello World!\n"
```

- **R0–R4** (jusqu’à R6) : paramètres ; **R7** : numéro de l’appel ; **R0** : valeur de retour ;
- `svc 0` bascule en mode **svc** privilégié : le code du noyau, inaccessible au programme, s’exécute avec tous les droits. Le programme ne connaît qu’un **numéro**, pas l’adresse : le noyau peut évoluer sans casser les programmes ;
- `as -o HelloWorld.o HelloWorld.s`, `ld -o HelloWorld HelloWorld.o` ; `objdump -d` désassemble, `gdb` pose des points d’arrêt.

## Mode Thumb et optimisation

- **Thumb** : instructions sur **16 bits**, code plus compact (Cortex-M : `-mcpu=cortex-m4 -mthumb`) ;
- sans optimisation, gcc sauvegarde le *frame pointer* (r11 en ARM, r7 en Thumb), réserve la pile et y range r0/r1 ; avec `-O3`, une fonction qui ne fait que renvoyer `b` se réduit à `mov r0, r1` + `bx lr`.

> [!exam] À retenir
> - R13 = SP, R14 = LR, R15 = PC ; CPSR : N Z C V, I F, T, mode.
> - Pipeline 3 étages → PC = instruction + 8 ; décalage = cible − (adresse + 8).
> - Instructions 32 bits, condition `e` = toujours, immédiat 12 bits.
> - BL écrase LR → le sauvegarder sur la pile.
> - Modes : usr, fiq, irq, svc, abt, und, sys ; SP/LR/SPSR dupliqués ; FIQ duplique R8–R12.
> - Appel système Linux : R7 = numéro, R0–R6 = paramètres, `svc 0`.
