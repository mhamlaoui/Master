## Démontrer que ça marche

Une plateforme de sécurité se juge sur une démonstration : on lui donne un firmware **volontairement vulnérable**, elle doit le **bloquer** ; on corrige, elle doit le **laisser passer**, le signer, et l’audit doit confirmer. On prévoit **trois scénarios**, un par environnement d’exécution (les trois cibles de l’architecture).

## Scénario 1 — Capteur ESP32 (FreeRTOS, ESP-IDF)

- **Fonction** : mesure de température publiée en MQTT/TLS.
- **Failles injectées** : identifiant Wi-Fi **codé en dur** ; `sprintf` non borné dans le parseur de configuration.
- **Détection attendue** : gitleaks (secret), Semgrep/cppcheck (fonction dangereuse), fuzzing du parseur (crash).
- **Démonstration finale** : Secure Boot V2 + Flash Encryption en mode développement ; la carte **refuse** un firmware non signé.

```c
// Version vulnérable (à faire détecter)
#define WIFI_PASS "MotDePasse123"                 // gitleaks : secret dans le code
void lire_config(const char *nom, char *sortie) {
    sprintf(sortie, "capteur-%s", nom);           // semgrep : aucune limite de taille
}

// Version corrigée (doit passer le pipeline)
void lire_config(const char *nom, char *sortie, size_t taille) {
    snprintf(sortie, taille, "capteur-%s", nom);  // jamais plus de « taille » octets
}
// Le mot de passe Wi-Fi est provisionné dans la NVS chiffrée, pas dans le code
```

## Scénario 2 — Passerelle Raspberry Pi (Linux, Buildroot)

- **Fonction** : passerelle MQTT avec interface web d’administration.
- **Failles injectées** : bibliothèque en version vulnérable, mot de passe root par défaut, service **telnet** actif, binaire compilé **sans PIE**.
- **Détection attendue** : SBOM + Dependency-Track (CVE), EMBA (mot de passe, services, checksec), scan des ports de l’image émulée dans QEMU.
- **Démonstration finale** : mise à jour **A/B signée** (RAUC ou SWUpdate) ; une mise à jour falsifiée est **rejetée**.

## Scénario 3 — Nœud Zephyr (RTOS) / bare-metal

- **Fonction** : décodage d’un protocole binaire (trames TLV ou CoAP).
- **Faille injectée** : **débordement d’entier** dans le calcul de longueur.
- **Détection attendue** : libFuzzer + ASan sous `native_sim`, clang-tidy.
- **Démonstration finale** : MCUboot avec **anti-rollback** (`--security-counter`), démarrage signé émulé sous Renode.

```c
// Le piège : len1 + len2 peut « faire le tour » des 16 bits et devenir petit
uint16_t total = len1 + len2;            // 65 000 + 1 000 → 464 !
if (total <= sizeof(tampon)) {           // le test passe…
    memcpy(tampon, a, len1);             // …mais on copie 65 000 octets : débordement
}

// Correction : vérifier chaque longueur AVANT de les additionner
if (len1 > sizeof(tampon) || len2 > sizeof(tampon) - len1) return ERREUR;
```

> [!tip] Commencer par Zephyr
> Le scénario 3 est le plus simple à émuler entièrement (`native_sim`, QEMU, Renode). Livrer **un** scénario de bout en bout qui fonctionne avant d’élargir aux deux autres.

## Comparaison des trois scénarios

| | ESP32 | Raspberry Pi | Zephyr |
|---|---|---|---|
| système | FreeRTOS (ESP-IDF) | Linux (Buildroot) | RTOS / bare-metal |
| faille phare | secret + `sprintf` | CVE + config par défaut | débordement d’entier |
| outil qui détecte | gitleaks, Semgrep | Dependency-Track, EMBA | libFuzzer + ASan |
| protection démontrée | Secure Boot V2, Flash Encryption | mise à jour A/B signée | MCUboot anti-rollback |
| émulation | partielle (QEMU Espressif) | QEMU `virt` | complète |

## Risques du projet et parades

| Risque | Parade |
|---|---|
| builds Yocto trop longs (heures) | Buildroot pour la démo, cache partagé |
| pas de HSM disponible | **SoftHSM2** (même interface PKCS#11), ou le TPM 2.0 du serveur ; documenter l’écart |
| émulation ESP32 incomplète | fuzzer la logique applicative en natif, banc matériel pour le reste |
| bruit des outils (faux positifs) | tri initial, fichiers de suppression versionnés et justifiés, VEX |
| Internet restreint au datacenter | miroirs locaux (apt, PyPI, proxy de registre Docker, miroir Git des SDK) |
| ambition trop large | un scénario de bout en bout **avant** d’élargir |

## Les livrables

- **Dossier d’architecture** : schémas, segmentation, flux, choix justifiés.
- **Modèles de menaces** (plateforme + chaque scénario), versionnés.
- **Code** d’infrastructure (Ansible/Terraform) et des pipelines.
- **Procédures** : gestion des clés (génération, sauvegarde, révocation), réponse à incident, divulgation de vulnérabilités.
- **Rapport de résultats avec métriques** : vulnérabilités détectées par étape, faux positifs, durée du pipeline, couverture du fuzzing.
- **Démonstration** des trois scénarios.

## Et l’IA ?

Une piste optionnelle : un assistant (LLM local, auto-hébergé pour ne pas faire sortir le code) qui **résume** les rapports, propose un **tri** des alertes ou une première **correction**. Avec des garde-fous : il ne valide jamais seul une quality gate, ses propositions passent par une merge request relue par un humain, et il n’a **aucun accès** aux clés ni au service de signature.

## Les erreurs à éviter

- Chercher l’outil parfait au lieu d’avancer avec un outil raisonnable.
- Ajouter des seuils bloquants avant d’avoir maîtrisé le bruit : l’équipe finit par tout désactiver.
- Laisser un runner accéder à la clé de signature « pour simplifier ».
- Oublier de sécuriser la plateforme elle-même.
- Activer des eFuses sur une carte avant d’avoir validé en émulation : c’est irréversible.
- Ne pas mesurer : sans métriques, impossible de prouver que la plateforme apporte quelque chose.

## Glossaire express

| Terme | En une ligne |
|---|---|
| A/B | deux emplacements de firmware, retour arrière possible |
| ASan | détecteur d’erreurs mémoire à l’exécution |
| CRA | règlement européen imposant la sécurité des produits connectés |
| DFD | diagramme de flux de données du modèle de menaces |
| eFuse | bit gravable une seule fois |
| HSM | boîtier qui garde les clés et signe sans les révéler |
| OIDC/JWT | jeton signé prouvant l’identité d’un job CI |
| quality gate | condition bloquante du pipeline |
| SAST / SCA | analyse du code / analyse des dépendances |
| SBOM | liste des composants d’un logiciel |
| SLSA / in-toto | provenance vérifiable de la construction |
| STRIDE | six catégories de menaces |
| VEX | déclaration qu’une CVE n’est pas exploitable chez nous |

> [!exam] À retenir
> - 3 scénarios, une faille injectée chacun, un outil qui la détecte, une protection démontrée.
> - Critère de réussite : vulnérable bloqué, corrigé validé + signé + résiste à l’audit.
> - Un scénario de bout en bout d’abord (Zephyr), puis élargir ; mesurer tout.
