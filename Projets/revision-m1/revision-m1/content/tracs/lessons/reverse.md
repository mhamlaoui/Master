## Le principe

La **rétro-ingénierie** consiste à comprendre ce que fait un programme compilé sans avoir son code source. En CTF, c’est souvent un petit programme qui demande un mot de passe ou un code et répond « bravo » (ou donne le flag) si la bonne valeur est entrée. Le but est de retrouver cette valeur, ou la logique qui la vérifie.

## Premier réflexe : ne pas ouvrir l’assembleur tout de suite

```bash
file programme                       # 32 ou 64 bits ? Linux (ELF) ou Windows (PE) ?
strings programme | grep -i flag     # le flag est-il écrit en clair, bêtement ?
./programme                          # que fait-il si on le lance normalement ?
```

Une proportion surprenante d’épreuves faciles tombe avec `strings` seul : le flag ou un indice fort est laissé en texte brut dans le binaire.

> [!warn] Exécuter un binaire inconnu
> Lance un binaire d’épreuve dans ta **machine virtuelle**, jamais sur ta machine principale, et seulement s’il vient de l’épreuve. `strace ./programme` et `ltrace ./programme` montrent les appels système et de bibliothèque (ouverture de fichiers, comparaisons de chaînes) sans lire l’assembleur.

## Ghidra : lire le programme comme du code

**Ghidra** (gratuit, développé par la NSA) désassemble un binaire et le **décompile** : il reconstruit un pseudo-code proche du C, bien plus lisible que l’assembleur.

1. Nouveau projet → importer le binaire → lancer l’analyse automatique (options par défaut).
2. Dans **Symbol Tree**, chercher `main`, ou une fonction au nom parlant (`check`, `verify`, `password`).
3. Lire le pseudo-code décompilé dans le panneau de droite.

> [!ex] Un décompilé typique
> ```c
> int verifier(char *entree) {
>     if (strcmp(entree, "S3cr3t_P@ss") == 0) {
>         return 1;   // bonne réponse
>     }
>     return 0;
> }
> ```
> Le mot de passe `S3cr3t_P@ss` est visible dans la comparaison : il suffit de le lire. Rien à « casser ».

Quand le programme **transforme** l’entrée avant de la comparer (il la XOR avec une clé, inverse l’ordre, ajoute une valeur), on lit la transformation dans le décompilé et on la **refait à l’envers** en Python pour calculer l’entrée attendue.

## gdb : quand le programme s’exécute

**gdb** (le débogueur GNU) exécute un programme pas à pas, pose des points d’arrêt et inspecte la mémoire en direct. L’extension **pwndbg** ou **GEF** rend son affichage lisible pour le CTF.

```text
gdb ./programme
(gdb) break *main        # point d'arrêt au début de main
(gdb) run                # lancer
(gdb) next               # ligne suivante
(gdb) print variable     # afficher une variable
(gdb) x/20xb $rsp        # examiner 20 octets de la pile en hexadécimal
```

C’est utile quand le flag est **construit en mémoire** à l’exécution (jamais présent en entier dans le fichier) : on place un point d’arrêt juste après sa construction et on lit la mémoire.

## Vocabulaire minimal d’assembleur x86-64

Pas besoin de maîtriser l’assembleur ; connaître ces mots suffit à lire ce que Ghidra ou gdb affichent.

| Terme | Signification |
|---|---|
| **registre** | petite case mémoire ultra-rapide du processeur (`rax`, `rdi`, `rsi`…) |
| `mov a, b` | copie `b` dans `a` |
| `cmp a, b` | compare `a` et `b` (prépare un saut) |
| `je` / `jne` | saute si égal / si différent (après un `cmp`) |
| `call` / `ret` | appelle une fonction / en revient |
| **pile** (*stack*) | zone mémoire des variables locales et des adresses de retour |

Lire un `cmp` suivi d’un `je` vers « bravo » te dit **exactement** quelle valeur est attendue : c’est l’opérande du `cmp`.

## pwntools : dialoguer avec un service

Beaucoup d’épreuves donnent une adresse réseau (`nc cible.exemple 1337`) pour parler à un programme à distance. **pwntools** automatise l’échange, indispensable dès qu’il faut répondre vite ou en boucle.

```python
from pwn import *

conn = remote("cible.exemple", 1337)
conn.recvuntil(b"mot de passe : ")
conn.sendline(b"ma_reponse")
print(conn.recvall().decode())
```

> [!exam] À retenir
> Au niveau débutant, concentre-toi sur la **lecture du décompilé** (Ghidra) pour trouver la logique de vérification, et sur **refaire à l’envers** une transformation simple en Python. L’exploitation mémoire avancée (dépassement de tampon, ROP) demande une pratique longue et dédiée : garde-la pour plus tard, et repère juste si une épreuve en relève pour la confier à un spécialiste de l’équipe.
