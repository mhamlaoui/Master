@@ id=perceptron ch=apprentissage title="La règle d'apprentissage du perceptron"
Le perceptron calcule $\hat y = 1$ si $w \cdot x + b \ge 0$, sinon $0$. Après chaque exemple, il corrige ses poids :

$$
w \leftarrow w + \eta\,(y - \hat y)\,x, \qquad b \leftarrow b + \eta\,(y - \hat y)
$$

Si la prédiction est juste, $y - \hat y = 0$ : rien ne bouge. On apprend ici le **ET logique**, qui est linéairement séparable.

```trou-python
import numpy as np

X = np.array([ [0, 0], [0, 1], [1, 0], [1, 1] ])
y = np.array([0, 0, 0, 1])                    # ET logique

def predire(w, b, x):
    return 1 if [[np.dot(w, x) + b ‖ w @ x + b]] >= 0 else 0


def entrainer(X, y, eta=0.1, epoques=20):
    w = np.zeros(X.shape[1])
    b = 0.0
    for _ in range(epoques):
        for x, cible in zip(X, y):
            erreur = cible - predire(w, b, x)  # 0 si juste, +1 ou -1 sinon
            w = w + eta * [[erreur * x]]
            b = b + eta * [[erreur]]
    return w, b


w, b = entrainer(X, y)
print("w =", w, "b =", b)
print([predire(w, b, x) for x in X])
---test---
assert [predire(w, b, x) for x in X] == [0, 0, 0, 1]
w2, b2 = entrainer(X, np.array([0, 1, 1, 1]))   # OU logique
assert [predire(w2, b2, x) for x in X] == [0, 1, 1, 1]
```

Et le **XOR** ? Essaie : le perceptron ne converge jamais, parce qu'aucune droite ne sépare les deux classes.

```exec-python
import numpy as np
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]]); y = np.array([0, 1, 1, 0])
w, b = np.zeros(2), 0.0
for epoque in range(50):
    erreurs = 0
    for x, c in zip(X, y):
        e = c - (1 if w @ x + b >= 0 else 0)
        w, b = w + 0.1 * e * x, b + 0.1 * e
        erreurs += abs(e)
    if epoque % 10 == 0:
        print("époque", epoque, "erreurs :", erreurs)
```

@@ id=activations ch=reseaux title="Sigmoïde, softmax et entropie croisée"
- **Sigmoïde** : $\sigma(z) = \frac{1}{1 + e^{-z}}$, entre 0 et 1, de dérivée $\sigma'(z) = \sigma(z)(1 - \sigma(z))$.
- **Softmax** : transforme $K$ scores en $K$ probabilités, $\text{softmax}(z)_k = \frac{e^{z_k}}{\sum_j e^{z_j}}$. On soustrait d'abord le maximum (le résultat ne change pas) pour éviter que $e^{z}$ déborde.
- **Entropie croisée** pour une classe vraie $c$ : $L = -\ln p_c$.

```trou-python
import numpy as np

def sigmoide(z):
    return 1 / (1 + [[np.exp(-z)]])


def derivee_sigmoide(z):
    s = sigmoide(z)
    return [[s * (1 - s)]]


def softmax(z):
    z = z - [[np.max(z) ‖ z.max()]]               # stabilité numérique
    e = np.exp(z)
    return e / [[np.sum(e) ‖ e.sum()]]


def entropie_croisee(probas, classe_vraie):
    return [[-np.log(probas[classe_vraie])]]


p = softmax(np.array([2.0, 1.0, 0.1]))
print(p.round(3), p.sum(), entropie_croisee(p, 0))
print(softmax(np.array([1000.0, 1000.0])))      # sans la soustraction : nan
---test---
assert abs(sigmoide(0) - 0.5) < 1e-12 and abs(derivee_sigmoide(0) - 0.25) < 1e-12
assert np.allclose(softmax(np.array([2.0, 1.0, 0.1])), [0.659, 0.242, 0.099], atol=1e-3)
assert np.allclose(softmax(np.array([1000.0, 1000.0])), [0.5, 0.5])
assert abs(entropie_croisee(np.array([0.25, 0.75]), 1) - 0.2877) < 1e-3
```

@@ id=knn ch=knn title="k plus proches voisins"
Pour classer un point : on calcule sa **distance** à tous les exemples d'entraînement, on garde les $k$ plus proches, et on prend la classe **majoritaire** parmi eux. Pas d'apprentissage : tout le travail se fait au moment de la prédiction.

```trou-python
import numpy as np
from collections import Counter

def knn(X_train, y_train, x, k=3):
    distances = np.sqrt(((X_train - x) ** 2).sum(axis=[[1]]))   # distance euclidienne à chaque exemple
    voisins = np.argsort(distances)[:[[k]]]                     # indices des k plus proches
    votes = Counter(y_train[voisins])
    return votes.[[most_common]](1)[0][0]                       # classe la plus fréquente


X_train = np.array([ [1, 1], [1, 2], [2, 1], [6, 6], [6, 7], [7, 6] ])
y_train = np.array(["A", "A", "A", "B", "B", "B"])
print(knn(X_train, y_train, np.array([2, 2])), knn(X_train, y_train, np.array([5, 5])))
---test---
assert knn(X_train, y_train, np.array([2, 2])) == "A"
assert knn(X_train, y_train, np.array([5, 5])) == "B"
assert knn(X_train, y_train, np.array([4, 4]), k=1) == "B"
```

@@ id=bayes ch=bayes title="Bayes naïf avec lissage de Laplace"
Bayes naïf choisit la classe $c$ qui maximise $P(c) \prod_i P(x_i \mid c)$. Tout s'apprend par **comptage**. Le lissage de Laplace évite les probabilités nulles :

$$
P(x_i = v \mid c) = \frac{\text{nb}(x_i = v \text{ et } c) + 1}{\text{nb}(c) + V_i}
$$

où $V_i$ est le nombre de valeurs possibles de l'attribut $i$. On additionne des **logarithmes** au lieu de multiplier (pas de nombres minuscules).

```trou-python
import math
from collections import Counter

# (ciel, vent) -> joue ?
donnees = [
    (("soleil", "faible"), "oui"), (("soleil", "fort"), "non"), (("pluie", "faible"), "oui"),
    (("pluie", "fort"), "non"), (("couvert", "faible"), "oui"), (("couvert", "fort"), "oui"),
    (("soleil", "faible"), "oui"), (("pluie", "fort"), "non"),
]
classes = Counter(c for _, c in donnees)
valeurs = [set(x[i] for x, _ in donnees) for i in range(2)]   # valeurs possibles de chaque attribut


def p_cond(i, v, c):
    nb = sum(1 for x, cl in donnees if cl == c and x[i] == v)
    return (nb + [[1]]) / (classes[c] + [[len(valeurs[i])]])


def predire(x):
    scores = {}
    for c in classes:
        score = math.log(classes[c] / [[len(donnees)]])          # log P(c)
        for i, v in enumerate(x):
            score += [[math.log(p_cond(i, v, c))]]
        scores[c] = score
    return max(scores, key=scores.get)


print(predire(("soleil", "fort")), predire(("couvert", "faible")))
---test---
assert abs(p_cond(0, "soleil", "oui") - 3 / 8) < 1e-12
assert abs(p_cond(1, "fort", "non") - 4 / 5) < 1e-12
assert predire(("couvert", "faible")) == "oui"
assert predire(("pluie", "fort")) == "non"
```

@@ id=kmeans ch=kmeans title="Une itération des k-moyennes"
Les k-moyennes alternent deux étapes jusqu'à ce que plus rien ne bouge :
1. **affectation** : chaque point va au centre le plus proche ;
2. **mise à jour** : chaque centre devient la **moyenne** des points qui lui sont affectés.

```trou-python
import numpy as np

def affecter(X, centres):
    # distances[i, j] = distance du point i au centre j
    distances = np.linalg.norm(X[:, None, :] - centres[None, :, :], axis=2)
    return distances.[[argmin]](axis=1)              # indice du centre le plus proche


def mettre_a_jour(X, groupes, k):
    return np.array([X[groupes == j].[[mean]](axis=0) for j in range(k)])


def kmeans(X, centres, max_iter=100):
    for _ in range(max_iter):
        groupes = affecter(X, centres)
        nouveaux = mettre_a_jour(X, groupes, len(centres))
        if np.allclose(nouveaux, [[centres]]):        # plus rien ne bouge : convergence
            break
        centres = nouveaux
    return centres, groupes


X = np.array([ [1, 1], [1.5, 2], [3, 4], [5, 7], [3.5, 5], [4.5, 5], [3.5, 4.5] ])
centres, groupes = kmeans(X, np.array([ [1.0, 1.0], [5.0, 7.0] ]))
print(centres.round(2), groupes)
---test---
assert list(groupes) == [0, 0, 1, 1, 1, 1, 1]
assert np.allclose(centres, [[1.25, 1.5], [3.9, 5.1]])
```

@@ id=impurete ch=arbres title="Entropie, Gini et gain d'information"
Pour choisir la question posée à un nœud d'un arbre de décision, on mesure l'**impureté** des groupes obtenus :
- entropie : $H = -\sum_k p_k \log_2 p_k$ ;
- indice de Gini : $G = 1 - \sum_k p_k^2$.

Le **gain** d'une question = impureté avant $-$ moyenne des impuretés après, **pondérée** par la taille de chaque groupe.

```trou-python
import math
from collections import Counter

def entropie(etiquettes):
    n = len(etiquettes)
    return -sum((c / n) * [[math.log2(c / n)]] for c in Counter(etiquettes).values())


def gini(etiquettes):
    n = len(etiquettes)
    return 1 - sum([[(c / n) ** 2]] for c in Counter(etiquettes).values())


def gain(parent, enfants, mesure=entropie):
    n = len(parent)
    apres = sum([[len(e) / n]] * mesure(e) for e in enfants)
    return mesure(parent) - apres


parent = ["oui"] * 9 + ["non"] * 5
gauche = ["oui"] * 6 + ["non"] * 2
droite = ["oui"] * 3 + ["non"] * 3
print(round(entropie(parent), 3), round(gini(parent), 3), round(gain(parent, [gauche, droite]), 3))
---test---
assert abs(entropie(["a", "b"]) - 1) < 1e-12 and entropie(["a", "a"]) == 0
assert abs(gini(["a", "b"]) - 0.5) < 1e-12
assert abs(entropie(parent) - 0.940) < 1e-3
assert abs(gain(parent, [gauche, droite]) - 0.048) < 1e-3
```

@@ id=keras-squelette ch=tp-ml title="Le squelette d'un modèle Keras"
Toujours les mêmes quatre étapes : **définir** l'architecture, **compiler** (optimiseur, perte, métriques), **entraîner** (`fit`), **évaluer / prédire**. Ce code est celui du TP 2 (modèle M2) ; il se lit et se complète ici, et s'exécute sur ta machine (TensorFlow ne tourne pas dans le navigateur).

```trou-pyfile
from tensorflow import keras
from tensorflow.keras import layers

d, K = 57, 2                                     # 57 caractéristiques, 2 classes (spam / pas spam)

modele = keras.[[Sequential]]([
    keras.Input(shape=(d,)),
    layers.Dense(32, activation="[[relu]]"),     # couche cachée
    layers.Dense(K, activation="[[softmax]]"),   # une probabilité par classe
])

modele.[[compile]](
    optimizer=keras.optimizers.SGD(learning_rate=0.1),
    # étiquettes = indices 0 / 1 (pas de one-hot) -> version « sparse »
    loss="[[sparse_categorical_crossentropy]]",
    metrics=["accuracy"],
)

modele.[[fit]](X_train, y_train, epochs=20, batch_size=100, verbose=0)
probas = modele.predict(X_test, verbose=0)
classes = probas.[[argmax]](axis=1)              # la classe la plus probable pour chaque ligne
```
