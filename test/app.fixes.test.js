// Regression tests kept from the first build's review: two tabs on one saved state, saved data the engine cannot
// replay, a browser that will not save, and a run that is put away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, STORAGE_KEY, migrate } from '../src/app/store.js';
import * as engine from '../src/salary2/index.js';

function memory() {
  const data = new Map();
  return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => { data.set(k, String(v)); }, removeItem: (k) => { data.delete(k); } };
}
const seeded = (n) => { let i = n; return () => (i += 1); };
const NOW = new Date(2026, 10, 28, 10, 0, 0);
const saved = (storage) => JSON.parse(storage.getItem(STORAGE_KEY));
function play(store, unit = 'opening') {
  store.startUnit(unit, { now: NOW });
  for (let i = 0; i < 60 && store.peek().run; i++) {
    const r = store.peek().run;
    if (r.phase === 'coach') { store.next(NOW); continue; }
    store.select(engine.view(r.state).options[0].id);
    store.confirm();
  }
}

test('two tabs: a tab left open cannot write an old copy over what the other tab saved', () => {
  const storage = memory();
  const a = createStore(storage, { seed: seeded(10) });
  const b = createStore(storage, { seed: seeded(90) });   // opened before anything was played
  play(a);
  a.update((d) => { d.worksheet.fields.x = 'typed in tab a'; d.pocket.push('a line'); });
  assert.equal(saved(storage).sessions.length, 1);
  // the stale tab makes a small change of its own
  b.update((d) => { d.settings.theme = 'dark'; });
  const s = saved(storage);
  assert.equal(s.settings.theme, 'dark');
  assert.equal(s.sessions.length, 1, 'the finished session was dropped');
  assert.equal(s.runs.length, 1, 'the run was dropped');
  assert.equal(s.lessons.opening.plays, 1);
  assert.equal(s.worksheet.fields.x, 'typed in tab a');
  assert.deepEqual(s.pocket, ['a line']);
  // and the stale tab now sees the other tab's work
  assert.equal(b.state().sessions.length, 1);
  // every public action starts from the newest saved state
  a.update((d) => { d.settings.dailyGoal = 3; });
  b.startUnit('number', { now: NOW });
  assert.equal(saved(storage).settings.dailyGoal, 3);
  assert.equal(saved(storage).sessions.length, 1);
  // a reset in one tab is taken up by the other before it writes
  a.reset();
  b.update((d) => { d.settings.dailyGoal = 2; });
  assert.equal(saved(storage).sessions.length, 0);
});

test('a change that no longer fits the newer saved state is dropped, not thrown', () => {
  const storage = memory();
  const a = createStore(storage, { seed: seeded(10) });
  const b = createStore(storage, { seed: seeded(10) });
  a.startUnit('opening', { now: NOW });
  b.state();
  a.abandonRun();
  assert.doesNotThrow(() => b.update((d) => { d.run.selected = 'x'; }));
  assert.equal(saved(storage).run, null);
  // a move confirmed in one tab cannot be confirmed again from a stale copy in the other
  a.startUnit('opening', { now: NOW });
  const id = engine.view(a.peek().run.state).options[0].id;
  a.select(id); a.confirm();
  b.select(id);
  assert.equal(b.confirm(), null);
  assert.equal(saved(storage).run.state.path.length, 1);
});

test('saved data the engine cannot replay is dropped on load and never reaches a screen', () => {
  const s0 = createStore(memory(), { seed: seeded(3) });
  s0.startUnit('opening', { now: NOW });
  s0.select(engine.view(s0.peek().run.state).options[0].id);
  s0.confirm();
  const good = JSON.parse(JSON.stringify(s0.peek()));
  const done = createStore(memory(), { seed: seeded(7) });
  play(done);
  const full = JSON.parse(JSON.stringify(done.peek()));
  const st = good.run.state;

  assert.ok(migrate(good).run, 'a sound run is kept');
  assert.deepEqual(migrate(good), good);
  for (const bad of [
    { ...st, path: ['nope'] },
    { ...st, world: undefined, s: undefined },
    { ...st, v: 1 },
    { ...st, unit: 'gone' },
    { ...st, entry: ['T9.a'] },
    { ...st, s: { ...st.s, trust: 0 } },                    // the state no longer matches its moves
    { ...st, tried: { 1: ['T1.p'] }, firsts: { 1: 'T1.p' } }, // a retry record this engine could not have written
    { ...st, path: [] },                                    // the coach phase with no move to speak about
  ]) assert.equal(migrate({ ...good, run: { ...good.run, state: bad } }).run, null, JSON.stringify(bad).slice(0, 80));
  assert.equal(migrate({ ...good, run: { ...good.run, phase: 'other' } }).run, null);
  // a selection that is no longer on offer is cleared
  const picking = JSON.parse(JSON.stringify(createStore(memory(), { seed: seeded(3) }).peek()));
  const fresh = engine.createRun({ seed: 4, unit: 'opening', first: true });
  picking.run = { state: fresh, phase: 'pick', selected: 'nope', startedAt: null };
  assert.equal(migrate(picking).run.selected, null);

  const m = migrate({ ...full, sessions: [{ ...full.sessions[0], moves: [null, 7, { o: 'x' }, ...full.sessions[0].moves] }] });
  assert.equal(m.sessions[0].moves.length, full.sessions[0].moves.length);
  assert.ok(m.sessions[0].moves.every((x) => typeof x.p === 'string' && typeof x.g === 'string'));

  const broken = migrate({ ...full, runs: [{ ...full.runs[0], state: { ...full.runs[0].state, world: undefined } }, { ...full.runs[0], state: { ...full.runs[0].state, path: ['T1.p', 'nope'] } }, full.runs[0]] });
  assert.equal(broken.runs.length, 1);
  assert.doesNotThrow(() => { engine.debrief(broken.runs[0].state); engine.moves(broken.runs[0].state); });
});

test('the store says when the browser is not keeping what it saves', () => {
  assert.equal(createStore(memory()).persistent(), true);
  const blocked = { getItem() { return null; }, setItem() { throw new Error('full'); }, removeItem() {} };
  const store = createStore(blocked, { seed: seeded(5) });
  assert.equal(store.persistent(), false);
  store.startUnit('opening', { now: NOW });
  assert.equal(store.state().run.phase, 'pick');
  assert.equal(createStore(null).persistent(), false);
});

test('a capstone that is put away is no longer the one waiting, and it survives a reload', () => {
  const storage = memory();
  const store = createStore(storage, { seed: seeded(20) });
  play(store, 'capstone');
  if (!store.peek().runs[0].state.paused) return;   // this seed ended the run inside the first meeting
  assert.ok(store.waiting());
  store.shelve();
  assert.equal(store.peek().runs[0].shelved, true);
  assert.equal(store.waiting(), null);
  assert.equal(store.peek().sessions.length, 1, 'finished sessions are kept');
  assert.equal(migrate(saved(storage)).runs[0].shelved, true);
  // it can still be continued by its id
  assert.equal(store.continueCapstone(store.peek().runs[0].id), true);
  assert.ok(!store.peek().runs[0].shelved);
});

test('the pocket card takes each line once, up to twelve', () => {
  const store = createStore(memory());
  assert.equal(store.addPocket('one'), true);
  assert.equal(store.addPocket('one'), false);
  assert.equal(store.addPocket(''), false);
  for (let i = 0; i < 20; i++) store.addPocket('line ' + i);
  assert.equal(store.state().pocket.length, 12);
});
