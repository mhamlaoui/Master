## Accélération et efficacité

> [!def] Accélération (speedup)
> Avec $T_1$ le temps sur un processeur et $T_p$ le temps sur $p$ processeurs :
> $$
> S(p) = \frac{T_1}{T_p}
> $$

> [!def] Efficacité
> L’accélération normalisée par le nombre de processeurs, entre 0 et 1 :
> $$
> E(p) = \frac{S(p)}{p} = \frac{T_1}{p\,T_p}
> $$
> Une efficacité de 0,8 signifie que chaque processeur est utilisé à 80 % de sa capacité.

La définition de $T_1$ doit être précisée : machine parallèle réduite à un processeur ou machine séquentielle équivalente ; programme parallèle exécuté sur un processeur, programme séquentiel utilisant le même algorithme, ou **meilleur programme séquentiel connu** pour le même problème. Il faut toujours dire laquelle on utilise.

> [!ex] Algorithme rapide ou algorithme efficace ?
> - Algo A : $T_1 = 10$ min, $p = 10$, $T_p = 2$ min → $S = 5$, $E = 0{,}5$.
> - Algo B : $T_1 = 10$ min, $p = 3$, $T_p = 4$ min → $S = 2{,}5$, $E \approx 0{,}83$.
>
> A est plus rapide, mais B est plus **efficace** : ses processeurs perdent moins de temps en attente et en synchronisation.

### Les régions d’accélération

- **linéaire** : $S(p) = p$, chaque processeur est actif 100 % du temps (idéal, jamais atteint) ;
- **sous-linéaire** : $S(p) < p$, le cas normal (communications, synchronisations, partie séquentielle) ;
- **sur-linéaire** : $S(p) > p$, en principe impossible d’après Amdahl, mais cela arrive : en découpant les données, chaque morceau tient dans le **cache** d’un processeur, ce qui accélère chaque accès.

## La loi d’Amdahl

Le temps séquentiel se décompose en $T_1 = T_s + T_{//}$ : une partie **intrinsèquement séquentielle** $T_s$ (initialisation, entrées/sorties, lecture de fichier) et une partie **parallélisable** $T_{//}$. Seule $T_{//}$ diminue avec $p$ ; au mieux elle devient $T_{//}/p$.

Avec $f = T_s / T_1$ la **fraction séquentielle** :

```svg La loi d’Amdahl en image : multiplier les processeurs divise seulement la partie parallélisable
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 220" width="560"><text x="60" y="51" text-anchor="end" class="small">p = 1</text><rect x="70" y="30" width="60" height="28" rx="0" class="ko"/><text x="100" y="49" text-anchor="middle" class="small">Tₛ</text><rect x="130" y="30" width="400.0" height="28" rx="0" class="ok"/><text x="330.0" y="49" text-anchor="middle" class="small">T∥</text><text x="60" y="93" text-anchor="end" class="small">p = 2</text><rect x="70" y="72" width="60" height="28" rx="0" class="ko"/><text x="100" y="91" text-anchor="middle" class="small">Tₛ</text><rect x="130" y="72" width="200.0" height="28" rx="0" class="ok"/><text x="230.0" y="91" text-anchor="middle" class="small">T∥ / p</text><text x="60" y="135" text-anchor="end" class="small">p = 4</text><rect x="70" y="114" width="60" height="28" rx="0" class="ko"/><text x="100" y="133" text-anchor="middle" class="small">Tₛ</text><rect x="130" y="114" width="100.0" height="28" rx="0" class="ok"/><text x="180.0" y="133" text-anchor="middle" class="small">T∥ / p</text><text x="60" y="177" text-anchor="end" class="small">p = 8</text><rect x="70" y="156" width="60" height="28" rx="0" class="ko"/><text x="100" y="175" text-anchor="middle" class="small">Tₛ</text><rect x="130" y="156" width="50.0" height="28" rx="0" class="ok"/><text x="155.0" y="175" text-anchor="middle" class="small">T∥ / p</text><text x="300" y="210" text-anchor="middle" class="small">la partie séquentielle (rouge) ne rétrécit jamais : elle finit par tout dominer</text></svg>
```

**D’où vient la formule ?** On normalise $T_1 = 1$ : la partie séquentielle dure $f$ et ne change pas ; la partie parallèle dure $1 - f$ et, au mieux, se partage en $p$. Donc $T_p \ge f + (1-f)/p$ et $S = T_1/T_p$. Quand $p \to \infty$, le second terme disparaît : il reste $T_p \ge f$, d’où $S \le 1/f$.

> [!thm] Loi d’Amdahl
> $$
> T_p \ge f\,T_1 + \frac{(1-f)\,T_1}{p} \qquad S(p) \le \frac{1}{f + \dfrac{1-f}{p}} \qquad \lim_{p\to\infty} S(p) = \frac{1}{f}
> $$

> [!ex] 5 % de séquentiel
> $f = 0{,}05$ : 5 % du programme ne peut pas être parallélisé.
> - **Plafond** : même avec une infinité de processeurs, la partie séquentielle reste, donc $S \le 1/0{,}05 = 20$.
> - **Avec $p = 16$** : $T_p = 0{,}05 + 0{,}95/16 = 0{,}05 + 0{,}0594 = 0{,}1094$ (en prenant $T_1 = 1$), donc $S = 1/0{,}1094 \approx 9{,}1$. Seize processeurs n’accélèrent que 9 fois : l’efficacité n’est que $9{,}1/16 \approx 57\,\%$.

```svg Accélération selon Amdahl pour trois fractions séquentielles : les courbes s’aplatissent vers 1/f, loin de la droite idéale
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 255" width="660"><path d="M50,230 L480,230" class="ln"/><path d="M50,230 L50,30" class="ln"/><text x="50.0" y="246" text-anchor="middle" class="small">0</text><text x="155.0" y="246" text-anchor="middle" class="small">16</text><text x="260.0" y="246" text-anchor="middle" class="small">32</text><text x="365.0" y="246" text-anchor="middle" class="small">48</text><text x="470.0" y="246" text-anchor="middle" class="small">64</text><text x="42" y="191.77777777777777" text-anchor="end" class="small">10</text><text x="42" y="149.55555555555554" text-anchor="end" class="small">20</text><text x="42" y="107.33333333333334" text-anchor="end" class="small">30</text><text x="42" y="65.11111111111111" text-anchor="end" class="small">40</text><path d="M50.0,230.0 L260.0,94.88888888888889" class="ln dash"/><text x="214.0625" y="107.55555555555554" text-anchor="middle" class="small">idéal S = p</text><path d="M56.6,225.8 L63.1,221.6 L69.7,217.6 L76.2,213.6 L82.8,209.7 L89.4,205.9 L95.9,202.1 L102.5,198.4 L109.1,194.8 L115.6,191.3 L122.2,187.8 L128.8,184.4 L135.3,181.0 L141.9,177.7 L148.4,174.4 L155.0,171.3 L161.6,168.1 L168.1,165.0 L174.7,162.0 L181.2,159.0 L187.8,156.1 L194.4,153.2 L200.9,150.4 L207.5,147.6 L214.1,144.9 L220.6,142.2 L227.2,139.5 L233.8,136.9 L240.3,134.3 L246.9,131.8 L253.4,129.3 L260.0,126.9 L266.6,124.4 L273.1,122.1 L279.7,119.7 L286.2,117.4 L292.8,115.1 L299.4,112.9 L305.9,110.7 L312.5,108.5 L319.1,106.3 L325.6,104.2 L332.2,102.1 L338.8,100.1 L345.3,98.1 L351.9,96.1 L358.4,94.1 L365.0,92.1 L371.6,90.2 L378.1,88.3 L384.7,86.4 L391.2,84.6 L397.8,82.8 L404.4,81.0 L410.9,79.2 L417.5,77.5 L424.1,75.7 L430.6,74.0 L437.2,72.3 L443.8,70.7 L450.3,69.0 L456.9,67.4 L463.4,65.8 L470.0,64.2" class="ln-ok"/><text x="476.0" y="68.21949556918881" text-anchor="start" class="small t-ok">f = 1 % → max 100</text><path d="M56.6,225.8 L63.1,222.0 L69.7,218.5 L76.2,215.3 L82.8,212.4 L89.4,209.7 L95.9,207.3 L102.5,205.0 L109.1,202.9 L115.6,200.9 L122.2,199.0 L128.8,197.3 L135.3,195.7 L141.9,194.2 L148.4,192.7 L155.0,191.4 L161.6,190.1 L168.1,188.9 L174.7,187.8 L181.2,186.7 L187.8,185.7 L194.4,184.7 L200.9,183.8 L207.5,182.9 L214.1,182.0 L220.6,181.2 L227.2,180.4 L233.8,179.7 L240.3,179.0 L246.9,178.3 L253.4,177.6 L260.0,177.0 L266.6,176.4 L273.1,175.8 L279.7,175.3 L286.2,174.7 L292.8,174.2 L299.4,173.7 L305.9,173.2 L312.5,172.7 L319.1,172.3 L325.6,171.9 L332.2,171.4 L338.8,171.0 L345.3,170.6 L351.9,170.2 L358.4,169.9 L365.0,169.5 L371.6,169.2 L378.1,168.8 L384.7,168.5 L391.2,168.2 L397.8,167.8 L404.4,167.5 L410.9,167.2 L417.5,166.9 L424.1,166.7 L430.6,166.4 L437.2,166.1 L443.8,165.9 L450.3,165.6 L456.9,165.4 L463.4,165.1 L470.0,164.9" class="ln-acc"/><text x="476.0" y="168.88621151271755" text-anchor="start" class="small t-acc">f = 5 % → max 20</text><path d="M56.6,225.8 L63.1,223.2 L69.7,221.6 L76.2,220.3 L82.8,219.4 L89.4,218.7 L95.9,218.2 L102.5,217.7 L109.1,217.3 L115.6,217.0 L122.2,216.7 L128.8,216.5 L135.3,216.3 L141.9,216.1 L148.4,215.9 L155.0,215.8 L161.6,215.6 L168.1,215.5 L174.7,215.4 L181.2,215.3 L187.8,215.2 L194.4,215.1 L200.9,215.1 L207.5,215.0 L214.1,214.9 L220.6,214.9 L227.2,214.8 L233.8,214.7 L240.3,214.7 L246.9,214.6 L253.4,214.6 L260.0,214.6 L266.6,214.5 L273.1,214.5 L279.7,214.4 L286.2,214.4 L292.8,214.4 L299.4,214.3 L305.9,214.3 L312.5,214.3 L319.1,214.3 L325.6,214.2 L332.2,214.2 L338.8,214.2 L345.3,214.2 L351.9,214.1 L358.4,214.1 L365.0,214.1 L371.6,214.1 L378.1,214.1 L384.7,214.0 L391.2,214.0 L397.8,214.0 L404.4,214.0 L410.9,214.0 L417.5,214.0 L424.1,214.0 L430.6,213.9 L437.2,213.9 L443.8,213.9 L450.3,213.9 L456.9,213.9 L463.4,213.9 L470.0,213.9" class="ln-ko"/><text x="476.0" y="217.86733001658374" text-anchor="start" class="small t-ko">f = 25 % → max 4</text><path d="M50.0,145.55555555555554 L470.0,145.55555555555554" class="ln-acc dash" style="stroke-opacity:.5"/><text x="484" y="234" text-anchor="start" class="small">p</text><text x="54" y="26" text-anchor="start" class="small">accélération S(p)</text></svg>
```

> [!tip] Conséquence pratique
> Pour aller plus vite, il faut d’abord **réduire la fraction séquentielle**, pas ajouter des processeurs. « Une autoroute avec un seul péage bloque tout le flux. »

Exemple de répartition : pour un traitement d’image, la **capture** et le **chargement** sur le serveur sont séquentiels, le **découpage** et les **calculs** sont parallélisables.

## Évaluer un algorithme parallèle

Les métriques classiques : le **temps d’exécution** $t(n)$ (du démarrage du premier processeur à l’arrêt du dernier, dans le pire des cas, en comptant calculs **et** routage), le **nombre de processeurs** $p(n)$ et le **coût**.

> [!def] Coût
> $$
> c(n) = t(n) \times p(n)
> $$
> C’est un majorant du nombre total d’opérations effectuées.

> [!def] Coût optimal
> Un algorithme parallèle est **à coût optimal** si son coût est du même ordre que le temps du **meilleur algorithme séquentiel** : $p \times T_p = O(T_{\text{séq}})$. Sinon, les processeurs font du travail inutile ou attendent.

> [!ex] Exemples du cours
> - Recherche dans un fichier de $n$ éléments avec $N$ processeurs : $t = O(n/N)$, $p = N$, coût $O(n)$ → **coût optimal**.
> - Somme de $n$ nombres sur un arbre de $n-1$ processeurs : $t = O(\log_2 n)$, donc coût $= (n-1) \times \log_2 n = O(n \log n)$. Le séquentiel fait $O(n)$ additions : ce n’est **pas** à coût optimal. Explication : à chaque étape, la moitié des processeurs encore actifs s’arrête (ils ont fini leur part), la plupart des processeurs passent leur temps à attendre.
> - $m$ sommes de $n$ nombres en **pipeline** sur le même arbre : $t = \log_2 n + m - 1$, et coût $= (n - 1)(\log_2 n + m - 1)$. Quand $m$ est grand devant $\log_2 n$, c’est de l’ordre de $n \times m$, autant que le séquentiel (qui fait $m$ sommes de $n$ nombres, soit $O(mn)$) : **coût optimal**. Le pipeline occupe tous les niveaux de l’arbre en même temps, plus personne n’attend.

La **scalabilité** (extensibilité) pose la question : le temps $t(n)$ diminue-t-il quand on augmente le nombre de processeurs ?

> [!exam] À retenir
> - $S = T_1/T_p$, $E = S/p$.
> - Amdahl : $S_{\max} = 1/f$ ; avec $p$ processeurs $S = 1/(f + (1-f)/p)$.
> - Coût $= p \times T_p$ ; coût optimal si du même ordre que le meilleur séquentiel.
> - Sur-linéaire possible grâce aux effets de cache.
