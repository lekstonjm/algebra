// Termes et réécriture.
//
// Deux sortes de termes :
//  - un MOT est une suite d'atomes : ['r', 'b', 'b~'] ;
//  - un ARBRE est un atome ou une paire [gauche, droite] : [['r', 'y'], 'b'].
// Un atome est une couleur (r, b, y, k), un neutre (e, f), ou un joker ($x,
// $y, $z) dans les règles. Le suffixe « ~ » marque l'inverse.

export const inv = (a) => (a.endsWith('~') ? a.slice(0, -1) : a + '~');
export const isVar = (a) => typeof a === 'string' && a[0] === '$';
export const isInv = (a) => typeof a === 'string' && a.endsWith('~');
export const base = (a) => a.replace(/~$/, '');
export const key = (t) => JSON.stringify(t);
export const same = (a, b) => key(a) === key(b);

/** Lit un mot écrit « r b b~ » (atomes séparés par des espaces). */
export const W = (s) => s.trim().split(/\s+/).filter(Boolean);

/** Lit un arbre écrit « ((r y) b) k » : une paire par parenthèse. */
export function T(s) {
  const toks = s.match(/\(|\)|[^\s()]+/g) || [];
  let i = 0;
  const seq = () => {
    const items = [];
    while (i < toks.length && toks[i] !== ')') {
      if (toks[i] === '(') { i++; items.push(seq()); i++; } else items.push(toks[i++]);
    }
    // Une suite de plus de deux éléments se lit de gauche à droite.
    return items.reduce((a, b) => [a, b]);
  };
  return seq();
}

// ---------------------------------------------------------------- mots --

/**
 * Toutes les façons de lire le mot w selon le motif pat.
 * Un joker vaut un mot non vide (un seul atome si opts.atomic) ;
 * un joker inversé ($x~) ne vaut jamais qu'un atome.
 */
export function* matchWord(pat, w, opts = {}, env = {}, i = 0, j = 0) {
  if (i === pat.length) {
    if (j === w.length) yield env;
    return;
  }
  const p = pat[i];
  if (!isVar(p)) {
    if (j < w.length && w[j] === p) yield* matchWord(pat, w, opts, env, i + 1, j + 1);
    return;
  }
  const v = base(p), invd = isInv(p);
  if (v in env) {
    if (invd && env[v].length !== 1) return;
    const val = invd ? [inv(env[v][0])] : env[v];
    if (same(w.slice(j, j + val.length), val)) yield* matchWord(pat, w, opts, env, i + 1, j + val.length);
    return;
  }
  const max = invd || opts.atomic ? 1 : w.length - j;
  for (let n = 1; n <= max && j + n <= w.length; n++) {
    const piece = w.slice(j, j + n);
    yield* matchWord(pat, w, opts, { ...env, [v]: invd ? [inv(piece[0])] : piece }, i + 1, j + n);
  }
}

function instWord(pat, env) {
  return pat.flatMap((p) => {
    if (!isVar(p)) return [p];
    const val = env[base(p)];
    return isInv(p) ? [inv(val[0])] : val;
  });
}

// -------------------------------------------------------------- arbres --

export function matchTree(p, t, env = {}) {
  if (isVar(p)) {
    if (p in env) return same(env[p], t) ? env : null;
    return { ...env, [p]: t };
  }
  if (typeof p === 'string') return p === t ? env : null;
  if (!Array.isArray(t)) return null;
  const e = matchTree(p[0], t[0], env);
  return e && matchTree(p[1], t[1], e);
}

function instTree(p, env) {
  if (isVar(p)) return env[p];
  if (typeof p === 'string') return p;
  return [instTree(p[0], env), instTree(p[1], env)];
}

export function getAt(t, path) {
  for (const k of path) t = t[k];
  return t;
}

export function setAt(t, path, v) {
  if (!path.length) return v;
  const c = t.slice();
  c[path[0]] = setAt(t[path[0]], path.slice(1), v);
  return c;
}

const varsOf = (t) => (Array.isArray(t) ? t.flatMap(varsOf) : isVar(t) ? [base(t)] : []);

// ---------------------------------------------------------- réécriture --

/**
 * Applique une règle (dans un sens ou dans l'autre) au morceau choisi.
 * mode 'word' : sel = { i, j } (morceau w[i..j[, éventuellement vide) ;
 * mode 'tree' : sel = { path } (chemin d'un nœud).
 * Rend la liste des résultats possibles, sans doublon.
 */
export function applyRule(rule, term, sel, mode, opts = {}) {
  const out = new Map();
  for (const [from, to, dir] of [[rule.lhs, rule.rhs, 1], [rule.rhs, rule.lhs, -1]]) {
    const need = varsOf(to);
    if (mode === 'word') {
      const sub = term.slice(sel.i, sel.j);
      for (const env of matchWord(from, sub, opts)) {
        if (!need.every((v) => v in env)) continue;
        const r = [...term.slice(0, sel.i), ...instWord(to, env), ...term.slice(sel.j)];
        if (!same(r, term) && !out.has(key(r))) out.set(key(r), { term: r, dir });
      }
    } else {
      const env = matchTree(from, getAt(term, sel.path));
      if (!env || !need.every((v) => v in env)) continue;
      const r = setAt(term, sel.path, instTree(to, env));
      if (!same(r, term) && !out.has(key(r))) out.set(key(r), { term: r, dir });
    }
  }
  return [...out.values()];
}

/** Tous les morceaux qu'on peut choisir dans un terme. */
export function selections(term, mode) {
  if (mode === 'word') {
    const s = [];
    for (let i = 0; i <= term.length; i++) for (let j = i; j <= term.length; j++) s.push({ i, j });
    return s;
  }
  const s = [];
  const walk = (t, path) => {
    s.push({ path });
    if (Array.isArray(t)) { walk(t[0], [...path, 0]); walk(t[1], [...path, 1]); }
  };
  walk(term, []);
  return s;
}

/** Tous les termes atteignables en un coup. */
export function neighbours(term, rules, mode, opts = {}) {
  const out = new Map();
  for (const sel of selections(term, mode)) {
    for (const rule of rules) {
      for (const r of applyRule(rule, term, sel, mode, opts)) out.set(key(r.term), r.term);
    }
  }
  return [...out.values()];
}

/** Plus courte déduction (en coups) de start à goal, ou null si introuvable dans les bornes. */
export function shortest(start, goal, rules, mode, opts = {}, { maxLen = 8, maxDepth = 12 } = {}) {
  const size = (t) => (mode === 'word' ? t.length : JSON.stringify(t).length);
  const seen = new Set([key(start)]);
  let layer = [start];
  for (let d = 0; d <= maxDepth; d++) {
    if (layer.some((t) => same(t, goal))) return d;
    const next = [];
    for (const t of layer) {
      for (const n of neighbours(t, rules, mode, opts)) {
        const k = key(n);
        if (seen.has(k) || (mode === 'word' && size(n) > maxLen)) continue;
        seen.add(k);
        next.push(n);
      }
    }
    if (!next.length) return null;
    layer = next;
  }
  return null;
}

/** Ensemble des mots atteignables (bornés en longueur). */
export function reachable(start, rules, mode, opts = {}, maxLen = 7) {
  const seen = new Map([[key(start), start]]);
  const todo = [start];
  while (todo.length) {
    const t = todo.pop();
    for (const n of neighbours(t, rules, mode, opts)) {
      const k = key(n);
      if (seen.has(k) || (mode === 'word' && n.length > maxLen)) continue;
      seen.set(k, n);
      todo.push(n);
    }
  }
  return [...seen.values()];
}
