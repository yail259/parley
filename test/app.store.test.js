// The saved state (REBUILD-SPEC 5.5): one key, exact round trips in every phase including mid-retry, no double commits,
// sessions recorded at Finish with the first picks, and the migration from the build before the lessons.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, STORAGE_KEY, BACKUP_KEY, OLD_KEY, defaults, dayOf, migrate } from '../src/app/store.js';
import { parse } from '../src/app/router.js';
import { goal, mastery, streak, week } from '../src/app/habit.js';
import * as engine from '../src/salary2/index.js';
import { LESSON_IDS } from './salary2.lib.js';

function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: (k) => { data.delete(k); },
    keys: () => [...data.keys()],
  };
}
const seeded = (n) => { let i = n; return () => (i += 1); };
const NOW = new Date(2026, 10, 28, 23, 30, 0);   // 28 Nov 2026, 11.30 pm local
const { E } = engine._internal;
const gradeOf = (state, id) => E.gradesOn(state.s).find((g) => g.o.id === id).grade;
const pickWith = (state, grade) => engine.view(state).options.find((o) => !o.tried && gradeOf(state, o.id) === grade);
// Play the open run to its debrief, taking the first option that is not tried each time.
function finish(store, now = NOW, want = 'best') {
  let guard = 0;
  while (store.peek().run && guard++ < 80) {
    const r = store.peek().run;
    if (r.phase === 'coach') { if (store.next(now) === 'debrief') return; continue; }
    const o = pickWith(r.state, want) || engine.view(r.state).options.find((x) => !x.tried);
    store.select(o.id); store.confirm();
  }
}

test('a fresh store has the defaults and writes nothing until the first change', () => {
  const storage = memory();
  const store = createStore(storage);
  assert.deepEqual(store.state(), defaults());
  assert.deepEqual(storage.keys(), []);
  store.update((d) => { d.settings.dailyGoal = 2; });
  assert.deepEqual(storage.keys(), [STORAGE_KEY]);
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).v, 3);
});

test('a corrupt, future or foreign value loads the defaults and does not crash', () => {
  for (const raw of ['{not json', '42', 'null', '"x"', JSON.stringify({ v: 99, run: {} }), JSON.stringify([1, 2]), JSON.stringify({ v: 0 })]) {
    const storage = memory({ [STORAGE_KEY]: raw });
    const store = createStore(storage);
    assert.deepEqual(store.state(), defaults(), raw);
    assert.equal(storage.getItem(BACKUP_KEY), null, 'a backup was written for something that is not version 1');
  }
  const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };
  const store = createStore(blocked, { seed: seeded(5) });
  store.startUnit('opening', { now: NOW });
  assert.equal(store.state().run.phase, 'pick');   // keeps working in memory
  store.reset();
  assert.equal(store.state().run, null);
  assert.equal(migrate({ v: 4 }), null);
});

test('every action of a lesson and a capstone round trips exactly through storage, in every phase', () => {
  const storage = memory();
  const store = createStore(storage, { seed: seeded(700) });
  const reload = () => createStore(storage).state();
  const same = () => assert.deepEqual(reload(), store.state());
  let moves = 0, retries = 0;
  for (const unit of ['opening', 'letter', 'capstone', 'capstone']) {
    store.startUnit(unit, { now: NOW });
    same();
    let guard = 0;
    while (guard++ < 120) {
      if (!store.state().run) { const w = store.waiting(); if (!w) break; assert.equal(store.continueCapstone(w.id, NOW), true); same(); }
      const run = store.state().run;
      const view = engine.view(run.state);
      assert.ok(view.options.length >= 2 && view.options.length <= 4);
      const open = view.options.filter((o) => !o.tried);
      const pick = open[(moves * 7 + 1) % open.length].id;
      store.select(pick);
      assert.equal(store.state().run.selected, pick);
      same();
      // reload restores the same options in the same order with the same one selected
      const again = reload().run;
      assert.deepEqual(engine.view(again.state), view);
      assert.equal(again.selected, pick);

      const events = store.confirm();
      moves += 1;
      assert.equal(events[0].type, 'playerSpoke');
      assert.equal(store.state().run.phase, 'coach');
      assert.equal(store.state().run.selected, null);
      same();
      // reload in the coach phase: the coach sheet is redrawn from the saved run alone
      const coach = events.find((e) => e.type === 'coach');
      const { type, ...data } = coach;
      assert.deepEqual(engine.compare(reload().run.state), data);
      assert.equal(storage.getItem(STORAGE_KEY).includes('"type":"coach"'), false, 'coach text is derived, not stored');

      // a Costly move is taken back about half the time: reload mid-retry restores the marked option and the order
      if (coach.canRetry && moves % 2 === 0) {
        assert.equal(store.retry(), true);
        retries += 1;
        const r = store.state().run;
        assert.equal(r.phase, 'pick'); assert.equal(r.selected, null);
        same();
        const v2 = engine.view(reload().run.state);
        assert.deepEqual(v2.options.map((o) => o.id), view.options.map((o) => o.id));
        assert.ok(v2.options.find((o) => o.id === pick).tried);
        assert.equal(v2.retrying, true);
        store.select(pick);                                  // a tried option cannot be selected again
        assert.equal(store.state().run.selected, null);
        assert.deepEqual(engine.triedNow(reload().run.state).map((x) => x.id), r.state.tried[r.state.path.length + 1]);
        continue;
      }
      assert.equal(store.retry(), coach.canRetry);           // and only a Costly one
      if (coach.canRetry) { same(); continue; }
      const where = store.next(NOW);
      assert.ok(where === 'room' || where === 'debrief');
      if (where === 'debrief') assert.equal(store.state().run, null);
      else assert.equal(store.state().run.phase, 'pick');
      same();
    }
  }
  assert.ok(moves > 30 && retries > 3, `moves ${moves}, retries ${retries}`);
  assert.deepEqual(storage.keys(), [STORAGE_KEY]);
});

test('confirm twice in a row applies one move, and nothing commits without a selection', () => {
  const store = createStore(memory(), { seed: seeded(11) });
  store.startUnit('opening', { now: NOW });
  assert.equal(store.confirm(), null);                  // nothing selected
  assert.equal(store.next(NOW), null);                  // not in the coach phase
  assert.equal(store.retry(), false);
  store.select('not-an-option');
  assert.equal(store.state().run.selected, null);
  const first = engine.view(store.state().run.state).options[0].id;
  store.select(first);
  const a = store.confirm();
  const b = store.confirm();
  assert.ok(Array.isArray(a));
  assert.equal(b, null);
  assert.deepEqual(store.state().run.state.path, [first]);
  store.select(first);                                  // selecting in the coach phase does nothing
  assert.equal(store.state().run.selected, null);
});

test('a lesson is recorded when Finish is pressed, once, with the local day and the FIRST picks', () => {
  const storage = memory();
  const store = createStore(storage, { seed: seeded(40) });
  store.startUnit('opening', { now: NOW });
  assert.equal(store.state().run.state.world.profile, 'COL', 'a first play is in the home world');
  // lastFirst: the replies the first screen showed, so the next play of the lesson can open on a different set (fifth pass).
  assert.deepEqual(store.state().lessons.opening, { plays: 0, last: null, at: null, lastProfile: 'COL', lastFirst: engine.firstShown(store.state().run.state) });
  // move 1: a Costly pick, taken back, then the Best one
  const s0 = store.state().run.state;
  const bad = pickWith(s0, 'costly'), good = pickWith(s0, 'best');
  store.select(bad.id); store.confirm();
  assert.equal(store.retry(), true);
  store.select(good.id); store.confirm();
  assert.equal(engine.compare(store.state().run.state).secondTry, true);
  store.next(NOW);
  // the rest Best. The last move is taken back once after it ended the lesson: nothing is recorded until Finish.
  let guard = 0;
  while (guard++ < 20) {
    const r = store.state().run;
    const o = pickWith(r.state, 'best');
    store.select(o.id); store.confirm();
    if (store.state().run.state.ended) break;
    store.next(NOW);
  }
  assert.equal(store.state().sessions.length, 0, 'recorded at Confirm, not at Finish');
  assert.deepEqual(store.state().runs, []);
  const id = store.state().run.state.id;
  assert.equal(store.next(NOW), 'debrief');
  assert.equal(store.next(NOW), null);
  const s = store.state();
  assert.equal(s.run, null);
  assert.equal(s.sessions.length, 1);
  assert.equal(s.sessions[0].day, '2026-11-28');        // local day, not UTC
  assert.equal(s.sessions[0].day, dayOf(NOW));
  assert.equal(s.sessions[0].unit, 'opening'); assert.equal(s.sessions[0].sitting, null); assert.equal(s.sessions[0].runId, id);
  assert.equal(s.sessions[0].moves[0].o, bad.id, 'the skill bars got the retry, not the first pick');
  assert.equal(s.sessions[0].moves[0].g, 'costly');
  assert.ok(s.sessions[0].moves.slice(1).every((m) => m.g === 'best'));
  const total = s.sessions[0].moves.length;
  assert.deepEqual(s.lessons.opening.last, { best: total - 1, fine: 0, costly: 1, total });
  assert.equal(s.lessons.opening.plays, 1);
  assert.equal(s.runs.length, 1); assert.equal(s.runs[0].done, true); assert.equal(s.runs[0].unit, 'opening');
  const d = engine.debrief(s.runs[0].state);
  assert.equal(d.counts.costly, 1); assert.equal(d.fix.n, 1); assert.equal(d.fix.grade, 'costly');
  assert.deepEqual(createStore(storage).state(), s);
  // the second play of the same lesson meets a different Maya
  store.startUnit('opening', { now: NOW });
  assert.notEqual(store.state().run.state.world.profile, 'COL');
});

test('the capstone: three sittings, each one session, the same run carried on, nothing recorded twice', () => {
  const storage = memory();
  const store = createStore(storage, { seed: seeded(500) });
  store.update((d) => { d.settings.offer = false; });
  store.startUnit('capstone', { now: NOW });
  assert.equal(store.state().run.state.offer, false, 'the outside offer switch is read for the capstone');
  const id = store.state().run.state.id;
  finish(store);
  let s = store.state();
  assert.equal(s.sessions.length, 1); assert.equal(s.sessions[0].sitting, 'm1'); assert.equal(s.sessions[0].unit, 'capstone');
  assert.equal(s.runs[0].state.paused, 'm1'); assert.equal(s.runs[0].done, false);
  assert.equal(store.waiting().id, id);
  assert.deepEqual(s.capstone, { sittings: 1, finished: 0 });
  assert.ok(engine.brief(store.waiting().state).standing.length >= 1);
  assert.equal(store.continueCapstone('nope'), false);
  assert.equal(store.continueCapstone(id, NOW), true);
  assert.equal(store.continueCapstone(id, NOW), false, 'continued twice');
  assert.equal(store.state().run.state.from, s.runs[0].state.path.length);
  assert.deepEqual(createStore(storage).state(), store.state());
  finish(store);
  if (store.waiting()) { store.continueCapstone(id, NOW); finish(store); }
  s = store.state();
  assert.equal(s.runs.length, 1, 'one run, not one for each sitting');
  assert.equal(s.runs[0].done, true);
  assert.equal(s.capstone.finished, 1);
  assert.equal(s.sessions.length, s.capstone.sittings);
  assert.equal(new Set(s.sessions.map((x) => x.id)).size, s.sessions.length);
  assert.equal(store.waiting(), null);
});

test('a lesson leaves a waiting capstone waiting, a new capstone puts it away, leaving mid lesson adds nothing, and the run history is capped', () => {
  const store = createStore(memory(), { seed: seeded(1000) });
  store.startUnit('capstone', { now: NOW });
  finish(store);
  assert.ok(store.waiting());
  const waitingId = store.waiting().id;
  store.startUnit('number', { now: NOW });
  assert.equal(store.waiting().id, waitingId, 'starting a lesson must not put the waiting capstone away');
  assert.ok(!store.state().runs[0].shelved);
  store.select(engine.view(store.state().run.state).options[0].id);
  store.confirm();
  store.abandonRun();
  assert.equal(store.state().run, null);
  assert.equal(store.state().sessions.length, 1);
  assert.equal(store.takeOpening(), true);
  assert.equal(store.takeOpening(), false);
  for (let i = 0; i < 16; i++) { store.startUnit(LESSON_IDS[i % 7], { now: NOW }); finish(store, NOW, i % 2 ? 'best' : 'costly'); }
  assert.equal(store.state().runs.length, 12);
  assert.equal(store.state().sessions.length, 17);
  // A lesson that a Costly first move ended at once is a session, but it is not counted as a play of the lesson.
  for (const id of LESSON_IDS) assert.ok(store.state().lessons[id].plays >= 1);
  // Sixteen lessons later the capstone is still waiting: the cap on the run history never drops it.
  assert.equal(store.waiting().id, waitingId);
  assert.equal(store.continueCapstone(waitingId, NOW), true);
  store.abandonRun();
  // A new capstone is what puts the old one away.
  store.startUnit('capstone', { now: NOW });
  assert.equal(store.waiting(), null);
  assert.equal(store.state().runs.find((x) => x.id === waitingId).shelved, true);
  store.abandonRun();
  store.shelve();
  assert.equal(store.state().run, null);
});

// ---------- the migration from the build before the lessons ----------
// What that build wrote (backup-pre-rebuild/app/src/app/store.js): v 1, settings with a length, sessions keyed by
// chapter with a verdict on every move, runs holding an engine state of version 1 and a typed reflection.
function oldSave() {
  const mv = (o, p, v) => ({ o, p, v });
  const oldRun = (id, paused) => ({ v: 1, id, seed: 12345, offer: true, stopAfter: 'm1', from: 0, world: { profile: 'COL', variant: 'FAST', slip: 'none', mode: 'offer' }, path: ['T1.p', 'T2.a', 'Q.who'], s: { turn: 'T5', trust: 4 }, paused, ended: false });
  return {
    v: 1,
    settings: { theme: 'dark', dailyGoal: 2, offer: false, length: 'full' },
    run: { state: oldRun('rold3-o', null), phase: 'coach', selected: null, startedAt: '2026-11-28T09:00:00.000Z', briefSeen: 2 },
    sessions: [
      { id: 'rold1-o:m1:9', runId: 'rold1-o', chapter: 'm1', day: '2026-11-26', at: '2026-11-26T08:00:00.000Z', offer: true, moves: [mv('T1.p', 'P20', 'strong'), mv('T2.a', 'P5', 'strong'), mv('Q.who', 'P7', 'defensible'), mv('T1n.d', 'P4', 'mistake')] },
      { id: 'rold1-o:m2:17', runId: 'rold1-o', chapter: 'm2', day: '2026-11-27', at: '2026-11-27T08:00:00.000Z', offer: true, moves: [mv('T9.a', 'P23', 'recovery'), mv('T15.d', 'P8', 'breach'), mv('T14.a', 'P12', 'strong')] },
      { id: 'rold2-o:m1:8', runId: 'rold2-o', chapter: 'm1', day: '2026-11-28', at: '2026-11-28T08:00:00.000Z', offer: true, moves: [mv('T1.p', 'P20', 'strong'), mv('T1n.a', 'P2', 'strong')] },
    ],
    runs: [
      { id: 'rold1-o', at: '2026-11-27T08:00:00.000Z', state: oldRun('rold1-o', 'm2'), done: false, reflection: 'I will name the problem before any number.', why: {} },
      { id: 'rold2-o', at: '2026-11-28T08:00:00.000Z', state: oldRun('rold2-o', 'm1'), done: false, reflection: '   ', why: {} },
    ],
    worksheet: { fields: { 'p2.B.say1': 'The job changed in March and the pay did not.', 'p2.F.t1.my-pay-now.mine': '125,000' }, at: '2026-11-27T10:00:00.000Z' },
    pocket: ['I would rather stay if pay and level catch up.'],
    bestStreak: 5,
  };
}

test('migration from version 1: streak, week, goal, skill bars, worksheet and pocket card are unchanged; old runs go; notes are kept', () => {
  const old = oldSave();
  const raw = JSON.stringify(old);
  const storage = memory({ [STORAGE_KEY]: raw, [OLD_KEY]: '["review"]' });
  const store = createStore(storage);
  const s = store.state();
  assert.deepEqual(Object.keys(s).sort(), Object.keys(defaults()).sort());
  assert.equal(s.v, 3);
  // the old text is kept once, untouched, and the new shape is saved at once
  assert.equal(storage.getItem(BACKUP_KEY), raw);
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).v, 3);
  assert.deepEqual(s.settings, { theme: 'dark', dailyGoal: 2, offer: false, coachCode: '' });
  assert.equal(s.run, null); assert.deepEqual(s.runs, []); assert.deepEqual(s.lessons, {}); assert.deepEqual(s.capstone, { sittings: 0, finished: 0 });
  assert.deepEqual(s.worksheet, old.worksheet);
  assert.deepEqual(s.pocket, old.pocket);
  assert.equal(s.bestStreak, 5);
  assert.deepEqual(s.oldNotes, ['I will name the problem before any number.']);
  // every session keeps its id, run, day and time; the chapter becomes the sitting
  assert.deepEqual(s.sessions.map((x) => [x.id, x.runId, x.day, x.at, x.unit, x.sitting]), old.sessions.map((x) => [x.id, x.runId, x.day, x.at, 'old', x.chapter]));
  assert.deepEqual(s.sessions[1].moves, [{ o: 'T9.a', p: 'P23', g: 'best' }, { o: 'T15.d', p: 'P8', g: 'costly' }, { o: 'T14.a', p: 'P12', g: 'best' }]);
  assert.deepEqual(s.sessions[0].moves.map((m) => m.g), ['best', 'best', 'fine', 'costly']);
  // so the habit numbers read the same as they did
  const today = '2026-11-28';
  assert.equal(streak(s.sessions, today), 3);
  assert.equal(streak(old.sessions, today), 3);
  assert.deepEqual(week(s.sessions, today), week(old.sessions, today));
  assert.deepEqual(goal(s.sessions, today, s.settings.dailyGoal), goal(old.sessions, today, 2));
  const bars = Object.fromEntries(mastery(s.sessions).map((k) => [k.id, [k.played, k.score]]));
  assert.deepEqual(bars.problem, [2, 0.2]);       // two strong moves
  assert.deepEqual(bars.interests, [2, 0.15]);    // a strong and a defensible
  assert.deepEqual(bars.trades, [2, 0.2]);        // a strong, and a recovery (which is now Best)
  assert.deepEqual(bars.figure, [2, 0.1]);        // a mistake and a strong
  assert.deepEqual(bars.paper, [1, 0]);           // the breach
  // a second load changes nothing and never rewrites the backup
  storage.setItem(BACKUP_KEY, 'kept as first written');
  const again = createStore(storage);
  assert.deepEqual(again.state(), s);
  assert.equal(storage.getItem(BACKUP_KEY), 'kept as first written');
  // the new build plays on top of it, and the streak carries on
  store.startUnit('opening', { now: new Date(2026, 10, 29, 9, 0) });
  finish(store, new Date(2026, 10, 29, 9, 5));
  assert.equal(streak(store.state().sessions, '2026-11-29'), 4);
  assert.equal(store.state().sessions.length, 4);
  // reset removes this key, the oldest key and the backup
  store.reset();
  assert.deepEqual(storage.keys(), []);
  assert.deepEqual(store.state(), defaults());
});

test('migration tolerates a damaged version 1 save: what is valid is kept, the rest gets its empty value', () => {
  const odd = migrate({ v: 1, settings: { theme: 'neon', dailyGoal: 9 }, worksheet: { fields: { a: 'kept', b: 7, c: '' }, at: 5 }, pocket: ['x', 3, ''], bestStreak: -2,
    sessions: [null, { day: 1 }, { id: 's', runId: 'r', chapter: 'm1', day: '2026-11-28', moves: [null, { p: 'P1', v: 'strong' }, { p: 'P1', v: 'nonsense' }, { v: 'strong' }] }], runs: [null, { reflection: 5 }, { reflection: 'a note' }] });
  assert.deepEqual(odd.settings, { theme: 'device', dailyGoal: 1, offer: true, coachCode: '' });
  assert.deepEqual(odd.worksheet, { fields: { a: 'kept' }, at: null });
  assert.deepEqual(odd.pocket, ['x']);
  assert.equal(odd.bestStreak, 0);
  assert.equal(odd.sessions.length, 1);
  assert.deepEqual(odd.sessions[0].moves, [{ o: '', p: 'P1', g: 'best' }]);
  assert.deepEqual(odd.oldNotes, ['a note']);
  assert.equal(migrate({ v: 1 }).sessions.length, 0);
});

test('hash routes parse to the screens the spec names', () => {
  assert.deepEqual(parse(''), { name: 'home', sub: null, param: null });
  assert.deepEqual(parse('#/'), { name: 'home', sub: null, param: null });
  assert.deepEqual(parse('#/brief'), { name: 'brief', sub: null, param: null });
  assert.deepEqual(parse('#/brief/opening'), { name: 'brief', sub: null, param: 'opening' });
  assert.deepEqual(parse('#/room'), { name: 'room', sub: null, param: null });
  assert.deepEqual(parse('#/room/brief'), { name: 'room', sub: 'brief', param: null });
  assert.deepEqual(parse('#/debrief'), { name: 'debrief', sub: null, param: null });
  assert.deepEqual(parse('#/debrief/r9ix-opening'), { name: 'debrief', sub: null, param: 'r9ix-opening' });
  assert.deepEqual(parse('#/moves/r9ix-opening'), { name: 'moves', sub: null, param: 'r9ix-opening' });
  assert.deepEqual(parse('#/moves/r9ix-opening/3'), { name: 'moves', sub: '3', param: 'r9ix-opening' });
  assert.deepEqual(parse('#/methods'), { name: 'methods', sub: null, param: null });
  assert.deepEqual(parse('#/worksheet'), { name: 'worksheet', sub: null, param: null });
  assert.deepEqual(parse('#/settings'), { name: 'settings', sub: null, param: null });
  assert.equal(parse('#/nope').name, 'notfound');
  assert.equal(parse('#/room/other').name, 'notfound');
  assert.equal(parse('#/moves').name, 'notfound');
  assert.equal(parse('#/moves/r1/x').name, 'notfound');
  assert.equal(parse('#/brief/a/b').name, 'notfound');
});
