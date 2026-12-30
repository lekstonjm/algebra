// Relations entre deux ensembles, dessinées comme une grille : une ligne par
// élément de départ, une colonne par élément d'arrivée. Une case cochée relie
// les deux. Une application coche exactement une case par ligne.
import { wordSVG } from './glyph.js';

const g = (a) => wordSVG([a], { s: 16 });
export const cell = (i, j) => `${i},${j}`;

/** Les cases d'une application donnée par la liste des images : [1, 0, 2]. */
export const mapCells = (images) => images.map((j, i) => cell(i, j));

/** La composée « g après f » : chaque élément va par f, puis par g. */
export const compose = (f, gm) => f.map((j) => gm[j]);

/** La réciproque d'une bijection : chaque image revient à son élément. */
export function inverse(f) {
  const out = [];
  f.forEach((j, i) => { out[j] = i; });
  return out;
}

export const GOALS = {
  map: 'une application : chaque élément de départ a exactement une image',
  injective: 'une application injective : deux éléments différents n’ont jamais la même image',
  surjective: 'une application surjective : chaque élément d’arrivée est l’image d’au moins un élément',
  bijective: 'une bijection : à la fois injective et surjective',
  equal: 'la grille demandée',
};

/**
 * Vérifie une grille. Rend { ok, issues } où issues explique, en pictogrammes,
 * ce qui ne va pas encore.
 */
export function check(level, cells) {
  const { rows, cols, goal } = level.grid;
  const issues = [];
  if (goal === 'equal') {
    const target = new Set(level.grid.target);
    rows.forEach((a, i) => {
      const mine = cols.map((_, j) => cells.has(cell(i, j)));
      if (mine.some((v, j) => v !== target.has(cell(i, j)))) issues.push(`la ligne de ${g(a)} n’est pas encore juste`);
    });
    return { ok: !issues.length, issues };
  }
  const per = (i) => cols.filter((_, j) => cells.has(cell(i, j))).length;
  const into = (j) => rows.filter((_, i) => cells.has(cell(i, j))).length;
  rows.forEach((a, i) => {
    if (per(i) === 0) issues.push(`${g(a)} n’a pas d’image`);
    if (per(i) > 1) issues.push(`${g(a)} a plusieurs images`);
  });
  if (goal === 'injective' || goal === 'bijective') {
    cols.forEach((b, j) => { if (into(j) > 1) issues.push(`${g(b)} est l’image de plusieurs éléments`); });
  }
  if (goal === 'surjective' || goal === 'bijective') {
    cols.forEach((b, j) => { if (into(j) === 0) issues.push(`${g(b)} n’est l’image d’aucun élément`); });
  }
  // Un morphisme : f(x⋆y) = f(x)⋆f(y). On ne le vérifie qu'une fois l'application complète.
  if (level.grid.hom && rows.every((_, i) => per(i) === 1)) {
    const bad = homLeak(level.grid.hom, imagesOf(level, cells));
    if (bad) issues.unshift(bad);
  }
  return { ok: !issues.length, issues };
}

/** Les images f(x), lues dans la grille d'une application : { x: f(x) }. */
export function imagesOf(level, cells) {
  const { rows, cols } = level.grid, f = {};
  rows.forEach((a, i) => cols.forEach((b, j) => { if (cells.has(cell(i, j))) f[a] = b; }));
  return f;
}

/** Le premier couple où f(x⋆y) ≠ f(x)⋆f(y), dit en pictogrammes ; ou null. */
export function homLeak({ G, H }, f) {
  for (const x of G.elems) for (const y of G.elems) {
    const l = f[G.at(x, y)], r = H.at(f[x], f[y]);
    if (l !== r) {
      return `ce n’est pas un morphisme : ${g(x)}⋆${g(y)} = ${g(G.at(x, y))}, d’image ${g(l)}, mais f(${g(x)})⋆f(${g(y)}) = ${g(f[x])}⋆${g(f[y])} = ${g(r)}`;
    }
  }
  return null;
}

/** Une solution (liste de cases), ou null s'il n'y en a pas. */
export function findSolution(level) {
  return allSolutions(level, 1)[0] ?? null;
}

/** Les solutions (au plus max), chacune une liste de cases. */
export function allSolutions(level, max = 2) {
  const { rows, cols, goal } = level.grid;
  if (goal === 'equal') return [[...level.grid.target]];
  const forbidden = new Set(level.grid.forbidden || []);
  const pick = [], sols = [];
  const go = (i) => {
    if (sols.length >= max) return;
    if (i === rows.length) {
      const cells = pick.map((j, k) => cell(k, j));
      if (check(level, new Set(cells)).ok) sols.push(cells);
      return;
    }
    for (let j = 0; j < cols.length; j++) {
      if (forbidden.has(cell(i, j))) continue;
      pick.push(j);
      go(i + 1);
      pick.pop();
    }
  };
  go(0);
  return sols;
}
