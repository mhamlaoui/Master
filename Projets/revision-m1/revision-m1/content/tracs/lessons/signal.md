## Le son numérique

Un son est enregistré en **échantillonnant** la pression de l’air : on relève son amplitude des milliers de fois par seconde. Le **taux d’échantillonnage** (44 100 Hz pour un CD) est le nombre de relevés par seconde ; d’après le théorème de Shannon, il doit valoir plus du **double** de la plus haute fréquence du son.

Une épreuve de signal fournit souvent un fichier audio (`.wav`, `.mp3`) qui cache un message. Trois pistes à tester systématiquement :

- **écouter à l’envers** (un message est parfois enregistré ainsi) ;
- **changer la vitesse** (accéléré ou ralenti au point d’être incompréhensible normalement) ;
- regarder le **spectrogramme**.

## Le spectrogramme

> [!def] Spectrogramme
> Une image qui montre quelles **fréquences** sont présentes au fil du **temps** : le temps en abscisse, la fréquence en ordonnée, l’intensité en couleur. Du texte ou un dessin est souvent écrit dans les hautes fréquences — invisible à l’oreille, visible à l’œil.

```python
import matplotlib.pyplot as plt
from scipy.io import wavfile
from scipy.signal import spectrogram

taux, donnees = wavfile.read("son.wav")
if donnees.ndim > 1:
    donnees = donnees[:, 0]                 # garder un seul canal si stéréo
f, t, Sxx = spectrogram(donnees, taux)
plt.pcolormesh(t, f, 10 * (Sxx + 1e-10) ** 0.1)
plt.ylabel("Fréquence (Hz)"); plt.xlabel("Temps (s)")
plt.savefig("spectrogramme.png")
```

**Sonic Visualiser** (gratuit) affiche le spectrogramme sans écrire une ligne de code, avec un zoom pratique.

## Le morse

Le morse code chaque lettre par une suite de signaux courts (**point**) et longs (**trait**) : dans un son, des bips courts et longs ; dans une image, des traits ; dans des données, des symboles de deux durées.

```python
MORSE = {
    ".-": "a", "-...": "b", "-.-.": "c", "-..": "d", ".": "e", "..-.": "f",
    "--.": "g", "....": "h", "..": "i", ".---": "j", "-.-": "k", ".-..": "l",
    "--": "m", "-.": "n", "---": "o", ".--.": "p", "--.-": "q", ".-.": "r",
    "...": "s", "-": "t", "..-": "u", "...-": "v", ".--": "w", "-..-": "x",
    "-.--": "y", "--..": "z",
}

def decoder_morse(texte):
    # 1 espace sépare les lettres, 3 espaces séparent les mots
    return " ".join(
        "".join(MORSE.get(lettre, "?") for lettre in mot.split(" "))
        for mot in texte.strip().split("   ")
    )

print(decoder_morse(".... . .-.. .-.. ---"))     # hello
```

## DTMF et radio

- Les tonalités **DTMF** sont les sons d’un clavier téléphonique ; chaque touche est un couple de deux fréquences, qu’on identifie sur le spectrogramme ou avec un décodeur en ligne.
- Les épreuves de **radio** (plus rares) fournissent un signal enregistré par une radio logicielle (fichier `.iq` ou `.wav`) ; **GQRX** ou **SDR#** permettent de le visualiser et d’en extraire l’audio ou les données.

> [!exam] À retenir
> Le réflexe commun à toute épreuve de signal : **transformer ce qu’on entend en quelque chose qu’on peut voir** — spectrogramme, représentation binaire, graphique. L’œil repère des motifs (un mot écrit dans les fréquences, un rythme morse) que l’oreille seule ne détecte pas. Casque obligatoire le jour J.
