## Pourquoi les microservices

**Le point de départ.** Pendant longtemps, une application d’entreprise était un seul gros programme, déployé d’un bloc. Changer une ligne de code demandait de retester et de redéployer tout l’ensemble : les livraisons étaient lentes et risquées.

L’approche **microservices** (on parle aussi d’applications **cloud-native**, base de la programmation **réactive**) vise à **découper l’application en petits services indépendants**, chacun responsable d’une seule partie du métier (le catalogue, le panier, le paiement…) :

- réduire le cycle de développement et d’intégration (même en agile, 15 jours pour livrer une fonctionnalité, c’est trop long) ;
- chaque microservice est **simple, léger et isolé**, très proche du principe **SRP** (*Single Responsibility Principle*, « une classe n’a qu’une seule raison de changer ») de la programmation objet : un service ne fait qu’une chose, mais la fait bien ;
- chaque service peut être développé, testé, déployé et redimensionné **séparément**, par une petite équipe.

## Le monolithe

Le **monolithe** est l’architecture « classique » : tous les services sont embarqués dans **le même serveur d’application** (un seul programme qu’on lance) et partagent **une seule base de données**. Le code peut être bien découpé en modules, mais tout est **déployé ensemble**.

- Tout-en-un mais **difficile à passer à l’échelle, à maintenir et à comprendre** ; souvent le fruit d’années de modifications.
- Manque de **réactivité** : évolue trop lentement, **peu tolérant aux pannes**, le changer impacte toute l’entreprise.

```svg À gauche, le monolithe : tous les modules dans un serveur, une base partagée. À droite, les microservices : un service par contexte métier, chacun avec ses données, reliés par des évènements
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 235" width="700"><rect x="20" y="30" width="260" height="150" rx="10" class="box2"/><text x="150" y="50" text-anchor="middle" class="small">un seul serveur d’application</text><rect x="40" y="70" width="70" height="40" rx="4" class="acc"/><text x="75" y="95" text-anchor="middle" class="small">commandes</text><rect x="120" y="70" width="70" height="40" rx="4" class="acc"/><text x="155" y="95" text-anchor="middle" class="small">catalogue</text><rect x="200" y="70" width="70" height="40" rx="4" class="acc"/><text x="235" y="95" text-anchor="middle" class="small">paiement</text><path d="M150,110 L150,140" class="ln"/><rect x="90" y="140" width="120" height="30" rx="4" class="warn"/><text x="150" y="160" text-anchor="middle" class="small">une base commune</text><text x="150" y="205" text-anchor="middle" class="small">monolithe : tout est déployé ensemble</text><rect x="340" y="40" width="100" height="70" rx="8" class="box2"/><text x="390" y="70" text-anchor="middle" class="small">commandes</text><text x="390" y="88" text-anchor="middle" class="small">service</text><path d="M390,110 L390,135" class="ln"/><rect x="355" y="135" width="70" height="28" rx="4" class="warn"/><text x="390" y="154" text-anchor="middle" class="small">sa base</text><rect x="460" y="40" width="100" height="70" rx="8" class="box2"/><text x="510" y="70" text-anchor="middle" class="small">catalogue</text><text x="510" y="88" text-anchor="middle" class="small">service</text><path d="M510,110 L510,135" class="ln"/><rect x="475" y="135" width="70" height="28" rx="4" class="warn"/><text x="510" y="154" text-anchor="middle" class="small">sa base</text><rect x="580" y="40" width="100" height="70" rx="8" class="box2"/><text x="630" y="70" text-anchor="middle" class="small">paiement</text><text x="630" y="88" text-anchor="middle" class="small">service</text><path d="M630,110 L630,135" class="ln"/><rect x="595" y="135" width="70" height="28" rx="4" class="warn"/><text x="630" y="154" text-anchor="middle" class="small">sa base</text><path d="M340,185 L680,185" class="ln-acc" style="stroke-width:3"/><text x="510" y="200" text-anchor="middle" class="small t-acc">bus d’évènements (messages asynchrones)</text><text x="510" y="225" text-anchor="middle" class="small">microservices : chacun ses données, déployé seul</text></svg>
```

> [!warn] Découper ne suffit pas
> Découper un monolithe en morceaux (« diviser pour régner ») ne garantit pas qu’on n’ait plus un monolithe : si les morceaux partagent la même base et sont déployés ensemble, c’est un monolithe distribué.

**Microservices** : chaque service **gère ses propres données** (sa propre base, que les autres ne lisent pas directement) et définit son propre vocabulaire et ses propres règles : c’est son **bounded context** (« contexte borné », notion issue du **DDD**, *Domain-Driven Design*). Exemple : pour le service *Livraison*, un « client » est une adresse ; pour le service *Facturation*, c’est un numéro de TVA et un moyen de paiement. Chacun garde sa vision.

Comme les services ne partagent plus de base, ils doivent s’informer mutuellement de ce qui se passe : il faut un **système d’évènements** (le service *Commande* publie « commande validée », les services *Stock* et *Livraison* s’y abonnent et réagissent).

| Architecture distribuée | |
|---|---|
| **avantages** | modulaire (séparation des préoccupations, maintenabilité), réutilisation, mise à jour par composant, **déploiement continu**, reconfiguration dynamique, **tolérance aux pannes**, passage à l’échelle |
| **inconvénients** | plus **difficile à concevoir** : API, sécurité, charge réseau… |

## Le manifeste réactif (2014)

Publié en 2014 pour les applications cloud, sur le modèle du manifeste agile, il décrit ce qu’on attend d’un système moderne. Quatre propriétés, à connaître par leur nom anglais :

| Propriété | Sens |
|---|---|
| **Responsive** | répond dans un temps **borné et court** (QoS, gestion d’erreurs simplifiée) |
| **Resilient** | **tolérant aux pannes** par **réplication**, **isolation**, **délégation** |
| **Elastic** | passage à l’échelle avec **gestion dynamique des ressources** (ajout/retrait, par exemple de bande passante) |
| **Message Driven** | échange de **messages asynchrones** : couplage faible, isolation, **location transparency** (le code tourne indifféremment sur un nœud ou un cluster) |

## Concepts des systèmes répartis

| Notion | Définition |
|---|---|
| **local / réparti** | certaines actions d’un composant restent internes (locales), d’autres impliquent plusieurs composants sur le réseau (réparties) |
| **séquentiel / parallèle** | en séquentiel, les actions s’enchaînent dans un ordre **total** (on sait toujours laquelle vient avant l’autre) ; en parallèle, l’ordre n’est que **partiel** (deux actions sur deux machines peuvent être « en même temps », sans avant ni après) |
| **concurrence** | quand le parallèle doit **redevenir séquentiel** : coordination nécessaire pour accéder à une ressource partagée |
| **mémoire partagée** | même adressage pour plusieurs processus : pas de communication, mais problèmes de **concurrence** |
| **mémoire distribuée** | adressages différents : il faut **échanger des messages** |
| **synchrone** | les composants sont prêts **simultanément** (synchronisation temporelle) |
| **asynchrone** | l’émetteur continue d’autres tâches en attendant la réponse |

> [!exam] À retenir
> - Monolithe : un serveur, une base, difficile à faire évoluer ; microservices : un service = ses données (bounded context), communication par évènements.
> - Manifeste réactif : Responsive, Resilient, Elastic, Message Driven.
> - Concurrence = coordonner des actions parallèles sur une ressource commune.
