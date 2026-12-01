// Design notes for Pay and work, lesson 4: Their number. Internal. Rewritten 30 November 2026.
export default {
  lesson: 'Responding to a first counter-offer. METHOD.md stage 5 (ask which limit and whose), section 3.2 (where no principled alternative exists, holding the standard-backed figure is the strong move), stage 3 and the split rule (split only between two figures each backed by a standard). This version was rewritten after blind readers said Maya was too helpful, Best was always the question, and kept mistakes cost nothing: she now resists each Best move, move 2 rewards holding with no question, and taking or folding to A$140,000 ends the scene.',
  moves: [
    {
      tests: 'Asking where their figure comes from before saying yes, no or a number.',
      basis: 'METHOD.md stage 5; Getting to Yes (ask for the reasoning behind a position).',
      why: 'A decent offer is the hardest moment to ask a question. She resists the question ("Does it matter?") so asking is shown to have a small social cost. Accepting ends the scene, because in life it would.',
      options: {
        a: 'Thanks her, then asks why 140. Wins the fact that 140 is the Senior ceiling, after mild resistance.',
        b: 'Takes fifteen thousand. Costly and it ends the scene: the title, which caps the money, never comes up.',
        c: 'Holding is sound in general. Fine here, our call: it comes before knowing why he stopped, so it is only repetition.',
        d: 'Calls her result an insult. Costly: she fought for it, and the question is still unasked.',
      },
    },
    {
      tests: 'Holding a standard-backed figure under social pressure, without a threat and without dodging.',
      basis: 'METHOD.md section 3.2: holding the standard-backed figure is the strong move when the only question left is how much; the coach should say plainly that this part is claiming.',
      why: 'Added to break the pattern "Best is the question". Here the question (D) is Fine and the plain statement is Best. The pressure is realistic: an ally warning that the decider is annoyed. Folding ends the scene.',
      options: {
        a: 'States the figure with its reason and stops. Wins her respect for the reason; she says it is hard to argue with.',
        b: 'Folds because Tom might be annoyed. Costly and it ends the scene: nothing about the case had changed.',
        c: 'Answers a warning with a threat. Costly: METHOD 3.6, the alternative is information, not a weapon.',
        d: 'Asking about his worry is usually Best. Fine here, our call: she asked a yes-or-no question and it was not answered.',
      },
    },
    {
      tests: 'Answering the decider\'s real worry (precedent) with a rule he can apply to others.',
      basis: 'Getting to Yes (objective criteria); Walton and McKersie (bargaining inside their side).',
      why: 'His worry is about other people, so the answer has to be a rule, not a plea. She says he will "still grumble", so the rule is shown as helpful, not magic.',
      options: {
        a: 'Offers "already doing the job" as the rule. Wins something Tom can say to the other two.',
        b: 'Dismisses a worry that is in the way. Costly: it stays in the way and cools the ally.',
        c: 'Drops the title to chase money the title controls. Costly: a concession that also blocks the goal.',
        d: 'True, but the other two would say the same. Fine: no rule, so no answer.',
      },
    },
    {
      tests: 'Turning a half-way offer into two dated steps in one letter.',
      basis: 'METHOD.md stage 4 (written dated step), stage 6, and the split rule in the stage 6 table.',
      why: '144 appears twice on purpose: as a final figure it is the split (Costly, B); as a first step with 148 dated behind it, it is Best (A). The coach note for A says so in one line.',
      options: {
        a: 'Both figures, both dates, one letter, before the deadline. Wins a second step that cannot drift.',
        b: 'Accepts halfway as the end. Costly by the split rule: only one of the two figures has a standard.',
        c: 'Turns a route to the full figure into an ultimatum. Costly: 144 now with 148 written beats 138 elsewhere.',
        d: 'Keeps the end figure and its month. Fine: he chooses the split, so most of it arrives late.',
      },
    },
  ],
};
