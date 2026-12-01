// Design notes for Pay and work, lesson 1: The opening. Internal.
export default {
  lesson: 'First two minutes of a pay talk. Follows METHOD.md stages 1 and 2: agree the problem, then explore process and people, before any figure. The order is practitioner advice from Getting to Yes, not an experimental result.',
  moves: [
    {
      tests: 'Opening on the shared problem instead of a number, a complaint or a question about her number.',
      basis: 'METHOD.md stage 1; Getting to Yes (separate the people from the problem; Questions 1 and 7).',
      why: 'The four options are the four commonest openings: complain, ask, state the problem, hand her the pen. D is a decoy that looks like "ask about her side" but asks for a price.',
      options: {
        a: 'Venting moves the topic to her mistake. Costly because she then works on the missed review, not the changed job.',
        b: 'Number first is allowed by the books (METHOD 3.1 grades it defensible). Fine: weaker here only because nothing is agreed yet.',
        c: 'Fact, then a question she must answer. Wins her agreement that the job changed, which every later move leans on.',
        d: 'Asking what she could do invites her figure first. Costly on the first-offer finding (METHOD 3.1): her 3.5% becomes the anchor.',
      },
    },
    {
      tests: 'Treating a stated limit as one route, not the end.',
      basis: 'METHOD.md stage 5; Malhotra (learn which constraints are firm).',
      why: 'She gives a true limit. The options are: accept it, look past it, pay to get round it, or argue with it.',
      options: {
        a: 'Accepting the first no ends the talk for nine months. Costly: nothing asked, nothing learned.',
        b: 'Asks about other budgets without disputing hers. Wins the fact that Chris\'s salary is partly unspent.',
        c: 'Offers to wait for the money unasked. Costly: a concession before any request (METHOD stage 4: every move buys something).',
        d: 'True and she agrees, but it has no standard and nothing she can act on. Fine: no harm, no progress.',
      },
    },
    {
      tests: 'Finding out who decides and what they need, when she asks "why you, why now?".',
      basis: 'METHOD.md stage 2 and stage 5; Getting to Yes (authority); Getting Past No step 4.',
      why: 'Her question invites four instincts: buy it with work, prove it, threaten, or ask what the decider needs. B is a skill used a beat too early, to stop "skill label = Best".',
      options: {
        a: 'Offers more work for a rise already earned. Costly: she accepts the work, not the rise.',
        b: 'A real standard and part of what Tom wants. Fine, our call: it answers for Tom when asking would have got all three things.',
        c: 'The offer is useful; the ultimatum is not (METHOD 3.6: state the alternative as information). Costly for the form, not the fact.',
        d: 'Answers "why you" in one clause, then asks what the decider needs. Wins the one-page spec.',
      },
    },
    {
      tests: 'Putting a date on "leave it with me".',
      basis: 'METHOD.md stage 6; Getting to Yes (commitment).',
      why: 'Three of the four sound helpful. Only one fixes when you hear back, and the brief gives a ten-day clock to make that matter.',
      options: {
        a: 'A good habit at the wrong moment. Fine: a record of today has no date in it.',
        b: 'Hands her the next step and its timing. Costly because she does not know about the ten days.',
        c: 'Asks when she sees him and books the day after. Wins a date a week inside the deadline.',
        d: 'A fair ask raised at the door. Fine on Malhotra rule 9 (raise everything together): no harm, still no date.',
      },
    },
  ],
};
