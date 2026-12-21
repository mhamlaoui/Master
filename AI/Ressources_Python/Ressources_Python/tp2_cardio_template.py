# =========================================================================
#  TP2 - Intelligence Artificielle - Dataset Cardiovasculaire (Q3 & Q4)
#
#  Version calquee sur le notebook du cours "Modeles_Classification.ipynb"
#  (meme structure : rename cible -> LabelEncoder -> train_test_split ->
#   StandardScaler -> fonction neuralNetwork_model() -> classification_report
#   + confusion_matrix). Imports Keras mis a jour pour TensorFlow 2.x.
#
#  Contrainte TP2 : on ne garde QUE les colonnes discretes.
#    M3 = reseau de Bayes naif        (ajoute : absent du notebook du cours)
#    M4 = reseau de neurones (Keras)  (repris de la cellule 13 du notebook)
# =========================================================================

import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

from sklearn.preprocessing import LabelEncoder, OrdinalEncoder, OneHotEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import CategoricalNB
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

# --- Imports Keras (version moderne, equivalents de ceux du notebook) ---
from tensorflow import keras
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout

np.random.seed(42)
keras.utils.set_random_seed(42)

# -------------------------------------------------------------------------
# Lecture du fichier
# -------------------------------------------------------------------------
train = pd.read_csv(
    "Data_set/Cardiovasculaire/Cardiovascular Disease Prediction - For model creation.csv",
    delimiter=";")

# Affichage informations sur le fichier
print(train.info())
print(train.isnull().sum())

# -------------------------------------------------------------------------
# Je renomme la colonne sur quoi va porter la prediction
# -------------------------------------------------------------------------
train.rename(columns={"GOAL-Heart Disease": "GOAL_Heart_Disease"}, inplace=True)
print(train.head())

# -------------------------------------------------------------------------
# Q3 : on ne garde QUE les colonnes discretes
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

# transformation du label par encodage (Yes/No -> 1/0)
label_cible = LabelEncoder()
train["GOAL_Heart_Disease"] = label_cible.fit_transform(train["GOAL_Heart_Disease"])
print(train["GOAL_Heart_Disease"].value_counts())

# Separation des donnees : variables explicatives (discretes) et label
X = train[colonnes_discretes].astype(str)
y = train["GOAL_Heart_Disease"]

# Separer les donnees d'entrainement (80%) et de test (20%)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)

# =========================================================================
#  M3 : Reseau de Bayes naif (Naive Bayes categoriel)
# =========================================================================
# encodage des categories en entiers (meme vocabulaire pour train et test)
encodeur = OrdinalEncoder()
encodeur.fit(pd.concat([X_train, X_test]))
X_train_nb = encodeur.transform(X_train)
X_test_nb = encodeur.transform(X_test)

M3 = CategoricalNB()
M3.fit(X_train_nb, y_train)

y_pred_M3 = M3.predict(X_test_nb)

print("\n================  M3 - Reseau de Bayes naif  ================")
print("Accuracy : {:.2f}%".format(accuracy_score(y_test, y_pred_M3) * 100))
print(classification_report(y_test, y_pred_M3))
Matrice_M3 = confusion_matrix(y_test, y_pred_M3)
print("Matrice de confusion :\n", Matrice_M3)

# =========================================================================
#  M4 : Reseau de neurones (Keras) - calque sur la cellule 13 du notebook
# =========================================================================
# encodage one-hot des colonnes discretes puis mise a l'echelle
onehot = OneHotEncoder(handle_unknown="ignore", sparse_output=False)
X_train_nn = onehot.fit_transform(X_train)
X_test_nn = onehot.transform(X_test)

sc = StandardScaler()
X_train_nn = sc.fit_transform(X_train_nn)
X_test_nn = sc.transform(X_test_nn)

nb_entrees = X_train_nn.shape[1]

# Je cree une fonction pour mon modele (meme forme que le notebook du cours)
def neuralNetwork_model():
    model = Sequential()
    model.add(Dense(512, input_dim=nb_entrees, kernel_initializer="normal", activation="relu"))
    model.add(Dropout(0.5))
    model.add(Dense(128, kernel_initializer="normal", activation="relu"))
    model.add(Dropout(0.5))
    model.add(Dense(16, kernel_initializer="normal", activation="relu"))
    model.add(Dense(1, activation="sigmoid"))
    model.compile(loss="binary_crossentropy", optimizer="adam", metrics=["accuracy"])
    return model

M4 = neuralNetwork_model()
print(M4.summary())

# Entrainement du modele
training = M4.fit(X_train_nn, y_train,
                  epochs=100, batch_size=32,
                  validation_data=(X_test_nn, y_test), verbose=1)

val_acc = np.mean(training.history["val_accuracy"])
print("\n%s: %.2f%%" % ("val_acc moyen", val_acc * 100))

y_pred_M4 = (M4.predict(X_test_nn) >= 0.5).astype(int).ravel()

print("\n================  M4 - Reseau de neurones  ================")
print("Accuracy : {:.2f}%".format(accuracy_score(y_test, y_pred_M4) * 100))
print(classification_report(y_test, y_pred_M4))
Matrice_M4 = confusion_matrix(y_test, y_pred_M4)
print("Matrice de confusion :\n", Matrice_M4)

# =========================================================================
#  Q4 : Comparaison des deux modeles sur la base de test
# =========================================================================
from sklearn.metrics import ConfusionMatrixDisplay

fig, axes = plt.subplots(1, 3, figsize=(16, 4.5))

ConfusionMatrixDisplay(Matrice_M3, display_labels=["No", "Yes"]).plot(
    ax=axes[0], cmap="Blues", colorbar=False)
axes[0].set_title("M3 - Bayes naif")

ConfusionMatrixDisplay(Matrice_M4, display_labels=["No", "Yes"]).plot(
    ax=axes[1], cmap="Blues", colorbar=False)
axes[1].set_title("M4 - Reseau de neurones")

axes[2].plot(training.history["loss"], label="train")
axes[2].plot(training.history["val_loss"], label="test")
axes[2].set_title("M4 - Courbe d'apprentissage")
axes[2].set_xlabel("Epochs")
axes[2].set_ylabel("Loss")
axes[2].legend()
axes[2].grid()

plt.tight_layout()
plt.show()
