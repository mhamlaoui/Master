## Les dix premières minutes

Ne vous jetez pas sur une épreuve au hasard. Prenez cinq minutes **ensemble** pour :

1. parcourir la **liste complète** des épreuves et leur barème ;
2. repérer celles qui correspondent clairement à la spécialité de chacun ;
3. répartir un premier lot (une ou deux par personne), en gardant une marge ;
4. vérifier que l’accès à la plateforme, au réseau et aux fichiers marche pour tout le monde.

## Répartir sans s’isoler

- **Une personne par épreuve** au début : on explore large plutôt que de bloquer plusieurs personnes sur le même problème.
- Bloqué depuis **15 à 20 minutes sans aucune piste** → on le signale sur le canal commun, on ne s’acharne pas seul.
- Une épreuve à moitié faite par quelqu’un de bloqué peut être **reprise** par un autre : les notes doivent donc être lisibles par toute l’équipe.
- Gardez toujours quelqu’un sur une **vue d’ensemble** : relire le scénario, croiser les indices. Une information d’une épreuve débloque souvent une autre.

## Le tableau de bord du capitaine

Le capitaine maintient une vue d’ensemble, sur papier ou dans le document partagé :

| Épreuve | Points | Statut | Qui / piste |
|---|---|---|---|
| Crypto 1 | 50 | résolu | Alice — XOR clé répétée |
| Web 2 | 100 | en cours | Bob — injection SQL, bloqué sur un filtre |
| OSINT 3 | 75 | pas commencé | — |

Ce tableau répond en permanence à « où en est-on, où faut-il renforcer ? » sans interrompre tout le monde.

## Demander de l’aide intelligemment

Quand on signale un blocage, préciser trois choses : **ce que l’épreuve demande** (une phrase), **ce qui a déjà été essayé**, **le point de blocage précis**.

> [!tip] La bonne formulation
> « Je suis bloqué sur Web 2 » n’aide personne. « Web 2 : injection SQL trouvée sur le login, mais le caractère `'` semble filtré, je cherche un contournement » permet à n’importe qui de proposer une piste en quelques secondes.

## Gérer le temps

- Points de **synchronisation réguliers** (toutes les deux heures) pour un état des lieux collectif.
- Une épreuve qui résiste **longtemps** peut être mise de côté : le temps investi ailleurs rapporte parfois plus.
- Garder une marge en fin de journée pour les épreuves « faciles mais nombreuses » repérées sans être traitées.
- Prévoir de **vraies pauses** : la fatigue fait perdre plus de temps qu’elle n’en économise.

## Le jour J

**La veille** : tout le monde a installé et testé son environnement ; trajet préparé ; appareils chargés ; coucher tôt (12 h de concentration se préparent la veille).

**À l’arrivée** : enregistrement et accès à la plateforme ; installation près d’une prise ; **lecture collective du règlement affiché** (barème, pénalités, ce qui est autorisé) ; repérage de l’espace d’échange avec la DGSE.

**Pendant** : suivre le tableau de bord ; manger et boire à heures régulières ; **sauvegarder** régulièrement son travail ; garder une trace de l’histoire globale si le scénario progresse par étapes.

**En fin de compétition** : vérifier que **tous les flags trouvés ont bien été soumis** (un flag non soumis ne rapporte rien) ; noter à chaud ce qui a marché et manqué, pour l’année suivante.

## Plan d’entraînement (si tu pars de zéro)

| Semaine | Objectif |
|---|---|
| 1 | installer l’environnement, maîtriser ligne de commande et Python de base, reconnaître les encodages sans réfléchir |
| 2 | choisir une spécialité (crypto, web ou reverse) et résoudre **dix** épreuves faciles sur une plateforme |
| 3 | élargir à une 2ᵉ catégorie ; former l’équipe ; faire un premier CTF d’entraînement ensemble |
| 4 | résoudre d’anciennes épreuves de TRACS si accessibles ; simuler une session chronométrée en équipe |

### Plateformes

| Plateforme | Pour quoi |
|---|---|
| **root-me.org** | française, des centaines d’épreuves classées — excellent point de départ |
| **picoCTF** | pensée pour les débutants complets, vraie progression |
| **cryptohack.org** | dédiée à la crypto, parfaite pour ton point fort |
| **OverTheWire (Bandit)** | apprend la ligne de commande Linux par le jeu |
| **CTFtime.org** | calendrier des CTF publics et archives de write-ups |

> [!tip] Lire des write-ups
> Un **write-up** est un compte rendu de résolution écrit après coup. En lire t’entraîne à reconnaître des **motifs** que tu réutiliseras ensuite spontanément. Cherche « nom-de-l’épreuve write-up » sur GitHub et les blogs de clubs d’écoles.

## Erreurs fréquentes

**Techniques** : oublier les réflexes de base (`file`, `strings`, `exiftool`, `binwalk`) ; ne pas lire l’énoncé en entier ; confondre encodage et chiffrement ; ne pas vérifier le **format du flag** avant de le soumettre ; abandonner trop tôt ou s’acharner trop longtemps seul.

**D’équipe** : deux personnes sur la même épreuve sans le savoir ; une piste trouvée mais jamais partagée ; personne sur la vue d’ensemble du scénario ; négliger la logistique (nourriture, pauses, sommeil).

> [!exam] À retenir
> Le but n’est pas de tout savoir avant d’arriver : c’est de **ne jamais rester démuni** devant une épreuve, et de savoir vers quel outil, quelle méthode ou quel coéquipier se tourner. La polyvalence de l’équipe et la qualité de la communication font gagner plus que le talent individuel. Après TRACS, les mêmes compétences servent au **FCSC** (France Cybersecurity Challenge) et au **DG’Hack** (DGA).
