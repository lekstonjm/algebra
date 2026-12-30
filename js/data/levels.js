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
import { BOOK2, NOTIONS2 } from './book2.js';
import { BOOK3, NOTIONS3 } from './book3.js';
import { BOOK4, NOTIONS4 } from './book4.js';
import { BOOK5, NOTIONS5 } from './book5.js';

const w = (s) => wordSVG(W(s));
const t = (s) => treeSVG(T(s));
const nil = emptySVG();

const BOOK1 = [
  // ------------------------------------------------------- réécriture
  {
    id: 'I.1', kind: 'problem', mode: 'word',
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
  {
    id: 'I.6', kind: 'problem', mode: 'word',
    title: 'Trier les couleurs',
    enunc: `Un seul axiome : un ${w('b')} et un ${w('r')} voisins peuvent échanger leurs places. Ranger le mot ${w('b r b r')} pour obtenir ${w('r r b b')}, tous les rouges devant.`,
    rules: [
      { id: 'E', name: 'Échange', lhs: W('b r'), rhs: W('r b') },
    ],
    start: W('b r b r'), goal: W('r r b b'), par: 3,
    hints: [
      `Choisis un ${w('b r')} : l’échange en fait ${w('r b')}.`,
      'Chaque échange avance un rouge d’une place. Combien de places les rouges doivent-ils gagner en tout ?',
    ],
    after: 'Quand deux éléments peuvent toujours échanger leurs places, on dit qu’ils <b>commutent</b>.',
  },
  {
    id: 'I.7', kind: 'problem', mode: 'word',
    title: 'Le jeu du triangle',
    enunc: `Retour aux axiomes du tout premier mot. Changer ${w('b r')} en ${w('r b b')}. Il faudra peut-être d’abord <b>allonger</b> le mot : un axiome se lit aussi de droite à gauche.`,
    rules: [
      { id: 'A', name: 'Axiome A', lhs: W('r r'), rhs: [] },
      { id: 'B', name: 'Axiome B', lhs: W('b b b'), rhs: [] },
      { id: 'C', name: 'Axiome C', lhs: W('r b'), rhs: W('b b r') },
    ],
    start: W('b r'), goal: W('r b b'), par: 3,
    hints: [
      `Il manque un ${w('r')} au début : insère ${w('r r')} avant le mot (touche l’espace tout à gauche, puis l’axiome A).`,
      `Dans ${w('r r b r')}, le morceau ${w('r b')} du milieu devient ${w('b b r')} ; il reste alors deux ${w('r')} à effacer.`,
    ],
    after: `Ces trois axiomes décrivent les mouvements d’un triangle équilatéral : ${w('r')} le retourne, ${w('b')} le fait tourner d’un tiers de tour. On les retrouvera au Livre IV.`,
  },
  // ----------------------------------------------------- impossibilités
  {
    id: 'I.2', kind: 'impossible', mode: 'word',
    title: 'Ce qu’on ne peut pas déduire',
    enunc: `Avec ces trois axiomes, passer du mot ${w('r b')} au mot ${w('b')}… si l’on peut. Essaie un moment ; si tu soupçonnes que c’est impossible, démontre-le.`,
    rules: [
      { id: 'A', name: 'Axiome A', lhs: W('r b'), rhs: W('b r') },
      { id: 'B', name: 'Axiome B', lhs: W('r r'), rhs: [] },
      { id: 'C', name: 'Axiome C', lhs: W('b'), rhs: W('b b') },
    ],
    start: W('r b'), goal: W('b'), par: null,
    invariant: (t) => t.filter((a) => a === 'r').length % 2,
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
  {
    id: 'I.8', kind: 'impossible', mode: 'word',
    title: 'Le poids des couleurs',
    enunc: `Avec ces trois axiomes, passer du mot ${w('r')} au mot ${w('b')}… si l’on peut. La parité ne suffira pas cette fois : il faudra peser les carrés.`,
    rules: [
      { id: 'A', name: 'Axiome A', lhs: W('r r r'), rhs: [] },
      { id: 'B', name: 'Axiome B', lhs: W('b'), rhs: W('r r') },
      { id: 'C', name: 'Axiome C', lhs: W('r b'), rhs: W('b r') },
    ],
    start: W('r'), goal: W('b'), par: null,
    invariant: (t) => (t.filter((a) => a === 'r').length + 2 * t.filter((a) => a === 'b').length) % 3,
    hints: [
      `Un ${w('b')} vaut deux ${w('r')} (axiome B). Donne à chaque carré un poids.`,
      'L’axiome A retire trois rouges d’un coup : que devient le reste de la division du poids par 3 ?',
    ],
    proof: [
      {
        say: 'Cherchons un invariant. Lequel ?',
        choices: [
          { html: 'la longueur du mot', why: `Non : l’axiome B (${w('b')} = ${w('r r')}) la change.` },
          { html: `le nombre de ${w('r')}`, why: 'Non : l’axiome A le change de 3, et B de 2.' },
          { html: `le poids, où ${w('r')} pèse 1 et ${w('b')} pèse 2, compté à 3 près`, ok: true },
        ],
        done: `Pesons : ${w('r')} pèse 1, ${w('b')} pèse 2, et l’on ne garde que le reste de la division par 3.`,
      },
      {
        say: `Axiome A : ${w('r r r')} = ${nil}. Le poids…`,
        choices: [
          { html: 'change de 3, donc garde le même reste', ok: true },
          { html: 'ne change pas', why: 'Trois rouges pèsent 3, le mot vide 0.' },
          { html: 'change de 1', why: 'Trois rouges pèsent 3.' },
        ],
        done: 'A change le poids de 3 : le reste ne bouge pas.',
      },
      {
        say: `Axiome B : ${w('b')} = ${w('r r')}. Le poids…`,
        choices: [
          { html: 'ne change pas', ok: true },
          { html: 'change de 1', why: `${w('b')} pèse 2, et ${w('r r')} aussi.` },
        ],
        done: 'B ne change pas le poids.',
      },
      {
        say: `Axiome C : ${w('r b')} = ${w('b r')}. Le poids…`,
        choices: [
          { html: 'ne change pas', ok: true },
          { html: 'change de 1', why: 'Ce sont les mêmes carrés, dans un autre ordre.' },
        ],
        done: 'C ne change pas le poids.',
      },
      {
        say: `Le reste est donc un invariant. Celui de ${w('r')} vaut…`,
        choices: [
          { html: '1', ok: true },
          { html: '2', why: `${w('r')} pèse 1.` },
          { html: '0', why: `${w('r')} pèse 1.` },
        ],
        done: `${w('r')} a pour reste 1…`,
      },
      {
        say: `… et celui de ${w('b')} vaut…`,
        choices: [
          { html: '2', ok: true },
          { html: '1', why: `${w('b')} pèse 2.` },
        ],
        done: `… mais ${w('b')} a pour reste 2.`,
      },
      {
        say: 'Conclusion :',
        choices: [
          { html: `aucune déduction ne mène de ${w('r')} à ${w('b')}`, ok: true },
          { html: `on peut, en passant par ${w('r r r r')}`, why: `${w('r r r r')} pèse 4, de reste 1 : comme ${w('r')}.` },
        ],
        done: `Aucune déduction ne mène de ${w('r')} à ${w('b')}.`,
      },
    ],
    after: 'Compter « à 3 près », c’est calculer dans ℤ/3ℤ. Le poids envoie chaque mot sur un reste, et respecte les axiomes : c’est un premier <b>morphisme</b>.',
  },
  // ------------------------------------------------------- parenthèses
  {
    id: 'I.3', kind: 'theorem', mode: 'tree',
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
    after: 'Avec quatre éléments, les cadres se déplacent à volonté. En va-t-il de même avec plus d’éléments ?',
  },
  {
    id: 'I.9', kind: 'theorem', mode: 'tree',
    title: 'Échanger et regrouper',
    enunc: `La loi est maintenant aussi <b>commutative</b> : ${t('$x $y')} = ${t('$y $x')}, quels que soient les jokers. Montrer que ${t('(r y) b')} = ${t('(b y) r')}.`,
    rules: [
      { id: 'As', name: 'Associativité', lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') },
      { id: 'Co', name: 'Commutativité', lhs: T('$x $y'), rhs: T('$y $x') },
    ],
    start: T('(r y) b'), goal: T('(b y) r'), par: 3,
    hints: [
      `Le but finit par ${t('r')} : il faut l’isoler. Commence par regrouper ${t('y')} et ${t('b')} (associativité).`,
      `Retourne ensuite le grand cadre pour envoyer ${t('r')} à droite, puis retourne le petit.`,
    ],
    after: 'Associative et commutative, une loi permet de ranger les éléments dans n’importe quel ordre, groupés comme on veut.',
  },
  {
    id: 'I.10', kind: 'theorem', mode: 'tree',
    title: 'Cinq carrés',
    enunc: `Toujours avec la seule associativité, montrer que ${t('(((r y) b) k) r')} = ${t('r (y (b (k r)))')}.`,
    rules: [
      { id: 'As', name: 'Associativité', lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') },
    ],
    start: T('(((r y) b) k) r'), goal: T('r (y (b (k r)))'), par: 3,
    hints: [
      'Comme à la proposition précédente sur l’associativité, ne choisis que le grand cadre.',
      'Chaque coup fait passer un carré du côté droit. Avec cinq carrés, il en faut trois.',
    ],
    unlock: { name: 'Associativité généralisée', text: 'Désormais on écrit sans cadres : une simple rangée suffit, car toutes les façons de placer les cadres donnent le même élément.' },
    after: 'Quel que soit le nombre d’éléments, un jeu de cadres se ramène toujours à n’importe quel autre : c’est l’<b>associativité généralisée</b>. Voilà pourquoi les mots s’écrivent sans parenthèses.',
  },
  // ------------------------------------------------- neutre et inverses
  {
    id: 'I.4', kind: 'theorem', mode: 'word',
    title: 'Le neutre est unique',
    enunc: `Un élément est <b>neutre</b> s’il ne change rien à ce qu’on compose avec lui, à gauche comme à droite. Supposons qu’une loi ait deux neutres, ${w('e')} et ${w('f')}. Montrer que ${w('e')} = ${w('f')}. Les jokers valent n’importe quel mot, et l’on écrit sans cadres, grâce à l’associativité généralisée.`,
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
  {
    id: 'I.5', kind: 'theorem', mode: 'word', opts: { atomic: true },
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
  // ----------------------------------------------------------- groupes
  {
    id: 'I.11', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Simplifier',
    enunc: `Dans un groupe, supposons que ${w('r b')} = ${w('r y')} (hypothèse). Montrer qu’alors ${w('b')} = ${w('y')} : on peut <b>simplifier</b> par ${w('r')} à gauche. Quand un axiome fait apparaître un joker qui ne vient pas du morceau choisi, c’est toi qui dis ce qu’il vaut.`,
    rules: [
      { id: 'H', name: 'Hypothèse', lhs: W('r b'), rhs: W('r y') },
      { id: 'I2', name: 'Inverse à gauche', lhs: W('$x~ $x'), rhs: W('e') },
      { id: 'N1', name: 'Neutre à gauche', lhs: W('e $x'), rhs: W('$x') },
    ],
    start: W('b'), goal: W('y'), par: 5,
    hints: [
      `L’hypothèse parle de ${w('r b')} : il faut faire apparaître un ${w('r')} devant ${w('b')}.`,
      `${w('b')} = ${w('e b')}. Puis lis l’inverse à gauche de droite à gauche sur ${w('e')} : le jeu te demande ce que vaut ${w('$x')}, réponds ${w('r')}.`,
      'Après l’hypothèse, refais le chemin à l’envers.',
    ],
    after: 'Dans un groupe, on simplifie toujours : si deux produits sont égaux et commencent par le même élément, le reste est égal. Une table de groupe ne contient donc jamais deux fois la même couleur sur une ligne.',
  },
  {
    id: 'I.12', kind: 'theorem', mode: 'word', opts: { atomic: true },
    title: 'Le seul carré qui ne change rien',
    enunc: `Dans un groupe, supposons que ${w('r r')} = ${w('r')} (hypothèse). Montrer qu’alors ${w('r')} = ${w('e')} : le seul élément égal à son carré est le neutre.`,
    rules: [
      { id: 'H', name: 'Hypothèse', lhs: W('r r'), rhs: W('r') },
      { id: 'I1', name: 'Inverse à droite', lhs: W('$x $x~'), rhs: W('e') },
      { id: 'N2', name: 'Neutre à droite', lhs: W('$x e'), rhs: W('$x') },
    ],
    start: W('r'), goal: W('e'), par: 4,
    hints: [
      `Fais apparaître ${w('r~')} à droite de ${w('r')}, en passant par ${w('e')}.`,
      `Dans ${w('r r r~')}, l’hypothèse s’applique au début.`,
    ],
    after: 'Un élément égal à son carré s’appelle <b>idempotent</b>. Dans un groupe, il n’y en a qu’un : le neutre.',
  },
  {
    id: 'I.13', kind: 'theorem', mode: 'word',
    title: 'Quand tout carré est neutre',
    enunc: `Dans un groupe, supposons que tout élément composé avec lui-même donne le neutre : ${w('$x $x')} = ${w('e')}, quel que soit ${w('$x')}, qu’il soit un carré ou un mot entier. Montrer qu’alors ${w('r b')} = ${w('b r')} : le groupe est <b>commutatif</b>.`,
    rules: [
      { id: 'Sq', name: 'Tout carré est neutre', lhs: W('$x $x'), rhs: W('e') },
      { id: 'N1', name: 'Neutre à gauche', lhs: W('e $x'), rhs: W('$x') },
      { id: 'N2', name: 'Neutre à droite', lhs: W('$x e'), rhs: W('$x') },
    ],
    start: W('r b'), goal: W('b r'), par: 6,
    hints: [
      `Le but commence par ${w('b')} : fais apparaître ${w('e')} devant le mot, puis change-le en ${w('$x $x')} en répondant ${w('b')} pour le joker.`,
      `Glisse un autre ${w('e')} entre les deux ${w('b')} et change-le en ${w('r r')} : un ${w('r b r b')} apparaît.`,
      `${w('r b r b')}, c’est ${w('$x $x')} avec ${w('$x')} = ${w('r b')} : il vaut ${w('e')}. Un neutre au bout du mot disparaît.`,
    ],
    after: 'C’est le dernier théorème du Livre I. Avec quelques axiomes et beaucoup de remplacements, on a démontré une propriété de <b>tous</b> les groupes où chaque carré est neutre. Le Livre II ouvrira les ensembles.',
  },
];

/** Les livres jouables. Chaque niveau reçoit son livre et son numéro dans le livre. */
export const PLAYABLE = [
  { n: 'I', title: 'Mots, lois et parenthèses', levels: BOOK1 },
  { n: 'II', title: 'Ensembles et applications', levels: BOOK2 },
  { n: 'III', title: 'Lois de composition', levels: BOOK3 },
  { n: 'IV', title: 'Groupes', levels: BOOK4 },
  { n: 'V', title: 'Sous-groupes', levels: BOOK5 },
];
PLAYABLE.forEach((b) => b.levels.forEach((l, i) => { l.n = i + 1; l.book = b.n; }));

export const LEVELS = PLAYABLE.flatMap((b) => b.levels);
export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l]));

/** Les livres à venir, pour le sommaire. */
// Les livres à venir. On reste avec les couleurs jusqu'au bout : l'algèbre
// linéaire se fait sur des corps finis (F₃, F₄), où tout se compte. Ce qui
// demande un ordre (norme et produit scalaire euclidiens, projection,
// produit vectoriel) relève de la géométrie, réservée à la suite des Éléments.
export const BOOKS = [
  { n: 'VI', title: 'Morphismes et quotients', txt: 'Recolorier en respectant les règles ; noyau, image, sous-groupe distingué. Les entiers naissent des carrés : ℕ, ℤ, puis ℤ/nℤ.' },
  { n: 'VII', title: 'Présentations de groupes', txt: 'Des mots et quelques relations définissent un groupe : le tore, a⋆b = b⋆a ; le plan projectif, a⋆a = e. La charnière vers la topologie.' },
  { n: 'VIII', title: 'Anneaux', txt: 'Deux lois, la distributivité en grille, a·0 = 0 et (−a)(−b) = ab ; ℤ/nℤ comme anneau.' },
  { n: 'IX', title: 'Corps', txt: 'Quand tout élément non nul est inversible : F₃ (blanc, rouge, rouge hachuré), et F₄, qui recolle le groupe de Klein et les tiers de tour.' },
  { n: 'X', title: 'Espaces vectoriels', txt: 'Des scalaires qui agissent sur les rangées : combinaisons, bases, dimension, pivot de Gauss.' },
  { n: 'XI', title: 'Applications linéaires', txt: 'Les matrices en grilles : noyau, image, rang, déterminant.' },
  { n: 'XII', title: 'Formes et distances', txt: 'Un produit scalaire sans norme, où un vecteur non nul est orthogonal à lui-même ; la distance de Hamming et les codes correcteurs.' },
  { n: 'XIII', title: 'Algèbres', txt: 'Un anneau et un espace vectoriel qui s’accordent : les matrices, et F₄ vu sur F₂.' },
];

export const NOTIONS = [
  ['Mot', 'Une rangée de carrés de couleur. Le mot vide n’a aucun carré.'],
  ['Axiome', 'Une égalité admise entre deux morceaux. On peut la lire dans les deux sens.'],
  ['Déduction', 'Une suite de remplacements, chacun permis par un axiome. Deux mots reliés par une déduction sont égaux.'],
  ['Joker', 'Un carré en pointillés qui vaut n’importe quel élément ; le même joker vaut la même chose partout dans l’axiome.'],
  ['Invariant', 'Une grandeur qu’aucun axiome ne change. Si elle diffère entre deux mots, aucune déduction ne les relie.'],
  ['Loi de composition', 'Une règle qui assemble deux éléments en un troisième ; on la dessine par un cadre.'],
  ['Associativité', 'Pour tous x, y, z : (x y) z = x (y z). On peut alors oublier les cadres.'],
  ['Commutativité', 'Pour tous x, y : x y = y x. L’ordre des éléments ne compte plus.'],
  ['Neutre', 'Un élément qui ne change rien à ce qu’on compose avec lui, à gauche comme à droite.'],
  ['Inverse', 'L’inverse d’un élément, dessiné hachuré, composé avec lui donne le neutre.'],
  ['Groupe', 'Une loi associative, avec un neutre, où chaque élément a un inverse.'],
  ['Hypothèse', 'Une égalité supposée vraie le temps d’une démonstration.'],
  ...NOTIONS2,
  ...NOTIONS3,
  ...NOTIONS4,
  ...NOTIONS5,
];
