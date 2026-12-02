// The AI coach: a small server (worker/) that grades a reply said in your own words. For friends only: it needs a code.
// The server's address is set when the site is built (VITE_COACH_URL). Without it, nothing here shows.
import { opening } from '../scenes/engine.js';
import { speakerInfo } from '../scenes/topics.js';

let built = '';
try { built = (import.meta.env && import.meta.env.VITE_COACH_URL) || ''; } catch { built = ''; }
export const COACH_URL = String(built).replace(/\/+$/, '');
export const coachReady = (settings) => !!COACH_URL && !!(settings && settings.coachCode);

async function call(path, code, body) {
  let res;
  try {
    res = await fetch(COACH_URL + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + code, ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    return { error: 'The coach could not be reached. Check your connection.' };
  }
  let data = {};
  try { data = await res.json(); } catch { data = {}; }
  if (!res.ok) return { error: data.error || 'The coach could not grade that (' + res.status + ').', left: data.left };
  return data;
}

// Does this code work? { ok, name, left } or { error }.
export const checkCode = (code) => call('/check', code);

// Grade your own line at the move on screen in a run.
export function gradeLine(code, lesson, run, said) {
  const k = run.path.length - 1;
  return gradeMove(code, lesson, run.at, said, k > 0 ? run.path[k - 1] : -1, k > 0 && run.picks[k - 1] ? run.picks[k - 1].final : null);
}

// Grade your own line at move i, reached from move `from` with option `kept` (or on its own, for a drill).
export function gradeMove(code, lesson, i, said, from = -1, kept = null) {
  const move = lesson.moves[i];
  const open = opening(lesson, i, kept, from);
  return call('/grade', code, {
    title: lesson.title, skill: lesson.skill, brief: (lesson.brief || []).join('\n\n'),
    speaker: open.speaker, role: speakerInfo(lesson, open.speaker).role, theySaid: [open.grey, open.text].filter(Boolean).join(' '),
    said,
    options: move.options.map((o) => ({ id: o.id, say: o.say, grade: o.grade, approach: o.approach, note: o.note })),
  });
}
