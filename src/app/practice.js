// The practice formats: short drills built from the lessons themselves. Pure: every function takes the lessons, the
// saved state and a random source, so a test can fix all three.
//
//   quick   60 seconds of single moves: their line, four replies, pick fast. Moves you missed come first.
//   slip    a whole conversation where one of your lines went wrong. Find it.
//   fix     a costly line in context. Write your own fix, then compare it with the Best line.
//   side    what does the other person need? Questions from each lesson's otherSide.
import { walk, opening, moveId, indexOf } from '../scenes/engine.js';
import { unitOf, sceneByUnit } from '../scenes/index.js';
import { reviewKey } from './store.js';

export const KINDS = ['quick', 'slip', 'fix', 'side'];
export const QUICK_SECONDS = 60;
const best = (move) => move.options.find((o) => o.grade === 'best');
// A line that continues a lead-in starts in lower case. On its own it needs a capital.
const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, rand) {
  const a = list.slice();
  for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; }
  return a;
}

// The lessons drills may draw on: the ones played, or every lesson when none has been played yet. Uploaded scenarios too.
export function pool(lessons, state) {
  const played = lessons.filter((l) => { const r = state && state.lessons && state.lessons[unitOf(l)]; return r && r.plays > 0; });
  return played.length ? played : lessons;
}

// A move as a card: what they say (the common line, with the scene), and the four replies.
function card(lesson, i, rand) {
  const move = lesson.moves[i];
  const lead = opening(lesson, i, null, -1);
  return {
    key: reviewKey(unitOf(lesson), moveId(lesson, i)), title: lesson.title, speaker: lead.speaker,
    scene: move.scene || null, text: cap(lead.text) || move.wins, wins: move.wins,
    options: shuffle(move.options, rand).map((o) => ({ id: o.id, text: o.say, grade: o.grade, approach: o.approach, other: o.other, notHonest: o.honest === false })),
  };
}

// Moves whose review is due today or earlier, most overdue first.
export function dueKeys(state, today) {
  return Object.entries((state && state.review) || {}).filter(([, v]) => v.due <= today).sort((a, b) => (a[1].due < b[1].due ? -1 : a[1].due > b[1].due ? 1 : a[1].box - b[1].box)).map(([k]) => k);
}
function fromKey(key) {
  const [unit, mid] = key.split('|');
  const lesson = sceneByUnit(unit);
  const i = lesson ? indexOf(lesson, mid) : -1;
  return i >= 0 ? { lesson, i } : null;
}

// Quick: due moves first, then random moves from the pool. Moves with no line of their own (only lead-ins) are skipped.
export function quickDeck(lessons, state, today, rand, n = 30) {
  const seen = new Set();
  const out = [];
  const add = (lesson, i) => {
    const key = reviewKey(unitOf(lesson), moveId(lesson, i));
    if (seen.has(key) || !lesson.moves[i].maya) return;
    seen.add(key);
    out.push(card(lesson, i, rand));
  };
  for (const k of dueKeys(state, today)) { const at = fromKey(k); if (at) add(at.lesson, at.i); }
  const all = shuffle(pool(lessons, state).flatMap((l) => l.moves.map((_, i) => [l, i])), rand);
  for (const [l, i] of all) { if (out.length >= n) break; add(l, i); }
  return out.slice(0, n);
}

// Slip: Best all the way, except one move where a Costly line was said. The conversation follows that slip, so what
// comes after it changes too. Returns the transcript and which of your lines was the slip.
export function slipCase(lessons, state, rand) {
  const list = shuffle(pool(lessons, state), rand);
  for (const lesson of list) {
    const main = walk(lesson, (move) => best(move).id);
    if (main.steps.length < 3) continue;
    // The slip comes after the first move, so there is context, and not on the last, so it has consequences.
    const at = 1 + Math.floor(rand() * Math.max(1, main.steps.length - 2));
    const costly = lesson.moves[main.steps[at].i].options.filter((o) => o.grade === 'costly');
    if (!costly.length) continue;
    const slip = costly[Math.floor(rand() * costly.length)];
    const run = walk(lesson, (move, k) => (k === at ? slip.id : best(move).id));
    const lines = run.steps.map((s, k) => {
      const o = lesson.moves[s.i].options.find((x) => x.id === s.id);
      return { k, scene: s.lead.scene, grey: s.lead.grey, speaker: s.lead.speaker, them: s.lead.text, you: o.say, reply: o.reply };
    });
    const bestHere = best(lesson.moves[run.steps[at].i]);
    return {
      title: lesson.title, lesson, lines, slip: at,
      key: reviewKey(unitOf(lesson), moveId(lesson, run.steps[at].i)),
      why: slip.note, approach: slip.approach, better: bestHere.say, ending: run.ending,
    };
  }
  return null;
}

// Fix: a Costly line in context.
export function fixCases(lessons, state, rand, n = 3) {
  const all = [];
  for (const lesson of pool(lessons, state)) lesson.moves.forEach((move, i) => {
    if (!move.maya) return;
    for (const o of move.options) if (o.grade === 'costly') all.push({ lesson, i, o });
  });
  return shuffle(all, rand).slice(0, n).map(({ lesson, i, o }) => {
    const move = lesson.moves[i];
    const b = best(move);
    const lead = opening(lesson, i, null, -1);
    return {
      key: reviewKey(unitOf(lesson), moveId(lesson, i)), lesson, i, title: lesson.title, speaker: lead.speaker, scene: move.scene || null, them: cap(lead.text),
      costly: o.say, costlyNote: o.note, costlyName: o.approach, reply: o.reply,
      better: b.say, betterNote: b.note, betterName: b.approach,
    };
  });
}

// Side: questions about what the other person needs.
export function sideQuestions(lessons, state, rand, n = 5) {
  const all = [];
  for (const lesson of pool(lessons, state)) for (const q of lesson.otherSide || []) {
    const i = indexOf(lesson, q.move);
    if (i < 0) continue;
    const lead = opening(lesson, i, null, -1);
    all.push({ title: lesson.title, speaker: lead.speaker, them: cap(lead.text), ask: q.ask, options: shuffle(q.options, rand) });
  }
  return shuffle(all, rand).slice(0, n);
}
export const hasSide = (lessons) => lessons.some((l) => Array.isArray(l.otherSide) && l.otherSide.length);
