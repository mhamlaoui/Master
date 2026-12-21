import numpy as np
import pandas as pd

# =========================================================================
#  TP2 - Dataset Cardiovasculaire (Q3 & Q4)
#  Meme style que tp.py (Spam) : tout est fait a la main avec numpy.
#    M3 = reseau de Bayes naif        (from scratch)
#    M4 = reseau de neurones          (1 couche cachee ReLU + softmax)
#  Q3 : on ne garde QUE les colonnes discretes.
# =========================================================================

# 1. Chargement : sep=None laisse pandas détecter ';' ou ',' automatiquement
df_train = pd.read_csv("Data_set/Cardiovasculaire/Cardiovascular Disease Prediction - For model creation.csv",
                       sep=None, engine="python")
df_predict = pd.read_csv("Data_set/Cardiovasculaire/Cardiovascular Disease Prediction - For prediction.csv",
                         sep=None, engine="python")

# La cible est la première colonne du fichier d'entraînement
target_column = df_train.columns[0]

# Q3 : on ne garde que les colonnes DISCRETES (on écarte age, tension,
# cholestérol, fréquence cardiaque max, dépression ST qui sont continues)
feature_columns = [
    "Sex",
    "Chest Pain type",
    "Fasting blood pressure (>120mg/dl)",
    "Resting ECG results",
    "Exercise induced angina",
    "Slope of the ST segment",
    "Number of major vessels colored by flourosopy",
    "Thalassemia",
]

print("Train :", df_train.shape, "| Predict :", df_predict.shape)
print("Colonnes discrètes gardées :", len(feature_columns))

# Les features sont traitées comme du texte (catégories)
X_train_cat = df_train[feature_columns].astype(str)
X_pred_cat = df_predict[feature_columns].astype(str)

# Encodage de la cible en indices (ex. 'No' -> 0, 'Yes' -> 1)
Y_train_encoded, unique_classes = pd.factorize(df_train[target_column])
K = len(unique_classes)
N = len(X_train_cat)

# Vraies classes de la base de test (pour l'évaluation, question 4)
y_true = df_predict[target_column].astype(str).values


# =========================================================================
#  M3 : Réseau de Bayes naïf (catégoriel), fait à la main
#       P(classe | X) ~ P(classe) * produit_j P(X_j = v | classe)
#       avec lissage de Laplace pour éviter les probabilités nulles.
# =========================================================================
# priors : P(classe=c)
log_priors = np.log(np.bincount(Y_train_encoded, minlength=K) / N)

# pour chaque colonne, on calcule P(valeur | classe) sous forme de dictionnaire
tables = []            # tables[j][classe][valeur] = probabilité
valeurs_par_colonne = []
for col in feature_columns:
    valeurs = X_train_cat[col].unique()
    valeurs_par_colonne.append(valeurs)
    nb_valeurs = len(valeurs)

    table_col = []
    for c in range(K):
        masque = (Y_train_encoded == c)
        sous_col = X_train_cat[col][masque]
        total = len(sous_col) + nb_valeurs          # dénominateur avec Laplace
        proba = {}
        for v in valeurs:
            compte = (sous_col == v).sum() + 1       # +1 : lissage de Laplace
            proba[v] = compte / total
        table_col.append(proba)
    tables.append(table_col)


def predire_bayes(X):
    predictions = []
    for i in range(len(X)):
        log_probas = log_priors.copy()
        for c in range(K):
            for j, col in enumerate(feature_columns):
                v = X[col].iloc[i]
                # si une valeur n'a jamais été vue à l'entraînement, proba neutre
                p = tables[j][c].get(v, 1.0 / (len(valeurs_par_colonne[j]) + 1))
                log_probas[c] += np.log(p)
        predictions.append(np.argmax(log_probas))
    return np.array(predictions)


classes_m3 = predire_bayes(X_pred_cat)


# =========================================================================
#  M4 : Réseau de neurones (1 couche cachée ReLU + softmax), from scratch
#       -> même architecture que le modèle 2 de tp.py (Spam)
# =========================================================================
# Encodage One-Hot des colonnes discrètes (numérique pour le réseau)
X_train_oh = pd.get_dummies(X_train_cat)
X_pred_oh = pd.get_dummies(X_pred_cat)
# on aligne les colonnes de la base de test sur celles de l'entraînement
X_pred_oh = X_pred_oh.reindex(columns=X_train_oh.columns, fill_value=0)

X_train_raw = X_train_oh.values.astype("float32")
X_pred_raw = X_pred_oh.values.astype("float32")
d = X_train_raw.shape[1]

# Normalisation (statistiques calculées uniquement sur l'entraînement)
mean = X_train_raw.mean(axis=0)
std = X_train_raw.std(axis=0) + 1e-8
X_train = (X_train_raw - mean) / std
X_pred = (X_pred_raw - mean) / std

# Cible en One-Hot
Y_train = np.zeros((N, K))
Y_train[np.arange(N), Y_train_encoded] = 1.0


def softmax(X):
    E = np.exp(X - np.max(X, axis=1, keepdims=True))
    return E / np.sum(E, axis=1, keepdims=True)

def relu(X):
    return np.maximum(0, X)

def relu_derivative(X):
    return (X > 0).astype(float)


# Hyperparamètres
eta = 1e-1
batch_size = 32
nb_batches = int(np.ceil(N / batch_size))
numIt = 200
hidden_dim = 32

np.random.seed(42)
W1 = np.random.randn(d, hidden_dim) * np.sqrt(2.0 / d)          # init de He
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

classes_m4 = softmax(relu(X_pred @ W1 + b1) @ W2 + b2).argmax(axis=1)


# =========================================================================
#  Q4 : Évaluation des deux modèles sur la base de test
# =========================================================================
df_predict["prediction_M3_bayes"] = unique_classes[classes_m3]
df_predict["prediction_M4_reseau"] = unique_classes[classes_m4]

acc_m3 = (unique_classes[classes_m3] == y_true).mean()
acc_m4 = (unique_classes[classes_m4] == y_true).mean()

print(f"\nAccuracy M3 (Bayes naïf)       : {acc_m3:.4f}  ({acc_m3*100:.2f}%)")
print(f"Accuracy M4 (réseau de neurones) : {acc_m4:.4f}  ({acc_m4*100:.2f}%)")


# Petite matrice de confusion faite à la main (lignes = vrai, colonnes = prédit)
def matrice_confusion(vrai, predit):
    M = np.zeros((K, K), dtype=int)
    for v, p in zip(vrai, predit):
        iv = list(unique_classes).index(v)
        ip = list(unique_classes).index(p)
        M[iv, ip] += 1
    return M

print("\nClasses :", list(unique_classes))
print("Matrice de confusion M3 :\n", matrice_confusion(y_true, unique_classes[classes_m3]))
print("Matrice de confusion M4 :\n", matrice_confusion(y_true, unique_classes[classes_m4]))
