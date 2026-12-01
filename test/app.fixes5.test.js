// Fifth pass (29 Nov): the eleven defects an independent check found after the fourth pass. Each is pinned here through
// the public API or the source, so it cannot come back unnoticed. The layout itself (no text over text at five widths) is
// proved by clicking in a browser, outside this suite: these source checks only stop the fixed height from returning.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as api from '../src/salary2/index.js';
import { createStore } from '../src/app/store.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const gradeOf = (run, id) => api.choose(run, id).events.find((e) => e.type === 'coach').grade;
// A run of the unit in the given world on which every id of the path can be chosen (the four replies shown depend on the seed).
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
const said = (run, id) => api.choose(run, id).events.filter((e) => e.type === 'counterpartSpoke').map((e) => e.text).join(' ');
const texts = (run) => api.view(run).options.map((o) => o.text);
const M1 = (p) => ['T1.p', { COL: 'T2.a', DEF: 'T2.a', HARD: 'T2.e', ANA: 'T2.b' }[p], 'Q.who', 'Q.need', 'T1n.a', 'T1f.a'];

test('1. the other-options rows have no fixed height, and the name, the line and the quote are never cut', () => {
  const css = read('src/app/css/lessons.css');
  const block = (sel) => { const i = css.indexOf('\n' + sel + ' {'); assert.ok(i >= 0, sel + ' is gone'); return css.slice(i, css.indexOf('}', i)); };
  for (const sel of ['.compare__row', '.compare__name', '.compare__line', '.compare__quote', '.compare__head']) {
    const b = block(sel);
    assert.doesNotMatch(b, /(^|[\s;{])height\s*:/, sel + ' has a fixed height again');
    assert.doesNotMatch(b, /overflow\s*:\s*hidden|text-overflow|nowrap|line-clamp/, sel + ' cuts its text again');
  }
  assert.match(block('.compare__head'), /flex-wrap:\s*wrap/);
  assert.doesNotMatch(read('src/app/css/tokens.css'), /--compare-row-h|--compare-lines/);
});

test('5. on a wide screen the other options sit beside your move, so the sheet stays short', () => {
  const css = read('src/app/css/lessons.css');
  assert.match(css, /@media \(min-width: 64rem\) \{\s*\.coach__in--two \{[^}]*grid-template-columns/);
  const room = read('src/app/screens/Room.jsx');
  assert.ok(room.includes('class="coach__main"') && room.includes('class="coach__rest"') && room.includes("'coach__in--two': full()"));
  assert.ok(room.indexOf('class="coach__rest"') > room.indexOf('class="coach__reveal"'), '"Now you know" belongs with your move, before the other options');
});

test('2. the freeze: after "No letter needed" the last screen, its note and the debrief agree that July is not in writing', () => {
  for (const profile of ['COL', 'HARD', 'DEF', 'ANA']) {
    let run = runWith('nobudget', { profile }, ['F1.a', 'F2.b']);
    assert.ok(texts(run).every((t) => !/July/.test(t)), profile + ': a reply still talks about July: ' + texts(run).join(' | '));
    const res = api.choose(run, 'T16.a');
    const coach = res.events.find((e) => e.type === 'coach');
    assert.match(coach.note, /Nothing about July is on paper/);
    assert.doesNotMatch(said(run, 'T16.a'), /July letter/);
    assert.match(api.debrief(res.state).result, /July rests on Maya's word, not on paper/);
    run = runWith('nobudget', { profile }, ['F1.a', 'F2.a', 'F3.a']);
    assert.ok(texts(run).some((t) => /who writes the July letter/.test(t)));
    assert.match(api.choose(run, 'T16.a').events.find((e) => e.type === 'coach').note, /who drafts the July letter/);
  }
});

test('3. the capstone result line says what happened: an offer let go with no letter is not "a letter you had not read"', () => {
  let run = runWith('capstone', { profile: 'COL', variant: 'FAST', slip: 'none' }, [...M1('COL'), 'T5.a', 'T6.a', 'T7.a', 'T8.a', 'T9.a', 'T10.a']);
  for (let k = 0; k < 12 && run.s.turn !== 'T16'; k++) run = api.choose(run, api.view(run).options.find((o) => gradeOf(run, o.id) === 'best').id).state;
  assert.equal(run.s.turn, 'T16');
  const end = api.choose(run, 'T16.b').state;
  assert.equal(end.ended, true);
  // Sixth pass: the figure is named as what the letter that came is worth, not printed bare after a colon.
  assert.match(api.debrief(end).result, /^You let the other offer go first\. The letter then came to about A\$[\d,]+ a year\.$/);
  // A letter signed unread still says so.
  let run2 = runWith('letter', { profile: 'COL', variant: 'FAST', slip: 'none' }, ['T20.a']);
  run2 = api.choose(run2, 'T22.b').state;
  assert.equal(api._internal.endLine(run2.s).startsWith('You stayed on a letter you had not read'), true);
  assert.ok(api.debriefWords(api.debrief(end)) <= 100);
});

test('4. the "mid-band" Maya has not mentioned a budget, so no reply asks about one', () => {
  for (const [unit, first] of [['opening', 'T1.p'], ['capstone', 'T1.p'], ['capstone', 'T1.a']]) {
    const run = runWith(unit, { profile: 'ANA' }, [first]);
    assert.ok(texts(run).every((t) => !/budget/i.test(t)), unit + ' ' + first + ': ' + texts(run).join(' | '));
    assert.match(said(run, 'T2.a'), /August review is the usual way/);
  }
});

test('6. no two options on a screen carry the same coach line (sampled over the whole game)', () => {
  let seen = 0;
  for (let seed = 1; seed <= 160; seed++) {
    for (const offer of [true, false]) {
      let run = api.createRun({ seed, unit: 'capstone', offer });
      let r = seed * 7919;
      for (let n = 0; n < 40 && !run.ended; n++) {
        if (run.paused) run = api.resume(run);
        const opts = api.view(run).options;
        const id = opts[(r = (r * 1103515245 + 12345) & 0x7fffffff) % opts.length].id;
        const res = api.choose(run, id); const c = res.events.find((e) => e.type === 'coach');
        const lines = c.others.map((o) => o.line);
        assert.equal(new Set(lines).size, lines.length, 'two other options share a line at move ' + c.n + ' (seed ' + seed + '): ' + lines.join(' | '));
        seen++; run = res.state;
      }
    }
  }
  assert.ok(seen > 2000);
});

test('7. after "I can come to her figure, if Lead starts now" her reply answers the figure and the level', () => {
  let run = runWith('hernumber', { profile: 'DEF' }, ['T9.a', 'T10.b']);
  assert.match(said(run, 'T11.b'), /The figure I can take up\. Lead in the same letter is the hard part/);
  run = runWith('hernumber', { profile: 'DEF' }, ['T9.a', 'T10.a']);
  assert.match(said(run, 'T11.b'), /Lead and September both hang on the level/);
  assert.match(said(run, 'T11.a'), /I can't pick between them yet/);
  // The capstone, after a figure you said would do.
  run = runWith('capstone', { profile: 'COL', variant: 'FAST', slip: 'none' }, ['T1.d', 'T2.a', 'Q.who', 'Q.need', 'T5.a', 'T6.a', 'T7.c', 'T8.a', 'T9.a', 'T10.b']);
  const reply = said(run, 'T11.b');
  assert.match(reply, /heard the number you gave me on Tuesday/);
  assert.doesNotMatch(reply, /different deal/);
});

test('8. a letter nobody chased arrives on the day of the decision, so "can\'t be fixed today" is one day', () => {
  let wrong = 0;
  for (const profile of ['COL', 'DEF', 'ANA']) {
    let run = runWith('letter', { profile, variant: 'FAST', slip: 'subject' }, ['T20.b']);
    const letterDay = api.view(run).stage.when;
    const res = api.choose(run, 'T22.a'); run = res.state;
    const lines = res.events.filter((e) => e.type === 'counterpartSpoke').map((e) => e.text).join(' ');
    if (!/can't get it reissued today/.test(lines)) continue;   // no wrong line in this world
    wrong++;
    assert.equal(api.view(run).stage.when, letterDay, profile + ': the letter came on ' + letterDay + ' and the decision is on ' + api.view(run).stage.when);
    assert.equal(letterDay, 'Wed 9 Dec');
    assert.ok(texts(run).some((t) => /can't be fixed today/.test(t)));
  }
  assert.ok(wrong >= 1, 'no world of lesson 7 had a wrong line left unfixed: this test needs another look');
  // Chased, it comes on Thursday the third and is put right the same day.
  const run = runWith('letter', { profile: 'COL', variant: 'FAST', slip: 'subject' }, ['T20.a']);
  assert.equal(api.view(run).stage.when, 'Thu 3 Dec');
  assert.ok(texts(api.choose(run, 'T22.a').state).every((t) => !/can't be fixed/.test(t)));
});

test('9. lesson 5: when Maya opens on "The first" or "The second", the screen has said what the two packages were', () => {
  let seen = 0;
  for (const profile of ['COL', 'DEF', 'HARD', 'ANA']) for (const variant of ['FAST', 'SLOW']) {
    const run = api.createRun({ seed: 3, unit: 'package', world: { profile, variant } });
    const v = api.view(run);
    const her = v.speakerLines.map((l) => l.text).join(' ');
    if (!/^The (first|second)\b/.test(her)) continue;
    seen++;
    // Sixth pass: both packages in full (the level and the September figure are in both).
    assert.equal(v.recap, 'You offered Lead, A$145,000 from September, and A$142,000 or A$138,000 plus A$3,000 once.', profile + '/' + variant);
    assert.equal(api.moves(api.choose(run, v.options[0].id).state)[0].recap, v.recap, 'the line is gone from the conversation after the first move');
  }
  assert.ok(seen >= 1, 'no world of lesson 5 opens on a pick between the packages any more: this test needs another look');
});

test('10. a second play does not open on the same four replies, and the run without a past play is unchanged', () => {
  for (const unit of ['opening', 'number', 'offer', 'hernumber', 'package', 'nobudget', 'letter', 'capstone']) {
    let prev = null, profile;
    for (let seed = 1; seed <= 150; seed++) {
      const plain = api.createRun({ seed: seed * 2654435761, unit, avoidProfile: profile });
      assert.deepEqual(api.createRun({ seed: seed * 2654435761, unit, avoidProfile: profile, avoidFirst: [] }), plain);
      const run = api.createRun({ seed: seed * 2654435761, unit, avoidProfile: profile, avoidFirst: prev || undefined });
      const ids = api.firstShown(run);
      assert.deepEqual(ids, api.view(run).options.map((o) => o.id));
      if (prev) assert.notDeepEqual(ids.slice().sort(), prev.slice().sort(), unit + ': play ' + seed + ' opens on the same four replies as the play before');
      prev = ids; profile = run.world.profile;
    }
  }
  // Through the store: the first screen of each play is remembered and avoided on the next.
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => { data.set(k, String(v)); }, removeItem: (k) => { data.delete(k); } };
  let i = 500; const store = createStore(storage, { seed: () => (i += 7919) });
  let last = null;
  for (let n = 0; n < 40; n++) {
    store.startUnit('offer');
    const st = store.state();
    const ids = api.view(st.run.state).options.map((o) => o.id).sort();
    assert.deepEqual(st.lessons.offer.lastFirst.slice().sort(), ids);
    if (last) assert.notDeepEqual(ids, last, 'the store started lesson 3 on the same four replies twice running');
    last = ids;
  }
});

test('10. lesson 3, offer not disclosed: the last screen is not lesson 2\'s word for word', () => {
  const l2 = api.view(runWith('number', { profile: 'COL' }, ['T1n.a', 'T1f.a', 'T5N.a', 'T7N.a'], false));
  for (const profile of ['COL', 'HARD', 'DEF', 'ANA']) {
    const l2p = api.view(runWith('number', { profile }, ['T1n.a', 'T1f.a', 'T5N.a', 'T7N.a'], false));
    const l3 = api.view(runWith('offer', { profile }, ['T5.d', 'T7.a']));
    for (const t of l3.options.map((o) => o.text)) assert.ok(!l2.options.some((o) => o.text === t) && !l2p.options.some((o) => o.text === t), profile + ': "' + t + '" is lesson 2\'s reply');
    assert.notEqual(l3.speakerLines.map((l) => l.text).join(' '), l2p.speakerLines.map((l) => l.text).join(' '));
    assert.ok(l3.options.every((o) => !/their|other (company|offer)|Halden/i.test(o.text)), 'a reply mentions an offer Maya has not been told about');
  }
});

test('11. lesson 4, the coming-down screen: the notes say why each reply got its grade', () => {
  const run = runWith('hernumber', { profile: 'DEF' }, ['T9.a', 'T10.a']);
  const best = api.choose(run, 'T11.a').events.find((e) => e.type === 'coach');
  assert.equal(best.grade, 'best');
  // Sixth pass: the note opens on what you gave and what you got for it, then says what she did with the choice.
  assert.match(best.note, /^You came down only for Lead and the September rise, and gave her a choice\./);
  assert.doesNotMatch(best.note, /could not pick/);
  const trade = best.others.find((o) => o.id === 'T11.b');
  assert.equal(trade.line, 'A fair trade, but one package gives her nothing to choose between.');
  const fine = api.choose(run, 'T11.b').events.find((e) => e.type === 'coach');
  assert.equal(fine.grade, 'fine');
  assert.doesNotMatch(fine.note, /tests only one budget/);
});
