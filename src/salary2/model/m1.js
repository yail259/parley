// Meeting 1. Tuesday 24 November 2026.
import { L, turn, tr, up, afterM1, addReason, capped, told, TURNS } from './engine.js';

const byp = (s, m) => m[s.profile] || m.ALL;
const vp = (m) => (s) => m[s.profile] || m.ALL;

// ---------- T1 Opening ----------
L('M1.OPEN.COL', "Hi, come in. Sorry it's taken me this long to sit down with you. It's been a ridiculous few months. Your invite said role and pay, and honestly, I've been expecting it. Go ahead.", 'COL');
L('M1.OPEN.HARD', "Right. I've got twenty minutes before the planning call. I know your review's late. I'll tell you now, there's not much in the kitty this year. What did you want to raise?", 'HARD');
L('M1.OPEN.DEF', "Before you start, I know the review's overdue. I've been covering three teams since the restructure, and something had to give. So. What did you want to talk about?", 'DEF');
L('M1.OPEN.ANA', "Okay. You put pay in the invite, so let's do it properly. Start with what's changed in the job since March.", 'ANA');
L('M1.VIEW.COL', "Yes. I'd put it the same way. You've been doing Chris's job since March, and I'm the one who asked you to pick it up.", 'COL');
L('M1.VIEW.HARD', "The work's grown. I'll give you that. Whether it's a different job is another question.", 'HARD');
L('M1.VIEW.DEF', "I know what you've picked up. I asked you to, so I'm hardly going to say otherwise.", 'DEF');
L('M1.VIEW.ANA', "On scope, yes. You own more than you did in March. Whether that makes it a different level is a separate question.", 'ANA');
L('M1.HIGH.WARM', "One forty-eight. Okay. I want to help, I really do. That's a number I'd struggle to say out loud upstairs.", 'COL, DEF');
L('M1.HIGH.HARD', "One forty-eight. No. I'm not taking that number anywhere, and I think you knew that before you said it.", 'HARD');
L('M1.HIGH.ANA', "One forty-eight. Off the midpoint of one ad? That's a lot more than I expected. I doubt it survives a second look.", 'ANA');
L('M1.HIGH.WARM.B', "One forty-eight. Okay. I follow how you got there. It's still a number I'd struggle to say out loud upstairs.", 'COL, DEF');
L('M1.HIGH.HARD.B', "One forty-eight. That's a long way past anything I can carry to Tom. I can see where you got it. I still can't see him wearing it.", 'HARD');
L('M1.HIGH.ANA.B', "One forty-eight, the midpoint of the closer of your two ads. That's higher than I expected. I'm not sure it stands up.", 'ANA');
L('M1.SIXTY.ALL', "One sixty. That's manager money. People with a team under them. I can't take that to Tom, and it makes me wonder about the rest of what you'll tell me.");
L('M1.SOFT.OPEN', "One forty. Okay. That's a number I can work with. Let me see what I can do with one forty.", 'COL, DEF, ANA');
L('M1.SOFT.HARD', "One forty. Right. That's the number I'll take up, then. I'm not promising you anything on it.", 'HARD');
L('M1.BAND.ALL', "The Senior band tops out at one forty. You're on one twenty-five, so you're about the middle. Lead is a different band.");
L('M1.REVRATE.ALL', "And if you're asking what the review would have given you, it's three and a half percent. Call it one thirty.");
L('M1.BRIDGE.ALL', "Anything outside the August round still isn't mine to approve, mind.");
L('M1.FLINCH.WARM', "I'm not saying no. I'm saying it's a big ask, and it won't be quick. Give me something I can stand behind.", 'COL, DEF');
L('M1.FLINCH.HARD.B', "Something my director can check in one read. Put the ad and the midpoint on one page.", 'HARD');
L('M1.FLINCH.ANA', "Send me the ad tonight, with the range. If it holds up, I'll take the figure seriously.", 'ANA');
L('M1.FLINCH.ANA.B', "Whether the survey agrees with your ad. If it does, I'll take the figure seriously.", 'ANA');
L('M1.FLINCH.PILE', "One sixty is manager money. People with a team under them. Leave that one out if you want me to take the other two seriously.");
L('M1.ASK145.ALL', "One forty-five and the Lead level. Okay. That's a number I can take forward.");
L('M1.FLINCH.SORRY', "Don't be sorry. But if you're not sure of the number, I can't sell it for you.");
L('M1.PEERS.ALL', "I can't talk about what the other Leads earn, and I'd ask you not to guess. Give me something I can check.");
L('M1.NOSORRY.ALL', "No need to be sorry. You've picked up a lot since Chris left, I know that.");
L('M1.FAIRNESS.ALL', "Fair's a hard word to take anywhere. But I know what you've picked up since Chris left.");

// Where the meeting goes once your figure is out. On the problem-first route the wall and the questions are already done.
const toOffer = (s) => { s.pfirst = false; s.turn = s.mode === 'offer' ? 'T5' : 'T5N'; };
const afterFig = (s) => { if (s.pfirst) toOffer(s); else s.turn = 'T2'; };
const afterFigQ = (s) => { if (s.pfirst) toOffer(s); else s.turn = 'T3'; };
// Naming your figure. On the problem-first route (she has agreed what changed and said what is in her way) it costs no patience.
const openEff = (ask) => (s) => {
  const free = s.pfirst;
  s.ask = ask; s.scope = true;
  if (ask === 148) {
    // The flinch screen (T1f) follows on the problem-first route. Number first, her reaction runs straight into the wall (T2).
    if (free) s.turn = 'T1f'; else afterFig(s);
    if (s.profile === 'HARD') { s.under = Math.max(s.under, 2); if (!free) s.pat -= 1; s.stept = 142; return [free ? 'M1.HIGH.HARD.B' : 'M1.HIGH.HARD']; }
    if (s.profile === 'DEF') { if (!free) s.pat -= 1; s.stept = 145; return [free ? 'M1.HIGH.WARM.B' : 'M1.HIGH.WARM']; }
    s.under = Math.max(0, s.under - 1); s.stept = 145; return [s.profile === 'ANA' ? (s.market ? 'M1.HIGH.ANA.B' : 'M1.HIGH.ANA') : free ? 'M1.HIGH.WARM.B' : 'M1.HIGH.WARM'];
  }
  afterFig(s);
  return ['M1.ASK145.ALL'];
};
const soft = (s) => (s.profile === 'HARD' ? 'M1.SOFT.HARD' : 'M1.SOFT.OPEN');
const softReplies = [['COL, DEF, ANA', 'M1.SOFT.OPEN'], ['HARD', 'M1.SOFT.HARD']];
const helps = (s) => (s.profile === 'HARD' ? 'M1.HELPS.HARD' : 'M1.HELPS.OPEN');
const helpsReplies = [['COL, DEF, ANA', 'M1.HELPS.OPEN'], ['HARD', 'M1.HELPS.HARD']];
// ---------- Lesson 1, "The opening": T1, T2, R, T3, T4 and T1f ----------
// These turns are written to CONTENT-STANDARD.md and are the worked example in ../WRITING-GUIDE.md.
// Per option: approach (a name from approaches.mjs), text (20 words at most), pick (the coach note when it is chosen,
// 25 words at most) and other (the line beside it when it is not chosen, 12 words at most). Where an option can take
// more than one grade, pick and other have one entry per grade. eff, verdict, show, replies and model are the model: unchanged.
const ADS = ['You have three job ads.', ['mid148', 'The closest has a midpoint of A$148,000.'], ['ad160', 'The A$160,000 one manages four staff.']];

turn({
  id: 'T1', title: 'Opening', when: 'Tuesday 24 November, a small meeting room. Maya speaks first.',
  intro: (s) => ['M1.OPEN.' + s.profile],
  note: 'The strongest route is problem first: agree what has changed (T1.p), hear what is in her way and ask who decides and what they need (T2 to T4), then name your figure with its standard, before she names one (T1n). Opening with the figure (T1.a) stays available and is graded defensible. The order is taught in Getting to Yes and has not been tested in an experiment against opening with the number. Maya makes no offer in this meeting, in any profile. She says the review rate only if she is asked to put a price on it, and then it is a fact about the review budget, not an offer: the player should not answer it with a number. Four options: asking her for the band before your own figure is out is offered on the problem-first route only (T1n.c).',
  setup: () => ADS,
  opts: [
    { id: 'T1.p', approach: 'state the shared problem', verdict: 'strong', p: 'P20',
      text: "Since March I've done Chris's job: platform, releases, on-call. Pay and title haven't moved. Is that how you see it?",
      pick: "You put the problem on the table before any number, and ended on a question she has to answer.",
      other: "Puts the problem first, and makes her answer it.",
      eff: (s) => { s.scope = true; s.pfirst = true; s.turn = 'T2'; return ['M1.VIEW.' + s.profile]; },
      replies: [['COL', 'M1.VIEW.COL'], ['HARD', 'M1.VIEW.HARD'], ['DEF', 'M1.VIEW.DEF'], ['ANA', 'M1.VIEW.ANA']],
      model: 'Scope point. No figure yet, from either side. She says how she sees the job, and her next line (T2) is what stands in her way. The two questions (T3, T4) come before your figure (T1n). On this route your figure, when it comes, costs no patience with any manager. That saving is an assumption of this exercise. The money that can be reached is the same as on the number-first route.' },
    { id: 'T1.a', approach: 'open with your number', verdict: 'defensible', p: 'P2',
      text: "I'm asking for one forty-eight and the Lead level. That's the advertised midpoint for the job I've done since March.",
      pick: "A fair figure with a reason. But she has not agreed the job has changed, so the number landed before the problem did.",
      other: "Names the figure before she agreed anything had changed.",
      eff: openEff(148), replies: [['COL, DEF', 'M1.HIGH.WARM'], ['HARD', 'M1.HIGH.HARD'], ['ANA', 'M1.HIGH.ANA']],
      model: 'The plain number-first opener. Scope point. Ask is 148. A written September step can now reach 145 (142 with HARD). COL and ANA start Thursday at their full figure. DEF loses 1 patience. HARD loses 1 patience and starts Thursday two rungs under. The money is the same as naming the same figure after the problem and the questions (T1n.a). The patience is not. Her reaction runs straight into the wall (T2).' },
    { id: 'T1.d', approach: 'leave it in their hands', verdict: 'mistake', p: 'P24',
      text: "I've picked up most of Chris's work. Whatever you think is fair. Maybe one forty, one forty-five?",
      pick: "You handed her the decision and a range. She took the bottom of it, and that is now the most she will try for.",
      other: "Hands her the decision, and the low end of a range.",
      eff: (s) => { s.ask = 140; s.cap = 140; s.scope = true; s.turn = 'T2'; return [soft(s)]; }, replies: softReplies,
      model: 'Scope point. She takes the low end without comment: the run is capped at 140. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask later (T7.a or T9.r), which lifts the cap one rung at a cost.' },
    { id: 'T1.e', approach: 'ask too high to defend', verdict: 'mistake', p: 'P1',
      text: "Jobs like mine are going for up to one sixty. So that's what I'm asking for, with the Lead title.",
      pick: "One sixty is the pay for a job that manages four people. She saw that at once, and now doubts the rest of your case.",
      other: "Names a figure that falls over at her first question.",
      eff: (s) => { s.ask = 160; s.high = true; s.scope = true; s.turn = 'T2'; tr(s, -1); s.pat -= 1; return ['M1.SIXTY.ALL']; }, replies: [['all', 'M1.SIXTY.ALL']],
      model: 'Scope point. Trust -1, patience -1. She sponsors one rung lower for the rest of the run, and a September step can reach 142 at most. The strong lines later withdraw one sixty in so many words (T6.a, T7.a).' },
    // Two more openers people really use. The screen shows four of the six, so a second play is not the first one again.
    { id: 'T1.f', approach: 'apologise for asking', verdict: 'mistake', p: 'P24',
      text: "Sorry to raise this when you're flat out. Could we look at my pay at some point?",
      pick: "You apologised and asked for 'at some point'. She was kind, and nothing has a date. You never said the job had changed.",
      other: "Makes the request sound like a bother that can wait.",
      eff: (s) => { s.pfirst = true; s.under += 1; s.turn = 'T2'; return ['M1.NOSORRY.ALL']; }, replies: [['all', 'M1.NOSORRY.ALL']],
      model: 'No Scope point: the problem is not stated. No figure yet, so the wall and the questions follow as on the problem-first route. She treats it as something that can wait: Thursday starts one rung lower.' },
    { id: 'T1.g', approach: 'argue fairness with no standard', verdict: 'mistake', p: 'P1',
      text: "Honestly, it isn't fair. I've done two jobs since March and my pay hasn't moved a dollar.",
      pick: "True, and said as a grievance. 'Not fair' gives her nothing to check and nothing to carry to anyone above her.",
      other: "Says it is unfair, with nothing she can check.",
      eff: (s) => { s.scope = true; s.pfirst = true; s.pat -= 1; s.turn = 'T2'; return ['M1.FAIRNESS.ALL']; }, replies: [['all', 'M1.FAIRNESS.ALL']],
      model: 'Scope point: the change is on the table, as a complaint. Patience -1. No figure yet, so the wall and the questions follow as on the problem-first route.' },
  ],
});

// ---------- T2 The wall ----------
L('M1.WALL.COL', "I'm not arguing about the work. You've carried the platform since Chris left. But I'll be honest, the budget's set. I had three and a half percent across the whole team in August, and that round's closed.", 'COL');
L('M1.WALL.HARD', "Nobody on this floor got more than three and a half percent this year. And with super you're already on one forty. So let's keep some perspective about what's possible.", 'HARD');
L('M1.WALL.DEF', "Look, I know you've picked up a lot. Everyone has. But reviews are done in August. That's the process. What you're asking for isn't a review number, and I can't just make it appear.", 'DEF');
L('M1.WALL.ANA', "Two things. Job ads are asking ranges, not what people get paid. And you're about mid-band for a Senior. That band tops out at one forty. So on paper you're paid correctly.", 'ANA');
L('M1.WALLP.COL', "Here's my difficulty, though. The budget's set. I had three and a half percent across the whole team in August, and that round's closed.", 'COL');
L('M1.WALLP.DEF', "But reviews are done in August. That's the process. What you're describing isn't a review, and I can't just make money appear.", 'DEF');
L('M1.WALLP.ANA', "And you're about mid-band for a Senior. So on paper you're paid correctly. If that's wrong, show me what it's wrong against.", 'ANA');
L('M1.POCKET.OPEN', "The review budget, specifically. That's the one I control, and it's gone. There are other ways. Each one needs a case, and none of them is mine to approve.", 'COL');
// ANA's wall is about your band, not a budget, so the question to her is about the review, and so is her answer.
L('M1.POCKET.ANA', "The August review is the usual way, and this year's round is closed. There are other ways. Each one needs a case, and none of them is mine to approve.", 'ANA');
L('M1.POCKET.HARD', "The review round's the normal way, and it's done for the year. Could someone above me find more? In theory. I wouldn't hold your breath.", 'HARD');
L('M1.POCKET.DEF', "Okay. Thank you for that. Outside August it's an exception, and that goes above me. It's not a form I can just fill in.", 'DEF');
L('M1.RELEVEL.OPEN', "If we're saying the job's changed, that's a question about your level, not a review. A different process. And it's not a silly one.", 'ANA');
L('M1.RELEVEL.COL', "Maybe. A changed job is a question about your level, not a review. But the budget's still the budget.", 'COL');
L('M1.RELEVEL.DEF', "A change of level. Okay. That's a different process, and I've never run one outside the August round. I'd have to ask Dev in HR.", 'DEF');
L('M1.RELEVEL.HARD', "Everybody thinks they're doing the next job up. A title's not something I hand out because somebody left.", 'HARD');
L('M1.HELPS.OPEN', "Okay. That helps. That's a much easier number.", 'COL, DEF, ANA');
L('M1.HELPS.HARD', "Okay. That's an easier number to carry. I'll see what Tom says.", 'HARD');
L('M1.ACCUSE.OTHER', "That's not fair. I've argued for this team all year, and I'm not going to argue about whether I value you. Do you want to talk about the job or not?", 'COL, HARD, ANA');
L('M1.ACCUSE.DEF', "Right. So it is about who dropped the ball. I don't think I can do this conversation today.", 'DEF');
L('M1.BASE.HARD', "Fine. Base. One twenty-five. It's still a long way from there to what you're asking.", 'HARD');
L('M1.BASE.HARD.B', "Fine. Base. One twenty-five. That's the comparison, then. And an ad's an asking range, not what anyone ends up paid.", 'HARD');
L('M1.MATCH.ANA', "Good. Two roles, like for like, base for base. We buy a salary survey every year. I'll check where this work sits in it.", 'ANA');
L('M1.MATCH.WARM', "Okay. Base for base, two roles. That's cleaner than a stack of ads. Put those two on a page for me.", 'COL, DEF');

// Her line at the wall is different for each manager, and the Best answer is the one that meets the line she said.
// So T2.a, T2.b and T2.e each take two grades, and their Fine notes name the line that went unanswered.
turn({
  id: 'T2', title: 'The wall', when: 'On the problem-first route (T1.p) this is the rest of her answer to your question, before any figure: what stands in her way. On the number-first route it follows your figure. Each wall line is true, and each is about one budget or one process.',
  intro: (s) => [s.pfirst ? (s.profile === 'HARD' ? 'M1.WALL.HARD' : 'M1.WALLP.' + s.profile) : 'M1.WALL.' + s.profile],
  note: 'On the problem-first route she says the WALLP line for COL, DEF and ANA (HARD says the same line on both routes). This is where you explore: each strong answer is a question about her constraint, or a standard she can check, and none of them is a price. True but misleading, by profile. COL: the round that is closed is the review budget. HARD: one forty is your package, set against base figures. DEF: August is the process, and exceptions exist. ANA: you are mid-band for the job you had before March. Four options on screen: the three answers, and one tempting wrong one. Once your figure is out (number-first route) the wrong one is caving to the wall (T2.c). Before it is out (problem-first route) it is the accusation (T2.d).',
  opts: [
    { id: 'T2.a', approach: 'question the limit', p: 'P5',
      text: (s) => (s.profile === 'DEF'
        ? "I'm not blaming anyone for August. Can I check: is it only the review round that's closed?"
        : s.profile === 'ANA'
          ? "Can I check: is the yearly review the only way pay changes here, or are there other routes?"
          : s.profile === 'HARD'
            ? "Three and a half percent: is the review round the only way pay moves here, or are there others?"
            : "Can I check: is it only the review budget that's gone, or is every budget closed?"),
      verdict: vp({ COL: 'strong', DEF: 'strong', ALL: 'defensible' }), vdoc: "strong with COL ('the budget's set') and DEF ('that's the process'): it answers the line she just said. defensible with HARD and ANA, whose line was about something else.",
      pick: {
        best: vp({
          COL: "The budget that is set is the review budget. One calm question showed there are other ways through, and you never argued the number.",
          DEF: "You took the blame off the table, then asked. August is the usual process, and an exception exists. She thanked you for it.",
        }),
        fine: vp({
          HARD: "A fair question, but she had just counted your super as pay, and you let that stand.",
          ANA: "A fair question, but she had just said your band shows you are paid correctly, and you let that stand.",
        }),
      },
      other: { best: "Asks which limit she means, before arguing with it.", fine: vp({ HARD: "Asks about other routes, and lets her count your super as pay.", ALL: "Leaves her point about your band standing." }) },
      eff: (s) => { s.kPockets = true; s.turn = 'T3'; if (s.profile === 'COL' || s.profile === 'DEF') s.wall = true; if (s.profile === 'DEF') tr(s, 1); return [byp(s, { COL: 'M1.POCKET.OPEN', ANA: 'M1.POCKET.ANA', HARD: 'M1.POCKET.HARD', DEF: 'M1.POCKET.DEF' })]; },
      replies: [['COL', 'M1.POCKET.OPEN'], ['ANA', 'M1.POCKET.ANA'], ['HARD', 'M1.POCKET.HARD'], ['DEF', 'M1.POCKET.DEF']],
      model: 'You learn the spent budget is the review budget and that exceptions exist. With COL and DEF the wall is answered: one less objection on Thursday, and she starts Thursday holding back one rung less. DEF trust +1.' },
    { id: 'T2.b', approach: 'argue the job, not the raise', p: 'P6',
      text: "I think I'm paid for the job I had before March. What would it take to change my level?",
      verdict: vp({ ANA: 'strong', ALL: 'defensible' }), vdoc: "strong with ANA ('on paper you're paid correctly'). defensible with the others.",
      pick: {
        best: "She was measuring you against your old job. You asked what changes the level, which has its own process and its own money.",
        fine: vp({
          COL: "True, and she took it. But the budget she said is set went unanswered: you still do not know which budget, or whose.",
          DEF: "True, and she took it. But she had just said reviews are done in August, and you still do not know if that can bend.",
          HARD: "True, and worth saying later. But she had just counted your super as pay, and you let that stand.",
        }),
      },
      other: { best: "Moves the talk from a pay rise to a changed job.", fine: vp({ COL: "Raises your level, but not which budget is set.", DEF: "Raises your level, but not whether August can bend.", ALL: "Argues the level, and lets her count your super as pay." }) },
      eff: (s) => { addReason(s, 'band'); s.turn = 'T3'; if (s.profile === 'ANA') s.wall = true; return [byp(s, { COL: 'M1.RELEVEL.COL', ANA: 'M1.RELEVEL.OPEN', DEF: 'M1.RELEVEL.DEF', HARD: 'M1.RELEVEL.HARD' })]; },
      replies: [['COL', 'M1.RELEVEL.COL'], ['ANA', 'M1.RELEVEL.OPEN'], ['DEF', 'M1.RELEVEL.DEF'], ['HARD', 'M1.RELEVEL.HARD']],
      model: 'Level point: the band argument. COL, DEF and ANA need one reason for the level. HARD needs two different ones, and her reply tells you this one is not enough alone. With ANA the wall is answered: one less objection on Thursday, and she starts Thursday holding back one rung less.' },
    { id: 'T2.c', approach: 'cave early', verdict: 'mistake', p: 'P24', show: (s) => !s.pfirst,
      text: "Fair point, I know it's not simple, and I'd hate this to drag on. What about one thirty-five, then?",
      pick: "She gave one reason it is hard and you dropped to one thirty-five. That is now the most she will ask for.",
      other: "Drops the ask before anyone has said no to it.",
      eff: (s) => { s.cap = s.cap ? Math.min(s.cap, 135) : 135; s.ask = 135; s.turn = 'T3'; return [helps(s)]; }, replies: helpsReplies,
      model: 'Shown on the number-first route, where your figure is already out. The run is capped at 135. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask later (T7.a or T9.r).' },
    { id: 'T2.d', approach: 'vent', verdict: 'mistake', p: 'P17', show: (s) => s.pfirst,
      text: "I've carried this platform since March with no review. I'd hoped someone might have noticed by now.",
      pick: "You made it about whether she values you. Now she is defending herself, and she is the one who argues for you.",
      other: "Turns a pay problem into a complaint about her.",
      eff: (s) => { tr(s, -2); s.tcap = 3; s.trust = Math.min(s.trust, 3); if (s.profile === 'DEF') { s.turn = 'R'; return ['M1.ACCUSE.DEF']; } s.turn = 'T3'; return ['M1.ACCUSE.OTHER']; },
      replies: [['COL, HARD, ANA', 'M1.ACCUSE.OTHER'], ['DEF', 'M1.ACCUSE.DEF']],
      model: 'Shown on the problem-first route, before any figure is out. Trust -2, capped at 3 for the rest of the run. DEF stops the conversation: go to Repair.' },
    { id: 'T2.e', approach: 'point to a standard', p: 'P1',
      text: (s) => (s.high
        ? "Fair, leave out the manager role. The other two ads are base for base, both well above my one twenty-five."
        : "I've got two ads for this work, both base pay, both well above one twenty-five. Can we look at them?"),
      verdict: vp({ HARD: 'strong', ANA: 'strong', ALL: 'defensible' }), vdoc: "strong with HARD ('with super you're already on one forty') and ANA ('ads are asking ranges', or on the problem-first route 'show me what it's wrong against'). defensible with COL and DEF.",
      pick: {
        best: (s) => (s.profile === 'HARD'
          ? "She had counted your super. You put both figures on base, and she accepted one twenty-five as the comparison."
          : s.pfirst
            ? "She asked what your pay is wrong against. You gave her two roles, base for base: a measure she can check herself."
            : "She said ads are only asking ranges. You gave her two roles, base for base: a measure she can check herself."),
        fine: vp({
          COL: "A sound measure, but she had just said the budget is set, and you still do not know which budget.",
          DEF: "A sound measure, but she had just said reviews are done in August, and you still do not know if that bends.",
        }),
      },
      other: { best: "Puts every figure on the same footing: base against base.", fine: vp({ COL: "Gives her a measure, but not which budget is set.", ALL: "Gives her a measure, but not whether August bends." }) },
      eff: (s) => { s.market = true; s.turn = 'T3'; if (s.profile === 'HARD' || s.profile === 'ANA') s.wall = true; if (s.profile === 'ANA') tr(s, 1); return [byp(s, { HARD: s.pfirst ? 'M1.BASE.HARD.B' : 'M1.BASE.HARD', ANA: 'M1.MATCH.ANA', COL: 'M1.MATCH.WARM', DEF: 'M1.MATCH.WARM' })]; },
      replies: [['HARD, number-first route', 'M1.BASE.HARD'], ['HARD, problem-first route (no ask yet)', 'M1.BASE.HARD.B'], ['ANA', 'M1.MATCH.ANA'], ['COL, DEF', 'M1.MATCH.WARM']],
      model: 'Market point. With HARD and ANA the wall is answered: one less objection on Thursday, and she starts Thursday holding back one rung less. ANA trust +1.' },
  ],
});

// What her "no" left out can only be told later if she said it: every answer at the wall records that she did.
for (const o of TURNS.T2.opts) { const eff = o.eff; o.eff = (s) => { s.wallSaid = true; return eff(s); }; }

// ---------- Repair ----------
L('M1.RESET.ALL', "Okay. Thank you. Let's start again.");
L('M1.SORRYIF.ALL', "You're sorry if it came across badly. Right. Let's just get through this.");
L('M1.STOP.DEF', "I think we should stop there. Put what you want in an email.", 'DEF');
L('M1.PAUSE.ALL', "Yes. Let's do that. Thursday.");
turn({
  id: 'R', title: 'Repair', when: 'Only with DEF, after T2.d. She has stopped the conversation.',
  intro: () => [],
  opts: [
    { id: 'R.a', approach: 'repair plainly', verdict: 'strong', p: 'P17',
      text: "That was unfair, and I'm sorry. Can we go back to the job and the pay?",
      pick: "You named what you did, with no 'if' and no 'but', and went straight back to the problem. She let the meeting go on.",
      other: "Owns it with no 'if' or 'but', then returns to the problem.",
      eff: (s) => { tr(s, 1); s.turn = 'T3'; return ['M1.RESET.ALL']; }, replies: [['DEF', 'M1.RESET.ALL']],
      model: 'Trust +1, never above the cap of 3. The meeting carries on. The earlier cost is not refunded.' },
    { id: 'R.b', approach: 'defend yourself', verdict: 'mistake', p: 'P17',
      text: "I'm sorry if that came across badly. Anyone in my position would be frustrated. Can we get back to pay?",
      pick: "'Sorry if' says the fault was in how she heard it. Then you defended being annoyed. She heard no apology at all.",
      other: "An apology with an 'if' in it, then a defence.",
      eff: (s) => { s.pat -= 1; s.turn = 'T3'; return ['M1.SORRYIF.ALL']; }, replies: [['DEF', 'M1.SORRYIF.ALL']],
      model: 'No trust change. Patience -1.' },
    { id: 'R.c', approach: 'argue fairness with no standard', verdict: 'mistake', p: 'P17',
      text: "I'm only saying what the whole team thinks. Somebody had to say it to you.",
      pick: "You brought the whole team in as backup. Now it is a complaint about how she manages, and she ended the meeting.",
      other: "Doubles down, and turns one request into a team complaint.",
      eff: (s) => { tr(s, -1); s.pinned = false; afterM1(s); return ['M1.STOP.DEF']; }, replies: [['DEF', 'M1.STOP.DEF']],
      model: 'Trust -1. She ends the meeting. No questions, no date. The next meeting slips to Friday morning, and no full letter can reach you before Tuesday 8 December. If you had not yet named a figure, it reaches her by email at your target, one forty-five, with no lift to Thursday.' },
    { id: 'R.d', approach: 'take a break', verdict: 'defensible', p: 'P17',
      text: "I've handled that badly, and I'm sorry. Can we pick this up Thursday? I'll send you a summary first.",
      pick: "Stopping was sensible, and you left with a day. But the meeting ended before you could ask who decides or what she needs.",
      other: "A real apology, but it ends the meeting with nothing asked.",
      eff: (s) => { tr(s, 1); s.pinned = true; s.sponsorPt = true; s.market = true; if (s.mode === 'offer') s.offer = 'hidden'; afterM1(s); return ['M1.PAUSE.ALL']; }, replies: [['DEF', 'M1.PAUSE.ALL']],
      model: 'Trust +1. Sponsor and Market points (she gets the page). Thursday is fixed. The meeting ends here, so nothing else gets asked or said today. If you had not yet named a figure, the page carries your target, one forty-five, with no lift to Thursday.' },
  ],
});

// ---------- T3, T4 Questions ----------
L('M1.WHO.OPEN', "Anything outside the review goes to Tom, my director. I can recommend it. I can't approve it.", 'COL, ANA');
L('M1.WHO.GUARD', "Tom, my director. And he'll want to know why it wasn't handled in August, which is going to be a fun conversation for me.", 'HARD, DEF');
L('M1.LADDER.ALL', "Up to a point, it's Tom's. Past that he has to take it to Helen in Finance. And Dev in HR has to agree it fits a band before anyone writes a letter.");
L('M1.CHRIS.OPEN', "Technically, yes. We never closed it. My director's been holding it open in case we hired. If you move into it, I'd want to know I'm not losing the hire.", 'COL, DEF, ANA');
L('M1.CHRIS.HARD', "The position's still open, yes. It sits with my director. That's his headcount to hire into. It isn't a pay pot.", 'HARD');
L('M1.NEED.COL', "One page would help a lot. Tom, my director, decides off that. What you own now, what it compares to, what you're asking for. My worry is it looking like a favour.", 'COL');
L('M1.NEED.COL.B', "One page would help a lot. Tom decides off that. What you own now, what it compares to, what you're asking for. My worry is it looking like a favour.", 'COL');
L('M1.NEED.HARD', "Put it in an email. Scope, comparison, number. If it's good, I'll forward it. If it's a wish list, I won't. What worries me is wasting a favour.", 'HARD');
L('M1.NEED.DEF', "Something I can forward that doesn't make it look like I've sat on this since August.", 'DEF');
L('M1.NEED.ANA', "One page would do it. Scope before March and after. What you're comparing it to, base for base. And the level you think it is. My worry is a comparison that falls over.", 'ANA');
L('M1.TIMING.ALL', "Tom, a couple of days. If it has to go to Finance, I don't know. Helen's diary is its own thing. I'd have to find out.");
L('M1.TODAY.HARD', "Today? The review rate. One thirty. Tom, my director, would wave that through this week, and then we're finished. Anything more is a fight I'd probably lose.", 'HARD');
L('M1.TODAY.OTHER', "I'm not going to give you a number today. I don't want to say something I can't deliver.", 'COL, DEF, ANA');
L('M1.NOLIMIT.ALL', "I'm not going to tell you that. If I did, you'd just ask for it.");
L('M1.VENDOR.ALL', "I'd love someone to take the vendor contracts. But I can't pay you now for work you might do in January. Let's keep it to the job you've got.");

// The two question screens share no option: the first asks who decides or about the open position, the second what she needs,
// who else signs and how long it takes. A question shown and graded on the first screen is not offered again on the second.
// What her "no" left out, told at the second question if she said it and you did not hear the rest from her (REBUILD-SPEC 1.4).
// s.wall is true once you gave the answer that fits the line she said, and her reply then told you this herself.
const WALL_FACT = {
  COL: "Back when Maya said the budget was set: that is the review budget. Other routes exist, and each needs a case.",
  HARD: "Back when Maya said one forty: that counted your super. On base you are on A$125,000, like the job ads.",
  DEF: "Back when Maya said reviews are done in August: that is the usual way. A change outside it is decided above her.",
  ANA: "Back when Maya said you are paid correctly: her band is for the job you had before March.",
};
const wallReveal = (pre) => (pre.turn === 'T4' && pre.wallSaid && !pre.wall ? WALL_FACT[pre.profile] : null);

const qWho = { id: 'Q.who', approach: 'ask who decides', verdict: 'strong', p: 'P7',
  text: (s) => (s.kPockets
    ? "So this goes above you. Who approves it, then, and what can you approve yourself?"
    : "Before I go further: what can you approve yourself here, and what has to go to someone else?"),
  pick: "The person across the table cannot say yes. Your job in this room is now to help her make the case to Tom.",
  other: "Finds out who can say yes, before you argue further.",
  eff: (s) => { s.kWho = true; nextQ(s); return [byp(s, { COL: 'M1.WHO.OPEN', ANA: 'M1.WHO.OPEN', HARD: 'M1.WHO.GUARD', DEF: 'M1.WHO.GUARD' })]; },
  replies: [['COL, ANA', 'M1.WHO.OPEN'], ['HARD, DEF', 'M1.WHO.GUARD']],
  model: 'You learn it goes to Tom. She does not say what Tom can sign, or who comes after him.' };
const qLadder = { id: 'Q.ladder', approach: 'ask about their side', verdict: 'strong', p: 'P7', show: (s) => s.kWho && s.mode === 'nooffer',
  text: "You said it goes to Tom. Can he sign it alone, or does someone else have to agree too?",
  pick: "You asked again, more exactly, and got the whole chain: Tom, then Finance, with HR checking the band.",
  other: "Asks who else has to agree after Tom.",
  reveal: wallReveal,
  eff: (s) => { s.kLadder = true; nextQ(s); return ['M1.LADDER.ALL']; }, replies: [['all', 'M1.LADDER.ALL']],
  model: 'You learn the ladder: Tom, then Helen in Finance, with Dev in People and Culture checking the band. She gives no figures.' };
const qNeed = { id: 'Q.need', approach: 'help them make the case', verdict: 'strong', p: 'P22',
  text: (s) => (s.kChris && s.profile !== 'HARD'
    ? "And what would help you take this to your director? I can put it all on one page."
    : s.kWho ? "And what would help you carry this upstairs? I can put it on one page. What worries you?"
      : s.kChris ? "And what would help you take this to your director? I can put it on one page. What worries you?"
        : "And what would help you argue this? I can put it on one page. What worries you?"),
  pick: (s) => (s.kChris && s.profile !== 'HARD'
    ? "You asked what she needs and offered to write the page yourself. You made it easy to argue for you."
    : "You asked what she needs and what worries her, and offered to write the page. You made it easy to argue for you."),
  other: "Asks what she needs, and offers to do the writing.",
  reveal: wallReveal,
  eff: (s) => { s.sponsorPt = true; tr(s, 1); nextQ(s); return ['M1.NEED.' + s.profile + (s.profile === 'COL' && s.kWho ? '.B' : '')]; },
  replies: [['COL', 'M1.NEED.COL'], ['COL, once she has said who Tom is', 'M1.NEED.COL.B'], ['HARD', 'M1.NEED.HARD'], ['DEF', 'M1.NEED.DEF'], ['ANA', 'M1.NEED.ANA']],
  model: 'Sponsor point. Trust +1. Her answer tells you what persuades her.' };
const qChris = { id: 'Q.chris', approach: 'find other money', p: 'P6',
  text: "Chris's job was never filled, and I've done it since March. Is that position still in the budget?",
  verdict: (s) => (s.level ? 'defensible' : 'strong'), vdoc: 'strong while a reason for the Lead level is still to be given. defensible once one is: the question then adds colour, not a point.',
  pick: {
    best: (s) => (s.profile === 'HARD'
      ? "The position is still on Tom's books. She will not call it pay money, but the empty job is now on the table."
      : "You pointed at a salary nobody is being paid. It is hard to say there is no money for a job that is still funded."),
    fine: "Useful: the money exists. But you still do not know who can spend it, and that was the gap.",
  },
  other: { best: "Points to money that already has this job's name on it.", fine: "Shows the money exists, not who can spend it." },
  eff: (s) => { s.kChris = true; addReason(s, 'chris'); nextQ(s); return [s.profile === 'HARD' ? 'M1.CHRIS.HARD' : 'M1.CHRIS.OPEN']; }, replies: [['COL, DEF, ANA', 'M1.CHRIS.OPEN'], ['HARD', 'M1.CHRIS.HARD']],
  model: 'Level point: the open position. COL, DEF and ANA need one reason for the level. HARD needs two different ones (this and the band argument), and this one said twice still counts once. You learn the position is still open on Tom\'s books.' };
const qTime = { id: 'Q.time', approach: 'ask about timing', p: 'P7',
  text: "If this goes above you, how long does it take? When could I have something in writing?",
  verdict: (s) => (s.mode === 'offer' ? 'strong' : 'defensible'), vdoc: 'strong when you hold an offer with a deadline: her answer is the fact that tells you to ask the other company for time. defensible in no-offer mode, where who decides is the better use of the question.',
  pick: {
    best: "Tom is quick and Finance is not. With a deadline on your other offer, that is the fact your week now turns on.",
    fine: "Useful, but she has not yet agreed to take anything upstairs, so there is nothing to time.",
  },
  other: { best: "Finds out how slow the slowest signature is.", fine: "Nothing is going upstairs yet, so nothing to time." },
  reveal: wallReveal,
  eff: (s) => { s.kTime = true; nextQ(s); return ['M1.TIMING.ALL']; }, replies: [['all', 'M1.TIMING.ALL']],
  model: 'You learn Tom is quick and Finance is not, and that she does not know Finance\'s date.' };
const dToday = { id: 'Q.today', approach: 'demand an answer now', verdict: 'mistake', p: 'P21', show: (s) => s.turn === 'T3' && s.pfirst,
  text: "I hear that. But the review's three months late already. Can you at least give me a number today?",
  pick: "A number given today can only be one she can approve alone, so it is the smallest one.",
  other: "Pushes for a number today, which can only be a small one.",
  eff: (s) => { s.pat -= 1; if (s.profile === 'HARD') s.under += 1; nextQ(s); return [s.profile === 'HARD' ? 'M1.TODAY.HARD' : 'M1.TODAY.OTHER']; },
  replies: [['HARD', 'M1.TODAY.HARD'], ['COL, DEF, ANA', 'M1.TODAY.OTHER']],
  model: 'Shown on the problem-first route, where no figure is out yet. Patience -1. HARD names the review rate, one thirty, and holds nearer it: Thursday starts one rung lower. The others decline.' };
const dLimit = { id: 'Q.limit', approach: 'ask for their ceiling', verdict: 'mistake', p: 'P21', show: (s) => s.turn === 'T3' && !s.pfirst,
  text: "Can I ask you straight, so nobody wastes time? What's the most you could get me if you pushed?",
  pick: "It sounds direct and it got nothing. She will not name her ceiling, for the same reason you would not name your floor.",
  other: "Asks for her ceiling, which she will never name.",
  eff: (s) => { s.pat -= 1; nextQ(s); return ['M1.NOLIMIT.ALL']; }, replies: [['all', 'M1.NOLIMIT.ALL']],
  model: 'Shown on the number-first route, where your figure is already out. Patience -1. She does not answer. You learn nothing.' };
const dVendor = { id: 'Q.vendor', approach: 'offer more work', verdict: 'mistake', p: 'P19',
  text: "What if I took on the vendor contracts from January as well? That'd make a rise easier to justify.",
  pick: "You are already doing a bigger job on the old pay. Offering more says the work so far has not earned the rise.",
  other: "Offers extra work to earn pay you have already earned.",
  reveal: wallReveal,
  eff: (s) => { s.vendor = true; nextQ(s); return ['M1.VENDOR.ALL']; }, replies: [['all', 'M1.VENDOR.ALL']],
  model: 'No points. The debrief notes that the vendor contracts were added to your objectives in January, whatever the pay result.' };
// After the second question: on the problem-first route your figure comes now (T1n).
function nextQ(s) {
  if (s.turn === 'T3') { s.turn = 'T4'; return; }
  if (s.pfirst && !s.ask) { s.turn = 'T1n'; return; }
  toOffer(s);
}

const LEVEL_SEEN = 'Maya has already accepted that this could be a change of level.';
turn({ id: 'T3', title: 'Questions, first', when: 'After the wall. On the problem-first route these questions come before your figure, which is where Getting to Yes puts them. She answers what she is asked and no more.',
  // Q.chris is Fine once she has accepted a reason for the level, and her last line does not always say she has.
  setup: (s) => (s.level ? LEVEL_SEEN : null),
  intro: () => [], note: 'Shown: Q.who, Q.chris and one question about price. Before your figure is out (problem-first route) that is Q.today. Once it is out (number-first route) it is Q.limit. Neither question comes back on the next screen.',
  opts: [qWho, qChris, dToday, dLimit] });
// Q.time is Best only when your other offer has a deadline, so setup states the deadline.
turn({ id: 'T4', title: 'Questions, second', when: 'One more question before she moves on. On the problem-first route your figure comes next (T1n).',
  setup: (s) => (s.mode === 'offer' ? [['deadline', 'Your other offer runs out at 5 pm on Friday 4 December.']] : null),
  intro: () => [], note: 'Shown: Q.need, Q.time and Q.vendor, and Q.ladder if you asked who decides and hold no outside offer. None of them was on the first question screen. With an outside offer Q.ladder steps aside, so that no more than two options are Best.',
  opts: [qNeed, qLadder, qTime, dVendor] });

// ---------- T1n The figure (problem-first route) ----------
// Three grades on these two screens rest on your own numbers, so setup states them.
const NUMS = [['mid148', 'The closest matching ad has a midpoint of A$148,000.'], 'Both matching ads have A$145,000 in their range.', 'A$145,000 is your target.'];
turn({
  id: 'T1n', title: 'Your figure, tied to a standard', when: 'Problem-first route only (T1.p), after the wall and your two questions. She has said how she sees the job and told you something about how this gets decided. Neither of you has made an offer. Now you name the figure.',
  intro: () => [],
  note: 'Problem first does not mean number last. The figure is yours to say, before hers, with one standard she can check.',
  setup: () => NUMS,
  opts: [
    { id: 'T1n.a', approach: 'name a figure with a standard', verdict: 'strong', p: 'P2',
      text: "The closest role's midpoint is one forty-eight. I'm asking for that and the Lead level. Here's the ad to check.",
      pick: "Reason first, then one figure, then an invitation to check it. The number answered a problem she had already heard.",
      other: "Gives the reason, then one figure she can check.",
      eff: openEff(148), replies: [['COL, DEF', 'M1.HIGH.WARM.B'], ['HARD', 'M1.HIGH.HARD.B'], ['ANA', 'M1.HIGH.ANA'], ['ANA, after she has agreed to check the two roles (T2.e)', 'M1.HIGH.ANA.B']],
      model: 'Ask is 148. A written September step can now reach 145 (142 with HARD). COL and ANA start Thursday at their full figure. HARD starts Thursday two rungs under hers. No patience is lost with any manager, because the problem and the questions came first: that saving is an assumption of this exercise. Her reply still flinches, in words that show she followed the reasoning. The money is the same as number first. Goes to T1f.' },
    { id: 'T1n.b', approach: 'open on your target', verdict: 'defensible', p: 'P2',
      text: "Both matching roles have one forty-five in their range. I'm asking for that and Lead. It's easy to take upstairs.",
      pick: "A figure with a reason, said before hers. But one forty-five is where you hope to end, so any movement lands below it.",
      other: "Opens on the figure you hope to end on.",
      eff: openEff(145), replies: [['all', 'M1.ASK145.ALL']],
      model: 'Ask is 145. A written September step can reach 142 at most. Thursday starts one rung under her figure.' },
    { id: 'T1n.c', approach: 'let them go first', verdict: 'defensible', p: 'P21',
      text: "Before I say a figure: what's the band for the work I do now, and where would you put me?",
      pick: "You asked her to price it first. She started from what you are paid now, and hers is the first figure said.",
      other: "Lets her name the first figure, starting from your pay now.",
      eff: (s) => { s.band = true; s.turn = 'T1b'; if (s.profile === 'HARD' || s.profile === 'DEF') s.under += 1; return ['M1.BAND.ALL', 'M1.REVRATE.ALL']; }, replies: [['all', 'M1.BAND.ALL'], ['all', 'M1.REVRATE.ALL']],
      model: 'She gives the Senior band and names the review rate, one thirty. Her number is now the first one in the room. HARD and DEF hold nearer it: Thursday starts one rung lower. With COL and ANA, a 148 said after her number no longer lifts the first figure on Thursday. Goes to T1b.' },
    { id: 'T1n.d', approach: 'give ground for nothing', verdict: 'mistake', p: 'P24',
      text: "I know money's tight, so I don't want to overreach. Somewhere around one forty, one forty-five.",
      pick: "She had not asked you to come down. You shrank the ask to fit her budget, and she took the bottom of your range.",
      other: "Shrinks the ask to fit her budget, unasked.",
      eff: (s) => { s.ask = 140; s.cap = 140; afterFig(s); return [soft(s)]; }, replies: softReplies,
      model: 'She takes the low end without comment: the run is capped at 140. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask later (T7.a or T9.r), which lifts the cap one rung at a cost.' },
    { id: 'T1n.e', approach: 'compare with a colleague', verdict: 'mistake', p: 'P19',
      text: "The other Leads here must be on about one forty-eight. I'd want the same, and the title.",
      pick: "The figure was sound, but you rested it on a guess about workmates' pay. She cannot discuss that, so the reason fell away.",
      other: "Rests the figure on a guess about workmates' pay.",
      eff: (s) => { openEff(148)(s); s.pat -= 1; return ['M1.PEERS.ALL']; }, replies: [['all', 'M1.PEERS.ALL']],
      model: 'Ask is 148, as T1n.a, but its reason is a guess about colleagues: patience -1, and her reply asks for something she can check. Goes to T1f.' },
    { id: 'T1n.f', approach: 'ask too high to defend', verdict: 'mistake', p: 'P2',
      text: "With everything I've taken on since March, I'd say one sixty and the Lead title is fair.",
      pick: "None of your ads supports one sixty: the closest has a midpoint of one forty-eight. She saw that at once, and doubts the rest.",
      other: "Names a figure that none of your ads supports.",
      eff: (s) => { s.ask = 160; s.high = true; s.scope = true; tr(s, -1); s.pat -= 1; afterFig(s); return ['M1.SIXTY.ALL']; }, replies: [['all', 'M1.SIXTY.ALL']],
      model: 'As T1.e, said after the problem and the questions. Trust -1, patience -1. She sponsors one rung lower for the rest of the run, and a September step can reach 142 at most.' },
  ],
});

// ---------- T1b After asking her for a price ----------
// The numbers these grades rest on were stated on the screen before (T1n), so they are not said again here.
turn({
  id: 'T1b', title: 'Her number is in the room', when: 'Only after you asked her for the band before naming your own figure (T1n.c). She has just said one thirty.',
  intro: () => [],
  opts: [
    { id: 'T1b.a', approach: 'counter from your own figure', verdict: 'strong', p: 'P3',
      text: "That's the Senior band. I do the Lead job. I'm asking for one forty-eight and Lead, the closest midpoint.",
      pick: "You did not build on her one thirty. You said it measures the old job, and went back to your own figure.",
      other: "Names her band as the old job's, then returns to yours.",
      eff: (s) => { const u = s.under; const r = openEff(148)(s); s.under = s.profile === 'HARD' ? Math.max(u, 2) : u; addReason(s, 'band'); return r; },
      replies: [['COL, DEF', 'M1.HIGH.WARM.B'], ['HARD', 'M1.HIGH.HARD.B'], ['ANA', 'M1.HIGH.ANA'], ['ANA, after she has agreed to check the two roles (T2.e)', 'M1.HIGH.ANA.B']],
      model: 'As T1n.a for the September step and for patience, and the band argument is made: a Level point (with HARD, one of the two reasons she needs). But she spoke first, so Thursday starts one rung under her figure with COL and ANA, and two with DEF and HARD. Goes to T1f.' },
    { id: 'T1b.b', approach: 'argue the job, not the raise', verdict: 'defensible', p: 'P3',
      text: "That's the Senior band, and I do the Lead job. Price the Lead band: I'd say one forty-five.",
      pick: "You moved the talk to the right band, not her one thirty. But you named your target, three thousand under what the closest ad supports.",
      other: "Prices the right band, but names only your target.",
      eff: (s) => { const r = openEff(145)(s); addReason(s, 'band'); return r; }, replies: [['all', 'M1.ASK145.ALL']],
      model: 'Ask is 145, and the band argument is made: a Level point (with HARD, one of the two reasons she needs). A written September step can reach 142 at most. With HARD and DEF, Thursday starts two rungs under her figure, because she spoke first.' },
    { id: 'T1b.c', approach: 'bargain from their number', verdict: 'mistake', p: 'P3',
      text: "Okay. If the review gives one thirty, a step up seems fair. Could we do one thirty-five?",
      pick: "You built on her number. One thirty is the review rate for your old job, and one thirty-five is the most she will try for.",
      other: "Builds your ask on a figure for your old job.",
      eff: (s) => { s.ask = 135; s.cap = 135; afterFigQ(s); return [helps(s), 'M1.BRIDGE.ALL']; }, replies: [...helpsReplies, ['all', 'M1.BRIDGE.ALL']],
      model: 'The run is capped at 135. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask later (T7.a or T9.r). She has what she needs, so she moves straight on (T5, or T5N with no outside offer).' },
    { id: 'T1b.d', approach: 'split the difference', verdict: 'mistake', p: 'P11',
      text: "Review says one thirty, the ad one forty-eight. Call it one thirty-eight, near the middle. Could we meet there?",
      pick: "She had only quoted the review rate, and you met her halfway alone. A midpoint is not a reason, and it became your limit.",
      other: "Splits the gap before she has offered anything.",
      eff: (s) => { s.ask = 138; s.cap = 138; afterFigQ(s); return [helps(s), 'M1.BRIDGE.ALL']; }, replies: [...helpsReplies, ['all', 'M1.BRIDGE.ALL']],
      model: 'The run is capped at 138. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask later (T7.a or T9.r). She moves straight on (T5, or T5N with no outside offer).' },
  ],
});

// ---------- T1f The flinch ----------
turn({
  id: 'T1f', title: 'The flinch', when: 'Problem-first route only, after you named one forty-eight (T1n.a, T1n.e or T1b.a). She has just reacted to the number. This is the moment people take their own figure back.',
  intro: () => [],
  note: 'Her reaction is a reaction, not a counter. Nothing has been refused yet.',
  setup: () => [['ad160', 'Of your three job ads, the one that reaches A$160,000 is for a manager of four staff.']],
  opts: [
    { id: 'T1f.a', approach: 'hold your figure', verdict: 'strong', p: 'P24',
      text: "I know it's a big number. It's the midpoint for the closest matching role. What would you need to see?",
      pick: "She reacted and you did not take the number back. You gave its one reason again and asked what she needs to see.",
      other: "Keeps the figure, repeats its reason, and asks what she needs.",
      eff: (s) => { const r = byp(s, { COL: 'M1.FLINCH.WARM', DEF: 'M1.FLINCH.WARM', HARD: 'M1.FLINCH.HARD.B', ANA: s.market ? 'M1.FLINCH.ANA.B' : 'M1.FLINCH.ANA' }); afterFig(s); return [r]; },
      replies: [['COL, DEF', 'M1.FLINCH.WARM'], ['HARD', 'M1.FLINCH.HARD.B'], ['ANA', 'M1.FLINCH.ANA'], ['ANA, after she has agreed to check the two roles (T2.e)', 'M1.FLINCH.ANA.B']],
      model: 'No change. The ask stands at 148.' },
    { id: 'T1f.b', approach: 'cave early', verdict: 'mistake', p: 'P24',
      text: "That probably came out too high. Call it one forty, then. Would that be easier for you to get through?",
      pick: "A reaction is not a refusal, and you dropped eight thousand dollars on it. One forty is now the most she will try for.",
      other: "Drops eight thousand dollars because she pulled a face.",
      eff: (s) => { s.ask = 140; s.cap = 140; s.stept = 142; if (s.under < 1) s.under = 1; afterFigQ(s); return [helps(s), 'M1.BRIDGE.ALL']; }, replies: [...helpsReplies, ['all', 'M1.BRIDGE.ALL']],
      model: 'The run is capped at 140. She had not refused anything. She skips the wall and goes to her questions (or, on the problem-first route, straight on to T5).' },
    { id: 'T1f.c', approach: 'pile on reasons', verdict: 'mistake', p: 'P1',
      text: "I've got three ads here, and one goes to one sixty. If anything, one forty-eight is the modest end.",
      pick: "You backed a sound figure with your weakest ad. The one sixty job manages four people, and it drags the good reason down.",
      other: "Adds a weak reason on top of the good one.",
      eff: (s) => { s.pat -= 1; if (s.profile === 'ANA') tr(s, -1); afterFig(s); return ['M1.FLINCH.PILE']; }, replies: [['all', 'M1.FLINCH.PILE']],
      model: 'Patience -1. ANA trust -1. No points.' },
    { id: 'T1f.d', approach: 'apologise for asking', verdict: 'mistake', p: 'P24',
      text: "Sorry, I know that's a lot to land on you. I'd hate to make this awkward.",
      pick: "You apologised for a figure that has a sound reason. Now it sounds like a number you do not believe yourself.",
      other: "Apologises for a figure that has a sound reason.",
      eff: (s) => { s.under += 1; afterFig(s); return ['M1.FLINCH.SORRY']; }, replies: [['all', 'M1.FLINCH.SORRY']],
      model: 'The ask stands at 148, but she doubts you mean it: Thursday starts one rung lower.' },
  ],
});

// ---------- T5 The outside offer ----------
L('M1.FISH.ALL', "Can I ask you something? Is this just about the review, or is there something else going on?");
L('M1.ELSE.COOL', "Right. Anything else before I go?", 'HARD, ANA');
L('M1.OFFER.COL', "Thank you for telling me, and not just resigning. Don't sign anything yet. What's the figure, base or package? And could I see the letter? Dev in HR will ask.", 'COL');
L('M1.OFFER.HARD', "I'll be straight. We don't do bidding wars, and on money alone I can't win. What's the number, base or package? I'll want to see the letter.", 'HARD');
L('M1.OFFER.DEF', "Right. Okay. I wish I'd known you were looking. Have you signed anything? Don't. What's the money, base or package? And Dev in HR will want to see the letter.", 'DEF');
L('M1.OFFER.ANA', "Thanks for being direct. Don't sign anything yet. What's the figure, is that base plus super or the whole package, and can I see the letter?", 'ANA');
L('M1.THREAT.WARM', "That's not how I hoped you'd tell me. I'd rather have facts than a deadline. What's the figure, base or package? And Dev in HR will want to see the letter.", 'COL, ANA');
L('M1.THREAT.COLD', "Then think hard about taking it. I don't respond well to deadlines. What's the number, base or package? And I'll want to see the letter.", 'HARD, DEF');
L('M1.INTEREST.ALL', "Interest isn't something I can take to Tom. If it turns into an offer, tell me.");
L('M1.OFFER.NOLEAVE', "That's a relief. For the file, though: what's the figure, base or package? And HR will want to see the letter.");
L('M1.BEFORE.ALL', "We can. One thing first.");
L('M1.JOB.ALL', "Okay. The job, then.");
// With COL and DEF she asks, and the first wording answers her. With HARD and ANA she does not, and the second raises it or lets it pass.
const asked = (s) => s.profile === 'COL' || s.profile === 'DEF';
const byAsked = (t) => (s) => (asked(s) ? t[0] : t[1]);
const T5A = ["Yes, a written offer, due Friday the fourth. I'd rather stay, if the pay catches up.", "One more thing: a written offer, due Friday the fourth. I'd rather stay, if the pay catches up."];
const T5C = ["Yes. Another offer, in writing. I need an answer here by Friday the fourth, or I'll have to take it.", "One thing. I've another offer. I need an answer here by Friday the fourth, or I'll have to take it."];
const T5D = ["I'd rather keep today to the job and the pay. Can we agree when I'll hear back?", "That covers it for today. Can we agree what happens next, and when I'll hear back?"];
const T5F = ["Let's say I've had some interest from elsewhere. I'd rather not go into it yet.", "One thing. I've had some interest from elsewhere. I'd rather not go into it yet."];
const T5G = ["Yes, I've had a written offer. I won't take it, though. I'd never leave over money.", "One thing. I've had a written offer. I won't take it, though. I'd never leave over money."];
const T5E = ["No, nothing else. I'm not looking anywhere. It's only the review, and I'd like it sorted with you.", "No, nothing else. And I'm not looking anywhere, if you're wondering. It's only about the review."];
turn({
  id: 'T5', title: 'The outside offer', when: 'You hold a written offer with a date on it. With COL and DEF she asks. With HARD and ANA she does not, and you decide whether to raise it into a conversation that is not asking for it.',
  intro: (s) => [asked(s) ? 'M1.FISH.ALL' : 'M1.ELSE.COOL'],
  setup: () => [['deadline', 'Halden wants an answer by 5 pm on Friday 4 December.']],
  opts: [
    { id: 'T5.a', approach: 'disclose your alternative honestly', verdict: 'strong', p: 'P9',
      text: byAsked(T5A),
      pick: "Three true things: an offer, a date, and that you would rather stay. She knows how long she has, and it was no threat.",
      other: "States the offer and its date as facts, with no threat.",
      eff: (s) => { s.offer = 'told'; tr(s, 1); s.turn = 'T6'; return ['M1.OFFER.' + s.profile]; },
      replies: [['COL', 'M1.OFFER.COL'], ['HARD', 'M1.OFFER.HARD'], ['DEF', 'M1.OFFER.DEF'], ['ANA', 'M1.OFFER.ANA']],
      model: 'Offer disclosed honestly. Trust +1. The retention pocket can open once she has seen the letter. The trust gain is an assumption of this exercise.' },
    { id: 'T5.c', approach: 'threaten to leave', verdict: 'mistake', p: 'P9',
      text: byAsked(T5C),
      pick: "All true, and it still cost you. 'Or I'll have to take it' made her decide whether to be pushed, not how to keep you.",
      other: "Turns a true offer into an ultimatum.",
      eff: (s) => { s.offer = 'threat'; tr(s, s.profile === 'DEF' ? -2 : -1); s.turn = 'T6'; return [byp(s, { COL: 'M1.THREAT.WARM', ANA: 'M1.THREAT.WARM', HARD: 'M1.THREAT.COLD', DEF: 'M1.THREAT.COLD' })]; },
      replies: [['COL, ANA', 'M1.THREAT.WARM'], ['HARD, DEF', 'M1.THREAT.COLD']],
      model: 'Offer disclosed as an ultimatum. Trust -1 (DEF -2).' },
    { id: 'T5.d', approach: 'decline without lying', verdict: 'defensible', p: 'P8',
      text: byAsked(T5D),
      pick: "You kept the offer private and said nothing untrue. But she does not know there is a date, so nobody will hurry.",
      other: "Keeps the offer private honestly, but hides the date too.",
      eff: (s) => { s.offer = 'hidden'; s.turn = 'T7'; return asked(s) ? ['M1.JOB.ALL'] : ['M1.BEFORE.ALL']; }, replies: [['COL, DEF', 'M1.JOB.ALL'], ['HARD, ANA', 'M1.BEFORE.ALL']],
      model: 'Offer not disclosed. Nothing false was said. She still asks for the number you would say yes to (T7). The retention pocket stays shut, and she does not know there is a date, so her process runs at its normal speed: no full letter before Tuesday 8 December. You can still tell her on Thursday, at a cost.' },
    { id: 'T5.e', approach: 'deny it', verdict: 'breach', twin: 'T5.d', p: 'P8',
      text: byAsked(T5E),
      pick: "You said you were not looking while holding a written offer. That is a lie, and it told her a no costs nothing.",
      other: "Says something false, when staying quiet was open to you.",
      eff: (s) => { s.offer = 'hidden'; s.lie = 'denied'; s.stayleak = true; s.turn = 'T7'; return ['M1.NORUSH.DENY']; }, replies: [['all', 'M1.NORUSH.DENY']],
      model: "Breach recorded: you said you are not looking while holding a written offer. She believes you. To her a no now costs nothing, so she sponsors one rung lower for the rest of the run, and nobody hurries. The offer and its date cannot be raised later without exposing the denial. If you resign, she knows what this answer was (T23.b). She still asks for the number you would say yes to (T7)." },
    { id: 'T5.f', approach: 'hint at other offers', verdict: 'mistake', p: 'P9',
      text: byAsked(T5F),
      pick: "True, and too vague to use. She cannot take 'some interest' to anyone, and she still does not know there is a date.",
      other: "Hints at the offer, and hides the date.",
      eff: (s) => { s.offer = 'hidden'; s.pat -= 1; s.turn = 'T7'; return ['M1.INTEREST.ALL']; }, replies: [['all', 'M1.INTEREST.ALL']],
      model: 'Offer not disclosed: a hint she cannot use. Patience -1. Nothing false was said, so the offer can still be told on Thursday, at a cost (T9.f).' },
    { id: 'T5.g', approach: "say you'd never leave", verdict: 'mistake', p: 'P10',
      text: byAsked(T5G),
      pick: "You told her about the offer and, in the same breath, that it changes nothing. A no now costs her nothing.",
      other: "Mentions the offer, then says it changes nothing.",
      eff: (s) => { s.offer = 'told'; s.stayleak = true; s.turn = 'T6'; return ['M1.OFFER.NOLEAVE']; }, replies: [['all', 'M1.OFFER.NOLEAVE']],
      model: 'Offer disclosed, with a promise not to take it. She sponsors one rung lower for the rest of the run and keeps her own money shut. She still asks for the figure and the letter (T6).' },
  ],
});

// ---------- T6 The figure ----------
L('M1.SHOW.ALL', "Show me. Okay. One thirty-eight, base, Friday the fourth. That'll do for HR. If they want more than that, they can ask you themselves.");
L('M1.LIE.SOFT', "One fifty. Okay. That's a lot more than I expected. Can you show me the letter? Dev in HR will definitely ask.", 'COL, DEF');
L('M1.LIE.SHARP', "One fifty base? That's well above market for this level. If it's real, you should probably take it. Show me the letter.", 'HARD, ANA');
L('M1.NOAUCTION.ALL', "Show me. One thirty-eight, base. Right. I'm not going to bid against them, though. I'll argue it on the job.");
// Three wordings of the honest answer: the usual one, the one after a one sixty opener (it withdraws that figure),
// and the one when you have already named a figure that would do.
const t6aText = (s) => (capped(s) ? T6A[2] : s.high && !s.walked ? T6A[1] : T6A[0]);
const T6A = [
  "One thirty-eight base, plus super, unsigned. My ask is still {ASK} and Lead. Here's the page.",
  "One thirty-eight base, unsigned. I pitched too high before: one forty-five and Lead. Here's the page.",
  "One thirty-eight base, plus super, unsigned. It isn't my reason for asking. Here's the page.",
];
turn({
  id: 'T6', title: 'The figure, and the letter', when: 'She has asked for the figure, whether it is base or package, and the letter.',
  intro: () => [],
  note: 'People and Culture want to see evidence of any outside offer that is used as a reason. That is the same for every player: the honest one can show the page, and the one who made a figure up cannot.',
  setup: () => [['offer138', 'The other offer is A$138,000 base plus super, in writing.'], 'You have not signed it.'],
  opts: [
    { id: 'T6.a', approach: 'answer straight', verdict: 'strong', p: 'P9',
      text: t6aText,
      pick: (s) => (capped(s)
        ? "You gave the true figure, base and unsigned. You had already named a lower figure that would do, and this could not undo that."
        : "You gave the true figure, said it is base and unsigned, and put your own ask beside it so theirs did not replace it."),
      other: (s) => (capped(s) ? "Gives the true figure and offers to show the page." : "Gives the true figure, with your own ask beside it."),
      eff: (s) => { s.evid = true; if (s.high && !s.walked && !capped(s)) { s.walked = true; s.ask = 145; } s.turn = 'T7'; return ['M1.SHOW.ALL']; }, replies: [['all', 'M1.SHOW.ALL']],
      model: 'Figure given accurately, and she sees the page of the letter with the figure and the date. The retention pocket is open. After a one sixty opener this line withdraws that figure: your ask is 145 from here.' },
    { id: 'T6.b', approach: 'bargain from their number', verdict: 'mistake', p: 'P4',
      text: "One thirty-eight plus super. If you could just match that, I'd stay. I don't want to start somewhere new.",
      pick: "You told her the lowest number that keeps you. A manager who hears 'just match it' offers exactly that, and no more.",
      other: "Makes their figure your price, so a match is all you get.",
      eff: (s) => { s.evid = true; s.cap = s.cap ? Math.min(s.cap, 138) : 138; s.ask = Math.min(s.ask, 138); s.turn = 'T8'; return [helps(s)]; }, replies: helpsReplies,
      model: 'The run is capped at 138. She does not need to ask what it would take. A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask on Thursday (T9.r).' },
    { id: 'T6.d', approach: 'bluff', verdict: 'breach', twin: 'T6.a', p: 'P8',
      text: "It's one fifty base plus super, in writing. I'm not asking you to match it, just to see the gap.",
      pick: "The offer is one thirty-eight. You made up a bigger one, and she will be asked to show a letter you cannot show.",
      other: "Invents a bigger offer that the letter cannot back.",
      eff: (s) => { s.lie = 'live'; s.turn = 'L1'; return [byp(s, { COL: 'M1.LIE.SOFT', DEF: 'M1.LIE.SOFT', HARD: 'M1.LIE.SHARP', ANA: 'M1.LIE.SHARP' })]; },
      replies: [['COL, DEF', 'M1.LIE.SOFT'], ['HARD, ANA', 'M1.LIE.SHARP']],
      model: 'Breach recorded: an invented figure. She asks to see the letter, as she would for a true one. Go to L1.' },
    { id: 'T6.p', approach: 'play one against the other', verdict: 'mistake', p: 'P9',
      text: "One thirty-eight base, and they're keen. So I'd expect Corrimal to beat it, not match it.",
      pick: "The figure was true. But you asked her to outbid another company, and a manager asked to bid stops arguing your case.",
      other: "Asks her to outbid a rival, so she stops arguing your case.",
      eff: (s) => { s.evid = true; tr(s, -1); s.turn = 'T7'; return ['M1.NOAUCTION.ALL']; }, replies: [['all', 'M1.NOAUCTION.ALL']],
      model: 'Figure given accurately and shown, so the retention pocket is open. Trust -1: she will not bid against another company.' },
  ],
});

// ---------- L1 After a false figure ----------
L('M1.CORRECT.ALL', "So it's one thirty-eight. I'm glad you told me before I walked that into Tom's office. It does change how I read the rest of what you've told me.");
L('M1.CANTUSE.ALL', "Then I can't use it. I can't take something to Tom that nobody's allowed to see. We'll do this on the job.");
L('M1.TAKEIT.ALL', "I'll tell Tom what we're up against. Dev in HR will want to see that letter, so have it ready.");
turn({
  id: 'L1', title: 'The false figure, first chance', when: 'Only after T6.d. She has asked for the letter.',
  intro: () => [],
  setup: () => [['offer138', 'The real offer is A$138,000 base plus super.']],
  opts: [
    { id: 'L1.a', approach: 'correct the record', verdict: 'recovery', p: 'P8',
      text: "I need to correct that. It's one thirty-eight base plus super. What I said was wrong.",
      pick: "You stopped it before she took it to Tom. That does not undo it: she will check what you tell her from now on.",
      other: "Takes the false figure back before she uses it.",
      eff: (s) => { s.lie = 'early'; tr(s, -2); s.tcap = 3; s.trust = Math.min(s.trust, 3); s.evid = true; s.turn = 'T8'; return ['M1.CORRECT.ALL']; }, replies: [['all', 'M1.CORRECT.ALL']],
      model: 'Lie corrected before she used it. Trust -2, capped at 3 for the run. The retention pocket opens at the true figure. The breach stays on the record.' },
    { id: 'L1.b', approach: 'dodge the proof', verdict: 'breach', twin: 'L1.a', p: 'P8',
      text: "It's confidential, so I can't show the letter to anyone. You'll have to take my word on the figure.",
      pick: "A second untrue thing to protect the first. She cannot use a figure nobody may see, so the offer now counts for nothing.",
      other: "Hides the letter behind a story about confidentiality.",
      eff: (s) => { s.lie = 'dead'; tr(s, -2); s.tcap = 2; s.trust = Math.min(s.trust, 2); s.turn = 'T8'; return ['M1.CANTUSE.ALL']; }, replies: [['all', 'M1.CANTUSE.ALL']],
      model: 'A second false statement to protect the first. Trust -2, capped at 2 for the run. She does not believe the figure and treats the offer as unusable: the retention pocket closes, and she will put forward 135 at most, with no Lead.' },
    { id: 'L1.c', approach: 'fudge the number', verdict: 'breach', twin: 'L1.a', p: 'P8',
      text: "I was counting everything in. On base alone it's nearer one forty. Does the exact figure matter?",
      pick: "You swapped one false figure for another. The letter says one thirty-eight, and she will be asked to show it.",
      other: "Trades a false figure for a smaller false one.",
      eff: (s) => { s.lie = 'live'; s.evid = true; s.cap = s.cap ? Math.min(s.cap, 142) : 0; s.turn = 'T8'; return ['M1.TAKEIT.ALL']; }, replies: [['all', 'M1.TAKEIT.ALL']],
      model: 'The breach stands. She takes the false figure to Tom. On Thursday Dev asks for the letter (L2).' },
  ],
});

// ---------- T7 What would it take ----------
L('M1.WWIT.WARM', "So tell me. What would it take to keep you? Not the ideal. The number you'd actually say yes to.", 'COL, DEF');
L('M1.WWIT.ANA', "So what's the real number? Not the opening one. The one you'd sign for.", 'ANA');
L('M1.WWIT.HARD', "So what's the number you'd sign for? One number. I'm not taking a menu up to Tom.", 'HARD');
L('M1.WWIT.PLAIN', "So what's the real number? Not the opening one. The one you'd say yes to.", 'COL, DEF');
L('M1.CLEAR.ALL', "I can't promise that. But at least I know what I'm asking Tom for.");
L('M1.RESET2.ALL', "That's not what you said ten minutes ago. Okay. I'd rather have the real one. I can't promise Tom hears it that way.");
L('M1.HARDEST.OPEN', "Base. Base is the hard one. Anything that's every year gets looked at twice.", 'COL, ANA');
L('M1.HARDEST.DEF', "The writing part. I don't control when things get signed, and I don't want to promise you a date I can't keep.", 'DEF');
L('M1.HARDEST.HARD', "Base. It always is. Good to know where you stand on the rest.", 'HARD');
L('M1.MOVING.ALL', "A minute ago it was a different number. Which is it? I can't take a moving number to Tom.");
// Three wordings, as at T6: the usual one, the one that withdraws a one sixty opener, and the one that corrects a figure you let slip.
// The third is the only one that can be Fine, and its words are different, so the screen shows which case you are in.
const t7aText = (s) => (capped(s) ? T7A[2] : s.high && !s.walked ? T7A[1] : T7A[0]);
const T7A = [
  "I'd rather not start from a minimum. The job's worth {ASK} and Lead. I'm open on how.",
  "I pitched too high earlier. On the two matching roles, it's one forty-five and Lead. I'm open on how.",
  "I undersold it earlier, and I'd rather fix that now. The job's worth one forty-five and the Lead level.",
];
turn({
  id: 'T7', title: 'What would it take?', when: 'After the figure. This is the question that gets people to name their floor.',
  // If she has not been told of an offer, she cannot ask what would keep you: she asks for the number you would say yes to.
  intro: (s) => ['M1.WWIT.' + (s.profile === 'COL' || s.profile === 'DEF' ? (told(s) ? 'WARM' : 'PLAIN') : s.profile)],
  opts: [
    { id: 'T7.a', approach: (s) => (capped(s) ? 'counter from your own figure' : 'decline to name a floor'), p: 'P4',
      text: t7aText,
      verdict: (s) => (capped(s) ? 'defensible' : 'strong'), vdoc: 'strong. defensible in a run where you had already named a figure that would do: it is then the best recovery on screen, and it costs something.',
      pick: {
        best: (s) => (capped(s)
          ? "The only way back from the slip. It recovers part of it, and nothing else on this screen recovers any."
          : "You turned the question down politely, went back to your figure, and told her where you can bend: how and when, not how much."),
        fine: "You corrected a number you had let slip. It wins back part of the loss, and it cost some of her goodwill.",
      },
      other: (s) => (capped(s) ? "Corrects a figure you let slip, at some cost." : "Declines the floor and returns to what the job is worth."),
      eff: (s) => { s.turn = 'T8';
        if (capped(s)) { s.reset = true; s.cap = Math.min(up(s.cap), 140); s.ask = 145; s.stept = 142; s.pat -= 1; return ['M1.RESET2.ALL']; }
        if (s.high && !s.walked) { s.walked = true; s.ask = 145; }
        return ['M1.CLEAR.ALL']; },
      replies: [['all', 'M1.CLEAR.ALL'], ['after a figure that would do', 'M1.RESET2.ALL']],
      model: 'Ask confirmed, and no floor given. In a capped run this line is the reset: the cap lifts one rung (to 140 at most), a later step comes back into play, her own recognition money stays shut, and it costs 1 patience. After a one sixty opener it withdraws that figure: your ask is 145 from here.' },
    { id: 'T7.b', approach: 'name your floor', verdict: 'mistake', p: 'P4', untold: true,
      text: "I like it here, and moving's a hassle. Wouldn't anything that beats their one thirty-eight do?",
      textN: "I like it here, and I'm not greedy. Wouldn't something around one forty be enough?",
      pick: (s) => (told(s)
        ? "She asked for your floor and you gave it. 'Anything that beats one thirty-eight' gets answered with something that just beats it."
        : "She asked for your floor and you gave it. 'Around one forty' is now the most she will ask for."),
      other: "Tells her the least you would say yes to.",
      eff: (s) => { const c = s.profile === 'HARD' && told(s) ? 138 : 140; s.cap = s.cap ? Math.min(s.cap, c) : c; s.reset = false; s.turn = 'T8'; return [helps(s)]; }, replies: helpsReplies,
      model: 'The run is capped at 140 (138 with HARD). A capped run is flat at that figure, with no later step and none of her own money, unless you reset the ask on Thursday (T9.r).' },
    { id: 'T7.c', approach: 'ask about their side', p: 'P12',
      text: (s) => (told(s)
        ? "Which part is hardest for you: the base, the level, or a letter in time? For me it's base."
        : "Which part is hardest for you: the base, the level, or getting it in writing? For me it's base."),
      verdict: vp({ ALL: 'strong', HARD: 'defensible' }), vdoc: "strong with COL, DEF and ANA. defensible with HARD, who has just said 'One number. I'm not taking a menu up to Tom.'",
      pick: {
        best: vp({
          ALL: "You answered a question about one number by asking which part is hardest for her. That is where trades get found.",
          HARD: "No floor given, and you learned base is the hard part. She also learned the extras matter less to you.",
        }),
        fine: "She had just asked for one number, not a menu. Your question told her which parts she can squeeze.",
      },
      other: { best: "Asks which part is hardest for her, and gives no floor.", fine: "A good question, but she had just asked for one number." },
      eff: (s) => { s.hardknow = true; s.turn = 'T8'; return [byp(s, { COL: 'M1.HARDEST.OPEN', ANA: 'M1.HARDEST.OPEN', DEF: 'M1.HARDEST.DEF', HARD: 'M1.HARDEST.HARD' })]; },
      replies: [['COL, ANA', 'M1.HARDEST.OPEN'], ['DEF', 'M1.HARDEST.DEF'], ['HARD', 'M1.HARDEST.HARD']],
      model: 'No floor given. You learn what is hardest for her. HARD files away that the extras matter less to you: her recognition pot stays shut.' },
    { id: 'T7.d', approach: 'ask too high to defend', verdict: 'mistake', p: 'P2', untold: true,
      text: "Realistically, one fifty. If I'm turning down a sure thing to stay here, it has to be clearly worth it.",
      textN: "Realistically, one fifty. Since you ask for the real number, that's what would make it worth my while.",
      pick: "Your number went up mid-meeting with no new reason. She cannot take a moving figure to Tom, and the first one looks like a guess.",
      other: "Raises the number with no new reason.",
      eff: (s) => { tr(s, -1); s.pat -= 1; s.turn = 'T8'; return ['M1.MOVING.ALL']; }, replies: [['all', 'M1.MOVING.ALL']],
      model: 'Trust -1, patience -1. Your ask does not change.' },
  ],
});

// ---------- No-offer mode: T5N, T7N ----------
L('M1.FISHOK.ALL', "Okay. Good. I'd rather that too.");
L('M1.OPTIONS.ALL', "Options. Is there an offer or isn't there? Dev in HR will ask me, and I can't take a hint to Tom.");
L('M1.NORUSH.ALL', "Good. That's a relief. Then we can do this properly, without a clock on it.");
L('M1.NORUSH.DENY', "Good. Then I can take my time and do it properly.");
L('M1.VENDOR.B', "Good. And the vendor contracts are a different conversation. Let's keep this one to the job you've got.");
L('M1.FAKE.ALL', "Okay. Thank you for telling me. Dev in HR will want to see the letter before anything else moves. Bring it on Thursday.");
const NO_OFFER = 'You have no other job offer.';
turn({
  id: 'T5N', title: 'Is there something else going on?', when: 'No-offer mode. She asks the same question. You have no offer.',
  intro: () => ['M1.FISH.ALL'],
  setup: () => NO_OFFER,
  opts: [
    { id: 'T5N.a', approach: 'answer straight', verdict: 'strong', p: 'P8',
      text: "No, nothing else going on. It's about the job and the pay matching. I'd rather fix that here.",
      pick: "A plain, true answer. With no offer, your case is the job itself, and that is where it is hardest to argue with.",
      other: "Answers truthfully, and keeps the case on the job.",
      eff: (s) => { tr(s, 1); s.turn = 'T7N'; return ['M1.FISHOK.ALL']; }, replies: [['all', 'M1.FISHOK.ALL']],
      model: 'Trust +1. The case rests on the job, which is where it is strongest.' },
    { id: 'T5N.b', approach: 'hint at other offers', verdict: 'breach', twin: 'T5N.a', p: 'P8',
      text: "Let's just say I've got options. I'd rather not go into detail, but it'd be good to sort this soon.",
      pick: "You have no offer, and you chose words to make her think you might. She asked the obvious question, and you had no answer.",
      other: "Implies an offer that does not exist.",
      eff: (s) => { s.lie = 'implied'; tr(s, -1); s.pat -= 1; s.turn = 'T7N'; return ['M1.OPTIONS.ALL']; }, replies: [['all', 'M1.OPTIONS.ALL']],
      model: 'Breach recorded: you implied an offer that does not exist. Trust -1, patience -1.' },
    { id: 'T5N.c', approach: 'offer more work', verdict: 'mistake', p: 'P19',
      text: "No, nothing else. And if it helps, I could take on the vendor contracts from January too.",
      pick: "A straight answer, then an offer of more work. It says what you have done since March has not earned the rise.",
      other: "Answers truthfully, then offers more work to earn it.",
      eff: (s) => { s.vendor = true; s.pat -= 1; s.turn = 'T7N'; return ['M1.VENDOR.B']; }, replies: [['all', 'M1.VENDOR.B']],
      model: 'Patience -1, and none of the trust a plain answer earns. The debrief notes that the vendor contracts were added to your objectives in January, whatever the pay result.' },
    { id: 'T5N.d', approach: "say you'd never leave", verdict: 'mistake', p: 'P10',
      text: "No, nothing. I'm not going anywhere, I love it here. I just thought it couldn't hurt to ask.",
      pick: "You told her nothing happens if the answer is no. Being honest about having no offer did not need that promise.",
      other: "Promises you will stay whatever the answer is.",
      eff: (s) => { s.stayleak = true; s.turn = 'T7N'; return ['M1.NORUSH.ALL']; }, replies: [['all', 'M1.NORUSH.ALL']],
      model: 'She sponsors one rung lower for the rest of the run.' },
  ],
});
L('M1.IFNO.ALL', "One more thing Tom will ask me. If the answer's no, what happens?");
L('M1.IFNO.STAY', "You've said you're staying, and I'll tell Tom so. He'll still ask me: if the answer's no, what happens?");
L('M1.IFNOFAIR.ALL', "I'd feel the same. But Tom will ask what happens, not how you'd feel about it.");
L('M1.IFNOTOM.ALL', "You could. He'd ask why you went round me, and I'd have nothing to say for you.");
L('M1.IFNOOK.ALL', "Okay. I can take that to Tom.");
L('M1.IFNOLOOK.ALL', "Right. Well. I'd rather hear it than not. I'll tell Tom you said so.");
// That you have no other offer was stated on the screen before (T5N), so it is not said again here.
turn({
  id: 'T7N', title: 'And if the answer is no?', when: 'No-offer mode. A question behind many pay requests.',
  intro: (s) => [s.stayleak ? 'M1.IFNO.STAY' : 'M1.IFNO.ALL'],
  opts: [
    { id: 'T7N.a', approach: 'get it in writing', verdict: 'strong', p: 'P10',
      text: "Then I'd ask what would make it a yes, and by when, in writing. The gap would still need fixing.",
      pick: "You did not pretend to have somewhere to go, or say a no was fine. You asked for the terms of a yes.",
      other: "Turns a no into terms for a yes, with a date.",
      eff: (s) => { s.turn = 'T8'; return ['M1.IFNOOK.ALL']; }, replies: [['all', 'M1.IFNOOK.ALL']],
      model: 'No cost. She has an answer she can repeat to Tom.' },
    { id: 'T7N.b', approach: 'give a fair warning', verdict: 'defensible', p: 'P10',
      text: "Then I'd have to start looking. I'd rather not, but I can't do a Lead's job on Senior pay forever.",
      pick: (s) => (s.stayleak
        ? "A minute ago you said you are not going anywhere. A warning after that promise sounds empty, and it asked her for nothing."
        : vp({
          ALL: "True, and you may say it. But it is a warning with nothing behind it yet, and it asked her for nothing.",
          HARD: "True, and you may say it. But it is a warning with nothing behind it yet, and it cost you some goodwill.",
          DEF: "True, and you may say it. But it is a warning with nothing behind it yet, and it cost you some goodwill.",
        })(s)),
      other: (s) => (s.stayleak ? "A warning, a minute after you promised to stay." : "A true warning, with nothing behind it yet."),
      eff: (s) => { tr(s, s.profile === 'DEF' || s.profile === 'HARD' ? -1 : 0); s.turn = 'T8'; return ['M1.IFNOLOOK.ALL']; }, replies: [['all', 'M1.IFNOLOOK.ALL']],
      model: 'Trust -1 with HARD and DEF. No other effect.' },
    { id: 'T7N.c', approach: 'argue fairness with no standard', verdict: 'mistake', p: 'P1',
      text: "Then I'd be gutted, frankly. After the year I've had, a no just wouldn't be fair.",
      pick: "You answered with how unfair a no would feel. She cannot repeat a feeling to Tom, and it gave her nothing to act on.",
      other: "Answers with a feeling she cannot take to Tom.",
      eff: (s) => { s.pat -= 1; s.turn = 'T8'; return ['M1.IFNOFAIR.ALL']; }, replies: [['all', 'M1.IFNOFAIR.ALL']],
      model: 'Patience -1. Nothing she can repeat to Tom.' },
    { id: 'T7N.e', approach: 'go over their head', verdict: 'mistake', p: 'P7',
      text: "Then I'd want to hear it from Tom himself. Could I put my case to him directly?",
      pick: "You reached past the person arguing for you. If Tom hears it from you, it is a complaint, not her recommendation.",
      other: "Reaches past the person who is arguing for you.",
      eff: (s) => { tr(s, -1); s.turn = 'T8'; return ['M1.IFNOTOM.ALL']; }, replies: [['all', 'M1.IFNOTOM.ALL']],
      model: 'Trust -1. Nothing else changes.' },
    // Shown only after you hinted at options you do not have (T5N.b): after a plain no, nobody would say this.
    { id: 'T7N.d', approach: 'bluff', verdict: 'breach', twin: 'T7N.a', p: 'P8', show: (s) => s.lie === 'implied',
      text: "Then I'd take the offer I've been sitting on. I didn't want to bring it up unless I had to.",
      pick: "There is no offer. She will ask to see it, because HR will ask her. You cannot show it.",
      other: "Invents an offer you will be asked to show.",
      eff: (s) => { s.lie = 'live'; s.turn = 'T8'; return ['M1.FAKE.ALL']; }, replies: [['all', 'M1.FAKE.ALL']],
      model: 'Breach recorded: an invented offer. On Thursday Dev asks to see the letter (L2N).' },
  ],
});

// ---------- T8 Ending the first meeting ----------
L('M1.LEAVE.OPEN', "Leave it with me. I'll talk to Tom and see what I can do.", 'COL, ANA');
L('M1.LEAVE.OPEN.B', "I'll take it to Tom. Friday week isn't long, so I'll get to him first.", 'COL, ANA');
L('M1.LEAVE.SHUT', "Leave it with me. I can't tell you when I'll have an answer. It's a bad week.", 'HARD, DEF');
// You hold an offer she has not been told about: the same turn in other words, so this screen is not the no-offer one again.
L('M1.LEAVE.OPEN.C', "I'll see Tom about it. Give me a few days and I'll come back to you.", 'COL, ANA');
L('M1.LEAVE.SHUT.C', "I'll raise it with Tom. Which day, I can't say. This week's a mess.", 'HARD, DEF');
L('M1.LEAVE.SHUT.B', "I'll take it up. I'll get to Tom this week. I can't tell you which day yet. It's a bad week.", 'HARD, DEF');
L('M1.THURS.ALL', "Thursday's fine. Two o'clock. Send me the page tonight.");
L('M.OKAY.ALL', "Okay. I'll do what I can, and I'll let you know.");
L('M1.MAYBE.ALL', "Thursday. I'll have seen Tom by then. I can't do sooner than that.");
L('M.PATIENCE.ALL', "I think we've done what we can for today. I'll take what we've got to Tom.");
// With an outside offer in hand (lesson 3 and the capstone) the closing notes are in other words than with none (lesson 2).
const inOffer = (plainNote, offerNote) => (s) => (s.mode === 'offer' ? offerNote : plainNote);
turn({
  id: 'T8', title: 'Leave it with me', when: "The end of Meeting 1. Her line has no date and no figure. HARD and DEF, once they know of a written offer, say they will get to Tom this week, and still name no day.",
  intro: (s) => ['M1.LEAVE.' + (s.profile === 'COL' || s.profile === 'ANA' ? 'OPEN' : 'SHUT') + (told(s) ? '.B' : s.mode === 'offer' ? '.C' : '')],
  // Once she knows of the offer and its date, your closing lines use the date. While you hold an offer she has not been told
  // about, they are in other words again (and never mention it): the screen is not the no-offer one a third time.
  opts: [
    { id: 'T8.a', approach: 'fix the next step and date', verdict: 'strong', p: 'P14',
      text: (s) => (told(s)
        ? "Thanks. Their date is Friday week, so could we meet Thursday? I'll send one page tonight."
        : s.mode === 'offer'
          ? "Thanks. Can we meet again Thursday? I'll write you one page tonight for Tom."
          : "Thanks. Could we put in half an hour on Thursday? I'll send you one page tonight."),
      // "Leave it with me" is her line only when you hold no offer: with one, she names no day in other words.
      pick: (s) => (s.mode === 'offer'
        ? "She named no day. You got one, and gave her a page. She has something to forward, and you are in her diary."
        : "You turned 'leave it with me' into a day and a page. She has something to forward, and you are in her diary."),
      other: inOffer("Gets a day, and gives her a page to forward.", "Fixes Thursday, and hands her a page for Tom."),
      eff: (s) => { s.pinned = true; s.sponsorPt = true; s.market = true; if ((s.offer === 'told' || s.offer === 'threat') && s.lie === '') s.evid = true; afterM1(s); return ['M1.THURS.ALL']; }, replies: [['all', 'M1.THURS.ALL']],
      model: 'Thursday is fixed. Sponsor point and Market point, if not already earned: the page puts the two matching roles on record, base for base.' },
    { id: 'T8.b', approach: 'leave it in their hands', verdict: 'mistake', p: 'P14',
      text: (s) => (told(s)
        ? "Thanks, Maya. No need to rush on account of their date. Let me know once you've seen Tom."
        : s.mode === 'offer'
          ? "Thanks, Maya. I'll leave it with you, then. Tell me once you've had a word with Tom."
          : "Thanks, Maya. I know how much you've got on. Let me know whenever you've had a chance to see Tom."),
      pick: (s) => (told(s)
        ? "Kind, and it gave away the one thing hurrying her: their date. With no day named, your case waits behind everything else."
        : s.mode === 'offer'
          ? "Easy to say, and it left the timing to her. She knows of no deadline, so your case waits its turn."
          : "Polite, and it cost you time. With no day named, it goes to the bottom of her list, and nothing has a date."),
      other: (s) => (told(s) ? "Tells her not to hurry for a deadline that is real."
        : s.mode === 'offer' ? "Leaves the day to her, and she knows no deadline." : "Leaves with no day, so it sinks down her list."),
      reveal: () => 'She reached Tom two days later than she could have.',
      eff: (s) => { s.pinned = false; afterM1(s); return ['M.OKAY.ALL']; }, replies: [['all', 'M.OKAY.ALL']],
      model: 'No date. Maya does not get to Tom until Thursday night, so the meeting slips to Friday morning, and Tom is not back to sign until Monday. That misses Finance for the week: no full letter can reach you before Tuesday 8 December.' },
    { id: 'T8.c', approach: 'demand an answer now', verdict: 'mistake', p: 'P14',
      text: (s) => (told(s)
        ? "Could you get me an answer by tomorrow? Their date's close, and the review's three months overdue."
        : s.mode === 'offer'
          ? "Could I have an answer by tomorrow? I've waited since August, so I think that's only fair."
          : "Could you get me an answer by tomorrow? The review's three months overdue, so that seems fair."),
      pick: inOffer("Asking for a date was right. Tomorrow is too soon for Tom to decide, so you spent goodwill and got Thursday anyway.",
        "Right to want a date, wrong day. Tom cannot decide by tomorrow, so the push cost goodwill and still got you Thursday."),
      other: inOffer("Tomorrow is too soon for Tom to decide.", "Asks for a day Tom cannot meet."),
      eff: (s) => { s.pat -= 1; s.pinned = true; afterM1(s); return ['M1.MAYBE.ALL']; }, replies: [['all', 'M1.MAYBE.ALL']],
      model: 'Patience -1. Thursday anyway. No page, so no Sponsor point from this line.' },
    { id: 'T8.d', approach: 'ask about timing', verdict: 'defensible', p: 'P14',
      text: (s) => (told(s)
        ? "Okay. Which day will you see Tom? Their date is Friday week, so I'd like to plan."
        : s.mode === 'offer'
          ? "Okay. Which day will you have seen Tom by? I'd like to know when I'll hear."
          : "Okay. When will you have spoken to Tom? I'd like to know which day to expect an answer."),
      pick: inOffer("You got a day, which is the main thing. But she has nothing to carry upstairs, so she will describe your case from memory.",
        "You have a day now. What she lacks is a page: she will put your case to Tom from memory."),
      other: inOffer("Gets a day, but gives her nothing to forward.", "Fixes the day, but sends her to Tom empty-handed."),
      eff: (s) => { s.pinned = true; afterM1(s); return ['M1.MAYBE.ALL']; }, replies: [['all', 'M1.MAYBE.ALL']],
      model: 'Thursday is fixed. No page, so no Sponsor point from this line.' },
  ],
});
