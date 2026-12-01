// Third pass (29 Nov): the coach's name follows the mascot, the kind is a tag of its own, the debrief wording,
// and through the API: no reply comes back once the coach has graded it, and a setup fact is shown once.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as api from '../src/salary2/index.js';
import { copy } from '../src/app/copy.js';
import { COACH, COACH_NAMES, coachName } from '../src/app/ui/coach/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

test('the coach: four animals, one constant, and the name follows it', () => {
  assert.deepEqual(COACH_NAMES, { 1: 'Juno', 2: 'Tully', 3: 'Digby', 4: 'Miso' });
  assert.equal(COACH, 2);
  assert.equal(copy.coach.name, COACH_NAMES[COACH]);
  assert.equal(coachName(), 'Tully');
  globalThis.window = { __coach: 3 };
  try { assert.equal(copy.coach.name, 'Digby'); } finally { delete globalThis.window; }
  const face = read('src/app/ui/Coach.jsx');
  for (const n of ['One', 'Two', 'Three', 'Four']) { assert.ok(face.includes(`./coach/${n}.jsx`)); assert.ok(read(`src/app/ui/coach/${n}.jsx`).includes('export default function ' + n)); }
  for (const f of ['src/app/copy.js', 'src/app/screens/Room.jsx', 'src/app/screens/Home.jsx', 'src/app/screens/Debrief.jsx']) assert.ok(!/\bKip\b/.test(read(f)), f + ' still says Kip');
});

test('no skill or instinct tag on any screen: the grade and the move name say it already (owner, 1 Dec 2026)', () => {
  for (const f of ['Room.jsx', 'SceneRoom.jsx', 'Moves.jsx']) {
    const src = read('src/app/screens/' + f);
    assert.ok(!src.includes('kindtag'), f + ' still draws the kind tag');
  }
  assert.ok(!/an instinct|a skill/.test(JSON.stringify(copy.room)));
});

test('the debrief line after a second try has no "better line"', () => {
  assert.equal(copy.debrief.wellRetry(3), 'On your second try at move 3 you picked the Best reply.');
});

test('through the API: no reply comes back once graded, three replies at least, a setup sentence once', () => {
  let screens = 0;
  for (const u of api.units().filter((x) => x.kind === 'lesson')) for (let seed = 1; seed <= 60; seed++) {
    let run = api.createRun({ seed, unit: u.id });
    let a = seed; const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; };
    const seenText = new Set(), seenSetup = new Set();
    for (let n = 0; n < 12 && !run.ended; n++) {
      const v = api.view(run); screens++;
      assert.ok(v.options.length >= 3, `${u.id} seed ${seed}: ${v.options.length} replies after ${run.path.join(' ')}`);
      for (const o of v.options) assert.ok(!seenText.has(o.text), `${u.id} seed ${seed}: "${o.text}" comes back after ${run.path.join(' ')}`);
      for (const part of (v.setup || '').split(/(?<=[.?!])\s+/).filter(Boolean)) { assert.ok(!seenSetup.has(part), `${u.id} seed ${seed}: setup "${part}" is shown again`); seenSetup.add(part); }
      for (const o of v.options) seenText.add(o.text);
      const res = api.choose(run, v.options[Math.floor(rnd() * v.options.length)].id);
      const c = res.events.find((e) => e.type === 'coach');
      const best = (c.grade === 'best' ? 1 : 0) + c.others.filter((o) => o.grade === 'best').length;
      assert.ok(best <= 2, `${u.id} seed ${seed}: ${best} Best on one screen after ${run.path.join(' ')}`);
      run = res.state;
    }
  }
  assert.ok(screens > 1000);
});
