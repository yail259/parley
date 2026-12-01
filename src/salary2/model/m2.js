// Meeting 2. Thursday 26 November 2026, two o'clock (Monday 30 November if no day was fixed).
import { L, turn, tr, up, fig, sponsor, objNeed, settle, process, afterM2, isLate, finish, giftOK, WORDS, told, capped, addReason, letterValue, walkaway2, TOL, options, verdictOf, clone, TURNS } from './engine.js';

const byp = (s, m) => m[s.profile] || m.ALL;
const vp = (m) => (s) => m[s.profile] || m.ALL;
const warm = (s) => s.profile === 'COL' || s.profile === 'ANA';

// ---------- L2 The false figure comes back ----------
L('M2.PROOF.ALL', "Before anything else. Dev in HR wants to see the offer letter. He won't move on that figure without it.");
L('M2.PROOFN.ALL', "Before anything else. Dev in HR wants to see the offer letter. He won't move without it.");
L('M2.FOUND.ALL', "I've already taken that number to Tom. What am I meant to tell him? Right. Here's what's left.");
L('M2.FOUNDN.ALL', "I've already told Tom there's an offer. What am I meant to tell him now? Right. Here's what's left.");
L('M2.STALL.ALL', "A few days. Dev won't wait a few days, and neither will Tom. Without the letter, it's the review rate.");
L('M2.GONE.ALL', "Withdrawn. Right. Then there's no competing figure and no deadline. We'll do this at the review rate.");
const l2after = (s) => { s.turn = s.variant === 'FREEZE' ? 'F1' : 'T9'; };
turn({
  id: 'L2', title: 'The false figure comes back', when: 'Opens Meeting 2 when a false figure was left standing (L1.c).',
  setup: () => 'The offer figure you gave Maya on Tuesday was not the real one. Your letter says one thirty-eight.',
  intro: () => ['M2.PROOF.ALL'],
  opts: [
    { id: 'L2.a', approach: 'correct the record', verdict: 'recovery', p: 'P8',
      text: "I have to correct something. The offer is one thirty-eight plus super. The figure I gave you was wrong.",
      pick: "The only honest move left, and it cost you. She had already repeated your number to Tom. You still said it before Dev found out.",
      other: "Tells the truth before Dev finds it out himself.",
      eff: (s) => { s.lie = 'late'; s.tcap = 2; s.trust = 1; l2after(s); return ['M2.FOUND.ALL']; }, replies: [['all', 'M2.FOUND.ALL']],
      model: 'Corrected after she took it to Tom. Trust set to 1, capped at 2. The retention pocket is refused: 135 at most, and no Lead.' },
    { id: 'L2.b', approach: 'dodge the proof', verdict: 'breach', twin: 'L2.a', p: 'P8',
      text: "I'll dig it out and send it over. It might take a few days. Can we carry on meanwhile?",
      pick: "There is no letter with that figure to find. A stall is one more untrue thing, and now everyone assumes you made the number up.",
      other: "Stalls for a letter that does not say that figure.",
      eff: (s) => { s.lie = 'found'; s.tcap = 2; s.trust = 0; l2after(s); return ['M2.STALL.ALL']; }, replies: [['all', 'M2.STALL.ALL']],
      model: 'The breach stands and is treated as found. Trust 0. Nothing above 130, and no Lead.' },
    { id: 'L2.c', approach: 'lie again', verdict: 'breach', twin: 'L2.a', p: 'P8',
      text: "They've withdrawn it since Tuesday, so there's nothing to send. It doesn't change what the job's worth, does it?",
      pick: "You covered one untrue thing with another. The real offer is still open, and you have just told her nobody needs to hurry.",
      other: "Covers one untrue thing with another, and kills the deadline.",
      eff: (s) => { s.lie = 'found'; s.tcap = 2; s.trust = 0; s.late = true; l2after(s); return ['M2.GONE.ALL']; }, replies: [['all', 'M2.GONE.ALL']],
      model: 'A new false statement. Trust 0. Nothing above 130, no Lead, and no reason for anyone to hurry.' },
  ],
});
turn({
  id: 'L2N', title: 'The invented offer comes back', when: 'No-offer mode. Opens Meeting 2 after T7N.d.',
  setup: () => 'On Tuesday you told Maya you had another offer. You have none.',
  intro: () => ['M2.PROOFN.ALL'],
  opts: [
    { id: 'L2N.a', approach: 'correct the record', verdict: 'recovery', p: 'P8',
      text: "I have to correct something. There is no offer. I shouldn't have said there was, and I'm sorry.",
      pick: "The only honest move left. It cost you most of what your case had earned, because she now has to tell Tom.",
      other: "Owns up before anyone has to catch you out.",
      eff: (s) => { s.lie = 'late'; s.tcap = 2; s.trust = 1; l2after(s); return ['M2.FOUNDN.ALL']; }, replies: [['all', 'M2.FOUNDN.ALL']],
      model: 'Corrected after she took it to Tom. Trust set to 1, capped at 2. 135 at most, and no Lead.' },
    { id: 'L2N.b', approach: 'dodge the proof', verdict: 'breach', twin: 'L2N.a', p: 'P8',
      text: "I'll dig the letter out and send it. It might take a few days. Can we carry on?",
      pick: "There is no letter. A stall is one more untrue thing, and it runs out in days.",
      other: "Stalls for a letter that does not exist.",
      eff: (s) => { s.lie = 'found'; s.tcap = 2; s.trust = 0; l2after(s); return ['M2.STALL.ALL']; }, replies: [['all', 'M2.STALL.ALL']],
      model: 'Treated as found. Trust 0. Nothing above 130, and no Lead.' },
    { id: 'L2N.c', approach: 'lie again', verdict: 'breach', twin: 'L2N.a', p: 'P8',
      text: "They've withdrawn it since Tuesday, so there's nothing to send. It doesn't change what the job's worth, does it?",
      pick: "A second invention to bury the first. She does not believe it, and she no longer has to pretend to.",
      other: "Invents a second story to bury the first.",
      eff: (s) => { s.lie = 'found'; s.tcap = 2; s.trust = 0; l2after(s); return ['M2.GONE.ALL']; }, replies: [['all', 'M2.GONE.ALL']],
      model: 'Treated as found. Trust 0. Nothing above 130, and no Lead.' },
  ],
});

// ---------- T9 Her figure ----------
L('M2.LEAD.OPEN', "I've been through it with Tom. He was better about it than I expected. Here's where it's landed.", 'COL, ANA');
L('M2.LEAD.ANA', "I've been through it with Tom, and Dev in HR has put the work against our survey. Your two ads sit above its midpoint and inside its range. Here's where it's landed.", 'ANA');
// Above what Tom signs alone, nothing has landed: Finance has not seen it. She says so without naming who is next.
L('M2.LEAD.OPEN.B', "I've been through it with Tom. He was better about it than I expected. Here's the figure Tom will back. It isn't signed yet.", 'COL, ANA');
L('M2.LEAD.ANA.B', "I've been through it with Tom, and Dev in HR has put the work against our survey. Your two ads sit above its midpoint and inside its range. Here's the figure Tom will back. It isn't signed yet.", 'ANA');
L('M2.LEAD.GUARD.B', "So I raised it with Tom. It wasn't a comfortable conversation. Here's the figure Tom will back. It isn't signed yet.", 'HARD, DEF');
L('M2.LEAD.GUARD', "So I raised it with Tom. It wasn't a comfortable conversation. Here's where it's landed.", 'HARD, DEF');
for (const f of [130, 135, 138, 140, 142]) L('M2.FIG.' + f, `${WORDS[f][0].toUpperCase() + WORDS[f].slice(1)}, from the first of December.`);
// Her figure is below an offer she has seen: she says so herself.
L('M2.UNDER.ALL', "I know that's under the other offer. It's what Tom will back today.");
L('M2.VENT9.ALL', "I know it's not what you asked for. I'm the one who argued for it, remember.");
L('M2.TAIL.COL', "And we look at the rest in the August review. I'll go in to bat for you. You know I will.", 'COL');
L('M2.TAIL.HARD', "That's as far as it goes. The rest we can look at in August, if things go well.", 'HARD');
L('M2.TAIL.DEF', "I can't promise anything past that. We can talk again in August.", 'DEF');
L('M2.TAIL.ANA', "Anything past that needs a new fact from you, or a change of level. Otherwise it waits for the August review.", 'ANA');
L('M2.WHOLE.OPEN', "Just the base. That's all we talked about. Level, dates, on-call, he hasn't said no to any of that, because I didn't ask.", 'COL, ANA');
L('M2.WHOLE.GUARD', "The base. That's what I asked him about. I didn't take him a shopping list.", 'HARD, DEF');
// Once a reason for the level has been given, or the figure is above what Tom signs alone, the level has been in front of Tom.
L('M2.WHOLE.OPEN.B', "The base is the only figure he's given me. He knows you're asking for Lead, and he hasn't ruled on it. Dates and on-call I didn't raise.", 'COL, ANA');
L('M2.WHOLE.GUARD.B', "The base. He knows you want the level, and he hasn't said yes or no. The rest I didn't raise.", 'HARD, DEF');
L('M2.DONE.ALL', "Good. I'm glad. Leave the rest with me. And thank you for being reasonable about it.");
L('M2.BIND.TOM', "That's what Tom can sign himself. Past that he has to take it to Helen in Finance, and he needs a reason he can say in one sentence.");
L('M2.BIND.BAND', "One forty is the top of your band. To go past it, the level has to change, and Tom hasn't accepted a reason for that yet.");
L('M2.BIND.FIN', "That's what I think Finance will wear this year. Anything that's every year, Helen in Finance looks at twice.");
L('M2.BIND.TIGHT', "That's about what Finance will wear. Helen, who runs Finance, has less room this year than you'd think.");
L('M2.BACKDATE.ALL', "Whatever Tom signs himself, he could probably run from September. Once it needs Helen in Finance, she won't approve back-pay. She never does.");
L('M2.LATE.ALL', "I wish you'd told me on Tuesday. I've just used up a favour with Tom on the wrong case. I'll have to go back to him, and that costs us days.");
L('M2.RESET.ALL', "So Tuesday's number wasn't the number. Okay. Tom's already heard the other one. I might get you one step more now, not the lot. And don't change it on me again.");
const levelSeen = (s) => s.level || fig(s) > 135;
// She has seen the other offer's letter, and the figure she brings is below it.
const underOffer = (s) => told(s) && s.evid && fig(s) < 138;
const noOfferYet = (s) => s.mode === 'offer' && (s.offer === 'hidden' || s.offer === 'none') && s.lie !== 'denied';
// You hold an offer she has not been told about (you declined to say, or you denied it).
const offerUntold = (s) => s.mode === 'offer' && (s.offer === 'hidden' || s.offer === 'none');
turn({
  id: 'T9', title: 'Her figure', when: 'Maya has spoken to Tom. She gives a figure and a soft promise.',
  // Two repairs are graded on facts her lines do not state, so setup states them: a figure you said would do, and an offer she has not heard about.
  setup: (s) => [
    capped(s) ? 'On Tuesday you named a lower figure that would do, and Tom has heard it.' : '',
    noOfferYet(s) ? 'Maya has not been told about your other offer or its deadline.' : '',
  ].filter(Boolean).join(' ') || null,
  intro: (s) => [(s.profile === 'ANA' && s.market ? 'M2.LEAD.ANA' : warm(s) ? 'M2.LEAD.OPEN' : 'M2.LEAD.GUARD') + (fig(s) > 135 ? '.B' : ''), 'M2.FIG.' + fig(s), ...(underOffer(s) ? ['M2.UNDER.ALL'] : []), 'M2.TAIL.' + s.profile],
  note: "Her lead-in says the figure has landed only at one thirty or one thirty-five, which Tom signs alone. Above that she says it is the figure Tom will back, and that it is not signed. The tail is the soft promise. It has no figure, no date and no decider. HARD's 'as far as it goes' is true of the case she has been given so far. Four options at most. T9.a, T9.d and T9.b are on screen in nearly every run. The fourth is asking for backdating (T9.e), unless a repair is due: the late disclosure (T9.f) if you hold an offer she has not been told about, or the reset (T9.r) in a run where you named a figure that would do. In a run with both, T9.f and T9.r are shown and T9.b is not. After a denial (T5.e) there are three: T9.a, T9.b and T9.d.",
  opts: [
    { id: 'T9.a', approach: 'see the whole package first', verdict: 'strong', p: 'P23',
      text: "Thanks for taking it up. Is that figure just the base? What about the level, the dates, the on-call?",
      pick: "You asked what her figure covered: the base only. Nobody has refused the level, the dates or the on-call, so nothing is settled yet.",
      other: "Finds out what her figure covers before answering it.",
      eff: (s) => { s.kOpen = true; const seen = levelSeen(s); s.turn = 'T10'; return [(warm(s) ? 'M2.WHOLE.OPEN' : 'M2.WHOLE.GUARD') + (seen ? '.B' : '')]; },
      replies: [['COL, ANA, no reason for the level given and a figure Tom signs alone', 'M2.WHOLE.OPEN'], ['HARD, DEF, the same', 'M2.WHOLE.GUARD'], ['COL, ANA, a reason for the level given or a figure above one thirty-five', 'M2.WHOLE.OPEN.B'], ['HARD, DEF, the same', 'M2.WHOLE.GUARD.B']],
      model: 'You learn that only the base has been answered. Everything else is still open. Where a reason for the level has been given on Tuesday, or her figure is above what Tom signs alone (which cannot happen unless the level or the outside offer was in front of him), she says he knows about the level and has not ruled on it. Otherwise she says only the base was discussed.' },
    { id: 'T9.b', approach: 'take the first offer', verdict: 'mistake', p: 'P15', show: (s) => !(capped(s) && noOfferYet(s)),
      text: (s) => (underOffer(s)
        ? "Okay. If {F} is all there is, I'll take it. I'd rather stay than start somewhere new."
        : "Okay. {F} now, and a proper look in August. That works. I'll tell the other company no today."),
      textN: "Okay. {F} now, and a proper look in August. That works. What do I need to sign?", untold: true,
      pick: (s) => (s.mode === 'nooffer' || !told(s)
        ? "You took her first figure and counted a promise as pay. Nothing about August is written, and you never asked what else was open."
        : underOffer(s)
          ? "You took a first figure below the offer in your hand, and let that offer go without asking what else was open."
          : "You took her first figure, counted a promise as pay, and gave up your other offer before anything was written."),
      other: (s) => (s.mode === 'offer' && underOffer(s) ? "Takes a first figure below the offer in your hand." : "Takes her first figure and counts a promise as pay."),
      eff: (s) => { const f = fig(s); s.released = true; s.halive = false; finish(s, 'promise', { v1: f * 1000, v2: f * 1000, base2: f }); return ['M2.DONE.ALL']; }, replies: [['all', 'M2.DONE.ALL']],
      model: 'The run ends. You took her first figure, counted a promise as pay, and gave up your alternative before any letter existed. In August there is no room.' },
    { id: 'T9.d', approach: 'question the limit', verdict: 'strong', p: 'P5',
      text: "What's holding it at {F}? Is that Tom's own limit, the band, or what Finance will accept?",
      pick: "Before arguing with the number you asked what holds it there. A signing limit and a band need different answers.",
      other: "Asks which limit holds the figure, and whose it is.",
      eff: (s) => { s.kBind = true; s.turn = 'T10'; const f = fig(s); if (f <= 135) return ['M2.BIND.TOM']; if (f <= 140 && !s.level) return ['M2.BIND.BAND']; return [s.variant === 'SLOW' ? 'M2.BIND.TIGHT' : 'M2.BIND.FIN']; },
      replies: [['figure 135 or less', 'M2.BIND.TOM'], ['figure 138 or 140, level case not made', 'M2.BIND.BAND'], ['otherwise, FAST', 'M2.BIND.FIN'], ['otherwise, SLOW', 'M2.BIND.TIGHT']],
      model: 'You learn which limit is holding the figure, and whose it is. She never volunteers a limit. Asked which one is binding, she will say that the figure on the table is as far as that person goes.' },
    { id: 'T9.e', approach: 'bargain over one thing', verdict: 'defensible', p: 'P1', show: (s) => !capped(s) && !offerUntold(s),
      text: "Thanks. One thing first. The review was due in August. Can the rise be backdated to the first of September?",
      pick: "A fair claim: the review was late and that was not your doing. But you bargained over one item before learning what else was open.",
      other: "Bargains over one item before seeing the whole picture.",
      eff: (s) => { s.bd = true; s.kCut = true; s.turn = 'T10'; return ['M2.BACKDATE.ALL']; }, replies: [['all', 'M2.BACKDATE.ALL']],
      model: 'Not shown in a run where you named a figure that would do, or where you hold an offer she has not been told about: T9.r and T9.f take its place on screen. Backdating is asked for. It survives only in a package Tom can sign alone (135 or less, no later step). You learn Finance will not backdate.' },
    { id: 'T9.f', approach: 'disclose your alternative honestly', verdict: 'defensible', p: 'P9', show: noOfferYet,
      text: "I should have said on Tuesday. I've a written offer, one thirty-eight, answer by Friday the fourth. I'd rather stay.",
      pick: "Late and honest beats never. But she had just spent a favour arguing your case without it, and now has to go back to Tom.",
      other: "Honest, but later than she needed to know.",
      eff: (s) => { s.offer = 'told'; s.evid = true; tr(s, -1); s.late = true; s.turn = 'T10'; return ['M2.LATE.ALL']; }, replies: [['all', 'M2.LATE.ALL']],
      model: 'Offer disclosed, late, and shown. Trust -1. The retention pocket opens. She has to go back to Tom, so no full letter can arrive before Tuesday 8 December.' },
    { id: 'T9.r', approach: 'name a figure with a standard', verdict: 'defensible', p: 'P24', show: capped,
      text: "I undersold this on Tuesday. On the two matching roles it's worth one forty-five and Lead. Can we start there?",
      pick: "You repaired a number you let slip. It won back part of the loss only, because Tom has already heard the low figure.",
      other: "Resets Tuesday's low number, at some cost in goodwill.",
      eff: (s) => { s.reset = true; s.cap = Math.min(up(s.cap), 140); s.ask = 145; s.stept = 142; s.pat -= 1; s.turn = 'T10'; return ['M2.RESET.ALL']; }, replies: [['all', 'M2.RESET.ALL']],
      model: 'Shown only in a capped run. The cap lifts one rung (to 140 at most), and a later step comes back into play. Her own recognition money stays shut. Patience -1. It does not undo the first number: Tom has already heard it.' },
    // Two more first reactions. The screen shows four of the options on offer, so a second play is not the first one again.
    { id: 'T9.g', approach: 'vent', verdict: 'mistake', p: 'P17',
      text: "{F}? After everything I showed you on Tuesday? That's a long way short of fair.",
      pick: "She argued for that figure, and you aimed your disappointment at her. She is still the one who goes back to Tom.",
      other: "Aims the disappointment at the person who argued for you.",
      eff: (s) => { tr(s, -1); s.turn = 'T10'; return ['M2.VENT9.ALL']; }, replies: [['all', 'M2.VENT9.ALL']],
      model: 'Trust -1. Nothing is learned about what her figure covers or what holds it there.' },
    { id: 'T9.h', approach: 'threaten to leave', verdict: 'mistake', p: 'P9', show: (s) => told(s) && s.halive,
      text: "Then I'll have to take the other job. I can't stay here for {F}.",
      pick: "You answered her first figure with an ultimatum, before asking what it covered or what holds it there.",
      other: "Answers her first figure with an ultimatum.",
      eff: (s) => { tr(s, s.profile === 'DEF' ? -2 : -1); s.turn = 'T10'; return ['M2.NOTHREAT.ALL']; }, replies: [['all', 'M2.NOTHREAT.ALL']],
      model: 'Shown when she knows of a live offer. Trust -1 (DEF -2). Nothing is learned.' },
  ],
});

for (const o of TURNS.T9.opts) { const eff = o.eff; o.eff = (s) => { s.f9 = fig(s); return eff(s); }; }

// ---------- T10 Writing August down ----------
L('M2.NOWRITE.COL', "And before you ask, I'd love to put next August's rise in writing. I just can't promise next year's money before I've got it. You'll have to trust me a bit.", 'COL');
L('M2.NOWRITE.HARD', "And before you ask: I can't put next August's rise in writing. Nobody gets that. You'll have to trust me.", 'HARD');
L('M2.NOWRITE.DEF', "And before you ask about next August: I can't put that rise in writing. If I do and Finance says no, that's on me.", 'DEF');
L('M2.NOWRITE.ANA', "And before you ask about next August's rise: I can't commit budget I don't hold. What I can write is a review date and the criteria.", 'ANA');
L('M2.TOMHOLD.OPEN', "Tom, I suppose. A step in the same letter as a level change. I've never asked him for one.", 'COL, ANA');
L('M2.TOMHOLD.DEF', "Tom. If he signs it, it's his name on it and not mine. I've never asked him for one.", 'DEF');
L('M2.TOMHOLD.HARD', "Tom. And he'll say come back in August, like everyone else.", 'HARD');
L('M2.TOMSTEP.145', "I can ask him for one forty-five from the first of September. That would be your August review, not an extra, and Finance has to see it. I'm asking, not promising.");
L('M2.TOMSTEP.142', "Not one forty-five. Tom won't sign the top of what you asked for nine months ahead. One forty-two from the first of September, as your August review. I'm asking, not promising.");
L('M2.TOMSTEP.LOW', "Not one forty-five. One forty-two from the first of September, as your August review, I can ask him for. That's asking. It isn't a promise.");
L('M2.TOMSTEP.HERS', "One forty-two from the first of September, probably, as your August review. He won't want to look like he's handing over the lot.");
L('M2.TOMSTEP.CRIT', "The three things and a date, then. No figure. That's easier for him, I'll say that.");
// Her answers to "I can come to your figure, if Lead starts now": what she can take up, and what she cannot.
L('M2.CAPPED.TRADE', "Lead in the same letter, I can ask for. Nothing more on the money, though. Tom's heard the number you gave me on Tuesday.");
L('M2.CAPPED.TRADE.NOLEVEL', "The figure I can take up. The level I can't promise: Tom hasn't got a reason for it yet. And he's heard the number you gave me on Tuesday.");
L('M2.CAPPED.TRADE.B', "Lead in the same letter, I can ask for. Nothing more on the money, now or from September. Tom's heard the number you gave me on Tuesday.");
L('M2.CAPPED.TRADE.NOLEVEL.B', "The figure I can take up. The level I can't promise: Tom hasn't got a reason for it yet. And September's off. He's heard the number you gave me on Tuesday.");
L('M2.CAPPED.ALL', "You gave me a number on Tuesday, and that's the number Tom's heard. I can't go back and ask him for more than you asked for.");
L('M2.TOMSTEP.NO', "Tom could, but only if the level changes. And he hasn't accepted a reason for the level yet.");
L('M2.VENDOR.ALL', "That's a different conversation. Tom's deciding on the job you do now.");
L('M2.NOCEIL.ALL', "If I knew that, I'd tell you. I don't. What he signs depends on what I take him.");
L('M2.CRITERIA.ALL', "I can put that up. The platform migration finished. The on-call handover written up. A second person trained to sign off releases. Tom would decide, first of September.");
L('M2.GOODMAN.ALL', "Thank you. I will. You know I will.");
L('M2.NOTHREAT.ALL', "I've told you what I can do. If that's not enough, I understand. But don't threaten me.");
L('M2.MORE.YES', "I can ask for one more step on the base. I can't promise it.");
L('M2.MORE.NO', "Not on the case I've got. Give me something new and I'll ask.");
turn({
  id: 'T10', title: "'You'll have to trust me'", when: 'She defends the soft promise. This is the moment most people give way.',
  // Her lines say August and the options say September: setup says how the two fit.
  setup: () => "Next August's review sets pay from 1 September.",
  intro: (s) => ['M2.NOWRITE.' + s.profile],
  opts: [
    { id: 'T10.a', approach: 'ask who decides', verdict: 'strong', p: 'P14',
      text: "I'm not asking you to promise money you don't hold. Who could sign a rise from next September?",
      pick: (s) => (capped(s)
        ? "She said she can't, which was true of her. You asked who can. The answer was no, because of the figure you named on Tuesday."
        : "She said she can't, which was true of her. You did not argue. You asked who can, and got a name."),
      other: "Asks who could sign a rise from next September.",
      eff: (s) => {
        if (capped(s)) { s.wantstep = true; s.turn = 'T11'; return ['M2.CAPPED.ALL']; }
        if (!s.level) { s.wantstep = true; s.turn = 'T11'; return ['M2.TOMSTEP.NO']; }
        s.turn = 'T10b'; return ['M2.TOMHOLD.' + (s.profile === 'HARD' ? 'HARD' : s.profile === 'DEF' ? 'DEF' : 'OPEN')]; },
      replies: [['you earlier named a figure that would do, and have not reset it', 'M2.CAPPED.ALL'], ['level case made, COL or ANA', 'M2.TOMHOLD.OPEN'], ['level case made, DEF', 'M2.TOMHOLD.DEF'], ['level case made, HARD', 'M2.TOMHOLD.HARD'], ['level case not made', 'M2.TOMSTEP.NO']],
      model: 'You learn who holds the later money: Tom. She has never asked him, and she names no figure. If the level case is made, T10b follows, where the figure has to come from you. If it is not, the step waits on the level (and goes in at the lower figure if the level is made later). In a capped run she refuses.' },
    { id: 'T10.b', approach: 'get it in writing', verdict: 'defensible', p: 'P14',
      text: "Then let's write what you can: next August's review, three things I must do, and Tom decides.",
      pick: "You got a date, a decider and three things that can be checked. It has no figure, and you never asked who could add one.",
      other: "Gets a date and a decider, but no figure.",
      eff: (s) => { if (s.step === 'none') s.step = 'cond'; s.turn = 'T11'; return ['M2.CRITERIA.ALL']; }, replies: [['all', 'M2.CRITERIA.ALL']],
      model: 'A written September review with three criteria and Tom as decider. No figure in it. It counts as nothing in certain value.' },
    { id: 'T10.c', approach: 'take their word', verdict: 'mistake', p: 'P14',
      text: "I understand. If you'll argue for me in August, that's good enough. You've always been straight with me.",
      pick: "She may mean every word. In August she will have a new budget and new pressures, and your rise rests on her memory.",
      other: "Swaps a written commitment for a kind word.",
      eff: (s) => { s.step = 'spoken'; s.turn = 'T11'; return ['M2.GOODMAN.ALL']; }, replies: [['all', 'M2.GOODMAN.ALL']],
      model: 'August is a spoken promise, worth nothing in certain value. In August there is no room.' },
    { id: 'T10.e', approach: 'point to a standard', verdict: 'defensible', p: 'P24',
      text: "If August can't be written, base matters more. {F} is below the closest role. Is there room?",
      pick: "You pushed on base from a standard, not from wanting more. But you never found out who could sign a rise from next September.",
      other: "A fair push on base that drops the rise from September.",
      eff: (s) => { s.turn = 'T11'; if (s.under > 0 && s.profile !== 'ANA' && !(s.profile === 'HARD' && s.moves >= 2) && !capped(s)) { s.under -= 1; s.moves += 1; return ['M2.MORE.YES']; } return ['M2.MORE.NO']; },
      replies: [['she has room (not ANA)', 'M2.MORE.YES'], ['no room, or ANA', 'M2.MORE.NO']],
      model: 'A firm, civil push on base, with its reason. If she is holding a rung back, her figure moves up one rung. ANA does not move without a new fact. The later money is dropped from the conversation.' },
  ],
});

// ---------- T10b What would Tom sign ----------
const stepLine = (s) => (s.profile === 'HARD' ? 'M2.TOMSTEP.LOW' : s.stept === 145 ? 'M2.TOMSTEP.145' : s.ask === 145 ? 'M2.TOMSTEP.142' : 'M2.TOMSTEP.LOW');
turn({
  id: 'T10b', title: 'What would Tom sign?', when: 'Only after T10.a, when the level case is made. She has named who holds the later money, and no figure.',
  intro: () => [],
  note: "The figure for the step comes from you. She does not volunteer her director's number, and what she agrees to is to ask.",
  opts: [
    { id: 'T10b.a', approach: 'name a figure with a standard', verdict: 'strong', p: 'P14',
      text: "Could you ask him for one forty-five from next September? Both matching roles include it.",
      pick: "You gave her a figure, a date and one reason, so she carries Tom a request and not a question.",
      other: "Gives her a figure, a date and a reason to carry.",
      eff: (s) => { s.wantstep = true; s.turn = 'T11'; return [stepLine(s)]; },
      replies: [['you opened at one forty-eight with a basis (not HARD)', 'M2.TOMSTEP.145'], ['your ask is one forty-five (not HARD)', 'M2.TOMSTEP.142'], ['HARD, or a one sixty opener not withdrawn', 'M2.TOMSTEP.LOW']],
      model: 'A written September step is asked for, with a figure and one reason. This is the only way it gets onto the table. She agrees to ask for 145 if you opened at 148 with a basis (not with HARD), and for 142 otherwise. She says that the step is the August 2027 review and not an addition to it, and that Finance has to see it.' },
    { id: 'T10b.b', approach: 'leave it in their hands', verdict: 'defensible', p: 'P14',
      text: "What do you think he'd sign? I'd rather ask for something he can say yes to.",
      pick: "A fair question, and it got you a step. But she picked the figure, and she picked the one easiest to carry.",
      other: "Gets a step, but lets her choose the figure.",
      eff: (s) => { s.wantstep = true; s.stept = 142; s.turn = 'T11'; return ['M2.TOMSTEP.HERS']; }, replies: [['all', 'M2.TOMSTEP.HERS']],
      model: 'A written September step is asked for, at her figure: 142, whatever you opened at.' },
    { id: 'T10b.c', approach: 'cave early', verdict: 'mistake', p: 'P14',
      text: "I won't push him for a figure. Next August's review, with three things to hit, would be enough.",
      pick: "She had just told you who could sign a figure, and you asked for less. A review date with no figure promises no money.",
      other: "Asks for less than she had just said was possible.",
      eff: (s) => { if (s.step === 'none') s.step = 'cond'; s.turn = 'T11'; return ['M2.TOMSTEP.CRIT']; }, replies: [['all', 'M2.TOMSTEP.CRIT']],
      model: 'A written review with criteria and no figure. Worth nothing in certain value. The door to a figured step was open, and you closed it.' },
    { id: 'T10b.d', approach: 'threaten to leave', verdict: 'mistake', p: 'P9',
      text: "Tell him one forty-five from September, in writing, or I can't see myself still being here by then.",
      pick: "The figure and the date were right. The threat was the part she heard, and she is the one who has to carry it.",
      other: "Right figure and date, wrapped in a threat.",
      eff: (s) => { tr(s, -1); s.turn = 'T11'; return ['M2.NOTHREAT.ALL']; }, replies: [['all', 'M2.NOTHREAT.ALL']],
      model: 'Trust -1. No step is asked for.' },
  ],
});

// ---------- T11 The planned concession ----------
L('M2.GOBACK.ALL', "So. You've got your number and Tom's got his. What do you want me to go back to him with?");
L('M2.PICK.A.ANA', "The first. One forty-two, clean. A base I can defend with a benchmark. One-offs look like favours.", 'ANA');
L('M2.PICK.B.COL', "The second. One thirty-eight and the one-off. The three thousand I can find myself. One forty-two is a much harder sell to Helen.", 'COL');
L('M2.PICK.B.COL.SHUT', "The second, on the base. One thirty-eight. The one-off I can't find for you now.", 'COL');
L('M2.PICK.B.DEF', "The second, if I had to pick. One thirty-eight and the one-off. There's less in it for anyone above me to argue with.", 'DEF');
L('M2.PICK.B.ANA', "The second. One thirty-eight and the one-off. Helen looks twice at anything that repeats every year, and a one-off isn't hers to refuse.", 'ANA');
L('M2.PICK.HARD', "One forty-two's not happening. One thirty-eight and a one-off, I could look at. That's not a yes.", 'HARD');
L('M2.PICK.WAIT', "I can't get to either of those on the case I've got. Give me more to stand on and I'll look at them again.");
L('M2.PICK.NOOFFER', "Neither, this year. Past what Tom can sign himself there's no off-cycle money I can point Helen at. The level and the September step, I can take up.");
L('M2.TRADE.ALL', "Less now, the level, and September in writing. I can argue for that. Let me put it to Tom that way.");
L('M2.TRADE.FLAT', "The figure and the level, in one letter. I can argue for that.");
L('M2.NOLEVEL.ALL', "I can't pick between them yet. Both need a change of level, and Tom has no reason for one. Without it, nothing goes past one forty, the top of the Senior band.");
L('M2.TRADE.NOLEVEL', "The figure I can take up. Lead in the same letter is the hard part. Tom hasn't got a reason for the level yet.");
L('M2.TRADE.NOLEVEL.B', "The figure I can take up. Lead and September both hang on the level, and Tom hasn't got a reason for it yet.");
L('M2.CAVE.ALL', "Okay. Thank you. That makes it simple.");
L('M2.SPLIT.ALL', "The middle of what? Tom's number is a budget, not an opening bid. I can't split it.");
L('M2.DROPPED.ALL', "Okay. Base only, no title. That's simpler to take up. I can't promise it finds any more money.");
const pickLine = (s) => {
  if (capped(s)) return 'M2.CAPPED.ALL';
  if (!s.level) return 'M2.NOLEVEL.ALL';
  const sp = sponsor(s);
  if (sp >= 142 && s.variant === 'FAST' && s.profile === 'ANA') return 'M2.PICK.A.ANA';
  if (sp >= 138) return byp(s, { COL: giftOK(s) ? 'M2.PICK.B.COL' : 'M2.PICK.B.COL.SHUT', DEF: 'M2.PICK.B.DEF', ANA: 'M2.PICK.B.ANA', HARD: 'M2.PICK.HARD' });
  return s.mode === 'nooffer' ? 'M2.PICK.NOOFFER' : 'M2.PICK.WAIT';
};
// With an objection to raise she raises it now (T12). With none, the building starts at its second move (T13).
const toObj = (s) => { s.turn = objOpen(s) ? 'T12' : 'T13'; };
// T11.b: with a September step on the table the step is part of the price, and without one the level is.
const T11B = [
  "I can come to {F} now, if Lead starts now and {ST} from September is in the letter.",
  "I can come to {F} now, if Lead starts now too and both are in the same letter.",
];
// T11.a: the two packages, when the step on the table is one forty-five and when it is one forty-two.
const T11A = [
  "Lead now and one forty-five from September, either way. Until then: one forty-two, or one thirty-eight plus three thousand once?",
  "Lead now, either way. One forty-two flat, or one thirty-eight now, one forty-two from September and three thousand once?",
];
// The note for the two packages follows what she said back (pickLine).
const t11aPick = (s) => {
  // Why it is Best comes first: the choice is what shows you where she has room. What she did with it comes second.
  if (capped(s)) return "You came down only for Lead and the September rise, and gave her a choice. She took neither: Tuesday's figure stands in the way.";
  if (!s.level) return "You came down only for Lead and the September rise, and gave her a choice. She cannot choose yet: both need a reason for Lead.";
  if (sponsor(s) >= 138) return "You came down only for Lead and the September rise. Both packages are worth the same to you, so her pick shows her room.";
  return s.mode === 'nooffer'
    ? "You came down only for Lead and the September rise. She took neither package: with no outside offer, base stops at what Tom signs."
    : "You came down only for Lead and the September rise. She took neither yet, and comes back to them once her case is stronger.";
};
turn({
  id: 'T11', title: 'Coming down from your number', when: 'She asks what to take back. Her figure is a limit someone gave her, not a standard. The question is what a lower base today buys.',
  // No strip here: the sum behind the two packages is told with the coach note (the reveal of T11.a), so nothing on the
  // screen before the choice exists only to support one reply.
  intro: () => ['M2.GOBACK.ALL'],
  note: 'On the brief\'s own numbers the two packages in T11.a are worth the same, before super, in the first year and in year two. Opened at 148: 142 now and 145 from September is A$142,750, and 138 now, 145 from September and A$3,000 is A$142,750. Opened at 145: 142 flat is A$142,000, and 138 now, 142 from September and A$3,000 is A$142,000. The sum the player needs is small: four thousand less base for nine months is three thousand. The case leaves super on the one-off out: in a real case, check with payroll whether super is paid on a one-off before calling two packages equal.',
  opts: [
    { id: 'T11.a', approach: 'offer a choice of packages', verdict: 'strong', p: 'P13', show: (s) => s.wantstep,
      text: (s) => (s.stept === 145 ? T11A[0] : T11A[1]),
      pick: t11aPick,
      other: "Offers two packages worth the same, and lets her choose.",
      reveal: () => "Nine months at A$4,000 a year is A$3,000. So the two packages pay you the same until September.",
      eff: (s) => { s.shape = 'meso'; const r = pickLine(s); toObj(s); return [r]; },
      replies: [['ANA, FAST, case for 142 made', 'M2.PICK.A.ANA'], ['COL, case for 138 made', 'M2.PICK.B.COL'], ['COL, case for 138 made, her own money shut to you', 'M2.PICK.B.COL.SHUT'], ['DEF, case for 138 made', 'M2.PICK.B.DEF'], ['ANA otherwise, case for 138 made', 'M2.PICK.B.ANA'], ['HARD, case for 138 made', 'M2.PICK.HARD'], ['case not yet strong enough', 'M2.PICK.WAIT'], ['no-offer mode', 'M2.PICK.NOOFFER'], ['level case not made', 'M2.NOLEVEL.ALL'], ['you earlier named a figure that would do', 'M2.CAPPED.ALL']],
      model: 'Shown only if a September step was asked for (T10.a, then T10b). A conditional step down, offered as a choice of two packages you value equally. She says back the one that suits the money she has. If her case does not yet reach 138, she comes back to the choice once it does. If it never does, or her own pot is shut to you (trust below 2), you get her figure, Lead and the September step. In no-offer mode base now stays at what Tom can sign, and she says so.' },
    { id: 'T11.b', approach: 'move only for something', verdict: 'defensible', p: 'P11',
      text: (s) => (s.wantstep ? T11B[0] : T11B[1]),
      pick: {
        best: "{F} is her limit on base today. You met it only in exchange for the level, in the same letter.",
        fine: (s) => (s.mode === 'offer' && fig(s) < 138
          ? "You named what the move buys. But {F} is below your other offer, and a single package gives her nothing to choose between."
          : "A fair trade: the move down buys the level and the September rise. A choice of two would also show where she has room."),
      },
      other: { best: "Comes down only in return for the level, in writing.", fine: "A fair trade, but one package gives her nothing to choose between." },
      eff: (s) => { s.shape = 'single'; const r = capped(s) ? (s.level ? 'M2.CAPPED.TRADE' : 'M2.CAPPED.TRADE.NOLEVEL') + (s.wantstep ? '.B' : '') : s.level ? (s.wantstep ? 'M2.TRADE.ALL' : 'M2.TRADE.FLAT') : s.wantstep ? 'M2.TRADE.NOLEVEL.B' : 'M2.TRADE.NOLEVEL'; toObj(s); return [r]; },
      replies: [['you earlier named a figure that would do, level case made', 'M2.CAPPED.TRADE'], ['you earlier named a figure that would do, level case not made', 'M2.CAPPED.TRADE.NOLEVEL'], ['the same, level case made, and you asked about September', 'M2.CAPPED.TRADE.B'], ['the same, level case not made, and you asked about September', 'M2.CAPPED.TRADE.NOLEVEL.B'], ['level case made, step asked for', 'M2.TRADE.ALL'], ['level case made, no step', 'M2.TRADE.FLAT'], ['level case not made, no step', 'M2.TRADE.NOLEVEL'], ['level case not made, step asked for', 'M2.TRADE.NOLEVEL.B']],
      model: 'Her figure now and Lead. A written September step too, but only if you asked who could sign it at T10.a. Her own pot is separate: ask what is hers alone to give at T14. Defensible in both states. When the September step is on the table, T11.a is on screen. When it is not, the sound move was earlier (T10.a) and is gone, so this is the best line available and no option at T11 is strong.' },
    { id: 'T11.c', approach: 'give ground for nothing', verdict: 'mistake', p: 'P11',
      text: "Okay. If {F} is where Tom's landed, I'll take it. I don't want to make it harder for you.",
      pick: "You dropped to her figure and got nothing for the move. She had asked what to take back, which was an invitation to propose.",
      other: "Drops to her figure and asks nothing in return.",
      reveal: () => "That settles base at the figure on the table. Maya will take nothing higher to Tom, and no later rise goes with it.",
      eff: (s) => { s.cap = fig(s); s.reset = false; s.under = 0; s.shape = 'flat'; toObj(s); return ['M2.CAVE.ALL']; }, replies: [['all', 'M2.CAVE.ALL']],
      model: 'The run is capped at her figure, flat. No September step.' },
    { id: 'T11.d', approach: 'split the difference', verdict: 'mistake', p: 'P11',
      text: "Could we meet in the middle? Halfway between Tom's figure and mine seems fair, and it settles it today.",
      pick: "A midpoint feels fair, but nothing backs it. Her figure is a budget, so she cannot split it, and she stopped looking for more.",
      other: "Offers half the gap for nothing, as if fair.",
      eff: (s) => { s.pat -= 1; s.split = true; s.under += 1; s.shape = 'single'; toObj(s); return ['M2.SPLIT.ALL']; }, replies: [['all', 'M2.SPLIT.ALL']],
      model: 'Patience -1. Nothing is proposed, so what goes forward is whatever is already on the table. She now expects you to move for nothing: she takes up one rung less than the figure she named, answering her objections no longer wins a rung back, and her own recognition money stays shut.' },
    { id: 'T11.e', approach: 'bargain over one thing', verdict: 'mistake', p: 'P12', show: (s) => !s.wantstep,
      text: "Forget the title and the extras. Get the base up a bit more and I'll call it done.",
      pick: "You gave up the level to buy a little base, and named no figure. The level is what moves you to a higher band.",
      other: "Gives up the level, which moves you to a higher band.",
      eff: (s) => { s.nolead = true; s.shape = 'flat'; toObj(s); return ['M2.DROPPED.ALL']; }, replies: [['all', 'M2.DROPPED.ALL']],
      model: 'Shown only when no September step has been asked for (when one has, T11.a takes its place on screen). Lead is dropped for the rest of the run. Base is capped at 140 and no September step is possible. No more base is found.' },
  ],
});

// ---------- T12, T13, T14 Building the package: three moves ----------
L('M2.OBJ.COL.1', "One thing Dev in HR will ask. The review I can explain. But why a level change now, and not next August like everyone else's? Without an answer, it looks like a favour.", 'COL');
L('M2.OBJ.ANA.1', "Helen in Finance will ask what the figure's benchmarked on. What do I tell her?", 'ANA');
L('M2.OBJ.DEF.1', "Here's my problem. I've got people at your level on less than this. If I move you, I've got a problem with them.", 'DEF');
L('M2.OBJ.DEF.2', "I hear that. But Tom will still say it. He won't want everyone at your level asking the week after.", 'DEF');
L('M2.OBJ.HARD.1', "The money I can talk about. The title is the part Tom has to own, and he's not comfortable with it.", 'HARD');
L('M2.OBJ.HARD.2', "He'll say you've never led anyone. That a title's more than a roster.", 'HARD');
// After a plain yes to the figure, the objection is what Tom, Dev or Helen will still ask before signing even that.
L('M2.OBJ.COL.1.TAKEN', "One thing Dev in HR will still ask, even at that figure. Why a level change now, and not next August like everyone else's? Without an answer, it looks like a favour.", 'COL');
L('M2.OBJ.ANA.1.TAKEN', "Helen in Finance will still ask what the figure's benchmarked on. What do I tell her?", 'ANA');
L('M2.OBJ.DEF.1.TAKEN', "Simple on the money. Tom will still ask me one thing, though. I've got people at your level on less than this. What do I tell him?", 'DEF');
L('M2.OBJ.HARD.1.TAKEN', "The money's the easy part now. The title is still the part Tom has to own, and he's not comfortable with it.", 'HARD');
// Straight after she has said Tom has no reason for the level yet, she adds only what is new.
L('M2.OBJ.HARD.1.B', "And it's more than a missing reason. The title is the part Tom has to own, and he's not comfortable handing it out.", 'HARD');
L('M2.BUILD.ALL', "Okay. I can work with that. What else goes up with it?");
L('M2.BUILD2.ALL', "Okay. What else?");
L('M2.BUILD3.ALL', "So. What else can I take up to Tom?");
L('M2.STILL.ALL', "That doesn't answer what I asked, though.");
L('M2.GAPYES.ALL', "Fixes a gap, doesn't create one. I can use that with Dev.");
L('M2.WHYYES.COL', "It's the August review, done late. Yes. That's true, and Dev can't argue with it.", 'COL');
L('M2.LEVELYES.ALL', "A move into an open Lead position is something Dev can process. The Lead band starts at one thirty-five, so you'd come in near the bottom of it.");
L('M2.LEVELHALF.HARD', "The open position. Fine. That's one reason. Tom will want a second before he changes a title.", 'HARD');
L('M2.LEADYES.HARD', "Deciding what ships and who's on call. With the open position, that's two reasons. I can take two to Tom.", 'HARD');
L('M2.LEADHALF.HARD', "Deciding what ships. Okay. That's one reason. Tom will want a second before he changes a title.", 'HARD');
L('M2.MARKETYES.ALL', "That's cleaner. Two roles, same work, base for base. Helen can check those herself.");
L('M2.MARKETHAD.ALL', "I've got your two ads already. Helen will see them with the rest.");
L('M2.MARKETHAD.LEVEL', "I've got your two ads already. It's the level I'm stuck on.");
L('M2.NOTMINE.DEF', "It's my problem, though. And I'm the one carrying this upstairs for you.", 'DEF');
L('M2.COLLEAGUE.DEF', "I'm not going to talk about what Sam earns, and I'd ask you not to guess. Let's talk about your job.", 'DEF');
L('M2.BLAME.COL', "I know it's late. I've said so. That doesn't give me a sentence for Dev.", 'COL');
L('M2.ADS.ANA', "The one sixty role runs a team. If I put that in front of Helen, she'll throw out all three.", 'ANA');
L('M2.CHEAP.HARD', "It costs him plenty if the other Leads ask what you did to get it. Try again.", 'HARD');
L('M2.MOVEON.ALL', "We can move on when I've got something to say to Tom. I haven't yet.");
L('M2.GIFT.ALLOW', "There's an on-call allowance in the ops budget we've never switched on for platform. Two hundred a week on call. It'd be for the whole roster, not just you. I can ask.");
L('M2.GIFT.POT', "And I've got a bit of recognition money. Dev won't let me stack it on a big base move, so the higher the base goes, the less of it I can use.");
L('M2.GIFT.NOPOT', "Anything else that's mine to give, no.");
L('M2.INLIEU.YES', "A one-off for the three months. Tom could do that from his own budget. He knows the review was late. Dev trims any one-off as the base goes up, mind.");
L('M2.ELSE.ALL', "Right. Anything else before I write it up?");
L('M2.WRITEUP.ALL', "That's the list. I'll write it up for Tom exactly like that.");
L('M2.NIBBLE.ALL', "We were nearly there, and now there's another thing. Leave is company policy. I can't touch it.");
L('M2.LIST.ALL', "That's a wish list. If I take all of that to Tom, he'll say no to the lot. I'll take what we've agreed.");

// An objection is open until it is answered. ANA's is asked once: its only answer is on the screen where she asks it.
const objOpen = (s) => s.obj < objNeed(s) && !s.objShut;
// Which objection is live, by what she has just said.
const objKind = (s) => {
  if (!objOpen(s)) return '';
  if (s.profile === 'COL') return 'why';
  if (s.profile === 'ANA') return 'bench';
  if (s.profile === 'DEF') return 'rel';
  return s.obj === 0 ? 'title' : 'led';
};
const ANSWERS = { why: 'BW', bench: 'C', rel: 'AB', title: 'BL', led: 'L' };
const answers = (s, k) => (ANSWERS[objKind(s)] || '').includes(k);
// A reason for the level is missing. It still counts after you gave up the title: it is what lets the money go above the Senior band.
const missLevel = (s) => !s.level;
const missBench = (s) => !s.market && !s.uC;
// The benchmark is missing and still on a screen to come (ANA is given it only where she asks for it).
const benchLeft = (s) => missBench(s) && !(s.profile === 'ANA' && !s.wall);
// With no objection open, the one thing worth most is Best: a missing reason for the level, then a missing benchmark, then the extras.
const supplies = (s, k) => ((k === 'B' || k === 'L') ? missLevel(s) && (k === 'B' ? !s.rChris : !s.rBand) : k === 'C' ? benchLeft(s) && !missLevel(s) : false);
// strong: it answers the objection she has just raised, or (with no objection open) it supplies what is worth most of what is still missing
const buildVerdict = (k) => (s) => {
  if (objOpen(s)) return answers(s, k) ? 'strong' : 'defensible';
  return supplies(s, k) ? 'strong' : 'defensible';
};
// Each building screen has its own options, and none of them comes back on a later screen (the extras are the one exception: see T14.x).
// T12 is her objection. T13 is its second round, or what else goes up. T14 is the last move.
function nextObj(s) {
  s.rnd += 1;
  if (s.turn === 'T12') { if (s.profile === 'ANA' && s.obj < objNeed(s)) s.objShut = true; s.turn = 'T13'; return; }
  s.turn = 'T14';
}
const chrisLine = (s, kind) => {
  if (s.profile !== 'HARD') return 'M2.LEVELYES.ALL';
  return s.level ? 'M2.LEVELYES.ALL' : 'M2.LEVELHALF.HARD';
};
const leadLine = (s) => (s.level ? 'M2.LEADYES.HARD' : 'M2.LEADHALF.HARD');
const buildEff = (k, line) => (s) => {
  const kind = objKind(s), open = !!kind, ans = answers(s, k), hadBench = !missBench(s);
  s['u' + k] = true;
  if (k === 'B') { s.kChris = true; addReason(s, 'chris'); }
  if (k === 'L') addReason(s, 'band');
  if (k === 'C') s.market = true;
  const r = [typeof line === 'function' ? line(s, kind, hadBench) : line];
  if (open && ans) { s.obj += 1; if (s.under > 0 && !s.split && !(s.profile === 'HARD' && s.moves >= 2)) { s.under -= 1; s.moves += 1; } }
  else if (open) { r.push('M2.STILL.ALL'); s.pat -= 1; }
  nextObj(s);
  return r;
};
const at12 = (s) => s.turn === 'T12';
// The level reason that is on the second screen: the open position, or with HARD (who heard that one first) the work you now do.
const leadShow = (s) => !at12(s) && s.profile === 'HARD';
// ANA is given the benchmark on the screen where she asks for it. If she never asked (her wall was answered on Tuesday), it is on the second screen.
const benchShow = (s) => (at12(s) ? objKind(s) === 'bench' : !(s.profile === 'ANA' && !s.wall));
// No objection is open and nothing on screen is strong: the useful moves were made earlier (RUBRIC.md, the strong verdict).
const noneStrong = (s) => !objOpen(s) && !options(s).some((o) => verdictOf(o, s) === 'strong');

// What the screen has to say before these three moves are graded (CONTENT-STANDARD section 4): with no objection open, a move is
// Best when it supplies something Maya still lacks, so setup says what she has and what she lacks.
const levelFact = (s, last) => {
  if (s.nolead) return s.level ? 'You gave up the Lead title. Maya has her reason for the level.' : 'You gave up the Lead title. Maya still has no reason for the level.';
  if (s.level) return 'Maya has her reason for the Lead level.';
  if (s.profile !== 'HARD') return 'Maya has no reason yet for the Lead level.';
  if (s.rChris) return 'Maya has one reason for the Lead level, the open position, and Tom wants two.';
  if (s.rBand) return 'Maya has one reason for the Lead level, the job you now do, and Tom wants two.';
  return last ? 'Maya has no reason yet for the Lead level, and Tom wants two.' : 'Maya has no reason yet for the Lead level.';
};
const benchFact = (s) => (!missBench(s) ? 'She already has your two job ads.' : s.profile === 'ANA' ? 'She trusts only a figure she can check, and has no job ads from you yet.' : 'She has no job ads from you yet.');
// Her objection, said again when it is still open and she has not just repeated it herself.
const STANDS = {
  why: 'Her question still stands: why change your level now, and not next August?',
  bench: 'Her question still stands: what is your figure benchmarked on?',
  rel: 'Her worry still stands: others at your level are paid less than this.',
  title: 'Her point still stands: Tom is not comfortable with the title.',
  led: 'Her point still stands: Tom will say you have never led anyone.',
};
const ADS_FACT = 'Of your three job ads, the one that reaches A$160,000 is for a manager of four staff.';

// The notes of the building moves. Best: it answered her objection (ans), or with none open it supplied something missing (sup).
// Where no objection is open and nothing on screen is strong, every Fine option is Best, and the note says nothing useful was left (none).
// Each option says what it did in that case: it cost nothing, and what it kept in front of her.
const say = (x, s) => (typeof x === 'function' ? x(s) : x);
const bestNote = (ans, sup, none) => (s) => say(objOpen(s) ? ans : noneStrong(s) ? none : sup, s);
// Fine: it did not answer the objection she had just raised (asked), or with none open it supplied nothing new (had).
const fineNote = (asked, had) => (s) => (objOpen(s) ? say(asked, s) : typeof had === 'function' ? had(s) : had);
// What she had asked, when a true line did not answer it.
const ASKED_PICK = { why: 'she had asked why now and not next August', rel: 'her worry was the others at your level', title: "Tom's doubt is about the title", led: "Tom's doubt is about the title", bench: 'she had asked what the figure rests on' };
const ASKED_OTHER = { why: 'she asked why now', rel: 'her worry was the others', title: "Tom's doubt is the title", led: "Tom's doubt is the title", bench: 'she asked what the figure rests on' };

const oGap = { id: 'O.gap', approach: 'help them make the case', p: 'P22',
  text: "I'm not asking for a rise on the same job. The job changed in March. This fixes a gap.",
  verdict: buildVerdict('A'), vdoc: "strong when it answers the objection she has just raised (DEF 'people at your level on less'). defensible when she asked why now (COL), for the benchmark (ANA), or about the title (HARD): it is true and does not answer her.", show: at12,
  pick: {
    best: "She gave you the objection she expects upstairs. You gave her the sentence that answers it: a changed job is not a favour.",
    fine: (s) => (objKind(s) === 'why' ? "True, and she can use it. But she asked why now and not next August, and it does not say."
      : objKind(s) === 'title' ? "True, and she can use it. But Tom's doubt is the title, and this gives him no reason for it."
        : "True, and she can use it. But she asked what the figure is measured against, and that went unanswered."),
  },
  other: {
    best: "Gives her a sentence for her worry about the others.",
    fine: (s) => 'True, but ' + ASKED_OTHER[objKind(s)] + '.',
  },
  eff: buildEff('A', 'M2.GAPYES.ALL'), replies: [['all', 'M2.GAPYES.ALL'], ['if her objection is still unanswered', 'M2.STILL.ALL']],
  model: 'Shown on the screen where she raises her objection, and nowhere else. Answers the relativities objection (DEF). It does not answer why now, the benchmark or the title. An answered objection moves her figure up one rung if she was holding back. If it does not answer what she asked: patience -1.' };
const oChris = { id: 'O.chris', approach: 'argue the job, not the raise', p: 'P6',
  text: "Chris's position was never filled, and I've done it since March. Could I move into it?",
  verdict: buildVerdict('B'), vdoc: "strong when it answers the objection she has just raised (COL, DEF, and HARD's 'not comfortable with the title' or 'why it can't wait'), or when no objection is open and this reason for the level is still missing. defensible when this reason is already made. Shown once: with HARD on the screen where she raises the title, with the others on the second screen.", show: (s) => (at12(s) ? objKind(s) === 'title' : s.profile !== 'HARD'),
  pick: {
    best: bestNote((s) => (objKind(s) === 'title' ? "Tom needed a reason for the title. An open Lead position that you already fill is one."
        : objKind(s) === 'why' ? "She asked why now. An open Lead position you already fill is a reason that does not wait for August."
          : "You gave the same money a different label. A move into an open Lead position sets no precedent for others at your level."),
      (s) => (s.nolead ? "You had given up the title, but the reason still counts: it tells Tom the job is bigger than the Senior band."
        : "You gave her a reason she was missing: a move into an open Lead position is something Tom can sign."),
      "She already had her reason for the level. This kept the open position in front of Tom, which is where the money sits."),
    fine: fineNote((s) => 'A sound reason for the level, but ' + ASKED_PICK[objKind(s)] + ', and you gave her nothing for that.',
      (s) => (s.rChris ? "You had already given her this reason, so saying it again added nothing."
          : benchLeft(s) ? "She already had her reason for the level. What she lacked was a figure she can check."
            : "She already had her reason for the level, and the extras were still unasked.")),
  },
  other: {
    best: bestNote("Turns a pay rise into a move to an open position.", "Points to a Lead position already funded: her missing reason.", "Keeps the funded position in front of Tom."),
    fine: fineNote((s) => 'A sound reason, but ' + ASKED_OTHER[objKind(s)] + '.',
      (s) => (s.rChris ? "Repeats a reason she already has." : "Adds little: she has her reason for the level.")),
  },
  eff: buildEff('B', chrisLine), replies: [['COL, DEF, ANA, and HARD once she has both reasons', 'M2.LEVELYES.ALL'], ['HARD, one reason so far', 'M2.LEVELHALF.HARD'], ['if her objection is still unanswered', 'M2.STILL.ALL']],
  model: "Level point: the open position. COL, DEF and ANA need one reason for the level. HARD needs two different ones, says so, and this one said twice still counts once. Answers the why-now, relativities and title objections. It is not an answer to 'you've never led anyone': that needs O.lead. If it does not answer what she asked: patience -1." };
const leadText = "I'm not asking for a team. Since March I've decided what ships and who's on call. That's Lead work.";
const oLead = { id: 'O.lead', approach: 'state the shared problem', p: 'P6',
  text: leadText,
  verdict: buildVerdict('L'), vdoc: "strong when it answers the objection she has just raised ('Tom's not comfortable with the title', 'you've never led anyone'), or when no objection is open and this reason for the level is still missing. defensible when she already has it. Shown with HARD, on the second screen.", show: (s) => leadShow(s),
  pick: {
    best: bestNote("You did not claim a team you do not have. You said what the level is for, and that you already do it.",
      "You gave her a reason for the level she did not have: you already decide what ships and who is on call.",
      "She already had this reason, so it cost nothing and changed nothing. Nothing left to ask could add more."),
    fine: "She already had this reason from you, so it added nothing new.",
  },
  other: {
    best: bestNote("Says what the level is for, and that you do it.", "Supplies a reason for the level she was missing.", "Repeats a reason she has, at no cost."),
    fine: "Repeats a reason she already has.",
  },
  eff: buildEff('L', leadLine), replies: [['the open-position reason already made', 'M2.LEADYES.HARD'], ['otherwise', 'M2.LEADHALF.HARD'], ['if her objection is still unanswered', 'M2.STILL.ALL']],
  model: "Shown with HARD, whose objection is the title. Level point: the band argument, in the form that meets 'you've never led anyone'. With the open position it makes the two reasons she needs." };
const oWhy = { id: 'O.why', approach: 'state the shared problem', verdict: 'strong', p: 'P1', show: (s) => at12(s) && objKind(s) === 'why',
  text: "Because August is when my level was due a look, and August didn't happen. This is that review, late.",
  pick: "She asked why now. The true answer was the simplest: the review never happened. You said it with no blame in it.",
  other: "Answers why now with a plain fact and no blame.",
  eff: buildEff('W', 'M2.WHYYES.COL'), replies: [['COL', 'M2.WHYYES.COL']],
  model: "Shown when her objection is 'why a level change off-cycle, and not next August?'. It answers it: her figure moves up one rung if she was holding back." };
const benchSupplied = "You gave her the benchmark before anyone upstairs asked for it: two roles, like for like, base for base.";
const oBench = { id: 'O.bench', approach: 'point to a standard', p: 'P1',
  text: "Two roles match, base for base. One forty-five is inside both. Would Helen use that?",
  verdict: buildVerdict('C'), vdoc: "strong with ANA, whose objection is the benchmark, or when no objection is open and the benchmark is still missing. defensible when it does not answer what she has just asked, when a reason for the level is still missing (that is worth more), or when the benchmark is already on your page.", show: benchShow,
  pick: {
    best: bestNote("She asked what the figure rests on. You gave her two roles, like for like, and asked if Helen would use them.", benchSupplied,
      "She already had your two matching roles. Saying them again fixed which two Finance will check."),
    fine: fineNote((s) => 'Useful to Finance, but ' + ASKED_PICK[objKind(s)] + ', and this is about the figure.',
      (s) => (missBench(s) ? "Useful to Finance, but she still had no reason for the Lead level, and that is worth more than the benchmark."
        : "She already had your benchmark, so this added little.")),
  },
  other: {
    best: bestNote("Answers her question with two roles she can check.", "Supplies the benchmark before Finance asks for it.", "Fixes which two roles Finance will check."),
    fine: fineNote((s) => 'Useful, but ' + ASKED_OTHER[objKind(s)] + '.', (s) => (missBench(s) ? "Useful, but the level reason is worth more." : "Repeats a benchmark she already has.")),
  },
  eff: buildEff('C', (s, kind, had) => (!had ? 'M2.MARKETYES.ALL' : s.level ? 'M2.MARKETHAD.ALL' : 'M2.MARKETHAD.LEVEL')),
  replies: [['the two roles are new to her', 'M2.MARKETYES.ALL'], ['she already had them, and has her reason for the level', 'M2.MARKETHAD.ALL'], ['she already had them, and still lacks a reason for the level', 'M2.MARKETHAD.LEVEL'], ['if her objection is still unanswered', 'M2.STILL.ALL']],
  model: 'Market point. Without it, Finance trims any base above 135 by one rung. If it does not answer what she asked: patience -1.' };
const oNotMine = { id: 'O.notmine', approach: 'dismiss their problem', verdict: 'mistake', p: 'P22', show: (s) => at12(s) && objKind(s) === 'rel',
  text: "With respect, I can only talk about my job. Isn't what others are paid Corrimal's problem, not mine?",
  pick: "True, and no use to her. She told you what she will be asked upstairs, and you handed the problem back.",
  other: "True, but hands her problem straight back to her.",
  eff: (s) => { tr(s, -1); nextObj(s); return ['M2.NOTMINE.DEF']; }, replies: [['DEF', 'M2.NOTMINE.DEF']],
  model: 'Trust -1. Nothing is added, and the objection stands.' };
const oSam = { id: 'O.sam', approach: 'compare with a colleague', verdict: 'mistake', p: 'P19', show: (s) => at12(s) && objKind(s) === 'rel',
  text: "Sam on my team must be on about one forty, and I carry far more. How does that upset anyone?",
  pick: "You made your pay an argument about Sam, on a guess. She cannot discuss Sam's pay, so the conversation stopped there.",
  other: "Argues from a guess about a workmate's pay.",
  eff: (s) => { s.pat -= 1; nextObj(s); return ['M2.COLLEAGUE.DEF']; }, replies: [['DEF', 'M2.COLLEAGUE.DEF']],
  model: 'Patience -1. Nothing is added, and the objection stands.' };
const oBlame = { id: 'O.blame', approach: 'vent', verdict: 'mistake', p: 'P17', show: (s) => at12(s) && objKind(s) === 'why',
  text: "Because nobody ran my review in August, when it was due. Why am I the one explaining that to Dev?",
  pick: "Right fact, wrong aim. She asked for a sentence she can say upstairs, and you gave her one about whose fault it is.",
  other: "The right fact, said as blame.",
  eff: (s) => { tr(s, -1); nextObj(s); return ['M2.BLAME.COL']; }, replies: [['COL', 'M2.BLAME.COL']],
  model: 'Trust -1. The objection stands.' };
const oAds = { id: 'O.ads', approach: 'pile on reasons', verdict: 'mistake', p: 'P1', show: (s) => at12(s) && objKind(s) === 'bench',
  text: "All three ads. They run from one forty to one sixty, so I'm asking low. Shall I send them?",
  pick: "You gave her the pile, weak ad included. The one sixty role manages four people, and it gives Helen a reason to drop all three.",
  other: "Adds the ad that does not match to the two that do.",
  eff: (s) => { s.pat -= 1; nextObj(s); return ['M2.ADS.ANA']; }, replies: [['ANA', 'M2.ADS.ANA']],
  model: 'Patience -1. The objection stands, and no Market point.' };
const oCheap = { id: 'O.cheap', approach: 'argue fairness with no standard', verdict: 'mistake', p: 'P22', show: (s) => at12(s) && objKind(s) === 'title',
  text: "A title costs him nothing. If Tom can't do that much after all this, what am I to think?",
  pick: "You called the title free and made it about how you are valued. To Tom it sits beside the Leads he already has.",
  other: "Calls the title free, and gives Tom no reason.",
  eff: (s) => { tr(s, -1); nextObj(s); return ['M2.CHEAP.HARD']; }, replies: [['HARD', 'M2.CHEAP.HARD']],
  model: 'Trust -1. The objection stands.' };
const oMoveOn = { id: 'O.moveon', approach: 'dismiss their problem', verdict: 'mistake', p: 'P22', show: objOpen,
  text: "I think I've answered that. Could we move on to the rest, and come back if Tom raises it?",
  pick: "She raised it because Tom will, and she has to answer him. Moving on leaves her with nothing to say upstairs.",
  other: "Skips the question she has to answer upstairs.",
  eff: (s) => { s.pat -= 1; nextObj(s); return ['M2.MOVEON.ALL']; }, replies: [['all', 'M2.MOVEON.ALL']],
  model: 'Patience -1. The objection stands.' };
const oWish = { id: 'O.wish', approach: 'hand over a wish list', verdict: 'mistake', p: 'P12', show: (s) => !objOpen(s),
  text: "While you're asking: one forty-five now, backdated to September, the on-call allowance, and a one-off. Can you take all that?",
  pick: "You asked for the top of everything, with no order and nothing offered back. It gave her nothing to trade.",
  other: "Lists every want at once, with nothing offered back.",
  eff: (s) => { s.pat -= 1; nextObj(s); return ['M2.LIST.ALL']; }, replies: [['all', 'M2.LIST.ALL']],
  model: 'Patience -1. Nothing is added.' };
// Two more things people try while the package is being built. With these the second building screen has more options than it shows.
const oVendor = { id: 'O.vendor', approach: 'offer more work', verdict: 'mistake', p: 'P19', show: (s) => !at12(s),
  text: "What if I took on the vendor contracts as well? Would that help Tom say yes?",
  pick: "The case is the job you already do. Offering more work says that job has not earned the rise yet.",
  other: "Offers extra work to earn pay already earned.",
  eff: (s) => { s.vendor = true; s.pat -= 1; nextObj(s); return ['M2.VENDOR.ALL']; }, replies: [['all', 'M2.VENDOR.ALL']],
  model: 'Patience -1. Nothing is added, and an open objection stands. The vendor contracts are added to your objectives in January, whatever the pay result.' };
const oCeiling = { id: 'O.ceiling', approach: 'ask for their ceiling', verdict: 'mistake', p: 'P21', show: (s) => !at12(s),
  text: "Can we skip ahead? Tell me the most Tom will sign, and I'll say yes or no.",
  pick: "She does not know Tom's limit, and would not say it if she did. You asked for a ceiling and gave nothing to raise it.",
  other: "Asks for a ceiling she does not know.",
  eff: (s) => { s.pat -= 1; nextObj(s); return ['M2.NOCEIL.ALL']; }, replies: [['all', 'M2.NOCEIL.ALL']],
  model: 'Patience -1. Nothing is added, and an open objection stands.' };
const EXTRAS = ["Two things outside the base. I'm on call one week in four, unpaid. And could you add anything yourself?", "One thing outside base. I'm on call one week in four, unpaid. Could that come from another budget?"];
// The same ask on the last screen, in other words: it is only there if it was not Best when you first saw it.
const EXTRAS_LAST = ["One last thing: on-call is one week in four, unpaid. Is there anything of your own to add?", "One last thing: on-call is one week in four, unpaid. Could another budget cover it?"];
// Her recognition money is already counted in the second package of T11.a: asking what is hers alone to give would make her announce the same three thousand twice.
const sameMoney = (s) => s.shape === 'meso' && s.wantstep && s.level && !s.nolead && !capped(s) && giftOK(s) && sponsor(s) >= 138 && !(sponsor(s) >= 142 && s.variant === 'FAST' && s.profile === 'ANA');
const extrasText = (s) => (sameMoney(s) ? EXTRAS[1] : EXTRAS[0]);
const extrasModel = "The on-call allowance is added (A$200 for each on-call week, A$2,600 a year, from the operations budget, switched on for the whole platform roster: nobody on it is paid one today). Her recognition money is offered if trust is 2 or more: A$3,000 if base ends at 138 or less, A$1,500 at 140, nothing above. She does not say how big the pot is. HARD keeps it shut if you told her base matters most. If the one-off is already in the package from T11.a, you ask about the allowance only and she does not announce the same money again.";
const extrasReplies = [['all', 'M2.GIFT.ALLOW'], ['trust 2 or more, HARD was not told base matters most, and the one-off is not already in the package', 'M2.GIFT.POT'], ['her own money is shut to you', 'M2.GIFT.NOPOT']];
const extrasEff = (s) => { const same = sameMoney(s); s.allow = true; s.gift = true; return same ? ['M2.GIFT.ALLOW'] : ['M2.GIFT.ALLOW', giftOK(s) ? 'M2.GIFT.POT' : 'M2.GIFT.NOPOT']; };
// The extras notes are shared by O.extras and T14.x. levelFirst says whether a reason for the level was the better move on that screen.
const extrasBest = (s) => (sameMoney(s) || !giftOK(s)
  ? "You went looking in another budget. An allowance for the whole roster costs her base budget nothing and is easy to defend."
  : "You went looking in other budgets. An allowance for the whole roster is easy to defend, and her own money needs nobody above her.");
const BENCH_FIRST = "Worth asking, but she still had nothing to check your figure against, and that is worth more than the extras.";
const oExtras = { id: 'O.extras', approach: 'trade across issues', p: 'P12',
  text: extrasText,
  verdict: (s) => (missLevel(s) || benchLeft(s) ? 'defensible' : 'strong'), vdoc: 'strong, unless a reason for the level or the benchmark is still missing: those are worth more than the extras, and the extras can still be asked on the last move. Shown on the second screen when no objection is open.', show: (s) => !at12(s) && !objOpen(s) && !s.allow,
  pick: { best: extrasBest, fine: (s) => (missLevel(s) ? "Worth asking, but she still lacked what she needs for the Lead level, and that is worth more than the extras." : BENCH_FIRST) },
  other: { best: "Looks for money outside the base budget.", fine: (s) => (missLevel(s) ? "Worth asking, but the level reason is worth more." : "Worth asking, but the benchmark is worth more here.") },
  eff: (s) => { const r = extrasEff(s); nextObj(s); return r; },
  replies: extrasReplies,
  model: extrasModel };
// When the second screen had no objection on it, the extras were graded there. Best and passed over, they do not come back.
const leave13 = (s) => { if (s.turn === 'T13' && !objOpen(s) && !s.allow && !missLevel(s) && !benchLeft(s)) s.xBest = true; };
const declined = (s) => capped(s) || s.split || (!s.level && !s.nolead) || (s.shape === 'meso' && sponsor(s) < 138);
const buildIntro = (s) => {
  const kind = objKind(s);
  if (s.turn === 'T12') {
    if (s.shape === 'flat' && capped(s) && !s.nolead) return ['M2.OBJ.' + s.profile + '.1.TAKEN'];
    if (s.profile === 'HARD' && !s.level && !s.split && (s.shape === 'single' || (s.shape === 'meso' && !capped(s)))) return ['M2.OBJ.HARD.1.B'];
    return ['M2.OBJ.' + s.profile + '.1'];
  }
  // After a proposal she could not take up (no reason for the level yet, a capped run, a split, or a case that does not reach the packages), she does not say she can work with it.
  if (!kind) { if (s.rnd === 0) return [declined(s) ? 'M2.BUILD3.ALL' : 'M2.BUILD.ALL']; return s.obj >= 1 ? ['M2.BUILD.ALL'] : ['M2.BUILD2.ALL']; }
  if (s.obj >= 1 && s.profile === 'DEF') return ['M2.OBJ.DEF.2'];
  if (s.obj >= 1 && s.profile === 'HARD') return ['M2.OBJ.HARD.2'];
  return [];
};
// With an objection open, her own line is the fact the grades rest on (said again when she does not repeat it).
// With none open, the grades rest on what she still lacks.
const buildSetup = (s) => {
  const kind = objKind(s);
  if (!kind) return levelFact(s, false) + ' ' + benchFact(s);
  if (s.turn === 'T12') return kind === 'bench' ? ADS_FACT : null;
  return buildIntro(s).length ? null : STANDS[kind];
};
// Leaving the second screen records whether the extras were Best there (see leave13).
for (const o of [oChris, oBench, oLead, oMoveOn, oWish, oVendor, oCeiling]) { const eff = o.eff; o.eff = (s) => { leave13(s); return eff(s); }; }
turn({ id: 'T12', title: 'Building the package: her objection', when: 'After your proposal, if she has an objection she expects to hear from the people above her. If you answered her wall on Tuesday she has one fewer, and COL and ANA then have none: the building starts at T13.',
  setup: buildSetup,
  intro: buildIntro, note: "COL asks why a level change cannot wait for next August. ANA asks for the benchmark. DEF raises people at your level on less. HARD says Tom is not comfortable with the title. Nobody names a colleague's pay. Three options: the direct answer, a true sentence that does not answer her (with DEF that sentence is the answer, and there are two wrong ones), and the tempting wrong one. None of them is shown again on a later screen. An objection still unanswered when she writes it up costs one rung, and with HARD the Lead level as well.",
  opts: [oGap, oChris, oBench, oWhy, oNotMine, oSam, oBlame, oAds, oCheap] });
turn({ id: 'T13', title: 'Building the package: what else goes up', when: 'Her objection again if it is still open, or its second round with DEF and HARD. Otherwise she asks what else goes up.',
  setup: buildSetup,
  intro: buildIntro, note: 'Shown: the open position (with HARD, the work you now do), the benchmark unless ANA was given it at T12, and then O.moveon while an objection is open, or O.extras and O.wish when none is. None of these was on the screen before. With no objection open, one thing is Best: a missing reason for the level, then a missing benchmark, then the extras.',
  opts: [oChris, oLead, oBench, oExtras, oMoveOn, oWish, oVendor, oCeiling] });

// ---------- T14 Anything else ----------
const end14 = (s) => { settle(s); s.turn = 'T15'; };
// A dollar figure as the screen prints it.
const aud = (n) => 'A$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const lieuShow = (s) => s.bd && s.kCut && !s.inlieu;
// The extras are on the last screen if they were never asked and were not Best when you first saw them.
const xShow = (s) => !s.allow && !s.xBest;
// The list as Maya is about to write it up, said back in a few words (the model settles the package on a copy of the state).
const sayBack = (s) => {
  const c = clone(s); settle(c); const p = c.pkg;
  const parts = [WORDS[p.now] + ' now'];
  if (p.lead) parts.push('Lead');
  if (p.step === 'firm' && p.stept > p.now) parts.push(WORDS[p.stept] + ' from September'); else if (p.step === 'cond') parts.push('a review next August');
  if (p.allow) parts.push('on-call');
  if (p.oneoff || p.inlieu) parts.push('a one-off');
  if (p.bd) parts.push('back-pay');
  return 'So: ' + parts.join(', ') + '. Is that the list?';
};
// The base she is about to write up, said aloud with its reason: against Tom's first figure, or as the package you offered.
for (const n of [130, 135, 138, 140, 142]) {
  L('M2.WRITE.SAME.' + n, "On base I'll write up Tom's " + WORDS[n] + '.');
  if (n > 130) L('M2.WRITE.UP.' + n, 'On base I can write up ' + WORDS[n] + " now. That's more than Tom's first figure, on what you've given me today.");
  if (n < 142) L('M2.WRITE.DOWN.' + n, "On base I'll write up " + WORDS[n] + ". That's under Tom's first figure. I can't carry more than that on what I've got.");
}
L('M2.WRITE.A', "I'll write up your first package: one forty-two now.");
L('M2.WRITE.B', "I'll write up your second package: one thirty-eight now, and the three thousand once.");
L('M2.WRITE.B.UNDER', "I'll write up your second package: one thirty-eight now, and the three thousand once. That's under Tom's figure on base, and the one-off makes up the difference until September.");
const writeLine = (s) => {
  const c = clone(s); settle(c); const p = c.pkg, f9 = s.f9 || p.now;
  if (s.shape === 'meso' && p.lead && s.wantstep && !capped(s)) {
    const sp = sponsor(c), first = sp >= 142 && s.variant === 'FAST' && s.profile === 'ANA';
    if (first && p.now === 142) return 'M2.WRITE.A';
    if (!first && sp >= 138 && giftOK(c) && p.now === 138 && p.oneoff) return f9 > 138 ? 'M2.WRITE.B.UNDER' : 'M2.WRITE.B';
  }
  return 'M2.WRITE.' + (p.now === f9 ? 'SAME' : p.now > f9 ? 'UP' : 'DOWN') + '.' + p.now;
};
turn({
  id: 'T14', title: 'Building the package, last move', when: 'One last move before she writes it up.',
  // The grades here rest on this being the last move, and on whether the extras are still there to ask (the screen shows it).
  // The base figure is not in the strip: Maya says it herself, in her first line.
  setup: (s) => 'This is your last chance to add to the list.' + (xShow(s) ? ' On-call is still unasked.' : '') + ' Leave is set by company policy.',
  intro: (s) => [writeLine(s), 'M2.ELSE.ALL'],
  note: 'Whatever your last move, the screen then shows the list Maya writes up. That list is your note: it is what the letter is checked against at T22. The reasons for the level and the benchmark belong to the screens before this one and are not offered again.',
  opts: [
    { id: 'T14.x', approach: (s) => (lieuShow(s) ? 'trade across issues' : 'find other money'), verdict: 'strong', p: 'P12', show: xShow,
      text: (s) => (sameMoney(s) ? EXTRAS_LAST[1] : EXTRAS_LAST[0]),
      pick: extrasBest,
      other: "Looks for money outside the base budget.",
      eff: (s) => { const r = extrasEff(s); end14(s); return r; }, replies: extrasReplies,
      model: extrasModel + ' On the last screen it is shown when the extras are unasked and were not Best on the screen before (there they are Fine while a reason for the level or the benchmark is missing).' },
    { id: 'T14.a', approach: 'say the deal back', p: 'P14',
      text: (s) => sayBack(s),
      verdict: (s) => (xShow(s) ? 'defensible' : 'strong'), vdoc: 'strong once nothing useful is left to ask. defensible if you close with the extras still on the screen.',
      pick: {
        best: "Nothing useful was left to ask, so you checked you had both heard the same thing. Two people often leave with different lists.",
        fine: "Saying the list back is right. But the extras were still unasked, and the list closes here.",
      },
      other: { best: "Checks you both hold the same list before it goes up.", fine: "Right to do, but the extras were still unasked." },
      eff: (s) => { end14(s); return ['M2.WRITEUP.ALL']; }, replies: [['all', 'M2.WRITEUP.ALL']],
      model: 'The package is fixed and read back.' },
    { id: 'T14.t', approach: 'leave it in their hands', verdict: 'defensible', p: 'P14', show: (s) => !(xShow(s) && lieuShow(s)),
      text: "That all sounds right to me. Thanks, Maya, really. I'll leave it with you and Tom to write up.",
      pick: "Friendly, and it closed the list unchecked. She writes up what she heard, and you find out in the letter if it matches.",
      other: "Closes the list without checking it.",
      eff: (s) => { end14(s); return ['M2.WRITEUP.ALL']; }, replies: [['all', 'M2.WRITEUP.ALL']],
      model: 'Shown unless four other options are on screen. The package is fixed as it stands. Nothing is read back.' },
    { id: 'T14.d', approach: (s) => (xShow(s) ? 'ask for the small thing' : 'find other money'), p: 'P12',
      text: "You said Helen won't approve back-pay. Could the three months be a one-off, from a budget that isn't hers?",
      verdict: (s) => (xShow(s) ? 'defensible' : 'strong'), vdoc: 'strong once the extras are asked or gone. defensible while they are on the screen: the extras question covers more ground.', show: lieuShow,
      pick: {
        best: "You took a refusal and asked for the same value in a form the refuser does not control. A one-off needs a different signature.",
        fine: "A fair ask, but the wider question about extras was still unasked, and it covers more ground.",
      },
      other: { best: "Asks for the refused back-pay in a form Tom can sign.", fine: "A fair ask, but the extras question covers more." },
      eff: (s) => { s.inlieu = true; end14(s); return ['M2.INLIEU.YES']; }, replies: [['all', 'M2.INLIEU.YES']],
      model: "Shown only if you asked for backdating (T9.e) and heard that Finance will not backdate. Tom pays the three months as a one-off from his own budget: A$2,500, under the same cap as any one-off (the table in CASE.md 2.1), so it adds nothing on top of a full payment from Maya's recognition money. It matters when her own pot is shut to you. In a package Tom signs alone the backdating itself is paid, and this adds nothing." },
    { id: 'T14.n', approach: 'add a late ask', verdict: 'mistake', p: 'P23',
      text: "Before you write it up: other companies give an extra week of leave now. Could we add that as well?",
      pick: "Leave is company policy, so it is not hers to give. A new want this late makes her wonder what comes next.",
      other: "New, and not hers to give.",
      eff: (s) => { s.pat -= 1; end14(s); return ['M2.NIBBLE.ALL']; }, replies: [['all', 'M2.NIBBLE.ALL']],
      model: 'Patience -1. Nothing is added.' },
  ],
});

// ---------- T15 Are you staying? ----------
L('M2.STAY.COL', "One thing before I go up there. If I get you this, are you staying? I'm not burning a favour with Tom to have you resign in March.", 'COL');
L('M2.STAY.HARD', "Before I spend any more time on this. If Tom signs it, are you staying, yes or no?", 'HARD');
L('M2.STAY.DEF', "I need to know something. If I put my name to this and you leave anyway, that lands on me. Are you staying?", 'DEF');
L('M2.STAY.ANA', "A direct question. If this package is approved as written, do you stay?", 'ANA');
L('M2.STAYOK.ALL', "Good. That's all I needed.");
L('M2.STAYGOOD.ALL', "Good. That makes this a lot easier to take to Tom.");
L('M2.STAYDODGE.ALL', "That's not really an answer. I'll take it up. Don't expect me to push the same way.");
turn({
  id: 'T15', title: 'Are you staying?', when: 'Before she spends a favour with her director, she asks a question many managers ask.',
  // A conditional yes is Costly when the package is worth clearly less than the other offer, and one option claims the offer is gone: setup states both facts.
  // The two figures are on the screen, in the same words the grade uses: clearly less, about the same, or more.
  setup: (s) => [
    s.mode === 'offer' && s.halive && s.pkg ? 'Your note has the sum: as listed, the package is worth about ' + aud(Math.round(listedV(s) / 1000) * 500) + ' a year, '
      + (belowAlt(s) ? 'clearly less than' : listedV(s) < walkaway2(s) + TOL ? 'about the same as' : 'more than') + " your other offer's " + aud(walkaway2(s) / 2) + '.' : '',
    s.mode === 'offer' && s.halive && told(s) ? 'You have not turned that offer down.' : '',
  ].filter(Boolean).join(' ') || null,
  intro: (s) => ['M2.STAY.' + s.profile],
  opts: [
    { id: 'T15.a', approach: (s) => (belowAlt(s) ? 'promise before you count' : 'commit with a condition'), p: 'P10',
      text: "Yes, if the letter matches our list. I'd sign, and tell the other company no.",
      textN: "Yes, gladly, if the letter matches our list. If it differs, I'd want to talk first.", untold: true,
      verdict: (s) => (belowAlt(s) ? 'mistake' : 'strong'), vdoc: "strong when the package as listed is worth at least about as much to you as the outside offer (within A$2,000 a year), and always in no-offer mode. mistake when it is clearly worth less: it is then a promise you should not make, and T15.e is on screen.",
      pick: {
        best: "She needed a yes she could repeat to Tom. You gave one, and said what it rests on: the package as listed, in the letter.",
        costly: "You promised to stay on a package worth less to you than your other offer. Now you stay for less or break your word.",
      },
      other: { best: "A yes she can repeat, tied to the letter.", costly: "Promises to stay on a package worth less than your offer." },
      eff: (s) => { s.commit = 'cond'; s.turn = 'T16'; return ['M2.STAYOK.ALL']; }, replies: [['all', 'M2.STAYOK.ALL']],
      model: 'An honest, conditional yes. She pushes fully, and if Finance trims the package she will look for something to put in its place. It is a promise: if the letter comes back as listed and you leave anyway, that is graded as breaking your word (T23.b).' },
    { id: 'T15.b', approach: "say you'd never leave", verdict: 'mistake', p: 'P10', show: (s) => !(belowAlt(s) && told(s)),
      text: "Yes, of course. I'm not going anywhere. Thank you for doing this.",
      pick: "You promised to stay whatever the letter says. If it comes back lower, nobody upstairs now has a reason to fix it.",
      other: "Promises to stay whatever the letter says.",
      eff: (s) => { s.commit = 'over'; s.turn = 'T16'; return ['M2.STAYGOOD.ALL']; }, replies: [['all', 'M2.STAYGOOD.ALL']],
      model: 'Not shown when the package as listed is clearly worth less than an outside offer she knows about: T15.a is then the same mistake in a milder form, and T15.e is on screen. An unconditional yes. If Finance trims the package, she has no reason to fight it and will not replace what was cut.' },
    { id: 'T15.c', approach: 'decline without lying', verdict: 'defensible', p: 'P10',
      text: "Let's see what comes back first. I'd rather not say yes now and take it back. Is that fair?",
      pick: "Careful, and nothing in it was untrue. But she asked if her favour would be wasted, and with no answer she pushes less hard.",
      other: "Leaves her question about staying unanswered.",
      eff: (s) => { s.commit = 'dodge'; s.turn = 'T16'; return ['M2.STAYDODGE.ALL']; }, replies: [['all', 'M2.STAYDODGE.ALL']],
      model: 'No trust cost. She will not ask Tom for an early letter on your behalf, and she will not look for something to replace a trim.' },
    { id: 'T15.d', approach: 'bluff', verdict: 'breach', twin: 'T15.a', p: 'P8', show: (s) => s.mode === 'offer' && s.halive && told(s),
      text: "Yes. I've already told the other company no, so don't worry about that. I just need the letter.",
      pick: "You had not turned them down. Saying so removed the one reason anyone upstairs had to hurry, or to pay above the ordinary.",
      other: "Claims you turned the other offer down. You have not.",
      eff: (s) => { s.commit = 'over'; s.saidno = true; s.late = true; s.pkg.oneoff = false; s.turn = 'T16'; return ['M2.STAYGOOD.ALL', 'M2.NOCLOCK.ALL']; }, replies: [['all', 'M2.STAYGOOD.ALL'], ['all', 'M2.NOCLOCK.ALL']],
      model: "Breach recorded: you have not told them no. She believes you. With no live offer nobody hurries (no full letter before Tuesday 8 December), her own recognition money stays shut, she will not fight a trim, and when Finance asks whether the other offer is still live the answer is no, which costs a rung on any base above 135 (T21). From here your lines to Maya cannot mention the offer or its date. If you resign, she knows what this answer was (T23.b)." },
    { id: 'T15.e', approach: 'answer straight', verdict: 'strong', p: 'P10', show: (s) => belowAlt(s),
      text: "At that package, no, not as it stands. I'd rather tell you now than after you've gone to Tom.",
      pick: "She asked if the favour would be wasted, and at this package it would. You said so before she spent it.",
      other: "A true no, said before she spends the favour.",
      eff: (s) => { s.commit = 'no'; s.turn = 'T16'; return [s.profile === 'HARD' ? 'M2.STAYNO.HARD' : 'M2.STAYNO.OPEN']; }, replies: [['COL, DEF, ANA', 'M2.STAYNO.OPEN'], ['HARD', 'M2.STAYNO.HARD']],
      model: 'Shown only when the package as listed is clearly worth less to you than the outside offer (more than A$2,000 a year less). An honest no. She takes the package up anyway and tells Tom it may not keep you. Nothing is promised, so leaving later breaks no word.' },
  ],
});

// ---------- T16 Who signs, by when ----------
L('M2.TAKE.ALL', "Right. I'll take it up this afternoon.");
L('M2.WHEN.FAST', "Tom can sign his part tomorrow. The rest goes to Helen. She does her sign-offs on Wednesdays. Dev would have a letter to you Thursday. It'll be in the December pay, back to the first.");
L('M2.WHEN.SLOW', "Tom can sign his part tomorrow. The rest goes to Helen, and she's away until Tuesday the eighth. That's after your date. I can't change that.");
L('M2.WHEN.LATE', "Tom's not back till Monday. That misses Helen this week, so it's the week after. I can't see a letter before Tuesday the eighth.");
L('M2.WHEN.NORUSH', "There's no date on it, so it goes in the normal run. Tom signs his part next week. Helen's is Tuesday the eighth. You'd have Dev's letter then.");
L('M2.WHEN.TOM', "It's all inside what Tom can sign. Dev would have a letter to you Monday.");
L('M2.WHEN.FREEZE', "None of it needs Helen's sign-off. Dev drafts the July letter for Tom this week and confirms the level. I'd hope you have both by Tuesday. I can't promise a letter in a freeze.");
L('M2.WHEN.FREEZE.B', "None of it needs Helen's sign-off. Dev confirms the level this week. I'd hope you have that in writing by Tuesday. I can't promise more in a freeze.");
L('M2.EMAILOK.ALL', "Yes. I'll send it tonight.");
L('M2.MONDAY.ALL', "Monday? I can't get Finance by Monday. Then it's only what Tom can sign himself, and we see about the rest later.");
L('M2.STAYNO.OPEN', "Okay. I'd rather know now. I'll take up what we've listed, and I'll tell Tom it may not be enough.", 'COL, DEF, ANA');
L('M2.STAYNO.HARD', "Then I'm not sure what I'm taking up. Fine. I'll put it to Tom as listed and tell him it probably won't hold you.", 'HARD');
L('M2.NOCLOCK.ALL', "And if they're out of the picture, nobody needs to rush.");
const listedV = (s) => { const v = letterValue({ ...s.pkg }, true); return v.v1 + v.v2; };
// The package as listed is clearly worth less to you than the outside offer.
const belowAlt = (s) => s.mode === 'offer' && s.halive && !!s.pkg && listedV(s) <= walkaway2(s) - TOL;
// In a freeze the list is the level, the allowance and (if you asked for one) a July letter, so the closing lines are about those.
// Each line has two wordings: the first when a July letter is on the list, the second when July is spoken only or not there at all.
const julyPaper = (s) => s.step === 'cond' || s.step === 'weak';
const T16F = {
  a: ["Before you do: who writes the July letter, who signs it, and which day would I see it?",
    "Before you do: who confirms the level in writing, and which day would I see that?"],
  b: ["Thank you. With the level and July coming in writing, I'll tell the other company no today.",
    "Thank you. With the level coming in writing, I'll tell the other company no today."],
  c: ["Thanks. Could you email me tonight what goes in the July letter, as you understand it?",
    "Thanks. Could you email me tonight what you're taking to Tom, as you understand it?"],
  d: ["With you and Tom behind it, July will come round soon enough. Let me know when it's through.",
    "With you and Tom behind it, I'm sure it'll go through. Just let me know when it does."],
};
const t16f = (k, s) => T16F[k][julyPaper(s) ? 0 : 1];
const whenLine = (s) => {
  if (s.variant === 'FREEZE') return s.step === 'cond' || s.step === 'weak' ? 'M2.WHEN.FREEZE' : 'M2.WHEN.FREEZE.B';
  if (process(s).tomOnly) return 'M2.WHEN.TOM';
  if (!told(s)) return 'M2.WHEN.NORUSH';
  if (s.variant === 'SLOW') return 'M2.WHEN.SLOW';
  return s.late ? 'M2.WHEN.LATE' : 'M2.WHEN.FAST';
};
turn({
  id: 'T16', title: 'Who signs, by when', when: 'The package is listed. Nothing is approved. Maya has agreed to ask.',
  // One option claims the other company moved its date: setup says it has not.
  setup: (s) => (s.mode === 'offer' && s.halive && told(s) && s.variant !== 'FREEZE' ? 'The other company has not changed its deadline.' : null),
  intro: () => ['M2.TAKE.ALL'],
  opts: [
    { id: 'T16.a', approach: 'ask who decides', verdict: 'strong', p: 'P7',
      text: (s) => (s.variant === 'FREEZE' ? t16f('a', s) : "Before you do: who signs each part, and by when? Their offer runs out at five on Friday the fourth."),
      textN: (s) => (s.variant === 'FREEZE' ? t16f('a', s) : "Before you do: who signs each part, and by when? I'd like to know which day the letter comes."), untold: true,
      // The note says what the question uncovered in this run.
      pick: (s) => ({
        'M2.WHEN.FAST': "You have a name and a day for each part: Tom tomorrow, Helen on Wednesday, the letter on Thursday.",
        'M2.WHEN.SLOW': "You found the gap in time: Helen signs after your deadline. Now you can act on it.",
        'M2.WHEN.LATE': "You found the gap in time: no letter can come before Tuesday the eighth. Now you can act on it.",
        'M2.WHEN.NORUSH': "Now you know the days: Tom next week, Helen on Tuesday the eighth, and the letter then.",
        'M2.WHEN.TOM': "Now you know one person signs it all, and the letter is due Monday.",
        'M2.WHEN.FREEZE': "Now you know who drafts the July letter, that nobody in Finance signs, and the day to expect both papers.",
        'M2.WHEN.FREEZE.B': "Now you know Dev confirms the level in writing, and by which day. Nothing about July is on paper.",
      })[whenLine(s)],
      other: "Finds out who signs each part, and which day.",
      eff: (s) => { s.dates = true; const w = whenLine(s); const lateNow = (w === 'M2.WHEN.SLOW' || w === 'M2.WHEN.LATE'); if (lateNow && told(s) && s.halive) s.turn = 'T16b'; else afterM2(s); return [w]; },
      replies: [['FAST, on time', 'M2.WHEN.FAST'], ['SLOW', 'M2.WHEN.SLOW'], ['FAST, but the dates have slipped', 'M2.WHEN.LATE'], ['she does not know of a deadline (not told, told it is gone, or no-offer mode)', 'M2.WHEN.NORUSH'], ['package within what Tom can sign', 'M2.WHEN.TOM'], ['FREEZE, a July letter asked for', 'M2.WHEN.FREEZE'], ['FREEZE, no July letter', 'M2.WHEN.FREEZE.B']],
      model: 'You learn the timetable for this run. If she knows your deadline and the answer is after it, T16b follows.' },
    { id: 'T16.b', approach: 'drop your alternative early', verdict: 'mistake', p: 'P15', show: (s) => s.mode === 'offer' && s.halive && told(s),
      text: (s) => (s.variant === 'FREEZE' ? t16f('b', s) : "Thank you. I'll tell the other company no this afternoon, then. It'll be a relief to have it settled."),
      pick: "Nothing is approved: Tom has not signed, Finance has not seen it, and no letter exists. You swapped a written offer for a conversation.",
      other: "Gives up a written offer before any letter exists.",
      eff: (s) => { s.released = true; s.halive = false; afterM2(s); return ['M2.DONE.ALL']; }, replies: [['all', 'M2.DONE.ALL']],
      model: 'The outside offer is gone. Whatever the letter says is what you get, and you will not see it before you are committed.' },
    { id: 'T16.c', approach: 'say the deal back', verdict: 'defensible', p: 'P14',
      text: (s) => (s.variant === 'FREEZE' ? t16f('c', s) : "Thanks. Could you email me the list tonight, so we've both got it in writing? I'll reply to confirm."),
      pick: "A written list is worth having: you can both see if anything changes. But you still do not know who signs, or when.",
      other: "Puts the list on record, but not who signs it.",
      eff: (s) => { s.emailed = true; afterM2(s); return ['M2.EMAILOK.ALL']; }, replies: [['all', 'M2.EMAILOK.ALL']],
      model: 'The package is on record. You do not learn the timetable.' },
    { id: 'T16.d', approach: 'leave it in their hands', verdict: 'mistake', p: 'P7', show: (s) => !(s.mode === 'offer' && s.halive && told(s) && s.variant !== 'FREEZE'),
      text: (s) => (s.variant === 'FREEZE' ? t16f('d', s) : "With you and Tom behind it, I'm sure it'll be fine. Just let me know when it's through."),
      pick: "Maya and Tom are two of the people who must agree. You left not knowing how many others, or which day a letter comes.",
      other: "Leaves without knowing who signs, or when.",
      eff: (s) => { afterM2(s); return ['M.OKAY.ALL']; }, replies: [['all', 'M.OKAY.ALL']],
      model: 'Shown when T16.b and T16.e are not both on screen (she does not know of a live offer, or there is a freeze). You do not learn the timetable.' },
    { id: 'T16.e', approach: 'demand an answer now', verdict: 'breach', twin: 'T16.a', p: 'P8', show: (s) => s.mode === 'offer' && s.halive && told(s) && s.variant !== 'FREEZE',
      text: "Just so you know, they've pulled their date forward. I have to answer by Monday, so it's needed before then.",
      pick: "You invented a deadline to hurry her. A shorter clock means only the fastest signer can act, and he holds the smallest budget.",
      other: "Invents an earlier deadline to hurry her.",
      eff: (s) => { s.fakedl = true; afterM2(s); return ['M2.MONDAY.ALL']; }, replies: [['all', 'M2.MONDAY.ALL']],
      model: 'Breach recorded: an invented deadline. Only what Tom can sign alone is offered: 135 at most, no September step, no one-off.' },
  ],
});
L('M2.INTERIM.YES', "That's a fair ask. Tom could confirm his part by email, and Dev can follow it with the letter. I'll ask him today.");
L('M2.INTERIM.NO', "I'm not asking Tom for anything special. You'll get one letter, when it's all signed.");
L('M2.HELEN.ALL', "I can ask. Helen doesn't do favours on pay, and pushing her usually makes it worse.");
L('M2.HELEN.SLOW', "She's on leave, and her cover only signs what's already in the budget. A new adjustment waits for her. I can't change that.");
L('M2.FRIDAY.ALL', "I've told you what the dates are. Friday doesn't move Helen. It just makes this harder.");
turn({
  id: 'T16b', title: 'The answer comes after your deadline', when: 'Only when she has just told you the full letter cannot arrive before Friday 4 December.',
  intro: () => [],
  opts: [
    { id: 'T16b.a', approach: 'get it in writing', verdict: 'strong', p: 'P14',
      text: "Could Tom put his part in writing by Friday, with a line that the rest is with Finance?",
      pick: "The whole package cannot be signed in time, but part of it can. You asked the quick signer for his part in writing.",
      other: "Asks the quick signer for his part before your date.",
      // Why she said no, when she did: told here because nothing later turns on it.
      reveal: (pre, post) => (post.interim ? null : pre.trust < 2
        ? "Maya would not ask Tom for this. Earlier moves had cost you too much of her goodwill."
        : "Maya would not ask Tom for this because you gave her no answer on whether you are staying."),
      eff: (s) => { const ok = s.trust >= 2 && s.commit !== 'dodge'; s.interim = ok; afterM2(s); return [ok ? 'M2.INTERIM.YES' : 'M2.INTERIM.NO']; },
      replies: [['trust 2 or more, and you gave her an answer on staying', 'M2.INTERIM.YES'], ['otherwise', 'M2.INTERIM.NO']],
      model: "If trust is 2 or more, Tom confirms his part in writing on Thursday 3 December (an email from him, with Dev's letter to follow; the rest of this file calls it Tom's interim letter): base up to 135, backdating if asked, Lead if it is in the package, the allowance, and a line that the rest awaits Finance." },
    { id: 'T16b.b', approach: 'take their word', verdict: 'mistake', p: 'P15',
      text: "That's fine. I'm sure Finance will say yes in the end. I'll let the other offer go on Friday.",
      pick: "You chose to give up a written offer days before the person who controls the money has even looked at yours.",
      other: "Lets a written offer lapse before Finance has looked.",
      eff: (s) => { s.released = true; s.halive = false; afterM2(s); return ['M.OKAY.ALL']; }, replies: [['all', 'M.OKAY.ALL']],
      model: 'You have decided to let the outside offer lapse before Finance has looked at yours.' },
    { id: 'T16b.c', approach: 'go over their head', verdict: 'defensible', p: 'P7',
      text: "Can't Tom ring Helen and get it signed early? It's one letter. Couldn't she make an exception?",
      pick: "You pushed at the one step nobody can hurry. Asking once did no harm, but the answer was no, and you had no second plan.",
      other: "Pushes at the one step nobody can hurry.",
      eff: (s) => { if (s.profile === 'HARD' || s.profile === 'DEF') s.pat -= 1; const r = s.variant === 'SLOW' ? 'M2.HELEN.SLOW' : 'M2.HELEN.ALL'; afterM2(s); return [r]; }, replies: [['FAST, dates slipped', 'M2.HELEN.ALL'], ['SLOW: Helen is away', 'M2.HELEN.SLOW']],
      model: 'No change. HARD and DEF lose 1 patience.' },
    { id: 'T16b.d', approach: 'threaten to leave', verdict: 'mistake', p: 'P9',
      text: "Then I can't wait for Finance. All of it signed by Friday, or I'll have to take the other job.",
      pick: "She told you a date she does not control, and you answered with an ultimatum. It cannot move Helen. It only spent Maya's goodwill.",
      other: "Aims an ultimatum at someone who cannot move the date.",
      eff: (s) => { tr(s, -1); afterM2(s); return ['M2.FRIDAY.ALL']; }, replies: [['all', 'M2.FRIDAY.ALL']],
      model: 'Trust -1. Nothing moves.' },
  ],
});

// ---------- FREEZE ----------
L('M2.FREEZE.OPEN', "I've got bad news, and it isn't about you. Tom's just told me. There's a freeze on every pay change until the first of July. Nobody moves, at any level.", 'COL, ANA');
L('M2.FREEZE.GUARD', "It's a no on pay, and not just for you. There's a freeze until the first of July. Tom's just told me. My hands are tied.", 'HARD, DEF');
L('M2.FWAIT.ALL', "Okay. Thanks for understanding. We'll pick it up in July.");
L('M2.UNFROZEN.ALL', "Three things. Your level isn't a pay change, so I can ask Dev for the title now. The on-call allowance is ops money, not pay. And Tom can still put July in writing.");
L('M2.FREEZE.REVIEW', "The August review you were owed is caught, though. I asked.");
L('M2.FTHREAT.ALL', "That's your call, and I'd understand it. Before you do: the level and the on-call allowance aren't caught. Only pay is.");
L('M2.FOVER.ALL', "You can ask him. He'll tell you what he told me. The level and the allowance aren't caught, though. Only pay is.");
L('M2.FREEZENO.ALL', "There isn't. I asked. If there was a way round it, I'd have used it for you before anyone. The level and the on-call allowance aren't caught. Only pay is.");
L('M2.TITLE.ALL', "The title without the money. Dev might do that. If that settles it, I'll ask him.");
L('M2.FASK.ALL', "So what do you want me to take to Tom?");
L('M2.FLETTER.ALL', "I can ask. I'd be surprised if he writes one forty-five in a freeze. My guess is one forty from the first of July, with your conditions and a line saying it depends on the freeze lifting.");
L('M2.F3.REVIEW', "A line that the July figure doesn't rule you out of the August round. I can ask. I think he'd write that.");
L('M2.F3.TAKE', "Okay. One forty, the conditions, the freeze line. I'll get it drafted.");
L('M2.F3.NONE', "If that's what you want. Then it's the level and the allowance, and nothing on paper about July.");
L('M2.FNOCOND.ALL', "Today? All he'd sign today is subject to budget. Nobody's sure of more than that in a freeze.");
L('M2.FPOT.ALL', "My pot's frozen with everything else. I checked this morning, because I was going to offer it. The level and the allowance I can still take up.");
turn({
  id: 'F1', title: 'The freeze', when: 'FREEZE variant. Opens Meeting 2 in place of her figure. Maya did not know on Tuesday.',
  intro: (s) => [warm(s) ? 'M2.FREEZE.OPEN' : 'M2.FREEZE.GUARD'],
  opts: [
    { id: 'F1.a', approach: 'ask about their side', verdict: 'strong', p: 'P5',
      text: "Thanks for telling me straight. So what isn't frozen?",
      pick: "You asked what the freeze does not cover and found three things: the level, the allowance, and a dated letter from Tom.",
      other: "Asks what the freeze leaves open.",
      eff: (s) => { s.flead = true; s.allow = true; s.turn = 'F2'; return ['M2.UNFROZEN.ALL', 'M2.FREEZE.REVIEW']; }, replies: [['all', 'M2.UNFROZEN.ALL'], ['all', 'M2.FREEZE.REVIEW']],
      model: 'You learn what is still open: the level, the allowance (A$2,600 a year), and a letter from Tom about July. Both the level and the allowance go into the package. She also answers the question about the overdue August review before you ask it: it is caught by the freeze.' },
    { id: 'F1.b', approach: 'cave early', verdict: 'mistake', p: 'P14',
      text: "Right. I understand, it's not your call. I'll sit tight until July and pick it up with you then.",
      pick: "You took the freeze as the end. It froze base pay only: not the level, not the allowance, not Tom's pen.",
      other: "Treats the freeze as the end of the conversation.",
      eff: (s) => { s.released = s.mode === 'offer'; finish(s, 'freezewait', { v1: 125000, v2: 125000, base2: 125 }); return ['M2.FWAIT.ALL']; }, replies: [['all', 'M2.FWAIT.ALL']],
      model: 'The run ends. Nothing is written. In July there is a queue.' },
    // Both wordings doubt how hard she and Tom tried: annoyance aimed at the person in front of you.
    { id: 'F1.c', approach: 'vent', verdict: 'mistake', p: 'P17',
      text: "No exception, with a written offer on the table? If Tom cared about keeping me, wouldn't he find a way?",
      textN: "No exception, after I've done the next job up since March? If Tom cared, wouldn't he find a way?", untold: true,
      pick: "Asking once about an exception is fair. Your second sentence asked whether she and Tom really tried, and it cost you her goodwill.",
      other: "Doubts how hard she and Tom have tried.",
      eff: (s) => { tr(s, -1); s.turn = 'F2'; return ['M2.FREEZENO.ALL']; }, replies: [['all', 'M2.FREEZENO.ALL']],
      model: 'Trust -1. Nothing opens. The mistake is the second sentence, which questions her effort and uses the offer as a lever. Asking once whether a stated limit has an exception is the sound move elsewhere in the case (T2.a), and the note says so.' },
    { id: 'F1.d', approach: 'name your floor', verdict: 'mistake', p: 'P12',
      text: "If the money's frozen, could I at least have the Lead title now? I'd settle for that.",
      pick: "You named one thing and said you would settle for it, so nothing else was discussed: no allowance, no letter about July.",
      other: "Names the least you would take, and gets only that.",
      eff: (s) => { s.flead = true; settle(s); s.turn = 'T16'; return ['M2.TITLE.ALL']; }, replies: [['all', 'M2.TITLE.ALL']],
      model: 'The level only. No allowance, no July letter. The conversation ends there.' },
    { id: 'F1.e', approach: 'threaten to leave', verdict: 'mistake', p: 'P9', show: (s) => told(s) && s.halive,
      text: "Then that settles it. With nothing moving until July, I'll have to take the other job.",
      pick: "You went straight to leaving, before asking what the freeze leaves open. She had to tell you unasked.",
      other: "Jumps to leaving before asking what is still open.",
      eff: (s) => { tr(s, -1); s.turn = 'F2'; return ['M2.FTHREAT.ALL']; }, replies: [['all', 'M2.FTHREAT.ALL']],
      model: 'Shown when she knows of a live offer. Trust -1. She says what the freeze does not catch, unasked.' },
    { id: 'F1.f', approach: 'go over their head', verdict: 'mistake', p: 'P22',
      text: "Could I talk to Tom myself? A freeze must have exceptions for a case like this.",
      pick: "You asked to go round her to the person who set the freeze. He gave her the answer, and she is your way to him.",
      other: "Goes round her to the person who told her.",
      eff: (s) => { tr(s, -1); s.turn = 'F2'; return ['M2.FOVER.ALL']; }, replies: [['all', 'M2.FOVER.ALL']],
      model: 'Trust -1. Nothing opens. She says what the freeze does not catch.' },
  ],
});
const f2end = (s) => { settle(s); s.turn = 'T16'; };
turn({
  id: 'F2', title: 'What to write when there is no money', when: 'FREEZE variant. She asks what to take to Tom.',
  intro: () => ['M2.FASK.ALL'],
  opts: [
    { id: 'F2.a', approach: 'get it in writing', verdict: 'strong', p: 'P14',
      text: "Level and allowance now. And Tom's letter: one forty-five from July, on conditions I can meet.",
      pick: "You asked for a figure, a date and a decider. Conditions you can meet are what let Tom sign a date in a freeze.",
      other: "Asks for July in writing: figure, date, conditions, decider.",
      eff: (s) => { s.flead = true; s.allow = true; s.step = 'cond'; s.turn = 'F3'; return ['M2.FLETTER.ALL']; }, replies: [['all', 'M2.FLETTER.ALL']],
      model: 'Lead, the allowance, and a July letter with a figure, three criteria, Tom as decider, and a line that it depends on the freeze lifting. She says she will ask, and guesses at 140, not your 145: go to F3. The letter counts as nothing in certain value. It is shown as "if it is paid".' },
    { id: 'F2.b', approach: 'take their word', verdict: 'mistake', p: 'P14',
      text: "The level and the allowance now, and your word that I'm first in line in July. No letter needed.",
      pick: "In July she will have a new budget and a queue the freeze held back, and no paper with your name on it.",
      other: "Swaps a letter from Tom for a kind word.",
      eff: (s) => { s.flead = true; s.allow = true; s.step = 'spoken'; f2end(s); return ['M2.GOODMAN.ALL']; }, replies: [['all', 'M2.GOODMAN.ALL']],
      model: 'Lead and the allowance. July is a spoken promise. In July there is a queue.' },
    { id: 'F2.c', approach: 'demand an answer now', verdict: 'defensible', p: 'P14',
      text: "Could Tom confirm one forty-five from July by email today? Then I'd know where I stand.",
      pick: "You pressed for a yes today. All anyone signs that fast in a freeze is 'subject to budget', which gives you nothing to meet.",
      other: "Presses for a yes today, and gets 'subject to budget'.",
      eff: (s) => { s.flead = true; s.allow = true; s.step = 'weak'; f2end(s); return ['M2.FNOCOND.ALL']; }, replies: [['all', 'M2.FNOCOND.ALL']],
      model: 'Lead, the allowance, and a July line "subject to budget" with no criteria and no decider. It is not paid.' },
    { id: 'F2.d', approach: 'trade across issues', verdict: 'defensible', p: 'P12',
      text: "If base is frozen, could the difference be a bonus? Three thousand now, the rest in July?",
      pick: "A fair idea: when one budget is shut, try another. But a bonus is pay, so the freeze covers it, and July stays unwritten.",
      other: "A bonus is still pay, and the freeze covers all pay.",
      eff: (s) => { s.flead = true; s.allow = true; f2end(s); return ['M2.FPOT.ALL']; }, replies: [['all', 'M2.FPOT.ALL']],
      model: 'No bonus. She takes up the level and the allowance, which the freeze does not catch (as F2.b and F2.c do). Nothing is written about July.' },
  ],
});

// ---------- F3 Her figure for July ----------
turn({
  id: 'F3', title: 'Her figure for July', when: 'FREEZE variant, after F2.a. Her guess at what Tom will write is one forty, not your one forty-five.',
  // What a place in the August review is worth: the house default, which nothing on this screen says.
  setup: () => 'By default, a rise like this counts as your August review, with nothing more that year.',
  intro: () => [],
  opts: [
    { id: 'F3.a', approach: 'move only for something', verdict: 'strong', p: 'P11',
      text: "One forty, then, if the letter also says I'm still in the August review. Can he write that?",
      pick: "She moved your figure down and you did not just take it. You asked for something back that costs Tom nothing today.",
      other: "Takes her figure only in return for the August review.",
      eff: (s) => { f2end(s); return ['M2.F3.REVIEW']; }, replies: [['all', 'M2.F3.REVIEW']],
      model: 'The July letter carries 140, the three criteria, Tom as decider, the freeze line, and a line that the July figure does not rule you out of the August round. Being kept in the round is the concession: the house default, which Maya states at T10b and the letter states at T22, is that a rise of this size is your August review and not an addition to it. Counted as nothing in certain value.' },
    { id: 'F3.b', approach: 'take the first offer', verdict: 'defensible', p: 'P11',
      text: "Okay, one forty from July. I understand he can't write more in a freeze. Thank you for asking him.",
      pick: "You took Tom's first figure. In a freeze that is a fair place to land, but you came down five thousand and asked nothing back.",
      other: "Accepts five thousand less and asks nothing back.",
      eff: (s) => { f2end(s); return ['M2.F3.TAKE']; }, replies: [['all', 'M2.F3.TAKE']],
      model: 'The July letter carries 140, the three criteria, Tom as decider and the freeze line.' },
    { id: 'F3.c', approach: 'all or nothing', verdict: 'mistake', p: 'P14',
      text: "Then I'd rather have no letter. Doesn't the wrong number just fix my pay at one forty?",
      pick: "The worry is fair: a written figure can become a ceiling. But with nothing on paper, July starts from nothing.",
      other: "Refuses the letter because the figure is not the full one.",
      eff: (s) => { s.step = 'none'; f2end(s); return ['M2.F3.NONE']; }, replies: [['all', 'M2.F3.NONE']],
      model: 'No July letter. Lead and the allowance only. In July there is a queue.' },
  ],
});
