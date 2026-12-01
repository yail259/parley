// Design notes for Bills and services, lesson 4 (boss): The install. Internal. Moves are in file order
// (cash, what, push, priya, mark, offer, again, dean).
export default {
  lesson: 'The boss of the bills topic: one afternoon that mixes every earlier skill. From lesson 3, ask what changed and use their own paper (the receipt) as the standard; from lessons 1 and 2, find who decides when the front line cannot, and do not stop at "I can\'t"; from all three, get it in writing. The counterparts are harder: an installer who adds to a fixed price, a supervisor who repeats policy and then changes his story, and the installer again mid-job. Six moves on every full path. Two meters: Leverage (your case with the store) decides whether Mark makes an offer or digs in; Dean\'s patience gates the best ending. The receipt wording is invented for the case; no legal claim is made beyond "Fair Trading is a real next step", as in lesson 2.',
  moves: [
    {
      tests: 'Asking what is extra before arguing about who pays.',
      basis: 'Getting to Yes (ask for the reasoning behind a position); lesson 3 of this topic.',
      why: 'Two near misses that are real skills at the wrong moment: B (the receipt, to the installer, before you know what is extra) and C (ring the store, with nothing to tell them). D is the one plain instinct. Anything but A opens the harder push move.',
      options: {
        a: 'One calm question. Best. Leverage +1. Goes to what.',
        b: 'Near miss, right skill at the wrong moment and person. Fine. Patience -1, sets receipt. Goes to push.',
        c: 'Near miss, right skill at the wrong moment, our call. Fine. Patience -1. Goes to push.',
        d: 'Calls it a rort. Costly. Patience -2. Goes to push.',
      },
    },
    {
      tests: 'Agreeing the work may be real while sending the price to the store.',
      basis: 'Getting to Yes (objective criteria; separate the people from the problem).',
      why: 'Dean has explained a real job. B is a defensible pick with a hidden cost (Dean likes it, you save a hundred, but you agree to pay cash for extras the store should price). C is the right instinct without the receipt. D is the plain instinct.',
      options: {
        a: 'Accepts the work is real and sends the price to the store under the receipt. Best. Leverage +1, sets receipt.',
        b: 'Near miss with a hidden cost, our call. Costly. Patience +1, sets paid-cash, which bars the great ending.',
        c: 'Near miss: "fair" with the receipt unused. Fine. Patience -1.',
        d: 'Takes his word and pays. Costly. Sets paid-cash.',
      },
    },
    {
      tests: 'Recovering after pushing back too early.',
      basis: 'Getting to Yes (interests); Getting Past No (step 5, via summary).',
      why: 'Only reached after a pushback at the first move. A recovery chance: say the shared want, then ask. B and D are real skills used at the wrong moment (a warning to the installer; asking for time without facts). C is the plain instinct, and Dean likes it.',
      options: {
        a: 'Names the shared want, then asks what is extra. Best. Leverage +1, patience +1.',
        b: 'Near miss, right skill at the wrong person. Fine. Patience -1, sets warned, which bars the great ending.',
        c: 'Caves and pays. Costly, though patience +1: the trap is that it ends the tension. Sets paid-cash.',
        d: 'Near miss, our call: buying time is a skill, but a job cannot be split and you still lack the facts. Fine. Patience -1.',
      },
    },
    {
      tests: 'Asking who signs off when the call centre cannot.',
      basis: 'Getting to Yes (ambiguous authority); 3-D Negotiation; lessons 1 and 2 of this topic.',
      why: '"I can\'t change what Dean charges" is true for Priya. B is the right standard to someone who cannot use it; D reaches the right person as a complaint. C is the plain instinct.',
      options: {
        a: 'Asks who signs off extras. Best. Goes to Mark.',
        b: 'Near miss: right standard, wrong person. Fine. Leverage +1 (the receipt is now on the call), patience -1, sets receipt.',
        c: 'Takes "I can\'t" as final. Costly. Leverage -1, patience -1; the lead-in shows Dean sending you back.',
        d: 'Near miss, the skill done badly. Costly, our call. Leverage -1, patience -1.',
      },
    },
    {
      tests: 'Answering a stated policy with their own paper.',
      basis: 'Getting to Yes (objective criteria); Getting Past No (step 5, via summary).',
      why: 'The first pushback from the supervisor. Two near misses: B warns before the standard; C says honestly what matters but has no standard, so he offers the slow route. D is the plain instinct. Routes by state: Leverage 2 or more goes to offer, otherwise to again, where Mark changes his story.',
      options: {
        a: 'Reads him his own receipt. Best. Leverage +1, sets receipt.',
        b: 'Near miss, right skill at the wrong moment. Fine. Sets warned.',
        c: 'Near miss: interests with no standard. Fine.',
        d: 'An accusation. Costly. Leverage -1.',
      },
    },
    {
      tests: 'Getting a fair offer in writing before the work starts.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'Only reached with a strong case. Mark offers a reasoned split. C holds past a fair offer; D splits with no reason. Both feel strong and leave nothing on paper. B is the plain instinct.',
      options: {
        a: 'Accepts and asks for the email to both of you. Best. Sets covered and written.',
        b: 'Accepts on a spoken yes. Costly. Sets covered.',
        c: 'Near miss, the skill done badly, our call: holding against an offer that has a reason. Fine. Patience -1, sets covered.',
        d: 'Near miss with a hidden cost: more money, no reason, no paper. Fine. Sets covered.',
      },
    },
    {
      tests: 'Questioning a rule that appears halfway through a call.',
      basis: 'Getting to Yes (ask for the reasoning; objective criteria); Getting Past No (step 3, via summary).',
      why: 'The second pushback: Mark changes his story from "contractors" to "job notes". Two near misses: B is a calm warning before the question; C asks who decides at the worst moment (head office, a week, Dean leaves). D is the plain instinct.',
      options: {
        a: 'Asks where the new rule is written. Best. Leverage +1, sets covered.',
        b: 'Near miss, right skill at the wrong moment. Fine. Sets warned; nothing is covered.',
        c: 'Near miss, right skill at the wrong moment, our call. Costly: sets escalated and ends on the next-week ending (the one early exit).',
        d: 'Lets the changed story stand. Costly. Sets paid-cash.',
      },
    },
    {
      tests: 'Holding the same standard when the price changes mid-job.',
      basis: 'Getting to Yes (objective criteria); the seven elements (commitment); lesson 3 of this topic.',
      why: 'The tradie changes the price once more, at the moment you are most tired. B is a quick, friendly split; C is the right question followed by cash. D is the plain instinct.',
      options: {
        a: 'Applies the same rule: the store prices it in writing. Best. Sets held, needed for the great ending.',
        b: 'Near miss: a deal, but cash with no reason or paper. Fine. Sets paid-more.',
        c: 'Near miss: the right question, then cash anyway. Fine. Patience -1, sets paid-more.',
        d: 'Drops the rule for the last extra. Costly. Sets paid-more.',
      },
    },
  ],
};
