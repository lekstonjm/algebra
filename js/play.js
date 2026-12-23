// Les deux mécaniques du Livre II qui ne sont pas de la réécriture :
//  - SetsPlay : construire un ensemble avec ∪, ∩ et ∖ ;
//  - GridPlay : cocher la grille d'une relation entre deux ensembles.
// Chacune reçoit l'écran (LevelScreen) et s'occupe de la planche et du panneau.
import { atomSVG, setSVG, treeSVG, opSVG, SET_COLORS } from './glyph.js';
import { SET_OPS, givenSets, sameSet } from './sets.js';
import { check, cell, GOALS } from './grid.js';

const INK = '#1d1b18';

/** Place un pictogramme SVG (chaîne) en (x, y) dans la planche. */
const place = (svg, x, y) => svg.replace('<svg ', `<svg x="${x}" y="${y}" `);

function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

function starsFor(n, par) {
  return n <= par ? 3 : n <= par + 2 ? 2 : 1;
}

// ------------------------------------------------------------ ensembles --

export class SetsPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    this.renderCards();
    this.reset();
  }

  reset() {
    this.sets = givenSets(this.L);
    this.sel = [];
    this.locked = false;
    this.fresh = -1;
    this.render();
    this.update();
    this.screen.say('Touche deux sacs pour les choisir (l’ordre compte pour la différence), puis une opération.');
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.sets.length > givenSets(this.L).length) {
      this.sets.pop();
      this.sel = [];
      this.render();
      this.update();
    }
  }

  get built() { return this.sets.length - givenSets(this.L).length; }

  renderCards() {
    const cards = this.screen.$('.cards');
    cards.innerHTML = this.L.tools.map((t) => {
      const o = SET_OPS[t];
      return `<button class="card" data-tool="${t}" title="Appliquer aux deux sacs choisis">
        <span class="card-name">${o.name}</span>
        <span class="op-glyph"><svg class="glyph" width="26" height="26" viewBox="0 0 26 26">${opSVG(o.op, 13, 13, 30)}</svg></span>
        <span class="small">${o.text}</span>
      </button>`;
    }).join('');
    cards.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => this.apply(b)));
  }

  tap(e) {
    if (this.locked) return;
    const g = e.target.closest('[data-set]');
    if (!g) { this.sel = []; this.render(); return; }
    const k = +g.dataset.set;
    if (this.sel.includes(k)) this.sel = this.sel.filter((x) => x !== k);
    else this.sel = [...this.sel, k].slice(-2);
    this.render();
    this.screen.say(this.sel.length === 2 ? 'Deux sacs choisis. Touche maintenant une opération.' : 'Choisis un second sac.');
  }

  apply(btn) {
    if (this.locked) return;
    if (this.sel.length < 2) {
      this.screen.say('Choisis d’abord deux sacs.');
      shake(btn);
      return;
    }
    const t = btn.dataset.tool, o = SET_OPS[t];
    const [x, y] = this.sel.map((k) => this.sets[k]);
    const elems = o.f(x.elems, y.elems);
    const twin = this.sets.find((s) => sameSet(s.elems, elems));
    if (twin) {
      this.screen.say(`Cet ensemble est déjà sur la planche : ${setSVG(twin.elems, { s: 14, name: twin.name })}.`);
      shake(btn);
      return;
    }
    this.sets.push({ elems, expr: [x.expr, y.expr, o.op] });
    this.sel = [];
    this.fresh = this.sets.length - 1;
    this.render();
    this.update();
    this.screen.say(`${o.name} faite.`);
    if (sameSet(elems, this.L.goal)) this.win();
  }

  update() {
    const L = this.L, n = this.built;
    this.screen.$('.status').innerHTML = `Opérations : <b>${n}</b>` + (L.par ? ` <span class="par">· en ${L.par} au mieux</span>` : '');
    const extra = this.sets.slice(givenSets(L).length);
    this.screen.$('.chain').innerHTML = extra.length
      ? extra.map((s) => `<li>${treeSVG(s.expr, { s: 16 })}<span class="eq">=</span>${setSVG(s.elems, { s: 16 })}</li>`).join('')
      : '<li class="small">Aucune construction pour l’instant.</li>';
  }

  render() {
    const S = 44, GAP = 10, PAD = 16, ROWGAP = 50, MAXW = 900;
    let x = 0, y = 0, rowH = 0, maxX = 0, out = '';
    this.sets.forEach((s, k) => {
      const n = Math.max(s.elems.length, 1);
      const w = 2 * PAD + n * S + (n - 1) * GAP, h = S + 2 * PAD;
      const label = s.name ? '' : treeSVG(s.expr, { s: 16 });
      const lw = label ? +label.match(/width="([\d.]+)"/)[1] : 0;
      const lh = label ? +label.match(/height="([\d.]+)"/)[1] : 0;
      const bw = Math.max(w, lw);
      if (x > 0 && x + bw > MAXW) { x = 0; y += rowH + ROWGAP; rowH = 0; }
      const bx = x + (bw - w) / 2;
      const on = this.sel.indexOf(k);
      const stroke = s.name ? SET_COLORS[s.name] : INK;
      out += `<g data-set="${k}" class="bag ${on >= 0 ? 'sel' : ''} ${k === this.fresh ? 'fresh' : ''}">
        <rect x="${bx}" y="${y}" width="${w}" height="${h}" rx="${h * 0.42}" fill="#fdf8ec" stroke="${stroke}" stroke-width="5"/>`;
      if (!s.elems.length) out += `<path d="M${bx + PAD},${y + h - PAD} L${bx + PAD + S},${y + PAD}" stroke="#5a5146" stroke-width="3"/>`;
      s.elems.forEach((a, i) => { out += atomSVG(a, bx + PAD + i * (S + GAP), y + PAD, S); });
      if (on >= 0) out += `<circle cx="${bx + w - 6}" cy="${y + 6}" r="15" fill="${INK}"/><text x="${bx + w - 6}" y="${y + 12}" text-anchor="middle" class="sel-num">${on + 1}</text>`;
      if (label) out += place(label, x + (bw - lw) / 2, y + h + 8);
      out += '</g>';
      rowH = Math.max(rowH, h + (label ? lh + 8 : 0));
      x += bw + 34;
      maxX = Math.max(maxX, x - 34);
    });
    const W = Math.max(maxX + 40, 520), H = Math.max(y + rowH + 40, 200);
    this.svg.setAttribute('viewBox', `${-(W - maxX) / 2} -20 ${W} ${H}`);
    this.svg.innerHTML = out;
    this.fresh = -1;
  }

  win() {
    this.locked = true;
    const n = this.built, par = this.L.par;
    this.screen.say('C’est construit !');
    this.screen.finish(starsFor(n, par), `${n} opération${n > 1 ? 's' : ''} ; la plus courte construction en compte ${par}.`);
  }
}

// --------------------------------------------------------------- grilles --

export class GridPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.G = this.L.grid;
    this.forbidden = new Set(this.G.forbidden || []);
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    const shows = this.L.shows || [];
    screen.$('.cards').innerHTML = `<p class="goal-text">À dessiner : ${this.G.text || GOALS[this.G.goal]}.</p>` +
      shows.map((s) => `<div class="given-grid"><span class="card-name">${s.name}</span>${s.html}</div>`).join('');
    this.reset();
  }

  reset() {
    this.cells = new Set();
    this.moves = 0;
    this.history = [];
    this.locked = false;
    this.render();
    this.update();
    this.screen.say('Touche une case pour la cocher ou la décocher : la ligne est l’élément de départ, la colonne son image.');
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.history.length) {
      const k = this.history.pop();
      if (this.cells.has(k)) this.cells.delete(k); else this.cells.add(k);
      this.moves--;
      this.render();
      this.update();
      this.feedback();
    }
  }

  tap(e) {
    if (this.locked) return;
    const c = e.target.closest('[data-cell]');
    if (!c) return;
    const k = c.dataset.cell;
    if (this.forbidden.has(k)) { this.screen.say('Cette case est interdite.'); return; }
    if (this.cells.has(k)) this.cells.delete(k); else this.cells.add(k);
    this.history.push(k);
    this.moves++;
    this.render();
    this.update();
    if (!this.feedback() || this.L.kind === 'impossible') return;
    this.win();
  }

  /** Dit ce qui manque encore ; rend vrai si la grille convient. */
  feedback() {
    const { ok, issues } = check(this.L, this.cells);
    if (ok) return true;
    this.screen.say(issues.length > 2 ? `${issues.slice(0, 2).join(' ; ')}…` : issues.join(' ; ') + '.');
    return false;
  }

  update() {
    const L = this.L;
    this.screen.$('.status').innerHTML = `Cases touchées : <b>${this.moves}</b>` + (L.par ? ` <span class="par">· ${L.par} cases suffisent</span>` : '');
  }

  render() {
    const { rows, cols } = this.G;
    const S = 56, GAP = 12, C = S + GAP;
    let out = '';
    cols.forEach((b, j) => { out += atomSVG(b, (j + 1) * C, 0, S); });
    rows.forEach((a, i) => {
      out += atomSVG(a, 0, (i + 1) * C, S);
      cols.forEach((_, j) => {
        const k = cell(i, j), x = (j + 1) * C, y = (i + 1) * C;
        const cls = this.forbidden.has(k) ? 'forbidden' : this.cells.has(k) ? 'on' : '';
        out += `<g data-cell="${k}" class="gcell ${cls}"><rect x="${x}" y="${y}" width="${S}" height="${S}" rx="8"/>` +
          // La coche est un rond : elle ne se confond pas avec un carré-élément.
          (this.cells.has(k) ? `<circle class="mark" cx="${x + S / 2}" cy="${y + S / 2}" r="${S * 0.24}"/>` : '') + '</g>';
      });
    });
    // Les lignes de séparation entre en-têtes et cases.
    const W = (cols.length + 1) * C, H = (rows.length + 1) * C;
    out += `<path d="M${C - GAP / 2},${-GAP / 2} V${H - GAP / 2} M${-GAP / 2},${C - GAP / 2} H${W - GAP / 2}" stroke="${INK}" stroke-width="2" opacity=".35"/>`;
    const vw = Math.max(W + 60, 420), vh = H + 50;
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out;
  }

  win() {
    this.locked = true;
    const n = this.moves, par = this.L.par;
    this.screen.say('La grille convient !');
    this.screen.finish(starsFor(n, par), `${n} case${n > 1 ? 's' : ''} touchée${n > 1 ? 's' : ''} ; il en faut ${par}.`);
  }
}
