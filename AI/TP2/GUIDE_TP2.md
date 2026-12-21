# TP2 – Step-by-step guide

Énoncé: `TP2_IA2.pdf` · Code: `TP2_Keras.ipynb` (same folder) · The énoncé says **Python + Keras**.

The code follows the teacher's course notebook `Ressources_Python/Modeles_Classification.ipynb`: same order (read the file, rename the target, LabelEncoder, StandardScaler, a function that builds the model, `fit`, `classification_report`, `confusion_matrix`).

---

## 0. Before starting

1. Install the libraries once, in a terminal:
   ```
   pip install tensorflow scikit-learn pandas matplotlib
   ```
2. Open `TP2_Keras.ipynb` from the **TP2 folder** (VS Code or Jupyter). The paths are relative: `Data_set/Data_set/...`.
3. Run the cells from top to bottom (*Run All*).

| File | Used for |
|---|---|
| `Spam/Spam detection - For model creation.csv` | training M1, M2 (2 971 mails, separator `;`) |
| `Spam/Spam detection - For prediction.csv` | testing M1, M2 (1 274 mails, separator `,`, label column `Spam` = 0/1) |
| `Cardiovasculaire/... For model creation.csv` | training M3, M4 (303 patients, `;`) |
| `Cardiovasculaire/cardio-pred.csv` | testing M3, M4 (91 patients, `,`) |

---

## Part 1 – Anti-Spam

### Step 1: Read and prepare the data
- Read both files. Watch out: training uses `;`, test uses `,`.
- Rename `GOAL-Spam` → `GOAL_Spam` (like the teacher does).
- `LabelEncoder`: No → 0, Yes → 1.
- `X` = the 57 word/character frequencies, `y` = spam or not.
- `StandardScaler`: puts every column on the same scale (mean 0, std 1).
  - We do `fit_transform` on train and only `transform` on test. The test data must use the train's mean/std; otherwise it's cheating a bit. (The course notebook does `fit_transform` on both. Ours is the correct way, so you can mention it if asked.)

### Step 2 (Q1): Model M1, no hidden layer
```
57 inputs ──► 1 neuron (sigmoid) ──► probability of spam
```
- `Dense(1, activation='sigmoid')` directly after the input.
- Loss `binary_crossentropy` (2 classes), optimizer `adam`, 50 epochs, batch 32.
- `validation_split=0.2` keeps 20% of the training data aside to check for overfitting: 2 376 training mails, so 2 376 / 32 ≈ 75 weight updates per epoch.
- M1 = a linear classifier (same family as logistic regression).

### Step 3 (Q2): Model M2, one hidden layer
```
57 inputs ──► 16 neurons (ReLU) ──► 1 neuron (sigmoid)
```
- Only one line changes: `Dense(16, activation='relu')` added in the middle.

### Step 4: Curves + test
- The plot shows train vs validation accuracy. If they stay close, there's no overfitting.
- Prediction: the network gives a probability, and `> 0.5` → spam.
- Results we got (yours will differ by ±1% because of randomness):

| | Accuracy | Spams missed | Normal mails blocked |
|---|---|---|---|
| M1 | ~94% | 51 | 21 |
| M2 | ~96% | 37 | 14 |

---

## Part 2 – Cardiovascular

### Step 5 (Q3): Keep only the discrete columns
Discrete = only a few possible values. We keep **8 of the 13** columns:

| Kept (discrete) | Removed (continuous) |
|---|---|
| Sex, Chest Pain type, Fasting blood pressure, Resting ECG results, Exercise induced angina, Slope of the ST segment, Number of major vessels (0–4), Thalassemia | Age, Resting blood pressure, Serum cholesterol, Maximum heart rate, ST depression |

The notebook prints `unique()` for each column to prove they only have 2–5 values.

### Step 6: Model M3, naive Bayes
- `OrdinalEncoder`: text → number (Female=0, Male=1…).
- `CategoricalNB()`: the naive Bayes from the course for discrete values. It computes P(class) and P(value | class) by **counting**, then picks the class with the biggest P(C) × ∏ P(Xi | C). It uses Laplace smoothing by default (alpha = 1).
- Not Keras: Keras only does neural networks. sklearn is fine here.

### Step 7: Model M4, neural network
- `pd.get_dummies`: One-Hot encoding, one 0/1 column per possible value. 8 columns become 24 inputs.
- Same architecture as M2: 24 → 16 (ReLU) → 1 (sigmoid).

### Step 8 (Q4): Evaluate on the test set
For each model: **accuracy**, **classification_report** (precision, recall, F1), and **confusion matrix**.

| | Accuracy | Sick patients missed (FN) | False alarms (FP) |
|---|---|---|---|
| M3 Bayes | ~86% | 6 | 7 |
| M4 Neural net | ~86% | 3 | 10 |

How to read a confusion matrix `[[TN, FP], [FN, TP]]`:
- Row = real class, column = predicted class.
- Top-right = predicted "Yes" but actually "No" (false alarm).
- Bottom-left = predicted "No" but actually "Yes" (missed).

### Step 9: The comparison (already in the last cell, in French)
Main points:
1. Same accuracy, but different errors. M4 misses fewer sick people, so it's maybe better in medicine.
2. Small test set (91 patients): 1 patient ≈ 1%, so the difference isn't significant.
3. Bayes: no epochs, just counting, fast, explainable, good with little data. Neural net: more parameters, so there's a risk of overfitting with only 303 patients.

---

## Questions the teacher might ask

- **Why sigmoid at the end?** It outputs a number between 0 and 1, a probability for 2 classes.
- **Why `binary_crossentropy`?** It's the loss for a 2-class problem.
- **What is Adam?** Gradient descent that adapts the learning rate (*pas d'apprentissage*) automatically.
- **Epoch / batch?** 1 epoch = all the data seen once. Batch = 32 examples before each weight update.
- **Why is M1 a linear classifier?** There's no hidden layer, so the decision is a weighted sum + sigmoid, which gives a straight frontier.
- **Why only discrete columns for Bayes?** Basic naive Bayes counts values per class, which only works with few possible values. Continuous columns would need a Gaussian (normal distribution).
- **Why One-Hot for the network but numbers for Bayes?** If you give the network "Chest pain = 0, 1, 2, 3", it thinks 3 > 2 > 1, which means nothing. One-Hot avoids that. Bayes just counts, so the number is only a name.

---

## Note about the old files
`TP2_IA2.py` / `TP2_IA2.ipynb` in this folder do everything by hand with numpy, **without Keras**, but the énoncé asks for Keras. Use `TP2_Keras.ipynb`.
