// Design notes for Home and housemates, lesson 2: The partner who never leaves. Internal.
export default {
  lesson: 'A shared-house cost problem with people you will keep living with. Getting to Yes end to end: separate the person (Ryan) from the problem (the bills), bring a standard she can check, agree a fair procedure before an amount, then fix a commitment. Dollar figures are invented for the exercise.',
  moves: [
    {
      tests: 'Opening on the problem, not on the person.',
      basis: 'Getting to Yes (separate the people from the problem); METHOD.md stage 1 (P20).',
      why: 'Housemate talks go wrong at the first sentence. The options are the four common openers: a fact and an invite, a complaint about the partner, an apology that shrinks it, a number.',
      options: {
        a: 'Fact plus a joint question. Wins a curious listener.',
        b: 'Attacks Ryan. Costly: she defends her partner.',
        c: 'Apologises it away. Fine: no damage, but it is easy to dismiss. Our call.',
        d: 'A quarter before the problem is agreed. Costly: the talk is now about the number.',
      },
    },
    {
      tests: 'Answering "he barely uses anything" with a number she can check.',
      basis: 'Getting to Yes (objective criteria); Shell (one checkable reason).',
      why: 'Her claim is a guess, and the brief plants the bills. D is Fine, not Costly: "only fair" is reasonable, just unchecked.',
      options: {
        a: 'The bill, and an invite to look. Wins a standard.',
        b: 'Four complaints. Costly: the one good reason is buried and it turns personal.',
        c: 'Accepts the guess. Costly: the evidence stays in your pocket.',
        d: 'Fairness with no measure. Fine: true, but her opinion against yours.',
      },
    },
    {
      tests: 'Agreeing a rule before an amount.',
      basis: 'Getting to Yes (fair procedures as objective criteria; options for mutual gain).',
      why: 'She rejects the word "rent", not the idea of paying. Best keeps bills and swaps the word, and a nights rule settles future months too. C is Fine: money moves, but with no rule.',
      options: {
        a: 'Bills only, by nights stayed. Wins a rule both can apply.',
        b: 'Threat to move over ninety dollars. Costly: not credible, and it sours things.',
        c: 'Fifty a month. Fine: something, but a number with no rule.',
        d: 'Drops everything. Costly: concedes bills when only rent was refused.',
      },
    },
    {
      tests: 'Leaving with a day and the whole house in it.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'Her request to tell Ryan herself is reasonable and Best accepts it. The fix is a date and Leo present. C (written) is Fine: commitment without a date.',
      options: {
        a: 'Her way with Ryan, Sunday, Leo there. Wins a commitment that holds.',
        b: 'Whenever. Costly: house problems drift.',
        c: 'Post it in the chat. Fine: in writing, no day.',
        d: 'Goes round her to Ryan. Costly: goodwill lost over a small sum.',
      },
    },
  ],
};
