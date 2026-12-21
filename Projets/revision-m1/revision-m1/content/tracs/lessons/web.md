## Comment fonctionne le web

Un navigateur envoie une **requête HTTP** à un serveur, qui renvoie une **réponse** (page, données, erreur). Une requête a une méthode (`GET` pour lire, `POST` pour envoyer), une URL, des **en-têtes** (dont les cookies), et parfois un corps. La réponse a un **code** (200 OK, 302 redirection, 403 interdit, 404 absent, 500 erreur serveur), des en-têtes et un corps.

Deux outils pour tout voir et tout modifier : les **outils de développement** du navigateur (touche `F12`, onglets Réseau, Stockage, Console) et **Burp Suite**, qui intercepte chaque requête pour que tu la rejoues en la modifiant.

```bash
curl -i https://cible.exemple/page                        # -i affiche les en-têtes de réponse
curl -i -X POST -d "user=a&pass=b" https://cible.exemple/login
curl -i -H "Cookie: session=abc123" https://cible.exemple/admin
```

> [!warn] Seulement les cibles de l’épreuve
> Tout ce chapitre est légal **uniquement** sur les machines fournies par l’épreuve ou une plateforme d’entraînement. Les mêmes gestes sur un site réel sans autorisation sont une infraction pénale.

## Le code source et les fichiers cachés

Avant toute attaque, on **regarde**. Beaucoup d’épreuves faciles s’arrêtent là.

| À regarder | Comment | Ce qu’on y trouve |
|---|---|---|
| code source de la page | `Ctrl+U`, ou `curl` | commentaires HTML, variables JavaScript, chemins oubliés |
| `robots.txt` | `site/robots.txt` | chemins que le site cache aux moteurs de recherche |
| `sitemap.xml`, `.git/` exposé | à l’URL directe | arborescence, parfois tout le code source |
| stockage du navigateur | `F12` → Stockage | cookies, `localStorage`, jetons |
| en-têtes de réponse | `curl -i` | `Server`, `X-Powered-By` : la technologie utilisée |

Un scan de chemins courants ne se fait **que si l’énoncé l’autorise** (il génère beaucoup de requêtes) :

```bash
gobuster dir -u https://cible.exemple -w /usr/share/wordlists/dirb/common.txt
```

## Injection SQL

> [!def] Injection SQL
> Elle survient quand une entrée est insérée **directement** dans une requête de base de données sans être échappée. L’entrée peut alors changer le **sens** de la requête.

Si le site construit :

```sql
SELECT * FROM users WHERE nom='<entrée>' AND motdepasse='<entrée>';
```

et qu’on saisit le nom `admin' --`, la requête devient :

```sql
SELECT * FROM users WHERE nom='admin' --' AND motdepasse='...';
```

Le `'` ferme la chaîne, `--` met la fin en commentaire : la vérification du mot de passe **disparaît**, et on se connecte comme `admin`. Le test de détection classique est d’entrer une apostrophe `'` seule : si la page renvoie une erreur SQL, l’entrée n’est pas protégée.

La parade (côté développeur, et donc ce qu’une épreuve « corrigée » attend) est la **requête préparée** : les valeurs sont transmises séparément de la requête, jamais collées dedans. C’est exactement l’angle de ton projet DevSecOps — une entrée n’est jamais de la donnée *et* du code.

## Cookies et jetons JWT

Beaucoup de sites gardent l’état de connexion dans un **cookie**. S’il n’est pas protégé, le modifier peut changer de rôle. Un format fréquent est le **JWT** (JSON Web Token), reconnaissable à ses trois parties séparées par des points : `entête.charge.signature`.

```python
import base64, json

def decoder_jwt(jeton):
    entete, charge, _sig = jeton.split(".")
    pad = lambda s: s + "=" * (-len(s) % 4)       # base64url sans padding
    print(json.loads(base64.urlsafe_b64decode(pad(entete))))
    print(json.loads(base64.urlsafe_b64decode(pad(charge))))

decoder_jwt("eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoidXNlciJ9.sig")
```

Deux fautes de configuration classiques : l’algorithme déclaré est `"none"` (le serveur accepte un jeton sans signature), ou la signature n’est **pas vraiment vérifiée** côté serveur. Dans ces cas, changer la charge (par exemple `"role": "admin"`) suffit. **jwt.io** décode et reforge un jeton visuellement.

## IDOR : deviner les identifiants

> [!def] IDOR (référence directe non sécurisée)
> Le site identifie une ressource par un numéro dans l’URL (`/facture?id=1234`) sans vérifier qu’elle **t’appartient**. Changer le numéro (`id=1235`) donne accès à la ressource d’un autre. Teste toujours : incrémenter, décrémenter, mettre `0` ou un identifiant deviné.

## Messages d’erreur

Un serveur mal configuré révèle beaucoup dans ses erreurs : la technologie (PHP, Node.js), des chemins de fichiers, parfois une **trace complète** qui expose du code source. On provoque donc volontairement une erreur (entrée inattendue, type incorrect) et on **lit** la réponse.

## Boîte à outils web

| Outil | Usage |
|---|---|
| **F12** (outils de dév.) | souvent suffisant pour une épreuve simple |
| **Burp Suite Community** | intercepter, modifier, rejouer une requête |
| **jwt.io** | décoder et manipuler un JWT |
| **curl**, **Postman** | construire des requêtes sur mesure |

> [!exam] À retenir
> Avant d’« attaquer », **lis** : code source, `robots.txt`, cookies, en-têtes, messages d’erreur. Ensuite, cherche l’endroit où **ton** entrée change le comportement du serveur : un champ repris dans une requête SQL, un cookie qui décide du rôle, un numéro dans l’URL. La faille est presque toujours une donnée utilisateur à laquelle le serveur fait trop confiance.
