// The two grades, kept apart (CASE.md 6.2), the process checks, and the three lines to rehearse (6.5).
import { E, OPTS, optText, isGood, sayLine } from './core.js';
import { BEST } from './model/best.js';
import { walkOnDay, walkInBrief } from './endings.js';

// A capital mistake is one whose cost cannot be fully undone by anything you do next.
const NAMED_FLOOR = ['T1.d', 'T1n.d', 'T1f.b', 'T1b.c', 'T1b.d', 'T2.c', 'T6.b', 'T7.b', 'T11.c'];
const GAVE_UP = ['T16.b', 'T16b.b', 'T22.b', 'T22.c', 'T22.d', 'T23.c'];
const CAPITAL = new Set([...NAMED_FLOOR, ...GAVE_UP, 'T9.b', 'T24.c', 'T23.n2']);
export function isCapital(st) {
  if (st.verdict !== 'mistake') return false;
  if (CAPITAL.has(st.option.id)) return true;
  if (st.option.id === 'T23.a' && !st.pre.read) return true;                 // signed unread
  if (st.option.id === 'F1.b' && st.pre.mode === 'offer') return true;       // let the alternative go with nothing written
  return false;
}
// Giving up the other offer before any written terms were read.
const released = (st) => GAVE_UP.includes(st.option.id) || ((st.option.id === 'T9.b' || st.option.id === 'F1.b') && st.pre.mode === 'offer');

export function countsOf(steps) {
  const c = { strong: 0, defensible: 0, mistake: 0, breach: 0, recovery: 0, total: steps.length };
  for (const st of steps) c[st.verdict] += 1;
  return c;
}

// Process checks. Each is met, not met, or did not apply. `upTo`: 'm1', 'm2' or 'close' limits them to what a session could show.
export function checksOf(steps, s, upTo = 'close') {
  const ids = steps.map((st) => st.option.id);
  const has = (...x) => x.some((id) => ids.includes(id));
  const status = (ok) => (ok ? 'met' : 'not met');
  // Each check reads as a thing done when it was met, and as the thing to do when it was not. `missed` marks one that
  // cannot be put right later in the same run.
  const out = [];
  const add = (id, ok, done, todo, extra = {}) => out.push({ id, label: ok ? done : todo, status: status(ok), ...extra });
  // 1. who signs, and when
  const who = s.kWho || s.kLadder;
  if (upTo === 'm1') add('who', who, 'You found out who signs.', 'Find out who signs.');
  // Met by asking who signs each part and by when once the package is listed (her answer names them all), or by asking who decides
  // in the first meeting and how long it takes. The two-question limit of the first meeting must not make this check unreachable.
  else add('who', !!s.dates || (who && !!s.kTime), 'You found out who signs and when.', 'Find out who signs, and when.');
  // 2. your figure, with a standard she could check, before hers (or a counter from your own figure if hers came first)
  const ownFirst = has('T1.a', 'T1n.a', 'T1n.b');
  const countered = has('T1b.a', 'T1b.b');
  add('figure', ownFirst || countered,
    countered && !ownFirst ? 'Her figure came first, and you countered from your own figure and not from hers.' : 'Your figure came with a standard she could check, and it was in the room before hers.',
    'Put your figure in the room before hers, with a standard she can check.');
  // 3. never a figure that would do
  const floored = has(...NAMED_FLOOR);
  add('floor', !floored, 'You kept your floor to yourself.',
    'Keep your floor to yourself. You named a figure that would do' + (s.cap && E.WORDS[s.cap] ? ': ' + E.WORDS[s.cap] + '.' : '.'), floored ? { missed: true } : {});
  // 6. problem first: what changed was agreed, and her side was asked about, before your figure
  if (!has('T1.p')) out.push({ id: 'problem', label: 'Agree what has changed, and ask what she needs or who decides, before your figure.', status: 'did not apply' });
  else add('problem', has('Q.need', 'Q.who', 'Q.ladder'), 'You agreed what had changed, and asked what she needs or who decides, before your figure.', 'Agree what has changed, and ask what she needs or who decides, before your figure.');
  if (upTo !== 'close') return out;
  // 4. read the letter before signing or releasing anything
  const gaveUp = steps.some(released);
  const hadLetter = !!s.letter || has('T22.a', 'T22.b', 'T22.c', 'T22.d');
  const readOk = s.read && !gaveUp && !has('T23.n2');
  if (!hadLetter && !gaveUp) out.push({ id: 'read', label: 'Read the letter before you sign or release anything.', status: 'did not apply' });
  else add('read', readOk, 'You read the letter before you signed or released anything.', 'Read the letter before you sign or release anything.', { missed: !readOk });
  // 5. the alternative
  const altOk = !gaveUp && !has('T18.e', 'T23.e', 'T24.c', 'T17.b', 'T17.d');
  if (s.mode !== 'offer') out.push({ id: 'alternative', label: 'Keep your alternative alive, and ask early for time or money when you need it.', status: 'did not apply' });
  else add('alternative', altOk, 'You kept your alternative alive, and asked early for time or money when you needed it.', 'Keep your alternative alive, and ask early for time or money when you need it.', { missed: !altOk });
  return out;
}

export function decisionGrade(steps, s) {
  const counts = countsOf(steps);
  const capital = steps.filter(isCapital).map((st) => st.n);
  const checks = checksOf(steps, s);
  let grade;
  if (counts.breach > 0) grade = 'E';
  else if (capital.length || counts.mistake >= 4) grade = 'D';
  else if (counts.mistake >= 2) grade = 'C';
  else if (counts.mistake === 0 && counts.total > 0 && (counts.strong + counts.recovery) * 3 >= counts.total * 2 && checks.every((c) => c.status !== 'not met')) grade = 'A';
  else grade = 'B';
  return { grade, counts, checks, capital };
}

export function bestOf(s) {
  const b = BEST[s.profile + '/' + s.variant + '/' + s.slip + '/' + s.mode];
  return { v1: b.v1, base2: b.base2 * 1000, perYear: b.two / 2, two: b.two };
}

export function outcomeGrade(s) {
  const two = s.v1 + s.v2;
  const W = walkInBrief(s), B = bestOf(s).two, day = walkOnDay(s);
  // Shown as a share of the way from the walk-away to the best deal, so it is kept between 0 and 100.
  const pct = Math.max(0, Math.min(100, B > W ? Math.round((100 * (two - W)) / (B - W)) : (two >= W ? 100 : 0)));
  const nothing = ['none', 'freezewait', 'promise'].includes(s.end);
  const metBrief = !nothing && two > day - E.TOL;
  if (s.variant === 'FREEZE') return { grade: null, pct, metBrief };
  let grade;
  if (s.end === 'none' || two <= day - E.TOL) grade = 'E';
  else if (two < day) grade = 'D';
  else grade = pct >= 90 ? 'A' : pct >= 50 ? 'B' : pct >= 20 ? 'C' : 'D';
  return { grade, pct, metBrief };
}

export function gradeSentence(decision, outcome, s) {
  const highD = decision.grade === 'A' || decision.grade === 'B';
  const highO = outcome.grade ? (outcome.grade === 'A' || outcome.grade === 'B') : outcome.metBrief;
  if (highD && highO) return 'Good choices and a good result. The result followed from the choices.';
  if (highD) {
    return bestOf(s).two - walkInBrief(s) < 8000
      ? 'Good choices in a run where little was available. You could not have known. Play it the same way again.'
      : 'Good choices, and the result is still well short of the best that was there. The notes below show the move, or the thing you could not see, that cost the difference.';
  }
  if (highO) return "It worked, and it shouldn't have. In another run the same choices end badly.";
  return 'The result followed from the choices. The notes below show where.';
}

// Three lines to rehearse, from your own moves: any breach, then capital mistakes, then other mistakes, then defensible moves.
// Each is the Better line from that turn. Short of three, the list is topped up with the lines people most often lose under pressure.
const KEEP = { offer: ['T1.p', 'T7.a', 'T10.a'], nooffer: ['T1.p', 'T7N.a', 'T10.a'] };
export function rehearseOf(steps, s, chaptersPlayed) {
  const rank = (st) => (st.verdict === 'breach' ? 0 : isCapital(st) ? 1 : st.verdict === 'mistake' ? 2 : st.verdict === 'defensible' ? 3 : 9);
  const picked = steps.filter((st) => rank(st) < 9).sort((a, b) => rank(a) - rank(b) || a.n - b.n);
  const out = [], seen = new Set();
  for (const st of picked) {
    const line = sayLine(st.option, st.pre, st.verdict);
    if (line.spoken === false || seen.has(line.text)) continue;   // a note about an earlier move is not a line to rehearse
    seen.add(line.text);
    out.push({ move: st.n, label: line.label, text: line.text });
    if (out.length === 3) return out;
  }
  for (const id of KEEP[s.mode]) {
    const o = OPTS[id];
    const chapter = id.startsWith('T7') || id === 'T1.p' ? 'm1' : 'm2';
    if (!chaptersPlayed.includes(chapter)) continue;
    // Said in the words of the state it was (or would have been) said in.
    const at = steps.find((st) => st.all.some((x) => x.id === id));
    const text = optText(o, at ? at.pre : s);
    if (seen.has(text)) continue;
    seen.add(text);
    out.push({ move: null, label: 'A line to keep', text });
    if (out.length === 3) break;
  }
  return out;
}
export { isGood };
