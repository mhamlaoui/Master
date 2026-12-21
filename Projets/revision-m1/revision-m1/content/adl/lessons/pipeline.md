## Ton pôle : le pipeline

Dans le groupe, le **pipeline CI/CD** est ton domaine : automatiser les étapes et y intégrer les outils d’analyse. C’est le cœur de la plateforme, l’endroit où la sécurité devient **automatique et non négociable**. Le critère de réussite du projet se joue ici : *un firmware vulnérable est bloqué ; sa version corrigée passe, est signée et résiste à l’audit*.

```mermaid
%% Les étapes du pipeline : chaque flèche est franchie seulement si la quality gate précédente est verte
flowchart TB
  subgraph L1 [" Contrôles rapides "]
    direction LR
    A[Push /<br/>merge request]:::acc --> B[1. Secrets<br/>gitleaks] --> C[2. Analyse statique<br/>cppcheck, semgrep] --> D[3. Dépendances<br/>SBOM + CVE]
  end
  subgraph L2 [" Fabrication et preuve "]
    direction LR
    E[4. Build durci<br/>reproductible] --> F[5. Vérif. binaire<br/>checksec, strings] --> G[6. Signature<br/>HSM, sur tag]:::ok --> H[7. Publication<br/>firmware + SBOM]
  end
  subgraph L3 [" Contrôles lents "]
    direction LR
    I[8. Audit<br/>émulation, fuzzing] -.->|résultats| J[Retour à la<br/>conception]:::ko
  end
  L1 --> L2 --> L3
  classDef acc fill:#fffff6,stroke:#00000e
  classDef ok fill:#fffff7,stroke:#00000f
  classDef ko fill:#fffff8,stroke:#000010
```

> [!tip] Du moins cher au plus cher
> L’ordre n’est pas un hasard : on commence par les contrôles **rapides** (secrets : quelques secondes) et on finit par les **lents** (fuzzing : des minutes ou des heures). Un développeur qui a oublié un mot de passe le sait en 10 secondes, pas après 20 minutes de compilation.

## 1. Détection de secrets

Un mot de passe, un jeton d’API ou une clé privée commité dans Git y reste **pour toujours** dans l’historique, même si on le supprime au commit suivant.

```bash
# Analyse tout l'historique Git ; code de sortie ≠ 0 si un secret est trouvé
gitleaks detect --source . --report-format sarif --report-path gitleaks.sarif
```

> [!warn] Un secret fuité est un secret brûlé
> Réécrire l’historique ne suffit pas (des clones existent) : il faut **révoquer** le secret et en créer un nouveau. Le meilleur réflexe reste le contrôle **avant** le commit (hook `pre-commit` avec gitleaks) en plus du pipeline.

## 2. Analyse statique (SAST)

Le **SAST** (*Static Application Security Testing*) lit le code **sans l’exécuter** et repère les motifs dangereux : `strcpy`, `sprintf` non borné, variable non initialisée, débordement d’entier possible.

| Outil | Points forts |
|---|---|
| **cppcheck** | spécialiste du C/C++, peu de faux positifs, très rapide |
| **Semgrep** | règles lisibles écrites comme du code ; on peut ajouter **ses propres règles** |
| **clang-tidy** | contrôles du compilateur Clang, règles CERT |
| **CodeQL** | requêtes très puissantes sur le flux de données (plus lourd) |
| **Flawfinder** | liste rapide des fonctions C à risque |

```yaml
# .semgrep/interdits.yml : une règle maison qui bloque sprintf et strcpy
rules:
  - id: fonction-c-dangereuse
    languages: [c]
    severity: ERROR
    message: "Fonction sans contrôle de taille : utiliser snprintf / strncpy"
    pattern-either:
      - pattern: sprintf(...)
      - pattern: strcpy(...)
```

> [!def] SARIF
> Format JSON standard pour les résultats d’analyse. Tous les outils savent l’écrire ; GitLab et DefectDojo savent le lire. On obtient une vue unique, quel que soit l’outil.

## 3. Dépendances : SBOM et vulnérabilités

> [!def] SBOM
> *Software Bill of Materials* : la **liste des ingrédients** du firmware (bibliothèques, versions, licences), dans un format standard (**SPDX** ou **CycloneDX**). Le CRA l’exige. Quand une nouvelle CVE sort, on sait en une requête quels produits sont touchés.

- **Génération** : `syft` (générique), `west spdx` (Zephyr), `esp-idf-sbom` (ESP-IDF), `make show-info` (Buildroot).
- **Analyse** (SCA, *Software Composition Analysis*) : `grype` ou `trivy` comparent le SBOM aux bases de CVE.
- **Suivi** : **Dependency-Track** surveille les SBOM déjà publiés et alerte quand une CVE apparaît **après** la livraison.
- **VEX** : document qui déclare qu’une CVE présente dans une dépendance **n’est pas exploitable** dans notre produit (fonction jamais appelée), pour réduire le bruit de façon justifiée.

```bash
syft dir:. -o cyclonedx-json > sbom.cdx.json          # la liste des ingrédients
grype sbom:sbom.cdx.json --fail-on high               # échoue si CVE haute ou critique
```

## 4. Compilation durcie

Le compilateur peut ajouter des **protections** au binaire. Elles ne corrigent pas les bugs, mais rendent leur exploitation beaucoup plus difficile.

| Option | Effet |
|---|---|
| `-fstack-protector-strong` | **canari** avant l’adresse de retour : un débordement de pile est détecté avant le `return` |
| `-D_FORTIFY_SOURCE=3` (avec `-O2`) | contrôle à l’exécution des tailles de `memcpy`, `strcpy`… |
| `-fPIE` + `-pie` | code relogeable, pour que l’**ASLR** place le programme à une adresse aléatoire |
| `-Wl,-z,relro,-z,now` | table des adresses de fonctions (GOT) en **lecture seule** |
| `-Wl,-z,noexecstack` | pile **non exécutable** (NX) : du code injecté sur la pile ne s’exécute pas |
| `-fstack-clash-protection` | empêche de « sauter » par-dessus la page de garde de la pile |
| `-Wall -Wextra -Werror -Wformat-security` | les avertissements deviennent des **erreurs** : on ne livre pas un build qui avertit |

```cmake
# CMakeLists.txt : protections pour la cible Linux embarqué (Raspberry Pi)
target_compile_options(passerelle PRIVATE
    -O2                          # requis par FORTIFY_SOURCE
    -fstack-protector-strong     # canari de pile
    -D_FORTIFY_SOURCE=3          # contrôles de taille à l'exécution
    -fPIE                        # compatible ASLR
    -Wall -Wextra -Werror)       # zéro avertissement toléré
target_link_options(passerelle PRIVATE
    -pie -Wl,-z,relro,-z,now -Wl,-z,noexecstack)
```

**Sur microcontrôleur**, sans MMU, l’ASLR et le PIE n’ont pas de sens. On garde :

- les canaris (Zephyr : `CONFIG_STACK_CANARIES=y` ; ESP-IDF : `CONFIG_COMPILER_STACK_CHECK_MODE_STRONG`) ;
- la **MPU** : garde de pile matérielle (`CONFIG_HW_STACK_PROTECTION`), pile non exécutable, isolation *userspace* sous Zephyr ;
- **TrustZone-M** (Cortex-M33) avec TF-M sur les puces qui l’ont ;
- le debug désactivé en production, et `-ffunction-sections -fdata-sections -Wl,--gc-sections` pour retirer le code mort (moins de surface d’attaque).

## 5. Builds reproductibles et vérification du binaire

> [!def] Build reproductible
> Les **mêmes sources** donnent un binaire **identique bit à bit**, quels que soient la machine et le moment. C’est ce qui prouve que le binaire signé correspond **exactement** au code audité.

Ce qui casse la reproductibilité, et la parade :

| Source de variation | Parade |
|---|---|
| version de la toolchain | image de build figée par **digest** `@sha256:` |
| date de compilation (`__DATE__`) | variable `SOURCE_DATE_EPOCH` |
| chemins absolus dans le binaire | `-ffile-prefix-map=$PWD=.` |
| ordre des fichiers dans les archives | tri explicite |

**Vérification** : deux runners compilent indépendamment, puis `sha256sum` (ou **diffoscope** pour voir *où* ça diffère) compare.

Le code source sain ne garantit pas un binaire sain : on vérifie **ce qui sort**.

```bash
checksec --file=build/passerelle        # NX, PIE, RELRO, canari, FORTIFY présents ?
strings build/passerelle | grep -Ei 'password|BEGIN .*PRIVATE KEY|http://dev' \
  && { echo "Chaîne sensible dans le binaire" ; exit 1 ; } || true
```

> [!warn] Ne pas croire les options sur parole
> Une option peut être écrasée par un autre fichier de build, ou ignorée par une toolchain. Seul `checksec` sur le binaire final **prouve** que la protection est là.

## 6. Signature

| Algorithme | Où on le trouve | Commentaire |
|---|---|---|
| **ECDSA P-256** | MCUboot, ESP32-C3/S3, TLS | standard, vérification rapide sur MCU |
| **Ed25519** | MCUboot, TUF, Cosign | simple, déterministe, pas d’aléa à gérer |
| **RSA-3072** | ESP32 Secure Boot V2, U-Boot | simple mais clés et signatures volumineuses |
| **LMS / XMSS** | bootloaders récents | post-quantiques **à état** (NIST SP 800-208), recommandés par la CNSA 2.0 pour le firmware |
| **ML-DSA** (FIPS 204) | recherche | post-quantique sans état, encore lourd pour un petit MCU |

**L’architecture de signature en 5 règles**

1. La clé privée est **générée dans le HSM** et marquée **non exportable**.
2. Le runner n’a **jamais** la clé : il envoie l’empreinte (*hash*) de l’artefact au service de signature.
3. Le service vérifie que la requête vient d’un **pipeline autorisé** (jeton JWT/OIDC de la CI, branche protégée, **tag**) avant de signer.
4. Chaque signature est **journalisée** : qui, quoi, quand, quel commit.
5. **Hiérarchie de clés** : une clé racine **hors ligne** certifie des clés de signature opérationnelles, renouvelables et révocables.

```bash
# Prototype : MCUboot avec clé fichier (en production : HSM via PKCS#11)
imgtool sign --key cle-dev.pem --header-size 0x200 --align 4 \
       --version 1.2.0 --security-counter 3 --slot-size 0x60000 \
       build/zephyr/zephyr.bin firmware-signe.bin

# Signer un artefact quelconque (SBOM, rapport) avec cosign
cosign sign-blob --key cosign.key --output-signature sbom.sig sbom.cdx.json
cosign verify-blob --key cosign.pub --signature sbom.sig sbom.cdx.json
```

> [!tip] Signer à partir d’un tag seulement
> On ne signe **jamais** une branche quelconque : uniquement une version taguée, sur une branche protégée. Le prototype commence avec **SoftHSM2** (même interface PKCS#11 qu’un vrai HSM) et bascule ensuite.

## 7. Provenance

Au-delà du binaire, on signe une **attestation de provenance** (format **in-toto**, niveaux **SLSA**) qui dit : quel commit, quel pipeline, quelle image de build, quelles dépendances. Outils : `cosign attest`, in-toto, Witness. Une vérification ultérieure peut **refuser** tout firmware dont la provenance ne correspond pas à la politique (par ex. « construit ailleurs que sur nos runners »).

## Le pipeline complet

```yaml
# .gitlab-ci.yml : firmware Zephyr, de la conception à l'audit
stages: [conception, analyse, build, signature, audit]

variables:
  # Toolchain figée par empreinte : garantit la reproductibilité
  ZEPHYR_IMAGE: "ghcr.io/zephyrproject-rtos/ci@sha256:<digest>"
  BOARD: "nrf52840dk/nrf52840"

# --- Conception : le modèle de menaces reste à jour -----------------------
threat-model:
  stage: conception
  image: python:3.12-slim
  script:
    - pip install pytm
    - python threatmodel/tm.py --report docs/template.md > rapport-menaces.md
  artifacts:
    paths: [rapport-menaces.md]

# --- Analyse : secrets, SAST, dépendances --------------------------------
secrets:
  stage: analyse
  image: zricethezav/gitleaks:latest
  script:
    - gitleaks detect --source . --report-format sarif --report-path gitleaks.sarif
  artifacts:
    paths: [gitleaks.sarif]
    when: always                  # on garde le rapport même en cas d'échec

sast:
  stage: analyse
  image: $ZEPHYR_IMAGE
  script:
    - cppcheck --enable=warning,style --error-exitcode=1 src/
    - semgrep --config p/c --config .semgrep/ --sarif -o semgrep.sarif --error src/
  artifacts:
    paths: ["*.sarif"]
    when: always

# --- Build durci + SBOM ----------------------------------------------------
build:
  stage: build
  image: $ZEPHYR_IMAGE
  script:
    # hardening.conf : canaris, garde de pile MPU, debug désactivé
    - west build -b $BOARD app -- -DEXTRA_CONF_FILE=hardening.conf
    - west spdx -d build
  artifacts:
    paths: [build/zephyr/zephyr.bin, build/spdx/]

# --- Signature : uniquement sur tag, via le service de signature -----------
sign:
  stage: signature
  rules:
    - if: $CI_COMMIT_TAG          # jamais une branche quelconque
  id_tokens:
    SIGNER_TOKEN:                 # JWT OIDC vérifié par le service de signature
      aud: signer.3il.local
  script:
    - ./scripts/demande-signature.sh build/zephyr/zephyr.bin "$CI_COMMIT_TAG"
  artifacts:
    paths: [firmware-signe.bin, provenance.intoto.jsonl]

# --- Audit dynamique sur cible émulée ----------------------------------------
fuzz-native:
  stage: audit
  image: $ZEPHYR_IMAGE
  script:
    # native_sim : le firmware devient un exécutable Linux fuzzable avec ASan
    - west build -b native_sim/native/64 tests/fuzz_parser -d build-fuzz
    - ./build-fuzz/zephyr/zephyr.exe -max_total_time=600 corpus/
  allow_failure: false            # un crash bloque la livraison

emba-scan:
  stage: audit
  tags: [audit-isole]             # runner du VLAN d'audit, sans Internet
  script:
    - ./emba -l ./logs -f firmware-signe.bin -p ./scan-profiles/default-scan.emba
  artifacts:
    paths: [logs/]
```

## Les quality gates

Décider et **documenter** les seuils bloquants, par exemple :

- **aucun** secret détecté ;
- **aucune** alerte SAST de criticité haute ;
- **aucune** CVE critique sans VEX justificatif ;
- protections binaires **présentes** (checksec) ;
- **zéro** crash en fuzzing de régression.

> [!warn] Le piège des faux positifs
> Un outil qui crie au loup pour rien finit désactivé. On trie les alertes au départ, on écrit des **fichiers de suppression versionnés et justifiés** (qui, pourquoi), et on n’ajoute un seuil bloquant qu’une fois le bruit maîtrisé.

> [!exam] À retenir
> - Ordre : secrets → SAST → SBOM/SCA → build durci → vérif. binaire → signature → publication → audit.
> - Options clés : canari, FORTIFY, PIE/ASLR, RELRO, NX ; sur MCU : canaris + MPU + TrustZone.
> - Build reproductible : digest, `SOURCE_DATE_EPOCH`, `-ffile-prefix-map`, comparaison de deux builds.
> - Signature : clé dans le HSM, runner sans clé, JWT/OIDC + tag, journal, hiérarchie de clés ; provenance in-toto/SLSA.
