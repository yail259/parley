// The salary case engine: public API (REBUILD-SPEC section 4). This is the ONLY file other parts of the app import.
//
// Everything here is pure. Nothing reads the clock, Math.random, localStorage or the DOM.
// A RunState is plain JSON and survives JSON.parse(JSON.stringify(x)) unchanged.
//
//   units() -> the seven lessons and the capstone, for the home path
//   brief(unitId | run, { offer }) -> the one-screen brief
//   createRun({ seed, unit, offer, first, avoidProfile, avoidFirst, world }) -> RunState
//   firstShown(run) -> the option ids on the first screen of a run (the store keeps them, to pass as avoidFirst next time)
//   view(run) -> what is on screen now (options carry no approach and no grade)
//   choose(run, optionId) -> { state, events }
//   compare(run) -> the coach data for the last move, or null
//   retry(run) -> RunState with the last (Costly) move taken back; the first pick is kept on record
//   debrief(run) -> the one-screen debrief
//   moves(run) -> every move, for "See every move"
//   resume(run) -> the next sitting of a paused capstone
//
// RunState = { v: 2, id, seed, unit, offer, world: { profile, variant, slip, mode }, entry: [optionId], path: [optionId],
//              firsts: { [n]: optionId }, tried: { [n]: [optionId] }, from, s, paused, ended }
//   world, entry and s are hidden model state: screens must not read them.
// Player-facing strings never carry model codes; id fields do.
import { E, TURNS, OPTS, LESSONS, LESSON, CAPSTONE, APPROACHES, lineOf, optText, approachOf, offered, replay, entryState, entryReplies, entryInfo, worldKey } from './core.js';
import { mulberry32, pick } from './rng.js';
import { chapterOf, stageOf, sceneOf, remaining, CHAPTER_LABEL } from './stage.js';
import { cardOf } from './card.js';
import { endingId, ENDING_IDS } from './endings.js';
import { money, plainEvidence } from './text.js';
import { PRINCIPLES, SRC, GRADE, SKILLS, SKILL_OF } from './model/principles.js';
import { BEST } from './model/best.js';

export const ENGINE_VERSION = 2;
export const GRADE_LABEL = { best: 'Best', fine: 'Fine', costly: 'Costly' };
export const NOT_HONEST = 'Not honest';
export const WORTH = E.WORTH;
export const SITTING_MAX = 12;
export { SKILLS, SKILL_OF, PRINCIPLES, SRC, GRADE, APPROACHES, BEST, CHAPTER_LABEL, ENDING_IDS };

const minutesFor = (moves) => Math.ceil(moves * 0.6);
const isLesson = (unit) => !!LESSON[unit];
const sittingDef = (id) => CAPSTONE.sittings.find((x) => x.id === id) || CAPSTONE.sittings[0];

// ---------- units ----------
export function units() {
  return [
    ...LESSONS.map((l) => ({ id: l.id, kind: 'lesson', n: l.n, title: l.title, skill: l.skill, skillId: l.skillId, moves: l.moves.slice(), minutes: minutesFor(l.moves[1]) })),
    { id: 'capstone', kind: 'capstone', title: CAPSTONE.title, sittings: CAPSTONE.sittings.map((x) => ({ id: x.id, label: x.label, max: x.max, minutes: minutesFor(x.max) })) },
  ];
}

// ---------- runs ----------
// avoidFirst: the option ids the first screen showed on the last play of this unit. Where a screen holds more replies than it
// shows, the seed is stepped (a fixed step, so the result is still a pure function of the arguments) until the first screen is
// a different set. Without avoidFirst nothing changes: the run is the one the seed gives.
export function createRun(opts = {}) {
  const base = (Number(opts.seed) || 0) >>> 0;
  let run = makeRun({ ...opts, seed: base });
  const avoid = Array.isArray(opts.avoidFirst) ? opts.avoidFirst : [];
  if (!avoid.length) return run;
  const same = (r) => { const ids = firstShown(r); return ids.length === avoid.length && ids.every((id) => avoid.includes(id)); };
  for (let k = 1; k <= 16 && same(run); k++) run = makeRun({ ...opts, seed: (base + k * 0x9E3779B1) >>> 0 });
  return run;
}
export const firstShown = (run) => offered(run.seed, 0, entryState(run.world, run.entry)).shown.map((o) => o.id);
function makeRun({ seed, unit = 'capstone', offer = true, first = false, avoidProfile, world } = {}) {
  const L = LESSON[unit];
  if (!L && unit !== 'capstone') throw new Error('There is no unit called ' + unit);
  const sd = (Number(seed) || 0) >>> 0;
  const r = mulberry32(sd);
  const lists = L ? [L.profiles, L.variants, L.slips] : [E.PROFILES, E.VARIANTS, E.SLIPS];
  // The three draws are always made, in this order, so a forced world does not shift anything else.
  const pool = lists[0].filter((p) => p !== avoidProfile);
  const profile = pick(pool.length ? pool : lists[0], r);
  const variant = pick(lists[1], r);
  const slip = pick(lists[2], r);
  const home = !!L && first;
  const mode = L ? L.mode : (offer ? 'offer' : 'nooffer');
  const w = {
    profile: (world && world.profile) || (home ? lists[0][0] : profile),
    variant: (world && world.variant) || (home ? lists[1][0] : variant),
    slip: (world && world.slip) || (home ? lists[2][0] : slip),
    mode,
  };
  const entry = L ? L.entry(w.profile, w.variant) : [];
  return {
    v: ENGINE_VERSION, id: 'r' + sd.toString(36) + '-' + unit, seed: sd, unit, offer: mode === 'offer', world: w,
    entry, path: [], firsts: {}, tried: {}, from: 0, s: E.clone(entryState(w, entry)), paused: null, ended: false,
  };
}

const triedAt = (run, n) => (run.tried && run.tried[n]) || [];
const idle = (run) => !!run.paused || !!run.ended;

// Her lines on the screen now. A lesson opens in the middle of a conversation, so its first screen shows what she said
// last (her reply to the final move of the lesson's hidden history) before any line of the first turn, as long as that
// reply was said in the same scene. There is then always something to answer, and never a bare "What else?".
function firstLines(run, s) {
  const intro = TURNS[s.turn].intro(s);
  if (!run.entry || !run.entry.length) return intro;
  const said = entryReplies(run.world, run.entry);
  if (!intro.length) return said;
  return entryInfo(run.world, run.entry).stageId === stageOf(s).id ? said.concat(intro) : intro;
}
const openingOf = (run, s) => (run.path.length ? TURNS[s.turn].intro(s) : firstLines(run, s));
// A fact from the hidden history that the first screen of a lesson needs and no line on it says.
const LESSON_NOTE = {
  package: (run) => {
    const f = entryInfo(run.world, run.entry).tomFigure;
    // Her first bubble answers the last hidden move, so the scene line says what that move was.
    const said = {
      'O.chris': "You have just asked whether you could move into Chris's open Lead position.",
      'O.gap': 'You have just told Maya the job changed in March, so this fixes a gap.',
    }[run.entry[run.entry.length - 1]] || '';
    return [f ? "Tom's first figure was " + money(f) + ' base. You asked for ' + money(148) + ' and the Lead level.' : '', said].filter(Boolean).join(' ');
  },
};
// When the last hidden move was the offer of two packages, her first bubble is "The first.", "The second." or "I can't pick
// between them yet". The first screen then says what the two packages were, in the order you said them, in one line right
// above the bubble. (The scene note scrolls off first on a short screen. This line does not.)
const LESSON_RECAP = {
  package: (run) => {
    // Both packages in full (the level and the September figure are in both), short enough for one line on a laptop.
    if (run.entry[run.entry.length - 1] !== 'T11.a') return null;
    return entryState(run.world, run.entry).stept === 145
      ? 'You offered Lead, ' + money(145) + ' from September, and ' + money(142) + ' or ' + money(138) + ' plus A$3,000 once.'
      : 'You offered Lead, and ' + money(142) + ' flat or ' + money(138) + ', ' + money(142) + ' from September and A$3,000 once.';
  },
};
const recapOf = (run) => (run.entry && run.entry.length && LESSON_RECAP[run.unit] ? LESSON_RECAP[run.unit](run) : null);

// The chapter (capstone sitting) a run is in, or was in when it stopped.
export function sittingOf(run) {
  if (run.paused) return String(run.paused).replace('+', '');
  if (run.s.turn !== 'END') return chapterOf(run.s.turn);
  const steps = replay(run);
  return steps.length ? steps[steps.length - 1].chapter : 'm1';
}

function sceneNow(run, s, last, introCount, stage) {
  const scene = sceneOf(s, last ? { turn: last.turn, replies: last.replies.length } : null, introCount);
  const note = !run.path.length && LESSON_NOTE[run.unit] ? LESSON_NOTE[run.unit](run) : '';
  if (!note) return scene;
  return { title: (scene && scene.title) || stage.label, note: [(scene && scene.note) || stage.when, note].filter(Boolean).join('. ').replace(/\.\. /g, '. ') };
}

export function view(run) {
  const s = run.s;
  const off = idle(run);
  const steps = replay(run);
  const last = steps[steps.length - 1];
  const n = run.path.length + 1;
  const tried = triedAt(run, n);
  const intro = off ? [] : openingOf(run, s);
  const step = run.path.length - (run.from || 0);
  const stage = off && last ? last.stage : s.turn === 'END' ? { id: 'after', label: 'After the decision', when: '' } : stageOf(s);
  const L = LESSON[run.unit];
  return {
    runId: run.id, unitId: run.unit, title: L ? L.title : CAPSTONE.title,
    sitting: L ? null : sittingOf(run),
    paused: run.paused, ended: run.ended, stage,
    scene: off ? null : sceneNow(run, s, last, intro.length, stage),
    speakerLines: intro.map(lineOf),
    // recap: on the first screen of a lesson, what you said just before it began (or null).
    recap: off || run.path.length ? null : recapOf(run),
    setup: off ? null : E.setupText(s),
    // aside: the option is a decision, not a line said aloud (the screen tags it).
    options: off ? [] : offered(run.seed, run.path.length, s).shown.map((o) => ({ id: o.id, text: optText(o, s), tried: tried.includes(o.id), aside: E.isThought(o, s), to: o.to || null })),
    // A lesson counts against the figure on its card ("up to N moves") from the first move to the last, so the total never
    // changes. A capstone sitting has no fixed total (fixed: false): the screen shows the move number alone.
    progress: { step, of: L ? Math.max(step, L.moves[1]) : off ? step : step + remaining('chapter', s), fixed: !!L },
    // A lesson that a Costly move ended before its shortest path of Best moves: taking the move back is the way on.
    early: !!L && off && step < L.moves[0],
    card: off ? null : cardOf(s),
    retrying: !off && tried.length > 0,
  };
}

// The options already taken back on the screen now, with what the coach said of each. Each was a confirmed move,
// so its name and grade are no secret. Empty when nothing has been taken back here.
export function triedNow(run) {
  const ids = triedAt(run, run.path.length + 1);
  if (!ids.length || idle(run)) return [];
  const s = run.s;
  const grades = E.gradesOn(s);
  return ids.map((id) => grades.find((g) => g.o.id === id)).filter(Boolean).map((g) => ({ id: g.o.id, approach: approachOf(g.o, s), grade: g.grade, notHonest: g.notHonest, line: E.otherText(g.o, s, g.grade) || '' }));
}

// The pick that counts at a move: the first one, if a retry replaced it.
function firstAt(run, st) {
  const id = run.firsts && run.firsts[st.n];
  const g = id && id !== st.option.id ? st.grades.find((x) => x.o.id === id) : null;
  return g || { o: st.option, grade: st.grade, notHonest: st.notHonest };
}
const mine = (run, steps) => steps.filter((st) => st.n > (run.from || 0));
// The moves of the sitting or lesson, as the skill bars count them: the FIRST pick at each move.
export function unitMoves(run) {
  return mine(run, replay(run)).map((st) => { const f = firstAt(run, st); return { o: f.o.id, p: f.o.p, g: f.grade }; });
}

function compareOf(st, secondTry) {
  return {
    n: st.n, grade: st.grade, notHonest: st.notHonest, approach: approachOf(st.option, st.pre),
    note: E.pickText(st.option, st.pre, st.grade) || '',
    reveal: E.revealText(st.option, st.pre, st.post),
    others: st.grades.filter((g) => g.o !== st.option).map((g) => ({
      id: g.o.id, text: optText(g.o, st.pre), approach: approachOf(g.o, st.pre), grade: g.grade, notHonest: g.notHonest,
      line: E.otherText(g.o, st.pre, g.grade) || '',
    })),
    // One take-back a move: a second Costly pick stands, so a screen never shrinks to a single open option.
    canRetry: st.grade === 'costly' && !secondTry, secondTry,
  };
}

// The coach data for the last move of this sitting. Lets a reload redraw the coach phase.
export function compare(run) {
  if (run.path.length <= (run.from || 0)) return null;
  const steps = replay(run);
  const st = steps[steps.length - 1];
  return compareOf(st, triedAt(run, st.n).length > 0);
}

export function choose(run, optionId) {
  if (idle(run)) throw new Error('This run is ' + (run.ended ? 'over' : 'paused') + '. Nothing can be said.');
  const n = run.path.length + 1;
  if (!offered(run.seed, run.path.length, run.s).shown.some((o) => o.id === optionId)) throw new Error('That reply is not on screen: ' + optionId);
  if (triedAt(run, n).includes(optionId)) throw new Error('That reply was already taken back: ' + optionId);
  const path = run.path.concat([optionId]);
  const steps = replay({ ...run, path });
  const st = steps[steps.length - 1];
  const L = LESSON[run.unit];
  const over = st.post.turn === 'END';
  let paused = null, ended = over;
  if (L) ended = over || !L.turns.includes(st.post.turn);
  else if (!over) {
    if (chapterOf(st.post.turn) !== st.chapter) paused = st.chapter;
    else if (path.length - (run.from || 0) >= SITTING_MAX) paused = st.chapter + '+';   // a guard: no sitting passes 12 moves
  }
  const state = { ...run, path, s: E.clone(st.post), paused, ended };
  const events = [{ type: 'playerSpoke', optionId, text: optText(st.option, st.pre) }];
  for (const id of st.replies) events.push({ type: 'counterpartSpoke', ...lineOf(id) });
  events.push({ type: 'coach', ...compareOf(st, triedAt(run, n).length > 0) });
  if (paused || ended) events.push({ type: 'unitEnded', unitId: run.unit, sitting: L ? null : st.chapter, moves: unitMoves(state) });
  if (paused) events.push({ type: 'paused', sitting: st.chapter });
  if (ended) events.push({ type: 'ended', endingId: over ? endingId(st.post) : null });
  return { state, events };
}

// Take back the last move. Allowed only when it graded Costly and nothing has been chosen since.
export function retry(run) {
  const c = compare(run);
  if (!c || !c.canRetry) throw new Error('Only a Costly move can be taken back, once, and only before the next move.');
  const n = run.path.length;
  const id = run.path[n - 1];
  const steps = replay(run);
  const firsts = { ...(run.firsts || {}) };
  if (!firsts[n]) firsts[n] = id;
  const tried = { ...(run.tried || {}), [n]: triedAt(run, n).concat([id]) };
  return { ...run, path: run.path.slice(0, -1), firsts, tried, s: E.clone(steps[n - 1].pre), paused: null, ended: false };
}
export const canRetry = (run) => { const c = compare(run); return !!c && c.canRetry; };

// A paused capstone: the next sitting.
export function resume(run) {
  if (!run.paused) return run;
  return { ...run, paused: null, from: run.path.length };
}

// Throws when a saved run cannot be trusted: it does not replay, its state has drifted, or its retry record is not
// something this engine could have written. The store drops such a run before any screen draws it.
export function check(run) {
  if (!run || run.v !== ENGINE_VERSION || !Array.isArray(run.path) || !Array.isArray(run.entry) || typeof run.seed !== 'number') throw new Error('not a run');
  if (!run.world || !run.s || (run.unit !== 'capstone' && !isLesson(run.unit))) throw new Error('not a run');
  const steps = replay(run);
  const now = steps.length ? steps[steps.length - 1].post : entryState(run.world, run.entry);
  if (JSON.stringify(now) !== JSON.stringify(run.s)) throw new Error('the saved state does not match its moves');
  const from = run.from || 0;
  if (!Number.isInteger(from) || from < 0 || from > run.path.length) throw new Error('bad sitting start');
  const firsts = run.firsts || {}, tried = run.tried || {};
  const screenAt = (n) => {
    if (n >= 1 && n <= steps.length) return steps[n - 1].grades;
    if (n === steps.length + 1 && !idle(run) && now.turn !== 'END') { const g = E.gradesOn(now); return offered(run.seed, run.path.length, now).shown.map((o) => g.find((x) => x.o === o)); }
    return null;
  };
  for (const k of Object.keys(tried)) {
    const n = Number(k), scr = screenAt(n);
    if (!scr || !Array.isArray(tried[k]) || !tried[k].length) throw new Error('bad retry record');
    for (const id of tried[k]) {
      const g = scr.find((x) => x.o.id === id);
      if (!g || g.grade !== 'costly' || run.path[n - 1] === id) throw new Error('bad retry record');
    }
    if (firsts[k] !== tried[k][0]) throw new Error('bad retry record');
    if (scr.every((x) => tried[k].includes(x.o.id))) throw new Error('bad retry record');
  }
  for (const k of Object.keys(firsts)) if (!tried[k]) throw new Error('bad retry record');
  if (run.ended && run.paused) throw new Error('bad run');
  view(run); compare(run); debrief(run); moves(run);
  return true;
}

// ---------- the brief ----------
const told = (s) => (s.offer === 'told' || s.offer === 'threat') && !s.saidno;
// After the first meeting: what Maya takes to Tom. Four lines at most, 12 words at most each.
function carryingOf(s) {
  const out = [];
  if (E.capped(s)) out.push('A figure you said would do: ' + money(s.cap) + '.');
  else if (s.ask) out.push('Your ask: ' + money(s.ask) + ' base and the Lead level.');
  out.push(s.pinned ? 'Thursday is in the diary.' : 'No day was fixed to talk again.');
  if (s.mode === 'offer') out.push(!told(s) ? 'Maya does not know about the other offer.' : s.evid && (!s.lie || s.lie === 'early') ? 'Maya knows about the other offer, and has its figure.' : 'Maya knows about the other offer and its date.');
  if (s.sponsorPt) out.push('She has a page she can forward to Tom.');
  else if (s.kWho) out.push('You know who decides: Tom, her director.');
  else if (s.market) out.push('She has a comparison she can check.');
  return out.slice(0, 4);
}
// After the second meeting: what Maya wrote up. No base figure is printed: only she and Tom have settled which one goes up.
function listedOf(s) {
  const p = s.pkg;
  if (!p) return [];
  const freeze = s.variant === 'FREEZE';
  const out = [freeze ? 'No change to base now. There is a freeze until July.' : money(p.now) + " base now, on Maya's list. Not signed yet."];
  out.push(p.lead ? 'The Lead level.' : 'No change of level.');
  if (p.step === 'firm') out.push(money(p.stept) + ' from 1 September, to go in the letter.');
  else if (p.step === 'cond') out.push(freeze ? 'A July letter with a figure and three conditions.' : "Next August's review, against three named things. No figure.");
  else if (p.step === 'weak') out.push('A July figure, subject to budget.');
  else if (p.step === 'spoken') out.push(freeze ? 'Her word about July. Nothing written.' : 'Her word about August. Nothing written.');
  else if (p.allow) out.push('The on-call allowance.');
  out.push(s.dates ? 'You know who signs each part, and by when.' : 'Nobody has said who signs, or by when.');
  return out.slice(0, 4);
}

export function brief(arg, opts = {}) {
  const run = arg && typeof arg === 'object' ? arg : null;
  const unitId = run ? run.unit : arg;
  const L = LESSON[unitId];
  if (L) return { unitId, kind: 'lesson', title: L.title, n: L.n, of: LESSONS.length, skill: L.skill, moves: L.moves.slice(), minutes: minutesFor(L.moves[1]), sitting: null, text: L.brief, more: L.more.map((m) => ({ ...m })), standing: [] };
  if (unitId !== 'capstone') throw new Error('There is no unit called ' + unitId);
  const offer = run ? run.offer : opts.offer !== false;
  const mode = offer ? 'offer' : 'nooffer';
  // The sitting this brief is for: the one being played, or the next one of a paused run.
  const id = run ? (run.paused ? (String(run.paused).endsWith('+') ? sittingOf(run) : chapterOf(run.s.turn)) : sittingOf(run)) : 'm1';
  const sit = sittingDef(id);
  const later = !!run && (run.paused ? true : (run.from || 0) > 0);
  let standing = [];
  if (later) {
    const steps = replay(run);
    // The state as it stood when this sitting began.
    const at = run.paused ? run.s : (run.from > 0 ? steps[run.from - 1].post : run.s);
    standing = id === 'm1' ? [] : id === 'm2' ? carryingOf(at) : listedOf(at);
  }
  return {
    unitId, kind: 'capstone', title: CAPSTONE.title, n: 0, of: LESSONS.length, skill: '', moves: [sit.max, sit.max], minutes: minutesFor(sit.max),
    sitting: { id: sit.id, label: sit.label, max: sit.max }, text: CAPSTONE.brief(mode), more: CAPSTONE.more(mode).map((m) => ({ ...m })), standing,
  };
}

// ---------- the debrief ----------
const STAYED = ['stay', 'stayinterim', 'unprot', 'soured'];
// The result line of a finished capstone: where you ended up, and what it is worth a year.
function endLine(s) {
  const year = money((s.v1 + s.v2) / 2);
  switch (s.end) {
    case 'stay': return 'You stayed: ' + stayTerms(s) + ', in a letter you read.';
    case 'stayinterim': return "You stayed on Tom's part of the letter: " + year + ' a year over two years.';
    // Two ways to end unprotected: a letter signed (or agreed to) unread, or the other offer let go before any letter existed.
    case 'unprot': return s.hasFull ? 'You stayed on a letter you had not read: ' + year + ' a year.' : 'You let the other offer go first. The letter then came to about ' + money(Math.round((s.v1 + s.v2) / 1000) * 500) + ' a year.';
    case 'soured': return 'You refused to sign. The rise applies anyway: ' + year + ' a year, and a soured last meeting.';
    case 'promise': return 'You stayed on a spoken promise: ' + year + ' a year, nothing in writing.';
    case 'freezewait': return 'You agreed to wait for July: ' + year + ' a year, nothing in writing.';
    case 'left': return 'You left for Halden: ' + year + ' a year over two years.';
    case 'lefttable': return 'You left for Halden: ' + year + ' a year. The letter you held was worth more.';
    case 'both': return 'You signed with Halden without meaning it, and Corrimal withdrew its letter.';
    case 'none': return 'You are left with no offer from either side, on ' + money(125) + '.';
    default: return 'The conversation is over.';
  }
}
// What you stayed on, in the letter's own terms (a yearly average would not match any figure the screens showed).
function stayTerms(s) {
  const l = s.letter;
  if (!l) return money((s.v1 + s.v2) / 2) + ' a year';
  const bits = [money(l.now) + ' now'];
  if (l.lead && !(l.lvlslip && !s.fixed)) bits.push('Lead');
  if (l.step === 'firm' && !(l.subj && !s.fixed)) bits.push(money(l.stept) + ' from September');
  return bits.join(', ');
}
function bestLine(run) {
  const b = BEST[worldKey(run.world)];
  const s = run.s;
  if (!b || s.v1 + s.v2 >= b.two) return null;
  return 'The best deal that was there: ' + money(b.two / 2) + ' a year over two years.';
}

// The result line says where the conversation ended: its test gets the end state and the path as it finished (said).
// The first picks are passed too, for the truth line only; a result test that reads them fails the content build.
function resultOf(run, firstIds, said) {
  const s = run.s;
  const L = LESSON[run.unit];
  if (L) {
    const r = L.results.find((x) => x.test(s, firstIds, said));
    return { result: r ? r.text : '', truth: (L.truth && L.truth(s, firstIds)) || null, fix: (r && r.fix) || null };
  }
  if (s.turn === 'END') return { result: endLine(s), truth: bestLine(run), fix: null };
  const sit = sittingDef(sittingOf(run));
  if (!sit.results) return { result: '', truth: null, fix: null };
  const r = sit.results.find((x) => x.test(s, firstIds, said));
  return { result: r ? r.text : '', truth: (sit.truth && sit.truth(s, firstIds)) || null, fix: (r && r.fix) || null };
}

function nextOf(run) {
  const L = LESSON[run.unit];
  if (L) {
    const nx = LESSONS.find((x) => x.n === L.n + 1);
    return nx ? { kind: 'lesson', id: nx.id, label: nx.title } : { kind: 'capstone', id: 'capstone', label: CAPSTONE.title };
  }
  if (run.paused) { const id = String(run.paused).endsWith('+') ? sittingOf(run) : chapterOf(run.s.turn); return { kind: 'sitting', id, label: CHAPTER_LABEL[id] }; }
  return { kind: 'home', id: '', label: '' };
}

export function debrief(run) {
  const L = LESSON[run.unit];
  const steps = mine(run, replay(run));
  const picks = steps.map((st) => ({ st, f: firstAt(run, st) }));
  const firstIds = picks.map((x) => x.f.o.id);
  const res = resultOf(run, firstIds, steps.map((st) => st.option.id));
  const { result, truth } = res;
  const counts = { best: 0, fine: 0, costly: 0, notHonest: 0 };
  for (const x of picks) { counts[x.f.grade] += 1; if (x.f.notHonest) counts.notHonest += 1; }
  const from = run.from || 0;
  // n is the move's number in the whole run (the link to "See every move" uses it). k is its number inside this lesson or
  // sitting, which is the number the room's top bar showed.
  const row = (x) => (x ? { n: x.st.n, k: x.st.n - from, approach: approachOf(x.f.o, x.st.pre).name, grade: x.f.grade, notHonest: x.f.notHonest, line: E.otherText(x.f.o, x.st.pre, x.f.grade) || '' } : null);
  // When the result line is about one kind of move (a figure you said would do), "To fix" points at that move.
  const named = res.fix ? picks.find((x) => res.fix.includes(x.f.o.id) && x.f.grade === 'costly') : null;
  const fixAt = named || picks.find((x) => x.f.grade === 'costly' && x.f.notHonest) || picks.find((x) => x.f.grade === 'costly') || picks.find((x) => x.f.grade === 'fine') || null;
  const early = L ? L.turns.slice(0, 2) : [];
  const wellAt = picks.find((x) => x.f.grade === 'best' && early.includes(x.st.turn)) || picks.find((x) => x.f.grade === 'best') || null;
  const firstBest = (st) => { const g = E.gradesOn(st.pre).find((x) => x.grade === 'best'); return g ? optText(g.o, st.pre) : ''; };
  let rehearse = { n: 0, text: '' };
  if (fixAt) rehearse = { n: fixAt.st.n, text: firstBest(fixAt.st) };
  else if (wellAt) rehearse = { n: wellAt.st.n, text: optText(wellAt.f.o, wellAt.st.pre) };
  else if (steps.length) rehearse = { n: steps[steps.length - 1].n, text: firstBest(steps[steps.length - 1]) };
  const sitting = L ? null : sittingOf(run);
  // Moves taken back. The counts and the two rows judge first picks, the result line says where it ended: the screen says so
  // when the two differ. And when no first pick was Best, a Best found on the second try is what was done well.
  const again = picks.filter((x) => x.f.o !== x.st.option);
  const found = wellAt ? null : again.find((x) => x.st.grade === 'best') || null;
  return {
    retried: again.length, wellRetry: found ? { n: found.st.n, k: found.st.n - from } : null,
    unitId: run.unit, runId: run.id, kind: L ? 'lesson' : 'capstone', title: L ? L.title : CAPSTONE.title,
    sitting: sitting ? { id: sitting, label: CHAPTER_LABEL[sitting] } : null,
    // A lesson that a Costly move closed before its shortest good path: the title says it ended early, not that it is done.
    done: idle(run), short: !!L && !!run.ended && steps.length < L.moves[0], result, truth,
    well: row(wellAt), fix: row(fixAt), rehearse, counts, total: picks.length,
    next: nextOf(run),
  };
}

// The words a debrief puts in front of the player, counted the way the standard counts them (section 7: 100 at most;
// REBUILD-SPEC 5.4: buttons and links are not counted). Fixed labels are counted: the three row labels, the counts
// line and the habit line.
export function debriefWords(d) {
  const wc = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
  let n = wc(d.result) + wc(d.truth) + wc(d.rehearse.text) + 4;                // "Say this next time"
  n += 2 + (d.well ? wc(d.well.approach) + wc(d.well.line) : d.wellRetry ? 12 : 5);   // "Done well", "You found the better line on your second try at move 1." or "Nothing was Best this time."
  n += d.retried ? 2 : 0;                                                      // "First picks:"
  n += 2 + (d.fix ? wc(d.fix.approach) + wc(d.fix.line) : 8);                  // "To fix", or "Nothing to fix. Every first pick was Best."
  n += 6 + (d.counts.notHonest ? 3 : 0);                                       // "3 Best 1 Fine 0 Costly", "1 not honest"
  n += 7;                                                                      // "2 day streak" "Today: 1 of 2", or "Today: goal met"
  return n;
}

// ---------- every move ----------
export function moves(run) {
  const steps = replay(run);
  const inChapter = {};
  return steps.map((st, i) => {
    const f = firstAt(run, st);
    const k = (inChapter[st.chapter] = (inChapter[st.chapter] || 0) + 1);   // the number the room's top bar showed for this move
    const side = (o, grade, notHonest) => ({ text: optText(o, st.pre), ...flat(approachOf(o, st.pre)), grade, notHonest });
    const her = i === 0 ? firstLines(run, st.pre) : st.intro;
    return {
      n: st.n, k, sitting: st.chapter, stage: st.stage, newStage: i === 0 || steps[i - 1].stage.id !== st.stage.id,
      scene: st.scene, recap: i === 0 ? recapOf(run) : null, setup: E.setupText(st.pre),
      her: her.map(lineOf),
      you: side(st.option, st.grade, st.notHonest),
      first: f.o === st.option ? null : { ...side(f.o, f.grade, f.notHonest), note: E.pickText(f.o, st.pre, f.grade) || '' },
      reply: st.replies.map(lineOf),
      note: E.pickText(st.option, st.pre, st.grade) || '',
      reveal: E.revealText(st.option, st.pre, st.post),
      others: st.grades.filter((g) => g.o !== st.option && g.o !== f.o).map((g) => ({ ...side(g.o, g.grade, g.notHonest), line: E.otherText(g.o, st.pre, g.grade) || '' })),
    };
  });
}
const flat = (a) => ({ approach: a.name, kind: a.kind });

// ---------- the Methods page ----------
// Each principle once: its sentence, its source, and how strong the evidence is (section codes removed). Then the approach list.
const cleanSource = (t) => String(t || '').replace(/\s*\(EVIDENCE\.md[^)]*\)/g, '').replace(/^o/, 'O');
const OWN_RULE = /our own rule for this case/i;
export function methods() {
  const used = Object.keys(PRINCIPLES).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  return {
    principles: used.map((p) => ({ id: p, text: PRINCIPLES[p], source: cleanSource(SRC[p]), own: OWN_RULE.test(SRC[p]), evidence: plainEvidence(GRADE[p]) })),
    approaches: APPROACHES.map((a) => ({ name: a.name, kind: a.kind, meaning: a.meaning })),
  };
}

// For tests and scripts only: not for screens.
export const _internal = { E, TURNS, OPTS, LESSONS, LESSON, CAPSTONE, offered, replay, entryState, endingId, carryingOf, listedOf, endLine };
