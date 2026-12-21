## Le protocole commun

Tous les TP suivent la même chaîne. La règle d’or : le jeu de **test** est mis de côté au début et ne sert qu’à la toute fin, comme un examen dont on ne voit pas les sujets à l’avance ; sinon la note obtenue est trop optimiste.

```mermaid
%% La chaîne de traitement commune à tous les TP de machine learning
flowchart TB
  A[Charger et explorer les données] --> B[Séparer X et Y, encoder la cible]
  B --> C[Découper apprentissage / test]
  C --> D[Normaliser avec les stats de l’apprentissage]
  D --> E[Entraîner sur l’apprentissage]
  E --> F[Évaluer une seule fois sur le test]
  classDef acc fill:#fffff6,stroke:#00000e
  class F acc
```

1. **Charger** et **comprendre** les données (`.shape`, `.columns`, `.unique()`).
2. Séparer les entrées $X$ (les colonnes qui décrivent chaque exemple) et la cible $Y$ (la colonne à prédire) ; **encoder** la cible : d’abord en entier (« chat » → 0, « chien » → 1, « oiseau » → 2), puis en ***one-hot*** : un vecteur de 0 avec un seul 1 à la position de la classe (« chien » → $(0, 1, 0)$). C’est le format attendu par une sortie softmax, qui produit elle aussi un vecteur de $K$ valeurs.
3. Découper **apprentissage / test** (environ 80 % / 20 %), ou utiliser les deux fichiers fournis.
4. **Normaliser** avec les statistiques de l’**apprentissage seulement**.
5. Entraîner, puis **évaluer sur le test** : accuracy, précision, rappel, F1, matrice de confusion.

## TP 1 — Un neurone sur deux nuages de points

> [!enonce] Énoncé du TP 1 — Apprentissage par un neurone d’un ensemble de points
> 1. **Créer le dataset** : deux ensembles de points du plan, de classe 0 et de classe 1, avec `random()` (réels entre 0 et 1), séparés géométriquement ; par exemple classe 0 dans $0 \le x \le 10$, $0 \le y \le 10$ et classe 1 dans $-10 \le x < 0$, $0 \le y \le 10$. Garder environ 80 % des points pour l’entraînement et 20 % pour le test.
> 2. **Entraîner un neurone** sur les 80 % avec l’algorithme du cours ; à la fin, $w_1$, $w_2$ et $b$ sont fixés.
> 3. **Mesurer la précision** sur le jeu de test : précision = nombre de points bien classés / nombre total de points.
> 4. **Refaire l’expérience** avec des datasets répartis différemment dans le plan.

**La démarche.** On fabrique deux nuages de points dans deux zones séparées (classe 0 à droite de l’axe vertical, classe 1 à gauche), on garde 80 % des points pour entraîner un neurone avec la règle du perceptron (à la fin, $w_1$, $w_2$ et $b$ sont fixés), puis on mesure sur les 20 % restants

$$
\text{précision} = \frac{\text{points bien classés}}{\text{points de test}}
$$

et on recommence avec d’autres répartitions. **Ce qu’on doit observer** : deux nuages **linéairement séparables** (une droite peut les séparer) sont parfaitement appris ; des nuages imbriqués (disposition en XOR, un cercle dans un anneau) ne le sont pas par un seul neurone, qui ne sait tracer qu’une droite.

**Programme complet** (Python pur ; testé : 100 % de précision sur le test, convergence en 5 époques) :

```python
"""TP 1 (IA) : un neurone apprend à séparer deux ensembles de points du plan."""
import random

def creer_dataset(nb_points=200):
    """Phase 1 : classe 0 dans [0, 10] × [0, 10], classe 1 dans [-10, 0[ × [0, 10]."""
    points = []
    for _ in range(nb_points // 2):
        points.append((random.random() * 10, random.random() * 10, 0))
        points.append((-random.random() * 10, random.random() * 10, 1))
    random.shuffle(points)
    coupure = int(0.8 * len(points))          # 80 % entraînement, 20 % test
    return points[:coupure], points[coupure:]

def predire(w1, w2, b, x1, x2):
    return 1 if w1 * x1 + w2 * x2 + b >= 0 else 0     # fonction seuil

def entrainer(train, eta=0.1, epoques_max=100):
    """Phase 2 : règle du perceptron, jusqu'à une époque sans erreur."""
    w1 = w2 = b = 0.0
    for epoque in range(epoques_max):
        erreurs = 0
        for x1, x2, y in train:
            e = y - predire(w1, w2, b, x1, x2)       # -1, 0 ou +1
            if e != 0:
                w1 += eta * e * x1
                w2 += eta * e * x2
                b += eta * e
                erreurs += 1
        if erreurs == 0:                             # tout est bien classé : on arrête
            break
    return w1, w2, b, epoque + 1

def precision(w1, w2, b, test):
    """Phase 3 : proportion de points de test bien classés."""
    bons = sum(predire(w1, w2, b, x1, x2) == y for x1, x2, y in test)
    return bons / len(test)

if __name__ == "__main__":
    random.seed(1)
    train, test = creer_dataset()
    w1, w2, b, epoques = entrainer(train)
    print(f"w1={w1:.3f} w2={w2:.3f} b={b:.3f} après {epoques} époque(s)")
    print(f"précision sur le test : {precision(w1, w2, b, test):.2%}")
```

Pour la question 4, changer les zones dans `creer_dataset` (par exemple deux nuages séparés par la droite $y = x$, ou qui se chevauchent pour voir la précision baisser).

## Régression softmax en NumPy (MNIST, spams)

> [!enonce] Trame fournie — rétropropagation sans couche cachée (MNIST)
> Charger MNIST (60 000 images d’entraînement, 10 000 de test), aplatir les images en vecteurs de 784 valeurs divisées par 255, encoder les étiquettes en *one-hot* ($K = 10$). Compléter la trame : propagation avant `softmax(X @ W + b)`, calcul de l’erreur `pred − Y` par mini-lots de 100, gradients `gradW`, `gradb`, mise à jour avec $\eta = 0{,}1$ pendant 20 itérations, puis mesurer l’accuracy.

**Préparer les données.** Chaque image de $28 \times 28$ pixels est « aplatie » en une ligne de **784** nombres (les lignes de pixels mises bout à bout), et chaque pixel (entre 0 et 255) est divisé par 255 pour être entre 0 et 1. Les étiquettes (chiffres de 0 à 9) sont encodées en *one-hot* sur $K = 10$ classes.

**Le modèle sans couche cachée.** C’est une seule couche de 10 neurones, un par chiffre. Chaque neurone calcule un score à partir des 784 pixels ; le softmax transforme les 10 scores en 10 probabilités. Écrit avec des matrices, pour un exemple $x$ (ligne de 784 valeurs) :

$$
z = xW + b, \qquad p = \text{softmax}(z), \qquad W \in \mathbb R^{d \times K}
$$

$W$ a une ligne par pixel ($d = 784$) et une colonne par classe ($K = 10$). Avec la perte d’**entropie croisée**, le même miracle qu’avec la sigmoïde se produit : l’erreur de sortie vaut simplement `val = pred − y` (probabilités prédites moins le vecteur *one-hot*). On en déduit les gradients sur un **mini-lot** de $B$ exemples (on traite les exemples par paquets de $B$, ici 100, et on fait une mise à jour par paquet) :

```python
pred  = softmax(xb @ W + b)                 # forward : 100 × K probabilités
val   = pred - yb                           # erreur de sortie (softmax + entropie croisée)
gradW = xb.T @ val / len(xb)                # (d × 100) · (100 × K) = d × K
gradb = val.sum(axis=0, keepdims=True) / len(xb)
W -= eta * gradW                            # un pas contre le gradient
b -= eta * gradb
```

**La trame complétée** (le chargement de MNIST télécharge le jeu la première fois) :

```python
"""Trame du TP complétée : régression softmax (sans couche cachée) sur MNIST, en NumPy."""
import numpy as np
from tensorflow.keras.datasets import mnist
from tensorflow.keras.utils import to_categorical   # remplace np_utils.to_categorical (ancien Keras)

K = 10
(X_train, Y_train), (X_test, Y_test) = mnist.load_data()
X_train = X_train.reshape(60000, 784).astype("float32") / 255   # images aplaties, valeurs dans [0, 1]
X_test = X_test.reshape(10000, 784).astype("float32") / 255
Y_train = to_categorical(Y_train, K)                 # one-hot : 3 -> [0,0,0,1,0,0,0,0,0,0]
Y_test = to_categorical(Y_test, K)

def softmax(X):
    E = np.exp(X - X.max(axis=1, keepdims=True))     # stable : on soustrait le max de chaque ligne
    return E / E.sum(axis=1, keepdims=True)

def forward(images, W, b):
    return softmax(images @ W + b)

def accuracy(W, b, images, labels):
    pred = forward(images, W, b)
    return (pred.argmax(axis=1) == labels.argmax(axis=1)).mean() * 100

d, N = X_train.shape[1], X_train.shape[0]
W = np.zeros((d, K)); biais = np.zeros((1, K))
eta, batch_size, numIt = 1e-1, 100, 20
nb_batches = N // batch_size

for it in range(numIt):                              # une itération = une époque
    for k in range(nb_batches):
        xb = X_train[k * batch_size:(k + 1) * batch_size]
        yb = Y_train[k * batch_size:(k + 1) * batch_size]
        val = forward(xb, W, biais) - yb             # erreur de sortie (softmax + entropie croisée)
        gradW = xb.T @ val / batch_size              # backward
        gradb = val.sum(axis=0, keepdims=True) / batch_size
        W -= eta * gradW                             # descente de gradient
        biais -= eta * gradb
    print(f"époque {it + 1:2d} : accuracy test = {accuracy(W, biais, X_test, Y_test):.2f} %")
```

**Hyperparamètres du TP** : $\eta = 0{,}1$, mini-lots de 100 exemples, 20 **époques** (une époque = un passage complet sur toutes les données). Combien de mises à jour par époque ? Il faut autant de mini-lots qu’il en faut pour couvrir toutes les données : pour les 2972 mails du TP spam, $\lceil 2972/100 \rceil = 30$ mini-lots (29 pleins et un dernier de 72), donc 30 mises à jour par époque.

> [!tip] Softmax stable
> `np.exp(X - X.max(axis=1, keepdims=True))` : soustraire le maximum ne change pas le résultat mais évite le dépassement. $\text{softmax}(2, 0) \approx (0{,}88 ; 0{,}12)$.

## Le TP anti-spam

> [!enonce] Énoncé du TP 2 — Apprentissage supervisé (Keras)
> **Dataset anti-spam** (activités normales et anormales d’une messagerie, fichier d’entraînement de 2972 mails et fichier de prédiction de 1274 mails, 57 caractéristiques par mail) :
>
> 1. Construire un modèle M1 : réseau de neurones **sans couche cachée**.
> 2. Construire un modèle M2 : réseau de neurones **avec une couche cachée**.
>
> **Dataset cardiovasculaire**, en ne gardant que les colonnes de type discret :
>
> 3. Construire un modèle M3 (classifieur bayésien naïf) et un modèle M4 (réseau de neurones).
> 4. Évaluer M3 et M4 sur la base de test.
>
> Programmation en Python avec Keras.

2972 mails d’entraînement et 1274 de test, chacun décrit par **57 caractéristiques** (fréquences de mots et de caractères, longueurs de suites de majuscules).

| Modèle | Architecture | Accuracy (test) |
|---|---|---|
| M1 | softmax, sans couche cachée ($W$ : 57 × 2) | **93,96 %** |
| M2 | 32 neurones **ReLU** puis softmax | **95,29 %** |

**Ton programme NumPy (`tp.py`)**, modèles M1 et M2 :

```python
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
```

**Ce que change la couche cachée (modèle M2).**

- **Propagation avant** : $h = \text{ReLU}(xW_1 + b_1)$ (les 32 neurones cachés), puis $p = \text{softmax}(hW_2 + b_2)$ (la sortie).
- **Rétropropagation** : l’erreur de sortie `val2 = pred − y` est renvoyée vers la couche cachée par `val1 = (val2 @ W2.T) * relu_derivative(z1)` : on la multiplie par les poids traversés (`W2.T`), puis par la dérivée de ReLU, qui vaut 1 si le neurone était allumé ($z_1 > 0$) et 0 sinon. Un neurone éteint ne reçoit donc aucune erreur.
- **Initialisation** : les poids **ne peuvent pas** partir de 0. Sinon, tous les neurones cachés calculeraient exactement la même chose, recevraient la même erreur et resteraient identiques pour toujours (inutile d’en avoir 32). On les tire au hasard avec l’**initialisation de He**, `randn(d, h) * sqrt(2/d)`, dont l’échelle est adaptée à ReLU.
- **Reproductibilité** : fixer la graine du hasard (`np.random.seed(0)`) permet de retrouver exactement les mêmes résultats ; avant de conclure qu’un modèle est meilleur, il faut comparer sur plusieurs graines.

> [!warn] Pièges rencontrés
> - **Séparateur** : `;` dans un fichier, `,` dans l’autre → `could not convert string to float` ; solution `pd.read_csv(..., sep=None, engine="python")`.
> - **Colonne en trop** (la cible) dans le fichier de test → *broadcast* (1274, 58) contre (57,) ; sélectionner les colonnes **par nom**.
> - **Cible codée différemment** (No/Yes contre 0/1) ; `pd.factorize` numérote dans l’**ordre d’apparition** : repasser par `unique_classes` et un dictionnaire, sinon l’accuracy peut valoir 1 − la vraie.
> - **Normaliser le test avec les statistiques du test** (`sc.fit_transform(X_test)` dans le notebook) est une erreur : on applique `transform` avec la moyenne et l’écart-type de l’apprentissage.
> - Juger l’accuracy par rapport à la **classe majoritaire** (≈ 60 % de mails normaux) ; en anti-spam, un **faux positif** (vrai mail jeté) est plus grave qu’un faux négatif.

## TP 2 avec Keras : refaire les quatre modèles

L’énoncé du TP 2 demande quatre modèles, programmés en Python avec Keras :

| modèle | données | type |
|---|---|---|
| M1 | spams (57 caractéristiques) | réseau **sans** couche cachée |
| M2 | spams | réseau **avec** une couche cachée |
| M3 | maladies cardiaques (colonnes discrètes) | classifieur **bayésien naïf** |
| M4 | maladies cardiaques (mêmes colonnes) | réseau de neurones |

Puis : **comparer M3 et M4 sur la base de test**. Cette partie explique ce qu’il faut savoir, puis donne les deux programmes complets, testés, et la façon d’interpréter leurs résultats.

### À quoi sert Keras ?

**Keras construit et entraîne les réseaux de neurones à ta place.** Dans la version NumPy (`tp.py`), tu codais tout toi-même : la passe avant `X @ W + b` puis softmax, la perte, **les gradients** (`gradW = xb.T @ val / B`, qu’il fallait dériver à la main), la mise à jour `W -= eta * gradW`, la boucle sur les époques et les mini-lots. Avec Keras, on **décrit** le réseau (combien de couches, de neurones, quelle activation) ; Keras calcule les gradients automatiquement et fait tourner la descente de gradient.

Les quatre instructions à connaître :

| instruction | rôle | équivalent dans `tp.py` |
|---|---|---|
| `keras.Sequential([...])` | un réseau = une pile de couches, dans l’ordre | l’enchaînement des calculs de la passe avant |
| `layers.Dense(n, activation=...)` | une couche de `n` neurones, chacun relié à toutes les entrées | `X @ W + b` puis l’activation |
| `modele.compile(optimizer, loss, metrics)` | choisir **comment** apprendre : la méthode de descente, la perte à minimiser, ce qu’on affiche | `eta`, l’entropie croisée |
| `modele.fit(X, y, epochs, batch_size)` | **entraîner** : époques et mini-lots | les deux boucles `for it` et `for b` |
| `modele.predict(X)` | une probabilité par classe pour chaque exemple | la passe avant finale |

M3 n’est pas un réseau : c’est un Bayes naïf, qui apprend en **comptant** ; on le code à la main avec pandas (ou avec `CategoricalNB` de scikit-learn, qui donne exactement les mêmes prédictions).

### Préparer l’environnement (et les pièges rencontrés)

```bash
cd ".../IA/Tamine/tpia"                       # le dossier qui contient Data_set
/Library/Frameworks/Python.framework/Versions/3.13/bin/python3.13 -m venv venv
source venv/bin/activate
python --version                              # Python 3.13.x
python -m pip install tensorflow pandas scikit-learn
python ex1v2.py                               # lancer depuis ce dossier
```

> [!warn] Les erreurs rencontrées, et leur cause
> - **`ModuleNotFoundError: No module named 'tensorflow'` alors que l’installation a réussi** : `pip3` n’était pas celui du venv (« Defaulting to user installation ») et a installé TensorFlow pour un autre Python. Dans un venv, toujours écrire `python -m pip install …`.
> - **Version de Python** : TensorFlow 2.21 est publié pour Python 3.13 (paquets `cp313`). Un venv en Python 3.14 risque de ne pas trouver de version compatible : on recrée le venv avec Python 3.13.
> - **`can't open file '.../"/Users/.../ex1v2.py"'`** : le chemin était entouré de deux sortes de guillemets (bouton « Run » de VS Code, chemin avec des espaces). Lancer `python ex1v2.py` depuis le dossier, ou choisir l’interpréteur `./venv/bin/python` dans VS Code.
> - **Erreur dans `read_csv` (`get_handle`)** : le nom du fichier ne correspondait pas. Le vrai nom est `Cardiovascular Disease Prediction - For model creation.csv` (avec « Prediction »). Pour copier les noms exacts : `ls Data_set/*` dans le terminal. Les espaces dans les noms ne posent aucun problème dans une chaîne Python entre guillemets.
> - **`operation not permitted` avec `docker compose`** : le dossier était dans la Corbeille de macOS, que le Terminal n’a pas le droit de lire. Travailler depuis un dossier normal.

### M1 et M2 : le spam avec Keras

**Ce qu’on reprend de `tp.py` :** le chargement (`sep=None` pour détecter le séparateur), la sélection des colonnes **par nom** (le fichier de prédiction a une colonne `Spam` en plus), `pd.factorize` pour transformer No/Yes en 0/1, la normalisation avec les statistiques de l’**entraînement**, et la même évaluation.

**Ce que Keras remplace :** les deux modèles et leur apprentissage.

- **M1** = `Dense(2, softmax)` seule : aucune couche cachée, c’est une **régression softmax**. Elle calcule `X @ W + b` avec $W$ de taille 57 × 2.
- **M2** = `Dense(32, relu)` puis `Dense(2, softmax)` : une couche cachée de 32 neurones ReLU. Keras initialise les poids **au hasard** (comme l’initialisation de He de `tp.py`), jamais à 0.
- **Les mêmes réglages que la version NumPy**, pour pouvoir comparer : `SGD(learning_rate=0.1)` (descente de gradient de pas 0,1), lots de 100, 20 époques.
- **La perte `sparse_categorical_crossentropy`** : c’est l’entropie croisée pour plusieurs classes avec sortie softmax, quand les étiquettes sont des **indices** (0 ou 1) et non des vecteurs one-hot. Elle évite de fabriquer le one-hot.
- **`keras.utils.set_random_seed(0)`** : fixe le hasard (poids de départ, ordre des lots) pour retrouver les mêmes résultats à chaque exécution.

**Le programme complet (`ex1v2.py`)** :

```python
"""
TP 2 (IA) — Détection de spam avec Keras : modèles M1 et M2.

  M1 : réseau de neurones SANS couche cachée (régression softmax : 57 entrées -> 2 sorties)
  M2 : réseau de neurones AVEC une couche cachée (57 -> 32 neurones ReLU -> 2 sorties)

Même préparation des données que la version NumPy (tp.py) ; seule la partie
« réseau + apprentissage » change : Keras calcule les gradients et fait la
descente de gradient à notre place.
"""
import numpy as np
import pandas as pd
from tensorflow import keras
from tensorflow.keras import layers

# Résultats reproductibles (même tirage des poids initiaux à chaque exécution)
keras.utils.set_random_seed(0)


# ---------------------------------------------------------------------------
# 1. Chargement des données
# ---------------------------------------------------------------------------
# sep=None : pandas détecte tout seul le séparateur (';' ou ',')
df_train = pd.read_csv("Data_set/Spam/Spam detection - For model creation.csv", sep=None, engine="python")
df_predict = pd.read_csv("Data_set/Spam/Spam detection - For prediction.csv", sep=None, engine="python")

# La cible (No / Yes) est la première colonne du fichier d'entraînement
target_column = df_train.columns[0]
feature_columns = [c for c in df_train.columns if c != target_column]
print("Train :", df_train.shape, "| Predict :", df_predict.shape)

# On prend les colonnes PAR NOM : le fichier de prédiction peut avoir une colonne en plus (Spam)
X_train_raw = df_train[feature_columns].values.astype("float32")
X_pred_raw = df_predict[feature_columns].values.astype("float32")

# Classes -> indices 0, 1 (unique_classes garde la correspondance, ex. ['No', 'Yes'])
y_train, unique_classes = pd.factorize(df_train[target_column])
K = len(unique_classes)          # nombre de classes (2)
d = X_train_raw.shape[1]         # nombre de caractéristiques (57)

# Normalisation avec la moyenne et l'écart-type de l'ENTRAÎNEMENT uniquement
mean = X_train_raw.mean(axis=0)
std = X_train_raw.std(axis=0) + 1e-8
X_train = (X_train_raw - mean) / std
X_pred = (X_pred_raw - mean) / std


# ---------------------------------------------------------------------------
# 2. Les deux modèles
# ---------------------------------------------------------------------------
def modele_m1():
    """M1 : aucune couche cachée. Une seule couche Dense = X @ W + b (W : 57 x 2), puis softmax."""
    return keras.Sequential([
        keras.Input(shape=(d,)),
        layers.Dense(K, activation="softmax"),
    ])


def modele_m2():
    """M2 : une couche cachée de 32 neurones ReLU, puis la couche de sortie softmax."""
    return keras.Sequential([
        keras.Input(shape=(d,)),
        layers.Dense(32, activation="relu"),   # poids initialisés au hasard (pas à 0)
        layers.Dense(K, activation="softmax"),
    ])


def entrainer(modele, nom):
    """Mêmes réglages que la version NumPy : descente de gradient, pas 0,1, lots de 100, 20 époques."""
    modele.compile(
        optimizer=keras.optimizers.SGD(learning_rate=0.1),
        # « sparse » : les étiquettes sont des indices (0 ou 1), pas des vecteurs one-hot
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    historique = modele.fit(X_train, y_train, epochs=20, batch_size=100, verbose=0)
    print(f"{nom} — accuracy finale sur l'entraînement : {historique.history['accuracy'][-1]:.4f}")
    return modele


m1 = entrainer(modele_m1(), "M1 (sans couche cachée)")
m2 = entrainer(modele_m2(), "M2 (avec couche cachée)")

# Architecture et nombre de paramètres de chaque modèle
m1.summary()
m2.summary()


# ---------------------------------------------------------------------------
# 3. Prédictions sur le fichier de prédiction
# ---------------------------------------------------------------------------
# predict renvoie une probabilité par classe ; argmax garde la plus probable
classes_m1 = m1.predict(X_pred, verbose=0).argmax(axis=1)
classes_m2 = m2.predict(X_pred, verbose=0).argmax(axis=1)

df_predict["prediction_M1_sans_couche"] = unique_classes[classes_m1]
df_predict["prediction_M2_avec_couche"] = unique_classes[classes_m2]
df_predict.to_csv("predictions_keras.csv", index=False)
print("Prédictions enregistrées dans predictions_keras.csv")

# Si le fichier de prédiction contient la vraie réponse (colonne Spam en 0/1), on évalue
if "Spam" in df_predict.columns:
    # Les prédictions sont des noms de classes ('No' / 'Yes') : on les ramène à 0 / 1
    correspondance = {"No": 0, "Yes": 1}
    m1_binaire = np.array([correspondance[c] for c in unique_classes[classes_m1]])
    m2_binaire = np.array([correspondance[c] for c in unique_classes[classes_m2]])
    y_vrai = df_predict["Spam"].values.astype(int)

    print(f"Accuracy M1 (sans couche) : {(m1_binaire == y_vrai).mean():.4f}")
    print(f"Accuracy M2 (avec couche) : {(m2_binaire == y_vrai).mean():.4f}")
```

**Les résultats obtenus :**

```text
Train : (2972, 58) | Predict : (1274, 58)
M1 (sans couche cachée) — accuracy finale sur l'entraînement : 0.9361
M2 (avec couche cachée) — accuracy finale sur l'entraînement : 0.9512
Accuracy M1 (sans couche) : 0.9349
Accuracy M2 (avec couche) : 0.9521
```

**Lire le résumé `summary()`.** Il donne le nombre de **paramètres** (poids + biais) que chaque couche apprend :

| couche | sortie | paramètres | calcul | dans `tp.py` |
|---|---|---|---|---|
| M1 `dense` | (None, 2) | 116 | 57 × 2 poids + 2 biais | `W`, `biais` |
| M2 `dense_1` | (None, 32) | 1 856 | 57 × 32 + 32 | `W1`, `b1` |
| M2 `dense_2` | (None, 2) | 66 | 32 × 2 + 2 | `W2`, `b2` |

`None` est le nombre d’exemples traités d’un coup, non fixé à l’avance ; « Optimizer params: 2 » sont deux compteurs internes de l’optimiseur, pas des paramètres du modèle.

**Interpréter.**

| | M1 | M2 |
|---|---|---|
| accuracy entraînement | 93,6 % | 95,1 % |
| accuracy sur les 1 274 mails de prédiction | **93,5 %** | **95,2 %** |
| mails mal classés | ≈ 83 | ≈ 61 |

- **M2 est meilleur** de 1,7 point, soit environ 22 erreurs de moins : M1 ne peut tracer qu’une frontière **linéaire** (un hyperplan) entre spams et mails normaux ; la couche cachée ReLU permet une frontière **courbe**, qui combine les caractéristiques. Le gain est modeste parce qu’une frontière presque linéaire sépare déjà bien les deux classes.
- **Pas de surapprentissage** : pour chaque modèle, le score d’entraînement et celui sur des mails jamais vus sont presque égaux. Un modèle qui apprendrait par cœur aurait un score d’entraînement bien plus haut.
- **Mêmes résultats que la version NumPy** (93,96 % et 95,29 %) : c’est le même calcul. Les écarts de quelques dixièmes (1 à 6 mails) viennent du hasard (poids de départ, ordre des lots) et pourraient s’inverser avec une autre graine.

> [!tip] NumPy ou Keras ?
> Pour **rendre le TP**, la version Keras : c’est ce que demande l’énoncé, le code est plus court et les gradients sont forcément justes. Pour **comprendre et réviser**, la version NumPy : elle montre ce que Keras cache (passe avant, gradient `xb.T @ (pred − y)`, rétropropagation à travers ReLU). Le mieux est de rendre Keras et de signaler que la version NumPy codée à la main donne les mêmes scores.

### M3 et M4 : les maladies cardiaques

#### Le vocabulaire de l’énoncé

- **Classe** : une des catégories que le modèle doit prédire. Ici, la colonne cible `GOAL-Heart Disease` vaut **Yes** (malade) ou **No** (sain). Dans le TD SNCF, les classes étaient « Retard » et « à l’Heure » ; dans le TD phishing, P et L.
- **Colonne discrète** : une colonne qui ne prend qu’un **petit nombre de valeurs** bien séparées (Sex 0/1, Chest Pain type 1 à 4, Thalassemia 3/6/7…). Une colonne **continue** prend presque n’importe quelle valeur (âge, tension, cholestérol, fréquence cardiaque maximale, dépression ST avec décimales). L’énoncé ne garde que les discrètes, parce que le Bayes naïf apprend en **comptant** : un cholestérol de 233 mg/dl n’apparaît qu’une fois sur 303 patients, on ne peut rien compter dessus. Le programme prend comme discrète toute colonne d’au plus 10 valeurs différentes ; il en trouve 8.
- **Base de test** : des patients **jamais vus pendant l’apprentissage**, dont on connaît la vraie réponse. Ici, le fichier « For prediction » (91 patients), qui contient la colonne cible. « Comparer M3 et M4 à l’aide de la base de test » = faire prédire les **mêmes** 91 patients aux deux modèles et compter leurs bonnes réponses. On n’évalue jamais sur la base d’apprentissage : un modèle peut l’apprendre par cœur.
- **Référence « toujours Yes »** (*baseline*) : un faux modèle qui répond toujours la classe la plus fréquente, sans rien regarder. Ici, 48 malades sur 91 patients de test, donc il a 52,7 % de bonnes réponses. Un vrai modèle n’est utile que s’il fait **nettement mieux**.
- **One-hot** : on remplace une colonne de catégories par **une colonne 0/1 par valeur**. « Chest Pain type » (1 à 4) devient quatre colonnes `type_1` … `type_4`, avec un seul 1 par patient. C’est indispensable pour le **réseau** (M4) : il calcule des sommes pondérées, et sinon il croirait que le type 4 vaut « 4 fois » le type 1. Le Bayes naïf, lui, compte des valeurs : il n’en a pas besoin.

#### L’algorithme du Bayes naïf (M3), en langage naturel

C’est exactement le TD SNCF, avec des patients au lieu de trains.

1. **A priori** : pour chaque classe C, P(C) = (nombre de patients de la classe C) / (nombre total de patients). Ici P(No) = 0,455 et P(Yes) = 0,545.
2. **Vraisemblances** : pour chaque colonne discrète, chaque valeur v et chaque classe C, on se place **à l’intérieur** de la classe C et on compte la proportion de patients qui ont la valeur v. Avec le **lissage de Laplace** :

   $$
   P(\text{colonne} = v \mid C) = \frac{\text{nombre de patients de C avec la valeur } v + 1}{\text{nombre de patients de C} + \text{nombre de valeurs possibles de la colonne}}
   $$

   Le +1 évite qu’une valeur jamais vue dans une classe donne une probabilité nulle (qui annulerait tout le produit, comme dans le TD phishing).
3. **Prédiction** : pour un patient, le score de chaque classe vaut P(C) × le produit des P(valeur du patient | C) sur toutes les colonnes ; on prédit la classe au **plus grand score**. En pratique, on **additionne les logarithmes** au lieu de multiplier, pour que le produit ne s’arrondisse pas à 0 (le classement ne change pas, car log est croissant).

Dans le programme, `entrainer_bayes` fait les étapes 1 et 2 (des comptages, rangés dans une table par colonne), et `predire_bayes` fait l’étape 3. On a vérifié que ses prédictions sont identiques à 100 % à celles de `CategoricalNB(alpha=1)` de scikit-learn.

**M4** utilise les **mêmes 8 colonnes**, encodées en one-hot, avec une couche cachée de 16 neurones ReLU et une sortie **sigmoïde** (une seule probabilité, celle d’être malade) ; la perte qui va avec est `binary_crossentropy`, l’optimiseur `adam` (une descente de gradient qui règle seule le pas de chaque poids). `reindex` garantit que la base de test a exactement les mêmes colonnes one-hot que la base d’apprentissage.

**Le programme complet (`ex2.py`)** :

```python
"""TP 2 (IA) — Maladies cardiaques : M3 (Bayes naïf à la main) et M4 (réseau Keras), comparés sur la base de test."""
import numpy as np
import pandas as pd
from tensorflow import keras
from tensorflow.keras import layers

keras.utils.set_random_seed(0)  

DOSSIER = "Data_set/Cardiovasculaire/"
df_train = pd.read_csv(DOSSIER + "Cardiovascular Disease Prediction - For model creation.csv", sep=None, engine="python")
df_test = pd.read_csv(DOSSIER + "Cardiovascular Disease Prediction - For prediction.csv", sep=None, engine="python")
print("Train :", df_train.shape, "| Test :", df_test.shape)

# ---------------------------------------------------------------------------
# 1. Cible et colonnes discrètes
# ---------------------------------------------------------------------------
cible = "GOAL-Heart Disease"

# Colonnes discrètes : au plus 10 valeurs différentes (on exclut la cible et les identifiants)
discretes = [c for c in df_train.columns if c != cible and c.lower() != "id" and df_train[c].nunique() <= 10]
print("Colonnes discrètes gardées :", discretes)

# Base de test : le fichier « For prediction » s'il contient la vraie réponse,
# sinon 20 % du fichier d'entraînement mis de côté (tirés au hasard)
if cible not in df_test.columns:
    print("Pas de cible dans le fichier de prédiction : on garde 20 % de l'entraînement pour tester.")
    df_test = df_train.sample(frac=0.2, random_state=0)
    df_train = df_train.drop(df_test.index)

# Les classes (ex. 0 / 1 ou No / Yes), dans un ordre fixe
classes = sorted(df_train[cible].unique())
y_train = df_train[cible].values
y_test = df_test[cible].values


# ---------------------------------------------------------------------------
# 2. Modèle M3 : Bayes naïf « à la main »
# ---------------------------------------------------------------------------
def entrainer_bayes(df, colonnes, cible, alpha=1.0):
    """Apprentissage = comptages. Renvoie les a priori et une table de vraisemblances par colonne."""
    n = len(df)
    # P(classe) = proportion de chaque classe
    a_priori = {c: (df[cible] == c).sum() / n for c in classes}

    vraisemblances = {}
    for col in colonnes:
        valeurs = df[col].unique()                       # valeurs possibles de la colonne
        table = {}
        for c in classes:
            dans_c = df[df[cible] == c]                  # on se place à l'intérieur de la classe c
            for v in valeurs:
                compte = (dans_c[col] == v).sum()
                # Laplace : +1 en haut, + (nombre de valeurs possibles) en bas
                table[(v, c)] = (compte + alpha) / (len(dans_c) + alpha * len(valeurs))
            # valeur jamais vue à l'entraînement : comme si son compte valait 0
            table[("inconnue", c)] = alpha / (len(dans_c) + alpha * len(valeurs))
        vraisemblances[col] = table
    return a_priori, vraisemblances


def predire_bayes(df, colonnes, a_priori, vraisemblances):
    """Pour chaque patient : score(c) = log P(c) + somme des log P(valeur | c) ; on garde la plus grande."""
    predictions = []
    for _, patient in df.iterrows():
        scores = {}
        for c in classes:
            score = np.log(a_priori[c])                  # on additionne des log au lieu de multiplier
            for col in colonnes:
                table = vraisemblances[col]
                p = table.get((patient[col], c), table[("inconnue", c)])
                score += np.log(p)
            scores[c] = score
        predictions.append(max(scores, key=scores.get))  # classe au plus grand score
    return np.array(predictions)


a_priori, vraisemblances = entrainer_bayes(df_train, discretes, cible)
print("A priori :", {c: round(p, 3) for c, p in a_priori.items()})
pred_m3 = predire_bayes(df_test, discretes, a_priori, vraisemblances)


# ---------------------------------------------------------------------------
# 3. Modèle M4 : réseau de neurones sur les mêmes colonnes
# ---------------------------------------------------------------------------
# Les colonnes discrètes sont des catégories (cholestérol 1, 2, 3…) : on les encode en
# one-hot, une colonne 0/1 par valeur, pour que le réseau ne les prenne pas pour des nombres.
X_train = pd.get_dummies(df_train[discretes].astype(str))
X_test = pd.get_dummies(df_test[discretes].astype(str))
# Même liste de colonnes des deux côtés (une valeur absente d'un fichier donne une colonne de 0)
X_test = X_test.reindex(columns=X_train.columns, fill_value=0)
X_train = X_train.values.astype("float32")
X_test = X_test.values.astype("float32")

# Cible en 0 / 1 : indice de la classe dans la liste « classes »
y_train_num = np.array([classes.index(c) for c in y_train])

m4 = keras.Sequential([
    keras.Input(shape=(X_train.shape[1],)),
    layers.Dense(16, activation="relu"),        # couche cachée
    layers.Dense(1, activation="sigmoid"),      # sortie : probabilité d'être de la classe 1 (malade)
])
m4.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
m4.fit(X_train, y_train_num, epochs=10, batch_size=128, verbose=0)

proba = m4.predict(X_test, verbose=0).ravel()
pred_m4 = np.array([classes[1] if p >= 0.5 else classes[0] for p in proba])


# ---------------------------------------------------------------------------
# 4. Évaluation de M3 et M4 sur la base de test
# ---------------------------------------------------------------------------
def evaluer(nom, pred):
    accuracy = (pred == y_test).mean()
    print(f"\n{nom} — accuracy : {accuracy:.4f}")
    # Matrice de confusion : lignes = vraie classe, colonnes = classe prédite
    print(pd.crosstab(pd.Series(y_test, name="vraie"), pd.Series(pred, name="prédite")))


evaluer("M3 (Bayes naïf)", pred_m3)
evaluer("M4 (réseau de neurones)", pred_m4)

# Point de comparaison : toujours répondre la classe la plus fréquente
majoritaire = max(a_priori, key=a_priori.get)
print(f"\nRéférence (toujours « {majoritaire} ») : {(y_test == majoritaire).mean():.4f}")
```

**Les résultats obtenus :**

```text
Train : (303, 14) | Test : (91, 14)
Colonnes discrètes gardées : ['Sex', 'Chest Pain type', 'Fasting blood pressure (>120mg/dl)', 'Resting ECG results',
  'Exercise induced angina', 'Slope of the ST segment', 'Number of major vessels colored by flourosopy', 'Thalassemia']
A priori : {'No': 0.455, 'Yes': 0.545}

M3 (Bayes naïf) — accuracy : 0.8571        M4 (réseau de neurones) — accuracy : 0.7802
prédite  No  Yes                            prédite  No  Yes
vraie                                       vraie
No       36    7                            No       37    6
Yes       6   42                            Yes      14   34

Référence (toujours « Yes ») : 0.5275
```

**Lire une matrice de confusion** : les lignes donnent la **vraie** classe, les colonnes la classe **prédite**. La diagonale (No→No, Yes→Yes) compte les bonnes réponses. Pour M3, la case (Yes, No) = 6 : six malades déclarés sains (**faux négatifs**) ; la case (No, Yes) = 7 : sept sains déclarés malades (**faux positifs**).

**Interpréter.**

| | M3 Bayes naïf | M4 réseau | toujours « Yes » |
|---|---|---|---|
| accuracy | **85,7 %** | 78,0 % | 52,7 % |
| malades détectés | 42 / 48 = **87,5 %** | 34 / 48 = 70,8 % | |
| sains reconnus | 36 / 43 = 83,7 % | 37 / 43 = 86,0 % | |
| malades ratés | **6** | 14 | |

- **Les deux modèles apprennent vraiment** : 78 à 86 % contre 53 % pour la référence.
- **M3 est le meilleur, surtout là où ça compte** : en médecine, rater un malade (faux négatif) est l’erreur la plus grave. M3 en rate 6 sur 48, M4 en rate 14.
- **Pourquoi le Bayes naïf gagne ici.** Avec seulement 303 patients, un modèle à peu de paramètres (quelques proportions par colonne) s’estime bien ; le réseau (environ 400 poids) manque de données. Et surtout, **M4 est sous-entraîné** : avec `batch_size=128` et 303 patients, chaque époque ne fait que 3 mises à jour des poids, soit 30 pas de descente de gradient en 10 époques. Avec `epochs=100, batch_size=16`, il se rapproche probablement de M3.
- **Prudence** : la base de test ne compte que 91 patients (un patient = 1,1 point). Et si l’on règle le réseau pour améliorer son score **sur ces 91 patients**, on adapte le modèle à l’examen : les réglages se font sur une **base de validation** prise dans l’apprentissage (`validation_split`), la base de test ne sert qu’à l’évaluation finale.
- **L’hypothèse « naïve »** (les colonnes sont indépendantes une fois la classe connue) est fausse en médecine : douleur thoracique et angine d’effort sont liées. Le Bayes naïf reste pourtant le meilleur ici : c’est un résultat classique sur les petits jeux de données catégorielles.

> [!exam] À retenir du TP 2
> - Keras : `Sequential` + `Dense` décrivent le réseau ; `compile` choisit l’optimiseur et la perte ; `fit` entraîne ; `predict` donne les probabilités. Les gradients sont calculés automatiquement.
> - Sortie **softmax** + étiquettes entières → `sparse_categorical_crossentropy` ; softmax + one-hot → `categorical_crossentropy` ; une sortie **sigmoïde** → `binary_crossentropy`.
> - Nombre de paramètres d’une couche `Dense` : entrées × neurones + neurones (les biais).
> - Couche cachée ReLU = frontière non linéaire (M2 > M1 de 1,7 point sur les spams).
> - Bayes naïf = comptages + Laplace + somme de log ; colonnes **discrètes** seulement ; pas besoin de one-hot.
> - Évaluer sur une **base de test** jamais vue, comparer à la **référence** (classe majoritaire), lire la **matrice de confusion** (faux négatifs en médecine, faux positifs en anti-spam).

### Pour aller plus loin

L’exemple du cours sur MNIST :

```python
network = Sequential()
network.add(layers.Dense(512, activation='relu', input_shape=(784,)))  # couche cachée
network.add(layers.Dense(10, activation='softmax'))                     # 10 classes
network.compile(optimizer='rmsprop', loss='categorical_crossentropy', metrics=['accuracy'])
network.fit(train_images, train_label, epochs=5, batch_size=128,
            validation_data=(test_images, test_label))
```

Ce réseau atteint environ **98 %** sur MNIST (le commentaire du support dit « sans couche cachée », mais il y en a bien une de 512 neurones). Les étiquettes y sont encodées en one-hot (`to_categorical`), d’où `categorical_crossentropy`.

Le notebook « qualité des vins » empile trois couches cachées ReLU de 512, 128 et 16 neurones, avec **Dropout(0,5)** (la moitié des neurones éteints au hasard à chaque pas, contre le surapprentissage), une sortie sigmoïde et l’optimiseur Adam.

## Comparer des classifieurs avec scikit-learn

> [!enonce] Énoncé — Détection de spam avec scikit-learn
> 1. Importer le dataset Spam.
> 2. Préparer les données pour des classifieurs.
> 3. Construire des modèles : régression logistique, réseau de neurones, SVM, descente de gradient (`SGDClassifier`), arbre de décision, forêt aléatoire, XGBoost.
> 4. Pour chaque méthode, afficher la précision, le F1-score, le rappel, les courbes d’accuracy (apprentissage et test) et la matrice de confusion.

Même interface pour tous : `model.fit(X_train, y_train)`, `model.predict(X_test)`, puis `classification_report` (précision, rappel, F1 par classe) et `confusion_matrix`.

| Méthode | Classe scikit-learn |
|---|---|
| Régression logistique | `LogisticRegression()` |
| Descente de gradient stochastique | `SGDClassifier()` |
| SVM linéaire / à noyau gaussien | `SVC(kernel='linear')`, `SVC(kernel='rbf', C=10)` |
| Forêt aléatoire | `RandomForestClassifier(n_estimators=200)` |
| Arbre de décision | `DecisionTreeClassifier()` |
| Boosting de gradient | `xgboost.XGBClassifier()` |

> [!warn] Erreurs du notebook
> - `DecisionTreeRegressor` est un **régresseur** : pour classer, `DecisionTreeClassifier`. Le rapport y est en outre calculé sur `y_pred` (prédictions du SVM) au lieu de `y_predict`.
> - `accuracy_score(y_test, y_predict*100)` : multiplier les étiquettes par 100 fausse le score ; on multiplie le **résultat** par 100.

**Programme complet du TP** (testé ; sans fichier il génère des données synthétiques, sinon passer le chemin du CSV à `charger`) :

```python
"""Détection de spam : comparer plusieurs classifieurs scikit-learn (TP 2, version scikit-learn)."""
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")                            # pas de fenêtre : on enregistre les figures
import matplotlib.pyplot as plt
from sklearn.model_selection import train_test_split, learning_curve
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
from sklearn.metrics import precision_score, recall_score, f1_score, confusion_matrix
from sklearn.linear_model import LogisticRegression, SGDClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier

def charger(chemin=None):
    """1-2. Importer et préparer : X = 57 caractéristiques, y = 1 si spam."""
    if chemin is None:                           # pas de fichier : données synthétiques pour tester
        from sklearn.datasets import make_classification
        return make_classification(n_samples=2000, n_features=57, random_state=0)
    df = pd.read_csv(chemin, sep=None, engine="python")
    cible = df.columns[0]                        # colonne GOAL-Spam (No / Yes)
    y = (df[cible].astype(str) == "Yes").astype(int).values
    X = df.drop(columns=[cible]).values.astype(float)
    return X, y

def modeles():
    m = {
        "Régression logistique": LogisticRegression(max_iter=2000),
        "Réseau de neurones": MLPClassifier(hidden_layer_sizes=(32,), max_iter=500, random_state=0),
        "SVM": SVC(kernel="rbf", C=10),
        "Descente de gradient": SGDClassifier(random_state=0),
        "Arbre de décision": DecisionTreeClassifier(random_state=0),
        "Forêt aléatoire": RandomForestClassifier(n_estimators=200, random_state=0),
    }
    try:
        from xgboost import XGBClassifier
        m["XGBoost"] = XGBClassifier(eval_metric="logloss")
    except ImportError:
        print("xgboost absent : pip install xgboost")
    return m

if __name__ == "__main__":
    X, y = charger()                             # ou charger("Spam detection - For model creation.csv")
    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, random_state=0, stratify=y)
    for nom, clf in modeles().items():
        modele = make_pipeline(StandardScaler(), clf)     # normalisation apprise sur le train seulement
        modele.fit(Xtr, ytr)
        p = modele.predict(Xte)
        print(f"{nom:22} précision={precision_score(yte, p):.3f} rappel={recall_score(yte, p):.3f} "
              f"F1={f1_score(yte, p):.3f}  matrice={confusion_matrix(yte, p).tolist()}")
        # 4. courbes d'accuracy (entraînement / test) selon la taille du jeu d'entraînement
        tailles, sc_tr, sc_te = learning_curve(modele, X, y, cv=5, scoring="accuracy",
                                               train_sizes=np.linspace(0.1, 1, 5))
        plt.figure()
        plt.plot(tailles, sc_tr.mean(axis=1), label="entraînement")
        plt.plot(tailles, sc_te.mean(axis=1), label="test (validation croisée)")
        plt.title(nom); plt.xlabel("exemples d'entraînement"); plt.ylabel("accuracy"); plt.legend()
        plt.savefig(f"courbe_{nom.replace(' ', '_')}.png"); plt.close()
```

**Validation croisée.** Un seul découpage apprentissage/test peut tomber par chance sur un test facile. `cross_val_score(model, X, y, cv=5, scoring="accuracy")` découpe les données en 5 parts, entraîne sur 4 parts et évalue sur la 5ᵉ, et recommence 5 fois en changeant la part de test : on obtient 5 scores, dont on regarde la moyenne et la dispersion.

**Le piège de l’accuracy.** Sur le détecteur « est-ce un 5 ? » de MNIST, seuls 10 % des images sont des 5 : un modèle qui répond toujours « non » a déjà 90 % d’accuracy sans rien avoir appris. Il faut regarder la **matrice de confusion** (`cross_val_predict` puis `confusion_matrix`) pour voir combien de 5 sont réellement détectés.

## DBSCAN

DBSCAN est un clustering **par densité** : un groupe est une zone où les points sont serrés. Deux réglages : un rayon `eps` et un nombre minimal de voisins `min_samples`.

- Un point est un **point cœur** s’il a au moins `min_samples` voisins à distance au plus `eps`.
- Un **cluster** est formé de points cœurs reliés de proche en proche, plus leurs voisins.
- Un point qui n’appartient à aucun cluster est du **bruit** (étiquette −1).

**Comparé aux k-moyennes** : pas besoin de fixer le nombre de groupes à l’avance, les groupes peuvent avoir **n’importe quelle forme** (par exemple les deux « lunes » imbriquées de `make_moons`, que les k-moyennes coupent mal), et les valeurs aberrantes sont détectées automatiquement. En revanche, le résultat dépend beaucoup du choix de `eps`.

```python
x, y = make_moons(n_samples=1000, noise=0.05)
dbscan = DBSCAN(eps=0.05, min_samples=5).fit(x)
dbscan.labels_                 # cluster de chaque point (−1 = bruit)
dbscan.core_sample_indices_    # indices des points cœurs
```

> [!exam] À retenir
> - 80/20, normalisation avec les stats d’apprentissage, évaluation sur le test.
> - Softmax + entropie croisée : erreur `pred − y`, `gradW = X.T @ val / B`.
> - Spam : 93,96 % sans couche cachée, 95,29 % avec 32 ReLU ; initialisation de He, jamais tout à 0.
> - Pandas : séparateur, colonnes par nom, ordre de `factorize`.
> - DBSCAN : `eps`, `min_samples`, points cœurs, bruit −1, formes quelconques.
