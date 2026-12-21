## Une discipline plus vieille qu’on ne le croit

Les algorithmes fondamentaux de l’IA datent des **années 1950–1960**. Ce qui a changé récemment, c’est surtout la **puissance de calcul** (GPU) et la **quantité de données** accessibles.

> [!def] Test de Turing (1950)
> Un ordinateur peut-il se faire passer pour un humain lors d’une conversation écrite ? Si un juge ne distingue pas la machine de l’humain, la machine « passe » le test.

## Les grandes dates

```svg Les jalons de l’IA (en rouge : le premier hiver)
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 135" width="620"><path d="M30,70 L604.0,70" class="ln"/><circle cx="30" cy="70" r="6" class="acc"/><text x="30" y="40" text-anchor="middle" class="small" style="font-weight:bold">1950</text><text x="30" y="55" text-anchor="middle" class="small">Turing</text><circle cx="79" cy="70" r="6" class="acc"/><text x="79" y="108" text-anchor="middle" class="small" style="font-weight:bold">1956</text><text x="79" y="123" text-anchor="middle" class="small">Dartmouth</text><circle cx="96" cy="70" r="6" class="acc"/><text x="96" y="40" text-anchor="middle" class="small" style="font-weight:bold">1958</text><text x="96" y="55" text-anchor="middle" class="small">perceptron</text><circle cx="186" cy="70" r="6" class="ko"/><text x="186" y="108" text-anchor="middle" class="small" style="font-weight:bold">1969</text><text x="186" y="123" text-anchor="middle" class="small">hiver (XOR)</text><circle cx="243" cy="70" r="6" class="acc"/><text x="243" y="40" text-anchor="middle" class="small" style="font-weight:bold">1976</text><text x="243" y="55" text-anchor="middle" class="small">MYCIN</text><circle cx="325" cy="70" r="6" class="acc"/><text x="325" y="108" text-anchor="middle" class="small" style="font-weight:bold">1986</text><text x="325" y="123" text-anchor="middle" class="small">rétropropagation</text><circle cx="350" cy="70" r="6" class="acc"/><text x="350" y="40" text-anchor="middle" class="small" style="font-weight:bold">1989</text><text x="350" y="55" text-anchor="middle" class="small">CNN</text><circle cx="538" cy="70" r="6" class="acc"/><text x="538" y="108" text-anchor="middle" class="small" style="font-weight:bold">2012</text><text x="538" y="123" text-anchor="middle" class="small">AlexNet</text><circle cx="571" cy="70" r="6" class="acc"/><text x="571" y="40" text-anchor="middle" class="small" style="font-weight:bold">2016</text><text x="571" y="55" text-anchor="middle" class="small">AlphaGo</text><circle cx="579" cy="70" r="6" class="acc"/><text x="579" y="108" text-anchor="middle" class="small" style="font-weight:bold">2017</text><text x="579" y="123" text-anchor="middle" class="small">Transformers</text></svg>
```

| Année | Jalon | À retenir |
|---|---|---|
| 1956 | **Logic Theorist**, conférence de **Dartmouth** | reproduit le raisonnement humain pour démontrer des théorèmes ; heuristiques et arbres de décision ; **38 des 52** théorèmes des *Principia Mathematica* (Russell et Whitehead) |
| 1958 | **Perceptron** (Rosenblatt) | modèle probabiliste du stockage de l’information dans le cerveau ; unités sensorielles, associations, réponses ; l’information est dans la **force des connexions**, qui s’ajustent progressivement |
| 1966 | **ELIZA** | simule un psychothérapeute ; **mots-clés** et réponses préprogrammées ; **illusion** de compréhension |
| 1966–1972 | **Robot Shakey** (Stanford Research Institute) | premier robot « intelligent » : caméra, détecteurs de chocs, bras ; algorithme **A*** pour planifier ses déplacements ; premiers traitements d’image |
| 1969 | **Premier hiver de l’IA** | *Perceptrons* de **Minsky et Papert** : preuve que le perceptron ne peut pas calculer le **XOR** ; les financements sont coupés |
| années 1980 | **Systèmes experts** | reproduire le savoir-faire d’un spécialiste à partir de ses connaissances (règles) |
| 1976 | **MYCIN** | diagnostic de la bactérie d’une infection et prescription d’antibiotiques ; **justifie** ses décisions ; environ **600 règles** |
| 1986 | **Rétropropagation** | plusieurs couches cachées, descente de gradient, l’erreur est rétropropagée pour ajuster chaque poids ; plus besoin de règles symboliques dictées par un humain : relance de l’approche **connexionniste** |
| 1989 | **CNN** (réseaux convolutifs) | un même filtre balaie toute l’image (**invariance par translation**), réduction progressive de la résolution ; lecture des **chèques** aux USA dans les années 1990 |
| 2012 | **ImageNet** et **AlexNet** | SVM et forêts aléatoires stagnent à 25 % d’erreur ; AlexNet, réseau profond entraîné sur **GPU Nvidia**, descend à environ **15 %** |
| 2016 | **AlphaGo** (DeepMind) | bat le champion du monde de go : apprentissage supervisé sur des coups d’experts, puis **renforcement** en jouant contre lui-même |
| 2017 | **Transformers** | mécanisme d’**auto-attention**, entraînement massivement **parallélisable** ; base des grands modèles de langage (GPT, BERT) et des modèles multimodaux |

> [!tip] Le fil rouge
> Symbolique (règles, logique, systèmes experts) contre **connexionniste** (neurones, poids appris). Le XOR fait tomber le perceptron en 1969 ; la rétropropagation (1986) le relève avec les couches cachées ; les GPU et les données (2012) font exploser l’apprentissage profond.

## Les trois familles d’apprentissage

```mermaid
%% Les trois familles d’apprentissage automatique
flowchart TB
  ML["apprentissage automatique"] --> S["supervisé<br/>données étiquetées (X, y)"]
  ML --> U["non supervisé<br/>données sans étiquettes"]
  ML --> R["par renforcement<br/>récompenses"]
  S --> S1["régression (y continu)"]
  S --> S2["classification (y catégorie)"]
  U --> U1["clustering (k-means, DBSCAN)"]
  U --> U2["réduction de dimension"]
  R --> R1["agent, environnement,<br/>politique π"]
```

### Apprentissage supervisé

Le système apprend à partir de **données étiquetées** $(X, y)$ et cherche un modèle $f$ tel que $y \approx f(X)$ (l’enfant à qui on montre beaucoup de photos de chats finit par reconnaître des chats jamais vus : il **généralise**).

| Régression | Classification |
|---|---|
| la cible $y$ est **continue** (prix, température) | la cible $y$ est une **catégorie** (chat/chien, spam/non spam) |

- **Avantages** : très performant sur des tâches précises ; métriques claires (précision, rappel…) grâce à la **vérité terrain**.
- **Inconvénients** : annoter des milliers de données est **long et coûteux** ; les algorithmes reproduisent les **biais humains** des données.

### Apprentissage non supervisé

Pas de professeur, **pas d’étiquettes** : on demande au système de trouver des **structures cachées** dans des données brutes (trier des Lego dans le noir : on les regroupe naturellement par taille et par forme).

| Clustering | Réduction de dimension |
|---|---|
| regrouper des données similaires (segmentation de clients, k-means) | compresser l’information pour ne garder que l’essentiel |

- **Avantages** : aucun étiquetage, bases massives utilisables tout de suite ; révèle des motifs inattendus ; **détection d’anomalies** native.
- **Inconvénients** :
  - **difficile à évaluer** : sans réponse vraie, on ne peut pas calculer un taux d’erreur ;
  - les groupes trouvés n’ont pas toujours de **sens utile** pour le métier ;
  - il faut fixer des **hyperparamètres** à la main (par exemple le nombre de groupes) ;
  - sensible au **bruit** (données aberrantes) et à l’**échelle** des variables (une variable en euros écrase une variable en pourcentage).

### Apprentissage par renforcement

Un **agent** (le programme qui décide) est plongé dans un **environnement** (le monde qui réagit). Il apprend par **essais et erreurs** : il agit, observe le résultat, et reçoit une **récompense** (positive ou négative). Son but est de maximiser la somme des récompenses obtenues. Le vocabulaire :

- **état** $S$ : la situation actuelle (la position sur l’échiquier) ;
- **action** $A$ : ce que l’agent choisit de faire (jouer tel coup) ;
- **récompense** $R$ : le signal reçu après l’action (+1 pour une victoire) ;
- **politique** $\pi$ : la stratégie, qui associe une action à chaque état. On cherche la **politique optimale** $\pi^*$, celle qui donne dans chaque état $s$ la meilleure action $a$ : $\pi^*(s) = a$.

```mermaid
%% La boucle de l’apprentissage par renforcement
flowchart LR
  A["agent<br/>(politique π)"] -- "action a" --> E["environnement"]
  E -- "nouvel état s, récompense r" --> A
```
 Exemples : dresser un chien, jouer aux échecs, déplacer un robot.

- **Avantages** : pas bridé par les exemples humains (coups **inédits**) ; adapté aux systèmes **dynamiques**.
- **Inconvénients** : entraînement difficile à faire **converger** ; besoin de **simulateurs** réalistes.

> [!exam] À retenir
> - 1956 Dartmouth et Logic Theorist, 1958 perceptron, 1969 XOR et premier hiver, 1986 rétropropagation, 2012 AlexNet sur GPU, 2017 Transformers.
> - Supervisé = données étiquetées (régression si $y$ continu, classification si $y$ discret) ; non supervisé = structure sans étiquettes ; renforcement = récompense.
