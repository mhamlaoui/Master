@@ ch=projet
Le projet en une phrase
@back
Une plateforme **libre et auto-hébergée** (Proxmox, 3iL) qui industrialise le cycle de vie sécurisé d’un firmware IoT : **conception** (menaces), **réalisation** (pipeline CI/CD), **audit** (émulation, fuzzing).

@@ ch=projet
Critère de réussite
@back
Un firmware **vulnérable est bloqué** par le pipeline ; sa version **corrigée** est validée, **signée** et **résiste à l’audit**.

@@ ch=projet
Les rôles du groupe
@back
Lucas : infrastructure · **Gabriel : pipeline CI/CD** · Léonie : cibles et compilation · Fabien : sécurité et audit.

@@ ch=embarque
Les trois cibles
@back
ESP32 : FreeRTOS / ESP-IDF · Raspberry Pi : Linux / Buildroot · Zephyr / QEMU : RTOS et bare-metal.

@@ ch=embarque
Compilation croisée
@back
Compiler sur une machine (x86) du code pour une autre architecture (ARM, Xtensa, RISC-V) avec une toolchain dédiée (`arm-none-eabi-gcc`).

@@ ch=securite
CVE · CWE · CVSS
@back
**CVE** : une vulnérabilité précise recensée · **CWE** : la catégorie de faiblesse · **CVSS** : le score de gravité (0–10).

@@ ch=securite
Signature numérique
@back
Hash du firmware chiffré avec la **clé privée** (dans le HSM) ; l’objet vérifie avec la **clé publique**. Prouve l’origine et l’intégrité, pas la confidentialité.

@@ ch=devsecops
Vocabulaire CI/CD
@back
pipeline · stage · job · **runner** (exécute) · **artefact** (produit) · **quality gate** (bloque).

@@ ch=devsecops
k3s en 5 mots
@back
**pod** (un par job, jetable) · **namespace** (zone) · **RBAC** (qui fait quoi) · **NetworkPolicy** (qui parle à qui) · **Secret**.

@@ ch=architecture
Les 5 zones
@back
développement · compilation (pas de clé) · **signature** (HSM, la plus protégée) · publication · **audit** (isolée, sans Internet).

@@ ch=architecture
Les 4 VLAN
@back
admin (bastion/VPN) · CI (proxy filtrant) · confiance (Vault + signer, aucune sortie) · audit (totalement isolé).

@@ ch=menaces
Les 4 questions de Shostack
@back
1. Sur quoi travaille-t-on ? 2. Qu’est-ce qui peut mal tourner ? 3. Que fait-on contre ? 4. A-t-on bien travaillé ?

@@ ch=menaces
STRIDE
@back
**S**poofing → authentification · **T**ampering → intégrité · **R**epudiation → traçabilité · **I**nformation disclosure → confidentialité · **D**enial of service → disponibilité · **E**levation of privilege → autorisation.

@@ ch=menaces
Traçabilité
@back
Menace → **exigence testable** → **test automatique** (pipeline ou audit). Ex. : firmware modifié → « ne démarre que signé » → image altérée refusée sous QEMU.

@@ ch=secureboot
Chaîne de confiance
@back
ROM (immuable, racine) → vérifie le **bootloader** → vérifie le **firmware**. Un échec = refus de démarrer.

@@ ch=secureboot
eFuse
@back
Bit à **écriture unique** : empreinte de la clé publique, activation du secure boot, compteur **anti-rollback**. Irréversible.

@@ ch=secureboot
OTA A/B
@back
Écrire dans l’emplacement inactif → vérifier signature + version → basculer → confirmer, sinon **retour automatique** à l’ancien.

@@ ch=pipeline
Les 8 étapes
@back
secrets → SAST → SBOM/SCA → build durci → vérif. binaire → **signature** (tag) → publication → audit.

@@ ch=pipeline
Options de durcissement
@back
`-fstack-protector-strong` (canari) · `-D_FORTIFY_SOURCE=3 -O2` · `-fPIE -pie` (ASLR) · `-Wl,-z,relro,-z,now` · `-Wl,-z,noexecstack` (NX) · `-Werror`.

@@ ch=pipeline
Build reproductible
@back
Image par **digest** · `SOURCE_DATE_EPOCH` · `-ffile-prefix-map` · archives triées · deux builds comparés (diffoscope).

@@ ch=pipeline
Architecture de signature
@back
Clé **née dans le HSM**, non exportable · runner sans clé (envoie un hash) · JWT/OIDC + tag vérifiés · journal · hiérarchie (racine hors ligne).

@@ ch=pipeline
Quality gates types
@back
0 secret · 0 alerte SAST haute · 0 CVE critique sans VEX · protections checksec présentes · 0 crash au fuzzing de régression.

@@ ch=audit
OWASP FSTM
@back
collecte · obtention · analyse · extraction · statique · **émulation** · dynamique · exécution · preuve de concept.

@@ ch=audit
Le levier le plus rentable
@back
Zephyr **native_sim** : firmware compilé comme programme Linux → **ASan/UBSan + libFuzzer**.

@@ ch=audit
Tests de la chaîne de confiance
@back
non signé · modifié d’un octet · autre clé · ancienne version (rollback) · coupure pendant la MAJ · JTAG verrouillé.

@@ ch=scenarios
Les 3 scénarios
@back
ESP32 : secret + `sprintf` → gitleaks/Semgrep, Secure Boot V2 · RPi : CVE + telnet + pas de PIE → Dependency-Track/EMBA, A/B signé · Zephyr : débordement d’entier → libFuzzer+ASan, MCUboot anti-rollback.

