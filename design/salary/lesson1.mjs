// Design notes for Pay and work, lesson 1: The opening. Internal. Moves are in file order (open, hernum, budget, tom, offer, close).
export default {
  lesson: 'First half hour of a pay talk, as a branching scene. Follows METHOD.md stages 1 and 2: agree the problem, then explore process and people, before any figure. Asking for her number first opens a side branch (hernum); letting the offer out early opens another (offer). Goodwill tracks whether Maya will argue for you upstairs. The order is practitioner advice from Getting to Yes, not an experimental result.',
  moves: [
    {
      tests: 'Opening on the shared problem instead of a number, a leak, or a question about her number.',
      basis: 'METHOD.md stage 1; Getting to Yes (separate the people from the problem; Questions 1 and 7).',
      why: 'No strawman: every option is something a prepared person might say. B is a near miss: the Best opening with the offer tacked on. C is a decoy that sounds like "ask about their side" but asks for a price.',
      options: {
        a: 'Fact, then a question she must answer. Wins her agreement that the job changed. Goodwill +1.',
        b: 'Near miss. The right first sentence, then the alternative before anything is agreed (METHOD 3.6: disclose late and as information). Costly: the talk becomes about leaving. Goodwill -1, sets offer-out, which later opens the offer branch.',
        c: 'Asks for her figure first. Costly on the first-offer finding (METHOD 3.1). Leads to the hernum branch, where you can recover.',
        d: 'Number first is allowed by the books (METHOD 3.1). Fine: weaker only because nothing is agreed yet. Sets anchored-high.',
      },
    },
    {
      tests: 'Recovering when the other side has named a low figure first.',
      basis: 'First-offer research (EVIDENCE.md section 3); Program on Negotiation on anchors.',
      why: 'Only reached after letting her go first. Tests whether you can step off her anchor without arguing with it.',
      options: {
        a: 'Reframes from review rise to a different job, and puts your figure beside it. Best. Goodwill +1, sets anchored-high.',
        b: 'Splits from her number. Costly: the midpoint is ten under your goal. Sets anchored-low, which bars the great ending.',
        c: 'Accepts the review rise. Costly: ends the scene at once on the settled ending.',
        d: 'Near miss. The right move (argue the job) without a figure, so her 130 is still the only number. Fine.',
      },
    },
    {
      tests: 'Treating a stated limit as one route, not the end.',
      basis: 'METHOD.md stage 5; Malhotra (learn which constraints are firm).',
      why: 'She gives a true limit. Two near misses: questioning the limit as an accusation (B), and asking who decides one move early (D).',
      options: {
        a: 'Asks about other budgets without disputing hers. Wins the fact that Chris\'s salary is partly unspent. Sets found-money.',
        b: 'Near miss. Questioning the limit is right; making it about colleagues\' pay is not. Costly. Goodwill -1.',
        c: 'Offers to wait for the money unasked. Costly: a concession before any request (METHOD stage 4). Sets title-only.',
        d: 'Near miss, our call: asking who decides is a skill, but here it finds Tom before finding the money he would approve. Fine.',
      },
    },
    {
      tests: 'Finding out what the decider needs, when she asks "why you, why now?".',
      basis: 'METHOD.md stage 2 and stage 5; Getting to Yes (authority); Getting Past No step 4.',
      why: 'Three skills and one instinct. B and C are real skills used at the wrong moment, so "skill label = Best" never works. If the offer is out by now, the scene goes to the offer move.',
      options: {
        a: 'Answers "why you" in one clause, then asks what the decider needs. Wins the one-page spec. Goodwill +1, sets knows-page.',
        b: 'A real standard and part of what Tom wants. Fine, our call: it answers for Tom when asking would have got all three things.',
        c: 'Honest disclosure, calmly done (METHOD 3.6), but the brief says not today. Fine: the form is right, the timing is not. Sets offer-out.',
        d: 'Offers more work for a rise already earned. Costly on P19, though Maya likes it (goodwill +1): the trap is that it feels good.',
      },
    },
    {
      tests: 'Saying an alternative plainly once it is out.',
      basis: 'Getting to Yes (conditional disclosure); Getting Past No step 5 (via summary); Malhotra rule 6.',
      why: 'Only reached when the offer is out. The honest answer helps you here because the offer is lower than your ask.',
      options: {
        a: 'True figure and date with your ask beside it. Best. Goodwill +1.',
        b: 'A bluff she can check. Costly and not honest. Goodwill -2 and sets bluffed, which decides the ending.',
        c: 'Keeps the figure, gives the date, says nothing false. Fine.',
        d: 'Says the offer as a threat. Costly. Goodwill -1.',
      },
    },
    {
      tests: 'Putting a date on "leave it with me".',
      basis: 'METHOD.md stage 6; Getting to Yes (commitment).',
      why: 'Every option sounds reasonable. Only C gets a date without pressure. D is a near miss: it gets a date, as a demand.',
      options: {
        a: 'A good habit at the wrong moment. Fine: a record of today has no date in it.',
        b: 'Hands her the next step and its timing. Costly: she does not know about the ten days.',
        c: 'Asks when she sees him and books the day after. Wins a date a week inside the deadline. Sets date.',
        d: 'Near miss. Gets a day, but as a promise she cannot make. Fine. Goodwill -1, sets date.',
      },
    },
  ],
};
