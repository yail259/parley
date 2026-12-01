// One line, not a menu. The content writes some Next and Better lines as a set of cases ("If she said X: '...'
// If she said Y: '...'"), because the script has to cover every state. On screen the app knows which state this is,
// so it shows the one line that applies, with a plain label. Where no line applies, it says so in one sentence.
//
// This file is the app's reading of the content, not new behaviour: verdicts, options and replies are untouched.
// The few sentences written here (marked NEW) are logged in content/salary/REVIEW-LOG.md, to be folded into the model.
import * as E from './model/engine.js';

// "If a: 'x' If b: 'y'" or "... Otherwise: 'y'" or "Earlier, ...: 'x'"  ->  [{ when, line }]
export function branches(text) {
  const parts = String(text || '').split(/' (?=(?:If |Otherwise: ))/);
  const out = [];
  for (const part of parts) {
    const at = part.indexOf(": '");
    if (at < 0) return [];
    out.push({ when: part.slice(0, at), line: part.slice(at + 3).replace(/'$/, '') });
  }
  return out;
}

// The words of a strong option open in this state, first match in `prefer`, else any.
function strongLine(ctx, o, s, prefer = []) {
  const all = E.options(s).filter((x) => x.id !== o.id && E.verdictOf(x, s) === 'strong');
  const hit = prefer.map((id) => all.find((x) => x.id === id)).find(Boolean) || all[0];
  return hit ? ctx.optText(hit, s) : null;
}

const BUILD = ['O.why', 'O.lead', 'T14.l', 'T14.b', 'O.chris', 'T14.c', 'O.bench', 'O.gap', 'T14.x', 'O.extras', 'T14.d', 'T14.a'];
const WALL = { COL: ['T2.a'], DEF: ['T2.a'], HARD: ['T2.e'], ANA: ['T2.b', 'T2.e'] };
const better = (text) => ({ label: 'Better line', text });
const last = (text) => { const b = branches(text); return b.length ? b[b.length - 1].line : text; };

// (option, state before the move, verdict, the content's own line) -> { label, text, spoken? } or null to keep the content's line.
const RULES = {
  // The wall: the better line is the one that answers what she actually said.
  'T2.a': (ctx, o, s, good, base) => (good ? null : better(strongLine(ctx, o, s, WALL[s.profile]) || last(base.text))),
  'T2.b': (ctx, o, s, good, base) => (good ? null : better(strongLine(ctx, o, s, WALL[s.profile]) || last(base.text))),
  'T2.e': (ctx, o, s, good, base) => {
    if (!good) return better(strongLine(ctx, o, s, WALL[s.profile]) || base.text);
    const b = branches(base.text);
    if (b.length < 2) return null;
    return { label: 'Next line', text: s.profile === 'ANA' ? b[0].line : b[1].line };   // only the analytical Maya names a survey
  },
  'T7.a': (ctx, o, s, good, base) => {
    if (good) return null;
    const b = branches(base.text);
    return b.length ? { label: 'What would have worked earlier, in place of the low figure', text: b[0].line } : null;
  },
  // Trading down to her figure. With a September step on the table the two-package line was on screen. Without one, the
  // better move was one turn back.
  'T11.b': (ctx, o, s) => (s.wantstep && ctx.OPTS['T11.a']
    ? better(ctx.optText(ctx.OPTS['T11.a'], s))
    : { label: 'Better move', text: 'The better move was earlier: asking who could sign the later money.', spoken: false }),
  // The decision.
  'T23.a': (ctx, o, s, good, base) => {
    if (good) return null;
    const b = branches(base.text);
    if (!s.read) return better(ctx.OPTS['T23.r'] ? ctx.optText(ctx.OPTS['T23.r'], s) : (b[0] ? b[0].line : base.text));
    if (ctx.verdict === 'defensible') return { label: 'Better move', text: 'You kept a promise, and it had a price. The better move was earlier: not promising to stay on a package below your walk-away.', spoken: false };
    return better(b[1] ? b[1].line : base.text);
  },
  'T23.b': (ctx, o, s, good, base) => {
    if (good) return null;
    const b = branches(base.text);
    if (s.letter && !s.read) return better(ctx.OPTS['T23.r'] ? ctx.optText(ctx.OPTS['T23.r'], s) : (b[0] ? b[0].line : base.text));
    return better(ctx.OPTS['T23.a'] && s.letter ? ctx.optText(ctx.OPTS['T23.a'], s) : (b[1] ? b[1].line : base.text));
  },
};
// Building the package: the better line is the strong move that was open, in its own words.
for (const id of ['O.gap', 'O.chris', 'O.bench', 'O.lead', 'O.extras', 'T14.x', 'T14.a', 'T14.b', 'T14.c', 'T14.d']) {
  RULES[id] = (ctx, o, s, good, base) => (good ? null : better(strongLine(ctx, o, s, BUILD) || last(base.text)));
}

export function resolveLine(ctx, o, s, verdict, base) {
  const rule = RULES[o.id];
  if (!rule) return base;
  const good = verdict === 'strong' || verdict === 'recovery';
  const r = rule({ ...ctx, verdict }, o, s, good, base);
  if (!r || !r.text) return base;
  return { ...base, label: r.label || base.label, text: r.text, ...(r.spoken === false ? { spoken: false } : {}) };
}
