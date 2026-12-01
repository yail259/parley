// Design notes for Partners and family, lesson 2: "You never visit." Internal.
// Moves are in file order (open, forget, walkback, ask, sophie, between, date).
export default {
  lesson: 'A parent\'s guilt trip, as a branching scene. The dig ("Hello, stranger") hides a need (long, quiet weekends since Mum died). Ury\'s positive no: say no to the ask (every weekend) and yes to a plan you can keep; then widen the options so his weekends do not all depend on you; then a date. Warmth tracks how close Dad feels at the end of the call, because a "win" that leaves him going quiet is not one. Winning the point or apologising makes him back off (forget); promising every weekend opens a walk-back branch (walkback); bringing Sophie into it opens a repair branch (sophie). Any promise of every weekend that is not taken back ends on the broken ending. The great ending needs the need heard, the plan said, the options widened, a date, no maybes, no late telling-off and warmth of at least 3: three of 1264 paths.',
  moves: [
    {
      tests: 'Hearing the need behind a guilt-tinged opener before answering it.',
      basis: 'Getting to Yes (interests behind positions); Ury, The Power of a Positive No (start from your yes: understand theirs).',
      why: 'Three of four options are things a decent, guilty adult says. C is the hardest near miss: Dad loves it (warmth +2). D is a real skill (repair) at the wrong moment: there was nothing to repair, and it closes the topic.',
      options: {
        a: 'Lets the dig go and asks. Wins the quiet weekends. Warmth +1, sets heard-lonely, goes to ask.',
        b: 'Defends the record. Costly: wins the point, loses the reason. Warmth -1, goes to forget.',
        c: 'Near miss, a defensible option with a hidden cost: the promise he wants to hear. Costly, not honest. Warmth +2, opens the walkback branch.',
        d: 'Near miss, a real skill at the wrong moment: an apology that takes the blame and asks nothing. Fine, our call. Warmth +1, goes to forget.',
      },
    },
    {
      tests: 'Going back to the need after the other person has covered it up.',
      basis: 'Getting to Yes (interests: ask why); Getting Past No (step 2, via summary).',
      why: 'Only reached when Dad backed off. He changes the subject to spare you. B and D are near misses: an honest answer that lets the opening pass, and a positive no said before he has asked.',
      options: {
        a: 'One word on work, then back to him. Best. Warmth +1, sets heard-lonely.',
        b: 'Near miss, a real skill with a hidden cost: true, but he now expects nothing until February. Fine, our call.',
        c: 'Calls it a guilt trip. Costly. Warmth -1.',
        d: 'Near miss, right skill at the wrong moment: a no to an ask he never made. Costly, our call. Warmth -1.',
      },
    },
    {
      tests: 'Taking back an over-promise while it is still cheap.',
      basis: 'Ethics first (METHOD.md P8: correct the record); Malhotra, rule 6; Ury (a yes you cannot keep is worse than a no).',
      why: 'Only reached after promising every weekend. Dad is already making up the spare room. B is a near miss: a real skill (keep your word) used on a word that should be taken back. D is a near miss: honest, but slow. A costs nothing on the meter, which is the point: honesty here is not punished.',
      options: {
        a: 'Takes it back now and offers to say what you can. Best. Sets walked-back, goes to ask.',
        b: 'Near miss, a defensible option with a hidden cost. Costly. Warmth +1, sets promised-every (the broken ending), goes to between.',
        c: 'Near miss, right idea with leaky wording: softens the promise but leaves one he will count. Costly, not honest. Warmth +1, sets promised-every, goes to between.',
        d: 'Near miss, a real skill at a cost: a break, then the truth that night, after an afternoon of hope. Fine. Warmth -1, sets walked-back, goes to ask.',
      },
    },
    {
      tests: 'Saying no to the ask and yes to something real.',
      basis: 'Ury, The Power of a Positive No; Getting to Yes (interests).',
      why: 'Dad compares you with your sister. B takes the bait and opens the sophie branch. C avoids a promise but offers nothing. D is the near miss: the Best sentence, then a leaky second sentence that turns every gap into a maybe.',
      options: {
        a: 'No to every weekend, yes to every second Saturday and Wednesday calls. Warmth +1, sets said-plan.',
        b: 'Makes it about Sophie. Costly. Warmth -1, goes to sophie.',
        c: 'Near miss, a defensible option with a hidden cost: no promise to break, but "I\'ll try" sounds like no. Fine.',
        d: 'Near miss, right idea with leaky wording. Costly. Warmth +1 (he likes it), sets said-plan and maybes, which bar the great ending.',
      },
    },
    {
      tests: 'Repairing after dragging a third person in, and getting back to your plan.',
      basis: 'Getting to Yes (separate the people from the problem); Ury, The Power of a Positive No.',
      why: 'Only reached after comparing yourself with Sophie. C is a near miss: the right plan with the sorry skipped. D is a cave said with an edge.',
      options: {
        a: 'Sorry, no "but", then your plan. Best. Warmth +1, sets said-plan.',
        b: 'Argues what you meant. Costly. Warmth -1; no plan is said.',
        c: 'Near miss, right skill without the repair. Fine, our call. Sets said-plan.',
        d: 'A promise made to end the argument. Costly, not honest. Sets promised-every.',
      },
    },
    {
      tests: 'Meeting the need in ways that do not all depend on you.',
      basis: 'Getting to Yes (invent options for mutual gain).',
      why: 'His need is company and something to look forward to. Best widens the options. B is a near miss Dad loves (warmth +1). C is a near miss: a real skill (hold your figure), honest and firm, that leaves the need unmet.',
      options: {
        a: 'Walking group, video calls with Sophie\'s kids. Warmth +1, sets wider.',
        b: 'Near miss, a defensible option with a hidden cost: gives in to every weekend. Costly, not honest. Warmth +1, sets promised-every.',
        c: 'Near miss, a real skill that solves only your side. Fine.',
        d: 'Dismisses his loneliness. Costly. Warmth -1.',
      },
    },
    {
      tests: 'Leaving with a date, and nothing extra he will count on.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'Every option but B sets a date. C and D are near misses: C adds a maybe he will remember; D is a fair ask at the wrong moment.',
      options: {
        a: 'A date and a call before it. Best. Sets date.',
        b: 'Text a date later. Fine: probably true, but he waits again.',
        c: 'Near miss, right idea with leaky wording: a date plus a maybe. Costly. Warmth +1, sets date and maybes.',
        d: 'Near miss, a fair ask at the wrong moment. Costly. Warmth -1, sets date and late-ask, which bars the great ending.',
      },
    },
  ],
};
