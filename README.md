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

## Livre VI (jouable) : morphismes et quotients

Pas de mécanique nouvelle, mais les anciennes vont plus loin :

- les **grilles** du Livre II dessinent des morphismes (`grid.hom = { G, H }`) :
  une fois l’application complète, le jeu vérifie f(x⋆y) = f(x)⋆f(y) et montre
  le premier couple qui ne convient pas ; les deux tables sont affichées ;
- **choisir une partie** trouve des noyaux et des sous-groupes distingués
  (`sub.normal`, avec le premier conjugué qui sort de la partie) ;
- **compléter une table** sert au quotient (`fill.expect`) : chaque case donne
  la classe du produit ;
- la **réécriture** des mots du Livre I donne ℤ/3ℤ.

| | Proposition | Sorte |
|---|---|---|
| I–II | Recolorier en respectant les règles · Le noyau | problèmes |
| III | Un morphisme injectif | problème |
| IV–V | Le signe · Le noyau du signe | problèmes |
| VI | Un sous-groupe distingué | problème |
| VII | Un retournement n’est pas distingué | impossibilité |
| VIII | Une image commutative : pas de morphisme surjectif des sixièmes de tour sur le triangle | impossibilité |
| IX | Un quotient qui ne marche pas | problème |
| X–XI | La table du quotient (théorème d’isomorphisme) · Le quotient du triangle | problèmes |
| XII | Compter à trois près : ℤ/3ℤ | théorème |

## Livre VII (jouable) : présentations de groupes

Des générateurs (des couleurs), leurs inverses (hachurés) et quelques
relations définissent un groupe : chaque relation devient un axiome du moteur
de réécriture du Livre I. Les surfaces paraissent déjà, par leur groupe.

| | Proposition | Sorte |
|---|---|---|
| I | Le groupe libre | théorème |
| II | Rien ne commute (forme réduite) | impossibilité |
| III–IV | Le tore · Les inverses aussi | théorèmes |
| V | Le tore n’écrase rien (compter les tours) | impossibilité |
| VI | Le plan projectif | théorème |
| VII | La bouteille de Klein | théorème |
| VIII–IX | Le triangle en trois relations · Retourner, tourner, deux fois | théorèmes |
| X | Le groupe de Klein par présentation | théorème |
| XI | Où envoyer les générateurs (automorphismes du triangle) | problème |
| XII | Pas de tore dans le triangle | impossibilité |

## Livres prévus

On reste avec les couleurs jusqu’au bout. L’algèbre linéaire se fait sur des
**corps finis**, où tout se compte et se vérifie exhaustivement : F₃ (blanc = 0,
rouge = 1, rouge hachuré = −1) et F₄ (son addition est le groupe de Klein, sa
multiplication les tiers de tour). Les nombres ne sont pas plaqués : ils naissent
des carrés (un mot d’une seule couleur est un entier naturel, ℤ est le groupe
engendré par 🟥, ℤ/nℤ son quotient).

| Livre | Titre | Contenu |
|---|---|---|
| VIII | Anneaux | distributivité en grille, a·0 = 0, (−a)(−b) = ab |
| IX | Corps | F₃, F₄ ; ℤ/6ℤ n’est pas un corps |
| X | Espaces vectoriels | rangées sur F₃ : combinaisons, bases, dimension, pivot de Gauss |
| XI | Applications linéaires | matrices en grilles : noyau, image, rang, déterminant |
| XII | Formes et distances | produit scalaire sans norme (vecteur isotrope), distance de Hamming, codes correcteurs |
| XIII | Algèbres | les matrices, F₄ vu sur F₂ |

Hors de ce jeu : ce qui demande un ordre ou des longueurs (norme et produit
scalaire euclidiens, projection, angles, produit vectoriel) relève de la
géométrie et est réservé à la suite des *Éléments*.

## Feuille de route : trois jeux qui se rejoignent

Ce jeu n’est qu’une des trois branches d’un même parcours, qui va jusqu’à la
topologie algébrique sans quitter les carrés et les couleurs.

```
Éléments (géométrie)              Algèbre (ce jeu)
 constructions, longueurs           mots, lois, groupes, sous-groupes
 suite : proportions d’Eudoxe       quotients, présentations de groupes
   → les nombres réels              anneaux, corps finis
   → l’espace euclidien             espaces vectoriels et matrices sur F₂, F₃
          \                         /
           \                       /
            Analysis situs (topologie algébrique combinatoire)
             surfaces recollées, caractéristique d’Euler,
             groupe fondamental, homologie sur F₂, lemme de Sperner
```

**Les ponts entre géométrie et algèbre.**

- **Les groupes de symétrie** : le groupe du triangle (Livre IV) est celui des
  symétries du triangle équilatéral, le groupe de Klein celui du rectangle ; deux
  retournements font une rotation. C’est le programme d’Erlangen : une géométrie,
  c’est un espace et un groupe qui le transforme. La géométrie euclidienne étudie
  ce que conservent les isométries.
- **Les nombres réels** viennent de la théorie des proportions d’Eudoxe (Livre V
  d’Euclide), dans la suite des *Éléments* ; l’espace euclidien est alors un
  espace vectoriel (ce jeu) muni d’un produit scalaire (les longueurs).
- **La constructibilité à la règle et au compas** : la duplication du cube et la
  trisection de l’angle sont impossibles, et la preuve passe par l’algèbre des
  corps (Wantzel). C’est le format « impossibilité » des deux jeux.

**Pourquoi la topologie algébrique est à portée.** On la prend dans sa version
combinatoire, celle de Poincaré, qui n’a besoin ni de continuité ni de nombres
réels :

| Topologie | Ce qui existe déjà dans ce jeu |
|---|---|
| chemin sur un graphe, parcouru dans un sens ou l’autre | un mot de carrés, les hachurés pour le sens inverse (Livre I) |
| groupe fondamental d’une surface | des mots et des relations : le moteur de réécriture (Livre VII) |
| tore : a⋆b⋆a⁻¹⋆b⁻¹ = e | l’échange de deux couleurs (Livre I) |
| plan projectif : a⋆a = e | « tout carré est neutre » (Livre I, XIII) |
| homologie | noyaux et images de matrices sur F₂ (Livres VI, X, XI) |
| revêtements | sous-groupes et quotients (Livres V et VI) |

Trois idées pour *Analysis situs* :

1. **La classification des surfaces comme réécriture** : une surface est un
   polygone dont on recolle les bords, décrite par le mot qui en fait le tour
   (🟥🟨🟥⁻¹🟨⁻¹ pour le tore) ; le découpage-recollage se fait par des règles sur
   ces mots.
2. **La caractéristique d’Euler** (sommets − arêtes + faces) se compte et ne
   change pas : elle donne des impossibilités, comme « ce dessin ne se recolle pas
   en sphère ».
3. **Le lemme de Sperner** : un grand triangle triangulé, ses sommets coloriés en
   rouge, jaune et bleu selon une règle de bord, contient forcément un petit
   triangle tricolore. C’est la version combinatoire du théorème du point fixe de
   Brouwer.

Hors de portée : la topologie générale (ouverts, continuité, compacité) et
l’homotopie au sens continu, remplacées par leurs versions simpliciales.

**Ordre de travail.** Finir l’algèbre d’abord : l’homologie a besoin des
quotients (Livre VI) et de l’algèbre linéaire sur F₂ (Livres X et XI), le groupe
fondamental des présentations (Livre VII).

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
| `js/data/levels.js`, `js/data/book2.js` … `book7.js` | **les niveaux** (données), les livres et les notions |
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
