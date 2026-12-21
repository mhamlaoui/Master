## Le type d’épreuve

Une épreuve d’algorithmique pose un problème qu’on ne peut **pas** résoudre à la main (trop de cas, trop grand) et demande un programme : décoder un message qui exige des milliers de calculs, trouver un chemin dans un réseau, résoudre une énigme combinatoire.

## Reconnaître la famille du problème

> [!exam] À retenir
> L’essentiel n’est pas d’être un champion d’algorithmique : c’est de **reconnaître la famille** du problème et de savoir que l’outil existe. Ton cours d’APA (programmation dynamique, graphes, gloutons) couvre déjà la théorie.

| Type de problème | Approche | Outil |
|---|---|---|
| essayer toutes les combinaisons | force brute | `itertools` |
| plus court chemin dans un réseau | parcours de graphe (BFS, Dijkstra) | `networkx` |
| trouver des valeurs qui satisfont des contraintes | solveur | `z3-solver` |
| repérer un motif dans du texte | expressions régulières | module `re` |
| calcul récursif à beaucoup d’étapes | mémoïsation / programmation dynamique | dictionnaire, ou `@lru_cache` |

## itertools : essayer toutes les possibilités

```python
import itertools

# Tous les codes de 4 chiffres, de 0000 à 9999
for combinaison in itertools.product("0123456789", repeat=4):
    code = "".join(combinaison)
    # tester le code ici...

# Tous les ordres possibles d'une liste (permutations)
for ordre in itertools.permutations(["a", "b", "c", "d", "e"]):
    pass
```

`product` fait des boucles imbriquées proprement, `permutations` tous les ordres, `combinations` tous les sous-ensembles. On évite ainsi des boucles `for` empilées illisibles.

## networkx : raisonner sur un réseau de relations

Le scénario de renseignement de TRACS demande souvent de relier des personnes, des lieux, des événements : exactement ce qu’un **graphe** modélise.

```python
import networkx as nx

g = nx.Graph()
g.add_edge("Alice", "Bob")
g.add_edge("Bob", "Claire")
g.add_edge("Claire", "David")

print(nx.shortest_path(g, "Alice", "David"))   # ['Alice', 'Bob', 'Claire', 'David']
print(list(g.neighbors("Bob")))                # qui est connecté à Bob
```

## z3 : un solveur de contraintes

Pour un problème logique (« untel a fait ceci, untel n’était pas là, qui est coupable ? »), écrire les règles et laisser le solveur chercher est plus rapide et plus sûr que raisonner à la main.

```python
from z3 import Int, Solver, Distinct, sat

a, b, c = Int("a"), Int("b"), Int("c")
s = Solver()
s.add(a + b + c == 10)          # les contraintes du problème
s.add(Distinct(a, b, c))
s.add(a > 0, b > 0, c > 0)

if s.check() == sat:
    print(s.model())            # une solution qui respecte toutes les contraintes
```

On traduit chaque phrase de l’énoncé en une contrainte, puis `z3` trouve une solution (ou prouve qu’il n’y en a pas). Il gère aussi les entiers de RSA, les bits, les chaînes — très polyvalent.

## Expressions régulières

Pour extraire un flag ou un motif d’un gros fichier texte :

```python
import re
re.findall(r"TRACS\{[^}]+\}", texte)     # tous les flags au format attendu
re.findall(r"\b\d{1,3}(?:\.\d{1,3}){3}\b", texte)   # toutes les adresses IPv4
```

> [!tip] Le bon réflexe
> Avant d’écrire un algorithme compliqué, demande-toi : « combien de possibilités y a-t-il ? ». Si c’est moins de quelques millions, une **force brute** avec `itertools` suffit et s’écrit en trois lignes. On ne réinvente un algorithme malin que lorsque la force brute est vraiment trop lente.
