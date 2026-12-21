## Ce qu’est TRACS

TRACS veut dire **Tournoi de Renseignement et d’Analyse de CentraleSupélec**. C’est une compétition annuelle organisée par la **DGSE** (Direction générale de la sécurité extérieure, le service de renseignement extérieur français) avec **ViaRézo**, l’association informatique de CentraleSupélec. Elle a lieu sur le campus de Paris-Saclay (Gif-sur-Yvette), en général début décembre.

Ce n’est pas un CTF de cybersécurité « pur ». C’est un **CTF scénarisé et pluridisciplinaire** : tu joues le rôle d’un agent, et chaque épreuve résolue fait avancer une histoire (par exemple, en 2023, exfiltrer une personne détenue par une organisation malveillante). Une épreuve peut donc relever de la cryptographie, mais aussi de la chimie, du traitement du signal ou de la recherche en sources ouvertes.

> [!def] CTF (Capture The Flag)
> Compétition faite d’épreuves indépendantes. Chaque épreuve cache un **flag** : une chaîne secrète, par exemple `TRACS{c3ci_est_un_fl4g}`. Tu le trouves, tu le soumets sur la plateforme, et l’épreuve te rapporte des points.

## Le format, d’après les éditions passées

| Élément | Ce qui a été observé |
|---|---|
| Durée | une journée d’environ 12 à 15 h (par exemple 9 h – 23 h en 2023) |
| Épreuves | une quinzaine d’épreuves techniques |
| Équipes | 3 à 5 personnes, dont au moins une de nationalité française |
| Inscription seul | possible, pour compléter une équipe existante |
| Participants | environ 90 équipes, près de 400 étudiants |
| Sélection | les demandes dépassent les places : une épreuve de sélection a été utilisée, et les étudiants en fin de scolarité ont été privilégiés |
| Ambiance | un espace dédié permet de discuter avec des équipes de la DGSE |

> [!warn] Vérifier le règlement de l’année
> Ces chiffres viennent des éditions 2019 à 2025. Avant de t’inscrire, lis le règlement sur `tracs.viarezo.fr` : date, taille d’équipe, barème, indices, pénalités et sélection peuvent changer d’une année à l’autre.

## Les catégories d’épreuves

| Catégorie | En une phrase | Chapitre |
|---|---|---|
| Cryptanalyse | retrouver un message chiffré en exploitant une erreur d’utilisation | Cryptanalyse |
| Cybersécurité | web, rétro-ingénierie de programmes | Web, Rétro-ingénierie |
| Forensique et réseau | extraire ce qui est caché dans des fichiers, des captures, des journaux | Forensique |
| OSINT | retrouver une information publique à partir d’un indice | OSINT |
| Data science | faire parler un jeu de données | Data science |
| Analyse du signal | audio, spectrogrammes, radio | Signal |
| Chimie | identifier une substance à partir d’indices | Chimie |
| Algorithmique, ingénierie sociale | programmer une recherche, déduire à partir d’un profil | Algorithmique, Ingénierie sociale |

> [!exam] À retenir
> TRACS récompense la **polyvalence** et le **travail d’équipe**. Personne ne sait tout faire : l’équipe gagnante combine des spécialités complémentaires et une **méthode commune** pour ne jamais rester bloquée seule.

## Comment on marque des points

1. Chaque épreuve rapporte des points, souvent plus pour les épreuves difficiles.
2. Le flag a un **format exact** donné dans l’énoncé (préfixe, accolades, majuscules). Une bonne réponse mal formatée est refusée.
3. Certaines éditions ont appliqué des **pénalités** : en 2019, une équipe première aux points a été classée deuxième à cause d’elles.
4. Le scénario peut **débloquer les épreuves par étapes** : une information trouvée dans une épreuve sert parfois à en ouvrir une autre.

Questions à vérifier dans le règlement le jour J :

- Les mauvaises soumissions sont-elles pénalisées ?
- Les indices coûtent-ils des points ?
- Les points dépendent-ils de la vitesse ou de l’ordre de résolution ?
- Qu’est-ce qui est autorisé : recherche en ligne, outils externes, IA, échanges avec d’autres équipes ?

## Ce qui est interdit

En 2019, le règlement interdisait les **attaques par force brute** contre l’infrastructure et prévoyait la **disqualification** pour toute action nuisant aux autres équipes. Le principe général de tout CTF :

- tu n’attaques **que** ce que l’épreuve te donne (fichiers, adresse indiquée dans l’énoncé) ;
- tu ne touches **jamais** à la plateforme de jeu elle-même, ni au réseau de l’événement, ni aux machines des autres ;
- une force brute qui inonde un serveur de requêtes est à proscrire, sauf si l’énoncé la demande explicitement. Une force brute **locale** (sur ton ordinateur, sur un fichier) ne gêne personne.

> [!warn] Le cadre légal ne disparaît pas
> Ce que tu apprends ici (injection SQL, recherche de personnes, cassage de mots de passe) est légal **uniquement** sur les cibles fournies par l’épreuve ou sur des plateformes d’entraînement. Sur un système réel sans autorisation écrite, c’est une infraction pénale (articles 323-1 et suivants du Code pénal).

## La démarche générale devant une épreuve

```mermaid
%% Le cycle de résolution d’une épreuve : on boucle tant qu’on n’a pas le flag, et on prévient l’équipe au bout de 20 minutes sans piste
flowchart LR
  A[Lire tout l’énoncé] --> B[Inventorier ce qu’on a]
  B --> C[Réflexes de départ]
  C --> D[Hypothèse simple]
  D --> E[Petit test]
  E -->|flag| F[Soumettre au bon format]
  E -->|échec| G[Noter l’essai]
  G --> D
  G -->|20 min sans piste| H[Prévenir l’équipe]
```

1. **Lire tout l’énoncé**, jusqu’à la dernière ligne : le format du flag et un indice décisif s’y trouvent souvent.
2. **Inventorier** ce qu’on a : fichiers, adresse, texte, image, et ce qu’on cherche.
3. Appliquer les **réflexes de départ** (chapitre Bases) : ils résolvent beaucoup d’épreuves faciles.
4. Formuler l’**hypothèse la plus simple** (« c’est du base64 », « la clé XOR fait un octet ») et la tester avec un petit bout de code.
5. **Noter** chaque essai, réussi ou raté, dans le document commun.
6. Au bout de **15 à 20 minutes sans aucune piste**, en parler à l’équipe.

> [!tip] La question qui débloque
> Quand une épreuve ne ressemble à rien de connu : « qu’est-ce que les organisateurs veulent que je remarque ? ». Un détail répété, une incohérence, une valeur bizarre sont presque toujours volontaires.

## Les archives : le meilleur entraînement

Les épreuves des années passées et les **write-ups** (comptes rendus de résolution écrits par les participants) t’apprennent plus que n’importe quel cours. Ils sont sur le site de TRACS, sur GitHub, sur les blogs des clubs de cybersécurité des écoles. Lire comment quelqu’un a résolu une épreuve te donne un **motif** que tu reconnaîtras ensuite tout seul.
