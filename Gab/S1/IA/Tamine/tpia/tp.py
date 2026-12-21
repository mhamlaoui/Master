import numpy as np
import pandas as pd

# 1. Chargement : sep=None laisse pandas détecter ';' ou ',' automatiquement
df_train = pd.read_csv("Data_set/Spam/Spam detection - For model creation.csv",sep=None, engine="python")
df_predict = pd.read_csv("Data_set/Spam/Spam detection - For prediction.csv",sep=None, engine="python")

# La cible est la première colonne du fichier d'entraînement
target_column = df_train.columns[0]
feature_columns = [c for c in df_train.columns if c != target_column]

# Vérification rapide : si ça affiche 1 colonne, le séparateur est encore mal détecté
print("Train :", df_train.shape, "| Predict :", df_predict.shape)

X_train_raw = df_train[feature_columns].values.astype("float32")
Y_train_raw = df_train[target_column].values

# On garde uniquement les colonnes connues à l'entraînement, dans le même ordre
colonnes_en_trop = [c for c in df_predict.columns if c not in feature_columns]
if colonnes_en_trop:
    print("Colonnes ignorées dans le fichier de prédiction :", colonnes_en_trop)

X_pred_raw = df_predict[feature_columns].values.astype("float32")

N, d = X_train_raw.shape

# Encodage des classes en indices, puis One-Hot
Y_train_encoded, unique_classes = pd.factorize(Y_train_raw)
K = len(unique_classes)

Y_train = np.zeros((N, K))
Y_train[np.arange(N), Y_train_encoded] = 1.0

# Normalisation (statistiques calculées uniquement sur l'entraînement)
mean = X_train_raw.mean(axis=0)
std = X_train_raw.std(axis=0) + 1e-8
X_train = (X_train_raw - mean) / std
X_pred = (X_pred_raw - mean) / std


# Fonctions d'activation
def softmax(X):
    E = np.exp(X - np.max(X, axis=1, keepdims=True))
    return E / np.sum(E, axis=1, keepdims=True)

def relu(X):
    return np.maximum(0, X)

def relu_derivative(X):
    return (X > 0).astype(float)


# Hyperparamètres communs
eta = 1e-1
batch_size = 100
nb_batches = int(np.ceil(N / batch_size))
numIt = 20

# ---------- Modèle 1 : régression softmax (sans couche cachée) ----------
W = np.zeros((d, K))
biais = np.zeros((1, K))

for it in range(numIt):
    for b in range(nb_batches):
        xb = X_train[b * batch_size:(b + 1) * batch_size]
        yb = Y_train[b * batch_size:(b + 1) * batch_size]
        if len(xb) == 0:
            continue

        # Forward
        pred = softmax(xb @ W + biais)
        val = pred - yb

        # Backward
        gradW = xb.T @ val / len(xb)
        gradb = val.sum(axis=0, keepdims=True) / len(xb)

        # Mise à jour
        W -= eta * gradW
        biais -= eta * gradb

classes_m1 = softmax(X_pred @ W + biais).argmax(axis=1)


# ---------- Modèle 2 : une couche cachée ReLU ----------
hidden_dim = 32
W1 = np.random.randn(d, hidden_dim) * np.sqrt(2.0 / d)   # init de He
b1 = np.zeros((1, hidden_dim))
W2 = np.random.randn(hidden_dim, K) * np.sqrt(2.0 / hidden_dim)
b2 = np.zeros((1, K))

for it in range(numIt):
    for b in range(nb_batches):
        xb = X_train[b * batch_size:(b + 1) * batch_size]
        yb = Y_train[b * batch_size:(b + 1) * batch_size]
        if len(xb) == 0:
            continue

        # Forward
        z1 = xb @ W1 + b1
        h1 = relu(z1)
        pred = softmax(h1 @ W2 + b2)

        # Backward
        val2 = pred - yb
        gradW2 = h1.T @ val2 / len(xb)
        gradb2 = val2.sum(axis=0, keepdims=True) / len(xb)

        val1 = (val2 @ W2.T) * relu_derivative(z1)
        gradW1 = xb.T @ val1 / len(xb)
        gradb1 = val1.sum(axis=0, keepdims=True) / len(xb)

        # Mise à jour
        W2 -= eta * gradW2
        b2 -= eta * gradb2
        W1 -= eta * gradW1
        b1 -= eta * gradb1

classes_m2 = softmax(relu(X_pred @ W1 + b1) @ W2 + b2).argmax(axis=1)

df_predict["prediction_M1_sans_couche"] = unique_classes[classes_m1]
df_predict["prediction_M2_avec_couche"] = unique_classes[classes_m2]

if "Spam" in df_predict.columns:
    # Les prédictions sont des indices dans unique_classes (ex. ['No', 'Yes'])
    # On les convertit en 0/1 selon le texte : 'Yes' -> 1, 'No' -> 0
    correspondance = {"No": 0, "Yes": 1}
    m1_binaire = np.array([correspondance[c] for c in unique_classes[classes_m1]])
    m2_binaire = np.array([correspondance[c] for c in unique_classes[classes_m2]])

    y_vrai = df_predict["Spam"].values.astype(int)

    print(f"Accuracy M1 (sans couche) : {(m1_binaire == y_vrai).mean():.4f}")
    print(f"Accuracy M2 (avec couche) : {(m2_binaire == y_vrai).mean():.4f}")