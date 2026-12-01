// Design notes for Home and housemates, lesson 3 (boss): The landlord who changes his story. Internal. Moves are in file order (open, story, plumber, huddle, offer, door, late, close).
export default {
  lesson: 'The home boss. A lease renewal and a repair dispute in one talk, against a landlord who changes his story three times (the market, then his insurance; "I\'ll sort it", then "you should have waited"; then a daughter who might want the house). It mixes lesson 1 (ask, bring listings, trade, never say your limit) with lesson 2 (put the problem on the table, keep the housemates together, leave with something that holds). Leaving the plumber off at the open sends you to a harder late move; threatening to leave opens a repair move (door). Two meters: Greg\'s goodwill, and whether the house is behind you. Figures are invented for the exercise. The path is 6 or 7 moves except for the one early exit (caving in the huddle) and the bluff walk-out.',
  moves: [
    {
      tests: 'Putting every issue on the table before the first one is settled.',
      basis: 'Getting to Yes (Question 8; separate the people from the problem); METHOD.md stage 1 (P20); Malhotra rule 9 (raise issues together), as recorded in APPROACHES.md section 2.',
      why: 'No strawman: B and D are real skills from lesson 1 (ask where the number comes from, bring listings) that leave the plumber off the table, which sends the scene to the late move. C gets both issues out, as an accusation.',
      options: {
        a: 'Names both issues as things to sort today. Best. Sets both, which keeps the plumber on the main path.',
        b: 'Near miss: the lesson 1 question (P21), but the bill is left off. Fine, our call: the cost arrives later, in the late move.',
        c: 'Near miss: gets both issues out, as an accusation (P17). Costly. Goodwill -1, sets both.',
        d: 'Near miss: the right evidence (P1), leading with the rent alone. Fine. Sets listings; the bill slips off.',
      },
    },
    {
      tests: 'Answering "the market" with listings, and noticing the first story change.',
      basis: 'Getting to Yes (objective criteria); Program on Negotiation preparation checklist (do not name your floor).',
      why: 'Best wins the listings, and Greg\'s reply swaps "the market" for his insurance: the first story change, which the coach names. B is the skill done badly (questioning as a challenge). C and D are near misses a tired tenant really says.',
      options: {
        a: 'Two listings on a named street. Best. Sets listings.',
        b: 'Near miss: questioning his claim (P5) as a challenge. Costly. Goodwill -1.',
        c: 'Near miss: a midpoint inside your limit, with no reason and nothing back (P11). Costly. Sets split, which bars the great ending.',
        d: 'Near miss: honest about the house limit, which is the floor (P4). Costly. House -1, sets floor-out, which decides the ending.',
      },
    },
    {
      tests: 'Holding someone to their own written words when the story changes.',
      basis: 'Getting to Yes (objective criteria: a standard they cannot dispute); the seven elements (commitment).',
      why: 'Only reached if the bill was on the table at the open. Greg\'s second story change: "I\'ll sort it" becomes "you should have waited". His own text is the standard. D is the hidden-cost near miss: Greg likes the trade (goodwill +1) and gets both.',
      options: {
        a: 'Shows his text and the invoice. Best. Sets repaid.',
        b: 'Near miss: a fair question (P5) about the weekend instead of his promise. Fine. No repaid.',
        c: 'Halves a debt he owes in full (P11). Costly. Sets half.',
        d: 'Near miss, our call: trading (P12) a debt already owed for an unagreed rent. Costly. Goodwill +1, sets dropped-repair.',
      },
    },
    {
      tests: 'Keeping your own side together when a housemate wants to fold.',
      basis: 'Getting to Yes (interests; invent options for mutual gain); Getting to Yes (separate the people from the problem).',
      why: 'The lesson 2 skill inside the boss. Mia wants to stay put, Leo might leave: one clause meets both. C and D are near misses: the right figure said to the wrong person, and a true point that leaves Leo out. B is the one early exit.',
      options: {
        a: 'A twelve-month lease with Leo free to replace himself. Best. House +1, sets clause.',
        b: 'Caves to nine fifty (P24). Costly. Ends the scene on the full-price ending.',
        c: 'Near miss: holding the figure (P24) against your own housemate. Costly. House -1.',
        d: 'Near miss: says what matters (P21) in numbers Mia accepts, but leaves Leo\'s problem open. Fine. No clause.',
      },
    },
    {
      tests: 'Answering a pressure story with a deal the other side prefers.',
      basis: 'Getting to Yes (options for mutual gain; their alternative); Lax and Sebenius.',
      why: 'The third story change: a daughter and a deadline. Best removes his reason to hurry instead of disputing the story. B (ask what a vacancy costs) and C (buy time) are real skills that leave nine fifty as the only number. D goes to the door branch.',
      options: {
        a: 'Nine fifteen, twelve months, and a replacement he approves. Best. Goodwill +1, sets trade.',
        b: 'Near miss: the lesson 1 question (P22), answered, with no number after it. Fine.',
        c: 'Near miss: buying time (P16) that leaves the daughter story untested. Fine, our call.',
        d: 'A threat the house would not carry out (P9). Costly. Goodwill -2, house -1, goes to the door branch.',
      },
    },
    {
      tests: 'Recovering from your own threat.',
      basis: 'Getting Past No steps 1 and 2 (via summary); Getting to Yes (separate the people from the problem); Malhotra, rule 6.',
      why: 'Only reached after the threat. Three options, to keep the tree walkable. C is a near miss: a real skill (take a break) that leaves nine fifty standing. B is a bluff and ends the scene.',
      options: {
        a: 'Takes the threat back plainly and says you want to stay. Best. Goodwill +1.',
        b: 'Claims a place you do not have. Costly and not honest. Sets bluffed and ends the scene (no-place ending).',
        c: 'Near miss: stopping the meeting (P17) with nothing settled. Fine.',
      },
    },
    {
      tests: 'Raising a written debt late, when it feels awkward.',
      basis: 'Getting to Yes (objective criteria); Getting Past No step 5 (warn, do not threaten; via summary).',
      why: 'Only reached if the bill never made it onto the table at the open: the harder version of the plumber move. Three options, to keep the tree walkable. C is the near miss: a fair warning gets the money with a bruise. B is the plain instinct, which Greg likes.',
      options: {
        a: 'His own text, even late. Best. Sets repaid.',
        b: 'Lets it go because it feels late (P11). Costly. Goodwill +1, sets dropped-repair.',
        c: 'Near miss, our call: a calm warning about the tribunal (P9) is legitimate, but costs goodwill. Fine. Goodwill -1, sets repaid.',
      },
    },
    {
      tests: 'Getting the deal in writing from someone whose story keeps changing.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'Every option is a commitment habit. Only writing protects you from a fourth story. B (say it back) and C (a day) are good habits that leave the terms unwritten.',
      options: {
        a: 'Asks for the lease by email today with every term. Best. Sets written.',
        b: 'Near miss: says the deal back (P14) and shakes on it. Fine.',
        c: 'Near miss: a signing day (P14) with no terms to check first. Fine.',
        d: 'Trusts his word (P14). Costly: he said "I\'ll sort it" last time.',
      },
    },
  ],
};
