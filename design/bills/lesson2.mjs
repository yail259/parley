// Design notes for Bills and services, lesson 2: "It's out of warranty." Internal. Moves are in file order
// (law, paid, system, handoff, grace, counter, paper).
export default {
  lesson: 'A faulty-goods claim at a store counter, as a branching scene. The standard is the consumer guarantee as the ACCC describes it (goods must last a reasonable time for what they cost; the store has to deal with it, not only the maker). Then authority (counter staff cannot decide), a clear ask, and paper. Taking the paid repair as the starting point opens a branch (paid); arguing with Ben or caving opens a hand-off branch (handoff); a vague or overreaching ask to Grace opens a harder offer (counter). Goodwill tracks how ready Ben and Grace are to help. No legal claim goes beyond the brief; the rest is our call on how counters work.',
  moves: [
    {
      tests: 'Moving from the warranty to the standard that applies.',
      basis: 'METHOD.md stage 3; Getting to Yes (objective criteria); ACCC consumer guarantees as stated in the brief.',
      why: 'Ben is right about the warranty. Two near misses: C has the right instinct with no standard; D has the right standard said as a put-down. B is the plain instinct.',
      options: {
        a: 'Moves to the law. Best. Sets law. Goes to system.',
        b: 'Takes his word and prices a paid repair. Costly. Opens the paid branch.',
        c: 'Near miss, right idea with no standard. Fine. Opens the paid branch, where he quotes the repair.',
        d: 'Near miss, the skill done badly, our call: the right standard as if it settles things, to someone who cannot decide. Fine. Goodwill -1, sets law.',
      },
    },
    {
      tests: 'Stopping before agreeing to pay, and bringing the standard in late.',
      basis: 'Getting to Yes (objective criteria); Getting to Yes (ambiguous authority).',
      why: 'Only reached if you did not bring the law at the start. A recovery chance. C and D are real skills used without the standard, so neither carries the reason the store should pay.',
      options: {
        a: 'Stops and names the law. Best. Sets law.',
        b: 'Books a paid repair. Costly. Sets paid-job and ends on the paidjob ending (the one early exit).',
        c: 'Near miss: questioning the limit with nothing behind it. Fine.',
        d: 'Near miss, right skill at the wrong moment: reaches the manager with no reason yet. Fine. Goes straight to grace without the law flag, which bars the great ending.',
      },
    },
    {
      tests: 'Asking who can decide when the first person cannot.',
      basis: 'Getting to Yes (ambiguous authority); 3-D Negotiation.',
      why: '"I can\'t override the system" is true. Three skills and one instinct: B is a fair warning said to the wrong person, C holds the right point against someone who cannot act. D is the plain instinct.',
      options: {
        a: 'Asks for the person who can decide. Best. Goes to grace.',
        b: 'Near miss, right skill at the wrong moment: a calm warning before you reach the decider. Fine. Goodwill -1, sets warned, which bars the great ending.',
        c: 'Near miss: holding the standard against someone who cannot act. Fine. Opens the handoff branch.',
        d: 'Lets the store pass it to the maker. Costly. Opens the handoff branch.',
      },
    },
    {
      tests: 'Keeping the problem with the store when staff point you to the maker.',
      basis: 'ACCC consumer guarantees as stated in the brief (the store has to deal with it, not only the maker); Getting to Yes (objective criteria).',
      why: 'Only reached after arguing with Ben or giving in. A recovery chance. B and D are real skills: B reaches the manager but leaves the hand-off standing, D warns before stating the rule. C is the plain instinct.',
      options: {
        a: 'Names the rule from the brief. Best. Sets law.',
        b: 'Near miss: the right person, but the hand-off is not answered. Fine, our call.',
        c: 'Vents. Costly. Goodwill -1: Grace hears "angry" first.',
        d: 'Near miss, right skill at the wrong moment: a warning before the rule. Fine. Goodwill -1, sets warned.',
      },
    },
    {
      tests: 'Making one clear ask, tied to the standard.',
      basis: 'METHOD.md stage 3; Getting to Yes (Question 7).',
      why: 'Grace can decide. Two near misses: C says honestly what matters but asks for nothing; B asks too high to defend. D is the dishonest instinct. Anything but A goes to the harder counter move.',
      options: {
        a: 'A free repair under the consumer guarantees. Best. Goodwill +1, sets free-repair. Goes to paper.',
        b: 'Near miss, our call: more than the law gives, so the fair ask gets harder. Costly. Goodwill -1.',
        c: 'Near miss, right skill at the wrong moment: interests before an ask, so she picks the offer. Fine.',
        d: 'An invented lawyer. Costly and not honest. Goodwill -2, sets bluffed, which bars the great ending.',
      },
    },
    {
      tests: 'Naming the standard again after a weaker offer.',
      basis: 'Getting to Yes (objective criteria; fair procedures); Getting Past No (step 5, via summary).',
      why: 'Grace offers assessment and fifty off. C is a defensible fair rule that hands the answer to an assessor; D is a real next step said as a threat. B is the plain instinct.',
      options: {
        a: 'Names the consumer guarantee repair. Best. Sets free-repair.',
        b: 'Takes fifty off. Costly. Sets half-off, which leads to the discount ending.',
        c: 'Near miss with a hidden cost, our call: a fair rule, but a maybe, not a yes. Fine. Sets fault-rule.',
        d: 'Near miss: Fair Trading is real, but this is a threat. Costly. Goodwill -1, sets warned and fault-rule.',
      },
    },
    {
      tests: 'Getting what was agreed onto the job sheet.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'A spoken yes at a busy counter. Two near misses that are real skills at the wrong moment: B (a loan) and C (timing). D is the plain instinct.',
      options: {
        a: 'Agreement and job number on paper. Best. Sets written.',
        b: 'Near miss: worth asking, but nothing on paper. Fine.',
        c: 'Near miss: a date to chase, but nothing on paper. Fine.',
        d: 'A spoken yes only. Costly.',
      },
    },
  ],
};
