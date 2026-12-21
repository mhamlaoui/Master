## Le cloud et ses exigences

Le **cloud** consiste à louer des ressources informatiques (machines, stockage, bases de données) dans les data centers d’un fournisseur (AWS, Azure, Google Cloud…), au lieu d’acheter ses propres serveurs. Avantages : capacité quasi « illimitée », peu d’investissement de départ, **facturation à la consommation** (on paie l’heure de serveur réellement utilisée).

Une application **cloud-native** est conçue dès le départ pour en tirer parti : elle peut démarrer de nouvelles copies d’elle-même quand la charge monte, et les arrêter quand elle baisse. Cela suppose beaucoup d’**automatisation** (personne ne lance les serveurs à la main), de l’**intégration continue**, et trois concepts de ce cours : les **microservices**, le **DevOps** et la **conteneurisation**.

## DevOps et infrastructure as code

**DevOps** (*Development* + *Operations*) : historiquement, les **développeurs** écrivaient le code et le « lançaient par-dessus le mur » à l’équipe d’**exploitation**, qui devait le faire tourner en production. Les deux équipes avaient des objectifs opposés (changer vite / ne rien casser). DevOps les rapproche et automatise le chemin du code à la production :

- **CI** (*Continuous Integration*, intégration continue) : à chaque modification poussée sur Git, le code est automatiquement compilé et testé ;
- **CD** (*Continuous Deployment*, déploiement continu) : si les tests passent, la nouvelle version est automatiquement déployée.

Un profil DevOps est à la fois programmeur et administrateur système : programmation, outils de CI, Linux, Docker, Kubernetes, Ansible…

> [!def] Infrastructure as code (IaC)
> Plutôt que taper des commandes, on décrit **l’état attendu** du système dans des fichiers, qu’un outil applique. Avantages : tout est en **texte versionné sous git**, on peut **tester** et **revenir en arrière**, déploiement **entièrement automatisé**.

> [!warn] IaC ≠ IaaS
> L’**IaaS** (*Infrastructure as a Service*) désigne une offre commerciale : un fournisseur cloud **loue** des machines virtuelles, du stockage et du réseau (Amazon EC2…). L’**IaC** est une **méthode** de travail. On peut d’ailleurs faire de l’IaC pour piloter de l’IaaS (décrire dans un fichier les machines à louer).

## Machines virtuelles contre conteneurs

**Le problème commun** : faire tourner plusieurs applications sur une même machine physique sans qu’elles se gênent, et livrer une application avec tout ce dont elle a besoin (« ça marchait sur mon PC »). Deux solutions :

- une **machine virtuelle** (VM) simule un ordinateur complet ; on y installe un système d’exploitation entier, puis l’application. Un logiciel, l’**hyperviseur**, partage le matériel entre les VM ;
- un **conteneur** n’est qu’un **processus** de la machine hôte, qu’on isole des autres (il a l’impression d’être seul) ; il utilise le **noyau** du système hôte, sans OS supplémentaire.

| | Machine virtuelle | Conteneur |
|---|---|---|
| principe | émulation de **bas niveau**, OS complet | processus isolé partageant le **noyau de l’hôte** |
| avantages | **sécurité** : forte compartimentation hôte/VM et entre VM | **espace disque** optimisé, très faible impact CPU et mémoire |
| inconvénients | gros impact sur les **performances**, gros usage **disque** | **lié à l’hôte** (pas d’autre OS), sécurité : hôte compromis = conteneurs compromis |

```svg Pile logicielle d’une VM et d’un conteneur : le conteneur fait l’économie d’un système d’exploitation complet
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 232" width="600"><text x="140" y="20" text-anchor="middle" class="small t-acc">machines virtuelles</text><rect x="10.0" y="170" width="260" height="30" rx="0" class="box"/><text x="140" y="190" text-anchor="middle" class="small">matériel</text><rect x="10.0" y="140" width="260" height="30" rx="0" class="box2"/><text x="140" y="160" text-anchor="middle" class="small">OS hôte + hyperviseur</text><rect x="10.0" y="110" width="81.33333333333333" height="30" rx="0" class="warn"/><text x="50.666666666666664" y="130" text-anchor="middle" class="small">OS invité</text><rect x="99.33333333333333" y="110" width="81.33333333333333" height="30" rx="0" class="warn"/><text x="140.0" y="130" text-anchor="middle" class="small">OS invité</text><rect x="188.66666666666666" y="110" width="81.33333333333333" height="30" rx="0" class="warn"/><text x="229.33333333333331" y="130" text-anchor="middle" class="small">OS invité</text><rect x="10.0" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="50.666666666666664" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="99.33333333333333" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="140.0" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="188.66666666666666" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="229.33333333333331" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="10.0" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="50.666666666666664" y="70" text-anchor="middle" class="small">appli</text><rect x="99.33333333333333" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="140.0" y="70" text-anchor="middle" class="small">appli</text><rect x="188.66666666666666" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="229.33333333333331" y="70" text-anchor="middle" class="small">appli</text><text x="460" y="20" text-anchor="middle" class="small t-acc">conteneurs</text><rect x="330.0" y="170" width="260" height="30" rx="0" class="box"/><text x="460" y="190" text-anchor="middle" class="small">matériel</text><rect x="330.0" y="140" width="260" height="30" rx="0" class="box2"/><text x="460" y="160" text-anchor="middle" class="small">OS hôte (noyau partagé)</text><rect x="330.0" y="110" width="260" height="30" rx="0" class="ok"/><text x="460" y="130" text-anchor="middle" class="small">moteur Docker</text><rect x="330.0" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="370.6666666666667" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="419.3333333333333" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="460.0" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="508.66666666666663" y="80" width="81.33333333333333" height="30" rx="0" class="box2"/><text x="549.3333333333333" y="100" text-anchor="middle" class="small">bibliothèques</text><rect x="330.0" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="370.6666666666667" y="70" text-anchor="middle" class="small">appli</text><rect x="419.3333333333333" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="460.0" y="70" text-anchor="middle" class="small">appli</text><rect x="508.66666666666663" y="50" width="81.33333333333333" height="30" rx="0" class="acc"/><text x="549.3333333333333" y="70" text-anchor="middle" class="small">appli</text><text x="300" y="222" text-anchor="middle" class="small">chaque VM embarque un OS complet (orange) ; les conteneurs partagent le noyau de l’hôte</text></svg>
```

Docker construit ses conteneurs avec trois mécanismes Linux :

- **namespaces** (2002, vraiment utilisés depuis 2013) : limitent **ce qu’un processus voit** (pid, net, mnt, uts, ipc, user) ;
- **cgroups** (*Control Groups*, 2008) : contrôlent **les ressources** d’un processus (allocation, monitoring, limitation) ;
- **copy-on-write** (COW) : on donne un **pointeur** vers la ressource commune et on ne **duplique que ce qui est modifié** ; mutualise le système de fichiers entre conteneurs et permet de créer vite un conteneur qui en spécialise un autre.

## Docker

| Terme | Sens |
|---|---|
| **image** | modèle (template) en lecture seule décrivant l’application prête à l’emploi |
| **conteneur** | **instance** d’une image, que l’on démarre, arrête, suspend |
| **volume** | répertoire partagé entre conteneurs ou avec l’hôte, pour les données **persistantes** |
| **registry** | dépôt d’images (par défaut Docker Hub) |

Commandes : `docker search mot`, `docker pull nom:version`, `docker images`.

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY . .
RUN yarn install --production
CMD ["node", "./src/index.js"]
```

- Chaque instruction crée une **couche** identifiée par un **hash de son contenu** ; les couches sont **partagées** entre images.
- **Une image ne peut pas être modifiée**. Au lancement d’un conteneur, Docker ajoute au-dessus des couches de l’image une **couche en écriture**, propre à ce conteneur : tout ce que le programme écrit va dans cette couche. Elle n’est pas partagée avec les autres conteneurs et elle est **détruite** quand le conteneur est supprimé. Conséquence pratique : une base de données dans un conteneur perd ses données à la suppression du conteneur, sauf si on les range dans un **volume**, qui vit en dehors du conteneur.
- Docker n’est **pas un OS complet** : il ressemble à un hyperviseur mais ne travaille que sur un environnement virtualisé.

## Docker Compose et Kubernetes

**Docker Compose** lance plusieurs conteneurs interdépendants à partir d’**un seul fichier YAML** (`compose.yaml`), en trois parties : **services**, **volumes**, **networks**. Il fournit **son propre DNS** : les conteneurs s’appellent par leur nom de service.

```yaml
services:
  backend:
    build: { context: backend }
    depends_on: [mongo]
    networks: [express-mongo]
    expose: ["3000"]
  mongo:
    image: mongo:4.2.0
    volumes: [mongo_data:/data/db]
    networks: [express-mongo]
networks:
  express-mongo:
volumes:
  mongo_data:
```

`ports` publie un port sur l’hôte ; `expose` ne l’ouvre qu’aux autres conteneurs ; `depends_on` ordonne le démarrage ; `restart: always` relance le conteneur.

Autres outils : **Swarm** ou **Kubernetes** (clusters de machines Docker), **docker-machine** (VM contenant Docker).

**Kubernetes** (Google, 2015) est un **orchestrateur** : là où Docker Compose lance des conteneurs sur **une** machine, Kubernetes gère des centaines de conteneurs sur **un cluster** de machines (les **nœuds**). On lui décrit l’état voulu (« 3 copies de ce service ») et il s’en charge : il place les conteneurs sur les nœuds, redémarre ceux qui plantent, en ajoute si la charge monte. Le vocabulaire :

- **pod** : la plus petite unité déployée, un ou plusieurs conteneurs placés sur le **même nœud**, qui partagent ses ressources et **une adresse IP** ;
- **contrôleur** : un programme qui compare en permanence l’état réel du cluster à l’état voulu, et corrige les écarts ;
- **service** : un ensemble de pods qui rendent le même service, désignés par une étiquette (un **label selector**, par exemple `app=panier`) ; le service donne une adresse stable et répartit les requêtes entre ces pods.

> [!exam] À retenir
> - DevOps = CI/CD ; IaC = état décrit dans des fichiers versionnés (≠ IaaS).
> - Conteneur : namespaces (vue), cgroups (ressources), COW (partage) ; léger mais lié à l’hôte.
> - Image immuable en couches ; couche d’écriture éphémère ; volume pour la persistance.
> - Compose : services, volumes, networks, DNS interne. Kubernetes : pods, contrôleur, services.
