// Vérifie le moteur de réécriture, et que chaque niveau est jouable :
// le but se déduit en exactement « par » coups, ou bien il est hors d'atteinte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { W, T, inv, matchWord, applyRule, shortest, reachable, same } from '../js/term.js';
import { LEVELS } from '../js/data/levels.js';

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
  assert.deepEqual(LEVELS.map((l) => l.n), LEVELS.map((_, i) => i + 1));
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
});

for (const level of LEVELS) {
  test(`niveau ${level.id} : ${level.title}`, () => {
    const d = shortest(level.start, level.goal, level.rules, level.mode, level.opts, { maxLen: 8, maxDepth: 8 });
    if (level.kind === 'impossible') {
      assert.equal(d, null, 'le but ne doit pas être atteignable');
      const all = reachable(level.start, level.rules, level.mode, level.opts, 7);
      assert.ok(all.length > 20);
      assert.ok(!all.some((t) => same(t, level.goal)));
      const inv = level.invariant;
      assert.ok(inv, 'une impossibilité donne son invariant');
      assert.ok(all.every((t) => inv(t) === inv(level.start)), 'l’invariant ne change pas');
      assert.notEqual(inv(level.start), inv(level.goal), 'l’invariant sépare départ et but');
      for (const st of level.proof) assert.equal(st.choices.filter((c) => c.ok).length, 1);
    } else {
      assert.equal(d, level.par, `plus courte déduction : ${d}, par annoncé : ${level.par}`);
    }
  });
}
