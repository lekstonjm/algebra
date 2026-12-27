// Termes et réécriture.
//
// Deux sortes de termes :
//  - un MOT est une suite d'atomes : ['r', 'b', 'b~'] ;
//  - un ARBRE est un atome ou une paire [gauche, droite] : [['r', 'y'], 'b'].
//    Une paire peut porter une opération : [gauche, droite, '∪'].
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

export const OPS = ['∪', '∩'];

/**
 * Lit un arbre écrit « ((r y) b) k » (une paire par parenthèse), ou avec des
 * opérations : « (A ∪ B) ∩ $x ».
 */
export function T(s) {
  const toks = s.match(/\(|\)|[∪∩]|[^\s()∪∩]+/g) || [];
  let i = 0;
  const seq = () => {
    let acc = null, op = null;
    while (i < toks.length && toks[i] !== ')') {
      const tk = toks[i];
      if (OPS.includes(tk)) { op = tk; i++; continue; }
      let item;
      if (tk === '(') { i++; item = seq(); i++; } else { item = tk; i++; }
      // Une suite de plus de deux éléments se lit de gauche à droite.
      acc = acc === null ? item : op ? [acc, item, op] : [acc, item];
      op = null;
    }
    return acc;
  };
  return seq();
}

/** L'opération d'une paire (null pour la loi des cadres du Livre I). */
export const opOf = (t) => (Array.isArray(t) ? t[2] ?? null : null);
const pair = (l, r, op) => (op ? [l, r, op] : [l, r]);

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

/** Remplace les jokers connus ; un joker sans valeur reste tel quel. */
function instWord(pat, env) {
  return pat.flatMap((p) => {
    if (!isVar(p)) return [p];
    const val = env[base(p)];
    if (!val) return [p];
    return isInv(p) ? [inv(val[0])] : val;
  });
}

// -------------------------------------------------------------- arbres --

export function matchTree(p, t, env = {}) {
  if (isVar(p)) {
    // Comme dans les mots, $x~ est lié à $x : il filtre un seul carré, l'inverse de $x.
    let v = p, val = t;
    if (isInv(p)) {
      if (Array.isArray(t)) return null;
      v = base(p);
      val = inv(t);
    }
    if (v in env) return same(env[v], val) ? env : null;
    return { ...env, [v]: val };
  }
  if (typeof p === 'string') return p === t ? env : null;
  if (!Array.isArray(t) || opOf(p) !== opOf(t)) return null;
  const e = matchTree(p[0], t[0], env);
  return e && matchTree(p[1], t[1], e);
}

/** Marque un $x~ dont $x vaut un cadre : on ne sait pas l'écrire, le résultat est écarté. */
const NO_INV = '∅';

function instTree(p, env) {
  if (isVar(p)) {
    const val = env[base(p)];
    if (val === undefined) return p;
    if (!isInv(p)) return val;
    return Array.isArray(val) ? NO_INV : inv(val);
  }
  if (typeof p === 'string') return p;
  return pair(instTree(p[0], env), instTree(p[1], env), opOf(p));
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

const varsOf = (t) => (Array.isArray(t) ? t.slice(0, 2).flatMap(varsOf) : isVar(t) ? [base(t)] : []);

// ---------------------------------------------------------- réécriture --

/**
 * Applique une règle (dans un sens ou dans l'autre) au morceau choisi.
 * mode 'word' : sel = { i, j } (morceau w[i..j[, éventuellement vide) ;
 * mode 'tree' : sel = { path } (chemin d'un nœud).
 *
 * Rend la liste des résultats possibles, sans doublon. Un résultat complet
 * est { term, dir }. Quand le côté d'arrivée contient un joker absent du
 * morceau (lire « ◻ = ●● » de gauche à droite, par exemple), c'est au joueur
 * de dire ce qu'il vaut : avec opts.free, le résultat est alors
 * { template, dir, free, atomic, make(values) }, où template montre encore
 * les jokers libres, free les nomme, atomic dit lesquels ne valent qu'un
 * carré, et make({ $x: valeur }) construit le terme.
 */
export function applyRule(rule, term, sel, mode, opts = {}) {
  if (rule.table) return applyTable(rule.table, term, sel);
  const out = new Map();
  for (const [from, to, dir] of [[rule.lhs, rule.rhs, 1], [rule.rhs, rule.lhs, -1]]) {
    const need = [...new Set(varsOf(to))];
    const envs = mode === 'word'
      ? [...matchWord(from, term.slice(sel.i, sel.j), opts)]
      : [matchTree(from, getAt(term, sel.path))].filter(Boolean);
    for (const env of envs) {
      const build = (e) => (mode === 'word'
        ? [...term.slice(0, sel.i), ...instWord(to, e), ...term.slice(sel.j)]
        : setAt(term, sel.path, instTree(to, e)));
      const free = need.filter((v) => !(v in env));
      if (!free.length) {
        const r = build(env);
        if (key(r).includes(NO_INV)) continue;
        if (!same(r, term) && !out.has(key(r))) out.set(key(r), { term: r, dir });
        continue;
      }
      if (!opts.free) continue;
      const template = build(env);
      const k = 'libre:' + key(template);
      if (out.has(k)) continue;
      // Un joker inversé ($x~) ne vaut qu'un carré, comme dans le filtrage.
      const atomic = free.filter((v) => opts.atomic || JSON.stringify(to).includes(`"${v}~"`));
      if (k.includes(NO_INV)) continue;
      out.set(k, { template, dir, free, atomic, make: (vals) => build({ ...env, ...vals }) });
    }
  }
  return [...out.values()];
}

// ------------------------------------------------------ tables de Cayley --

/**
 * Une table de Cayley : elems et une ligne par élément, « r y b » donnant
 * x⋆r, x⋆y, x⋆b. Rend l'objet { elems, at(x, y) }. Un « . » marque une case vide.
 */
export function makeTable(elems, rows) {
  const E = typeof elems === 'string' ? W(elems) : elems;
  const R = rows.map((r) => (typeof r === 'string' ? W(r) : r));
  const idx = Object.fromEntries(E.map((a, i) => [a, i]));
  return {
    elems: E, rows: R,
    at: (x, y) => (x in idx && y in idx ? R[idx[x]][idx[y]] : undefined),
  };
}

/**
 * La table lue comme un axiome, dans les cadres : un cadre de deux carrés se
 * remplace par la case de la table ; lu à l'envers, un carré se remplace par
 * n'importe quel cadre dont la table donne ce carré.
 */
function applyTable(table, term, sel) {
  const node = getAt(term, sel.path), out = [];
  if (Array.isArray(node) && !Array.isArray(node[0]) && !Array.isArray(node[1])) {
    const c = table.at(node[0], node[1]);
    if (c && c !== '.') out.push({ term: setAt(term, sel.path, c), dir: 1 });
  } else if (typeof node === 'string') {
    for (const x of table.elems) for (const y of table.elems) {
      if (table.at(x, y) === node) out.push({ term: setAt(term, sel.path, [x, y]), dir: -1 });
    }
  }
  return out;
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

/**
 * Tous les termes atteignables en un coup. Avec opts.fill (liste de valeurs
 * candidates pour un joker libre), on essaie aussi chacune d'elles.
 */
export function neighbours(term, rules, mode, opts = {}) {
  const out = new Map();
  const o = opts.fill ? { ...opts, free: true } : opts;
  for (const sel of selections(term, mode)) {
    for (const rule of rules) {
      for (const r of applyRule(rule, term, sel, mode, o)) {
        if (r.term) { out.set(key(r.term), r.term); continue; }
        for (const vals of fillings(r, opts.fill, mode)) {
          const t = r.make(vals);
          if (!same(t, term)) out.set(key(t), t);
        }
      }
    }
  }
  return [...out.values()];
}

/** Toutes les façons de donner une valeur candidate à chaque joker libre. */
function* fillings(r, fill, mode, i = 0, vals = {}) {
  if (i === r.free.length) { yield vals; return; }
  const v = r.free[i];
  for (const c of fill) {
    if (mode === 'word' && r.atomic.includes(v) && c.length !== 1) continue;
    yield* fillings(r, fill, mode, i + 1, { ...vals, [v]: c });
  }
}

/** Les carrés d'un niveau : ceux de son départ, de son but et de ses axiomes. */
export function palette(level) {
  const atoms = new Set();
  const walk = (t) => {
    if (Array.isArray(t)) t.slice(0, 2).forEach(walk);
    else if (!isVar(t) && !OPS.includes(t)) atoms.add(t);
  };
  [level.start, level.goal, ...level.rules.flatMap((r) => (r.table ? r.table.elems : [r.lhs, r.rhs]))].forEach(walk);
  // Avec des jokers inversés, les inverses des couleurs sont aussi permis.
  if (JSON.stringify(level.rules).includes('~"')) {
    for (const a of [...atoms]) if (!['e', 'f'].includes(base(a))) atoms.add(inv(a));
  }
  return [...atoms].sort((a, b) => order(a) - order(b));
}
const ORDER = ['r', 'y', 'b', 'k', 'e', 'f', 'A', 'B', 'C', '0'];
const order = (a) => ORDER.indexOf(base(a)) * 2 + (isInv(a) ? 1 : 0);

/** Valeurs candidates d'un joker pour le solveur : les mots courts du niveau. */
export function fillValues(level, maxLen = 2) {
  const atoms = palette(level);
  if (level.mode === 'tree') return atoms;
  const out = [];
  let layer = [[]];
  for (let n = 1; n <= (level.opts?.atomic ? 1 : maxLen); n++) {
    layer = layer.flatMap((w) => atoms.map((a) => [...w, a]));
    out.push(...layer);
  }
  return out;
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
