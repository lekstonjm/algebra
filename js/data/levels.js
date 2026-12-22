// Livre I : mots, lois et parenthèses.
//
// Un niveau :
//   kind   'problem' (déduire un mot), 'theorem' (déduire une loi générale,
//          avec des jokers) ou 'impossible' (montrer qu'on ne peut pas) ;
//   mode   'word' (mots, sans parenthèses) ou 'tree' (cadres emboîtés) ;
//   rules  les axiomes { id, name, lhs, rhs } ; chacun se lit dans les deux sens ;
//   start, goal, par (longueur de la plus courte déduction) ;
//   opts   { atomic: true } si un joker ne vaut qu'un seul carré ;
//   proof  (impossibilités) les étapes de la démonstration.
import { W, T } from '../term.js';
import { wordSVG, treeSVG, emptySVG } from '../glyph.js';

const w = (s) => wordSVG(W(s));
const t = (s) => treeSVG(T(s));
const nil = emptySVG();

export const LEVELS = [
  // ------------------------------------------------------------------ I
  {
    id: 'I.1', n: 1, kind: 'problem', mode: 'word',
    title: 'Effacer un mot',
    enunc: `Un <b>mot</b> est une rangée de carrés. Les <b>axiomes</b> disent quels morceaux on peut remplacer par quels autres, dans un sens comme dans l’autre. Avec les trois axiomes ci-dessous, effacer le mot ${w('r b r b')} : le réduire au mot vide ${nil}.`,
    rules: [
      { id: 'A', name: 'Axiome A', lhs: W('r r'), rhs: [] },
      { id: 'B', name: 'Axiome B', lhs: W('b b b'), rhs: [] },
      { id: 'C', name: 'Axiome C', lhs: W('r b'), rhs: W('b b r') },
    ],
    start: W('r b r b'), goal: [], par: 3,
    hints: [
      `Choisis le morceau ${w('r b')} du début (touche le premier carré, puis le second), puis touche l’axiome C.`,
      `Deux ${w('r')} côte à côte s’effacent : c’est l’axiome A.`,
      `Il reste trois ${w('b')} : l’axiome B les efface.`,
    ],
    after: 'Une suite de remplacements permis s’appelle une <b>déduction</b>. Le mot vide se déduit du mot de départ : on écrit qu’ils sont égaux.',
  },
  // ----------------------------------------------------------------- II
  {
    id: 'I.2', n: 2, kind: 'impossible', mode: 'word',
    title: 'Ce qu’on ne peut pas déduire',
    enunc: `Avec ces trois axiomes, passer du mot ${w('r b')} au mot ${w('b')}… si l’on peut. Essaie un moment ; si tu soupçonnes que c’est impossible, démontre-le.`,
    rules: [
      { id: 'A', name: 'Axiome A', lhs: W('r b'), rhs: W('b r') },
      { id: 'B', name: 'Axiome B', lhs: W('r r'), rhs: [] },
      { id: 'C', name: 'Axiome C', lhs: W('b'), rhs: W('b b') },
    ],
    start: W('r b'), goal: W('b'), par: null,
    hints: [
      `Compte les ${w('r')} à chaque coup. Que deviennent-ils ?`,
      `Pour insérer un morceau là où il n’y a rien (axiome B lu de droite à gauche), touche l’espace entre deux carrés.`,
      'Quand une grandeur ne change jamais, quel que soit l’axiome employé, on l’appelle un invariant.',
    ],
    proof: [
      {
        say: 'Pour montrer qu’on ne peut pas, cherchons une grandeur qu’aucun axiome ne change : un <b>invariant</b>. Laquelle ?',
        choices: [
          { html: 'la longueur du mot', why: `Non : l’axiome C (${w('b')} = ${w('b b')}) allonge le mot.` },
          { html: `le nombre de ${w('b')}`, why: 'Non : l’axiome C l’augmente de 1.' },
          { html: `la parité du nombre de ${w('r')}`, ok: true },
        ],
        done: `Suivons la parité du nombre de ${w('r')}.`,
      },
      {
        say: `Axiome A : ${w('r b')} = ${w('b r')}. Le nombre de ${w('r')}…`,
        choices: [
          { html: 'ne change pas', ok: true },
          { html: 'change de 1', why: `Il y a un ${w('r')} de chaque côté.` },
          { html: 'change de 2', why: `Il y a un ${w('r')} de chaque côté.` },
        ],
        done: `A ne change pas le nombre de ${w('r')}.`,
      },
      {
        say: `Axiome B : ${w('r r')} = ${nil}. Le nombre de ${w('r')}…`,
        choices: [
          { html: 'ne change pas', why: `Deux ${w('r')} apparaissent ou disparaissent.` },
          { html: 'change de 1', why: `Ils vont par deux.` },
          { html: 'change de 2, donc garde sa parité', ok: true },
        ],
        done: `B change le nombre de ${w('r')} de 2 : sa parité ne bouge pas.`,
      },
      {
        say: `Axiome C : ${w('b')} = ${w('b b')}. Le nombre de ${w('r')}…`,
        choices: [
          { html: 'ne change pas', ok: true },
          { html: 'change de 1', why: `Il n’y a aucun ${w('r')} dans cet axiome.` },
        ],
        done: `C ne touche pas aux ${w('r')}.`,
      },
      {
        say: `Donc la parité du nombre de ${w('r')} ne change jamais. Le mot de départ ${w('r b')} en contient…`,
        choices: [
          { html: 'un nombre impair (un)', ok: true },
          { html: 'un nombre pair', why: `Compte-les : il y a un seul ${w('r')}.` },
        ],
        done: `${w('r b')} contient un nombre impair de ${w('r')}…`,
      },
      {
        say: `… et le mot visé ${w('b')} en contient…`,
        choices: [
          { html: 'un nombre pair (zéro)', ok: true },
          { html: 'un nombre impair', why: 'Zéro est pair.' },
        ],
        done: `… mais ${w('b')} en contient un nombre pair.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: `aucune déduction ne mène de ${w('r b')} à ${w('b')}`, ok: true },
          { html: 'on peut y arriver, mais il faut un mot très long', why: 'Chaque coup garde la parité, si long que soit le chemin.' },
        ],
        done: `Aucune déduction ne mène de ${w('r b')} à ${w('b')}.`,
      },
    ],
    after: 'Un invariant suffit à montrer qu’une égalité <b>ne se déduit pas</b> des axiomes. On le retrouvera sous le nom de <b>morphisme</b>.',
  },
  // ---------------------------------------------------------------- III
  {
    id: 'I.3', n: 3, kind: 'theorem', mode: 'tree',
    title: 'Les parenthèses ne comptent pas',
    enunc: `Une <b>loi de composition</b> assemble deux éléments en un seul : on dessine les deux dans un <b>cadre</b>. Elle est <b>associative</b> si, quels que soient les éléments posés sur les jokers, ${t('($x $y) $z')} = ${t('$x ($y $z)')}. Montrer qu’alors ${t('((r y) b) k')} = ${t('r (y (b k))')}.`,
    rules: [
      { id: 'As', name: 'Associativité', lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') },
    ],
    start: T('((r y) b) k'), goal: T('r (y (b k))'), par: 2,
    hints: [
      'Touche un cadre pour le choisir (le plus grand est tout le terme), puis touche l’axiome.',
      `Le grand cadre a la forme ${t('($x $y) $z')}, où le premier joker vaut le cadre ${t('r y')}.`,
      'Deux coups suffisent, en ne choisissant que le grand cadre.',
    ],
    unlock: { name: 'Associativité généralisée', text: 'Désormais on écrit sans cadres : une simple rangée suffit, car toutes les façons de placer les cadres donnent le même élément.' },
    after: 'Un jeu de cadres dans un autre se ramène toujours à n’importe quel autre : c’est l’<b>associativité généralisée</b>. Voilà pourquoi les mots du Livre I s’écrivaient sans parenthèses.',
  },
  // ----------------------------------------------------------------- IV
  {
    id: 'I.4', n: 4, kind: 'theorem', mode: 'word',
    title: 'Le neutre est unique',
    enunc: `Un élément est <b>neutre</b> s’il ne change rien à ce qu’on compose avec lui, à gauche comme à droite. Supposons qu’une loi ait deux neutres, ${w('e')} et ${w('f')}. Montrer que ${w('e')} = ${w('f')}. Les jokers valent n’importe quel mot, et l’on écrit sans cadres (Prop. III).`,
    rules: [
      { id: 'N1', name: 'Neutre à gauche', lhs: W('e $x'), rhs: W('$x') },
      { id: 'N2', name: 'Neutre à droite', lhs: W('$x e'), rhs: W('$x') },
      { id: 'M1', name: 'Neutre à gauche', lhs: W('f $x'), rhs: W('$x') },
      { id: 'M2', name: 'Neutre à droite', lhs: W('$x f'), rhs: W('$x') },
    ],
    start: W('e'), goal: W('f'), par: 2,
    hints: [
      `Lis un axiome de droite à gauche : ${w('e')} peut devenir ${w('e f')}, car ${w('f')} est neutre.`,
      `Dans ${w('e f')}, c’est maintenant ${w('e')} qui ne change rien à ${w('f')}.`,
    ],
    after: 'Une loi a donc au plus un élément neutre : on peut dire <b>le</b> neutre.',
  },
  // ------------------------------------------------------------------ V
  {
    id: 'I.5', n: 5, kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'L’inverse d’un produit',
    enunc: `Dans un <b>groupe</b>, chaque élément a un <b>inverse</b>, dessiné hachuré : ${w('r r~')} = ${w('e')}. Montrer que ${w('r b')} composé avec ${w('b~ r~')} donne le neutre, autrement dit que ${w('r b b~ r~')} = ${w('e')}. Ici, chaque joker vaut un seul carré.`,
    rules: [
      { id: 'I1', name: 'Inverse à droite', lhs: W('$x $x~'), rhs: W('e') },
      { id: 'I2', name: 'Inverse à gauche', lhs: W('$x~ $x'), rhs: W('e') },
      { id: 'N1', name: 'Neutre à gauche', lhs: W('e $x'), rhs: W('$x') },
      { id: 'N2', name: 'Neutre à droite', lhs: W('$x e'), rhs: W('$x') },
    ],
    start: W('r b b~ r~'), goal: W('e'), par: 3,
    hints: [
      `Au milieu, ${w('b b~')} se simplifie.`,
      `Le neutre ${w('e')} disparaît à côté d’un autre carré.`,
    ],
    after: `L’inverse de ${w('r b')} est donc ${w('b~ r~')} : on retourne la rangée et l’on inverse chaque carré. Comme pour s’habiller : on enlève ses chaussures avant ses chaussettes.`,
  },
];

export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Les livres à venir, pour le sommaire. */
export const BOOKS = [
  { n: 'II', title: 'Ensembles et applications', txt: 'Sacs de carrés, union, intersection, produit cartésien, injections et surjections.' },
  { n: 'III', title: 'Lois de composition', txt: 'Tables de Cayley en couleurs : loi interne, commutativité, associativité.' },
  { n: 'IV', title: 'Groupes', txt: 'Tables de groupe à compléter, simplification, ordre d’un élément.' },
  { n: 'V', title: 'Sous-groupes', txt: 'Classes et théorème de Lagrange.' },
  { n: 'VI', title: 'Morphismes et quotients', txt: 'Recolorier en respectant les règles ; noyau, image, ℤ/nℤ.' },
  { n: 'VII', title: 'Anneaux', txt: 'Deux lois, la distributivité en grille, a·0 = 0 et (−a)(−b) = ab.' },
  { n: 'VIII', title: 'Corps', txt: 'Quand tout élément non nul est inversible.' },
  { n: 'IX', title: 'Lois externes', txt: 'Des scalaires qui agissent sur les rangées : espaces vectoriels.' },
  { n: 'X', title: 'Algèbres', txt: 'Un anneau et un espace vectoriel qui s’accordent.' },
];

export const NOTIONS = [
  ['Mot', 'Une rangée de carrés de couleur. Le mot vide n’a aucun carré.'],
  ['Axiome', 'Une égalité admise entre deux morceaux. On peut la lire dans les deux sens.'],
  ['Déduction', 'Une suite de remplacements, chacun permis par un axiome. Deux mots reliés par une déduction sont égaux.'],
  ['Joker', 'Un carré en pointillés qui vaut n’importe quel élément ; le même joker vaut la même chose partout dans l’axiome.'],
  ['Invariant', 'Une grandeur qu’aucun axiome ne change. Si elle diffère entre deux mots, aucune déduction ne les relie.'],
  ['Loi de composition', 'Une règle qui assemble deux éléments en un troisième ; on la dessine par un cadre.'],
  ['Associativité', 'Pour tous x, y, z : (x y) z = x (y z). On peut alors oublier les cadres.'],
  ['Neutre', 'Un élément qui ne change rien à ce qu’on compose avec lui, à gauche comme à droite.'],
  ['Inverse', 'L’inverse d’un élément, dessiné hachuré, composé avec lui donne le neutre.'],
];
