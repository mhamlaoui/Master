## Pourquoi étudier Enigma ?

Enigma est la machine de chiffrement électromécanique de l’armée allemande pendant la Seconde Guerre mondiale. Elle pousse à l’extrême l’idée de Vigenère : **une substitution différente pour chaque lettre**, avec un nombre de clefs gigantesque (environ $10^{16}$). Elle a pourtant été cassée, d’abord par les Polonais (Rejewski), puis par les Britanniques (Turing). Son étude montre trois choses utiles : comment **compter** des clefs, comment **modéliser** un mécanisme par des **permutations**, et pourquoi c’est souvent **l’utilisation** d’un système, plus que sa conception, qui le perd.

## La machine

Enigma (Scherbius, entre-deux-guerres) comprend un **clavier**, un **brouilleur** et un **écran** de 26 ampoules. Quand on appuie sur une touche, un courant traverse le brouilleur et allume l’ampoule de la lettre chiffrée.

Le brouilleur se compose de :

1. le **tableau de connexions** (*plugboard*) : des câbles qui échangent des lettres **deux à deux** (par exemple A ↔ M) avant et après les rotors ;
2. **trois rotors** : chacun est un disque dont les 26 contacts d’entrée sont reliés aux 26 contacts de sortie par des fils mélangés (une **substitution câblée**) ; chaque rotor peut prendre 26 positions. Le premier tourne d’un cran **à chaque lettre**, le deuxième quand le premier a fait un tour complet, le troisième quand le deuxième a fait un tour (comme un **compteur kilométrique**) ;
3. le **réflecteur** : il relie les sorties du dernier rotor deux à deux et **renvoie** le courant à travers les trois rotors, par un autre chemin.

```svg Le trajet du courant pour une lettre : aller à travers le tableau et les trois rotors, réflecteur, puis retour
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 210" width="660">
<defs><marker id="ah-en1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-acc"/></marker>
<marker id="ah-en2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" style="fill:var(--dg-ko)"/></marker></defs>
<rect x="20" y="40" width="80" height="120" rx="6" class="box"/><text x="60" y="95" text-anchor="middle">clavier</text><text x="60" y="113" text-anchor="middle">écran</text>
<rect x="130" y="40" width="80" height="120" rx="6" class="warn"/><text x="170" y="95" text-anchor="middle">tableau</text><text x="170" y="113" text-anchor="middle" class="small">connexions</text>
<rect x="240" y="40" width="70" height="120" rx="6" class="box2"/><text x="275" y="105" text-anchor="middle">rotor 1</text>
<rect x="330" y="40" width="70" height="120" rx="6" class="box2"/><text x="365" y="105" text-anchor="middle">rotor 2</text>
<rect x="420" y="40" width="70" height="120" rx="6" class="box2"/><text x="455" y="105" text-anchor="middle">rotor 3</text>
<rect x="520" y="40" width="70" height="120" rx="6" class="acc"/><text x="555" y="105" text-anchor="middle" class="small">réflecteur</text>
<path d="M100,65 L515,65" class="ln-acc" marker-end="url(#ah-en1)"/>
<path d="M590,65 C620,65 620,135 590,135" class="ln-acc"/>
<path d="M515,135 L106,135" class="ln-ko" marker-end="url(#ah-en2)"/>
<text x="300" y="30" text-anchor="middle" class="small t-acc">aller : touche A</text>
<text x="300" y="176" text-anchor="middle" class="small t-ko">retour : ampoule G</text>
<text x="275" y="198" text-anchor="middle" class="small">tourne à chaque lettre</text>
<text x="455" y="198" text-anchor="middle" class="small">tourne le moins souvent</text>
</svg>
```

## Compter les clefs

### Les rotors

- **Ordre des rotors** : on place 3 rotors différents dans 3 emplacements : $3! = 3 \times 2 \times 1 = 6$ ordres.
- **Positions de départ** : chaque rotor a 26 positions, indépendamment : $26^3 = 17\,576$.

Total : $6 \times 17\,576 = 105\,456$ réglages des rotors. C’est assez pour que la substitution ne se répète qu’après $26^3$ lettres (Kasiski ne s’applique pas : les messages sont bien plus courts), mais pas assez contre la **recherche exhaustive** : à un réglage essayé par minute, il faut environ 73 jours à une personne, moins d’une journée à cent personnes.

### Le tableau de connexions

C’est lui qui rend la recherche exhaustive impossible. On branche **6 câbles**, chacun échangeant **une paire** de lettres. Combien de façons ?

> [!thm] Nombre de façons de former $p$ paires parmi $n$ lettres
> $$
> \frac{n!}{(n - 2p)!\; 2^p\; p!}
> $$
> Pour $n = 26$ et $p = 6$ : $\dfrac{26!}{14!\; 2^6\; 6!} = 100\,391\,791\,500$.

**D’où vient la formule** (on compte comme si tout était ordonné, puis on corrige les comptes multiples) :

1. on aligne les $2p$ lettres utilisées dans l’ordre (paire 1 : 1re et 2e lettre ; paire 2 : 3e et 4e, etc.) : $n \times (n-1) \times \dots \times (n - 2p + 1) = \dfrac{n!}{(n-2p)!}$ façons ;
2. dans chaque paire, l’ordre ne compte pas ({A, M} = {M, A}) : on divise par 2 pour chacune des $p$ paires, soit par $2^p$ ;
3. l’ordre des paires entre elles ne compte pas non plus : on divise par $p!$.

> [!ex] Petit tableau : 2 paires parmi 5 lettres
> Formule : $\dfrac{5!}{1!\; 2^2\; 2!} = \dfrac{120}{8} = 15$. Autre façon : on choisit la 1re paire parmi 5 lettres, $\binom{5}{2} = 10$ façons ; la 2e parmi les 3 restantes, $\binom{3}{2} = 3$ ; on divise par $2! = 2$ car {AB, CD} = {CD, AB} : $10 \times 3 / 2 = 15$. Par exemple pour A, B, C, D, E : (AB)(CD), (AB)(CE), (AB)(DE), (AC)(BD)…
>
> **Piège classique** : oublier de diviser par $2!$ (on trouverait 30, chaque configuration comptée deux fois).

**Nombre total de clefs** :

$$
105\,456 \times 100\,391\,791\,500 \approx 1{,}06 \times 10^{16}
$$

## Le rôle du réflecteur

Pour une position donnée des rotors, si la touche A allume l’ampoule G, alors la touche G allume l’ampoule A : le courant parcourt **le même circuit à l’envers**. Deux conséquences :

- **chiffrer = déchiffrer** : le destinataire règle sa machine avec la même clef et tape le chiffré ; le clair s’affiche. Très pratique sur le terrain.
- une lettre n’est **jamais chiffrée en elle-même** (le courant ne peut pas revenir sur le fil par lequel il est parti). C’est une **faiblesse** : si on suppose qu’un mot probable (« WETTER », la météo) figure dans le message, on élimine toutes les positions où une lettre du mot coïnciderait avec la même lettre du chiffré.

## La cryptanalyse polonaise (Rejewski, 1932)

**La faille d’utilisation** : la clef du jour (connexions, ordre et positions des rotors) servait à chiffrer une **clef de message** de 3 lettres (les positions des rotors pour ce message), **tapée deux fois** de suite pour éviter les erreurs : `ULJULJ` → `PEFNWZ`.

- Les lettres 1 et 4 du chiffré (P et N) chiffrent **la même lettre** (U), à trois crans d’écart. Avec toutes les clefs de message du jour, on obtient une association lettre 1 → lettre 4 qui est une **permutation** de l’alphabet ; on la décompose en **cycles**.
- **L’idée géniale** : les **longueurs** de ces cycles ne dépendent que du réglage des **rotors**, pas du tableau de connexions (le tableau ne fait que « renommer » les lettres, ce qui ne change pas la forme des cycles).
- Le Biuro Szyfrów a catalogué les longueurs de cycles des 105 456 réglages (un an de travail) ; il suffisait ensuite de comparer. Rejewski a mécanisé la recherche avec la **bombe** (6 machines en parallèle, une par ordre de rotors), idée reprise et améliorée par **Turing** à Bletchley Park.

> [!tip] La leçon
> Le tableau de connexions apportait $10^{11}$ clefs, mais l’attaque l’a **contourné**. Séparer le problème en deux morceaux indépendants (rotors d’un côté, tableau de l’autre) fait passer de $10^{16}$ à $10^5$ essais.

## Modéliser un rotor par une permutation

### Permutations et cycles

Une **permutation** de $\{1, \dots, n\}$ est une façon de « mélanger » ces nombres : chacun a une seule image, et chacun est l’image d’un seul autre. Un rotor à 4 contacts qui relie 1 → 3, 2 → 4, 3 → 2, 4 → 1 est une permutation :

```svg Un rotor simplifié à 4 contacts et sa notation en cycle
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 190" width="520">
<defs><marker id="ah-en3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" class="fill-line"/></marker></defs>
<rect x="60" y="20" width="160" height="150" rx="8" class="box2"/>
<text x="40" y="45" class="small">1</text><text x="40" y="80" class="small">2</text><text x="40" y="115" class="small">3</text><text x="40" y="150" class="small">4</text>
<text x="232" y="45" class="small">1</text><text x="232" y="80" class="small">2</text><text x="232" y="115" class="small">3</text><text x="232" y="150" class="small">4</text>
<path d="M60,40 L218,110" class="ln" marker-end="url(#ah-en3)"/><path d="M60,75 L218,145" class="ln" marker-end="url(#ah-en3)"/><path d="M60,110 L218,77" class="ln" marker-end="url(#ah-en3)"/><path d="M60,145 L218,42" class="ln" marker-end="url(#ah-en3)"/>
<text x="140" y="185" text-anchor="middle" class="small">entrée (gauche) → sortie (droite)</text>
<text x="290" y="70">1 → 3 → 2 → 4 → 1</text>
<text x="290" y="100" class="small">un seul cycle de longueur 4 :</text>
<text x="290" y="128" class="mono t-acc" style="font-size:16px">(1 3 2 4)</text>
</svg>
```

En **notation de cycle**, on écrit $(1\ 3\ 2\ 4)$ : chaque élément va sur celui écrit à sa droite, et le dernier revient sur le premier. Un élément qui ne bouge pas (point fixe) forme un cycle de longueur 1, qu’on peut omettre.

### Composer des permutations

Faire passer le courant dans un rotor $\sigma$, puis dans un rotor $\tau$, revient à appliquer la **composée** $\tau \circ \sigma$, notée $\tau\sigma$. Comme pour les fonctions, le produit se lit **de droite à gauche** : on applique d’abord la permutation de droite.

> [!ex] $(1\ 2\ 3\ 4)(1\ 3\ 2\ 4)$
> On applique d’abord $(1\ 3\ 2\ 4)$, puis $(1\ 2\ 3\ 4)$ :
> - 1 → 3 → 4 ;
> - 4 → 1 → 2 ;
> - 2 → 4 → 1 ;
> - 3 → 2 → 3 (fixe).
>
> Résultat : $(1\ 4\ 2)$, et 3 est fixe. De même $(1\ 2\ 3\ 4)(1\ 2\ 3\ 4) = (1\ 3)(2\ 4)$ et $(1\ 2\ 3\ 4)(1\ 4\ 3\ 2) = \mathrm{id}$ (ce sont deux permutations inverses l’une de l’autre).

### La rotation d’un rotor

Notons $\rho = (1\ 2\ 3\ 4)$ le décalage d’un cran ($x \mapsto x + 1$). Quand le rotor $\sigma$ a tourné de $k$ crans, une lettre qui entre en position $x$ rencontre le fil qui était en position $x - k$ ; elle ressort décalée de $+k$. Donc :

$$
\sigma_k = \rho^k \circ \sigma \circ \rho^{-k}, \qquad \text{c’est-à-dire} \qquad \sigma_k(x) = \sigma(x - k) + k
$$

On dit que $\sigma_k$ est un **conjugué** de $\sigma$ : il a la **même structure de cycles** (mêmes longueurs), avec des éléments renommés. Pour un cran :

$$
(1\ 2\ 3\ 4)\,(1\ 3\ 2\ 4)\,(1\ 4\ 3\ 2) = (1\ 2\ 4\ 3)
$$

Après 4 rotations (un tour complet), on retrouve la permutation de départ.

> [!tip] Des rotors mal câblés tuent la machine
> Si chaque rotor est câblé $1 \to 2, 2 \to 3, \dots, 26 \to 1$ (un simple décalage, $\sigma = \rho$), sa permutation **commute** avec les rotations : $\rho^k \rho \rho^{-k} = \rho$. Tourner ne change rien ! La machine se réduit à une **substitution fixe**, cassable par analyse fréquentielle. Toute la force d’Enigma vient du câblage **irrégulier** des rotors.

> [!exam] À retenir
> - Rotors : $3! \times 26^3 = 105\,456$ réglages ; tableau (6 paires) : $\dfrac{26!}{14!\,2^6\,6!} \approx 10^{11}$ ; total $\approx 10^{16}$.
> - $p$ paires parmi $n$ : $\dfrac{n!}{(n-2p)!\,2^p\,p!}$ ; 2 paires parmi 5 : **15** (pas 30).
> - Réflecteur : chiffrer = déchiffrer, jamais une lettre en elle-même (faiblesse).
> - Rejewski : clef de message doublée → cycles dont les longueurs ne dépendent que des rotors.
> - Cycles : produit lu de droite à gauche ; rotation = conjugaison $\rho^k \sigma \rho^{-k}$ (même type de cycles).
