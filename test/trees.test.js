// Branching lessons, levels, the clock, the review queue, the drills and the skill levels.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as scene from '../src/scenes/engine.js';
import { setScenes, unitOf } from '../src/scenes/index.js';
import { createStore, clearsTier, reviewStep, addDays } from '../src/app/store.js';
import { tierStatus, suggestedTier, bossLocked, endingsFound } from '../src/app/progress.js';
import { quickDeck, slipCase, fixCases, sideQuestions, dueKeys, rng } from '../src/app/practice.js';
import { skillLevels, levelOf } from '../src/app/skills.js';
import { readScenario, scenarioYaml } from '../src/scenes/scenario.js';
import { lint } from '../scripts/render-scenes.mjs';
import LINEAR from './fixtures/linear-lesson.js';
import OPENING from '../src/scenes/salary/lesson1.js';
import { loadAllScenes, memory } from './scenes.lib.js';

const ALL = await loadAllScenes();
const NOW = new Date(2026, 11, 1, 10, 0, 0);
const seeded = (n) => { let i = n; return () => (i += 1); };
const clone = (x) => JSON.parse(JSON.stringify(x));
// Play the opening by picks per move id; anything not named is Best.
function playTree(lesson, picks, tier = 'learn', seed = 5) {
  let run = scene.start(lesson, seed, { tier });
  for (let g = 0; g < 30 && run.step !== 'done'; g++) {
    run = scene.show(run);
    const mid = scene.moveId(lesson, run.at);
    const id = picks[mid] || lesson.moves[run.at].options.find((o) => o.grade === 'best').id;
    run = scene.choose(lesson, run, id);
    if (run.step === 'hold') run = scene.keep(run);
    assert.deepEqual(scene.resume(lesson, clone(run)), run);
    run = scene.next(lesson, run);
  }
  return run;
}

test('the opening is a tree: it passes the writing rules and every ending can be reached', () => {
  assert.ok(scene.isTree(OPENING));
  assert.deepEqual(lint(OPENING), []);
  const hit = new Set(scene.allPaths(OPENING).map((p) => p.end.ending.id));
  assert.deepEqual([...hit].sort(), OPENING.endings.map((e) => e.id).sort());
});

test('every real lesson is a tree, and all of them pass the writing rules', () => {
  for (const [topic, lessons] of Object.entries(ALL)) for (const l of lessons) {
    assert.ok(scene.isTree(l), topic + '/' + l.id + ' is still a line');
    assert.deepEqual(lint(l), [], topic + '/' + l.id);
  }
});

test('picks branch the scene: asking for her number first opens a move the Best path never sees', () => {
  const best = playTree(OPENING, {});
  assert.deepEqual(best.path.map((i) => scene.moveId(OPENING, i)), ['open', 'budget', 'tom', 'close']);
  assert.equal(scene.ending(OPENING, best).id, 'strong');
  assert.equal(scene.ending(OPENING, best).tone, 'great');
  const side = playTree(OPENING, { open: 'c' });
  assert.deepEqual(side.path.map((i) => scene.moveId(OPENING, i)), ['open', 'hernum', 'budget', 'tom', 'close']);
  // A lead-in keyed by the move it came from.
  let run = scene.start(OPENING, 1, { tier: 'practice' });
  run = scene.next(OPENING, scene.choose(OPENING, scene.show(run), 'c'));
  run = scene.next(OPENING, scene.choose(OPENING, scene.show(run), 'b'));
  assert.equal(scene.view(OPENING, run).text, 'Though even that is hard. This year\'s review budget is spent. I couldn\'t give anyone a rise from it right now.');
});

test('meters and flags carry forward: the offer move appears only when the offer is out, and a bluff decides the ending', () => {
  const run = playTree(OPENING, { open: 'b', offer: 'b' });
  assert.ok(run.path.map((i) => scene.moveId(OPENING, i)).includes('offer'));
  assert.equal(scene.ending(OPENING, run).id, 'bluffed');
  assert.equal(scene.meters(OPENING, run).meters.goodwill, -1 + 1 - 2);
  const d = scene.debrief(OPENING, run);
  assert.equal(d.headline, OPENING.endings.find((e) => e.id === 'bluffed').title);
  assert.equal(d.ending.of, OPENING.endings.length);
  assert.equal(d.rows.length, run.picks.length);
  // Taking her number ends the scene at once.
  const low = playTree(OPENING, { open: 'c', hernum: 'c' });
  assert.equal(low.path.length, 2);
  assert.equal(scene.ending(OPENING, low).id, 'settled');
});

test('above learn, the first pick is final and the coach keeps quiet', () => {
  let run = scene.show(scene.start(OPENING, 3, { tier: 'practice' }));
  run = scene.choose(OPENING, run, 'b');
  assert.equal(run.step, 'final');
  assert.deepEqual(run.picks[0], { first: 'b', final: 'b' });
  assert.equal(scene.coach(OPENING, run).quiet, true);
  assert.throws(() => scene.retry(run));
  // A take-back recorded at practice is refused on load.
  assert.equal(scene.resume(OPENING, { ...clone(run), picks: [{ first: 'b', final: 'a' }] }), null);
});

test('pressure: when the clock runs out, the weakest line is said, and only at pressure', () => {
  let run = scene.start(OPENING, 3, { tier: 'pressure' });
  run = scene.timeout(OPENING, run);
  assert.equal(run.step, 'final');
  assert.equal(run.picks[0].timedOut, true);
  assert.equal(OPENING.moves[0].options.find((o) => o.id === run.picks[0].first).grade, 'costly');
  assert.ok(scene.check(OPENING, run));
  assert.equal(scene.resume(OPENING, { ...clone(run), tier: 'practice' }), null);
  assert.equal(scene.debrief(OPENING, playTree(OPENING, {}, 'pressure')).tier, 'pressure');
});

test('a run saved by the first engine reads as a learn run with its path', () => {
  let run = scene.start(LINEAR, 4);
  run = scene.next(LINEAR, scene.choose(LINEAR, scene.show(run), 'c'));
  const old = { ...clone(run), v: 1 };
  delete old.tier; delete old.path;
  const back = scene.resume(LINEAR, old);
  assert.deepEqual(back, run);
});

test('levels: learn clears by finishing, practice by a good ending, pressure by a great one, and each opens the next', () => {
  assert.equal(clearsTier('learn', null, 0, 4), true);
  assert.equal(clearsTier('practice', { tone: 'good' }, 0, 4), true);
  assert.equal(clearsTier('practice', { tone: 'mixed' }, 4, 4), false);
  assert.equal(clearsTier('pressure', { tone: 'good' }, 4, 4), false);
  assert.equal(clearsTier('pressure', { tone: 'great' }, 0, 4), true);
  assert.equal(clearsTier('practice', null, 3, 4), true, 'a line with no endings: three in four');
  setScenes(ALL);
  const store = createStore(memory(), { seed: seeded(10) });
  const unit = unitOf(OPENING);
  assert.deepEqual(tierStatus(store.state(), unit), { learn: { open: true, cleared: false }, practice: { open: false, cleared: false }, pressure: { open: false, cleared: false }, stars: 0 });
  const play = (tier, picks) => {
    store.startUnit(unit, { now: NOW, tier });
    for (let g = 0; g < 20 && store.state().run; g++) {
      store.showOptions();
      const r = store.state().run.state;
      const mid = scene.moveId(OPENING, r.at);
      store.select(picks[mid] || OPENING.moves[r.at].options.find((o) => o.grade === 'best').id);
      store.confirm();
      if (store.state().run.state.step === 'hold') store.keep();
      store.next(NOW);
    }
  };
  play('learn', { close: 'b' });
  assert.equal(suggestedTier(store.state(), unit), 'practice');
  play('practice', { close: 'b' });
  assert.equal(tierStatus(store.state(), unit).practice.cleared, false, 'a bad ending does not clear practice');
  play('practice', {});
  assert.equal(tierStatus(store.state(), unit).pressure.open, true);
  play('pressure', {});
  assert.equal(tierStatus(store.state(), unit).stars, 3);
  assert.deepEqual(endingsFound(store.state(), unit), ['drift', 'strong']);
  // The sessions carry their level, and survive a reload exactly.
  assert.deepEqual(store.state().sessions.map((s) => s.tier), ['learn', 'practice', 'practice', 'pressure']);
});

test('the review queue: a miss comes back today, a Best pick later each time, and a drill moves it too', () => {
  assert.deepEqual(reviewStep(null, false, '2026-12-01'), { box: 0, due: '2026-12-01' });
  assert.deepEqual(reviewStep({ box: 0 }, true, '2026-12-01'), { box: 1, due: '2026-12-02' });
  assert.deepEqual(reviewStep({ box: 2 }, true, '2026-12-30'), { box: 3, due: addDays('2026-12-30', 7) });
  assert.equal(addDays('2026-12-30', 7), '2027-01-06');
  setScenes(ALL);
  const storage = memory();
  const store = createStore(storage, { seed: seeded(20) });
  store.startUnit(unitOf(OPENING), { now: NOW, tier: 'practice' });
  for (let g = 0; g < 20 && store.state().run; g++) { store.showOptions(); store.select('a'); store.confirm(); store.next(NOW); }
  const due = dueKeys(store.state(), '2026-12-01');
  assert.ok(due.length >= 1, 'a missed move is due today');
  const deck = quickDeck(ALL.salary, store.state(), '2026-12-01', rng(1), 10);
  assert.equal(deck[0].key, due[0], 'due moves come first');
  store.recordDrill('quick', { score: 3, items: [{ key: due[0], right: true }] }, NOW);
  assert.equal(store.state().review[due[0]].box, 1);
  assert.deepEqual(store.state().drills.quick, { plays: 1, best: 3 });
  assert.deepEqual(createStore(storage).state(), store.state(), 'the queue and the drills round trip through storage');
});

test('the drills are built from the lessons: a slip with its consequences, fixes, and the other side', () => {
  const lessons = Object.values(ALL).flat();
  for (let s = 1; s < 30; s++) {
    const c = slipCase(lessons, {}, rng(s));
    assert.ok(c && c.lines.length >= 3);
    const line = c.lines[c.slip];
    const move = c.lesson.moves.find((m) => m.options.some((o) => o.say === line.you));
    assert.equal(move.options.find((o) => o.say === line.you).grade, 'costly');
    c.lines.forEach((l, k) => { if (k !== c.slip) assert.notEqual(c.lesson.moves.flatMap((m) => m.options).find((o) => o.say === l.you).grade, 'costly'); });
  }
  const fixes = fixCases(lessons, {}, rng(2), 5);
  assert.equal(fixes.length, 5);
  for (const f of fixes) { assert.ok(f.costly && f.better && f.them); assert.match(f.them, /^[^a-z]/, 'a line on its own starts with a capital'); }
  const qs = sideQuestions(lessons, {}, rng(3), 50);
  assert.ok(qs.length >= lessons.length, 'every lesson has other-side questions');
  for (const q of qs) assert.equal(q.options.filter((o) => o.right).length, 1);
});

test('skill levels grow with Best picks, more at higher levels, and never fall', () => {
  assert.deepEqual([levelOf(0).levelName, levelOf(3).levelName, levelOf(49).levelName, levelOf(50).levelName], ['New', 'Aware', 'Fluent', 'Mastered']);
  const s = (tier, g) => ({ tier, moves: [{ p: 'P20', g }] });
  const at = (sessions) => skillLevels(sessions).find((k) => k.id === 'problem');
  assert.equal(at([s('learn', 'best')]).points, 1);
  assert.equal(at([s('practice', 'best')]).points, 2);
  assert.equal(at([s('pressure', 'best'), s('pressure', 'fine')]).points, 4);
  assert.equal(at([s('learn', 'best'), s('learn', 'costly')]).points, 1);
  assert.equal(at([s(undefined, 'best')]).points, 1, 'a session from before levels counts as learn');
  assert.equal(at([]).levelName, 'New');
});

test('a topic\'s final talk stays shut until its other lessons are played', () => {
  const topic = { lessons: [{ id: 'a' }, { id: 'b' }, { id: 'boss', boss: true }] };
  const st = (played) => ({ lessons: Object.fromEntries(played.map((id) => [id, { plays: 1 }])) });
  assert.equal(bossLocked(st([]), topic, topic.lessons[2]), true);
  assert.equal(bossLocked(st(['a']), topic, topic.lessons[2]), true);
  assert.equal(bossLocked(st(['a', 'b']), topic, topic.lessons[2]), false);
  assert.equal(bossLocked(st([]), topic, topic.lessons[0]), false);
});

test('a branching scenario file reads, plays and comes back the same', () => {
  const { lesson, errors } = readScenario(scenarioYaml(OPENING));
  assert.deepEqual(errors, []);
  assert.ok(scene.isTree(lesson));
  assert.equal(scene.ending(lesson, playTree(lesson, {})).id, 'strong');
  const broken = scenarioYaml({ ...OPENING, moves: OPENING.moves.map((m, i) => (i === 0 ? { ...m, options: m.options.map((o) => ({ ...o, to: 'nowhere' })) } : m)) });
  assert.ok(readScenario(broken).errors.some((e) => /to names nothing/.test(e)));
});

test('the path: every lesson is on it once, each opens after the one before, and stars set your rank', async () => {
  const { CHAPTERS, journey, journeyLocked, rankOf } = await import('../src/app/journey.js');
  setScenes(ALL);
  const all = Object.entries(ALL).flatMap(([t, ls]) => ls.map((l) => 'scene-' + t + '-' + l.id));
  const onPath = CHAPTERS.flatMap((c) => c.units);
  assert.deepEqual(onPath.slice().sort(), all.slice().sort(), 'every lesson is on the path, once');
  const empty = { lessons: {} };
  assert.equal(journeyLocked(empty, onPath[0]), false);
  assert.equal(journeyLocked(empty, onPath[1]), true);
  assert.equal(journeyLocked({ lessons: { [onPath[0]]: { plays: 1 } } }, onPath[1]), false);
  assert.equal(journeyLocked({ lessons: { [onPath[5]]: { plays: 1 } } }, onPath[5]), false, 'a lesson played before the path existed stays open');
  assert.equal(journeyLocked(empty, 'scene-custom-mine'), false);
  // A final talk comes after every other lesson of its topic.
  for (const [t, ls] of Object.entries(ALL)) for (const l of ls.filter((x) => x.boss)) {
    const at = onPath.indexOf('scene-' + t + '-' + l.id);
    for (const o of ls.filter((x) => !x.boss)) assert.ok(onPath.indexOf('scene-' + t + '-' + o.id) < at, l.id + ' comes after ' + o.id);
  }
  const j = journey({ lessons: { [onPath[0]]: { plays: 1, cleared: ['learn', 'practice'] } } });
  assert.equal(j.stars, 2); assert.equal(j.maxStars, all.length * 3);
  assert.equal(j.current.unit, onPath[1]);
  assert.deepEqual([rankOf(0).name, rankOf(3).name, rankOf(57).name], ['Newcomer', 'Asker', 'Master']);
  assert.equal(rankOf(5).next, 8);
});

test('live: your own words are kept, the coach\'s grade counts, and the scene follows the closest option', async () => {
  let run = scene.start(OPENING, 9, { tier: 'live' });
  assert.throws(() => scene.sayOwn(OPENING, scene.start(OPENING, 9), 'a', 'hi', { grade: 'best' }), /Only a live run/);
  run = scene.sayOwn(OPENING, run, 'c', 'Where do you see my pay going?', { grade: 'costly', feedback: 'You handed her the pen.', better: 'Is that how you see it?' });
  assert.equal(run.step, 'final');
  assert.deepEqual(run.picks[0], { first: 'c', final: 'c', said: 'Where do you see my pay going?', ai: { grade: 'costly', feedback: 'You handed her the pen.', better: 'Is that how you see it?' } });
  assert.equal(scene.rows(OPENING, run)[0].you.text, 'Where do you see my pay going?');
  const c = scene.coach(OPENING, run);
  assert.equal(c.ai.feedback, 'You handed her the pen.'); assert.equal(c.quiet, false); assert.equal(c.won, null);
  assert.deepEqual(scene.resume(OPENING, clone(run)), run);
  assert.equal(scene.resume(OPENING, { ...clone(run), tier: 'practice' }), null, 'words belong to live runs only');
  run = scene.next(OPENING, run);
  assert.equal(scene.moveId(OPENING, run.at), 'hernum', 'the closest option decides where the scene goes');
  // Best words on a weaker option still count as Best.
  let r2 = scene.sayOwn(OPENING, scene.start(OPENING, 9, { tier: 'live' }), 'd', 'Job changed, so one forty-five. Is that how you see it?', { grade: 'best', feedback: 'Good.', better: '' });
  assert.equal(scene.firstPicks(OPENING, r2)[0].grade, 'best');
  assert.equal(scene.coach(OPENING, r2).won, 'first');
});
