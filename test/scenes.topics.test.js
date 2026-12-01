// Topics: the registry that groups the lesson files by folder, unit ids that are unique across topics, the saved data
// from before there were topics (ids like "scene-opening"), what home says about progress, and the render script
// walking every topic.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as scene from '../src/scenes/engine.js';
import { setScenes, scenes, sceneTopics, sceneByUnit, sceneByN, unitOf, canonUnit, topicOf, topicOfUnit, isSceneUnit } from '../src/scenes/index.js';
import { TOPICS, COMING, DEFAULT_TOPIC, topicInfo, roleOf, speakersOf, speakerInfo } from '../src/scenes/topics.js';
import { createStore, STORAGE_KEY, STORE_VERSION, migrate } from '../src/app/store.js';
import { topicList, topicPath, afterUnit, sceneBrief, knownUnit, knownTopic, topicOfUnitId, comingNext } from '../src/app/lessons.js';
import { nextUp, topicStats, lessonResult, lastTopic, betterRun } from '../src/app/progress.js';
import { streak, goal } from '../src/app/habit.js';
import { APP_NAME, APP_TAGLINE } from '../src/app/name.js';
import { copy } from '../src/app/copy.js';
import { parse } from '../src/app/router.js';
import { lint, topicDirs, sceneFiles, SCENES_ROOT, outDir, CONTENT_ROOT, renderFull, renderBlind } from '../scripts/render-scenes.mjs';
import { loadAllScenes, lineRoot, memory, root } from './scenes.lib.js';

const ALL = await loadAllScenes();
// The lessons as straight lines, fixed: the store and home-screen tests count moves by position.
const LINE = await loadAllScenes(lineRoot);
const NOW = new Date(2026, 10, 29, 10, 0, 0);
const seeded = (n) => { let i = n; return () => (i += 1); };
const clone = (x) => JSON.parse(JSON.stringify(x));
const bestId = (lesson, i) => lesson.moves[i].options.find((o) => o.grade === 'best').id;
const weakId = (lesson, i) => lesson.moves[i].options.find((o) => o.grade !== 'best').id;

// Play one lesson through the store. weak lists the moves (0-based) where a weaker reply is picked and kept.
function playUnit(store, unitId, weak = [], now = NOW) {
  store.startUnit(unitId, { now });
  const lesson = sceneByUnit(unitId);
  lesson.moves.forEach((_, i) => {
    store.showOptions();
    store.select(weak.includes(i) ? weakId(lesson, i) : bestId(lesson, i));
    store.confirm();
    if (weak.includes(i)) store.keep();
    store.next(now);
  });
}

test('the app has one name, and the copy reads it', () => {
  assert.equal(APP_NAME, 'Parley');
  assert.equal(APP_TAGLINE, 'Practise the conversation before you have it.');
  assert.equal(copy.app.name, APP_NAME);
  assert.equal(copy.home.lead, APP_TAGLINE);
  // index.html takes the name from the same constant at build time, and the storage key keeps its old name.
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  assert.match(html, /<title>%APP_NAME%<\/title>/);
  assert.ok(!html.includes('Negotiation Room'));
  assert.match(readFileSync(join(root, 'vite.config.js'), 'utf8'), /replaceAll\('%APP_NAME%', APP_NAME\)/);
  assert.equal(STORAGE_KEY, 'the-negotiation-room');
});

test('the topics, in order, each with a title and a line, and a quiet list of what is coming', () => {
  assert.deepEqual(TOPICS.map((t) => t.id), ['custom', 'salary', 'home', 'family', 'friends', 'bills']);
  assert.deepEqual(TOPICS.map((t) => t.title), ['Your scenarios', 'Pay and work', 'Home and housemates', 'Partners and family', 'Friends', 'Everyday services']);
  assert.equal(topicInfo('custom').blurb, 'Scenarios you made and uploaded. They stay in this browser.');
  assert.equal(topicInfo('salary').blurb, 'Ask for a raise, answer an offer, read the letter.');
  assert.equal(topicInfo('home').blurb, 'Rent rises, and the people you live with.');
  assert.equal(topicInfo('family').blurb, 'Holidays, visits and favours, without the guilt.');
  assert.equal(topicInfo('bills').blurb, 'Bills, faulty goods and tradies.');
  assert.deepEqual(COMING, ['Clients and freelance work', 'Saying no at work', 'Neighbours']);
  assert.deepEqual(comingNext(), COMING);
  assert.equal(DEFAULT_TOPIC, 'salary');
  // A folder this list does not name yet still gets a title.
  assert.deepEqual(topicInfo('side-jobs'), { id: 'side-jobs', title: 'Side jobs', blurb: '' });
});

test('the registry loads every topic folder: grouped by topic, in order of n, known topics first', () => {
  for (const t of ['salary', 'home', 'family', 'friends', 'bills']) assert.ok(ALL[t] && ALL[t].length >= 1, 'no lessons on disk for ' + t);
  // Handed in out of order, with a folder the topic list does not know.
  const extra = { ...ALL.friends[0], id: 'extra', n: 9 };
  setScenes({ zebra: [extra], bills: ALL.bills, salary: ALL.salary.slice().reverse(), home: ALL.home, family: ALL.family, friends: ALL.friends, custom: [{ ...ALL.home[0], id: 'mine-too', n: 1 }] });
  assert.deepEqual(sceneTopics(), ['custom', 'salary', 'home', 'family', 'friends', 'bills', 'zebra']);
  assert.deepEqual(scenes('salary').map((l) => l.n), ALL.salary.map((l) => l.n).sort((a, b) => a - b));
  assert.equal(scenes().length, Object.values(ALL).flat().length + 2);
  assert.deepEqual(scenes('nothing'), []);
  assert.equal(topicOf(ALL.bills[0]), 'bills');
  assert.equal(unitOf(extra), 'scene-zebra-extra');
  assert.equal(sceneByN(1), ALL.salary.find((l) => l.n === 1));
  assert.equal(sceneByN(1, 'home'), ALL.home.find((l) => l.n === 1));
  assert.equal(topicList().map((t) => t.id).join(' '), 'custom salary home family friends bills zebra');
  assert.equal(topicList().find((t) => t.id === 'zebra').title, 'Zebra');
  assert.ok(knownTopic('home')); assert.ok(!knownTopic('nothing'));
  // A plain list is still the first topic, as the older tests hand it in.
  setScenes(ALL.salary);
  assert.deepEqual(sceneTopics(), ['salary']);
  setScenes(ALL);
});

test('unit ids are unique across topics, and each finds its own lesson', () => {
  setScenes(ALL);
  const ids = scenes().map(unitOf);
  assert.equal(new Set(ids).size, ids.length);
  for (const [topic, lessons] of Object.entries(ALL)) for (const l of lessons) {
    assert.equal(unitOf(l), 'scene-' + topic + '-' + l.id);
    assert.equal(sceneByUnit(unitOf(l)), l);
    assert.equal(topicOfUnit(unitOf(l)), topic);
    assert.equal(topicOfUnitId(unitOf(l)), topic);
    assert.ok(knownUnit(unitOf(l)));
  }
  // Two topics may each have a lesson with the same id: the unit ids still differ.
  const twin = { ...ALL.friends[0], id: ALL.salary[0].id };
  setScenes({ salary: ALL.salary, friends: [twin] });
  assert.notEqual(unitOf(twin), unitOf(ALL.salary[0]));
  assert.equal(sceneByUnit('scene-friends-' + twin.id), twin);
  assert.equal(sceneByUnit('scene-salary-' + twin.id), ALL.salary[0]);
  // The id from before there were topics means the first topic's lesson, never another topic's.
  assert.equal(sceneByUnit('scene-' + twin.id), ALL.salary[0]);
  assert.equal(canonUnit('scene-' + twin.id), 'scene-salary-' + twin.id);
  setScenes(ALL);
  for (const l of ALL.salary) { assert.equal(sceneByUnit('scene-' + l.id), l); assert.equal(canonUnit('scene-' + l.id), unitOf(l)); }
  for (const l of ALL.friends) assert.equal(sceneByUnit('scene-' + l.id), null, 'an old-style id must not reach another topic');
  assert.equal(canonUnit('scene-nothing'), 'scene-nothing');
  assert.equal(canonUnit('capstone'), 'capstone');
  assert.ok(isSceneUnit('scene-x')); assert.ok(!isSceneUnit('opening'));
});

test('a topic path, its briefs, and what comes after a lesson', () => {
  setScenes(ALL);
  for (const t of topicList()) {
    assert.ok(t.title && t.lessons.length >= 1);
    assert.deepEqual(t.lessons, topicPath(t.id));
    t.lessons.forEach((l, i) => {
      assert.equal(l.topic, t.id);
      const b = sceneBrief(l.id);
      if (!l.scene) return;
      assert.equal(b.of, t.lessons.length); assert.equal(b.topic.title, t.title); assert.equal(b.unitId, l.id);
      const nx = afterUnit(l.id);
      if (i < t.lessons.length - 1) assert.deepEqual(nx, { kind: 'lesson', id: t.lessons[i + 1].id, topic: t.id });
      else assert.deepEqual(nx, { kind: 'home', id: null, topic: t.id });
    });
  }
  // The old id of a first-topic lesson still finds what comes next.
  if (ALL.salary.length > 1) assert.equal(afterUnit('scene-' + ALL.salary[0].id).id, unitOf(ALL.salary[1]));
});

test('the topic route', () => {
  assert.deepEqual(parse('#/topic/salary'), { name: 'topic', sub: null, param: 'salary' });
  assert.equal(parse('#/topic').name, 'notfound');
  assert.equal(parse('#/topic/salary/more').name, 'notfound');
  assert.equal(parse('#/topic/%E0%A4%A').name, 'notfound');
});

test('who is speaking: the role beside the name, and one avatar colour each', () => {
  setScenes(ALL);
  assert.equal(roleOf(ALL.salary[0], 'Maya'), 'your manager', 'Maya has her role without the lesson saying so');
  assert.equal(roleOf({ roles: { Dan: 'a buyer' } }, 'Dan'), 'a buyer');
  assert.equal(roleOf({ roles: { Maya: 'your landlord' } }, 'Maya'), 'your landlord', 'a lesson may give its own role');
  assert.equal(roleOf({}, 'Nobody'), '');
  for (const [topic, lessons] of Object.entries(ALL)) for (const l of lessons) {
    const who = speakersOf(l);
    assert.ok(who.length >= 1);
    assert.equal(new Set(who.map((s) => s.tone)).size, who.length, topic + ' ' + l.id + ': two speakers share a colour');
    for (const s of who) {
      assert.equal(s.initial, s.name[0]);
      assert.deepEqual(speakerInfo(l, s.name), s);
    }
  }
  // The same person keeps the same colour from lesson to lesson.
  assert.equal(new Set(ALL.salary.map((l) => speakerInfo(l, 'Maya').tone)).size, 1);
  // Five speakers in one lesson: the first four get four colours.
  const crowd = speakersOf({ moves: ['Maya', 'Dan', 'Sam', 'Jo', 'Priya'].map((speaker) => ({ speaker })) });
  assert.equal(new Set(crowd.slice(0, 4).map((s) => s.tone)).size, 4);
});

// ---------- the saved data from before there were topics ----------
// What the build before topics wrote: the same shape, with "scene-<id>" for every first-topic lesson and no best run.
function asBefore(saved) {
  const old = JSON.parse(JSON.stringify(saved).replaceAll('scene-salary-', 'scene-'));
  for (const l of Object.values(old.lessons)) delete l.best;
  return old;
}

test('a save from before there were topics: every "scene-<id>" is moved to its new id, and nothing is lost', () => {
  setScenes(LINE);
  const [a, b, c] = LINE.salary;
  const storage = memory();
  const made = createStore(storage, { seed: seeded(10) });
  playUnit(made, unitOf(a), [], new Date(2026, 10, 28, 9, 0, 0));
  playUnit(made, unitOf(b), [1], NOW);
  made.startUnit(unitOf(c), { now: NOW });
  made.showOptions(); made.select(bestId(c, 0)); made.confirm(); made.next(NOW);
  made.update((d) => { d.bestStreak = 5; d.pocket = ['A line.']; d.worksheet = { fields: { 'p2.B.say1': 'Mine.' }, at: null }; });
  const before = asBefore(JSON.parse(storage.getItem(STORAGE_KEY)));
  assert.deepEqual(Object.keys(before.lessons), ['scene-' + a.id, 'scene-' + b.id]);
  assert.equal(before.run.state.unit, 'scene-' + c.id);

  const out = migrate(clone(before));
  assert.equal(out.v, STORE_VERSION);
  assert.deepEqual(Object.keys(out.lessons).sort(), [unitOf(a), unitOf(b)].sort());
  assert.deepEqual(out.lessons[unitOf(a)].last, before.lessons['scene-' + a.id].last);
  assert.equal(out.lessons[unitOf(b)].plays, 1);
  assert.deepEqual(out.sessions.map((s) => s.unit), [unitOf(a), unitOf(b)]);
  assert.deepEqual(out.sessions.map((s) => s.moves), before.sessions.map((s) => s.moves), 'the moves behind the skill bars are untouched');
  assert.deepEqual(out.sessions.map((s) => s.day), before.sessions.map((s) => s.day));
  assert.deepEqual(out.runs.map((r) => r.unit), [unitOf(a), unitOf(b)]);
  assert.deepEqual(out.runs.map((r) => r.state.unit), [unitOf(a), unitOf(b)]);
  assert.deepEqual(out.runs.map((r) => r.id), before.runs.map((r) => r.id), 'a debrief link from before still opens');
  assert.equal(out.run.state.unit, unitOf(c));
  assert.equal(out.run.state.at, 1); assert.equal(out.run.state.step, 'say');
  assert.deepEqual(out.run.state.picks, before.run.state.picks);
  assert.equal(out.bestStreak, 5); assert.deepEqual(out.pocket, ['A line.']); assert.deepEqual(out.worksheet.fields, { 'p2.B.say1': 'Mine.' });
  assert.equal(streak(out.sessions, '2026-11-29'), 2);
  assert.equal(goal(out.sessions, '2026-11-29', 1).done, 1);
  // The debrief of an old run can still be drawn.
  assert.equal(scene.debrief(sceneByUnit(out.runs[1].unit), out.runs[1].state).won, b.moves.length - 1);

  // Through a real store: it loads, the open run carries on to its end under the new id, and a reload agrees.
  const s2 = memory({ [STORAGE_KEY]: JSON.stringify(before) });
  const store = createStore(s2, { seed: seeded(50) });
  assert.equal(lessonResult(store.state(), unitOf(a)).best.best, a.moves.length);
  assert.deepEqual(lessonResult(store.state(), unitOf(b)).best, { best: b.moves.length - 1, total: b.moves.length }, 'with no best run saved, the last run stands in');
  for (let i = 1; i < c.moves.length; i++) { store.showOptions(); store.select(bestId(c, i)); store.confirm(); store.next(NOW); }
  const s = store.state();
  assert.equal(s.run, null);
  assert.equal(s.lessons[unitOf(c)].plays, 1);
  assert.ok(!Object.keys(s.lessons).some((k) => k === 'scene-' + c.id));
  assert.equal(s.sessions.length, 3);
  assert.deepEqual(createStore(s2).state(), s);
  assert.ok(!s2.getItem(STORAGE_KEY).includes('"scene-' + a.id + '"'), 'the old ids are gone from storage after the first save');
  // Loading the new shape again changes nothing.
  assert.deepEqual(migrate(clone(s)), s);
});

test('old and new ids for the same lesson in one save: the entry under the new id wins', () => {
  setScenes(ALL);
  const a = ALL.salary[0];
  const old = { plays: 1, last: { best: 1, fine: 0, costly: 3, total: 4 }, lastProfile: null, at: null };
  const cur = { plays: 2, last: { best: 4, fine: 0, costly: 0, total: 4 }, lastProfile: null, at: null, best: { best: 4, total: 4 } };
  const out = migrate({ v: STORE_VERSION, lessons: { [unitOf(a)]: cur, ['scene-' + a.id]: old } });
  assert.deepEqual(Object.keys(out.lessons), [unitOf(a)]);
  assert.deepEqual(out.lessons[unitOf(a)], cur);
  // A lesson entry whose file is gone is kept as it is, under its own key.
  assert.deepEqual(Object.keys(migrate({ v: STORE_VERSION, lessons: { 'scene-gone': old } }).lessons), ['scene-gone']);
});

// ---------- what home says ----------
test('the best run of a lesson is kept: a worse replay does not lower it, a better one raises it', () => {
  setScenes(LINE);
  const a = LINE.salary[0];
  const store = createStore(memory(), { seed: seeded(3) });
  playUnit(store, unitOf(a), [0, 1]);
  assert.deepEqual(store.state().lessons[unitOf(a)].best, { best: a.moves.length - 2, total: a.moves.length });
  playUnit(store, unitOf(a), []);
  assert.deepEqual(store.state().lessons[unitOf(a)].best, { best: a.moves.length, total: a.moves.length });
  playUnit(store, unitOf(a), [0, 1, 2]);
  assert.deepEqual(store.state().lessons[unitOf(a)].best, { best: a.moves.length, total: a.moves.length });
  assert.equal(store.state().lessons[unitOf(a)].last.best, a.moves.length - 3);
  assert.equal(store.state().lessons[unitOf(a)].plays, 3);
  assert.deepEqual(betterRun(null, { best: 1, total: 4 }), { best: 1, total: 4 });
  assert.deepEqual(betterRun({ best: 3, total: 4 }, { best: 3, total: 4 }), { best: 3, total: 4 });
  assert.equal(betterRun(null, null), null);
});

test('what to do next: lesson 1 of the first topic, then the topic played last, then any topic, then a replay', () => {
  setScenes(LINE);
  const topics = topicList();
  const store = createStore(memory(), { seed: seeded(70) });
  let up = nextUp(store.state(), topics);
  assert.equal(up.kind, 'next'); assert.equal(up.first, true);
  assert.equal(up.topic.id, 'salary'); assert.equal(up.lesson.n, 1);
  assert.equal(lastTopic(store.state(), topics), null);

  // A lesson in another topic: that topic is now the one played last.
  const home = topics.find((t) => t.id === 'home');
  store.startUnit(home.lessons[0].id, { now: NOW });
  up = nextUp(store.state(), topics);
  assert.equal(up.kind, 'resume'); assert.equal(up.lesson.id, home.lessons[0].id); assert.equal(up.topic.id, 'home');
  store.abandonRun();
  playUnit(store, home.lessons[0].id, [0]);
  assert.equal(lastTopic(store.state(), topics), 'home');
  up = nextUp(store.state(), topics);
  assert.equal(up.kind, 'next'); assert.equal(up.first, false);
  if (home.lessons.length > 1) { assert.equal(up.topic.id, 'home'); assert.equal(up.lesson.n, home.lessons[1].n); }
  else { assert.equal(up.topic.id, 'salary'); assert.equal(up.lesson.n, 1); }   // its topic is finished: the first topic with a lesson left

  const st = topicStats(store.state(), home);
  assert.equal(st.done, 1); assert.equal(st.of, home.lessons.length);
  assert.equal(st.best, home.lessons[0].moves - 1);
  assert.equal(st.moves, home.lessons.reduce((n, l) => n + l.moves, 0));
  assert.deepEqual(topicStats(store.state(), topics[0]).done, 0);
  assert.equal(topicStats(store.state(), topics[0]).next, topics[0].lessons[0]);

  // Everything done: the lesson with the lowest best run is offered again.
  for (const t of topics) for (const l of t.lessons) if (!lessonResult(store.state(), l.id).played) playUnit(store, l.id, []);
  up = nextUp(store.state(), topics);
  assert.equal(up.kind, 'replay'); assert.equal(up.lesson.id, home.lessons[0].id);
  for (const t of topics) { const x = topicStats(store.state(), t); assert.equal(x.done, x.of); assert.equal(x.next, null); }
  playUnit(store, home.lessons[0].id, []);
  up = nextUp(store.state(), topics);
  assert.equal(up.kind, 'replay'); assert.equal(up.lesson.id, topics[0].lessons[0].id, 'all perfect: the first lesson');
});

test('every lesson of every topic plays through the store to a debrief, under its own id', () => {
  setScenes(ALL);
  const store = createStore(memory(), { seed: seeded(200) });
  for (const [topic, lessons] of Object.entries(ALL)) for (const l of lessons) {
    // Best at every move but the last one reached, which is kept weak. A tree's path decides how many moves that is.
    store.startUnit(unitOf(l), { now: NOW });
    let k = 0;
    for (let guard = 0; guard < 30 && store.state().run; guard++) {
      store.showOptions();
      const r = store.state().run.state;
      const move = l.moves[r.at];
      const last = scene.isLast(l, { ...r, step: 'pick', picks: r.picks.slice(0, r.path.length - 1) }) && move.options.every((o) => !o.to && !o.ends);
      const id = last ? weakId(l, r.at) : bestId(l, r.at);
      store.select(id); store.confirm();
      if (store.state().run.state.step === 'hold') store.keep();
      store.next(NOW); k += 1;
    }
    const s = store.state();
    assert.equal(s.run, null, l.id + ' did not finish');
    const run = s.runs[s.runs.length - 1];
    assert.equal(run.unit, 'scene-' + topic + '-' + l.id);
    const d = scene.debrief(l, run.state);
    assert.equal(d.total, k);
    assert.ok(d.won >= k - 1, l.id);
    assert.equal(s.sessions[s.sessions.length - 1].unit, run.unit);
    assert.equal(s.lessons[run.unit].best.total, k);
    if (scene.isTree(l)) assert.ok(s.lessons[run.unit].endings.length === 1, l.id + ' records its ending');
    assert.deepEqual(s.lessons[run.unit].cleared, ['learn']);
  }
});

// ---------- the render script ----------
test('the render script walks every topic folder, and writes two pages a lesson under content/<topic>/scenes', () => {
  const topics = topicDirs();
  for (const t of ['salary', 'home', 'family', 'friends', 'bills']) assert.ok(topics.includes(t), t + ' is not rendered');
  assert.deepEqual(topics, Object.keys(ALL).sort());
  for (const t of topics) assert.equal(sceneFiles(join(SCENES_ROOT, t)).length, ALL[t].length);
  assert.equal(outDir('selling'), join(CONTENT_ROOT, 'selling', 'scenes'));
  assert.equal(outDir('home', 'x'), join('x', 'home', 'scenes'));
  // The speaker of each move is named on both pages.
  for (const [topic, lessons] of Object.entries(ALL)) for (const l of lessons) {
    const full = renderFull(l), blind = renderBlind(l);
    l.moves.forEach((m, i) => {
      const who = m.speaker || 'Maya';
      assert.ok(full.includes('**' + who + ' answers**'), topic + ' ' + l.id);
      assert.ok(blind.includes('MOVE ' + (i + 1) + '. '), topic + ' ' + l.id);
      for (const o of m.options) assert.ok(!blind.includes(o.note));
    });
  }
});

test('the lint: one approach name on two moves in a row is fine, on one screen it is not', () => {
  const l = clone(ALL.salary[0]);
  assert.deepEqual(lint(l), []);
  // The same name on consecutive moves, even for the same kind of reply.
  l.moves[1].options[0].approach = l.moves[0].options[0].approach;
  l.moves[2].options[1].approach = l.moves[1].options[1].approach;
  assert.deepEqual(lint(l), []);
  l.moves[1].options[1].approach = l.moves[1].options[0].approach;
  assert.match(lint(l).join('\n'), /move 2: the approach ".*" is used twice/);
  // A roles map must be names to words.
  const r = clone(ALL.salary[0]);
  r.roles = { Maya: 'your manager' };
  assert.deepEqual(lint(r), []);
  r.roles = { Maya: 3 };
  assert.match(lint(r).join('\n'), /roles must be a map/);
});
