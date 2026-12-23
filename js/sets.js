// Ensembles : des sacs de carrés, sans ordre ni répétition.
import { key } from './term.js';

const ORDER = ['r', 'y', 'b', 'k', 'r~', 'y~', 'b~', 'k~', 'e'];

/** La forme rangée d'un ensemble : chaque carré une fois, dans l'ordre des couleurs. */
export const canon = (xs) => [...new Set(xs)].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
export const sameSet = (x, y) => key(canon(x)) === key(canon(y));

export const SET_OPS = {
  union: { op: '∪', name: 'Réunion', f: (x, y) => canon([...x, ...y]), text: 'ce qui est dans l’un ou dans l’autre' },
  inter: { op: '∩', name: 'Intersection', f: (x, y) => canon(x.filter((a) => y.includes(a))), text: 'ce qui est dans l’un et dans l’autre' },
  diff: { op: '∖', name: 'Différence', f: (x, y) => canon(x.filter((a) => !y.includes(a))), text: 'ce qui est dans le premier mais pas dans le second' },
};

/** Les ensembles donnés d'un niveau, dans l'ordre A, B, C. */
export const givenSets = (level) => Object.entries(level.given).map(([name, elems]) => ({ name, elems: canon(elems), expr: name }));

/**
 * Le plus petit nombre d'opérations pour construire le but, ou null au-delà
 * de maxDepth. On cherche en largeur sur les collections d'ensembles déjà construits.
 */
export function shortestBuild(level, maxDepth = 4) {
  const start = givenSets(level).map((s) => s.elems);
  if (start.some((s) => sameSet(s, level.goal))) return 0;
  const stateKey = (st) => st.map(key).sort().join('|');
  let layer = [start];
  const seen = new Set([stateKey(start)]);
  for (let d = 1; d <= maxDepth; d++) {
    const next = [];
    for (const st of layer) {
      for (const t of level.tools) {
        for (const x of st) for (const y of st) {
          const r = SET_OPS[t].f(x, y);
          if (st.some((s) => sameSet(s, r))) continue;
          if (sameSet(r, level.goal)) return d;
          const ns = [...st, r], k = stateKey(ns);
          if (!seen.has(k)) { seen.add(k); next.push(ns); }
        }
      }
    }
    layer = next;
  }
  return null;
}

/** Tous les ensembles qu'on peut construire (point fixe). */
export function closure(level) {
  const all = new Map(givenSets(level).map((s) => [key(s.elems), s.elems]));
  let grew = true;
  while (grew) {
    grew = false;
    const cur = [...all.values()];
    for (const t of level.tools) for (const x of cur) for (const y of cur) {
      const r = SET_OPS[t].f(x, y);
      if (!all.has(key(r))) { all.set(key(r), r); grew = true; }
    }
  }
  return [...all.values()];
}
