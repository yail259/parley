// The checks for a lesson that branches, shared by the lesson linter (scripts/render-scenes.mjs) and by the reader of
// uploaded scenario files (scenario.js). treeLint(lesson, bad) calls bad(message) once for each problem.
import { allPaths, moveId, indexOf } from './engine.js';

const text = (x) => typeof x === 'string' && x.trim() !== '';
const words = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
export const TONES = ['great', 'good', 'mixed', 'bad'];
export const TREE_LIMITS = { endings: [3, 6], path: 9, bestLongest: 0.5 };
const isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

// A lesson that branches: every move named and reachable, every pick going somewhere real, every path ending, every
// ending reachable, and a lead-in (or a common line) for every way into a move.
export function treeLint(lesson, bad) {
  const ids = lesson.moves.map((m, i) => m && m.id);
  ids.forEach((id, i) => { if (!text(id)) bad('move ' + (i + 1) + ': a lesson that branches needs an id on every move'); });
  if (new Set(ids).size !== ids.length) bad('two moves share an id');
  if (lesson.start !== undefined && indexOf(lesson, lesson.start) < 0) bad('start names no move: ' + lesson.start);
  const meters = Array.isArray(lesson.meters) ? lesson.meters : [];
  if (lesson.meters !== undefined && !Array.isArray(lesson.meters)) bad('meters must be a list');
  for (const m of meters) if (!isMap(m) || !text(m.id) || !text(m.label) || !Number.isFinite(m.start ?? 0)) bad('every meter needs id, label and a number start');
  const meterIds = meters.map((m) => m && m.id);
  const endings = Array.isArray(lesson.endings) ? lesson.endings : [];
  if (endings.length < TREE_LIMITS.endings[0] || endings.length > TREE_LIMITS.endings[1]) bad('a lesson that branches needs ' + TREE_LIMITS.endings[0] + ' to ' + TREE_LIMITS.endings[1] + ' endings (it has ' + endings.length + ')');
  const endIds = endings.map((e) => e && e.id);
  if (new Set(endIds).size !== endIds.length) bad('two endings share an id');
  for (const e of endings) {
    if (!isMap(e)) { bad('an ending is not an object'); continue; }
    const w = 'ending ' + e.id;
    if (!text(e.id) || !text(e.title) || !text(e.text)) bad(w + ': needs id, title and text');
    if (!TONES.includes(e.tone)) bad(w + ': tone must be one of ' + TONES.join(', '));
    if (words(e.title) > 10) bad(w + ': title is ' + words(e.title) + ' words (at most 10)');
    if (words(e.text) > 45) bad(w + ': text is ' + words(e.text) + ' words (at most 45)');
    checkWhen(e.when, w, meterIds, bad);
  }
  if (endings.length && endings[endings.length - 1].when) bad('the last ending must have no when: it is where every other run ends');
  if (!endings.some((e) => e.tone === 'great')) bad('at least one ending must be great');
  if (!endings.some((e) => e.tone === 'bad')) bad('at least one ending must be bad');
  const target = (to) => to === 'end' || indexOf(lesson, to) >= 0 || endIds.includes(to);
  lesson.moves.forEach((move, i) => {
    const m = 'move ' + (i + 1) + ' (' + move.id + ')';
    if (move.next !== undefined) {
      if (!Array.isArray(move.next) || !move.next.length) bad(m + ': next must be a list of { when, to }');
      else for (const n of move.next) { if (!isMap(n) || !target(n.to)) bad(m + ': next goes nowhere: ' + JSON.stringify(n && n.to)); else checkWhen(n.when, m + ' next', meterIds, bad); }
    }
    for (const o of move.options || []) {
      const w = m + ' option ' + o.id;
      if (o.to !== undefined && !target(o.to)) bad(w + ': to names nothing: ' + o.to);
      if (o.ends !== undefined && !endIds.includes(o.ends)) bad(w + ': ends must name an ending');
      if (o.fx !== undefined) { if (!isMap(o.fx)) bad(w + ': fx must be a map'); else for (const [k, v] of Object.entries(o.fx)) { if (!meterIds.includes(k)) bad(w + ': fx names no meter: ' + k); if (!Number.isInteger(v)) bad(w + ': fx ' + k + ' must be a whole number'); } }
      if (o.set !== undefined && !(Array.isArray(o.set) && o.set.every(text))) bad(w + ': set must be a list of flag names');
    }
  });
  if (lesson.otherSide !== undefined) {
    if (!Array.isArray(lesson.otherSide) || !lesson.otherSide.length) bad('otherSide must be a list');
    else lesson.otherSide.forEach((q, k) => {
      const w = 'otherSide ' + (k + 1);
      if (!isMap(q) || indexOf(lesson, q.move) < 0) { bad(w + ': move names no move'); return; }
      if (!text(q.ask)) bad(w + ': ask is missing');
      const os = Array.isArray(q.options) ? q.options : [];
      if (os.length !== 3) bad(w + ': needs three options');
      if (os.filter((o) => o && o.right === true).length !== 1) bad(w + ': exactly one option must be right');
      for (const o of os) if (!o || !text(o.text) || !text(o.why)) bad(w + ': every option needs text and why');
      for (const o of os) if (o && words(o.text) > 20) bad(w + ': an option is ' + words(o.text) + ' words (at most 20)');
    });
  }
  // Walk every path.
  let paths = [];
  try { paths = allPaths(lesson); } catch (e) { bad('the tree cannot be walked: ' + e.message); return; }
  if (paths.capped) { bad('the tree has more than ' + paths.length + ' paths: too many to check. Rejoin branches sooner'); return; }
  const reached = new Set();
  const endsHit = new Set();
  const into = new Map();   // move index -> Set of "<from move id>.<option id>"
  for (const p of paths) {
    if (p.end.loop !== undefined) { bad('a path goes round in a loop, back to ' + moveId(lesson, p.end.loop)); continue; }
    if (p.steps.length > TREE_LIMITS.path) bad('a path is ' + p.steps.length + ' moves long (at most ' + TREE_LIMITS.path + ')');
    if (!p.end.ending) bad('a path ends with no ending: ' + p.steps.map((s) => moveId(lesson, s.i) + s.id).join(' '));
    else endsHit.add(p.end.ending.id);
    p.steps.forEach((s, k) => {
      reached.add(s.i);
      if (k > 0) { const prev = p.steps[k - 1]; if (!into.has(s.i)) into.set(s.i, new Set()); into.get(s.i).add(moveId(lesson, prev.i) + '.' + prev.id); }
    });
  }
  lesson.moves.forEach((mv, i) => { if (!reached.has(i)) bad('move ' + (i + 1) + ' (' + mv.id + ') is never reached'); });
  for (const e of endIds) if (!endsHit.has(e)) bad('ending ' + e + ' is never reached');
  // Lead-ins: every way in is covered when the move has no common line; keys may be qualified "<move>.<option>".
  lesson.moves.forEach((mv, i) => {
    const m = 'move ' + (i + 1) + ' (' + mv.id + ')';
    const ways = into.get(i) || new Set();
    const leads = isMap(mv.leadIns) ? mv.leadIns : {};
    if (!ways.size && Object.keys(leads).length) bad(m + ': the first move cannot have lead-ins');
    const froms = new Set([...ways].map((w) => w.split('.')[0]));
    for (const k of Object.keys(leads)) {
      const v = leads[k];
      if (!(text(v) || (isMap(v) && text(v.grey) && text(v.say)) || (isMap(v) && text(v.say)))) bad(m + ': the lead-in "' + k + '" must be a line, or { grey, say }');
      if (k.includes('.')) { if (!ways.has(k)) bad(m + ': the lead-in "' + k + '" matches no way into this move'); }
      else {
        if (froms.size > 1) bad(m + ': more than one move leads here, so the lead-in "' + k + '" must say which: "<move id>.' + k + '"');
        else if (![...ways].some((w) => w.endsWith('.' + k))) bad(m + ': the lead-in "' + k + '" matches no way into this move');
      }
    }
    if (!text(mv.maya)) for (const w of ways) if (!Object.hasOwn(leads, w) && !Object.hasOwn(leads, w.split('.')[1])) bad(m + ': after ' + w + ' there is nothing to answer');
  });
  // No tell: the Best line is the longest of its move in at most half the moves.
  const longest = lesson.moves.filter((mv) => { const b = mv.options.find((o) => o.grade === 'best'); return b && mv.options.every((o) => words(o.say) <= words(b.say)); }).length;
  if (longest > Math.ceil(lesson.moves.length * TREE_LIMITS.bestLongest)) bad('the Best line is the longest on ' + longest + ' of ' + lesson.moves.length + ' moves (at most half): length gives it away');
}

function checkWhen(when, w, meterIds, bad) {
  if (when === undefined) return;
  if (!isMap(when)) { bad(w + ': when must be { min, max, has, lacks }'); return; }
  for (const k of Object.keys(when)) if (!['min', 'max', 'has', 'lacks'].includes(k)) bad(w + ': when has an unknown key ' + k);
  for (const k of ['min', 'max']) if (when[k] !== undefined) { if (!isMap(when[k])) bad(w + ': when.' + k + ' must be a map'); else for (const [id, v] of Object.entries(when[k])) { if (!meterIds.includes(id)) bad(w + ': when.' + k + ' names no meter: ' + id); if (!Number.isFinite(v)) bad(w + ': when.' + k + '.' + id + ' must be a number'); } }
  for (const k of ['has', 'lacks']) if (when[k] !== undefined && !(Array.isArray(when[k]) && when[k].every(text))) bad(w + ': when.' + k + ' must be a list of flags');
}

