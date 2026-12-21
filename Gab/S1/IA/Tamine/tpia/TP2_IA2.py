# =========================================================================
#  TP2 - Intelligence Artificielle
#  Retro-propagation du gradient faite a la main (meme trame que le cours :
#  fonctions forward() / accuracy() et affichage de l'accuracy par epoch).
#  Seuls numpy et pandas sont requis.
#
#  Partie 1 - Anti-Spam        : Q1 (M1 sans couche), Q2 (M2 avec couche)
#  Partie 2 - Cardiovasculaire : Q3 (colonnes discretes, M3 Bayes + M4), Q4
#
#  A lancer depuis le dossier qui contient Data_set/ (chemins relatifs).
# =========================================================================

import numpy as np
import pandas as pd


# -------------------------------------------------------------------------
#  Fonctions communes (trame du cours)
# -------------------------------------------------------------------------
def softmax(X):
    E = np.exp(X - np.max(X, axis=1, keepdims=True))   # -max : stabilite numerique
    return (E.T / np.sum(E, axis=1)).T

def relu(X):
    return np.maximum(0, X)

def relu_derivative(X):
    return (X > 0).astype(float)

def one_hot(indices, K):
    Y = np.zeros((len(indices), K))
    Y[np.arange(len(indices)), indices] = 1.0
    return Y

# --- modele SANS couche cachee ---
def forward(images, W, b):
    return softmax(np.matmul(images, W) + b)

def accuracy(W, b, images, labels):
    pred = forward(images, W, b)
    return np.where(pred.argmax(axis=1) != labels.argmax(axis=1), 0., 1.).mean() * 100.0

# --- modele AVEC une couche cachee ---
def forward_mlp(images, W1, b1, W2, b2):
    return softmax(relu(np.matmul(images, W1) + b1) @ W2 + b2)

def accuracy_mlp(images, labels, W1, b1, W2, b2):
    pred = forward_mlp(images, W1, b1, W2, b2)
    return np.where(pred.argmax(axis=1) != labels.argmax(axis=1), 0., 1.).mean() * 100.0


# #########################################################################
#  PARTIE 1 - ANTI-SPAM  (Q1 & Q2)
# #########################################################################
print("==================== PARTIE 1 : ANTI-SPAM ====================")

# Chargement : sep=None laisse pandas détecter ';' ou ',' automatiquement
df_train = pd.read_csv("Data_set/Spam/Spam detection - For model creation.csv",
                       sep=None, engine="python")
df_predict = pd.read_csv("Data_set/Spam/Spam detection - For prediction.csv",
                         sep=None, engine="python")

target_column = df_train.columns[0]
feature_columns = [c for c in df_train.columns if c != target_column]

X_train = df_train[feature_columns].values.astype("float32")
X_test = df_predict[feature_columns].values.astype("float32")

# Encodage des classes d'entrainement en indices
Y_train_encoded, unique_classes = pd.factorize(df_train[target_column])
K = len(unique_classes)
N, d = X_train.shape

# Normalisation (statistiques de l'entrainement uniquement)
mean = X_train.mean(axis=0)
std = X_train.std(axis=0) + 1e-8
X_train = (X_train - mean) / std
X_test = (X_test - mean) / std

# One-Hot des labels (train + test) pour pouvoir mesurer l'accuracy par epoch
Y_train = one_hot(Y_train_encoded, K)
str_to_idx = {c: i for i, c in enumerate(unique_classes)}
inv_corr = {0: "No", 1: "Yes"}      # la base de test code la cible en 0/1
y_test_idx = np.array([str_to_idx[inv_corr[t]] for t in df_predict["Spam"].astype(int)])
Y_test = one_hot(y_test_idx, K)

print(N, "train samples |", X_test.shape[0], "test samples")

# Hyperparamètres
eta = 1e-1
batch_size = 100
nb_batches = int(float(N) / batch_size)
numIt = 20

# ---------- Q1 : M1 - reseau SANS couche cachee ----------
print("\n--- Q1 : M1 (sans couche cachee) ---")
W = np.zeros((d, K))
biais = np.zeros((1, K))

for it in range(numIt):
    for b in range(nb_batches):
        # Forward
        pred = forward(X_train[b*batch_size:(b+1)*batch_size], W, biais)
        val = pred - Y_train[b*batch_size:(b+1)*batch_size]
        # Backward
        gradW = 1.0/batch_size * np.matmul(X_train[b*batch_size:(b+1)*batch_size].T, val)
        gradb = 1.0/batch_size * val.sum(axis=0, keepdims=True)
        # Mise à jour
        W = W - eta * gradW
        biais = biais - eta * gradb
    print("epoch", it,
          "accuracy train=", round(accuracy(W, biais, X_train, Y_train), 2),
          "accuracy test=", round(accuracy(W, biais, X_test, Y_test), 2))

# ---------- Q2 : M2 - reseau AVEC une couche cachee ----------
print("\n--- Q2 : M2 (avec une couche cachee ReLU) ---")
hidden_dim = 32
np.random.seed(42)
W1 = np.random.randn(d, hidden_dim) * np.sqrt(2.0 / d)          # init de He
b1 = np.zeros((1, hidden_dim))
W2 = np.random.randn(hidden_dim, K) * np.sqrt(2.0 / hidden_dim)
b2 = np.zeros((1, K))

for it in range(numIt):
    for b in range(nb_batches):
        xb = X_train[b*batch_size:(b+1)*batch_size]
        yb = Y_train[b*batch_size:(b+1)*batch_size]
        # Forward
        z1 = xb @ W1 + b1
        h1 = relu(z1)
        pred = softmax(h1 @ W2 + b2)
        # Backward
        val2 = pred - yb
        gradW2 = h1.T @ val2 / batch_size
        gradb2 = val2.sum(axis=0, keepdims=True) / batch_size
        val1 = (val2 @ W2.T) * relu_derivative(z1)
        gradW1 = xb.T @ val1 / batch_size
        gradb1 = val1.sum(axis=0, keepdims=True) / batch_size
        # Mise à jour
        W2 -= eta * gradW2;  b2 -= eta * gradb2
        W1 -= eta * gradW1;  b1 -= eta * gradb1
    print("epoch", it,
          "accuracy train=", round(accuracy_mlp(X_train, Y_train, W1, b1, W2, b2), 2),
          "accuracy test=", round(accuracy_mlp(X_test, Y_test, W1, b1, W2, b2), 2))


# #########################################################################
#  PARTIE 2 - CARDIOVASCULAIRE  (Q3 & Q4)
# #########################################################################
print("\n================ PARTIE 2 : CARDIOVASCULAIRE ================")

df_train = pd.read_csv("Data_set/Cardiovasculaire/Cardiovascular Disease Prediction - For model creation.csv",
                       sep=None, engine="python")
df_predict = pd.read_csv("Data_set/Cardiovasculaire/Cardiovascular Disease Prediction - For prediction.csv",
                         sep=None, engine="python")

target_column = df_train.columns[0]

# Q3 : on ne garde que les colonnes DISCRETES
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
print("Colonnes discrètes gardées :", len(feature_columns))

X_train_cat = df_train[feature_columns].astype(str)
X_pred_cat = df_predict[feature_columns].astype(str)

Y_train_encoded, unique_classes = pd.factorize(df_train[target_column])
K = len(unique_classes)
N = len(X_train_cat)
y_true = df_predict[target_column].astype(str).values

# ---------- Q3 : M3 - reseau de Bayes naif (categoriel, Laplace) ----------
print("\n--- Q3 : M3 (reseau de Bayes naif) ---")
log_priors = np.log(np.bincount(Y_train_encoded, minlength=K) / N)

tables = []
valeurs_par_colonne = []
for col in feature_columns:
    valeurs = X_train_cat[col].unique()
    valeurs_par_colonne.append(valeurs)
    nb_valeurs = len(valeurs)
    table_col = []
    for c in range(K):
        sous_col = X_train_cat[col][Y_train_encoded == c]
        total = len(sous_col) + nb_valeurs
        table_col.append({v: ((sous_col == v).sum() + 1) / total for v in valeurs})
    tables.append(table_col)

def predire_bayes(X):
    predictions = []
    for i in range(len(X)):
        log_probas = log_priors.copy()
        for c in range(K):
            for j, col in enumerate(feature_columns):
                v = X[col].iloc[i]
                p = tables[j][c].get(v, 1.0 / (len(valeurs_par_colonne[j]) + 1))
                log_probas[c] += np.log(p)
        predictions.append(np.argmax(log_probas))
    return np.array(predictions)

classes_m3 = predire_bayes(X_pred_cat)

# ---------- Q3 : M4 - reseau de neurones (1 couche cachee) ----------
print("--- Q3 : M4 (reseau de neurones, 1 couche cachee) ---")
X_train_oh = pd.get_dummies(X_train_cat)
X_pred_oh = pd.get_dummies(X_pred_cat).reindex(columns=X_train_oh.columns, fill_value=0)

X_train = X_train_oh.values.astype("float32")
X_test = X_pred_oh.values.astype("float32")
d = X_train.shape[1]

mean = X_train.mean(axis=0)
std = X_train.std(axis=0) + 1e-8
X_train = (X_train - mean) / std
X_test = (X_test - mean) / std

Y_train = one_hot(Y_train_encoded, K)
str_to_idx = {c: i for i, c in enumerate(unique_classes)}
y_test_idx = np.array([str_to_idx[s] for s in y_true])
Y_test = one_hot(y_test_idx, K)

eta = 1e-1
batch_size = 32
nb_batches = int(np.ceil(N / batch_size))
numIt = 200
hidden_dim = 32

np.random.seed(42)
W1 = np.random.randn(d, hidden_dim) * np.sqrt(2.0 / d)
b1 = np.zeros((1, hidden_dim))
W2 = np.random.randn(hidden_dim, K) * np.sqrt(2.0 / hidden_dim)
b2 = np.zeros((1, K))

for it in range(numIt):
    for b in range(nb_batches):
        xb = X_train[b*batch_size:(b+1)*batch_size]
        yb = Y_train[b*batch_size:(b+1)*batch_size]
        if len(xb) == 0:
            continue
        z1 = xb @ W1 + b1
        h1 = relu(z1)
        pred = softmax(h1 @ W2 + b2)
        val2 = pred - yb
        gradW2 = h1.T @ val2 / len(xb)
        gradb2 = val2.sum(axis=0, keepdims=True) / len(xb)
        val1 = (val2 @ W2.T) * relu_derivative(z1)
        gradW1 = xb.T @ val1 / len(xb)
        gradb1 = val1.sum(axis=0, keepdims=True) / len(xb)
        W2 -= eta * gradW2;  b2 -= eta * gradb2
        W1 -= eta * gradW1;  b1 -= eta * gradb1
    if it % 40 == 0 or it == numIt - 1:
        print("epoch", it,
              "accuracy train=", round(accuracy_mlp(X_train, Y_train, W1, b1, W2, b2), 2),
              "accuracy test=", round(accuracy_mlp(X_test, Y_test, W1, b1, W2, b2), 2))

classes_m4 = forward_mlp(X_test, W1, b1, W2, b2).argmax(axis=1)

# ---------- Q4 : evaluation finale M3 / M4 ----------
print("\n--- Q4 : evaluation sur la base de test ---")
acc_m3 = (unique_classes[classes_m3] == y_true).mean() * 100
acc_m4 = (unique_classes[classes_m4] == y_true).mean() * 100
print(f"Accuracy M3 (Bayes naif)        : {acc_m3:.2f}%")
print(f"Accuracy M4 (reseau de neurones) : {acc_m4:.2f}%")

def matrice_confusion(vrai, predit):
    M = np.zeros((K, K), dtype=int)
    for v, p in zip(vrai, predit):
        M[list(unique_classes).index(v), list(unique_classes).index(p)] += 1
    return M

print("\nClasses :", list(unique_classes))
print("Matrice de confusion M3 :\n", matrice_confusion(y_true, unique_classes[classes_m3]))
print("Matrice de confusion M4 :\n", matrice_confusion(y_true, unique_classes[classes_m4]))
