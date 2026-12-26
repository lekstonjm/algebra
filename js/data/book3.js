// Livre III : lois de composition.
//
// Une loi se donne par sa table de Cayley : la case (ligne x, colonne y)
// contient x⋆y. Trois mécaniques :
//   mode 'tree'   calculer en réécrivant les cadres, la table servant d'axiome ;
//   mode 'pick'   désigner dans la table un élément, une case ou un triplet
//                 (pick : 'element', 'cell' ou 'triple') qui vérifie ok(…) ;
//   mode 'table'  compléter une table pour qu'elle ait une propriété
//                 (fill : elems, given, goals, neutral).
import { W, T, makeTable } from '../term.js';
import { wordSVG, treeSVG } from '../glyph.js';
import { isNeutral, bothSides } from '../cayley.js';

const w = (s) => wordSVG(W(s));
const t = (s) => treeSVG(T(s));
const sq = (a) => wordSVG([a]);

// --------------------------------------------------------------- les lois

/** Le mélange : deux couleurs égales restent, deux différentes donnent la troisième. */
const MIX = makeTable('r y b', ['r b y', 'b y r', 'y r b']);
/** Une loi qui sort de l'ensemble : 🟨⋆🟨 vaut ⬛. */
const OUT = makeTable('r y b', ['r y b', 'y k r', 'b r y']);
/** « Garder le second » : x⋆y = y. */
const RIGHT = makeTable('r y b', ['r y b', 'r y b', 'r y b']);
/** Pierre-feuille-ciseaux : chaque couleur bat la suivante, 🟥 bat 🟨, 🟨 bat 🟦, 🟦 bat 🟥. */
const RPS = makeTable('r y b', ['r r b', 'r y y', 'b y b']);
/** Tourner d'un tiers de tour : 🟥 ne fait rien, 🟨 un tiers, 🟦 deux tiers. */
const Z3 = makeTable('r y b', ['r y b', 'y b r', 'b r y']);
/** Quatre quarts de tour, où 🟦 ne fait rien. */
const Z4B = makeTable('r y b k', ['y k r b', 'k b y r', 'r y b k', 'b r k y']);
/** La table de groupe à quatre éléments du Livre III, proposition XI. */
const Z4E = makeTable('e r b k', ['e r b k', 'r b k e', 'b k e r', 'k e r b']);

const table = (law, name = 'Table') => ({ id: 'T', name, table: law });

export const BOOK3 = [
  // ------------------------------------------------------------- calculer
  {
    id: 'III.1', kind: 'problem', mode: 'tree',
    title: 'Lire une table',
    enunc: `Une <b>loi de composition</b> sur un ensemble associe à deux éléments x et y un troisième, x⋆y. On la donne par sa <b>table</b> : la case de la ligne x et de la colonne y contient x⋆y. Avec la table ci-dessous, calculer ${t('(r y) b')}, c’est-à-dire le réduire à un seul carré.`,
    rules: [table(MIX)],
    start: T('(r y) b'), goal: 'b', par: 2,
    hints: [
      `Choisis le petit cadre ${t('r y')}, puis la table : cherche la ligne de ${sq('r')} et la colonne de ${sq('y')}.`,
      'Puis le grand cadre, qui n’a plus que deux carrés.',
    ],
    after: 'Chaque case de la table est un petit axiome : « tel cadre vaut tel carré ». Lire la table, c’est calculer.',
  },
  {
    id: 'III.2', kind: 'problem', mode: 'pick', pick: 'cell',
    title: 'Une loi qui sort de l’ensemble',
    enunc: `Une loi est <b>interne</b> à un ensemble quand x⋆y y reste toujours. Cette table est censée définir une loi sur ${w('r y b')}. Montrer qu’elle n’est pas interne : touche une case qui le prouve.`,
    law: OUT,
    ok: ([x, y]) => !OUT.elems.includes(OUT.at(x, y)),
    yes: ([x, y]) => `${sq(x)}⋆${sq(y)} = ${sq(OUT.at(x, y))}, qui n’est pas dans ${w('r y b')}.`,
    why: ([x, y]) => `${sq(x)}⋆${sq(y)} = ${sq(OUT.at(x, y))}, qui est bien dans l’ensemble.`,
    hints: ['Cherche, dans la table, une couleur qui n’est pas dans les en-têtes.'],
    after: 'Un seul <b>contre-exemple</b> suffit à réfuter une propriété qui doit valoir pour tous les éléments.',
  },
  {
    id: 'III.3', kind: 'problem', mode: 'pick', pick: 'cell',
    title: 'L’ordre compte',
    enunc: `Une loi est <b>commutative</b> quand x⋆y = y⋆x pour tous x et y : sa table est alors symétrique par rapport à la diagonale. Montrer que cette loi ne l’est pas : touche une case x⋆y qui diffère de y⋆x.`,
    law: RIGHT,
    ok: ([x, y]) => RIGHT.at(x, y) !== RIGHT.at(y, x),
    yes: ([x, y]) => `${sq(x)}⋆${sq(y)} = ${sq(RIGHT.at(x, y))}, mais ${sq(y)}⋆${sq(x)} = ${sq(RIGHT.at(y, x))}.`,
    why: ([x, y]) => `${sq(x)}⋆${sq(y)} et ${sq(y)}⋆${sq(x)} valent tous deux ${sq(RIGHT.at(x, y))}.`,
    hints: ['Une case de la diagonale ne peut pas convenir : x⋆x se compare à lui-même.'],
    after: 'Cette loi « garde le second » : x⋆y = y. Elle n’est pas commutative, mais elle est associative : les deux propriétés sont indépendantes.',
  },
  {
    id: 'III.4', kind: 'problem', mode: 'table',
    title: 'Rendre une loi commutative',
    enunc: 'Compléter cette table pour que la loi soit commutative. Touche une case vide, puis la couleur à y mettre.',
    fill: {
      elems: W('r y b k'), goals: ['commutative'],
      given: ['r y b k', '. b k r', '. . r y', '. . . b'],
    },
    par: 6,
    hints: ['La case (ligne x, colonne y) doit valoir la case (ligne y, colonne x).', 'Retourne la moitié haute par la diagonale.'],
    after: 'La table d’une loi commutative est symétrique : la moitié de la table suffit à la connaître.',
  },
  {
    id: 'III.5', kind: 'problem', mode: 'pick', pick: 'triple',
    title: 'Pierre, feuille, ciseaux',
    enunc: `Dans ce jeu, chaque couleur en bat une autre : ${sq('r')} bat ${sq('y')}, ${sq('y')} bat ${sq('b')}, ${sq('b')} bat ${sq('r')}, et x⋆y désigne le gagnant. La loi est commutative. Est-elle <b>associative</b> ? Montrer que non : choisis trois éléments x, y, z (touche trois en-têtes) tels que (x⋆y)⋆z ≠ x⋆(y⋆z).`,
    law: RPS,
    ok: ([x, y, z]) => { const s = bothSides(RPS, x, y, z); return s.left !== s.right; },
    yes: ([x, y, z]) => { const s = bothSides(RPS, x, y, z); return `${t(`(${x} ${y}) ${z}`)} = ${t(`${s.xy} ${z}`)} = ${sq(s.left)}, mais ${t(`${x} (${y} ${z})`)} = ${t(`${x} ${s.yz}`)} = ${sq(s.right)}.`; },
    why: ([x, y, z]) => { const s = bothSides(RPS, x, y, z); return `Les deux côtés valent ${sq(s.left)} : ${t(`(${x} ${y}) ${z}`)} = ${t(`${x} (${y} ${z})`)}.`; },
    hints: ['Avec trois fois la même couleur, ou deux fois, ça ne marche pas : prends les trois couleurs.', 'Essaie un ordre, puis un autre.'],
    after: 'Un tournoi n’est pas associatif : le vainqueur dépend de l’ordre des matchs. Sans associativité, les cadres comptent, et l’on ne peut pas écrire de mots.',
  },
  {
    id: 'III.6', kind: 'theorem', mode: 'tree',
    title: 'Un cas d’associativité',
    enunc: `Cette loi compose des rotations : ${sq('r')} ne tourne pas, ${sq('y')} tourne d’un tiers de tour, ${sq('b')} de deux tiers. Montrer par le calcul que ${t('(y b) b')} = ${t('y (b b)')}. La table se lit aussi à l’envers : un carré peut redevenir un cadre.`,
    rules: [table(Z3)],
    start: T('(y b) b'), goal: T('y (b b)'), par: 4,
    hints: [
      'Calcule d’abord le côté gauche jusqu’à un seul carré.',
      `Puis lis la table à l’envers sur ce carré : choisis la lecture ${t('y y')}, puis défais le second ${sq('y')} en ${t('b b')}.`,
    ],
    after: 'Vérifier l’associativité d’une table, c’est vérifier ce calcul pour chacun des triplets : 27 ici, 64 pour une table de quatre. Les rotations sont toujours associatives.',
  },
  // -------------------------------------------------------------- le neutre
  {
    id: 'III.7', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'Trouver le neutre',
    enunc: 'Un élément est <b>neutre</b> quand il ne change rien : sa ligne et sa colonne recopient les en-têtes. Quel est le neutre de cette loi ? Touche-le dans un en-tête.',
    law: Z4B,
    ok: ([x]) => isNeutral(Z4B, x),
    yes: ([x]) => `La ligne et la colonne de ${sq(x)} recopient ${w('r y b k')}.`,
    why: ([x]) => { const y = Z4B.elems.find((v) => Z4B.at(x, v) !== v || Z4B.at(v, x) !== v); return `Non : ${sq(x)}⋆${sq(y)} = ${sq(Z4B.at(x, y))}, et non ${sq(y)}.`; },
    hints: ['Cherche une ligne de la table identique à la ligne des en-têtes.'],
    after: 'Le neutre n’a pas besoin d’être blanc : c’est son comportement qui le désigne, pas sa couleur.',
  },
  {
    id: 'III.8', kind: 'theorem', mode: 'tree',
    title: 'Neutre d’un seul côté',
    enunc: `Supposons la loi commutative, et ${sq('e')} neutre <i>à gauche</i> : ${t('e $x')} = ${t('$x')}. Montrer qu’il l’est aussi à droite : ${t('r e')} = ${t('r')}.`,
    rules: [
      { id: 'C', name: 'Commutativité', lhs: T('$x $y'), rhs: T('$y $x') },
      { id: 'N', name: 'Neutre à gauche', lhs: T('e $x'), rhs: T('$x') },
    ],
    start: T('r e'), goal: 'r', par: 2,
    hints: ['Retourne le cadre.'],
    after: 'Pour une loi commutative, gauche et droite se confondent : un neutre d’un côté l’est des deux.',
  },
  {
    id: 'III.9', kind: 'impossible', mode: 'pick', pick: 'element',
    title: 'Une loi sans neutre',
    enunc: 'Voici la loi du mélange, celle de la proposition I. Trouve son neutre… s’il existe.',
    law: MIX,
    ok: ([x]) => isNeutral(MIX, x),
    why: ([x]) => { const y = MIX.elems.find((v) => MIX.at(x, v) !== v || MIX.at(v, x) !== v); return `Non : ${sq(x)}⋆${sq(y)} = ${sq(MIX.at(x, y))}, et non ${sq(y)}.`; },
    hints: ['Compare chaque ligne avec la ligne des en-têtes.'],
    proof: [
      {
        say: `Un neutre a une ligne qui recopie les en-têtes ${w('r y b')}. La ligne de ${sq('r')} est ${w('r b y')} :`,
        choices: [
          { html: `${sq('r')} n’est pas neutre`, ok: true },
          { html: `${sq('r')} est neutre`, why: `${sq('r')}⋆${sq('y')} = ${sq('b')}, et non ${sq('y')}.` },
        ],
        done: `${sq('r')} n’est pas neutre.`,
      },
      {
        say: `La ligne de ${sq('y')} est ${w('b y r')} :`,
        choices: [
          { html: `${sq('y')} n’est pas neutre`, ok: true },
          { html: `${sq('y')} est neutre`, why: `${sq('y')}⋆${sq('r')} = ${sq('b')}, et non ${sq('r')}.` },
        ],
        done: `${sq('y')} n’est pas neutre.`,
      },
      {
        say: `La ligne de ${sq('b')} est ${w('y r b')} :`,
        choices: [
          { html: `${sq('b')} n’est pas neutre`, ok: true },
          { html: `${sq('b')} est neutre`, why: `${sq('b')}⋆${sq('r')} = ${sq('y')}, et non ${sq('r')}.` },
        ],
        done: `${sq('b')} n’est pas neutre.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'cette loi n’a pas d’élément neutre', ok: true },
          { html: 'son neutre est en dehors de l’ensemble', why: 'Un neutre doit être l’un des éléments de l’ensemble, puisqu’on le compose avec les autres.' },
        ],
        done: 'Cette loi n’a pas d’élément neutre.',
      },
    ],
    after: 'Une loi peut être commutative sans avoir de neutre. Et l’on a vu au Livre I qu’elle en a au plus un.',
  },
  // -------------------------------------------------------- tables de groupe
  {
    id: 'III.10', kind: 'problem', mode: 'table',
    title: 'Une table de groupe',
    enunc: `Dans un <b>groupe</b>, on peut toujours simplifier (Livre I, XI) : chaque ligne et chaque colonne de la table contient chaque élément une seule fois. On dit que la table est un <b>carré latin</b>. Compléter cette table, où ${sq('e')} est neutre.`,
    fill: { elems: W('e r b'), goals: ['latin'], neutral: 'e', given: ['e r b', 'r . .', 'b . .'] },
    par: 4,
    hints: [`La ligne de ${sq('r')} contient déjà ${sq('r')} : il y manque ${sq('e')} et ${sq('b')}.`, 'Une seule façon de les placer évite les répétitions dans les colonnes.'],
    after: 'Il n’existe qu’une table de groupe à trois éléments : celle des rotations d’un tiers de tour.',
  },
  {
    id: 'III.11', kind: 'problem', mode: 'table',
    title: 'Le carré latin',
    enunc: `Même chose avec quatre éléments. ${sq('e')} est neutre, et l’on sait que ${sq('r')}⋆${sq('r')} = ${sq('b')}. Compléter la table en carré latin.`,
    fill: { elems: W('e r b k'), goals: ['latin'], neutral: 'e', given: ['e r b k', 'r b . .', 'b . . .', 'k . . .'] },
    par: 8,
    hints: [
      `Dans la ligne de ${sq('r')}, il manque ${sq('e')} et ${sq('k')} ; la colonne de ${sq('k')} contient déjà ${sq('k')}.`,
      'Chaque case remplie réduit les choix de sa ligne et de sa colonne, comme au sudoku.',
    ],
    after: `${sq('r')} engendre tout : ${sq('r')}, puis ${sq('r')}⋆${sq('r')} = ${sq('b')}, puis ${sq('k')}, puis ${sq('e')}. C’est le groupe des quarts de tour.`,
  },
  {
    id: 'III.12', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'L’inverse',
    enunc: `Voici la table de la proposition précédente. L’<b>inverse</b> d’un élément x est l’élément y tel que x⋆y = y⋆x = ${sq('e')}. Quel est l’inverse de ${sq('r')} ? Touche-le dans un en-tête.`,
    law: Z4E,
    ok: ([x]) => Z4E.at('r', x) === 'e' && Z4E.at(x, 'r') === 'e',
    yes: ([x]) => `${sq('r')}⋆${sq(x)} = ${sq(x)}⋆${sq('r')} = ${sq('e')}.`,
    why: ([x]) => `Non : ${sq('r')}⋆${sq(x)} = ${sq(Z4E.at('r', x))}, et non ${sq('e')}.`,
    hints: [`Dans la ligne de ${sq('r')}, cherche ${sq('e')}.`],
    after: 'Dans un carré latin, le neutre paraît une fois par ligne : chaque élément a exactement un inverse.',
  },
  {
    id: 'III.13', kind: 'impossible', mode: 'table',
    title: 'Un carré qui ne change rien',
    enunc: `Compléter cette table en table de groupe, avec ${sq('e')} neutre, sachant que ${sq('r')}⋆${sq('r')} = ${sq('r')}… si l’on peut.`,
    fill: { elems: W('e r b'), goals: ['latin'], neutral: 'e', given: ['. . .', '. r .', '. . .'] },
    par: null,
    hints: [`Commence par la ligne et la colonne du neutre ${sq('e')}.`, `Que vaut ${sq('r')}⋆${sq('e')} ?`],
    proof: [
      {
        say: `${sq('e')} est neutre, donc ${sq('r')}⋆${sq('e')} vaut…`,
        choices: [
          { html: sq('r'), ok: true },
          { html: sq('e'), why: `${sq('e')} ne change rien à ce qu’on compose avec lui.` },
          { html: sq('b'), why: `${sq('e')} ne change rien à ce qu’on compose avec lui.` },
        ],
        done: `${sq('r')}⋆${sq('e')} = ${sq('r')}.`,
      },
      {
        say: `Avec l’hypothèse ${sq('r')}⋆${sq('r')} = ${sq('r')}, la ligne de ${sq('r')} contient…`,
        choices: [
          { html: `deux fois ${sq('r')}`, ok: true },
          { html: `${sq('r')} une seule fois`, why: `Regarde les colonnes de ${sq('e')} et de ${sq('r')}.` },
        ],
        done: `La ligne de ${sq('r')} contient deux fois ${sq('r')}.`,
      },
      {
        say: 'Or dans une table de groupe, chaque ligne…',
        choices: [
          { html: 'contient chaque élément une seule fois, puisqu’on peut simplifier', ok: true },
          { html: 'peut répéter un élément', why: `Si ${sq('r')}⋆${sq('e')} = ${sq('r')}⋆${sq('r')}, on simplifie par ${sq('r')} et ${sq('e')} = ${sq('r')} (Livre I, XI).` },
        ],
        done: 'Une ligne de table de groupe ne répète rien.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucune table de groupe ne convient', ok: true },
          { html: `il suffit de changer ${sq('r')}⋆${sq('b')}`, why: `Le problème est déjà dans les cases ${sq('r')}⋆${sq('e')} et ${sq('r')}⋆${sq('r')}.` },
        ],
        done: `Aucune table de groupe ne convient : ${sq('r')}⋆${sq('r')} = ${sq('r')} forcerait ${sq('r')} = ${sq('e')}.`,
      },
    ],
    after: 'C’est la proposition XII du Livre I, vue dans une table : dans un groupe, le seul élément égal à son carré est le neutre.',
  },
];

export const NOTIONS3 = [
  ['Table de Cayley', 'La case de la ligne x et de la colonne y contient x⋆y.'],
  ['Loi interne', 'x⋆y reste dans l’ensemble, pour tous x et y.'],
  ['Contre-exemple', 'Un seul cas où la propriété échoue suffit à la réfuter.'],
  ['Carré latin', 'Une table où chaque ligne et chaque colonne contient chaque élément une seule fois ; c’est le cas des tables de groupe.'],
];

