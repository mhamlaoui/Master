## Ce qu’on te demande

Une épreuve de data science fournit un jeu de données (CSV, JSON, base, parfois un modèle déjà entraîné) et demande d’en extraire une **information cachée** : une anomalie dans des mesures, un message caché dans des statistiques, le résultat d’un petit modèle à interroger.

## Toujours commencer par regarder les données

```python
import pandas as pd

df = pd.read_csv("donnees.csv")
print(df.shape)          # nombre de lignes et de colonnes
print(df.head(10))       # les 10 premières lignes
print(df.dtypes)         # type de chaque colonne
print(df.describe())     # moyenne, min, max, écart-type des colonnes numériques
print(df.isna().sum())   # valeurs manquantes par colonne
```

Cette inspection (quelques secondes) évite de foncer dans la mauvaise direction. Beaucoup d’épreuves se résolvent en **triant, filtrant ou regroupant** correctement :

```python
df.sort_values("colonne", ascending=False).head(10)   # trier
df[df["montant"] > 1000]                               # filtrer
df.groupby("categorie")["montant"].sum()               # regrouper et agréger
df["colonne"].value_counts().tail(10)                  # les valeurs les plus RARES
```

> [!tip] L’anomalie est souvent la valeur rare
> Dans beaucoup d’épreuves, l’information se cache dans la ligne qui sort du lot : la catégorie qui n’apparaît qu’une fois, la valeur hors de l’intervalle attendu, l’horodatage impossible. `value_counts()`, `min`, `max` et un tri la font ressortir.

## Visualiser pour voir un message

L’œil repère un motif qu’un calcul seul manquerait. Un message est parfois caché dans des **coordonnées** $(x, y)$ : invisible dans le tableau, il forme un dessin ou du texte une fois tracé.

```python
import matplotlib.pyplot as plt

plt.scatter(df["x"], df["y"])
plt.gca().set_aspect("equal")         # repère orthonormé, sinon le dessin est déformé
plt.savefig("nuage.png")

df["valeur"].plot(kind="hist", bins=50)
plt.savefig("histogramme.png")
```

> [!tip] Tracer avant de calculer
> Devant un jeu de points, trace-le **d’abord**. Un flag dessiné apparaît tout de suite, alors qu’aucune statistique ne l’aurait révélé.

## Quand un modèle est fourni

Si l’épreuve donne un modèle entraîné (`.pkl`, `.pt`, `.h5`), le but est en général de l’**utiliser** pour prédire, ou d’exploiter une faiblesse (reconnaître une image bruitée qui encode un message).

```python
import pickle
with open("modele.pkl", "rb") as f:
    modele = pickle.load(f)
print(modele)                           # regarder sa structure
prediction = modele.predict(donnees)    # l'utiliser sur de nouvelles données
```

> [!warn] `pickle` exécute du code
> Charger un `.pkl` peut **exécuter du code arbitraire** à l’ouverture. Ne charge un pickle que s’il vient de l’épreuve, et dans ta machine virtuelle.

> [!exam] À retenir
> L’approche gagnante est **itérative** : regarder, formuler une hypothèse simple, la tester avec deux lignes de code, corriger. On n’écrit jamais le bon script du premier coup. Ton cours d’IA couvre déjà les petits modèles (k-NN, Bayes, k-means, un réseau Keras) si une épreuve demande d’en entraîner un.
