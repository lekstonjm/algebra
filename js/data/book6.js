// Livre VI : morphismes et quotients.
//
// Un morphisme recolorie un groupe dans un autre en respectant les règles :
// f(x⋆y) = f(x)⋆f(y). On le dessine dans une grille (mode 'grid', avec
// grid.hom = { G, H }), comme les applications du Livre II. Son noyau est un
// sous-groupe distingué (mode 'subset', sub.normal), et l'on calcule dans le
// quotient par des classes (mode 'table', fill.expect). Le livre finit sur
// ℤ/3ℤ, né des mots d'une seule couleur.
import { W, makeTable } from '../term.js';
import { wordSVG, setSVG, gridSVG, emptySVG } from '../glyph.js';
import { coset } from '../cayley.js';
import { cell } from '../grid.js';
import { Z6, S3 } from './book4.js';

const sq = (a) => wordSVG([a]);
const w = (s) => wordSVG(W(s));
const bag = (S) => setSVG(S, { s: 16 });
const nil = emptySVG();

/** Les tiers de tour : 🟥 un tiers, 🟥 hachuré deux. */
const C3 = makeTable('e r r~', ['e r r~', 'r r~ e', 'r~ e r']);
/** Le groupe à deux éléments : ne rien faire, ou retourner. */
const C2 = makeTable('e b', ['e b', 'b e']);

/** Les cases d'une application donnée par ses images { x: f(x) }. */
const cellsOf = (rows, cols, f) => rows.map((a, i) => cell(i, cols.indexOf(f[a])));
/** Les cases interdites qui imposent f(x) = y. */
const force = (rows, cols, x, y) => cols.filter((b) => b !== y).map((b) => cell(rows.indexOf(x), cols.indexOf(b)));

/** Compter les sixièmes de tour à trois près : 0, 1, 2, 0, 1, 2. */
const MOD3 = { e: 'e', r: 'r', y: 'r~', b: 'e', 'y~': 'r', 'r~': 'r~' };
/** Le signe : les rotations gardent le triangle à l'endroit, les retournements le retournent. */
const SIGN = { e: 'e', r: 'e', 'r~': 'e', y: 'b', b: 'b', k: 'b' };

const H2 = ['e', 'y'];
const Kb = ['e', 'b'];

export const BOOK6 = [
  // ------------------------------------------------------------ morphismes
  {
    id: 'VI.1', kind: 'problem', mode: 'grid',
    title: 'Recolorier en respectant les règles',
    enunc: `Un <b>morphisme</b> f d’un groupe dans un autre respecte les lois : f(x⋆y) = f(x)⋆f(y). Dessiner un morphisme des sixièmes de tour vers les tiers de tour ${bag(C3.elems)}, qui envoie ${sq('r')} sur ${sq('r')}. Les cases hachurées sont interdites.`,
    grid: {
      rows: Z6.elems, cols: C3.elems, goal: 'map', hom: { G: Z6, H: C3 },
      forbidden: force(Z6.elems, C3.elems, 'r', 'r'),
      text: 'un morphisme : une image par ligne, et f(x⋆y) = f(x)⋆f(y)', short: 'un morphisme',
    },
    par: 6,
    hints: [`f(${sq('e')}) est le neutre : f(${sq('e')}) = f(${sq('e')}⋆${sq('e')}) = f(${sq('e')})⋆f(${sq('e')}).`, `f(${sq('y')}) = f(${sq('r')}⋆${sq('r')}) = ${sq('r')}⋆${sq('r')}.`],
    after: 'Ce morphisme compte les sixièmes de tour à trois près : deux sixièmes de tour font un tiers de tour, à la place d’un sixième. Un morphisme est déterminé par l’image d’un générateur.',
  },
  {
    id: 'VI.2', kind: 'problem', mode: 'subset',
    title: 'Le noyau',
    enunc: `Le <b>noyau</b> d’un morphisme est l’ensemble des éléments envoyés sur le neutre. Choisir le noyau du morphisme f de la proposition précédente.`,
    law: Z6,
    shows: [{ name: 'f', html: gridSVG(Z6.elems, C3.elems, cellsOf(Z6.elems, C3.elems, MOD3), { s: 18 }) }],
    sub: { target: Kb, text: 'le noyau de f', short: 'le noyau', hint: () => 'ce n’est pas le noyau : regarde, dans la grille de f, les lignes cochées dans la colonne du neutre.' },
    par: 2,
    hints: [`Dans la grille de f, cherche les cases cochées dans la colonne de ${sq('e')}.`],
    after: `Le noyau ${bag(Kb)} est un sous-groupe. Deux éléments ont la même image exactement quand ils sont dans la même classe du noyau.`,
  },
  {
    id: 'VI.3', kind: 'problem', mode: 'grid',
    title: 'Un morphisme injectif',
    enunc: `Dessiner un morphisme <i>injectif</i> des tiers de tour vers les sixièmes de tour, qui envoie ${sq('r')} sur ${sq('y')}.`,
    grid: {
      rows: C3.elems, cols: Z6.elems, goal: 'injective', hom: { G: C3, H: Z6 },
      forbidden: force(C3.elems, Z6.elems, 'r', 'y'),
      text: 'un morphisme injectif', short: 'un morphisme injectif',
    },
    par: 3,
    hints: ['Un tiers de tour, ce sont deux sixièmes de tour.'],
    after: 'Son noyau ne contient que le neutre : un morphisme est injectif exactement quand son noyau est réduit au neutre. Les tiers de tour sont ainsi un sous-groupe des sixièmes.',
  },
  {
    id: 'VI.4', kind: 'problem', mode: 'grid',
    title: 'Le signe',
    enunc: `Dessiner un morphisme du groupe du triangle vers le groupe à deux éléments ${bag(C2.elems)}, qui envoie le retournement ${sq('y')} sur ${sq('b')}.`,
    grid: {
      rows: S3.elems, cols: C2.elems, goal: 'map', hom: { G: S3, H: C2 },
      forbidden: force(S3.elems, C2.elems, 'y', 'b'),
      text: 'un morphisme : une image par ligne, et f(x⋆y) = f(x)⋆f(y)', short: 'un morphisme',
    },
    par: 6,
    hints: [`Les rotations sont des produits de deux retournements : ${sq('b')}⋆${sq('b')} = ${sq('e')}.`],
    after: 'C’est le <b>signe</b> : il dit si l’on a retourné le triangle ou non. Un nombre pair de retournements le laisse à l’endroit.',
  },
  {
    id: 'VI.5', kind: 'problem', mode: 'subset',
    title: 'Le noyau du signe',
    enunc: 'Choisir le noyau du signe : les éléments du groupe du triangle qui ne le retournent pas.',
    law: S3,
    shows: [{ name: 'signe', html: gridSVG(S3.elems, C2.elems, cellsOf(S3.elems, C2.elems, SIGN), { s: 18 }) }],
    sub: { target: ['e', 'r', 'r~'], text: 'le noyau du signe', short: 'le noyau', hint: () => 'ce n’est pas le noyau : regarde la colonne du neutre dans la grille du signe.' },
    par: 3,
    hints: ['Ce sont les rotations, et le neutre.'],
    after: 'Les rotations forment le noyau du signe.',
  },
  // -------------------------------------------------------------- distingués
  {
    id: 'VI.6', kind: 'problem', mode: 'subset',
    title: 'Un sous-groupe distingué',
    enunc: `Un sous-groupe H est <b>distingué</b> quand il contient tous ses <b>conjugués</b> x⋆h⋆x⁻¹. Dans le groupe du triangle, choisir un sous-groupe distingué à trois éléments.`,
    law: S3, sub: { size: 3, normal: true, text: 'un sous-groupe distingué à trois éléments', short: 'un distingué à 3 éléments' },
    par: 3,
    hints: ['Un noyau est toujours distingué.'],
    after: 'Un noyau est toujours distingué : si f(h) est le neutre, f(x⋆h⋆x⁻¹) = f(x)⋆f(x)⁻¹ aussi. Pour un sous-groupe distingué, les classes à gauche et à droite coïncident.',
  },
  {
    id: 'VI.7', kind: 'impossible', mode: 'subset',
    title: 'Un retournement n’est pas distingué',
    enunc: 'Dans le groupe du triangle, choisir un sous-groupe distingué à deux éléments… si l’on peut.',
    law: S3, sub: { size: 2, normal: true, text: 'un sous-groupe distingué à deux éléments', short: 'un distingué à 2 éléments' },
    par: null,
    hints: [`Les sous-groupes à deux éléments sont ${bag(['e', 'y'])}, ${bag(['e', 'b'])} et ${bag(['e', 'k'])}. Conjugue par ${sq('r')}.`],
    proof: [
      {
        say: 'Un sous-groupe à deux éléments contient le neutre et…',
        choices: [
          { html: 'un retournement', ok: true },
          { html: 'une rotation', why: `Une rotation est d’ordre 3 : ${bag(['e', 'r'])} n’est pas stable.` },
        ],
        done: `C’est ${bag(['e', 'y'])}, ${bag(['e', 'b'])} ou ${bag(['e', 'k'])}.`,
      },
      {
        say: `Conjuguer un retournement par ${sq('r')}, c’est tourner, retourner, puis tourner en arrière. On obtient…`,
        choices: [
          { html: 'un autre retournement', ok: true },
          { html: 'le même retournement', why: `Lis la table : ${sq('r')}⋆${sq('y')}⋆${sq('r~')} = ${sq(S3.at(S3.at('r', 'y'), 'r~'))}.` },
        ],
        done: `${sq('r')}⋆${sq('y')}⋆${sq('r~')} = ${sq(S3.at(S3.at('r', 'y'), 'r~'))} : l’axe a tourné d’un tiers de tour.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun sous-groupe à deux éléments n’est distingué', ok: true },
          { html: `${bag(['e', 'y'])} est distingué`, why: `Son conjugué par ${sq('r')} en sort.` },
        ],
        done: 'Le groupe du triangle n’a pas de sous-groupe distingué à deux éléments.',
      },
    ],
    after: 'Ce sont les axes qui ne sont pas distingués : tourner le triangle déplace l’axe d’un retournement.',
  },
  {
    id: 'VI.8', kind: 'impossible', mode: 'grid',
    title: 'Une image commutative',
    enunc: 'Dessiner un morphisme <i>surjectif</i> des sixièmes de tour sur le groupe du triangle… si l’on peut.',
    grid: { rows: Z6.elems, cols: S3.elems, goal: 'surjective', hom: { G: Z6, H: S3 }, text: 'un morphisme surjectif', short: 'un morphisme surjectif' },
    par: null,
    hints: ['Les sixièmes de tour commutent entre eux. Et leurs images ?'],
    proof: [
      {
        say: 'Dans le groupe des sixièmes de tour, x⋆y et y⋆x…',
        choices: [
          { html: 'sont toujours égaux', ok: true },
          { html: 'peuvent différer', why: 'Sa table est symétrique : tourner puis tourner, dans un ordre ou dans l’autre, revient au même.' },
        ],
        done: 'Le groupe des sixièmes de tour est commutatif.',
      },
      {
        say: 'Pour un morphisme f, f(x)⋆f(y) = f(x⋆y) = f(y⋆x) = f(y)⋆f(x). Les images…',
        choices: [
          { html: 'commutent entre elles', ok: true },
          { html: 'ne commutent pas forcément', why: 'Le calcul vient de le montrer, pour toutes les images.' },
        ],
        done: 'L’image d’un groupe commutatif est commutative.',
      },
      {
        say: 'Si f était surjectif, tout le groupe du triangle serait une image, donc…',
        choices: [
          { html: 'commutatif, ce qu’il n’est pas', ok: true },
          { html: 'plus petit', why: 'Surjectif veut dire que tout le groupe du triangle est atteint.' },
        ],
        done: 'Le groupe du triangle n’est pas commutatif (Livre IV, proposition IX).',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun morphisme surjectif n’existe', ok: true },
          { html: 'il en faut un injectif', why: 'Six éléments vers six éléments : injectif et surjectif, c’est ici la même chose.' },
        ],
        done: 'Il n’y a pas de morphisme surjectif des sixièmes de tour sur le groupe du triangle.',
      },
    ],
    after: 'Les deux groupes ont six éléments, mais pas la même table : ils ne sont pas <b>isomorphes</b>.',
  },
  // -------------------------------------------------------------- quotients
  {
    id: 'VI.9', kind: 'problem', mode: 'pick', pick: 'element',
    title: 'Un quotient qui ne marche pas',
    enunc: `Avec H = ${bag(H2)} dans le groupe du triangle, peut-on composer des classes ? La classe de ${sq('r')} est ${bag(coset(S3, 'r', H2))}, et ${sq('r')}⋆${sq('r')} est dans la classe ${bag(coset(S3, S3.at('r', 'r'), H2))}. Trouver un autre élément x de la classe de ${sq('r')} tel que x⋆${sq('r')} tombe dans une autre classe.`,
    law: S3,
    ok: ([x]) => coset(S3, 'r', H2).includes(x) && coset(S3, S3.at(x, 'r'), H2).join() !== coset(S3, S3.at('r', 'r'), H2).join(),
    yes: ([x]) => `${sq(x)}⋆${sq('r')} = ${sq(S3.at(x, 'r'))}, dans la classe ${bag(coset(S3, S3.at(x, 'r'), H2))}, et non ${bag(coset(S3, S3.at('r', 'r'), H2))}.`,
    why: ([x]) => (coset(S3, 'r', H2).includes(x)
      ? `${sq(x)}⋆${sq('r')} = ${sq(S3.at(x, 'r'))}, dans la même classe que ${sq('r')}⋆${sq('r')}.`
      : `${sq(x)} n’est pas dans la classe de ${sq('r')}.`),
    hints: [`La classe de ${sq('r')} n’a que deux éléments.`],
    after: 'Le produit de deux classes dépendrait de l’élément choisi pour les représenter : on ne peut pas composer les classes d’un sous-groupe qui n’est pas distingué.',
  },
  {
    id: 'VI.10', kind: 'problem', mode: 'table',
    title: 'La table du quotient',
    enunc: `Le noyau K = ${bag(Kb)} est distingué : on peut composer ses classes. Chacune est représentée par un élément : ${sq('e')} pour ${bag(coset(Z6, 'e', Kb))}, ${sq('r')} pour ${bag(coset(Z6, 'r', Kb))}, ${sq('y')} pour ${bag(coset(Z6, 'y', Kb))}. Compléter la table du <b>quotient</b> : chaque case donne la classe du produit.`,
    fill: {
      elems: W('e r y'), goals: [], neutral: 'e',
      given: ['e r y', 'r . .', 'y . .'],
      expect: ['e r y', 'r y e', 'y e r'],
      note: `Les classes : ${sq('e')} = ${bag(coset(Z6, 'e', Kb))}, ${sq('r')} = ${bag(coset(Z6, 'r', Kb))}, ${sq('y')} = ${bag(coset(Z6, 'y', Kb))}.`,
      why: (x, y, c) => `${sq(x)}⋆${sq(y)} = ${sq(Z6.at(x, y))} n’est pas dans la classe de ${sq(c)}`,
    },
    par: 4,
    hints: [`${sq('r')}⋆${sq('y')} = ${sq('b')}, qui est dans la classe de ${sq('e')}.`],
    after: 'C’est la table des tiers de tour : le quotient par le noyau de f est l’image de f. C’est le <b>théorème d’isomorphisme</b>.',
  },
  {
    id: 'VI.11', kind: 'problem', mode: 'table',
    title: 'Le quotient du triangle',
    enunc: `Les rotations R = ${bag(['e', 'r', 'r~'])} forment un sous-groupe distingué du groupe du triangle. Ses deux classes sont représentées par ${sq('e')} et ${sq('y')}. Écrire toute la table du quotient.`,
    fill: {
      elems: W('e y'), goals: [], neutral: 'e',
      given: ['. .', '. .'],
      expect: ['e y', 'y e'],
      note: `Les classes : ${sq('e')} = ${bag(coset(S3, 'e', ['e', 'r', 'r~']))}, ${sq('y')} = ${bag(coset(S3, 'y', ['e', 'r', 'r~']))}.`,
      why: (x, y, c) => `${sq(x)}⋆${sq(y)} = ${sq(S3.at(x, y))} n’est pas dans la classe de ${sq(c)}`,
    },
    par: 4,
    hints: ['Deux retournements font une rotation.'],
    after: 'Le quotient par les rotations ne garde que « retourné ou non » : c’est le signe, encore une fois. Le quotient par un noyau est toujours l’image du morphisme.',
  },
  {
    id: 'VI.12', kind: 'theorem', mode: 'word',
    title: 'Compter à trois près',
    enunc: `Les mots d’une seule couleur sont les entiers : ${w('r r r')} est 3, ${w('r~ r~')} est −2, et ${w('r r~')} s’efface. Ajoutons l’axiome ${w('r r r')} = ${nil} : on compte à trois près, c’est le quotient <b>ℤ/3ℤ</b>. Montrer que ${w('r r r r r')} = ${w('r~')}.`,
    rules: [
      { id: 'I', name: 'Inverse', lhs: W('r r~'), rhs: W('') },
      { id: 'T', name: 'Trois', lhs: W('r r r'), rhs: W('') },
    ],
    start: W('r r r r r'), goal: W('r~'), par: 3,
    hints: ['Efface trois carrés.', `Il en reste deux : fais apparaître ${w('r r~')} pour en avoir trois.`],
    after: 'Dans ℤ/3ℤ, 5 = 2 = −1. ℤ est le groupe des mots d’une couleur, ℤ/3ℤ son quotient par les multiples de 3 : ses éléments sont les tiers de tour.',
  },
];

export const NOTIONS6 = [
  ['Morphisme', 'Une application f entre deux groupes qui respecte les lois : f(x⋆y) = f(x)⋆f(y).'],
  ['Noyau', 'Les éléments envoyés sur le neutre. C’est un sous-groupe distingué.'],
  ['Sous-groupe distingué', 'Un sous-groupe qui contient tous ses conjugués x⋆h⋆x⁻¹ ; on peut alors composer ses classes.'],
  ['Quotient', 'Le groupe des classes d’un sous-groupe distingué. Le quotient par un noyau est l’image du morphisme.'],
];
