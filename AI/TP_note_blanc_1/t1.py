# hello
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import tensorflow as tf
from sklearn.preprocessing import StandardScaler
from keras.models import Sequential
from keras.layers import Dense, Input
from keras.optimizers import Adam
import keras
tf.random.set_seed(0)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import CategoricalNB
from sklearn.metrics import accuracy_score, precision_score, recall_score, ConfusionMatrixDisplay
from sklearn.datasets import load_digits

path='data/'

def chargeCsv():
    csv_iris_entr=pd.read_csv(path+'soudure_entrainement.csv', sep= ';')
    csv_iris_test=pd.read_csv(path+'soudure_test.csv', sep=";")
    
    X_train = csv_iris_entr.drop(columns="GOAL-Default")
    Y_train = (csv_iris_entr["GOAL-Default"] == "Yes").astype(int)
    
    X_test = csv_iris_test.drop(columns="GOAL-Default")
    Y_test = (csv_iris_test["GOAL-Default"] == "Yes").astype(int)

    return X_train, Y_train, X_test, Y_test

def prep():
    X_train, Y_train, X_test, Y_test = chargeCsv()
    X_learn, X_val, Y_learn, Y_val = train_test_split(X_train, Y_train, test_size=0.2, random_state=42, stratify=Y_train)
    scaler = StandardScaler()
    X_learn= scaler.fit_transform(X_learn)
    X_val = scaler.transform(X_val)
    X_test = scaler.transform(X_test)

    return X_learn, X_val, Y_learn, Y_val, X_test, X_train, scaler


"""**A2 (2 pts)** – Implémenter un **neurone artificiel** (sigmoïde, log-loss, descente de gradient) **sans boucle sur les exemples** :
fonctions `initialisation`, `model`, `log_loss`, `gradients`, `update`, `artificial_neuron(X, y, lr, epochs)`, `predict`.
Entraîner avec `lr = 0.5` pendant 300 epochs, afficher l'accuracy sur le test, puis 
tracer **côte à côte** la courbe de loss et les points de test avec la frontière de décision."""

def M1():
    X_learn, X_val, Y_learn, Y_val, X_test, X_train, scaler = prep()
    M1 = keras.Sequential([keras.Input(shape=[2,]), keras.layers.Dense(1,activation="sigmoid")],name="M1")
    M1.compile(optimizer='adam',loss="binary_crossentropy", metrics = ["accuracy"])
    M1.summary()
    history = M1.fit(X_learn, Y_learn, epoch = 300, alpha = 0.5, batch_size=32, validation_data=(X_val, Y_val))

def chargeCsv_vibrations():
    csv_vibrations=pd.read_csv(path+'vibrations.csv', sep= ';')    
    X_train = csv_vibrations.drop(columns="Panne")
    return X_train

def prep2():
    X_train, Y_train, X_test, Y_test = chargeCsv()
    X_learn, X_val, Y_learn, Y_val = train_test_split(X_train, Y_train, test_size=0.2, random_state=42, stratify=Y_train)
    scaler = StandardScaler()
    X_learn= scaler.fit_transform(X_learn)
    X_val = scaler.transform(X_val)
    X_test = scaler.transform(X_test)

    return X_learn, X_val, Y_learn, Y_val, X_test, X_train, scaler
    
def M2():
    X_learn, X_val, Y_learn, Y_val, X_test, X_train, scaler = prep()
    M1 = keras.Sequential([keras.Input(shape=[2,]), keras.layers.Dense(1,activation="sigmoid")],name="M1")
    M1.compile(optimizer='adam',loss="binary_crossentropy", metrics = ["accuracy"])
    M1.summary()
    history = M1.fit(X_learn, Y_learn, epoch = 300, alpha = 0.5, batch_size=32, validation_data=(X_val, Y_val))