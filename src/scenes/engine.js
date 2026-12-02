// The scene engine: plays one hand-written lesson (src/scenes/<topic>/lessonN.js).
// Everything here is pure. Nothing reads the clock, Math.random, localStorage or the DOM. A run is plain JSON.
//
// A lesson is either a line (moves in order, as the first lessons were written) or a tree:
//   move.id                      a name for the move, so options can point at it
//   option.to                    the id of the move this pick leads to, or 'end'
//   option.ends                  the id of an ending (or, in older files, a result line): keeping it ends the scene
//   option.fx                    what the pick does to the lesson's meters, like { trust: 1, leverage: -1 }
//   option.set                   flags the pick sets, like ['anchored-low']
//   move.next                    where to go when the pick names nowhere: [{ when, to }], the first that matches
//   lesson.meters                [{ id, label, start }]: what the scene keeps track of
//   lesson.endings               [{ id, when, tone, title, text }]: the first whose `when` matches is how it ends
//   when                         { min: { trust: 2 }, max: { leverage: 0 }, has: ['flag'], lacks: ['flag'] }
// A pick that names nowhere, on a move with no `next`, goes to the move after it in the file, and after the last move
// the scene ends. So a lesson written as a line plays exactly as before.
//
// A run is played at one of three tiers:
//   learn     the coach speaks after every move, and a pick that is not Best can be tried again
//   practice  no take-backs and no coach until the end: the scene follows your first pick
//   pressure  as practice, against the clock (the screen keeps the time and calls timeout() when it runs out)
//   live      you say your own line; the AI coach (a server, for friends only) says which option it is closest to and
//             grades it. sayOwn() records your words and the coach's verdict; the scene follows the closest option.
//
//   start(lesson, seed, { unit, tier }) -> run       the first move, at the "say it out loud" step
//   view(lesson, run)                                what is on screen now
//   show(run)                                        say -> pick
//   choose(lesson, run, optionId)                    pick -> final (Best, any pick above learn) or hold
//   timeout(lesson, run)                             pick -> final: the clock ran out, and you froze
//   retry(run), keep(run)                            hold -> pick, hold -> final (learn only)
//   next(lesson, run)                                final -> the next move's say step, or done
//   coach(lesson, run), rows(lesson, run)            the coach sheet, and the conversation so far
//   debrief(lesson, run), moves(lesson, run)         the debrief, and every move for the review
//   firstPicks(lesson, run), ending(lesson, run)     what counts, and how it ended
//   meters(lesson, run)                              the meters and flags after the moves settled so far
//   serialise(run), resume(lesson, data)
//
// run = { v, id, unit, lesson, seed, tier, at, path, step, picks: [{ first, final, tries?, timedOut? }] }
//   path   the index of every move reached, in order. picks[k] is the pick at path[k]. at is always the last of path.
export const SCENE_VERSION = 2;
export const STEPS = ['say', 'pick', 'hold', 'final', 'done'];
export const TIERS = ['learn', 'practice', 'pressure', 'live'];
export const SAID_MAX = 400;
export const SAY_PROMPT = 'What would you say?';
export const SAY_ALOUD = 'Say it out loud.';
export const PICK_PROMPT = 'Pick the one closest to what you said.';
export const DEFAULT_SPEAKER = 'Maya';
export const PRESSURE_SECONDS = 20;
const WORTH = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n) => WORTH[n] || String(n);

// ---------- seeded order ----------
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// The order the options of move i are shown in, for this run. The same after a reload, since it comes from the seed.
export function order(lesson, run, i) {
  const ids = lesson.moves[i].options.map((o) => o.id);
  const rand = mulberry32(((run.seed >>> 0) ^ Math.imul(i + 1, 0x9E3779B1)) >>> 0);
  for (let k = ids.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [ids[k], ids[j]] = [ids[j], ids[k]];
  }
  return ids;
}

// ---------- reading the lesson ----------
const optOf = (lesson, i, id) => (lesson.moves[i] ? lesson.moves[i].options.find((o) => o.id === id) || null : null);
const bestOf = (move) => move.options.find((o) => o.grade === 'best') || null;
const notHonest = (o) => o.honest === false;
const speakerOf = (move) => move.speaker || DEFAULT_SPEAKER;
const triedOf = (p) => (p ? [p.first, ...(Array.isArray(p.tries) ? p.tries : [])] : []);
const lastTried = (p) => { const t = triedOf(p); return t[t.length - 1]; };
export const moveId = (lesson, i) => (lesson.moves[i] && lesson.moves[i].id) || String(i + 1);
export const indexOf = (lesson, id) => lesson.moves.findIndex((m, i) => moveId(lesson, i) === String(id));
const endingById = (lesson, id) => (Array.isArray(lesson.endings) ? lesson.endings.find((e) => e.id === id) || null : null);
// True when a lesson branches or keeps score: it is then read as a tree.
export const isTree = (lesson) => !!lesson && (Array.isArray(lesson.endings) || Array.isArray(lesson.meters) || lesson.moves.some((m) => m.next || m.options.some((o) => o.to || o.fx || o.set)));
const tierOf = (run) => (TIERS.includes(run && run.tier) ? run.tier : 'learn');
const startIndex = (lesson) => (lesson.start ? Math.max(0, indexOf(lesson, lesson.start)) : 0);

// ---------- meters, flags and conditions ----------
function stateAfter(lesson, picks, path, upto = picks.length) {
  const meters = {};
  for (const m of lesson.meters || []) meters[m.id] = Number(m.start) || 0;
  const flags = [];
  for (let k = 0; k < upto; k++) {
    const p = picks[k];
    if (!p || !p.final) continue;
    const o = optOf(lesson, path[k], p.final);
    if (!o) continue;
    for (const [key, d] of Object.entries(o.fx || {})) meters[key] = (meters[key] || 0) + (Number(d) || 0);
    for (const f of o.set || []) if (!flags.includes(f)) flags.push(f);
  }
  return { meters, flags };
}
export function matches(when, st) {
  if (!when) return true;
  for (const [k, v] of Object.entries(when.min || {})) if ((st.meters[k] || 0) < v) return false;
  for (const [k, v] of Object.entries(when.max || {})) if ((st.meters[k] || 0) > v) return false;
  for (const f of when.has || []) if (!st.flags.includes(f)) return false;
  for (const f of when.lacks || []) if (st.flags.includes(f)) return false;
  return true;
}
export const meters = (lesson, run) => stateAfter(lesson, run.picks, run.path);

// Where a settled pick at path step k leads: { to: index } or { end: true, ending, text }.
function routeAt(lesson, picks, path, k) {
  const i = path[k];
  const move = lesson.moves[i];
  const o = optOf(lesson, i, picks[k].final);
  const st = stateAfter(lesson, picks, path, k + 1);
  const finish = (id) => {
    const named = id ? endingById(lesson, id) : null;
    if (named) return { end: true, ending: named };
    const found = (lesson.endings || []).find((e) => matches(e.when, st)) || null;
    return { end: true, ending: found };
  };
  if (o && o.ends) return endingById(lesson, o.ends) ? finish(o.ends) : { end: true, ending: null, text: o.ends };
  let to = o && o.to;
  if (!to && Array.isArray(move.next)) { const hit = move.next.find((n) => matches(n.when, st)); if (hit) to = hit.to; }
  if (to === 'end') return finish(null);
  if (to) { const j = indexOf(lesson, to); if (j >= 0) return { to: j }; }
  if (to && endingById(lesson, to)) return finish(to);
  return i + 1 < lesson.moves.length ? { to: i + 1 } : finish(null);
}
const route = (lesson, run) => routeAt(lesson, run.picks, run.path, run.path.length - 1);

// How many moves are still ahead if every pick from move i is Best: for the progress bar.
export function ahead(lesson, i, seen = new Set()) {
  if (seen.has(i) || !lesson.moves[i]) return 0;
  seen.add(i);
  const b = bestOf(lesson.moves[i]);
  const fake = { picks: [{ first: b.id, final: b.id }], path: [i] };
  const r = routeAt(lesson, fake.picks, fake.path, 0);
  return 1 + (r.end ? 0 : ahead(lesson, r.to, seen));
}

// The default lead-in key at move i: the Best option of the move before in the file (used by the blind render).
export const defaultKey = (lesson, i) => (i > 0 && bestOf(lesson.moves[i - 1]) ? bestOf(lesson.moves[i - 1]).id : null);

// Her opening at move i, after the option kept at the move before. A lead-in is found under "<move id>.<option id>"
// first, then under the option id alone.
export function opening(lesson, i, keptId, fromIndex = i - 1) {
  const move = lesson.moves[i];
  let lead = null;
  if (move.leadIns && keptId != null && fromIndex >= 0) {
    const q = moveId(lesson, fromIndex) + '.' + keptId;
    lead = Object.hasOwn(move.leadIns, q) ? move.leadIns[q] : Object.hasOwn(move.leadIns, keptId) ? move.leadIns[keptId] : null;
  }
  const grey = lead && typeof lead === 'object' ? lead.grey || null : null;
  const say = typeof lead === 'string' ? lead : lead && typeof lead === 'object' ? lead.say || '' : '';
  // A common line written to follow a lead-in ending in a comma starts in lower case. After a full stop, or alone, it takes a capital.
  let line = move.maya || '';
  if (line && (!say || /[.?!]["')]?$/.test(say.trim()))) line = line[0].toUpperCase() + line.slice(1);
  return { scene: move.scene || null, grey, speaker: speakerOf(move), text: [say, line].filter(Boolean).join(' ') };
}
const openingAt = (lesson, run, k) => opening(lesson, run.path[k], k > 0 && run.picks[k - 1] ? run.picks[k - 1].final : null, k > 0 ? run.path[k - 1] : -1);

// ---------- playing ----------
export function start(lesson, seed, { unit, tier } = {}) {
  const sd = (Number(seed) || 0) >>> 0;
  const s = startIndex(lesson);
  return { v: SCENE_VERSION, id: 's' + sd.toString(36) + '-' + lesson.id, unit: unit || 'scene-' + lesson.id, lesson: lesson.id, seed: sd, tier: TIERS.includes(tier) ? tier : 'learn', at: s, path: [s], step: 'say', picks: [] };
}

const fail = (msg) => { throw new Error(msg); };
const copyOf = (run) => ({ ...run, path: run.path.slice(), picks: run.picks.map((p) => ({ ...p, ...(p.tries ? { tries: p.tries.slice() } : {}) })) });
const here = (run) => run.path.length - 1;

export function show(run) {
  if (run.step !== 'say') fail('The options are already up.');
  return { ...copyOf(run), step: 'pick' };
}

export function choose(lesson, run, optionId) {
  if (run.step !== 'pick') fail('Nothing can be picked now.');
  const o = optOf(lesson, run.at, optionId);
  if (!o) fail('That option is not on screen: ' + optionId);
  const out = copyOf(run);
  const k = here(run);
  const had = out.picks[k];
  if (tierOf(run) !== 'learn') {
    // Above learn, the first pick is the one the scene follows.
    out.picks[k] = { first: optionId, final: optionId };
    out.step = 'final';
    return out;
  }
  if (had) {
    if (triedOf(had).includes(optionId)) fail('That option was already tried: ' + optionId);
    if (o.grade === 'best') { had.final = optionId; out.step = 'final'; }
    else { had.tries = [...(had.tries || []), optionId]; out.step = 'hold'; }
  } else {
    const best = o.grade === 'best';
    out.picks[k] = { first: optionId, final: best ? optionId : null };
    out.step = best ? 'final' : 'hold';
  }
  return out;
}

// The option you are taken to have said when the clock runs out: one marked freeze, else the weakest, first in the file.
// Live: your own words, and the coach's verdict on them. The scene follows the option the coach found closest.
export function sayOwn(lesson, run, optionId, said, ai) {
  if (tierOf(run) !== 'live') fail('Only a live run takes your own words.');
  if (run.step !== 'say' && run.step !== 'pick') fail('Nothing can be said now.');
  if (!optOf(lesson, run.at, optionId)) fail('That option is not in this move: ' + optionId);
  const out = copyOf(run);
  const verdict = {
    grade: ['best', 'fine', 'costly'].includes(ai && ai.grade) ? ai.grade : optOf(lesson, run.at, optionId).grade,
    feedback: String((ai && ai.feedback) || '').slice(0, 600),
    better: String((ai && ai.better) || '').slice(0, 300),
  };
  out.picks[here(run)] = { first: optionId, final: optionId, said: String(said || '').trim().slice(0, SAID_MAX), ai: verdict };
  out.step = 'final';
  return out;
}

export function frozenOption(move) {
  const rank = { costly: 0, fine: 1, best: 2 };
  return move.options.find((o) => o.freeze) || move.options.slice().sort((a, b) => rank[a.grade] - rank[b.grade])[0];
}
export function timeout(lesson, run) {
  if (run.step !== 'say' && run.step !== 'pick') fail('The clock is not running.');
  const o = frozenOption(lesson.moves[run.at]);
  const out = copyOf(run);
  out.picks[here(run)] = { first: o.id, final: o.id, timedOut: true };
  out.step = 'final';
  return out;
}

export const canRetry = (run) => run.step === 'hold';

export function retry(run) {
  if (run.step !== 'hold') fail('Only a move that was not Best can be taken back, before it is kept.');
  return { ...copyOf(run), step: 'pick' };
}

export function keep(run) {
  if (run.step !== 'hold') fail('There is nothing to keep.');
  const out = copyOf(run);
  const p = out.picks[here(run)];
  p.final = lastTried(p);
  out.step = 'final';
  return out;
}

// The option kept on screen, when it closes the scene by itself (an `ends`).
export function endedBy(lesson, run) {
  const p = run.picks[here(run)];
  const o = p && p.final ? optOf(lesson, run.at, p.final) : null;
  return o && o.ends ? o : null;
}
export function isLast(lesson, run) {
  const p = run.picks[here(run)];
  if (!p || !p.final) {
    // Not settled: it is the last move only when every option ends here.
    return lesson.moves[run.at].options.every((o) => routeAt(lesson, [...run.picks.slice(0, here(run)), { first: o.id, final: o.id }], run.path, here(run)).end);
  }
  return !!route(lesson, run).end;
}

export function next(lesson, run) {
  if (run.step !== 'final') fail('The move is not final yet.');
  const out = copyOf(run);
  const r = route(lesson, run);
  if (r.end) out.step = 'done';
  else { out.at = r.to; out.path.push(r.to); out.step = 'say'; }
  return out;
}

// How the scene ended: { id, tone, title, text } from the lesson's endings, or a result line, or null.
export function ending(lesson, run) {
  if (run.step !== 'done') return null;
  const r = route(lesson, run);
  if (r.ending) return { id: r.ending.id, tone: r.ending.tone || 'mixed', title: r.ending.title || '', text: r.ending.text || '' };
  if (r.text) return { id: null, tone: null, title: '', text: r.text };
  return null;
}

// ---------- what the screens draw ----------
const fxList = (lesson, o) => Object.entries((o && o.fx) || {}).filter(([, d]) => d).map(([id, d]) => {
  const m = (lesson.meters || []).find((x) => x.id === id);
  return { id, label: m ? m.label : id, delta: d };
});
export function meterView(lesson, run) {
  if (!Array.isArray(lesson.meters) || !lesson.meters.length) return [];
  const st = meters(lesson, run);
  return lesson.meters.map((m) => ({ id: m.id, label: m.label, value: st.meters[m.id] || 0 }));
}

export function view(lesson, run) {
  const i = run.at;
  const k = here(run);
  const hereP = run.picks[k] || null;
  const live = run.step === 'say' || run.step === 'pick';
  const triedIds = run.step === 'pick' && hereP ? triedOf(hereP) : [];
  const tried = triedIds.length ? triedIds[triedIds.length - 1] : null;
  const as = (id) => { const o = optOf(lesson, i, id); return { id: o.id, grade: o.grade, notHonest: notHonest(o), approach: { name: o.approach, kind: o.kind } }; };
  const open = openingAt(lesson, run, k);
  const settled = run.picks.filter((p) => p.final).length;
  const rest = run.step === 'done' ? 0 : (hereP && hereP.final ? 0 : 1) + (hereP && hereP.final ? (route(lesson, run).end ? 0 : ahead(lesson, route(lesson, run).to)) : ahead(lesson, i) - 1);
  return {
    runId: run.id, unitId: run.unit, title: lesson.title, lesson: { n: lesson.n, id: lesson.id }, tier: tierOf(run),
    n: k + 1, of: settled + Math.max(0, rest), step: run.step, done: run.step === 'done',
    settled,
    scene: live ? open.scene : null, grey: live ? open.grey : null, speaker: open.speaker, text: live ? open.text : '',
    retrying: !!tried,
    options: live ? order(lesson, run, i).map((id) => { const o = optOf(lesson, i, id); const t = triedIds.includes(id); return { id, text: o.say, tried: t, triedAs: t ? as(id) : null }; }) : [],
    tried: tried ? as(tried) : null,
    meters: meterView(lesson, run),
  };
}

// The pick shown at path step k, if one is on screen: the final one, or the last tried while it is held.
function shownAt(run, k) {
  const p = run.picks[k];
  if (!p) return null;
  if (p.final) return p.final;
  return k === here(run) && run.step === 'hold' ? lastTried(p) : null;
}

export function rows(lesson, run) {
  const out = [];
  for (let k = 0; k < run.path.length; k++) {
    const id = shownAt(run, k);
    if (!id) break;
    const i = run.path[k];
    const o = optOf(lesson, i, id);
    const open = openingAt(lesson, run, k);
    out.push({
      n: k + 1, scene: open.scene, grey: open.grey, speaker: open.speaker, text: open.text,
      you: run.picks[k].said ? { id, text: run.picks[k].said, grade: run.picks[k].ai.grade, notHonest: false, own: true } : { id, text: o.say, grade: o.grade, notHonest: notHonest(o) },
      secondTry: !!run.picks[k].final && run.picks[k].final !== run.picks[k].first,
      timedOut: !!run.picks[k].timedOut,
      reply: o.reply,
    });
  }
  return out;
}

// The coach sheet for the move on screen. Above learn the coach keeps quiet until the debrief: the sheet then carries
// only what happened (her reply is already in the conversation) and what it did to the meters.
export function coach(lesson, run) {
  if (!['hold', 'final', 'done'].includes(run.step)) return null;
  const i = run.at;
  const k = here(run);
  const id = shownAt(run, k);
  if (!id) return null;
  const move = lesson.moves[i];
  const o = optOf(lesson, i, id);
  const secondTry = run.picks[k].first !== id;
  const final = run.step !== 'hold';
  return {
    n: k + 1, grade: o.grade, notHonest: notHonest(o), approach: { name: o.approach, kind: o.kind }, note: o.note,
    canRetry: !final, secondTry, final, quiet: tierOf(run) === 'practice' || tierOf(run) === 'pressure', timedOut: !!run.picks[k].timedOut,
    said: run.picks[k].said || null, ai: run.picks[k].ai || null,
    wins: move.wins, won: (run.picks[k].ai ? run.picks[k].ai.grade : o.grade) === 'best' ? (secondTry ? 'second' : 'first') : null,
    fx: fxList(lesson, o),
    // Every reply in screen order, for the cards that stay in the conversation. While the move can still be taken back,
    // only the replies already tried show their grade.
    cards: order(lesson, run, i).map((x) => { const p = optOf(lesson, i, x); return { id: p.id, text: p.say, grade: p.grade, notHonest: notHonest(p), line: p.other || p.approach, picked: x === id, revealed: final || triedOf(run.picks[k]).includes(x) }; }),
    others: order(lesson, run, i).filter((x) => x !== id).map((x) => { const p = optOf(lesson, i, x); return { id: p.id, text: p.say, approach: { name: p.approach, kind: p.kind }, grade: p.grade, notHonest: notHonest(p), line: p.other }; }),
    last: isLast(lesson, run),
  };
}

// The FIRST pick at each move reached. This is what the score, the streak and the skill bars count.
export function firstPicks(lesson, run) {
  return run.picks.map((p, k) => {
    const i = run.path[k];
    const o = optOf(lesson, i, p.first);
    const b = bestOf(lesson.moves[i]);
    return { n: k + 1, move: moveId(lesson, i), id: o.id, grade: p.ai ? p.ai.grade : o.grade, notHonest: notHonest(o), approach: o.approach, kind: o.kind, bestApproach: b ? b.approach : null, timedOut: !!p.timedOut };
  });
}

const bare = (tick) => String(tick || '').split(': ')[0];

export function headline(won, total) {
  if (total === 1) return won ? 'You left the room with it.' : 'You left the room without it.';
  if (won === total) return 'You left the room with all ' + word(total) + '.';
  return 'You left the room with ' + word(won) + ' of the ' + word(total) + '.';
}

export function debrief(lesson, run) {
  const tree = isTree(lesson);
  // A line lists every move of the file, with the ones not reached at the end. A tree lists the path you took.
  const indices = tree ? run.path.slice(0, run.picks.length) : lesson.moves.map((_, i) => i);
  const list = indices.map((i, idx) => {
    const k = tree ? idx : run.path.indexOf(i);
    const move = lesson.moves[i];
    const p = k >= 0 ? run.picks[k] : null;
    if (!p) return { n: idx + 1, state: 'lost', grade: 'costly', notHonest: false, text: bare(move.tick), cross: 'not reached', unreached: true };
    const first = optOf(lesson, i, p.first);
    const final = optOf(lesson, i, p.final || p.first);
    // Live: the coach's grade of your own words counts, not the grade of the option it was closest to.
    const g1 = p.ai ? p.ai.grade : first.grade;
    const state = g1 === 'best' ? 'won' : final.grade === 'best' && !p.ai ? 'second' : 'lost';
    return {
      n: idx + 1, state, grade: g1, notHonest: notHonest(first), timedOut: !!p.timedOut,
      text: state === 'lost' ? bare(move.tick) : move.tick,
      cross: state === 'lost' ? (p.timedOut ? 'you froze' : first.cross || '') : '',
    };
  });
  const total = list.length;
  const won = list.filter((r) => r.state === 'won').length;
  const counts = { best: 0, fine: 0, costly: 0, notHonest: 0 };
  for (const r of list) { if (r.unreached) continue; counts[r.grade] += 1; if (r.notHonest) counts.notHonest += 1; }
  const lost = list.find((r) => r.state !== 'won' && !r.unreached) || null;
  const lostIndex = lost ? (tree ? run.path[lost.n - 1] : lost.n - 1) : -1;
  const end = ending(lesson, run);
  const ended = end && !end.id && end.text && run.picks.length < lesson.moves.length ? end.text : null;
  const best = lost ? bestOf(lesson.moves[lostIndex]) : null;
  const perfect = !list.some((r) => r.unreached) && won === total;
  const d = lesson.debrief || {};
  return {
    runId: run.id, unitId: run.unit, lesson: { id: lesson.id, n: lesson.n }, title: lesson.title, tier: tierOf(run),
    done: run.step === 'done', total, won, headline: end && end.title ? end.title : headline(won, total), rows: list, counts,
    retried: list.filter((r, idx) => { const k = tree ? idx : run.path.indexOf(indices[idx]); const p = k >= 0 ? run.picks[k] : null; return p && p.final && p.final !== p.first; }).length,
    allWon: end && end.id ? null : perfect ? d.allWon || null : ended,
    ended,
    ending: end && end.id ? { ...end, of: (lesson.endings || []).length } : null,
    meters: meterView(lesson, run),
    fix: lost ? { n: lost.n, say: best ? best.say : '' } : null,
    takeaway: d.takeaway || '',
  };
}

// Every move, for "See every move".
export function moves(lesson, run) {
  return rows(lesson, run).map((row, k) => {
    const i = run.path[k];
    const move = lesson.moves[i];
    const p = run.picks[k];
    const side = (o) => ({ text: o.say, approach: o.approach, kind: o.kind, grade: o.grade, notHonest: notHonest(o) });
    const you = optOf(lesson, i, row.you.id);
    const first = p.first !== row.you.id ? optOf(lesson, i, p.first) : null;
    const her = [];
    if (row.scene) her.push({ speaker: 'Scene', text: row.scene });
    if (row.grey) her.push({ speaker: 'Scene', text: row.grey });
    if (row.text) her.push({ speaker: row.speaker, text: row.text });
    return {
      n: k + 1, k: k + 1, stage: { id: '', label: 'Wins: ' + move.wins, when: '' }, recap: null, setup: null,
      her, you: side(you), first: first ? { ...side(first), note: first.note } : null,
      reply: [{ speaker: row.speaker, text: row.reply }], note: you.note, reveal: null,
      others: order(lesson, run, i).map((id) => optOf(lesson, i, id)).filter((o) => o !== you && o !== first).map((o) => ({ ...side(o), line: o.other })),
    };
  });
}

// Every path through a lesson, following each option once (no retries): for the checks and the practice formats.
// Each path is [{ i, id }] and ends with { end }. Stops at `limit` paths.
export function allPaths(lesson, limit = 250000) {
  const out = [];
  const walk = (path, picks) => {
    if (out.length >= limit) return;
    const i = path[path.length - 1];
    for (const o of lesson.moves[i].options) {
      const ps = [...picks, { first: o.id, final: o.id }];
      const r = routeAt(lesson, ps, path, path.length - 1);
      if (r.end) out.push({ steps: path.map((x, k) => ({ i: x, id: ps[k].final })), end: r });
      else if (path.includes(r.to) || path.length > 40) out.push({ steps: path.map((x, k) => ({ i: x, id: ps[k].final })), end: { loop: r.to } });
      else walk([...path, r.to], ps);
    }
  };
  walk([startIndex(lesson)], []);
  out.capped = out.length >= limit;
  return out;
}

// ---------- storage ----------
export const serialise = (run) => JSON.parse(JSON.stringify(run));

export function check(lesson, run) {
  if (!run || typeof run !== 'object' || run.v !== SCENE_VERSION) fail('not a scene run');
  if (run.lesson !== lesson.id || typeof run.id !== 'string' || typeof run.unit !== 'string' || typeof run.seed !== 'number') fail('not a run of this lesson');
  if (!TIERS.includes(run.tier)) fail('bad tier');
  if (!STEPS.includes(run.step) || !Number.isInteger(run.at) || run.at < 0 || run.at >= lesson.moves.length) fail('bad place');
  if (!Array.isArray(run.picks) || !Array.isArray(run.path) || !run.path.length) fail('bad picks');
  if (run.path[0] !== startIndex(lesson) || run.path[run.path.length - 1] !== run.at) fail('bad path');
  const n = run.path.length;
  const want = run.step === 'say' ? n - 1 : run.step === 'pick' ? null : n;
  if (want !== null && run.picks.length !== want) fail('bad picks');
  if (want === null && run.picks.length !== n - 1 && run.picks.length !== n) fail('bad picks');
  const learn = run.tier === 'learn';
  run.picks.forEach((p, k) => {
    const i = run.path[k];
    if (!p || typeof p !== 'object') fail('bad pick');
    const first = optOf(lesson, i, p.first);
    if (!first) fail('unknown option');
    if (p.said !== undefined || p.ai !== undefined) {
      if (run.tier !== 'live' || typeof p.said !== 'string' || !p.said || p.said.length > SAID_MAX) fail('bad words');
      if (!p.ai || typeof p.ai !== 'object' || !['best', 'fine', 'costly'].includes(p.ai.grade) || typeof p.ai.feedback !== 'string' || typeof p.ai.better !== 'string') fail('bad verdict');
    }
    if (p.timedOut !== undefined && (p.timedOut !== true || run.tier !== 'pressure' || p.first !== frozenOption(lesson.moves[i]).id)) fail('bad timeout');
    if (p.tries !== undefined) {
      if (!learn || !Array.isArray(p.tries) || !p.tries.length) fail('bad tries');
      const all = triedOf(p);
      if (new Set(all).size !== all.length) fail('bad tries');
      for (const t of p.tries) { const o = optOf(lesson, i, t); if (!o || o.grade === 'best') fail('bad tries'); }
    }
    const settled = k < n - 1 || run.step === 'final' || run.step === 'done';
    if (settled) {
      if (!optOf(lesson, i, p.final)) fail('unknown option');
      if (!learn && p.final !== p.first) fail('no take-backs above learn');
      if (first.grade === 'best' && p.final !== p.first) fail('a Best pick cannot be taken back');
      if (p.tries && p.final !== lastTried(p) && optOf(lesson, i, p.final).grade !== 'best') fail('bad pick');
      if (!p.tries && p.final !== p.first && optOf(lesson, i, p.final).grade !== 'best') fail('bad pick');
      // The next move on the path must be the one this pick leads to.
      if (k < n - 1) { const r = routeAt(lesson, run.picks, run.path, k); if (r.end || r.to !== run.path[k + 1]) fail('bad path'); }
    } else {
      if (!learn) fail('bad pick');
      if (p.final !== null && p.final !== undefined) fail('bad pick');
      if (first.grade === 'best') fail('a Best pick is final at once');
    }
  });
  if (run.step === 'done' && !route(lesson, run).end) fail('done too soon');
  return true;
}

// A run saved by version 1 of this engine (a line, played at learn) reads as version 2.
function upgrade(run) {
  if (run && typeof run === 'object' && run.v === 1 && Number.isInteger(run.at) && Array.isArray(run.picks)) {
    const path = [];
    for (let i = 0; i <= run.at; i++) path.push(i);
    return { ...run, v: SCENE_VERSION, tier: 'learn', path };
  }
  return run;
}

export function resume(lesson, data) {
  try {
    if (!lesson) return null;
    const run = upgrade(serialise(data));
    check(lesson, run);
    for (const p of run.picks) if (p.final === undefined) p.final = null;
    return run;
  } catch {
    return null;
  }
}

// Play a lesson with a chooser instead of a person: chooser(move, step) returns an option id. Returns the steps taken
// ([{ i, id }]) and the ending. For the practice formats, which build transcripts from a lesson.
export function walk(lesson, chooser) {
  const path = [startIndex(lesson)];
  const picks = [];
  for (let guard = 0; guard < 40; guard++) {
    const k = path.length - 1;
    const id = chooser(lesson.moves[path[k]], k);
    picks.push({ first: id, final: id });
    const r = routeAt(lesson, picks, path, k);
    if (r.end) return { steps: path.map((i, n) => ({ i, id: picks[n].final, lead: opening(lesson, i, n > 0 ? picks[n - 1].final : null, n > 0 ? path[n - 1] : -1) })), ending: r.ending || null };
    path.push(r.to);
  }
  return { steps: [], ending: null };
}
