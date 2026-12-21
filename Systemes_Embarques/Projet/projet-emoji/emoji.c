#include "commun.h"

enum { CHOIX, RECU };
static const byte emojis[][5] = {
    {10, 31, 31, 14, 4},  // coeur
    {0, 10, 0, 17, 14},   // sourire
    {0, 10, 0, 14, 17},   // triste
    {4, 31, 14, 10, 17}   // etoile
};

static void selection(int arg)
{
    int etat = CHOIX;
    int indice = 0;
    int nombre = sizeof emojis / sizeof emojis[0];
    // Le pilote efface la matrice au démarrage.
    timer_delay(20);
    byte recu[5];
    afficher_image(emojis[indice]);

    while (1) {
        int ev = attendre_evenement(recu);
        if (ev == EV_IMAGE) {
            etat = RECU;
            afficher_image(recu);
            beep();
        } else if (etat == RECU) {
            // Le premier appui sert seulement à revenir au choix.
            etat = CHOIX;
            afficher_image(emojis[indice]);
        } else if (ev == EV_AB) {
            envoyer_image('E', emojis[indice]);
        } else {
            if (ev == EV_A || ev == EV_A_LONG)
                indice = (indice + nombre - 1) % nombre;
            if (ev == EV_B || ev == EV_B_LONG)
                indice = (indice + 1) % nombre;
            afficher_image(emojis[indice]);
        }
    }
}

void init(void)
{
    timer_init();
    display_init();
    int principal = start("Emoji", selection, 0, STACK);
    demarrer(principal, 0);
}


