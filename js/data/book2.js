// Livre II : ensembles et applications.
//
// Trois mécaniques :
//   mode 'sets'  construire un ensemble avec des opérations (given, tools, goal, par) ;
//   mode 'tree'  démontrer une loi des ensembles par réécriture (comme au Livre I),
//                avec des cadres qui portent une opération, ∪ ou ∩ ;
//   mode 'grid'  cocher une relation entre deux ensembles (grid : rows, cols, goal…).
import { W, T } from '../term.js';
import { wordSVG, treeSVG, setSVG, gridSVG } from '../glyph.js';
import { mapCells, compose, inverse } from '../grid.js';

const w = (s) => wordSVG(W(s));
const t = (s) => treeSVG(T(s));
/** Un ensemble dessiné : set('A', 'r b') est le sac rouge qui contient 🟥 et 🟦. */
const set = (name, s) => setSVG(W(s), { name });
const bag = (s) => setSVG(W(s));

// Les lois du treillis des ensembles : vraies pour tous ensembles ●, ▲, ✚.
const LAW = {
  comU: { id: 'CU', name: 'Commutativité de ∪', lhs: T('$x ∪ $y'), rhs: T('$y ∪ $x') },
  comI: { id: 'CI', name: 'Commutativité de ∩', lhs: T('$x ∩ $y'), rhs: T('$y ∩ $x') },
  asU: { id: 'AU', name: 'Associativité de ∪', lhs: T('($x ∪ $y) ∪ $z'), rhs: T('$x ∪ ($y ∪ $z)') },
  abU: { id: 'BU', name: 'Absorption', lhs: T('$x ∪ ($x ∩ $y)'), rhs: T('$x') },
  abI: { id: 'BI', name: 'Absorption', lhs: T('$x ∩ ($x ∪ $y)'), rhs: T('$x') },
  idU: { id: 'IU', name: 'Idempotence (Prop. V)', lhs: T('$x ∪ $x'), rhs: T('$x') },
};

// Composée et réciproque : des applications données par leurs images.
const A3 = W('r y b'), B3 = W('r~ y~ b~'), C2 = W('k k~');
const F = [1, 1, 2], G = [0, 1, 0]; // f : A → B, g : B → C
const H = [2, 0, 1]; // une bijection A → B

export const BOOK2 = [
  // --------------------------------------------------------- ensembles
  {
    id: 'II.1', kind: 'problem', mode: 'sets',
    title: 'Réunir',
    enunc: `Un <b>ensemble</b> est un sac de carrés : l’ordre n’y compte pas, et un carré y est ou n’y est pas, jamais deux fois. La <b>réunion</b> de deux ensembles contient ce qui est dans l’un <i>ou</i> dans l’autre. À partir de ${set('A', 'r b')} et ${set('B', 'b y')}, construire ${bag('r y b')}.`,
    given: { A: W('r b'), B: W('b y') },
    tools: ['union'],
    goal: W('r y b'), par: 1,
    hints: [
      'Touche les deux sacs pour les choisir, puis l’opération « Réunion ».',
      `${w('b')} est dans les deux sacs, mais il n’apparaît qu’une fois dans la réunion.`,
    ],
    after: 'Un carré qui est dans les deux ensembles ne compte qu’une fois : un ensemble ne retient que l’<b>appartenance</b>.',
  },
  {
    id: 'II.2', kind: 'problem', mode: 'sets',
    title: 'Ce qu’ils ont en commun',
    enunc: `L’<b>intersection</b> de deux ensembles contient ce qui est dans l’un <i>et</i> dans l’autre. À partir de ${set('A', 'r y b')}, ${set('B', 'y b k')} et ${set('C', 'r y k')}, construire ${bag('y')}.`,
    given: { A: W('r y b'), B: W('y b k'), C: W('r y k') },
    tools: ['union', 'inter'],
    goal: W('y'), par: 2,
    hints: [
      `Quel carré est dans les trois sacs à la fois ?`,
      'L’intersection de deux sacs, puis celle du résultat avec le troisième.',
    ],
    after: 'Peu importe l’ordre : (A ∩ B) ∩ C et A ∩ (B ∩ C) donnent le même ensemble. L’intersection est associative, comme la loi des cadres du Livre I.',
  },
  {
    id: 'II.3', kind: 'problem', mode: 'sets',
    title: 'Ôter',
    enunc: `La <b>différence</b> de deux ensembles, ${t('A')} ∖ ${t('B')}, contient ce qui est dans le premier mais pas dans le second : l’ordre compte. À partir de ${set('A', 'r y b')} et ${set('B', 'y k')}, construire ${bag('r b k')} : les carrés qui sont dans un seul des deux sacs.`,
    given: { A: W('r y b'), B: W('y k') },
    tools: ['union', 'inter', 'diff'],
    goal: W('r b k'), par: 3,
    hints: [
      'Pour la différence, choisis d’abord le sac dont on ôte, puis celui qu’on ôte.',
      `Ce qui est dans ${t('A')} seulement, puis dans ${t('B')} seulement, puis réunis-les.`,
    ],
    after: 'Cet ensemble s’appelle la <b>différence symétrique</b>. On peut aussi l’obtenir en ôtant l’intersection de la réunion.',
  },
  {
    id: 'II.4', kind: 'impossible', mode: 'sets',
    title: 'Ce qu’on ne peut pas construire',
    enunc: `Sans la différence, avec la seule réunion et la seule intersection, construire ${bag('r')} à partir de ${set('A', 'r b')} et ${set('B', 'b y')}… si l’on peut.`,
    given: { A: W('r b'), B: W('b y') },
    tools: ['union', 'inter'],
    goal: W('r'), par: null,
    invariant: (s) => s.includes('b'),
    hints: [
      'Regarde ce que tous les sacs construits ont en commun.',
      'Un invariant, ici, est une propriété que les deux données ont, et que les deux opérations conservent.',
    ],
    proof: [
      {
        say: 'Cherchons une propriété de tous les ensembles qu’on peut construire. Laquelle ?',
        choices: [
          { html: `il contient ${w('b')}`, ok: true },
          { html: `il contient ${w('r')}`, why: `Non : ${t('B')} ne contient pas ${w('r')}.` },
          { html: 'il a deux carrés', why: `Non : la réunion de ${t('A')} et ${t('B')} en a trois.` },
        ],
        done: `Suivons la propriété « contenir ${w('b')} ».`,
      },
      {
        say: `Les données : ${set('A', 'r b')} et ${set('B', 'b y')}…`,
        choices: [
          { html: `contiennent toutes deux ${w('b')}`, ok: true },
          { html: `ne contiennent pas ${w('b')}`, why: 'Regarde dans les deux sacs.' },
        ],
        done: `${t('A')} et ${t('B')} contiennent ${w('b')}.`,
      },
      {
        say: `Si deux ensembles contiennent ${w('b')}, leur réunion…`,
        choices: [
          { html: `le contient aussi`, ok: true },
          { html: 'peut le perdre', why: 'La réunion garde tout ce qui est dans l’un ou dans l’autre.' },
        ],
        done: `La réunion garde ${w('b')}.`,
      },
      {
        say: `… et leur intersection…`,
        choices: [
          { html: `le contient aussi`, ok: true },
          { html: 'peut le perdre', why: `${w('b')} est dans l’un et dans l’autre : il reste dans l’intersection.` },
        ],
        done: `L’intersection garde ${w('b')}.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: `tout ensemble construit contient ${w('b')} ; ${bag('r')} ne peut pas l’être`, ok: true },
          { html: `${bag('r')} s’obtient en réunissant assez de fois`, why: `Chaque réunion garde ${w('b')}.` },
        ],
        done: `Tout ensemble construit contient ${w('b')} : ${bag('r')} est hors d’atteinte.`,
      },
    ],
    after: 'Sans la différence, on ne fait jamais disparaître un carré présent partout : réunion et intersection sont des opérations <b>croissantes</b>.',
  },
  // ----------------------------------------------------- lois des ensembles
  {
    id: 'II.5', kind: 'theorem', mode: 'tree',
    title: 'Réunir un ensemble avec lui-même',
    enunc: `Les ensembles obéissent à des lois, vraies quels que soient les sacs posés sur les jokers. Par exemple l’<b>absorption</b> : ${t('$x ∪ ($x ∩ $y)')} = ${t('$x')}. Avec les deux lois d’absorption seules, montrer que ${t('A ∪ A')} = ${t('A')}.`,
    rules: [LAW.abU, LAW.abI],
    start: T('A ∪ A'), goal: T('A'), par: 2,
    hints: [
      `Lis la seconde absorption de droite à gauche sur le second ${t('A')} : il devient ${t('A ∩ (A ∪ $y)')}, et c’est à toi de dire ce que vaut le joker.`,
      `Réponds ${t('A')} : le terme devient ${t('A ∪ (A ∩ (A ∪ A))')}, où la première absorption s’applique.`,
    ],
    unlock: { name: 'Idempotence', text: 'La loi ● ∪ ● = ● s’ajoute aux axiomes des propositions suivantes.' },
    after: 'Réunir un ensemble avec lui-même ne change rien : la réunion est <b>idempotente</b>. On l’a déduit des seules lois d’absorption.',
  },
  {
    id: 'II.6', kind: 'theorem', mode: 'tree',
    title: 'Ranger une réunion',
    enunc: `Montrer que ${t('(A ∪ B) ∪ A')} = ${t('A ∪ B')} : un sac réuni deux fois ne compte qu’une fois.`,
    rules: [LAW.comU, LAW.asU, LAW.idU],
    start: T('(A ∪ B) ∪ A'), goal: T('A ∪ B'), par: 3,
    hints: [
      `Il faut amener les deux ${t('A')} côte à côte.`,
      `Retourne d’abord le grand cadre : ${t('A ∪ (A ∪ B)')}, puis regroupe.`,
    ],
    after: 'Associative, commutative et idempotente : une réunion se range comme on veut, et les répétitions disparaissent.',
  },
  {
    id: 'II.7', kind: 'theorem', mode: 'tree',
    title: 'L’inclusion vue de deux côtés',
    enunc: `${t('A')} est <b>inclus</b> dans ${t('B')} quand tout carré de ${t('A')} est aussi dans ${t('B')}, autrement dit quand ${t('A ∩ B')} = ${t('A')} (hypothèse). Montrer qu’alors ${t('A ∪ B')} = ${t('B')}.`,
    rules: [{ id: 'H', name: 'Hypothèse', lhs: T('A ∩ B'), rhs: T('A') }, LAW.comU, LAW.comI, LAW.abU],
    start: T('A ∪ B'), goal: T('B'), par: 4,
    hints: [
      `Remplace ${t('A')} par ${t('A ∩ B')} (hypothèse lue de droite à gauche).`,
      `Il faut atteindre la forme ${t('B ∪ (B ∩ A)')} pour absorber.`,
    ],
    after: 'Les deux façons de dire « A est inclus dans B » se déduisent l’une de l’autre : A ∩ B = A et A ∪ B = B.',
  },
  // ---------------------------------------------------------- applications
  {
    id: 'II.8', kind: 'problem', mode: 'grid',
    title: 'Une application',
    enunc: `Une <b>application</b> d’un ensemble de départ vers un ensemble d’arrivée associe à chaque élément de départ <i>exactement un</i> élément d’arrivée, son <b>image</b>. On la dessine par une grille : une ligne par élément de départ, une colonne par élément d’arrivée, une case cochée par image. Dessiner une application de ${bag('r y b')} vers ${bag('r~ y~ b~ k~')}.`,
    grid: { rows: A3, cols: W('r~ y~ b~ k~'), goal: 'map' },
    par: 3,
    hints: [
      'Coche une case dans chaque ligne, et une seule.',
      'Deux lignes peuvent cocher la même colonne, et une colonne peut rester vide.',
    ],
    after: 'Une application, c’est un sous-ensemble du <b>produit cartésien</b> (toutes les cases de la grille) avec exactement une case par ligne.',
  },
  {
    id: 'II.9', kind: 'problem', mode: 'grid',
    title: 'Une bijection',
    enunc: `Une application est <b>bijective</b> quand chaque élément d’arrivée est l’image d’<i>exactement un</i> élément : une case par ligne <i>et</i> une par colonne. Les cases hachurées sont interdites. Trouver la bijection.`,
    grid: {
      rows: W('r y b k'), cols: W('r~ y~ b~ k~'), goal: 'bijective',
      // Permis : 🟥 → 🟥⁻ ou 🟨⁻ ; 🟨 → 🟥⁻ ; 🟦 → 🟨⁻, 🟦⁻ ou ⬛⁻ ; ⬛ → 🟦⁻.
      forbidden: ['0,2', '0,3', '1,1', '1,2', '1,3', '2,0', '3,0', '3,1', '3,3'],
    },
    par: 4,
    hints: [
      `Une ligne n’a qu’une case permise : commence par elle.`,
      'Chaque case cochée ferme une colonne pour toutes les autres lignes.',
    ],
    after: 'Une bijection apparie les deux ensembles un à un : ils ont alors autant d’éléments.',
  },
  {
    id: 'II.10', kind: 'impossible', mode: 'grid',
    title: 'Les tiroirs',
    enunc: `Une application est <b>injective</b> quand deux éléments différents n’ont jamais la même image : au plus une case par colonne. Dessiner une application injective de ${bag('r y b k')} vers ${bag('r~ y~ b~')}… si l’on peut.`,
    grid: { rows: W('r y b k'), cols: W('r~ y~ b~'), goal: 'injective' },
    par: null,
    hints: [
      'Compte les lignes et les colonnes.',
      'Chaque ligne occupe une colonne que plus personne ne peut prendre.',
    ],
    proof: [
      {
        say: 'Dans une application injective, les quatre éléments de départ ont des images…',
        choices: [
          { html: 'toutes différentes', ok: true },
          { html: 'toutes égales', why: 'C’est le contraire : deux éléments différents ont des images différentes.' },
        ],
        done: 'Les quatre images seraient toutes différentes.',
      },
      {
        say: 'Il faudrait donc, à l’arrivée, au moins…',
        choices: [
          { html: 'quatre éléments', ok: true },
          { html: 'trois éléments', why: 'Quatre images différentes demandent quatre éléments.' },
          { html: 'un élément', why: 'Quatre images différentes demandent quatre éléments.' },
        ],
        done: 'Il faudrait quatre éléments à l’arrivée.',
      },
      {
        say: `Or ${bag('r~ y~ b~')} en a…`,
        choices: [
          { html: 'trois', ok: true },
          { html: 'quatre', why: 'Compte les carrés du sac.' },
        ],
        done: 'Il n’y en a que trois.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'deux éléments de départ partagent forcément une image : aucune application injective', ok: true },
          { html: 'il suffit de bien choisir les cases', why: 'Quel que soit le choix, quatre lignes ne tiennent pas dans trois colonnes sans en partager une.' },
        ],
        done: 'Deux éléments partagent forcément une image : il n’y a pas d’application injective.',
      },
    ],
    after: 'C’est le <b>principe des tiroirs</b> : quatre chaussettes dans trois tiroirs, et un tiroir en contient au moins deux.',
  },
  {
    id: 'II.11', kind: 'problem', mode: 'grid',
    title: 'Composer',
    enunc: `Voici deux applications données, f de ${bag('r y b')} vers ${bag('r~ y~ b~')}, puis g de ${bag('r~ y~ b~')} vers ${bag('k k~')}. La <b>composée</b> « g après f » envoie chaque élément d’abord par f, puis par g. Dessiner sa grille.`,
    grid: { rows: A3, cols: C2, goal: 'equal', target: mapCells(compose(F, G)), short: 'la composée', text: `la composée « g après f », de ${bag('r y b')} vers ${bag('k k~')}` },
    shows: [
      { name: 'f', html: gridSVG(A3, B3, mapCells(F), { s: 18 }) },
      { name: 'g', html: gridSVG(B3, C2, mapCells(G), { s: 18 }) },
    ],
    par: 3,
    hints: [
      `Suis ${w('r')} : f l’envoie sur une colonne, cherche cette ligne dans g.`,
      'Une ligne de la composée a toujours exactement une case : c’est encore une application.',
    ],
    after: 'Composer, c’est enchaîner. La composée de deux applications est une application, et l’on peut se demander quand elle reste injective ou surjective.',
  },
  {
    id: 'II.12', kind: 'problem', mode: 'grid',
    title: 'La réciproque',
    enunc: `Voici une bijection h de ${bag('r y b')} vers ${bag('r~ y~ b~')}. Sa <b>réciproque</b> fait le chemin inverse : elle renvoie chaque élément d’arrivée sur celui dont il est l’image. Dessiner la grille de la réciproque, de ${bag('r~ y~ b~')} vers ${bag('r y b')}.`,
    grid: { rows: B3, cols: A3, goal: 'equal', target: mapCells(inverse(H)), short: 'la réciproque', text: 'la réciproque de h' },
    shows: [{ name: 'h', html: gridSVG(A3, B3, mapCells(H), { s: 18 }) }],
    par: 3,
    hints: [
      'La case (ligne, colonne) de h devient la case (colonne, ligne) de la réciproque.',
      'La grille de la réciproque est celle de h, retournée par sa diagonale.',
    ],
    after: 'Seule une bijection a une réciproque : il faut que chaque élément d’arrivée vienne d’exactement un élément de départ. C’est le dernier pas du Livre II ; le Livre III composera les éléments d’un même ensemble.',
  },
];

export const NOTIONS2 = [
  ['Ensemble', 'Un sac de carrés, sans ordre ni répétition. Un carré y appartient ou non.'],
  ['Réunion, intersection, différence', 'Ce qui est dans l’un ou l’autre (∪), dans l’un et l’autre (∩), dans le premier mais pas le second (∖).'],
  ['Inclusion', 'A est inclus dans B si tout élément de A est dans B ; alors A ∩ B = A et A ∪ B = B.'],
  ['Absorption', 'Pour tous ensembles : ● ∪ (● ∩ ▲) = ● et ● ∩ (● ∪ ▲) = ●.'],
  ['Application', 'Elle associe à chaque élément de départ exactement une image : une case par ligne de la grille.'],
  ['Injective, surjective, bijective', 'Au plus une case par colonne ; au moins une ; exactement une.'],
  ['Composée', '« g après f » : on suit f, puis g.'],
  ['Réciproque', 'L’application inverse d’une bijection : sa grille retournée par la diagonale.'],
];
