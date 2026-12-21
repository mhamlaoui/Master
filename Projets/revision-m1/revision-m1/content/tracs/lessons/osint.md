## Le principe

L’**OSINT** (*Open Source Intelligence*, renseignement de sources ouvertes) consiste à retrouver de l’information **publique** à partir d’un indice : une photo, un pseudonyme, un numéro, une adresse mail. C’est une catégorie naturelle de TRACS, puisque le scénario te met dans la peau d’un agent de renseignement.

> [!warn] La limite, qui est aussi la règle du jeu
> L’OSINT se fait **uniquement** sur des sources publiques et légalement accessibles. Contourner une protection (mot de passe, compte privé), se faire passer pour la personne, ou la contacter, n’est plus de l’OSINT : c’est une intrusion, hors-jeu dans l’épreuve et illégal dans la vie. Reste sur ce qui est déjà publié.

## Méthode générale

1. **Lister** tous les indices, même anodins : nom, pseudonyme, ville, date, logo, numéro, modèle d’appareil.
2. **Chercher** chaque indice séparément, puis **croiser** les résultats.
3. **Vérifier** chaque piste avant de la tenir pour acquise : une homonymie n’est pas une preuve.
4. **Noter la source** de chaque information au fur et à mesure (tu devras peut-être la justifier, et c’est un réflexe professionnel).

## Analyser une image

| Piste | Outil / méthode |
|---|---|
| métadonnées | `exiftool image.jpg` : appareil, date, parfois **coordonnées GPS** |
| recherche inversée | Google Images, **Yandex** (souvent meilleur sur visages et lieux), TinEye : où l’image est-elle déjà parue ? |
| géolocalisation visuelle | sens de circulation, végétation, panneaux, architecture, plaques, langue des enseignes → pays, région, parfois rue |
| ombres | longueur et direction d’une ombre → heure et orientation approximatives |

## Rechercher une personne ou un pseudonyme

- Beaucoup de gens **réutilisent le même pseudo** partout : teste-le sur plusieurs réseaux.
- **Sherlock** (ligne de commande) vérifie automatiquement un pseudo sur des centaines de sites.
- Un **nom de domaine** s’interroge avec `whois` (propriétaire, date de création, parfois une adresse de contact).
- Un **numéro de téléphone** donne un pays et un opérateur par son préfixe.

```bash
git clone https://github.com/sherlock-project/sherlock
cd sherlock && pip install -r requirements.txt
python3 sherlock pseudonyme_recherche

whois exemple.fr
```

## Opérateurs de recherche avancée

| Opérateur | Effet |
|---|---|
| `"phrase exacte"` | cherche la phrase mot pour mot |
| `site:exemple.fr` | limite à un site |
| `filetype:pdf` | limite à un type de fichier |
| `-motexclu` | exclut un mot |
| `intitle:mot` | le mot doit être dans le titre de la page |

> [!tip] Les archives du web
> **archive.org** (la *Wayback Machine*) garde d’anciennes versions de pages supprimées ou modifiées. Une information effacée aujourd’hui y est souvent encore visible — réflexe de base quand une page a disparu ou a été « nettoyée ».

> [!exam] À retenir
> L’OSINT est une **enquête**, pas un outil magique : on part d’un indice, on l’élargit, on croise, on vérifie, on source. La photo donne un lieu (EXIF, géoloc), le pseudo donne des comptes (Sherlock), le domaine donne une identité (whois) ; chaque fragment en débloque un autre. Garde toujours quelqu’un de l’équipe sur une « vue d’ensemble » : un nom trouvé dans une épreuve sert parfois de clé dans une autre.
