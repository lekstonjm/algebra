// Livre VII : présentations de groupes.
//
// Des générateurs (des couleurs), leurs inverses (les mêmes, hachurées), et
// quelques relations : c'est assez pour définir un groupe. On reprend le
// moteur de réécriture du Livre I, où chaque relation devient un axiome.
// Les surfaces paraissent déjà : le tore (a⋆b = b⋆a), le plan projectif
// (a⋆a = e), la bouteille de Klein (a⋆b = b⋆a⁻¹). On finit en envoyant les
// générateurs dans une table : un morphisme est défini par leurs images,
// pourvu qu'elles vérifient les relations.
import { W } from '../term.js';
import { wordSVG, emptySVG } from '../glyph.js';
import { generated } from '../cayley.js';
import { S3 } from './book4.js';

const w = (s) => wordSVG(W(s));
const sq = (a) => wordSVG([a]);
const nil = emptySVG();

const FREE = [
  { id: 'I1', name: 'Inverse à droite', lhs: W('$x $x~'), rhs: W('') },
  { id: 'I2', name: 'Inverse à gauche', lhs: W('$x~ $x'), rhs: W('') },
];
const rel = (id, name, l, r) => ({ id, name, lhs: W(l), rhs: W(r) });

const TRIANGLE = [
  rel('R', 'Rotation', 'r r r', ''),
  rel('Y', 'Retournement', 'y y', ''),
  rel('T', 'Triangle', 'y r', 'r~ y'),
];

/** La forme réduite : on efface tous les couples voisins x x⁻¹. */
export function reduce(word) {
  const out = [];
  for (const a of word) {
    const last = out.at(-1);
    if (last && (last === a + '~' || a === last + '~')) out.pop(); else out.push(a);
  }
  return out;
}

/** Les relations du triangle, vérifiées par des images x (pour 🟥) et y (pour 🟨). */
function triangleIssue(x, y) {
  const T = S3, e = 'e';
  const x3 = T.at(T.at(x, x), x), y2 = T.at(y, y);
  const xi = T.elems.find((z) => T.at(x, z) === e);
  if (x3 !== e) return `${sq(x)}⋆${sq(x)}⋆${sq(x)} = ${sq(x3)}, et non ${sq(e)}`;
  if (y2 !== e) return `${sq(y)}⋆${sq(y)} = ${sq(y2)}, et non ${sq(e)}`;
  if (T.at(y, x) !== T.at(xi, y)) return `${sq(y)}⋆${sq(x)} = ${sq(T.at(y, x))}, mais ${sq(xi)}⋆${sq(y)} = ${sq(T.at(xi, y))}`;
  return null;
}

const span = (x, y) => generated(S3, [x, y]);

export const BOOK7 = [
  // ---------------------------------------------------------- le groupe libre
  {
    id: 'VII.1', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le groupe libre',
    enunc: `Deux couleurs, ${sq('r')} et ${sq('y')}, et leurs inverses hachurés. Seule règle : un carré suivi de son inverse s’efface. Les mots forment alors le <b>groupe libre</b> à deux générateurs. Montrer que ${w('r y y~ r~')} = ${nil}.`,
    rules: FREE,
    start: W('r y y~ r~'), goal: W(''), par: 2,
    hints: [`Efface d’abord le couple du milieu, ${w('y y~')}.`],
    after: 'Un mot et son inverse, lu à l’envers et hachuré, s’effacent : (x⋆y)⁻¹ = y⁻¹⋆x⁻¹, comme au Livre I.',
  },
  {
    id: 'VII.2', kind: 'impossible', mode: 'word', opts: { atomic: true },
    title: 'Rien ne commute',
    enunc: `Dans le groupe libre, montrer que ${w('r y')} = ${w('y r')}… si l’on peut.`,
    rules: FREE,
    start: W('r y'), goal: W('y r'), par: null,
    invariant: (t) => reduce(t).join(' '),
    hints: ['Les règles ne font qu’ajouter ou retirer un couple voisin x x⁻¹.', 'Efface tous ces couples : que reste-t-il ?'],
    proof: [
      {
        say: 'Effaçons d’un mot tous les couples voisins x x⁻¹, jusqu’à ce qu’il n’y en ait plus : c’est sa forme réduite. Un axiome, qui ajoute ou retire un tel couple…',
        choices: [
          { html: 'ne change pas la forme réduite', ok: true },
          { html: 'peut changer la forme réduite', why: 'Le couple ajouté ou retiré disparaît de toute façon quand on réduit.' },
        ],
        done: 'La forme réduite ne change pas au cours d’une déduction.',
      },
      {
        say: `La forme réduite de ${w('r y')} est ${w('r y')}, celle de ${w('y r')} est…`,
        choices: [
          { html: w('y r'), ok: true },
          { html: w('r y'), why: 'Il n’y a aucun couple à effacer : le mot est déjà réduit.' },
        ],
        done: `Les formes réduites ${w('r y')} et ${w('y r')} sont différentes.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: `${w('r y')} et ${w('y r')} sont deux éléments différents`, ok: true },
          { html: 'il manque une règle pour le montrer', why: 'On démontre ici qu’aucune déduction n’y arrive avec ces règles-là.' },
        ],
        done: `Dans le groupe libre, ${w('r y')} ≠ ${w('y r')}.`,
      },
    ],
    after: 'Chaque élément du groupe libre a une seule forme réduite. C’est le groupe le plus « libre » qui soit : aucune relation, sinon celles qu’exige un groupe.',
  },
  // ---------------------------------------------------------------- le tore
  {
    id: 'VII.3', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le tore',
    enunc: `Ajoutons une relation : ${w('r y')} = ${w('y r')}. Ce groupe est celui du <b>tore</b> : sur une bouée, faire le tour dans un sens puis dans l’autre ne dépend pas de l’ordre. Montrer que ${w('r y r~ y~')} = ${nil}.`,
    rules: [...FREE, rel('C', 'Tore', 'r y', 'y r')],
    start: W('r y r~ y~'), goal: W(''), par: 3,
    hints: [`Échange ${w('r y')}, puis efface.`],
    after: `Le mot ${w('r y r~ y~')} fait le tour du carré qu’on recolle pour obtenir le tore : ses bords, lus dans l’ordre, sont ${sq('r')}, ${sq('y')}, ${sq('r')} à l’envers, ${sq('y')} à l’envers.`,
  },
  {
    id: 'VII.4', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Les inverses aussi',
    enunc: `Dans le groupe du tore, la relation ne parle que de ${w('r y')}. Montrer que les inverses commutent aussi : ${w('r~ y')} = ${w('y r~')}.`,
    rules: [...FREE, rel('C', 'Tore', 'r y', 'y r')],
    start: W('r~ y'), goal: W('y r~'), par: 3,
    hints: [`Fais apparaître ${w('r r~')} à la fin, puis échange ${w('r y')}.`],
    after: 'Deux générateurs qui commutent font commuter tout le groupe : le groupe du tore est commutatif. C’est ℤ², les mots qui comptent les tours dans chaque sens.',
  },
  {
    id: 'VII.5', kind: 'impossible', mode: 'word', opts: { atomic: true },
    title: 'Le tore n’écrase rien',
    enunc: `Dans le groupe du tore, montrer que ${w('r')} = ${w('y')}… si l’on peut.`,
    rules: [...FREE, rel('C', 'Tore', 'r y', 'y r')],
    start: W('r'), goal: W('y'), par: null,
    invariant: (t) => t.filter((a) => a === 'r').length - t.filter((a) => a === 'r~').length,
    hints: [`Compte les ${sq('r')}, et retire les ${sq('r~')}.`],
    proof: [
      {
        say: `Comptons dans un mot les ${sq('r')}, moins les ${sq('r~')}. Effacer ou ajouter un couple x x⁻¹…`,
        choices: [
          { html: 'ne change pas ce compte', ok: true },
          { html: 'le change', why: `Un couple ${w('r r~')} compte 1 − 1 = 0 ; un couple ${w('y y~')} ne compte pas.` },
        ],
        done: 'Les axiomes d’inverse gardent le compte.',
      },
      {
        say: `Et la relation ${w('r y')} = ${w('y r')}…`,
        choices: [
          { html: 'garde aussi le compte', ok: true },
          { html: 'le change', why: `Les deux côtés ont chacun un ${sq('r')}.` },
        ],
        done: 'Le compte ne change jamais.',
      },
      {
        say: `${w('r')} compte 1. Et ${w('y')} ?`,
        choices: [
          { html: '0', ok: true },
          { html: '1', why: `Il n’y a pas de ${sq('r')} dans ${w('y')}.` },
        ],
        done: `${w('r')} compte 1, ${w('y')} compte 0.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: `${w('r')} ≠ ${w('y')}`, ok: true },
          { html: `${w('r')} = ${w('y')} avec une autre relation`, why: 'On démontre ce qui se passe avec ces règles-là.' },
        ],
        done: `Dans le groupe du tore, ${w('r')} ≠ ${w('y')}.`,
      },
    ],
    after: `Ce compte est un morphisme du groupe du tore vers ℤ : le nombre de tours dans le sens ${sq('r')}. Les deux tours du tore sont vraiment différents.`,
  },
  // ---------------------------------------------------- autres surfaces
  {
    id: 'VII.6', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le plan projectif',
    enunc: `Une seule couleur, et une relation : ${w('r r')} = ${nil}. C’est le groupe du <b>plan projectif</b>, qu’on obtient en recollant les bords opposés d’un disque. Montrer que ${w('r~')} = ${w('r')}.`,
    rules: [FREE[0], FREE[1], rel('P', 'Plan projectif', 'r r', '')],
    start: W('r~'), goal: W('r'), par: 2,
    hints: [`Fais apparaître ${w('r r')} à côté de ${sq('r~')}.`],
    after: 'Le groupe du plan projectif n’a que deux éléments : faire le tour deux fois revient à ne rien faire. C’est la proposition XIII du Livre I, « tout carré est neutre », à une seule couleur.',
  },
  {
    id: 'VII.7', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'La bouteille de Klein',
    enunc: `Relation : ${w('r y')} = ${w('y r~')}. C’est le groupe de la <b>bouteille de Klein</b> : passer par ${sq('y')} retourne le sens de ${sq('r')}. Montrer que ${w('y y')} commute avec ${sq('r')} : ${w('y y r')} = ${w('r y y')}.`,
    rules: [...FREE, rel('K', 'Bouteille', 'r y', 'y r~')],
    start: W('y y r'), goal: W('r y y'), par: 4,
    hints: [
      `Il faut faire passer ${sq('r')} de l’autre côté de deux ${sq('y')} : chaque passage le retourne.`,
      `Commence par écrire ${w('y r~ r y r')} : le ${sq('y')} du milieu devient ${w('r~ r y')}.`,
    ],
    after: `Retourné deux fois, le sens revient : faire deux fois le tour ${sq('y')} de la bouteille commute avec tout. Mais ${sq('r')} et ${sq('y')} ne commutent pas : la bouteille de Klein n’est pas un tore.`,
  },
  // ------------------------------------------------------------ le triangle
  {
    id: 'VII.8', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le triangle en trois relations',
    enunc: `Le groupe du triangle tient en trois relations : trois tiers de tour ne font rien (${w('r r r')} = ${nil}), deux retournements non plus (${w('y y')} = ${nil}), et ${w('y r')} = ${w('r~ y')}. Montrer que ${w('r y')} = ${w('y r~')}.`,
    rules: [...FREE, ...TRIANGLE],
    start: W('r y'), goal: W('y r~'), par: 3,
    hints: [`Fais apparaître ${w('y y')} devant, puis applique la relation du triangle au ${w('y r')} qui paraît.`],
    after: 'Les relations suffisent à calculer : tout le groupe tient dans trois lignes au lieu d’une table de 36 cases.',
  },
  {
    id: 'VII.9', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Retourner, tourner, deux fois',
    enunc: `Toujours avec les relations du triangle, montrer que ${w('y r y r')} = ${nil} : retourner puis tourner, deux fois de suite, ne fait rien.`,
    rules: [...FREE, ...TRIANGLE],
    start: W('y r y r'), goal: W(''), par: 3,
    hints: [`Le premier ${w('y r')} devient ${w('r~ y')}.`],
    after: `${w('y r')} est un retournement : il est d’ordre 2. Avec ces relations, tout mot se ramène à ${sq('y')} ou rien, suivi de ${sq('r')} zéro, une ou deux fois : six formes, les six éléments du groupe.`,
  },
  {
    id: 'VII.10', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le groupe de Klein',
    enunc: `Deux couleurs, chacune son propre inverse (${w('r r')} = ${nil}, ${w('y y')} = ${nil}), et qui commutent. Montrer que ${w('r y r y')} = ${nil}.`,
    rules: [...FREE, rel('R', 'Rouge', 'r r', ''), rel('Y', 'Jaune', 'y y', ''), rel('C', 'Échange', 'r y', 'y r')],
    start: W('r y r y'), goal: W(''), par: 3,
    hints: [`Échange le ${w('y r')} du milieu.`],
    after: `Quatre formes restent : rien, ${sq('r')}, ${sq('y')} et ${w('r y')}. C’est le groupe de Klein du Livre IV, retrouvé par une présentation.`,
  },
  // ------------------------------------------------ envoyer les générateurs
  {
    id: 'VII.11', kind: 'problem', mode: 'pick', pick: 'cell',
    title: 'Où envoyer les générateurs',
    enunc: `Pour définir un morphisme depuis une présentation, il suffit de choisir les images des générateurs, pourvu qu’elles vérifient les relations. Dans la table du groupe du triangle, touche une case : sa ligne donne l’image x de ${sq('r')}, sa colonne l’image y de ${sq('y')}. Il faut x⋆x⋆x = ${sq('e')}, y⋆y = ${sq('e')}, y⋆x = x⁻¹⋆y, et que x et y engendrent tout le groupe.`,
    law: S3,
    ok: ([x, y]) => !triangleIssue(x, y) && span(x, y).length === 6,
    yes: ([x, y]) => `${sq('r')} ↦ ${sq(x)}, ${sq('y')} ↦ ${sq(y)} : les trois relations sont vérifiées, et ces images engendrent les six éléments.`,
    why: ([x, y]) => {
      const issue = triangleIssue(x, y);
      if (issue) return `Une relation n’est pas vérifiée : ${issue}.`;
      return `Les relations sont vérifiées, mais ${sq(x)} et ${sq(y)} n’engendrent que ${span(x, y).length} élément${span(x, y).length > 1 ? 's' : ''}.`;
    },
    hints: ['x doit être une rotation, y un retournement.'],
    after: `Il y a six bons choix : deux rotations pour ${sq('r')}, trois retournements pour ${sq('y')}. Chacun définit un morphisme du groupe sur lui-même, qui le réarrange : un <b>automorphisme</b>.`,
  },
  {
    id: 'VII.12', kind: 'impossible', mode: 'pick', pick: 'cell',
    title: 'Pas de tore dans le triangle',
    enunc: `Le groupe du tore a pour relation ${w('r y')} = ${w('y r')}. Choisir dans la table du triangle des images x de ${sq('r')} (la ligne) et y de ${sq('y')} (la colonne) qui vérifient x⋆y = y⋆x et engendrent tout le groupe… si l’on peut.`,
    law: S3,
    ok: ([x, y]) => S3.at(x, y) === S3.at(y, x) && span(x, y).length === 6,
    why: ([x, y]) => (S3.at(x, y) !== S3.at(y, x)
      ? `${sq(x)}⋆${sq(y)} = ${sq(S3.at(x, y))} mais ${sq(y)}⋆${sq(x)} = ${sq(S3.at(y, x))} : la relation n’est pas vérifiée.`
      : `${sq(x)} et ${sq(y)} commutent, mais n’engendrent que ${span(x, y).length} élément${span(x, y).length > 1 ? 's' : ''}.`),
    hints: ['Deux éléments qui commutent engendrent un groupe commutatif.'],
    proof: [
      {
        say: 'Si x et y commutent, tous les mots qu’ils forment…',
        choices: [
          { html: 'commutent entre eux', ok: true },
          { html: 'peuvent ne pas commuter', why: 'Comme au tore (proposition IV) : deux générateurs qui commutent font commuter tout ce qu’ils engendrent.' },
        ],
        done: 'x et y engendreraient un groupe commutatif.',
      },
      {
        say: 'Le groupe du triangle est-il commutatif ?',
        choices: [
          { html: 'non', ok: true },
          { html: 'oui', why: 'Retourner puis tourner, ce n’est pas tourner puis retourner (Livre IV, proposition IX).' },
        ],
        done: 'Le groupe du triangle n’est pas commutatif.',
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: 'aucun choix ne vérifie la relation en engendrant tout le groupe', ok: true },
          { html: 'il faut prendre x = y', why: 'Alors x et y n’engendrent que les puissances de x.' },
        ],
        done: 'Il n’y a pas de morphisme surjectif du groupe du tore sur le groupe du triangle.',
      },
    ],
    after: 'Une présentation dit aussi ce qu’un groupe <i>ne peut pas</i> atteindre : le tore, commutatif, ne recouvre que des images commutatives. On retrouvera ces idées en topologie, avec le groupe fondamental.',
  },
];

export const NOTIONS7 = [
  ['Présentation', 'Des générateurs et des relations entre eux : les mots, à ces relations près, forment un groupe.'],
  ['Groupe libre', 'Le groupe présenté sans relation : chaque élément a une seule forme réduite.'],
  ['Groupe du tore', 'Deux générateurs qui commutent : ℤ², le groupe des tours qu’on fait sur une bouée.'],
];
