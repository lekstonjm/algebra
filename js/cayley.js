// Lois de composition données par leur table de Cayley : la case (ligne x,
// colonne y) donne x⋆y. Vérifications et solveur pour le Livre III.
import { wordSVG } from './glyph.js';
import { makeTable } from './term.js';

const g = (a) => wordSVG([a], { s: 16 });

/** L'élément est-il neutre : sa ligne et sa colonne recopient les en-têtes ? */
export const isNeutral = (T, e) => T.elems.every((x) => T.at(e, x) === x && T.at(x, e) === x);
export const neutralOf = (T) => T.elems.find((e) => isNeutral(T, e)) ?? null;

/** (x⋆y)⋆z et x⋆(y⋆z), ou undefined si un calcul sort de la table. */
export function bothSides(T, x, y, z) {
  const xy = T.at(x, y), yz = T.at(y, z);
  return { xy, yz, left: xy && T.at(xy, z), right: yz && T.at(x, yz) };
}

/**
 * Vérifie une table à compléter. rows : les lignes, avec « . » pour une case
 * vide. Rend { ok, left, issues } : left compte les cases vides.
 */
export function checkFill(level, rows) {
  const { elems, goals } = level.fill;
  const T = makeTable(elems, rows);
  const issues = [];
  const left = rows.flat().filter((c) => c === '.').length;
  if (goals.includes('latin')) {
    elems.forEach((x, i) => {
      const seen = rows[i].filter((c) => c !== '.');
      const dup = seen.find((c, k) => seen.indexOf(c) !== k);
      if (dup) issues.push(`la ligne de ${g(x)} contient deux fois ${g(dup)}`);
      const col = rows.map((r) => r[i]).filter((c) => c !== '.');
      const dupc = col.find((c, k) => col.indexOf(c) !== k);
      if (dupc) issues.push(`la colonne de ${g(x)} contient deux fois ${g(dupc)}`);
    });
  }
  if (goals.includes('commutative')) {
    elems.forEach((x) => elems.forEach((y) => {
      const a = T.at(x, y), b = T.at(y, x);
      if (x < y && a !== '.' && b !== '.' && a !== b) issues.push(`${g(x)}⋆${g(y)} n’est pas égal à ${g(y)}⋆${g(x)}`);
    }));
  }
  if (level.fill.neutral) {
    const e = level.fill.neutral;
    elems.forEach((x) => {
      for (const [a, b] of [[e, x], [x, e]]) {
        const c = T.at(a, b);
        if (c !== '.' && c !== x) issues.push(`${g(e)} est neutre : ${g(a)}⋆${g(b)} doit valoir ${g(x)}`);
      }
    });
  }
  // La table d'un quotient : chaque case a une valeur attendue (fill.expect).
  if (level.fill.expect) {
    const want = level.fill.expect.map((r) => (typeof r === 'string' ? r.split(/\s+/) : r));
    elems.forEach((x, i) => elems.forEach((y, j) => {
      const c = rows[i][j];
      if (c !== '.' && c !== want[i][j]) issues.push(level.fill.why ? level.fill.why(x, y, c) : `${g(x)}⋆${g(y)} ne vaut pas ${g(c)}`);
    }));
  }
  const uniq = [...new Set(issues)];
  return { ok: !uniq.length && left === 0, left, issues: uniq };
}

/** Les complétions qui conviennent (au plus max), par retour arrière. */
export function solveFill(level, max = 2) {
  const { elems } = level.fill;
  const rows = level.fill.given.map((r) => (typeof r === 'string' ? r.split(/\s+/) : r.slice()));
  const n = elems.length, sols = [];
  const go = (k) => {
    if (sols.length >= max) return;
    if (k === n * n) { if (checkFill(level, rows).ok) sols.push(rows.map((r) => r.join(' '))); return; }
    const i = Math.floor(k / n), j = k % n;
    if (rows[i][j] !== '.') return go(k + 1);
    for (const c of elems) {
      rows[i][j] = c;
      if (!checkFill(level, rows).issues.length) go(k + 1);
      rows[i][j] = '.';
    }
  };
  go(0);
  return sols;
}

/** Tous les choix possibles d'un niveau « désigner » : éléments, cases ou triplets. */
export function allPicks(level) {
  const E = level.law.elems;
  if (level.pick === 'element') return E.map((x) => [x]);
  if (level.pick === 'triple') return E.flatMap((x) => E.flatMap((y) => E.map((z) => [x, y, z])));
  return E.flatMap((x) => E.map((y) => [x, y]));
}

/** Les puissances x, x⋆x, x⋆x⋆x… jusqu'au neutre compris (ou jusqu'à un retour). */
export function powers(T, x) {
  const e = neutralOf(T), out = [x];
  while (out.at(-1) !== e && out.length <= T.elems.length) out.push(T.at(out.at(-1), x));
  return out;
}

/** L'ordre de x : le nombre de puissances avant de retrouver le neutre. */
export const orderOf = (T, x) => powers(T, x).length;

// ---------------------------------------------------------- sous-groupes --

/** Une partie finie, non vide et stable par ⋆ est un sous-groupe. */
export function isSubgroup(T, S) {
  const set = new Set(S);
  return set.size > 0 && S.every((x) => S.every((y) => set.has(T.at(x, y))));
}

/** Le premier produit x⋆y qui sort de la partie, ou null. */
export function leak(T, S) {
  const set = new Set(S);
  for (const x of S) for (const y of S) if (!set.has(T.at(x, y))) return [x, y, T.at(x, y)];
  return null;
}

/** Le plus petit sous-groupe contenant S : on ajoute les produits jusqu'à stabilité. */
export function generated(T, S) {
  const set = new Set([neutralOf(T), ...S]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const x of [...set]) for (const y of [...set]) {
      const z = T.at(x, y);
      if (!set.has(z)) { set.add(z); grew = true; }
    }
  }
  return T.elems.filter((x) => set.has(x));
}

/** La classe à gauche x⋆H, dans l'ordre des éléments de la table. */
export function coset(T, x, H) {
  const set = new Set(H.map((h) => T.at(x, h)));
  return T.elems.filter((a) => set.has(a));
}

/** La classe à droite H⋆x. */
export function rcoset(T, H, x) {
  const set = new Set(H.map((h) => T.at(h, x)));
  return T.elems.filter((a) => set.has(a));
}

/** Toutes les parties de la table qui sont des sous-groupes. */
export function subgroups(T) {
  const E = T.elems, out = [];
  for (let m = 1; m < 1 << E.length; m++) {
    const S = E.filter((_, i) => m & (1 << i));
    if (isSubgroup(T, S)) out.push(S);
  }
  return out;
}

// -------------------------------------------- distingués et quotients --

/** L'inverse de x : l'élément y tel que x⋆y soit le neutre. */
export const inverseOf = (T, x) => T.elems.find((y) => T.at(x, y) === neutralOf(T));

/** Le premier conjugué x⋆h⋆x⁻¹ qui sort de S, sous la forme [x, h, x⋆h⋆x⁻¹] ; ou null. */
export function conjLeak(T, S) {
  const set = new Set(S);
  for (const x of T.elems) for (const h of S) {
    const c = T.at(T.at(x, h), inverseOf(T, x));
    if (!set.has(c)) return [x, h, c];
  }
  return null;
}

/** Un sous-groupe est distingué quand il contient tous ses conjugués. */
export const isNormal = (T, S) => isSubgroup(T, S) && !conjLeak(T, S);
