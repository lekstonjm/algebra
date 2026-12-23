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

Livres prévus : ensembles et applications, lois de composition (tables de
Cayley), groupes, sous-groupes et Lagrange, morphismes et quotients, anneaux,
corps, lois externes, algèbres.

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
| `js/main.js` | sommaire, progression (`localStorage`), service worker |
| `js/data/levels.js` | **les niveaux** (données) et les notions |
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
