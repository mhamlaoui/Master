@@ terme="Principe de Kerckhoffs" alias="Kerckhoffs" subj=ic ch=intro
La sécurité d'un système de chiffrement doit reposer **uniquement sur le secret de la clé**, jamais sur le secret de l'algorithme : on suppose que l'adversaire connaît la méthode.

@@ terme="Chiffrement par substitution" alias="substitution monoalphabétique" subj=ic ch=substitution
Chaque lettre (ou groupe de lettres) est remplacée par une autre selon une règle fixée par la clé ; les positions ne changent pas. Cassé par l'analyse des fréquences.

@@ terme="Chiffrement par transposition" alias="transposition" subj=ic ch=transposition
Les lettres du message restent les mêmes mais **changent de place** (permutation des positions). Les fréquences des lettres sont conservées.

@@ terme="Chiffre affine" alias="chiffrement affine" subj=ic ch=substitution
$y = ax + b \bmod 26$, avec $a$ inversible modulo 26 (impair, différent de 13) ; déchiffrement $x = a^{-1}(y - b)$. 312 clés.

@@ terme="Vigenère" alias="chiffre de Vigenère" subj=ic ch=vigenere
Chiffrement polyalphabétique : chaque lettre est décalée de la lettre de clé placée au-dessus, la clé étant répétée. Cassé par Kasiski et l'indice de coïncidence.

@@ terme="Indice de coïncidence" alias="IC" subj=ic ch=vigenere
Probabilité que deux lettres tirées au hasard dans un texte soient identiques : $\sum n_\ell(n_\ell - 1) / N(N-1)$. ≈ 0,076 en français, ≈ 0,038 pour un texte aléatoire.

@@ terme="Test de Kasiski" alias="Kasiski" subj=ic ch=vigenere
Les répétitions d'un même groupe de lettres dans un chiffré de Vigenère sont souvent séparées par un multiple de la longueur de la clé : on prend le pgcd des distances.

@@ terme="Masque jetable" alias="One-time pad|Vernam" subj=ic ch=vigenere
Chiffrement par XOR (ou addition) avec une clé **aléatoire, aussi longue que le message, utilisée une seule fois**. Seul système à secret parfait.

@@ terme="Entropie" subj=ic ch=information
Mesure de l'incertitude d'une variable aléatoire, en bits : $H(X) = -\sum p_i \log_2 p_i$. Maximale ($\log_2 n$) quand les $n$ issues sont équiprobables.

@@ terme="Secret parfait" alias="sécurité parfaite" subj=ic ch=information
Le chiffré n'apporte aucune information sur le clair : $P(M = m \mid C = c) = P(M = m)$. Exige une clé au moins aussi longue (en entropie) que le message (Shannon).

@@ terme="Réseau de Feistel" alias="schéma de Feistel|Feistel" subj=ic ch=des
Structure de chiffrement par blocs : $L_i = R_{i-1}$, $R_i = L_{i-1} \oplus f(R_{i-1}, k_i)$. Inversible même si $f$ ne l'est pas : on déchiffre avec les sous-clés dans l'ordre inverse.

@@ terme="DES" alias="Data Encryption Standard" subj=ic ch=des
Chiffrement par blocs de 64 bits, clé de 56 bits utiles, 16 rondes de Feistel. Clé trop courte aujourd'hui ; remplacé par AES.

@@ terme="Boîte S" alias="S-box|boîtes S" subj=ic ch=des
Table de substitution non linéaire du DES : 6 bits en entrée (ligne = bits extrêmes, colonne = 4 bits du milieu), 4 bits en sortie. Source de la confusion.

@@ terme="Vecteur d'initialisation" alias="IV" subj=ic ch=des
Valeur non secrète mais différente pour chaque message, qui démarre le chaînage (CBC, CFB, OFB) pour que deux messages identiques donnent des chiffrés différents.

@@ terme="Mode CBC" alias="CBC" subj=ic ch=des
Chaînage : $y_i = E_k(x_i \oplus y_{i-1})$ avec $y_0 = IV$. Deux blocs clairs identiques donnent des chiffrés différents, contrairement à ECB.

@@ terme="Mode ECB" alias="ECB" subj=ic ch=des
Chaque bloc est chiffré séparément : $y_i = E_k(x_i)$. Des blocs clairs identiques donnent des chiffrés identiques, les motifs restent visibles.

@@ terme="LFSR" alias="registre à décalage" subj=ic ch=flot
Registre à décalage à rétroaction linéaire : produit une suite pseudo-aléatoire de bits ; rapide mais linéaire, donc prévisible seul (Berlekamp-Massey).

@@ terme="Indicatrice d'Euler" alias="phi(n)|fonction d'Euler" subj=ic ch=arithmetique
$\varphi(n)$ = nombre d'entiers de $1$ à $n$ premiers avec $n$. $\varphi(p) = p - 1$, $\varphi(pq) = (p-1)(q-1)$. Euler : $a^{\varphi(n)} \equiv 1 \pmod n$ si $a \wedge n = 1$.

@@ terme="Inverse modulaire" alias="inverse modulo" subj=ic ch=arithmetique
$a^{-1} \bmod n$ est l'entier $u$ tel que $au \equiv 1 \pmod n$ ; il existe ssi $\text{pgcd}(a, n) = 1$ et se calcule par l'algorithme d'Euclide étendu.

@@ terme="Algorithme d'Euclide étendu" alias="Euclide étendu" subj=ic ch=arithmetique
Calcule $\text{pgcd}(a, b)$ et des coefficients $u, v$ tels que $au + bv = \text{pgcd}(a, b)$ (relation de Bézout).

@@ terme="Exponentiation rapide" alias="square and multiply|exponentiation modulaire rapide" subj=ic ch=arithmetique
Calcul de $a^e \bmod n$ en lisant $e$ en binaire : un carré par bit, une multiplication par bit à 1. Au plus $2 \lfloor \log_2 e \rfloor$ multiplications.

@@ terme="RSA" subj=ic ch=rsa
Chiffrement à clé publique : $n = pq$, $e$ premier avec $\varphi(n)$, $d = e^{-1} \bmod \varphi(n)$. Chiffrer $m^e \bmod n$, déchiffrer $c^d \bmod n$. Sécurité : difficulté de factoriser $n$.

@@ terme="Signature numérique" alias="signature électronique" subj=ic ch=rsa
On signe avec sa clé **privée** (RSA : $s = h(m)^d \bmod n$), tout le monde vérifie avec la clé **publique**. Garantit l'origine et l'intégrité.

@@ terme="Fonction de hachage" alias="hachage|empreinte" subj=ic ch=hachage
Fonction qui produit une empreinte de taille fixe d'un message quelconque ; on attend la résistance à la préimage, à la seconde préimage et aux collisions.

@@ terme="Collision" alias="collisions" subj=ic ch=hachage
Deux messages différents qui ont la même empreinte. Par le paradoxe des anniversaires, on en trouve une en $\approx 2^{n/2}$ essais pour un haché de $n$ bits.

@@ terme="Paradoxe des anniversaires" subj=ic ch=hachage
Dans un groupe de 23 personnes, deux ont probablement le même anniversaire. Plus généralement, environ $\sqrt{N}$ tirages parmi $N$ valeurs suffisent pour une collision.

@@ terme="Dénombrable" alias="dénombrabilité|infini dénombrable" subj=cc ch=denombrabilite
Un ensemble est dénombrable s'il est en bijection avec une partie de $\mathbb N$ (on peut numéroter ses éléments). $\mathbb Q$ et $A^*$ le sont, $\mathbb R$ et $\mathcal P(\mathbb N)$ non.

@@ terme="Argument diagonal" alias="diagonale de Cantor|diagonalisation" subj=cc ch=denombrabilite
Pour montrer qu'une liste ne peut pas tout contenir : on fabrique un objet qui diffère du $n$-ième élément de la liste en sa $n$-ième position.

@@ terme="Ordre militaire" alias="ordre hiérarchique" subj=cc ch=langages
On range les mots d'abord par longueur, puis dans l'ordre alphabétique à longueur égale. Chaque mot n'a qu'un nombre fini de prédécesseurs.

@@ terme="Langage" alias="langage formel" subj=cc ch=langages
Ensemble de mots sur un alphabet, c'est-à-dire une partie de $A^*$. Un problème de décision s'identifie au langage de ses instances « oui ».

@@ terme="Machine de Turing" alias="machines de Turing" subj=cc ch=turing
Automate fini qui lit et écrit sur une bande infinie avec une tête mobile : $\delta(q, a) = (q', b, D)$. Modèle de référence de ce qui est calculable.

@@ terme="Machine à registres" alias="machines à registres" subj=cc ch=registres
Modèle de calcul avec des registres d'entiers et deux instructions : $R^+$ (ajouter 1) et $R^-$ (retirer 1 ou, si $R = 0$, suivre la flèche 0). Équivalente aux machines de Turing.

@@ terme="Langage décidable" alias="décidable|classe R" subj=cc ch=decidabilite
Il existe une machine qui **s'arrête toujours** et répond oui exactement sur les mots du langage.

@@ terme="Langage reconnaissable" alias="récursivement énumérable|reconnaissable|classe RE" subj=cc ch=decidabilite
Il existe une machine qui accepte exactement les mots du langage ; sur les autres mots, elle peut refuser **ou boucler**.

@@ terme="Problème de l'arrêt" alias="arrêt" subj=cc ch=decidabilite
Décider si une machine $M$ s'arrête sur l'entrée $w$. Reconnaissable mais **indécidable** (Turing, 1936).

@@ terme="Théorème de Rice" alias="Rice" subj=cc ch=decidabilite
Toute propriété non triviale du **langage reconnu** par une machine est indécidable.

@@ terme="Réduction polynomiale" alias="réduction" subj=cc ch=npcomplet
$L_1 \le_p L_2$ : une fonction $f$ calculable en temps polynomial telle que $x \in L_1 \iff f(x) \in L_2$. $L_1$ est alors « plus facile » que $L_2$.

@@ terme="Classe P" alias="P" subj=cc ch=complexite
Problèmes de décision résolus par un algorithme en temps polynomial en la taille de l'entrée.

@@ terme="Classe NP" alias="NP" subj=cc ch=complexite
Problèmes dont les instances « oui » ont un **certificat** de taille polynomiale **vérifiable** en temps polynomial.

@@ terme="NP-complet" alias="NP-complétude|NP-complets" subj=cc ch=npcomplet
Problème de NP auquel tout problème de NP se réduit polynomialement (SAT, 3-SAT, CLIQUE…). S'il était dans P, on aurait P = NP.

@@ terme="SAT" alias="3-SAT" subj=cc ch=npcomplet
Satisfiabilité d'une formule booléenne en forme normale conjonctive. Premier problème prouvé NP-complet (Cook, 1971) ; 3-SAT aussi, 2-SAT est dans P.

@@ terme="Programmation dynamique" subj=apa ch=dynamique
On résout chaque sous-problème **une seule fois** en rangeant son résultat dans un tableau (mémoïsation ou remplissage itératif). Exige une sous-structure optimale.

@@ terme="Mémoïsation" subj=apa ch=dynamique
Version récursive de la programmation dynamique : avant de calculer un sous-problème, on regarde s'il est déjà dans le tableau.

@@ terme="Sous-structure optimale" subj=apa ch=dynamique
Une solution optimale est faite de solutions optimales de sous-problèmes : c'est ce qui justifie la récurrence d'une programmation dynamique.

@@ terme="Distance d'édition" alias="distance de Levenshtein" subj=apa ch=edition
Coût minimal des opérations (substitution, effacement, insertion) pour transformer une chaîne en une autre ; programmation dynamique en $O(nm)$.

@@ terme="Algorithme glouton" alias="glouton|gloutons" subj=apa ch=glouton
Fait à chaque étape le choix localement le meilleur, sans revenir en arrière. Rapide, mais optimal seulement si on le prouve (argument d'échange).

@@ terme="Séparation et évaluation" alias="branch and bound" subj=apa ch=separation
Exploration arborescente des solutions où l'on élague les branches dont une **borne** prouve qu'elles ne peuvent pas battre la meilleure solution connue.

@@ terme="Diviser pour régner" subj=apa ch=recursivite
Découper le problème en sous-problèmes indépendants plus petits, les résoudre récursivement, combiner les résultats (tri fusion, Karatsuba).

@@ terme="Théorème maître" alias="master theorem" subj=apa ch=recursivite
Donne la complexité de $T(n) = aT(n/b) + \Theta(n^d)$ en comparant $d$ à $\log_b a$.

@@ terme="VLAN" alias="802.1Q" subj=ar ch=reseaux-locaux
Réseau local virtuel : découpe un commutateur en plusieurs domaines de diffusion séparés. L'étiquette 802.1Q (4 octets) porte le numéro de VLAN sur les liens trunk.

@@ terme="Domaine de diffusion" subj=ar ch=reseaux-locaux
Ensemble des machines qui reçoivent une trame de diffusion (broadcast). Un routeur ou un VLAN le délimite ; un commutateur ne le coupe pas.

@@ terme="STP" alias="Spanning Tree" subj=ar ch=reseaux-locaux
Protocole d'arbre couvrant : les ponts élisent une racine et bloquent des ports pour supprimer les boucles dans un réseau commuté.

@@ terme="CIDR" subj=ar ch=adressage
Notation adresse/préfixe (192.168.1.0/24) : le préfixe indique combien de bits de poids fort désignent le réseau, indépendamment des anciennes classes.

@@ terme="VLSM" subj=ar ch=adressage
Masques de longueur variable : on découpe un bloc en sous-réseaux de tailles différentes, en servant les plus gros besoins d'abord.

@@ terme="Namespace réseau" alias="netns|namespaces réseau" subj=ar ch=virtualisation
Pile réseau isolée du noyau Linux (interfaces, routes, firewall propres) : permet de simuler des hôtes et des routeurs sur une seule machine.

@@ terme="veth" alias="paire veth" subj=ar ch=virtualisation
Câble virtuel Linux : deux interfaces reliées, ce qui entre par l'une sort par l'autre. On place chaque bout dans un namespace.

@@ terme="Netfilter" alias="iptables" subj=ar ch=netfilter
Cadre de filtrage du noyau Linux (tables filter, nat, mangle ; chaînes INPUT, FORWARD, OUTPUT, PREROUTING, POSTROUTING), piloté par iptables ou nftables.

@@ terme="Filtrage à états" alias="suivi de connexion|conntrack" subj=ar ch=netfilter
Le firewall mémorise les connexions : `-m state --state ESTABLISHED,RELATED` laisse passer les réponses sans ouvrir de règle dans l'autre sens.

@@ terme="NAT" alias="SNAT|DNAT|PAT|MASQUERADE" subj=ar ch=nat
Traduction d'adresses : SNAT/MASQUERADE change la source (sortie vers Internet, POSTROUTING), DNAT change la destination (redirection de port, PREROUTING).

@@ terme="Slow start" subj=ar ch=tcp
Démarrage de TCP : la fenêtre de congestion double à chaque RTT (+1 MSS par ACK) jusqu'au seuil ssthresh, puis croît linéairement.

@@ terme="Fenêtre de congestion" alias="CongWin|cwnd" subj=ar ch=tcp
Quantité de données que l'émetteur TCP s'autorise à envoyer sans acquittement pour ne pas saturer le réseau ; il envoie au plus $\min(\text{CongWin}, \text{RcvWindow})$.

@@ terme="AIMD" subj=ar ch=tcp
Additive Increase, Multiplicative Decrease : +1 MSS par RTT sans perte, division par 2 à chaque perte ; donne la courbe en dents de scie de TCP.

@@ terme="HTB" alias="Hierarchical Token Bucket" subj=ar ch=qos
Discipline de file Linux (tc) qui partage un débit entre classes : chaque classe a un débit garanti (`rate`) et peut emprunter jusqu'à un plafond (`ceil`).

@@ terme="Seau à jetons" alias="token bucket|TBF" subj=ar ch=qos
Un paquet ne part que s'il y a un jeton ; les jetons arrivent à débit constant et s'accumulent jusqu'à une taille de rafale (burst).

@@ terme="DNS" subj=ar ch=services
Annuaire distribué qui traduit les noms en adresses (A, AAAA), et plus (MX, NS, CNAME, PTR) ; résolution récursive en partant des serveurs racine.

@@ terme="ICMP" subj=ar ch=services
Protocole de maintenance d'IP : echo (ping), destination injoignable, TTL expiré (traceroute)…

@@ terme="Multicast" alias="multidiffusion|IGMP" subj=ar ch=services
Envoi à un groupe d'abonnés (224.0.0.0/4) ; les hôtes s'abonnent auprès de leur routeur avec IGMP.

@@ terme="Encapsulation" subj=pr ch=couches
Chaque couche ajoute son en-tête aux données de la couche du dessus : données → segment TCP → datagramme IP → trame Ethernet.

@@ terme="Adresse MAC" alias="MAC" subj=pr ch=adressage
Adresse physique de 48 bits d'une carte réseau (6 octets, ex. 00:16:3e:5a:1b:2c), utilisée à l'intérieur d'un réseau local.

@@ terme="ARP" subj=pr ch=routage
Protocole qui trouve l'adresse MAC correspondant à une adresse IP du réseau local : requête en diffusion, réponse en unicast, mise en cache.

@@ terme="EtherType" subj=pr ch=trames
Champ de 2 octets de la trame Ethernet qui indique le protocole transporté : 0x0800 IPv4, 0x0806 ARP, 0x86DD IPv6.

@@ terme="TTL" alias="Time To Live" subj=pr ch=trames
Compteur de l'en-tête IP décrémenté par chaque routeur ; à 0, le paquet est détruit et un ICMP « TTL expiré » renvoyé. Évite les boucles infinies.

@@ terme="MTU" subj=pr ch=fragmentation
Taille maximale du contenu d'une trame (1500 octets en Ethernet). Un datagramme plus gros est fragmenté.

@@ terme="Fragmentation" alias="fragment|fragments" subj=pr ch=fragmentation
Découpage d'un datagramme IP trop gros en plusieurs fragments (offset en multiples de 8 octets, drapeau MF) ; seul le destinataire réassemble.

@@ terme="Poignée de main" alias="three-way handshake|poignée de main en trois temps" subj=pr ch=tcp
Ouverture TCP : SYN, SYN+ACK, ACK. Chaque côté choisit son numéro de séquence initial.

@@ terme="Fenêtre glissante" alias="contrôle de flux" subj=pr ch=tcp
Le récepteur annonce combien d'octets il peut encore recevoir ; l'émetteur ne dépasse pas cette fenêtre.

@@ terme="Socket" alias="sockets" subj=pr ch=sockets
Point de communication d'une application : adresse IP + port + protocole. Serveur TCP : socket, bind, listen, accept, recv/send.

@@ terme="Port" alias="numéro de port" subj=pr ch=couches
Numéro sur 16 bits qui désigne l'application à l'intérieur d'une machine (22 SSH, 80 HTTP, 443 HTTPS…).

@@ terme="Accélération" alias="speedup" subj=pa ch=performance
$S(p) = T_1 / T_p$ : combien de fois plus vite le programme tourne avec $p$ processeurs.

@@ terme="Efficacité" subj=pa ch=performance
$E(p) = S(p) / p$ : part du temps où les processeurs travaillent utilement (1 = idéal).

@@ terme="Loi d'Amdahl" alias="Amdahl" subj=pa ch=performance
Avec une fraction séquentielle $f$, l'accélération ne dépasse jamais $1/f$ : $S(p) = 1 / (f + (1-f)/p)$.

@@ terme="Loi de Gustafson" alias="Gustafson" subj=pa ch=performance
Si la taille du problème grandit avec le nombre de processeurs, l'accélération reste presque linéaire : $S(p) = f + p(1 - f)$.

@@ terme="Conditions de Bernstein" alias="Bernstein" subj=pa ch=analyse
Deux instructions peuvent s'exécuter en parallèle si aucune n'écrit ce que l'autre lit ou écrit (pas de dépendance RAW, WAR ni WAW).

@@ terme="PRAM" subj=pa ch=modeles
Modèle théorique de machine parallèle à mémoire partagée ; variantes EREW, CREW, CRCW selon que lectures et écritures concurrentes sont permises.

@@ terme="Course critique" alias="data race|condition de course" subj=pa ch=synchro
Plusieurs threads accèdent à la même variable dont au moins un en écriture, sans synchronisation : le résultat dépend de l'ordre d'exécution.

@@ terme="Section critique" alias="critical" subj=pa ch=synchro
Bloc de code qu'un seul thread à la fois peut exécuter (`#pragma omp critical`, mutex).

@@ terme="Réduction" alias="reduction" subj=pa ch=openmp
Chaque thread accumule dans une copie privée, initialisée à l'élément neutre ; les copies sont combinées à la fin (`reduction(+:s)`, `MPI_Reduce`).

@@ terme="OpenMP" subj=pa ch=openmp
API de parallélisme en mémoire partagée par directives `#pragma omp` (parallel, for, critical, atomic, task…).

@@ terme="MPI" subj=pa ch=mpi
Bibliothèque de parallélisme par échange de messages entre processus (mémoire distribuée) : Send/Recv, Bcast, Scatter, Gather, Reduce.

@@ terme="Interblocage" alias="deadlock" subj=pa ch=mpi
Plusieurs processus s'attendent mutuellement et aucun ne peut avancer (par exemple deux envois synchrones face à face).

@@ terme="Système embarqué" alias="systèmes embarqués" subj=se ch=intro
Système informatique dédié à une tâche, intégré dans un produit, contraint en ressources, en énergie et souvent en temps.

@@ terme="Pull-up" alias="résistance de pull-up|pull-down" subj=se ch=electronique
Résistance qui ramène une broche à 1 (pull-up) ou à 0 (pull-down) quand rien ne la pilote, pour éviter une entrée flottante.

@@ terme="GPIO" subj=se ch=peripheriques
Broche d'entrée/sortie à usage général, configurable en entrée (lire un bouton) ou en sortie (allumer une LED).

@@ terme="PWM" alias="modulation de largeur d'impulsion" subj=se ch=peripheriques
Signal carré dont on règle le rapport cyclique (part du temps à 1) : sert à varier la luminosité d'une LED ou la vitesse d'un moteur.

@@ terme="DMA" subj=se ch=peripheriques
Accès direct à la mémoire : un contrôleur copie des données entre un périphérique et la mémoire sans occuper le processeur.

@@ terme="UART" subj=se ch=peripheriques
Liaison série asynchrone (TX, RX, masse), à vitesse convenue en bauds, par exemple 115200 8N1.

@@ terme="I²C" alias="I2C" subj=se ch=peripheriques
Bus série synchrone à deux fils (SDA, SCL) et plusieurs esclaves adressés ; plus lent que SPI.

@@ terme="SPI" subj=se ch=peripheriques
Bus série synchrone rapide, full duplex (MOSI, MISO, SCK) avec un fil de sélection (CS) par esclave.

@@ terme="Watchdog" subj=se ch=peripheriques
Minuterie qui redémarre le système si le programme ne la réarme pas à temps : protège contre les blocages.

@@ terme="Interruption" alias="ISR|routine d'interruption" subj=se ch=programmation
Signal matériel qui suspend le programme pour exécuter une routine (ISR) ; celle-ci doit être très courte et déléguer le traitement.

@@ terme="Superloop" alias="super-boucle" subj=se ch=programmation
Programme embarqué sans OS : une boucle infinie qui interroge les entrées et fait avancer des automates.

@@ terme="RTOS" alias="système d'exploitation temps réel" subj=se ch=rtos
Noyau temps réel qui ordonnance des tâches par priorité avec des délais prévisibles, et fournit files, sémaphores, mutex et timers.

@@ terme="Tick" subj=se ch=rtos
Interruption périodique qui cadence le RTOS (délais, préemption à temps partagé). Plus il est court, plus la résolution est fine et la surcharge grande.

@@ terme="Préemption" alias="préemptif" subj=se ch=rtos
Le RTOS retire le processeur à une tâche dès qu'une tâche plus prioritaire devient prête.

@@ terme="Inversion de priorité" subj=se ch=freertos
Une tâche haute attend une ressource tenue par une basse, elle-même retardée par une moyenne. Remède : l'héritage de priorité du mutex.

@@ terme="Sémaphore" alias="sémaphores" subj=se ch=freertos
Compteur de jetons : `Take` en prend un (et attend s'il n'y en a pas), `Give` en rend un. Binaire pour signaler un évènement, à compteur pour des ressources.

@@ terme="Mutex" subj=se ch=freertos
Sémaphore d'exclusion mutuelle, avec propriétaire et héritage de priorité : protège une section critique.

@@ terme="File de messages" alias="queue|file" subj=se ch=freertos
Tampon FIFO du RTOS qui transmet des données d'une tâche à une autre par copie, avec attente bloquante.

@@ terme="Memory map" alias="carte mémoire" subj=se ch=baremetal
Plan des adresses du microcontrôleur : où sont la flash, la RAM et les registres des périphériques.

@@ terme="LMA et VMA" alias="LMA|VMA" subj=se ch=baremetal
Adresse de chargement (où la section est stockée, en flash) et adresse d'exécution (où elle est utilisée, en RAM pour `.data`).

@@ terme="Perceptron" subj=ia ch=perceptron
Neurone à seuil : $\hat y = 1$ si $w \cdot x + b \ge 0$. N'apprend que des classes linéairement séparables (pas le XOR).

@@ terme="Fonction d'activation" alias="activation" subj=ia ch=reseaux
Fonction appliquée au score d'un neurone : sigmoïde, ReLU, softmax… Sa non-linéarité permet au réseau de représenter des fonctions complexes.

@@ terme="Sigmoïde" subj=ia ch=regression
$\sigma(z) = 1/(1 + e^{-z})$, entre 0 et 1, interprétée comme une probabilité ; dérivée $\sigma(1 - \sigma)$.

@@ terme="Softmax" subj=ia ch=reseaux
Transforme $K$ scores en $K$ probabilités positives de somme 1 : $e^{z_k} / \sum_j e^{z_j}$.

@@ terme="Entropie croisée" alias="cross-entropy" subj=ia ch=regression
Perte de classification : $-\ln$ de la probabilité donnée à la bonne classe. Associée à la sigmoïde, son gradient est simplement $\hat y - y$.

@@ terme="Descente de gradient" alias="gradient" subj=ia ch=apprentissage
On corrige chaque poids dans le sens qui fait baisser la perte : $w \leftarrow w - \alpha\, \partial L / \partial w$ ($\alpha$ = pas d'apprentissage).

@@ terme="Rétropropagation" alias="backpropagation" subj=ia ch=reseaux
Calcul des gradients d'un réseau couche par couche, de la sortie vers l'entrée, avec la règle de la chaîne.

@@ terme="Surapprentissage" alias="overfitting|sur-apprentissage" subj=ia ch=reseaux
Le modèle apprend par cœur les données d'entraînement et généralise mal ; se voit quand l'erreur de test remonte alors que celle d'entraînement baisse.

@@ terme="Époque" alias="epoch|époques" subj=ia ch=tp-ml
Un passage complet sur toutes les données d'entraînement.

@@ terme="One-hot" alias="encodage one-hot" subj=ia ch=tp-ml
Une variable catégorielle à $k$ valeurs devient $k$ colonnes 0/1, une seule à 1 : évite de faire croire au modèle que les catégories sont des nombres ordonnés.

@@ terme="Matrice de confusion" subj=ia ch=reseaux
Tableau croisant la vraie classe et la classe prédite : vrais positifs, faux positifs, faux négatifs, vrais négatifs.

@@ terme="Précision" subj=ia ch=reseaux
$VP / (VP + FP)$ : parmi les exemples déclarés positifs, la part qui l'est vraiment.

@@ terme="Rappel" alias="sensibilité|recall" subj=ia ch=reseaux
$VP / (VP + FN)$ : parmi les vrais positifs, la part que le modèle retrouve.

@@ terme="k plus proches voisins" alias="k-NN|kNN" subj=ia ch=knn
On classe un point selon la classe majoritaire de ses $k$ voisins les plus proches dans les données d'entraînement.

@@ terme="Bayes naïf" alias="classifieur bayésien naïf|Naïve Bayes" subj=ia ch=bayes
$\arg\max_c P(c) \prod_i P(x_i \mid c)$ en supposant les attributs indépendants sachant la classe ; tout s'apprend par comptage.

@@ terme="Lissage de Laplace" alias="Laplace" subj=ia ch=bayes
On ajoute 1 à chaque comptage (et le nombre de valeurs possibles au dénominateur) pour qu'aucune probabilité ne soit nulle.

@@ terme="k-moyennes" alias="k-means" subj=ia ch=kmeans
Regroupement non supervisé : on alterne affectation de chaque point au centre le plus proche et recalcul des centres comme moyennes.

@@ terme="Arbre de décision" alias="arbres de décision" subj=ia ch=arbres
Suite de questions sur les attributs menant à une classe ; on choisit à chaque nœud l'attribut au plus grand gain d'information.

@@ terme="Gain d'information" subj=ia ch=arbres
Baisse d'entropie obtenue en découpant un ensemble selon un attribut (moyenne des entropies des sous-ensembles pondérée par leur taille).

@@ terme="Forêt aléatoire" alias="forêts aléatoires|random forest" subj=ia ch=arbres
Ensemble d'arbres appris sur des échantillons tirés avec remise et des attributs tirés au hasard ; on fait voter les arbres.

@@ terme="Microservices" alias="microservice" subj=adjee ch=microservices
Application découpée en petits services autonomes, déployés séparément, chacun avec sa base, qui communiquent par API ou messages.

@@ terme="Architecture 3-Tier" alias="3-Tier|N-Tier" subj=adjee ch=architectures
Séparation de l'application en couches présentation, métier et données, éventuellement réparties sur plusieurs machines.

@@ terme="REST" alias="RESTful" subj=adjee ch=rest
Style d'API web : des ressources identifiées par des URL, manipulées avec les verbes HTTP (GET, POST, PUT, DELETE), sans état côté serveur.

@@ terme="JAX-RS" subj=adjee ch=rest
API Java pour écrire des services REST par annotations : `@Path`, `@GET`, `@POST`, `@Produces`, `@PathParam`, `@QueryParam`.

@@ terme="Quarkus" subj=adjee ch=quarkus
Framework Java cloud-native (Jakarta EE, MicroProfile) : démarrage rapide, mode dev avec rechargement à chaud, compilation native possible.

@@ terme="CDI" alias="injection de dépendances" subj=adjee ch=cdi
Contexts and Dependency Injection : le conteneur crée les objets (beans), les injecte avec `@Inject` et gère leur durée de vie selon leur portée.

@@ terme="EJB" alias="Enterprise Java Beans" subj=adjee ch=ejb
Composants métier gérés par le serveur Jakarta EE : session sans état, avec état, singleton, et beans de message.

@@ terme="JPA" alias="Jakarta Persistence" subj=adjee ch=persistance
API de correspondance objet-relationnel : des classes `@Entity` deviennent des tables, les relations des clés étrangères.

@@ terme="Panache" subj=adjee ch=persistance
Surcouche Quarkus de JPA/Hibernate : une entité hérite de `PanacheEntity` et gagne `listAll`, `findById`, `persist`, `find`…

@@ terme="CORS" subj=adjee ch=tp3
Cross-Origin Resource Sharing : le serveur indique par des en-têtes quelles autres origines (domaine, port) ont le droit d'appeler son API depuis un navigateur.

@@ terme="React" subj=adjee ch=react
Bibliothèque JavaScript d'interfaces : des composants (fonctions renvoyant du JSX), un état local (`useState`) et des effets (`useEffect`).

@@ terme="OpenAPI" alias="Swagger" subj=adjee ch=openapi
Format standard de description d'une API REST (chemins, paramètres, schémas) dont on génère documentation et clients.

@@ terme="GraphQL" subj=adjee ch=openapi
Langage de requête d'API où le client choisit exactement les champs qu'il veut, sur un point d'entrée unique.

@@ terme="Conteneur" alias="conteneurs|Docker" subj=adjee ch=cloudnative
Processus isolé qui embarque une application et ses dépendances, à partir d'une image ; plus léger qu'une machine virtuelle (il partage le noyau de l'hôte).

@@ terme="Kubernetes" alias="k3s|k8s" subj=adl ch=devsecops
Orchestrateur de conteneurs : pods, Deployments, Services, Secrets, RBAC, NetworkPolicy. k3s en est une distribution légère.

@@ terme="DevSecOps" subj=adl ch=devsecops
Intégrer la sécurité à chaque étape de la chaîne de développement et de livraison, de façon automatisée, plutôt qu'en fin de projet.

@@ terme="Pipeline CI/CD" alias="CI/CD|intégration continue" subj=adl ch=pipeline
Suite automatique d'étapes (analyse, build, tests, signature, déploiement) lancée à chaque modification du code.

@@ terme="SBOM" subj=adl ch=pipeline
Software Bill of Materials : inventaire des composants et dépendances d'un logiciel (SPDX, CycloneDX), comparé aux bases de CVE.

@@ terme="SAST" alias="analyse statique" subj=adl ch=pipeline
Analyse du code source sans l'exécuter (cppcheck, semgrep) pour trouver des faiblesses.

@@ terme="CVE" subj=adl ch=securite
Common Vulnerabilities and Exposures : identifiant public d'une vulnérabilité connue (CVE-2021-44228).

@@ terme="CWE" subj=adl ch=securite
Common Weakness Enumeration : catalogue des **types** de faiblesses (CWE-787 : écriture hors limites).

@@ terme="STRIDE" subj=adl ch=menaces
Méthode de recherche de menaces en six catégories : Spoofing, Tampering, Repudiation, Information disclosure, Denial of service, Elevation of privilege.

@@ terme="Secure boot" alias="démarrage sécurisé" subj=adl ch=secureboot
Chaque étage de démarrage vérifie la signature du suivant avant de l'exécuter, à partir d'une racine de confiance immuable (ROM).

@@ terme="Anti-rollback" subj=adl ch=secureboot
Interdit d'installer une version de firmware plus ancienne (et vulnérable), grâce à un compteur de version en mémoire non effaçable.

@@ terme="Cosign" subj=adl ch=pipeline
Outil de signature et de vérification d'images de conteneurs et de fichiers (sign-blob, verify-blob, attest).

@@ terme="Fuzzing" subj=adl ch=audit
Test qui envoie au programme un grand nombre d'entrées malformées ou aléatoires pour provoquer des plantages révélant des failles.

@@ terme="CTF" alias="Capture The Flag" subj=tracs ch=comprendre
Compétition de sécurité informatique faite d’épreuves indépendantes ; chaque épreuve cache un **flag** (chaîne secrète) à trouver et soumettre pour marquer des points.

@@ terme="Flag" subj=tracs ch=comprendre
Chaîne de caractères secrète à trouver dans une épreuve et à soumettre au format exact (ex. `TRACS{...}`) pour la valider. Mal formatée, elle est refusée.

@@ terme="Write-up" subj=tracs ch=equipe
Compte rendu détaillé de la résolution d’une épreuve, rédigé après coup. En lire entraîne à reconnaître des motifs de résolution réutilisables.

@@ terme="Magic bytes" alias="signature de fichier|nombres magiques" subj=tracs ch=bases
Premiers octets d’un fichier, qui identifient son vrai format quelle que soit son extension (PNG `89 50 4E 47`, ZIP `50 4B 03 04`…). Lus par `file` ou `xxd`.

@@ terme="Encodage" subj=tracs ch=bases
Représentation réversible d’une donnée **sans clé** (base64, hexadécimal, URL, morse) : il suffit de le reconnaître pour l’inverser. À distinguer d’un chiffrement.


@@ terme="XOR" alias="OU exclusif" subj=tracs ch=crypto
Opération bit à bit réversible ($a \oplus a = 0$, $(m \oplus k) \oplus k = m$), omniprésente en CTF. Clé d’un octet : 256 essais ; clair connu : $k = m \oplus c$.

@@ terme="Padding oracle" subj=tracs ch=crypto
Faille où un serveur révèle, par ses messages d’erreur, si le remplissage d’un bloc CBC est valide ; cette information suffit à reconstituer le clair sans la clé.

@@ terme="Nonce" alias="IV|vecteur d'initialisation" subj=tracs ch=crypto
Valeur censée être utilisée une seule fois, pour qu’un même message ne se chiffre jamais deux fois à l’identique. Un nonce réutilisé (CTR, GCM) casse la confidentialité par XOR.

@@ terme="Injection SQL" subj=tracs ch=web
Faille où une entrée utilisateur est insérée dans une requête SQL sans protection, ce qui en change le sens (`admin' --` annule la vérification du mot de passe). Parade : requête préparée.

@@ terme="JWT" alias="JSON Web Token" subj=tracs ch=web
Jeton d’authentification en trois parties `entête.charge.signature` (base64url). Vulnérable si l’algorithme est `none` ou si la signature n’est pas vérifiée côté serveur.

@@ terme="IDOR" subj=tracs ch=web
Référence directe non sécurisée : une ressource est identifiée par un numéro dans l’URL sans vérifier qu’elle appartient à l’utilisateur ; changer le numéro donne accès à celle d’un autre.

@@ terme="Rétro-ingénierie" alias="reverse engineering|reverse" subj=tracs ch=reverse
Analyse d’un programme compilé pour comprendre son fonctionnement sans le code source, souvent avec Ghidra (décompilation) et gdb (exécution pas à pas).

@@ terme="Stéganographie" subj=tracs ch=forensique
Cacher un message à l’intérieur d’un fichier (image, son) sans que son existence se voie : données après la fin du fichier, bits de poids faible, métadonnées.

@@ terme="Pcap" alias="capture réseau" subj=tracs ch=forensique
Fichier enregistrant du trafic réseau, lu avec Wireshark ou tshark. On y cherche d’abord les protocoles en clair (HTTP, FTP, Telnet, DNS).

@@ terme="OSINT" alias="renseignement en sources ouvertes" subj=tracs ch=osint
Open Source Intelligence : retrouver de l’information **publique** à partir d’un indice (photo, pseudo, domaine), en croisant et vérifiant, sans jamais contourner de protection.

@@ terme="Spectrogramme" subj=tracs ch=signal
Représentation des fréquences d’un signal au cours du temps. Du texte ou un dessin y est parfois caché dans les hautes fréquences, invisible à l’oreille.

@@ terme="Force brute" alias="brute force" subj=tracs ch=algo
Essayer toutes les possibilités une par une. Raisonnable tant que l’espace est petit (quelques millions de cas) ; se code proprement avec `itertools`.

@@ terme="Ingénierie sociale" subj=tracs ch=social
Obtenir une information en exploitant le comportement humain plutôt qu’une faille technique. Dans TRACS, il s’agit d’analyser un profil pour en déduire un secret (mot de passe probable).
