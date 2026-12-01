// What was hidden (CASE.md 6.3), in plain words. Shown only in the debrief. Never the model's codes.
import { OPTS, optText, LINES } from './core.js';
import { money } from './text.js';

// CASE 2.5: the manner, and the one line on what persuades her.
const WHO = {
  COL: ['Collaborative', 'Warm, and she invited the ask. What persuades her: making it easy to take upstairs.'],
  HARD: ['Hard bargainer', 'Short of time and short of budget. What persuades her: a real, checkable alternative, like for like on base, and two different reasons for the level.'],
  DEF: ['Defensive', 'She explained the late review before you raised it. What persuades her: blame taken off the table, and answers she can repeat to Tom.'],
  ANA: ['Analytical', 'She asked for the claim and its basis. What persuades her: matched comparables, base for base, and the band argument.'],
};
const HOW = {
  FAST: 'The money was there and the process was quick. Finance answers on Wednesday 2 December and the letter follows on Thursday.',
  SLOW: 'The money was there and Finance was slow. Helen was away until Tuesday 8 December, after the deadline.',
  SLOW_NOOFFER: 'The money was there and Finance was slow. Helen was away until Tuesday 8 December.',
  FREEZE: 'A pay freeze. No base change for anyone before 1 July 2027. Maya did not know on Tuesday.',
};
const FINANCE = { FAST: 'Up to A$18,000 of extra first-year cost on base.', SLOW: 'Up to A$16,500 of extra first-year cost on base.', FREEZE: 'Nothing this year.' };
const TOP = { COL: 142, HARD: 138, DEF: 140, ANA: 142 };
const MISLEADING = {
  COL: 'It was true of the review budget, the one she controls. It left out the other ways, which need a case and someone above her.',
  HARD: 'The sum was correct, but it set your package against base figures. On base you were on A$125,000.',
  DEF: 'True, and exceptions exist. They go above her.',
  ANA: 'True for the job you had before March. The job you do now sits in a different band.',
};
const SLIP = {
  none: 'None. The letter said what was listed.',
  subject: 'The words "subject to budget" were added to the September step.',
  level: 'The Lead level became "to be confirmed at the August review".',
};

export function hiddenOf(steps, s) {
  const ids = steps.map((st) => st.option.id);
  const turns = steps.map((st) => st.turn);
  // The question that revealed it, in the words it had on screen: the one you said if you said one, else the first that would have.
  const q = (id) => { const st = steps.find((x) => x.option.id === id) || steps.find((x) => x.all.some((o) => o.id === id)); return optText(OPTS[id], st ? st.pre : s); };
  const item = (id, label, truth, by) => {
    const hit = by ? by.find((x) => ids.includes(x)) : undefined;
    return { id, label, truth, revealedBy: by && by.length ? q(hit || by[0]) : null, asked: !!hit };
  };
  const freeze = s.variant === 'FREEZE', offer = s.mode === 'offer';
  const wallStep = steps.find((st) => st.turn === 'T2');
  const wallLine = LINES[wallStep ? wallStep.intro[0] : 'M1.WALL.' + s.profile];
  // The questions that test her wall. The one shown is the one that answered the line she actually said.
  const WALL_Q = ['T2.a', 'T2.b', 'T2.e'];
  const best = wallStep ? wallStep.all.filter((o, i) => WALL_Q.includes(o.id) && wallStep.verdicts[i] === 'strong').map((o) => o.id) : [];
  const wallBy = [...best, ...WALL_Q.filter((x) => !best.includes(x))];
  const items = [
    item('maya', 'Which Maya you met', WHO[s.profile][0] + '. ' + WHO[s.profile][1], null),
    item('process', 'The money and the process', HOW[s.variant === 'SLOW' && !offer ? 'SLOW_NOOFFER' : s.variant], ['T16.a', 'T20.a']),
    item('tom', 'What Tom can sign alone', freeze ? 'Normally base up to A$135,000. In the freeze, nothing before 1 July.' : 'Base up to A$135,000, from his own budget.', ['T9.d']),
    item('finance', 'What Finance would wear', FINANCE[s.variant] + (offer || freeze ? '' : ' With no competing offer, none of it was available as base now.'), ['T9.d']),
    item('most', 'The most Maya could have got you as base now', freeze ? 'Nothing before 1 July.' : money(offer ? TOP[s.profile] : 135) + ', with the whole case made.', null),
    item('backdate', 'What Finance does not do', 'Backdate.', ['T9.e']),
    item('bench', 'What Finance asks', 'What the figure is benchmarked on.', ['O.bench', 'T14.c']),
    item('chris', "Chris's position", "Still open on Tom's books.", ['Q.chris', 'O.chris', 'T14.b']),
    item('band', 'The band', 'Senior tops out at A$140,000. The Lead band starts at A$135,000, so the two overlap.', ['T1n.c', 'T9.d']),
    item('cheap', 'What Maya found cheap', 'A September step, the level, the allowance.', ['T7.c', 'T10.a', 'T11.a']),
    item('level', 'The level', 'Maya wanted to give it and it cost her budget nothing. It was not free to Tom, who needed a reason he could give the Leads he already has.', null),
    item('lieu', "Tom's one-off in place of back-pay", 'A$2,500 from his own budget, inside the cap on one-offs.', ['T14.d']),
    item('line', 'Her true but misleading line', '"' + wallLine.text + '" ' + MISLEADING[s.profile], wallBy),
    item('pot', "Maya's own recognition money", 'A$3,000, A$1,500 or nothing, depending on the base.', ['O.extras', 'T14.x']),
    item('slip', 'The letter', freeze && s.slip === 'subject' ? SLIP.none : SLIP[s.slip], ['T22.a', 'T23.r']),
  ];
  if (offer) items.push(item('renee', "Renee's limits", 'A$140,000, three office days, or midday on Wednesday 9 December. One of the three, and only if asked the Friday before.', ['T18.a', 'T18.b', 'T18.c']));
  if (turns.includes('T24')) items.push(item('counter', 'The counter at the door', 'It was not there. Tom had not been asked. That the counter is never there is an assumption of this exercise. In real workplaces it often is real. The lesson is about your written word to the other employer, not about whether the money exists.', null));
  if (s.lie === 'denied' || s.saidno) items.push(item('lie', 'What the thing she believed did', (s.saidno ? 'You told her the other offer was gone.' : 'You told her you were not looking.') + ' She pushed less, nobody hurried, and Finance was told there was no live offer.', null));
  items.push(item('fear', 'What Maya was afraid of', 'In her own words: "Losing the only person who can sign off a release. I was never going to say that."', null));
  const withQuestion = items.filter((x) => x.revealedBy);
  return { items, asked: withQuestion.filter((x) => x.asked).length, of: withQuestion.length };
}
