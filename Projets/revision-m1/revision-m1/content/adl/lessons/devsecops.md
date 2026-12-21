## De DevOps à DevSecOps

Longtemps, les développeurs écrivaient le code et le « jetaient par-dessus le mur » à l’équipe d’exploitation, puis à une équipe sécurité qui testait tout à la fin : lenteur, conflits, failles découvertes tard, quand les corriger coûte cher.

- **DevOps** : on réunit développement et exploitation, et on **automatise** la chaîne du code à la mise en service.
- **DevSecOps** : on intègre la **sécurité** dans cette même chaîne, à chaque étape.

> [!def] Shift left
> « Décaler vers la gauche » : sur la frise conception → code → tests → mise en service, on déplace les contrôles de sécurité vers le **début**. Corriger une faute dans un brouillon coûte une minute ; après l’impression de 10 000 livres, une fortune.

```mermaid
%% Plus une faille est trouvée tard, plus elle coûte cher : le shift left ramène les contrôles à gauche
flowchart LR
  A[Conception<br/>coût ×1]:::ok --> B[Code<br/>×5] --> C[Tests<br/>×10] --> D[Production<br/>×30]
  D --> E[Objets déployés<br/>par milliers<br/>×100 et plus]:::ko
  classDef ok fill:#fffff7,stroke:#00000f
  classDef ko fill:#fffff8,stroke:#000010
```

> [!tip] Ordres de grandeur
> Les coefficients sont indicatifs ; l’idée est qu’un objet IoT déjà vendu ne se corrige qu’avec une mise à jour à distance, si elle existe.

## CI/CD : la chaîne qui ne dort jamais

| Terme | Sens |
|---|---|
| **CI** (intégration continue) | à chaque modification, on compile et on vérifie automatiquement |
| **CD** (livraison continue) | une fois les vérifications passées, le résultat est livré (ou prêt à l’être) |
| **pipeline** | la suite ordonnée d’étapes, comme une chaîne de montage |
| **étape** (*stage*) / **tâche** (*job*) | une étape regroupe des tâches (l’étape « analyse » contient « cppcheck » et « semgrep ») |
| **runner** | le programme (souvent un conteneur) qui exécute les tâches |
| **artefact** | un fichier produit et conservé : firmware, rapport, SBOM |
| **quality gate** | une condition de passage : si elle échoue, le pipeline s’arrête |

> [!ex] Le contrôle à l’aéroport
> Chaque passager (le code) passe billet, bagages, portique, passeport. Un échec bloque le passager ; personne n’a besoin de se souvenir de vérifier, le dispositif est automatique et identique pour tous.

## Les conteneurs

Problème classique : « ça marche sur mon PC mais pas sur le tien ». Pour un firmware c’est grave : une version légèrement différente du compilateur produit un binaire différent. Un **conteneur** embarque un programme avec tout ce dont il a besoin et tourne à l’identique partout, comme un conteneur maritime qui a toujours la même forme.

| Terme | Sens |
|---|---|
| **image** | le modèle figé (la recette et les ingrédients) |
| **conteneur** | une image en train de tourner (le plat qui cuit) |
| **Dockerfile** | le fichier qui décrit comment fabriquer l’image |
| **registry** | le magasin d’images (Harbor) |

```dockerfile
# Environnement de compilation figé : tout le monde compile avec les mêmes outils
FROM ubuntu:24.04
# Seulement le nécessaire : compilateur ARM, CMake, Ninja, analyseur
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential cmake ninja-build gcc-arm-none-eabi cppcheck \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /src
```

> [!warn] Figer par empreinte, pas par étiquette
> `ubuntu:24.04` peut changer de contenu d’un mois à l’autre. Pour des builds reproductibles, on référence l’image par son **digest** : `image@sha256:…`.

## Kubernetes et k3s

Une plateforme comme la nôtre fait tourner des dizaines de conteneurs (un par tâche, plus la forge, le registre, le coffre). **Kubernetes** (k8s) les démarre, surveille, répartit et redémarre automatiquement ; **k3s** en est une version allégée, installable en une commande, idéale pour un datacenter d’école. *Le chef de port* : il décide où poser chaque conteneur et remplace une grue en panne.

| Terme | Sens |
|---|---|
| **cluster** / **nœud** | l’ensemble des machines / une machine du cluster |
| **pod** | la plus petite unité : un ou plusieurs conteneurs ; ici, **un pod jetable par tâche** |
| **namespace** | un « quartier » étanche (build, signature, audit) |
| **Deployment** | « garde ce service toujours en marche » |
| **Service**, **Ingress** | joindre un pod depuis le réseau |
| **Secret** | un mot de passe ou une clé stocké de façon contrôlée |
| **RBAC** | qui a le droit de faire quoi |
| **NetworkPolicy** | règles de pare-feu entre pods |

```bash
curl -sfL https://get.k3s.io | sh -    # installer k3s (un seul binaire)
sudo k3s kubectl get nodes             # vérifier le « cluster »
```

```yaml
# pod.yaml : un pod minimal qui dit bonjour puis s'arrête
apiVersion: v1
kind: Pod
metadata:
  name: bonjour
spec:
  containers:
    - name: demo
      image: busybox:1.36
      command: ["echo", "Bonjour depuis Kubernetes"]
  restartPolicy: Never        # ne pas le relancer une fois fini
```

```bash
kubectl apply -f pod.yaml      # lance ce que décrit le fichier
kubectl logs bonjour           # affiche : Bonjour depuis Kubernetes
kubectl delete pod bonjour     # nettoie
```

Dans le projet, Kubernetes sert surtout à (1) faire tourner les **runners**, un pod jetable et isolé par tâche, et (2) **isoler les zones sensibles** (compilation, signature, audit) avec des namespaces, du RBAC et des NetworkPolicy.

## Les outils autour

| Besoin | Rôle | Choix possibles |
|---|---|---|
| forge Git + CI | héberge le code et lance le pipeline | GitLab CE (complet, gourmand : 8 Go de RAM), Forgejo/Gitea + Woodpecker (léger) |
| registre d’images | range les images de conteneurs | Harbor |
| dépôt d’artefacts | range les firmwares signés et les SBOM | Nexus, registre de la forge |
| coffre à secrets | protège clés et mots de passe | HashiCorp Vault, OpenBao (fork libre) |
| infrastructure as code | décrit l’infra dans des fichiers rejouables | Ansible, Helm, Terraform/OpenTofu |

> [!def] Infrastructure as Code
> Décrire les serveurs et leur configuration dans des fichiers texte versionnés, pour tout reconstruire à l’identique en une commande au lieu de cliquer à la main. La plateforme devient reproductible : c’est en soi un argument DevSecOps.

> [!warn] Pas d’outil « parfait »
> Chercher l’outil idéal fait perdre des semaines. Choisir un outil raisonnable par catégorie, **noter pourquoi**, avancer : on pourra changer plus tard.

> [!exam] À retenir
> - DevSecOps = sécurité intégrée et automatisée à chaque étape ; *shift left*.
> - Pipeline, stage, job, runner, artefact, **quality gate** (bloquante).
> - Image (modèle) ≠ conteneur (instance) ; images figées par digest.
> - k3s : un pod jetable par tâche ; namespaces, RBAC et NetworkPolicy pour séparer les zones.
