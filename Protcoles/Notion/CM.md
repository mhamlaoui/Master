# Protocole et Programmation Réseaux – CM

https://p-fb.net/
## CM1:


find routeur == ecoutant des paquets/plusiers ip for one mac

```
import socket

socket_connexion = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
socket_serveur.bind(('',7890))
socket_serveur.listen(socket.SOMAXCONN)
(socket_connectee,tsap_client) = socket_serveur.accept()
print(tsap_client)

while 1:
	socket_connectee.recv(1024)
	if not ligne:
		break
	print(ligne)
socket_connectee.close()
socket_serveur.close()
	
```
