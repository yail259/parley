// Design notes for Pay and work, lesson 3: "Is there another offer?" Internal. Rewritten as a branching scene, 1 December 2026.
// Moves are in file order (ask, retract, figure, letter, warn, date).
export default {
  lesson: 'Disclosing an outside offer, as a branching scene. METHOD.md 3.6: a real alternative and its real date are stated as information, with your own ask beside it. A denial or a hint opens the retract branch, where you can correct the record; repeating the lie ends the scene (the one early ending). Inflating the figure opens the letter branch, where Maya asks for proof. Trust tracks how far Maya can repeat you to Tom. This is practitioner advice; the evidence file supports neither early nor late disclosure as a finding. Every dishonest option is graded Costly by rule, and the scene always makes it cost something.',
  moves: [
    {
      tests: 'Answering a direct question about the offer truthfully and without a threat.',
      basis: 'METHOD.md 3.6; Getting to Yes (disclose a strong alternative; warn, do not threaten).',
      why: 'One question, four answers: true, false, evasive, true-as-threat. Honesty and tone are separate choices. C and D are near misses: a hint looks like discretion, and D is the Best answer with an ultimatum on the end.',
      options: {
        a: 'True, short, beside wanting to stay. Trust +1, sets disclosed.',
        b: 'A denial. Costly and not honest: sets denied and opens the retract branch, where it can be taken back.',
        c: 'Near miss, our call: holding something back can be fine (P8), but a hint reads as a bluff. Costly. Trust -1, opens the retract branch.',
        d: 'Near miss: the true fact, delivered as pressure (P9). Costly for the form only. Trust -1, sets disclosed and threat, which bars the great ending.',
      },
    },
    {
      tests: 'Taking back a denial or a dodge at the first chance.',
      basis: 'METHOD.md honesty rule; Malhotra rule 6; Getting to Yes (disclose a strong alternative).',
      why: 'A recovery branch. C is a near miss: nothing false, but a deadline with no reason; it skips the figure move. D is a near miss: the truth, as an auction. B is the one early ending.',
      options: {
        a: 'Corrects the record in plain words, with the wish to stay. Trust +1, sets disclosed. Rejoins at figure.',
        b: 'Lies again. Costly and not honest. Ends the scene on the hidden ending.',
        c: 'Near miss: declining without lying is allowed (P8), but a reasonless deadline reads as pressure. Fine, our call. Sets vague, skips to warn.',
        d: 'Near miss: discloses, but as "beat it" (P9). Costly. Trust -1, sets disclosed and cheap.',
      },
    },
    {
      tests: 'Giving the true figure with your own ask beside it.',
      basis: 'METHOD.md 3.6 (the cost of disclosure is that a figure just above it becomes the easy answer).',
      why: 'The real risk of naming 138 is being matched at 139. C and D are near misses: withholding (honest, but reads as a bluff) and the true figure with "beat that" in place of your ask. B opens the letter branch.',
      options: {
        a: 'True figure, then the ask restated. Trust +1, sets figure-out.',
        b: 'Inflated figure. Costly and not honest: sets fudged and leads to the letter branch.',
        c: 'Near miss: withholding is honest and allowed. Fine, our call: a hidden number can read as a bluff. Sets vague, which bars the great ending.',
        d: 'Near miss: true figure, but "beat that" replaces the ask of 148. Costly: sets cheap, which decides the ending.',
      },
    },
    {
      tests: 'Correcting a false figure before anyone checks it.',
      basis: 'METHOD.md honesty rule; Malhotra rule 6 (correct the record at the first chance).',
      why: 'Only reached after inflating the figure. B and D are near misses: an apology that never gives the true figure (the skill done badly), and an honest refusal that leaves the false figure standing. C is a second lie.',
      options: {
        a: 'Takes it back plainly. Best. Sets corrected, which avoids the caught ending (it still bars the great one).',
        b: 'Near miss, our call: owning up is the repair (P17), but without the true figure nothing she holds is usable. Costly. Trust -1, and fudged still stands.',
        c: 'Lies again and promises a letter that does not exist. Costly and not honest. Trust -1.',
        d: 'Near miss, our call: the words are true and declining is a skill, but the earlier false figure will now be repeated. Costly.',
      },
    },
    {
      tests: 'Saying what a no would mean, as a warning she can repeat.',
      basis: 'Getting Past No (warn, do not threaten); METHOD.md 3.6.',
      why: 'The brief says you have not decided, so "I would never leave" is checkably untrue. C and D are near misses: true but empty, and the right warning that ends by naming your floor.',
      options: {
        a: 'States a cost without a demand. Trust +1, sets warned (needed for the great ending).',
        b: 'Untrue reassurance. Costly and not honest: it hands back the only urgency. Sets no-clock.',
        c: 'Near miss: true. Fine: "undecided" gives Tom nothing to weigh.',
        d: 'Near miss: right first sentence, then the floor (METHOD 3.3). Costly. Sets cheap.',
      },
    },
    {
      tests: 'Giving the real deadline with margin, as a question.',
      basis: 'METHOD.md 3.6 (real date as information) and stage 6.',
      why: 'Dates get fudged as often as figures. C and D are near misses: the real date disowned, and a plan that rests on an extension not yet granted.',
      options: {
        a: 'Real date, asks for writing a day early. Sets clock, needed for the good and great endings.',
        b: 'An invented deadline. Costly and not honest: it forces the only answer available in time, which is no. Trust -1.',
        c: 'Near miss: the real date, then "do not let it rush you". Costly: she will not treat it as real. Sets no-clock.',
        d: 'Near miss: asking the other side for more time is sound (P16). Fine: the plan rests on time not yet granted.',
      },
    },
  ],
};
