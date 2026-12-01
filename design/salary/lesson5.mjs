// Design notes for Pay and work, lesson 5: The package. Internal. Moves are in file order (list, rank, trade, step, fight, back).
export default {
  lesson: 'Trading across several issues, as a branching scene. METHOD.md stage 4: put everything on the table, every move down buys something, offer a choice of packages, keep it tentative until the whole deal is visible; then stage 6, say it back. Handing over an unranked list opens a side branch (rank); holding the second step with nothing new opens another (fight); trading base before seeing the list skips the trade move. Goodwill tracks how keen Maya is to sell the package. The mechanism is a replicated lab finding; a choice of equal packages rests on a single study; the wording of trades is practitioner advice.',
  moves: [
    {
      tests: 'Asking for the whole list before answering on one line.',
      basis: 'METHOD.md stage 4; Raiffa (issue list before numbers); Malhotra rule 9.',
      why: 'She opens on base alone, which pulls people into a one-line haggle. No strawman: C is the Best move of the next screen played one move early, B is a fair counter on the wrong line, D is right that there is more to ask for.',
      options: {
        a: 'Asks to list everything first. Wins a view of what he can and cannot give. Sets saw-all.',
        b: 'Near miss. One counter on base is a fair try. Fine, our call: it was his tightest line and the other three went unasked. Sets haggled, which bars the great ending.',
        c: 'Near miss: right skill, wrong moment. Trades base for back-pay before seeing the list, so it skips the trade move. Fine. Sets backpay and traded-early, which bars the great ending.',
        d: 'Right that there is more to ask for. Fine: an unranked list tells her nothing about what you would trade. Goodwill -1, and opens the rank branch.',
      },
    },
    {
      tests: 'Putting your wants in order when asked, so the other side knows what you would trade.',
      basis: 'Getting to Yes (interests: make yours come alive); METHOD.md stage 4.',
      why: 'Only reached after the wish list: a recovery chance. C is the trap: a real trading skill that Maya likes, aimed at your smallest wants. D is a good habit used to dodge her question.',
      options: {
        a: 'Ranks the list and drops two items. Best. Goodwill +1 (it undoes the wish list), sets ranked.',
        b: 'More true reasons when she asked for an order. Costly. Goodwill -1.',
        c: 'Near miss with a hidden cost. Cheap for him is right, but it leads with the two things you value least and offers base for them. Fine, our call. Goodwill +1, sets small-wins.',
        d: 'Near miss: asking what he can give is the move one screen earlier. Here it dodges her question. Fine.',
      },
    },
    {
      tests: 'Getting something back for a concession.',
      basis: 'METHOD.md stage 4 ("every move buys something" is practitioner advice); Lax and Sebenius.',
      why: 'She literally asks what would make the lower base okay. The honest note: 3,000 once is worth less than 2,000 a year. It is Best because it is what he can give, and the coach says so. B is the trap: Maya likes it.',
      options: {
        a: 'Ties the lower base to the back-pay. Wins a firm item where there was a maybe. Sets backpay.',
        b: 'Near miss with a hidden cost: Maya is pleased (goodwill +1), but an open invitation is declined. Costly. Sets gave-base, which bars the great ending.',
        c: 'Near miss: asks for something back, which is right, but it is worth a few hundred against two thousand a year. Fine. Sets course.',
        d: 'Waves an offer that is lower than the one on the table. Costly: it shifts the talk to them. Goodwill -1.',
      },
    },
    {
      tests: 'Offering two versions you could accept, to learn which is easy for them.',
      basis: 'METHOD.md stage 4 (a choice of packages: single study).',
      why: 'The second step is the part he dislikes. Two acceptable versions surface the real constraint (which budget year). The debrief admits June is a thousand a year lower. Holding (C) opens the fight branch, where the player can still find June.',
      options: {
        a: 'Two versions, one question. Wins the fact that June is signable. Goodwill +1, sets june.',
        b: 'Near miss with a hidden cost: Maya is relieved (goodwill +1), but the step is no longer written. Costly. Sets step-lost, which decides the ending.',
        c: 'Near miss, our call: holding the step is a real skill, but it gives her nothing new to take him. Fine. Opens the fight branch.',
        d: 'Pushes a wary person for an answer today. Costly: the safe answer under pressure is no. Goodwill -1.',
      },
    },
    {
      tests: 'Changing the shape of an ask when the other side minds the form, not the amount.',
      basis: 'Getting to Yes (invent options for mutual gain); METHOD.md stage 4.',
      why: 'Only reached after holding. Maya asks what she can give Tom. Two real skills (a warning, a standard) are aimed at the wrong worry, so only reshaping the step works.',
      options: {
        a: 'Moves the step into this budget year. Best. Goodwill +1, sets june.',
        b: 'Drops the step before anyone said no. Costly. Sets step-lost.',
        c: 'Near miss: a fair warning is a skill, but this one is not backed by the numbers (138 is below 142), so it reads as pressure. Costly. Goodwill -1.',
        d: 'Near miss: a real standard, but it defends the amount when his worry is the year. Fine, our call.',
      },
    },
    {
      tests: 'Saying the deal back before it is written.',
      basis: 'METHOD.md stage 6; Getting to Yes Question 8 (draft as you go).',
      why: 'C (ask for a letter) is deliberately close to Best. The difference is whose memory the letter follows; her wrong start date makes that visible, and every ending without said-back mentions it.',
      options: {
        a: 'Recites the terms. Wins a caught error (January against 1 December) before it reaches the letter. Sets said-back, which every good ending needs.',
        b: 'Near miss with a hidden cost: Maya is thrilled (goodwill +1), but the other offer goes on a spoken deal. Costly. Sets offer-dropped, which decides the ending.',
        c: 'Near miss: needed, and worth doing, but a letter drafted from her memory may not match yours. Fine. Sets letter-asked.',
        d: 'A new item at the close. Fine: small, but it makes a settled deal feel open. Goodwill -1, sets late-ask, which bars the great ending.',
      },
    },
  ],
};
