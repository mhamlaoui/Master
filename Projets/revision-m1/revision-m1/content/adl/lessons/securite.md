## Pourquoi ce chapitre ?

Le pipeline existe pour empêcher des failles précises et pour **signer** les firmwares. Il faut donc savoir nommer ce qu’on protège, reconnaître les failles classiques et comprendre la cryptographie qu’on utilise (sans l’inventer).

## Le vocabulaire de base

> [!ex] La porte d’une maison
> **Actif** : ce qu’on protège (les bijoux). **Menace** : ce qui pourrait nuire (un cambrioleur). **Vulnérabilité** : un point faible (une serrure facile à crocheter). **Attaque** : la menace exploite la vulnérabilité. **Risque** : probabilité × gravité. **Contre-mesure** : une meilleure serrure, une alarme.

| Sigle | Sens | Exemple |
|---|---|---|
| **CVE** | identifiant public d’une faille **connue** | CVE-2021-44228 |
| **CWE** | **type** de faiblesse (une CVE en est souvent un cas concret) | CWE-787, écriture hors limites |
| **CVSS** | note de gravité de 0 à 10 | 10 = critique |

## La triade CIA

| Propriété | Signification | Atteinte typique |
|---|---|---|
| **Confidentialité** | seules les personnes autorisées voient l’information | vol de la clé Wi-Fi stockée dans l’appareil |
| **Intégrité** | rien n’est modifié en cachette | firmware remplacé par une version piégée |
| **Disponibilité** | le service fonctionne quand on en a besoin | appareil rendu inutilisable (déni de service) |

On y ajoute l’**authenticité** (« c’est bien lui ») et la **non-répudiation** (« il ne peut pas nier »).

**Pourquoi l’IoT est une cible facile** : accès **physique** (on ouvre le boîtier, on branche des câbles), **longue durée de vie**, peu de **ressources** pour des protections lourdes, mises à jour **difficiles**, et **chaîne d’approvisionnement** : une faille dans une bibliothèque tierce devient la nôtre.

## Les failles classiques d’un firmware

### 1. Les secrets codés en dur

```c
// MAUVAIS : le mot de passe est dans le programme, identique sur tous les appareils,
// et lisible par quiconque récupère le firmware (strings firmware.bin).
const char *WIFI_PASSWORD = "admin1234";

// MIEUX : un secret propre à chaque appareil, injecté à la fabrication
// et stocké dans une zone protégée, jamais dans le code source.
const char *wifi_password = lire_secret_depuis_stockage_protege();
```

### 2. Le débordement de tampon (*buffer overflow*)

**La** grande famille de failles du C : le langage ne vérifie pas qu’on reste dans les limites d’une zone mémoire. *Un litre d’eau versé dans un verre de 20 cl : le reste coule sur la table.* En mémoire, le surplus écrase les variables voisines, et surtout l’**adresse de retour** de la fonction : l’attaquant choisit alors où le programme continue.

```c
#include <stdio.h>
#include <string.h>

// VULNÉRABLE : strcpy copie sans vérifier la taille
void saluer_vulnerable(const char *nom) {
    char tampon[16];                 // 16 octets réservés
    strcpy(tampon, nom);             // si nom fait 40 caractères : débordement
    printf("Bonjour %s\n", tampon);
}

// CORRIGÉ : snprintf ne dépasse jamais la taille donnée
void saluer_corrige(const char *nom) {
    char tampon[16];
    snprintf(tampon, sizeof(tampon), "%s", nom);   // tronque à 15 caractères + '\0'
    printf("Bonjour %s\n", tampon);
}
```

```svg La pile d’une fonction : sans protection, le débordement atteint l’adresse de retour ; avec un canari, sa modification est détectée avant le retour
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 175" width="680"><text x="120" y="22" text-anchor="middle" class="small t-acc">sans protection</text><rect x="20" y="34" width="200" height="34" rx="0" class="ko"/><text x="120" y="56" text-anchor="middle" class="small mono">adresse de retour</text><rect x="20" y="68" width="200" height="34" rx="0" class="box"/><text x="120" y="90" text-anchor="middle" class="small mono">variables locales</text><rect x="20" y="102" width="200" height="34" rx="0" class="warn"/><text x="120" y="124" text-anchor="middle" class="small mono">tampon[16]  ← AAAA…</text><text x="120" y="158" text-anchor="middle" class="small t-ko">le débordement écrase le retour</text><text x="400" y="22" text-anchor="middle" class="small t-acc">avec -fstack-protector-strong</text><rect x="300" y="34" width="200" height="34" rx="0" class="box"/><text x="400" y="56" text-anchor="middle" class="small mono">adresse de retour</text><rect x="300" y="68" width="200" height="34" rx="0" class="ok"/><text x="400" y="90" text-anchor="middle" class="small mono">canari 0x5a3c…</text><rect x="300" y="102" width="200" height="34" rx="0" class="warn"/><text x="400" y="124" text-anchor="middle" class="small mono">tampon[16]  ← AAAA…</text><text x="400" y="158" text-anchor="middle" class="small t-ok">canari modifié → arrêt du programme</text><defs><marker id="adl-can-k" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-ko"/></marker></defs><path d="M560,120 L560,48" class="ln-ko" style="stroke-width:2.5" marker-end="url(#adl-can-k)"/><text x="580" y="90" text-anchor="start" class="small">sens du</text><text x="580" y="106" text-anchor="start" class="small">débordement</text></svg>
```

### 3. Les autres classiques

- **ports de debug** ouverts (UART, JTAG) : une porte de service pour lire la mémoire ou prendre la main ;
- **mises à jour non signées** : l’appareil accepte un firmware piégé ;
- **bibliothèques obsolètes** avec une CVE connue ;
- **communications en clair**, lisibles ou modifiables sur le réseau ;
- **injection de commandes** : une donnée externe collée telle quelle dans une commande système.

## La cryptographie en dix minutes

Trois outils qu’on confond souvent :

| Outil | Sert à | Image |
|---|---|---|
| **hachage** (SHA-256) | vérifier l’**intégrité** : un octet change → l’empreinte change complètement, et on ne peut pas remonter au fichier | l’empreinte digitale |
| **chiffrement symétrique** (AES) | **confidentialité**, une seule clé pour chiffrer et déchiffrer ; problème : partager la clé | un cadenas, une clé |
| **chiffrement asymétrique** | une clé **publique** distribuée, une clé **privée** secrète | la boîte aux lettres : tout le monde dépose, seul le propriétaire ouvre |
| **signature** | prouver l’**origine** et l’**intégrité** : on signe avec la clé **privée**, on vérifie avec la clé **publique** | le cachet de cire du roi |

```svg Signer un firmware : la plateforme signe l’empreinte avec la clé privée ; l’appareil recalcule l’empreinte et vérifie avec la clé publique gravée dans la puce
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 245" width="800"><defs><marker id="ah-adl3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker><marker id="ah-adl3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker></defs><text x="250" y="22" text-anchor="middle" class="small t-acc">côté plateforme (une fois, à la publication)</text><rect x="20" y="40" width="130" height="50" rx="8" class="box2"/><text x="85.0" y="64" text-anchor="middle">firmware.bin</text><path d="M150,65 L198,65" class="ln" marker-end="url(#ah-adl3)"/><text x="174" y="56" text-anchor="middle" class="small">SHA-256</text><rect x="200" y="40" width="120" height="50" rx="8" class="box"/><text x="260.0" y="64" text-anchor="middle">empreinte</text><path d="M320,65 L368,65" class="ln" marker-end="url(#ah-adl3)"/><rect x="370" y="30" width="170" height="70" rx="8" class="ko"/><text x="455.0" y="54" text-anchor="middle">signer</text><text x="455.0" y="76" text-anchor="middle" class="small">avec la clé PRIVÉE (HSM)</text><path d="M540,65 L588,65" class="ln" marker-end="url(#ah-adl3)"/><rect x="590" y="40" width="190" height="50" rx="8" class="ok"/><text x="685.0" y="64" text-anchor="middle">firmware + signature</text><text x="250" y="140" text-anchor="middle" class="small t-acc">côté appareil (à chaque démarrage ou mise à jour)</text><rect x="20" y="160" width="130" height="50" rx="8" class="box2"/><text x="85.0" y="184" text-anchor="middle">image reçue</text><path d="M150,185 L198,185" class="ln" marker-end="url(#ah-adl3)"/><text x="174" y="176" text-anchor="middle" class="small">SHA-256</text><rect x="200" y="160" width="120" height="50" rx="8" class="box"/><text x="260.0" y="184" text-anchor="middle">empreinte</text><path d="M320,185 L368,185" class="ln" marker-end="url(#ah-adl3)"/><rect x="370" y="150" width="170" height="70" rx="8" class="acc"/><text x="455.0" y="174" text-anchor="middle">vérifier</text><text x="455.0" y="196" text-anchor="middle" class="small">avec la clé PUBLIQUE (eFuse)</text><path d="M540,170 L588,160" class="ln" marker-end="url(#ah-adl3)"/><path d="M540,200 L588,210" class="ln" marker-end="url(#ah-adl3)"/><rect x="590" y="140" width="190" height="34" rx="6" class="ok"/><text x="685" y="162" text-anchor="middle" class="small">valide : on démarre</text><rect x="590" y="196" width="190" height="34" rx="6" class="ko"/><text x="685" y="218" text-anchor="middle" class="small">invalide : refus</text></svg>
```

```bash
# 1. Empreinte : elle change du tout au tout si un octet change
sha256sum firmware.bin
# 2. Paire de clés sur la courbe P-256
openssl ecparam -name prime256v1 -genkey -noout -out cle_privee.pem
openssl ec -in cle_privee.pem -pubout -out cle_publique.pem
# 3. Signer : seule la clé PRIVÉE peut produire cette signature
openssl dgst -sha256 -sign cle_privee.pem -out firmware.sig firmware.bin
# 4. Vérifier avec la clé PUBLIQUE : « Verified OK » si authentique et intact
openssl dgst -sha256 -verify cle_publique.pem -signature firmware.sig firmware.bin
```

> [!warn] Ne pas confondre
> Signer un firmware ne le **cache** pas : il reste lisible. Hachage = « est-ce le même fichier ? » ; chiffrement = « personne ne peut lire » ; signature = « c’est bien nous, et rien n’a bougé ».

**Où ranger la clé privée ?** Toute la sécurité repose sur elle : si elle fuit, n’importe qui signe un firmware piégé qui paraîtra légitime. On la met dans du matériel dédié : un **HSM** (boîtier qui signe à l’intérieur sans jamais révéler la clé), un **TPM** ou une clé de sécurité type **YubiKey**, ou un coffre logiciel (**Vault**) pour les clés moins critiques.

> [!exam] À retenir
> - Menace ≠ vulnérabilité ; risque = probabilité × impact ; CVE (faille connue), CWE (type), CVSS (note).
> - CIA : confidentialité, intégrité, disponibilité (+ authenticité, non-répudiation).
> - Failles reines : secrets en dur, débordement de tampon (`strcpy` → `snprintf`), debug ouvert, mises à jour non signées, bibliothèques obsolètes.
> - Signer avec la clé **privée**, vérifier avec la **publique** ; la clé privée ne vit que dans un HSM/TPM.
> - On n’invente jamais sa crypto : Ed25519, ECDSA P-256, RSA ≥ 3072, SHA-256.
