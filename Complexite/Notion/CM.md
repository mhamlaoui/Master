# Complexité et Calculabilité – CM

## CM1 2/9

whats an algorithm
what can we calculate

I - Denombrabilite

Ensemble finis: {0,1,2,3....10} / {etudiant de master} / ensemble vide = {} / {0,1}* 512
Ensemble infinis: Q (rationnel) / C (complexe) / N (entier) / R (reel) / 2N = {2n}, n e N

Application

ensemble de depart soient A, B
A->B




## CM2 9/9

alphabet A: ensemble fini non vide de symboles

exemples: {0,1} {a,b,c,d.........z} {1} {a,b,c.........z.A,B,C,..........Z,0,1........%,(,),............}

mot: suite fini de symboles
Apower(n) : mots sur A, de longeur n  
A={0,2} A power (2)= {00,01,10,11}

Un>=0A power (n)= A*

Def: un language sur A est un sous ensemble de A*
ex de language sur {0,1}: {001} , {001, 1100}, {}, A*x' , {mot ayant autant de '0' que de '1'}

 A={a,b,c,d.........z} est l'ensemble des mots du dictionnaire something power(2) un language

si E et F sont denombrable alors E U F est denombrable
- si E et F sont finis alors E U F est fini
- si E est fini et F infini denombrable
- si E et F inifni denombrable
	- E = {e0,e1...........}
	- F = {f0,f1.............}
	- E U F = {e0, f0, e1, f1, e2, f2}

L'ensemble des programmes (syntaxiquement correctes) en langauge C est infini denombrable car un programmes est une suite finie de symboles

N est denombrable
P(n) ensemble de parties de N...... c'est un ensemble inifni
**Proposition**: P(n) n'est pas denombrable
**Preuve:** on suppose P(n) denombrable alors P(n) = {PA, P1,.......n} = {Pn/neN}
										 {N -> P(N)         bijection
										 n -> Pn}
									 X(n) = {neN/n ne Pn}
									 si n0 e Pn0 alors n0 ne X
									 si n0 ne Pn0 alors n0 e X donc X different de Pn0
									 X est une partie de N distincte des Pi : contradiction


R pas denombrable

l'ensemble des suite inifinies pas denombrable

## CM2 9/16
