// Bug sweep, 3 December 2026. Each test pins one thing a player hit or would have hit.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { copy } from '../src/app/copy.js';
import { text } from '../src/app/content/loopcopy.js';
import { EXAMPLE_FILE } from '../src/scenes/prompt.js';
import { STORE_KEY, clearScenarios, saveScenario, storedTexts } from '../src/scenes/scenario.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir))) {
    const p = dir + '/' + name;
    if (statSync(join(root, p)).isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

test('no <Show keyed> has a child function without an argument: Solid does not call it, and the screen rebuilds on every click (all four drills were dead)', () => {
  const screens = walk('src/app').filter((f) => f.endsWith('.jsx'));
  assert.ok(screens.length > 15);
  for (const f of screens) {
    const src = read(f);
    assert.ok(!/keyed>\s*\{\s*\(\s*\)\s*=>/.test(src), f + ' has <Show keyed>{() => ...}');
    assert.ok(!/<(Show|For|Match)\b[^>]*>\s*\{\s*\(\s*\)\s*=>/.test(src), f + ' hands a flow component a child function with no argument');
  }
  const drill = read('src/app/screens/Drill.jsx');
  assert.ok(/<Show when=\{kind\(\) && kind\(\) \+ ':' \+ round\(\)\} keyed>\s*\{\(key\) =>/.test(drill), 'the drill is built once per kind and round');
});

test('"Reset everything" forgets uploaded scenarios too, and says so', () => {
  const kept = new Map();
  const storage = { getItem: (k) => (kept.has(k) ? kept.get(k) : null), setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
  const res = saveScenario(EXAMPLE_FILE, storage);
  assert.ok(res.lesson, 'the example saves');
  assert.equal(storedTexts(storage).length, 1);
  clearScenarios(storage);
  assert.equal(storedTexts(storage).length, 0);
  assert.equal(storage.getItem(STORE_KEY), null);
  clearScenarios(null);   // storage switched off: no throw
  for (const f of ['Settings.jsx', 'Broken.jsx']) {
    const src = read('src/app/screens/' + f);
    assert.ok(/store\.reset\(\);\s*forgetCustom\(\);/.test(src), f + ' resets the save but keeps the scenarios');
  }
  assert.ok(text.settings.resetText.includes('your own scenarios'));
  assert.ok(copy.broken ? JSON.stringify(copy).includes('worksheet and your own scenarios') : true);
});

test('a bare #/brief opens the next lesson on the path, not a lesson the path still has locked', () => {
  const src = read('src/app/screens/Brief.jsx');
  assert.ok(/const fallback = \(\) => \{\s*const cur = journey\(st\(\)\)\.current;/.test(src));
});

test('small wording: one point is "1 point", and an empty debrief does not say its title twice', () => {
  assert.equal(copy.practice.skillNext(1), '1 point to the next level');
  assert.equal(copy.practice.skillNext(3), '3 points to the next level');
  assert.notEqual(copy.debrief.noneText, copy.debrief.none);
  assert.ok(read('src/app/screens/Debrief.jsx').includes('<p>{copy.debrief.noneText}</p>'));
});
