// Chapters, stage labels, scene notes and the progress table (BUILD-SPEC 2.5).
import { REMAIN } from './model/remain.js';

export { REMAIN };
// The model's own lists (engine.js keeps them private, so they are repeated here; a test checks they cover every turn).
export const M1 = ['T1', 'T1n', 'T1b', 'T1f', 'T2', 'R', 'T3', 'T4', 'T5', 'T5N', 'T6', 'L1', 'T7', 'T7N', 'T8'];
export const M2 = ['T9', 'T10', 'T10b', 'F3', 'T11', 'T12', 'T13', 'T14', 'T15', 'T16', 'T16b', 'F1', 'F2', 'L2', 'L2N'];
export const CHAPTERS = ['m1', 'm2', 'close'];
export const chapterOf = (turnId) => (M1.includes(turnId) ? 'm1' : M2.includes(turnId) ? 'm2' : 'close');
export const CHAPTER_LABEL = { m1: 'First meeting', m2: 'Second meeting', close: 'The week of the deadline' };

const decisionDay = (s) => (s.mode === 'nooffer' ? 'The day the letter arrives' : s.hext ? 'Wed 9 Dec' : 'Fri 4 Dec');
const letterDay = (s) => {
  if (s.variant === 'FREEZE') return 'Tue 1 Dec';
  if (s.letter && s.letter.tomOnly) return 'Mon 30 Nov';
  // A letter nobody chased arrives at the last moment: on the day the other offer runs out, whichever day that now is.
  // So "can't be fixed today" on the letter screen and on the decision screen are the same day.
  if (!s.chased && s.mode === 'offer' && s.halive) return decisionDay(s);
  if (s.variant === 'SLOW' || s.late) return 'Tue 8 Dec';
  return s.chased ? 'Thu 3 Dec' : 'Fri 4 Dec';
};

const DAY_WORDS = { 'Mon 30 Nov': 'Monday 30 November', 'Tue 1 Dec': 'Tuesday 1 December', 'Thu 3 Dec': 'Thursday 3 December', 'Fri 4 Dec': 'Friday 4 December', 'Tue 8 Dec': 'Tuesday 8 December' };

export function stageOf(s) {
  const t = s.turn;
  if (M1.includes(t)) return { id: 'm1', label: 'First meeting', when: 'Tue 24 Nov' };
  if (M2.includes(t)) return { id: 'm2', label: 'Second meeting', when: s.pinned ? 'Thu 26 Nov' : 'Fri 27 Nov' };
  if (t === 'T17' || t === 'T18') return { id: 'renee', label: 'The other company', when: 'Fri 27 Nov' };
  if (t === 'T18x' || t === 'T19') return { id: 'week', label: 'The week of the deadline', when: 'Mon 30 Nov' };
  if (t === 'T20') return { id: 'week', label: 'The week of the deadline', when: 'Wed 2 Dec' };
  if (t === 'T21' || t === 'T22') return { id: 'week', label: 'The week of the deadline', when: letterDay(s) };
  if (t === 'T23') return { id: 'decide', label: 'The decision', when: decisionDay(s) };
  return { id: 'after', label: 'After the decision', when: '' };
}

// One or two plain sentences of context for a turn that opens a new scene. Second person, nothing the player could not know.
const SCENE = {
  T1: () => ({ title: 'Tuesday, a small meeting room', note: 'You booked half an hour. The invite says role and pay.' }),
  m2: (s) => (s.pinned
    ? { title: "Thursday, two o'clock", note: 'Maya has spoken to Tom since Tuesday. This is the meeting you fixed.' }
    : { title: 'Friday morning', note: 'No day was fixed on Tuesday, so it took until now. Maya has spoken to Tom.' }),
  T17: () => ({ title: 'Friday 27 November, a phone call', note: 'Renee, the talent partner at Halden, rings to see where you are with their offer.' }),
  T18x: () => ({ title: 'Monday, a message from Renee', note: 'You said yes on Friday. Her message is about what happens next.' }),
  T19: () => ({ title: 'Monday, after the message from Renee', note: 'Halden has come up to one forty. Maya has not heard that.' }),
  T20: () => ({ title: 'Wednesday, a message from Maya', note: 'It is about the letter.' }),
  T21: () => ({ title: 'A call from Maya', note: 'Finance has answered. She rings before the letter reaches you.' }),
  T22: () => ({ title: 'The letter arrives', note: 'It is in your hand, beside your own note of what Maya listed.' }),
  T23: (s) => {
    if (s.mode === 'nooffer') return { title: 'The decision', note: 'The letter is in front of you. It is yours to sign or not.' };
    const by = s.hext ? 'by midday today' : 'by five today';
    // A letter that came on an earlier day: the screen says since when, so the days between are not a blank.
    const since = s.letter && s.hasFull && s.read && letterDay(s) !== decisionDay(s) ? DAY_WORDS[letterDay(s)] : '';
    const hold = !s.letter ? "Corrimal's letter has not arrived." : !s.hasFull ? "What you hold from Corrimal is Tom's email confirming his part." : since ? "You have held Corrimal's letter since " + since + ', and you have read it.' : s.read ? "You hold Corrimal's letter, and you have read it." : "Corrimal's letter is still in your bag, unread.";
    return { title: 'The decision', note: 'Halden needs your answer ' + by + '. ' + hold };
  },
  T24: () => ({ title: 'You have resigned', note: 'You told Maya in person. She asks for a minute before you go.' }),
  T25: () => ({ title: 'After you have signed', note: 'Maya stops by your desk.' }),
};
const M2_OPENERS = ['T9', 'F1', 'L2', 'L2N'];
export const SCENE_TURNS = Object.keys(SCENE).filter((k) => k !== 'm2').concat(M2_OPENERS);

// prev: null at the start of a run, else { turn, replies } for the move just made (replies = how many lines she said back).
export function sceneOf(s, prev, introCount) {
  const t = s.turn;
  if (t === 'END') return null;
  const entering = !prev || prev.turn !== t;
  if (entering) {
    if (M2_OPENERS.includes(t)) { if (!prev || chapterOf(prev.turn) !== 'm2') return SCENE.m2(s); }
    else if (SCENE[t]) return SCENE[t](s);
  }
  if (introCount === 0 && prev && prev.replies === 0) return { title: stageOf(s).label, note: '' };
  return null;
}

// Most moves that can still follow from this turn before the sitting or the lesson ends.
// kind: 'chapter' for a capstone sitting, or a lesson id.
export function remaining(kind, s) {
  const table = (REMAIN.lessons && REMAIN.lessons[kind]) || REMAIN[kind] || REMAIN.chapter;
  return table[s.turn + (s.pfirst ? '*' : '')] ?? table[s.turn] ?? 1;
}
