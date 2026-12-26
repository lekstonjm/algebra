// Pictogrammes à la manière de Byrne : chaque atome est un carré de couleur.
// Tout est produit en chaînes SVG, sans DOM, pour servir partout (et dans les tests).
import { isVar, isInv, base } from './term.js';

export const COLORS = { r: '#c8342b', b: '#1f5499', y: '#e8ae17', k: '#1d1b18' };
const INK = '#1d1b18', INK2 = '#5a5146', PAPER = '#fdf8ec';

const f = (n) => Math.round(n * 100) / 100;

/** Motifs de hachures partagés (inverses), à insérer une fois dans la page. */
export function defsSVG() {
  const pat = (id, c) => `
    <pattern id="hatch-${id}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="6" height="6" fill="${PAPER}"/><rect width="3" height="6" fill="${c}"/>
    </pattern>`;
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    ${Object.entries(COLORS).map(([k, c]) => pat(k, c)).join('')}${pat('v', '#a89c84')}
  </defs></svg>`;
}

/** Marque intérieure d'un joker : rond, triangle ou croix. */
function mark(v, x, y, s) {
  const cx = x + s / 2, cy = y + s / 2, r = s * 0.16;
  if (v === '$y') return `<path d="M${f(cx)},${f(cy - r * 1.2)} L${f(cx + r * 1.1)},${f(cy + r * 0.8)} L${f(cx - r * 1.1)},${f(cy + r * 0.8)} Z" fill="${INK2}"/>`;
  if (v === '$z') return `<path d="M${f(cx - r)},${f(cy)} H${f(cx + r)} M${f(cx)},${f(cy - r)} V${f(cy + r)}" stroke="${INK2}" stroke-width="${f(s * 0.09)}"/>`;
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${INK2}"/>`;
}

/** Couleur du contour de chaque ensemble nommé (Livre II). */
export const SET_COLORS = { A: COLORS.r, B: COLORS.b, C: COLORS.y };

/** Un ensemble dessiné comme un sac : contour épais et arrondi. */
function bagSVG(a, x, y, s, extra) {
  const sw = Math.max(1.4, s * 0.12), d = sw / 2;
  const shape = (attrs) => `<rect x="${f(x + d)}" y="${f(y + d)}" width="${f(s - sw)}" height="${f(s - sw)}" rx="${f(s * 0.34)}" ${attrs} ${extra}/>`;
  if (a === '0') {
    return shape(`fill="${PAPER}" stroke="${INK2}" stroke-width="${f(sw * 0.7)}" stroke-dasharray="${f(s * 0.12)} ${f(s * 0.09)}"`) +
      `<path d="M${f(x + s * 0.2)},${f(y + s * 0.8)} L${f(x + s * 0.8)},${f(y + s * 0.2)}" stroke="${INK2}" stroke-width="${f(sw * 0.6)}" pointer-events="none"/>`;
  }
  return shape(`fill="${PAPER}" stroke="${SET_COLORS[a]}" stroke-width="${f(sw)}"`) +
    `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * 0.09)}" fill="${SET_COLORS[a]}" pointer-events="none"/>`;
}

/** Le symbole d'une opération, ∪ ou ∩, centré en (cx, cy). */
export function opSVG(op, cx, cy, s, extra = '') {
  const r = s * 0.2, h = s * 0.26;
  const d = op === '∪'
    ? `M${f(cx - r)},${f(cy - h)} V${f(cy)} A${f(r)},${f(r)} 0 0 0 ${f(cx + r)},${f(cy)} V${f(cy - h)}`
    : op === '∩'
      ? `M${f(cx - r)},${f(cy + h)} V${f(cy)} A${f(r)},${f(r)} 0 0 1 ${f(cx + r)},${f(cy)} V${f(cy + h)}`
      : `M${f(cx - r)},${f(cy - h)} L${f(cx + r)},${f(cy + h)}`; // ∖ : ce qu'on ôte
  return `<rect x="${f(cx - s * 0.32)}" y="${f(cy - s * 0.45)}" width="${f(s * 0.64)}" height="${f(s * 0.9)}" fill="transparent" ${extra}/>` +
    `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${f(Math.max(1.3, s * 0.08))}" stroke-linecap="round"/>`;
}

/** Un atome dessiné dans le carré (x, y, s). */
export function atomSVG(a, x, y, s, extra = '') {
  if (a in SET_COLORS || a === '0') return bagSVG(a, x, y, s, extra);
  const sw = Math.max(1, s * 0.07);
  const box = (attrs) => `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.06)}" ${attrs} ${extra}/>`;
  if (isVar(a)) {
    const v = base(a);
    const fill = isInv(a) ? 'url(#hatch-v)' : 'none';
    return box(`fill="${fill}" stroke="${INK2}" stroke-width="${f(sw)}" stroke-dasharray="${f(s * 0.14)} ${f(s * 0.1)}"`) + mark(v, x, y, s);
  }
  const c = base(a);
  if (c === 'e' || c === 'f') {
    let out = box(`fill="${PAPER}" stroke="${INK}" stroke-width="${f(sw)}"`);
    if (c === 'f') {
      const d = s * 0.22;
      out += `<rect x="${f(x + d)}" y="${f(y + d)}" width="${f(s - 2 * d)}" height="${f(s - 2 * d)}" fill="none" stroke="${INK}" stroke-width="${f(sw * 0.8)}" pointer-events="none"/>`;
    }
    return out;
  }
  if (isInv(a)) return box(`fill="url(#hatch-${c})" stroke="${COLORS[c]}" stroke-width="${f(sw * 1.3)}"`);
  return box(`fill="${COLORS[c]}"`);
}

// ---------------------------------------------------------------- mots --

export function wordLayout(w, s, gap) {
  return w.map((a, i) => ({ a, x: i * (s + gap), y: 0 }));
}

export function wordSVG(w, { s = 18, gap = 3, cls = 'glyph' } = {}) {
  if (!w.length) return emptySVG(s, cls);
  const width = w.length * s + (w.length - 1) * gap;
  const body = wordLayout(w, s, gap).map(({ a, x }) => atomSVG(a, x, 0, s)).join('');
  return `<svg class="${cls}" width="${f(width + 2)}" height="${f(s + 2)}" viewBox="-1 -1 ${f(width + 2)} ${f(s + 2)}">${body}</svg>`;
}

/** Le mot vide : une case en pointillés barrée, comme ∅. */
export function emptySVG(s = 18, cls = 'glyph') {
  return `<svg class="${cls}" width="${f(s + 2)}" height="${f(s + 2)}" viewBox="-1 -1 ${f(s + 2)} ${f(s + 2)}">
    <rect x="0" y="0" width="${s}" height="${s}" fill="none" stroke="${INK2}" stroke-width="1.2" stroke-dasharray="3 2.5"/>
    <path d="M${f(s * 0.15)},${f(s * 0.85)} L${f(s * 0.85)},${f(s * 0.15)}" stroke="${INK2}" stroke-width="1.4"/></svg>`;
}

// -------------------------------------------------------------- arbres --

/**
 * Disposition d'un arbre : chaque paire est un cadre autour de ses deux
 * morceaux. Rend { w, h, items } où items liste atomes et cadres avec leur chemin.
 */
export function treeLayout(t, s, path = []) {
  const pad = s * 0.24;
  if (!Array.isArray(t)) return { w: s, h: s, items: [{ kind: 'atom', a: t, x: 0, y: 0, path }] };
  const op = t[2];
  // Une opération nommée (∪, ∩) se dessine entre les deux morceaux.
  const gap = op ? s * 0.72 : s * 0.2;
  const L = treeLayout(t[0], s, [...path, 0]), R = treeLayout(t[1], s, [...path, 1]);
  const h = Math.max(L.h, R.h) + 2 * pad, w = L.w + R.w + gap + 2 * pad;
  const shift = (lay, dx) => lay.items.map((it) => ({ ...it, x: it.x + dx, y: it.y + (h - lay.h) / 2 }));
  const items = [{ kind: 'frame', x: 0, y: 0, w, h, path, op }];
  if (op) items.push({ kind: 'op', op, x: pad + L.w + gap / 2, y: h / 2, path });
  return { w, h, items: [...items, ...shift(L, pad), ...shift(R, pad + L.w + gap)] };
}

export function frameSVG(it, s, extra = '') {
  return `<rect x="${f(it.x)}" y="${f(it.y)}" width="${f(it.w)}" height="${f(it.h)}" rx="${f(s * 0.16)}" fill="rgba(255,252,244,.5)" stroke="${INK}" stroke-width="${f(Math.max(1, s * 0.055))}" ${extra}/>`;
}

export function treeSVG(t, { s = 18, cls = 'glyph' } = {}) {
  const L = treeLayout(t, s);
  const body = L.items.map((it) => (it.kind === 'frame' ? frameSVG(it, s) : it.kind === 'op' ? opSVG(it.op, it.x, it.y, s) : atomSVG(it.a, it.x, it.y, s))).join('');
  return `<svg class="${cls}" width="${f(L.w + 2)}" height="${f(L.h + 2)}" viewBox="-1 -1 ${f(L.w + 2)} ${f(L.h + 2)}">${body}</svg>`;
}

/** Un terme, mot ou arbre. */
export function termSVG(t, mode, opts) {
  return mode === 'tree' ? treeSVG(t, opts) : wordSVG(t, opts);
}

/** Une règle « gauche = droite ». */
export function ruleSVG(rule, mode, opts = {}) {
  return `<span class="rule-eq">${termSVG(rule.lhs, mode, opts)}<span class="eq">=</span>${termSVG(rule.rhs, mode, opts)}</span>`;
}

// ----------------------------------------------------------- ensembles --

/**
 * Un ensemble : un sac arrondi qui contient ses carrés. Le contour prend la
 * couleur de l'ensemble nommé (A rouge, B bleu, C jaune), sinon l'encre.
 */
export function setSVG(elems, { s = 16, name = null, cls = 'glyph' } = {}) {
  const pad = s * 0.45, gap = s * 0.25;
  const n = Math.max(elems.length, 1);
  const w = 2 * pad + n * s + (n - 1) * gap, h = s + 2 * pad;
  const stroke = name ? SET_COLORS[name] : INK;
  let body = `<rect x="1" y="1" width="${f(w - 2)}" height="${f(h - 2)}" rx="${f(h * 0.42)}" fill="${PAPER}" stroke="${stroke}" stroke-width="${f(Math.max(1.5, s * 0.14))}"/>`;
  if (!elems.length) {
    body += `<path d="M${f(pad)},${f(h - pad)} L${f(pad + s)},${f(pad)}" stroke="${INK2}" stroke-width="${f(Math.max(1.2, s * 0.08))}"/>`;
  } else {
    body += elems.map((a, i) => atomSVG(a, pad + i * (s + gap), pad, s)).join('');
  }
  return `<svg class="${cls}" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}">${body}</svg>`;
}

/** Une petite grille de relation : lignes au départ, colonnes à l'arrivée. */
export function gridSVG(rows, cols, cells, { s = 16, cls = 'glyph' } = {}) {
  const on = new Set(cells), gap = s * 0.25, cs = s + gap;
  const w = (cols.length + 1) * cs, h = (rows.length + 1) * cs;
  let body = '';
  cols.forEach((b, j) => { body += atomSVG(b, (j + 1) * cs, 0, s); });
  rows.forEach((a, i) => {
    body += atomSVG(a, 0, (i + 1) * cs, s);
    cols.forEach((_, j) => {
      const x = (j + 1) * cs, y = (i + 1) * cs, k = `${i},${j}`;
      body += `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.15)}" fill="${PAPER}" stroke="${INK2}" stroke-width="1"/>`;
      if (on.has(k)) body += `<circle cx="${f(x + s / 2)}" cy="${f(y + s / 2)}" r="${f(s * 0.26)}" fill="${INK}"/>`;
    });
  });
  return `<svg class="${cls}" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}">${body}</svg>`;
}

// ------------------------------------------------------ tables de Cayley --

/**
 * Une table de Cayley : en-têtes en haut et à gauche, et dans la case
 * (ligne x, colonne y) le carré x⋆y. Une case vide (« . ») reste blanche.
 */
export function cayleySVG(elems, rows, { s = 16, cls = 'glyph' } = {}) {
  const gap = s * 0.22, cs = s + gap, n = elems.length;
  const w = (n + 1) * cs + gap, h = w;
  let body = `<path d="M${f(cs - gap / 2)},0 V${f(h)} M0,${f(cs - gap / 2)} H${f(w)}" stroke="${INK}" stroke-width="1.2" opacity=".5"/>`;
  elems.forEach((a, k) => {
    body += atomSVG(a, (k + 1) * cs + gap / 2, 0, s) + atomSVG(a, 0, (k + 1) * cs + gap / 2, s);
  });
  rows.forEach((r, i) => r.forEach((c, j) => {
    const x = (j + 1) * cs + gap / 2, y = (i + 1) * cs + gap / 2;
    body += c === '.'
      ? `<rect x="${f(x)}" y="${f(y)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.15)}" fill="${PAPER}" stroke="${INK2}" stroke-width="1" stroke-dasharray="2 2"/>`
      : atomSVG(c, x, y, s);
  }));
  return `<svg class="${cls}" width="${f(w)}" height="${f(h)}" viewBox="0 0 ${f(w)} ${f(h)}">${body}</svg>`;
}
