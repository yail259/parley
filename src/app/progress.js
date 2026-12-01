// What the home screen and a topic page say about progress. Everything here is pure and read from the saved state:
// nothing is stored twice. `topics` is topicList() from lessons.js.
import { topicOfUnitId } from './lessons.js';

const record = (state, unitId) => { const l = state && state.lessons ? state.lessons[unitId] : null; return l && l.plays > 0 ? l : null; };
const valid = (c) => !!c && Number.isFinite(c.best) && Number.isFinite(c.total) && c.total > 0;

// One lesson: has it been played, and how its best run went (Best first picks of its moves).
// A save from before best runs were kept only knows the last run, so that stands in.
export function lessonResult(state, unitId) {
  const l = record(state, unitId);
  if (!l) return { played: false, plays: 0, best: null };
  const run = valid(l.best) ? l.best : valid(l.last) ? l.last : null;
  return { played: true, plays: l.plays, best: run ? { best: Math.min(run.best, run.total), total: run.total } : null };
}

// One topic: lessons done of how many, and Best first picks (from each lesson's best run) of all its moves.
export function topicStats(state, topic) {
  let done = 0, best = 0, moves = 0;
  for (const l of topic.lessons) {
    const total = Array.isArray(l.moves) ? l.moves[l.moves.length - 1] : l.moves;
    moves += total;
    const r = lessonResult(state, l.id);
    if (!r.played) continue;
    done += 1;
    if (r.best) best += Math.min(r.best.best, total);
  }
  const of = topic.lessons.length;
  return { done, of, best, moves, ratio: of ? done / of : 0, next: topic.lessons.find((l) => !lessonResult(state, l.id).played) || null };
}

// The topic played last: the run that is open, else the last finished session, else none.
export function lastTopic(state, topics) {
  const has = (id) => topics.some((t) => t.id === id);
  if (state.run && state.run.state && typeof state.run.state.unit === 'string') { const t = topicOfUnitId(state.run.state.unit); if (has(t)) return t; }
  const s = state.sessions || [];
  for (let i = s.length - 1; i >= 0; i--) {
    if (!s[i] || typeof s[i].unit !== 'string' || s[i].unit === 'old') continue;
    const t = topicOfUnitId(s[i].unit);
    if (has(t)) return t;
  }
  return null;
}

// What to do next, for the one big card on home.
//   resume  a run is open: go back to it
//   next    the first lesson not done yet, in the topic played last, else in the first topic that has one
//   replay  everything is done: the lesson with the lowest best run (the earliest on a tie)
// `first` is true when nothing has ever been finished.
export function nextUp(state, topics) {
  const first = !(state.sessions || []).length && !Object.values(state.lessons || {}).some((l) => l && l.plays > 0);
  const find = (unitId) => { for (const t of topics) { const l = t.lessons.find((x) => x.id === unitId); if (l) return { topic: t, lesson: l }; } return null; };
  if (state.run && state.run.state) {
    const at = find(state.run.state.unit);
    return { kind: 'resume', first: false, topic: at ? at.topic : null, lesson: at ? at.lesson : null, unit: state.run.state.unit };
  }
  const last = lastTopic(state, topics);
  const order = [...topics.filter((t) => t.id === last), ...topics.filter((t) => t.id !== last)];
  for (const t of order) {
    const l = t.lessons.find((x) => !lessonResult(state, x.id).played);
    if (l) return { kind: 'next', first, topic: t, lesson: l, unit: l.id };
  }
  let low = null;
  for (const t of topics) for (const l of t.lessons) {
    const r = lessonResult(state, l.id);
    const score = r.best ? r.best.best / r.best.total : 0;
    if (!low || score < low.score - 1e-9) low = { score, topic: t, lesson: l };
  }
  return low ? { kind: 'replay', first: false, topic: low.topic, lesson: low.lesson, unit: low.lesson.id } : null;
}

// The better of two run counts ({ best, total }): the higher share of Best first picks.
export function betterRun(a, b) {
  if (!valid(a)) return valid(b) ? b : null;
  if (!valid(b)) return a;
  return b.best / b.total > a.best / a.total ? b : a;
}
