### Neurone et apprentissage

| Élément | Formule |
|---|---|
| Score | $z = w \cdot x + b$ |
| Heaviside (perceptron) | $\hat y = 1$ si $z \ge 0$, sinon 0 |
| Règle du perceptron | $w \leftarrow w + \eta (y - \hat y) x$, $b \leftarrow b + \eta (y - \hat y)$ |
| Sigmoïde | $\sigma(z) = \frac{1}{1 + e^{-z}}$, $\sigma' = \sigma(1 - \sigma)$ |
| ReLU | $\max(0, z)$, dérivée 0 ou 1 |
| Softmax | $p_k = e^{z_k} / \sum_j e^{z_j}$ (soustraire $\max z$ avant) |
| Erreur quadratique | $L = \frac12 (\hat y - y)^2$ |
| Entropie croisée binaire | $L = -[y \ln \hat y + (1 - y) \ln(1 - \hat y)]$ |
| Entropie croisée (K classes) | $L = -\ln p_{\text{vraie classe}}$ |
| Descente de gradient | $w \leftarrow w - \alpha\, \partial L / \partial w$ |

Sigmoïde + entropie croisée (ou identité + quadratique) : $\delta = \hat y - y$, donc $\partial L / \partial w_i = (\hat y - y) x_i$.

**Rétropropagation** : $\delta^{(l)} = (W^{(l+1)\top} \delta^{(l+1)}) \odot g'(z^{(l)})$ ; $\partial L / \partial W^{(l)} = \delta^{(l)} (a^{(l-1)})^\top$ ; $\partial L / \partial b^{(l)} = \delta^{(l)}$.

Paramètres d'une couche Dense : entrées × neurones + neurones (biais). XOR : pas linéairement séparable → il faut une couche cachée.

### Évaluation

| Métrique | Formule |
|---|---|
| Exactitude (accuracy) | $(VP + VN) / \text{total}$ |
| Précision | $VP / (VP + FP)$ (parmi les alertes, combien sont vraies) |
| Rappel (sensibilité) | $VP / (VP + FN)$ (parmi les malades, combien sont trouvés) |
| F1 | $2 \cdot \frac{\text{précision} \cdot \text{rappel}}{\text{précision} + \text{rappel}}$ |

Toujours comparer à la **référence** « toujours la classe majoritaire ». Normaliser avec la moyenne et l'écart-type de l'**entraînement** seulement.

### Algorithmes classiques

- **k-NN** : distance euclidienne $\sqrt{\sum (x_i - y_i)^2}$, vote majoritaire des $k$ plus proches ; $k$ impair (2 classes) ; normaliser les attributs. Petit $k$ : sensible au bruit ; grand $k$ : frontières floues.
- **Bayes naïf** : $\hat y = \arg\max_c P(c) \prod_i P(x_i \mid c)$ (attributs supposés indépendants sachant la classe). Laplace : $\frac{\text{nb}(x_i, c) + 1}{\text{nb}(c) + V}$ ; en texte, $V$ = taille du vocabulaire et dénominateur = nombre de **mots** de la classe. Sommes de logarithmes.
- **k-moyennes** : affecter chaque point au centre le plus proche, recalculer les centres (moyennes), recommencer jusqu'à stabilité. Inertie = somme des distances² au centre ; choix de $K$ par la méthode du coude.
- **Arbres (ID3)** : entropie $H = -\sum p_k \log_2 p_k$ ; gain = $H(\text{parent}) - \sum \frac{|S_v|}{|S|} H(S_v)$ ; on choisit l'attribut au plus grand gain. Gini $= 1 - \sum p_k^2$ (CART). Élagage CART : $\alpha(p) = \delta(p) / (\text{nbf}(p) - 1)$, on élague d'abord le plus petit $\alpha$.
- **Bagging / forêts** : plusieurs arbres sur des échantillons tirés avec remise (+ attributs tirés au hasard pour les forêts), vote.

### Keras en quatre lignes

```python
modele = keras.Sequential([keras.Input(shape=(d,)), layers.Dense(32, activation="relu"), layers.Dense(K, activation="softmax")])
modele.compile(optimizer="adam", loss="sparse_categorical_crossentropy", metrics=["accuracy"])
modele.fit(X_train, y_train, epochs=20, batch_size=100)
classes = modele.predict(X_test).argmax(axis=1)
```

`sparse_categorical_crossentropy` : étiquettes entières ; `categorical_crossentropy` : one-hot ; sortie à 1 neurone sigmoïde + `binary_crossentropy` pour deux classes. Colonnes catégorielles → one-hot (`pd.get_dummies`).
