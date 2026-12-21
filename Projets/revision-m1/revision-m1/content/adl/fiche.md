### Vocabulaire de sécurité

| Terme | Sens |
|---|---|
| CVE | identifiant d'une faille **connue** (CVE-2021-44228) |
| CWE | **type** de faiblesse (CWE-787 : écriture hors limites) |
| CVSS | note de gravité de 0 à 10 |
| SBOM | inventaire des composants d'un logiciel (SPDX, CycloneDX) |
| SAST / DAST / SCA | analyse statique du code / dynamique (en exécution) / des dépendances |
| SARIF | format JSON commun des résultats d'analyse |

**Triade CIA** : Confidentialité, Intégrité, Disponibilité. Hachage → intégrité ; chiffrement symétrique (AES) → confidentialité ; signature (clé privée pour signer, publique pour vérifier) → origine et intégrité.

### Modélisation des menaces

Quatre questions : sur quoi travaille-t-on (DFD) ? qu'est-ce qui peut mal tourner (STRIDE) ? que fait-on contre (exigences testables) ? a-t-on bien travaillé (tests, audit) ?

| STRIDE | Propriété attaquée |
|---|---|
| **S**poofing (usurpation) | authentification |
| **T**ampering (altération) | intégrité |
| **R**epudiation (répudiation) | traçabilité (non-répudiation) |
| **I**nformation disclosure (fuite) | confidentialité |
| **D**enial of service | disponibilité |
| **E**levation of privilege | autorisation |

DFD : entités externes, processus, stockages, flux ; les **frontières de confiance** sont l'endroit où chercher. Risque = probabilité × impact ; réduire, transférer, éviter ou accepter (documenté).

### Pipeline DevSecOps (ordre des stages)

1. **Conception** : modèle de menaces (pytm) à jour.
2. **Analyse** : secrets (gitleaks), SAST (cppcheck, semgrep, règles maison), SBOM + CVE (syft, grype / trivy).
3. **Build** durci (canaris, FORTIFY, MPU, debug désactivé), toolchain figée par empreinte, build reproductible.
4. **Signature** : uniquement sur tag, clé privée dans un service ou un HSM (jamais dans le dépôt), jeton OIDC du pipeline.
5. **Audit dynamique** : émulation (QEMU, Renode), fuzzing, tests de scénarios d'attaque.

Quality gate = condition de passage ; rapports gardés en artefacts (`when: always`).

```text
cosign generate-key-pair
cosign sign-blob --key cosign.key --output-signature sbom.sig sbom.cdx.json
cosign verify-blob --key cosign.pub --signature sbom.sig sbom.cdx.json
```

Provenance : attestation in-toto, niveaux SLSA (`cosign attest`).

### Conteneurs et k3s

Dockerfile durci : multi-étapes, image minimale figée par `@sha256:…`, `USER` non root. `securityContext` : `runAsNonRoot: true`, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `capabilities.drop: [ALL]`, `seccompProfile: RuntimeDefault`, limites CPU/mémoire. Kubernetes : pod, namespace, Deployment, Service/Ingress, Secret, RBAC, NetworkPolicy.

### Secure boot et mises à jour

Chaîne de confiance : ROM (immuable) → bootloader vérifié → firmware vérifié ; chaque étage vérifie la **signature** du suivant avant de l'exécuter. Compléments : chiffrement de la flash, **anti-rollback** (compteur de version en eFuse), désactivation de JTAG/SWD, stockage sécurisé des clés (élément sécurisé, TPM, TrustZone). ESP32 : Secure Boot V2 + Flash Encryption ; STM32 / Zephyr : MCUboot (images signées, slots A/B, retour arrière si la nouvelle image ne démarre pas). Ed25519 : signature simple et déterministe (MCUboot, TUF, cosign).
