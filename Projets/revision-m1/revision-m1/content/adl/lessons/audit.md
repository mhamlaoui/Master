## Pourquoi un audit après le pipeline ?

Le pipeline lit le code et vérifie le binaire, mais il ne l’a pas encore **fait tourner** face à des entrées hostiles. L’audit **dynamique** exécute le firmware (de préférence en **émulation**, sans matériel) et l’attaque comme le ferait un adversaire : il trouve ce que l’analyse statique ne voit pas (plantage sur une trame bizarre, service réseau oublié, mot de passe par défaut).

> [!ex] Le contrôle technique
> Le pipeline, c’est vérifier sur plan que la voiture a des freins. L’audit, c’est la faire rouler sur un banc et freiner fort.

## La méthode : OWASP FSTM

L’OWASP *Firmware Security Testing Methodology* découpe l’audit en neuf étapes :

1. **Collecte d’informations** : documentation, composants, licences.
2. **Obtention du firmware** : ici, la sortie du pipeline (en audit externe : extraction de la flash).
3. **Analyse du firmware** : format, **entropie** (une zone très aléatoire = compressée ou chiffrée).
4. **Extraction** du système de fichiers.
5. **Analyse statique** du contenu extrait (fichiers de config, binaires, mots de passe).
6. **Émulation**.
7. **Analyse dynamique** : réseau, services, fuzzing.
8. **Analyse à l’exécution** : débogage.
9. **Preuve de concept** : démontrer qu’une faille est réelle (dans notre cadre : sur nos propres firmwares de test).

## Analyser le binaire

| Outil | Usage |
|---|---|
| **binwalk** (v3, en Rust) | identifier et extraire les sections, mesurer l’entropie |
| **unblob** | extracteur moderne, plus fiable sur les gros firmwares |
| **EMBA** | analyseur tout-en-un : extraction, CVE, mots de passe, binaires faibles, SBOM, émulation — **le candidat idéal pour l’audit automatisé** |
| **FACT** | plateforme web d’analyse et de **comparaison entre versions** |
| **Ghidra** | rétro-ingénierie (ARM, RISC-V, Xtensa via plugin), scriptable en *headless* pour la CI |
| radare2 / rizin, Cutter | alternatives légères |

```bash
binwalk -E firmware.bin            # courbe d'entropie : chiffré ? compressé ?
unblob -e extrait/ firmware.bin    # extraction récursive du système de fichiers
grep -r "root:" extrait/*/etc/shadow 2>/dev/null   # compte root avec mot de passe ?
```

## Émuler

**Linux embarqué** (Raspberry Pi, Buildroot) : on démarre l’image sur une machine virtuelle ARM générique.

```bash
# Image Buildroot ARM64 dans QEMU, SSH de la VM redirigé sur le port 2222 de l'hôte
qemu-system-aarch64 -M virt -cpu cortex-a53 -m 512M -nographic \
  -kernel output/images/Image \
  -drive file=output/images/rootfs.ext4,if=virtio,format=raw \
  -append "root=/dev/vda console=ttyAMA0" \
  -netdev user,id=net0,hostfwd=tcp::2222-:22 \
  -device virtio-net-device,netdev=net0
```

Pour un seul binaire : `qemu-user-static` + `chroot` dans le système de fichiers extrait. Pour des firmwares de routeurs : **FirmAE** automatise l’environnement réseau.

**RTOS et bare-metal**

- **Zephyr `native_sim`** : le firmware est compilé comme un **programme Linux** ; on peut alors utiliser les *sanitizers* (ASan, UBSan) et libFuzzer. C’est **le levier le plus rentable** du projet. Cibles QEMU aussi : `qemu_cortex_m3`, `qemu_x86`, `qemu_riscv32`.
- **FreeRTOS** : port POSIX (simulateur Linux) et démo QEMU `mps2-an385`.
- **ESP32** : fork QEMU d’Espressif (ESP32, ESP32-C3), émulation partielle (pas de Wi-Fi).
- **Renode** : émule des **cartes entières** avec leurs périphériques, scripts `.resc`, tests automatiques avec Robot Framework — très adapté à la CI.

> [!def] Sanitizer
> Instrumentation ajoutée par le compilateur qui **détecte à l’exécution** une erreur mémoire (ASan : lecture hors tableau, *use-after-free*) ou un comportement indéfini (UBSan : débordement d’entier signé) et arrête le programme avec un rapport précis, au lieu de laisser la corruption passer silencieusement.

## Fuzzer

> [!def] Fuzzing
> Envoyer **automatiquement** des millions d’entrées générées et mutées à un programme, en gardant celles qui explorent du **code nouveau**, jusqu’à provoquer un plantage. Chaque plantage est un bug réel, avec l’entrée qui le reproduit.

| Outil | Cible |
|---|---|
| **libFuzzer** + sanitizers | code compilable en natif (Zephyr `native_sim`, bibliothèques) |
| **AFL++** (modes QEMU, Unicorn) | binaires sans source ou fonctions isolées (parseurs) |
| **Boofuzz** | protocoles réseau (MQTT, CoAP, HTTP embarqué) |
| Fuzzware, Hoedur | fuzzing re-hébergé de firmwares MCU (recherche) |

```mermaid
%% La boucle du fuzzer guidé par la couverture : il garde les entrées qui font découvrir du code nouveau
flowchart LR
  A[Corpus<br/>d’entrées]:::acc --> B[Muter une entrée<br/>bits, octets, blocs]
  B --> C[Exécuter le harnais<br/>avec ASan]
  C -->|code nouveau atteint| A
  C -->|rien de nouveau| B
  C -->|plantage| D[crash-xxxx<br/>entrée qui reproduit le bug]:::ko
  classDef acc fill:#fffff6,stroke:#00000e
  classDef ko fill:#fffff8,stroke:#000010
```

Le principe : écrire un **harnais**, une petite fonction qui reçoit les octets du fuzzer et les donne à la fonction testée.

```c
// fuzz_parseur.c : harnais libFuzzer pour le parseur de trames TLV
#include <stdint.h>
#include <stddef.h>
#include "parseur.h"   // int parse_tlv(const uint8_t *buf, size_t len, tlv_t *out);

// Appelée des millions de fois par libFuzzer avec des données différentes
int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {
    tlv_t resultat;
    parse_tlv(data, size, &resultat);   // ASan signale tout accès hors limites
    return 0;                            // 0 = entrée traitée, on continue
}
```

```bash
clang -g -O1 -fsanitize=fuzzer,address fuzz_parseur.c parseur.c -o fuzz_parseur
./fuzz_parseur -max_total_time=600 corpus/     # 10 minutes ; crash-* = entrée fautive
```

> [!tip] Le fuzzing ne termine jamais
> En pratique : une **courte session** (5–15 min) dans chaque pipeline pour les régressions, et une **campagne longue** la nuit, avec un **corpus conservé** d’une exécution à l’autre. Chaque crash corrigé rejoint le corpus : il ne reviendra pas.

**Services réseau de l’image émulée** : scan des ports ouverts de **notre** VM (Nmap) pour vérifier qu’aucun service inattendu (telnet…) n’écoute, `testssl.sh` pour la configuration TLS, OWASP ZAP pour une interface web d’administration.

## Tester la chaîne de confiance

Les protections du chapitre *Secure boot* doivent être **prouvées**, pas supposées :

| Test | Résultat attendu |
|---|---|
| firmware **non signé** | refus de démarrer |
| firmware signé puis **modifié d’un octet** | refus (signature invalide) |
| firmware signé avec une **autre clé** | refus |
| **ancienne** version correctement signée | refus (anti-rollback) |
| mise à jour **interrompue** (coupure) | retour automatique à l’image précédente (A/B) |
| port **JTAG/SWD** en production | verrouillé |

## Le banc matériel (HIL)

L’émulation ne couvre pas tout (radio, eFuses, timings). Le dernier étage, *Hardware-in-the-Loop* :

- un Raspberry Pi « contrôleur » relié aux cartes (ESP32, STM32) en USB et UART ;
- flashage automatisé (`esptool`, `openocd`, `west flash`) ;
- hub USB pilotable (`uhubctl`) ou relais pour redémarrer les cartes ;
- les tests du tableau ci-dessus, cette fois sur le vrai matériel ;
- **LAVA** (Linaro) pour orchestrer un vrai laboratoire de cartes si l’ambition grandit.

## Rendre compte

Tous les résultats (SARIF, rapports EMBA, crashs) sont importés dans **DefectDojo**, qui déduplique, suit chaque vulnérabilité jusqu’à sa correction et produit les **métriques** du rapport final : vulnérabilités détectées par étape, faux positifs, durée du pipeline, couverture du fuzzing. Chaque vulnérabilité confirmée **remonte à la conception** : nouvelle menace dans le modèle, nouvelle exigence, nouveau test.

> [!exam] À retenir
> - FSTM : collecte → obtention → analyse → extraction → statique → émulation → dynamique → exécution → preuve.
> - EMBA pour l’audit automatisé ; binwalk/unblob pour extraire ; Ghidra pour comprendre.
> - Zephyr `native_sim` + libFuzzer + ASan = le meilleur rapport effort/résultat.
> - Tester la chaîne de confiance : non signé, modifié, autre clé, rollback, coupure, JTAG.
