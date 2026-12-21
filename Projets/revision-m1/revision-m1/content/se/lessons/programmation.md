## Avant de démarrer le programme

- **Construction** : compilation, édition de liens, **localisation** en mémoire (adresses absolues adaptées à la carte).
- **Chargement** : copie du programme en mémoire, interruptions bloquées, initialisation des zones de données, préparation de la pile et des pointeurs de pile.

## La super loop

Une **boucle infinie** appelle des fonctions de travail, chacune jouant le rôle d’un « processus », en **tourniquet** (*round robin*) :

```c
int main(void) {
    init_materiel();
    for (;;) {          // boucle infinie, jamais de retour
        TravailA();
        TravailB();
        TravailA();     // A est appelée deux fois : elle obtient le CPU plus souvent
        TravailC();
    }
}
```

Chaque fonction lit ses entrées **quand elle a la main** : c’est du **polling**.

> [!warn] Le piège de la boucle de polling
> Si `TravailB` contient `while (entree == 0);` pour attendre un changement d’état :
> - `TravailA` et `TravailC` ne s’exécutent plus tant que l’entrée ne change pas ;
> - si ce changement dépend de A ou C, c’est un **interblocage** ;
> - dans tous les cas c’est de l’**attente active** (*busy waiting*) : le CPU ne peut pas se mettre en veille, l’énergie est gaspillée.

Une fonction de travail doit donc **ne jamais bloquer** : elle teste, agit si besoin, et rend la main.

### Combien de fois lire un capteur ?

Exemple du **capteur PIR** (infrarouge passif) : quand une personne passe, la quantité d’infrarouge change brièvement et la tension de sortie forme un **pic** de durée $d$. Pour ne pas le rater, l’intervalle entre deux lectures doit être inférieur à $d/2$ :

$$
d_m < \frac{d}{2} \quad\Longleftrightarrow\quad f = \frac{1}{d_m} > \frac{2}{d}
$$

C’est l’esprit de **Nyquist-Shannon** : échantillonner à plus de **deux fois** la fréquence la plus élevée du signal. La lecture (par l’ADC) doit être placée dans une fonction dont on **garantit la fréquence d’appel**.

### Structure lecture → analyse → action

```c
for (;;) {
    lire_entrees();          // capteurs, boutons
    detecter_evenements();   // seuil dépassé, bouton pressé...
    traiter_evenements();    // actions, changements d'état
}
```

## Les automates à états finis

> [!def] Automate à états finis (FSM)
> - des **états** : ils mémorisent les événements déjà reçus quand une action dépend d’une **combinaison** d’événements ;
> - des **transitions** : sur un événement ou sur l’écoulement d’un délai (on compare un instant mémorisé à l’instant courant) ;
> - des **actions** : réalisées lors d’une transition, sur les sorties.

L’automate **représente le comportement** du système (un panneau de contrôle avec voyants, boutons poussoirs et sélecteurs rotatifs) et exprime les interactions entre capteurs et décisions de l’opérateur, là où les fonctions de travail ne font que lire et écrire.

```c
typedef enum { ETEINT, ACTIF, ERREUR } etat_t;
etat_t etat = ETEINT;

void automate(evenement_t ev) {
    switch (etat) {
    case ETEINT:
        if (ev == EV_BOUTON) { allumer(); etat = ACTIF; }
        break;
    case ACTIF:
        if (ev == EV_DEFAUT) { voyant_rouge(); etat = ERREUR; }
        else if (ev == EV_ARRET) { eteindre(); etat = ETEINT; }
        break;
    case ERREUR:
        if (ev == EV_ACQUITTEMENT) { etat = ACTIF; }
        break;
    }
}
```

```automaton
%% L’automate codé ci-dessus : chaque case du switch est un état, chaque if une transition
state ETEINT @ 0,0 initial
state ACTIF @ 2,0
state ERREUR @ 4,0 reject
ETEINT -> ACTIF : bouton / allumer
ACTIF -> ETEINT : arrêt / éteindre
ACTIF -> ERREUR : défaut / voyant rouge
ERREUR -> ACTIF : acquittement
```

- un **bouton poussoir** ne garde son état que pendant la pression : il faut le surveiller (polling ou interruption) ;
- un **sélecteur rotatif** garde son état : chaque position est une partie de l’état de l’automate.

## Les co-routines

Une **co-routine** est une fonction qui peut se **suspendre** (`yield`) en conservant son état, puis **reprendre** (`resume`) là où elle s’était arrêtée ; on peut échanger des valeurs au `yield` et au `resume`. Plusieurs instances peuvent tourner (une par ressource). C’est du **multitâche coopératif** : rien n’interrompt une co-routine qui ne rend pas la main.

> [!ex] Lua sur NodeMCU (ESP8266)
> `tmr.delay()` est une attente active : l’OS ne reçoit pas de temps et le système finit par redémarrer (watchdog). La bonne version utilise une co-routine qui fait `yield` et une alarme `tmr.alarm` qui la relance : l’OS récupère la main entre deux étapes.

## Les interruptions

Elles évitent le polling : un changement sur une entrée **déroute** le processeur.

1. le programme tourne ;
2. l’interruption survient ;
3. le processeur **sauvegarde** les registres de la fonction courante (sur la pile) et exécute l’**ISR** ;
4. à la fin de l’ISR, il **restaure** les registres et reprend le programme là où il était.

- chaque source est associée à un **numéro d’interruption** ;
- le **vecteur d’interruptions** (table à un emplacement fixe de la mémoire) associe à chaque numéro l’adresse de sa fonction, l’**ISR** (*Interrupt Service Routine*) ;
- pendant l’ISR, on peut **bloquer** ou autoriser les nouvelles interruptions.

| Interruptions **imbriquées** (*nested*) autorisées | Non autorisées |
|---|---|
| une interruption plus prioritaire interrompt une ISR | les autres attendent la fin de l’ISR en cours |
| l’ISR prioritaire doit connaître l’état précis du système | **latence** pour les interruptions prioritaires |
| parfois pas assez de niveaux de priorité | plus simple |

Souvent, **plusieurs entrées partagent une interruption** : l’ISR commence par chercher quelle entrée a changé, et l’**ordre de recherche** définit une priorité. On peut aussi regrouper les capteurs en un mot de bits (`001100`) lu soit par polling, soit sur interruption.

### Interruption + automate : la bonne combinaison

> [!tip] Règle d’or
> L’ISR doit être **la plus courte possible** : positionner un **drapeau** (variable `volatile`) ou envoyer un événement, puis rendre la main. Le traitement se fait dans la boucle principale ou l’automate, qui gère aussi les priorités. On garde ainsi une **faible latence** pour les autres interruptions.

```c
volatile bool bouton_appuye = false;     // volatile : modifiée hors du flot normal

void isr_bouton(void) {                  // très court
    bouton_appuye = true;
}

for (;;) {
    if (bouton_appuye) {
        bouton_appuye = false;
        automate(EV_BOUTON);
    }
    autres_travaux();
}
```

### Niveau ou front ?

- **level triggered** : l’interruption se déclenche **tant que** la broche reste au niveau actif. Le matériel ou l’ISR doit faire changer le niveau, sinon l’interruption se redéclenche indéfiniment.
- **edge triggered** : elle ne se déclenche qu’au **front** (montant ou descendant). Si les interruptions étaient masquées à cet instant précis, l’événement est **perdu**, sauf si le contrôleur le mémorise.

> [!exam] À retenir
> - Superloop : simple, mais une attente active bloque tout et gaspille l’énergie.
> - Échantillonner à plus de 2 fois la fréquence du phénomène (pic de durée $d$ → $f > 2/d$).
> - FSM = états + transitions + actions.
> - ISR courte (drapeau `volatile`), traitement hors ISR.
> - Niveau : se redéclenche tant que le niveau dure ; front : peut être perdu.
