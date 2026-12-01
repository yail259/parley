// Skill levels: how far each of the seven skills has come, from every finished session. Pure, like habit.js.
// A Best first pick earns points by the level it was played at (learn 1, practice 2, pressure 3). A Fine pick above
// learn earns one. Nothing is taken away: a skill's level only grows. Its recent form (the last ten moves) is shown beside it.
import { SKILLS, SKILL_OF, WORTH } from '../salary2/index.js';

export const SKILL_NAMES = {
  problem: 'Problem first', interests: 'Their side', standards: 'Standards', figure: 'Your number',
  trades: 'Trades and options', alternative: 'Your alternative', paper: 'Paper and honesty',
};
export const SKILL_MEANINGS = {
  problem: 'Say what changed as a shared problem, before any number.',
  interests: 'Ask what they need, who decides, and what is in their way.',
  standards: 'Give an outside measure they can check.',
  figure: 'Name a figure with a reason, hold it, and keep your floor to yourself.',
  trades: 'Trade across issues, and move only for something.',
  alternative: 'Know your alternative and say it plainly, without a threat.',
  paper: 'Tell the truth, read before you sign, and get it in writing.',
};
export const LEVELS = [
  { name: 'New', at: 0 }, { name: 'Aware', at: 3 }, { name: 'Practised', at: 8 },
  { name: 'Steady', at: 16 }, { name: 'Fluent', at: 30 }, { name: 'Mastered', at: 50 },
];
const POINTS = { learn: { best: 1, fine: 0 }, practice: { best: 2, fine: 1 }, pressure: { best: 3, fine: 1 } };

export function levelOf(points) {
  let k = 0;
  for (let i = 0; i < LEVELS.length; i++) if (points >= LEVELS[i].at) k = i;
  const nx = LEVELS[k + 1] || null;
  return { level: k, levelName: LEVELS[k].name, points, next: nx ? nx.at : null, ratio: nx ? (points - LEVELS[k].at) / (nx.at - LEVELS[k].at) : 1 };
}

export function skillLevels(sessions) {
  const pts = Object.fromEntries(SKILLS.map((k) => [k.id, 0]));
  const recent = Object.fromEntries(SKILLS.map((k) => [k.id, []]));
  for (const s of sessions || []) {
    const table = POINTS[s && s.tier] || POINTS.learn;
    for (const m of (s && s.moves) || []) {
      const skill = m && Object.hasOwn(SKILL_OF, m.p) ? SKILL_OF[m.p] : null;
      if (!skill || !Object.hasOwn(pts, skill)) continue;
      pts[skill] += Object.hasOwn(table, m.g) ? table[m.g] : 0;
      recent[skill].push(Object.hasOwn(WORTH, m.g) ? WORTH[m.g] : 0);
    }
  }
  return SKILLS.map((k) => {
    const last = recent[k.id].slice(-10);
    return { id: k.id, name: SKILL_NAMES[k.id] || k.name, meaning: SKILL_MEANINGS[k.id] || '', ...levelOf(pts[k.id]), moves: recent[k.id].length, form: last.length ? last.reduce((a, b) => a + b, 0) / last.length : null };
  });
}
