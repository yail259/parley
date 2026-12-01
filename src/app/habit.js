// Habit numbers (BUILD-SPEC 5). Everything here is derived from the list of finished sessions, so nothing is
// counted twice and a reload cannot change it. All functions are pure and take `today` as a 'YYYY-MM-DD' local date.
import { SKILLS, SKILL_OF, WORTH } from '../salary2/index.js';
export { dayOf } from './store.js';

const pad = (n) => String(n).padStart(2, '0');
const parts = (day) => day.split('-').map(Number);

// The calendar day `n` days after `day` (n may be negative). Local dates, so daylight saving cannot skip one.
export function shiftDay(day, n) {
  const [y, m, d] = parts(day);
  const t = new Date(y, m - 1, d + n, 12);
  return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate());
}

const daysOf = (sessions) => new Set((sessions || []).map((s) => s.day));

// Days in a row with at least one finished session, counted back from today, or from yesterday if today is not done yet.
export function streak(sessions, today) {
  const days = daysOf(sessions);
  let at = days.has(today) ? today : shiftDay(today, -1);
  if (!days.has(at)) return 0;
  let n = 0;
  while (days.has(at)) { n += 1; at = shiftDay(at, -1); }
  return n;
}

// The streak is still going, and today has no session yet.
export function streakAlive(sessions, today) {
  const days = daysOf(sessions);
  return !days.has(today) && days.has(shiftDay(today, -1));
}

export const todayCount = (sessions, today) => (sessions || []).filter((s) => s.day === today).length;

export function goal(sessions, today, dailyGoal) {
  const g = [1, 2, 3].includes(dailyGoal) ? dailyGoal : 1;
  const done = todayCount(sessions, today);
  return { done, goal: g, met: done >= g, ratio: Math.min(done, g) / g };
}

// The last seven days, oldest first, for the row of dots on the home screen.
export function week(sessions, today) {
  const days = daysOf(sessions);
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const day = shiftDay(today, -i);
    const [y, m, d] = parts(day);
    out.push({ day, done: days.has(day), today: i === 0, letter: 'SMTWTFS'[new Date(y, m - 1, d, 12).getDay()] });
  }
  return out;
}

// A move is worth its grade: Best 1, Fine a half, Costly nothing. The grade recorded is the FIRST pick at each move.

// Per skill: the last 10 moves in that skill. The bar fills only with practice, and it can go down.
export function mastery(sessions) {
  const by = Object.fromEntries(SKILLS.map((k) => [k.id, []]));
  for (const s of sessions || []) for (const m of s.moves || []) {
    // Own keys only: a damaged save can hold any string, and "toString" is on every object.
    const skill = Object.hasOwn(SKILL_OF, m.p) ? SKILL_OF[m.p] : null;
    if (skill && Object.hasOwn(by, skill)) by[skill].push(Object.hasOwn(WORTH, m.g) ? WORTH[m.g] : 0);
  }
  return SKILLS.map((k) => {
    const last = by[k.id].slice(-10);
    const score = last.reduce((a, b) => a + b, 0) / 10;
    return { id: k.id, name: k.name, played: last.length, score, segments: Math.floor(score * 5 + 1e-9) };
  });
}

// Skills whose bar is fuller after than before. `from` and `to` are scores, 0 to 1: the bar is drawn continuously,
// so one strong move shows.
export function gains(before, after) {
  const was = Object.fromEntries(before.map((k) => [k.id, k.score]));
  return after.filter((k) => k.score > (was[k.id] || 0) + 1e-9).map((k) => ({ id: k.id, name: k.name, from: was[k.id] || 0, to: k.score }));
}

// What one debrief celebrates: the sessions this run finished on its last day of play, and what they changed.
export function sessionEffect(sessions, runId, wholeRun) {
  const all = sessions || [];
  let last = -1;
  for (let i = all.length - 1; i >= 0; i--) if (all[i].runId === runId) { last = i; break; }
  if (last < 0) return { found: false, day: null, gains: [], streakBefore: 0, streakAfter: 0, extended: false };
  let first = last;
  if (wholeRun) while (first > 0 && all[first - 1].runId === runId && all[first - 1].day === all[last].day) first -= 1;
  const day = all[last].day;
  const before = all.slice(0, first);
  const after = all.slice(0, last + 1);
  const streakBefore = streak(before, day);
  const streakAfter = streak(after, day);
  return {
    found: true, day, gains: gains(mastery(before), mastery(after)),
    streakBefore, streakAfter, extended: !daysOf(before).has(day) && streakAfter > 0,
  };
}
