// Sommaire, progression et navigation.
import { LEVELS, LEVEL_BY_ID, BOOKS, NOTIONS } from './data/levels.js';
import { LevelScreen, starsHTML, ROMAN, KIND } from './game.js';
import { COLORS, defsSVG } from './glyph.js';

const KEY = 'byrne-algebre-v1';

const store = {
  solved: {}, settings: { unlockAll: false },
  load() {
    try { Object.assign(this, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { /* rien */ }
  },
  save() {
    try { localStorage.setItem(KEY, JSON.stringify({ solved: this.solved, settings: this.settings })); } catch { /* stockage indisponible */ }
  },
  solve(id, stars) {
    this.solved[id] = Math.max(this.solved[id] || 0, stars);
    this.save();
  },
  playable(level) {
    if (this.settings.unlockAll) return true;
    const i = LEVELS.indexOf(level);
    return i === 0 || LEVELS.slice(i - 1).some((l) => this.solved[l.id]);
  },
};
store.load();

document.body.insertAdjacentHTML('afterbegin', defsSVG());
const app = document.getElementById('app');

const EMBLEM = `
<svg viewBox="0 0 200 200" class="emblem" aria-hidden="true">
  <rect x="38" y="38" width="124" height="124" rx="10" fill="none" stroke="${COLORS.k}" stroke-width="3"/>
  <rect x="52" y="52" width="44" height="44" fill="${COLORS.r}"/>
  <rect x="104" y="52" width="44" height="44" fill="${COLORS.y}"/>
  <rect x="52" y="104" width="44" height="44" fill="${COLORS.b}"/>
  <rect x="104" y="104" width="44" height="44" fill="url(#hatch-r)" stroke="${COLORS.r}" stroke-width="3"/>
</svg>`;

function home() {
  const tiles = LEVELS.map((level) => {
    const ok = store.playable(level), st = store.solved[level.id];
    return `
      <a class="tile ${level.kind} ${ok ? '' : 'locked'} ${st ? 'solved' : ''}" ${ok ? `href="#/p/${level.id}"` : ''}>
        <span class="num">${ROMAN[level.n]}</span>
        <span class="kind">${KIND[level.kind]}</span>
        <span class="txt">${level.title}</span>
        ${st ? starsHTML(st) : ok ? '<span class="play">Jouer</span>' : '<span class="lock">Verrouillée</span>'}
      </a>`;
  }).join('');
  const books = BOOKS.map((b) => `
    <div class="tile admitted"><span class="num">Livre ${b.n}</span><span class="kind">${b.title}</span><span class="txt">${b.txt}</span><span class="lock">À venir</span></div>`).join('');
  const total = LEVELS.length, done = LEVELS.filter((l) => store.solved[l.id]).length;
  const next = LEVELS.find((l) => !store.solved[l.id] && store.playable(l)) || LEVELS[0];
  app.innerHTML = `
    <div class="home">
      <header class="title-page">
        ${EMBLEM}
        <p class="pre">Les premiers livres de l’</p>
        <h1>Algèbre</h1>
        <p class="sub">où l’on emploie des carrés et des couleurs<br>au lieu de lettres, pour la plus grande facilité des apprenants.</p>
        <p class="after">Livre premier — Mots, lois et parenthèses</p>
        <div class="rule"><i style="background:${COLORS.r}"></i><i style="background:${COLORS.y}"></i><i style="background:${COLORS.b}"></i></div>
        <p class="intro">Quelques règles du jeu, les <b>axiomes</b>, disent quels morceaux d’une rangée de carrés on peut remplacer par quels autres. De là, on <b>déduit</b> : on transforme un mot en un autre, on démontre des lois valables pour n’importe quels éléments, et l’on prouve aussi qu’une forme <b>ne se déduit pas</b>. Chaque théorème démontré devient un outil pour la suite, jusqu’aux groupes, aux anneaux et aux algèbres.</p>
        <p class="progress">${done} / ${total} propositions démontrées</p>
        <div class="actions">
          <a class="btn primary" href="#/p/${next.id}">${done ? 'Continuer' : 'Commencer'}</a>
          <button class="btn ref-btn">Notions</button>
        </div>
      </header>
      <section class="toc">
        <h2>Livre I. Mots, lois et parenthèses</h2>
        <p class="legend"><span class="tile-mini problem"></span> problème <span class="tile-mini theorem"></span> théorème <span class="tile-mini impossible"></span> impossibilité</p>
        <div class="tiles">${tiles}</div>
        <h2 class="later">Les livres suivants</h2>
        <div class="tiles">${books}</div>
        <label class="toggle teacher"><input type="checkbox" class="unlock-all" ${store.settings.unlockAll ? 'checked' : ''}> Mode enseignant : tout débloquer</label>
      </section>
    </div>`;
  app.querySelector('.unlock-all').addEventListener('change', (e) => {
    store.settings.unlockAll = e.target.checked;
    store.save();
    home();
  });
  app.querySelector('.ref-btn').addEventListener('click', reference);
}

function modal(html) {
  const m = document.createElement('div');
  m.className = 'modal';
  m.innerHTML = `<div class="modal-box">${html}<button class="btn close">Fermer</button></div>`;
  m.addEventListener('click', (e) => { if (e.target === m || e.target.classList.contains('close')) m.remove(); });
  document.body.appendChild(m);
}

function reference() {
  modal(`<h2>Notions</h2><ul class="ref">${NOTIONS.map(([k, v]) => `<li><b>${k}.</b> ${v}</li>`).join('')}</ul>`);
}
window.addEventListener('show-reference', reference);

function route() {
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  const m = location.hash.match(/^#\/p\/(I\.\d+)$/);
  const level = m && LEVEL_BY_ID[m[1]];
  if (level && store.playable(level)) new LevelScreen(app, level, store);
  else home();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();

// Hors ligne : le service worker garde le jeu en cache.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* tant pis : le jeu marche en ligne */ });
}
