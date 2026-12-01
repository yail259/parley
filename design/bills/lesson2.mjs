// Design notes for Everyday services, lesson 2: "It's out of warranty." Internal.
export default {
  lesson: 'A consumer complaint where the strongest move is a published standard: the Australian Consumer Law consumer guarantees (acceptable quality, including lasting a reasonable time; the retailer must provide a remedy), as explained on the ACCC website. Getting to Yes on objective criteria and authority. The aim (a free repair) is kept to what the law plainly supports for a fault that can be fixed. Not legal advice; figures invented.',
  moves: [
    {
      tests: 'Moving from the warranty to the standard that applies.',
      basis: 'Getting to Yes (objective criteria); ACCC guidance on consumer guarantees.',
      why: 'The warranty is the store\'s frame. D is Fine: the right instinct (it should last) without the standard that makes it stick.',
      options: {
        a: 'Consumer law, calmly. Wins the right standard.',
        b: 'Accepts a paid repair. Costly: may pay for what is owed.',
        c: 'Anger. Costly: the desk falls back on policy.',
        d: 'Not fair. Fine: right instinct, no standard.',
      },
    },
    {
      tests: 'Finding who can decide.',
      basis: 'Getting to Yes (ambiguous authority); 3-D Negotiation (backward mapping).',
      why: 'Ben says he cannot override the system. Arguing with him (C) is right on the merits and still stuck, so Fine. Fair Trading is a real fallback but not a first move (B).',
      options: {
        a: 'Asks for the manager. Wins someone who can say yes.',
        b: 'Threatens Fair Trading and a review. Costly: hardens a person who cannot decide.',
        c: 'Repeats the law to Ben. Fine: true, wrong person.',
        d: 'Goes to the maker. Costly: lets the retailer off.',
      },
    },
    {
      tests: 'A clear ask, sized to the standard.',
      basis: 'Getting to Yes (Question 7: the most a neutral person would call fair); ACCC (repair for a fault that is not major).',
      why: 'Asking above the standard (B) and bluffing a lawyer (D) both cost credibility. C is Fine: polite, but invites the cheapest offer.',
      options: {
        a: 'Free repair under the guarantees. Wins a yes.',
        b: 'New better model. Costly: above the standard.',
        c: 'Whatever you can do. Fine: she offers fifty off.',
        d: 'Invented lawyer and refund. Costly and not honest.',
      },
    },
    {
      tests: 'Getting the agreement on paper.',
      basis: 'The seven elements (commitment).',
      why: 'Retail promises at the counter are lost by the time the invoice arrives. B (a loan laptop) is a fair ask, so Fine, but paper comes first.',
      options: {
        a: '"No charge" and a job number on the sheet. Wins proof.',
        b: 'Asks for a loan. Fine: worth asking, nothing on paper.',
        c: 'Two weeks or replacement. Costly: reopens the deal.',
        d: 'Thanks and leaves. Costly: only a spoken yes.',
      },
    },
  ],
};
