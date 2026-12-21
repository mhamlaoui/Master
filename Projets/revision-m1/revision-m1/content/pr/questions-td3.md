@@ ch=td3 lv=1 src="TD 3"
Pourquoi les données d’un fragment IP (sauf le dernier) ont-elles une taille multiple de 8 ?
@ok Parce que l’offset est exprimé en unités de 8 octets
@no Parce que l’en-tête IP fait 20 octets
@no Parce que la MTU est toujours un multiple de 8
@no Pour aligner les données sur des mots mémoire de 64 bits
@x
Le champ offset (13 bits) compte en blocs de 8 octets.

@@ ch=td3 lv=2 src="TD 3" ctx=td3-fragmentation
Sur Link 3 (trame max 256 octets, en-tête de trame 30, en-tête IP 20), combien d’octets de données IP porte au plus chaque fragment ?
@num 200
@x
$256 - 30 - 20 = 206$, ramené au multiple de 8 inférieur : $25 \times 8 = 200$.

@@ ch=td3 lv=2 src="TD 3" ctx=td3-fragmentation
Un datagramme de 482 octets (en-tête IP de 20) arrive sur Link 3 (200 octets de données par fragment). En combien de fragments est-il découpé ?
@num 3
@x
462 octets de données IP : $200 + 200 + 62$. Offsets 0, 25, 50.

@@ ch=td3 lv=2 src="TD 3" ctx=td3-fragmentation
Le dernier fragment d’un datagramme est perdu. Qui retransmet, et quoi ?
@ok TCP chez l’émetteur retransmet tout le segment
@no Le routeur R2 renvoie le fragment perdu
@no IP chez l’émetteur renvoie uniquement le fragment perdu
@no Personne : le destinataire réassemble sans lui
@x
Le destinataire jette le datagramme incomplet ; TCP ne reçoit rien, n’acquitte pas, et l’émetteur retransmet après expiration de son temporisateur.

@@ ch=td3 lv=1 src="TD 3" ctx=td3-voip
VoIP : un paquet toutes les 20 ms à partir de $t_1 = 20$ ms, retard de lecture $q = 210$ ms. À quel instant (en ms) le paquet 4 doit-il être joué ?
@num 290
@x
$p_i = 20\,i + 210$, donc $p_4 = 80 + 210 = 290$. Arrivé à 295 ms, il est ignoré.
