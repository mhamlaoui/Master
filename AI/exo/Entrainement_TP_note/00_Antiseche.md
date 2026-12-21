# Antisèche TP noté IA 1

À relire juste avant l'épreuve. Tout vient de tes TP1 à TP4 et des notebooks du prof.

## 1. Squelette de n'importe quel TP (dans cet ordre)

```python
import numpy as np, pandas as pd, matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, ConfusionMatrixDisplay

df = pd.read_csv("fichier.csv", delimiter=";")        # vérifier ; ou ,
df.head(); df.shape; df.isnull().sum(); df["cible"].value_counts()

y = LabelEncoder().fit_transform(df["cible"])          # Yes/No -> 1/0
X = df.drop(columns="cible")
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

sc = StandardScaler()
X_tr = sc.fit_transform(X_tr)     # fit sur le TRAIN
X_te = sc.transform(X_te)         # transform seulement sur le TEST
```

Pièges vus en TP2 : le fichier d'entraînement est en `;`, celui de test en `,`, et la cible ne porte pas le même nom (`GOAL-Spam` vs `Spam`).

## 2. Keras

```python
from keras.models import Sequential
from keras.layers import Dense, Input, Dropout

model = Sequential()
model.add(Input(shape=(X_tr.shape[1],)))
model.add(Dense(16, activation="relu"))          # couche cachée (à enlever pour « sans couche cachée »)
model.add(Dense(1, activation="sigmoid"))        # binaire
model.compile(loss="binary_crossentropy", optimizer="adam", metrics=["accuracy"])
model.summary()
h = model.fit(X_tr, y_tr, epochs=50, batch_size=32, validation_split=0.2, verbose=0)

plt.plot(h.history["accuracy"]); plt.plot(h.history["val_accuracy"])
y_pred = (model.predict(X_te) > 0.5).astype(int).ravel()
```

| Problème | Dernière couche | Loss | Prédiction |
|---|---|---|---|
| Binaire | `Dense(1, "sigmoid")` | `binary_crossentropy` | `> 0.5` |
| Multiclasse, y = 0,1,2… | `Dense(K, "softmax")` | `sparse_categorical_crossentropy` | `.argmax(axis=1)` |
| Multiclasse, y one-hot (`to_categorical`) | `Dense(K, "softmax")` | `categorical_crossentropy` | `.argmax(axis=1)` |
| Régression | `Dense(1)` (linéaire) | `mse` | valeur brute |

Nombre de paramètres d'une couche Dense : `entrées × neurones + neurones`.

Images MNIST : `X.reshape(-1, 784).astype("float32") / 255`.

Déséquilibre : `model.fit(..., class_weight={classe: poids})`, poids = `n_total / (n_classes × n_classe)`.

## 3. sklearn : tous les modèles ont la même interface

```python
model.fit(X_tr, y_tr); y_pred = model.predict(X_te)
```

| Méthode | Import |
|---|---|
| Régression logistique | `from sklearn.linear_model import LogisticRegression` (`max_iter=1000`) |
| SVM | `from sklearn.svm import SVC` |
| Descente de gradient | `from sklearn.linear_model import SGDClassifier` |
| KNN | `from sklearn.neighbors import KNeighborsClassifier` |
| Arbre de décision | `from sklearn.tree import DecisionTreeClassifier` |
| Forêt aléatoire | `from sklearn.ensemble import RandomForestClassifier` |
| Réseau de neurones | `from sklearn.neural_network import MLPClassifier` |
| Bayes naïf (continu / discret) | `from sklearn.naive_bayes import GaussianNB, CategoricalNB` |
| XGBoost | `from xgboost import XGBClassifier` (`pip install xgboost`) |
| K-means / DBSCAN | `from sklearn.cluster import KMeans, DBSCAN` |
| Régression linéaire | `from sklearn.linear_model import LinearRegression` |

`CategoricalNB` veut des entiers : passer par `OrdinalEncoder()` d'abord. Pour un réseau, encoder les catégories en one-hot : `pd.get_dummies`.

## 4. Neurone en numpy (TP1)

```python
Z = X @ W + b;  A = 1 / (1 + np.exp(-Z))
L = -np.mean(y*np.log(A+1e-15) + (1-y)*np.log(1-A+1e-15))
dW = X.T @ (A - y) / m;  db = np.sum(A - y) / m
W -= lr * dW;  b -= lr * db
```
`y` doit être une colonne `(m, 1)` : `y.reshape(-1, 1)`. Frontière : `x2 = -(W[0]*x1 + b) / W[1]`.

Une couche cachée (XOR) : `dZ2 = A2 - y`, `dZ1 = (dZ2 @ W2.T) * A1 * (1 - A1)`.

## 5. Métriques

Matrice de confusion sklearn (binaire) : `[[TN, FP], [FN, TP]]`, lignes = vraie classe, colonnes = prédite.

- Accuracy = bien classés / total (trompeuse si classes déséquilibrées)
- Précision = TP / (TP + FP) : « quand je dis positif, ai-je raison ? »
- Rappel = TP / (TP + FN) : « ai-je trouvé tous les positifs ? » (médecine : on veut un bon rappel des malades)
- F1 = 2PR / (P + R)

## 6. Phrases de conclusion qui rapportent des points

- Comparer train et validation : écart grandissant ⇒ **sur-apprentissage** (remèdes : moins de neurones, `Dropout`, moins d'epochs / `EarlyStopping`, plus de données).
- Toujours donner une **baseline** (prédire la classe majoritaire) avant de dire qu'un modèle est bon.
- Sur un petit test (91 patients), 1 erreur ≈ 1 % : une différence de 1-2 % n'est pas significative.
- Dire **quelle erreur coûte le plus cher** dans le contexte (spam : fausse alerte ; médecine : malade raté).
- Toujours normaliser avant un réseau, KNN, SVM ou une descente de gradient. Les arbres n'en ont pas besoin.
