#include "commun.h"
#include "hardware.h"
#include <string.h>

enum { LOGO = DEVPIN(1, 4), HP = DEVPIN(0, 0), GROUPE = 42, APPUI_LONG_MS = 800 };

void afficher_image(const byte lignes[5])
{
    image ecran;
    image_clear(ecran);
    // Notre ligne 0 est en haut, celle de microbian est en bas.
    for (int y = 0; y < 5; y++)
        for (int x = 0; x < 5; x++)
            if (lignes[y] & (16 >> x))
                image_set(x, 4-y, ecran);
    display_show(ecran);
}

static void attendre_us(unsigned duree)
{
    unsigned debut = timer_micros();
    while (timer_micros() - debut < duree) { }
}

void beep(void)
{
    for (int i = 0; i < 100; i++) {
        gpio_out(HP, 1);
        attendre_us(500);
        gpio_out(HP, 0);
        attendre_us(500);
    }
}

// Le doigt augmente le temps de recharge du logo.
static unsigned recharge(void)
{
    gpio_dir(LOGO, 1);
    attendre_us(10);
    gpio_dir(LOGO, 0);
    unsigned debut = timer_micros();
    while (!gpio_in(LOGO) && timer_micros() - debut < 2000) { }
    return timer_micros() - debut;
}

static void stable(int valeur, int *etat, int *compteur)
{
    if (valeur == *etat)
        *compteur = 0;
    else if (++(*compteur) == 3) {
        *etat = valeur;
        *compteur = 0;
    }
}

static int appui(int a, int b, unsigned maintenant)
{
    static int premier, traite;
    static unsigned debut;

    if (!premier && (a || b)) {
        premier = a ? EV_A : EV_B;
        debut = maintenant;
    }
    unsigned duree = maintenant - debut;
    if (!a && !b) {
        int evenement = premier;
        if (traite)
            evenement = 0;
        // Le relâchement peut tomber pile sur le seuil.
        else if (premier && duree >= APPUI_LONG_MS)
            evenement = premier == EV_A ? EV_A_LONG : EV_B_LONG;
        premier = 0;
        traite = 0;
        return evenement;
    }
    if (traite)
        return 0;
    if (a && b && duree <= 100) {
        traite = 1;
        return EV_AB;
    }
    if ((premier == EV_A && !a) || (premier == EV_B && !b))
        traite = 1;
    if (!traite && duree >= APPUI_LONG_MS) {
        traite = 1;
        return premier == EV_A ? EV_A_LONG : EV_B_LONG;
    }
    return 0;
}

static int mode_dessin;

static void boutons(int principal)
{
    int a = 0, b = 0, touche = 0;
    int ca = 0, cb = 0, ct = 0;
    unsigned seuil = 0;
    gpio_connect(BUTTON_A);
    gpio_connect(BUTTON_B);
    if (mode_dessin) {
        gpio_connect(LOGO);
        gpio_out(LOGO, 0);
        for (int i = 0; i < 16; i++) {
            seuil += recharge();
            timer_delay(10);
        }
        seuil = seuil / 16 + 35;
    }
    unsigned dernier = timer_now();
    while (1) {
        timer_delay(10);
        stable(!gpio_in(BUTTON_A), &a, &ca);
        stable(!gpio_in(BUTTON_B), &b, &cb);
        int ev = appui(a, b, timer_now());
        if (ev)
            send_msg(principal, ev);
        if (mode_dessin) {
            int avant = touche;
            stable(recharge() > seuil, &touche, &ct);
            if (touche && !avant)
                send_msg(principal, EV_TOUCH);
            if (timer_now() - dernier >= 250) {
                dernier = timer_now();
                send_msg(principal, EV_CLIGNOTE);
            }
        }
    }
}

#ifdef TEST_LOOPBACK
static byte copie[6];
static int en_attente;
#endif

void envoyer_image(char type, const byte lignes[5])
{
    byte paquet[6];
    paquet[0] = type;
    memcpy(paquet + 1, lignes, 5);
#ifdef TEST_LOOPBACK
    memcpy(copie, paquet, 6);
    en_attente = 1;
#else
    radio_send(paquet, 6);
#endif
}

static int valide(const byte *paquet, int n)
{
    if (n != 6 || (paquet[0] != 'E' && paquet[0] != 'D'))
        return 0;
    for (int i = 1; i <= 5; i++)
        if (paquet[i] > 31)
            return 0;
    return 1;
}

#ifndef TEST_LOOPBACK
static void reception(int principal)
{
    byte paquet[RADIO_PACKET];
    while (1) {
        int n = radio_receive(paquet);
        if (valide(paquet, n)) {
            message m;
            m.type = EV_IMAGE;
            m.ptr1 = paquet + 1;
            // Attendre la copie avant de réutiliser le paquet.
            sendrec(principal, &m);
        }
    }
}
#endif

int attendre_evenement(byte lignes[5])
{
#ifdef TEST_LOOPBACK
    if (en_attente) {
        en_attente = 0;
        if (valide(copie, 6)) {
            memcpy(lignes, copie + 1, 5);
            return EV_IMAGE;
        }
    }
#endif
    message m;
    receive(ANY, &m);
    if (m.type == EV_IMAGE) {
        memcpy(lignes, m.ptr1, 5);
        send_msg(m.sender, REPLY);
    }
    return m.type;
}

void demarrer(int principal, int avec_logo)
{
    mode_dessin = avec_logo;
    gpio_dir(HP, 1);
    start("Boutons", boutons, principal, STACK);
#ifndef TEST_LOOPBACK
    radio_init();
    radio_group(GROUPE);
    start("Reception", reception, principal, STACK);
#endif
}
