// What the brief knows about Maya's side so far (BUILD-SPEC 2.7).
// An item is learned only when the player has heard a line that says it, and its text is that line, word for word.
// Nothing here reads the hidden profile, variant or slip directly.
import { LINES, TURNS } from './core.js';

// id, section, title, the unknown-side question (or null), where it sits in the options list (or null), and how it is heard:
// `after`: the reply to one of these options. `intro`: her opening line of one of these turns. `only`: keep reply lines matching this.
const ITEMS = [
  { id: 'view', section: 'interests', title: 'How she sees the job', ask: 'How does she see the job now?', after: ['T1.p'] },
  { id: 'wall', section: 'interests', title: 'What is in her way', ask: 'What is in her way?', intro: ['T2'] },
  { id: 'pockets', section: 'interests', title: 'Which budget is spent', ask: 'Is it one budget, or no way at all?', after: ['T2.a'] },
  { id: 'who', section: 'interests', title: 'Who can say yes', ask: 'Who can say yes?', after: ['Q.who', 'T16.a'], only: /^M1\.WHO\.|^M2\.WHEN\./ },
  { id: 'ladder', section: 'interests', title: 'Who else has to agree', ask: 'Does anyone else have to agree?', after: ['Q.ladder', 'T16.a'], only: /^M1\.LADDER\.|^M2\.WHEN\./ },
  { id: 'need', section: 'interests', title: 'What she needs to take it upstairs', ask: 'What does she need to take it upstairs?', after: ['Q.need'] },
  { id: 'time', section: 'interests', title: 'How long it takes', ask: 'How long does it take?', after: ['Q.time'] },
  { id: 'hardest', section: 'interests', title: 'Which part is hardest for her', ask: 'Which part is hardest for her?', after: ['T7.c'] },
  { id: 'chris', section: 'options', under: 'lead', title: "Chris's position", ask: "Is Chris's position still in the budget?", after: ['Q.chris', 'O.chris', 'T14.b'], only: /^M1\.CHRIS\.|^M2\.LEVEL/ },
  { id: 'relevel', section: 'options', under: 'lead', title: 'Changing the level', ask: 'Could the level change, and not only the pay?', after: ['T2.b'] },
  { id: 'band', section: 'standards', title: 'The pay band', ask: null, after: ['T1n.c'], only: /^M1\.BAND\./ },
  { id: 'survey', section: 'standards', title: 'The salary survey', ask: null, after: ['T2.e'], only: /^M1\.MATCH\.ANA$/ },
  // the second meeting
  { id: 'freeze', section: 'interests', title: 'The freeze', ask: null, intro: ['F1'] },
  { id: 'herfig', section: 'options', under: 'base', title: 'Her figure in the second meeting', ask: null, intro: ['T9'], only: /^M2\.FIG\./ },
  { id: 'asked', section: 'interests', title: 'What Tom was asked', ask: null, after: ['T9.a'] },
  { id: 'limit', section: 'interests', title: 'Which limit is holding her figure', ask: null, after: ['T9.d'] },
  { id: 'backpay', section: 'options', under: 'backpay', title: 'Back-pay', ask: null, after: ['T9.e'] },
  { id: 'holder', section: 'interests', title: 'Who holds the later money', ask: null, after: ['T10.a'], only: /^M2\.TOMHOLD\.|^M2\.TOMSTEP\.NO$/ },
  { id: 'stepfig', section: 'options', under: 'step', title: 'The later step', ask: null, after: ['T10b.a', 'T10b.b', 'T10b.c', 'T10.b'], only: /^M2\.TOMSTEP\.|^M2\.CRITERIA\./ },
  { id: 'unfrozen', section: 'options', under: 'lead', title: 'What a freeze does not stop', ask: null, after: ['F1.a'], only: /^M2\.UNFROZEN\./ },
  { id: 'pot', section: 'options', under: 'oneoff', title: 'The allowance and her own money', ask: null, after: ['O.extras', 'T14.x'], only: /^M2\.GIFT\./ },
  { id: 'dates', section: 'interests', title: 'Who signs, and when the letter comes', ask: null, after: ['T16.a'] },
];
export const LEARN_IDS = ITEMS.map((i) => i.id);

const quote = (ids) => ids.map((id) => LINES[id].text).join(' ');

// steps: the replayed run. current: the state now (her opening line of the turn on screen has been heard too). idle: paused or ended.
export function learnedOf(steps, current, idle) {
  const learned = [], unknown = [];
  for (const item of ITEMS) {
    let ids = null, from = '';
    for (const st of steps) {
      if (item.after && item.after.includes(st.option.id)) { ids = st.replies; from = st.stage.label; }
      if (item.intro && item.intro.includes(st.turn)) { ids = st.intro; from = st.stage.label; }
      if (ids) { ids = ids.filter((x) => x !== 'M.PATIENCE.ALL' && (!item.only || item.only.test(x))); if (ids.length) break; ids = null; }
    }
    if (!ids && item.intro && !idle && current && item.intro.includes(current.turn)) {
      const now = TURNS[current.turn].intro(current).filter((x) => !item.only || item.only.test(x));
      if (now.length) { ids = now; from = item.intro[0] === 'T2' ? 'First meeting' : 'Second meeting'; }
    }
    if (ids) learned.push({ id: item.id, section: item.section, under: item.under || null, title: item.title, text: quote(ids), from });
    else if (item.ask) unknown.push({ id: item.id, section: item.section, ask: item.ask });
  }
  return { learned, unknown };
}
