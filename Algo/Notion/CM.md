# Algorithmique et Programmation Avancée – CM

📎 cours_APA.pdf (pièce jointe Notion / Obsidian Vault)


propreties:

completitue
correction
terminaison
deteminisme
complexite
robustesse


complexity (best case, worst case, avg, amortie)

complexity asymptotique

## DIVISER POUR REGNER:

recursivite mutuelle
recursivite imbrique (fonction de ackerman)

**DIVISER**: le probleme en a sous probleme de taille n/b
**REGNER**: sur les a sous problemes (les resoudre recursivement)
**COMBINER**: les solutions de sous problemes

2 grand classique complementaires: tri rapide/ tri fusion

algo de stassen

recurrence sur la complexite

soit T(n) le temps de calcul pour resoudre le probleme de taille n, on a alors la relation suivant

## Programmation dynamique

optimisation combinatoire

-cheminment general:
1.obtenir une formule de recurrence
2.un algorithme recursif naif
3.un algo recursif avec memeorisation (elimener la redondance)
	le stockage des calculs resultats intermedaire
	lire le resultat s'il a deja ete calcule
	calc et stocker le resultat
4.un algo iteratif (analyse de dependance)
5.un algo acev opti memoire

remarque: les deux morceaux doievent etre optimaux (produit matrice Mi a Mk)
