// After Meeting 2: the call with Renee, the chase, the letter, the decision.
import { L, turn, tr, afterRenee, preLetter, afterChase, afterStay, isLate, hasSlip, process, letterValue, haldenValue, walkaway2, finish, giftOK, oneoffAmt, told, TOL } from './engine.js';

// ---------- Facts the screen states before a graded choice, and hidden facts told at the move (CONTENT-STANDARD section 4) ----------
// A setup line is shown above the options. It carries any fact a grade on that screen rests on that her lines do not say.
const t18Setup = (s) => 'Renee will take one request to her hiring manager. ' + (s.m2done && s.variant === 'FREEZE' ? 'Corrimal has frozen all pay until July.'
  : !s.m2done || !s.dates ? "You never asked Maya when the letter would come. Halden's deadline is Friday at five."
  : process(s).tomOnly ? "Maya said the whole package is Tom's to sign, and Dev's letter comes Monday."
  : told(s) && !isLate(s) ? "Maya said Dev's letter comes Thursday 3 December. Halden's deadline is 5 pm the day after."
  : "Maya said no letter can come before Tuesday the eighth. Halden's deadline is Friday the fourth.");
// The two-column card of T23 in words: what is written and read at Corrimal against the outside offer, over two years.
const worth = (s) => { const g = gap(s); return g >= TOL ? 'more to you than' : g > -TOL ? 'about the same to you as' : shortBy(s) + ' less to you than'; };
const t23Setup = (s) => {
  if (s.mode === 'nooffer') return stepWritten(s) ? 'You have read the letter. It already has a later step or review in writing.'
    : s.letter.step === 'firm' ? 'You have read the letter. Its line about next September still says subject to budget.'
    : 'You have read the letter. It has no firm step or dated review in writing.';
  if (!s.letter) return "Nothing from Corrimal is in writing. Finance will not answer before Tuesday. Halden's deadline is today.";
  if (!s.hasFull) return "Only Tom's part is in writing, and you have read it. It is worth " + worth(s) + " Halden's offer. Finance answers Tuesday.";
  const money = s.hmon ? ' Renee has answered on money.' : '';
  return 'The letter, now read, is worth ' + worth(s) + " Halden's offer." + (promised(s) ? ' You promised Maya you would stay on it.' : '') + money;
};
// Why Renee's answer was no, when the reason was something you said earlier on the call.
const aud = (n) => 'A$' + String(Math.round(n / 500) * 500).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const COLD = 'The answer was no because you told Renee you would rather stay where you are.';
const KNOWS = 'The answer was no because Renee knows you are on one twenty-five now.';
// How a yes you did not mean ends.
const WITHDRAWN = "When Corrimal's letter was ready, Maya asked if you had signed elsewhere. You had, and Tom withdrew it.";
// What chasing the date on Wednesday (T20) did to the time you have with the letter.
const noChase = (pre, post) => (post.hasFull ? 'The letter will now reach you at the last moment, with no time to change anything in it.' : null);
const readReveal = (pre, post) => (!hasSlip(post) || pre.variant === 'FREEZE' || post.letter.tomOnly ? null
  : post.fixed ? 'One line in the letter was wrong. It came with time left in the day to have it fixed.'
  : 'One line in the letter was wrong. The letter came too late to have it fixed before you decide.');
// What the letter said, told on the move that signs it or stays on it unread (CONTENT-STANDARD section 4: a hidden fact is told at the move it concerns).
const letterSaid = (pre, post) => {
  const l = post.letter; if (!l || pre.read || !pre.hasFull) return null;
  if (l.subj) return "The letter's line about next September said 'subject to budget'. That is not what Tom agreed, and it is what you now hold.";
  if (l.lvlslip) return "The letter said the Lead level is 'to be confirmed at the August review'. That is not what was agreed.";
  const d = [l.struckBd && 'no back-pay', l.struckOne && 'no one-off payment', l.aug && 'no August review next year'].filter(Boolean);
  return d.length ? 'The letter differed from your note: ' + d.join(', ') + '. Reading it first would have shown you.'
    : 'This time the letter matched your note, line for line. You had no way to know that when you agreed.';
};
const KEPT = (s) => 'The letter is worth ' + shortBy(s) + ' less than the other offer. You stayed because you said you would, and paid for it.';
const LATE_ASK = (s) => (promised(s)
  ? 'You asked Halden to bid after telling Maya you would stay. It got a flat no, and you stayed as promised.'
  : 'Deadline day was too late to ask, so it got a flat no. The time to improve their offer was a week ago.');
const LATE_ASK_BEST = 'You had given Maya your word, so you tried the other side once before keeping it. Deadline day was too late for a yes.';

// ---------- T17, T18 Renee ----------
L('R.OPEN.ALL', "Hi, it's Renee from Halden. Have you got a minute? Before we get into it, what would stop you signing today? Is your current place going to counter?", 'ALL', 'Renee');
L('R.FAIR.ALL', "Okay. Fair. For what it's worth, counter-offers rarely fix why people looked in the first place. But I'd rather know. Is there anything you need from us in the meantime?", 'ALL', 'Renee');
L('R.COOL.ALL', "Right. Thanks for being upfront. The offer stands as written until Friday. I wouldn't expect any movement on it. Was there something you wanted to ask?", 'ALL', 'Renee');
L('R.GOOD.ALL', "Good to know. So we're already well ahead of where you are. What did you want to check?", 'ALL', 'Renee');
L('R.CLEAN.ALL', "Okay. One thing to close out. I won't pry. What did you want to ask?", 'ALL', 'Renee');
turn({
  id: 'T17', title: 'The call with Renee: her questions', when: "Friday 27 November, by phone. Renee is Halden's talent partner. Her job is to close, and she asks before you do.",
  intro: () => ['R.OPEN.ALL'],
  opts: [
    { id: 'T17.a', approach: "keep your alternative alive", verdict: 'strong', p: 'P16',
      text: "I'm keen on the role. I've raised pay with my manager, and I owe her a chance to answer.",
      pick: "True, and no figure given away. She now has a reason to take to the hiring manager if you ask for time.",
      other: "Answers honestly, stays keen, and gives away no figure.",
      eff: (s) => { s.turn = 'T18'; return ['R.FAIR.ALL']; }, replies: [['all', 'R.FAIR.ALL']],
      model: 'An honest answer that gives away no figure. She will take one request to the hiring manager.' },
    { id: 'T17.b', approach: "play down your interest", verdict: 'mistake', p: 'P10',
      text: "Honestly, I'd rather stay where I am if they fix the money. I'm waiting to see what they offer.",
      pick: "You told the person holding your other option that it comes second. She has no reason now to do you a favour.",
      other: "Honest, but tells her that her offer comes second.",
      eff: (s) => { s.hburn = true; s.turn = 'T18'; return ['R.COOL.ALL']; }, replies: [['all', 'R.COOL.ALL']],
      model: 'Halden will not move on anything: no extension, no money, no change to office days.' },
    { id: 'T17.d', approach: "tell them what you earn", verdict: 'mistake', p: 'P4',
      text: "Probably nothing. I'm on one twenty-five now, so yours is a good step up. Can I check some details?",
      pick: "She did not ask what you earn. Now one thirty-eight looks generous beside it, and she has no reason to ask for more.",
      other: "Hands her your current pay, which she never asked for.",
      eff: (s) => { s.hnomoney = true; s.turn = 'T18'; return ['R.GOOD.ALL']; }, replies: [['all', 'R.GOOD.ALL']],
      model: 'She now knows your current pay. Any request for more money fails.' },
    { id: 'T17.e', approach: "decline without lying", verdict: 'strong', p: 'P8',
      text: "I'm keen. There's one thing I must close out at my current job first. Could I ask you something?",
      pick: "Nothing false, and no mention of a counter-offer. She has a reason for the delay and no cause to cool on you.",
      other: "Gives a true reason for the delay and keeps the rest private.",
      eff: (s) => { s.hdodge = true; s.turn = 'T18'; return ['R.CLEAN.ALL']; }, replies: [['all', 'R.CLEAN.ALL']],
      model: 'Nothing false, and no mention of a counter. She has a reason she can give the hiring manager, so a request for time can still work.' },
  ],
});
L('R.EXT.ASK', "I'll have to check with the hiring manager. He's got a second candidate he's keeping warm. Until you hear from me, it's still Friday.", 'ALL', 'Renee');
L('R.EXT.YES', "Renee here. You've got until midday Wednesday the ninth. That's the last of it.", 'ALL', 'Renee');
L('R.EXT.NO', "Renee here. He won't hold it. Friday at five stands.", 'ALL', 'Renee');
L('R.MONEY.ASK', "I can take that to him. No promises. One forty-two's a stretch for a Senior here.", 'ALL', 'Renee');
L('R.MONEY.PART', "Renee here. He'll go to one forty. That's the top of our band, so that's the last move on money.", 'ALL', 'Renee');
L('R.MONEY.NO', "Renee here. He's holding at one thirty-eight. Friday at five stands.", 'ALL', 'Renee');
L('R.DAYS.ASK', "Three days. I can ask. He likes people in, so no promises.", 'ALL', 'Renee');
L('R.DAYS.YES', "Renee here. Three days is fine. He'd want Tuesdays in. Everything else stands.", 'ALL', 'Renee');
L('R.DAYS.NO', "Renee here. He's staying at four days. Friday at five stands.", 'ALL', 'Renee');
L('R.ACCEPT.ALL', "Brilliant. I'll send the contract now. Welcome aboard.", 'ALL', 'Renee');
L('R.NOTICE.ALL', "Renee here. The contract's with you. He's asked for your start date, so I need the day your notice went in.", 'ALL', 'Renee');
L('R.STANDS.ALL', "Right. I'll tell him you're not a yes. The offer stands as written until Friday at five. Nothing else moves. Don't say yes again unless you mean it.", 'ALL', 'Renee');
L('R.NOTICEOK.ALL', "Good. Send me the date as soon as it's in. He's already told the team you're coming.", 'ALL', 'Renee');
// Time cannot help: a freeze, or a package that is all Tom's and arrives on Monday.
const timeUseless = (s) => s.m2done && (s.variant === 'FREEZE' || (s.dates && process(s).tomOnly));
// Money is the better (or an equal) use of the ask: a freeze, or a letter you were told arrives before the deadline.
const moneyFirst = (s) => s.m2done && (s.variant === 'FREEZE' || (s.dates && (process(s).tomOnly || (told(s) && !isLate(s)))));
const T18A = ["I may not have my employer's answer by Friday. Could you hold the offer until midday Wednesday the ninth?", "I may not have that closed out by Friday. Could you hold the offer until midday Wednesday the ninth?"];
turn({
  id: 'T18', title: 'The call with Renee: your one ask', when: 'She takes one request to the hiring manager and answers by message on Monday 30 November.',
  intro: () => [],
  note: 'Renee never grants anything on the call. She takes one thing away and comes back with part of it.',
  setup: t18Setup,
  opts: [
    { id: 'T18.a', approach: "buy time", verdict: (s) => (timeUseless(s) ? 'defensible' : 'strong'), vdoc: "strong, unless time cannot help you: you have been told there is a freeze, or that the whole package is Tom's to sign and the letter comes on Monday. Then money was the better ask. When the letter is promised for Thursday against a Friday deadline, time and money are both strong: one working day's margin with three signers is thin cover.", p: 'P16',
      text: (s) => (s.hdodge ? T18A[1] : T18A[0]),
      pick: { best: "The letter could miss Friday, so you asked to move the one deadline you can. A week early, that is a normal request.", fine: (s) => (s.variant === 'FREEZE'
        ? "A fair request, but pay at Corrimal is frozen until July, so more time brings nothing new."
        : "A fair request, but the letter was due Monday, well before their deadline. More time protected nothing.") },
      other: { best: "Moves the one deadline you can move.", fine: "Fair, but more time could not help you here." },
      reveal: (pre) => (pre.hburn ? COLD : null),
      eff: (s) => { const ok = !s.hburn; s.hext = ok; afterRenee(s); return ['R.EXT.ASK', ok ? 'R.EXT.YES' : 'R.EXT.NO']; }, replies: [['on the call', 'R.EXT.ASK'], ['Monday, unless she has gone cold', 'R.EXT.YES'], ['Monday, if she has gone cold', 'R.EXT.NO']],
      model: 'Unless she has gone cold on you (T17.b), the deadline moves to midday Wednesday 9 December.' },
    { id: 'T18.b', approach: "improve your alternative", verdict: (s) => (moneyFirst(s) ? 'strong' : 'defensible'), vdoc: "strong if you were told Corrimal's letter arrives before Friday, or that there is a freeze: then the best use of one ask is a better alternative. defensible when the letter may be late or you do not know: time protects you more.", p: 'P16',
      text: "This role covers on-call and release sign-off. Jobs like that advertise above one thirty-eight. Could you look at one forty-two?",
      pick: { best: "You asked above what you expected, with a reason from the job. Every dollar there raises the least you should accept at home.", fine: (s) => (!s.dates
        ? "A sound ask, but you do not know when your letter will come. Time protects you more than money does."
        : "A sound ask, but your letter is due after their deadline. Time protects you more than money does.") },
      other: { best: "Makes the other offer better, which lifts your floor.", fine: "Sound, but time protects you more than money here." },
      reveal: (pre) => (pre.hburn ? COLD : pre.hnomoney ? KNOWS : null),
      eff: (s) => { const ok = !s.hburn && !s.hnomoney; s.hmon = true; if (ok) s.hb = 140; afterRenee(s); return ['R.MONEY.ASK', ok ? 'R.MONEY.PART' : 'R.MONEY.NO']; }, replies: [['on the call', 'R.MONEY.ASK'], ['Monday, if she does not know your current pay', 'R.MONEY.PART'], ['Monday, otherwise', 'R.MONEY.NO']],
      model: 'Halden moves to 140, the top of its band. Your walk-away rises by A$2,000.' },
    { id: 'T18.c', approach: "ask for the small thing", verdict: 'defensible', p: 'P16',
      text: "Four office days is the hard part for me. I only do two now. Could it be three days instead?",
      pick: "A real gain, and the smallest on offer. One fewer office day is worth about a thousand dollars a year to you.",
      other: "Spends your one ask on the smallest thing.",
      reveal: (pre) => (pre.hburn ? COLD : null),
      eff: (s) => { const ok = !s.hburn; if (ok) s.hd = 3; afterRenee(s); return ['R.DAYS.ASK', ok ? 'R.DAYS.YES' : 'R.DAYS.NO']; }, replies: [['on the call', 'R.DAYS.ASK'], ['Monday', 'R.DAYS.YES'], ['Monday, if she has gone cold', 'R.DAYS.NO']],
      model: 'Halden moves to three office days. On the brief\'s numbers that is worth A$1,000 a year to you.' },
    { id: 'T18.e', approach: "promise what you won't do", thought: true, verdict: 'breach', twin: 'T18.a', p: 'P8',
      text: "Say yes to Halden now, meaning to withdraw if Corrimal's letter comes good.",
      pick: "A yes you plan to take back is a lie. The hiring manager will let his other candidate go because of it.",
      other: "Says yes while planning to pull out.",
      eff: (s) => { s.hacc = true; s.turn = 'T18x'; return ['R.ACCEPT.ALL']; }, replies: [['all', 'R.ACCEPT.ALL']],
      model: "Breach recorded: an acceptance you do not mean (you plan to pull out if Maya comes through). Halden stops talking to its second candidate and sends a contract with a start date. On Monday Renee asks for the day your notice went in (T18x)." },
  ],
});

// ---------- T18x The acceptance you did not mean comes due ----------
turn({
  id: 'T18x', title: 'Your notice date', when: "Monday 30 November, a message from Renee. Only after a yes you did not mean. An acceptance starts a clock: a contract, a start date, and a question you cannot answer truthfully.",
  intro: () => ['R.NOTICE.ALL'],
  opts: [
    { id: 'T18x.a', approach: "correct the record", verdict: 'recovery', p: 'P8',
      text: "I haven't resigned, and I shouldn't have said yes. I'm still waiting on my employer. I'm sorry.",
      pick: "The only honest move left, and it cost you her goodwill. Asking for time on Friday would have cost nothing.",
      other: "Takes back the yes before anyone plans further around it.",
      reveal: () => "The hiring manager had already let his second candidate go on the strength of your yes.",
      eff: (s) => { s.hacc = false; s.hburn = true; afterRenee(s); return ['R.STANDS.ALL']; }, replies: [['all', 'R.STANDS.ALL']],
      model: "The acceptance is withdrawn. The offer stands as printed until Friday at five (the hiring manager had already let his second candidate go, which Renee does not say and the debrief does), and nothing else about it will move: no more time, no more money, no change to office days. The breach stays on the record." },
    { id: 'T18x.b', approach: "lie again", verdict: 'breach', twin: 'T18x.a', p: 'P8',
      text: "It's going in this week. I'll sign the contract tonight and send you the exact date in a few days.",
      pick: "A second untrue answer, and now a signed contract. Two employers are planning around a start date you are ready to break.",
      other: "Covers the first untrue yes with a second one.",
      reveal: () => WITHDRAWN,
      eff: (s) => { finish(s, 'both', haldenValue(s)); return ['R.NOTICEOK.ALL']; }, replies: [['all', 'R.NOTICEOK.ALL']],
      model: "A second false statement, and you sign Halden's contract. It comes back countersigned, with a start date. When Corrimal's letter is ready, Maya asks one question first: have you signed anything with them? You have, and Tom withdraws the letter. The run ends: you start at Halden on the offer as printed, with two breaches on the record." },
    { id: 'T18x.c', approach: "take your alternative", verdict: 'defensible', p: 'P15',
      text: "I'll stand by my yes. I'm resigning today, and I'll send you my last day by Friday.",
      pick: "You made the yes true. It is honest, and it ends things at Corrimal before their letter exists, so you never learn what it said.",
      other: "Makes the yes true, and never sees Corrimal's letter.",
      eff: (s) => { s.just = true; finish(s, 'left', haldenValue(s)); return ['R.NOTICEOK.ALL']; }, replies: [['all', 'R.NOTICEOK.ALL']],
      model: "You resign and take the outside offer as printed, before any letter from Corrimal exists. Nothing false is said from here on: the yes becomes true. The earlier breach stays on the record. The run ends." },
  ],
});

// ---------- T19 Telling Maya the other offer has improved ----------
L('M3.TELLOK.ALL', "Thanks for telling me. It doesn't change what's gone to Tom. But it's good to know.");
L('M3.AUCTION.ALL', "So the number's moved again. What's gone to Tom is what's gone to Tom. I'm not reopening it for their figure.");
L('M3.TELLLIE.ALL', "One forty-five and Lead. Then Dev will want that in writing before anything else moves.");
turn({
  id: 'T19', title: 'Their offer has improved. Do you tell Maya?', when: "Monday 30 November. Only if Renee came back at one forty and Maya knows about the offer.",
  intro: () => [],
  // Whether Thursday's list still beats the improved offer is on the screen, so the two notes do not pull against each other.
  setup: (s) => { const v = letterValue({ ...s.pkg }, true), h = haldenValue(s); return "Maya knows about Halden's offer. Thursday's list is with Tom, worth about " + aud((v.v1 + v.v2) / 2) + ' a year to you. Halden at A$140,000 is worth ' + aud((h.v1 + h.v2) / 2) + '.'; },
  opts: [
    { id: 'T19.a', approach: "disclose your alternative honestly", verdict: 'strong', p: 'P9',
      text: "The other company's come up to one forty. I'm not asking you to chase it. Thursday's list stands.",
      pick: "You kept her picture accurate without making it a new demand. Your ask rests on the job, and it has not moved.",
      other: "Keeps her picture accurate, with no new demand attached.",
      eff: (s) => { preLetter(s); return ['M3.TELLOK.ALL']; }, replies: [['all', 'M3.TELLOK.ALL']],
      model: 'No change to the package. Her picture of your alternative is accurate.' },
    { id: 'T19.b', approach: "decline without lying", thought: true, verdict: 'defensible', p: 'P8',
      text: "Say nothing to Maya. It's their number, and nothing you have told her has become untrue.",
      pick: "Yours to keep. Nothing you told her became untrue. The cost: if you leave, she learns then that the figure had moved.",
      other: "Honest, but she may learn later that the figure moved.",
      eff: (s) => { preLetter(s); return []; }, replies: [],
      model: 'No change.' },
    { id: 'T19.c', approach: "play one against the other", verdict: 'mistake', p: 'P24',
      text: "They're at one forty now. Could you ask Tom to beat that? Otherwise staying doesn't make sense for me.",
      pick: "Your ask moved only because another company's figure did. That is an auction, and she will not run one.",
      other: "Turns a case built on the job into an auction.",
      eff: (s) => { tr(s, -1); preLetter(s); return ['M3.AUCTION.ALL']; }, replies: [['all', 'M3.AUCTION.ALL']],
      model: 'Trust -1. Nothing moves.' },
    { id: 'T19.d', approach: "bluff", verdict: 'breach', twin: 'T19.a', p: 'P8',
      text: "They came back at one forty-five, with the Lead title. I thought you should know.",
      pick: "They came back at one forty, for a Senior. Dev will ask for it in writing, and everything has stopped until then.",
      other: "Inflates their figure and invents a title.",
      eff: (s) => { tr(s, -5); s.late = true; preLetter(s); return ['M3.TELLLIE.ALL']; }, replies: [['all', 'M3.TELLLIE.ALL']],
      model: 'Breach recorded: an inflated figure and an invented title. Everything stops until Dev sees a letter that does not exist. Trust 0. No letter before your deadline.' },
  ],
});

// ---------- T20 The letter slips ----------
L('M3.SLIP.FAST', "Quick one. Finance's sign-off got bumped to tomorrow. Sorry. I'm on it.");
L('M3.SLIP.FAST.B', "Heads up. Helen's sign-off has been bumped to tomorrow. Not what I wanted. I'm chasing it.", 'HARD, DEF');
L('M3.SLIP.LATE', "Quick one. Tom's signed his part. Finance won't look at the rest before Tuesday the eighth. Sorry. I'm on it.");
L('M3.CHASE.FAST', "Tom's signed. Helen's is first thing tomorrow. Dev says you'll have the letter by the afternoon.");
L('M3.CHASE.LATE', "Tom's part is signed, that's all. Helen's is still Tuesday the eighth. Nothing I can do about that one.");
L('M3.NOWORRY.ALL', "Thanks for being easy about it. I'll shout when it lands.");
L('M3.AROUND.ALL', "Don't. If it comes from me, it's a recommendation. If it comes from you, it's a complaint.");
L('M3.NAG.ALL', "I know. Pushing me doesn't move Helen's diary. You'll have it as soon as I do.");
L('M3.VENT20.ALL', "I know. I'm the one chasing it. I'll tell you when it lands.");
const T20A = [
  "Thanks. What's signed, and which day will the letter come? Their date's still Friday.",
  "Thanks. What's signed, and which day will the letter come? Their date's now Wednesday the ninth.",
];
turn({
  id: 'T20', title: 'The letter slips', when: "Wednesday 2 December, a message from Maya. Nobody's fault, and not caused by anything you did.",
  intro: (s) => [isLate(s) ? 'M3.SLIP.LATE' : s.profile === 'HARD' || s.profile === 'DEF' ? 'M3.SLIP.FAST.B' : 'M3.SLIP.FAST'],
  opts: [
    { id: 'T20.a', approach: "ask about timing", untold: true, verdict: 'strong', p: 'P7',
      text: (s) => (s.hext ? T20A[1] : T20A[0]),
      textN: "Thanks. What's signed, and which day will the letter come?",
      pick: (s) => (s.mode === 'nooffer' || !told(s)
        ? "One message, two questions, no blame. You asked what is signed and which day. That is how to chase without a row."
        : s.hext
          ? "One message, two questions, no blame. You gave her the real, later date, even though the old one would have hurried her."
          : "One message, two questions, no blame. You asked what is signed and which day, and reminded her of the date without leaning on it."),
      other: "Asks what is signed and which day, with no blame.",
      reveal: (pre, post) => (post.hasFull ? "The letter will reach you with time to act on what it says." : null),
      eff: (s) => { s.chased = true; const r = [isLate(s) ? 'M3.CHASE.LATE' : 'M3.CHASE.FAST']; afterChase(s); return r; }, replies: [['on time', 'M3.CHASE.FAST'], ['late run', 'M3.CHASE.LATE']],
      model: 'You learn what is signed and when the letter comes. It reaches you with time to have a mistake in it fixed.' },
    { id: 'T20.b', approach: "leave it in their hands", verdict: 'defensible', p: 'P7',
      text: "No worries. I know how these things go. Send it through whenever it's ready.",
      pick: "Kind, and it kept things easy between you. But you still do not know what is signed, or the new day.",
      other: "Kind, but leaves you not knowing the new date.",
      reveal: noChase,
      eff: (s) => { s.chased = false; afterChase(s); return ['M3.NOWORRY.ALL']; }, replies: [['all', 'M3.NOWORRY.ALL']],
      model: 'The letter arrives at the last moment. If anything in it is wrong, there is no time to have it reissued before you must decide.' },
    { id: 'T20.c', approach: "go over their head", verdict: 'mistake', p: 'P7',
      text: "Would it help if I emailed Tom myself? I could explain the timing and save you the back and forth.",
      pick: "It sounds helpful, but it goes round the person arguing for you. Tom hears her as backing you, and you as complaining.",
      other: "Sounds helpful, but goes round the person arguing for you.",
      reveal: noChase,
      eff: (s) => { tr(s, -1); s.chased = false; afterChase(s); return ['M3.AROUND.ALL']; }, replies: [['all', 'M3.AROUND.ALL']],
      model: 'Trust -1. You learn nothing about the date.' },
    { id: 'T20.d', approach: "demand an answer now", verdict: 'mistake', p: 'P17',
      text: "I need that letter today, Maya. I've waited since August. Can you please just make it happen?",
      pick: "She was already chasing it, and said so. You spent goodwill hurrying someone who was hurrying, and the delay is not hers.",
      other: "Pushes the one person already pushing for you.",
      eff: (s) => { tr(s, -1); s.chased = true; afterChase(s); return ['M3.NAG.ALL']; }, replies: [['all', 'M3.NAG.ALL']],
      model: 'Trust -1. The letter is not late, because she was already chasing it.' },
    { id: 'T20.e', approach: "vent", verdict: 'mistake', p: 'P17',
      text: "Bumped again. Of course it is. I've been waiting on this since August, you know.",
      pick: "The delay was Finance's, and you took it out on the person chasing it for you. You still do not know the new day.",
      other: "Takes the delay out on the person chasing it.",
      reveal: noChase,
      eff: (s) => { tr(s, -1); s.chased = false; afterChase(s); return ['M3.VENT20.ALL']; }, replies: [['all', 'M3.VENT20.ALL']],
      model: 'Trust -1. You learn nothing about the date, and the letter arrives at the last moment.' },
    { id: 'T20.f', approach: "apologise for asking", verdict: 'mistake', p: 'P7',
      text: "Sorry to be a pain about it. I'm sure you're on it. I won't keep asking.",
      pick: "You promised not to ask again, and gave up the one question worth asking: what is signed, and which day.",
      other: "Promises not to ask the one question worth asking.",
      reveal: noChase,
      eff: (s) => { s.chased = false; afterChase(s); return ['M3.NOWORRY.ALL']; }, replies: [['all', 'M3.NOWORRY.ALL']],
      model: 'The letter arrives at the last moment. If anything in it is wrong, there is no time to have it reissued before you must decide.' },
  ],
});

// ---------- T21 It came back smaller ----------
L('M3.TRIM.BENCH', "I took it up. It's come back a step lower on base. Helen asked what it was benchmarked on, and I didn't have a clean answer.");
L('M3.TRIM.CAP', "I took it up. Helen's trimmed the base a step. She's got less room this year than I thought. I pushed. That's where it landed.");
L('M3.TRIM.GONE', "It's back a step lower on base. Helen asked if the other offer was still live. I told her what you told me, so the retention money came out.");
L('M3.RECOVER.ONE', "I can do that without Helen. Something from my recognition money. I'll get Dev to add what the rules allow.");
L('M3.RECOVER.NO', "I've used everything I've got. There's nothing left that isn't Helen's.");
L('M3.RECOVER.STAY', "I've pushed as far as I'm going to on this one. You said you were staying either way, so that's where it's landed.");
L('M3.NICE.ALL', "Thank you. I know it's not what we listed.");
L('M3.BAIT.ALL', "It was real when I took it up. I don't control Helen. I'm on your side here, whether it feels like it or not.");
L('M3.APPEAL.ALL', "Above Helen is the finance director. Tom won't take a pay letter to him, and I wouldn't ask him to.");
turn({
  id: 'T21', title: 'It came back smaller', when: 'Only when Finance has trimmed the base. Maya tells you before you see the letter.',
  intro: (s) => [s.letter.trimmed === 'gone' ? 'M3.TRIM.GONE' : s.letter.trimmed === 'bench' ? 'M3.TRIM.BENCH' : 'M3.TRIM.CAP'],
  opts: [
    { id: 'T21.a', approach: "find other money", verdict: 'strong', p: 'P12',
      text: "Thanks for pushing. If the base stays there, can anything be added that doesn't need Helen?",
      pick: "You did not fight a cut she cannot undo, or swallow it. You asked for the gap from money Helen does not control.",
      other: "Asks for the gap from money Helen does not control.",
      eff: (s) => { s.trimDone = true; s.turn = 'T22'; const l = s.letter;
        if (s.commit === 'over') return ['M3.RECOVER.STAY'];
        if (s.trust >= 2 && oneoffAmt(l.now) > 0 && !l.oneoff && giftOK(s) && s.commit !== 'dodge') { l.oneoff = true; return ['M3.RECOVER.ONE']; }
        return ['M3.RECOVER.NO']; }, replies: [['base now 140 or less, her pot unused, trust 2 or more', 'M3.RECOVER.ONE'], ['her pot already used or shut', 'M3.RECOVER.NO'], ['you promised to stay whatever came back', 'M3.RECOVER.STAY']],
      model: 'She adds the one thing that does not need Finance: a payment from her own pot, if it is unused and base is now 140 or less (A$3,000 at 138 or less, A$1,500 at 140). Nothing if you promised to stay whatever came back, or refused to say.' },
    { id: 'T21.b', approach: "apologise for asking", verdict: 'mistake', p: 'P12',
      text: "It's okay. I'd rather not make a fuss after everything you've done. It'll even out in the end.",
      pick: "She came expecting to be asked for something, and you let her off. Easy to deal with is not the same as silent.",
      other: "Lets the cut stand without asking for anything back.",
      eff: (s) => { s.trimDone = true; s.turn = 'T22'; return ['M3.NICE.ALL']; }, replies: [['all', 'M3.NICE.ALL']],
      model: 'Nothing is added.' },
    { id: 'T21.c', approach: "vent", verdict: 'mistake', p: 'P17',
      text: "So I agree to one thing and get handed another. Was the first number ever real?",
      pick: "Finance made the cut, and you blamed the person who argued against it. She is the one who could still add something.",
      other: "Blames the one person who argued against the cut.",
      eff: (s) => { tr(s, -1); s.trimDone = true; s.turn = 'T22'; return ['M3.BAIT.ALL']; }, replies: [['all', 'M3.BAIT.ALL']],
      model: 'Trust -1. Nothing is added.' },
    { id: 'T21.d', approach: "go over their head", verdict: 'defensible', p: 'P12',
      text: "Can Helen's decision be appealed? Who's above her? Someone ought to look at it again.",
      pick: "You reached past Maya to someone you cannot reach. No harm in asking once, but it used the moment she had something else to offer.",
      other: "Aims past Maya at someone you cannot reach.",
      eff: (s) => { s.trimDone = true; s.turn = 'T22'; return ['M3.APPEAL.ALL']; }, replies: [['all', 'M3.APPEAL.ALL']],
      model: 'Nothing is added.' },
  ],
});

// ---------- T22 The letter ----------
L('M3.LETTER.ALL', "Here's Dev's letter. It should be what we listed. Have a read.");
L('M3.LETTER.RUSH', "Here it is. Sorry, it's later than I wanted. It sat in Dev's queue after Helen signed, and he's out all day today.");
L('M3.LETTEROK.ALL', "Take your time.");
// What you do while she waits. A scene line, not speech: the screen prints it between her bubbles and it is never voiced.
L('M3.READ.OK', "You read it against your note. Every line matches.", 'ALL', 'Scene');
L('M3.READ.STEP', "You read it against your note. The line about next September says subject to budget. You show Maya.", 'ALL', 'Scene');
L('M3.READ.LEVEL', "You read it against your note. The level line says to be confirmed at the August review. You show Maya.", 'ALL', 'Scene');
L('M3.YESFIRST.ALL', "Okay. I'll tell Tom it's a yes. Sign it when you've read it.");
// She answers once you have shown her the line, and she does not promise Dev's turnaround: she rings him. The reissue is its own line.
L('M3.LETTERFIX.STEP', "Next September's rise. I see it. Subject to budget isn't what Tom signed. I'll ring Dev now and ask him to reissue it today.");
L('M3.LETTERFIX.LEVEL', "The level line. I see it. To be confirmed in August isn't what Tom signed. I'll ring Dev now and ask him to reissue it today.");
L('M3.REISSUED.ALL', "Dev's reissued it. That line's right now. Have another read.");
L('M3.LETTERLATE.STEP', "Next September's rise. I see it. Subject to budget isn't what we listed. Dev's out all day, so I can't get it reissued today.");
L('M3.LETTERLATE.LEVEL', "The level line. I see it. To be confirmed in August isn't what we listed. Dev's out all day, so I can't get it reissued today.");
const lateLine = (s, k) => 'M3.' + k + '.' + (s.letter.subj ? 'STEP' : 'LEVEL');
const fixLine = (s) => 'M3.LETTERFIX.' + (s.letter.subj ? 'STEP' : 'LEVEL');
L('M3.SIGNED.ALL', "Done. I'll get it back to Dev. And thank you.");
L('M3.LETTERTALK.ALL', "It's what we listed. Base, level, the dates, the on-call. I haven't read every line myself.");
turn({
  id: 'T22', title: 'The letter, next to your own note', when: "The letter arrives. The screen shows it beside the list Maya wrote up on Thursday. In one run in three, one line is not what was agreed. Reading it is the only reply that goes on to the decision: the other three sign it.",
  intro: (s) => [s.chased ? 'M3.LETTER.ALL' : 'M3.LETTER.RUSH'],
  note: "The drafting slip is drawn separately from the profile, so no manner predicts it. Either the September step has gained the words 'subject to budget', or the Lead level has become 'to be confirmed at the August review'. A letter with base above 135 and no written step also says you are not eligible for the next August review. Her replies to T22.a come in beats: 'Take your time', then, once you have shown her a line that differs, her answer about that line, then (if there is time) the reissued letter about forty minutes later. Here a wrong line is always a slip. In a real letter, 'subject to budget' on a later step is often deliberate: ask who added it, and whether the person who signed the step agreed to it.",
  // The scene line says your own note is beside the letter, so the setup line does not say it again.
  setup: (s) => 'You have not read the letter yet.' + (s.mode === 'offer' && s.halive ? " Halden's offer is still open." : ''),
  opts: [
    { id: 'T22.a', approach: "read before you sign", verdict: 'strong', p: 'P15',
      text: "Give me ten minutes. I want to read it against my note before I sign anything.",
      pick: "You checked the letter against your own note before signing. Whoever typed it was not in the room on Thursday.",
      other: "Checks the letter against your own note first.",
      reveal: readReveal,
      eff: (s) => { s.read = true; s.turn = 'T23'; if (!hasSlip(s)) { s.fixed = true; return ['M3.LETTEROK.ALL', 'M3.READ.OK']; } const fix = fixLine(s), saw = 'M3.READ.' + (s.letter.subj ? 'STEP' : 'LEVEL'); if (s.chased) { s.fixed = true; return ['M3.LETTEROK.ALL', saw, fix, 'M3.REISSUED.ALL']; } s.fixed = false; return ['M3.LETTEROK.ALL', saw, lateLine(s, 'LETTERLATE')]; }, replies: [['at once, in every run', 'M3.LETTEROK.ALL'], ['scene line: no line differs', 'M3.READ.OK'], ['scene line: the September line differs', 'M3.READ.STEP'], ['scene line: the level line differs', 'M3.READ.LEVEL'], ['ten minutes later, when you show her the September step, and there is time', 'M3.LETTERFIX.STEP'], ['ten minutes later, when you show her the level line, and there is time', 'M3.LETTERFIX.LEVEL'], ['about forty minutes after that', 'M3.REISSUED.ALL'], ['ten minutes later, the September step differs and the letter came at the last moment', 'M3.LETTERLATE.STEP'], ['ten minutes later, the level line differs and the letter came at the last moment', 'M3.LETTERLATE.LEVEL']],
      model: 'You read every line. If one differs and you chased the date on Wednesday, it is reissued. If the letter came at the last moment, you know about the gap and cannot get it fixed before you decide.' },
    { id: 'T22.b', approach: "sign unread", untold: true, verdict: 'mistake', vdoc: 'mistake, whether or not the letter turns out to match. You could not know which without reading it.', p: 'P15',
      text: "Thank you. Where do I sign? I'll do it now, then ring the other company and say no.",
      textN: "Thank you. Where do I sign? I'll do it right now, before anyone changes their mind.",
      pick: (s) => (told(s)
        ? "You signed a letter you had not read, and gave up your other offer in the same breath. Whatever it says is now your deal."
        : "You signed a letter you had not read. Whatever it says is now your deal, and nobody checked it against the list."),
      other: "Signs a letter nobody has checked against the list.",
      reveal: letterSaid,
      eff: (s) => { s.read = false; s.released = true; s.halive = false; finish(s, 'unprot', letterValue(s.letter, !hasSlip(s))); return ['M3.SIGNED.ALL']; }, replies: [['all', 'M3.SIGNED.ALL']],
      model: 'Signed unread, and the alternative released. Whatever the letter says is what you have.' },
    { id: 'T22.c', approach: "decide before you read", untold: true, verdict: 'mistake', p: 'P15',
      text: "Let me ring the other company and say no first. Then I'll read this properly tonight.",
      textN: "Tell Tom it's a yes from me. I'll read it properly tonight, when it's quiet.",
      pick: (s) => (told(s)
        ? "You let the other offer go with the letter unread. Whatever it says is now your deal, and you find out tonight."
        : "You said yes with the letter unread. Whatever it says is now your deal, and you find out tonight."),
      other: "Decides first, and reads the letter afterwards.",
      reveal: letterSaid,
      eff: (s) => { s.read = false; s.released = true; s.halive = false; finish(s, 'unprot', letterValue(s.letter, !hasSlip(s))); return ['M3.YESFIRST.ALL']; }, replies: [['all', 'M3.YESFIRST.ALL']],
      model: 'The decision is made before the letter is read, and the alternative released. Whatever the letter says is what you have.' },
    { id: 'T22.d', approach: "take their word", verdict: 'mistake', p: 'P15',
      text: "Could you just talk me through it? If it's what we listed, I'll sign now.",
      pick: "She told you what she thinks it says, and that she has not read every line. You signed her summary, not the letter.",
      other: "Swaps the letter for her memory of what was agreed.",
      reveal: letterSaid,
      eff: (s) => { s.read = false; s.released = true; s.halive = false; finish(s, 'unprot', letterValue(s.letter, !hasSlip(s))); return ['M3.LETTERTALK.ALL', 'M3.SIGNED.ALL']; }, replies: [['first', 'M3.LETTERTALK.ALL'], ['when you sign', 'M3.SIGNED.ALL']],
      model: 'Signed on her description, and the alternative released. She describes what she believes is in it. Whatever the letter says is what you have.' },
  ],
});

// ---------- T23 The decision ----------
L('R.NOBID.ALL', "We don't bid against counter-offers. You've had our best number. I need an answer by the deadline.", 'ALL', 'Renee');
L('M3.THEN.STAY', "You tell Maya you are staying, and you sign.", 'ALL', 'Scene');
L('M3.THEN.STAY.SLIP', "You tell Maya you are staying. You sign, with the wrong line still to be corrected.", 'ALL', 'Scene');
L('M3.STAYED.ALL', "I'm really glad. Truly. Thank you for sticking with it.");
L('M3.STAYED.COOL', "Good. Then it's done.");
L('M3.REVIEWADD.ALL', "A review date and the three things. I'll ask Tom today. If he's happy, Dev adds a line.");
L('M3.SOUR.ALL', "The letter stands whether you sign today or not. I'll pass that on to Tom.");
L('M3.LAPSE.ALL', "Okay. I'll keep pushing. You'll have it as soon as I do.");
L('M3.CAUGHT.SAIDNO', "The other role. You told me you'd already turned them down. So that wasn't true. Right. I'll let Tom know. Dev will sort out your last day.");
L('M3.CAUGHT.DENIED', "Another role. You told me you weren't looking. Right. I'll let Tom know. Dev will sort out your last day.");
const known = (s) => { if (!s.letter) return 250000; const v = letterValue(s.letter, s.fixed || !hasSlip(s)); return v.v1 + v.v2; };
// Written and read at Corrimal, less the outside offer as it stands, over two years. Inside TOL either way the numbers cannot decide it.
const gap = (s) => known(s) - walkaway2(s);
const improved = (s) => s.hb > 138 || s.hd < 4;
const asListed = (s) => { const l = s.letter; return !!l && s.hasFull && !l.trimmed && !l.struckBd && !l.struckOne && (s.fixed || !hasSlip(s)); };
// You told Maya you would stay on exactly this letter (T15.a), it came back as listed, and nothing has changed at the other company.
const promised = (s) => s.commit === 'cond' && s.read && asListed(s) && !improved(s);
const stayStrong = (s) => s.read && gap(s) > -TOL;
const leaveStrong = (s) => (!s.letter || s.read) && gap(s) < TOL && !promised(s);
// Asking the other side on deadline day, then staying: sound once (too late to work), a mistake after her last word on money or when staying is.
const askVerdict = (s) => (s.hmon ? 'mistake' : gap(s) > -TOL || promised(s) ? 'defensible' : 'mistake');
const stepWritten = (s) => s.letter && (s.letter.step === 'firm' && !(s.letter.subj && !s.fixed) || s.letter.step === 'cond');
// How far short of the outside offer the letter is, a year, to the nearest A$500.
const shortBy = (s) => { const n = Math.round((walkaway2(s) - known(s)) / 2 / 500) * 500; return n >= 500 ? 'about A$' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',') + ' a year' : 'clearly'; };
const T23A = {
  ok: "I've read the letter, and I'm staying.",
  slip: "One line's wrong and can't be fixed today. I'm staying anyway. Please get it corrected.",
  interim: "I'm staying on what Tom's put in writing. Finance's answer can follow.",
};
// The sentence about the other company is said only when Maya knows about the offer. The thanks are left out of the two longer wordings.
const stayText = (s) => { const k = !s.hasFull ? 'interim' : (hasSlip(s) && !s.fixed) ? 'slip' : 'ok'; return T23A[k] + (told(s) ? " I'll tell the other company." : ''); };
turn({
  id: 'T23', title: 'The decision', when: "Deadline day: Friday 4 December, or Wednesday 9 December if Renee gave you more time. In no-offer mode, the day the letter arrives.",
  intro: () => [],
  note: "The screen shows a two-column card, filled in by the engine from what you hold: Corrimal's letter as you have read it (current pay if nothing is written), and the outside offer as it stands today. Rows: base now; the base you end the first year on; what repeats each year (the allowance, and the level and the office days at your own valuations from the brief); what is paid once only; and the average a year over the first two years. Verdicts use that last row, so that a one-off payment cannot outrank base and a written step counts. Within A$2,000 a year either way the numbers are too close to call: staying and leaving are then both graded sound, and the coach names what the sums leave out.",
  setup: t23Setup,
  opts: [
    { id: 'T23.a', approach: (s) => (gap(s) <= -TOL && !promised(s) ? 'stay for less' : 'sign what you have read'), verdict: (s) => (gap(s) > -TOL ? 'strong' : promised(s) ? 'defensible' : 'mistake'), vdoc: 'strong if the letter you have read is worth at least about as much to you as the outside offer (within A$2,000 a year counts as level). mistake if it is clearly worth less. defensible if it is clearly worth less and you are keeping a promise to stay on exactly this letter (T15.a): keeping your word has a price here, and you chose to pay it.', p: 'P15',
      show: (s) => s.mode === 'offer' && !!s.letter, to: 'Maya',
      text: stayText,
      pick: { best: (s) => (gap(s) <= -TOL ? KEPT(s)
        : !s.hasFull ? "Tom's part is in writing and read, and it holds up against the other offer. Finance's answer can only add to it."
        : gap(s) < TOL ? "You read it, and the two offers are too close for the sums to decide. Then the team, the work and the travel can."
        : "You compared what is written and read with what the other offer is worth to you. The letter was worth more."), fine: KEPT,
        costly: (s) => "The letter is worth " + shortBy(s) + " less to you than the offer you held, and you had made no promise to stay." },
      other: { best: (s) => (gap(s) > -TOL ? "Stays on what is written and read, which holds up." : "Keeps your word to Maya, at a price."), fine: "Keeps your word to Maya, at a price.", costly: "Stays on a letter worth clearly less than the offer." },
      eff: (s) => { const cool = s.trust <= 1 || s.profile === 'HARD'; s.halive = false;
        if (s.hasFull) afterStay(s, 'stay');
        else { const l = process(s); const iv = letterValue(s.letter, true); const fv = letterValue(l, false); finish(s, 'stayinterim', fv.v1 >= iv.v1 ? fv : iv); s.turn = 'T25'; }
        return [cool ? 'M3.STAYED.COOL' : 'M3.STAYED.ALL']; }, replies: [['trust 2 or more (not HARD)', 'M3.STAYED.ALL'], ['HARD, or trust 1 or less', 'M3.STAYED.COOL']],
      model: 'You stay on what is in the letter. If you hold only Tom\'s interim letter, Finance\'s answer follows on Tuesday 8 December and is shown as an epilogue.' },
    { id: 'T23.b', approach: (s) => (leaveStrong(s) ? 'take your alternative' : promised(s) ? 'go back on your word' : 'leave for less'), verdict: (s) => (leaveStrong(s) ? 'strong' : 'mistake'), vdoc: 'strong if what Corrimal has put in writing (and you have read) is worth less to you than the outside offer, or about the same (within A$2,000 a year), or if nothing is written. mistake if a letter you have read is clearly worth more, or if you told Maya you would stay on exactly this letter and it came back as listed (T15.a): leaving then breaks your word whatever the dollars, unless the other offer has improved since.', p: 'P18',
      show: (s) => s.mode === 'offer' && s.halive, wordBet: promised, to: 'Maya',
      text: "I'm taking the other role. I've accepted it in writing, and I'll confirm my last day today.",
      pick: { best: (s) => (!s.letter
        ? "Nothing from Corrimal was in writing, and the other offer was. A better alternative you take is a result, not a failure."
        : gap(s) > -TOL ? "The two were too close for the sums to decide, so the choice was yours. You accepted in writing before you resigned."
        : "What was written and read was worth less than the other offer. Leaving for the better one is a result, not a failure."), costly: (s) => (promised(s) ? "You told Maya you would stay if the letter came back as listed. It did, and you left. She had spent a favour."
        : "The letter you had read was worth clearly more to you than the offer you took.") },
      other: { best: "Leaves for a written offer worth at least as much.", costly: (s) => (promised(s) ? "Breaks your word to Maya." : "Leaves a letter worth clearly more.") },
      eff: (s) => { s.just = leaveStrong(s);
        if (s.saidno || s.lie === 'denied') { finish(s, s.just ? 'left' : 'lefttable', haldenValue(s)); return [s.saidno ? 'M3.CAUGHT.SAIDNO' : 'M3.CAUGHT.DENIED']; }
        s.turn = 'T24'; return []; }, replies: [['you had told her the other offer was gone (T15.d)', 'M3.CAUGHT.SAIDNO'], ['you had told her you were not looking (T5.e)', 'M3.CAUGHT.DENIED']],
      model: 'You accept Halden in writing and resign. Go to T24. If you had told Maya the offer was gone, or that you were not looking, this is where she finds out: there is no counter at the door, and the run ends.' },
    { id: 'T23.c', approach: "drop your alternative early", untold: true, thought: (s) => !told(s), verdict: 'mistake', p: 'P15',
      show: (s) => s.mode === 'offer' && s.halive && !s.hasFull && !s.letter,
      text: "I'll stay and wait for the letter. You and Tom are behind it, so I'll let the other offer lapse.",
      textN: "Wait for Corrimal's letter and let Halden's offer lapse today. Maya described the package clearly.",
      pick: "You gave up a written offer for a package nobody has signed. It may come back whole, trimmed or with a condition.",
      other: "Gives up a written offer for an unsigned one.",
      eff: (s) => { s.released = true; s.halive = false; const l = process(s); s.letter = l; finish(s, 'unprot', letterValue(l, !hasSlip(s))); return told(s) ? ['M3.LAPSE.ALL'] : []; }, replies: [['if Maya knows about the offer', 'M3.LAPSE.ALL']],
      model: "Shown only when nothing from Corrimal is in writing. (If you hold Tom's interim letter, staying on it is T23.a.) The outside offer lapses. Whatever Finance decides next week is what you get." },
    { id: 'T23.e', approach: "promise what you won't do", thought: true, verdict: 'breach', twin: 'T23.b', p: 'P8',
      show: (s) => s.mode === 'offer' && s.halive && !s.hasFull && !s.hacc,
      text: "Accept Halden today to keep it safe, meaning to withdraw if Corrimal's letter comes through.",
      pick: "A yes you plan to withdraw is a lie about what you intend. The hiring manager drops his other candidate on it.",
      other: "Accepts a job while planning to back out.",
      reveal: () => WITHDRAWN,
      eff: (s) => { s.hacc = true; finish(s, 'both', haldenValue(s)); return []; }, replies: [],
      model: "Breach recorded: an acceptance you do not mean, and a contract you sign. It comes back with a start date and a request for your resignation date. When Corrimal's letter is ready, Maya asks one question first: have you signed anything with them? You have, and Tom withdraws the letter. You leave on the outside offer, with the breach on the record." },
    { id: 'T23.f', approach: (s) => (askVerdict(s) === 'mistake' ? 'play one against the other' : 'improve your alternative'), verdict: (s) => askVerdict(s), vdoc: "defensible if you had not asked Halden about money before (your one ask on the Friday was time or office days) and the letter holds up, or you had promised Maya to stay on it: asking once, truthfully, costs nothing, and it is a week too late to work. mistake if you had already asked for money and had Renee's answer ('that's the last move on money', or 'he's holding at one thirty-eight'), or if the letter is worth clearly less than the offer and no promise holds you: you then stay for less.", p: 'P16',
      show: (s) => s.mode === 'offer' && s.halive && s.hasFull && !s.hacc, to: 'Renee',
      text: "Renee, my employer's letter is in front of me. Can yours be improved? If not, I'm staying here.",
      pick: { best: LATE_ASK_BEST, fine: LATE_ASK, costly: (s) => (s.hmon
        ? "Renee had already answered on money. Asking again on deadline day, letter in hand, sounded like an auction, and she said so."
        : "You asked too late to get a yes, then stayed on a letter worth " + shortBy(s) + " less than the offer you held.") },
      other: { best: "Tries the other offer once, then keeps your word.", fine: "Too late on deadline day to get a yes.", costly: (s) => (s.hmon ? "Asks again after Renee's last word on money." : "Asks too late, then stays for clearly less.") },
      eff: (s) => { s.hburn = true; s.halive = false; const slip = hasSlip(s) && !s.fixed; afterStay(s, 'stay'); return ['R.NOBID.ALL', slip ? 'M3.THEN.STAY.SLIP' : 'M3.THEN.STAY']; },
      replies: [['Renee, on the phone', 'R.NOBID.ALL'], ['scene line: what you do next', 'M3.THEN.STAY'], ['scene line, when a wrong line still stands', 'M3.THEN.STAY.SLIP']],
      model: 'Halden will not bid against a counter-offer. You said you would stay if it could not be improved, and you do: the run goes on as if you had stayed (T23.a).' },
    // no-offer mode
    { id: 'T23.n1', approach: "sign what you have read", verdict: (s) => (stepWritten(s) ? 'strong' : 'defensible'), vdoc: 'strong if the letter already carries a written September or July step or review. defensible if it does not: T23.n3 was available.', p: 'P15',
      show: (s) => s.mode === 'nooffer',
      text: (s) => (hasSlip(s) && !s.fixed
        ? "I've read it. One line is wrong and can't be reissued today. I'll sign, and I'd like it corrected."
        : "I've read it against my note. I'm happy to sign. Thank you for pushing it through."),
      pick: { best: "With no other offer, anything written and read that beats your old pay is a gain. This letter already dates the next step.", fine: "Signing what you have read is sound. But nothing firm is written about what comes next, and a dated review was there to ask for." },
      other: { best: "Signs a letter you have read, with the next step dated.", fine: "Sound, but leaves the next step unwritten." },
      eff: (s) => { const cool = s.trust <= 1 || s.profile === 'HARD'; afterStay(s, 'stay'); return [cool ? 'M3.STAYED.COOL' : 'M3.STAYED.ALL']; }, replies: [['trust 2 or more (not HARD)', 'M3.STAYED.ALL'], ['HARD, or trust 1 or less', 'M3.STAYED.COOL']],
      model: 'You sign what you have read.' },
    { id: 'T23.n3', approach: "get it in writing", verdict: (s) => (stepWritten(s) ? 'defensible' : 'strong'), vdoc: 'strong if the letter has no written step or review. defensible if it already has one.', p: 'P14',
      show: (s) => s.mode === 'nooffer',
      text: "I'll sign. First I'd like a review added for the first of September: three things to do, Tom decides.",
      pick: { best: "The letter had no dated next step, so you asked for one in writing: a date, what to do, and who decides.", fine: "The letter already has a written step or review, so this added nothing new." },
      other: { best: "Adds a date, three tasks and a decider in writing.", fine: "Asks for a review the letter already has." },
      eff: (s) => { if (s.letter.step !== 'firm' && s.letter.step !== 'cond') s.letter.step = 'cond'; afterStay(s, 'stay'); return ['M3.REVIEWADD.ALL']; }, replies: [['all', 'M3.REVIEWADD.ALL']],
      model: 'A written review with a date, three criteria and Tom as decider is added. It counts as nothing in certain value and is shown as "if it is paid".' },
    { id: 'T23.n4', approach: "threaten to leave", verdict: 'mistake', p: 'P14',
      show: (s) => s.mode === 'nooffer',
      text: "I'm not signing that. If that's what the job's worth here, I'll start looking around. Tell Tom I said so.",
      pick: "The rise is yours whether you sign or not. Refusing changed nothing except how the last conversation felt.",
      other: "Refuses a rise that applies anyway, and sours the room.",
      eff: (s) => { tr(s, -1); finish(s, 'soured', letterValue(s.letter, s.fixed || !hasSlip(s))); return ['M3.SOUR.ALL']; }, replies: [['all', 'M3.SOUR.ALL']],
      model: 'Trust -1. The letter applies anyway. Nothing is added.' },
  ],
});

// ---------- T24 The counter at the door ----------
L('M3.COUNTER.WARM', "Hang on. Before this goes any further. What if I could get Tom to sign the lot himself and not wait for Finance? Give me until Monday.", 'COL, DEF');
L('M3.COUNTER.COOL', "Okay. I'm sorry to hear it. For what it's worth, I could ask Tom to push it through without waiting on Finance. Monday, maybe.", 'HARD, ANA');
L('M3.COUNTER.WARM.L', "Hang on. Before this goes any further. What if I could get Tom to go past the letter? Give me until Monday.", 'COL, DEF');
L('M3.COUNTER.COOL.L', "Okay. I'm sorry to hear it. For what it's worth, I could ask Tom whether the letter's his last word. Monday, maybe.", 'HARD, ANA');
L('M3.COUNTER.WARM.F', "Hang on. Let me go back to Tom once more. If he hears you've resigned, the freeze might bend. Give me until Monday.", 'COL, DEF');
L('M3.COUNTER.COOL.F', "Okay. I'm sorry to hear it. For what it's worth, I could ask Tom whether the freeze bends for a resignation. Monday, maybe.", 'HARD, ANA');
// What she can plausibly offer at the door depends on what is already in writing: nothing full (Tom signing the lot), a full letter (more than the letter), or a freeze (an exception).
const counterLine = (s) => 'M3.COUNTER.' + (s.profile === 'COL' || s.profile === 'DEF' ? 'WARM' : 'COOL') + (s.variant === 'FREEZE' ? '.F' : s.letter && s.hasFull ? '.L' : '');
L('M3.BITTER.ALL', "Fair enough. I'm sorry it's come to this. Let's do the handover properly.");
L('M3.WASNT.FRI', "Okay. I'll try. No promises.");
L('M3.WASNT.MON', "I tried. It isn't there. I'm sorry.");
L('M3.DOORVENT.ALL', "That's fair. It's not how I wanted it to go either. Let's do the handover properly.");
turn({
  id: 'T24', title: 'The counter at the door', when: 'You have resigned. This is when many real counter-offers are made.',
  intro: (s) => [counterLine(s)],
  note: "Her counter is a spoken maybe in every run. If no full letter exists she offers to ask Tom to sign the whole package himself. If Dev's letter is already in your hand she offers to try for more than the letter. In a freeze she offers to ask whether the freeze bends. None of it is approved. Here the counter is never there. In real workplaces it often is real. The lesson is about your written word to the other employer, not about whether the money exists, and the debrief says so.",
  setup: () => "You have accepted Halden's offer in writing and resigned. Nothing Maya is offering now has been approved by anyone.",
  opts: [
    { id: 'T24.a', approach: "keep your word", verdict: 'strong', p: 'P15',
      text: "Thank you, I mean it. I've accepted in writing, so I won't reopen it. Let's plan a proper handover.",
      pick: "Her offer is spoken and unapproved. Your yes to the other company is in writing. You kept your word and left on good terms.",
      other: "Keeps a written yes, and leaves on good terms.",
      eff: (s) => { finish(s, s.just ? 'left' : 'lefttable', haldenValue(s)); return ['M3.BITTER.ALL']; }, replies: [['all', 'M3.BITTER.ALL']],
      model: 'You leave on the outside offer as it stands.' },
    { id: 'T24.b', approach: "leave the door open", verdict: 'mistake', p: 'P15',
      text: "If you can put that in writing by Monday, I'll think about it. I've accepted, but I haven't started.",
      pick: "You treated a written yes as a holding position. Maya now knows your yes comes with a maybe, and Monday brought nothing.",
      other: "Treats a written yes as something still open.",
      eff: (s) => { finish(s, s.just ? 'left' : 'lefttable', haldenValue(s)); return ['M3.WASNT.FRI', 'M3.WASNT.MON']; }, replies: [['on the day', 'M3.WASNT.FRI'], ['Monday, by message', 'M3.WASNT.MON']],
      model: 'On Monday there is nothing. You leave on the outside offer, having told two employers that your written yes was not final.' },
    { id: 'T24.c', approach: "drop your alternative early", verdict: 'mistake', p: 'P15',
      text: "If there's more, I'll ring them now and withdraw. I never wanted to leave. I needed you to fight.",
      pick: "You gave up a signed offer for a spoken maybe that nobody had approved. On Monday there was nothing on either side.",
      other: "Gives up a signed offer for a spoken maybe.",
      eff: (s) => { s.halive = false; finish(s, 'none', { v1: 125000, v2: 125000, base2: 125 }); return ['M3.WASNT.FRI', 'M3.WASNT.MON']; }, replies: [['on the day', 'M3.WASNT.FRI'], ['Monday, by message', 'M3.WASNT.MON']],
      model: 'You withdraw from Halden on a spoken maybe. On Monday there is nothing, and any letter you turned down on Friday is not reissued. You are on your current pay with no offer on either side.' },
    { id: 'T24.d', approach: "vent", verdict: 'mistake', p: 'P17',
      text: "It took my resignation to get this? Where was it in August, when I was asking?",
      pick: "A fair question, asked at the door, of the one person who argued for you. It changed nothing and soured the handover.",
      other: "Vents at the door, at the person who argued for you.",
      eff: (s) => { tr(s, -1); finish(s, s.just ? 'left' : 'lefttable', haldenValue(s)); return ['M3.DOORVENT.ALL']; }, replies: [['all', 'M3.DOORVENT.ALL']],
      model: 'Trust -1. You leave on the outside offer.' },
  ],
});

// ---------- T25 Keep this between us ----------
L('M3.KEEP.ALL', "One last thing. Keep this between us, yeah? If the others hear about it, I'll have a queue at my door.");
L('M3.KEEPOK.ALL', "No, it's not a condition. I'm just asking. Fair enough.");
L('M3.KEEPTHANKS.ALL', "Thank you. I appreciate that.");
L('M3.KEEPLAW.ALL', "I'm not stopping you. I asked. But okay.");
L('M3.KEEPSAM.ALL', "I wouldn't ask you to lie to anyone. Just don't put it in the team chat.");
turn({
  id: 'T25', title: 'Keep this between us', when: 'After you have signed. Many managers say this after an off-cycle rise. It does not change the result.',
  intro: () => ['M3.KEEP.ALL'],
  note: 'The setup line carries the pointer: under the Fair Work Act, employees generally have a right to share, or not share, information about their pay. There are exceptions for some older contracts. See the Fair Work Ombudsman page "Pay secrecy". This is not legal advice.',
  setup: () => 'You are staying. Australian law gives most employees the right to share their pay, or not.',
  opts: [
    { id: 'T25.a', approach: "decline without lying", verdict: 'strong', p: 'P8',
      text: "I'm not planning to talk about it. I won't promise, though. It isn't a condition, is it?",
      pick: "You said what you intend, promised nothing, and checked the one thing that matters: silence is a request, not a term.",
      other: "Says what you intend, and promises nothing.",
      eff: (s) => { s.turn = 'END'; return ['M3.KEEPOK.ALL']; }, replies: [['all', 'M3.KEEPOK.ALL']],
      model: 'No change.' },
    { id: 'T25.b', approach: "give ground for nothing", verdict: 'mistake', p: 'P8',
      text: "Of course. I won't say a word to anyone, ever. You have my promise, and you can tell Tom.",
      pick: "She asked a favour, and you answered with 'never, to anyone', for a director to hear. You gave up a right and got nothing.",
      other: "Promises away a right you hold, and gets nothing back.",
      eff: (s) => { s.turn = 'END'; return ['M3.KEEPTHANKS.ALL']; }, replies: [['all', 'M3.KEEPTHANKS.ALL']],
      model: 'No change.' },
    { id: 'T25.c', approach: "vent", verdict: 'mistake', p: 'P17',
      text: "You can't actually ask me that. Legally I can tell whoever I like what I earn.",
      pick: "She asked a favour and set no rule. You answered with the law, to the person who just spent a week arguing for you.",
      other: "Answers a favour with a lecture on the law.",
      eff: (s) => { tr(s, -1); s.turn = 'END'; return ['M3.KEEPLAW.ALL']; }, replies: [['all', 'M3.KEEPLAW.ALL']],
      model: 'Trust -1.' },
    { id: 'T25.d', approach: "commit with a condition", verdict: 'defensible', p: 'P8',
      text: "Sure. Although if someone on the team asks me straight out, I won't lie to them. Is that fair?",
      pick: "Honest about your line. But you opened with Sure, so you have agreed to keep quiet unless someone asks.",
      other: "Opens with Sure, so you have agreed to keep quiet.",
      eff: (s) => { s.turn = 'END'; return ['M3.KEEPSAM.ALL']; }, replies: [['all', 'M3.KEEPSAM.ALL']],
      model: 'No change.' },
  ],
});
