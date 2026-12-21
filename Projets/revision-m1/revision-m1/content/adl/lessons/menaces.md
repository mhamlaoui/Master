## Pourquoi modéliser les menaces ?

On ne peut pas tout protéger contre tout : il faut savoir **contre quoi** on se défend avant de choisir des protections. La modélisation des menaces est cet exercice, fait **dès la conception** (*Security by Design*) : on dessine le système, on se demande ce qui peut mal tourner, et chaque menace retenue devient une **exigence testable** que le pipeline vérifiera.

> [!ex] La maison
> Avant d’acheter une alarme, on regarde le plan : portes, fenêtres, garage, qui a une clé. On ne blinde pas la porte d’entrée si la fenêtre de la cave reste ouverte.

## Les 4 questions de Shostack

Adam Shostack résume toute la démarche en quatre questions :

1. **Sur quoi travaille-t-on ?** → on dessine le système (DFD).
2. **Qu’est-ce qui peut mal tourner ?** → on cherche les menaces (STRIDE).
3. **Que fait-on contre ?** → on choisit des parades (mitigations) et on les écrit en exigences.
4. **A-t-on bien travaillé ?** → on vérifie : tests, audit, revue.

> [!tip] Un exercice vivant
> Le modèle n’est jamais « fini » : chaque nouvelle fonction, et chaque résultat d’audit (la flèche « résultats d’audit → conception » de l’architecture), le remet à jour.

## Dessiner : le diagramme de flux de données (DFD)

Un **DFD** représente le système avec quatre symboles seulement :

| Symbole | Élément | Exemple (thermomètre connecté) |
|---|---|---|
| rectangle | **entité externe** (hors de notre contrôle) | l’utilisateur, le serveur cloud |
| cercle / rectangle arrondi | **processus** (du code qui s’exécute) | le firmware de l’ESP32 |
| deux traits parallèles | **stockage** de données | la flash, la NVS (clés Wi-Fi) |
| flèche | **flux** de données | mesure envoyée en MQTT |
| pointillés | **frontière de confiance** | la limite entre l’objet et le réseau |

```svg DFD d’un thermomètre connecté : chaque flux qui traverse une frontière de confiance (pointillés) est un endroit où chercher des menaces
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 240" width="860"><defs><marker id="ah-adl7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="60" width="150" height="56" rx="2" class="box2"/><text x="95" y="84" text-anchor="middle">Utilisateur</text><text x="95" y="102" text-anchor="middle" class="small">(appli mobile)</text><ellipse cx="320" cy="88" rx="80" ry="34" class="box"/><text x="320" y="93" text-anchor="middle">Serveur MQTT</text><ellipse cx="590" cy="88" rx="80" ry="34" class="acc"/><text x="590" y="93" text-anchor="middle">Firmware ESP32</text><path d="M520,170 L660,170 M520,196 L660,196" class="ln"/><text x="590" y="188" text-anchor="middle" class="small">flash (clés, config)</text><rect x="700" y="66" width="140" height="44" rx="2" class="box2"/><text x="770" y="93" text-anchor="middle" class="small">Capteur</text><path d="M170,80 L238,80" class="ln" marker-end="url(#ah-adl7)"/><text x="204" y="72" text-anchor="middle" class="small">consigne</text><path d="M510,96 L402,96" class="ln" marker-end="url(#ah-adl7)"/><text x="456" y="116" text-anchor="middle" class="small">mesures</text><path d="M700,88 L672,88" class="ln" marker-end="url(#ah-adl7)"/><path d="M590,122 L590,168" class="ln" marker-end="url(#ah-adl7)"/><path d="M455,20 L455,230" class="ln-ko dash" style="stroke-width:2"/><text x="462" y="228" text-anchor="start" class="small t-ko">frontière de confiance (Wi-Fi / Internet)</text></svg>
```

> [!def] Frontière de confiance
> Une ligne où le niveau de confiance change : d’un côté ce que l’on contrôle, de l’autre ce qui peut être hostile (réseau, utilisateur, port série). **Les menaces se concentrent sur les flux qui traversent ces frontières.**

## Chercher : la méthode STRIDE

STRIDE est un moyen mnémotechnique : six catégories de menaces, chacune opposée à une propriété de sécurité.

| Lettre | Menace | Propriété violée | Exemple sur un objet IoT | Parade type |
|---|---|---|---|---|
| **S** | *Spoofing* (usurpation) | authentification | un faux serveur envoie une mise à jour | TLS avec authentification du serveur, signature du firmware |
| **T** | *Tampering* (altération) | intégrité | firmware modifié dans la flash | secure boot, signature |
| **R** | *Repudiation* (répudiation) | traçabilité | impossible de savoir qui a signé une version | journaux, signatures nominatives, horodatage |
| **I** | *Information disclosure* (fuite) | confidentialité | clé Wi-Fi lisible en clair dans la flash | chiffrement de la flash, pas de secret dans le code |
| **D** | *Denial of service* (déni de service) | disponibilité | paquet malformé qui fait planter l’objet | validation des entrées, watchdog, fuzzing |
| **E** | *Elevation of privilege* (élévation) | autorisation | débordement de tampon → exécution de code | protections de compilation, MPU, moindre privilège |

> [!ex] Appliquer STRIDE à un flux
> Flux « mise à jour OTA : serveur → objet », qui traverse la frontière réseau :
> - **S** : un attaquant se fait passer pour le serveur → vérifier le certificat (TLS) ;
> - **T** : il modifie l’image en transit → vérifier la **signature** avant installation ;
> - **D** : il envoie une image tronquée → schéma A/B avec retour arrière ;
> - **E** : il renvoie une **ancienne** version vulnérable → anti-rollback (compteur de version).

## Prioriser : la matrice de risque

Toutes les menaces ne se valent pas. On estime pour chacune la **probabilité** (vraisemblance) et l’**impact**, et le **risque = probabilité × impact** décide de l’ordre de traitement.

```grid
%% Matrice de risque : lignes = impact, colonnes = probabilité ; vert acceptable, orange à traiter, rouge prioritaire
head: P_faible P_moyenne P_forte
side: Impact_fort Impact_moyen Impact_faible
Moyen Élevé Critique
Faible Moyen Élevé
Faible Faible Moyen
ok: 2,0 2,1 1,0
warn: 0,0 1,1 2,2
ko: 0,1 0,2 1,2
```

On peut **réduire** un risque (parade), le **transférer** (assurance, fournisseur), l’**éviter** (supprimer la fonction) ou l’**accepter** en le documentant.

## Rendre testable : la traçabilité

Le point clé du projet : chaque menace devient une **exigence** vérifiée **automatiquement** par le pipeline ou l’audit. Sans cela, la modélisation reste un document que personne ne relit.

| Menace | Exigence | Comment on la vérifie |
|---|---|---|
| T1 — firmware modifié (T) | « le firmware ne démarre que s’il est signé par notre clé » | test : image altérée d’un octet → refus de démarrage (QEMU) |
| T2 — clé Wi-Fi en clair (I) | « aucun secret dans le dépôt ni dans le binaire » | gitleaks + `strings` sur le binaire dans le pipeline |
| T3 — paquet malformé (D/E) | « le parseur ne plante sur aucune entrée » | fuzzing AFL++ pendant N heures, zéro crash |
| T4 — retour à une vieille version (E) | « une version inférieure est refusée » | test anti-rollback : image v1 signée sur un objet en v2 |

> [!tip] Le fil rouge du rapport
> Ce tableau menace → exigence → test est la meilleure preuve que la plateforme fait du *Security by Design* : on montre d’où vient chaque contrôle du pipeline.

## Outiller

- **OWASP Threat Dragon** : dessin de DFD et menaces en interface web.
- **Microsoft Threat Modeling Tool** : STRIDE automatique (Windows).
- **pytm** : le modèle décrit **en Python**, versionné dans Git avec le code — il peut donc vivre dans le pipeline.

```python
# Modèle de menaces « as code » avec pytm : le DFD est généré depuis ce fichier
from pytm import TM, Actor, Server, Process, Dataflow, Boundary

tm = TM("Thermomètre connecté")
tm.description = "Capteur ESP32 envoyant des mesures à un serveur MQTT"

internet = Boundary("Internet")          # frontière de confiance
objet = Boundary("Objet")

utilisateur = Actor("Utilisateur")
firmware = Process("Firmware ESP32")
firmware.inBoundary = objet
serveur = Server("Broker MQTT")
serveur.inBoundary = internet

mesure = Dataflow(firmware, serveur, "Mesure (MQTT/TLS)")
mesure.protocol = "MQTT"
mesure.isEncrypted = True                # TLS : pytm n'alertera pas sur la fuite

maj = Dataflow(serveur, firmware, "Mise à jour OTA")

tm.process()   # python3 tm.py --dfd | dot -Tpng -o dfd.png  ;  --report pour la liste
```

> [!exam] À retenir
> - 4 questions : quoi ? qu’est-ce qui peut mal tourner ? que fait-on ? a-t-on bien fait ?
> - DFD : entité externe, processus, stockage, flux, **frontière de confiance**.
> - STRIDE ↔ authentification, intégrité, traçabilité, confidentialité, disponibilité, autorisation.
> - Risque = probabilité × impact ; chaque menace retenue → exigence **testable** dans le pipeline.
