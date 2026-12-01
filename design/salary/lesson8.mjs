// Design notes for Pay and work, lesson 8 (boss): The whole conversation. Internal. Written 1 December 2026.
// Moves are in file order (open, lowball, number, offer, proof, freeze, aside, package, letter).
export default {
  lesson: 'The boss lesson: every salary skill in one meeting, with the decider in the room. Opening (lesson 1), your number (2), the other offer (3), their number (4, the lowball branch), the package (5), "there\'s no budget" (6, the freeze and the aside) and the letter (7). Tom stalls, pushes back twice (the jump, then the freeze) and changes his story once (no money at all, then the title but no figure). The brief stands alone and assumes no earlier run. Two meters: Tom\'s trust decides the great and good endings; Maya\'s goodwill decides whether she offers the aside when Tom steps out. Several mistakes end the meeting early (one by `ends`, the rest by `to: end`, judged by state): a boss counterpart walks out, and the tree would otherwise pass the 5,000-path limit the linter walks. Grades follow the same sources as lessons 1 to 7.',
  moves: [
    {
      tests: 'Opening on the shared problem with a senior decider who wants it short.',
      basis: 'METHOD.md stage 1; Getting to Yes (separate the people from the problem; Questions 1 and 7).',
      why: 'As in lesson 1, but against Tom. B is allowed by the books but lands before anything is agreed; C is the Best opening with the offer tacked on. D opens the lowball branch.',
      options: {
        a: 'Fact, then a question he must answer. Trust +1, sets agreed (needed for the great ending).',
        b: 'Near miss: number first is allowed (METHOD 3.1). Fine: weaker only because nothing is agreed. Sets anchored.',
        c: 'Near miss: right first sentence, then the alternative too early (METHOD 3.6). Costly. Trust -1, goodwill -1, sets offer-out, which bars the great ending.',
        d: 'Asks for his figure first. Costly on the first-offer finding (METHOD 3.1). Leads to the lowball branch, which skips the number move.',
      },
    },
    {
      tests: 'Recovering when the decider names a low figure first.',
      basis: 'First-offer research (EVIDENCE.md section 3); Program on Negotiation on anchors; METHOD.md stage 3.',
      why: 'Only reached after letting Tom go first. B is a defensible option with a hidden cost: Tom likes the midpoint (trust +1). C is the right move half done. D is the one `ends` in the lesson.',
      options: {
        a: 'Reframes to a different job with a checkable range. Best. Trust +1, sets agreed and anchored.',
        b: 'Near miss with a hidden cost: splits from his number, below Halden (P11). Costly, though trust +1. Sets anchored-low, which bars the great ending.',
        c: 'Near miss: argues the job but leaves no figure. Fine. Sets agreed but not anchored.',
        d: 'Takes the review rise. Costly. Ends the scene on the settled ending.',
      },
    },
    {
      tests: 'Naming a figure with one reason the decider can check.',
      basis: 'METHOD.md stage 3 and 3.5; Getting to Yes Question 7.',
      why: 'As in lesson 2, with Tom listening. B is fine but has no room; D is the Best line plus the floor. C is the plain instinct, and it embarrasses Maya too.',
      options: {
        a: 'Range, then the middle. Above the 145 target, and he can check it. Trust +1, sets anchored.',
        b: 'Near miss: opens on the target with no reason. Fine. Sets at-target.',
        c: 'A colleague\'s pay is not a standard he can use. Costly. Trust -1, goodwill -1.',
        d: 'Near miss: the right figure, then the floor out loud to the decider (METHOD 3.3). Costly. Sets anchored and floor-out, which bars the great ending.',
      },
    },
    {
      tests: 'Disclosing the outside offer truthfully, with your own ask beside it, to the decider.',
      basis: 'METHOD.md 3.6; Getting to Yes (conditional disclosure); Malhotra rule 6.',
      why: 'As in lesson 3. C is true but trades your ask for "beat it"; D is honest but lets Tom fill in the figure. B opens the proof branch.',
      options: {
        a: 'True figure and date, with the wish to stay. Trust +1, sets offer-true.',
        b: 'Inflated figure. Costly and not honest: sets bluffed and leads to the proof branch.',
        c: 'Near miss: true, but "beat that" replaces the ask (P9). Costly. Sets cheap, which bars the great ending.',
        d: 'Near miss: declining without lying is allowed (P8), but Tom guesses the figure. Fine. Sets vague, which bars the great ending.',
      },
    },
    {
      tests: 'Correcting a false figure when the decider asks for proof.',
      basis: 'METHOD.md honesty rule; Malhotra rule 6 (correct the record at the first chance).',
      why: 'Only reached after inflating the offer. B and D are near misses: a half correction that still blurs the figure, and an honest refusal that leaves the false one standing. B and C end the meeting.',
      options: {
        a: 'Takes it back plainly. Best, though it costs trust (-1): being caught would cost more. Sets corrected.',
        b: 'Near miss, our call: true words and nearly a correction (P8), but the figure is still blurred. Costly. Trust -1, ends the meeting (caught ending, by state).',
        c: 'Lies again and promises a letter that does not exist. Costly and not honest. Goodwill -1, ends the meeting (caught ending).',
        d: 'Near miss, our call: honest refusal, but the earlier false figure stands and Tom now relies on it. Costly. Rejoins at freeze, still headed for the caught ending.',
      },
    },
    {
      tests: 'Testing a stated limit (the freeze) when the decider changes his story.',
      basis: 'METHOD.md stage 5; Malhotra (learn which constraints are firm); Getting to Yes (ask for the reasoning behind a position).',
      why: 'Tom only raises the freeze after hearing the whole case: his first push-back. C is a true, relevant point used as a trump, and it ends the meeting. D is the lesson 1 skill (another pot) at the wrong scale, since a freeze covers every pot. B, taking his word, leads to the aside if Maya is still warm.',
      options: {
        a: 'Asks what the freeze covers. Best: finds that titles are not frozen. Sets title-open.',
        b: 'Takes "nothing moves" as total. Costly. Leads to the aside if goodwill is 0 or more, else straight to the package.',
        c: 'Near miss: a true reason, set against his as if it wins (P21). Costly. Trust -1, sets walked, ends the meeting.',
        d: 'Near miss: finding other money is a real skill (P6), but the freeze covers every line. Fine, our call. Goes to the package.',
      },
    },
    {
      tests: 'Telling a pressured ally exactly what to fight for, when the decider is out of the room.',
      basis: 'Getting to Yes (interests: make your interests known); METHOD.md stage 5; Getting Past No (via summary).',
      why: 'Only reached after taking the freeze as total, and only if Maya\'s goodwill has held. A recovery chance. C is a real skill at the wrong moment; D gets the title opened but leaks the floor. B ends the meeting.',
      options: {
        a: 'One clear priority, and the question that finds the gap in the freeze. Goodwill +1, sets title-open.',
        b: 'Threatens to go past both of them (P22). Costly. Goodwill -1, sets walked, ends the meeting.',
        c: 'Near miss: asking about her side (P21) when she asked a direct question. Fine, our call.',
        d: 'Near miss: gives her the title to fight for, but "between us" reaches Tom (METHOD 3.3). Costly. Sets title-open and floor-out.',
      },
    },
    {
      tests: 'Turning "the title now, money later, no figure" into a conditional yes with a figure and a date.',
      basis: 'METHOD.md stage 4 and stage 5 (if the budget is shut, a dated contingent term); Malhotra rule 3; Lax and Sebenius.',
      why: 'Tom\'s second stall and his change of story: no figure. B is a defensible option with a hidden cost (Tom likes it, trust +1, and stands up). C is a real skill aimed at the wrong items. D refuses the part he can give. B and D end the meeting.',
      options: {
        a: 'Yes only to a figure and a date that survive a longer freeze. Trust +1, sets dated (needed for the good and great endings).',
        b: 'Near miss with a hidden cost: takes his word on July (P14). Costly, though trust +1. Sets no-figure and ends the meeting (loose ending).',
        c: 'Near miss: trading across issues (P12) is right, but for small things while the July figure stays open. Fine, our call. Sets no-figure.',
        d: 'All or nothing (P14). Costly. Trust -1, sets walked, ends the meeting.',
      },
    },
    {
      tests: 'Reading the letter against what was agreed, and fixing it before signing, with the alternative still open.',
      basis: 'METHOD.md stage 6 (figure, level, date on paper; keep the alternative until the letter is read); Getting to Yes (commitment).',
      why: 'As in lesson 7: the letter says "reviewed". B is the near miss of seeing the right words without reading them; C is a conditional yes that puts the figure in an email, not the letter. D drops Halden as well.',
      options: {
        a: 'Gets the line fixed before signing. Best. Sets fixed-letter, needed for the great ending.',
        b: 'Near miss: the right words are there, the right meaning is not (P15). Costly. Sets signed-vague, which leads to the loose ending.',
        c: 'Near miss: commits with a condition (P10), in writing, but outside the letter. Fine, our call. Sets email-only; the good ending is still open.',
        d: 'Drops the alternative before the letter is right (P15). Costly. Sets signed-vague and dropped-halden.',
      },
    },
  ],
};
