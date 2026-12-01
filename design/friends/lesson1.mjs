// Design notes for Friends, lesson 1: The $400 from the trip. Internal.
export default {
  lesson: 'A small debt between friends, where the relationship is worth more than the money but resentment grows if it stays vague. Getting to Yes on separating the person from the problem; a choice of packages so the friend owns the plan; a commitment that does not depend on memory.',
  moves: [
    {
      tests: 'Saying it plainly, early in the talk, with the amount.',
      basis: 'Getting to Yes (separate the people from the problem); METHOD.md stage 1 (P20).',
      why: 'The brief has one failed joke already. D is Fine: the amount is clear, the timing is not.',
      options: {
        a: 'Plain, friendly ask. Wins a straight answer.',
        b: 'Apologetic hint. Costly: repeats the joke that failed.',
        c: 'Ambush. Costly: Kai is hurt, not paying.',
        d: 'Whenever. Fine: clear amount, no date.',
      },
    },
    {
      tests: 'Taking their constraint seriously and offering ways round it.',
      basis: 'Getting to Yes (options for mutual gain); Leonardelli and colleagues (packages).',
      why: 'The constraint (first pay at month end) is real. Two plans let Kai pick. D is Fine: a date, but a lump sum on the first payday is fragile.',
      options: {
        a: 'Two packages. Wins a plan Kai chooses.',
        b: 'Waives the timing. Costly: vague again.',
        c: 'Demands it now. Costly: money that is not there.',
        d: 'End of month, all of it. Fine: a date, but fragile.',
      },
    },
    {
      tests: 'Turning a promise into something that happens by itself.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: '"Remind me" makes you the debt collector. Scheduled transfers remove memory from the deal.',
      options: {
        a: 'Schedule both transfers now. Wins a deal that needs no chasing.',
        b: 'You will remind. Fine: works, at a cost to you.',
        c: 'Snaps about reminding. Costly: reopens a settled deal.',
        d: 'Trusts memory. Costly: the pattern that caused three months.',
      },
    },
    {
      tests: 'Closing the talk on the friendship, not the debt.',
      basis: 'Getting to Yes (separate the people from the problem; the relationship).',
      why: 'Best says why you raised it. B gives away money to relieve discomfort, a common instinct. C is Fine: warm, but frames asking as wrong.',
      options: {
        a: 'Says the friendship was the reason. Wins a warm close.',
        b: 'Waives a hundred. Costly: pays to end an awkward moment.',
        c: 'Sorry for asking. Fine: warm, wrong lesson. Our call.',
        d: 'Parting shot. Costly: told off after doing the right thing.',
      },
    },
  ],
};
