// The app's salary engine against the content model in content/salary/check: the full game (the capstone), every lesson,
// and the new note fields. If that folder is absent (the app was copied without the content), the parity parts are
// skipped and the golden part still runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as api from '../src/salary2/index.js';
import { PRINCIPLES, SRC, GRADE } from '../src/salary2/model/principles.js';
import { allWorlds, rng, goldenDigest, playUnit, LESSON_IDS } from './salary2.lib.js';
import { stageOf } from '../src/salary2/stage.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const check = path.resolve(here, '..', '..', 'content', 'salary', 'check');
const model = path.resolve(here, '..', 'src', 'salary2', 'model');
const hasContent = fs.existsSync(path.join(check, 'engine.mjs'));
if (!hasContent) console.log('NOTICE: content/salary/check not found beside the app. Parity with the content model was skipped; the golden check still runs.');
const skip = hasContent ? false : 'content model not present';
const norm = (t) => t.replace(/\r\n/g, '\n');
const SEEDS_PER_WORLD = 30;
const load = (name) => import(pathToFileURL(path.join(check, name)).href);
async function content() {
  const O = await load('engine.mjs');
  await load('m1.mjs'); await load('m2.mjs'); await load('m3.mjs');
  const { optText } = await load('enum.mjs');
  const { LESSONS, CAPSTONE } = await load('lessons.mjs');
  const { APPROACHES } = await load('approaches.mjs');
  return { O, optText, LESSONS, CAPSTONE, APPROACHES };
}

test('model files are verbatim ports (only import specifiers differ)', { skip }, () => {
  for (const name of ['engine', 'm1', 'm2', 'm3', 'alts', 'approaches', 'lessons']) {
    const original = norm(fs.readFileSync(path.join(check, name + '.mjs'), 'utf8'));
    const port = norm(fs.readFileSync(path.join(model, name + '.js'), 'utf8')).replaceAll(".js'", ".mjs'");
    assert.equal(port, original, name + '.js differs from ' + name + '.mjs: run "npm run sync-salary"');
  }
});

test('PRINCIPLES, SRC and GRADE match build.mjs', { skip }, () => {
  const src = norm(fs.readFileSync(path.join(check, 'build.mjs'), 'utf8'));
  const literal = (name) => {
    const start = src.indexOf('const ' + name + ' = {');
    assert.ok(start >= 0, name + ' not found in build.mjs');
    const end = src.indexOf('\n};', start);
    return new Function('return ' + src.slice(start + ('const ' + name + ' = ').length, end + 2))();
  };
  assert.deepEqual(PRINCIPLES, literal('PRINCIPLES'));
  assert.deepEqual(SRC, literal('SRC'));
  assert.deepEqual(GRADE, literal('GRADE'));
});

// One move compared in full: what is on screen, the grades, the coach texts for every option, the replies and the state after.
function compareMove(C, run, s, id, where) {
  const { O, optText } = C;
  const v = api.view(run);
  const grades = O.gradesOn(s);
  const g = grades.find((x) => x.o.id === id);
  const expected = O.step(s, g.o);
  const res = api.choose(run, id);
  const c = res.events.find((e) => e.type === 'coach');
  assert.equal(res.events[0].text, optText(g.o, s), 'your line differs: ' + where());
  assert.equal(c.grade, g.grade, 'grade differs for ' + id + ': ' + where());
  assert.equal(c.notHonest, g.notHonest);
  assert.equal(c.notHonest, O.verdictOf(g.o, s) === 'breach');
  assert.equal(c.approach.name, O.approachOf(g.o, s), 'approach differs: ' + where());
  assert.equal(c.approach.kind, C.APPROACHES.find((a) => a.name === c.approach.name).kind);
  assert.equal(c.note, O.pickText(g.o, s, g.grade), 'pick note differs for ' + id + ': ' + where());
  assert.equal(c.reveal, O.revealText(g.o, s, expected.state), 'reveal differs for ' + id + ': ' + where());
  assert.equal(c.others.length, v.options.length - 1);
  for (const o of c.others) {
    const og = grades.find((x) => x.o.id === o.id);
    assert.equal(o.grade, og.grade, 'grade of ' + o.id + ' differs: ' + where());
    assert.equal(o.notHonest, og.notHonest);
    assert.equal(o.approach.name, O.approachOf(og.o, s));
    assert.equal(o.line, O.otherText(og.o, s, og.grade), 'other line differs for ' + o.id + ': ' + where());
    assert.equal(o.text, optText(og.o, s));
  }
  const said = res.events.filter((e) => e.type === 'counterpartSpoke');
  assert.deepEqual(said.map((e) => e.lineId), expected.replies, 'reply lines differ after ' + id + ': ' + where());
  for (const e of said) { assert.equal(e.text, O.LINES[e.lineId].text); assert.equal(e.speaker, O.LINES[e.lineId].who); }
  assert.deepEqual(res.state.s, expected.state, 'state differs after ' + id + ': ' + where());
  return { res, expected, grade: g.grade };
}
function compareScreen(C, run, s, where, opening) {
  const { O, optText } = C;
  const v = api.view(run);
  const orig = O.options(s);
  const shownIds = v.options.map((o) => o.id);
  assert.ok(shownIds.length >= 2 && shownIds.length <= 4, `shows ${shownIds.length} options: ` + where());
  // The model may offer up to six options for a state. The screen shows four of them: every Best one, and the honest twin of a lie.
  assert.ok(orig.length <= 6, 'more than six options on offer: ' + where());
  assert.equal(shownIds.length, Math.min(4, orig.length), 'the screen does not show four of the options on offer: ' + where());
  assert.equal(new Set(shownIds).size, shownIds.length);
  for (const id of shownIds) assert.ok(orig.some((o) => o.id === id), 'an option on screen is not on offer in the model: ' + id + ' ' + where());
  for (const g of O.gradesOn(s)) {
    if (g.grade === 'best') assert.ok(shownIds.includes(g.o.id), 'a Best option was left off the screen: ' + g.o.id + ' ' + where());
    if (g.verdict === 'breach' && shownIds.includes(g.o.id)) assert.ok(shownIds.includes(g.o.twin), 'a lie is on screen without its honest twin: ' + g.o.id + ' ' + where());
  }
  for (const o of v.options) assert.equal(o.text, optText(orig.find((x) => x.id === o.id), s), 'option text differs for ' + o.id + ': ' + where());
  if (opening) assert.deepEqual(v.speakerLines.map((l) => l.lineId), opening, 'opening lines differ: ' + where());
  else assert.deepEqual(v.speakerLines.map((l) => l.lineId), O.TURNS[s.turn].intro(s), 'opening lines differ: ' + where());
  for (const l of v.speakerLines) { assert.equal(l.text, O.LINES[l.lineId].text); assert.equal(l.speaker, O.LINES[l.lineId].who); }
  assert.equal(v.setup, O.setupText(s), 'setup differs: ' + where());
  return v;
}

test('capstone parity: every world, 30 seeds each, the full game in sittings', { skip, timeout: 600000 }, async (t) => {
  const C = await content();
  const { O } = C;
  let runs = 0, steps = 0, sittings = 0, maxSitting = 0;
  const ends = new Set();
  allWorlds().forEach((w, wi) => {
    for (let k = 0; k < SEEDS_PER_WORLD; k++) {
      const seed = (wi * 1000 + k * 37 + 11) >>> 0;
      const mode = w.offer ? 'offer' : 'nooffer';
      let run = api.createRun({ seed, unit: 'capstone', offer: w.offer, world: { profile: w.profile, variant: w.variant, slip: w.slip } });
      const where = () => `world ${w.profile}/${w.variant}/${w.slip}/${mode} seed ${seed} path ${run.path.join(' ')}`;
      let s = O.newState(w.profile, w.variant, w.slip, mode);
      assert.deepEqual(run.s, s, 'start state');
      const pickRand = rng(seed ^ 0x5bd1e995);
      const bias = k % 3 === 0 ? 0.75 : 0;   // a third of the seeds lean towards Best moves so the long, good paths are compared too
      let n = 0, inSitting = 0;
      while (s.turn !== 'END') {
        assert.ok(n++ < 80, 'run does not end: ' + where());
        const v = compareScreen(C, run, s, where);
        const ids = v.options.map((o) => o.id);
        let id = ids[Math.floor(pickRand() * ids.length)];
        if (bias && pickRand() < bias) { const g = O.gradesOn(s).filter((x) => x.grade === 'best'); if (g.length) id = g[Math.floor(pickRand() * g.length)].o.id; }
        const chapter = O.chapterOf(s.turn);
        const { res, expected } = compareMove(C, run, s, id, where);
        inSitting++;
        // a sitting ends exactly when the model's chapter changes
        const left = expected.state.turn !== 'END' && O.chapterOf(expected.state.turn) !== chapter;
        assert.equal(res.state.paused, left ? chapter : null, 'pause at the wrong moment: ' + where());
        run = res.state; s = expected.state; steps++;
        if (run.paused) {
          sittings++; maxSitting = Math.max(maxSitting, inSitting); inSitting = 0;
          const sit = C.CAPSTONE.sittings.find((x) => x.id === chapter);
          const firsts = run.path.slice(run.from);
          assert.equal(api.debrief(run).result, sit.results.find((x) => x.test(s, firsts)).text, 'sitting result line differs: ' + where());
          assert.ok(inSitting <= sit.max);
          run = api.resume(run);
        }
      }
      maxSitting = Math.max(maxSitting, inSitting);
      assert.equal(run.ended, true);
      for (const f of ['end', 'v1', 'v2', 'base2', 'breach']) assert.equal(run.s[f], s[f], f + ' differs at the end: ' + where());
      ends.add(s.end);
      runs++;
    }
  });
  assert.ok(runs >= 2160, 'fewer than 2,160 runs compared');
  assert.ok(maxSitting <= 12);
  console.log(`salary2 capstone parity: ${runs} full runs in ${sittings + runs} sittings, ${steps} moves, 0 mismatches, longest sitting ${maxSitting} moves, endings ${[...ends].sort().join(' ')}`);
});

test('lesson parity: every lesson in every world it lists, entry, screens, grades, notes, end and result line', { skip, timeout: 600000 }, async () => {
  const C = await content();
  const { O } = C;
  let runs = 0, steps = 0, shorts = 0;
  const results = {};
  for (const L of C.LESSONS) {
    results[L.id] = new Set();
    const over = (s) => s.turn === 'END' || !L.turns.includes(s.turn);
    const worlds = [];
    for (const p of L.profiles) for (const v of L.variants) for (const sl of L.slips) worlds.push([p, v, sl]);
    worlds.forEach(([profile, variant, slip], wi) => {
      for (let k = 0; k < 60; k++) {
        const seed = (wi * 500 + k * 41 + L.n * 7) >>> 0;
        let run = api.createRun({ seed, unit: L.id, world: { profile, variant, slip } });
        const where = () => `lesson ${L.id} ${profile}/${variant}/${slip} seed ${seed} path ${run.path.join(' ')}`;
        // the fixed history, played through the content model
        let s = O.newState(profile, variant, slip, L.mode), lastReplies = [], lastStage = '';
        const entry = L.entry(profile, variant);
        assert.deepEqual(run.entry, entry);
        for (const id of entry) { lastStage = stageOf(s).id; const r = O.step(s, O.options(s).find((o) => o.id === id)); s = r.state; lastReplies = r.replies; }
        s = O.fresh(s);   // the player did not see the entry history: no setup fact has been shown yet
        assert.equal(s.turn, L.start);
        assert.deepEqual(run.s, s, 'entry state differs: ' + where());
        const pickRand = rng(seed ^ 0x9e3779b9);
        const bias = [0, 0.5, 1][k % 3];
        const firsts = [];
        let first = true;
        while (!over(s)) {
          assert.ok(firsts.length < 8, 'lesson does not end: ' + where());
          // the first screen of a lesson with no opening line of its own shows her reply to the last hidden move
          const intro = O.TURNS[s.turn].intro(s);
          const v = compareScreen(C, run, s, where, first && entry.length ? (!intro.length ? lastReplies : lastStage === stageOf(s).id ? lastReplies.concat(intro) : null) : null);
          first = false;
          const ids = v.options.map((o) => o.id);
          let id = ids[Math.floor(pickRand() * ids.length)];
          if (bias && pickRand() < bias) { const g = O.gradesOn(s).filter((x) => x.grade === 'best'); if (g.length) id = g[Math.floor(pickRand() * g.length)].o.id; }
          const { res, expected } = compareMove(C, run, s, id, where);
          firsts.push(id);
          run = res.state; s = expected.state; steps++;
          assert.equal(run.ended, over(s), 'the lesson ends at the wrong moment: ' + where());
          assert.equal(run.paused, null);
        }
        assert.ok(firsts.length <= L.moves[1], `${firsts.length} moves in a lesson declared at most ${L.moves[1]}: ` + where());
        if (firsts.length < 4) shorts++;
        const d = api.debrief(run);
        const want = L.results.find((x) => x.test(s, firsts, firsts));
        assert.equal(d.result, want.text, 'result line differs: ' + where());
        assert.equal(d.truth, L.truth(s, firsts) || null, 'truth differs: ' + where());
        results[L.id].add(d.result);
        runs++;
      }
    });
    assert.ok(results[L.id].size >= 3, `lesson ${L.id}: only ${results[L.id].size} result lines were reached`);
  }
  console.log(`salary2 lesson parity: ${runs} lesson runs, ${steps} moves, 0 mismatches. Runs shorter than 4 moves (a move that closes the meeting or skips ahead): ${shorts}. Result lines reached: ${Object.entries(results).map(([k, v]) => k + ' ' + v.size).join(', ')}`);
});

test('a retry in a lesson: the conversation carries on from the second pick, and the result line says where it ended', { skip }, async () => {
  const C = await content();
  const { O } = C;
  let seen = 0;
  for (const L of C.LESSONS) for (let k = 0; k < 40; k++) {
    let run = api.createRun({ seed: k * 97 + L.n, unit: L.id });
    let s = O.newState(run.world.profile, run.world.variant, run.world.slip, L.mode);
    for (const id of run.entry) s = O.step(s, O.options(s).find((o) => o.id === id)).state;
    s = O.fresh(s);
    const over = (x) => x.turn === 'END' || !L.turns.includes(x.turn);
    const r = rng(k + 5);
    const firsts = [], said = [];
    let plain = run;   // the same conversation with no move taken back
    while (!over(s)) {
      const onScreen = new Set(api.view(run).options.map((o) => o.id));
      const g = O.gradesOn(s).filter((x) => onScreen.has(x.o.id));
      const costly = g.filter((x) => x.grade === 'costly');
      const rest = g.filter((x) => x.grade !== 'costly');
      if (costly.length && r() < 0.5) {
        const bad = costly[Math.floor(r() * costly.length)], good = rest[Math.floor(r() * rest.length)];
        run = api.retry(api.choose(run, bad.o.id).state);
        assert.deepEqual(run.s, s);
        run = api.choose(run, good.o.id).state; plain = api.choose(plain, good.o.id).state;
        firsts.push(bad.o.id); said.push(good.o.id); s = O.step(s, good.o).state; seen++;
      } else {
        const any = g[Math.floor(r() * g.length)];
        run = api.choose(run, any.o.id).state; plain = api.choose(plain, any.o.id).state;
        firsts.push(any.o.id); said.push(any.o.id); s = O.step(s, any.o).state;
      }
      assert.deepEqual(run.s, s);
    }
    assert.equal(run.ended, true);
    assert.deepEqual(api.unitMoves(run).map((m) => m.o), firsts);
    const d = api.debrief(run);
    assert.equal(d.result, L.results.find((x) => x.test(s, firsts, said)).text);
    // The headline states the end state: taking a move back on the way cannot change it.
    assert.equal(d.result, api.debrief(plain).result, L.id + ': the result line changed because a move was taken back (' + firsts.join(' ') + ' / ' + said.join(' ') + ')');
    assert.equal(d.retried, firsts.filter((id, i) => id !== said[i]).length);
    for (const x of L.results) assert.ok(!/\bfirsts?\b/.test(String(x.test)), L.id + ': a result test reads the first picks');
  }
  assert.ok(seen > 100);
});

test('section 7: the debrief is at most 100 words, over 3,000 sampled runs of each unit', () => {
  const worst = {};
  for (const unit of [...LESSON_IDS, 'capstone']) {
    let max = 0;
    for (let i = 0; i < 3000; i++) {
      const count = (r) => { const n = api.debriefWords(api.debrief(r)); if (n > max) max = n; assert.ok(n <= 100, `${unit} run ${i}: the debrief is ${n} words`); };
      const run = playUnit(api, { seed: i * 2654435 + 11, unit, offer: i % 3 !== 0 }, { pickSeed: i * 3 + 1, bestBias: (i % 5) / 5, retryBias: i % 2 ? 0.3 : 0, sitting: count });
      count(run);
    }
    worst[unit] = max;
  }
  console.log('salary2 debrief words, longest over 3,000 runs of each unit: ' + JSON.stringify(worst));
});

test('golden: 300 fixed runs give the recorded moves, notes and result lines', () => {
  const file = path.join(here, 'golden', 'salary2-paths.json');
  assert.ok(fs.existsSync(file), 'test/golden/salary2-paths.json is missing: run "node scripts/make-salary-golden.mjs"');
  const want = JSON.parse(fs.readFileSync(file, 'utf8'));
  const got = goldenDigest(api);
  assert.equal(got.runs, want.runs);
  assert.equal(got.sha256, want.sha256, 'behaviour changed. If the content changed on purpose, run "npm run sync-salary -- --golden"');
});
