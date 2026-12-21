@@ id=risque ch=menaces title="Prioriser les menaces : risque = probabilité × impact"
Chaque menace reçoit une **probabilité** et un **impact** (de 1 à 3 ici). Le risque est leur produit ; on traite d'abord les risques **prioritaires** (rouge, risque $\ge 6$), puis ceux **à traiter** (orange, $3$ à $5$) ; en dessous, on peut **accepter** le risque en le documentant.

```trou-python
menaces = [
    {"nom": "Firmware non signé flashé via JTAG", "proba": 2, "impact": 3},
    {"nom": "Secret dans le dépôt Git", "proba": 3, "impact": 3},
    {"nom": "Déni de service sur le port de debug", "proba": 1, "impact": 2},
    {"nom": "Dépendance avec une CVE connue", "proba": 3, "impact": 2},
    {"nom": "Lecture de la flash par un attaquant physique", "proba": 1, "impact": 3},
]


def risque(m):
    return [[m["proba"] * m["impact"]]]


def niveau(r):
    if r >= [[6]]:
        return "prioritaire"
    if r >= 3:
        return "à traiter"
    return [["acceptable"]]


# Du plus grand risque au plus petit
for m in sorted(menaces, key=risque, reverse=[[True]]):
    print(f'{risque(m)}  {niveau(risque(m)):12} {m["nom"]}')
---test---
ordre = [m["nom"] for m in sorted(menaces, key=risque, reverse=True)]
assert ordre[0] == "Secret dans le dépôt Git"
assert niveau(risque(menaces[0])) == "prioritaire" and niveau(3) == "à traiter" and niveau(2) == "acceptable"
```

@@ id=dockerfile ch=devsecops title="Un Dockerfile durci (multi-étapes, non root)"
Trois réflexes de sécurité pour une image : **multi-étapes** (les outils de compilation restent dans l'étape de build, l'image finale ne contient que le binaire), une image de base **minimale et figée** (par empreinte, pas par une étiquette mobile), et un utilisateur **non root**.

```trou-dockerfile
# Étape 1 : compilation (gcc, make… ne partiront pas en production)
FROM debian:12-slim [[AS]] build
RUN apt-get update && apt-get install -y --no-install-recommends gcc libc6-dev make
WORKDIR /src
COPY . .
RUN make CFLAGS="-O2 -fstack-protector-strong -D_FORTIFY_SOURCE=2"

# Étape 2 : image finale minimale, figée par son empreinte
FROM gcr.io/distroless/cc-debian12@sha256:<digest>
COPY [[--from=build]] /src/passerelle /usr/local/bin/passerelle
# Utilisateur sans privilèges (65532 = « nonroot » dans les images distroless)
[[USER]] 65532:65532
EXPOSE 8443
[[ENTRYPOINT]] ["/usr/local/bin/passerelle"]
```

@@ id=k3s-pod ch=devsecops title="Un déploiement k3s avec un securityContext strict"
Le `securityContext` d'un conteneur Kubernetes réduit ce qu'un attaquant peut faire s'il prend la main dessus : pas de root, système de fichiers en **lecture seule**, pas d'élévation de privilèges, **aucune capability** Linux, et un profil seccomp par défaut.

```trou-yaml
apiVersion: apps/v1
kind: [[Deployment]]
metadata:
  name: passerelle
spec:
  replicas: 1
  selector:
    matchLabels: { app: passerelle }
  template:
    metadata:
      labels: { app: passerelle }
    spec:
      containers:
        - name: passerelle
          image: registry.local/passerelle@sha256:<digest>
          securityContext:
            runAsNonRoot: [[true]]
            readOnlyRootFilesystem: true
            allowPrivilegeEscalation: [[false]]
            capabilities:
              drop: ["[[ALL]]"]
            seccompProfile:
              type: [[RuntimeDefault]]
          resources:
            limits: { cpu: "500m", memory: "128Mi" }   # limite le déni de service
```

@@ id=ci-pipeline ch=pipeline title="Les étapes du pipeline GitLab CI"
Le pipeline du projet enchaîne des **stages** ; les jobs d'un même stage tournent en parallèle, et un échec arrête la suite. Les rapports (SARIF, SBOM) sont gardés comme **artefacts**, même en cas d'échec (`when: always`) pour pouvoir lire pourquoi ça a cassé. La signature ne se fait **que sur un tag**.

```trou-yaml
stages: [conception, analyse, build, signature, audit]

secrets:
  stage: [[analyse]]
  image: zricethezav/gitleaks:latest
  script:
    - gitleaks detect --source . --report-format sarif --report-path gitleaks.sarif
  artifacts:
    paths: [gitleaks.sarif]
    when: [[always]]              # on garde le rapport même si le job échoue

sast:
  stage: analyse
  script:
    - semgrep --config p/c --config .semgrep/ --sarif -o semgrep.sarif --[[error]] src/

build:
  stage: build
  script:
    - west build -b $BOARD app -- -DEXTRA_CONF_FILE=hardening.conf
    - west [[spdx]] -d build      # SBOM au format SPDX
  artifacts:
    paths: [build/zephyr/zephyr.bin, build/spdx/]

sign:
  stage: signature
  rules:
    - if: $[[CI_COMMIT_TAG]]      # jamais une branche quelconque
  script:
    - ./scripts/demande-signature.sh build/zephyr/zephyr.bin "$CI_COMMIT_TAG"
```

@@ id=cosign ch=pipeline title="Signer et vérifier un artefact avec cosign"
On signe avec la clé **privée** (gardée dans le service de signature, jamais dans le dépôt) et on vérifie avec la clé **publique** (distribuée à tous). Une vérification qui échoue doit **bloquer** le déploiement.

```trou-bash
# Une seule fois : générer la paire de clés (cosign.key privée, cosign.pub publique)
cosign generate-key-pair

# Dans le pipeline : signer le SBOM avec la clé PRIVÉE
cosign sign-blob --key [[cosign.key]] --output-signature sbom.sig sbom.cdx.json

# Au déploiement : vérifier avec la clé PUBLIQUE ; code de retour non nul -> on s'arrête
cosign [[verify-blob]] --key [[cosign.pub]] --signature sbom.sig sbom.cdx.json || exit 1
```
