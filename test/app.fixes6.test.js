// Sixth pass (29 Nov): defects found by a first-time learner and a mechanical verifier on the fifth-pass build.
// Each fix that can be reached through the public API is pinned here. The layout fixes are proved by clicking, outside this suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as api from '../src/salary2/index.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
function runWith(unit, world, ids, offer = true) {
  for (let seed = 1; seed < 4000; seed++) {
    try {
      let run = api.createRun({ seed, unit, offer, world });
      for (const id of ids) { if (run.paused) run = api.resume(run); run = api.choose(run, id).state; }
      return run.paused ? api.resume(run) : run;
    } catch { /* that reply is not on this seed's screen */ }
  }
  throw new Error('no seed plays ' + ids.join(' ') + ' in ' + unit);
}
const coach = (run, id) => api.choose(run, id).events.find((e) => e.type === 'coach');
const said = (run, id) => api.choose(run, id).events.filter((e) => e.type === 'counterpartSpoke').map((e) => e.text);
const her = (run) => api.view(run).speakerLines.map((l) => l.text).join(' ');
const texts = (run) => api.view(run).options.map((o) => o.text);
const M1 = (p) => ['T1.p', { COL: 'T2.a', DEF: 'T2.a', HARD: 'T2.e', ANA: 'T2.b' }[p], 'Q.who', 'Q.need', 'T1n.a', 'T1f.a'];

test('1. the base Maya writes up is said aloud by her, with its reason, and the strip states no figure', () => {
  let seen = 0;
  for (const profile of ['COL', 'DEF', 'HARD', 'ANA']) for (const variant of ['FAST', 'SLOW']) {
    let run = api.createRun({ seed: 5, unit: 'package', world: { profile, variant } });
    for (let k = 0; k < 4 && run.s.turn !== 'T14'; k++) run = api.choose(run, api.view(run).options[0].id).state;
    if (run.s.turn !== 'T14') continue;
    seen++;
    const v = api.view(run);
    assert.doesNotMatch(v.setup || '', /base figure is now|A\$/, profile + '/' + variant);
    assert.match(v.speakerLines[0].text, /^(On base I|I'll write up your (first|second) package)/, profile + '/' + variant);
    // The figure she says is the figure the list then carries.
    const end = api.choose(run, v.options[0].id).state;
    const now = { 130: 'one thirty', 135: 'one thirty-five', 138: 'one thirty-eight', 140: 'one forty', 142: 'one forty-two' }[end.s.pkg.now];
    assert.ok(v.speakerLines[0].text.includes(now), profile + '/' + variant + ': ' + v.speakerLines[0].text + ' / ' + end.s.pkg.now);
  }
  assert.ok(seen >= 4);
});

test('2. "What do you want me to go back to him with?" has no strip of figures, and the sum is told with the coach note', () => {
  const run = runWith('hernumber', { profile: 'DEF' }, ['T9.a', 'T10.a']);
  assert.equal(run.s.turn, 'T11');
  assert.equal(api.view(run).setup, null);
  const c = coach(run, 'T11.a');
  assert.match(c.note, /^You came down only for Lead and the September rise/);
  assert.match(c.reveal, /Nine months at A\$4,000 a year is A\$3,000/);
});

test('3. the unchased letter: Dev is out for the day, not gone for the day, and a letter held for days says since when', () => {
  for (const f of ['m3.js']) assert.doesNotMatch(read('src/salary2/model/' + f), /gone for the day|on his way out for the day/);
  let run = runWith('letter', { profile: 'COL', variant: 'FAST', slip: 'none' }, ['T20.a', 'T22.a']);
  assert.equal(run.s.turn, 'T23');
  assert.match(api.view(run).scene.note, /since Thursday 3 December/);
  run = runWith('letter', { profile: 'COL', variant: 'FAST', slip: 'none' }, ['T20.b', 'T22.a']);
  assert.doesNotMatch(api.view(run).scene.note, /since/);
});

test('4. lesson 1: an opening that never said the job had changed has its own result line', () => {
  let run = runWith('opening', { profile: 'COL' }, ['T1.f', 'T2.d', 'Q.today', 'Q.vendor'], false);
  assert.equal(api.debrief(run).result, 'You asked about pay, but never said the job had changed. No number yet.');
  run = runWith('opening', { profile: 'COL' }, ['T1.p', 'T2.a', 'Q.who', 'Q.need'], false);
  assert.equal(api.debrief(run).result, 'The problem is on the table, and you know who decides. No number yet.');
});

test('5. "are you staying?": the strip points at the note, and the note holds the sum', () => {
  let run = api.createRun({ seed: 5, unit: 'package', world: { profile: 'COL', variant: 'FAST' } });
  for (let k = 0; k < 5 && run.s.turn !== 'T15'; k++) run = api.choose(run, api.view(run).options[0].id).state;
  assert.equal(run.s.turn, 'T15');
  const v = api.view(run);
  assert.match(v.setup, /^Your note has the sum: as listed, the package is worth about A\$[\d,]+ a year/);
  assert.match(v.card.foot, /^Worth to you a year, as listed: the average of the first two years, A\$[\d,]+ then A\$[\d,]+\./);
  assert.match(read('src/app/screens/Room.jsx'), /<\/table>\s*<Show when=\{props\.card\.foot\}>/);
});

test('6. lesson 4: after a plain yes to her figure, her next line is what will still be asked upstairs', () => {
  const run = runWith('hernumber', { profile: 'DEF' }, ['T9.a', 'T10.a']);
  const ev = api.choose(run, 'T11.c');
  assert.match(ev.events.find((e) => e.type === 'coach').reveal, /^That settles base at the figure on the table/);
  assert.match(her(ev.state), /^Simple on the money\. Tom will still ask me one thing/);
});

test('7. lesson 2: after "I\'m not going anywhere" Maya says she heard it before she asks what a no would mean', () => {
  for (let seed = 1; seed < 400; seed++) {
    let run = api.createRun({ seed, unit: 'number', world: { profile: 'COL' } });
    try { for (const id of ['T1n.a', 'T1f.a', 'T5N.d']) run = api.choose(run, id).state; } catch { continue; }
    assert.match(her(run), /^You've said you're staying/);
    if (!api.view(run).options.some((o) => o.id === 'T7N.b')) continue;
    assert.match(coach(run, 'T7N.b').note, /^A minute ago you said you are not going anywhere/);
    return;
  }
  assert.fail('no seed reached the screen');
});

test('8. lesson 2: the Maya who used to say "Noted" now reacts to the figure', () => {
  const run = runWith('number', { profile: 'ANA' }, [], false);
  assert.match(said(run, 'T1n.a').join(' '), /more than I expected|higher than I expected/);
});

test('11. after Renee says no, a scene line says you tell Maya and sign', () => {
  const run = runWith('letter', { profile: 'COL', variant: 'FAST', slip: 'none' }, ['T20.b', 'T22.a']);
  if (!api.view(run).options.some((o) => o.id === 'T23.f')) return;
  const ev = api.choose(run, 'T23.f').events.filter((e) => e.type === 'counterpartSpoke');
  assert.equal(ev[ev.length - 1].text, 'You tell Maya you are staying, and you sign.');
});

test('22. lesson 7: a letter signed unread makes reading it the line to say, and the title says the lesson ended early', () => {
  for (let seed = 1; seed < 400; seed++) {
    let run = api.createRun({ seed, unit: 'letter', world: { profile: 'COL', variant: 'FAST', slip: 'none' } });
    const bad = api.view(run).options.find((o) => ['T20.e', 'T20.c', 'T20.d', 'T20.f'].includes(o.id));
    if (!bad) continue;
    run = api.choose(run, bad.id).state;
    run = api.choose(run, 'T22.b').state;
    const d = api.debrief(run);
    assert.equal(d.rehearse.text, 'Give me ten minutes. I want to read it against my note before I sign anything.');
    assert.equal(d.short, true);
    return;
  }
  assert.fail('no seed showed a Costly first reply');
});

test('23. the manager who counts your super is asked about the review round, not a budget she never named', () => {
  const run = runWith('capstone', { profile: 'HARD', variant: 'FAST', slip: 'none' }, ['T1.p']);
  const t = texts(run).join(' | ');
  assert.doesNotMatch(t, /review budget that's gone/);
  if (api.view(run).options.some((o) => o.id === 'T2.a')) assert.match(said(run, 'T2.a').join(' '), /^The review round's the normal way/);
});

test('25. an offer let go with no letter: the result line says what the figure is', () => {
  let run = runWith('capstone', { profile: 'COL', variant: 'FAST', slip: 'none' }, [...M1('COL'), 'T5.a', 'T6.a', 'T7.a', 'T8.a', 'T9.a', 'T10.a']);
  const best = (r) => api.view(r).options.find((o) => api.choose(r, o.id).events.find((e) => e.type === 'coach').grade === 'best').id;
  for (let k = 0; k < 12 && run.s.turn !== 'T16'; k++) run = api.choose(run, best(run)).state;
  const end = api.choose(run, 'T16.b').state;
  assert.match(api.debrief(end).result, /^You let the other offer go first\. The letter then came to about A\$[\d,]+,[05]00 a year\.$/);
});
