## Les flux temps réel

La voix et la vidéo supportent mal les **délais**, les **pertes** et surtout la **gigue** (variation du délai). Elles sont plus sensibles encore sur les réseaux sans fil.

| Réseau filaire | Réseau sans fil |
|---|---|
| des milliers de flux, impossible de tous les contrôler | quelques dizaines de flux, contrôlables |
| le réseau n’est pas le goulot d’étranglement | le réseau **est** le goulot |
| capacité facile à augmenter | capacité difficile à augmenter |
| ~1 µs pour organiser le trafic | ~1 ms, plus de temps pour décider |

Deux types de débits :

- **CBR** (*Constant Bit Rate*) : MPEG-1 (1,15 Mbit/s en basse qualité, 3 Mbit/s en bonne qualité), voix de 4 kbit/s (très compressée) à 64 kbit/s ;
- **VBR** (*Variable Bit Rate*) : MPEG-2 (plus de débit quand l’image bouge beaucoup, 6 Mbit/s en moyenne, 24 au maximum), utilisé par la TNT.

Codecs à connaître : **G.711** à 64 kbit/s et **G.729** à 8 kbit/s pour la voix ; **H.263** à 64 kbit/s et **H.264** (~10 Mbit/s en 720×480 à 30 img/s) pour la vidéo.

### RTP

**RTP** (*Real-time Transport Protocol*) transporte ces flux **au-dessus d’UDP** (ports recommandés entre 6970 et 6999, choisis par un protocole de session comme **SIP** ou H.245). Son en-tête contient :

- un **numéro de séquence** (+1 par paquet, valeur initiale aléatoire) pour détecter les pertes et réordonner ;
- un **timestamp** pour supprimer la gigue et resynchroniser des sources différentes ;
- un **payload type** (format du contenu : G.722…) ;
- les identifiants de source **SSRC/CSRC** (aléatoires) quand plusieurs flux sont mixés.

### Supprimer la gigue : le tampon de lecture

L’émetteur envoie le paquet $i$ à l’instant $t_i$, à rythme régulier. Le récepteur choisit un retard fixe $q$ et joue le paquet $i$ à l’instant $p_i = t_i + q$. Un paquet qui arrive après son heure de lecture ($r_i > t_i + q$) est **ignoré** ; les autres sont mis en tampon et joués au rythme régulier, avec le retard $q$. Plus $q$ est grand, moins on perd de paquets, mais plus la latence augmente.

## Les timers de retransmission TCP

Le délai de retransmission doit suivre le **RTT** (temps d’aller-retour), qui varie : trop court, on retransmet pour rien ; trop long, on réagit trop tard aux pertes.

> [!def] Estimation du RTT (RFC 2988)
> $$
> \text{EstimatedRTT} = (1-\alpha)\,\text{EstimatedRTT} + \alpha\,\text{SampleRTT},\quad \alpha = 0{,}125
> $$
> $$
> \text{DevRTT} = (1-\beta)\,\text{DevRTT} + \beta\,|\text{SampleRTT}-\text{EstimatedRTT}|,\quad \beta = 0{,}25
> $$
> $$
> \text{TimeoutInterval} = \text{EstimatedRTT} + 4\,\text{DevRTT}
> $$

Avec $\alpha = 0{,}125$ on donne 87,5 % de poids à l’ancienne estimation et 12,5 % à la nouvelle mesure : la courbe est lissée. Un $\alpha$ proche de 1 rendrait l’estimation très sensible aux variations rapides.

Quand le timer expire : on retransmet le premier segment non acquitté et on **double le RTO** (*timer backoff*). Le RTT n’est **pas** mis à jour à partir d’un segment retransmis, car on ne sait pas si l’ACK correspond à l’original ou à la copie (algorithme de Karn), sauf si l’option **Timestamp** est utilisée. En pratique, on utilise un seul timer par connexion.

Scénarios classiques : **ACK perdu** (le RTO expire, on retransmet), **timeout prématuré** (on retransmet alors que l’ACK arrivait), **ACK cumulatif** (un ACK perdu est rendu inutile par le suivant, qui acquitte tout).

## Contrôle de congestion

> [!warn] Ne pas confondre
> Le **contrôle de flux** protège le **récepteur** (fenêtre de réception annoncée par lui, *RcvWindow*). Le **contrôle de congestion** protège le **réseau** et c’est l’**émetteur** qui le gère, avec une fenêtre de congestion *CongWin*. L’émetteur envoie au plus $\min(\text{CongWin}, \text{RcvWindow})$.

Image : le contrôle de flux adapte le robinet à la taille du seau, mais c’est l’entonnoir (le réseau) qui déborde en cas de congestion.

Une perte matérielle étant rare, TCP interprète une perte comme un signe de congestion :

- **congestion faible** : 3 ACK dupliqués (des paquets passent encore) ;
- **congestion forte** : expiration du timer.

### AIMD

*Additive Increase, Multiplicative Decrease* : on augmente CongWin d’**1 MSS par RTT** tant qu’il n’y a pas de perte, et on la **divise par 2** à chaque perte. Le débit dessine une **dent de scie**.

### Slow start

Démarrer à 1 MSS en linéaire serait trop lent : avec MSS = 500 o et RTT = 200 ms, on n’enverrait que quelques ko par seconde au départ, alors que la capacité réelle est bien supérieure. En **slow start**, CongWin augmente d’1 MSS **par ACK reçu**, ce qui **double** la fenêtre à chaque RTT (croissance exponentielle), jusqu’au seuil **ssthresh**. Au-delà, on passe en **congestion avoidance** : +1 MSS par RTT (croissance linéaire).

| Situation | Croissance |
|---|---|
| CongWin < ssthresh | exponentielle (×2 par RTT) |
| CongWin ≥ ssthresh | linéaire (+1 MSS par RTT) |

### Réaction à une perte

| | 3 ACK dupliqués | Timeout |
|---|---|---|
| **Tahoe** | ssthresh = CongWin/2 ; CongWin = 1 MSS ; fast retransmit ; slow start | idem |
| **Reno** | ssthresh = CongWin/2 ; **CongWin = ssthresh** (fast recovery) ; fast retransmit ; puis croissance linéaire | comme Tahoe : CongWin = 1 MSS, slow start |

- **Fast retransmit** : renvoyer tout de suite le segment demandé par les ACK dupliqués, sans attendre le RTO.
- **Fast recovery** : diviser la fenêtre par 2 au lieu de repartir à 1, et rester en congestion avoidance.

La différence entre Tahoe et Reno, c’est la notion de **congestion faible** et le fast recovery. Autres variantes : **Vegas** (détecte la congestion par l’allongement du RTT), **NewReno** (adapté à SACK).

```svg Évolution de la fenêtre de congestion pour l’exemple du cours : doublement jusqu’à ssthresh, puis +1 ; après la perte, Tahoe repart de 1 et Reno de la moitié
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 245" width="640"><path d="M50,220 L590,220" class="ln"/><path d="M50,220 L50,24" class="ln"/><text x="42" y="168" text-anchor="end" class="small">4</text><text x="42" y="112" text-anchor="end" class="small">8</text><text x="42" y="56" text-anchor="end" class="small">12</text><text x="50" y="236" text-anchor="middle" class="small">1</text><text x="122" y="236" text-anchor="middle" class="small">3</text><text x="194" y="236" text-anchor="middle" class="small">5</text><text x="266" y="236" text-anchor="middle" class="small">7</text><text x="338" y="236" text-anchor="middle" class="small">9</text><text x="410" y="236" text-anchor="middle" class="small">11</text><text x="482" y="236" text-anchor="middle" class="small">13</text><text x="554" y="236" text-anchor="middle" class="small">15</text><path d="M50,108 L320.0,108" class="ln dash"/><text x="54" y="103" text-anchor="start" class="small">ssthresh = 8</text><path d="M338,136 L554,136" class="ln dash"/><text x="558" y="140" text-anchor="start" class="small">ssthresh = 6</text><path d="M50,206 L86,192 L122,164 L158,108 L194,94 L230,80 L266,66 L302,52 L338,206 L374,192 L410,164 L446,136 L482,122 L518,108 L554,94" class="ln-ko"/><path d="M50,206 L86,192 L122,164 L158,108 L194,94 L230,80 L266,66 L302,52 L338,136 L374,122 L410,108 L446,94 L482,80 L518,66 L554,52" class="ln-acc"/><circle cx="302" cy="52" r="6" class="ko"/><text x="302" y="40" text-anchor="middle" class="small t-ko">perte</text><text x="492.8" y="43.599999999999994" text-anchor="middle" class="small t-acc">Reno</text><text x="492.8" y="157.0" text-anchor="middle" class="small t-ko">Tahoe</text><text x="107.6" y="143.0" text-anchor="middle" class="small">slow start ×2</text><text x="248.0" y="33.79999999999998" text-anchor="middle" class="small">+1 par RTT</text><text x="594" y="224" text-anchor="start" class="small">RTT</text><text x="54" y="18" text-anchor="start" class="small">CongWin (MSS)</text></svg>
```

> [!ex] Exemple du cours
> ssthresh initial = 8 MSS. Perte quand CongWin = 12 : ssthresh devient 6. Tahoe repart de 1 MSS en slow start ; Reno repart de 6 et croît linéairement, il utilise mieux la capacité.

### Équité

Si $K$ connexions TCP partagent un lien de capacité $R$, chacune tend vers $R/K$ : les augmentations sont additives et les diminutions multiplicatives, ce qui fait converger vers le partage équitable. Mais l’équité est **par connexion** : une application qui ouvre plusieurs connexions est avantagée.

**UDP n’a pas de contrôle de congestion** : les applications multimédia l’utilisent pour ne pas voir leur débit réduit ni payer le surcoût de TCP. Un trafic UDP peut donc congestionner le réseau et défavoriser les flux TCP.

## Signaler la congestion sans jeter : ECN

Avec **ECN** (*Explicit Congestion Notification*), un routeur qui entre en congestion **marque** le paquet au lieu de le jeter. Le récepteur renvoie l’indication à l’émetteur, qui réagit comme pour une perte. ECN est négocié à l’établissement de la connexion et utilise deux bits du champ DS/TOS en IPv4 (Traffic Class en IPv6) :

| Bits | Sens |
|---|---|
| 00 | Non-ECT (transport non compatible) |
| 10 / 01 | ECT(0) / ECT(1) : compatible ECN |
| 11 | CE : congestion rencontrée |

## Les options pour aller plus vite

- **SACK** (*Selective Acknowledgment*) : le récepteur signale les blocs reçus au-delà d’un trou ; l’émetteur ne renvoie que le segment manquant.
- **Window scale** : la fenêtre annoncée est multipliée par $2^{\text{coeff}}$ (sinon limitée à 64 ko).
- **Timestamps** : mesure du RTT sur chaque échange (RTTM) et protection **PAWS** contre un vieux segment dont le numéro de séquence (32 bits) serait réutilisé après un cycle.

Les réseaux à fort produit capacité × délai (**BDP**, *Bandwidth Delay Product*) sont appelés **LFN** (*Long Fat Networks*, « éléphants »).

### Calculs de débit

> [!thm] Débit maximal d’une connexion TCP
> $$
> \text{débit}_{\max} = \frac{\text{RWIN}}{\text{RTT}}
> $$
> et la fenêtre idéale vaut le **BDP** : $\text{RWIN} = \text{capacité} \times \text{RTT}$.

> [!ex] Calculs du cours
> - Ethernet 100 Mbit/s, RTT 5 ms : $100\cdot10^6 \times 0{,}005 = 500\,000$ bits, arrondi à la puissance de 2 : 512 kbit, soit **64 ko**.
> - Fenêtre annoncée 5792 avec un *window scale* de 6 : $5792 \times 2^6 = 370\,688$ octets ; avec un RTT de 44,5 ms : $370\,688/0{,}0445 \approx 8{,}3\cdot10^6$ o/s.

Sous Linux, on règle TCP par `/proc/sys/net/ipv4/` : `tcp_moderate_rcvbuf` (autotuning de la fenêtre), `tcp_rmem` et `tcp_wmem` (min, initial, max), `tcp_sack`, `tcp_timestamps`, `tcp_window_scaling`, et les plafonds `net.core.rmem_max` / `wmem_max`.

> [!exam] À retenir
> - Timeout = EstimatedRTT + 4·DevRTT, α = 1/8, β = 1/4 ; backoff : RTO × 2.
> - Slow start : ×2 par RTT jusqu’à ssthresh, puis +1 MSS par RTT.
> - Perte : ssthresh = CongWin/2 ; Tahoe → 1 MSS ; Reno (3 ACK dup.) → ssthresh.
> - Contrôle de flux = récepteur ; congestion = émetteur. UDP n’a pas de contrôle de congestion.
