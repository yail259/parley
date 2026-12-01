// Habit numbers (BUILD-SPEC 5): streak by calendar day, the daily goal, skill bars, and what a session changed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { streak, streakAlive, todayCount, goal, mastery, gains, week, shiftDay, sessionEffect, dayOf } from '../src/app/habit.js';
import { createStore, migrate, defaults, STORAGE_KEY } from '../src/app/store.js';
import { SKILLS } from '../src/salary2/index.js';

const ses = (day, moves = [], runId = 'r1') => ({ id: runId + ':' + day + ':' + moves.length, runId, chapter: 'm1', day, at: day + 'T10:00:00.000Z', offer: true, moves });
const mv = (p, g) => ({ o: 'x', p, g });

test('days are local calendar days and shift across months, years and leap days', () => {
  assert.equal(dayOf(new Date(2026, 10, 28, 23, 59)), '2026-11-28');
  assert.equal(shiftDay('2026-12-01', -1), '2026-11-30');
  assert.equal(shiftDay('2027-01-01', -1), '2026-12-31');
  assert.equal(shiftDay('2028-03-01', -1), '2028-02-29');
  assert.equal(shiftDay('2026-11-28', 3), '2026-12-01');
});

test('streak: counted back from today, or from yesterday when today is not done yet', () => {
  assert.equal(streak([], '2026-11-28'), 0);
  assert.equal(streak([ses('2026-11-28')], '2026-11-28'), 1);
  assert.equal(streak([ses('2026-11-27'), ses('2026-11-28'), ses('2026-11-28')], '2026-11-28'), 2);
  // yesterday done, today not yet: the streak is alive
  assert.equal(streak([ses('2026-11-26'), ses('2026-11-27')], '2026-11-28'), 2);
  assert.equal(streakAlive([ses('2026-11-26'), ses('2026-11-27')], '2026-11-28'), true);
  assert.equal(streakAlive([ses('2026-11-27'), ses('2026-11-28')], '2026-11-28'), false);
  // a skipped day ends it
  assert.equal(streak([ses('2026-11-25'), ses('2026-11-26')], '2026-11-28'), 0);
  assert.equal(streakAlive([ses('2026-11-25'), ses('2026-11-26')], '2026-11-28'), false);
  // a gap inside the history stops the count there
  assert.equal(streak([ses('2026-11-20'), ses('2026-11-21'), ses('2026-11-27'), ses('2026-11-28')], '2026-11-28'), 2);
  // across a month end
  assert.equal(streak([ses('2026-11-29'), ses('2026-11-30'), ses('2026-12-01')], '2026-12-01'), 3);
});

test('daily goal: count, met, and a ring that never passes full', () => {
  const s = [ses('2026-11-27'), ses('2026-11-28'), ses('2026-11-28'), ses('2026-11-28')];
  assert.equal(todayCount(s, '2026-11-28'), 3);
  assert.deepEqual(goal(s, '2026-11-28', 1), { done: 3, goal: 1, met: true, ratio: 1 });
  assert.deepEqual(goal(s, '2026-11-27', 2), { done: 1, goal: 2, met: false, ratio: 0.5 });
  assert.deepEqual(goal([], '2026-11-28', 3), { done: 0, goal: 3, met: false, ratio: 0 });
  assert.equal(goal(s, '2026-11-28', 99).goal, 1);
});

test('the week row is seven days, oldest first, today last', () => {
  const w = week([ses('2026-11-26'), ses('2026-11-28')], '2026-11-28');   // 28 Nov 2026 is a Saturday
  assert.equal(w.length, 7);
  assert.deepEqual(w.map((d) => d.done), [false, false, false, false, true, false, true]);
  assert.equal(w[6].today, true);
  assert.equal(w[6].letter, 'S');
  assert.equal(w[0].day, '2026-11-22');
});

test('skill bars follow the last 10 moves in each skill', () => {
  const by = (list) => Object.fromEntries(list.map((k) => [k.id, k]));
  const empty = by(mastery([]));
  assert.equal(Object.keys(empty).length, SKILLS.length);
  for (const k of Object.values(empty)) assert.deepEqual([k.played, k.score, k.segments], [0, 0, 0]);

  // three strong moves in "Problem first" (P20, P17): 0.3, one segment
  let m = by(mastery([ses('2026-11-28', [mv('P20', 'best'), mv('P17', 'best'), mv('P20', 'best')])]));
  assert.deepEqual([m.problem.played, m.problem.score, m.problem.segments], [3, 0.3, 1]);
  assert.equal(m.figure.played, 0);

  // Fine is worth half, Costly nothing
  m = by(mastery([ses('2026-11-28', [mv('P2', 'fine'), mv('P3', 'fine'), mv('P4', 'costly'), mv('P24', 'costly'), mv('P2', 'best')])]));
  assert.deepEqual([m.figure.played, m.figure.score, m.figure.segments], [5, 0.2, 1]);

  // ten strong moves fill the bar
  m = by(mastery([ses('2026-11-27', Array(6).fill(mv('P21', 'best'))), ses('2026-11-28', Array(4).fill(mv('P7', 'best')))]));
  assert.deepEqual([m.interests.played, m.interests.score, m.interests.segments], [10, 1, 5]);

  // only the last ten count, across sessions, so the bar can go down
  m = by(mastery([ses('2026-11-27', Array(10).fill(mv('P21', 'best'))), ses('2026-11-28', Array(5).fill(mv('P5', 'costly')))]));
  assert.deepEqual([m.interests.played, m.interests.score, m.interests.segments], [10, 0.5, 2]);

  // a principle that belongs to no skill is ignored
  m = by(mastery([ses('2026-11-28', [mv('P99', 'best')])]));
  for (const k of Object.values(m)) assert.equal(k.played, 0);
});

test('gains lists only the skills whose bar went up, by score, so one good move shows', () => {
  const a = mastery([ses('2026-11-27', Array(2).fill(mv('P20', 'best')))]);
  const b = mastery([ses('2026-11-27', Array(2).fill(mv('P20', 'best'))), ses('2026-11-28', [mv('P20', 'best'), mv('P20', 'best'), mv('P1', 'costly')])]);
  assert.deepEqual(gains(a, b), [{ id: 'problem', name: 'Problem first', from: 0.2, to: 0.4 }]);
  assert.deepEqual(gains(b, a), []);
  // one strong move is enough to show, long before a whole segment is earned
  const one = mastery([ses('2026-11-28', [mv('P2', 'best')])]);
  assert.deepEqual(gains(mastery([]), one).map((k) => [k.id, k.from, k.to]), [['figure', 0, 0.1]]);
});

test('what a session changed: the streak it extended and the skills it raised', () => {
  const first = ses('2026-11-27', Array(2).fill(mv('P20', 'best')), 'r1');
  const second = ses('2026-11-28', Array(2).fill(mv('P20', 'best')), 'r2');
  const fx = sessionEffect([first, second], 'r2', false);
  assert.equal(fx.found, true);
  assert.equal(fx.day, '2026-11-28');
  assert.deepEqual([fx.streakBefore, fx.streakAfter, fx.extended], [1, 2, true]);
  assert.deepEqual(fx.gains.map((k) => k.id), ['problem']);
  // a second session on the same day does not extend the streak again
  const third = ses('2026-11-28', [mv('P1', 'best')], 'r3');
  assert.equal(sessionEffect([first, second, third], 'r3', false).extended, false);
  // a full run counts all the chapters it finished that day
  const a = { ...ses('2026-11-28', Array(3).fill(mv('P20', 'best')), 'r9'), chapter: 'm1' };
  const b = { ...ses('2026-11-28', Array(3).fill(mv('P20', 'best')), 'r9'), chapter: 'm2' };
  assert.deepEqual(sessionEffect([a, b], 'r9', true).gains.map((k) => [k.id, k.from, k.to]), [['problem', 0, 0.6]]);
  assert.deepEqual(sessionEffect([a, b], 'r9', false).gains.map((k) => [k.id, k.from, k.to]), [['problem', 0.3, 0.6]]);
  assert.equal(sessionEffect([a, b], 'nope', true).found, false);
});

test('habit numbers come out of real play: one finished lesson is one session on that day', () => {
  const data = new Map();
  const storage = { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => { data.set(k, String(v)); }, removeItem: (k) => { data.delete(k); } };
  let n = 40;
  const store = createStore(storage, { seed: () => (n += 1) });
  const play = (now) => {
    store.startUnit('opening', { now });
    let guard = 0;
    while (store.state().run && guard++ < 60) {
      store.select(pickFirst(store.state().run.state));
      store.confirm();
      store.next(now);
    }
  };
  const d1 = new Date(2026, 10, 27, 21, 0);
  const d2 = new Date(2026, 10, 28, 8, 0);
  store.startUnit('opening', { now: d1 });
  assert.equal(store.state().sessions.length, 0);
  store.abandonRun();
  assert.equal(streak(store.state().sessions, dayOf(d1)), 0);   // a run left before the end adds nothing
  play(d1);
  assert.equal(store.state().sessions.length, 1);
  assert.equal(store.state().sessions[0].day, '2026-11-27');
  assert.equal(streak(store.state().sessions, '2026-11-27'), 1);
  assert.equal(goal(store.state().sessions, '2026-11-27', 1).met, true);
  play(d2);
  assert.equal(streak(store.state().sessions, '2026-11-28'), 2);
  assert.equal(streak(store.state().sessions, '2026-11-30'), 0);   // a skipped day
  assert.ok(mastery(store.state().sessions).some((k) => k.played > 0));
  // a reload derives the same numbers
  const again = createStore(storage);
  assert.deepEqual(mastery(again.state().sessions), mastery(store.state().sessions));
  assert.equal(streak(again.state().sessions, '2026-11-28'), 2);
});

import { view } from '../src/salary2/index.js';
function pickFirst(state) { return view(state).options[0].id; }

test('storage: the minimal saved value of the first build loads into the full version 2 schema', () => {
  const minimal = { v: 1, settings: { theme: 'dark' }, run: null, sessions: [{ ...ses('2026-11-27'), moves: [{ o: 'x', p: 'P20', v: 'strong' }] }], runs: [] };
  const out = migrate(JSON.parse(JSON.stringify(minimal)));
  const d = defaults();
  assert.deepEqual(Object.keys(out).sort(), Object.keys(d).sort());
  assert.deepEqual(out.settings, { ...d.settings, theme: 'dark' });
  assert.deepEqual(out.worksheet, { fields: {}, at: null });
  assert.deepEqual(out.pocket, []);
  assert.equal(out.bestStreak, 0);
  assert.equal(out.sessions.length, 1);
  assert.deepEqual(out.sessions[0].moves, [{ o: 'x', p: 'P20', g: 'best' }]);
  assert.equal(out.v, 3);
  // malformed parts fall back to empty, valid parts are kept
  const odd = migrate({ v: 1, worksheet: { fields: { a: 'kept', b: 7, c: '' }, at: 5 }, pocket: ['x', 3, ''], bestStreak: -2, sessions: [null, { day: 1 }, ses('2026-11-28')], runs: [null, { state: { v: 999 } }] });
  assert.deepEqual(odd.worksheet, { fields: { a: 'kept' }, at: null });
  assert.deepEqual(odd.pocket, ['x']);
  assert.equal(odd.bestStreak, 0);
  assert.equal(odd.sessions.length, 1);
  assert.deepEqual(odd.runs, []);
  assert.equal(migrate({ v: 1, worksheet: 'text' }).worksheet.at, null);
  // and it is what the store loads
  const data = new Map([[STORAGE_KEY, JSON.stringify(minimal)]]);
  const store = createStore({ getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k) });
  assert.equal(store.state().settings.theme, 'dark');
  assert.deepEqual(store.state().pocket, []);
  store.update((x) => { x.worksheet.fields['p2.B.say1'] = 'The job changed in March.'; });
  assert.equal(JSON.parse(data.get(STORAGE_KEY)).worksheet.fields['p2.B.say1'], 'The job changed in March.');
  assert.equal(JSON.parse(data.get(STORAGE_KEY)).v, 3);
  assert.equal(JSON.parse(data.get('the-negotiation-room-v1-backup')).v, 1);
});
