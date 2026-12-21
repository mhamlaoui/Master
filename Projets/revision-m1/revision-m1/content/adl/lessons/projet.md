## Le projet en une phrase

**Construire une « usine » qui fabrique des firmwares d’objets connectés sûrs, et qui les attaque elle-même avant de les livrer.** Projet d’année du Master 1 CRYPTIS (Léonie Roux, Fabien Guitton, Lucas Bocquet, Gabriel Turleque ; encadrant Pierre-François Bonnefoi), hébergé au datacenter de 3iL.

Le titre complet, *Plateforme DevSecOps pour la conception, la réalisation et l’audit de firmwares IoT*, se lit mot par mot :

| Mot | En une phrase |
|---|---|
| **Plateforme** | un ensemble d’outils et de serveurs réutilisables pour plusieurs projets : une usine logicielle |
| **DevSecOps** | développement, sécurité et mise en service réunis dans une même chaîne **automatisée** |
| **Firmware** | le programme gravé dans la mémoire d’un petit appareil (caméra, thermostat, serrure), son « cerveau » |
| **IoT** | *Internet of Things*, objets du quotidien reliés à un réseau |
| **Conception, réalisation, audit** | on imagine le produit en pensant sécurité, on le fabrique, puis on l’attaque pour vérifier qu’il résiste |
| **Security by Design** | penser la sécurité **avant** la première ligne de code, pas comme un pansement à la fin |

> [!ex] L’image à garder : une fabrique de médicaments
> Avant de produire, on étudie ce qui pourrait mal tourner (**conception**). La chaîne de production contrôle chaque étape automatiquement (**réalisation**, le pipeline). Chaque boîte reçoit un sceau infalsifiable (**signature**). Un laboratoire indépendant tente de prouver que le produit est défectueux (**audit**). Notre projet fait la même chose avec des firmwares.

## Pourquoi ce projet existe

Un firmware est un programme comme un autre, avec des circonstances aggravantes :

- il vit **longtemps** (5 à 15 ans) et il est rarement mis à jour ;
- il tourne sur du matériel **minuscule**, donc avec peu de protections ;
- l’appareil est **physiquement entre les mains de l’attaquant** (chez lui, dans la rue) ;
- il est fabriqué à des **milliers d’exemplaires identiques** : une faille trouvée une fois vaut pour tous.

> [!warn] L’exemple Mirai (2016)
> Le logiciel malveillant Mirai a pris le contrôle de centaines de milliers de caméras et de routeurs simplement en essayant des mots de passe d’usine (« admin / admin »), puis s’en est servi pour saturer de grands sites. Aucune technique sophistiquée : des appareils fabriqués sans réflexion de sécurité.

Les failles qu’on retrouve sans cesse : identifiants codés en dur, clés privées dans l’image, mises à jour sans vérification de signature, binaires compilés sans protection mémoire, bibliothèques tierces obsolètes, ports de debug (UART, JTAG) laissés ouverts. Le projet ne cherche pas à écrire **un** firmware sûr, mais la **machine** qui fait passer **n’importe quel** firmware par les mêmes contrôles, à chaque fois, sans compter sur la vigilance d’un humain.

## La feuille de route du groupe

> [!def] Objectif
> Industrialiser le cycle de vie sécurisé d’un firmware selon le principe de **Security by Design**, en gardant la maîtrise de l’infrastructure et du code source (tout est auto-hébergé, libre).

**Contexte.** Le cycle de vie d’un firmware est long, les mises à jour sont parfois complexes et une faille a un gros impact (déploiement en série). Avec le **Cyber Resilience Act**, la sécurité dès la conception et la traçabilité deviennent obligatoires ; les solutions existantes sont souvent commerciales ou éclatées en outils séparés.

| Pilier | Ce qu’on fait |
|---|---|
| **Conception** | modélisation des menaces, exigences de sécurité **testables**, choix d’architecture (secure boot, stockage des clés, mises à jour) |
| **Réalisation** | pipeline CI/CD avec points de contrôle : détection de secrets, analyse statique, SBOM, compilation reproductible et durcie, signature, gestion des artefacts |
| **Audit** | tests dynamiques en émulation, tests de la chaîne de confiance, rapports de vulnérabilités |

- **Cibles** : microcontrôleurs bare-metal, RTOS et Linux embarqué, d’abord en émulation.
- **Critère de réussite** : un firmware **vulnérable est bloqué** par le pipeline ; sa version **corrigée** est validée, signée et **résiste à l’audit**.
- **Hors périmètre** : les attaques matérielles physiques (canaux auxiliaires, injection de fautes).

| Période | Durée | Objectif |
|---|---|---|
| octobre – mi-novembre | 5 sem. | s’approprier les notions, choisir les outils |
| mi-novembre – décembre | 5 sem. | architecture de la plateforme, failles potentielles (livrable de conception) |
| janvier – février | 8 sem. | maquette de l’infrastructure et du réseau |
| mars | 4 sem. | pipeline CI/CD complet sur un premier scénario simple, en émulation |
| avril – mai | 5-6 sem. | cibles réelles, audit dynamique, finitions, documentation, démonstration |

| Étudiant | Pôle | Responsabilités |
|---|---|---|
| Lucas Bocquet | Infrastructure | serveurs, conteneurs, réseau, sauvegardes, hébergement |
| **Gabriel Turleque** | **Pipeline CI/CD** | automatisation des étapes, intégration des outils d’analyse statique |
| Léonie Roux | Cibles et compilation | firmwares de test, environnements de build |
| Fabien Guitton | Sécurité et audit | règles de sécurité, architecture des secrets, tests |

| Besoin | Envisagé | Pourquoi |
|---|---|---|
| hébergement | serveur Proxmox à 3iL, cluster k3s | confidentialité du code, isolation réseau |
| forge et CI | GitLab CI, ou Forgejo + Woodpecker | automatiser les tests dans des environnements jetables |
| secrets | coffre-fort (Vault / OpenBao), HSM | les secrets n’apparaissent jamais en clair |
| contrôles statiques | analyseurs C/C++, générateurs de SBOM libres | failles courantes et dépendances avant compilation |
| compilation | CMake et outils de build | toujours exactement le même binaire |
| audit dynamique | QEMU et outils de test | automatiser l’audit sans le matériel |
| infrastructure as code | Ansible, scripts | installation documentée et reproductible |
| matériel de test | Raspberry Pi, STM32, ESP32 | valider sur de vrais équipements |

## Les cinq règles de Security by Design

Ce n’est pas un slogan, ce sont des règles **vérifiables** que la plateforme fait respecter :

1. **Toute exigence naît d’une menace identifiée** : on peut toujours répondre à « pourquoi cette règle ? » (traçabilité menace → exigence → contrôle → test).
2. **Aucun artefact ne sort sans signature ni SBOM** (sa liste de composants).
3. **Le pipeline bloque** (*quality gate*) au lieu de simplement signaler.
4. **Les secrets ne quittent jamais l’infrastructure**, et la clé de signature ne quitte jamais son support matériel (HSM, TPM, YubiKey).
5. **Moindre privilège partout** : runners isolés, comptes de service dédiés, réseau segmenté.

## Le cadre réglementaire

Citer ces référentiels montre que le projet répond à un besoin réel ; il suffit au début de savoir qu’ils existent et à quoi ils servent.

| Référentiel | Pourquoi il compte |
|---|---|
| **Cyber Resilience Act** (règlement UE 2024/2847) | impose aux produits numériques vendus dans l’UE la sécurité dès la conception, la gestion des vulnérabilités, des mises à jour et une documentation (dont le SBOM). Obligations de signalement à partir de septembre 2026, l’essentiel fin 2027 : **l’argument principal du projet** |
| **ETSI EN 303 645** | base de l’IoT grand public : pas de mot de passe par défaut universel, politique de divulgation, mises à jour sécurisées, stockage sûr des paramètres sensibles |
| **IEC 62443-4-1 / 4-2** | cycle de développement sécurisé et exigences des composants industriels ; le 4-1 décrit presque exactement le pipeline |
| **NIST SSDF** (SP 800-218) | pratiques de développement sécurisé, grille pour justifier chaque étape |
| **SLSA** v1.0 | niveaux d’intégrité de la chaîne d’approvisionnement (provenance, builds isolés) ; viser le niveau 2, voire 3 |
| **OWASP IoT Top 10, FSTM** | failles typiques et méthode de test de firmware, réutilisée pour l’audit |
| **ANSSI** | guides (développement C sécurisé, architectures, administration) |

> [!warn] Vérifier les dates
> Le calendrier du CRA et les versions des normes évoluent : vérifier les dates exactes au Journal officiel de l’UE et sur les sites de l’ETSI et du NIST avant de les citer dans un rapport.

> [!exam] À retenir
> - Le projet fabrique la **machine** qui contrôle tous les firmwares, pas un firmware.
> - Trois piliers : **conception** (menaces), **réalisation** (pipeline), **audit** (émulation, fuzzing).
> - Réussite : le vulnérable est **bloqué**, le corrigé est **signé** et **résiste**.
> - Security by Design : traçabilité, signature + SBOM obligatoires, pipeline bloquant, clé dans le matériel, moindre privilège.
> - Argument réglementaire : le **Cyber Resilience Act**.
