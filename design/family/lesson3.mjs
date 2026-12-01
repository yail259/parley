// Design notes for Partners and family, lesson 3 (boss): Mum turns seventy. Internal.
// Moves are in file order (open, need, past, stretch, shift, guilt, packages, jobs, close).
export default {
  lesson: 'The family boss. One phone call mixes every family skill: ask what the day is for (lesson 1), say what matters to you (lesson 1), hear the need under the guilt and say no with a plan (lesson 2), widen the options (lesson 2), offer packages and say it back (lesson 1). Mum is harder than Alex or Dad: she guilt-trips (Dad "never said no"), brings up the past (last year\'s missed birthday), and changes the ask (from your backyard to her place with your food and a speech). Two meters, because family stakes are double: Warmth (how Mum feels) and "On your plate" (how much of the party lands on you). The great ending needs both: heard what the day is for and what she misses, the speech given, a plan she chose, said back, no food, not hosting, warmth at least 4 and nothing extra on your plate. Two of 3136 paths reach it. Every path is six moves, except the one walk-out (guilt B), which ends at move four.',
  moves: [
    {
      tests: 'Asking what the day is for before saying yes or no to a big ask.',
      basis: 'Getting to Yes (interests behind positions); Ury, The Power of a Positive No (start from your yes).',
      why: 'Three of four options are what a loving, busy adult says. B is a real skill (a positive no) one move too soon. C is the yes she wants (warmth +1) with a hidden cost (load +2). D is your real reason as a trump. Each opens a different second move.',
      options: {
        a: 'Asks what would make the day right. Wins the need: everyone together, first year without Dad. Warmth +1, sets heard-mum, goes to need.',
        b: 'Near miss, right skill at the wrong moment: a kind no before you know why she asked. Fine, our call. Warmth -1, opens the past branch.',
        c: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, load +2, sets agreed-host, opens the stretch branch.',
        d: 'Your job as a trump card; she trumps it back. Costly. Warmth -2, opens the past branch.',
      },
    },
    {
      tests: 'Saying what you want, then your limit, in that order.',
      basis: 'Getting to Yes (interests: make yours come alive); Ury, The Power of a Positive No.',
      why: 'Only reached after asking first. B is a near miss: the packages skill before your limit is known, so it sounds like a fob-off. C is a near miss: a real trade (help for hosting) that still has you hosting forty. D is the one plain instinct: the limit said as a bother.',
      options: {
        a: 'What you want, then the limit. Best. No meter change: she is surprised, not hurt.',
        b: 'Near miss, right skill at the wrong moment. Fine, our call. Warmth -1.',
        c: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, load +2, sets agreed-host (leads to the jobs move later).',
        d: 'Plays down your own limit. Costly. Load +1: she will push harder.',
      },
    },
    {
      tests: 'Owning an old hurt plainly when it is brought up against you.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No (steps 1 and 2, via summary).',
      why: 'Reached after a no too soon or a trump card. Mum brings up last year. A repairs and, because it does, she tells you the real need. C is a near miss: the right question with the apology skipped. D is a near miss she loves: guilt about last year buys a party this year.',
      options: {
        a: 'Owns last year with no excuse. Best. Warmth +2, sets owned-past and heard-mum. The only way back to the great ending from a bad start.',
        b: 'Argues the facts of an old hurt. Costly. Warmth -1.',
        c: 'Near miss, a real skill without the repair: finds the need but leaves last year unowned. Fine, our call. Sets heard-mum.',
        d: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, load +2, sets agreed-host.',
      },
    },
    {
      tests: 'Taking back a hasty yes before it grows.',
      basis: 'Ethics first (METHOD.md P8: correct the record); Ury (a yes you cannot keep is worse than a no).',
      why: 'Only reached after saying yes at once. The guest list has already grown to forty-five, which is the cost of the first pick coming back. A costs warmth now and saves load; B is a real skill (keep your word) used on a word that should be taken back; C is a real skill (take a break) that lets the list grow overnight; D haggles the number and still hosts.',
      options: {
        a: 'Takes the yes back while it is cheap. Best. Warmth -1, load -2, sets walked-back.',
        b: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, load +1 (total 3: the stretched ending unless shared later).',
        c: 'Near miss, a real skill at a cost: the right pause, but she rings round overnight. Fine. Warmth -2, load -2, sets walked-back.',
        d: 'Near miss, right idea with leaky wording: shrinks the party instead of saying no to hosting. Costly. Load -1; still hosting.',
      },
    },
    {
      tests: 'Holding your limit when the ask changes, and saying yes to what is cheap for you and dear to them.',
      basis: 'Ury, The Power of a Positive No; Getting to Yes (trade on different values).',
      why: 'Every path meets this move: Mum moves the party to hers (or keeps it at yours) and asks for the food and a speech. The speech costs you little and matters to her; the food is your limit in another form. B is a near miss: a real trade, but for money when your limit is time. C is a near miss: the right no with a hesitation on the easy yes. D shows weak reasons being knocked down.',
      options: {
        a: 'Yes to the speech, no to the food, a caterer offered. Best. Warmth +1, sets speech (needed for the great ending).',
        b: 'Near miss, a real skill aimed at the wrong thing. Costly, our call. Warmth +1, load +2, sets food.',
        c: 'Near miss, right idea with a leak: hesitates on the speech. Fine. Warmth -1.',
        d: 'Piles on reasons; she knocks down the oven and the food lands on you. Costly. Load +2, sets food.',
      },
    },
    {
      tests: 'Hearing the grief under a guilt trip, and not naming the trip.',
      basis: 'Getting to Yes (interests behind positions); Getting Past No (step 2: step to their side, via summary).',
      why: 'The hardest moment of the call. B is true and ends it: the one walk-out of the lesson (ends hung-up). C is a near miss: a kind, true statement of the shared problem that tells instead of asks. D is the blank cheque she loves (warmth +2, load +2). After this move the scene goes to jobs if you are still hosting, otherwise to packages.',
      options: {
        a: 'Asks what she misses most. Best. Warmth +1, sets heard-dad (needed for the great ending).',
        b: 'Names the guilt trip. Costly. Warmth -2, sets hung-up, ends the scene on the hung-up ending.',
        c: 'Near miss, a real skill used where a question was needed. Fine, our call. Warmth +1.',
        d: 'Near miss, a defensible option with a hidden cost. Costly, not honest. Warmth +2, load +2.',
      },
    },
    {
      tests: 'Offering two plans that both keep your limit, after she rules one out.',
      basis: 'Getting to Yes (invent options for mutual gain); Leonardelli and colleagues (packages).',
      why: 'Mum rules out the bowls club, where Dad\'s wake was. B is a near miss: a fair rule that is not fair in practice (Josh is in Brisbane). D is a near miss: a split that sounds fair and breaks your limit. C is the one plain instinct and leaves no plan.',
      options: {
        a: 'Two packages, both within your limit. Best. Warmth +1, sets plan.',
        b: 'Near miss, a real skill with a hidden cost. Fine, our call. Load +1, sets plan.',
        c: 'Calls her grief "just a room". Costly. Warmth -2; no plan, so the fallback ending unless a meter decides first.',
        d: 'Near miss, looks fair with a hidden cost. Costly. Warmth +1, load +2, sets plan and food.',
      },
    },
    {
      tests: 'Sharing the load when you are still hosting.',
      basis: 'Getting to Yes (invent options); Ury (a no can come late, at a price).',
      why: 'Only reached when you agreed to host and never took it back. Mum offers help and the list grows to fifty. A widens the options. B is a near miss: the right no, so late that it costs her face. C is a near miss she loves: turning down help. D asks for help as a list with nothing first.',
      options: {
        a: 'Bev on food, Josh down early. Best. Warmth +1, load -2, sets plan.',
        b: 'Near miss, a real skill used late. Fine. Warmth -2, load -2, sets walked-back and plan.',
        c: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, load +2, sets plan.',
        d: 'Help asked as a wish list. Costly. Warmth -1, load -1, sets plan.',
      },
    },
    {
      tests: 'Saying the plan back, and each telling their own people.',
      basis: 'Getting to Yes (Question 8); the seven elements (commitment).',
      why: 'Family plans fail in the retelling, and this one has Josh and Bev to tell. B is a near miss: a real skill (a date) that skips saying it back. D is a fair ask at the worst moment. C hands Josh to Mum\'s version.',
      options: {
        a: 'Says it back, then each rings their own. Best. Sets said-back (needed for the great ending).',
        b: 'Near miss, right skill, wrong one for this moment. Fine, our call. Sets date.',
        c: 'Leaves Josh to Mum. Costly.',
        d: 'Near miss, a fair ask at the wrong moment. Costly. Warmth -1.',
      },
    },
  ],
};
