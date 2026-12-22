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

/** Un atome dessiné dans le carré (x, y, s). */
export function atomSVG(a, x, y, s, extra = '') {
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
  const pad = s * 0.24, gap = s * 0.2;
  if (!Array.isArray(t)) return { w: s, h: s, items: [{ kind: 'atom', a: t, x: 0, y: 0, path }] };
  const L = treeLayout(t[0], s, [...path, 0]), R = treeLayout(t[1], s, [...path, 1]);
  const h = Math.max(L.h, R.h) + 2 * pad, w = L.w + R.w + gap + 2 * pad;
  const shift = (lay, dx) => lay.items.map((it) => ({ ...it, x: it.x + dx, y: it.y + (h - lay.h) / 2 }));
  return {
    w, h,
    items: [{ kind: 'frame', x: 0, y: 0, w, h, path }, ...shift(L, pad), ...shift(R, pad + L.w + gap)],
  };
}

export function frameSVG(it, s, extra = '') {
  return `<rect x="${f(it.x)}" y="${f(it.y)}" width="${f(it.w)}" height="${f(it.h)}" rx="${f(s * 0.16)}" fill="rgba(255,252,244,.5)" stroke="${INK}" stroke-width="${f(Math.max(1, s * 0.055))}" ${extra}/>`;
}

export function treeSVG(t, { s = 18, cls = 'glyph' } = {}) {
  const L = treeLayout(t, s);
  const body = L.items.map((it) => (it.kind === 'frame' ? frameSVG(it, s) : atomSVG(it.a, it.x, it.y, s))).join('');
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
