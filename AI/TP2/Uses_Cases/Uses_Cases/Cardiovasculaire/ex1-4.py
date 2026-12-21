import numpy as np, matplotlib.pyplot as plt
from sklearn.datasets import make_blobs
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay


X, y = make_blobs(
    200, 
    centers=2,
    random_state=42,
    cluster_std=1.5)

y=y.reshape(-1,1)

Xentr, Xtest, Yente, Ttest = train_test_split(
    X, y , test_size=0.2)


# plt.scatter(X[:, 0], X[:, 1], c=y.ravel())

def intialisation(X):
    n=X.shape[1]
    W=np.random.randn(n,1)
    b=0
    return W, b

def model(X,W,b):
    Z= X@W +b
    A= 1/(1+np.exp(-Z))
    return A

def log_loss(A, y):
    epsilon = 1e-15
    loss = -np.mean( y * np.log(A + epsilon) + (1 - y) * np.log(1 - A + epsilon))
    return loss

def gradients(A,X,y):
    m = y.shape[0]
    dW = (1 / m) * X.T @ (A - y)
    db = (1 / m) * np.sum(A - y)
    return dW, db

def update(W,b, dW, db, learning_rate):
    W = W - learning_rate * dW
    b = b - learning_rate * db
    return W, b

    
def artificial_neuron(X,y,learning_rate, epochs):
    W,b= intialisation(X)
    loss_gar=[]
    for epoch in range(epochs):
        A= model(X,W,b)
        loss = log_loss(A,y)
        loss_gar.append(loss)
        dW, db = gradients(A, X, y)
        W,b = update(W,b,dW,db,learning_rate)
    return W,b, loss_gar


def predict(X, W, b):
    A = model(X, W, b)
    predictions = (A >= 0.5).astype(int)
    return predictions

    
np.random.seed(42)
W1, b1, loss1 = artificial_neuron(
    Xentr, Yente,
    learning_rate=0.1,
    epochs=100
)

np.random.seed(42)
W2, b2, loss2 = artificial_neuron(
    Xentr, Yente,
    learning_rate=0.0001,
    epochs=100
)

np.random.seed(42)
W3, b3, loss3 = artificial_neuron(
    Xentr, Yente,
    learning_rate=5.0,
    epochs=100
)

np.random.seed(42)
W4, b4, loss4 = artificial_neuron(
    Xentr, Yente,
    learning_rate=0.1,
    epochs=5
)

# plt.plot(loss1, label="lr = 0.1, 100 epochs")
# plt.plot(loss2, label="lr = 0.0001, 100 epochs")
# plt.plot(loss3, label="lr = 5.0, 100 epochs")
# plt.plot(loss4, label="lr = 0.1, 5 epochs")

# plt.xlabel("Epochs")
# plt.ylabel("Loss")
# plt.show()

Ypred = predict(Xtest, W1, b1)

accuracy = np.mean(Ypred == Ttest)
print(f"Accuracy : {accuracy * 100:.2f}%")

matrice = confusion_matrix(
    Ttest.ravel(),
    Ypred.ravel()
)

affichage = ConfusionMatrixDisplay(
    confusion_matrix=matrice
)

# affichage.plot(cmap="Blues")
# plt.show()


#-------------------------------------------------------#

fig, axes = plt.subplots(1, 2)

axes[0].plot(loss1)
axes[0].set_xlabel("Epochs")
axes[0].set_ylabel("Loss")
axes[0].grid()

axes[1].scatter(
    Xentr[:, 0],
    Xentr[:, 1],
    c=Yente.ravel(),
    cmap="coolwarm",
    edgecolors="black"
)

x1 = np.linspace(
    Xentr[:, 0].min(),
    Xentr[:, 0].max(),
    100
)

x2 = -(W1[0, 0] * x1 + b1) / W1[1, 0]

axes[1].plot(
    x1,
    x2,
    color="black",
    label="Frontière de décision"
)

# plt.show()


#-------------------------------------------------------#

from sklearn.datasets import load_breast_cancer
from sklearn.model_selection import train_test_split
from sklearn.metrics import confusion_matrix, ConfusionMatrixDisplay

X_cancer, y_cancer = load_breast_cancer(return_X_y=True)

y_cancer = y_cancer.reshape(-1, 1)

X_train_cancer, X_test_cancer, y_train_cancer, y_test_cancer = train_test_split(
    X_cancer,
    y_cancer,
    test_size=0.2,
)

mu = np.mean(X_train_cancer, axis=0)
Xp = np.std(X_train_cancer, axis=0)

X_train_norm = (X_train_cancer - mu) / Xp
X_test_norm = (X_test_cancer - mu) / Xp

np.random.seed(42)

W_cancer, b_cancer, loss_cancer = artificial_neuron(
    X_train_norm,
    y_train_cancer,
    learning_rate=0.1,
    epochs=1000
)

y_pred_cancer = predict(
    X_test_norm,
    W_cancer,
    b_cancer
)

accuracy_cancer = np.mean(
    y_pred_cancer == y_test_cancer
)

print(f"Accuracy : {accuracy_cancer * 100:.2f}%")

fig, axes = plt.subplots(1, 2, figsize=(13, 5))

axes[0].plot(loss_cancer)
axes[0].set_xlabel("Epochs")
axes[0].set_ylabel("Loss")
axes[0].set_title("Courbe d'apprentissage")
axes[0].grid()

matrice_cancer = confusion_matrix(
    y_test_cancer.ravel(),
    y_pred_cancer.ravel()
)

affichage_cancer = ConfusionMatrixDisplay(
    confusion_matrix=matrice_cancer,
    display_labels=["Maligne", "Bénigne"]
)

affichage_cancer.plot(
    ax=axes[1],
    cmap="Blues",
    colorbar=False
)

axes[1].set_title("Matrice de confusion")

plt.tight_layout()
plt.show()