## Le trajet d’un firmware

```svg L’architecture de la plateforme au datacenter 3iL : du développeur aux cartes cibles, en passant par la conception, le pipeline, la signature isolée et l’audit, avec retour des résultats vers la conception
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 590" width="920"><defs><marker id="ah-adl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="10" y="10" width="900" height="470" rx="14" class="ln dash" style="fill:none"/><text x="30" y="36" text-anchor="start">Datacenter 3iL : cluster k3s, tout reste en local</text><rect x="30" y="55" width="170" height="50" rx="8" class="box2"/><text x="115.0" y="79" text-anchor="middle">Développeurs</text><rect x="240" y="55" width="170" height="50" rx="8" class="ok"/><text x="325.0" y="79" text-anchor="middle">Forge Git</text><path d="M200,80 L238,80" class="ln" marker-end="url(#ah-adl)"/><path d="M325,105 L325,138" class="ln" marker-end="url(#ah-adl)"/><rect x="30" y="140" width="190" height="140" rx="8" class="ok"/><text x="125.0" y="164" text-anchor="middle">Conception</text><text x="125.0" y="186" text-anchor="middle" class="small">Modèle de menaces</text><text x="125.0" y="204" text-anchor="middle" class="small">Exigences testables</text><text x="125.0" y="222" text-anchor="middle" class="small">Architecture</text><rect x="240" y="140" width="190" height="140" rx="8" class="ok"/><text x="335.0" y="164" text-anchor="middle">Pipeline CI/CD</text><text x="335.0" y="186" text-anchor="middle" class="small">Scan de secrets</text><text x="335.0" y="204" text-anchor="middle" class="small">Analyse statique</text><text x="335.0" y="222" text-anchor="middle" class="small">SBOM et failles</text><text x="335.0" y="240" text-anchor="middle" class="small">Compilation durcie</text><rect x="450" y="140" width="190" height="140" rx="8" class="ko"/><text x="545.0" y="164" text-anchor="middle">Signature</text><text x="545.0" y="186" text-anchor="middle" class="small">Clé dans un HSM</text><text x="545.0" y="204" text-anchor="middle" class="small">Validation humaine</text><text x="545.0" y="222" text-anchor="middle" class="small">Image signée</text><rect x="660" y="140" width="190" height="140" rx="8" class="ok"/><text x="755.0" y="164" text-anchor="middle">Audit</text><text x="755.0" y="186" text-anchor="middle" class="small">Émulation QEMU</text><text x="755.0" y="204" text-anchor="middle" class="small">Fuzzing AFL++</text><text x="755.0" y="222" text-anchor="middle" class="small">Tests de signature</text><path d="M220,210 L238,210" class="ln" marker-end="url(#ah-adl)"/><path d="M430,210 L448,210" class="ln" marker-end="url(#ah-adl)"/><path d="M640,210 L658,210" class="ln" marker-end="url(#ah-adl)"/><rect x="300" y="320" width="300" height="70" rx="8" class="ok"/><text x="450.0" y="344" text-anchor="middle">Dépôt d’artefacts</text><text x="450.0" y="366" text-anchor="middle" class="small">firmware signé, SBOM, rapports</text><path d="M545,280 L545,318" class="ln" marker-end="url(#ah-adl)"/><path d="M600,355 L755,355 L755,284" class="ln" style="fill:none" marker-end="url(#ah-adl)"/><text x="30" y="440" text-anchor="start" class="small">↻ résultats d’audit → retour à la conception</text><rect x="560" y="428" width="16" height="16" rx="3" class="ko"/><text x="584" y="441" text-anchor="start" class="small">zone isolée (clé de signature)</text><rect x="120" y="510" width="190" height="64" rx="8" class="box2"/><text x="215.0" y="534" text-anchor="middle">ESP32</text><text x="215.0" y="556" text-anchor="middle" class="small">FreeRTOS, ESP-IDF</text><path d="M450,390 L215,508" class="ln" marker-end="url(#ah-adl)"/><rect x="370" y="510" width="190" height="64" rx="8" class="box2"/><text x="465.0" y="534" text-anchor="middle">Raspberry Pi</text><text x="465.0" y="556" text-anchor="middle" class="small">Linux, Buildroot</text><path d="M450,390 L465,508" class="ln" marker-end="url(#ah-adl)"/><rect x="620" y="510" width="190" height="64" rx="8" class="box2"/><text x="715.0" y="534" text-anchor="middle">Zephyr / QEMU</text><text x="715.0" y="556" text-anchor="middle" class="small">RTOS, bare-metal</text><path d="M450,390 L715,508" class="ln" marker-end="url(#ah-adl)"/></svg>
```

1. Le développeur pousse son code dans la **forge Git** : cela déclenche le pipeline.
2. Des **runners** (pods jetables sur k3s) exécutent les contrôles et la compilation.
3. Le firmware est envoyé au **service de signature**, la seule zone qui touche à la clé.
4. Le résultat (firmware signé + SBOM + rapports) est rangé dans le **dépôt d’artefacts**.
5. Le **banc d’audit** récupère le firmware, l’émule, l’attaque et renvoie des rapports ; chaque problème trouvé remonte à la **conception**.

## Le principe central : des zones étanches

La compromission d’une zone ne doit **jamais** donner accès aux autres, comme les compartiments étanches d’un navire. Notre « eau », c’est un attaquant qui prend le contrôle d’un runner : il ne doit pas atteindre la clé de signature.

```svg Les cinq zones de la plateforme : seuls les flux prévus sont autorisés, et la zone de signature est la plus protégée
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 920 195" width="920"><defs><marker id="ah-adl2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs><rect x="20" y="40" width="160" height="90" rx="10" class="box2"/><text x="100" y="75" text-anchor="middle">Développement</text><text x="100" y="97" text-anchor="middle" class="small">forge Git, code</text><rect x="200" y="40" width="160" height="90" rx="10" class="ok"/><text x="280" y="75" text-anchor="middle">Compilation</text><text x="280" y="97" text-anchor="middle" class="small">runners jetables</text><rect x="380" y="40" width="160" height="90" rx="10" class="ko"/><text x="460" y="75" text-anchor="middle">Signature</text><text x="460" y="97" text-anchor="middle" class="small">HSM, service signeur</text><rect x="560" y="40" width="160" height="90" rx="10" class="acc"/><text x="640" y="75" text-anchor="middle">Publication</text><text x="640" y="97" text-anchor="middle" class="small">dépôt d’artefacts</text><rect x="740" y="40" width="160" height="90" rx="10" class="warn"/><text x="820" y="75" text-anchor="middle">Audit</text><text x="820" y="97" text-anchor="middle" class="small">QEMU, fuzzers</text><path d="M180,85 L198,85" class="ln" marker-end="url(#ah-adl2)"/><path d="M360,85 L378,85" class="ln" marker-end="url(#ah-adl2)"/><path d="M540,85 L558,85" class="ln" marker-end="url(#ah-adl2)"/><path d="M720,85 L738,85" class="ln" marker-end="url(#ah-adl2)"/><text x="450" y="160" text-anchor="middle" class="small">chaque flèche est un flux autorisé et authentifié ; tout le reste est bloqué (NetworkPolicy, VLAN)</text><text x="450" y="182" text-anchor="middle" class="small t-ko">un runner piraté ne doit jamais pouvoir atteindre la clé de signature</text></svg>
```

| Zone | Contenu | Règle d’accès |
|---|---|---|
| développement | forge Git, code source | comptes nominatifs, MFA |
| compilation | runners jetables | **pas** d’accès à la clé ; pas d’Internet libre |
| signature | HSM, service de signature | uniquement depuis le pipeline protégé, validation humaine |
| audit | QEMU, fuzzers, banc matériel | **totalement isolée** : on y exécute du code potentiellement malveillant |
| publication | dépôt d’artefacts, registre | lecture interne, écriture réservée au pipeline |

**Pourquoi un hébergement local ?** Le code source et les secrets de fabrication sont de la propriété intellectuelle sensible ; un cloud public suppose de faire confiance à un tiers ; sur nos serveurs, on maîtrise le réseau, les accès et les journaux.

> [!def] Moindre privilège
> Chaque composant ne reçoit que les droits strictement nécessaires. Un runner de compilation lit le code mais n’écrit pas dans le registre de production ; le service de signature signe mais ne lit pas le code. Un composant piraté ne cause alors que des dégâts limités.

## Les composants

| Fonction | Outil conseillé | Remarques |
|---|---|---|
| forge + CI | GitLab CE | ou Forgejo + Woodpecker / Forgejo Actions, bien plus léger |
| runners | GitLab Runner (exécuteur Docker/Kubernetes) | un job = un conteneur neuf ; jamais de runner partagé entre build et audit |
| secrets | Vault / OpenBao | jobs authentifiés par **JWT/OIDC** de la CI, pas de jeton statique |
| signature | HSM (YubiHSM 2, Nitrokey HSM) ou TPM ; SoftHSM pour le prototype | interface **PKCS#11** ; Cosign/Sigstore pour artefacts et images |
| dépôt d’artefacts | registre GitLab, Harbor, Nexus | firmware + signature + SBOM + attestation de provenance **ensemble** |
| SBOM et vulnérabilités | Syft, Trivy, OWASP Dependency-Track | Dependency-Track suit les CVE des SBOM **déjà publiés** (suivi après mise sur le marché) |
| centralisation | DefectDojo | importe SARIF, Semgrep, Trivy, CodeQL ; fournit les métriques |
| émulation | QEMU, Renode, FirmAE | Renode excelle sur les MCU et les tests automatisés |
| observabilité | Prometheus + Grafana, Loki, Wazuh | Wazuh détecte les intrusions sur la plateforme elle-même |

## L’infrastructure au datacenter

| VM / conteneur | Ressources | Rôle |
|---|---|---|
| `forge` | 4 vCPU, 8 Go | GitLab CE (ou Forgejo : 2 vCPU, 2 Go) |
| `runner-build-*` | 4–8 vCPU, 8–16 Go | compilation (Yocto/Buildroot gourmands : 100+ Go de disque, cache sstate) |
| `vault` | 2 vCPU, 2 Go | secrets, PKI interne, accès au HSM |
| `signer` | 1 vCPU, 1 Go | service de signature minimal, **seul** à parler au HSM |
| `runner-audit` | 4 vCPU, 8 Go | émulation, fuzzing (VLAN isolé, sans Internet) |
| `dojo` | 2 vCPU, 4 Go | DefectDojo + Dependency-Track |
| `monitoring` | 2 vCPU, 4 Go | Prometheus, Grafana, Wazuh |

**Segmentation réseau**

- **VLAN admin** : Proxmox et SSH, uniquement via bastion / VPN WireGuard.
- **VLAN CI** : forge et runners de build ; sortie Internet via un **proxy filtrant** (miroirs de paquets) pour maîtriser les dépendances.
- **VLAN confiance** : Vault et service de signature ; n’accepte que des requêtes authentifiées des runners, **aucune** sortie Internet.
- **VLAN audit** : runners d’émulation et banc matériel, **totalement isolé**.

**Durcissement de la plateforme**

- benchmarks **CIS** (Debian/Ubuntu, Docker), audit avec **Lynis** ;
- **MFA** sur la forge, branches protégées, merge requests avec approbation ;
- **commits signés** (GPG ou SSH) exigés sur les branches protégées ;
- sauvegardes chiffrées (Proxmox Backup Server) **avec test de restauration** ;
- journalisation centralisée et **alertes** sur les accès au service de signature.

> [!tip] Déployer la plateforme par du code
> Ansible (un rôle par composant) et Terraform/OpenTofu (provider `bpg/proxmox`) pour décrire les VM : la plateforme se reconstruit à l’identique, et c’est un argument du rapport.

> [!warn] Sécuriser l’usine elle-même
> Une usine de sécurité piratée est pire que pas d’usine : elle signerait des firmwares piégés qui paraîtraient légitimes. Les clés, les accès et les zones étanches sont un sujet central du projet, pas un détail.

> [!exam] À retenir
> - Trajet : forge → runners jetables → signature isolée → dépôt d’artefacts → audit → retour à la conception.
> - Zones étanches : développement, compilation, **signature**, publication, audit.
> - Seul le `signer` parle au HSM ; les jobs s’authentifient par OIDC.
> - 4 VLAN : admin, CI, confiance, audit (isolé, sans Internet).
