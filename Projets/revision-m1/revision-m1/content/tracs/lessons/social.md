## L’ingénierie sociale en CTF

L’**ingénierie sociale** consiste à obtenir une information en exploitant le comportement humain plutôt qu’une faille technique. Dans TRACS, elle prend presque toujours la forme d’une **analyse** : on te donne un profil, des échanges, une biographie, et tu dois en **déduire** une information (un mot de passe probable, la réponse à une question de sécurité, une faille de comportement).

> [!warn] Analyse, pas action
> Dans l’épreuve, tu **analyses** un profil fourni ; tu ne contactes personne, tu ne te fais passer pour personne. Le phishing et la manipulation réels sont illégaux. Ce qu’on apprend ici sert aussi, à l’envers, à **reconnaître** une attaque pour s’en protéger — c’est le but défensif.

## Déduire un mot de passe probable

Les mots de passe humains contiennent très souvent :

- une **date importante** (naissance, mariage, année de diplôme) ;
- le **nom d’un proche**, d’un animal, d’une équipe ;
- une **référence personnelle** mentionnée ailleurs dans le profil (film préféré, ville).

À partir des informations connues sur une cible, un outil comme **cupp** génère une **liste de mots de passe probables** (nom + année, surnom + date…), pour un test par dictionnaire **ciblé** sur un haché ou une archive fournis par l’épreuve. C’est le lien avec le chapitre Cryptanalyse : le dictionnaire générique (`rockyou.txt`) échoue, mais un dictionnaire construit sur la personne réussit.

## Reconnaître un hameçonnage

Un message de **phishing** imite un expéditeur légitime. Les signes à repérer quand une épreuve te demande d’analyser un message :

- un **nom de domaine proche mais faux** (`paypa1.com`, `dgse-recrutement.net`) ;
- un logo copié, un ton pressant (« votre compte sera suspendu »), une pièce jointe inattendue ;
- un lien dont le texte affiché diffère de la vraie destination (survoler pour voir l’URL réelle) ;
- une incohérence entre l’expéditeur annoncé et l’adresse technique réelle (en-têtes du mail).

## Épreuves de logique et d’énigmes

Certaines épreuves ne relèvent d’aucune catégorie technique : énigme logique, chiffre à mains, puzzle visuel. La méthode est la même que pour toute énigme : **lister ce qu’on sait, lister ce qu’on cherche, essayer une hypothèse simple, vérifier, recommencer.** Une devinette rapporte autant de points qu’une épreuve technique ; ne la néglige pas.

## Épreuves physiques et interaction avec les organisateurs

Le scénario inclut parfois des indices à obtenir **sur place** : poser une question à un stand, décoder un message affiché physiquement, échanger avec les équipes de la DGSE présentes. Garde un membre de l’équipe disponible pour explorer la salle et parler aux organisateurs : certaines années, c’est une catégorie d’épreuve à part entière.

> [!exam] À retenir
> Quand une épreuve ne rentre dans aucune case, repose-toi la question fondamentale : **« qu’est-ce que les organisateurs veulent que je remarque ? »** Un détail répété, une incohérence, un objet qui dépasse du décor sont le point de départ. En ingénierie sociale, l’information est dans le **profil** : relis-le en cherchant ce qu’une personne réutiliserait comme secret.
