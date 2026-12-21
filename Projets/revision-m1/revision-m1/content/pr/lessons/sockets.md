## Le modèle client/serveur avec TCP

| Côté serveur | Côté client |
|---|---|
| `s = socket.socket(AF_INET, SOCK_STREAM)` | `s = socket.socket(AF_INET, SOCK_STREAM)` |
| `s.bind(("", port))` : un **tuple** | |
| `s.listen(5)` : file d’attente, indispensable avant `accept` | |
| `conn, tsap = s.accept()` : bloquant, renvoie une **nouvelle socket** | `s.connect((ip, port))` |
| `conn.recv(1024)` / `conn.sendall(...)` | `s.sendall(...)` / `s.recv(1024)` |
| `conn.close()` | `s.close()` |

**L’image** : une socket est une prise téléphonique pour programme. Le serveur branche un standard sur un numéro connu (`bind` sur un port), se met en attente d’appels (`listen`), décroche (`accept`) ; le client compose le numéro (`connect`). Ensuite chacun parle et écoute (`send` / `recv`).

```mermaid
%% Ordre des appels système d’un échange TCP client/serveur
sequenceDiagram
  participant S as Serveur
  participant C as Client
  Note over S: socket() puis bind(port) puis listen()
  Note over S: accept() bloque…
  Note over C: socket()
  C->>S: connect(ip, port) : poignée de main TCP
  Note over S: accept() rend une NOUVELLE socket
  C->>S: sendall(requête)
  S->>C: sendall(réponse)
  C->>S: close() : recv() du serveur renvoie b""
  Note over S: close() de la socket du client, retour à accept()
```

> [!def] Socket d’écoute et socket de dialogue
> La socket passée à `bind`/`listen` sert **uniquement à accepter** des connexions. `accept()` renvoie une **autre** socket, dédiée au dialogue avec ce client, et le TSAP `(ip, port)` du client. On ne fait jamais `recv`/`send` sur la socket d’écoute.

```python
#!/usr/bin/python3
# Serveur TCP « écho » : renvoie à chaque client ce qu'il envoie
import socket

serveur = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
serveur.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)  # relance immédiate possible
serveur.bind(("", 7777))        # "" = toutes les interfaces
serveur.listen(5)

while True:
    conn, tsap_client = serveur.accept()          # bloquant
    print("Connexion depuis", tsap_client)
    while True:
        donnees = conn.recv(1024)                 # au plus 1024 octets
        if not donnees:                           # b"" : le client a fermé
            break
        conn.sendall(donnees)
    conn.close()                                  # on ferme la socket du CLIENT
```

```python
# Client : se connecter, envoyer une ligne, lire la réponse
import socket

client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client.connect(("www.unilim.fr", 80))   # le nom est résolu par le DNS
client.sendall(b"GET / HTTP/1.0\r\n\r\n")
reponse = client.recv(4096)
client.close()
```

> [!warn] send ou sendall ?
> `send()` peut n’envoyer qu’**une partie** des données et renvoie le nombre d’octets réellement envoyés. `sendall()` boucle jusqu’à tout envoyer. De même, un `recv(1024)` ne renvoie pas forcément tout le message, ni une ligne entière : TCP est un flot.

## Lire ligne par ligne

Les protocoles texte (HTTP, SMTP, POP) terminent chaque ligne par `\r\n`. Comme `recv` ne respecte pas les lignes, on lit jusqu’à trouver la fin de ligne :

```python
def lecture_ligne(ma_socket):
    """Lit une ligne octet par octet, fin de ligne comprise (version du cours)."""
    ligne = b""
    while True:
        caractere = ma_socket.recv(1)
        if not caractere:          # connexion fermée
            break
        ligne += caractere
        if caractere == b"\n":     # sur Internet, la fin de ligne est b"\r\n"
            break
    return ligne
```

On peut aussi utiliser `f = ma_socket.makefile("rb")` puis `f.readline()`, qui met en tampon.

## UDP

```python
import socket

s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
s.bind(("", 6677))                         # côté serveur (facultatif côté client)
donnees, tsap = s.recvfrom(1024)           # un datagramme à la fois, avec l'émetteur
s.sendto(b"reponse", tsap)                 # pas de connect : on donne le TSAP
# Diffusion : s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
```

Pas de `listen`, pas d’`accept`, pas de connexion : chaque `recvfrom` renvoie **un datagramme** et le TSAP de son émetteur.

## Servir plusieurs clients

### fork

`pid = os.fork()` clone le processus. Le **père** reçoit le PID du fils, le **fils** reçoit **0**. Les deux partagent le code et les descripteurs ouverts avant le fork, donc **les sockets**.

```python
import os, socket, sys

while True:
    conn, tsap = serveur.accept()
    pid = os.fork()                 # avec les parenthèses !
    if pid == 0:                    # ----- fils
        serveur.close()             # le fils n'accepte pas d'autres clients
        traiter(conn)
        conn.close()
        sys.exit(0)                 # sinon le fils retourne dans la boucle d'accept !
    else:                           # ----- père
        conn.close()                # sa copie de la socket client ne lui sert à rien
```

Les fils terminés deviennent des **zombies** tant que le père n’appelle pas `os.wait()` (ou qu’on n’ignore pas le signal `SIGCHLD`).

### select

`select` surveille plusieurs sockets sans se bloquer sur une seule :

```python
import select

surveillees = [serveur]
while True:
    pretes, _, _ = select.select(surveillees, [], [])   # bloque jusqu'à un événement
    for s in pretes:
        if s is serveur:                    # nouvelle connexion
            conn, tsap = serveur.accept()
            surveillees.append(conn)
        else:
            donnees = s.recv(1024)
            if not donnees:                 # déconnexion
                surveillees.remove(s)
                s.close()
            else:
                s.sendall(donnees)
```

### Threads et sémaphores

```python
import threading

verrou = threading.Lock()          # ou threading.Semaphore(n)

def gerer(conn):
    with verrou:                   # acquire() ... release()
        compteur_global.append(1)  # accès partagé protégé
    conn.close()

threading.Thread(target=gerer, args=(conn,)).start()
```

Les threads partagent la mémoire du processus, d’où la nécessité de verrous ou de sémaphores (`acquire`/`release`) pour protéger les accès concurrents.

## Les erreurs classiques (à chercher dans un code d’examen)

1. `bind(adresse, port)` au lieu de `bind((adresse, port))` : un seul argument, un tuple.
2. Oubli de `listen()` avant `accept()`.
3. `os.fork` **sans parenthèses** : on affecte la fonction au lieu de l’appeler ; `not pid` est alors toujours faux.
4. `recv`/`send` sur la **socket d’écoute** au lieu de la socket renvoyée par `accept`.
5. Boucles `while 1` sans test `if not donnees: break` : les `close()` et `exit()` ne sont jamais atteints.
6. `close()` de la socket d’écoute par le père dans la boucle ; oubli de `sys.exit()` dans le fils.
7. Envoi de `str` au lieu de `bytes` ; `send` au lieu de `sendall`.
8. `SOCK_STREAM` avec `IPPROTO_UDP`, ou `sendto`/`recvfrom` pensés pour UDP utilisés sur TCP.
9. Supposer qu’un `recv(1024)` renvoie tout le message ou une ligne entière.

> [!exam] À retenir
> - Serveur TCP : socket → bind(tuple) → listen → accept (nouvelle socket) → recv/sendall → close.
> - `recv` renvoie `b""` quand l’autre côté a fermé.
> - fork : 0 dans le fils ; le fils ferme la socket d’écoute et termine par `sys.exit()`, le père ferme la socket client.
> - UDP : `recvfrom` / `sendto`, ni listen ni accept.
