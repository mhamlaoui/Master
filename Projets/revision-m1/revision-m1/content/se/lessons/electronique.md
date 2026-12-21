## Qu’est-ce qu’un bit ?

Un bit (*binary digit*) représente un système à **deux états** : allumé/éteint (le symbole I/O des interrupteurs), vrai/faux, tension basse/haute, aimantation nord-sud/sud-nord, 1/0. Un bit de mémoire est un emplacement qui contient ou non une **charge électrique**.

## Logique booléenne et transistors

| a | b | a ET b | a OU b | a XOR b | NON-ET | NON-OU |
|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 |

Le XOR est vrai quand $a \neq b$.

Un **transistor** se comporte comme un **interrupteur commandé** : le courant passe entre deux de ses broches, la **source** et le **drain**, uniquement si une tension est appliquée sur la troisième, la **grille** (*gate*). En combinant quelques transistors, on fabrique des portes logiques.

Avec les transistors, il est plus simple de construire des portes **négatives** (NAND = non-ET, NOR = non-OU) ; pour obtenir une porte ET, on ajoute un inverseur (NON) derrière un NAND. NAND et NOR sont chacune **universelles** : avec des NAND seulement, on peut fabriquer toutes les autres portes (par exemple NON $a$ = NAND($a$, $a$)), donc tout un processeur.

## Un peu d’électricité

Le courant se comporte comme un liquide qui coule du « plus » vers le « moins » :

- la **tension** $U$ (volts) est la « pression » ;
- la **résistance** $R$ (ohms) s’oppose au flot ;
- l’**intensité** $I$ (ampères) est la quantité qui circule.

> [!thm] Loi d’Ohm
> $$
> U = R \times I \quad\Longleftrightarrow\quad I = \frac{U}{R}
> $$
> À tension constante, l’intensité augmente quand la résistance diminue.

Trois pannes, toutes liées à la résistance :

- **circuit ouvert** : résistance infinie, aucun courant ;
- **court-circuit** : résistance quasi nulle, l’intensité explose, les composants brûlent (« ils libèrent la fumée magique qui les faisait fonctionner ») ;
- **résistance trop élevée** : pas assez de courant pour fonctionner.

> [!ex] Dimensionner une résistance
> On alimente une LED en 3,3 V. Une LED « consomme » une tension fixe d’environ 2 V (sa **chute de tension**) et on veut qu’elle soit traversée par 10 mA. La résistance placée en série doit donc absorber le reste de la tension : $3{,}3 - 2 = 1{,}3$ V. D’après la loi d’Ohm, $R = U / I = 1{,}3 / 0{,}01 = 130\ \Omega$. Sans résistance, rien ne limiterait le courant et la LED grillerait.

## Distinguer un 0 d’un 1

Niveaux **TTL** (logique 5 V) :

| Tension | Valeur |
|---|---|
| de 2 V à 5 V | **1** |
| de 0,8 V à 2 V | **indéfini** (zone interdite) |
| de 0 V à 0,8 V | **0** |

Une entrée reliée à rien (bouton relâché par exemple) est **flottante** : sa valeur est imprévisible, elle capte le bruit.

> [!def] Résistances de pull-up et pull-down
> - **pull-up** : relie l’entrée à $V_H$ à travers une résistance → au repos, l’entrée lit **1** ;
> - **pull-down** : relie l’entrée à la masse à travers une résistance → au repos, l’entrée lit **0**.
>
> Dans les deux cas, la résistance **évite le court-circuit** quand l’interrupteur ferme le circuit, et **supprime la valeur flottante**.

```svg Une entrée avec résistance de pull-up : au repos la broche lit 1, appuyer sur le bouton la relie à la masse et elle lit 0
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 285" width="700"><text x="100" y="22" text-anchor="middle" class="small">Vcc (1)</text><path d="M100,30 L100,50" class="ln"/><rect x="88" y="50" width="24" height="60" rx="2" class="box"/><text x="140" y="85" text-anchor="start" class="small">R pull-up</text><path d="M100,110 L100,150 L230,150" class="ln"/><circle cx="230" cy="150" r="5" class="acc"/><text x="245" y="155" text-anchor="start" class="small">broche (entrée)</text><path d="M100,150 L100,175 M100,175 L125,200 M100,215 L100,240" class="ln"/><text x="140" y="205" text-anchor="start" class="small">bouton</text><path d="M80,240 L120,240 M88,248 L112,248 M96,256 L104,256" class="ln"/><text x="100" y="275" text-anchor="middle" class="small">masse (0)</text><text x="420" y="80" text-anchor="start" class="small">bouton relâché : aucun courant,</text><text x="420" y="96" text-anchor="start" class="small t-ok">la broche « voit » Vcc → lit 1</text><text x="420" y="140" text-anchor="start" class="small">bouton appuyé : la broche est reliée</text><text x="420" y="156" text-anchor="start" class="small t-ko">à la masse → lit 0 ; R limite le courant</text></svg>
```

Avec un bouton entre la broche et la masse et une pull-up (souvent interne au microcontrôleur, `INPUT_PULLUP`), la broche vaut 1 au repos et **0 quand on appuie** : on détecte l’appui sur le **front descendant**.

> [!warn] Le rebond
> Un bouton mécanique **rebondit** : une seule pression produit plusieurs fronts en quelques millisecondes. Il faut un **anti-rebond** (*debounce*) : ignorer les fronts pendant 20 à 50 ms, logiciellement ou avec un condensateur.

## Le 6502, un processeur qu’on peut comprendre

Processeur **8 bits** de MOS Technology (Chuck Peddle, 1975), toujours vendu, **bus d’adresse 16 bits** (64 Ko), little-endian, 1 à 2 MHz.

- **broches** : $A_0$ à $A_{15}$ forment le bus d’**adresse** (16 fils, donc $2^{16} = 65\,536$ adresses, 64 Ko) ; $D_0$ à $D_7$ le bus de **données** (8 bits) ; $R/\overline{W}$ indique si le processeur lit (1) ou écrit (0) ; plus l’horloge, **NMI** (interruption non masquable, qu’on ne peut pas ignorer) et **RES** (reset) ;
- **registres** (les quelques cases mémoire internes au processeur) : **A**, l’accumulateur, où se font les calculs ; **X** et **Y**, registres d’index, qui servent à parcourir un tableau (adressage `adresse+X`) ; **S**, le pointeur de pile (la pile est en page 1, adresses `$01xx`) ; **PC**, le compteur de programme (adresse de la prochaine instruction) ; **P**, le registre d’état, dont chaque bit est un indicateur positionné par la dernière opération : **C** retenue, **Z** résultat nul, **V** dépassement en arithmétique signée, **N** résultat négatif (bit 7 à 1) ;
- **une instruction** = 1 octet d’**opcode** (le code de l’opération) suivi de 0 à 2 octets d’opérande. Exemple : `A9 01` se lit `LDA #$01` (« charger la valeur 1 dans A » : `A9` est l’opcode de LDA immédiat, `01` la valeur) ; `69 01` = `ADC #$01` (ajouter 1 à A) ; `EA` = `NOP` (ne rien faire) ;
- **page zéro** : adresses `$00xx`, accessibles avec un seul octet d’adresse (plus rapide) ;
- **décodage d’adresse** : sur une carte, plusieurs circuits partagent le même bus. On utilise des bits d’adresse pour choisir lequel répond. Par exemple, avec le bit $A_{15}$ : s’il vaut 0 (adresses `$0000` à `$7FFF`), c’est la mémoire qui répond ; s’il vaut 1 (`$8000` à `$FFFF`), ce sont les périphériques. Lire ou écrire à une adresse de la seconde moitié parle donc à un périphérique : c’est le principe des **E/S mappées en mémoire**.

> [!ex] Saut conditionnel
> ```text
> CPX #$00   ; compare X à 0 (soustraction) : Z = 1 si égaux
> BEQ fin    ; saute si Z = 1 (déplacement relatif signé, -128..127)
> ```
> Pour lire l’adresse `$062E` stockée `2E 06`, le processeur inverse les octets (little-endian).

## Transmettre des bits

Le **codage en bande de base** transforme les bits en un signal à deux états (deux tensions, une différence de tension entre deux fils, présence de lumière…).

- **Parallèle** : un fil par bit, tous les bits en même temps (bus internes, anciennes imprimantes, IDE). Rapide sur courte distance, mais beaucoup de fils et des problèmes de synchronisation entre fils.
- **Série** : les bits les uns après les autres sur un seul fil. C’est le mode des réseaux, de l’USB, du SATA, de l’UART.

### Liaison série asynchrone (UART)

Pas d’horloge partagée : émetteur et récepteur s’accordent sur la **vitesse** (en bauds). Au repos, la ligne est au **niveau haut**. Chaque octet est encadré :

```svg Chronogramme d’une trame UART 8N1 : la ligne au repos est haute, le bit de start la fait descendre, puis 8 bits de données et un bit de stop
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 160" width="640"><text x="43.0" y="120" text-anchor="middle" class="small">repos</text><text x="135.0" y="120" text-anchor="middle" class="small t-acc">start</text><text x="181.0" y="120" text-anchor="middle" class="small">b0</text><text x="181.0" y="30" text-anchor="middle" class="small mono">1</text><text x="227.0" y="120" text-anchor="middle" class="small">b1</text><text x="227.0" y="30" text-anchor="middle" class="small mono">0</text><text x="273.0" y="120" text-anchor="middle" class="small">b2</text><text x="273.0" y="30" text-anchor="middle" class="small mono">0</text><text x="319.0" y="120" text-anchor="middle" class="small">b3</text><text x="319.0" y="30" text-anchor="middle" class="small mono">0</text><text x="365.0" y="120" text-anchor="middle" class="small">b4</text><text x="365.0" y="30" text-anchor="middle" class="small mono">0</text><text x="411.0" y="120" text-anchor="middle" class="small">b5</text><text x="411.0" y="30" text-anchor="middle" class="small mono">0</text><text x="457.0" y="120" text-anchor="middle" class="small">b6</text><text x="457.0" y="30" text-anchor="middle" class="small mono">1</text><text x="503.0" y="120" text-anchor="middle" class="small">b7</text><text x="503.0" y="30" text-anchor="middle" class="small mono">0</text><text x="549.0" y="120" text-anchor="middle" class="small t-acc">stop</text><text x="595.0" y="120" text-anchor="middle" class="small">repos</text><path d="M20,40 L20,40 L66,40 L66,40 L112,40 L112,90 L158,90 L158,40 L204,40 L204,90 L250,90 L250,90 L296,90 L296,90 L342,90 L342,90 L388,90 L388,90 L434,90 L434,40 L480,40 L480,90 L526,90 L526,40 L572,40 L572,40 L618,40" class="ln-acc" style="fill:none;stroke-width:2.5"/><path d="M112,110 L572,110" class="ln dash"/><text x="342" y="150" text-anchor="middle" class="small">10 bits par octet en 8N1 ; ici 0x41 = « A », bits de poids faible en premier</text></svg>
```


- le **bit de start** (0) fait passer la ligne au niveau bas et déclenche la réception (interruption sur front descendant) ;
- le récepteur attend **une demi-période** puis échantillonne chaque bit au milieu, toutes les périodes ;
- **8N1** : 8 bits de données, pas de parité, 1 bit de stop → **10 bits** transmis par octet.

> [!ex] Durée d’une trame
> À 9600 bauds, on envoie 9600 bits par seconde, donc un bit dure $1/9600 \approx 104\ \mu s$. En 8N1, un octet occupe 10 bits (start + 8 données + stop), donc dure $10 \times 104\ \mu s \approx 1{,}04$ ms. On transmet ainsi au plus $9600/10 = 960$ octets **utiles** par seconde (20 % du débit sert au start et au stop). À l’oscilloscope, si l’on mesure la durée d’un bit $\Delta X = 104\ \mu s$, on retrouve la vitesse par $1/\Delta X \approx 9{,}6$ kHz, soit 9600 bauds.

> [!exam] À retenir
> - $U = R \times I$ ; court-circuit = résistance nulle.
> - TTL : 0 si < 0,8 V, 1 si > 2 V, sinon indéfini.
> - Pull-up → 1 au repos ; pull-down → 0 au repos ; évitent la valeur flottante et le court-circuit.
> - UART 8N1 : start + 8 bits + stop = 10 bits par octet ; ligne au repos à 1.
