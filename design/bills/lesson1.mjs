// Design notes for Bills and services, lesson 1: The renewal call. Internal. Moves are in file order
// (ask, small, policy, sam, called, floor, counter, close).
export default {
  lesson: 'A price call to a service provider, as a branching scene. Four Getting to Yes ideas: an objective standard (their own new-customer price), authority (the person who can say yes is another team), an honest alternative, and countering from your own figure, then a written close. Letting Jo choose the offer opens a side branch (small); a bluff opens a repair branch (called); a leaked limit opens a harder price move (floor). Leverage tracks how much reason the provider has to cut the price. That retention teams have more room than front-line staff is common consumer advice, not a research finding; prices are invented.',
  moves: [
    {
      tests: 'Opening with a specific price and a reason.',
      basis: 'METHOD.md stage 3; Getting to Yes (objective criteria).',
      why: 'Vague asks get the smallest thing on the list. Two near misses: B is the Best line plus a leaked limit; C is a real skill (ask about their side) used where a figure was needed. D is the one plain instinct.',
      options: {
        a: 'Their own advertised price as the standard. Leverage +1, sets named-price. Goes to policy.',
        b: 'Near miss, right idea with leaky wording: the Best first sentence, then the limit (METHOD 3.1, P4). Costly: sets floor-out, which later sends the scene to the floor move, where seventy is on the account notes.',
        c: 'Near miss, right skill at the wrong moment: asking what is available hands her the choice, and she picks what costs least. Fine. Opens the small branch.',
        d: 'Plain instinct: apologising and asking for "anything". Costly. Leverage -1. Opens the small branch with the smallest discount.',
      },
    },
    {
      tests: 'Turning a small offer into a talk about price.',
      basis: 'Getting to Yes (objective criteria); METHOD.md stage 3.',
      why: 'Only reached after letting Jo choose. A recovery chance. B is a defensible pick with a hidden cost (take the extra and also ask); C is a real skill (question the limit) without a figure.',
      options: {
        a: 'Declines the extra and names the standard-backed price. Best. Leverage +1, sets named-price.',
        b: 'Near miss with a hidden cost, our call: the extra feels free, but an offer taken today makes the account look saved. Costly. Leverage -1, sets took-extra, which bars the great ending.',
        c: 'Near miss: questions the offer but names no price, so "lower" has no anchor. Fine.',
        d: 'Takes the first small offer and ends the call. Costly. Sets took-small and ends on the small ending (the one early exit).',
      },
    },
    {
      tests: 'Asking who can say yes when the first person cannot.',
      basis: 'Getting to Yes (ambiguous authority); 3-D Negotiation.',
      why: '"I can\'t" is true for her. Two near misses: B asks for authority but the wrong person, as a complaint; C is a fair point made to someone who cannot act. D is the plain instinct.',
      options: {
        a: 'Accepts her limit and asks who can. Best. Wins a transfer to retention.',
        b: 'Near miss, the skill done badly: escalation as a complaint. Costly, our call. Leverage -1: Sam opens on a complaint flag.',
        c: 'Near miss: fairness with no standard, to someone who cannot change policy. Fine: the cost is time, shown in the lead-in.',
        d: 'Takes "I can\'t" as "nobody can". Costly. Sets month-lost (a month more at $89), which bars the great ending; the lead-in shows you calling back.',
      },
    },
    {
      tests: 'Stating a real alternative plainly.',
      basis: 'METHOD.md 3.6; Getting to Yes (know and disclose your alternative).',
      why: 'The retention agent asks if you are leaving. D is the near miss: the true offer, then a sentence that says you will not use it. C is a true but vague near miss. B is the plain dishonest instinct. Routes by state: a bluff goes to called, a leaked limit to floor, else counter.',
      options: {
        a: 'True figure and wanting to stay. Best. Leverage +2, sets alt-real (needed for the great ending).',
        b: 'An offer too low to be real. Costly and not honest. Leverage -1, sets bluffed, which opens the called branch and the bluffed ending unless taken back.',
        c: 'True but vague. Fine: nothing to match. Leverage +1.',
        d: 'Near miss, right idea with leaky wording, our call: calling the switch a hassle withdraws the alternative. Costly. Sets hassle, which bars the great ending and shows in the counter lead-in.',
      },
    },
    {
      tests: 'Taking back an untrue claim when it is questioned.',
      basis: 'Ethics first; Malhotra, rule 6; METHOD.md P8.',
      why: 'Only reached after the bluff. The near misses are C (sounds like keeping details private but leaves the fifty standing) and D (drops the bluff without owning it, and asks for his ceiling). B is the plain instinct.',
      options: {
        a: 'Says it was overstated and gives the real figure. Best. Leverage +2, sets corrected, which avoids the bluffed ending.',
        b: 'A second lie. Costly and not honest. Leverage -1; the bluffed ending follows.',
        c: 'Near miss: no new lie, but the false figure stays. Costly; the bluffed ending follows.',
        d: 'Near miss: lets the fifty go (sets dropped-bluff, avoiding the bluffed ending) but asks for his ceiling instead of naming a figure. Fine, our call.',
      },
    },
    {
      tests: 'Recovering when your limit is already on the account notes.',
      basis: 'Program on Negotiation preparation checklist (P4); first-offer research (EVIDENCE.md section 3).',
      why: 'Only reached when the limit leaked at the start. The consequence: even the Best line gets sixty-nine, not sixty-eight, so the great ending is out of reach. C and D are real skills that fail because the note outranks them.',
      options: {
        a: 'Owns the note as a limit, goes back to sixty-five. Best. Sets in-limit; wins sixty-nine.',
        b: 'Takes the limit as the price. Costly. Sets in-limit.',
        c: 'Near miss, right skill at the wrong moment: the alternative cannot pull below a limit he already has. Fine. Sets in-limit.',
        d: 'Near miss: the right figure, but the note is never dealt with. Fine. Sets in-limit.',
      },
    },
    {
      tests: 'Countering from your own figure, not from theirs.',
      basis: 'METHOD.md stage 3 (counter from your own standard-backed figure).',
      why: 'His first offer is above your limit of seventy. Taking it is Costly here because the brief says you would only stay at seventy or less. Two near misses: C splits to your limit, D uses the true alternative as an auction.',
      options: {
        a: 'Returns to sixty-five and offers to sign today. Best. Sets price-68 and in-limit.',
        b: 'First offer, above your limit, with sixty-two elsewhere. Costly. Sets price-75, which leads to the over ending.',
        c: 'Near miss: splitting from his number lands exactly on your limit. Fine. Sets in-limit.',
        d: 'Near miss, the skill done badly, our call: a true offer used to make him bid. Fine. Sets in-limit.',
      },
    },
    {
      tests: 'Getting a phone price in writing before hanging up.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'The price is agreed. C is a good habit at the wrong moment (checks fees, gets nothing in writing). D is a defensible extra with a hidden cost. B is the plain instinct.',
      options: {
        a: 'Asks for the price and end date by email. Best. Sets written.',
        b: 'Only a spoken price. Costly.',
        c: 'Near miss: the right check, but still only spoken. Fine.',
        d: 'Near miss with a hidden cost, our call: a free trial that starts charging. Costly. Sets trial, which bars the great ending.',
      },
    },
  ],
};
