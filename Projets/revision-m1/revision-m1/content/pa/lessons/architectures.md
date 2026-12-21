## Pourquoi paralléliser

Le but est d’**accélérer** un programme en le découpant en sous-problèmes résolus **simultanément** par plusieurs unités de calcul, et de traiter **des problèmes plus gros** (une machine à mémoire distribuée additionne la mémoire de tous ses nœuds).

Les besoins viennent :

- du **calcul** : simulation (météo, aéronautique), traitement du signal (image, son), analyse de données (génomes), intelligence artificielle (calculs sur des tenseurs) ;
- du **traitement** : bases de données, serveurs multimédia, Internet.

La météo illustre bien le besoin : environ $2{,}3\cdot10^7$ variables, $7\cdot10^3$ calculs par variable, 96 pas de temps de 15 min pour une prévision à 24 h. La puissance se mesure en **MIPS** (instructions par seconde) ou **FLOPS** (opérations flottantes par seconde).

### Un peu d’histoire

- 1950–1970 : les pionniers ;
- 1970–1990 : explosion des architectures (Cray-1 en 1975, Connection Machine avec 65 536 processeurs en hypercube, Intel iPSC en grille…) ;
- 1990–1995 : retrait des supercalculateurs : fiabilité, logiciels trop difficiles, systèmes propriétaires, obsolescence rapide, faillites (Thinking Machines…) ;
- depuis 2000 : grilles, **clusters** de PC du commerce reliés par un réseau rapide, bibliothèques standardisées (**MPI**, **OpenMP**), méta-computing par volontaires (Seti@Home, Folding@Home).

## La taxonomie de Flynn

Un algorithme est un **flot d’instructions** appliqué à un **flot de données**. Selon qu’il y en a un ou plusieurs :

| Modèle | Instructions | Données | Exemple |
|---|---|---|---|
| **SISD** | 1 | 1 | machine séquentielle classique |
| **SIMD** | 1 | plusieurs | GPU, instructions vectorielles SSE/AVX, machines synchrones |
| **MISD** | plusieurs | 1 | modèle théorique, aucune machine réelle |
| **MIMD** | plusieurs | plusieurs | multiprocesseurs, clusters : le modèle le plus général |

> [!ex] MISD
> Tester si $z$ est premier : chaque processeur reçoit le même $z$ et le divise par un diviseur potentiel différent. Plusieurs flots d’instructions, un seul flot de données. Il n’existe pas de calculateur de ce type.

## Mémoire partagée ou distribuée

| | Mémoire partagée | Mémoire distribuée |
|---|---|---|
| Principe | tous les processeurs accèdent à la même mémoire physique | chaque processeur a sa mémoire privée |
| Communication | lire et écrire des variables communes | envoyer et recevoir des **messages** |
| Avantage | programmation intuitive, pas de copie | pas de conflit d’écriture, passe à l’échelle (milliers de nœuds) |
| Inconvénient | conflits d’accès (*race conditions*), nombre de processeurs limité | coût des communications sur le réseau |
| Outil | **OpenMP** (threads) | **MPI** (processus) |

```svg À gauche, mémoire partagée : tous les processeurs lisent et écrivent la même mémoire. À droite, mémoire distribuée : chacun a la sienne, les échanges passent par le réseau
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 195" width="700"><rect x="20" y="20" width="300" height="40" rx="4" class="acc"/><text x="170" y="45" text-anchor="middle">mémoire commune</text><rect x="30" y="110" width="60" height="36" rx="4" class="box"/><text x="60" y="133" text-anchor="middle" class="small">P0</text><path d="M60,110 L60,60" class="ln"/><rect x="105" y="110" width="60" height="36" rx="4" class="box"/><text x="135" y="133" text-anchor="middle" class="small">P1</text><path d="M135,110 L135,60" class="ln"/><rect x="180" y="110" width="60" height="36" rx="4" class="box"/><text x="210" y="133" text-anchor="middle" class="small">P2</text><path d="M210,110 L210,60" class="ln"/><rect x="255" y="110" width="60" height="36" rx="4" class="box"/><text x="285" y="133" text-anchor="middle" class="small">P3</text><path d="M285,110 L285,60" class="ln"/><text x="170" y="175" text-anchor="middle" class="small">partagée : OpenMP, threads</text><rect x="380" y="20" width="60" height="36" rx="4" class="ok"/><text x="410" y="43" text-anchor="middle" class="small">M0</text><rect x="380" y="90" width="60" height="36" rx="4" class="box"/><text x="410" y="113" text-anchor="middle" class="small">P0</text><path d="M410,56 L410,90" class="ln"/><path d="M410,126 L410,145" class="ln"/><rect x="455" y="20" width="60" height="36" rx="4" class="ok"/><text x="485" y="43" text-anchor="middle" class="small">M1</text><rect x="455" y="90" width="60" height="36" rx="4" class="box"/><text x="485" y="113" text-anchor="middle" class="small">P1</text><path d="M485,56 L485,90" class="ln"/><path d="M485,126 L485,145" class="ln"/><rect x="530" y="20" width="60" height="36" rx="4" class="ok"/><text x="560" y="43" text-anchor="middle" class="small">M2</text><rect x="530" y="90" width="60" height="36" rx="4" class="box"/><text x="560" y="113" text-anchor="middle" class="small">P2</text><path d="M560,56 L560,90" class="ln"/><path d="M560,126 L560,145" class="ln"/><rect x="605" y="20" width="60" height="36" rx="4" class="ok"/><text x="635" y="43" text-anchor="middle" class="small">M3</text><rect x="605" y="90" width="60" height="36" rx="4" class="box"/><text x="635" y="113" text-anchor="middle" class="small">P3</text><path d="M635,56 L635,90" class="ln"/><path d="M635,126 L635,145" class="ln"/><path d="M405,145 L640,145" class="ln-acc" style="stroke-width:3"/><text x="522" y="160" text-anchor="middle" class="small t-acc">réseau (messages)</text><text x="522" y="185" text-anchor="middle" class="small">distribuée : MPI, processus</text></svg>
```

> [!tip] Analogie
> OpenMP = des collègues dans le même bureau qui partagent un tableau blanc (risque : écrire au même endroit en même temps). MPI = des collègues dans des bureaux séparés qui ne communiquent que par courrier.

En mémoire partagée, on distingue :

- **UMA** (*Uniform Memory Access*), ou **SMP** (*Symmetric MultiProcessing*) : le temps d’accès à la mémoire est le même pour tous les processeurs (un processeur multicœur) ;
- **NUMA** (*Non Uniform Memory Access*) : l’accès à la mémoire « proche » est plus rapide que l’accès à la mémoire d’un autre processeur.

### Les grandes familles de machines

- **machines vectorielles multiprocesseurs** : peu de processeurs très puissants (1 à 16), mémoire partagée, coût important ;
- **machines synchrones** : énormément d’éléments de calcul (4096 à 65 536) peu puissants, un programme unique : c’est l’ancêtre du GPU ;
- **multiprocesseurs à mémoire distribuée** : beaucoup de processeurs ordinaires, communication par messages, chacun son programme ;
- **multiprocesseurs à mémoire partagée** (UMA ou NUMA).

Un **cluster** (ferme, grappe) est un ensemble de PC du commerce reliés par **deux réseaux** : un réseau classique et lent pour l’administration, un réseau rapide (InfiniBand…) à faible latence et haut débit réservé aux applications.

## Multicœurs, hyperthreading, GPU

**Multicœur** : plusieurs processeurs gravés sur la même puce, chacun vu par le système comme un processeur séparé. On augmente moins la fréquence (échauffement, consommation) et on va vers plus de parallélisme.

**Hyperthreading** : un cœur physique expose deux **processeurs logiques**. Chacun possède son propre état architectural (registres, compteur ordinal, PSW, interruptions) et son flot d’instructions, mais ils **partagent les unités d’exécution** (ALU, FPU), les caches et les bus. Le gain vient du remplissage des unités inoccupées, pas d’un doublement de la puissance.

**GPU** (processeur graphique). Un CPU consacre une grande partie de sa puce aux **caches** et à la **logique de contrôle** (prédiction de branchement, exécution dans le désordre) : il est fait pour exécuter vite **un** fil d’instructions aux accès mémoire irréguliers. Un GPU fait le choix inverse : un maximum d’**unités de calcul** (ALU), peu de contrôle, pour appliquer le même calcul à des milliers de données rangées régulièrement (des pixels, des matrices) et obtenir un **débit** énorme.

L’architecture **CUDA** (NVIDIA) est hiérarchique :

- la puce contient plusieurs **multiprocesseurs** ;
- chaque multiprocesseur contient plusieurs *cuda cores* qui partagent **une seule unité de contrôle** : ils exécutent la même instruction au même moment (c’est du SIMD) ;
- plusieurs **espaces mémoire** de vitesses différentes : la mémoire GDDR de la carte (grande mais lente), les registres de chaque cœur, une **mémoire partagée** sur la puce (petite, très rapide, commune aux cœurs d’un multiprocesseur), et des mémoires constante et de texture en lecture seule.

## Les niveaux de parallélisme

Du plus grossier au plus fin :

1. **machines** reliées en réseau → MPI ;
2. **processeurs** d’une même machine (SMP) ;
3. **threads** partageant la mémoire → OpenMP ;
4. **unités superscalaires** d’un cœur (plusieurs instructions en même temps) ;
5. **vecteurs SIMD** : une instruction traite 4, 8 ou 16 valeurs → SSE, AVX.

## Processus, threads et synchronisation

- Un **processus** est un programme exécuté par le système avec sa propre mémoire.
- Un **thread** (processus léger) s’exécute à l’intérieur d’un processus et partage sa mémoire.
- Un programme **concurrent** possède plusieurs fils de contrôle qui coopèrent par **variables partagées** ou par **échange de messages**.

Ils ont besoin de deux formes de synchronisation :

> [!def] Exclusion mutuelle
> Garantir que les instructions d’une **section critique** ne sont pas exécutées par deux processus en même temps.

> [!def] Synchronisation conditionnelle
> Retarder un processus jusqu’à ce qu’une condition soit vraie.

> [!ex] Producteur / consommateur
> Ils communiquent par un tampon partagé. L’exclusion mutuelle évite qu’ils y accèdent simultanément (un message à moitié écrit lu trop tôt) ; la synchronisation conditionnelle empêche le consommateur de lire avant que le message soit entièrement écrit.

Historiquement, la concurrence est apparue avec les **contrôleurs de périphériques** et les **interruptions** : une interruption peut survenir pendant qu’un programme modifie une variable, et une autre partie du programme peut alors modifier la même variable. C’est l’origine de la notion de section critique.

> [!exam] À retenir
> - Flynn : SISD, SIMD (GPU, AVX), MISD (théorique), MIMD (clusters).
> - Mémoire partagée → OpenMP, threads ; mémoire distribuée → MPI, processus.
> - UMA/SMP : accès uniforme ; NUMA : non uniforme.
> - Hyperthreading : 2 processeurs logiques partageant les unités d’exécution.
