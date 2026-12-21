# Algorithmique et Programmation Avancée – TD

## TD1:

reconnaissance de chaines bruitees:

On considere des chaines sur un alphabet fini V

on va comparer une chaine 

A= a1 a2 a3............an a une chaine B=b1 b2 b3............bn

on considere la deuxieme chaine comme une version bruitee de la premiere et on va regarder les differentes manieres d'obtenir B a partir de A sous les transformations suivantes"

**Disparition** on suprrime un element a de A avec un cout D(a)
**Insertion** on insere un element b de B dans A avec un cout I(b)
**Substitution** on remplace un element a de A avec un element b de B avec un cout S(a,b)

les couts seront des entiers postifs. par convention S(a,a).

Le cout d'une transformation de A en B est la somme des couts des transfromation elementaires qu'on applique 

Rq: On supprimon tous les elements de A et ajoutant ceux de B , on a une transfromation de A en B

Objectif: trouver une transfromation qui realise le cout minimal parmi toute les transformation de A en B

notation: on note Γ(i, j) le cout minimal de la transformation des suffix ai....an en bi...bm

On suppose que D , I , S , A et B , n , m sont des var globals.

Application: 

A="AGGTCA"
B="AGTTCA"


```
algo recursif naif
Cnaif(i,j)

	si i>n:
		si j>m:
			return 0
		else
			return I(i,j) + Cnaif(i, j+1)
	sinon
		si j>m alors:
			return D(ai)+Cnaif(i+1,j)
		sinon
			return min(S(ai,bj)+Cnaif(i+1, j+1),
					   D(ai)+Cnaif(i+1,j),
					   I(bj)+Cnaif(i,j+1))
```

3/ recurrence sur la complexite T(k,l) pour Cnaif(n+1-k, m+1-l)

4/ nq T(k,l) est au moins exponentielle dis que k,l>=2

5/ montrer sur un exemple que Cnaif fait des calculs redondants

6/ ecrivez un algo recursif avec memoire sans calcul redondant


```
algo sans calculs redondants
on suppose qu'on a le tableau C (n+1)*(m+1) comme  variable globale intialise a -1
indexe de 1 a n-1 et de 1 a m-1

Crec(i,j):

	si C(i,j)==-1 alors:
		si i>n alors:
			si j>m alors
				C(i,j)<-0
			sinon 
				C(i,j)<-I(bj)+Crec(i,j+1)
		sinon
			si j>m alors
				C(i,j)<-D(ai)+Crec(i+1,j)
			sinon
				C(i,j)<-min(S(ai,bj)+Crec(i+1, j+1),
						    D(ai)+Crec(i+1,j),
						    I(bj)+Crec(i,j+1))
	return C(i,j)
```

7/ Complexite en temps et en memoire de Crec:

en memoire H(nm)
en temps H(nm) car H(1) pour chaque case du tableau

8/graphe de dependence des appels

9/algo iteratif

```
Citeratif():
	C un tableau (n+1)*(m+1) intialise a 0
	pour i de n a 1 faire:
		C[i, m+1] <- C[i+1, m+1]+D(ai)
	pour j de m a 1 faire:
		C[n+1, j] <- C[i+1, m+1]+I(bj)
	pour i de n a 1 faire:
		pour j de m a 1 faire:
			C[i,j] <- min(S(ai,bj)+Crec(i+1, j+1),
						    D(ai)+Crec(i+1,j),
						    I(bj)+Crec(i,j+1))
	return C[1,1]
```

Complexite en temps H(nm)
Complexite en espace H(nm)


10/optimesation memoire

possiblite en H(m) ou H(n) au choix

11/ comment trouver une suite de transformation elementaire qui ateint le cout minimal
```
Afficher(1:)
i=1, j=1
tant que i<n+1 ou j<m+1 faire
	si i>n ou (j<m+1 et C[i,j]==I(bj)+C[i,j+1])
		afficher "insertion de bj"
		j=j+1
	sinon 
		si j>m ou (i<n+1 et C[i,j]==D(ai)+C[i+1,j])
			afficher "disparition de ai"
			i=i+1
	sinon
		afficher "substituion de ai par bj"
		i=i+1, j+j+1
```


### Exo2: Decoupe de chocolat

Hypothese: le prix d'une barre de chocolat depend de sa longeur l
		   on peut decouper toute barre de chocolat en barre plut petites

etant donne la table des prix 
comment trouver une decoupe d'une bonne longueur n qui en maximise sa valeur


| longeur | 1   | 2   | 3   | 4   | 5   | 6   | 7   | 8   | 9   | 10  |
| ------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| prix    | 1   | 3   | 5   | 7   | 10  | 12  | 13  | 15  | 17  | 20  |

noation: Γ(n) la valeur optimale parmi toutes les decoupes d'une barre de longeur n
on note pi pour le prix unitaire d'une barre de longeur i

1/solution optimale pour l = 7?

2/ modelisation: pour une longeur n on veut :
- forme d'une solution
- critere d'admissibilite
- valeur d'une solution
- optimisite

forme: tableu d'entiers l=[l1,........ls]
optimalite: V(l) maximale

3/Formule de recurrence reliant Γ(n) aux Γ(i), i < n

4/ algo naif


```
cymm_naif(n):
	si n==1:
		envoyer p1 
	sionon
		m <- pn
		pour i de 1 a n-1 faire:
			m <-max(m, pi + cymm_naif(n-i))
	renvoyer m
```
T(n) le temps de calcul de cymm_naif(n)

T(n) = T(n-1) + T(n-2)+........+O(n)

methode 1: T(n) >= T(n-1)+T(n-2)
			T(0)=1, T(1)=1
	est la recurrence de fibonnacci
exponnentielle

methode 2:

on a T(n)=1=2 ** 0  

on rq: pour tout k, 0<=k, T(k)=2 ** k

on a T(n)>=T(n-1)+......T(0)+1
			2 ** (n-1) +..........2** 0+1
			 2** (n) -1 +1
			 2

```
var globale: tableau T de longeur n intialise a -1
def Algo_memo(n):
	si T[n] == -1:
		n = pn
		pour i dans [i, n-1] fiare:
			n = max(n, Algo_memo(i)+pn-1)
		T[n]=n
	return T[n]
```

Complexite: en temps O(n2)
		    en espace O(n)




```
def Algo_it():
	T <- tableau de longuer de n indexe de 1 a n, intialise a 0
	pour i de 1 a n faire
		T[i] <- p:
		pour j de 1 a i-1 faire
			T[i] <- max(T[i], T[i-j]+pj)
	return T[n]
```
Complexite: en temps O(n2)
		    en espace O(n)


```
def sol_optimale(p, T, n):
	S = []
	k = n
	tant que k > 0:
		si pn == T[k]
			S.append[k]
			k=0
		sinon
			pour j de 1 a k-1 faire
				si T[k] == pj + T[k-j]
					s.append[j]
					k=k-j
					break
	return S
```

Complexite: en temps O(n2)
		    en espace O(n)

### Exo3

plus ongue sous chaine commune

x, y, deux chaines de caracters de longeur respective n et m, on indexe a partir de 1

on cherche: la longue l d'une plus longue sous chaine commune a x et y

 on note: li,j la longue du plus long common prefixe a x[i........n] et j[j..........m]

Exp: x = AB**BCA**
	 y = A**BCA**
	l=3
l11 = 2   l21=0

q1: formule reliant l et les li,j + formule de recurence sur les li,j

l=max(li,j)
1<= i <= n
1<= j <= m

li,j = {0 si i > n ou j > m
	 0 si  xi != yj
	 1 + li+1, j+1}

q2: algo rec naif
q3: graphe des dependences


q4: algo recur avec memoire

```
on se donne L une tableau (n+1)*(m+1) intialise a -1

Algo_memo(i,j):
	si L[i,j]==-1
		si ((i>n ou j>m) ou (xi != yj))
			L[i,j] <- 0
		sinon
			L[i,j]<- 1+Algo_memo(i,j)
	return L[i,j]
```

Complexite: en temps O(n x m)
			en Espace O(n x m)
q5: algo it

```
Algo_it():
	L<- un tableau (n+1) x (m+1) intialise a 0
	pour i de n a 1 faire:
		pour j de m a 1 faire:
			si xi == yj:
				l[i,j] = 1 + L[i+1,j+1]
	return L

```
q6: recontruire une solution optimale

L <- algo_iteratif()
l <- max(L)

pour trouver une sous chaine de longeur maximale: (i,j) <- arg_max(L)
													indice realisant le max




rq opt memoire: 
 on travaille avec une seule ligne et on conserve le max de tout ce qu'on a deja vu avec des indices permettant de l'atteindre. on peut faire la meme chose avec une seule colonne

```
Algo_optim():
	L est un tableua de longeur n+1 intialise a 0
	(n, imax, jmax) = (0, n+1, m+1) 
	temp = 0 
	puor i de n a 1:
		 pour j de m a 1:
			 temp2 <- L[i]
			si xi == yj:
				 L[i] <- 1 + temp
			sinon 
				L[i] <- 0
			temp <- temp2
			si L[i] > n :
				(n,imax, jmax) <- (L[i], i, j)
				
	return (n,imax, jmax)		
```
en temps O(n x m)
en espace O(n)



# Algo gloutons:

exercice: attribution des skis

on a n skieurs, chacun de taille pi (1<= i <= n)
on veut attribuer a chaque skieur une paire de ski parmi les n disponible
la paire de ski d'indice j a une longueur sj
pour minimiser le confort global des skieurs, on voudra minimiser la somme des carres des differences entre la taille skieur pi et la longueur salpha(i) des skis qui lui sont attribues

autrement dit si on donne la paire de ski alpha(i) au skieur d'indice i, pour tout i e [1,n]
on voit minimiser 
$$
\sum_{i=1}^{n} (\pi - s_{\alpha}(i))^2
$$

1/modeliser le probleme

Forume d'une solution: alpha un tableau d'entiers entre 1 et n tel que n: apha[i] est la paire de ski attribue au skieur  d'indice i. alpha de longeur n
Critere: alpha n'a pas de redondance / alpha represente une permutation de [1,n], nombre de permutation: n! 
$$n! \underset{n \to +\infty}{\sim} \left(\frac{n}{e}\right)^n \sqrt{2\pi n}

$$
valeur: 
$$
v(\alpha) = sum_{i=1}^{n} (\pi - s_{\alpha}(i))^2
$$

Optimalite: V(alpha) minimal
2/donner un exemple  avec n=2

3/ on propose deux statretigies gloutonnes:
a-on donne les plus petits skis au plus petit skieur les deuxiemes plus petits skis au deuxieme plus petit skieur,etc....
b-on met ensemble le skieuret les skis ayant la plus petite difference de taille, et on itere que le reste
preuve d'optimalite ou contre exemple 

Conclusion (suite a l'exemple) : la strategie b n'est pas (toujours) optimale


on va prouver que la strategie a est optimale. on va proceder par deformation, 

quitte a renumeruter, on peut supposer que p et s sont tries par ordre croissant

dans ce cas alpha(a) = [1,2,......n]

soit w0 une solution optimale, on va montrer par recurrence qu'on peut construire pour tout 
i e [i, n], une solution optimale wi telle que wi = [1,2,....i, wi(i+1) , .........., wi(n)]

intialisation: OK avec w0 
heredite:  on sq wi = [1,2,....i,wi(i+1)......wi(n)] est une solution optimale
on note j l'indice tel que wi(j) = i +1

 wi = [1,2,............i, wi(i+1),......wi(j),.....wi(n)]
 wi+1 = [1,2............,i+1, wi(i+2),........,wi(j-1), wi(i+1), wi(j+1),..........wi(n)]
v(wi) - v(wi +1) = sum k =1 - i (pk -sk)*2 + (pi+1   swi(j+1) )*2 + pj - si+1 - s
