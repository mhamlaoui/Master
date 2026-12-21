## HTTP

> [!def] HTTP
> Protocole **texte** (lignes ASCII terminées par `\r\n`), de type **requête/réponse**, **sans état**, au-dessus de TCP, port **80** (443 avec TLS pour HTTPS). C’est le **client qui parle en premier**.

```mermaid
%% Une requête HTTP/1.0 : ouverture TCP, requête, réponse, fermeture par le serveur
sequenceDiagram
  participant C as Navigateur
  participant S as Serveur web :80
  C->>S: ouverture TCP (SYN, SYN+ACK, ACK)
  C->>S: GET /index.html HTTP/1.0 + en-têtes + ligne vide
  S->>C: HTTP/1.0 200 OK + en-têtes + ligne vide + page
  S->>C: fermeture TCP (fin de la réponse)
```

### La requête

```text
GET /index.html HTTP/1.1
Host: www.unilim.fr
User-Agent: mon-client/1.0
Cookie: session=abc123

```

- ligne de requête : **méthode**, chemin, version ;
- lignes d’en-tête : `Host:` (**obligatoire** en HTTP/1.1, plusieurs sites partagent une adresse), `User-Agent`, `Cookie`, `Accept`… ;
- une **ligne vide** termine les en-têtes ;
- un corps éventuel (POST).

Méthodes principales : **GET** (obtenir une ressource, paramètres dans l’URL `?champ=valeur&…`, visibles dans l’historique et les journaux), **POST** (envoyer des données dans le corps), HEAD (en-têtes seulement), PUT, DELETE.

### La réponse

```text
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Content-Length: 1234
Set-Cookie: session=abc123

<html>...
```

| Code | Sens |
|---|---|
| 1xx | information |
| 2xx | succès (200 OK) |
| 3xx | redirection (301 déplacé définitivement, 302, 304 non modifié) |
| 4xx | erreur du client (400, 401, 403 interdit, 404 introuvable) |
| 5xx | erreur du serveur (500, 503) |

### Versions et sessions

- **HTTP/1.0** : une connexion TCP par requête ; le serveur ferme à la fin de la réponse.
- **HTTP/1.1** : connexions **persistantes** (`Connection: keep-alive` par défaut), plusieurs requêtes sur la même connexion.
- HTTP est **sans état** : on recrée une session avec les **cookies** (`Set-Cookie` envoyé par le serveur, renvoyé par le client dans `Cookie`), des champs cachés de formulaire ou des URL particulières.
- **MIME** (`Content-Type: text/html; charset=utf-8`) décrit le type de contenu ; il vient du courrier électronique (RFC 1521).

```python
# Récupérer une page à la main
import socket

s = socket.create_connection(("www.unilim.fr", 80))
s.sendall(b"GET / HTTP/1.0\r\nHost: www.unilim.fr\r\n\r\n")   # ligne vide finale !
page = b""
while True:
    morceau = s.recv(4096)
    if not morceau:            # HTTP/1.0 : le serveur ferme à la fin
        break
    page += morceau
s.close()
entete, _, corps = page.partition(b"\r\n\r\n")
```

## SMTP et POP

- **SMTP** (port **25**) : envoi de courrier entre serveurs (MTA). Dialogue : bannière `220`, `HELO`/`EHLO`, `MAIL FROM:`, `RCPT TO:`, `DATA`, le message terminé par une ligne contenant un `.` seul, `QUIT`. Les réponses commencent par un code à 3 chiffres (2xx succès, 3xx suite attendue, 4xx/5xx erreurs).
- **POP3** (port **110**) : relever son courrier (`USER`, `PASS`, `LIST`, `RETR`, `QUIT`) ; **IMAP** (143) le garde sur le serveur.

## Le banner grabbing

SMTP (25), POP3 (110) et SSH (22) **parlent en premier** : dès la connexion, ils envoient une **bannière** (`220 smtp.unilim.fr ESMTP Exim 4.94.2`) qui révèle souvent le logiciel et sa version. Il suffit de se connecter et de faire un `recv` : c’est le **banner grabbing**, première étape d’un audit (recherche de versions obsolètes à mettre à jour). HTTP, au contraire, attend la requête du client (on lit alors l’en-tête `Server:` de la réponse).

## Autres protocoles et outils

- **UPnP / SSDP** : « HTTP sur UDP » en multicast (`239.255.255.250:1900`) pour découvrir les équipements d’un réseau local.
- **NTP** (123/UDP) : synchronisation des horloges.
- **DNS** (53), **DHCP** (67/68) : voir le chapitre routage.

Outils d’audit et de diagnostic :

| Outil | Usage |
|---|---|
| `tcpdump`, Wireshark | capture et décodage des trames |
| `ss -tlnp` / `netstat` | sockets en écoute et processus associés |
| `nmap` | découverte d’hôtes et de ports (`-sS` scan SYN, `-sV` versions, `-f` fragments) |
| `socat`, `nc`, `curl` | tester un protocole à la main (`socat - tcp:www.unilim.fr:80`) |
| `dig` | interroger le DNS |
| `ping`, `traceroute` | joignabilité, chemin |

> [!exam] À retenir
> - HTTP : client en premier, `Host:` obligatoire en 1.1, ligne vide après les en-têtes, sans état → cookies.
> - 1.0 = une connexion par requête ; 1.1 = persistante.
> - SMTP, POP, SSH parlent en premier → banner grabbing.
> - Codes : 2xx succès, 3xx redirection, 4xx client, 5xx serveur.
