// Lessons and the capstone for the salary case (CONTENT-STANDARD section 1, REBUILD-SPEC section 2).
// A lesson is a stretch of the full game: a fixed entry history is played through the engine, then the player plays
// the lesson's turns, and the lesson is over when the turn leaves that set or the run ends. Nothing here changes the model.
// This file is data only: it imports nothing, so the app can copy it as it is. build.mjs checks it (C1, C2, C3, C12, C13, C16).
//
// Fields of a lesson:
//   id, n, title, skill (one line for the card, 10 words at most), skillId (a skill bar id)
//   mode, profiles, variants, slips   the worlds it may be played in; the first of each list is the home world
//   entry(profile, variant)           the option ids played before the player takes over; each must be Best where it is played
//   start, turns                      the turn the entry lands on, and the turns that belong to the lesson
//   moves [a, b]                      a: shortest path made only of Best moves; b: longest path of any moves (the build measures both)
//   brief                             60 words at least; with the card's meta line and the skill line, which are printed above it, 120 at most
//                                     (the build counts all three); sentences of 20 words at most; paragraphs are split by a blank line
//   more [{ label, text }]            behind the one "More" link, 200 words at most in all
//   results [{ test(s, _, said), text }]  the result line, 16 words at most; first match wins. It states where the conversation ENDED:
//                                     s is the end state and said the option ids of the path as it finished (after any retry). The second
//                                     argument (the first-pick ids) is passed for the truth line only: a result test that reads it fails the build.
//   truth(s, firsts)                  one more sentence (16 words at most) for a fact that only makes sense at the end, or null

const M1T = ['T1', 'T1n', 'T1b', 'T1f', 'T2', 'R', 'T3', 'T4', 'T5', 'T5N', 'T6', 'L1', 'T7', 'T7N', 'T8'];
const inFirstMeeting = (s) => M1T.includes(s.turn);
const told = (s) => (s.offer === 'told' || s.offer === 'threat') && !s.saidno;
const slipLeft = (s) => !!s.letter && (s.letter.subj || s.letter.lvlslip) && !s.fixed;

// ---------- shared entry histories (option ids) ----------
const WALL = { COL: 'T2.a', DEF: 'T2.a', HARD: 'T2.e', ANA: 'T2.b' };
const ASKED = (p) => ['T1.p', WALL[p], 'Q.who', 'Q.need'];
const FIGURE = (p) => [...ASKED(p), 'T1n.a', 'T1f.a'];
const TUESDAY = (p) => [...FIGURE(p), 'T5.a', 'T6.a', 'T7.a', 'T8.a'];
// Up to the second building screen (T13). DEF and HARD raise an objection first (T12); COL and ANA, whose wall was answered on Tuesday, do not.
const HERNUM = {
  COL: ['T9.a', 'T10.a', 'T11.a'], HARD: ['T9.a', 'T10.a', 'T11.a', 'O.chris'],
  DEF: ['T9.a', 'T10.a', 'T11.a', 'O.gap'], ANA: ['T9.a', 'T10.a', 'T10b.a', 'T11.a'],
};
const PACKAGE = { COL: ['O.chris', 'T14.x'], HARD: ['O.lead', 'T14.x'], DEF: ['O.chris', 'T14.x'], ANA: ['O.extras', 'T14.a'] };
const THURSDAY = (p) => [...TUESDAY(p), ...HERNUM[p], ...PACKAGE[p], 'T15.a', 'T16.a'];

// ---------- the "More" blocks ----------
const ADS = { label: 'Your three job ads', text: 'One matches part of your work: A$140,000 to A$150,000. The closest match is A$144,000 to A$152,000, with a midpoint of A$148,000. The third, A$145,000 to A$160,000, is for a manager of four staff. You manage none. All are base pay, with super on top.' };
const MATTERS = { label: 'What matters to you, in order', text: 'Base pay first: it repeats every year. Then the Lead level, which moves you to a higher band. Then certainty: a letter you have read. Extras come last: back pay, a one-off payment, the on-call allowance.' };
const NUMBERS = { label: 'Your numbers', text: 'Now: A$125,000 base. Target: the Lead level and A$145,000 by a written date. Floor, the least you would stay for: A$136,000 a year in writing, before Halden\'s deadline. That is Halden\'s base less A$1,000 a year for each of its two extra office days.' };
const NUMBERS_N = { label: 'Your numbers', text: 'Now: A$125,000 base. Target: the Lead level and A$145,000 by a written date. You have no other offer, so your floor, the least you would accept, is what you have now.' };
const HALDEN = { label: 'The other offer', text: 'Halden, another Sydney company: Senior Platform Engineer, A$138,000 base plus super, four days a week in the office. They want an answer by 5 pm on Friday 4 December. Renee, their talent partner, is your contact.' };
const MORE_OFFER = [ADS, MATTERS, NUMBERS, HALDEN];
// Lesson 7 starts after Halden moved its date, so its block says so (the brief gives Wednesday 9 December).
const HALDEN_LATER = { label: 'The other offer', text: 'Halden, another Sydney company: Senior Platform Engineer, A$138,000 base plus super, four days a week in the office. Their first deadline was Friday 4 December. They moved it to midday on Wednesday 9 December. Renee, their talent partner, is your contact.' };
const MORE_LETTER = [ADS, MATTERS, NUMBERS, HALDEN_LATER];
const MORE_NOOFFER = [ADS, MATTERS, NUMBERS_N];

// A figure you said would do: the result line names it, and fix lists the moves that can have said it, so the debrief's
// "To fix" row points at the same move the headline is about.
const CAP_MOVES = ['T1.d', 'T2.c', 'T1n.d', 'T1b.c', 'T1b.d', 'T1f.b', 'T6.b', 'T7.b', 'T11.c'];
const WOULD_DO = [130, 135, 138, 140, 142].map((c) => ({ test: (s) => s.cap === c, text: 'You said A$' + c + ',000 would do. It is now the most she will ask for.', fix: CAP_MOVES }));

export const LESSONS = [
  {
    id: 'opening', n: 1, title: 'The opening', skill: 'Put the problem before any number.', skillId: 'problem',
    mode: 'nooffer', profiles: ['COL', 'ANA', 'DEF'], variants: ['FAST'], slips: ['none'],
    entry: () => [], start: 'T1', turns: ['T1', 'T2', 'R', 'T3', 'T4'], moves: [4, 5],
    brief: 'You are a Senior Platform Engineer at Corrimal, a Sydney software company. Your base pay is A$125,000.\n\nIn March Chris, the Lead engineer, left and was not replaced. Since then you have owned the platform, signed off every release and run the on-call roster. Your title and pay did not change, and your August pay review never happened.\n\nYou have half an hour with Maya, your manager. You want the Lead level and A$145,000. This lesson is the first few minutes: how you open, and what you do when she says no.',
    more: MORE_NOOFFER,
    results: [
      ...WOULD_DO,
      { test: (s) => s.high, text: 'You asked for A$160,000, and Maya now doubts the rest of your case.' },
      { test: (s) => !inFirstMeeting(s) && s.pinned, text: 'You stopped the meeting, with Thursday fixed. Your questions went unasked.' },
      { test: (s) => !inFirstMeeting(s), text: 'Maya ended the meeting early. No day was fixed to talk again.' },
      { test: (s) => s.ask > 0, text: 'Your figure is on the table. Whether the job has changed was never agreed.' },
      { test: (s) => !s.scope, text: 'You asked about pay, but never said the job had changed. No number yet.' },
      { test: (s, _, said) => !s.kWho && !s.sponsorPt && (said.includes('T1.g') || (said.includes('T2.d') && !said.includes('R.a'))), text: 'Maya heard a complaint, not a changed job. No number yet.' },
      { test: (s) => s.kWho, text: 'The problem is on the table, and you know who decides. No number yet.' },
      { test: () => true, text: 'The problem is on the table. No number yet.' },
    ],
    truth: () => null,
  },
  {
    id: 'number', n: 2, title: 'Your number', skill: 'Name your figure with a reason, and hold it.', skillId: 'figure',
    mode: 'nooffer', profiles: ['COL', 'HARD', 'ANA', 'DEF'], variants: ['FAST'], slips: ['none'],
    entry: (p) => ASKED(p), start: 'T1n', turns: ['T1n', 'T1b', 'T1f', 'T5N', 'T7N', 'T8'], moves: [5, 6],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nYou are half way through a meeting with Maya, your manager. You opened with the problem, and she agreed the job has grown. You asked who decides: Tom, her director. She needs one page from you. Neither of you has said a figure yet.\n\nYou want the Lead level and A$145,000. Now you name your figure.',
    more: MORE_NOOFFER,
    results: [
      { test: (s) => s.lie === 'live', text: 'You claimed an offer you do not have. Maya will ask to see it.' },
      { test: (s) => s.lie === 'implied', text: 'You hinted at options you do not have, and Maya did not believe it.' },
      ...WOULD_DO,
      { test: (s) => s.high, text: 'You asked for A$160,000, and Maya now doubts the rest of your case.' },
      { test: (s) => s.ask === 148 && s.pinned, text: 'A$148,000 is on the table with its reason, and Thursday is fixed.' },
      { test: (s) => s.ask === 148, text: 'A$148,000 is on the table with its reason. No day is fixed to hear back.' },
      { test: (s) => s.ask === 145, text: 'You asked for A$145,000, your target. There is no room left above it.' },
      { test: () => true, text: 'Your figure is on the table.' },
    ],
    truth: () => null,
  },
  {
    id: 'offer', n: 3, title: '"Is there another offer?"', skill: 'Be honest about your other offer. Keep your floor private.', skillId: 'alternative',
    mode: 'offer', profiles: ['COL', 'HARD', 'DEF', 'ANA'], variants: ['FAST'], slips: ['none'],
    entry: (p) => FIGURE(p), start: 'T5', turns: ['T5', 'T6', 'L1', 'T7', 'T8'], moves: [4, 4],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nYou are in a meeting with Maya, your manager. She agreed the job has grown, and Tom, her director, decides. You asked for A$148,000 and the Lead level, and held it.\n\nYou also hold a written job offer from Halden, another Sydney company. Maya does not know. Halden means two more office days a week than now. Counting that, the offer is worth A$136,000 a year to you. You would rather stay.',
    more: MORE_OFFER,
    results: [
      { test: (s) => s.lie === 'denied', text: 'You said you are not looking while holding an offer. That can come out.' },
      { test: (s) => s.lie === 'live' || s.lie === 'dead', text: 'The offer figure you gave Maya is not the real one.' },
      { test: (s) => s.lie === 'early', text: 'You corrected the figure yourself. It cost some trust, and the meeting went on.' },
      { test: (s) => s.cap > 0, text: 'You named the least you would take. It is now the most she will ask for.', fix: ['T6.b', 'T7.b'] },
      { test: (s) => s.offer === 'told' && s.stayleak, text: 'Maya knows about the offer, and that you would not take it.' },
      { test: (s) => s.offer === 'hidden', text: 'Maya does not know about the offer or its date.' },
      { test: (s) => s.offer === 'threat', text: 'Maya knows about the offer, and heard it as a deadline pointed at her.' },
      { test: (s) => told(s) && s.pinned, text: 'Maya knows about the offer and its date. Your floor is private. Thursday is fixed.' },
      { test: () => true, text: 'Maya knows about the offer and its date.' },
    ],
    // The result line says where it ended. When a first answer was not true and was taken back, this line says so,
    // so the headline and the counts under it (which judge first picks) do not pull apart.
    truth: (s, firsts) => (!s.lie && firsts.some((id) => ['T5.e', 'T6.d'].includes(id)) ? 'Your first answer was not true. The second one was.' : null),
  },
  {
    id: 'hernumber', n: 4, title: 'Her number', skill: 'Ask what is behind her figure before you move.', skillId: 'interests',
    mode: 'offer', profiles: ['DEF', 'HARD', 'ANA'], variants: ['FAST'], slips: ['none'],
    entry: (p) => TUESDAY(p), start: 'T9', turns: ['T9', 'T10', 'T10b', 'T11', 'T12'], moves: [4, 4],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nOn Tuesday you asked Maya, your manager, for A$148,000 and the Lead level. She has seen your written offer from Halden, another company: A$138,000.\n\nIt is Thursday. Maya has spoken to Tom, her director. Dev in HR writes any letter, and Helen in Finance signs anything large.\n\nYou want the Lead level and A$145,000 by a written date. Halden\'s offer is worth A$136,000 a year to you. If Corrimal does not beat that by Friday 4 December, you take Halden.',
    more: MORE_OFFER,
    results: [
      { test: (s) => s.end === 'promise', text: 'You took her first figure and let the other offer go, with nothing in writing.' },
      { test: (s) => s.shape === 'flat' && s.cap > 0, text: 'You took Tom\'s figure. It is now the most Maya will ask for.' },
      { test: (s) => s.split, text: 'You offered to split the difference. Maya has stopped looking for more.' },
      { test: (s) => s.nolead, text: 'You gave up the level and the extras for a little more base.' },
      { test: (s) => s.shape === 'meso' && s.kOpen, text: 'You saw her whole offer, then gave Maya a choice of packages to take back.' },
      { test: (s) => s.shape === 'meso', text: 'Maya has a choice of packages to take back to Tom.' },
      { test: () => true, text: 'Her figure is on the table, and you have answered it.' },
    ],
    truth: () => null,
  },
  {
    id: 'package', n: 5, title: 'The package', skill: 'Build the whole deal, then check who signs it.', skillId: 'trades',
    mode: 'offer', profiles: ['COL', 'DEF', 'HARD', 'ANA'], variants: ['FAST', 'SLOW'], slips: ['none'],
    entry: (p) => [...TUESDAY(p), ...HERNUM[p]], start: 'T13', turns: ['T13', 'T14', 'T15', 'T16', 'T16b'], moves: [4, 5],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nIt is Thursday, your second meeting with Maya, your manager. She has seen your written offer from Halden: A$138,000. Tom, her director, came back below your A$148,000. The Lead level is not agreed yet.\n\nStill open: the on-call allowance, who signs, and by when. Helen runs Finance. Dev in HR writes the letter. Halden\'s offer is worth A$136,000 a year to you. If Corrimal does not beat that in writing by Friday 4 December, you take Halden.',
    more: MORE_OFFER,
    results: [
      { test: (s) => s.released, text: 'You let the other offer go before any letter exists.' },
      { test: (s) => s.fakedl, text: 'Only Tom\'s part can be signed by your made-up Monday.' },
      { test: (s) => s.saidno, text: 'You told Maya the other offer was gone. It is not.' },
      { test: (s) => s.commit === 'over', text: 'You told Maya you are staying whatever comes back.' },
      { test: (s) => s.dates && s.interim, text: 'The package is listed, you know who signs, and Tom will write his part by Friday.' },
      { test: (s) => s.dates, text: 'The package is listed, and you know who signs each part and by when.' },
      { test: (s) => s.emailed, text: 'The package is listed and will be confirmed by email. You did not ask who signs.' },
      { test: () => true, text: 'The package is listed. You do not know who signs it or when.' },
    ],
    truth: (s) => (s.variant === 'SLOW' && !s.dates ? 'Finance cannot answer before your deadline, and you never asked who signs.' : null),
  },
  {
    id: 'nobudget', n: 6, title: '"There\'s no budget"', skill: 'When the money is frozen, get the rest in writing.', skillId: 'paper',
    mode: 'offer', profiles: ['COL', 'HARD', 'DEF', 'ANA'], variants: ['FREEZE'], slips: ['none'],
    entry: (p) => TUESDAY(p), start: 'F1', turns: ['F1', 'F2', 'F3', 'T16'], moves: [4, 4],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nOn Tuesday you asked Maya, your manager, for A$148,000 and the Lead level. She has seen your written offer from Halden, another company: A$138,000.\n\nIt is Thursday. Maya has spoken to Tom, her director, and she has bad news about money. Dev in HR writes any letter. Helen runs Finance.\n\nYou want the Lead level, and A$145,000 on a written date. The Halden offer runs out at 5 pm on Friday 4 December.',
    more: MORE_OFFER,
    results: [
      { test: (s) => s.end === 'freezewait', text: 'You agreed to wait until July. Nothing is written down.' },
      { test: (s) => s.released, text: 'You let the other offer go before any letter exists.' },
      { test: (s) => s.flead && !s.allow && s.step === 'none', text: 'You settled for the title alone: no allowance, and nothing about July.' },
      { test: (s, _, said) => s.step === 'cond' && said.includes('F3.a'), text: 'Lead and the allowance now, A$140,000 from July in a letter. Until July Halden pays more.' },
      { test: (s) => s.step === 'cond', text: 'Lead and the allowance now, A$140,000 from July in a letter with conditions.' },
      { test: (s) => s.step === 'spoken', text: 'Level and allowance now. July rests on Maya\'s word, not on paper.' },
      { test: (s) => s.step === 'weak', text: 'Level and allowance now. July is written only as subject to budget.' },
      { test: (s) => s.flead && s.allow, text: 'Level and allowance are on the list. Nothing is written about July.' },
      { test: () => true, text: 'The freeze stands, and nothing new is on the list.' },
    ],
    truth: () => null,
  },
  {
    id: 'letter', n: 7, title: 'The letter', skill: 'Read it before you sign or let anything go.', skillId: 'paper',
    mode: 'offer', profiles: ['COL', 'HARD', 'DEF', 'ANA'], variants: ['FAST'], slips: ['subject', 'none', 'level'],
    entry: (p) => [...THURSDAY(p), 'T17.a', 'T18.a'], start: 'T20', turns: ['T20', 'T22', 'T23', 'T24', 'T25'], moves: [4, 4],
    brief: 'You do the job of Chris, the Lead engineer who left Corrimal in March, on Senior pay: A$125,000.\n\nMaya, your manager, listed a package and took it to Tom, her director. You told her you would sign if the letter matched. Dev in HR writes it. Helen in Finance signs last.\n\nHalden, another company, has offered A$138,000 in writing, worth A$136,000 a year to you. Renee, their recruiter, moved your deadline to midday on Wednesday 9 December.\n\nIt is Wednesday 2 December. The letter is due any day. If it does not beat Halden\'s offer, you take Halden.',
    more: MORE_LETTER,
    results: [
      { test: (s) => s.end === 'none', text: 'You withdrew your acceptance for a counter-offer that never came.' },
      { test: (s) => s.end === 'unprot', text: 'You signed without reading the letter. What it says is what you get.', fix: ['T22.b', 'T22.c', 'T22.d'] },
      { test: (s) => s.end === 'stay' && slipLeft(s), text: 'You read it, found a wrong line, and signed with that line still to fix.' },
      { test: (s) => s.end === 'stay', text: 'You signed a letter you had read, and it says what was agreed.' },
      { test: (s) => s.end === 'lefttable', text: 'You took the other job. The letter you held was worth more.' },
      { test: () => true, text: 'Nothing is signed yet.' },
    ],
    // What the unread letter said is told by the coach on the move that signed it (the reveal on T22.b and T23.a), so it is not said again here.
    truth: () => null,
  },
];

// The capstone: the unchanged full run, in three sittings (the meetings). max is the longest path inside each chapter,
// over every world; enum.mjs measures it and the build fails if it differs or passes 12.
const CAP_STORY = 'You are a Senior Platform Engineer at Corrimal, a Sydney software company. Your base pay is A$125,000.\n\nIn March Chris, the Lead engineer, left and was not replaced. Since then you have owned the platform, signed off every release and run the on-call roster. Your title and pay did not change, and your August pay review never happened.\n\nOn Tuesday you have half an hour with Maya, your manager. You want the Lead level and A$145,000.';
export const CAPSTONE = {
  id: 'capstone', title: 'The whole conversation',
  brief: (mode) => CAP_STORY + (mode === 'offer'
    ? '\n\nYou hold a written offer from Halden, another company: A$138,000, answer due Friday 4 December. To you it is worth A$136,000 a year.'
    : '\n\nYou have no other offer. If the answer is no, you stay on A$125,000 and decide what to do next.'),
  more: (mode) => (mode === 'offer' ? MORE_OFFER : MORE_NOOFFER),
  sittings: [
    { id: 'm1', label: 'First meeting', max: 12,
      results: [
        { test: (s) => ['live', 'dead', 'denied', 'implied'].includes(s.lie), text: 'Something you told Maya about another offer is not true.' },
        ...WOULD_DO,
        { test: (s) => !s.pinned, text: 'The meeting ended with no day fixed to talk again.' },
        { test: (s) => s.kWho && s.sponsorPt, text: 'Thursday is fixed, Maya has what she needs, and you know who decides.' },
        { test: () => true, text: 'Thursday is fixed. Your case goes to Tom on what Maya has so far.' },
      ],
      truth: () => null },
    { id: 'm2', label: 'Second meeting', max: 10,
      results: [
        { test: (s) => s.end === 'promise' || s.end === 'freezewait', text: 'It ended here: you accepted with nothing in writing.' },
        { test: (s) => s.released, text: 'You let the other offer go before any letter exists.' },
        { test: (s) => s.dates, text: 'The package is listed, and you know who signs each part and by when.' },
        { test: () => true, text: 'The package is listed. You do not know who signs it or when.' },
      ],
      truth: () => null },
    // The last sitting's result line is the ending label and the two-year figure, and its truth is the best deal that was
    // there (REBUILD-SPEC 2.4). Both come from tables the app already holds (endings and the best-by-world table), so the
    // app writes them. results stays null here on purpose.
    { id: 'close', label: 'The week of the deadline', max: 8, results: null, truth: null },
  ],
};
