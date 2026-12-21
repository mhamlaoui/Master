@@ id=simulateur-mt ch=turing title="Simuler une machine de Turing"
On représente une machine par un dictionnaire de transitions `(état, symbole lu) -> (nouvel état, symbole écrit, déplacement)`, exactement comme le tableau du cours. Le ruban est un dictionnaire `position -> symbole` : une case jamais écrite contient le blanc `□`. La machine **s'arrête** quand aucune transition ne s'applique.

La machine ci-dessous est l'**incrémenteur** du cours (ajouter 1 à un nombre binaire). Complète le simulateur.

```trou-python
BLANC = "□"

# Incrémenteur du cours : q0 va au bout à droite, q1 propage la retenue, q2 = arrêt
incrementeur = {
    ("q0", "0"): ("q0", "0", "R"),
    ("q0", "1"): ("q0", "1", "R"),
    ("q0", BLANC): ("q1", BLANC, "L"),
    ("q1", "0"): ("q2", "1", "L"),
    ("q1", "1"): ("q1", "0", "L"),
    ("q1", BLANC): ("q2", "1", "L"),
}


def executer(machine, mot, etat="q0", max_pas=10_000):
    ruban = {i: c for i, c in enumerate(mot)}
    tete = 0
    for _ in range(max_pas):
        lu = ruban.get(tete, [[BLANC]])               # case jamais écrite : blanc
        if (etat, lu) not in machine:
            break                                    # aucune instruction : arrêt
        etat, ecrit, dep = machine[(etat, lu)]
        ruban[tete] = [[ecrit]]
        if dep == "R":
            tete += 1
        elif dep == "L":
            tete [[-= 1]]
        # "N" : la tête ne bouge pas
    # Contenu du ruban, sans les blancs des bords
    cases = range(min(ruban), max(ruban) + 1)
    return etat, "".join(ruban.get(i, BLANC) for i in cases).strip(BLANC)


print(executer(incrementeur, "1011"))   # attendu : ('q2', '1100')
---test---
assert executer(incrementeur, "1011") == ("q2", "1100")
assert executer(incrementeur, "111") == ("q2", "1000")
assert executer(incrementeur, "0") == ("q2", "1")
for n in range(1, 40):
    assert executer(incrementeur, bin(n)[2:])[1].lstrip("0") == bin(n + 1)[2:]
```

Ensuite, écris toi-même la machine de **parité** du cours ($q_0$ pair, $q_1$ impair, accepte s'il y a un nombre pair de 1) et teste-la :

```exec-python
BLANC = "□"

def executer(machine, mot, etat="q0"):
    ruban = dict(enumerate(mot)); tete = 0
    while (etat, ruban.get(tete, BLANC)) in machine:
        etat, ecrit, dep = machine[(etat, ruban.get(tete, BLANC))]
        ruban[tete] = ecrit
        tete += {"R": 1, "L": -1, "N": 0}[dep]
    return etat

parite = {
    ("q0", "0"): ("q0", "0", "R"),
    ("q0", "1"): ("q1", "1", "R"),
    ("q0", BLANC): ("qy", BLANC, "R"),
    # à toi : les trois transitions de q1
}

for mot in ["", "1", "11", "1011", "0110"]:
    print(repr(mot), executer(parite, mot))
```

@@ id=machine-registres ch=registres title="Simuler une machine à registres"
Une machine à registres n'a que deux instructions :
- `R+` : ajoute 1 au registre $R$, puis passe à l'instruction suivante ;
- `R-` : si $R \neq 0$, retire 1 et suit la flèche normale ; si $R = 0$, ne change rien et suit la flèche **0**.

On code le graphe par un dictionnaire `étiquette -> instruction`. Le programme `addition` est celui du cours : $R_3 \leftarrow R_1 + R_2$.

```trou-python
def executer(programme, registres, debut="a", max_pas=100_000):
    """programme[étiquette] = ("+", R, suivant)  ou  ("-", R, suivant, si_zero)."""
    regs = dict(registres)
    etiquette = debut
    for _ in range(max_pas):
        if etiquette == "fin":
            return regs
        instr = programme[etiquette]
        r = instr[1]
        regs.setdefault(r, 0)                 # registre non initialisé : 0
        if instr[0] == "+":
            regs[r] [[+= 1]]
            etiquette = instr[2]
        elif regs[r] != 0:                    # R- avec R non nul
            regs[r] -= 1
            etiquette = [[instr[2]]]
        else:                                 # R- avec R = 0 : flèche 0
            etiquette = [[instr[3]]]
    raise RuntimeError("trop de pas : la machine boucle peut-être")


addition = {
    "a": ("-", "R1", "b", "c"),   # tant que R1 > 0 : R1-- ...
    "b": ("+", "R3", "a"),        #                  ... et R3++
    "c": ("-", "R2", "d", "fin"), # puis on vide R2 de la même façon
    "d": ("+", "R3", "c"),
}

print(executer(addition, {"R1": 3, "R2": 4}))
---test---
assert executer(addition, {"R1": 3, "R2": 4})["R3"] == 7
assert executer(addition, {"R1": 0, "R2": 0}).get("R3", 0) == 0
```

À toi : écris la **multiplication** $R_3 \leftarrow R_1 \times R_2$ (pour chaque unité de $R_1$, ajouter $R_2$ à $R_3$ en le copiant dans $T$ pour le restaurer).

```exec-python
def executer(prog, regs, debut="a"):
    regs = dict(regs); e = debut
    while e != "fin":
        i = prog[e]; regs.setdefault(i[1], 0)
        if i[0] == "+": regs[i[1]] += 1; e = i[2]
        elif regs[i[1]]: regs[i[1]] -= 1; e = i[2]
        else: e = i[3]
    return regs

multiplication = {
    "a": ("-", "R1", "b", "fin"),   # boucle principale sur R1
    "b": ("-", "R2", "c", "e"),     # vider R2 dans R3 et dans T
    "c": ("+", "R3", "d"),
    "d": ("+", "T", "b"),
    "e": ("-", "T", "f", "a"),      # restaurer R2 depuis T
    "f": ("+", "R2", "e"),
}
print(executer(multiplication, {"R1": 6, "R2": 7}))
```

@@ id=cantor ch=denombrabilite title="La numérotation de Cantor et son inverse"
La fonction de Cantor du cours numérote les couples diagonale par diagonale :

$$
\pi(i, j) = \frac{(i + j)(i + j + 1)}{2} + i
$$

Pour **inverser** : on cherche la diagonale $s = i + j$, c'est-à-dire le plus grand $s$ tel que $\frac{s(s+1)}{2} \le z$ ; alors $i = z - \frac{s(s+1)}{2}$ et $j = s - i$.

```trou-python
def cantor(i, j):
    s = i + j                                  # numéro de la diagonale
    return [[s * (s + 1) // 2 + i]]


def cantor_inverse(z):
    s = 0
    while [[(s + 1) * (s + 2) // 2 <= z]]:      # la diagonale suivante commence encore avant z ?
        s += 1
    i = z - [[s * (s + 1) // 2]]
    j = s - i
    return (i, j)


print([cantor_inverse(z) for z in range(10)])
---test---
assert cantor(0, 0) == 0 and cantor(0, 1) == 1 and cantor(1, 0) == 2 and cantor(0, 2) == 3
assert all(cantor(*cantor_inverse(z)) == z for z in range(2000))
assert len({cantor(i, j) for i in range(40) for j in range(40)}) == 1600   # injective
```

@@ id=ordre-militaire ch=langages title="Énumérer A* dans l'ordre militaire"
L'ordre militaire range les mots d'abord par **longueur**, puis par ordre **alphabétique** à longueur égale. C'est ce qui garantit que chaque mot a un nombre **fini** de prédécesseurs (donc reçoit un numéro) : $A^*$ est dénombrable.

`itertools.product(alphabet, repeat=n)` donne tous les $n$-uplets de lettres, déjà dans l'ordre alphabétique.

```trou-python
from itertools import count, islice, product

def ordre_militaire(alphabet):
    """Générateur infini : ε, puis les mots de longueur 1, 2, 3…"""
    for n in count(0):                         # n = 0, 1, 2, …
        for lettres in product(alphabet, repeat=[[n]]):
            yield [["".join(lettres)]]


def numero(mot, alphabet):
    """Rang du mot dans l'ordre militaire (ε a le numéro 0)."""
    k = len(alphabet)
    avant = sum(k ** l for l in range([[len(mot)]]))   # tous les mots plus courts
    rang = 0
    for c in mot:                                     # rang alphabétique parmi les mots de même longueur
        rang = rang * k + alphabet.index(c)
    return avant + rang


print(list(islice(ordre_militaire("ab"), 12)))
---test---
assert list(islice(ordre_militaire("ab"), 7)) == ["", "a", "b", "aa", "ab", "ba", "bb"]
mots = list(islice(ordre_militaire("abc"), 500))
assert all(numero(m, "abc") == i for i, m in enumerate(mots))
```

@@ id=verificateur-sat ch=complexite title="Un vérificateur polynomial pour SAT"
Un problème est dans **NP** quand on peut **vérifier** un certificat en temps polynomial. Pour SAT, le certificat est une affectation des variables, et la vérification consiste à regarder chaque clause.

Codage habituel (format DIMACS) : la variable $x_3$ est le nombre `3`, sa négation $\neg x_3$ est `-3` ; une clause est une liste de littéraux (un OU), la formule est une liste de clauses (un ET).

```trou-python
def litteral_vrai(l, affectation):
    """affectation[v] est True ou False pour la variable v."""
    valeur = affectation[abs(l)]
    return valeur if l > 0 else [[not valeur]]


def verifier(formule, affectation):
    # Chaque clause doit contenir AU MOINS un littéral vrai
    return [[all]](any(litteral_vrai(l, affectation) for l in clause) for clause in formule)


# (x1 ∨ ¬x2) ∧ (x2 ∨ x3) ∧ (¬x1 ∨ ¬x3)
phi = [ [1, -2], [2, 3], [-1, -3] ]
print(verifier(phi, {1: True, 2: True, 3: False}))
print(verifier(phi, {1: True, 2: False, 3: True}))
---test---
assert verifier(phi, {1: True, 2: True, 3: False}) is True
assert verifier(phi, {1: True, 2: False, 3: True}) is False
assert verifier([[1], [-1]], {1: True}) is False
```

La vérification est **linéaire** en la taille de la formule. En revanche, essayer toutes les affectations coûte $2^n$ :

```exec-python
from itertools import product

def verifier(f, a):
    return all(any(a[abs(l)] == (l > 0) for l in c) for c in f)

phi = [[1, -2], [2, 3], [-1, -3], [-2, -3, 4], [-4, 1]]
n = 4
for valeurs in product([False, True], repeat=n):
    a = dict(zip(range(1, n + 1), valeurs))
    if verifier(phi, a):
        print("satisfiable :", a)
        break
else:
    print("insatisfiable")
```
