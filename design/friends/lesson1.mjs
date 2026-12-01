// Design notes for Friends, lesson 1: The $400 from the trip. Internal. Moves are in file order (open, dodge, money, hurt, remind, close).
export default {
  lesson: 'A small debt between friends, where the relationship is worth more than the money but resentment grows if it stays vague. Built as a branching scene. Getting to Yes on separating the person from the problem; a choice of packages so the friend owns the plan; a commitment that does not depend on memory. Hinting instead of asking opens a second-chance branch (dodge); any pick that hurts the friendship opens a repair branch (hurt). The Friendship meter decides between the good and the stiff endings.',
  moves: [
    {
      tests: 'Saying it plainly, early in the talk, with the amount.',
      basis: 'Getting to Yes (separate the people from the problem); METHOD.md stage 1 (P20).',
      why: 'The brief has one failed joke already. Three near misses: raising it but apologetically (B), a hint by comparison with Sam (C), and a clear amount with no date (D).',
      options: {
        a: 'Plain, friendly ask. Wins a straight answer. Goes straight to the money move.',
        b: 'Near miss: raises it, but the apology makes it optional (P24). Costly. Goes to the dodge branch.',
        c: 'Near miss, our call: a comparison with Sam (P1) works as a dig, not an ask. Costly. Friendship -1, goes to the dodge branch.',
        d: 'Near miss: the amount is clear, the timing is not (P14). Fine. Sets whenever, which bars the great ending.',
      },
    },
    {
      tests: 'Turning a second "I\'ll sort it" into a plan.',
      basis: 'The seven elements (commitment); Getting Past No step 5 (via summary).',
      why: 'Only reached after a hint. Kai repeats last time\'s promise. C is a near miss: a fair warning gets a deadline but no way to meet it. D is the right wish (settle it) done badly.',
      options: {
        a: 'Names the pattern once and asks for a plan now. Best.',
        b: 'Takes the same promise again. Costly. Sets whenever.',
        c: 'Near miss: a calm, honest warning (P9) with no plan behind it. Fine, our call.',
        d: 'Near miss: wants it settled, but asks for money that is not there (P7). Costly. Friendship -1.',
      },
    },
    {
      tests: 'Taking their constraint seriously and offering ways round it.',
      basis: 'Getting to Yes (options for mutual gain); Leonardelli and colleagues (packages).',
      why: 'The constraint (first pay at month end) is real. B is the hidden-cost near miss: Kai loves it (Friendship +1) and it is vague again. C and D are real skills used badly: a date for the whole sum, and asking about their side as prying. If Friendship is below zero after this move, the scene goes to the hurt branch.',
      options: {
        a: 'Two packages. Wins a plan Kai chooses. Sets plan and dated.',
        b: 'Near miss: waives the timing to be kind (P11). Costly. Friendship +1, sets whenever.',
        c: 'Near miss: a date (P14), but all of it on the first payday is fragile. Fine. Sets dated.',
        d: 'Near miss, our call: asking about their side (P21) turned into questions about their debts. Costly. Friendship -1.',
      },
    },
    {
      tests: 'Repairing the tone without dropping the ask.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No steps 1 and 2 (via summary).',
      why: 'Only reached if the friendship took a knock. Two near misses: an apology with a "but" (B) and an apology for the wrong thing (D). C is the plain instinct: pay to end the moment.',
      options: {
        a: 'Owns the tone, keeps the ask. Best. Friendship +1.',
        b: 'Near miss: sorry, but (P17). Costly. Friendship -1.',
        c: 'Waives a hundred to end the moment (P24). Costly. Sets wrote-off, which decides the ending.',
        d: 'Near miss: says sorry for asking, not for the tone. Fine, our call: it calms things but teaches the wrong lesson.',
      },
    },
    {
      tests: 'Turning a promise into something that happens by itself.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: '"Remind me" makes you the debt collector. Scheduled transfers remove memory from the deal. B and D are near misses: they work, but nothing is set up.',
      options: {
        a: 'Set up the transfers now. Wins a deal that needs no chasing. Sets booked.',
        b: 'Near miss: you will remind. Fine: works, at a cost to you.',
        c: 'Snaps about reminding. Costly: reopens a settled deal. Friendship -1.',
        d: 'Near miss: says the deal back (P14), which is clear but sets nothing up. Fine.',
      },
    },
    {
      tests: 'Closing the talk on the friendship, not the debt.',
      basis: 'Getting to Yes (separate the people from the problem; the relationship).',
      why: 'Best says why you raised it. B is the hidden-cost near miss: Kai is grateful (Friendship +1) and you lose a hundred. D is a skill (a fair warning) at the wrong moment.',
      options: {
        a: 'Says the friendship was the reason. Wins a warm close. Friendship +1.',
        b: 'Near miss: waives a hundred (P11). Costly though Kai likes it. Friendship +1, sets wrote-off.',
        c: 'Sorry for asking (P24). Fine: warm, wrong lesson. Our call.',
        d: 'Near miss, our call: a fair point about next time (P9), said just after Kai did the right thing. Fine.',
      },
    },
  ],
};
