// Small text helpers shared by the engine's player-facing parts.

// 138 (thousands) or 138000 (dollars) to 'A$138,000'.
export function money(n) {
  const d = Math.round(Math.abs(n) < 1000 ? n * 1000 : n);
  const digits = String(Math.abs(d)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (d < 0 ? 'minus A$' : 'A$') + digits;
}

const OPT_ID = '(?:T\\d+[a-z]*|[LRFQO]\\d*|T\\d+N)\\.[a-z0-9]+';
// The content's coach notes name another option by its id in a few places. Ids are model jargon, so they are taken out here.
// Nothing else in a note is changed.
export function plain(text) {
  if (!text) return '';
  return text
    .replace(new RegExp('\\s*\\(' + OPT_ID + '\\)', 'g'), '')
    .replace(new RegExp(',? at ' + OPT_ID + ':', 'g'), ':')
    .replace(new RegExp('\\b' + OPT_ID + ' can\\.', 'g'), 'A later line can.')
    .replace(new RegExp('\\b' + OPT_ID + '\\b', 'g'), 'another line');
}

// Split a coach note at the end of its first sentence: the first '.', '?' or '!' followed by a space, at least 30 characters in.
export function splitCoach(text) {
  const t = plain(text);
  for (let i = 29; i < t.length - 1; i++) {
    if ((t[i] === '.' || t[i] === '?' || t[i] === '!') && t[i + 1] === ' ') return { did: t.slice(0, i + 1), why: t.slice(i + 2) };
  }
  return { did: t, why: '' };
}

// Evidence grades carry section codes of the evidence file. They are removed for the screen.
export function plainEvidence(text) {
  return (text || '')
    .replace(/\s*\(E\d+(, E\d+)*\)/g, '')
    .replace(/\s*\([^()]*\bE\d+\b[^()]*\)/g, '')
    .replace(/\s*\bE\d+\b/g, '');
}

export const VERDICT_LABEL = { strong: 'Strong', defensible: 'Defensible', mistake: 'Mistake', breach: 'Breach', recovery: 'Best recovery' };
