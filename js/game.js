// Écran d'une proposition : planche à gauche (le terme), page à droite
// (énoncé, axiomes, déduction).
import { applyRule, same, palette, key } from './term.js';
import { atomSVG, frameSVG, opSVG, wordLayout, treeLayout, termSVG, ruleSVG, wordSVG } from './glyph.js';
import { LEVELS } from './data/levels.js';
import { SetsPlay, GridPlay, PickPlay, TablePlay, OrbitPlay, SubsetPlay, CosetsPlay } from './play.js';
import { setSVG as bagSVG, cayleySVG } from './glyph.js';

const GRID_GOALS = { map: 'une application', injective: 'une injection', surjective: 'une surjection', bijective: 'une bijection', equal: 'la grille demandée' };

/** Ce qu'il faut obtenir, dessiné dans la barre d'outils. */
function goalHTML(L) {
  if (L.mode === 'sets') return bagSVG(L.goal, { s: 18 });
  if (L.mode === 'pick') return `<span class="goal-word">${{ element: 'un élément', cell: 'une case', triple: 'trois éléments' }[L.pick]}</span>`;
  if (L.mode === 'table') return `<span class="goal-word">${L.kind === 'impossible' ? 'la table, si l’on peut' : 'la table complète'}</span>`;
  if (L.mode === 'subset') return `<span class="goal-word">${L.sub.short}</span>`;
  if (L.mode === 'cosets') return `<span class="goal-word">ranger en classes</span>`;
  if (L.mode === 'orbit') return `<span class="goal-word">revenir au neutre</span>`;
  if (L.mode === 'grid') return `<span class="goal-word">${L.grid.short || GRID_GOALS[L.grid.goal]}</span>`;
  return termSVG(L.goal, L.mode, { s: 22 });
}

const ROMAN_DIGITS = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** Chiffres romains (jusqu'à XXXIX, bien assez pour un livre). */
export function roman(n) {
  let out = '';
  for (const [v, d] of ROMAN_DIGITS) while (n >= v) { out += d; n -= v; }
  return out;
}
export const KIND = { problem: 'Problème', theorem: 'Théorème', impossible: 'Impossibilité' };

export function starsHTML(n, max = 3) {
  return '<span class="stars">' + Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}">★</i>`).join('') + '</span>';
}

const shuffle = (a) => {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

const S = 60, GAP = 16; // taille d'un carré et d'un espace sur la planche

// ------------------------------------------------------------- planche --

/** La planche : dessine le terme et gère le choix d'un morceau. */
class Board {
  constructor(wrap, mode, onSelect) {
    this.mode = mode;
    this.onSelect = onSelect;
    this.sel = null;
    this.locked = false;
    wrap.innerHTML = '<svg class="board" preserveAspectRatio="xMidYMid meet"></svg>';
    this.svg = wrap.firstChild;
    this.svg.addEventListener('pointerdown', (e) => this.down(e));
    this.svg.addEventListener('pointermove', (e) => this.move(e));
    this.svg.addEventListener('pointerup', (e) => this.up(e));
    this.svg.addEventListener('pointercancel', () => { this.drag = null; });
  }

  setTerm(term, fresh = null) {
    this.term = term;
    this.sel = null;
    this.fresh = fresh;
    this.render();
  }

  select(sel) {
    this.sel = sel;
    this.render();
    this.onSelect(sel);
  }

  render() {
    if (this.mode === 'word') this.renderWord(); else this.renderTree();
    this.fresh = null; // l'animation ne joue qu'une fois
  }

  renderWord() {
    const w = this.term, sel = this.sel;
    const items = wordLayout(w, S, GAP).map((it) => ({ ...it, x: it.x + GAP }));
    const width = Math.max(w.length * (S + GAP) + GAP, S + 2 * GAP);
    const vbW = Math.max(width + 80, 520), vbH = S + 110;
    this.svg.setAttribute('viewBox', `${-(vbW - width) / 2} ${-55} ${vbW} ${vbH}`);
    let out = '';
    if (sel && sel.j > sel.i) {
      const x0 = sel.i * (S + GAP) + GAP / 2, x1 = sel.j * (S + GAP) + GAP / 2;
      out += `<rect class="sel-box" x="${x0}" y="${-GAP / 2 - 4}" width="${x1 - x0}" height="${S + GAP + 8}" rx="8"/>`;
    }
    // Les espaces, où l'on peut insérer un morceau.
    for (let k = 0; k <= w.length; k++) {
      const x = k * (S + GAP);
      const on = sel && sel.i === k && sel.j === k;
      if (!w.length) {
        // Le mot vide : une case en pointillés barrée, qu'on peut choisir pour y insérer.
        out += `<g data-gap="0" class="gap-empty ${on ? 'on' : ''}">
          <rect x="${GAP}" y="0" width="${S}" height="${S}" fill="transparent" stroke-dasharray="7 6"/>
          <path d="M${GAP + S * 0.15},${S * 0.85} L${GAP + S * 0.85},${S * 0.15}"/></g>`;
      } else {
        out += `<rect data-gap="${k}" class="gap ${on ? 'on' : ''}" x="${x + 2}" y="-6" width="${GAP - 4}" height="${S + 12}" rx="3"/>`;
      }
    }
    items.forEach((it, i) => {
      const fr = this.fresh && i >= this.fresh.i && i < this.fresh.j ? 'fresh' : '';
      out += `<g data-i="${i}" class="atom ${fr}">${atomSVG(it.a, it.x, 0, S)}</g>`;
    });
    if (this.fresh && this.fresh.i === this.fresh.j && w.length) {
      const x = this.fresh.i * (S + GAP) + GAP / 2;
      out += `<line class="fresh-cut" x1="${x}" y1="-10" x2="${x}" y2="${S + 10}"/>`;
    }
    this.svg.innerHTML = out;
  }

  renderTree() {
    const L = treeLayout(this.term, S);
    const vbW = Math.max(L.w + 80, 520), vbH = Math.max(L.h + 90, S + 110);
    this.svg.setAttribute('viewBox', `${-(vbW - L.w) / 2} ${-(vbH - L.h) / 2} ${vbW} ${vbH}`);
    const key = (p) => p.join('');
    const selK = this.sel ? key(this.sel.path) : null;
    const frK = this.fresh ? key(this.fresh.path) : null;
    let out = '';
    for (const it of L.items) {
      const k = key(it.path);
      const cls = `${k === selK ? 'sel' : ''} ${frK !== null && k.startsWith(frK) ? 'fresh' : ''}`;
      if (it.kind === 'frame') out += `<g data-path="${k}" class="frame ${cls}">${frameSVG(it, S)}</g>`;
      else if (it.kind === 'op') out += `<g data-path="${k}" class="frame opsym">${opSVG(it.op, it.x, it.y, S)}</g>`;
      else out += `<g data-path="${k}" class="atom ${cls}">${atomSVG(it.a, it.x, it.y, S)}</g>`;
    }
    this.svg.innerHTML = out;
  }

  // Choix d'un morceau : toucher, glisser, ou toucher un voisin pour étendre.
  down(e) {
    if (this.locked) return;
    const el = e.target.closest('[data-i],[data-gap],[data-path]');
    if (!el) { this.select(null); return; }
    if (el.dataset.path !== undefined) {
      const path = [...el.dataset.path].map(Number);
      const same = this.sel && this.sel.path.join('') === el.dataset.path;
      this.select(same ? null : { path });
      return;
    }
    if (el.dataset.gap !== undefined) {
      const k = +el.dataset.gap;
      this.select({ i: k, j: k });
      return;
    }
    const i = +el.dataset.i;
    this.drag = { anchor: i, moved: false, prev: this.sel };
    this.svg.setPointerCapture(e.pointerId);
  }

  move(e) {
    if (!this.drag) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-i]');
    if (!el) return;
    const k = +el.dataset.i, a = this.drag.anchor;
    if (k === a && !this.drag.moved) return;
    this.drag.moved = true;
    this.sel = { i: Math.min(a, k), j: Math.max(a, k) + 1 };
    this.render();
  }

  up() {
    if (!this.drag) return;
    const { anchor: i, moved, prev } = this.drag;
    this.drag = null;
    if (moved) { this.onSelect(this.sel); return; }
    let sel = { i, j: i + 1 };
    if (prev && prev.j > prev.i) {
      if (i === prev.j) sel = { i: prev.i, j: i + 1 };
      else if (i === prev.i - 1) sel = { i, j: prev.j };
      else if (prev.i === i && prev.j === i + 1) sel = null;
      else if (i >= prev.i && i < prev.j) sel = { i, j: i + 1 };
    }
    this.select(sel);
  }
}

// ------------------------------------------------------------- l'écran --

export class LevelScreen {
  constructor(root, level, store) {
    this.level = level;
    this.store = store;
    this.root = root;
    const L = level;
    const rewrite = L.mode === 'word' || L.mode === 'tree';
    const panel = rewrite ? 'Axiomes' : L.mode === 'sets' ? 'Opérations' : 'Données';
    root.innerHTML = `
      <div class="level m-${L.mode}">
        <header class="topbar">
          <a class="back" href="#/livre/${L.book}" title="Revenir au sommaire, sur le Livre ${L.book}">← Livre ${L.book}</a>
          <h1><span class="bk">Livre ${L.book} ·</span> Proposition ${roman(L.n)}. <em class="k-${L.kind}">${KIND[L.kind]}.</em></h1>
          <div class="opts"><button class="btn small ref-btn">Notions</button></div>
        </header>
        <main>
          <section class="plate">
            <div class="toolbar">
              <button class="tool" data-act="undo" title="Annuler le dernier coup">${ICON.undo}<span>Annuler</span></button>
              <button class="tool" data-act="reset" title="Revenir au terme de départ">${ICON.reset}<span>Recommencer</span></button>
              ${L.mode === 'word' ? `<button class="tool" data-act="all" title="Choisir tout le mot">${ICON.all}<span>Tout</span></button>` : ''}
              <span class="goal">Objectif : ${goalHTML(L)}</span>
            </div>
            <div class="board-wrap"></div>
            <div class="prompt"></div>
          </section>
          <aside class="page">
            <h2 class="ptitle">${L.title}</h2>
            <p class="enunc"><span class="dropcap">${stripTags(L.enunc)[0]}</span>${dropFirst(L.enunc)}</p>
            <div class="axioms"><h3>${panel}</h3><div class="cards"></div></div>
            <div class="status"></div>
            <div class="hints"></div>
            <div class="actions">
              <button class="btn hint-btn">Indice</button>
              ${L.kind === 'impossible' ? '<button class="btn primary impossible-btn">C’est impossible !</button>' : ''}
            </div>
            <div class="deriv" ${['grid', 'pick', 'table', 'orbit', 'subset', 'cosets'].includes(L.mode) ? 'hidden' : ''}><h3>${L.mode === 'sets' ? 'Constructions' : 'Déduction'}</h3><ol class="chain"></ol></div>
            <div class="work"></div>
          </aside>
        </main>
      </div>`;
    this.$ = (s) => root.querySelector(s);
    this.promptEl = this.$('.prompt');
    this.$('.ref-btn').addEventListener('click', () => window.dispatchEvent(new CustomEvent('show-reference')));
    this.$('.hint-btn').addEventListener('click', () => this.hint());
    this.$('.impossible-btn')?.addEventListener('click', () => this.startImpossible());
    root.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => this.act(b.dataset.act)));
    this.hintIdx = 0;
    if (!rewrite) {
      // Ensembles et grilles : une mécanique à part, qui gère planche et panneau.
      this.ctl = new ({ sets: SetsPlay, grid: GridPlay, pick: PickPlay, table: TablePlay, orbit: OrbitPlay, subset: SubsetPlay, cosets: CosetsPlay }[L.mode])(this);
      return;
    }
    this.board = new Board(this.$('.board-wrap'), L.mode, (sel) => this.onSelect(sel));
    this.renderCards();
    this.reset();
  }

  renderCards() {
    const L = this.level;
    const cards = this.$('.cards');
    cards.innerHTML = L.rules.map((r) => `
      <button class="card" data-rule="${r.id}" title="Appliquer au morceau choisi">
        <span class="card-name">${r.name}</span>
        ${r.table ? cayleySVG(r.table.elems, r.table.rows, { s: 18 }) : ruleSVG(r, L.mode, { s: 20 })}
      </button>`).join('');
    cards.querySelectorAll('[data-rule]').forEach((b) => b.addEventListener('click', () => this.apply(b)));
  }

  reset() {
    this.term = this.level.start;
    this.history = [];
    this.steps = [];
    this.won = false;
    this.board.locked = false;
    this.board.setTerm(this.term);
    this.renderChain();
    this.status();
    this.say(this.level.mode === 'tree'
      ? 'Touche un carré ou un cadre pour le choisir, puis touche un axiome.'
      : 'Touche un carré (ou glisse sur plusieurs) pour choisir un morceau, puis touche un axiome. L’espace entre deux carrés sert à insérer.');
  }

  act(a) {
    if (this.won) return;
    if (this.ctl) { this.ctl.act(a); return; }
    if (a === 'reset') this.reset();
    else if (a === 'undo' && this.history.length) {
      this.term = this.history.pop();
      this.steps.pop();
      this.board.setTerm(this.term);
      this.renderChain();
      this.status();
    } else if (a === 'all' && this.term.length) {
      this.board.select({ i: 0, j: this.term.length });
    }
  }

  say(html) { this.promptEl.innerHTML = html; }

  onSelect(sel) {
    if (!sel) { this.say('Rien n’est choisi.'); return; }
    if (this.level.mode === 'word' && sel.i === sel.j) this.say('Un espace est choisi : un axiome peut y insérer un morceau.');
    else this.say('Morceau choisi. Touche maintenant l’axiome à appliquer.');
  }

  apply(btn) {
    if (this.won) return;
    const L = this.level, sel = this.board.sel;
    const rule = L.rules.find((r) => r.id === btn.dataset.rule);
    if (!sel) {
      this.say(L.mode === 'tree' ? 'Choisis d’abord un carré ou un cadre.' : 'Choisis d’abord un morceau du mot : touche un carré, ou glisse sur plusieurs.');
      shake(btn);
      return;
    }
    const res = applyRule(rule, this.term, sel, L.mode, { ...L.opts, free: true });
    if (!res.length) {
      this.say('Cet axiome ne s’applique pas au morceau choisi.');
      shake(btn);
      return;
    }
    // Un résultat avec des jokers libres demande d'abord leur valeur.
    const go = (r) => (r.term ? this.commit(r.term, rule, sel) : this.pickJokers(r, (t) => this.commit(t, rule, sel)));
    if (res.length === 1) go(res[0]);
    else this.choose(res, go);
  }

  /**
   * Le joueur dit ce que vaut chaque joker libre : un carré de la palette,
   * un mot composé de plusieurs carrés, ou (dans les cadres) un morceau du terme.
   */
  pickJokers(r, done, vals = {}) {
    const L = this.level;
    const v = r.free.find((x) => !(x in vals));
    if (!v) { done(r.make(vals)); return; }
    const single = L.mode === 'tree' || r.atomic.includes(v);
    let cur = [];
    // Dans les cadres, on peut aussi prendre un morceau entier du terme.
    const pieces = L.mode === 'tree' && !r.atomic.includes(v) ? subtrees(this.term).filter((t) => Array.isArray(t)) : [];
    const items = [...palette(L).map((a) => ({ val: L.mode === 'tree' ? a : [a], glyph: wordSVG([a], { s: 30 }) })),
      ...pieces.map((t) => ({ val: t, glyph: termSVG(t, 'tree', { s: 16 }) }))];
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="modal-box joker-box">
      <h2>Que vaut ${wordSVG([v], { s: 30 })} ?</h2>
      <p class="small">${single
        ? (L.mode === 'tree' ? (pieces.length ? 'Ce joker apparaît sans venir du morceau choisi : choisis un carré, ou un cadre déjà présent.' : 'Ce joker apparaît sans venir du morceau choisi, et il a un inverse : choisis le carré qu’il vaut.') : 'Ce joker apparaît sans venir du morceau choisi : choisis le carré qu’il vaut.')
        : 'Ce joker apparaît sans venir du morceau choisi : compose ce qu’il vaut avec les carrés ci-dessous (au moins un).'}</p>
      <div class="jk-preview"></div>
      <div class="choices jk-palette">${items.map((it, i) => `<button class="choice" data-p="${i}">${it.glyph}</button>`).join('')}</div>
      <div class="actions">
        ${single ? '' : '<button class="btn jk-back">Effacer</button><button class="btn primary jk-ok" disabled>Valider</button>'}
        <button class="btn close">Annuler</button>
      </div></div>`;
    const preview = () => {
      const t = cur.length ? r.make({ ...vals, [v]: cur }) : r.make(vals);
      m.querySelector('.jk-preview').innerHTML = `<span class="small">Le terme deviendra :</span> ${termSVG(t, L.mode, { s: 24 })}`;
      const ok = m.querySelector('.jk-ok');
      if (ok) ok.disabled = !cur.length;
    };
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-p]');
      if (b) {
        const it = items[+b.dataset.p];
        if (single) { m.remove(); this.pickJokers(r, done, { ...vals, [v]: it.val }); return; }
        cur = [...cur, ...it.val];
        preview();
      } else if (e.target.closest('.jk-back')) {
        cur = cur.slice(0, -1);
        preview();
      } else if (e.target.closest('.jk-ok') && cur.length) {
        m.remove();
        this.pickJokers(r, done, { ...vals, [v]: cur });
      } else if (e.target === m || e.target.classList.contains('close')) m.remove();
    });
    document.body.appendChild(m);
    preview();
  }

  /** Plusieurs lectures possibles : on montre les résultats. */
  choose(res, cb) {
    const L = this.level;
    const m = document.createElement('div');
    m.className = 'modal';
    m.innerHTML = `<div class="modal-box"><h2>Plusieurs lectures</h2><p>L’axiome s’applique de plusieurs façons. Laquelle veux-tu ?</p>
      <div class="choices">${res.map((r, i) => `<button class="choice" data-k="${i}">${r.term
        ? termSVG(r.term, L.mode, { s: 22 })
        : `${termSVG(r.template, L.mode, { s: 22 })}<span class="small">joker à choisir</span>`}</button>`).join('')}</div>
      <div class="actions"><button class="btn close">Annuler</button></div></div>`;
    m.addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (b) { m.remove(); cb(res[+b.dataset.k]); } else if (e.target === m || e.target.classList.contains('close')) m.remove();
    });
    document.body.appendChild(m);
  }

  commit(term, rule, sel) {
    const L = this.level;
    let fresh;
    if (L.mode === 'word') {
      const len = term.length - (this.term.length - (sel.j - sel.i));
      fresh = { i: sel.i, j: sel.i + len };
    } else fresh = { path: sel.path };
    this.history.push(this.term);
    this.steps.push({ term, rule });
    this.term = term;
    this.board.setTerm(term, fresh);
    this.renderChain();
    this.status();
    this.say(`${rule.name} appliqué.`);
    if (L.kind !== 'impossible' && same(term, L.goal)) this.win();
  }

  status() {
    const L = this.level, n = this.steps.length;
    this.$('.status').innerHTML = `Coups : <b>${n}</b>` + (L.par ? ` <span class="par">· en ${L.par} au mieux</span>` : '');
  }

  renderChain() {
    const L = this.level;
    const g = (t) => termSVG(t, L.mode, { s: 18 });
    this.$('.chain').innerHTML = `<li class="first">${g(L.start)}</li>` +
      this.steps.map((s) => `<li><span class="eq">=</span>${g(s.term)}<span class="why">${s.rule.name}</span></li>`).join('');
    const c = this.$('.chain');
    c.lastElementChild?.scrollIntoView({ block: 'nearest' });
  }

  hint() {
    const hs = this.level.hints;
    if (this.hintIdx >= hs.length) return;
    const p = document.createElement('p');
    p.className = 'hint';
    p.innerHTML = hs[this.hintIdx++];
    this.$('.hints').appendChild(p);
    if (this.hintIdx >= hs.length) this.$('.hint-btn').disabled = true;
  }

  win() {
    this.won = true;
    this.board.locked = true;
    const n = this.steps.length, par = this.level.par;
    const stars = n <= par ? 3 : n <= par + 2 ? 2 : 1;
    this.say('C’est déduit !');
    this.finish(stars, `${n} coup${n > 1 ? 's' : ''} ; la plus courte déduction en compte ${par}.`);
  }

  // --------------------------------------------- démontrer l'impossible --
  startImpossible() {
    this.$('.impossible-btn').remove();
    this.$('.hint-btn').disabled = true;
    this.mistakes = 0;
    this.pIdx = 0;
    const box = document.createElement('div');
    box.className = 'proof';
    box.innerHTML = '<h3>Démonstration</h3><ol class="steps"></ol><div class="current"></div>';
    this.$('.work').appendChild(box);
    this.proofEl = box;
    this.proofStep();
    box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }

  proofStep() {
    const st = this.level.proof[this.pIdx];
    const cur = this.proofEl.querySelector('.current');
    if (!st) {
      cur.remove();
      const s = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
      this.finish(s, this.mistakes === 0 ? 'Sans une seule erreur.' : `${this.mistakes} erreur${this.mistakes > 1 ? 's' : ''}.`);
      return;
    }
    cur.innerHTML = `<p class="say">${st.say}</p><div class="opts-list">${shuffle(st.choices).map((c) =>
      `<button class="choice opt" data-ok="${c.ok ? 1 : 0}" data-why="${encodeURIComponent(c.why || '')}">${c.html}</button>`).join('')}</div><p class="why-note"></p>`;
    cur.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.ok === '1') {
        const li = document.createElement('li');
        li.innerHTML = st.done;
        this.proofEl.querySelector('.steps').appendChild(li);
        this.pIdx++;
        this.proofStep();
      } else if (!b.classList.contains('wrong')) {
        this.mistakes++;
        b.classList.add('wrong');
        shake(b);
        cur.querySelector('.why-note').innerHTML = decodeURIComponent(b.dataset.why);
      }
    }));
  }

  // ------------------------------------------------------------- fin --
  finish(stars, detail) {
    this.won = true;
    if (this.board) this.board.locked = true;
    if (this.ctl) this.ctl.locked = true;
    const L = this.level;
    this.store.solve(L.id, stars);
    const next = LEVELS[LEVELS.indexOf(L) + 1];
    const qed = L.kind === 'problem' ? 'Ce qu’il fallait faire.' : 'Ce qu’il fallait démontrer.';
    const box = document.createElement('div');
    box.className = 'qed';
    box.innerHTML = `
      <p class="qed-text">${qed}</p>
      ${starsHTML(stars)}
      <p class="small">${detail}</p>
      ${L.after ? `<p class="after">${L.after}</p>` : ''}
      ${L.unlock ? `<p class="unlock">${ICON.key}<span>Nouvel outil : <b>${L.unlock.name}</b>. ${L.unlock.text}</span></p>` : ''}
      <div class="actions">
        <a class="btn" href="#/livre/${this.level.book}">Sommaire</a>
        ${next ? `<a class="btn primary" href="#/p/${next.id}">${next.book === L.book ? 'P' : `Livre ${next.book}, p`}roposition ${roman(next.n)} →</a>` : ''}
      </div>`;
    this.$('.work').appendChild(box);
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

/** Les sous-termes distincts d'un arbre. */
function subtrees(t, out = new Map()) {
  out.set(key(t), t);
  if (Array.isArray(t)) { subtrees(t[0], out); subtrees(t[1], out); }
  return [...out.values()];
}

function shake(el) {
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

const stripTags = (h) => h.replace(/<[^>]+>/g, '');
/** L'énoncé sans sa première lettre (qui devient la lettrine). */
function dropFirst(h) {
  const m = h.match(/^((?:<[^>]+>)*)(.)/s);
  return m ? m[1] + h.slice(m[0].length) : h;
}

const ICON = {
  undo: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M9 7 L4 12 L9 17 M4 12 H15 A5 5 0 0 1 15 22" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
  reset: '<svg viewBox="0 0 24 24" width="24" height="24"><path d="M20 12 A8 8 0 1 1 17 5.8 M17 1.5 V6.5 H12" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>',
  all: '<svg viewBox="0 0 24 24" width="24" height="24"><rect x="2" y="8" width="6" height="6" fill="#c8342b"/><rect x="9" y="8" width="6" height="6" fill="#1f5499"/><rect x="16" y="8" width="6" height="6" fill="#e8ae17"/><rect x="1" y="6.5" width="22" height="9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.5 2"/></svg>',
  key: '<svg viewBox="0 0 24 24" width="26" height="26"><rect x="2" y="5" width="20" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="5" y="9" width="6" height="6" fill="#c8342b"/><rect x="13" y="9" width="6" height="6" fill="#1f5499"/></svg>',
};
