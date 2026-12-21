#pragma once
#include "microbian.h"

enum { EV_A = 40, EV_B, EV_A_LONG, EV_B_LONG, EV_AB, EV_TOUCH,
       EV_IMAGE, EV_CLIGNOTE };

void demarrer(int principal, int avec_logo);
void afficher_image(const byte lignes[5]);
void envoyer_image(char type, const byte lignes[5]);
int attendre_evenement(byte lignes[5]);
void beep(void);

