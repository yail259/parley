// Design notes for Partners and family, lesson 1: Whose family for Christmas? Internal.
// Moves are in file order (open, contest, quiet, must, mum, hurt, tell).
export default {
  lesson: 'The classic interests-not-positions case, as a branching scene: two positions ("yours" and "mine") hide two small interests (a sister home from London, a ninety-one-year-old gran at lunch) that fit together. Getting to Yes on interests and options; a choice of packages so the partner owns the plan; say the deal back to close. Warmth tracks how Alex feels about you and the plan, because in a couple the relationship is half of what is at stake. Turning it into a fight opens a repair branch (contest); giving Gran away unspoken opens a second-chance branch (quiet); waving her mum away opens another (hurt). The great ending needs both interests found, a plan for both, the plan said back, no over-promise and warmth of at least 2: two of 1396 paths reach it.',
  moves: [
    {
      tests: 'Asking what is behind their position before defending yours.',
      basis: 'Getting to Yes (interests behind positions: ask why).',
      why: 'Alex opens with a turn-taking rule, which is a fair standard, so arguing it is weak and agreeing to it is a trap. B and C are near misses: B is your real interest played as a trump; C is a real skill (a fair rule) that gives away Gran. D is the one plain instinct.',
      options: {
        a: 'Asks what matters. Wins the sister from London. Warmth +1, sets heard-alex, goes to must.',
        b: 'Near miss, right reason at the wrong moment: Gran as a trump card makes it a contest. Fine, our call. Warmth -1, opens the contest branch.',
        c: 'Near miss, a defensible option with a hidden cost: "agree a fair rule" is a skill, and Alex likes it (warmth +1), but it gives up Gran\'s lunch unspoken. Costly, our call. Sets agreed-fast, opens the quiet branch.',
        d: 'Blames her mum. Costly: Alex defends her family. Warmth -2, opens the contest branch.',
      },
    },
    {
      tests: 'Repairing quickly when a family talk turns into a contest.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No (steps 1 and 2, via summary).',
      why: 'Only reached after a trump card or a dig. Two skills are used as near misses: the right question asked as a jab (B), and a pause that repairs nothing (D). Every pick rejoins at must; only A and B learn about the sister.',
      options: {
        a: 'Owns it plainly, then asks. Best. Warmth +1, sets heard-alex. The only route from here that keeps the great ending open.',
        b: 'Near miss, the skill done badly: the right question as a challenge. Costly. Warmth -1, sets heard-alex.',
        c: 'Explains instead of owning it. Costly. Warmth -1; the sister stays unknown.',
        d: 'Near miss, a real skill with a cost: taking a break stops the slide but repairs nothing and learns nothing. Fine, our call.',
      },
    },
    {
      tests: 'Taking a second chance to say what matters after giving it away.',
      basis: 'Getting to Yes (interests: make yours come alive).',
      why: 'Reached after agreeing to her family too fast (open C) or handing her the decision (must D). Alex notices and asks. C is a near miss (the lunch named, then shrunk); D is a near miss (a real skill, keeping your word, used to keep a hasty yes). Only A and C rejoin the planning move; B and D go straight to the close with Gran lost.',
      options: {
        a: 'Names the lunch as the one must. Best. Sets said-gran, goes to mum.',
        b: 'Pushes her question away. Costly. Warmth -1, sets gave-up-gran, goes to tell.',
        c: 'Near miss, right idea with leaky wording: the lunch is said, but as a silly favour. Fine. Sets said-gran, goes to mum.',
        d: 'Near miss, a defensible option with a hidden cost: Alex is grateful (warmth +1) but Gran is gone. Costly, our call. Sets gave-up-gran, goes to tell.',
      },
    },
    {
      tests: 'Saying your one must, and what you can give up.',
      basis: 'Getting to Yes (make your interests come alive; what you can trade).',
      why: 'Best shrinks the problem from "the day" to "the lunch". B looks fair but fails on the four-hour drive in the brief. C is the right reason with an oversized ask. D hands Alex the decision and opens the quiet branch.',
      options: {
        a: 'Gran\'s lunch, flexible on the rest. Wins a smaller problem. Warmth +1, sets said-gran.',
        b: 'Near miss, looks fair with a hidden cost: half a day each means four hours in the car on the day. Costly. Warmth -1; Gran is never named.',
        c: 'Near miss, right reason, wrong size: asks for the whole day. Fine. Warmth -1, sets said-gran.',
        d: 'You decide. Costly: Alex decides without your must. Warmth -1, goes to quiet.',
      },
    },
    {
      tests: 'Offering options that meet both interests, including a third party\'s (her mum\'s).',
      basis: 'Getting to Yes (invent options for mutual gain); Leonardelli and colleagues (packages).',
      why: 'Her mum wanting the day is a third interest. Two packages both keep the lunch and give her mum days. C is a real trade that costs Alex more than needed. D is generous, and Alex likes it, which is the trap. B opens the hurt branch.',
      options: {
        a: 'Two packages. Wins a plan Alex chooses. Warmth +1, sets plan-both.',
        b: 'Dismisses her mum. Costly. Warmth -2, goes to hurt.',
        c: 'Near miss, a real skill at too high a price: this year for next year. Fine. Sets two-in-row.',
        d: 'Near miss, a defensible option with a hidden cost: Alex is grateful (warmth +1) but the one must is gone. Costly. Sets gave-up-gran.',
      },
    },
    {
      tests: 'Repairing after dismissing their problem, and still getting to a plan.',
      basis: 'Getting to Yes (separate the people from the problem; Question 8); Getting Past No (step 2, via summary).',
      why: 'Only reached after waving her mum away. C is a near miss: the Best plan from the move before, offered without the sorry. D gives in to end the fight. Warmth from mum B (-2) means even the Best pick here cannot reach the great ending.',
      options: {
        a: 'Sorry with no "but", then the plan. Best. Warmth +1, sets plan-both.',
        b: 'Argues what you meant. Costly. Warmth -1; no plan is set, so this leads to the fallback ending.',
        c: 'Near miss, the right skill without the repair. Fine, our call. Sets plan-both, no warmth back.',
        d: 'Gives up Gran to end the fight. Costly. Warmth -1, sets gave-up-gran.',
      },
    },
    {
      tests: 'Saying the plan back, and each telling their own family.',
      basis: 'Getting to Yes (Question 8); the seven elements (commitment).',
      why: 'Family plans fail in the retelling. Two near misses: B is kind and wrong (her family, her call); D is the over-promise Alex loves (warmth +1) that bars the great ending.',
      options: {
        a: 'Each rings their own, plan said aloud first. Best. Sets said-back.',
        b: 'Near miss, a kind offer with a hidden cost: her mum may think Alex hid. Costly, our call. Warmth -1.',
        c: 'Let me know. Fine: no harm, plan never said back.',
        d: 'Near miss, a defensible option with a hidden cost: an over-promise to soften the call. Costly, not honest. Warmth +1, sets over-promised.',
      },
    },
  ],
};
