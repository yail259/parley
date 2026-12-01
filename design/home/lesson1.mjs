// Design notes for Home and rent, lesson 1: The rent increase. Internal. Moves are in file order (open, market, appraisal, floor, costs, bluff, offer, close).
export default {
  lesson: 'A rent rise passed on by an agent, as a branching scene. Uses Getting to Yes end to end: ask for the reasoning behind the number, bring an objective standard, find the other side\'s interest (no empty flat), then trade across issues and leave with a day. Saying your limit opens a side branch (floor); bringing listings before you know whose number it is opens another (appraisal); a bluff opens a repair move (bluff). Goodwill tracks whether Priya will argue for you to the owner. Dollar figures and the letting-fee estimate are invented for the exercise.',
  moves: [
    {
      tests: 'Asking where the number comes from before reacting.',
      basis: 'Getting to Yes (reasoning behind a position); METHOD.md stage 5.',
      why: 'The brief says the owner decides, not the agent, so the first useful fact is whose number this is. B and C are near misses: the right question with your limit leaked first, and the right evidence one move early.',
      options: {
        a: 'Asks how she got to it. Wins the fact that it is the agent\'s advice, not the owner\'s need. Sets her-number.',
        b: 'Near miss: the Best question, after saying your limit (P4). Costly. Sets floor-out, which opens the floor branch after the next move.',
        c: 'Near miss: listings are the right evidence, but shown before you know the number is hers, so she defends her own appraisal. Fine, our call. Sets listings and goes to the appraisal branch.',
        d: 'Snaps at the messenger. Costly: she speaks to the owner for you. Goodwill -1. The one plain instinct.',
      },
    },
    {
      tests: 'Answering "the market has moved" with listings she can check.',
      basis: 'Getting to Yes (objective criteria); Shell, Bargaining for Advantage (one checkable reason).',
      why: '"The market" is a claim. The brief plants two comparable listings. B is a near miss (the Best line padded with weak reasons) and D is a near miss (a true reason that does not answer the claim). If you said your limit at the open, the scene goes to the floor branch next.',
      options: {
        a: 'Two listings on the same street. Wins a standard the number must answer to. Sets listings.',
        b: 'Near miss: the listings plus weaker reasons (P1). Fine: the oven is easy to set aside. Sets listings.',
        c: 'Opens near your limit with no reason. Costly: the midpoint is over your limit. Sets split, which bars the great ending.',
        d: 'Near miss: true and worth something, but it does not answer "the market". Fine. No listings, so no great ending.',
      },
    },
    {
      tests: 'Keeping your standard alive when the other side disputes it, without a fight.',
      basis: 'Getting to Yes (objective criteria: agree the standard; fair procedures); Getting Past No (via summary).',
      why: 'Only reached if you showed listings first. Priya defends her appraisal. Best agrees how to compare rather than arguing which list is right. B is a near miss: holding your figure is a skill, but against her pride it costs goodwill.',
      options: {
        a: 'Asks for her comparisons and offers like for like. Wins five places compared, and her goodwill. Goodwill +1, sets listings.',
        b: 'Near miss: holds the figure but argues her judgement. Fine. Goodwill -1, sets listings.',
        c: 'Drops the listings at the first objection. Costly: no listings, so no great ending.',
        d: 'Near miss, our call: arguing from what someone else pays (P1) sounds like evidence but is a rumour she cannot discuss. Costly. Goodwill -1.',
      },
    },
    {
      tests: 'Recovering after saying your limit out loud.',
      basis: 'Program on Negotiation preparation checklist; Getting to Yes (trip wire).',
      why: 'Only reached if you said six sixty at the open. Priya offers to use it. Best takes it back plainly. C is a near miss: it bargains, but from your own limit. B ends the scene.',
      options: {
        a: 'Takes the number back and points to the street. Best. Sets nothing, so the floor-told flag stays off.',
        b: 'Accepts your own limit. Costly: ends the scene at once on the own-limit ending. Sets took-floor.',
        c: 'Near miss: bargains, but down from your limit. Fine. Sets floor-told, which decides the ending.',
        d: 'Near miss: a threat to move (P9) with six sixty still in her notes. Costly. Goodwill -1, sets floor-told.',
      },
    },
    {
      tests: 'Showing what losing you would cost the other side.',
      basis: 'Getting to Yes (their interests; their alternative); Getting Past No step 4 (via summary).',
      why: 'Best opens with "I\'d rather stay" so the question is not heard as a threat. B is the near miss: the same first words, then a leak of your own cost of moving. D is a skill (hold) that is only Fine here.',
      options: {
        a: 'Asks what replacing you costs. Wins about two thousand on her side of the sum. Goodwill +1, sets vacancy.',
        b: 'Near miss: says what matters (P21) and then what moving costs you, which tells her how far to push. Costly. Sets cost-leak, which bars the great ending.',
        c: 'Claims an approval you do not have. Costly and not honest. Goodwill -2, sets bluffed, which opens the bluff branch.',
        d: 'Near miss: holds the listings. Fine: no new reason for the owner to move.',
      },
    },
    {
      tests: 'Taking back a bluff at the first chance.',
      basis: 'Ethics first; Malhotra, rule 6.',
      why: 'Only reached after the bluff. Three skills and one instinct, and only correcting the record ends the lie. C and D are real skills (buy time, decline without lying) used where they keep a lie alive.',
      options: {
        a: 'Says it was not true and that you would rather stay. Best. Goodwill +1, sets corrected, which avoids the listed ending.',
        b: 'Covers the lie with another. Costly and not honest. Leads to the listed ending.',
        c: 'Near miss: buying time is a skill (P16), but here it keeps the lie standing. Costly.',
        d: 'Near miss: the right words for a real secret, used to hide a lie. Costly, our call, since the words themselves are true.',
      },
    },
    {
      tests: 'Making an offer with something in it for the owner.',
      basis: 'Getting to Yes (options for mutual gain); METHOD.md stage 4; Leonardelli and colleagues (packages).',
      why: 'B (645 with a reason) and D (two packages) are good habits and only Fine: B gives the owner nothing, and D offers a package you do not want. Best is five dollars dearer than B and signable. The coach warns about the eighteen-month lock-in.',
      options: {
        a: 'Lower rent for a longer lease. Wins an offer that meets her interest in no vacancy. Sets trade.',
        b: 'Near miss: fair figure with a standard. Fine: nothing in it for the owner, so she counters.',
        c: 'States your limit. Costly: that is the number she will ask for. Sets floor-told.',
        d: 'Near miss, our call: a choice of packages (P13) where one is worth less to you, so she picks the dearer. Fine.',
      },
    },
    {
      tests: 'Putting a day on "leave it with me".',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8); METHOD.md stage 6.',
      why: 'Every option sounds sensible. B is a good habit a step early. C is a real skill (a fair warning) that leaks a number.',
      options: {
        a: 'Asks when she speaks to the owner and books the day after. Wins a day with five weeks to spare. Sets date.',
        b: 'Near miss: read before you sign, when there is no lease yet. Fine.',
        c: 'Near miss: a calm warning (P9) with a number in it, so six fifty-five becomes the line. Costly. Sets floor-told.',
        d: 'Leaves the timing with her. Costly: the lease is running out.',
      },
    },
  ],
};
