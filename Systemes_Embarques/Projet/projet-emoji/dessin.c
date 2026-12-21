#include "commun.h"

enum { DESSIN, RECU };
static byte dessin[5][5];
static int x = 0, y = 4;  // en bas à gauche

static void convertir(byte lignes[5])
{
    for (int i = 0; i < 5; i++) {
        lignes[i] = 0;
        for (int j = 0; j < 5; j++)
            if (dessin[i][j])
                lignes[i] |= 16 >> j;
    }
}

static void afficher_dessin(int visible)
{
    byte lignes[5];
    convertir(lignes);
    // Le curseur modifie uniquement la copie affichée.
    if (visible)
        lignes[y] |= 16 >> x;
    else
        lignes[y] &= ~(16 >> x);
    afficher_image(lignes);
}

static void editeur(int arg)
{
    int etat = DESSIN;
    int visible = 1;
    // Le pilote efface la matrice au démarrage.
    timer_delay(20);
    byte recu[5], lignes[5];
    afficher_dessin(visible);

    while (1) {
        int ev = attendre_evenement(recu);
        if (ev == EV_IMAGE) {
            etat = RECU;
            afficher_image(recu);
            beep();
            continue;
        }
        if (etat == RECU) {
            if (ev == EV_CLIGNOTE || ev == EV_TOUCH)
                continue;
            etat = DESSIN;
            visible = 1;
        } else {
            switch (ev) {
            case EV_A:
                y = (y + 4) % 5;
                visible = 1;
                break;
            case EV_B:
                x = (x + 1) % 5;
                visible = 1;
                break;
            case EV_A_LONG:
            case EV_B_LONG:
                dessin[y][x] = !dessin[y][x];
                visible = dessin[y][x];
                break;
            case EV_TOUCH:
                convertir(lignes);
                envoyer_image('D', lignes);
                break;
            case EV_CLIGNOTE:
                visible = !visible;
                break;
            }
        }
        afficher_dessin(visible);
    }
}

void init(void)
{
    timer_init();
    display_init();
    int principal = start("Dessin", editeur, 0, STACK);
    demarrer(principal, 1);
}

