// Internal core of the salary engine: loads the model, replays a run, and turns model objects into player-facing ones.
// Other steps import index.js only.
import * as E from './model/engine.js';
import './model/m1.js';
import './model/m2.js';
import './model/m3.js';
import { APPROACHES } from './model/approaches.js';
import { LESSONS, CAPSTONE } from './model/lessons.js';
import { mulberry32, hash32 } from './rng.js';
import { capOptions } from './cap.js';
import { chapterOf, stageOf, sceneOf } from './stage.js';

export { E, APPROACHES, LESSONS, CAPSTONE };
export const { TURNS, LINES, ORDER } = E;
export const ROLE = { Maya: 'your manager', Renee: 'talent partner at Halden' };
export const isGood = (v) => v === 'strong' || v === 'recovery';
export const LESSON = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const KIND_OF = Object.fromEntries(APPROACHES.map((a) => [a.name, a.kind]));

// Every distinct option, by id (an option can sit in more than one turn).
export const OPTS = {};
for (const id of ORDER) for (const o of TURNS[id].opts) if (!OPTS[o.id]) OPTS[o.id] = o;

// What the option says in this state. Same rule as check/enum.mjs.
export function optText(o, s) {
  let t = (o.textN && (s.mode === 'nooffer' || (o.untold && !E.told(s)))) ? o.textN : o.text;
  if (typeof t === 'function') t = t(s);
  return E.fill(s, t);
}

// Counterpart lines are fixed strings with a stable id. They are never filled or edited.
export function lineOf(id) {
  const l = LINES[id];
  return { lineId: id, speaker: l.who, role: ROLE[l.who], text: l.text };
}

// The approach of an option in a state: its name and whether it is a skill or an instinct.
export function approachOf(o, s) {
  const name = E.approachOf(o, s) || '';
  return { name, kind: KIND_OF[name] || 'instinct' };
}

// The options a state offers: all of them, their verdicts, and the (at most four) shown, in screen order.
// The order is seeded by (seed, move number), so taking a move back shows the same order again.
export function offered(seed, n, s) {
  const all = E.options(s);
  const verdicts = all.map((o) => E.verdictOf(o, s));
  const rand = mulberry32(hash32(seed, n));
  const shown = capOptions(all, verdicts, all.map((o) => o.twin), rand);
  return { all, verdicts, shown };
}

export const worldKey = (w) => w.profile + '/' + w.variant + '/' + w.slip + '/' + w.mode;
export const startState = (w) => E.newState(w.profile, w.variant, w.slip, w.mode);

// The state a unit starts from: a new game, with the lesson's fixed history played through the model.
const entryMemo = new Map();
function entryOf(world, entry) {
  const ids = entry || [];
  const key = worldKey(world) + '|' + ids.join(',');
  const hit = entryMemo.get(key);
  if (hit) return hit;
  let s = startState(world), replies = [], stageId = '', tomFigure = 0;
  for (const id of ids) {
    stageId = stageOf(s).id;
    if (s.turn === 'T9') tomFigure = E.fig(s);   // the figure Maya brought back from Tom, as she said it
    if (s.turn === 'END') throw new Error('salary run cannot be replayed: the entry history ends the run');
    const o = E.options(s).find((x) => x.id === id);
    if (!o) throw new Error('salary run cannot be replayed: entry move ' + id + ' is not on offer');
    const r = E.step(s, o);
    s = r.state; replies = r.replies;
  }
  // The player did not see the entry history, so no setup fact counts as shown yet.
  const out = { s: E.fresh(s), replies, stageId, tomFigure };
  if (entryMemo.size >= 64) entryMemo.delete(entryMemo.keys().next().value);
  entryMemo.set(key, out);
  return out;
}
export const entryState = (world, entry) => entryOf(world, entry).s;
// What she said in reply to the last move of the entry history.
export const entryReplies = (world, entry) => entryOf(world, entry).replies;
// The scene the last hidden move was made in, and Tom's figure if the history passed it (0 if not).
export const entryInfo = (world, entry) => { const e = entryOf(world, entry); return { stageId: e.stageId, tomFigure: e.tomFigure }; };

// ---------- replay ----------
// A run is its seed, its hidden world, its entry history and the option ids chosen. Everything else is rebuilt from those,
// so nothing can drift. Results are remembered by (seed, world, entry, path); the functions stay pure.
const memo = new Map();
const MEMO_MAX = 96;
function stepsFor(seed, world, entry, path, n) {
  if (n === 0) return [];
  const key = seed + '|' + worldKey(world) + '|' + (entry || []).join(',') + '|' + path.slice(0, n).join(',');
  const hit = memo.get(key);
  if (hit) return hit;
  const before = stepsFor(seed, world, entry, path, n - 1);
  const last = before[before.length - 1];
  const pre = last ? last.post : entryState(world, entry);
  const out = before.concat([stepAt(seed, n, pre, path[n - 1], last)]);
  if (memo.size >= MEMO_MAX) memo.delete(memo.keys().next().value);
  memo.set(key, out);
  return out;
}

// One move, made in state `pre` as move number n (from 1). `last` is the step before it, if any.
export function stepAt(seed, n, pre, optionId, last) {
  const turn = TURNS[pre.turn];
  if (!turn) throw new Error('salary run cannot be replayed: it has already ended');
  const off = offered(seed, n - 1, pre);
  const o = off.all.find((x) => x.id === optionId);
  if (!o) throw new Error('salary run cannot be replayed: option ' + optionId + ' is not on offer');
  const intro = turn.intro(pre);
  const r = E.step(pre, o);
  const all = E.gradesOn(pre);
  const grades = off.shown.map((x) => all.find((g) => g.o === x));
  const mine = grades.find((g) => g.o === o) || all.find((g) => g.o === o);
  return {
    n, turn: pre.turn, chapter: chapterOf(pre.turn), stage: stageOf(pre),
    scene: sceneOf(pre, last ? { turn: last.turn, replies: last.replies.length } : null, intro.length),
    intro, pre, post: r.state, option: o, verdict: r.verdict, grade: mine.grade, notHonest: mine.notHonest, replies: r.replies,
    grades, shown: off.shown.map((x) => x.id),
  };
}
export const replay = (run) => stepsFor(run.seed, run.world, run.entry, run.path, run.path.length);
