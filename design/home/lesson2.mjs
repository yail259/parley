// Design notes for Home and housemates, lesson 2: The partner who never leaves. Internal. Moves are in file order (open, defend, bills, ganging, rule, close).
export default {
  lesson: 'A shared-house cost problem with people you will keep living with, as a branching scene. Getting to Yes end to end: separate the person (Ryan) from the problem (the bills), bring a standard she can check, agree a fair procedure before an amount, then fix a commitment. Calling it "rent" opens a repair branch (defend); bringing Leo in opens an honesty branch (ganging). Goodwill tracks whether Mia will sort it with you. Dollar figures are invented for the exercise.',
  moves: [
    {
      tests: 'Opening on the problem, not on the person.',
      basis: 'Getting to Yes (separate the people from the problem); METHOD.md stage 1 (P20).',
      why: 'Housemate talks go wrong at the first sentence. B is a near miss: the Best first clause, then the word "rent". D is a near miss: asking about her side, in a way that hides the topic.',
      options: {
        a: 'Fact plus a joint question. Wins a curious listener. Goodwill +1.',
        b: 'Near miss: the right fact, then "rent", a number-shaped word before the problem is agreed (P20). Costly. Goodwill -1, sets said-rent, goes to the defend branch.',
        c: 'Apologises it away (P24). Fine: no damage, but easy to dismiss. Our call.',
        d: 'Near miss, our call: asking about her side (P21) is a skill, but "is he moving in?" sounds like gossip and hides the bills. Fine.',
      },
    },
    {
      tests: 'Repairing after a word that stung, and getting back to the problem.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No steps 1 and 2 (via summary).',
      why: 'Only reached if you said "rent". She defends Ryan. B is a near miss: an apology with "if" and "but". C is a near miss with a hidden cost: Mia likes the groceries trade (goodwill up), but it has no number.',
      options: {
        a: 'Takes back the word with no "but" and returns to the bills. Best. Goodwill +1.',
        b: 'Near miss: an apology that is really a defence (P17). Fine.',
        c: 'Near miss: trading (P12) with nothing measurable in it. Costly though Mia likes it. Goodwill +1, sets groceries, which bars the great ending.',
        d: 'Piles on complaints (P1). Costly: it turns personal. Goodwill -1. The one plain instinct.',
      },
    },
    {
      tests: 'Answering "he barely uses anything" with a number she can check.',
      basis: 'Getting to Yes (objective criteria); Shell (one checkable reason).',
      why: 'Her claim is a guess, and the brief plants the bills. B is a near miss: the Best number, then Leo added behind it, which opens the ganging branch. C is Fine: "only fair" is reasonable, just unchecked.',
      options: {
        a: 'The bill, and an invite to look. Wins a standard. Sets bill-shown.',
        b: 'Near miss: the right number plus a weaker reason, Leo\'s view (P1). Costly: two against one. Goodwill -1, sets bill-shown and leo-named.',
        c: 'Near miss: fairness with no measure. Fine: true, but her opinion against yours.',
        d: 'Accepts the guess. Costly: the evidence stays in your pocket until the next day. Sets let-go, which bars the great ending.',
      },
    },
    {
      tests: 'Answering a direct question about a third party straight.',
      basis: 'Ethics first; Malhotra, rule 6 (answer straight); Getting to Yes (separate the people from the problem).',
      why: 'Only reached if you named Leo. Every option is something a sensible person might say. C (back to the problem) and D (a day with the house) are real skills at the wrong moment.',
      options: {
        a: 'Says yes, once, and why Leo did not raise it. Best. Goodwill +1.',
        b: 'Denies it. Costly and not honest. Sets denied, which decides the ending.',
        c: 'Near miss: back to the shared problem (P20), but it dodges a straight question. Fine, our call.',
        d: 'Near miss: fixing a day (P14) is the right end point, but now it sounds like a trial. Costly. Goodwill -1.',
      },
    },
    {
      tests: 'Agreeing a rule before an amount.',
      basis: 'Getting to Yes (fair procedures as objective criteria; options for mutual gain).',
      why: 'She rejects the word "rent", not the idea of paying. Best keeps bills and swaps the word, and a nights rule settles future months too. C is the near miss with a hidden cost: she likes it (goodwill +1) and the bill stays yours.',
      options: {
        a: 'Bills only, by nights stayed. Wins a rule both can apply. Goodwill +1, sets rule.',
        b: 'Near miss: fifty a month. Fine: money moves, but with no rule.',
        c: 'Near miss: a trade (P12) she likes that swaps money for unmeasured chores. Costly. Goodwill +1, no rule.',
        d: 'Drops everything. Costly: concedes bills when only rent was refused. Ends the scene on the dropped ending.',
      },
    },
    {
      tests: 'Leaving with a day and the whole house in it.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'Her request to tell Ryan herself is reasonable and Best accepts it. The fix is a date and Leo present. B (written) is a near miss: commitment without a date. C feels like taking charge, and is the costliest pick.',
      options: {
        a: 'Her way with Ryan, Sunday, Leo there. Wins a commitment that holds. Sets date.',
        b: 'Near miss: post it in the chat (P14). Fine: in writing, no day.',
        c: 'Near miss, our call: talking to Ryan directly feels clear, but goes round her (P22). Costly. Goodwill -2.',
        d: 'Whenever. Costly: house problems drift.',
      },
    },
  ],
};
