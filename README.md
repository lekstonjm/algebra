# Algèbre — à la manière d’Oliver Byrne

Jeu éducatif (PWA) où l’on **déduit des formes à partir de quelques axiomes**,
avec des carrés de couleur au lieu de lettres. Il fait suite, dans l’esprit, à
[*Les Éléments d’Euclide*](https://github.com/lekstonjm/elements) : même papier,
mêmes couleurs de Byrne, même alternance de problèmes et de démonstrations.

En ligne : **https://lekstonjm.github.io/algebra/** (déployé par GitHub Actions
à chaque push sur `main`). Le jeu s’installe comme une application et se joue
hors ligne.

## Le principe

- Un **mot** est une rangée de carrés. Un **axiome** est une égalité entre deux
  morceaux, qu’on peut lire dans les deux sens.
- On choisit un morceau sur la planche (toucher, glisser, ou toucher l’espace
  entre deux carrés pour insérer), puis on touche l’axiome à appliquer. La
  **déduction** s’écrit au fur et à mesure.
- Les **jokers** (carrés en pointillés marqués ●, ▲, ✚) valent n’importe quel
  élément : ils servent à énoncer des lois générales.
- Quand un axiome lu dans un sens fait apparaître un joker qui ne vient pas du
  morceau choisi (lire « ◻ = ●● » de gauche à droite, par exemple), c’est le
  joueur qui dit ce qu’il vaut : un carré, ou un mot qu’il compose.
- Une **loi de composition** se dessine par des **cadres** emboîtés ; une fois
  l’associativité démontrée, on écrit sans cadres.
- Un **inverse** est dessiné hachuré ; le **neutre** est un carré blanc.

Trois sortes de niveaux :

| Sorte | Couleur | But |
|---|---|---|
| Problème | bleu | passer d’un mot à un autre avec les axiomes donnés |
| Théorème | rouge | déduire une loi générale (avec jokers) |
| Impossibilité | noir | montrer qu’une forme **ne se déduit pas**, par un invariant |

## Livre I (jouable) : treize propositions

| | Proposition | Sorte |
|---|---|---|
| I | Effacer un mot | problème |
| II | Trier les couleurs | problème |
| III | Le jeu du triangle | problème |
| IV | Ce qu’on ne peut pas déduire (parité) | impossibilité |
| V | Le poids des couleurs (à 3 près) | impossibilité |
| VI | Les parenthèses ne comptent pas | théorème |
| VII | Échanger et regrouper (commutativité) | théorème |
| VIII | Cinq carrés (associativité généralisée) | théorème |
| IX | Le neutre est unique | théorème |
| X | L’inverse d’un produit | théorème |
| XI | Simplifier | théorème |
| XII | Le seul carré qui ne change rien | théorème |
| XIII | Quand tout carré est neutre, le groupe est commutatif | théorème |

Les numéros suivent l’ordre du tableau `LEVELS` ; les identifiants (`I.1`…)
restent fixes pour ne pas perdre la progression enregistrée.

## Livre II (jouable) : ensembles et applications

Trois mécaniques nouvelles :

- **construire un ensemble** (`mode: 'sets'`) : des sacs de carrés, sans ordre
  ni répétition ; on en choisit deux et l’on applique ∪, ∩ ou ∖ ;
- **démontrer une loi des ensembles** (`mode: 'tree'` avec opérations) : les
  cadres portent ∪ ou ∩, et l’on réécrit avec les lois du treillis
  (commutativité, associativité, absorption) ;
- **cocher une relation** (`mode: 'grid'`) : une grille, une ligne par élément
  de départ, une colonne par élément d’arrivée ; on y dessine une application,
  une bijection, une composée, une réciproque.

| | Proposition | Sorte |
|---|---|---|
| I | Réunir | problème |
| II | Ce qu’ils ont en commun | problème |
| III | Ôter (différence symétrique) | problème |
| IV | Ce qu’on ne peut pas construire sans ∖ | impossibilité |
| V | Réunir un ensemble avec lui-même (idempotence) | théorème |
| VI | Ranger une réunion | théorème |
| VII | L’inclusion vue de deux côtés | théorème |
| VIII | Une application | problème |
| IX | Une bijection (cases interdites) | problème |
| X | Les tiroirs (pas d’injection de 4 dans 3) | impossibilité |
| XI | Composer | problème |
| XII | La réciproque | problème |

Chaque livre s’ouvre par sa première proposition ; les suivantes se débloquent
une à une.

## Livre III (jouable) : lois de composition

Une loi se donne par sa **table de Cayley** : la case de la ligne x et de la
colonne y contient x⋆y. Trois mécaniques :

- **calculer** (`mode: 'tree'`, règle `{ table }`) : la table sert d’axiome ;
  un cadre de deux carrés vaut la case de la table, et, à l’envers, un carré
  redevient l’un des cadres qui le donnent ;
- **désigner** (`mode: 'pick'`) : toucher dans la table un élément, une case
  ou trois éléments x, y, z ; sert aux contre-exemples, au neutre, à l’inverse ;
- **compléter** (`mode: 'table'`) : remplir les cases vides pour que la table
  soit commutative, ou soit un carré latin avec un neutre donné.

| | Proposition | Sorte |
|---|---|---|
| I | Lire une table | problème |
| II | Une loi qui sort de l’ensemble | problème |
| III | L’ordre compte (contre-exemple de commutativité) | problème |
| IV | Rendre une loi commutative | problème |
| V | Pierre, feuille, ciseaux (non associative) | problème |
| VI | Un cas d’associativité | théorème |
| VII | Trouver le neutre | problème |
| VIII | Neutre d’un seul côté | théorème |
| IX | Une loi sans neutre | impossibilité |
| X | Une table de groupe (trois éléments) | problème |
| XI | Le carré latin (quatre éléments) | problème |
| XII | L’inverse | problème |
| XIII | Un carré qui ne change rien | impossibilité |

## Livre IV (jouable) : groupes

Une mécanique nouvelle, **les puissances** (`mode: 'orbit'`) : on compose un
élément x avec lui-même en lisant la table (ligne de la puissance précédente,
colonne de x) jusqu’à retrouver le neutre ; on en tire l’ordre de x. Le livre
reprend aussi les tables du Livre III (désigner, compléter) et la réécriture
dans les cadres avec les axiomes de groupe.

| | Proposition | Sorte |
|---|---|---|
| I | Les puissances (quarts de tour) | problème |
| II | L’ordre d’un élément (sixièmes de tour) | problème |
| III | Un générateur | problème |
| IV | Le groupe de Klein | problème |
| V | Un groupe qui n’est pas cyclique | impossibilité |
| VI | Une équation dans la table | problème |
| VII | Résoudre une équation : x = a⁻¹⋆b | théorème |
| VIII | Un élément d’ordre 2 est son propre inverse | théorème |
| IX | Le groupe du triangle n’est pas commutatif | problème |
| X | Tourner le triangle | problème |
| XI | Pas d’élément d’ordre 4 dans le groupe du triangle | impossibilité |
| XII | Un carré latin qui n’est pas un groupe | problème |

## Livre V (jouable) : sous-groupes

Deux mécaniques nouvelles, sur la table du groupe :

- **choisir une partie** (`mode: 'subset'`) : on touche des en-têtes pour
  former une partie ; le jeu signale le premier produit qui en sort. But : un
  sous-groupe d’une taille donnée, le sous-groupe engendré par des éléments,
  ou une classe x⋆H ;
- **ranger en classes** (`mode: 'cosets'`) : les colonnes de H sont éclairées ;
  chaque classe complète se range sous la table, jusqu’à couvrir le groupe.

| | Proposition | Sorte |
|---|---|---|
| I–II | Un groupe dans le groupe · Le demi-tour | problèmes |
| III–IV | Le sous-groupe engendré · Deux retournements | problèmes |
| V | Une classe | problème |
| VI–VII | Ranger en classes · Les classes du triangle | problèmes |
| VIII | À gauche, à droite | problème |
| IX | Deux classes qui se touchent sont égales | théorème |
| X | Le théorème de Lagrange (pas de sous-groupe à 4 éléments dans un groupe à 6) | impossibilité |
| XI | Un groupe sans sous-groupe propre (5 est premier) | impossibilité |
| XII | L’ordre divise | problème |

## Livres prévus

On reste avec les couleurs jusqu’au bout. L’algèbre linéaire se fait sur des
**corps finis**, où tout se compte et se vérifie exhaustivement : F₃ (blanc = 0,
rouge = 1, rouge hachuré = −1) et F₄ (son addition est le groupe de Klein, sa
multiplication les tiers de tour). Les nombres ne sont pas plaqués : ils naissent
des carrés (un mot d’une seule couleur est un entier naturel, ℤ est le groupe
engendré par 🟥, ℤ/nℤ son quotient).

| Livre | Titre | Contenu |
|---|---|---|
| VI | Morphismes et quotients | recolorier en respectant les règles ; noyau, image ; ℕ, ℤ, ℤ/nℤ |
| VII | Anneaux | distributivité en grille, a·0 = 0, (−a)(−b) = ab |
| VIII | Corps | F₃, F₄ ; ℤ/6ℤ n’est pas un corps |
| IX | Espaces vectoriels | rangées sur F₃ : combinaisons, bases, dimension, pivot de Gauss |
| X | Applications linéaires | matrices en grilles : noyau, image, rang, déterminant |
| XI | Formes et distances | produit scalaire sans norme (vecteur isotrope), distance de Hamming, codes correcteurs |
| XII | Algèbres | les matrices, F₄ vu sur F₂ |

Hors de ce jeu : ce qui demande un ordre ou des longueurs (norme et produit
scalaire euclidiens, projection, angles, produit vectoriel) relève de la
géométrie et est réservé à la suite des *Éléments*.

## Jouer en local

```sh
npm start          # ou : python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Organisation du code

| Fichier | Rôle |
|---|---|
| `js/term.js` | mots et arbres, filtrage avec jokers, jokers libres, réécriture, recherche de plus courte déduction |
| `js/glyph.js` | pictogrammes SVG (carrés, inverses hachurés, jokers, cadres) |
| `js/game.js` | écran d’une proposition : planche, axiomes, déduction, démonstrations d’impossibilité |
| `js/play.js` | les mécaniques qui ne sont pas de la réécriture : ensembles, grilles (Livre II), tables (Livre III) |
| `js/cayley.js` | tables de Cayley : neutre, associativité, puissances et ordre, vérification et complétion des tables |
| `js/sets.js`, `js/grid.js` | opérations sur les ensembles, vérification des grilles, solveurs |
| `js/main.js` | sommaire, progression (`localStorage`), service worker |
| `js/data/levels.js`, `js/data/book2.js` … `book5.js` | **les niveaux** (données), les livres et les notions |
| `sw.js`, `manifest.webmanifest`, `icons/` | application installable et hors ligne |

### Ajouter un niveau

Dans `js/data/levels.js` : `mode` (`word` ou `tree`), les `rules`
(`{ id, name, lhs, rhs }`, écrites avec `W('r b~ $x')` ou `T('($x $y) $z')`),
`start`, `goal` et `par`. Une impossibilité donne aussi son `invariant`
(une fonction du mot) et les étapes de sa démonstration. Les tests vérifient que la plus courte déduction
compte exactement `par` coups, et qu’un niveau « impossibilité » est bien hors
d’atteinte, avec un invariant qui ne change jamais.

## Tests

```sh
npm test
```
