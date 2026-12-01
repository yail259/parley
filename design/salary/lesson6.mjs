// Design notes for Pay and work, lesson 6: "There's no budget". Internal. Moves are in file order (freeze, scope, title, again, extend, stay).
export default {
  lesson: 'A hard limit, as a branching scene. METHOD.md stage 5: when they state a limit, ask which limit and whose; if the budget is shut, a dated contingent term. Not asking what the freeze covers opens a recovery branch (scope), where you can still find the gap or walk out. Turning the title down or dodging it opens a second chance (again). Taking the title with the money undated skips the extension move and decides the ending. Goodwill tracks how hard Maya will push Tom and Finance. Contingent terms are practitioner advice with one study on how they arise. The lesson is an alternate version of the week so the freeze does not contradict lessons 4 and 5.',
  moves: [
    {
      tests: 'Asking what a limit covers before reacting to it.',
      basis: 'METHOD.md stage 5; Getting to Yes (reasoning behind a position).',
      why: 'A company-wide freeze sounds final. Two near misses are real skills at the wrong moment: a fair warning before you know the scope, and looking for other money by guessing instead of asking.',
      options: {
        a: 'Asks what exactly is frozen. Wins the gap: titles are not. Goodwill +1, sets found-gap, which the great ending needs.',
        b: 'Treats "frozen" as the end. Costly. Opens the scope branch, a second chance.',
        c: 'Near miss: right skill, wrong moment. Honest and calm (METHOD 3.6), but it pushes on the part Maya cannot move before learning what she can. Fine. Opens scope.',
        d: 'Near miss: the right instinct to find another route, but a guess, and bonuses are frozen too. Fine, our call. Opens scope.',
      },
    },
    {
      tests: 'Recovering: asking the scope question late, instead of reacting.',
      basis: 'METHOD.md stage 5; Getting Past No step 3 (via summary).',
      why: 'Only reached without the scope question. Late is still in time. Walking out here is the lesson\'s one early end. C and D are not wrong things to say, just not the question that matters.',
      options: {
        a: 'Asks what the freeze covers. Best. Sets found-gap, but without the goodwill the first-move version earns, so the great ending stays out of reach.',
        b: 'Decides to leave before asking anything. Costly. Goodwill -2, ends the scene on the walked ending.',
        c: 'Near miss: true, and Maya agrees, but she cannot lift the freeze. Fine. Goodwill -1. Maya offers the title herself.',
        d: 'Near miss: asks when, not what. Fine, our call: April is useful, but the gap is in the scope. Maya offers the title herself.',
      },
    },
    {
      tests: 'Taking what can be given now and tying the rest to a date in the same document.',
      basis: 'METHOD.md stage 5 (dated contingent term) and stage 4; Malhotra rule 3.',
      why: 'B is a near miss on purpose: Maya is relieved and goodwill goes up, but the money is left unwritten and undated. C and D open the again branch.',
      options: {
        a: 'Title now and 148 from 1 July, in one letter. Wins a dated promise that is not a pay change today. Sets dated.',
        b: 'Near miss with a hidden cost: goodwill +1, but no figure and no date. Costly. Sets undated, which decides the ending, and skips straight to stay.',
        c: 'Refuses the one thing on offer. Costly. Goodwill -1, opens again.',
        d: 'Near miss: a good question at the wrong moment; she asked about the title. Fine. Opens again.',
      },
    },
    {
      tests: 'Answering the question the second time it is asked, with a condition.',
      basis: 'METHOD.md stage 5; Malhotra rule 3; Getting to Yes (interests).',
      why: 'Only reached after refusing or dodging the title. Two real skills are near misses: trading for leave (cheap for him, pleasant for you) replaces the date, and saying what matters gives up a free title.',
      options: {
        a: 'Title now, money dated in the same letter. Best. Sets dated.',
        b: 'Takes the title and leaves money as a July chat. Costly. Sets undated.',
        c: 'Near miss with a hidden cost: goodwill +1 and a week of leave, but the money stays undated. Fine, our call. Sets undated and leave.',
        d: 'Near miss: honest, and it does date the money, but gives up a title that was free today. Fine. Sets dated and no-title, which bars the great ending.',
      },
    },
    {
      tests: 'Writing their worry into the promise instead of arguing with it.',
      basis: 'METHOD.md stage 5 (contingent terms); Getting Past No step 4 (via summary).',
      why: 'His objection is real: he cannot sign what Finance may overrule. Best changes the wording so a longer freeze delays the money but does not shrink it. Maya says Finance must approve the wording, so the scene does not overclaim. C is a skill done badly: holding against a real constraint.',
      options: {
        a: 'Rise on the day the freeze lifts, backdated to July. Wins a promise he can sign. Goodwill +1, sets survives.',
        b: 'Swaps the written term for good intentions. Costly.',
        c: 'Near miss: holding your figure is a skill, but here it leaves him no way to say yes. Costly. Goodwill -1.',
        d: 'Near miss: useful to know, but the odds do not protect you; the wording does. Fine.',
      },
    },
    {
      tests: 'Committing only to what is signed, and keeping the alternative until then.',
      basis: 'METHOD.md stage 6 (keep the alternative until the letter is read); Malhotra rule 3.',
      why: 'Three near misses. B pleases Maya and costs you the alternative. C is a fair worry whose sum is in the note (about 7,500 behind by July, 10,000 a year ahead after). D starts with the Best sentence and then gives the deadline away.',
      options: {
        a: 'Yes, conditional on a signed letter a day before the deadline. Sets kept-alt, which the good endings need.',
        b: 'Near miss with a hidden cost: goodwill +1, but the other offer goes before anything is signed. Costly. Sets dropped, which decides the ending.',
        c: 'A fair worry. Fine: once signed, the sum favours staying. Goodwill -1, sets wobble.',
        d: 'Near miss: right idea, leaky wording. The second sentence tells Tom there is no rush. Costly, our call. Goodwill +1, sets no-rush.',
      },
    },
  ],
};
