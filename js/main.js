// Sommaire, progression et navigation.
import { LEVELS, LEVEL_BY_ID, PLAYABLE, BOOKS, NOTIONS } from './data/levels.js';
import { LevelScreen, starsHTML, roman, KIND } from './game.js';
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
  /** Chaque livre s'ouvre par sa première proposition ; les suivantes, une à une. */
  playable(level) {
    if (this.settings.unlockAll) return true;
    const book = PLAYABLE.find((b) => b.n === level.book).levels;
    const i = book.indexOf(level);
    return i === 0 || book.slice(i - 1).some((l) => this.solved[l.id]);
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

function tile(level) {
  const ok = store.playable(level), st = store.solved[level.id];
  return `
    <a class="tile ${level.kind} ${ok ? '' : 'locked'} ${st ? 'solved' : ''}" ${ok ? `href="#/p/${level.id}"` : ''}>
      <span class="num">${roman(level.n)}</span>
      <span class="kind">${KIND[level.kind]}</span>
      <span class="txt">${level.title}</span>
      ${st ? starsHTML(st) : ok ? '<span class="play">Jouer</span>' : '<span class="lock">Verrouillée</span>'}
    </a>`;
}

function home() {
  const sections = PLAYABLE.map((b) => {
    const done = b.levels.filter((l) => store.solved[l.id]).length;
    return `
      <h2 id="livre-${b.n}">Livre ${b.n}. ${b.title} <a class="up" href="#/" title="Revenir en haut, à la table des livres">↑</a></h2>
      <p class="legend">${done} / ${b.levels.length} · <span class="tile-mini problem"></span> problème <span class="tile-mini theorem"></span> théorème <span class="tile-mini impossible"></span> impossibilité</p>
      <div class="tiles">${b.levels.map(tile).join('')}</div>`;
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
        <div class="rule"><i style="background:${COLORS.r}"></i><i style="background:${COLORS.y}"></i><i style="background:${COLORS.b}"></i></div>
        <p class="intro">Quelques règles du jeu, les <b>axiomes</b>, disent quels morceaux d’une rangée de carrés on peut remplacer par quels autres. De là, on <b>déduit</b> : on transforme un mot en un autre, on démontre des lois valables pour n’importe quels éléments, et l’on prouve aussi qu’une forme <b>ne se déduit pas</b>. Chaque théorème démontré devient un outil pour la suite, jusqu’aux groupes, aux anneaux, aux corps et aux espaces vectoriels.</p>
        <p class="progress">${done} / ${total} propositions démontrées</p>
        <div class="actions">
          <a class="btn primary" href="#/p/${next.id}" data-book="${next.book}">${done ? 'Continuer' : 'Commencer'}</a>
          <button class="btn ref-btn">Notions</button>
        </div>
        <nav class="book-nav" aria-label="Aller à un livre">${PLAYABLE.map((b) => {
          const n = b.levels.filter((l) => store.solved[l.id]).length, all = b.levels.length;
          return `<a href="#/livre/${b.n}" class="${n === all ? 'done' : ''}">
            <span class="bn">${b.n}</span><span class="bt">${b.title}</span>
            <span class="bp"><i style="width:${(100 * n / all).toFixed(0)}%"></i></span><span class="bc">${n} / ${all}</span></a>`;
        }).join('')}</nav>
      </header>
      <section class="toc">
        ${sections}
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
  // En ouvrant une proposition, on note dans l'historique le livre qu'on quitte :
  // le bouton « retour » du navigateur y ramène.
  app.querySelectorAll('a[href^="#/p/"]').forEach((a) => a.addEventListener('click', () => {
    const book = a.dataset.book || LEVEL_BY_ID[a.getAttribute('href').slice(4)]?.book;
    if (book) history.replaceState(null, '', `#/livre/${book}`);
  }));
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
  const m = location.hash.match(/^#\/p\/([IVX]+\.\d+)$/);
  const level = m && LEVEL_BY_ID[m[1]];
  if (level && store.playable(level)) {
    new LevelScreen(app, level, store);
    window.scrollTo(0, 0);
    return;
  }
  home();
  // #/livre/VI : le sommaire, ouvert sur ce livre.
  const b = location.hash.match(/^#\/livre\/([IVX]+)$/);
  const target = b && document.getElementById(`livre-${b[1]}`);
  if (target) target.scrollIntoView({ block: 'start' });
  else window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
// Un lien vers l'adresse déjà affichée ne déclenche pas hashchange : on refait la route
// (la flèche ↑ ramène ainsi en haut, la table des livres à son livre).
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.getAttribute('href') === (location.hash || '#/')) { e.preventDefault(); route(); }
});
route();

// Hors ligne : le service worker garde le jeu en cache.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* tant pis : le jeu marche en ligne */ });
}
