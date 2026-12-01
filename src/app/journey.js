// The journey: every lesson in one path, in four chapters, mixing topics so no two lessons in a row feel the same.
// Each lesson opens once the one before it on the path has been played; a chapter ends on a final talk. Your rank comes
// from the stars you have earned (one per level cleared). Pure: everything is read from the saved state.
import { sceneByUnit } from '../scenes/index.js';
import { ahead, isTree } from '../scenes/engine.js';
import { lessonResult, tierStatus, endingsFound } from './progress.js';

export const CHAPTERS = [
  { id: 'ask', title: 'Ask for it', blurb: 'Open the talk on the problem, not on a number.',
    units: ['scene-salary-opening', 'scene-bills-renewal', 'scene-friends-trip-money', 'scene-home-rent-rise'] },
  { id: 'hold', title: 'Hold your ground', blurb: 'Name a figure with a reason, and keep it when they push.',
    units: ['scene-salary-number', 'scene-bills-warranty', 'scene-family-christmas', 'scene-salary-offer'] },
  { id: 'their-side', title: 'Their side of it', blurb: 'Find what they need, then make it easy to say yes.',
    units: ['scene-home-never-leaves', 'scene-salary-her-number', 'scene-bills-quote', 'scene-family-visit', 'scene-home-changing-story', 'scene-bills-install'] },
  { id: 'close', title: 'Trade and close', blurb: 'Trade across issues, and leave with it in writing.',
    units: ['scene-salary-package', 'scene-salary-no-budget', 'scene-salary-letter', 'scene-family-seventy', 'scene-salary-whole-talk'] },
];

// Ranks by stars earned. 3 stars a lesson: learn, practice, pressure.
export const RANKS = [
  { name: 'Newcomer', at: 0 }, { name: 'Asker', at: 3 }, { name: 'Holder', at: 8 }, { name: 'Trader', at: 16 },
  { name: 'Closer', at: 26 }, { name: 'Negotiator', at: 38 }, { name: 'Master', at: 52 },
];

const ORDER = CHAPTERS.flatMap((c) => c.units);
// A lesson on the path is open when it has been played, or the one before it on the path has. A lesson not on the path
// (an uploaded scenario, or one added later) is always open.
export function journeyLocked(state, unitId) {
  const i = ORDER.indexOf(unitId);
  if (i <= 0) return false;
  if (lessonResult(state, unitId).played) return false;
  // Skip lessons whose file is missing, so a gap never locks the rest.
  for (let k = i - 1; k >= 0; k--) if (sceneByUnit(ORDER[k])) return !lessonResult(state, ORDER[k]).played;
  return false;
}

export function rankOf(stars) {
  let k = 0;
  for (let i = 0; i < RANKS.length; i++) if (stars >= RANKS[i].at) k = i;
  const nx = RANKS[k + 1] || null;
  return { level: k + 1, name: RANKS[k].name, stars, next: nx ? nx.at : null, nextName: nx ? nx.name : null, ratio: nx ? (stars - RANKS[k].at) / (nx.at - RANKS[k].at) : 1 };
}

// The whole path as the home screen draws it.
export function journey(state) {
  let current = null;
  let stars = 0, maxStars = 0, endings = 0, maxEndings = 0;
  const chapters = CHAPTERS.map((c) => {
    const nodes = c.units.map((unit) => {
      const lesson = sceneByUnit(unit);
      if (!lesson) return null;
      const t = tierStatus(state, unit);
      const played = lessonResult(state, unit).played;
      const locked = journeyLocked(state, unit);
      const ends = Array.isArray(lesson.endings) ? lesson.endings.length : 0;
      stars += t.stars; maxStars += 3;
      endings += Math.min(endingsFound(state, unit).length, ends); maxEndings += ends;
      const node = { unit, title: lesson.title, scene: true, moves: isTree(lesson) ? ahead(lesson, 0) : lesson.moves.length, minutes: lesson.minutes, card: lesson.card || lesson.skill || '', boss: !!lesson.boss, stars: t.stars, played, locked, endings: endingsFound(state, unit).length, of: ends, current: false };
      if (!current && !played && !locked) { current = node; node.current = true; }
      return node;
    }).filter(Boolean);
    const done = nodes.filter((n) => n.played).length;
    return { ...c, nodes, done, open: nodes.some((n) => !n.locked) };
  }).filter((c) => c.nodes.length);
  return { chapters, current, stars, maxStars, endings, maxEndings, rank: rankOf(stars) };
}
