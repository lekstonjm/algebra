// Les deux mécaniques du Livre II qui ne sont pas de la réécriture :
//  - SetsPlay : construire un ensemble avec ∪, ∩ et ∖ ;
//  - GridPlay : cocher la grille d'une relation entre deux ensembles.
// Chacune reçoit l'écran (LevelScreen) et s'occupe de la planche et du panneau.
import { atomSVG, setSVG, treeSVG, opSVG, wordSVG, cayleySVG, SET_COLORS } from './glyph.js';
import { checkFill, powers, leak, coset, conjLeak, inverseOf } from './cayley.js';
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
    const shows = [...(this.L.shows || [])];
    // Pour un morphisme, les deux tables : celle du départ et celle de l'arrivée.
    if (this.G.hom) {
      const { G, H } = this.G.hom;
      shows.push({ name: 'départ', html: cayleySVG(G.elems, G.rows, { s: 14 }) }, { name: 'arrivée', html: cayleySVG(H.elems, H.rows, { s: 14 }) });
    }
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

// ------------------------------------------------------ tables de Cayley --

const TS = 56, TG = 12, TC = TS + TG;

/** Dessine une table : en-têtes (data-h), cases (data-cell), ce que dit cls(i, j). */
function tableBoard(elems, rows, { cls = () => '', head = () => '' } = {}) {
  let out = '';
  elems.forEach((a, k) => {
    out += `<g data-h="${a}" class="thead ${head(a)}">${atomSVG(a, (k + 1) * TC, 0, TS)}</g>`;
    out += `<g data-h="${a}" class="thead ${head(a)}">${atomSVG(a, 0, (k + 1) * TC, TS)}</g>`;
  });
  rows.forEach((r, i) => r.forEach((c, j) => {
    const x = (j + 1) * TC, y = (i + 1) * TC;
    out += `<g data-cell="${cell(i, j)}" class="tcell ${cls(i, j)}">` + (c === '.'
      ? `<rect class="blank" x="${x}" y="${y}" width="${TS}" height="${TS}" rx="8"/>`
      : `<rect class="halo" x="${x - 4}" y="${y - 4}" width="${TS + 8}" height="${TS + 8}" rx="10"/>${atomSVG(c, x, y, TS)}`) + '</g>';
  }));
  const W = (elems.length + 1) * TC;
  out += `<path d="M${TC - TG / 2},${-TG / 2} V${W - TG / 2} M${-TG / 2},${TC - TG / 2} H${W - TG / 2}" stroke="${INK}" stroke-width="2" opacity=".35"/>`;
  return { out, W };
}

/** Désigner dans une table un élément, une case ou trois éléments. */
export class PickPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.law = this.L.law;
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    screen.$('.cards').innerHTML = `<p class="goal-text">La case de la ligne x et de la colonne y contient x⋆y.</p>`;
    this.reset();
  }

  get tells() {
    return { element: 'Touche un en-tête, en haut ou à gauche.', cell: 'Touche une case de la table.', triple: 'Touche trois en-têtes, dans l’ordre : x, puis y, puis z.' }[this.L.pick];
  }

  reset() {
    this.picked = [];
    this.tries = 0;
    this.locked = false;
    this.render();
    this.update();
    this.screen.say(this.tells);
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.picked.length) { this.picked.pop(); this.render(); }
  }

  tap(e) {
    if (this.locked) return;
    const { pick } = this.L, E = this.law.elems;
    let choice;
    if (pick === 'cell') {
      const c = e.target.closest('[data-cell]');
      if (!c) return;
      const [i, j] = c.dataset.cell.split(',').map(Number);
      choice = [E[i], E[j]];
      this.picked = choice;
    } else {
      const h = e.target.closest('[data-h]');
      if (!h) return;
      this.picked = pick === 'element' ? [h.dataset.h] : [...(this.picked.length >= 3 ? [] : this.picked), h.dataset.h];
      if (this.picked.length < (pick === 'element' ? 1 : 3)) {
        this.render();
        this.screen.say(`${this.picked.map((a) => wordSVG([a], { s: 16 })).join(' ')} : ${this.picked.length === 1 ? 'choisis y' : 'choisis z'}.`);
        return;
      }
      choice = this.picked;
    }
    this.render();
    if (this.L.ok(choice) && this.L.kind !== 'impossible') {
      this.screen.say(this.L.yes(choice));
      this.win();
      return;
    }
    this.tries++;
    this.update();
    this.screen.say(this.L.why(choice));
  }

  update() {
    this.screen.$('.status').innerHTML = `Essais manqués : <b>${this.tries}</b>`;
  }

  render() {
    const E = this.law.elems, P = this.picked, pick = this.L.pick;
    const { out, W } = tableBoard(E, this.law.rows, {
      cls: (i, j) => (pick === 'cell' && P[0] === E[i] && P[1] === E[j] ? 'sel' : ''),
      head: (a) => (pick !== 'cell' && P.includes(a) ? 'sel' : ''),
    });
    let chips = '';
    if (pick === 'triple' && P.length) {
      // Les éléments choisis, sous la table : x, y, z.
      const x0 = (W - 3 * 90) / 2;
      chips = P.map((a, k) => `<text x="${x0 + k * 90 + 14}" y="${W + 44}" text-anchor="middle" style="font: italic 26px 'Libre Caslon Text', serif; fill: ${INK}">${'xyz'[k]}</text>${atomSVG(a, x0 + k * 90 + 32, W + 18, 40)}`).join('');
    }
    const vw = Math.max(W + 60, 420), vh = W + (pick === 'triple' ? 120 : 50);
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out + chips;
  }

  win() {
    this.locked = true;
    const n = this.tries;
    this.screen.finish(n === 0 ? 3 : n <= 2 ? 2 : 1, n === 0 ? 'Du premier coup.' : `${n} essai${n > 1 ? 's' : ''} manqué${n > 1 ? 's' : ''} avant la bonne réponse.`);
  }
}

/** Compléter une table : touche une case vide, puis la couleur à y mettre. */
export class TablePlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.F = this.L.fill;
    this.given = this.F.given.map((r) => (typeof r === 'string' ? r.split(/\s+/) : r.slice()));
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    const goals = [];
    if (this.F.goals.includes('latin')) goals.push('chaque ligne et chaque colonne contient chaque élément une seule fois');
    if (this.F.goals.includes('commutative')) goals.push('la table est symétrique par rapport à la diagonale');
    if (this.F.neutral) goals.push(`${wordSVG([this.F.neutral], { s: 16 })} est neutre`);
    if (this.F.expect) goals.push('chaque case donne la classe du produit');
    screen.$('.cards').innerHTML = `<p class="goal-text">À obtenir : ${goals.join(' ; ')}.</p>` + (this.F.note ? `<p class="goal-text">${this.F.note}</p>` : '');
    this.reset();
  }

  reset() {
    this.rows = this.given.map((r) => r.slice());
    this.cur = null;
    this.moves = 0;
    this.history = [];
    this.locked = false;
    this.render();
    this.update();
    this.screen.say('Touche une case vide, puis la couleur à y mettre.');
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.history.length) {
      const { i, j, was } = this.history.pop();
      this.rows[i][j] = was;
      this.moves--;
      this.render();
      this.update();
      this.feedback();
    }
  }

  tap(e) {
    if (this.locked) return;
    const f = e.target.closest('[data-fill]');
    if (f) {
      if (!this.cur) { this.screen.say('Choisis d’abord une case.'); return; }
      const [i, j] = this.cur;
      this.history.push({ i, j, was: this.rows[i][j] });
      this.rows[i][j] = f.dataset.fill;
      this.moves++;
      this.cur = null;
      this.render();
      this.update();
      if (this.feedback() && this.L.kind !== 'impossible') this.win();
      return;
    }
    const c = e.target.closest('[data-cell]');
    if (!c) return;
    const [i, j] = c.dataset.cell.split(',').map(Number);
    if (this.given[i][j] !== '.') { this.screen.say('Cette case est donnée : on n’y touche pas.'); return; }
    this.cur = this.cur && this.cur[0] === i && this.cur[1] === j ? null : [i, j];
    this.render();
    if (this.cur) {
      const E = this.F.elems;
      this.screen.say(`Case ${wordSVG([E[i]], { s: 16 })}⋆${wordSVG([E[j]], { s: 16 })} choisie : touche la couleur à y mettre, sous la table.`);
    }
  }

  /** Dit ce qui ne va pas encore ; rend vrai si la table convient. */
  feedback() {
    const { ok, left, issues } = checkFill(this.L, this.rows);
    if (ok) return true;
    if (issues.length) this.screen.say(issues.slice(0, 2).join(' ; ') + (issues.length > 2 ? '…' : '.'));
    else this.screen.say(`Encore ${left} case${left > 1 ? 's' : ''} à remplir.`);
    return false;
  }

  update() {
    const L = this.L;
    this.screen.$('.status').innerHTML = `Cases remplies : <b>${this.moves}</b>` + (L.par ? ` <span class="par">· ${L.par} suffisent</span>` : '');
  }

  render() {
    const E = this.F.elems, cur = this.cur;
    const { out, W } = tableBoard(E, this.rows, {
      cls: (i, j) => [this.given[i][j] !== '.' ? 'given' : 'mine', cur && cur[0] === i && cur[1] === j ? 'sel' : ''].join(' '),
    });
    // La palette, sous la table.
    const pw = E.length * TC - TG, px = (W - pw) / 2 + TC / 2, py = W + 20;
    const pal = E.map((a, k) => `<g data-fill="${a}" class="fill ${cur ? '' : 'off'}">${atomSVG(a, px + k * TC, py, TS)}</g>`).join('');
    const vw = Math.max(W + 60, 420), vh = W + TC + 60;
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out + pal;
  }

  win() {
    this.locked = true;
    const n = this.moves, par = this.L.par;
    this.screen.say('La table convient !');
    this.screen.finish(starsFor(n, par), `${n} case${n > 1 ? 's' : ''} remplie${n > 1 ? 's' : ''} ; il en faut ${par}.`);
  }
}

/** Calculer les puissances d'un élément en lisant la table, jusqu'au neutre. */
export class OrbitPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.law = this.L.law;
    this.target = powers(this.law, this.L.x);
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    const x = wordSVG([this.L.x], { s: 16 });
    screen.$('.cards').innerHTML = `<p class="goal-text">x = ${x}. Chaque puissance s’obtient en composant la précédente avec ${x} : ligne de la précédente, colonne de ${x}.</p>`;
    this.reset();
  }

  reset() {
    this.chain = [this.L.x];
    this.tries = 0;
    this.locked = false;
    this.render();
    this.update();
    this.ask();
  }

  ask() {
    const n = this.chain.length, prev = this.chain.at(-1);
    this.screen.say(`x<sup>${n + 1}</sup> = ${wordSVG([prev], { s: 16 })}⋆${wordSVG([this.L.x], { s: 16 })} : touche sa couleur, sous la table.`);
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.chain.length > 1) { this.chain.pop(); this.render(); this.ask(); }
  }

  tap(e) {
    if (this.locked) return;
    const f = e.target.closest('[data-fill]');
    if (!f) return;
    const want = this.target[this.chain.length], got = f.dataset.fill, prev = this.chain.at(-1);
    if (got !== want) {
      this.tries++;
      this.update();
      this.screen.say(`Non : dans la table, la ligne de ${wordSVG([prev], { s: 16 })} et la colonne de ${wordSVG([this.L.x], { s: 16 })} se croisent sur une autre couleur.`);
      return;
    }
    this.chain.push(got);
    this.render();
    if (this.chain.length === this.target.length) this.win();
    else this.ask();
  }

  update() {
    this.screen.$('.status').innerHTML = `Erreurs de lecture : <b>${this.tries}</b>`;
  }

  render() {
    const E = this.law.elems, n = this.chain.length;
    const prev = this.chain.at(-1), x = this.L.x;
    const { out, W } = tableBoard(E, this.law.rows, {
      // On éclaire la ligne de la dernière puissance et la colonne de x.
      head: (a) => (a === x || a === prev ? 'sel' : ''),
      cls: (i, j) => (!this.locked && E[i] === prev && E[j] === x ? 'sel' : ''),
    });
    // La chaîne des puissances, sous la table.
    // Une seule case vide, pour la prochaine puissance : on ne dit pas combien il en reste.
    const CS = 48, CG = 30, cw = Math.min(this.chain.length + 1, this.target.length) * (CS + CG) - CG;
    const cx0 = (W - cw) / 2, cy = W + 46;
    let chain = '';
    this.chain.forEach((a, k) => {
      const px = cx0 + k * (CS + CG);
      chain += `<text x="${px + CS / 2}" y="${cy - 10}" text-anchor="middle" style="font: italic 22px 'Libre Caslon Text', serif; fill: ${INK}">x<tspan dy="-8" font-size="15">${k + 1}</tspan></text>` + atomSVG(a, px, cy, CS);
    });
    for (let k = n; k < n + 1 && !this.locked; k++) {
      const px = cx0 + k * (CS + CG);
      chain += `<rect x="${px}" y="${cy}" width="${CS}" height="${CS}" rx="7" fill="none" stroke="#8a8174" stroke-width="2" stroke-dasharray="5 4"/>`;
      if (k === n) chain += `<text x="${px + CS / 2}" y="${cy + CS / 2 + 10}" text-anchor="middle" style="font: 28px 'Libre Caslon Text', serif; fill: #8a8174">?</text>`;
    }
    const py = cy + CS + 30, pw = E.length * TC - TG, px0 = (W - pw) / 2;
    const pal = this.locked ? '' : E.map((a, k) => `<g data-fill="${a}" class="fill">${atomSVG(a, px0 + k * TC, py, TS)}</g>`).join('');
    const vw = Math.max(W, cw) + 60, vh = py + TS + 40;
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out + chain + pal;
  }

  win() {
    this.locked = true;
    this.render();
    const n = this.chain.length, t = this.tries;
    this.screen.say(`On retrouve le neutre : ${wordSVG([this.L.x], { s: 16 })} est d’ordre ${n}.`);
    this.screen.finish(t === 0 ? 3 : t <= 2 ? 2 : 1, t === 0 ? 'Sans une erreur de lecture.' : `${t} erreur${t > 1 ? 's' : ''} de lecture.`);
  }
}

// ---------------------------------------------------------- sous-groupes --

const sqs = (a) => wordSVG([a], { s: 16 });
const bagOf = (S) => setSVG(S, { s: 16 });

/** Les en-têtes de la table qu'on touche pour choisir des éléments. */
function headBoard(law, { cls = () => '', head = () => '', cols = [] } = {}) {
  const E = law.elems;
  return tableBoard(E, law.rows, {
    head,
    // Les colonnes de H sont éclairées : x⋆H se lit sur la ligne de x, dans ces colonnes.
    cls: (i, j) => [cls(i, j), cols.includes(E[j]) ? 'hcol' : ''].join(' '),
  });
}

/**
 * Choisir une partie de la table (touche les en-têtes) qui soit un
 * sous-groupe d'une taille donnée, ou une partie précise (sub.target).
 */
export class SubsetPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.law = this.L.law;
    this.sub = this.L.sub;
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    screen.$('.cards').innerHTML = `<p class="goal-text">À choisir : ${this.sub.text}.</p>` +
      (this.sub.H ? `<p class="goal-text">H = ${bagOf(this.sub.H)}</p>` : '') +
      (this.L.shows || []).map((x) => `<div class="given-grid"><span class="card-name">${x.name}</span>${x.html}</div>`).join('');
    this.reset();
  }

  reset() {
    this.sel = [];
    this.moves = 0;
    this.history = [];
    this.locked = false;
    this.render();
    this.update();
    this.screen.say('Touche un en-tête pour prendre ou rendre un élément.');
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.history.length) {
      this.sel = this.history.pop();
      this.moves--;
      this.render();
      this.update();
      this.feedback();
    }
  }

  tap(e) {
    if (this.locked) return;
    const h = e.target.closest('[data-h]');
    if (!h) return;
    const a = h.dataset.h;
    this.history.push(this.sel);
    const set = new Set(this.sel);
    if (set.has(a)) set.delete(a); else set.add(a);
    this.sel = this.law.elems.filter((x) => set.has(x));
    this.moves++;
    this.render();
    this.update();
    if (this.feedback() && this.L.kind !== 'impossible') this.win();
  }

  /** Dit ce qui ne va pas encore ; rend vrai si la partie convient. */
  feedback() {
    const S = this.sel, sub = this.sub, T = this.law;
    if (!S.length) { this.screen.say('La partie est vide.'); return false; }
    const say = (html) => { this.screen.say(`${bagOf(S)} : ${html}`); return false; };
    if (sub.target) {
      const want = new Set(sub.target);
      if (S.length === want.size && S.every((x) => want.has(x))) return true;
      if (sub.hint) return say(sub.hint(S));
    }
    const out = leak(T, S);
    if (out) return say(`${sqs(out[0])}⋆${sqs(out[1])} = ${sqs(out[2])}, qui n’est pas dans la partie.`);
    if (sub.normal) {
      const c = conjLeak(T, S);
      if (c) return say(`c’est un sous-groupe, mais pas distingué : ${sqs(c[0])}⋆${sqs(c[1])}⋆${sqs(inverseOf(T, c[0]))} = ${sqs(c[2])}, qui n’y est pas.`);
    }
    const missing = (sub.contains || []).filter((x) => !S.includes(x));
    if (missing.length) return say(`c’est un sous-groupe, mais il lui manque ${missing.map(sqs).join(', ')}.`);
    if (sub.target) return say(`c’est un sous-groupe, mais pas ${sub.short}.`);
    if (sub.size && S.length !== sub.size) return say(`c’est un sous-groupe à ${S.length} élément${S.length > 1 ? 's' : ''} ; il en faut ${sub.size}.`);
    if (sub.sizes && !sub.sizes.includes(S.length)) return say(`c’est un sous-groupe à ${S.length} élément${S.length > 1 ? 's' : ''} : ce n’est pas ce qu’on cherche.`);
    return true;
  }

  update() {
    const L = this.L;
    this.screen.$('.status').innerHTML = `En-têtes touchés : <b>${this.moves}</b>` + (L.par ? ` <span class="par">· ${L.par} suffisent</span>` : '');
  }

  render() {
    const { out, W } = headBoard(this.law, {
      head: (a) => (this.sel.includes(a) ? 'sel' : ''),
      cols: this.sub.H || [],
    });
    const bag = this.sel.length ? setSVG(this.sel, { s: 40 }) : '';
    const bw = bag ? +bag.match(/width="([\d.]+)"/)[1] : 0;
    const bh = bag ? +bag.match(/height="([\d.]+)"/)[1] : 60;
    const vw = Math.max(W, bw) + 60, vh = W + bh + 50;
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out + (bag ? place(bag, (W - bw) / 2, W + 20) : '');
  }

  win() {
    this.locked = true;
    const n = this.moves, par = this.L.par;
    this.screen.say(`${bagOf(this.sel)} convient.`);
    this.screen.finish(starsFor(n, par), `${n} en-tête${n > 1 ? 's' : ''} touché${n > 1 ? 's' : ''} ; il en faut ${par}.`);
  }
}

/** Ranger le groupe en classes x⋆H : chaque classe trouvée se range sous la table. */
export class CosetsPlay {
  constructor(screen) {
    this.screen = screen;
    this.L = screen.level;
    this.law = this.L.law;
    this.H = this.L.H;
    this.wrap = screen.$('.board-wrap');
    this.wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = this.wrap.firstChild;
    this.svg.addEventListener('click', (e) => this.tap(e));
    screen.$('.cards').innerHTML = `<p class="goal-text">H = ${bagOf(this.H)}. La classe de x est x⋆H : sur la ligne de x, les cases des colonnes éclairées.</p>`;
    this.reset();
  }

  reset() {
    this.sel = [];
    this.classes = [];
    this.moves = 0;
    this.locked = false;
    this.render();
    this.update();
    this.screen.say('Touche les en-têtes d’une classe ; quand elle est complète, elle se range sous la table.');
  }

  act(a) {
    if (this.locked) return;
    if (a === 'reset') this.reset();
    else if (a === 'undo') {
      if (this.sel.length) this.sel = [];
      else this.classes.pop();
      this.render();
      this.update();
    }
  }

  get placed() { return new Set(this.classes.flat()); }

  tap(e) {
    if (this.locked) return;
    const h = e.target.closest('[data-h]');
    if (!h) return;
    const a = h.dataset.h;
    if (this.placed.has(a)) { this.screen.say(`${sqs(a)} est déjà rangé dans une classe.`); return; }
    const set = new Set(this.sel);
    if (set.has(a)) set.delete(a); else set.add(a);
    this.sel = this.law.elems.filter((x) => set.has(x));
    this.moves++;
    const n = this.H.length;
    if (this.sel.length === n) {
      const x = this.sel[0], c = coset(this.law, x, this.H);
      if (c.join() === this.sel.join()) {
        this.classes.push(this.sel);
        this.sel = [];
        this.render();
        this.update();
        if (this.placed.size === this.law.elems.length) { this.win(); return; }
        this.screen.say(`Une classe de plus : ${bagOf(c)}. Il reste ${this.law.elems.length - this.placed.size} éléments à ranger.`);
        return;
      }
      this.render();
      this.update();
      this.screen.say(`${bagOf(this.sel)} n’est pas une classe : celle de ${sqs(x)} est ${sqs(x)}⋆H = ${bagOf(c)}.`);
      return;
    }
    this.render();
    this.update();
    this.screen.say(this.sel.length > n
      ? `Une classe a autant d’éléments que H : ${n}.`
      : `${bagOf(this.sel)} : encore ${n - this.sel.length} élément${n - this.sel.length > 1 ? 's' : ''}.`);
  }

  update() {
    const L = this.L;
    this.screen.$('.status').innerHTML = `Classes : <b>${this.classes.length}</b> · en-têtes touchés : <b>${this.moves}</b>` + (L.par ? ` <span class="par">· ${L.par} suffisent</span>` : '');
  }

  render() {
    const placed = this.placed;
    const { out, W } = headBoard(this.law, {
      head: (a) => (this.sel.includes(a) ? 'sel' : placed.has(a) ? 'done' : ''),
      cols: this.H,
    });
    // Les classes rangées, côte à côte sous la table.
    const bags = this.classes.map((c) => setSVG(c, { s: 30 }));
    const ws = bags.map((b) => +b.match(/width="([\d.]+)"/)[1]);
    const total = ws.reduce((a, b) => a + b, 0) + Math.max(0, bags.length - 1) * 16;
    let x = (W - total) / 2, row = '';
    bags.forEach((b, k) => { row += place(b, x, W + 24); x += ws[k] + 16; });
    const bh = bags.length ? Math.max(...bags.map((b) => +b.match(/height="([\d.]+)"/)[1])) : 50;
    const vw = Math.max(W, total) + 60, vh = W + bh + 50;
    this.svg.setAttribute('viewBox', `${-(vw - W) / 2} -25 ${vw} ${vh}`);
    this.svg.innerHTML = out + row;
  }

  win() {
    this.locked = true;
    const n = this.moves, par = this.L.par, k = this.classes.length;
    this.screen.say(`Le groupe est rangé en ${k} classes de ${this.H.length} éléments.`);
    this.screen.finish(starsFor(n, par), `${n} en-tête${n > 1 ? 's' : ''} touché${n > 1 ? 's' : ''} ; il en faut ${par}.`);
  }
}
