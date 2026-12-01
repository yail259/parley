// Design notes for Bills and services, lesson 1: The renewal call. Internal.
export default {
  lesson: 'A price call to a service provider. Four Getting to Yes ideas in order: an objective standard (their own new-customer price), authority (the person who can say yes is another team), an honest alternative, and countering from your own figure. That retention teams have more room than front-line staff is common consumer advice, not a research finding; prices are invented.',
  moves: [
    {
      tests: 'Opening with a specific price and a reason.',
      basis: 'METHOD.md stage 3; Getting to Yes (objective criteria).',
      why: 'Vague asks get the smallest thing on the list. Options: specific with a standard, apologetic and vague, angry, or "what am I eligible for".',
      options: {
        a: 'Their own advertised price. Wins a talk about sixty-five, not about "a discount".',
        b: 'Apologises and tells her there is probably nothing she can do. Costly: she agrees.',
        c: 'A complaint, with no request in it. Costly: she logs it.',
        d: 'Polite and harmless. Fine: she picks what costs them least.',
      },
    },
    {
      tests: 'Asking who can say yes when the first person cannot.',
      basis: 'Getting to Yes (ambiguous authority); 3-D Negotiation.',
      why: '"I can\'t" is true for her. The skill is not arguing with it. D asks for authority too, but the wrong person, angrily.',
      options: {
        a: 'Accepts her limit and asks who can. Wins a transfer.',
        b: 'Hears "I can\'t" as "nobody can". Costly: still paying eighty-nine.',
        c: 'A fair point to someone who cannot act on it. Fine.',
        d: 'Demands her manager. Costly, our call: wrong team, and she stops helping.',
      },
    },
    {
      tests: 'Stating a real alternative plainly.',
      basis: 'METHOD.md 3.6; Getting to Yes (know and disclose your alternative).',
      why: 'The retention agent asks if you are leaving. Options: the true offer, an invented one, "not really", or a hint.',
      options: {
        a: 'True figure and wanting to stay. Wins two real prices for him to work against.',
        b: 'An offer too low to be real. Costly and not honest: he gives up.',
        c: 'Tells the retention team you are staying. Costly: no reason left to cut the price.',
        d: 'True but vague. Fine: nothing to match, so a small discount.',
      },
    },
    {
      tests: 'Countering from your own figure, not from theirs.',
      basis: 'METHOD.md stage 3 (counter from your own standard-backed figure).',
      why: 'His first offer is above your limit of seventy. Taking it is Costly here (unlike the selling lesson) because the brief says you would only stay at seventy or less.',
      options: {
        a: 'Returns to sixty-five and offers to sign today. Wins sixty-eight.',
        b: 'First offer, above your limit, with sixty-two elsewhere. Costly.',
        c: 'Splitting lands exactly on your limit. Fine: he had sixty-eight.',
        d: 'An ultimatum below what he can do. Costly: you get sixty-two and the switch you wanted to avoid.',
      },
    },
  ],
};
