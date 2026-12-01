// Design notes for Everyday services, lesson 3: The quote was $800. Internal.
export default {
  lesson: 'A bill over a written quote, from a tradesperson you want to hire again. The quote\'s own words ("extra work by agreement") are the standard. Getting to Yes: ask for the reasoning, use objective criteria, separate the person from the problem, then trade across issues (cash today, future work). Figures invented; not legal advice.',
  moves: [
    {
      tests: 'Asking what changed before reacting to a bill.',
      basis: 'Getting to Yes (ask for the reasoning behind a position); P5.',
      why: 'B pays at once and ends the scene, the common real outcome. D is Fine: the quote is right but used without first hearing his side.',
      options: {
        a: 'What changed? Wins the reason for the extra.',
        b: 'Pays. Costly: ends the scene at $1,400.',
        c: 'Accuses. Costly: he defends his work.',
        d: 'Waves the quote. Fine: right paper, no question.',
      },
    },
    {
      tests: 'Using the other side\'s own document as the standard.',
      basis: 'Getting to Yes (objective criteria).',
      why: 'He argues value (the flood). Best argues process, from his own quote, which he accepts. C is Fine: fairness without the clause.',
      options: {
        a: 'Points to "extra work by agreement". Wins his admission.',
        b: 'Sneers at the favour. Costly: makes an enemy.',
        c: 'Not fair. Fine: true, unanchored.',
        d: 'Concedes. Costly: gives up the clause.',
      },
    },
    {
      tests: 'A settlement with a reason and something in it for him.',
      basis: 'Getting to Yes (options for mutual gain); Lax and Sebenius (trade across issues).',
      why: 'Quote plus parts pays for what you got. Cash today and the bathroom job matter to him. B (the middle) is Fine: no harm, no reason. C and D are the two extremes.',
      options: {
        a: 'Quote plus parts, today, plus future work. Wins a reasoned deal he likes.',
        b: 'Split the middle. Fine: a deal without a reason.',
        c: 'Quote only. Costly: a dispute over real work.',
        d: 'You decide. Costly: he picks the number.',
      },
    },
    {
      tests: 'Making the invoice match the deal.',
      basis: 'The seven elements (commitment).',
      why: 'A changed price must be on the invoice or a reminder follows. D reopens trust; C is harmless but misses the point.',
      options: {
        a: 'Invoice changed and marked paid. Wins proof.',
        b: 'Pays on the old invoice. Costly: your word against his.',
        c: 'Asks about a tap. Fine: harmless, invoice unfixed.',
        d: 'Hints it might not stick. Costly: sours the next job.',
      },
    },
  ],
};
