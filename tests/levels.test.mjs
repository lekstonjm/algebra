// Vérifie le moteur de réécriture, et que chaque niveau est jouable :
// le but se déduit en exactement « par » coups, ou bien il est hors d'atteinte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { W, T, inv, matchWord, applyRule, shortest, reachable, same, fillValues } from '../js/term.js';
import { LEVELS, PLAYABLE } from '../js/data/levels.js';
import { reduce } from '../js/data/book7.js';
import { shortestBuild, closure, SET_OPS, canon, sameSet } from '../js/sets.js';
import { check, findSolution, allSolutions, cell } from '../js/grid.js';
import { solveFill, checkFill, allPicks, neutralOf, orderOf, powers, subgroups, isSubgroup, isNormal, coset } from '../js/cayley.js';

test('lecture des mots et des arbres', () => {
  assert.deepEqual(W(' r  b~ '), ['r', 'b~']);
  assert.deepEqual(T('((r y) b) k'), [[['r', 'y'], 'b'], 'k']);
  assert.deepEqual(T('r (y (b k))'), ['r', ['y', ['b', 'k']]]);
  assert.equal(inv(inv('r')), 'r');
});

test('filtrage avec jokers', () => {
  const envs = [...matchWord(W('$x $x'), W('r b r b'))];
  assert.deepEqual(envs, [{ $x: ['r', 'b'] }]);
  // Un joker inversé ne vaut qu'un carré : pas de raccourci (ab)(ab)⁻¹.
  assert.equal([...matchWord(W('$x $x~'), W('r b b~ r~'))].length, 0);
  assert.equal([...matchWord(W('$x $x~'), W('b b~'))].length, 1);
});

test('règles dans les deux sens', () => {
  const rule = { lhs: W('r r'), rhs: [] };
  assert.deepEqual(applyRule(rule, W('b r r'), { i: 1, j: 3 }, 'word').map((r) => r.term), [W('b')]);
  assert.deepEqual(applyRule(rule, W('b'), { i: 1, j: 1 }, 'word').map((r) => r.term), [W('b r r')]);
  const as = { lhs: T('($x $y) $z'), rhs: T('$x ($y $z)') };
  assert.deepEqual(applyRule(as, T('((r y) b) k'), { path: [] }, 'tree').map((r) => r.term), [T('(r y) (b k)')]);
});

test('numérotation et identifiants', () => {
  for (const b of PLAYABLE) {
    assert.deepEqual(b.levels.map((l) => l.n), b.levels.map((_, i) => i + 1));
    assert.ok(b.levels.every((l) => l.book === b.n && l.id.startsWith(b.n + '.')));
  }
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
});

test('arbres avec opérations', () => {
  assert.deepEqual(T('(A ∪ B) ∩ $x'), [['A', 'B', '∪'], '$x', '∩']);
  const abs = { lhs: T('$x ∪ ($x ∩ $y)'), rhs: T('$x') };
  // Une opération ne filtre pas l'autre.
  assert.equal(applyRule(abs, T('A ∩ (A ∪ B)'), { path: [] }, 'tree').length, 0);
  assert.deepEqual(applyRule(abs, T('A ∪ (A ∩ B)'), { path: [] }, 'tree').map((r) => r.term), ['A']);
});

test('opérations sur les ensembles', () => {
  assert.deepEqual(canon(W('b r b')), W('r b'));
  assert.deepEqual(SET_OPS.union.f(W('r b'), W('b y')), W('r y b'));
  assert.deepEqual(SET_OPS.inter.f(W('r b'), W('b y')), W('b'));
  assert.deepEqual(SET_OPS.diff.f(W('r b'), W('b y')), W('r'));
});

test('grilles', () => {
  const lv = { grid: { rows: W('r y'), cols: W('b~ k~'), goal: 'injective' } };
  assert.equal(check(lv, new Set([cell(0, 0)])).ok, false);
  assert.equal(check(lv, new Set([cell(0, 0), cell(1, 0)])).ok, false);
  assert.equal(check(lv, new Set([cell(0, 0), cell(1, 1)])).ok, true);
});

test('jokers libres : le joueur choisit leur valeur', () => {
  const sq = { lhs: W('$x $x'), rhs: W('e') };
  const [r] = applyRule(sq, W('r e b'), { i: 1, j: 2 }, 'word', { free: true });
  assert.deepEqual(r.template, W('r $x $x b'));
  assert.deepEqual(r.free, ['$x']);
  assert.deepEqual(r.make({ $x: W('b r') }), W('r b r b r b'));
  // Sans opts.free, ce résultat incomplet est écarté.
  assert.equal(applyRule(sq, W('r e b'), { i: 1, j: 2 }, 'word').length, 0);
  // Un joker inversé libre ne vaut qu'un carré.
  const [g] = applyRule({ lhs: W('$x~ $x'), rhs: W('e') }, W('e'), { i: 0, j: 1 }, 'word', { free: true });
  assert.deepEqual(g.atomic, ['$x']);
  assert.deepEqual(g.make({ $x: ['r'] }), W('r~ r'));
});

for (const level of LEVELS) {
  test(`niveau ${level.id} : ${level.title}`, () => {
    const imp = level.kind === 'impossible';
    if (imp) for (const st of level.proof) assert.equal(st.choices.filter((c) => c.ok).length, 1);

    if (level.mode === 'sets') {
      const all = closure(level);
      if (imp) {
        assert.ok(!all.some((s) => sameSet(s, level.goal)), 'le but ne doit pas être constructible');
        assert.ok(all.every((s) => level.invariant(s)), 'l’invariant vaut pour tout ensemble construit');
        assert.ok(!level.invariant(level.goal), 'l’invariant écarte le but');
      } else {
        assert.equal(shortestBuild(level), level.par);
      }
      return;
    }

    if (level.mode === 'subset') {
      const sub = level.sub, T = level.law;
      const fits = (S) => (sub.target
        ? S.join() === sub.target.join()
        : isSubgroup(T, S) && (!sub.normal || isNormal(T, S)) && (!sub.size || S.length === sub.size) && (!sub.sizes || sub.sizes.includes(S.length))
          && (sub.contains || []).every((x) => S.includes(x)));
      // Toutes les parties de la table, pas seulement les sous-groupes.
      const E = T.elems, parts = [];
      for (let m = 1; m < 1 << E.length; m++) parts.push(E.filter((_, i) => m & (1 << i)));
      const good = parts.filter(fits);
      if (imp) { assert.equal(good.length, 0, 'aucune partie ne doit convenir'); return; }
      assert.ok(good.length >= 1, 'une partie convient');
      assert.equal(Math.min(...good.map((S) => S.length)), level.par);
      if (sub.target && !sub.H) assert.ok(isSubgroup(T, sub.target), 'la cible est un sous-groupe');
      return;
    }

    if (level.mode === 'cosets') {
      const T = level.law;
      assert.ok(isSubgroup(T, level.H), 'H est un sous-groupe');
      const classes = new Set(T.elems.map((x) => coset(T, x, level.H).join()));
      assert.equal(classes.size * level.H.length, T.elems.length, 'les classes découpent le groupe');
      assert.equal(level.par, T.elems.length);
      return;
    }

    if (level.mode === 'orbit') {
      assert.equal(neutralOf(level.law), 'e');
      const p = powers(level.law, level.x);
      assert.equal(p.at(-1), 'e', 'les puissances reviennent au neutre');
      assert.equal(p.length - 1, level.par);
      return;
    }

    if (level.mode === 'table') {
      const sols = solveFill(level, 2);
      if (imp) { assert.equal(sols.length, 0, 'aucune table ne doit convenir'); return; }
      assert.equal(sols.length, 1, 'la table se complète d’une seule façon');
      const blanks = level.fill.given.join(' ').split(/\s+/).filter((c) => c === '.').length;
      assert.equal(blanks, level.par);
      return;
    }

    if (level.mode === 'pick') {
      const good = allPicks(level).filter((c) => level.ok(c));
      if (imp) { assert.equal(good.length, 0, 'aucun choix ne doit convenir'); return; }
      assert.ok(good.length > 0, 'un choix convient');
      assert.ok(good.length < allPicks(level).length, 'tous les choix ne conviennent pas');
      for (const c of allPicks(level)) assert.equal(typeof (level.ok(c) ? level.yes(c) : level.why(c)), 'string');
      return;
    }

    if (level.mode === 'grid') {
      const sol = findSolution(level);
      if (imp) { assert.equal(sol, null, 'aucune grille ne doit convenir'); return; }
      assert.ok(sol, 'une solution existe');
      const forbidden = new Set(level.grid.forbidden || []);
      assert.ok(sol.every((c) => !forbidden.has(c)), 'la solution évite les cases interdites');
      assert.ok(check(level, new Set(sol)).ok);
      assert.equal(sol.length, level.par);
      if (level.grid.hom) assert.equal(allSolutions(level, 2).length, 1, 'le morphisme demandé est unique');
      return;
    }

    // Le solveur essaie aussi, pour chaque joker libre, les mots courts du niveau.
    const opts = { ...level.opts, fill: fillValues(level) };
    const d = shortest(level.start, level.goal, level.rules, level.mode, opts, { maxLen: 8, maxDepth: 8 });
    if (imp) {
      assert.equal(d, null, 'le but ne doit pas être atteignable');
      const all = reachable(level.start, level.rules, level.mode, opts, 7);
      assert.ok(all.length > 20);
      assert.ok(!all.some((t) => same(t, level.goal)));
      const inv = level.invariant;
      assert.ok(inv, 'une impossibilité donne son invariant');
      assert.ok(all.every((t) => inv(t) === inv(level.start)), 'l’invariant ne change pas');
      assert.notEqual(inv(level.start), inv(level.goal), 'l’invariant sépare départ et but');
    } else {
      assert.equal(d, level.par, `plus courte déduction : ${d}, par annoncé : ${level.par}`);
    }
  });
}

test('la bijection de II.9 est unique', () => {
  const L = LEVELS.find((l) => l.id === 'II.9');
  const forbidden = new Set(L.grid.forbidden);
  let n = 0;
  const perm = (i, used, pick) => {
    if (i === 4) { n++; return; }
    for (let j = 0; j < 4; j++) if (!used.has(j) && !forbidden.has(cell(i, j))) perm(i + 1, new Set([...used, j]), [...pick, j]);
  };
  perm(0, new Set(), []);
  assert.equal(n, 1);
});

test('tables de Cayley', () => {
  const t = T('(r y) b');
  const rule = LEVELS.find((l) => l.id === 'III.1').rules[0];
  const [r] = applyRule(rule, t, { path: [0] }, 'tree');
  assert.deepEqual(r.term, ['b', 'b']);
  // À l'envers, un carré redevient chacun des cadres qui le donnent.
  assert.equal(applyRule(rule, 'b', { path: [] }, 'tree').length, 3);
  const L7 = LEVELS.find((l) => l.id === 'III.7');
  assert.equal(neutralOf(L7.law), 'b');
  assert.equal(neutralOf(LEVELS.find((l) => l.id === 'III.9').law), null);
  const L4 = LEVELS.find((l) => l.id === 'III.4');
  const rows = L4.fill.given.map((r) => r.split(' '));
  rows[1][0] = 'r';
  assert.ok(checkFill(L4, rows).issues.length, 'une case non symétrique est signalée');
});

test('ordres et groupes du Livre IV', () => {
  const by = (id) => LEVELS.find((l) => l.id === id);
  assert.equal(orderOf(by('IV.1').law, 'r'), 4);
  assert.equal(orderOf(by('IV.2').law, 'y'), 3);
  // Le groupe du triangle : associatif, ordres 1, 3, 3, 2, 2, 2.
  const S3 = by('IV.9').law;
  assert.deepEqual(S3.elems.map((x) => orderOf(S3, x)), [1, 3, 3, 2, 2, 2]);
  for (const L of [S3, by('IV.3').law, by('IV.5').law]) {
    for (const x of L.elems) for (const y of L.elems) for (const z of L.elems) {
      assert.equal(L.at(L.at(x, y), z), L.at(x, L.at(y, z)), 'une table de groupe est associative');
    }
  }
  // La boucle de IV.12 : carré latin, neutre, chaque carré neutre, mais pas un groupe.
  const LP = by('IV.12');
  assert.ok(checkFill({ fill: { elems: LP.law.elems, goals: ['latin'], neutral: 'e' } }, LP.law.rows).ok);
  assert.ok(LP.law.elems.every((x) => LP.law.at(x, x) === 'e'));
});

test('dans les cadres, $x~ est lié à $x', () => {
  const rule = { id: 'I', lhs: T('$x~ $x'), rhs: 'e' };
  assert.deepEqual(applyRule(rule, T('r~ r'), { path: [] }, 'tree').map((r) => r.term), ['e']);
  assert.equal(applyRule(rule, T('r~ b'), { path: [] }, 'tree').length, 0, '🟥⁻¹⋆🟦 ne se simplifie pas');
  assert.equal(applyRule(rule, T('(r b) (r b)'), { path: [] }, 'tree').length, 0, 'un joker inversé ne vaut qu’un carré');
  // À l'envers, le joker libre remplit les deux places.
  const [f] = applyRule(rule, 'e', { path: [] }, 'tree', { free: true });
  assert.deepEqual(f.atomic, ['$x']);
  assert.deepEqual(f.make({ $x: 'b' }), ['b~', 'b']);
});

test('sous-groupes et classes du Livre V', () => {
  const by = (id) => LEVELS.find((l) => l.id === id);
  const S3 = by('V.3').law;
  assert.equal(subgroups(S3).length, 6);
  assert.ok(subgroups(S3).every((H) => 6 % H.length === 0), 'Lagrange');
  assert.deepEqual(subgroups(by('V.11').law).map((H) => H.length), [1, 5]);
  assert.equal(powers(by('V.12').law, 'y').length, 5);
});

test('morphismes et quotients du Livre VI', () => {
  const by = (id) => LEVELS.find((l) => l.id === id);
  const S3 = by('VI.6').law;
  assert.deepEqual(subgroups(S3).filter((H) => isNormal(S3, H)).map((H) => H.length), [1, 3, 6]);
  // Un morphisme mal dessiné est signalé.
  const L = by('VI.1');
  const bad = new Set(L.grid.rows.map((_, i) => cell(i, i === 1 ? 1 : 0)));
  assert.ok(!check(L, bad).ok);
  assert.match(check(L, bad).issues[0], /morphisme/);
});

test('formes réduites du groupe libre', () => {
  assert.deepEqual(reduce(W('r y y~ r~')), []);
  assert.deepEqual(reduce(W('r~ r y r y~')), W('y r y~'));
  assert.deepEqual(reduce(W('y r')), W('y r'));
});
