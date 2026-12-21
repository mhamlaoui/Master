## Qu’est-ce qu’une application distribuée ?

Une application distribuée **fonctionne entre plusieurs systèmes** répartis sur un réseau (entreprise ou Internet) et **répartit ses fonctions** entre eux : chaque système contient une partie de l’application et **coopère** avec les autres pour rendre un service.

**Exemple** : une boutique en ligne. Le navigateur de l’utilisateur affiche les pages, un serveur d’applications calcule le panier et les prix, un serveur de base de données conserve les produits et les commandes, un service externe gère le paiement. Aucune machine ne fait tout : c’est leur coopération qui forme l’application. Tout le cours porte sur la manière d’organiser ces morceaux (l’**architecture**) et de les faire communiquer.

## L’architecture client/serveur (2-Tier)

C’est le modèle le plus simple : deux rôles (*2-Tier* = deux niveaux).

- Le client et le serveur échangent **requêtes et réponses**, en général en mode **synchrone** (le client envoie sa requête et **attend** la réponse avant de continuer), sur un protocole réseau (HTTP, TCP, UDP…).
- Le serveur détient **toutes les ressources** nécessaires pour traiter les requêtes.
- La relation est **asymétrique** : le serveur attend qu’on le sollicite (il est **passif**), le client doit connaître son adresse et prend l’initiative (il est **actif**). C’est proche de l’approche objet, où un objet appelle les méthodes d’un autre.

**Exemple** : un navigateur (client) demande `GET /index.html` à un serveur web, qui renvoie la page. Le serveur ne contacte jamais le navigateur de lui-même.

Les protocoles peuvent être **propriétaires** (Oracle OCI, qui ne fonctionne qu’avec les produits Oracle) ou **publics** (HTTP, normalisé). Un protocole se définit par les messages échangés, sous trois angles :

- la **syntaxe** : le format des messages (quels champs, dans quel ordre) ;
- les **paramètres** : les conventions d’appel (comment on passe les arguments, comment on code les données) ;
- l’**ordonnancement** : les contraintes d’enchaînement (par exemple, s’authentifier avant de demander une ressource).

> [!def] Couplage faible
> Client et serveur ne sont liés **que par le protocole** (NFS, FTP, HTTP, SMTP, POP…). Les implémentations sont masquées (langages et OS peuvent différer) et chaque partie peut évoluer **séparément**.

**Scalabilité** (passage à l’échelle) : la capacité à supporter plus de charge.

- **Horizontale** : on **ajoute des machines** (plusieurs serveurs identiques derrière un répartiteur de charge). C’est ce que permettent les architectures distribuées.
- **Verticale** : on rend **une machine plus puissante** (plus de processeurs, de mémoire). Simple, mais limité et coûteux.

## Les autres architectures

```mermaid
%% Le 3-Tier sépare l’affichage, la logique métier et le stockage
flowchart LR
  P[Présentation<br/>navigateur, appli] -->|HTTP| M[Métier<br/>serveur d’application]
  M -->|SQL| Db[(Données<br/>base)]
  classDef acc fill:#fffff6,stroke:#00000e
  class M acc
```

```mermaid
%% Architecture à évènements : les émetteurs ne connaissent pas les abonnés
flowchart LR
  Pub1[publisher A] --> B{{broker}}
  Pub2[publisher B] --> B
  B --> S1[subscriber 1]
  B --> S2[subscriber 2]
  B --> S3[subscriber 3]
  classDef acc fill:#fffff6,stroke:#00000e
  class B acc
```

**Les idées à comprendre avant le tableau :**

- **3-Tier** : on sépare l’application en trois couches qui ont chacune un rôle. La **présentation** affiche et dialogue avec l’utilisateur (le navigateur, une application React) ; la couche **métier** applique les règles (calculer un prix, vérifier un stock) ; la couche **données** stocke (la base de données). On peut changer l’interface sans toucher aux règles, ou changer de base sans toucher à l’interface.
- **Middleware** (intergiciel) : un logiciel « au milieu » qui fait communiquer des composants écrits dans des langages différents, sur des machines différentes (un bus de messages, un serveur d’applications).
- **Synchrone / asynchrone** : en synchrone, l’appelant attend la réponse (un appel téléphonique) ; en asynchrone, il envoie un message et continue son travail (un SMS). L’asynchrone découple les composants : l’émetteur n’a même pas besoin de savoir qui recevra.

| Architecture | Principe | À retenir |
|---|---|---|
| **maître/esclave** | des **masters** coordonnent, des **workers** travaillent | difficulté : répartir le travail entre les workers |
| **3-Tier** | couches **présentation**, **métier**, **données** | maîtriser l’évolution en séparant les rôles |
| **N-Tier** | généralisation modulaire du 3-Tier : composants répartis sur plusieurs serveurs d’applications | langages différents possibles ; communication par protocoles standard ou **middlewares** (intergiciels) |
| **pair à pair** (P2P) | totalement **décentralisée**, tous les pairs sont à la fois **client et serveur** | excellente **tolérance aux pannes** |
| **à évènements** | des **publishers** émettent, des **subscribers** s’abonnent ; un **broker** gère la diffusion | communication **asynchrone**, pas d’appel synchrone entre composants |
| **SOA** (orientée services) | les composants sont des **services** boîtes noires, qui peuvent en utiliser d’autres | **broker** de services, **découverte** de services, **contrat**/interface décrivant ce qu’offre un service |

> [!exam] À retenir
> - Client/serveur : synchrone, asymétrique, couplage faible par le protocole.
> - 3-Tier : présentation / métier / données ; N-Tier : généralisation modulaire avec middlewares.
> - P2P : tous pairs, tolérant aux pannes. Évènements : publish/subscribe via broker, asynchrone. SOA : services, contrats, découverte.
