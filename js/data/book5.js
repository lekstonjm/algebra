// Livre V : sous-groupes.
//
// Deux mécaniques nouvelles :
//   mode 'subset'  choisir une partie de la table (en touchant ses en-têtes)
//                  qui soit un sous-groupe d'une taille donnée (sub.size,
//                  sub.sizes) ou une partie précise (sub.target) ;
//   mode 'cosets'  ranger le groupe en classes x⋆H, H étant donné.
// Elles mènent au théorème de Lagrange : les classes ont toutes autant
// d'éléments que H et ne se chevauchent pas, donc |H| divise |G|.
import { W, T, makeTable } from '../term.js';
import { wordSVG, treeSVG, setSVG } from '../glyph.js';
import { generated, coset, rcoset, powers } from '../cayley.js';
import { Z6, S3 } from './book4.js';

const t = (s) => treeSVG(T(s));
const sq = (a) => wordSVG([a]);
const bag = (S) => setSVG(S, { s: 16 });

/** Le groupe à cinq éléments : les cinquièmes de tour. */
const Z5 = makeTable('e r y b k', ['e r y b k', 'r y b k e', 'y b k e r', 'b k e r y', 'k e r y b']);

const FLIP = ['e', 'y'];

export const BOOK5 = [
  // ----------------------------------------------------------- choisir
  {
    id: 'V.1', kind: 'problem', mode: 'subset',
    title: 'Un groupe dans le groupe',
    enunc: `Un <b>sous-groupe</b> est une partie d’un groupe qui en est un à elle seule. Pour une partie finie, il suffit qu’elle soit <b>stable</b> : le produit de deux de ses éléments y reste. Dans le groupe des sixièmes de tour, choisir un sous-groupe à trois éléments.`,
    law: Z6, sub: { size: 3, text: 'un sous-groupe à trois éléments', short: 'un sous-groupe à 3 éléments' },
    par: 3,
    hints: ['Le neutre est dans tout sous-groupe : x⋆x⁻¹ y reste.', `Pense aux puissances de ${sq('y')} (Livre IV, proposition II).`],
    after: `C’est ${bag(powers(Z6, 'y'))}, les puissances de ${sq('y')} : les puissances d’un élément forment toujours un sous-groupe.`,
  },
  {
    id: 'V.2', kind: 'problem', mode: 'subset',
    title: 'Le demi-tour',
    enunc: 'Dans le même groupe, choisir un sous-groupe à deux éléments.',
    law: Z6, sub: { size: 2, text: 'un sous-groupe à deux éléments', short: 'un sous-groupe à 2 éléments' },
    par: 2,
    hints: ['Un sous-groupe à deux éléments : le neutre, et un élément qui est son propre inverse.'],
    after: `${bag(['e', 'b'])} : le demi-tour, fait deux fois, ne change rien.`,
  },
  {
    id: 'V.3', kind: 'problem', mode: 'subset',
    title: 'Le sous-groupe engendré',
    enunc: `Dans le groupe du triangle, choisir le plus petit sous-groupe qui contient ${sq('r')}, le tiers de tour.`,
    law: S3,
    sub: { target: generated(S3, ['r']), contains: ['r'], text: `le plus petit sous-groupe contenant ${sq('r')}`, short: 'le plus petit possible' },
    par: generated(S3, ['r']).length,
    hints: [`Il contient ${sq('r')}, donc ${sq('r')}⋆${sq('r')}, et le neutre.`],
    after: `Le plus petit sous-groupe contenant ${sq('r')} est l’ensemble de ses puissances : ${bag(generated(S3, ['r']))}. On dit qu’il est <b>engendré</b> par ${sq('r')}.`,
  },
  {
    id: 'V.4', kind: 'problem', mode: 'subset',
    title: 'Deux retournements',
    enunc: `Toujours dans le groupe du triangle, choisir le plus petit sous-groupe qui contient deux retournements, ${sq('y')} et ${sq('b')}.`,
    law: S3,
    sub: { target: generated(S3, ['y', 'b']), contains: ['y', 'b'], text: `le plus petit sous-groupe contenant ${sq('y')} et ${sq('b')}`, short: 'le plus petit possible' },
    par: generated(S3, ['y', 'b']).length,
    hints: [`${sq('y')}⋆${sq('b')} doit y être : lis-le dans la table.`, 'Et ainsi de suite, jusqu’à ce que la partie soit stable.'],
    after: 'Deux retournements engendrent tout le groupe : retourner autour d’un axe puis d’un autre, c’est tourner.',
  },
  // ------------------------------------------------------------ les classes
  {
    id: 'V.5', kind: 'problem', mode: 'subset',
    title: 'Une classe',
    enunc: `Soit H = ${bag(FLIP)} dans le groupe du triangle. La <b>classe</b> d’un élément x est x⋆H : tous les x⋆h, pour h dans H. Choisir la classe de ${sq('r')}.`,
    law: S3,
    sub: {
      H: FLIP, target: coset(S3, 'r', FLIP), text: `la classe de ${sq('r')}, ${sq('r')}⋆H`, short: `${sq('r')}⋆H`,
      hint: () => `ce n’est pas ${sq('r')}⋆H : lis la ligne de ${sq('r')} dans les colonnes éclairées.`,
    },
    par: 2,
    hints: [`${sq('r')}⋆H contient ${sq('r')}⋆${sq('e')} et ${sq('r')}⋆${sq('y')}.`],
    after: 'Une classe n’est pas un sous-groupe en général (le neutre n’y est pas), mais elle a autant d’éléments que H : deux x⋆h différents viennent de deux h différents.',
  },
  {
    id: 'V.6', kind: 'problem', mode: 'cosets',
    title: 'Ranger en classes',
    enunc: `Dans le groupe des sixièmes de tour, soit H = ${bag(powers(Z6, 'y'))}. Ranger tous les éléments du groupe dans leurs classes x⋆H.`,
    law: Z6, H: powers(Z6, 'y').slice().sort((a, b) => Z6.elems.indexOf(a) - Z6.elems.indexOf(b)),
    par: 6,
    hints: ['H est lui-même une classe : celle du neutre.', `Puis prends un élément qui n’y est pas, ${sq('r')} par exemple, et lis sa ligne dans les colonnes éclairées.`],
    after: 'Deux classes, de trois éléments chacune : le groupe est coupé en deux moitiés égales, les tours pairs et les tours impairs.',
  },
  {
    id: 'V.7', kind: 'problem', mode: 'cosets',
    title: 'Les classes du triangle',
    enunc: `Dans le groupe du triangle, soit H = ${bag(FLIP)}. Ranger tous les éléments dans leurs classes x⋆H.`,
    law: S3, H: FLIP,
    par: 6,
    hints: ['Chaque classe a deux éléments.', 'Une classe se lit sur une ligne de la table, dans les colonnes éclairées.'],
    after: 'Trois classes de deux éléments. Les classes ne se chevauchent jamais, et elles ont toutes la taille de H : c’est le cœur du théorème de Lagrange.',
  },
  {
    id: 'V.8', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'À gauche, à droite',
    enunc: `On peut aussi multiplier de l’autre côté : la classe à droite de x est H⋆x. Avec H = ${bag(FLIP)} dans le groupe du triangle, trouver un élément x dont la classe à gauche x⋆H n’est pas sa classe à droite H⋆x.`,
    law: S3,
    ok: ([x]) => coset(S3, x, FLIP).join() !== rcoset(S3, FLIP, x).join(),
    yes: ([x]) => `${sq(x)}⋆H = ${bag(coset(S3, x, FLIP))}, mais H⋆${sq(x)} = ${bag(rcoset(S3, FLIP, x))}.`,
    why: ([x]) => `${sq(x)}⋆H et H⋆${sq(x)} valent tous deux ${bag(coset(S3, x, FLIP))}.`,
    hints: ['Les éléments de H ne conviennent pas : leurs deux classes valent H.', 'Essaie une rotation.'],
    after: 'Dans un groupe commutatif, les deux classes sont toujours égales. Ici non : le sous-groupe H n’est pas <b>distingué</b>, une notion qui reviendra au Livre VI.',
  },
  {
    id: 'V.9', kind: 'theorem', mode: 'tree',
    title: 'Deux classes qui se touchent',
    enunc: `Si deux classes ${sq('r')}⋆H et ${sq('b')}⋆H ont un élément commun, il s’écrit ${t('r y')} = ${t('b k')}, avec ${sq('y')} et ${sq('k')} dans H. Montrer qu’alors ${sq('b')} = ${t('r (y k~)')} : ${sq('b')} est dans ${sq('r')}⋆H, et les deux classes sont égales.`,
    rules: [
      { id: 'H', name: 'Élément commun', lhs: T('r y'), rhs: T('b k') },
      { id: 'A', name: 'Associativité', lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') },
      { id: 'N2', name: 'Neutre à droite', lhs: T('$x e'), rhs: '$x' },
      { id: 'I2', name: 'Inverse à droite', lhs: T('$x $x~'), rhs: 'e' },
    ],
    start: 'b', goal: T('r (y k~)'), par: 5,
    hints: [`Fais apparaître ${t('b (k k~)')}.`, 'Regroupe, reconnais l’élément commun, puis regroupe de nouveau.'],
    after: `Comme ${t('y k~')} est dans H, ${sq('b')} est dans ${sq('r')}⋆H. Deux classes sont donc égales ou sans élément commun : elles découpent le groupe sans se chevaucher.`,
  },
  // ---------------------------------------------------------------- Lagrange
  {
    id: 'V.10', kind: 'impossible', mode: 'subset',
    title: 'Le théorème de Lagrange',
    enunc: 'Dans le groupe du triangle, à six éléments, choisir un sous-groupe à quatre éléments… si l’on peut.',
    law: S3, sub: { size: 4, text: 'un sous-groupe à quatre éléments', short: 'un sous-groupe à 4 éléments' },
    par: null,
    hints: ['Pense aux classes d’un tel sous-groupe.'],
    proof: [
      {
        say: 'Si H avait quatre éléments, chacune de ses classes x⋆H en aurait…',
        choices: [
          { html: 'quatre aussi', ok: true },
          { html: 'n’importe quel nombre', why: 'Deux x⋆h différents viennent de deux h différents (proposition V).' },
        ],
        done: 'Chaque classe aurait quatre éléments.',
      },
      {
        say: 'Les classes, elles…',
        choices: [
          { html: 'couvrent le groupe sans se chevaucher', ok: true },
          { html: 'peuvent se chevaucher', why: 'Deux classes qui se touchent sont égales (proposition IX).' },
        ],
        done: 'Les classes découpent le groupe sans se chevaucher.',
      },
      {
        say: 'Six éléments rangés en paquets de quatre, c’est…',
        choices: [
          { html: 'impossible : 4 ne divise pas 6', ok: true },
          { html: 'possible, avec un paquet de deux', why: 'Toutes les classes ont la même taille.' },
        ],
        done: 'Il faudrait que 4 divise 6.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun sous-groupe n’a quatre éléments', ok: true },
          { html: 'il faut un groupe plus grand', why: 'On cherche dans ce groupe-ci : la conclusion porte sur lui.' },
        ],
        done: 'Le groupe du triangle n’a pas de sous-groupe à quatre éléments.',
      },
    ],
    after: '<b>Théorème de Lagrange</b> : dans un groupe fini, le nombre d’éléments d’un sous-groupe divise celui du groupe.',
  },
  {
    id: 'V.11', kind: 'impossible', mode: 'subset',
    title: 'Un groupe sans sous-groupe propre',
    enunc: `Voici le groupe des cinquièmes de tour. Choisir un sous-groupe autre que ${bag(['e'])} et le groupe tout entier… si l’on peut.`,
    law: Z5, sub: { sizes: [2, 3, 4], text: 'un sous-groupe propre : ni le neutre seul, ni tout le groupe', short: 'un sous-groupe propre' },
    par: null,
    hints: ['Applique le théorème de Lagrange.'],
    proof: [
      {
        say: 'D’après Lagrange, le nombre d’éléments d’un sous-groupe divise…',
        choices: [
          { html: '5', ok: true },
          { html: '6', why: 'Ce groupe-ci a cinq éléments.' },
        ],
        done: 'Le nombre d’éléments d’un sous-groupe divise 5.',
      },
      {
        say: 'Les diviseurs de 5 sont…',
        choices: [
          { html: '1 et 5', ok: true },
          { html: '1, 2 et 5', why: '2 ne divise pas 5.' },
        ],
        done: '5 est premier : ses seuls diviseurs sont 1 et 5.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'les seuls sous-groupes sont le neutre seul et le groupe entier', ok: true },
          { html: 'il y a un sous-groupe à deux éléments', why: '2 ne divise pas 5.' },
        ],
        done: 'Ce groupe n’a pas de sous-groupe propre.',
      },
    ],
    after: 'Un groupe dont le nombre d’éléments est premier n’a pas de sous-groupe propre.',
  },
  {
    id: 'V.12', kind: 'problem', mode: 'orbit',
    title: 'L’ordre divise',
    enunc: `Dans le groupe des cinquièmes de tour, calculer les puissances de ${sq('y')}. Avant de commencer : combien en trouveras-tu ?`,
    law: Z5, x: 'y', par: powers(Z5, 'y').length - 1,
    hints: ['Les puissances de x forment un sous-groupe : son nombre d’éléments divise 5.'],
    after: 'L’ordre d’un élément est le nombre d’éléments du sous-groupe qu’il engendre : il divise donc l’ordre du groupe. Ici, tout élément autre que le neutre est d’ordre 5 et engendre le groupe entier.',
  },
];

export const NOTIONS5 = [
  ['Sous-groupe', 'Une partie d’un groupe qui en est un à elle seule ; une partie finie l’est dès qu’elle est stable par ⋆.'],
  ['Classe', 'Pour un sous-groupe H, la classe de x est x⋆H. Les classes découpent le groupe en paquets de même taille.'],
  ['Théorème de Lagrange', 'Dans un groupe fini, le nombre d’éléments d’un sous-groupe divise celui du groupe.'],
];
