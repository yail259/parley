// Design notes for Home and rent, lesson 1: The rent increase. Internal.
export default {
  lesson: 'A rent rise passed on by an agent. Uses Getting to Yes end to end: ask for the reasoning behind the number, bring an objective standard, find the other side\'s interest (no empty flat), then trade across issues. Dollar figures and the letting-fee estimate are invented for the exercise.',
  moves: [
    {
      tests: 'Asking where the number comes from before reacting.',
      basis: 'Getting to Yes (reasoning behind a position); METHOD.md stage 5.',
      why: 'The brief says the owner decides, not the agent, so the first useful fact is whose number this is.',
      options: {
        a: 'Asks how she got to it. Wins the fact that it is the agent\'s advice, not the owner\'s need.',
        b: 'Agrees to 3,640 a year without a question. Costly: thirty above your own limit.',
        c: 'Snaps at the messenger. Costly: she is the one who speaks to the owner for you.',
        d: 'Polite request for a favour. Fine: no reason given, so nothing for her to take back.',
      },
    },
    {
      tests: 'Answering "the market has moved" with listings she can check.',
      basis: 'Getting to Yes (objective criteria).',
      why: '"The market" is a claim. The brief plants two comparable listings. B is Costly because 655 said first becomes the floor of the talk, five under your limit.',
      options: {
        a: 'Two listings on the same street. Wins a standard the number must answer to.',
        b: 'Opens near your limit with no reason. Costly: you will end above it.',
        c: 'True and worth something. Fine: it does not answer "the market".',
        d: 'Accepts the claim with evidence in hand. Costly: the listings stay in your pocket.',
      },
    },
    {
      tests: 'Showing what losing you would cost the other side.',
      basis: 'Getting to Yes (their interests; their alternative); Getting Past No step 4.',
      why: 'Best opens with "I\'d rather stay" so the question is not heard as a threat. Her reply adds the interest the last move uses: she hates an empty flat.',
      options: {
        a: 'Asks what replacing you costs. Wins about two thousand on her side of the sum.',
        b: 'Claims an approval you do not have. Costly and not honest: she goes to list the flat.',
        c: 'Repeats the listings. Fine: no new reason to move.',
        d: 'Offers above your own limit. Costly: and you offered it yourself.',
      },
    },
    {
      tests: 'Making an offer with something in it for the owner.',
      basis: 'Getting to Yes (options for mutual gain); METHOD.md stage 4.',
      why: 'B (645 with a reason) is a good line and is still only Fine: it gives the owner nothing. Best is five dollars dearer and signable. The coach warns about the eighteen-month lock-in.',
      options: {
        a: 'Lower rent for a longer lease. Wins an offer that meets her interest in no vacancy.',
        b: 'Fair figure with a standard. Fine: nothing in it for the owner, so she counters.',
        c: 'States your limit. Costly: that is the number she will ask for.',
        d: 'A threat you would rather not carry out. Costly: moving costs you 2,500.',
      },
    },
  ],
};
