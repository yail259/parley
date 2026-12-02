// Everything the app saves, under one versioned localStorage key (REBUILD-SPEC 5.5).
// All calls are synchronous: the value returned by state() is already the new one when a call returns,
// and it has already been written to storage. Reload restores the exact state.
import { createSignal } from 'solid-js';
import * as engine from '../salary2/index.js';
import * as scene from '../scenes/engine.js';
import { sceneByUnit, isSceneUnit, unitOf, canonUnit } from '../scenes/index.js';
import { betterRun } from './progress.js';

export const STORAGE_KEY = 'the-negotiation-room';
export const BACKUP_KEY = 'the-negotiation-room-v1-backup';
export const OLD_KEY = 'negotiation-room-completed-v1';
export const STORE_VERSION = 3;
const MAX_SESSIONS = 500;
const MAX_RUNS = 12;
const MAX_POCKET = 12;
const OLD_LESSONS = engine.units().filter((u) => u.kind === 'lesson');
const LESSON_IDS = OLD_LESSONS.map((u) => u.id);

// ---------- hand-written lessons (src/scenes) ----------
// A scene move goes to a skill bar by the principle behind its approach name (the approach table of the salary case).
// A name that is not in that table falls back to the move's Best approach, then to the bar of the old lesson with the
// same number, then to the first bar.
const P_OF_APPROACH = Object.fromEntries(engine.APPROACHES.map((a) => [a.name, a.p]));
const principleOf = (name) => (Object.hasOwn(P_OF_APPROACH, name) && Object.hasOwn(engine.SKILL_OF, P_OF_APPROACH[name]) ? P_OF_APPROACH[name] : null);
function lessonPrinciple(n) {
  const old = OLD_LESSONS.find((u) => u.n === n);
  const skill = engine.SKILLS.find((k) => old && k.id === old.skillId) || engine.SKILLS[0];
  return skill.principles[0];
}
// The moves of a finished scene, as the streak, the goal and the skill bars count them: the FIRST pick at each move.
export function sceneMoves(lesson, run) {
  return scene.firstPicks(lesson, run).map((m) => ({ o: lesson.id + '.' + m.move + '.' + m.id, p: principleOf(m.approach) || principleOf(m.bestApproach) || lessonPrinciple(lesson.n), g: m.grade }));
}
// A saved scene run that its lesson file can still play, or null.
// Its unit id is brought up to date: a run saved before there were topics says "scene-<id>".
function sceneState(state) {
  const lesson = state && typeof state === 'object' ? sceneByUnit(state.unit) : null;
  const run = lesson ? scene.resume(lesson, state) : null;
  if (run) run.unit = unitOf(lesson);
  return run;
}
const runCount = (c) => (c && typeof c === 'object' && count(c.total) > 0 ? { best: Math.min(count(c.best), count(c.total)), total: count(c.total) } : null);

export const defaults = () => ({
  v: STORE_VERSION,
  settings: { theme: 'device', dailyGoal: 1, offer: true, coachCode: '' },
  run: null,
  sessions: [],
  runs: [],
  lessons: {},
  capstone: { sittings: 0, finished: 0 },
  worksheet: { fields: {}, at: null },
  pocket: [],
  oldNotes: [],
  bestStreak: 0,
  review: {},
  drills: {},
});

// ---------- tiers, endings and the review queue ----------
// A lesson is cleared at a tier by how the run ended. A scene with endings: learn by finishing, practice by a good or
// great ending, pressure by a great one. A scene without endings: by the share of Best first picks.
export const TIER_ORDER = scene.TIERS;
export function clearsTier(tier, ending, won, total) {
  if (tier === 'learn') return true;
  if (ending && ending.tone) return tier === 'practice' ? ending.tone === 'great' || ending.tone === 'good' : ending.tone === 'great';
  if (!total) return false;
  return tier === 'practice' ? won / total >= 0.75 : won === total;
}
// The spaced review: a move you missed comes back the same day; one you got right comes back after longer each time.
export const REVIEW_DAYS = [0, 1, 3, 7, 14, 30];
const MAX_REVIEW = 400;
export const reviewKey = (unit, move) => unit + '|' + move;
export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return dayOf(new Date(y, m - 1, d + n));
}
export function reviewStep(was, right, today) {
  const box = right ? Math.min(REVIEW_DAYS.length - 1, (was ? was.box : 0) + 1) : 0;
  return { box, due: addDays(today, REVIEW_DAYS[box]) };
}
function reviewOf(old) {
  const r = old && old.review && typeof old.review === 'object' && !Array.isArray(old.review) ? old.review : {};
  const out = {};
  for (const [k, v] of Object.entries(r).slice(-MAX_REVIEW)) {
    if (typeof k === 'string' && k.includes('|') && v && Number.isInteger(v.box) && v.box >= 0 && v.box < REVIEW_DAYS.length && typeof v.due === 'string') out[k] = { box: v.box, due: v.due };
  }
  return out;
}
function drillsOf(old) {
  const r = old && old.drills && typeof old.drills === 'object' && !Array.isArray(old.drills) ? old.drills : {};
  const out = {};
  for (const [k, v] of Object.entries(r)) if (v && typeof v === 'object') out[k] = { plays: count(v.plays), best: count(v.best) };
  return out;
}
const strings = (x, max = 20) => (Array.isArray(x) ? [...new Set(x.filter((y) => typeof y === 'string' && y))].slice(0, max) : []);

const clone = (x) => JSON.parse(JSON.stringify(x));
const pad = (n) => String(n).padStart(2, '0');
// The local calendar day, never UTC: a session at 11 pm counts for the day the player is in.
export const dayOf = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());

const GRADE_OF_OLD = { strong: 'best', recovery: 'best', defensible: 'fine', mistake: 'costly', breach: 'costly' };
const count = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

function settingsOf(old) {
  const s = (old && old.settings) || {};
  return {
    theme: ['device', 'light', 'dark'].includes(s.theme) ? s.theme : 'device',
    dailyGoal: [1, 2, 3].includes(s.dailyGoal) ? s.dailyGoal : 1,
    offer: s.offer !== false,
    // The friends-only AI coach: your code, as you typed it.
    coachCode: typeof s.coachCode === 'string' ? s.coachCode.trim().slice(0, 64) : '',
  };
}
function worksheetOf(old) {
  const w = old && old.worksheet && typeof old.worksheet === 'object' ? old.worksheet : {};
  const f = w.fields;
  return {
    fields: f && typeof f === 'object' && !Array.isArray(f) ? Object.fromEntries(Object.entries(f).filter(([, v]) => typeof v === 'string' && v !== '')) : {},
    at: typeof w.at === 'string' ? w.at : null,
  };
}
const pocketOf = (old) => (Array.isArray(old && old.pocket) ? old.pocket : []).filter((x) => typeof x === 'string' && x).slice(0, MAX_POCKET);

// Version 1 (the build before the lessons) to the current version. The streak, the week dots, the goal count and the skill bars
// read the same afterwards: every finished session keeps its day and its moves, with each verdict mapped to its grade.
// Worksheet answers, the pocket card and the best streak are kept as they are. Sentences typed after earlier runs are
// kept as notes. Old runs cannot be replayed by the new engine and are dropped.
function fromV1(old) {
  const d = defaults();
  d.settings = settingsOf(old);
  d.sessions = (Array.isArray(old.sessions) ? old.sessions : [])
    .filter((x) => x && typeof x.day === 'string' && Array.isArray(x.moves))
    .map((x) => ({
      id: String(x.id || ''), runId: String(x.runId || ''), unit: 'old', sitting: typeof x.chapter === 'string' ? x.chapter : null, day: x.day, at: typeof x.at === 'string' ? x.at : null,
      moves: x.moves.filter((m) => m && typeof m === 'object' && typeof m.p === 'string' && GRADE_OF_OLD[m.v]).map((m) => ({ o: String(m.o || ''), p: m.p, g: GRADE_OF_OLD[m.v] })),
    }))
    .slice(-MAX_SESSIONS);
  d.worksheet = worksheetOf(old);
  d.pocket = pocketOf(old);
  d.bestStreak = count(old.bestStreak);
  d.oldNotes = (Array.isArray(old.runs) ? old.runs : []).map((r) => (r && typeof r.reflection === 'string' ? r.reflection.trim() : '')).filter(Boolean);
  return d;
}

// A saved run the engine cannot replay (the content changed under it, or the data was damaged) is dropped here,
// so no screen ever has to draw it.
function sound(state) {
  try { return engine.check(state); } catch { return false; }
}

function fromV2(old) {
  const d = defaults();
  const out = { ...d, settings: settingsOf(old), worksheet: worksheetOf(old), pocket: pocketOf(old), bestStreak: count(old.bestStreak) };
  out.oldNotes = (Array.isArray(old.oldNotes) ? old.oldNotes : []).filter((x) => typeof x === 'string' && x);
  out.review = reviewOf(old);
  out.drills = drillsOf(old);
  out.sessions = (Array.isArray(old.sessions) ? old.sessions : [])
    .filter((x) => x && typeof x.day === 'string' && Array.isArray(x.moves))
    .map((x) => ({ ...x, ...(isSceneUnit(x.unit) ? { unit: canonUnit(x.unit) } : {}), moves: x.moves.filter((m) => m && typeof m === 'object' && typeof m.p === 'string' && ['best', 'fine', 'costly'].includes(m.g)) }))
    .slice(-MAX_SESSIONS);
  out.runs = (Array.isArray(old.runs) ? old.runs : [])
    .map((x) => {
      if (!x || !x.state) return null;
      const at = typeof x.at === 'string' ? x.at : null;
      // A finished hand-written lesson. Kept only while its lesson file is still there and the run is one it could have played.
      if (x.scene) { const st = sceneState(x.state); return st && st.step === 'done' ? { id: st.id, at, unit: st.unit, scene: true, state: st, done: true } : null; }
      if (!(x.state.paused || x.state.ended) || !sound(x.state)) return null;
      return { id: x.state.id, at, unit: x.state.unit, state: x.state, done: !!x.state.ended, ...(x.shelved ? { shelved: true } : {}) };
    })
    .filter(Boolean)
    .slice(-MAX_RUNS);
  const ls = old.lessons && typeof old.lessons === 'object' && !Array.isArray(old.lessons) ? old.lessons : {};
  // A hand-written lesson saved under its old id ("scene-<id>", before there were topics) is kept under the id it has now.
  // If both are there, the one under the current id is the newer and wins.
  const sceneKeys = Object.keys(ls).filter(isSceneUnit);
  const keys = [...LESSON_IDS, ...sceneKeys.filter((k) => canonUnit(k) !== k), ...sceneKeys.filter((k) => canonUnit(k) === k)];
  for (const key of keys) {
    const l = ls[key];
    if (!l || typeof l !== 'object') continue;
    const id = isSceneUnit(key) ? canonUnit(key) : key;
    const last = l.last && typeof l.last === 'object' ? { best: count(l.last.best), fine: count(l.last.fine), costly: count(l.last.costly), total: count(l.last.total) } : null;
    out.lessons[id] = { plays: count(l.plays), last, lastProfile: typeof l.lastProfile === 'string' ? l.lastProfile : null, at: typeof l.at === 'string' ? l.at : null };
    if (Array.isArray(l.lastFirst)) out.lessons[id].lastFirst = l.lastFirst.filter((x) => typeof x === 'string').slice(0, 6);
    // The best run of a hand-written lesson, kept from the first play after topics arrived.
    if (runCount(l.best)) out.lessons[id].best = runCount(l.best);
    // The tiers cleared and the endings found, kept from the first play after scenes could branch.
    const cleared = strings(l.cleared).filter((t) => TIER_ORDER.includes(t));
    if (cleared.length) out.lessons[id].cleared = cleared;
    const endings = strings(l.endings);
    if (endings.length) out.lessons[id].endings = endings;
  }
  const c = old.capstone && typeof old.capstone === 'object' ? old.capstone : {};
  out.capstone = { sittings: count(c.sittings), finished: count(c.finished) };
  const r = old.run;
  if (r && r.scene) {
    const st = sceneState(r.state);
    if (st && st.step !== 'done') {
      const selected = st.step === 'pick' && typeof r.selected === 'string' && scene.view(sceneByUnit(st.unit), st).options.some((o) => o.id === r.selected && !o.tried) ? r.selected : null;
      out.run = { scene: true, state: st, selected, startedAt: typeof r.startedAt === 'string' ? r.startedAt : null };
    }
  } else if (r && r.state && (r.phase === 'pick' || r.phase === 'coach') && sound(r.state)) {
    const idle = !!r.state.paused || !!r.state.ended;
    const ok = r.phase === 'coach' ? !!engine.compare(r.state) : !idle;
    if (ok) {
      const selected = r.phase === 'pick' && typeof r.selected === 'string' && engine.view(r.state).options.some((o) => o.id === r.selected && !o.tried) ? r.selected : null;
      out.run = { state: r.state, phase: r.phase, selected, startedAt: typeof r.startedAt === 'string' ? r.startedAt : null };
      if (r.phase === 'coach' && r.kept === r.state.path.length) out.run.kept = r.kept;
    }
  }
  return out;
}

// Version 2 (the generated lessons only) reads as version 3: nothing in it changes shape. Version 3 adds hand-written
// lessons: an open run or a finished run may carry scene: true, and lessons may hold "scene-<topic>-<id>" entries.
// A version 3 save from before there were topics holds "scene-<id>" for the first topic's lessons: every such id (in
// lessons, sessions, finished runs and the open run) is rewritten on load, so results and the streak carry over.
// Anything that is not version 1, 2 or 3, or cannot be read: null (the caller starts from the defaults).
export function migrate(old) {
  if (!old || typeof old !== 'object' || Array.isArray(old)) return null;
  if (old.v === 1) return fromV1(old);
  if (old.v === 2 || old.v === STORE_VERSION) return fromV2(old);
  return null;
}

function parse(raw) {
  try {
    if (!raw) return defaults();
    return migrate(JSON.parse(raw)) || defaults();
  } catch {
    return defaults();
  }
}
const isV1 = (raw) => { try { return !!raw && JSON.parse(raw).v === 1; } catch { return false; } };

function newSeed() {
  try {
    const a = new Uint32Array(1);
    globalThis.crypto.getRandomValues(a);
    return a[0];
  } catch {
    return (Date.now() ^ (Math.random() * 0x100000000)) >>> 0;
  }
}

export function createStore(storage, { seed = newSeed } = {}) {
  // `raw` is the text this store last read from or wrote to storage. When storage holds something else, another tab
  // has saved since, and that newer state is taken up before anything is changed here.
  let working = !!storage;   // false once storage has refused a read or a write
  function read() {
    if (!storage) return null;
    try { return storage.getItem(STORAGE_KEY); } catch { working = false; return null; }
  }
  if (storage) {
    // Some browsers hand out a storage that refuses every write (private windows, blocked site data). Find out now.
    try { storage.setItem(STORAGE_KEY + '-probe', '1'); storage.removeItem(STORAGE_KEY + '-probe'); } catch { working = false; }
  }
  let raw = read();
  let current = parse(raw);
  // Saved by the build before the lessons: keep the old text once, untouched, then save the new shape at once.
  function upgrade() {
    if (!storage || !working || !isV1(raw)) return;
    try {
      if (!storage.getItem(BACKUP_KEY)) storage.setItem(BACKUP_KEY, raw);
      const text = JSON.stringify(current);
      storage.setItem(STORAGE_KEY, text);
      raw = text;
    } catch { working = false; }
  }
  upgrade();
  const [tick, setTick] = createSignal(0);
  let n = 0;
  let opening = false; // true when the turn on screen was reached through play, not through a reload

  // Take up what another tab saved. Returns true when the state changed.
  function refresh() {
    if (!storage || !working) return false;
    const now = read();
    if (now === raw) return false;
    raw = now;
    current = parse(now);
    upgrade();
    return true;
  }

  function commit(next) {
    current = next;
    if (storage) {
      try {
        const text = JSON.stringify(current);
        storage.setItem(STORAGE_KEY, text);
        raw = text;
      } catch { working = false; /* full or blocked: keep working in memory */ }
    }
    setTick(++n);
  }
  // Reading the signal subscribes the caller. The value itself is the plain object, already current.
  const state = () => (tick(), current);
  const peek = () => current;
  // False when this browser is not keeping what the app saves.
  const persistent = () => (tick(), working);

  // Every change is applied to the newest saved state, so a tab that has been left open cannot write an old copy
  // over what another tab saved. A change that no longer fits that newer state is dropped.
  function update(fn) {
    const moved = refresh();
    const draft = clone(current);
    try { fn(draft); } catch (e) { if (moved) { setTick(++n); return; } throw e; }
    commit(draft);
  }

  // Another tab saved: show its state here too.
  function onStorage(e) {
    if (e && e.key !== null && e.key !== undefined && e.key !== STORAGE_KEY) return;
    if (refresh()) { opening = false; setTick(++n); }
  }
  if (storage && typeof window !== 'undefined' && window.addEventListener && storage === browserStorage()) {
    window.addEventListener('storage', onStorage);
    // A tab that was asleep, or came back from the back-forward cache, checks again when it is shown.
    window.addEventListener('pageshow', () => onStorage(null));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) onStorage(null); });
  }

  function reset() {
    try { if (storage) { storage.removeItem(STORAGE_KEY); storage.removeItem(OLD_KEY); storage.removeItem(BACKUP_KEY); } } catch { working = false; }
    raw = null;
    current = defaults();
    opening = false;
    setTick(++n);
  }

  // The capstone run that is waiting for its next sitting, if any.
  const waitingIn = (d) => { for (let i = d.runs.length - 1; i >= 0; i--) { const x = d.runs[i]; if (x.unit === 'capstone' && x.state.paused && !x.shelved) return x; } return null; };
  const waiting = () => (tick(), waitingIn(current));

  // Start a lesson or the capstone. The first time a lesson is ever started it is played in its home world, so a first
  // play is the same for everyone. After that the last Maya met in that unit is avoided.
  function startUnit(unitId, { now = new Date(), tier = 'learn' } = {}) {
    refresh();
    const sceneLesson = sceneByUnit(unitId);
    if (sceneLesson) {
      // A hand-written lesson, played at a tier. The order of the options changes from run to run.
      const run = scene.start(sceneLesson, seed(), { unit: unitOf(sceneLesson), tier });
      opening = true;
      update((d) => { d.run = { scene: true, state: run, selected: null, startedAt: now.toISOString() }; });
      return run.id;
    }
    const lesson = LESSON_IDS.includes(unitId);
    const seen = lesson ? current.lessons[unitId] : null;
    let avoid = seen ? seen.lastProfile : undefined;
    if (!lesson) { for (let i = current.runs.length - 1; i >= 0 && !avoid; i--) if (current.runs[i].unit === 'capstone') avoid = current.runs[i].state.world.profile; }
    // The replies the first screen showed on the last play of this unit: the new run opens on a different set where it can.
    let lastFirst = seen && Array.isArray(seen.lastFirst) ? seen.lastFirst : null;
    if (!lesson) { for (let i = current.runs.length - 1; i >= 0 && !lastFirst; i--) if (current.runs[i].unit === 'capstone') { try { lastFirst = engine.firstShown(current.runs[i].state); } catch { lastFirst = null; } break; } }
    const run = engine.createRun({ seed: seed(), unit: unitId, offer: current.settings.offer, first: lesson && !seen, avoidProfile: avoid || undefined, avoidFirst: lastFirst || undefined });
    opening = true;
    update((d) => {
      // A new capstone puts an unfinished one away. A lesson does not: a capstone waiting for its next sitting stays waiting.
      if (!lesson) for (const x of d.runs) if (x.state.paused) x.shelved = true;
      if (lesson) d.lessons[unitId] = { plays: 0, last: null, at: null, ...(d.lessons[unitId] || {}), lastProfile: run.world.profile, lastFirst: engine.firstShown(run) };
      d.run = { state: run, phase: 'pick', selected: null, startedAt: now.toISOString() };
    });
    return run.id;
  }

  function select(optionId) {
    refresh();
    const r = current.run;
    if (r && r.scene) {
      if (r.state.step !== 'pick' || r.selected === optionId) return;
      if (!scene.view(sceneByUnit(r.state.unit), r.state).options.some((o) => o.id === optionId && !o.tried)) return;
      update((d) => { d.run.selected = optionId; });
      return;
    }
    if (!r || r.phase !== 'pick' || r.selected === optionId) return;
    if (!engine.view(r.state).options.some((o) => o.id === optionId && !o.tried)) return;
    update((d) => { d.run.selected = optionId; });
  }

  function confirm() {
    refresh();
    const r = current.run;
    if (r && r.scene) {
      if (r.state.step !== 'pick' || !r.selected) return null;
      const lesson = sceneByUnit(r.state.unit);
      const after = scene.choose(lesson, r.state, r.selected);
      update((d) => { d.run.state = after; d.run.selected = null; });
      return [{ type: 'coach', ...scene.coach(lesson, after) }];
    }
    if (!r || r.phase !== 'pick' || !r.selected) return null;
    const { state: next, events } = engine.choose(r.state, r.selected);
    update((d) => { d.run.state = next; d.run.phase = 'coach'; d.run.selected = null; });
    return events;
  }

  // Take the last move back (only after a Costly one). The first pick stays on record inside the run.
  function retry() {
    refresh();
    const r = current.run;
    if (r && r.scene) {
      if (!scene.canRetry(r.state)) return false;
      const back = scene.retry(r.state);
      opening = false;
      update((d) => { d.run.state = back; d.run.selected = null; });
      return true;
    }
    if (!r || r.phase !== 'coach' || r.kept === r.state.path.length || !engine.canRetry(r.state)) return false;
    const back = engine.retry(r.state);
    opening = false;
    update((d) => { d.run.state = back; d.run.phase = 'pick'; d.run.selected = null; });
    return true;
  }

  // Keep a Costly move: the take-back is given up, and the coach may then show the other options and any hidden fact.
  function keep() {
    refresh();
    const r = current.run;
    if (r && r.scene) {
      if (!scene.canRetry(r.state)) return false;
      const kept = scene.keep(r.state);
      update((d) => { d.run.state = kept; });
      return true;
    }
    if (!r || r.phase !== 'coach' || !engine.canRetry(r.state)) return false;
    update((d) => { d.run.kept = d.run.state.path.length; });
    return true;
  }

  // Continue, or Finish. A finished lesson or sitting is recorded here, not at Confirm, so taking back the last move
  // never leaves a stale record.
  function next(now = new Date()) {
    refresh();
    const r = current.run;
    if (r && r.scene) return nextScene(r, now);
    if (!r || r.phase !== 'coach') return null;
    const st = r.state;
    if (!st.paused && !st.ended) {
      opening = true;
      update((d) => { d.run.phase = 'pick'; d.run.selected = null; delete d.run.kept; });
      return 'room';
    }
    const at = now.toISOString();
    const moves = engine.unitMoves(st);
    const lesson = LESSON_IDS.includes(st.unit);
    const sitting = lesson ? null : engine.sittingOf(st);
    update((d) => {
      d.sessions.push({ id: st.id + ':' + (sitting || 'lesson') + ':' + st.path.length, runId: st.id, unit: st.unit, sitting, day: dayOf(now), at, moves });
      if (d.sessions.length > MAX_SESSIONS) d.sessions = d.sessions.slice(-MAX_SESSIONS);
      if (lesson) {
        const c = { best: 0, fine: 0, costly: 0, total: moves.length };
        for (const m of moves) c[m.g] += 1;
        const was = d.lessons[st.unit] || { plays: 0 };
        // A lesson that a Costly first move ended at once is not "done": the card keeps its place on the path.
        const counted = moves.length >= 2;
        d.lessons[st.unit] = { plays: (was.plays || 0) + (counted ? 1 : 0), last: counted ? c : (was.last || null), lastProfile: st.world.profile, at: counted ? at : (was.at || null), ...(was.lastFirst ? { lastFirst: was.lastFirst } : {}) };
      } else {
        d.capstone.sittings += 1;
        if (st.ended) d.capstone.finished += 1;
      }
      d.runs = d.runs.filter((x) => x.id !== st.id);
      d.runs.push({ id: st.id, at, unit: st.unit, state: st, done: !!st.ended });
      // Oldest first out, but never the capstone that is waiting for its next sitting.
      while (d.runs.length > MAX_RUNS) { const i = d.runs.findIndex((x) => !(x.unit === 'capstone' && x.state.paused && !x.shelved)); d.runs.splice(i < 0 ? 0 : i, 1); }
      d.run = null;
    });
    return 'debrief';
  }

  // Live: your own words, graded by the AI coach. The scene follows the option it found closest.
  function sayOwn(optionId, said, ai) {
    refresh();
    const r = current.run;
    if (!r || !r.scene || r.state.tier !== 'live' || !['say', 'pick'].includes(r.state.step)) return null;
    const lesson = sceneByUnit(r.state.unit);
    const after = scene.sayOwn(lesson, r.state, optionId, said, ai);
    update((d) => { d.run.state = after; d.run.selected = null; });
    return [{ type: 'coach', ...scene.coach(lesson, after) }];
  }

  // Pressure: the clock ran out on the move on screen.
  function timeout() {
    refresh();
    const r = current.run;
    if (!r || !r.scene || !['say', 'pick'].includes(r.state.step) || r.state.tier !== 'pressure') return null;
    const lesson = sceneByUnit(r.state.unit);
    const after = scene.timeout(lesson, r.state);
    update((d) => { d.run.state = after; d.run.selected = null; });
    return [{ type: 'coach', ...scene.coach(lesson, after) }];
  }

  // A hand-written lesson: the options come up after the "say it out loud" step.
  function showOptions() {
    refresh();
    const r = current.run;
    if (!r || !r.scene || r.state.step !== 'say') return false;
    const shown = scene.show(r.state);
    update((d) => { d.run.state = shown; d.run.selected = null; });
    return true;
  }

  // Continue or Finish in a hand-written lesson. The finished lesson is recorded here: one session, with the first picks.
  function nextScene(r, now) {
    const st = r.state;
    if (st.step !== 'final') return null;
    const lesson = sceneByUnit(st.unit);
    const after = scene.next(lesson, st);
    if (after.step !== 'done') {
      opening = true;
      update((d) => { d.run.state = after; d.run.selected = null; });
      return 'room';
    }
    const at = now.toISOString();
    const moves = sceneMoves(lesson, after);
    const end = scene.ending(lesson, after);
    const db = scene.debrief(lesson, after);
    const today = dayOf(now);
    update((d) => {
      d.sessions.push({ id: after.id + ':lesson:' + moves.length, runId: after.id, unit: after.unit, sitting: null, day: today, at, moves, tier: after.tier });
      if (d.sessions.length > MAX_SESSIONS) d.sessions = d.sessions.slice(-MAX_SESSIONS);
      const c = { best: 0, fine: 0, costly: 0, total: moves.length };
      for (const m of moves) c[m.g] += 1;
      const was = d.lessons[after.unit] || { plays: 0 };
      // "best" is the best run so far: the highest share of Best first picks. A save from before it was kept has only "last".
      d.lessons[after.unit] = { plays: (was.plays || 0) + 1, last: c, lastProfile: null, at, best: betterRun(runCount(was.best) || runCount(was.last), { best: c.best, total: c.total }) };
      const cleared = strings(was.cleared);
      if (clearsTier(after.tier, end, db.won, db.total) && !cleared.includes(after.tier)) cleared.push(after.tier);
      if (cleared.length) d.lessons[after.unit].cleared = TIER_ORDER.filter((t) => cleared.includes(t));
      const endings = strings(was.endings);
      if (end && end.id && !endings.includes(end.id)) endings.push(end.id);
      if (endings.length) d.lessons[after.unit].endings = endings;
      // Every move reached goes into the review queue: a miss comes back today, a Best pick later.
      if (!d.review) d.review = {};
      for (const m of scene.firstPicks(lesson, after)) {
        const key = reviewKey(after.unit, m.move);
        d.review[key] = reviewStep(d.review[key], m.grade === 'best', today);
      }
      const keys = Object.keys(d.review);
      if (keys.length > MAX_REVIEW) for (const k of keys.slice(0, keys.length - MAX_REVIEW)) delete d.review[k];
      d.runs = d.runs.filter((x) => x.id !== after.id);
      d.runs.push({ id: after.id, at, unit: after.unit, scene: true, state: after, done: true });
      while (d.runs.length > MAX_RUNS) { const i = d.runs.findIndex((x) => !(x.unit === 'capstone' && x.state.paused && !x.shelved)); d.runs.splice(i < 0 ? 0 : i, 1); }
      d.run = null;
    });
    return 'debrief';
  }

  function continueCapstone(runId, now = new Date()) {
    refresh();
    const entry = current.runs.find((x) => x.id === runId);
    if (current.run || !entry || entry.unit !== 'capstone' || !entry.state.paused) return false;
    const resumed = engine.resume(entry.state);
    opening = true;
    update((d) => {
      const e = d.runs.find((x) => x.id === runId);
      if (e) delete e.shelved;
      d.run = { state: resumed, phase: 'pick', selected: null, startedAt: now.toISOString() };
    });
    return true;
  }

  function abandonRun() {
    refresh();
    if (!current.run) return;
    update((d) => { d.run = null; });
  }

  // Put away whatever is unfinished: the run on screen, and a capstone waiting for its next sitting. Finished sessions,
  // the streak and the skills are untouched.
  function shelve() {
    refresh();
    if (!current.run && !current.runs.some((x) => x.state.paused && !x.shelved)) return;
    update((d) => { d.run = null; for (const x of d.runs) if (x.state.paused) x.shelved = true; });
  }

  function addPocket(line) {
    refresh();
    if (!line || current.pocket.includes(line) || current.pocket.length >= MAX_POCKET) return false;
    update((d) => { d.pocket.push(line); });
    return true;
  }

  // For the voice hook: true once for a turn that was reached by playing.
  function takeOpening() {
    const was = opening;
    opening = false;
    return was;
  }

  // A practice drill finished: count it, keep the best score, and move each item through the review queue.
  function recordDrill(kind, { score = 0, items = [] } = {}, now = new Date()) {
    refresh();
    const today = dayOf(now);
    update((d) => {
      if (!d.drills) d.drills = {};
      if (!d.review) d.review = {};
      const was = d.drills[kind] || { plays: 0, best: 0 };
      d.drills[kind] = { plays: was.plays + 1, best: Math.max(was.best, count(score)) };
      for (const it of items) if (it && typeof it.key === 'string' && it.key.includes('|')) d.review[it.key] = reviewStep(d.review[it.key], !!it.right, today);
    });
  }

  return { state, peek, persistent, update, reset, startUnit, showOptions, select, confirm, retry, keep, next, timeout, sayOwn, continueCapstone, abandonRun, shelve, waiting, addPocket, takeOpening, recordDrill };
}

let found;
function browserStorage() {
  if (found !== undefined) return found;
  try { found = globalThis.localStorage || null; } catch { found = null; }
  return found;
}

export const store = createStore(browserStorage());
export const POCKET_MAX = MAX_POCKET;
