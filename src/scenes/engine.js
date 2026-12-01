// The scene engine: plays one hand-written lesson (src/scenes/salary/lessonN.js).
// Everything here is pure. Nothing reads the clock, Math.random, localStorage or the DOM. A run is plain JSON.
//
//   start(lesson, seed) -> run                      the first move, at the "say it out loud" step
//   view(lesson, run) -> what is on screen now      her line (with the lead-in that follows the pick you kept) and the shuffled options
//   show(run)                                       say -> pick: the options come up
//   choose(lesson, run, optionId)                   pick -> final (Best, or a second pick) or hold (anything else, first time)
//   retry(run)                                      hold -> pick: the one take-back of this move
//   keep(run)                                       hold -> final: the weaker move stands
//   next(lesson, run)                               final -> the next move's say step, or done
//   coach(lesson, run)                              the coach sheet for the move on screen (hold or final)
//   rows(lesson, run)                               the conversation so far
//   debrief(lesson, run), moves(lesson, run)        the one-screen debrief, and every move for the review
//   firstPicks(lesson, run)                         what counts: the FIRST pick at each move
//   serialise(run), resume(lesson, data)            to and from storage; resume returns null for anything it cannot trust
//
// run = { v, id, unit, lesson, seed, at, step, picks: [{ first, final }] }
//   at     the move on screen (0-based)
//   step   'say' | 'pick' | 'hold' | 'final' | 'done'
//   picks  one entry per move reached. first is the pick that counts. final is the pick the scene follows (null until settled).
//          tries lists the later picks that were not Best, in order, when there were any: a move can be tried again
//          until Best is found or a pick is kept.
export const SCENE_VERSION = 1;
export const STEPS = ['say', 'pick', 'hold', 'final', 'done'];
export const SAY_PROMPT = 'What would you say?';
export const SAY_ALOUD = 'Say it out loud.';
export const PICK_PROMPT = 'Pick the one closest to what you said.';
export const DEFAULT_SPEAKER = 'Maya';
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
const optOf = (lesson, i, id) => lesson.moves[i].options.find((o) => o.id === id) || null;
const bestOf = (move) => move.options.find((o) => o.grade === 'best') || null;
const notHonest = (o) => o.honest === false;
const speakerOf = (move) => move.speaker || DEFAULT_SPEAKER;
// Every pick tried at a move that was not kept as Best: the first, then any later tries.
const triedOf = (p) => (p ? [p.first, ...(Array.isArray(p.tries) ? p.tries : [])] : []);
const lastTried = (p) => { const t = triedOf(p); return t[t.length - 1]; };
// The default lead-in key at move i: the Best option of the move before (used by the blind render).
export const defaultKey = (lesson, i) => (i > 0 && bestOf(lesson.moves[i - 1]) ? bestOf(lesson.moves[i - 1]).id : null);

// Her opening at move i, after the option kept at the move before: an optional grey scene line, an optional grey line
// that follows from what you kept, then her words (the lead-in and the common line as one speech).
export function opening(lesson, i, keptId) {
  const move = lesson.moves[i];
  const lead = i > 0 && move.leadIns && keptId != null ? move.leadIns[keptId] : null;
  const grey = lead && typeof lead === 'object' ? lead.grey || null : null;
  const say = typeof lead === 'string' ? lead : lead && typeof lead === 'object' ? lead.say || '' : '';
  return { scene: move.scene || null, grey, speaker: speakerOf(move), text: [say, move.maya || ''].filter(Boolean).join(' ') };
}
const openingAt = (lesson, run, i) => opening(lesson, i, i > 0 && run.picks[i - 1] ? run.picks[i - 1].final : null);

// ---------- playing ----------
export function start(lesson, seed, { unit } = {}) {
  const sd = (Number(seed) || 0) >>> 0;
  return { v: SCENE_VERSION, id: 's' + sd.toString(36) + '-' + lesson.id, unit: unit || 'scene-' + lesson.id, lesson: lesson.id, seed: sd, at: 0, step: 'say', picks: [] };
}

const fail = (msg) => { throw new Error(msg); };
const copyOf = (run) => ({ ...run, picks: run.picks.map((p) => ({ ...p, ...(p.tries ? { tries: p.tries.slice() } : {}) })) });

export function show(run) {
  if (run.step !== 'say') fail('The options are already up.');
  return { ...copyOf(run), step: 'pick' };
}

export function choose(lesson, run, optionId) {
  if (run.step !== 'pick') fail('Nothing can be picked now.');
  const o = optOf(lesson, run.at, optionId);
  if (!o) fail('That option is not on screen: ' + optionId);
  const out = copyOf(run);
  const had = out.picks[run.at];
  if (had) {
    // Another try at this move. Best settles it. Anything else is held again, and can be tried again or kept.
    if (triedOf(had).includes(optionId)) fail('That option was already tried: ' + optionId);
    if (o.grade === 'best') { had.final = optionId; out.step = 'final'; }
    else { had.tries = [...(had.tries || []), optionId]; out.step = 'hold'; }
  } else {
    const best = o.grade === 'best';
    out.picks[run.at] = { first: optionId, final: best ? optionId : null };
    out.step = best ? 'final' : 'hold';
  }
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
  out.picks[run.at].final = lastTried(out.picks[run.at]);
  out.step = 'final';
  return out;
}

// An option may carry 'ends': a result line. Keeping it ends the scene there, with the later moves not reached.
export function endedBy(lesson, run) {
  const p = run.picks[run.at];
  const o = p && p.final ? optOf(lesson, run.at, p.final) : null;
  return o && o.ends ? o : null;
}
export const isLast = (lesson, run) => run.at >= lesson.moves.length - 1 || !!endedBy(lesson, run);

export function next(lesson, run) {
  if (run.step !== 'final') fail('The move is not final yet.');
  const out = copyOf(run);
  if (isLast(lesson, run)) out.step = 'done';
  else { out.at = run.at + 1; out.step = 'say'; }
  return out;
}

// ---------- what the screens draw ----------
export function view(lesson, run) {
  const i = run.at;
  const here = run.picks[i] || null;
  const live = run.step === 'say' || run.step === 'pick';
  const triedIds = run.step === 'pick' && here ? triedOf(here) : [];
  const tried = triedIds.length ? triedIds[triedIds.length - 1] : null;
  const as = (id) => { const o = optOf(lesson, i, id); return { id: o.id, grade: o.grade, notHonest: notHonest(o), approach: { name: o.approach, kind: o.kind } }; };
  const open = openingAt(lesson, run, i);
  return {
    runId: run.id, unitId: run.unit, title: lesson.title, lesson: { n: lesson.n, id: lesson.id },
    n: i + 1, of: lesson.moves.length, step: run.step, done: run.step === 'done',
    // The number of moves settled so far, for the progress bar.
    settled: run.picks.filter((p) => p.final).length,
    scene: live ? open.scene : null, grey: live ? open.grey : null, speaker: open.speaker, text: live ? open.text : '',
    retrying: !!tried,
    options: live ? order(lesson, run, i).map((id) => { const o = optOf(lesson, i, id); const t = triedIds.includes(id); return { id, text: o.say, tried: t, triedAs: t ? as(id) : null }; }) : [],
    // The option already taken back on this screen, with what the coach called it (it was a confirmed pick, so no secret).
    tried: tried ? as(tried) : null,
  };
}

// The pick shown at move i, if one is on screen: the final one, or the first while it is held.
function shownAt(run, i) {
  const p = run.picks[i];
  if (!p) return null;
  if (p.final) return p.final;
  return i === run.at && run.step === 'hold' ? lastTried(p) : null;
}

export function rows(lesson, run) {
  const out = [];
  for (let i = 0; i < lesson.moves.length; i++) {
    const id = shownAt(run, i);
    if (!id) break;
    const o = optOf(lesson, i, id);
    const open = openingAt(lesson, run, i);
    out.push({
      n: i + 1, scene: open.scene, grey: open.grey, speaker: open.speaker, text: open.text,
      you: { id, text: o.say, grade: o.grade, notHonest: notHonest(o) },
      secondTry: !!run.picks[i].final && run.picks[i].final !== run.picks[i].first,
      reply: o.reply,
    });
  }
  return out;
}

// The coach sheet for the move on screen. While the take-back is open (final: false) the screen shows the note alone.
export function coach(lesson, run) {
  if (!['hold', 'final', 'done'].includes(run.step)) return null;
  const i = run.at;
  const id = shownAt(run, i);
  if (!id) return null;
  const move = lesson.moves[i];
  const o = optOf(lesson, i, id);
  const secondTry = run.picks[i].first !== id;
  const final = run.step !== 'hold';
  return {
    n: i + 1, grade: o.grade, notHonest: notHonest(o), approach: { name: o.approach, kind: o.kind }, note: o.note,
    canRetry: !final, secondTry, final,
    wins: move.wins, won: o.grade === 'best' ? (secondTry ? 'second' : 'first') : null,
    others: order(lesson, run, i).filter((x) => x !== id).map((x) => { const p = optOf(lesson, i, x); return { id: p.id, text: p.say, approach: { name: p.approach, kind: p.kind }, grade: p.grade, notHonest: notHonest(p), line: p.other }; }),
    last: isLast(lesson, run),
  };
}

// The FIRST pick at each move that has one. This is what the score, the streak and the skill bars count.
export function firstPicks(lesson, run) {
  return run.picks.map((p, i) => {
    const o = optOf(lesson, i, p.first);
    const b = bestOf(lesson.moves[i]);
    return { n: i + 1, id: o.id, grade: o.grade, notHonest: notHonest(o), approach: o.approach, kind: o.kind, bestApproach: b ? b.approach : null };
  });
}

// The label of a move that was lost: its tick line without the detail after the colon ("A date: this Friday, 9am" -> "A date").
const bare = (tick) => String(tick || '').split(': ')[0];

export function headline(won, total) {
  if (total === 1) return won ? 'You left the room with it.' : 'You left the room without it.';
  if (won === total) return 'You left the room with all ' + word(total) + '.';
  return 'You left the room with ' + word(won) + ' of the ' + word(total) + '.';
}

export function debrief(lesson, run) {
  const list = lesson.moves.map((move, i) => {
    const p = run.picks[i];
    if (!p) return { n: i + 1, state: 'lost', grade: 'costly', notHonest: false, text: bare(move.tick), cross: 'not reached', unreached: true };
    const first = optOf(lesson, i, p.first);
    const final = optOf(lesson, i, p.final || p.first);
    const state = first.grade === 'best' ? 'won' : final.grade === 'best' ? 'second' : 'lost';
    return {
      n: i + 1, state, grade: first.grade, notHonest: notHonest(first),
      text: state === 'lost' ? bare(move.tick) : move.tick,
      cross: state === 'lost' ? first.cross || '' : '',
    };
  }).filter(Boolean);
  const total = lesson.moves.length;
  const won = list.filter((r) => r.state === 'won').length;
  const counts = { best: 0, fine: 0, costly: 0, notHonest: 0 };
  for (const r of list) { if (r.unreached) continue; counts[r.grade] += 1; if (r.notHonest) counts.notHonest += 1; }
  // "To fix" names the first move whose first pick lost something. "Say this next time" is that move's Best line.
  const lost = list.find((r) => r.state !== 'won' && !r.unreached) || null;
  const lastPick = run.picks.length ? run.picks[run.picks.length - 1] : null;
  const ender = lastPick && lastPick.final ? optOf(lesson, run.picks.length - 1, lastPick.final) : null;
  const ended = ender && ender.ends && run.picks.length < lesson.moves.length ? ender.ends : null;
  const best = lost ? bestOf(lesson.moves[lost.n - 1]) : null;
  const perfect = list.length === total && won === total;
  const d = lesson.debrief || {};
  return {
    runId: run.id, unitId: run.unit, lesson: { id: lesson.id, n: lesson.n }, title: lesson.title,
    done: run.step === 'done', total, won, headline: headline(won, total), rows: list, counts,
    retried: list.filter((r, i) => run.picks[i] && run.picks[i].final && run.picks[i].final !== run.picks[i].first).length,
    allWon: perfect ? d.allWon || null : ended,
    ended,
    fix: lost ? { n: lost.n, say: best ? best.say : '' } : null,
    takeaway: d.takeaway || '',
  };
}

// Every move, for "See every move". The shape is the one the review screen already draws.
export function moves(lesson, run) {
  return rows(lesson, run).map((row, idx) => {
    const i = idx;
    const move = lesson.moves[i];
    const p = run.picks[i];
    const side = (o) => ({ text: o.say, approach: o.approach, kind: o.kind, grade: o.grade, notHonest: notHonest(o) });
    const you = optOf(lesson, i, row.you.id);
    const first = p.first !== row.you.id ? optOf(lesson, i, p.first) : null;
    const her = [];
    if (row.scene) her.push({ speaker: 'Scene', text: row.scene });
    if (row.grey) her.push({ speaker: 'Scene', text: row.grey });
    if (row.text) her.push({ speaker: row.speaker, text: row.text });
    return {
      n: i + 1, k: i + 1, stage: { id: '', label: 'Wins: ' + move.wins, when: '' }, recap: null, setup: null,
      her, you: side(you), first: first ? { ...side(first), note: first.note } : null,
      reply: [{ speaker: row.speaker, text: row.reply }], note: you.note, reveal: null,
      others: order(lesson, run, i).map((id) => optOf(lesson, i, id)).filter((o) => o !== you && o !== first).map((o) => ({ ...side(o), line: o.other })),
    };
  });
}

// ---------- storage ----------
export const serialise = (run) => JSON.parse(JSON.stringify(run));

// True when a saved run is one this engine could have written for this lesson. Throws otherwise.
export function check(lesson, run) {
  if (!run || typeof run !== 'object' || run.v !== SCENE_VERSION) fail('not a scene run');
  if (run.lesson !== lesson.id || typeof run.id !== 'string' || typeof run.unit !== 'string' || typeof run.seed !== 'number') fail('not a run of this lesson');
  if (!STEPS.includes(run.step) || !Number.isInteger(run.at) || run.at < 0 || run.at >= lesson.moves.length) fail('bad place');
  if (!Array.isArray(run.picks)) fail('bad picks');
  const want = run.step === 'say' ? run.at : run.step === 'pick' ? null : run.at + 1;
  if (want !== null && run.picks.length !== want) fail('bad picks');
  if (want === null && run.picks.length !== run.at && run.picks.length !== run.at + 1) fail('bad picks');
  if (run.step === 'done' && !isLast(lesson, run)) fail('done too soon');
  run.picks.forEach((p, i) => {
    if (!p || typeof p !== 'object') fail('bad pick');
    const first = optOf(lesson, i, p.first);
    if (!first) fail('unknown option');
    if (p.tries !== undefined) {
      if (!Array.isArray(p.tries) || !p.tries.length) fail('bad tries');
      const all = triedOf(p);
      if (new Set(all).size !== all.length) fail('bad tries');
      for (const t of p.tries) { const o = optOf(lesson, i, t); if (!o || o.grade === 'best') fail('bad tries'); }
    }
    const settled = i < run.at || run.step === 'final' || run.step === 'done';
    if (settled) {
      if (!optOf(lesson, i, p.final)) fail('unknown option');
      if (first.grade === 'best' && p.final !== p.first) fail('a Best pick cannot be taken back');
      if (p.tries && p.final !== lastTried(p) && optOf(lesson, i, p.final).grade !== 'best') fail('bad pick');
    } else {
      // The move on screen, held or being picked again: the first pick was not Best and nothing is final yet.
      if (p.final !== null && p.final !== undefined) fail('bad pick');
      if (first.grade === 'best') fail('a Best pick is final at once');
    }
  });
  return true;
}

export function resume(lesson, data) {
  try {
    if (!lesson) return null;
    const run = serialise(data);
    check(lesson, run);
    for (const p of run.picks) if (p.final === undefined) p.final = null;
    return run;
  } catch {
    return null;
  }
}
