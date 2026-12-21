import numpy as np


def heaviside(z):
    return (z >= 0).astype(int)


class Perceptron:
    def __init__(self, n_inputs, lr=0.1, seed=0):
        rng = np.random.default_rng(seed)
        self.w = rng.normal(0, 0.1, n_inputs)
        self.b = 0.0
        self.lr = lr

    def predict(self, X):
        z = X @ self.w + self.b
        return heaviside(z)

    def fit(self, X, y, epochs=20):
        errors = []
        for _ in range(epochs):
            n_err = 0
            for xi, yi in zip(X, y):
                y_hat = self.predict(xi[None, :])[0]
                err = yi - y_hat
                self.w += self.lr * err * xi
                self.b += self.lr * err
                n_err += int(err != 0)
            errors.append(n_err)
        return errors
