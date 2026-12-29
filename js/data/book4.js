// Livre IV : groupes.
//
// Un groupe est une loi associative, avec un neutre, où chaque élément a un
// inverse. On y lit les puissances d'un élément (mode 'orbit'), on cherche
// des générateurs, on résout des équations, et l'on rencontre le premier
// groupe qui n'est pas commutatif : celui du triangle.
import { W, T, makeTable } from '../term.js';
import { wordSVG, treeSVG } from '../glyph.js';
import { powers, orderOf, bothSides } from '../cayley.js';

const w = (s) => wordSVG(W(s));
const t = (s) => treeSVG(T(s));
const sq = (a) => wordSVG([a]);
const list = (T, x) => powers(T, x).map(sq).join(', ');

// --------------------------------------------------------------- les lois

/** Les quarts de tour (Livre III, proposition XI). */
const Z4 = makeTable('e r b k', ['e r b k', 'r b k e', 'b k e r', 'k e r b']);
/**
 * Les sixièmes de tour : 🟥 un sixième, 🟨 deux, 🟦 trois (le demi-tour),
 * 🟨 hachuré quatre, 🟥 hachuré cinq. Les hachures marquent les inverses.
 */
const Z6 = makeTable('e r y b y~ r~', [
  'e r y b y~ r~', 'r y b y~ r~ e', 'y b y~ r~ e r',
  'b y~ r~ e r y', 'y~ r~ e r y b', 'r~ e r y b y~',
]);
/** Le groupe de Klein : chaque élément est son propre inverse. */
const KLEIN = makeTable('e r y b', ['e r y b', 'r e b y', 'y b e r', 'b y r e']);
/**
 * Le groupe du triangle : 🟥 tourne d'un tiers de tour, 🟥 hachuré de deux
 * tiers ; 🟨, 🟦 et ⬛ retournent le triangle autour de l'un de ses axes.
 * x⋆y : faire y, puis x.
 */
const S3 = makeTable('e r r~ y b k', [
  'e r r~ y b k', 'r r~ e k y b', 'r~ e r b k y',
  'y b k e r r~', 'b k y r~ e r', 'k y b r r~ e',
]);
/** Un carré latin à cinq éléments, avec un neutre, qui n'est pas associatif. */
const LOOP = makeTable('e r y b k', ['e r y b k', 'r e b k y', 'y k e r b', 'b y k e r', 'k b r y e']);

const GROUP = [
  { id: 'A', name: 'Associativité', lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') },
  { id: 'N', name: 'Neutre à gauche', lhs: T('e $x'), rhs: '$x' },
  { id: 'N2', name: 'Neutre à droite', lhs: T('$x e'), rhs: '$x' },
  { id: 'I', name: 'Inverse à gauche', lhs: T('$x~ $x'), rhs: 'e' },
];

export const BOOK4 = [
  // ------------------------------------------------------------ puissances
  {
    id: 'IV.1', kind: 'problem', mode: 'orbit',
    title: 'Les puissances',
    enunc: `Un <b>groupe</b> est une loi associative, avec un neutre, où chaque élément a un inverse. Voici le groupe des quarts de tour, de neutre ${sq('e')}. Composer ${sq('r')} avec lui-même, encore et encore : ce sont ses <b>puissances</b>. Les calculer jusqu’à retrouver le neutre.`,
    law: Z4, x: 'r', par: Z4.elems.length - 1,
    hints: [`x² = ${sq('r')}⋆${sq('r')} : ligne de ${sq('r')}, colonne de ${sq('r')}.`, 'Puis x³ = x²⋆x : ligne de x², colonne de x.'],
    after: `Les puissances de ${sq('r')} parcourent tout le groupe avant de revenir au neutre : ${list(Z4, 'r')}. On dit que ${sq('r')} est d’<b>ordre</b> 4.`,
  },
  {
    id: 'IV.2', kind: 'problem', mode: 'orbit',
    title: 'L’ordre d’un élément',
    enunc: `Le groupe des sixièmes de tour : ${sq('r')} tourne d’un sixième, ${sq('y')} de deux, ${sq('b')} de trois ; les carrés hachurés sont les inverses de ${sq('r')} et ${sq('y')}. L’<b>ordre</b> d’un élément est le nombre de ses puissances avant de retrouver le neutre. Calculer celui de ${sq('y')}.`,
    law: Z6, x: 'y', par: orderOf(Z6, 'y') - 1,
    hints: ['Deux sixièmes de tour, trois fois, font un tour complet.'],
    after: `${sq('y')} est d’ordre 3 : ses puissances ${list(Z6, 'y')} ne font que la moitié du groupe. Elles forment un groupe à elles seules, un <b>sous-groupe</b>, qu’on retrouvera au Livre V.`,
  },
  {
    id: 'IV.3', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'Un générateur',
    enunc: `Un élément <b>engendre</b> le groupe quand ses puissances donnent tous les éléments. Dans le groupe des sixièmes de tour, touche un élément qui l’engendre.`,
    law: Z6,
    ok: ([x]) => orderOf(Z6, x) === 6,
    yes: ([x]) => `Ses puissances donnent tout : ${list(Z6, x)}.`,
    why: ([x]) => `Ses puissances ne donnent que ${list(Z6, x)}.`,
    hints: ['Calcule de tête les puissances : un générateur doit être d’ordre 6.', 'Il y en a deux, inverses l’un de l’autre.'],
    after: `Un groupe engendré par un seul élément est <b>cyclique</b>. Ici, ${sq('r')} et ${sq('r~')} l’engendrent tous deux : tourner d’un sixième dans un sens, ou dans l’autre.`,
  },
  {
    id: 'IV.4', kind: 'problem', mode: 'table',
    title: 'Le groupe de Klein',
    enunc: `Un groupe à quatre éléments où chaque élément est son propre inverse : x⋆x = ${sq('e')} pour tout x. Compléter sa table.`,
    fill: { elems: W('e r y b'), goals: ['latin'], neutral: 'e', given: ['e r y b', 'r e . .', 'y . e .', 'b . . e'] },
    par: 6,
    hints: [`Dans la ligne de ${sq('r')}, il manque ${sq('y')} et ${sq('b')} ; la colonne de ${sq('y')} contient déjà ${sq('y')}.`],
    after: 'C’est le groupe des symétries d’un rectangle : ne rien faire, le retourner autour de l’un ou l’autre axe, ou le faire tourner d’un demi-tour. Sa table est symétrique : il est commutatif.',
  },
  {
    id: 'IV.5', kind: 'impossible', mode: 'pick', pick: 'element',
    title: 'Un groupe qui n’est pas cyclique',
    enunc: 'Dans le groupe de Klein, trouver un élément qui l’engendre… s’il existe.',
    law: KLEIN,
    ok: ([x]) => orderOf(KLEIN, x) === 4,
    why: ([x]) => `Ses puissances ne donnent que ${list(KLEIN, x)}.`,
    hints: ['Regarde la diagonale de la table.'],
    proof: [
      {
        say: `La diagonale de la table ne contient que ${sq('e')} : pour tout x, x⋆x vaut…`,
        choices: [
          { html: sq('e'), ok: true },
          { html: 'x', why: `Regarde la diagonale : ${sq('r')}⋆${sq('r')} = ${sq('e')}.` },
        ],
        done: `Pour tout x, x⋆x = ${sq('e')}.`,
      },
      {
        say: 'Les puissances d’un élément x autre que le neutre sont donc…',
        choices: [
          { html: `x, puis ${sq('e')} : deux éléments`, ok: true },
          { html: 'les quatre éléments', why: `x² est déjà ${sq('e')} : on revient au départ.` },
        ],
        done: 'Chaque élément autre que le neutre est d’ordre 2.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun élément n’engendre ce groupe à quatre éléments', ok: true },
          { html: `${sq('e')} l’engendre`, why: `Les puissances de ${sq('e')} ne donnent que ${sq('e')}.` },
        ],
        done: 'Le groupe de Klein n’est pas cyclique.',
      },
    ],
    after: 'Deux groupes à quatre éléments, donc : les quarts de tour, cyclique, et celui de Klein, qui ne l’est pas. Il n’y en a pas d’autre.',
  },
  // ------------------------------------------------------------ équations
  {
    id: 'IV.6', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'Une équation dans la table',
    enunc: `Dans le groupe des sixièmes de tour, trouver l’élément x tel que ${sq('y')}⋆x = ${sq('r~')}. Touche-le dans un en-tête.`,
    law: Z6,
    ok: ([x]) => Z6.at('y', x) === 'r~',
    yes: ([x]) => `${sq('y')}⋆${sq(x)} = ${sq('r~')}.`,
    why: ([x]) => `Non : ${sq('y')}⋆${sq(x)} = ${sq(Z6.at('y', x))}.`,
    hints: [`Dans la ligne de ${sq('y')}, cherche ${sq('r~')}.`],
    after: 'Dans une table de groupe, chaque ligne contient chaque élément une seule fois : l’équation a toujours une solution, et une seule.',
  },
  {
    id: 'IV.7', kind: 'theorem', mode: 'tree',
    title: 'Résoudre une équation',
    enunc: `On sait que ${t('r k')} = ${sq('b')}, et l’on cherche ${sq('k')}. Avec les axiomes de groupe, montrer que ${sq('k')} = ${t('r~ b')} : on « divise » par ${sq('r')} à gauche.`,
    rules: [{ id: 'H', name: 'Hypothèse', lhs: T('r k'), rhs: 'b' }, ...GROUP.filter((r) => r.id !== 'N2')],
    start: 'k', goal: T('r~ b'), par: 4,
    hints: [
      `Fais apparaître un neutre devant ${sq('k')} : ${t('e k')}.`,
      `Puis écris ce neutre ${t('r~ r')}, regroupe, et reconnais l’hypothèse.`,
    ],
    after: 'Dans un groupe, a⋆x = b a pour seule solution x = a⁻¹⋆b. C’est ce que la table disait à la proposition précédente.',
  },
  {
    id: 'IV.8', kind: 'theorem', mode: 'tree',
    title: 'Un élément d’ordre 2',
    enunc: `On sait que ${t('r r')} = ${sq('e')}. Montrer que ${sq('r')} est son propre inverse : ${sq('r~')} = ${sq('r')}.`,
    rules: [{ id: 'H', name: 'Hypothèse', lhs: T('r r'), rhs: 'e' }, ...GROUP],
    start: 'r~', goal: 'r', par: 5,
    hints: [
      `Écris ${t('r~ e')}, puis remplace ${sq('e')} grâce à l’hypothèse.`,
      `Regroupe ${t('r~ r')} : c’est le neutre.`,
    ],
    after: 'Les éléments d’ordre 2 sont exactement ceux qui, sans être le neutre, sont leur propre inverse : dans la table, un neutre sur la diagonale.',
  },
  // -------------------------------------------------- le groupe du triangle
  {
    id: 'IV.9', kind: 'problem', mode: 'pick', pick: 'cell',
    title: 'Le groupe du triangle',
    enunc: `Les six façons de reposer un triangle sur sa trace forment un groupe : ne rien faire (${sq('e')}), tourner d’un tiers de tour (${sq('r')}) ou de deux (${sq('r~')}), ou le retourner autour d’un de ses trois axes (${sq('y')}, ${sq('b')}, ${sq('k')}). Montrer que ce groupe n’est pas commutatif : touche une case x⋆y qui diffère de y⋆x.`,
    law: S3,
    ok: ([x, y]) => S3.at(x, y) !== S3.at(y, x),
    yes: ([x, y]) => `${sq(x)}⋆${sq(y)} = ${sq(S3.at(x, y))}, mais ${sq(y)}⋆${sq(x)} = ${sq(S3.at(y, x))}.`,
    why: ([x, y]) => `${sq(x)}⋆${sq(y)} et ${sq(y)}⋆${sq(x)} valent tous deux ${sq(S3.at(x, y))}.`,
    hints: ['Les rotations commutent entre elles. Essaie une rotation et un retournement, ou deux retournements.'],
    after: 'C’est le plus petit groupe qui n’est pas commutatif. Retourner puis tourner, ce n’est pas tourner puis retourner.',
  },
  {
    id: 'IV.10', kind: 'problem', mode: 'orbit',
    title: 'Tourner le triangle',
    enunc: `Dans le groupe du triangle, calculer les puissances de ${sq('r')}, le tiers de tour, jusqu’à retrouver le neutre.`,
    law: S3, x: 'r', par: orderOf(S3, 'r') - 1,
    hints: ['Trois tiers de tour font un tour.'],
    after: `Les rotations ${list(S3, 'r')} forment un sous-groupe cyclique d’ordre 3 ; chaque retournement, avec ${sq('e')}, en forme un d’ordre 2.`,
  },
  {
    id: 'IV.11', kind: 'impossible', mode: 'pick', pick: 'element',
    title: 'Pas d’élément d’ordre 4',
    enunc: 'Dans le groupe du triangle, trouver un élément d’ordre 4… s’il existe.',
    law: S3,
    ok: ([x]) => orderOf(S3, x) === 4,
    why: ([x]) => `${sq(x)} est d’ordre ${orderOf(S3, x)} : ${list(S3, x)}.`,
    hints: ['Passe en revue les trois sortes d’éléments : le neutre, les rotations, les retournements.'],
    proof: [
      {
        say: `Le neutre ${sq('e')} est d’ordre…`,
        choices: [
          { html: '1', ok: true },
          { html: '0', why: `Sa première puissance est déjà ${sq('e')}.` },
        ],
        done: `${sq('e')} est d’ordre 1.`,
      },
      {
        say: `Les rotations ${sq('r')} et ${sq('r~')} sont d’ordre…`,
        choices: [
          { html: '3', ok: true },
          { html: '6', why: 'Trois tiers de tour font un tour complet.' },
        ],
        done: `${sq('r')} et ${sq('r~')} sont d’ordre 3.`,
      },
      {
        say: `Les retournements ${sq('y')}, ${sq('b')}, ${sq('k')} sont d’ordre…`,
        choices: [
          { html: '2', ok: true },
          { html: '3', why: 'Retourner deux fois, c’est revenir au départ : la diagonale de la table ne contient que le neutre pour eux.' },
        ],
        done: `${sq('y')}, ${sq('b')} et ${sq('k')} sont d’ordre 2.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun élément n’est d’ordre 4', ok: true },
          { html: 'un produit de deux éléments peut être d’ordre 4', why: 'Un produit de deux éléments est encore l’un des six éléments, et l’on vient de les passer tous en revue.' },
        ],
        done: 'Aucun élément du groupe du triangle n’est d’ordre 4.',
      },
    ],
    after: 'Les ordres trouvés, 1, 2 et 3, divisent tous 6, le nombre d’éléments du groupe. Ce n’est pas un hasard : c’est le théorème de Lagrange, au Livre V.',
  },
  {
    id: 'IV.12', kind: 'problem', mode: 'pick', pick: 'triple',
    title: 'Un carré latin qui n’est pas un groupe',
    enunc: `Cette table est un carré latin, ${sq('e')} y est neutre et chaque élément est son propre inverse. Pourtant, ce n’est pas un groupe : montrer qu’elle n’est pas associative en choisissant x, y, z (touche trois en-têtes) tels que (x⋆y)⋆z ≠ x⋆(y⋆z).`,
    law: LOOP,
    ok: ([x, y, z]) => { const s = bothSides(LOOP, x, y, z); return s.left !== s.right; },
    yes: ([x, y, z]) => { const s = bothSides(LOOP, x, y, z); return `${t(`(${x} ${y}) ${z}`)} = ${t(`${s.xy} ${z}`)} = ${sq(s.left)}, mais ${t(`${x} (${y} ${z})`)} = ${t(`${x} ${s.yz}`)} = ${sq(s.right)}.`; },
    why: ([x, y, z]) => { const s = bothSides(LOOP, x, y, z); return `Les deux côtés valent ${sq(s.left)}.`; },
    hints: [`Évite ${sq('e')} : avec le neutre, les deux côtés sont toujours égaux.`, 'Essaie trois éléments différents.'],
    after: 'Un carré latin avec un neutre s’appelle une <b>boucle</b>. Jusqu’à quatre éléments, toute boucle est un groupe ; à partir de cinq, il faut vérifier l’associativité. Ici, chaque carré est neutre et pourtant la loi n’est pas commutative : sans associativité, la proposition XIII du Livre I tombe.',
  },
];

export const NOTIONS4 = [
  ['Ordre d’un élément', 'Le nombre de ses puissances x, x², x³… avant de retrouver le neutre.'],
  ['Groupe cyclique', 'Un groupe engendré par un seul élément : ses puissances donnent tout.'],
  ['Groupe du triangle', 'Les six symétries d’un triangle : le plus petit groupe non commutatif.'],
];

export { Z4, Z6, KLEIN, S3 };
