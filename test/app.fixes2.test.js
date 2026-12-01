// Checks added on 29 November 2026 (second pass): what the screens promise, kept true by the build.
// Each test names the rule of CONTENT-STANDARD.md it holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as api from '../src/salary2/index.js';
import { copy } from '../src/app/copy.js';
import { parse } from '../src/app/router.js';
import { mastery } from '../src/app/habit.js';
import { createStore, migrate } from '../src/app/store.js';

const read = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const NOW = new Date('2026-11-29T10:00:00');
function memory() { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; }
let seedN = 500; const seed = () => ++seedN;
// plays the open run to its end, taking the first option of the wanted grade (or any) at each move
function play(store, want = 'best') {
  for (let n = 0; n < 40 && store.peek().run; n++) {
    const r = store.peek().run;
    if (r.phase === 'coach') { if (store.next(NOW) === 'debrief') return; continue; }
    const v = api.view(r.state);
    let pick = v.options[0].id;
    for (const o of v.options) { const c = api.choose(r.state, o.id).events.find((e) => e.type === 'coach'); if (c.grade === want) { pick = o.id; break; } }
    store.select(pick); store.confirm();
  }
}

test('section 5: the three grade words are Best, Fine and Costly, and nothing else', () => {
  assert.deepEqual(api.GRADE_LABEL, { best: 'Best', fine: 'Fine', costly: 'Costly' });
  assert.equal(api.NOT_HONEST, 'Not honest');
});

test('section 1: every card prints moves and minutes, and the figure it prints is always true', () => {
  // The lesson cards are on the topic page now, and the next lesson's card is on home.
  const home = read('src/app/screens/Home.jsx');
  const topic = read('src/app/screens/Topic.jsx');
  assert.match(topic, /class="step__meta">\{l\.scene \? copy\.home\.sceneMeta\(l\.moves, l\.minutes\) : copy\.home\.lessonMeta\(l\.moves, l\.minutes\)\}/, 'the lesson card no longer prints its moves and minutes');
  assert.match(home, /copy\.home\.sceneMeta\(l\.moves, l\.minutes\)/, 'the next lesson on home no longer prints its moves and minutes');
  assert.equal(copy.home.sceneMeta(4, 3), '4 moves · about 3 min');
  assert.equal(copy.brief.sceneMeta(1, 7, 4, 3), 'Lesson 1 of 7 · 4 moves · about 3 min');
  // The whole conversation is no longer offered on home or on a topic page (its route and code remain).
  for (const page of [home, topic]) assert.doesNotMatch(page, /capstone|capMeta/);
  for (const u of api.units().filter((x) => x.kind === 'lesson')) {
    const line = copy.home.lessonMeta(u.moves, u.minutes);
    assert.match(line, new RegExp('^Up to ' + u.moves[1] + ' moves · about ' + u.minutes + ' min$'));
    assert.equal(copy.brief.lessonMeta(u.n, 7, u.moves, u.minutes), 'Lesson ' + u.n + ' of 7 · up to ' + u.moves[1] + ' moves · about ' + u.minutes + ' min');
  }
});

test('section 4: the coach sheet draws one row for every other option, with its grade, name and line', () => {
  const room = read('src/app/screens/Room.jsx');
  assert.match(room, /<For each=\{c\(\)\.others\}>/, 'the sheet no longer lists the other options');
  for (const part of ['<Grade grade={o.grade} size="sm" />', '{o.approach.name}', '{o.line}']) assert.ok(room.includes(part), 'a compare row lost ' + part);
  let run = api.createRun({ seed: 7, unit: 'opening', first: true });
  const v = api.view(run);
  const c = api.choose(run, v.options[0].id).events.find((e) => e.type === 'coach');
  assert.equal(c.others.length, v.options.length - 1);
  for (const o of c.others) assert.ok(o.line && o.approach.name && ['best', 'fine', 'costly'].includes(o.grade));
});

test('the room counts against the card: a lesson shows one total throughout, a capstone sitting shows none', () => {
  assert.equal(copy.room.move(2, 5), 'Move 2 of 5');
  assert.equal(copy.room.move(2, null), 'Move 2');
  assert.equal(copy.room.hintIdle(3), 'Pick a reply. Keys A to C work too.');
  assert.equal(copy.room.hintIdle(4), 'Pick a reply. Keys A to D work too.');
  const cap = api.createRun({ seed: 3, unit: 'capstone' });
  assert.equal(api.view(cap).progress.fixed, false);
  // The screen shows four of the options on offer, so look for a seed whose first screen has the move that takes her first figure.
  let run = null, bad = null;
  for (let seed = 3; seed < 60 && !bad; seed++) { run = api.createRun({ seed, unit: 'hernumber', first: true }); bad = api.view(run).options.find((o) => api.choose(run, o.id).state.ended) || null; }
  assert.ok(bad, 'no first screen of lesson 4 showed the move that ends it');
  assert.deepEqual([api.view(run).progress.of, api.view(run).progress.fixed], [4, true]);
  run = api.choose(run, bad.id).state;
  assert.equal(api.view(run).progress.of, 4, 'the total changed when the lesson ended early');
  assert.equal(api.view(run).early, true);
});

test('section 7: the debrief line about today never reads "2 of 1"', () => {
  assert.equal(copy.debrief.today(0, 1), 'Today: 0 of 1');
  assert.equal(copy.debrief.today(1, 1), 'Today: goal met');
  assert.equal(copy.debrief.today(3, 1), 'Today: goal met');
  assert.equal(copy.debrief.today(1, 2), 'Today: 1 of 2');
});

test('a capstone debrief numbers its moves as the room did, sitting by sitting', () => {
  let run = api.createRun({ seed: 11, unit: 'capstone' });
  let guard = 0;
  while (!run.ended && guard++ < 60) {
    if (run.paused) {
      const d = api.debrief(run), from = run.from || 0;
      for (const row of [d.well, d.fix]) if (row) { assert.equal(row.k, row.n - from); assert.ok(row.k >= 1 && row.k <= 12); }
      run = api.resume(run);
    }
    const v = api.view(run);
    const best = v.options.find((o) => api.choose(run, o.id).events.find((e) => e.type === 'coach').grade === 'best');
    run = api.choose(run, (best || v.options[0]).id).state;
  }
  const ms = api.moves(run), seen = {};
  for (const m of ms) { seen[m.sitting] = (seen[m.sitting] || 0) + 1; assert.equal(m.k, seen[m.sitting]); }
  assert.ok(ms.some((m) => m.k !== m.n), 'no later sitting was played');
});

test('a broken address does not stop the app, and the brief has an address for its More drawer', () => {
  for (const h of ['#/brief/%E0%A4%A', '#/debrief/%', '#/moves/%/3']) assert.deepEqual(parse(h), { name: 'notfound', sub: null, param: null });
  assert.deepEqual(parse('#/brief/opening/more'), { name: 'brief', sub: 'more', param: 'opening' });
  assert.deepEqual(parse('#/brief/opening'), { name: 'brief', sub: null, param: 'opening' });
  assert.equal(parse('#/brief/opening/else').name, 'notfound');
  assert.equal(parse('#/debrief/x/more').name, 'notfound');
});

test('a damaged save cannot break the skill bars', () => {
  const sessions = [{ day: '2026-11-28', moves: [{ o: 'a', p: 'toString', g: 'best' }, { o: 'b', p: 'constructor', g: 'best' }, { o: 'c', p: 'P1', g: 'hasOwnProperty' }, { o: 'd', p: 'P1', g: 'best' }] }];
  const bars = mastery(sessions);
  assert.equal(bars.find((k) => k.id === 'standards').played, 2);
  assert.ok(bars.every((k) => Number.isFinite(k.score)));
  const kept = migrate({ v: 2, sessions }).sessions[0].moves;
  assert.deepEqual(kept.map((m) => m.g), ['best', 'best', 'best'], 'a move with an unknown grade is dropped on load');
});

test('a lesson that a Costly first move ended at once is not marked done; a full play is', () => {
  const store = createStore(memory(), { seed });
  store.startUnit('hernumber', { now: NOW });
  const r = store.peek().run;
  const ender = api.view(r.state).options.find((o) => api.choose(r.state, o.id).state.ended);
  store.select(ender.id); store.confirm();
  assert.equal(store.next(NOW), 'debrief');
  assert.equal(store.peek().lessons.hernumber.plays, 0);
  assert.equal(store.peek().sessions.length, 1, 'it is still a session for the streak');
  store.startUnit('hernumber', { now: NOW });
  play(store, 'best');
  assert.equal(store.peek().lessons.hernumber.plays, 1);
  assert.ok(store.peek().lessons.hernumber.last.total >= 4);
});

test('decisions are tagged, not bracketed: an option that is not said aloud carries aside', () => {
  const { OPTS } = api._internal;
  for (const o of Object.values(OPTS)) {
    for (const t of [o.text, o.textN]) if (typeof t === 'string') assert.ok(!/\(You |\(Say /.test(t), o.id + ' still carries a stage direction: ' + t);
  }
  assert.equal(OPTS['T19.b'].thought, true);
  assert.equal(OPTS['T18.e'].thought, true);
  assert.equal(OPTS['T23.e'].thought, true);
});

test('the decision card shows three rows, and keeps its working for the brief drawer', () => {
  let found = 0;
  for (let seed = 1; seed <= 60 && found < 5; seed++) {
    let run = api.createRun({ seed, unit: 'letter' });
    for (let n = 0; n < 8 && !run.ended; n++) {
      const v = api.view(run);
      if (v.card && v.card.kind === 'decision') {
        found++;
        assert.deepEqual(v.card.rows.map((r) => r.label), ['Base now', 'Base in a year', 'Worth to you a year']);
        assert.equal(v.card.more.rows.length, 3);
        for (const r of v.card.rows) for (const x of [r.a, r.b]) assert.match(x, /^A\$\d{3},\d{3}$/);
        // The last row is the average of the two yearly figures in the line under the table, so a reader can check it.
        const years = (v.card.foot.match(/Corrimal: A\$([\d,]+) then A\$([\d,]+)/) || []).slice(1).map((x) => Number(x.replace(/,/g, '')));
        assert.equal(years.length, 2, 'the line under the table does not give both years: ' + v.card.foot);
        assert.equal(Number(v.card.rows[2].a.replace(/[^\d]/g, '')), Math.round((years[0] + years[1]) / 2), 'the figure is not the average of the two years under the table');
      }
      // read nothing: take the option that keeps the letter unread where there is one
      run = api.choose(run, v.options[v.options.length - 1].id).state;
    }
  }
  assert.ok(found >= 1, 'no decision card was reached');
});
