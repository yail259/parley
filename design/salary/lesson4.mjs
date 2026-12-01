// Design notes for Pay and work, lesson 4: Their number. Internal. Rewritten 30 November 2026; rewritten as a branching scene, 1 December 2026.
// Moves are in file order (offer, cooled, push, worry, notitle, steps).
export default {
  lesson: 'Responding to a first counter-offer, as a branching scene. METHOD.md stage 5 (ask which limit and whose), section 3.2 (where no principled alternative exists, holding the standard-backed figure is the strong move), stage 3 and the split rule (split only between two figures each backed by a standard). Questioning her number as an accusation opens the cooled branch (repair); offering to drop the title opens the notitle branch, where two picks end the scene as a Senior. Taking the first number is the one early ending. Goodwill tracks whether Maya will go back to Tom. Maya still resists each Best move, as in the 30 November rewrite.',
  moves: [
    {
      tests: 'Asking where their figure comes from before saying yes, no or a number.',
      basis: 'METHOD.md stage 5; Getting to Yes (ask for the reasoning behind a position).',
      why: 'A decent offer is the hardest moment to ask a question. C and D are near misses: holding (right skill, too early) and questioning the limit as an accusation (the skill done badly).',
      options: {
        a: 'Thanks her, then asks why 140. Sets knows-cap (needed for the great ending), after mild resistance.',
        b: 'Takes fifteen thousand. Costly and the one early ending (settled): the title, which caps the money, never comes up.',
        c: 'Near miss: holding is sound in general (METHOD 3.2). Fine here, our call: it comes before knowing why he stopped, so it is only repetition.',
        d: 'Near miss: questioning the limit is the skill (P5), but as an accusation it lands on the person who fought for the number. Costly. Goodwill -1, opens the cooled branch.',
      },
    },
    {
      tests: 'Repairing with the ally after an accusation, and still getting the reason.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No step 1 (via summary).',
      why: 'Only reached after the accusation. C and D are near misses: an apology that praises the number you must move, and a break that never learns the reason.',
      options: {
        a: 'Plain sorry, then the same question kindly. Goodwill +1, sets knows-cap.',
        b: 'Moves the blame to Tom. Costly. Goodwill -1.',
        c: 'Near miss: mends things (goodwill +1) but calls 140 a good number (P24). Fine, sets soft, which bars the great ending.',
        d: 'Near miss: a break is a real skill (P17), but the reason for 140 is never learned. Fine, our call.',
      },
    },
    {
      tests: 'Holding a standard-backed figure under social pressure, without a threat and without dodging.',
      basis: 'METHOD.md section 3.2: holding the standard-backed figure is the strong move when the only question left is how much.',
      why: 'Here the question (D) is Fine and the plain statement is Best, so "Best is the question" never works. B is a defensible option with a hidden cost: Maya and Tom like it (goodwill +1), but it parks the title.',
      options: {
        a: 'States the figure with its reason and stops. Sets held.',
        b: 'Near miss with a hidden cost: says yes now and parks the title until June (P11). Costly. Goodwill +1, sets title-later, which bars the great ending.',
        c: 'Answers a warning with a threat. Costly: METHOD 3.6, the alternative is information, not a weapon. Goodwill -1, sets threat.',
        d: 'Near miss: asking about his worry is usually Best. Fine here, our call: she asked a yes-or-no question and it was not answered.',
      },
    },
    {
      tests: 'Answering the decider\'s real worry (precedent) with a rule he can apply to others.',
      basis: 'Getting to Yes (objective criteria); Walton and McKersie (bargaining inside their side).',
      why: 'His worry is about other people, so the answer has to be a rule, not a plea. C is a defensible-sounding trade (drop the hard part) that opens the notitle branch. D is a real skill aimed at the wrong worry.',
      options: {
        a: 'Offers "already doing the job" as the rule. Goodwill +1, sets rule (needed for the great ending).',
        b: 'Dismisses a worry that is in the way. Costly: it stays in the way and cools the ally. Goodwill -1.',
        c: 'Near miss: sounds like a fair trade, but drops the title that controls the money. Costly. Sets offered-title and opens the notitle branch.',
        d: 'Near miss: helping her make the case (P22) is right, but a note about you does not answer a worry about others. Fine.',
      },
    },
    {
      tests: 'Walking back a concession once you learn what it cost.',
      basis: 'METHOD.md stage 5 (which limit, whose); Getting to Yes (interests: the title carries the pay band).',
      why: 'Only reached after offering up the title. A recovery chance. B and D end the scene as a Senior. C is a near miss that gets back to the title the long way round.',
      options: {
        a: 'Puts the title back and says why. Best. Sets kept-title, rejoins at steps.',
        b: 'Trades the title for a one-off bonus. Costly. Sets senior and ends the scene (to end) on the senior ending.',
        c: 'Near miss: asking who decides (P7) finds that only the title lifts the cap. Fine, our call. Sets kept-title, rejoins at steps.',
        d: 'Near miss: a conditional yes is the right shape (P10), on the wrong condition. Costly. Sets senior and ends the scene.',
      },
    },
    {
      tests: 'Turning a half-way offer into two dated steps in one letter.',
      basis: 'METHOD.md stage 4 (written dated step), stage 6, and the split rule in the stage 6 table.',
      why: '144 appears twice on purpose: as a final figure it is the split (Costly, B); as a first step with 148 dated behind it, it is Best (A). B is a near miss Maya likes (goodwill +1); D keeps the figure but not the dates.',
      options: {
        a: 'Both figures, both dates, one letter, before the deadline. Sets dated, needed for the good and great endings.',
        b: 'Near miss: halfway sounds fair (goodwill +1), but only one of the two figures has a standard. Costly by the split rule. Sets split.',
        c: 'Turns a route to the full figure into an ultimatum. Costly: 144 now with 148 written beats 138 elsewhere. Goodwill -1, sets ultimatum, which decides the ending.',
        d: 'Near miss: keeps the end figure and its month. Fine: he chooses the split, so most of it arrives late.',
      },
    },
  ],
};
