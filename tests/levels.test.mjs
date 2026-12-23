// Vérifie le moteur de réécriture, et que chaque niveau est jouable :
// le but se déduit en exactement « par » coups, ou bien il est hors d'atteinte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { W, T, inv, matchWord, applyRule, shortest, reachable, same, fillValues } from '../js/term.js';
import { LEVELS, PLAYABLE } from '../js/data/levels.js';
import { shortestBuild, closure, SET_OPS, canon, sameSet } from '../js/sets.js';
import { check, findSolution, cell } from '../js/grid.js';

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

    if (level.mode === 'grid') {
      const sol = findSolution(level);
      if (imp) { assert.equal(sol, null, 'aucune grille ne doit convenir'); return; }
      assert.ok(sol, 'une solution existe');
      const forbidden = new Set(level.grid.forbidden || []);
      assert.ok(sol.every((c) => !forbidden.has(c)), 'la solution évite les cases interdites');
      assert.ok(check(level, new Set(sol)).ok);
      assert.equal(sol.length, level.par);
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
