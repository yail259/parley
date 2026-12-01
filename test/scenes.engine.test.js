// The scene engine (src/scenes/engine.js), the lesson files, the render script's rules, and the store's handling of a
// hand-written lesson: the say-it-first step, one take-back after anything that is not Best, first picks only in the
// score, lead-ins that follow the pick you kept, exact round trips through storage, and the debrief.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as scene from '../src/scenes/engine.js';
import { setScenes, scenes, sceneByUnit, sceneByN, unitOf } from '../src/scenes/index.js';
import { createStore, STORAGE_KEY, STORE_VERSION, migrate, sceneMoves } from '../src/app/store.js';
import { lessonPath, currentUnit, sceneBrief, afterLesson } from '../src/app/lessons.js';
import { goal, mastery, streak } from '../src/app/habit.js';
import { SKILL_OF } from '../src/salary2/index.js';
import { lint, renderFull, renderBlind, words } from '../scripts/render-scenes.mjs';
import { loadScenes, memory, root } from './scenes.lib.js';

import LINEAR from './fixtures/linear-lesson.js';
import ENDS from './fixtures/linear-ends.js';
const ALL = await loadScenes();
// The engine's line behaviour is tested on a fixed copy of lesson 1 as it was before lessons could branch, so the
// tests do not move when the lessons are rewritten. The real lessons are checked for shape and playability below.
const L1 = LINEAR;
// The salary lessons with lesson 1 as the fixed line: for the store tests, which play lesson 1 by its option ids.
const LINE = [L1, ...ALL.filter((l) => l.n !== 1)];
const NOW = new Date(2026, 10, 29, 10, 0, 0);
const seeded = (n) => { let i = n; return () => (i += 1); };
const clone = (x) => JSON.parse(JSON.stringify(x));
const DASH = new RegExp('[' + String.fromCharCode(8211, 8212) + ']');
const EN = String.fromCharCode(8211), EM = String.fromCharCode(8212);
const bestId = (lesson, i) => lesson.moves[i].options.find((o) => o.grade === 'best').id;
const idWith = (lesson, i, grade) => (lesson.moves[i].options.find((o) => o.grade === grade) || {}).id;
// Play a whole lesson. plan[i] is { first, then } where then is 'keep', or the id to pick on the second try.
function play(lesson, plan, seed = 7) {
  let run = scene.start(lesson, seed);
  lesson.moves.forEach((_, i) => {
    if (run.step === 'done') return; // an option with `ends` closed the scene early
    const p = plan[i] || { first: bestId(lesson, i) };
    run = scene.choose(lesson, scene.show(run), p.first);
    if (run.step === 'hold') run = p.then && p.then !== 'keep' ? scene.choose(lesson, scene.retry(run), p.then) : scene.keep(run);
    if (run.step === 'hold') run = scene.keep(run);
    run = scene.next(lesson, run);
  });
  return run;
}

test('lesson 1 is there, in the agreed shape, and passes every writing rule', () => {
  assert.ok(ALL.find((l) => l.n === 1), 'src/scenes/salary/lesson1.js is missing');
  for (const l of ALL) assert.deepEqual(lint(l), [], l.id);
  assert.equal(L1.id, 'opening');
  assert.equal(L1.moves.length, 4);
  assert.deepEqual(lint(L1), []);
  for (const m of L1.moves) assert.deepEqual(m.options.map((o) => o.id), ['a', 'b', 'c', 'd']);
  assert.deepEqual(L1.moves.map((m) => m.options.find((o) => o.grade === 'best').id), ['c', 'b', 'd', 'c']);
});

test('every lesson file present can be played down any path without the engine throwing', () => {
  assert.ok(ALL.length >= 1);
  assert.deepEqual(ALL.map((l) => l.n), ALL.map((l) => l.n).slice().sort((a, b) => a - b));
  for (const lesson of ALL) {
    for (let k = 0; k < 40; k++) {
      let run = scene.start(lesson, 100 + k);
      let guard = 0;
      while (run.step !== 'done' && guard++ < 200) {
        scene.check(lesson, run);
        const v = scene.view(lesson, run);
        if (run.step === 'say') { assert.ok(v.text || v.grey || v.scene, lesson.id + ' move ' + v.n + ' has nothing to answer'); run = scene.show(run); }
        else if (run.step === 'pick') { const open = v.options.filter((o) => !o.tried); run = scene.choose(lesson, run, open[(k + guard) % open.length].id); }
        else if (run.step === 'hold') run = (k + guard) % 2 ? scene.retry(run) : scene.keep(run);
        else run = scene.next(lesson, run);
        assert.deepEqual(scene.resume(lesson, clone(run)), run);
      }
      assert.equal(run.step, 'done');
      const d = scene.debrief(lesson, run);
      assert.equal(d.rows.length, scene.isTree(lesson) ? run.picks.length : lesson.moves.length);
      assert.equal(scene.moves(lesson, run).length, run.picks.length);
      if (scene.isTree(lesson)) assert.ok(d.ending && d.ending.id, lesson.id + ': a branching lesson always ends on a named ending');
    }
  }
});

test('a move starts at "say it out loud": nothing can be picked until the options are shown', () => {
  const run = scene.start(L1, 5);
  assert.equal(run.step, 'say');
  assert.equal(scene.SAY_PROMPT + ' ' + scene.SAY_ALOUD, 'What would you say? Say it out loud.');
  assert.equal(scene.PICK_PROMPT, 'Pick the one closest to what you said.');
  assert.throws(() => scene.choose(L1, run, 'c'));
  const v = scene.view(L1, run);
  assert.equal(v.text, L1.moves[0].maya);
  assert.equal(v.n, 1); assert.equal(v.of, 4);
  const shown = scene.show(run);
  assert.equal(shown.step, 'pick');
  assert.throws(() => scene.show(shown));
  assert.equal(run.step, 'say', 'the engine changed its argument');
});

test('the options are shuffled by the seed: the same after a reload, different between runs, never changed by a retry', () => {
  const orders = new Set();
  for (let seed = 1; seed <= 40; seed++) {
    const run = scene.start(L1, seed);
    const ids = scene.view(L1, run).options.map((o) => o.id);
    assert.deepEqual(ids.slice().sort(), ['a', 'b', 'c', 'd']);
    assert.deepEqual(scene.view(L1, clone(run)).options.map((o) => o.id), ids);
    orders.add(ids.join(''));
  }
  assert.ok(orders.size > 8, 'only ' + orders.size + ' orders in 40 runs');
  let run = scene.show(scene.start(L1, 3));
  const before = scene.view(L1, run).options.map((o) => o.id);
  run = scene.retry(scene.choose(L1, run, 'a'));
  assert.deepEqual(scene.view(L1, run).options.map((o) => o.id), before);
  assert.deepEqual(scene.view(L1, run).options.filter((o) => o.tried).map((o) => o.id), ['a']);
});

test('a Best pick is final at once; anything else is held for "Try again" or "Keep this move", until Best is found', () => {
  const at = scene.show(scene.start(L1, 9));
  const best = scene.choose(L1, at, 'c');
  assert.equal(best.step, 'final');
  assert.throws(() => scene.retry(best));
  assert.throws(() => scene.keep(best));
  for (const id of ['a', 'b', 'd']) {
    const held = scene.choose(L1, at, id);
    assert.equal(held.step, 'hold', id);
    assert.equal(scene.canRetry(held), true);
    assert.throws(() => scene.next(L1, held), 'a held move cannot be passed');
    // While the choice is open the coach says the note for the pick, and it is not final.
    const c = scene.coach(L1, held);
    assert.equal(c.final, false); assert.equal(c.canRetry, true);
    assert.equal(c.note, L1.moves[0].options.find((o) => o.id === id).note);
    const kept = scene.keep(held);
    assert.equal(kept.step, 'final');
    assert.deepEqual(kept.picks[0], { first: id, final: id });
    const again = scene.retry(held);
    assert.equal(again.step, 'pick');
    assert.throws(() => scene.choose(L1, again, id), 'the tried option cannot be picked again');
    // A second pick that is not Best is held again: it can be kept, or tried again.
    const other = id === 'a' ? 'd' : 'a';
    const second = scene.choose(L1, again, other);
    assert.equal(second.step, 'hold');
    assert.equal(scene.canRetry(second), true);
    assert.equal(scene.coach(L1, second).secondTry, true);
    assert.equal(scene.coach(L1, second).note, L1.moves[0].options.find((o) => o.id === other).note);
    assert.deepEqual(scene.keep(second).picks[0], { first: id, final: other, tries: [other] });
    // Both tried options are marked, each with its own grade.
    const third = scene.retry(second);
    const marked = scene.view(L1, third).options.filter((o) => o.tried).map((o) => [o.id, o.triedAs.grade]).sort();
    assert.deepEqual(marked, [id, other].sort().map((x) => [x, L1.moves[0].options.find((o) => o.id === x).grade]));
    assert.throws(() => scene.choose(L1, third, other));
    const won = scene.choose(L1, third, 'c');
    assert.equal(won.step, 'final');
    assert.deepEqual(won.picks[0], { first: id, final: 'c', tries: [other] });
    assert.equal(scene.firstPicks(L1, won)[0].id, id, 'the first pick still counts');
    assert.ok(scene.check(L1, won));
    assert.ok(scene.check(L1, second));
  }
});

test('the final coach sheet: grade, what the move wins (won only if Best), the note, and every other option', () => {
  const at = scene.show(scene.start(L1, 11));
  const won = scene.coach(L1, scene.choose(L1, at, 'c'));
  assert.equal(won.final, true); assert.equal(won.grade, 'best'); assert.equal(won.won, 'first');
  assert.equal(won.wins, 'she agrees the job has changed');
  assert.deepEqual(won.approach, { name: 'state the shared problem', kind: 'skill' });
  assert.deepEqual(won.others.map((o) => o.id).sort(), ['a', 'b', 'd']);
  for (const o of won.others) {
    const src = L1.moves[0].options.find((x) => x.id === o.id);
    assert.deepEqual(o, { id: src.id, text: src.say, approach: { name: src.approach, kind: src.kind }, grade: src.grade, notHonest: false, line: src.other });
  }
  const kept = scene.coach(L1, scene.keep(scene.choose(L1, at, 'b')));
  assert.equal(kept.won, null); assert.equal(kept.grade, 'fine'); assert.equal(kept.wins, 'she agrees the job has changed');
  const second = scene.coach(L1, scene.choose(L1, scene.retry(scene.choose(L1, at, 'a')), 'c'));
  assert.equal(second.won, 'second'); assert.equal(second.secondTry, true);
  assert.deepEqual(second.others.map((o) => o.id).sort(), ['a', 'b', 'd'], 'the first pick is one of the other options');
  // honest: false raises the flag
  const lie = clone(L1); lie.moves[0].options[0].honest = false;
  assert.equal(scene.coach(lie, scene.choose(lie, at, 'a')).notHonest, true);
});

test('the scene follows the pick you kept: her next line opens with the matching lead-in', () => {
  const m2 = L1.moves[1], m3 = L1.moves[2], m4 = L1.moves[3];
  for (const id of ['a', 'b', 'c', 'd']) {
    let run = scene.choose(L1, scene.show(scene.start(L1, 2)), id);
    if (run.step === 'hold') run = scene.keep(run);
    const v = scene.view(L1, scene.next(L1, run));
    assert.equal(v.step, 'say'); assert.equal(v.n, 2);
    assert.equal(v.text, m2.leadIns[id] + ' ' + m2.maya);
    assert.equal(v.grey, null);
  }
  // After a retry the scene follows the SECOND pick.
  let run = scene.keep(scene.choose(L1, scene.retry(scene.choose(L1, scene.show(scene.start(L1, 2)), 'a')), 'd'));
  assert.equal(scene.view(L1, scene.next(L1, run)).text, m2.leadIns.d + ' ' + m2.maya);
  // A lead-in with a grey line: the grey line is separate, and her words follow it.
  run = scene.next(L1, scene.choose(L1, scene.show(scene.next(L1, scene.choose(L1, scene.show(scene.start(L1, 2)), 'c'))), 'b'));
  run = scene.next(L1, scene.keep(scene.choose(L1, scene.show(scene.next(L1, scene.keep(scene.choose(L1, scene.show(scene.start(L1, 2)), 'a')))), 'a')));
  const v3 = scene.view(L1, run);
  assert.equal(v3.grey, m3.leadIns.a.grey);
  assert.equal(v3.text, m3.leadIns.a.say + ' ' + m3.maya);
  // Move 4: a scene line, and the lead-in is the whole line.
  run = scene.next(L1, scene.keep(scene.choose(L1, scene.show(run), 'c')));
  const v4 = scene.view(L1, run);
  assert.equal(v4.scene, m4.scene);
  assert.equal(v4.text, m4.leadIns.c);
  // The conversation so far keeps each line as it was said.
  const rows = scene.rows(L1, run);
  assert.equal(rows.length, 3);
  assert.equal(rows[2].text, m3.leadIns.a.say + ' ' + m3.maya);
  assert.equal(rows[2].reply, m3.options.find((o) => o.id === 'c').reply);
});

test('a perfect run: all four, the allWon sentence, nothing to fix', () => {
  const d = scene.debrief(L1, play(L1, []));
  assert.equal(d.headline, 'You left the room with all four.');
  assert.deepEqual(d.rows.map((r) => r.state), ['won', 'won', 'won', 'won']);
  assert.deepEqual(d.rows.map((r) => r.text), L1.moves.map((m) => m.tick));
  assert.equal(d.allWon, L1.debrief.allWon);
  assert.equal(d.fix, null);
  assert.equal(d.takeaway, L1.debrief.takeaway);
  assert.deepEqual(d.counts, { best: 4, fine: 0, costly: 0, notHonest: 0 });
});

test('a kept Costly at move 4: three of the four, the cross text, "To fix" and the Best line', () => {
  const d = scene.debrief(L1, play(L1, { 3: { first: 'b', then: 'keep' } }));
  assert.equal(d.headline, 'You left the room with three of the four.');
  assert.deepEqual(d.rows.map((r) => r.state), ['won', 'won', 'won', 'lost']);
  assert.equal(d.rows[3].text, 'A date');
  assert.equal(d.rows[3].cross, 'the next step is hers, no day');
  assert.equal(d.allWon, null);
  assert.deepEqual(d.fix, { n: 4, say: 'Thanks. When do you see him? Could we talk the day after?' });
  assert.equal(d.takeaway, L1.debrief.takeaway);
});

test('the score counts first picks: a win on the second try shows "second try" and is not counted', () => {
  const run = play(L1, { 0: { first: 'a', then: 'c' }, 2: { first: 'b', then: 'a' } });
  const d = scene.debrief(L1, run);
  assert.equal(d.won, 2);
  assert.equal(d.headline, 'You left the room with two of the four.');
  assert.deepEqual(d.rows.map((r) => r.state), ['second', 'won', 'lost', 'won']);
  assert.equal(d.rows[0].text, L1.moves[0].tick);
  assert.equal(d.rows[2].cross, 'you guessed: the ads', 'the cross is the first pick, not the second');
  assert.equal(d.retried, 2);
  assert.equal(d.allWon, null);
  assert.equal(d.fix.n, 1, '"To fix" names the first move whose first pick lost something');
  assert.equal(d.fix.say, L1.moves[0].options.find((o) => o.id === 'c').say);
  assert.deepEqual(scene.firstPicks(L1, run).map((m) => m.id + ':' + m.grade), ['a:costly', 'b:best', 'b:fine', 'c:best']);
  // The review lists the pick the scene followed, and the first pick beside it.
  const mv = scene.moves(L1, run);
  assert.equal(mv[0].you.grade, 'best'); assert.equal(mv[0].first.grade, 'costly'); assert.equal(mv[0].first.note, L1.moves[0].options[0].note);
  assert.equal(mv[0].others.length, 2);
  assert.equal(mv[1].first, null); assert.equal(mv[1].others.length, 3);
  assert.equal(mv[1].her[0].text, L1.moves[1].leadIns.c + ' ' + L1.moves[1].maya);
  assert.equal(mv[3].her[0].speaker, 'Scene');
});

test('headlines for any count and any number of moves', () => {
  assert.equal(scene.headline(0, 4), 'You left the room with none of the four.');
  assert.equal(scene.headline(1, 4), 'You left the room with one of the four.');
  assert.equal(scene.headline(5, 5), 'You left the room with all five.');
  assert.equal(scene.headline(2, 3), 'You left the room with two of the three.');
  const none = scene.debrief(L1, play(L1, { 0: { first: 'a' }, 1: { first: 'a' }, 2: { first: 'a' }, 3: { first: 'b' } }));
  assert.equal(none.headline, 'You left the room with none of the four.');
  assert.equal(none.fix.n, 1);
});

test('a saved run that the engine could not have written is refused', () => {
  const good = scene.keep(scene.choose(L1, scene.show(scene.start(L1, 4)), 'a'));
  assert.deepEqual(scene.resume(L1, clone(good)), good);
  const bad = [
    { ...good, v: 99 }, { ...good, lesson: 'other' }, { ...good, at: 9 }, { ...good, step: 'coach' }, { ...good, picks: [] },
    { ...good, picks: [{ first: 'zz', final: 'zz' }] }, { ...good, picks: [{ first: 'c', final: 'a' }] },
    { ...good, step: 'done' }, { ...good, step: 'hold' }, { ...good, picks: [{ first: 'a', final: 'a' }, { first: 'b', final: 'b' }] },
    null, 'x', { ...good, picks: 'abc' },
  ];
  for (const b of bad) assert.equal(scene.resume(L1, b), null, JSON.stringify(b));
  assert.equal(scene.resume(null, good), null);
});

test('the writing rules catch what they are there for', () => {
  const broken = (fn) => { const l = clone(L1); fn(l); return lint(l).join('\n'); };
  assert.match(broken((l) => { l.brief.push(Array(40).fill('word').join(' ')); }), /brief is \d+ words/);
  assert.match(broken((l) => { l.moves[0].options[0].say = Array(21).fill('w').join(' '); }), /say is 21 words/);
  assert.match(broken((l) => { l.moves[0].options[0].note = Array(26).fill('w').join(' '); }), /note is 26 words/);
  assert.match(broken((l) => { l.moves[0].options[0].other = Array(13).fill('w').join(' '); }), /other is 13 words/);
  assert.match(broken((l) => { l.moves[0].options.forEach((o) => { if (o.grade === 'best') o.grade = 'fine'; }); }), /0 Best options/);
  assert.match(broken((l) => { l.moves[0].options.forEach((o) => { o.grade = 'best'; }); }), /4 Best options/);
  assert.match(broken((l) => { l.moves[0].options.push({ ...l.moves[0].options[0], id: 'e', approach: 'x' }); }), /5 options/);
  assert.match(broken((l) => { delete l.moves[1].options[2].reply; }), /reply is missing/);
  assert.match(broken((l) => { delete l.moves[1].options[0].cross; }), /cross is missing/);
  assert.match(broken((l) => { delete l.moves[1].leadIns.a; }), /option a of move 1 has no lead-in/);
  assert.match(broken((l) => { l.moves[1].leadIns.z = 'Well.'; }), /lead-in "z" matches no option/);
  assert.match(broken((l) => { l.moves[2].options[1].note = 'A dash ' + EM + ' here.'; }), /em or en dash/);
  assert.match(broken((l) => { l.card = 'An en dash ' + EN + ' here.'; }), /em or en dash/);
  assert.match(broken((l) => { l.moves[0].options[1].approach = l.moves[0].options[0].approach; }), /used twice/);
  assert.equal(words(' one  two\nthree '), 3);
});

test('the two rendered pages: the full page has everything, the blind page has no answers', () => {
  const full = renderFull(L1);
  const blind = renderBlind(L1);
  for (const m of L1.moves) for (const o of m.options) {
    for (const k of ['say', 'reply', 'note', 'other']) assert.ok(full.includes(o[k]), k);
    assert.ok(blind.includes(o.say));
    for (const k of ['reply', 'note', 'other', 'approach']) assert.ok(!blind.includes(o[k]), 'the blind page shows a ' + k + ': ' + o[k]);
  }
  assert.ok(!/\b(Best|Fine|Costly)\b/.test(blind));
  assert.ok(!blind.includes('Wins'));
  // Each move opens the way it does after the Best move before: the lead-in for that pick, then the common line.
  L1.moves.forEach((m, i) => {
    if (i === 0) { assert.ok(blind.includes('MOVE 1. Maya: "' + m.maya + '"')); return; }
    const lead = m.leadIns[L1.moves[i - 1].options.find((o) => o.grade === 'best').id];
    const say = typeof lead === 'string' ? lead : '(' + lead.grey + ') ' + lead.say;
    assert.ok(blind.includes('Maya: "' + say + ' ' + m.maya + '"'), 'move ' + (i + 1) + ' does not open after the Best move before');
    assert.ok(full.includes('then: "' + m.maya + '"'));
    for (const [k, v] of Object.entries(m.leadIns)) assert.ok(full.includes('- after ' + k.toUpperCase() + ': ' + (typeof v === 'string' ? '"' + v + '"' : '*' + v.grey + '* "' + v.say + '"')));
  });
  assert.ok(blind.startsWith('# Lesson 1: ' + L1.title + ' (blind copy: no grades)\n\nBRIEF\nThe skill: ' + L1.skill + '\n'));
  assert.ok(full.startsWith('# Lesson 1: ' + L1.title + '\n\n**The skill: ' + L1.skill + '**\n'));
  for (const m of L1.moves) {
    assert.ok(full.includes('*Wins: ' + m.wins + '.*'));
    const crosses = m.options.filter((o) => o.grade !== 'best').map((o) => o.id.toUpperCase() + ' "' + o.cross + '"').join('; ');
    assert.ok(full.includes('**Debrief:** tick "' + m.tick + '"; crosses: ' + crosses));
    for (const o of m.options) assert.ok(full.includes('| ' + o.id.toUpperCase() + ' | ' + o.say + ' | ' + o.kind + ': ' + o.approach + ' | ' + o.grade + (o.honest === false ? ' (not honest)' : '') + ' |'));
  }
  assert.ok(full.endsWith('## Debrief\n\nOn a perfect run: ' + L1.debrief.allWon + '\n\nTake with you: ' + L1.debrief.takeaway + '\n'));
  assert.ok(!DASH.test(full + blind));
});

// ---------- the store and the path ----------
test('the path: a hand-written lesson stands in for the generated lesson with its number', () => {
  setScenes([L1]);
  const path = lessonPath();
  assert.equal(path.length, 7);
  assert.deepEqual(path[0], { id: 'scene-salary-opening', n: 1, title: L1.title, skill: L1.card, moves: 4, minutes: 3, scene: true, topic: 'salary', boss: false, endings: 0 });
  assert.equal(path[1].id, 'number'); assert.equal(path[1].scene, false);
  assert.equal(currentUnit('opening'), 'scene-salary-opening');
  assert.equal(currentUnit('scene-opening'), 'scene-salary-opening', 'the id from before there were topics opens the same lesson');
  assert.equal(currentUnit('number'), 'number');
  assert.equal(currentUnit('capstone'), 'capstone');
  assert.deepEqual(afterLesson(1), { kind: 'lesson', id: 'number' });
  assert.deepEqual(afterLesson(7), { kind: 'capstone', id: 'capstone' });
  const b = sceneBrief('scene-opening');
  assert.equal(b.skill, L1.skill); assert.equal(b.text.split('\n\n').length, 3); assert.equal(b.moves, 4); assert.equal(b.of, 7);
  setScenes(LINE);
  assert.deepEqual(lessonPath().map((l) => l.scene), lessonPath().map((l) => !!sceneByN(l.n)));
  if (ALL.length === 7) assert.ok(lessonPath().every((l) => l.scene && l.id.startsWith('scene-')), 'a generated lesson is still on the path');
  setScenes([]);
  assert.ok(lessonPath().every((l) => !l.scene));
  assert.equal(sceneByUnit('scene-opening'), null);
  setScenes(LINE);
  assert.equal(scenes().length, ALL.length);
  assert.equal(unitOf(L1), 'scene-salary-opening');
});

test('the store plays a hand-written lesson, and every step round trips exactly through storage', () => {
  setScenes(LINE);
  const storage = memory();
  const store = createStore(storage, { seed: seeded(40) });
  const reload = () => createStore(storage).state();
  const same = () => assert.deepEqual(reload(), store.state());
  store.startUnit('scene-opening', { now: NOW });
  assert.equal(store.state().run.scene, true);
  assert.equal(store.state().run.state.step, 'say');
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEY)).v, STORE_VERSION);
  same();
  store.select('c'); assert.equal(store.state().run.selected, null, 'nothing can be selected before the options show');
  assert.equal(store.confirm(), null);
  assert.equal(store.showOptions(), true); same();
  assert.equal(store.showOptions(), false);
  // move 1: a Costly pick, tried again, then Best
  store.select('a'); assert.equal(store.state().run.selected, 'a'); same();
  const ev = store.confirm();
  assert.equal(ev[0].type, 'coach'); assert.equal(ev[0].grade, 'costly'); assert.equal(ev[0].final, false);
  assert.equal(store.state().run.state.step, 'hold'); same();
  assert.equal(store.next(NOW), null, 'Continue does nothing while the take-back is open');
  assert.equal(store.retry(), true); same();
  assert.equal(store.state().run.state.step, 'pick');
  store.select('a'); assert.equal(store.state().run.selected, null, 'the tried option cannot be selected');
  store.select('c'); store.confirm(); same();
  assert.equal(store.state().run.state.step, 'final');
  assert.equal(store.retry(), false); assert.equal(store.keep(), false);
  assert.equal(store.next(NOW), 'room'); same();
  // move 2: Fine, kept
  store.showOptions(); store.select('d'); store.confirm();
  assert.equal(store.keep(), true); same();
  assert.equal(store.next(NOW), 'room');
  // moves 3 and 4: Best
  for (const id of ['d', 'c']) { store.showOptions(); store.select(id); store.confirm(); same(); if (id === 'd') assert.equal(store.next(NOW), 'room'); }
  assert.equal(store.state().sessions.length, 0, 'nothing is recorded before Finish');
  assert.equal(store.next(NOW), 'debrief'); same();
  const s = store.state();
  assert.equal(s.run, null);
  assert.equal(s.sessions.length, 1);
  assert.equal(s.sessions[0].unit, 'scene-salary-opening');
  // First picks: costly, fine, best, best.
  assert.deepEqual(s.sessions[0].moves.map((m) => m.g), ['costly', 'fine', 'best', 'best']);
  assert.deepEqual(s.sessions[0].moves.map((m) => m.o), ['opening.1.a', 'opening.2.d', 'opening.3.d', 'opening.4.c']);
  for (const m of s.sessions[0].moves) assert.ok(Object.hasOwn(SKILL_OF, m.p), m.p + ' is not a principle with a skill bar');
  assert.deepEqual(s.lessons['scene-salary-opening'].last, { best: 2, fine: 1, costly: 1, total: 4 });
  assert.deepEqual(s.lessons['scene-salary-opening'].best, { best: 2, total: 4 });
  assert.equal(s.lessons['scene-salary-opening'].plays, 1);
  const entry = s.runs[s.runs.length - 1];
  assert.equal(entry.scene, true); assert.equal(entry.done, true); assert.equal(entry.state.step, 'done');
  // The streak, today's goal and the skill bars all move.
  const today = '2026-11-29';
  assert.equal(streak(s.sessions, today), 1);
  assert.equal(goal(s.sessions, today, 1).met, true);
  assert.equal(mastery(s.sessions).reduce((a, k) => a + k.played, 0), 4);
  assert.ok(mastery(s.sessions).find((k) => k.id === 'interests').score > 0, 'a Best "help them make the case" fills Asking about her side');
});

test('every move of every lesson lands on a skill bar', () => {
  setScenes(LINE);
  for (const lesson of ALL) {
    for (const grade of ['best', 'fine', 'costly']) {
      const plan = {};
      lesson.moves.forEach((m, i) => { const id = idWith(lesson, i, grade) || bestId(lesson, i); plan[i] = { first: id, then: 'keep' }; });
      for (const m of sceneMoves(lesson, play(lesson, plan))) assert.ok(Object.hasOwn(SKILL_OF, m.p), lesson.id + ': ' + m.o);
    }
  }
});

test('a reload in the middle of a move comes back to the same step, and a run whose lesson is gone is dropped', () => {
  setScenes(LINE);
  const storage = memory();
  const store = createStore(storage, { seed: seeded(90) });
  store.startUnit('scene-opening', { now: NOW });
  store.showOptions(); store.select('b');
  let again = createStore(storage);
  assert.equal(again.state().run.state.step, 'pick');
  assert.equal(again.state().run.selected, 'b');
  again.confirm();
  again = createStore(storage);
  assert.equal(again.state().run.state.step, 'hold');
  assert.equal(again.retry(), true);
  again = createStore(storage);
  assert.equal(again.state().run.state.step, 'pick');
  assert.deepEqual(again.state().run.state.picks, [{ first: 'b', final: null }]);
  // A damaged run, or one whose lesson file no longer exists, is not handed to any screen.
  const saved = JSON.parse(storage.getItem(STORAGE_KEY));
  assert.equal(migrate({ ...saved, run: { ...saved.run, state: { ...saved.run.state, picks: [{ first: 'zz', final: null }] } } }).run, null);
  setScenes([]);
  assert.equal(migrate(saved).run, null);
  setScenes(LINE);
  assert.notEqual(migrate(saved).run, null);
});

test('version 2 saves load as they are: the streak, the worksheet and the generated runs are kept', () => {
  setScenes(LINE);
  const storage = memory();
  const old = createStore(storage, { seed: seeded(7) });
  old.startUnit('opening', { now: NOW });
  old.update((d) => { d.worksheet = { fields: { 'p2.B.say1': 'The job changed in March.' }, at: '2026-11-28T00:00:00.000Z' }; d.bestStreak = 6; d.pocket = ['One line.']; d.sessions.push({ id: 'x', runId: 'x', unit: 'opening', sitting: null, day: '2026-11-28', at: null, moves: [{ o: 'T1.p', p: 'P20', g: 'best' }] }); });
  const v2 = { ...JSON.parse(storage.getItem(STORAGE_KEY)), v: 2 };
  const out = migrate(v2);
  assert.equal(out.v, STORE_VERSION);
  assert.deepEqual(out.worksheet, v2.worksheet);
  assert.equal(out.bestStreak, 6);
  assert.deepEqual(out.pocket, ['One line.']);
  assert.deepEqual(out.sessions, v2.sessions);
  assert.deepEqual(out.run, v2.run, 'an open generated run is kept');
  assert.equal(migrate({ v: STORE_VERSION + 1 }), null);
  // Through a real store: the v2 text is read, and the next save writes the new version.
  const s2 = memory({ [STORAGE_KEY]: JSON.stringify(v2) });
  const st = createStore(s2);
  assert.equal(st.state().bestStreak, 6);
  st.update((d) => { d.settings.dailyGoal = 2; });
  assert.equal(JSON.parse(s2.getItem(STORAGE_KEY)).v, STORE_VERSION);
  assert.deepEqual(JSON.parse(s2.getItem(STORAGE_KEY)).worksheet, v2.worksheet);
});

test('no em or en dash in the scene engine, the registry, the lesson files or the render script', () => {
  for (const f of ['src/scenes/engine.js', 'src/scenes/index.js', 'scripts/render-scenes.mjs', 'src/scenes/salary/lesson1.js', 'test/scenes.engine.test.js', 'src/app/screens/SceneRoom.jsx', 'src/app/screens/SceneDebrief.jsx', 'src/app/css/scenes.css', 'src/app/lessons.js']) {
    assert.ok(!DASH.test(readFileSync(join(root, f), 'utf8')), f + ' has a dash');
  }
});

test('an option with ends closes the scene when kept, and the debrief says what was not reached', () => {
  const lesson = ENDS;
  assert.ok(lesson, 'no lesson uses ends');
  const i = lesson.moves.findIndex((m) => m.options.some((o) => o.ends));
  const ender = lesson.moves[i].options.find((o) => o.ends);
  let run = scene.start(lesson, 3);
  for (let k = 0; k < i; k++) { run = scene.choose(lesson, scene.show(run), bestId(lesson, k)); run = scene.next(lesson, run); }
  run = scene.choose(lesson, scene.show(run), ender.id);
  assert.equal(run.step, 'hold');
  assert.equal(scene.isLast(lesson, run), i === lesson.moves.length - 1, 'holding it does not end anything yet');
  run = scene.keep(run);
  assert.equal(scene.isLast(lesson, run), true);
  run = scene.next(lesson, run);
  assert.equal(run.step, 'done');
  const d = scene.debrief(lesson, run);
  assert.equal(d.ended, ender.ends);
  assert.equal(d.allWon, ender.ends);
  assert.equal(d.rows.length, lesson.moves.length);
  assert.equal(d.rows.filter((r) => r.unreached).length, lesson.moves.length - i - 1);
  assert.deepEqual(scene.resume(lesson, JSON.parse(JSON.stringify(run))), run);
  // Taking it back instead carries on as normal.
  let again = scene.start(lesson, 3);
  for (let k = 0; k < i; k++) { again = scene.choose(lesson, scene.show(again), bestId(lesson, k)); again = scene.next(lesson, again); }
  again = scene.choose(lesson, scene.show(again), ender.id);
  again = scene.choose(lesson, scene.retry(again), bestId(lesson, i));
  assert.equal(scene.isLast(lesson, again), i === lesson.moves.length - 1);
});
