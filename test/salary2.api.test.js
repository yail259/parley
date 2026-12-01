// The salary engine's public API (REBUILD-SPEC section 4): shape, purity, saved state, retry, and every [check] limit of
// CONTENT-STANDARD.md as a player would meet it through the API.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as api from '../src/salary2/index.js';
import { capOptions } from '../src/salary2/cap.js';
import { mulberry32 } from '../src/salary2/rng.js';
import { M1, M2 } from '../src/salary2/stage.js';
import { playUnit, rng, LESSON_IDS, wc } from './salary2.lib.js';
import { copy } from '../src/app/copy.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const { E, TURNS, LESSON, LESSONS, CAPSTONE } = api._internal;
const roundTrip = (x) => JSON.parse(JSON.stringify(x));
function deepFreeze(x) { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.freeze(x); Object.values(x).forEach(deepFreeze); } return x; }
const UNITS = [...LESSON_IDS, 'capstone'];
const NAMES = new Map(api.APPROACHES.map((a) => [a.name, a.kind]));
const sentences = (t) => t.split(/\n+/).flatMap((p) => p.split(/(?<=[.?!])["']?\s+/)).map((x) => x.trim()).filter(Boolean);

// ---------- what may never reach the player ----------
const JARGON = [
  [/[–—]/, 'an em or en dash'],
  [/\b(COL|DEF|ANA|FAST|SLOW|FREEZE)\b/, 'a profile or variant code'],
  [/\bHARD\b/, 'a profile code'],
  [/\b(?:T\d+[a-z]*N?|[LRFQO]\d*)\.[a-z][a-z0-9]*\b/, 'an option id'],
  [/\b(?:M\d?|R)\.[A-Z][A-Z0-9.]+\b/, 'a line id'],
  [/\bP\d{1,2}\b/, 'a principle id'],
  [/\bE\d{1,2}\b/, 'an ending or evidence code'],
  [/\brungs?\b/i, 'rung'],
  [/\bundefined\b|\bnull\b|\bNaN\b|\[object/, 'a broken value'],
  [/\{(ASK|F|ST)\}/, 'an unfilled placeholder'],
];
// C12: words a coach note, a setup line, a brief or a result line may not contain.
const BANNED = ['next line', 'better line', 'study', 'studies', 'experiment', 'research', 'meta-analysis', 'evidence', 'replicated', 'tested', 'untested', 'practitioner', 'taught widely',
  'Getting to Yes', 'Getting Past No', 'Fisher', 'Ury', 'Malhotra', 'Raiffa', 'Sebenius', 'Harvard', 'Program on Negotiation', 'in this exercise', 'assumption',
  'however', 'that said', 'it depends', 'arguably', 'to be fair', 'in theory', 'rung', 'pocket', 'capped', 'trust score', 'patience', 'strong', 'defensible', 'mistake', 'breach'];
const BANNED_RE = BANNED.map((w) => [w, new RegExp('\\b' + w.replace(/[-]/g, '[- ]') + '\\b', 'i')]);
function clean(text, where) {
  assert.equal(typeof text, 'string', where + ': not a string');
  for (const [re, what] of JARGON) assert.ok(!re.test(text), `${where}: ${what} in "${text}"`);
}
function coachText(text, where) {
  clean(text, where);
  for (const [w, re] of BANNED_RE) assert.ok(!re.test(text), `${where}: "${w}" in "${text}"`);
}
function cleanDeep(x, where) {
  if (typeof x === 'string') { clean(x, where); return; }
  if (Array.isArray(x)) { x.forEach((y, i) => cleanDeep(y, where + '[' + i + ']')); return; }
  if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) { if (/(^id$|Id$|^o$|^p$|^sitting$)/.test(k)) continue; cleanDeep(v, where + '.' + k); }
}

test('units: seven lessons with moves and minutes, then the capstone in three sittings', () => {
  const u = api.units();
  assert.equal(u.length, 8);
  assert.deepEqual(u.slice(0, 7).map((x) => x.id), LESSON_IDS);
  u.slice(0, 7).forEach((x, i) => {
    assert.equal(x.kind, 'lesson'); assert.equal(x.n, i + 1);
    assert.ok(x.moves[0] >= 4 && x.moves[1] <= 6 && x.moves[0] <= x.moves[1], x.id + ' moves');
    assert.equal(x.minutes, Math.ceil(x.moves[1] * 0.6));
    assert.ok(wc(x.skill) <= 10, x.id + ' skill line is over 10 words');
    assert.ok(api.SKILLS.some((k) => k.id === x.skillId));
    clean(x.title, 'title'); clean(x.skill, 'skill');
  });
  assert.equal(u[7].kind, 'capstone');
  assert.deepEqual(u[7].sittings.map((s) => s.id), ['m1', 'm2', 'close']);
  for (const s of u[7].sittings) assert.ok(s.max <= 12, 'a sitting is declared longer than 12 moves');
  for (const t of Object.keys(TURNS)) assert.ok(M1.includes(t) || M2.includes(t) || /^T(17|18|18x|19|2\d)$/.test(t), t + ' belongs to no chapter');
  for (const p of Object.keys(api.PRINCIPLES)) assert.ok(api.SKILL_OF[p], p + ' belongs to no skill');
  assert.equal(Object.keys(api.BEST).length, 72);
});

test('C3 briefs: one screen of at most 120 words, sentences of at most 20, More at most 200, for every unit', () => {
  for (const id of LESSON_IDS) {
    const b = api.brief(id);
    // Counted as the screen prints it: the meta line and the skill line sit above the text.
    const n = wc(b.text), printed = n + wc(copy.brief.lessonMeta(b.n, b.of, b.moves, b.minutes)) + wc(b.skill);
    assert.ok(n >= 60 && printed <= 120, `${id}: the brief screen is ${printed} words (text ${n})`);
    for (const sn of sentences(b.text)) assert.ok(wc(sn) <= 20, `${id}: a brief sentence is ${wc(sn)} words: "${sn}"`);
    assert.ok(b.more.reduce((a, m) => a + wc(m.text), 0) <= 200, id + ': More is over 200 words');
    assert.equal(b.of, 7); assert.equal(b.n, LESSON[id].n); assert.deepEqual(b.standing, []);
    coachText(b.text, id + ' brief'); for (const m of b.more) { clean(m.label, id + ' more'); coachText(m.text, id + ' more'); }
  }
  for (const offer of [true, false]) {
    const b = api.brief('capstone', { offer });
    for (const sit of api.units().find((u) => u.kind === 'capstone').sittings) { const printed = wc(b.text) + wc(copy.brief.sittingMeta(sit.label, sit.max, sit.minutes)); assert.ok(printed <= 120, 'capstone brief screen is ' + printed + ' words'); }
    for (const sn of sentences(b.text)) assert.ok(wc(sn) <= 20, 'capstone: a brief sentence is over 20 words: ' + sn);
    assert.ok(b.more.reduce((a, m) => a + wc(m.text), 0) <= 200);
    assert.equal(b.sitting.id, 'm1'); assert.deepEqual(b.standing, []);
    assert.equal(/Halden/.test(b.text), offer, 'the outside offer is in the brief only when it is on');
    coachText(b.text, 'capstone brief');
  }
  assert.throws(() => api.brief('nope'));
});

test('createRun: the home world on a first play, seeded worlds from the lesson lists after that, nothing locked', () => {
  for (const id of LESSON_IDS) {
    const L = LESSON[id];
    const a = api.createRun({ seed: 99, unit: id, first: true });
    assert.deepEqual(a.world, { profile: L.profiles[0], variant: L.variants[0], slip: L.slips[0], mode: L.mode });
    assert.equal(a.v, 2); assert.equal(a.unit, id); assert.deepEqual(a.path, []); assert.equal(a.from, 0);
    assert.deepEqual(a.entry, L.entry(a.world.profile, a.world.variant));
    assert.equal(a.s.turn, L.start, id + ' does not start on its first turn');
    const seen = new Set();
    for (let i = 0; i < 60; i++) {
      const r = api.createRun({ seed: i * 977 + 3, unit: id, avoidProfile: L.profiles[0] });
      assert.ok(L.profiles.includes(r.world.profile) && L.variants.includes(r.world.variant) && L.slips.includes(r.world.slip));
      assert.notEqual(r.world.profile, L.profiles[0]);
      assert.deepEqual(r, api.createRun({ seed: i * 977 + 3, unit: id, avoidProfile: L.profiles[0] }));
      seen.add(r.world.profile);
    }
    assert.equal(seen.size, L.profiles.length - 1);
  }
  const c = api.createRun({ seed: 5, unit: 'capstone', offer: false });
  assert.equal(c.world.mode, 'nooffer'); assert.equal(c.offer, false); assert.deepEqual(c.entry, []); assert.equal(c.s.turn, 'T1');
  assert.throws(() => api.createRun({ seed: 1, unit: 'nope' }));
});

test('C1 lessons through the API: every listed world, entry moves Best, 4 moves at least on a Best path, 6 at most on any', () => {
  for (const id of LESSON_IDS) {
    const L = LESSON[id];
    let lo = Infinity, hi = 0;
    const reached = new Set();
    for (const profile of L.profiles) for (const variant of L.variants) for (const slip of L.slips) {
      const run = api.createRun({ seed: 7, unit: id, world: { profile, variant, slip } });
      // the hidden history: each move is on offer and grades Best where it is played
      let s = E.newState(profile, variant, slip, L.mode);
      for (const oid of run.entry) {
        const g = E.gradesOn(s).find((x) => x.o.id === oid);
        assert.ok(g, `${id}: entry move ${oid} is not on offer (${profile})`);
        assert.equal(g.grade, 'best', `${id}: entry move ${oid} is not Best (${profile})`);
        s = E.step(s, g.o).state;
      }
      s = E.fresh(s);   // a lesson starts with no setup fact shown: the player did not see the entry history
      assert.deepEqual(run.s, s);
      let minBest = Infinity, max = 0;
      const walk = (r, depth, allBest) => {
        if (r.ended) { max = Math.max(max, depth); if (allBest) minBest = Math.min(minBest, depth); return; }
        assert.ok(depth < 8, id + ': a path does not end');
        reached.add(r.s.turn);
        const v = api.view(r);
        assert.equal(v.progress.step, depth);
        // The total is the figure on the card, from the first move to the last: it never changes inside a lesson.
        assert.equal(v.progress.of, L.moves[1], `${id}: progress says ${v.progress.of} moves at ${r.s.turn}`);
        assert.equal(v.progress.fixed, true);
        for (const o of v.options) {
          const res = api.choose(r, o.id);
          const coach = res.events.find((e) => e.type === 'coach');
          walk(res.state, depth + 1, allBest && coach.grade === 'best');
        }
      };
      walk(run, 0, true);
      assert.ok(minBest >= 4, `${id}: a Best path of ${minBest} moves (${profile}/${variant}/${slip})`);
      assert.ok(max <= 6, `${id}: a path of ${max} moves (${profile}/${variant}/${slip})`);
      lo = Math.min(lo, minBest); hi = Math.max(hi, max);
    }
    assert.deepEqual([lo, hi], L.moves, id + ': the card would show the wrong number of moves');
    for (const t of L.turns) assert.ok(reached.has(t), `${id}: turn ${t} is never reached`);
  }
});

// One pass of sampled play feeds the checks below.
const SEEN = { screens: 0, moves: 0, maxOptions: 0, maxText: 0, maxNote: 0, maxOther: 0, maxReveal: 0, maxSetup: 0, maxSitting: 0, reveals: 0, setups: 0, grades: new Set(), names: new Set(), notHonest: 0, sig: new Map(), debriefMax: {}, results: {} };
const policy = { random: [0, 0], longest: [0, 0], shortest: [0, 0], question: [0, 0] };
function checkScreen(run, v, where) {
  SEEN.screens++;
  assert.ok(v.options.length >= 2 && v.options.length <= 4, `${where}: ${v.options.length} options on screen`);            // C4
  SEEN.maxOptions = Math.max(SEEN.maxOptions, v.options.length);
  assert.equal(new Set(v.options.map((o) => o.text)).size, v.options.length, where + ': two options read the same');
  for (const o of v.options) {
    assert.deepEqual(Object.keys(o).sort(), ['aside', 'id', 'text', 'to', 'tried'], where + ': an option carries more than id, text, tried and aside');
    assert.equal(typeof o.aside, 'boolean');
    assert.ok(!/^\(|\)$|\(You /.test(o.text), where + ': an option carries a stage direction in brackets: ' + o.text);
    assert.ok(wc(o.text) <= 20, `${where}: option text is ${wc(o.text)} words: "${o.text}"`);                              // C5
    SEEN.maxText = Math.max(SEEN.maxText, wc(o.text));
    clean(o.text, where + ' option');
  }
  assert.ok(!/"(approach|grade|notHonest|verdict|canRetry)"/.test(JSON.stringify(v)), where + ': the view leaks a grade or an approach');
  if (v.setup) { assert.ok(wc(v.setup) <= 30, `${where}: setup is ${wc(v.setup)} words`); coachText(v.setup, where + ' setup'); SEEN.setups++; SEEN.maxSetup = Math.max(SEEN.maxSetup, wc(v.setup)); }
  for (const l of v.speakerLines) clean(l.text, where + ' line');
  if (v.scene) { clean(v.scene.title, where); clean(v.scene.note, where); }
  if (v.card) cleanDeep(v.card, where + ' card');
  clean(v.stage.label, where); clean(v.title, where);
}
function checkCompare(c, v, optionId, where) {
  SEEN.moves++;
  assert.ok(['best', 'fine', 'costly'].includes(c.grade));
  SEEN.grades.add(c.grade); if (c.notHonest) SEEN.notHonest++;
  if (c.notHonest) assert.equal(c.grade, 'costly', where + ': a not honest move must be Costly');
  assert.equal(c.canRetry, c.grade === 'costly' && !c.secondTry);                                                        // section 6: one take-back a move
  assert.ok(c.note && wc(c.note) <= 25, `${where}: pick note is ${wc(c.note)} words: "${c.note}"`);                       // C10
  SEEN.maxNote = Math.max(SEEN.maxNote, wc(c.note));
  coachText(c.note, where + ' pick note');
  if (c.reveal) { assert.ok(wc(c.reveal) <= 25, `${where}: reveal is ${wc(c.reveal)} words`); coachText(c.reveal, where + ' reveal'); SEEN.reveals++; SEEN.maxReveal = Math.max(SEEN.maxReveal, wc(c.reveal)); }
  // every option on screen exactly once, in screen order, each with a name from the list, no two the same (C6)
  assert.deepEqual(c.others.map((o) => o.id), v.options.map((o) => o.id).filter((id) => id !== optionId), where + ': the compare list is not the other options in screen order');
  const names = [c.approach.name, ...c.others.map((o) => o.approach.name)];
  assert.equal(new Set(names).size, names.length, where + ': two options share an approach name: ' + names.join(', '));
  for (const a of [c.approach, ...c.others.map((o) => o.approach)]) { assert.ok(NAMES.has(a.name), where + ': unknown approach "' + a.name + '"'); assert.equal(a.kind, NAMES.get(a.name)); SEEN.names.add(a.name); }
  for (const o of c.others) {
    assert.ok(o.line && wc(o.line) <= 12, `${where}: other line is ${wc(o.line)} words: "${o.line}"`);                    // C10
    SEEN.maxOther = Math.max(SEEN.maxOther, wc(o.line));
    coachText(o.line, where + ' other line');
    assert.equal(o.text, v.options.find((x) => x.id === o.id).text);
    if (o.notHonest) assert.equal(o.grade, 'costly');
  }
  assert.ok([c.grade, ...c.others.map((o) => o.grade)].includes('best'), where + ': no Best option on the screen');        // C15
  // C11: no Next line, no Better line, no source, no caveat fields
  for (const k of Object.keys(c)) assert.ok(['type', 'n', 'grade', 'notHonest', 'approach', 'note', 'reveal', 'others', 'canRetry', 'secondTry'].includes(k), where + ': unexpected coach field ' + k);
}

test('3,000 sampled plays: C4 C5 C6 C10 C11 C12 C13 C15 C16 on every screen and coach note, JSON round trip at every step, purity', () => {
  for (let i = 0; i < 3000; i++) {
    const unit = UNITS[i % UNITS.length];
    const opts = { seed: (i * 104729 + 5) >>> 0, unit, offer: i % 3 !== 0, first: i % 11 === 0 };
    let sittingMoves = 0;
    let lastView = null;
    const run = playUnit(api, opts, {
      pickSeed: i + 1, bestBias: [0, 0, 0.5, 0.9][i % 4], retryBias: i % 2 ? 0.4 : 0,
      sitting: (r) => {
        sittingMoves = 0;
        const d = api.debrief(r);
        assert.equal(d.done, true); assert.equal(d.next.kind, 'sitting');
        const b = api.brief(r);
        assert.ok(b.standing.length >= 1 && b.standing.length <= 4, 'where things stand: ' + b.standing.length + ' lines');
        for (const line of b.standing) { assert.ok(wc(line) <= 12, 'a standing line is over 12 words: ' + line); clean(line, 'standing'); }
        assert.equal(api.view(r).options.length, 0);
        assert.throws(() => api.choose(r, 'T1.p'));
      },
      visit: (r, v) => {
        const where = `${unit} seed ${opts.seed} after ${r.path.join(' ')}`;
        checkScreen(r, v, where);
        lastView = v;
        if (i % 5 === 0) {
          deepFreeze(r);                                                    // nothing below may mutate a state
          const again = roundTrip(r);
          assert.deepEqual(again, r);                                       // survives JSON at every step
          assert.deepEqual(api.view(again), v);
          api.check(again);
        }
        // the length and form tells (C8, C9), as a player choosing by shape alone would meet them
        const g = E.gradesOn(r.s);
        const isBest = (o) => g.find((x) => x.o.id === o.id).grade === 'best';
        const open = v.options;
        const lens = open.map((o) => wc(o.text)), max = Math.max(...lens), min = Math.min(...lens);
        const tally = (t, pool) => { const p = pool.length ? pool : open; t[1] += 1; t[0] += p.filter(isBest).length / p.length; };
        tally(policy.random, open);
        tally(policy.longest, open.filter((o, k) => lens[k] === max));
        tally(policy.shortest, open.filter((o, k) => lens[k] === min));
        tally(policy.question, open.filter((o) => /\?\s*$/.test(o.text.trim())));
        // C14: the same visible screen (her reply to your last move, her lines now, the setup line, the options) gives each option the same grade
        const prev = r.path.length > r.from ? api.moves(r).at(-1).reply.map((l) => l.lineId).join(',') : '';
        const key = [r.s.turn, prev, v.speakerLines.map((l) => l.lineId).join(','), v.setup || ''].join('|');
        for (const o of open) {
          const k = key + '|' + o.text + '|' + open.map((x) => x.text).sort().join('~');
          const gr = g.find((x) => x.o.id === o.id);
          const was = SEEN.sig.get(k);
          if (was === undefined) SEEN.sig.set(k, gr.grade);
          else if (!gr.o.screenOk) assert.equal(gr.grade, was, `${where}: the same screen grades "${o.text}" two ways`);
        }
      },
      after: (res, id, before) => {
        const where = `${unit} seed ${opts.seed} at ${before.path.join(' ')} + ${id}`;
        sittingMoves++;
        SEEN.maxSitting = Math.max(SEEN.maxSitting, unit === 'capstone' ? sittingMoves : 0);
        assert.equal(res.events[0].type, 'playerSpoke');
        assert.equal(res.events[0].text, lastView.options.find((o) => o.id === id).text);
        const c = res.events.find((e) => e.type === 'coach');
        checkCompare(c, lastView, id, where);
        const { type, ...data } = c;
        assert.deepEqual(api.compare(res.state), data, where + ': compare() does not redraw the coach event');
        assert.deepEqual(api.compare(roundTrip(res.state)), data);
        for (const e of res.events) if (e.type === 'counterpartSpoke') clean(e.text, where);
        const ended = res.events.find((e) => e.type === 'unitEnded');
        assert.equal(!!ended, !!(res.state.ended || res.state.paused));
        if (ended) { assert.deepEqual(ended.moves, api.unitMoves(res.state)); for (const m of ended.moves) assert.ok(m.o && api.SKILL_OF[m.p] && ['best', 'fine', 'costly'].includes(m.g)); }
        assert.deepEqual(api.choose(before, id), res);                      // deterministic
      },
    });
    assert.equal(run.ended, true, unit + ' did not end');
    api.check(roundTrip(run));
    // the debrief (section 7) and "See every move"
    const d = api.debrief(run);
    const words = api.debriefWords(d);
    SEEN.debriefMax[unit] = Math.max(SEEN.debriefMax[unit] || 0, words);
    assert.ok(words <= 100, `${unit} seed ${opts.seed}: the debrief is ${words} words`);
    assert.ok(d.result && wc(d.result) <= 16, `${unit}: result line is ${wc(d.result)} words: "${d.result}"`);
    if (d.truth) assert.ok(wc(d.truth) <= 16, `${unit}: the extra sentence is ${wc(d.truth)} words: "${d.truth}"`);
    coachText(d.result, unit + ' result'); if (d.truth) coachText(d.truth, unit + ' truth');
    (SEEN.results[unit] ||= new Set()).add(d.result);
    assert.ok(d.rehearse.text && wc(d.rehearse.text) <= 20);
    for (const r of [d.well, d.fix]) if (r) { assert.ok(NAMES.has(r.approach)); assert.ok(r.line && wc(r.line) <= 12); assert.ok(r.n >= 1 && r.n <= run.path.length); }
    assert.equal(d.counts.best + d.counts.fine + d.counts.costly, d.total);
    if (d.fix) assert.notEqual(d.fix.grade, 'best'); else assert.equal(d.counts.best, d.total);
    if (d.well) assert.equal(d.well.grade, 'best'); else assert.equal(d.counts.best, 0);
    cleanDeep(d, unit + ' debrief');
    const mv = api.moves(run);
    assert.equal(mv.length, run.path.length);
    cleanDeep(mv, unit + ' moves');
    for (const m of mv) {
      assert.ok(NAMES.has(m.you.approach) && m.note);
      const all = [m.you, ...(m.first ? [m.first] : []), ...m.others];
      assert.equal(new Set(all.map((x) => x.approach)).size, all.length);
      assert.ok(all.length >= 2 && all.length <= 4);
      if (m.first) { assert.equal(m.first.grade, 'costly'); assert.ok(m.first.note); }
    }
  }
  assert.deepEqual([...SEEN.grades].sort(), ['best', 'costly', 'fine']);
  assert.ok(SEEN.notHonest > 0 && SEEN.reveals > 0 && SEEN.setups > 0);
  assert.ok(SEEN.maxSitting <= 12, 'a capstone sitting ran to ' + SEEN.maxSitting + ' moves');                           // C2
  assert.equal(SEEN.maxOptions, 4);
  // C8 and C9: choosing by length or by form alone is not worth more than 10 points over choosing at random
  const share = (t) => (100 * t[0]) / t[1];
  for (const k of ['longest', 'shortest', 'question']) assert.ok(share(policy[k]) <= share(policy.random) + 10, `always ${k} picks Best ${share(policy[k]).toFixed(1)}% of the time against ${share(policy.random).toFixed(1)}% at random`);
  console.log(`salary2 api: ${SEEN.screens} screens, ${SEEN.moves} moves. Most on a screen: ${SEEN.maxOptions} options. Longest: option ${SEEN.maxText} words (cap 20), pick note ${SEEN.maxNote} (25), other line ${SEEN.maxOther} (12), reveal ${SEEN.maxReveal} (25), setup ${SEEN.maxSetup} (30). Longest capstone sitting ${SEEN.maxSitting} moves (12). `
    + `Approach names seen: ${SEEN.names.size} of ${NAMES.size}. Best by policy: random ${share(policy.random).toFixed(1)}%, longest ${share(policy.longest).toFixed(1)}%, shortest ${share(policy.shortest).toFixed(1)}%, a question ${share(policy.question).toFixed(1)}%. Longest debrief by unit: ${JSON.stringify(SEEN.debriefMax)}`);
});

test('retry (section 6): only after Costly, same screen in the same order, the tried option marked, and the first pick is the one that counts', () => {
  let retried = 0, chains = 0, endRetries = 0;
  for (let i = 0; i < 1200; i++) {
    const unit = UNITS[i % UNITS.length];
    let run = api.createRun({ seed: i * 6151 + 1, unit, offer: i % 2 === 0 });
    const r = rng(i + 77);
    let guard = 0;
    while (!run.ended && guard++ < 150) {
      if (run.paused) run = api.resume(run);
      const before = run;
      const v = api.view(before);
      const open = v.options.filter((o) => !o.tried);
      assert.ok(open.length >= 1, 'a screen with nothing left to choose');
      const id = open[Math.floor(r() * open.length)].id;
      const res = api.choose(before, id);
      const c = res.events.find((e) => e.type === 'coach');
      run = res.state;
      if (!c.canRetry) { assert.throws(() => api.retry(run), /Costly/); continue; }
      if (r() < 0.6) {
        const n = run.path.length;
        const wasFirst = (before.firsts && before.firsts[n]) || id;
        if (run.ended || run.paused) endRetries++;
        const back = api.retry(run);
        retried++;
        deepFreeze(back);
        assert.deepEqual(roundTrip(back), back);
        api.check(roundTrip(back));
        assert.deepEqual(back.path, before.path); assert.deepEqual(back.s, before.s);
        assert.equal(back.ended, false); assert.equal(back.paused, null);
        assert.equal(back.firsts[n], wasFirst, 'the first pick was overwritten');
        assert.ok(back.tried[n].includes(id));
        const v2 = api.view(back);
        assert.equal(v2.retrying, true);
        assert.deepEqual(v2.options.map((o) => [o.id, o.text]), v.options.map((o) => [o.id, o.text]), 'the order changed after a retry');
        assert.deepEqual(v2.options.filter((o) => o.tried).map((o) => o.id).sort(), [...back.tried[n]].sort());
        assert.deepEqual(v2.speakerLines, v.speakerLines); assert.equal(v2.setup, v.setup); assert.deepEqual(v2.progress, v.progress);
        assert.throws(() => api.choose(back, id), /taken back/);
        assert.equal(api.compare(back) === null || api.compare(back).n === n - 1, true);
        if (back.tried[n].length > 1) chains++;
        run = back;
        // the next pick on this screen is a second try
        const open2 = v2.options.filter((o) => !o.tried);
        const id2 = open2[Math.floor(r() * open2.length)].id;
        const res2 = api.choose(run, id2);
        assert.equal(res2.events.find((e) => e.type === 'coach').secondTry, true);
        assert.equal(res2.events.find((e) => e.type === 'coach').canRetry, false, 'a second pick on the same screen can be taken back');
        assert.ok(open2.length >= 2, 'a take-back left one open option');
        const m = api.unitMoves(res2.state).at(-1);
        assert.equal(m.o, wasFirst, 'the skill bars would count the retry, not the first pick');
        assert.equal(m.g, 'costly');
        const mv = api.moves(res2.state).at(-1);
        assert.ok(mv.first && mv.first.grade === 'costly' && mv.first.note);
        run = res2.state;
        if (res2.events.find((e) => e.type === 'coach').canRetry && r() < 0.5) run = api.retry(run);
      }
    }
    assert.equal(run.ended, true);
    const d = api.debrief(run);
    const firsts = Object.keys(run.firsts).map(Number).filter((n) => n > run.from && n <= run.path.length);
    assert.ok(d.counts.costly >= firsts.length, 'a first pick that was Costly is missing from the counts');
    if (firsts.length) assert.ok(d.fix && d.fix.grade === 'costly', 'To fix does not show a Costly first pick');
  }
  assert.ok(retried > 300, 'too few retries exercised: ' + retried);
  assert.equal(chains, 0, 'a second Costly pick was taken back: one take-back a move');
  assert.ok(endRetries > 5, 'a move that ended the unit was never taken back');
  console.log(`salary2 retry: ${retried} moves taken back, ${chains} of them on a screen already retried, ${endRetries} after the move that ended the unit`);
});

test('a retry record that this engine could not have written fails check()', () => {
  let run = api.createRun({ seed: 3, unit: 'opening', first: true });
  const v = api.view(run);
  const g = E.gradesOn(run.s);
  const costly = v.options.find((o) => g.find((x) => x.o.id === o.id).grade === 'costly');
  const best = v.options.find((o) => g.find((x) => x.o.id === o.id).grade === 'best');
  run = api.retry(api.choose(run, costly.id).state);
  api.check(run);
  assert.throws(() => api.check({ ...run, tried: { 1: [best.id] }, firsts: { 1: best.id } }));       // a Best move marked as tried
  assert.throws(() => api.check({ ...run, tried: { 1: ['T9.a'] }, firsts: { 1: 'T9.a' } }));         // not on that screen
  assert.throws(() => api.check({ ...run, tried: { 4: [costly.id] }, firsts: { 4: costly.id } }));   // a move not reached
  assert.throws(() => api.check({ ...run, firsts: { 1: costly.id }, tried: {} }));
  assert.throws(() => api.check({ ...run, s: { ...run.s, trust: 0 } }));                               // state drifted from its moves
  assert.throws(() => api.check({ ...run, path: ['T9.a'] }));
  assert.throws(() => api.check({ ...run, v: 1 }));
  assert.throws(() => api.check({ ...run, unit: 'nope' }));
});

test('capstone: three sittings, each ends when the meeting does, resume carries the same run on', () => {
  let two = 0, three = 0;
  for (let i = 0; i < 200; i++) {
    const order = [];
    const run = playUnit(api, { seed: i * 31 + 9, unit: 'capstone', offer: i % 2 === 0 }, {
      pickSeed: i, bestBias: 0.7,
      sitting: (r) => {
        order.push(r.paused);
        const d = api.debrief(r);
        assert.equal(d.sitting.id, r.paused);
        const next = { m1: 'm2', m2: 'close' }[r.paused];
        assert.equal(d.next.id, next);
        const resumed = api.resume(r);
        assert.equal(resumed.from, r.path.length); assert.equal(resumed.paused, null); assert.equal(resumed.id, r.id);
        assert.equal(api.compare(resumed), null, 'a move from the sitting before could be taken back');
        assert.throws(() => api.retry(resumed));
        assert.equal(api.view(resumed).progress.step, 0);
        assert.equal(api.brief(resumed).sitting.id, next);
        assert.deepEqual(api.brief(resumed).standing, api.brief(r).standing);
      },
    });
    assert.ok(order.length <= 2);
    assert.deepEqual(order, ['m1', 'm2'].slice(0, order.length));
    if (order.length === 1) two++; if (order.length === 2) three++;
    const d = api.debrief(run);
    assert.equal(d.next.kind, 'home');
    assert.match(d.result, /A\$\d{3},\d{3}|Corrimal withdrew/);
    if (d.truth) assert.match(d.truth, /^The best deal that was there: A\$\d{3},\d{3} a year over two years\.$/);
  }
  assert.ok(three > 100);
  // the guard: a sitting can never pass 12 moves, whatever a later content edit does
  assert.equal(api.SITTING_MAX, 12);
  for (const s of CAPSTONE.sittings) assert.ok(s.max <= api.SITTING_MAX);
});

test('lessons: the next step after each, and result lines that are reachable', () => {
  LESSONS.forEach((L, i) => {
    const run = playUnit(api, { seed: 5, unit: L.id, first: true }, { pickSeed: 2, bestBias: 1 });
    const d = api.debrief(run);
    assert.equal(d.counts.best, d.total); assert.equal(d.fix, null);
    assert.ok(d.total >= 4 && d.total <= L.moves[1], `${L.id}: a Best path of ${d.total} moves in the home world`);
    if (i < 6) assert.deepEqual(d.next, { kind: 'lesson', id: LESSONS[i + 1].id, label: LESSONS[i + 1].title });
    else assert.deepEqual(d.next, { kind: 'capstone', id: 'capstone', label: CAPSTONE.title });
    assert.equal(d.rehearse.text, api.moves(run).find((m) => m.n === d.well.n).you.text);
  });
});

test('the letter is never printed on screen before it has been read', () => {
  let unread = 0, read = 0;
  for (let i = 0; i < 400; i++) {
    playUnit(api, { seed: i * 13 + 1, unit: i % 2 ? 'letter' : 'capstone', offer: i % 4 === 0 }, {
      pickSeed: i, bestBias: 0.6,
      visit: (r, v) => {
        if (!v.card) return;
        if (v.card.kind === 'note') { unread++; assert.ok(!r.s.read); assert.ok(v.card.rows.every((x) => x.letter === '' && !x.differs)); if (r.s.turn === 'T22' || r.s.turn === 'T23') assert.match(v.setup || '', /not read/); else assert.ok(['T15', 'T16', 'T16b', 'T20', 'T21'].includes(r.s.turn), 'a note card at ' + r.s.turn); assert.ok(v.card.summary && !/[–—]/.test(v.card.summary)); }
        if (v.card.kind === 'letter') { read++; assert.ok(r.s.read || r.s.letter.interim); }
        if (v.card.kind === 'decision' && r.s.letter && !r.s.read && !r.s.letter.interim) assert.match(v.card.columns[0], /not read/);
      },
    });
  }
  assert.ok(unread > 50 && read > 20, `note cards ${unread}, letter cards ${read}`);
});

test('the four-option cap keeps every strong option, a lie\'s honest twin, and a defensible option when nothing is strong', () => {
  const r = mulberry32(42);
  const mk = (id, v, twin) => ({ id, v, twin });
  for (let i = 0; i < 300; i++) {
    const opts = [mk('a', 'strong'), mk('b', 'breach', 'c'), mk('c', 'defensible'), mk('d', 'mistake'), mk('e', 'mistake'), mk('f', 'defensible')];
    const kept = capOptions(opts, opts.map((o) => o.v), opts.map((o) => o.twin), r);
    assert.equal(kept.length, 4);
    assert.ok(kept.some((o) => o.id === 'a'));
    if (kept.some((o) => o.id === 'b')) assert.ok(kept.some((o) => o.id === 'c'));
  }
  const none = [mk('a', 'mistake'), mk('b', 'mistake'), mk('c', 'defensible'), mk('d', 'mistake'), mk('e', 'breach', 'c')];
  for (let i = 0; i < 100; i++) assert.ok(capOptions(none, none.map((o) => o.v), none.map((o) => o.twin), r).some((o) => o.id === 'c'));
});

test('the Methods page: every principle once with a source and a plain evidence line, and every approach', () => {
  const m = api.methods();
  assert.equal(m.principles.length, Object.keys(api.PRINCIPLES).length);
  for (const p of m.principles) { assert.ok(p.text && p.source && p.evidence, p.id); for (const t of [p.text, p.source, p.evidence]) { assert.ok(!/[–—]/.test(t)); assert.ok(!/\bE\d{1,2}\b|EVIDENCE\.md|\bP\d{1,2}\b/.test(t), 'a file or section code on the Methods page: ' + t); } }
  assert.equal(m.approaches.length, api.APPROACHES.length);
  assert.equal(m.approaches.filter((a) => a.kind === 'skill').length, 35);
  assert.equal(m.approaches.filter((a) => a.kind === 'instinct').length, 49);
  // Standard section 9: a principle with no published source says so, and the page never claims otherwise.
  assert.equal(m.principles.filter((p) => p.own).length, 3);
  for (const p of m.principles) assert.equal(p.own, /our own rule for this case/i.test(p.source), p.id);
  assert.ok(!m.principles.some((p) => /case design|design of this case/.test(p.source)));
  for (const a of m.approaches) { clean(a.name, 'approach'); clean(a.meaning, 'approach'); }
});

test('no dashes in the engine source outside the ported model', () => {
  const dir = path.resolve(here, '..', 'src', 'salary2');
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.js'))) assert.ok(!/[–—]/.test(fs.readFileSync(path.join(dir, f), 'utf8')), f + ' has a dash');
});
