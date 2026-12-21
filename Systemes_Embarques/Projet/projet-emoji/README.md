# Emojis et dessins sur micro:bit V2

Les deux programmes utilisent le C et microbian. Une carte exécute un seul programme à la fois. Les versions radio acceptent les images des deux programmes.

## Compiler sous Ubuntu ou WSL

Depuis le dossier qui contient ce README, conserver le dépôt de Mike Spivey dans le dossier voisin `../baremetal-v2` (révision utilisée `cf155d3`). Si le dépôt manque, lancer `git clone https://github.com/Spivoxity/baremetal-v2.git ../baremetal-v2`.

```sh
sudo apt install make gcc-arm-none-eabi libnewlib-arm-none-eabi
make emoji.hex
make dessin.hex
make emoji-test.hex dessin-test.hex
```

Sous Windows, ouvrir PowerShell dans ce dossier et utiliser par exemple `wsl -d Ubuntu -- make emoji.hex`. Pour recompiler après une modification de microbian, lancer `make -C ../baremetal-v2/microbian clean` puis `make clean` et relancer la compilation.

## Installer un programme

Brancher la carte par USB et copier un seul fichier .hex sur le lecteur MICROBIT. Attendre la fin du clignotement de la LED USB et le redémarrage. Vérifier l'absence de FAIL.TXT sur le lecteur. Chaque copie remplace le programme précédent. Pour le dessin, laisser le logo libre pendant la première seconde.

| Fichier | Utilisation |
| --- | --- |
| emoji-test.hex | Choisir un emoji et simuler sa réception sur la même carte |
| dessin-test.hex | Dessiner et simuler la réception du dessin |
| emoji.hex | Choisir un emoji et l'envoyer par radio |
| dessin.hex | Dessiner et envoyer par radio |

## Essais avec une carte

- **Emoji** — Le coeur apparaît. A parcourt les quatre images vers la gauche, B vers la droite. Essayer A depuis le coeur pour atteindre l'étoile. Appuyer sur A et B ensemble pour entendre le bip. Le premier appui suivant ferme la réception et garde le même choix. Le deuxième change d'image.
- **Dessin** — Le curseur clignote en bas à gauche. Un appui bref sur A monte, B va à droite. Chaque bord ramène au bord opposé. Maintenir A ou B au moins 0,8 s pour inverser le pixel. Déplacer le curseur pour voir le pixel mémorisé. Revenir dessus et répéter pour l'effacer.
- Toucher le logo pour voir le dessin fixe sans curseur et entendre le bip. A ou B rétablit le dessin avec son curseur au même endroit. En cas de déclenchement inattendu, redémarrer sans toucher le logo.
- Relâcher avant 0,8 s pour un appui bref. À partir de 0,8 s, un seul appui long est compté, même si on garde le bouton enfoncé. Pour A+B, appuyer avec un écart maximal de 0,1 s et maintenir les deux ensemble le temps de l'anti-rebond.

## Vérifier le logo avec dessin-test.hex

1. Redémarrer sans toucher le logo. Attendre une seconde, puis observer le curseur pendant 10 secondes. Il doit continuer à clignoter sans bip.
2. Dessiner un point et déplacer le curseur. Toucher le logo puis le relâcher. Vérifier qu'un seul bip se produit et que seul le point reste affiché. Appuyer sur A pour retrouver le curseur.
3. Répéter dix fois avec des contacts brefs et prolongés. Compter les contacts manqués et les envois involontaires.
4. Essayer de redémarrer avec le doigt sur le logo. Le seuil peut devenir trop élevé. Refaire le premier essai après un redémarrage avec le logo libre pour vérifier le retour à la normale.

## Essais avec deux cartes

Installer les fichiers sans suffixe -test. Garder le même GROUPE dans commun.c sur les deux cartes (42 ici). En cas de conflit avec un autre binôme, changer cette valeur et recompiler les deux programmes.

1. Essayer deux sélecteurs et envoyer dans les deux sens. Vérifier que le destinataire entend le bip et retrouve son propre choix après A ou B.
2. Essayer deux éditeurs avec des dessins différents. Vérifier la position des coins, la conservation du dessin local et le remplacement d'une image reçue par la suivante.
3. Essayer une carte de chaque type. La radio ne renvoie pas d'accusé de réception. Un envoi local ne prouve donc pas la réception à distance.

Les versions -test utilisent TEST_LOOPBACK. Elles valident les six octets localement et ne démarrent pas la radio.
