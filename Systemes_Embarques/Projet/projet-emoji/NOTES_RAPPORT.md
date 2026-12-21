# Notes pour préparer le rapport et l'oral

## Interruptions

- Comment le programme sait-il qu'il faut relire les boutons ? Dans microbian, TIMER1 déclenche une interruption toutes les 5 ms. `timer1_handler` met à jour le temps et prévient la tâche Timer. Avec `timer_delay(10)`, la tâche des boutons dort environ deux périodes avant de relire A et B.
- Pourquoi garder cette lecture périodique ? Un contact mécanique peut changer plusieurs fois de niveau quand on appuie. On veut justement comparer plusieurs lectures espacées. Une interruption GPIOTE à chaque changement demanderait aussi de filtrer ces rebonds.
- Pour la radio, `connect(RADIO_IRQ)` associe l'interruption au pilote. `default_handler` lui envoie le message INTERRUPT. Quand un paquet arrive, le pilote vérifie le groupe et le CRC, qui permet de détecter des erreurs de transmission. La tâche de réception prévient ensuite l'interface.
- Le premier affichage attend 20 ms pour laisser le pilote initialiser la matrice. Sans cette attente, le coeur pouvait être effacé au démarrage.

## GPIO et limites

- A et B sont deux entrées, P0.14 et P0.23. Les résistances de rappel les maintiennent à 1 au repos. Un appui les ramène à 0.
- Le pilote allume les lignes de la matrice l'une après l'autre. Sur la ligne active, il met à 0 les colonnes des LED à allumer.
- Pour le logo P1.04, on force la sortie à 0 pendant 10 µs pour le décharger. On repasse en entrée et on chronomètre le retour à 1. La résistance de 10 MΩ est déjà sur la [carte V2](https://tech.microbit.org/hardware/schematic/). Le doigt augmente la capacité, donc la recharge prend plus de temps.
- Au démarrage, on fait la moyenne de 16 mesures pour réduire les variations. On ajoute 35 µs pour éviter qu'une petite variation compte comme un toucher. C'est une marge choisie dans le code, à vérifier avec un vrai doigt. On arrête chaque mesure au bout de 2 ms pour éviter de rester bloqué.
- **Limite du logo** — Si on le touche au démarrage, le programme risque de prendre ce temps de recharge élevé comme référence et de manquer les prochains contacts. Redémarrer en laissant le logo libre pendant la première seconde. La calibration elle-même dure environ 16 × 10 ms, soit 160 ms, plus le temps des mesures.
- **Limite du bip** — La sortie P0.00 reste environ 500 µs à 1 puis 500 µs à 0. Un cycle dure donc environ 1 ms, soit 1 000 cycles par seconde. On répète 100 fois. Pendant ces 100 ms environ, l'interface attend dans une boucle et ne traite aucun nouveau message. Les interruptions restent actives.

## Format des envois

Les deux cartes utilisent le groupe 42. On envoie toujours 6 octets de données. Le pilote radio ajoute ses propres informations, dont le groupe.

| Octet | Contenu | Exemple du coeur |
| --- | --- | --- |
| 0 | E pour emoji, D pour dessin | E |
| 1 | Ligne du haut | 01010 = 10 |
| 2 | Deuxième ligne | 11111 = 31 |
| 3 | Milieu | 11111 = 31 |
| 4 | Quatrième ligne | 01110 = 14 |
| 5 | Ligne du bas | 00100 = 4 |

- Chaque 1 représente une LED allumée. De gauche à droite, les cinq positions valent 16, 8, 4, 2 et 1. La première ligne du coeur vaut donc 8 + 2 = 10.
- Les deux programmes acceptent E et D. On ignore un paquet si la taille ou le type est incorrect, ou si une ligne dépasse 31, le maximum sur cinq bits.
- Le message REPLY confirme que l'interface a copié l'image avant que le tampon soit réutilisé. Il reste sur la même carte. L'émetteur ne sait pas si l'autre carte a reçu le paquet.

## Mémoire et emoji

- **Stocker** — Les quatre emojis sont constants. Cinq lignes d'un octet par emoji donnent 4 × 5 = 20 octets en flash.
- **Dessiner** — Pour modifier facilement une case, on garde un octet par LED en RAM, soit 5 × 5 = 25 octets. On regroupe les cases en cinq lignes avant l'envoi. Le curseur clignote sur une copie, donc il ne change pas le dessin envoyé.
- **Recevoir** — Cinq octets séparés suffisent pour garder l'image reçue sans écraser le dessin en cours.
- **Afficher** — Sur la V2, les LED sont reliées à deux ports GPIO. Microbian prépare donc deux valeurs de 32 bits par ligne, soit 5 × 2 × 4 = 40 octets pour une image d'écran. Seules les cinq lignes compactes partent à la radio avec le type. On utilise `4-y` car microbian compte depuis le bas.

## Boutons et anti-rebond

- On valide un changement après trois lectures consécutives du nouveau niveau, à l'appui comme au relâchement. Avec une lecture toutes les 10 ms, cela prend environ 20 à 30 ms selon le moment où le contact change.
- On mesure la durée entre les changements validés. Si on relâche avant 800 ms, l'appui est court. Dès 800 ms, il est long. Par exemple, dans le dessin, A pendant 600 ms fait monter le curseur et A pendant 900 ms inverse la case une seule fois.
- Si les deux boutons sont enfoncés ensemble avec au plus 100 ms d'écart, on reconnaît A+B. On attend ensuite que les deux soient relâchés, sinon on risquerait de changer d'emoji juste après l'envoi.

## Modélisation

```text
CHOIX  -- A ou B ----------------> CHOIX (précédent ou suivant)
CHOIX  -- A+B -------------------> CHOIX (envoi E)
CHOIX  -- image reçue + bip -----> RECU
RECU   -- nouvelle image + bip --> RECU
RECU   -- A, B ou A+B -----------> CHOIX (même indice)

DESSIN -- A bref ou B bref ------> DESSIN (monter ou aller à droite)
DESSIN -- A ou B long -----------> DESSIN (inverser une case)
DESSIN -- toutes les 250 ms -----> DESSIN (clignotement)
DESSIN -- logo ------------------> DESSIN (envoi D)
DESSIN -- image reçue + bip -----> RECU
RECU   -- nouvelle image + bip --> RECU
RECU   -- A, B ou A+B -----------> DESSIN (mêmes cases et curseur)
```

Dans RECU, le premier appui sert uniquement à revenir à l'écran précédent. Le logo et le clignotement sont ignorés. Avec les versions -test, la carte reçoit sa propre image sans utiliser la radio.
