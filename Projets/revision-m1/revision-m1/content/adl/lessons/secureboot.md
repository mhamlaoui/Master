## Le problème : qui garantit que le code est le bon ?

Un objet IoT exécute ce qu’il trouve dans sa flash. Si un attaquant y écrit son propre firmware (par le port série, une mise à jour piégée, une faille), l’objet l’exécutera sans broncher. Le **démarrage sécurisé** (*secure boot*) impose que **chaque étape vérifie la signature de la suivante avant de lui passer la main**.

## La chaîne de confiance

```svg Chaîne de confiance : la ROM, immuable, vérifie le bootloader, qui vérifie le firmware ; une signature invalide arrête le démarrage
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 155" width="860"><defs><marker id="ah-adl4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="170" height="70" rx="8" class="warn"/><text x="105.0" y="64" text-anchor="middle">ROM + clé en eFuse</text><text x="105.0" y="86" text-anchor="middle" class="small">racine de confiance</text><path d="M190,75 L228,75" class="ln" marker-end="url(#ah-adl4)"/><text x="209" y="66" text-anchor="middle" class="small">vérifie</text><rect x="230" y="40" width="170" height="70" rx="8" class="box"/><text x="315.0" y="64" text-anchor="middle">Bootloader</text><text x="315.0" y="86" text-anchor="middle" class="small">1er étage</text><path d="M400,75 L438,75" class="ln" marker-end="url(#ah-adl4)"/><text x="419" y="66" text-anchor="middle" class="small">vérifie</text><rect x="440" y="40" width="170" height="70" rx="8" class="box"/><text x="525.0" y="64" text-anchor="middle">MCUboot / U-Boot</text><text x="525.0" y="86" text-anchor="middle" class="small">2e étage</text><path d="M610,75 L648,75" class="ln" marker-end="url(#ah-adl4)"/><text x="629" y="66" text-anchor="middle" class="small">vérifie</text><rect x="650" y="40" width="170" height="70" rx="8" class="ok"/><text x="735.0" y="64" text-anchor="middle">Firmware</text><text x="735.0" y="86" text-anchor="middle" class="small">noyau + rootfs</text><text x="430" y="140" text-anchor="middle" class="small">si une vérification échoue, le démarrage s’arrête : un maillon falsifié ne s’exécute jamais</text></svg>
```

1. **ROM de démarrage** : gravée dans la puce à la fabrication, **impossible à modifier**. C’est la **racine de confiance** (*root of trust*).
2. Elle contient (ou lit dans des eFuses) l’empreinte de la **clé publique** autorisée, et vérifie la signature du **bootloader**.
3. Le bootloader (par ex. **MCUboot**) vérifie à son tour la signature du **firmware applicatif**.
4. Si une seule vérification échoue : on **refuse de démarrer** (ou on revient à l’ancienne image).

> [!ex] Les relais de confiance
> Le directeur (ROM) connaît personnellement le chef d’équipe (bootloader) et vérifie son badge ; le chef d’équipe vérifie ensuite le badge de chaque ouvrier (firmware). Personne n’entre sans badge valide, et le directeur, lui, ne peut pas être remplacé.

> [!def] eFuse
> Fusible électronique à **écriture unique** : un bit passe de 0 à 1 et ne revient jamais. On s’en sert pour stocker l’empreinte de la clé publique, activer définitivement le secure boot, ou mémoriser le compteur anti-rollback. **Irréversible** : une erreur peut « briquer » la carte, d’où l’intérêt de l’émulation avant le matériel.

## Les protections complémentaires

| Protection | Contre quoi | Idée |
|---|---|---|
| **signature** + secure boot | firmware modifié ou étranger (T, S) | vérifier avant d’exécuter |
| **chiffrement de la flash** | lecture du firmware et des secrets (I) | la flash ne contient que du chiffré ; la clé reste dans la puce |
| **anti-rollback** | retour à une vieille version vulnérable | compteur de version en eFuse, une version inférieure est refusée |
| **désactivation du debug** (JTAG/SWD) | lecture/écriture directe de la mémoire | fusibles de verrouillage en production |
| **stockage sécurisé des clés** | vol de clés de l’appareil | élément sécurisé, TPM, TrustZone |

> [!warn] Signature ≠ chiffrement
> La signature prouve **qui** a produit le firmware et qu’il n’a pas été **modifié** ; elle ne le cache pas. Le chiffrement le **cache**, mais ne prouve rien sur son origine. Il faut souvent les deux.

## Selon la cible

| Cible | Racine de confiance | Mise en œuvre |
|---|---|---|
| **ESP32** (ESP-IDF) | ROM + eFuses | *Secure Boot V2* (RSA-3072 ou ECDSA), *Flash Encryption* (AES-XTS), version anti-rollback en eFuse |
| **STM32 / Zephyr** | ROM + option bytes (RDP), TrustZone sur certains | **MCUboot** comme bootloader, images signées avec `imgtool` |
| **Raspberry Pi** (Linux, Buildroot) | Pi 4/5 : EEPROM signée (*secure boot* via `rpi-eeprom` / `rpi-sb-provisioner`) | boot signé puis vérification du noyau ; côté Linux : **dm-verity** pour l’intégrité du système de fichiers |
| **QEMU** | simulée | idéal pour tester sans risque de briquer : on vérifie que l’image altérée est refusée |

```bash
# MCUboot : signer une image Zephyr avec imgtool (clé ECDSA P-256 de test)
imgtool keygen -k cle-test.pem -t ecdsa-p256
imgtool sign --key cle-test.pem --version 1.2.0 \
       --header-size 0x200 --slot-size 0x60000 --pad-header \
       zephyr.bin zephyr.signed.bin
imgtool verify --key cle-test.pem zephyr.signed.bin   # doit répondre OK
```

> [!tip] Clé de test ≠ clé de production
> Les exemples utilisent une clé générée sur place. En production, la clé privée vit dans le HSM et ne sort jamais : seul le service de signature y accède.

## Les mises à jour (OTA)

Un objet qui ne se met pas à jour reste vulnérable pour toujours ; une mise à jour mal faite peut le tuer ou l’ouvrir à un attaquant. La solution classique est le **schéma A/B** :

```svg Mise à jour A/B : on écrit la nouvelle version dans l’emplacement inactif, on la vérifie, on bascule, et on revient en arrière si elle ne démarre pas
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 200" width="820"><defs><marker id="ah-adl8" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="180" height="60" rx="6" class="ok"/><text x="110" y="66" text-anchor="middle">slot A : v1.2</text><text x="110" y="86" text-anchor="middle" class="small t-ok">actif</text><rect x="20" y="120" width="180" height="60" rx="6" class="box2"/><text x="110" y="146" text-anchor="middle">slot B : v1.3</text><text x="110" y="166" text-anchor="middle" class="small">en écriture</text><rect x="260" y="70" width="220" height="90" rx="8" class="acc"/><text x="370.0" y="94" text-anchor="middle">le bootloader vérifie B</text><text x="370.0" y="116" text-anchor="middle" class="small">signature, version > v1.2,</text><text x="370.0" y="134" text-anchor="middle" class="small">empreinte</text><path d="M200,150 L258,125" class="ln" marker-end="url(#ah-adl8)"/><path d="M480,95 L538,70" class="ln" marker-end="url(#ah-adl8)"/><path d="M480,135 L538,160" class="ln" marker-end="url(#ah-adl8)"/><rect x="540" y="45" width="260" height="44" rx="6" class="ok"/><text x="670" y="72" text-anchor="middle" class="small">tout est bon : B devient actif</text><rect x="540" y="140" width="260" height="44" rx="6" class="ko"/><text x="670" y="167" text-anchor="middle" class="small">échec ou coupure : on reste sur A</text></svg>
```

1. L’objet tourne sur l’emplacement **A** ; la mise à jour est écrite dans **B**.
2. Le bootloader vérifie la **signature** et la **version** de B.
3. Au redémarrage, on essaie B ; si l’application confirme qu’elle marche (*confirm*), B devient la référence.
4. Sinon (plantage, watchdog), on **revient à A** automatiquement.

Pour des flottes entières, des cadres comme **TUF** (*The Update Framework*) et **Uptane** (automobile) protègent aussi le **serveur** de mise à jour : plusieurs clés avec des rôles séparés, métadonnées signées et datées, pour qu’un seul serveur compromis ne suffise pas à pousser une image malveillante.

> [!exam] À retenir
> - Racine de confiance = ROM immuable ; chaque étape vérifie la suivante.
> - eFuses : écriture unique (clé publique, activation, anti-rollback).
> - Signature (origine + intégrité) ≠ chiffrement de flash (confidentialité).
> - OTA A/B avec vérification, confirmation et retour arrière ; TUF/Uptane côté serveur.
