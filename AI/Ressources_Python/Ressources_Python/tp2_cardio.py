# =========================================================================
#  TP2 - Intelligence Artificielle  -  Dataset Cardiovasculaire (Q3 & Q4)
#
#  Objectif :
#    - garder uniquement les colonnes DISCRETES du dataset
#    - M3 : classifieur de type reseau de Bayes naif
#    - M4 : classifieur de type reseau de neurones (Keras)
#    - evaluer M3 et M4 sur la base de test
# =========================================================================

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.preprocessing import OrdinalEncoder, OneHotEncoder
from sklearn.naive_bayes import CategoricalNB
from sklearn.metrics import accuracy_score, confusion_matrix, ConfusionMatrixDisplay

from tensorflow import keras
from tensorflow.keras import layers

np.random.seed(42)
keras.utils.set_random_seed(42)

# -------------------------------------------------------------------------
# 1) Lecture des donnees (sep auto : ';' pour l'entrainement, ',' pour le test)
# -------------------------------------------------------------------------
dossier = "Data_set/Cardiovasculaire/"
train = pd.read_csv(dossier + "Cardiovascular Disease Prediction - For model creation.csv",
                    sep=None, engine="python")
test  = pd.read_csv(dossier + "Cardiovascular Disease Prediction - For prediction.csv",
                    sep=None, engine="python")

cible = "GOAL-Heart Disease"

# -------------------------------------------------------------------------
# 2) On ne garde QUE les colonnes discretes (Q3)
#    (on exclut age, tension, cholesterol, freq. cardiaque max, depression ST)
# -------------------------------------------------------------------------
colonnes_discretes = [
    "Sex",
    "Chest Pain type",
    "Fasting blood pressure (>120mg/dl)",
    "Resting ECG results",
    "Exercise induced angina",
    "Slope of the ST segment",
    "Number of major vessels colored by flourosopy",
    "Thalassemia",
]

X_train = train[colonnes_discretes].astype(str)
X_test  = test[colonnes_discretes].astype(str)

# cible Yes/No -> 1/0
y_train = (train[cible] == "Yes").astype(int).values
y_test  = (test[cible]  == "Yes").astype(int).values

print("Colonnes discretes gardees :", len(colonnes_discretes))
print("Train :", X_train.shape, "  Test :", X_test.shape)

# =========================================================================
#  M3 : Reseau de Bayes naif (Naive Bayes categoriel)
# =========================================================================
# encodage des categories en entiers (meme vocabulaire pour train et test)
encodeur = OrdinalEncoder()
encodeur.fit(pd.concat([X_train, X_test]))
X_train_nb = encodeur.transform(X_train)
X_test_nb  = encodeur.transform(X_test)

M3 = CategoricalNB()
M3.fit(X_train_nb, y_train)

y_pred_M3 = M3.predict(X_test_nb)
acc_M3 = accuracy_score(y_test, y_pred_M3)
print(f"\n[M3 - Bayes naif]        Accuracy test : {acc_M3*100:.2f}%")

# =========================================================================
#  M4 : Reseau de neurones (Keras)
# =========================================================================
# encodage one-hot des colonnes discretes
onehot = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
onehot.fit(X_train)
X_train_nn = onehot.transform(X_train)
X_test_nn  = onehot.transform(X_test)

M4 = keras.Sequential([
    layers.Input(shape=(X_train_nn.shape[1],)),
    layers.Dense(16, activation="relu"),
    layers.Dense(1,  activation="sigmoid"),
])
M4.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])

historique = M4.fit(X_train_nn, y_train,
                    epochs=100, batch_size=16, verbose=0)

y_pred_M4 = (M4.predict(X_test_nn, verbose=0) >= 0.5).astype(int).ravel()
acc_M4 = accuracy_score(y_test, y_pred_M4)
print(f"[M4 - Reseau de neurones] Accuracy test : {acc_M4*100:.2f}%")

# =========================================================================
#  Q4 : Evaluation / comparaison sur la base de test
# =========================================================================
mat_M3 = confusion_matrix(y_test, y_pred_M3)
mat_M4 = confusion_matrix(y_test, y_pred_M4)

fig, axes = plt.subplots(1, 3, figsize=(16, 4.5))

ConfusionMatrixDisplay(mat_M3, display_labels=["No", "Yes"]).plot(
    ax=axes[0], cmap="Blues", colorbar=False)
axes[0].set_title(f"M3 - Bayes naif  ({acc_M3*100:.1f}%)")

ConfusionMatrixDisplay(mat_M4, display_labels=["No", "Yes"]).plot(
    ax=axes[1], cmap="Blues", colorbar=False)
axes[1].set_title(f"M4 - Reseau de neurones  ({acc_M4*100:.1f}%)")

axes[2].plot(historique.history["loss"])
axes[2].set_title("M4 - Courbe d'apprentissage")
axes[2].set_xlabel("Epochs")
axes[2].set_ylabel("Loss")
axes[2].grid()

plt.tight_layout()
plt.show()
