// Design notes for Bills and services, lesson 3: The quote was $800. Internal. Moves are in file order
// (bill, defend, fair, pipe, split, invoice).
export default {
  lesson: 'A bill over a written quote, as a branching scene. Getting to Yes in order: ask for the reasoning, use their own document as the standard, invent an option that suits both (quote plus parts, paid today, plus future work), then make the invoice match. Sounding accusing opens a branch where Tony defends his work (defend); offering to pay "whatever\'s fair" opens a branch where he uses those words (fair). Goodwill tracks whether Tony still wants the bathroom job. The quote wording and prices are invented; "fair" as parts plus quote is the brief\'s standard, not a legal rule.',
  moves: [
    {
      tests: 'Asking what changed before arguing about the amount.',
      basis: 'Getting to Yes (ask for the reasoning behind a position); Getting Past No (step 3, via summary).',
      why: 'Two near misses: B is the Best question with a blank cheque tacked on; D holds the right paper before asking anything. C is the one plain instinct.',
      options: {
        a: 'One calm question. Best. Goes to pipe.',
        b: 'Near miss, right idea with leaky wording: the Best question, then "whatever\'s fair". Costly. Sets blank-cheque, which opens the fair branch and bars the great ending.',
        c: 'Shock that sounds like an accusation. Costly. Goodwill -1. Opens the defend branch.',
        d: 'Near miss, our call: the quote is the right standard, but no question first, so it is paper against work. Fine. Opens the defend branch.',
      },
    },
    {
      tests: 'Turning a defensive tradie back to explaining the work.',
      basis: 'Getting to Yes (separate the people from the problem; interests).',
      why: 'Only reached after sounding accusing. A recovery chance. Two near misses that are real skills at the wrong moment: C (the quote before the question) and D (a calm frame that asks nothing). B is the plain instinct.',
      options: {
        a: 'Agrees he should be paid for real work, then asks what it was. Best. Goodwill +1.',
        b: 'Pays in full to end the moment. Costly. Sets paid-full and goes straight to the invoice.',
        c: 'Near miss, right skill at the wrong moment. Fine. Goodwill -1, sets quote-used.',
        d: 'Near miss, our call: lowers the temperature but learns nothing. Fine.',
      },
    },
    {
      tests: 'Defining "fair" by a standard after you handed the word over.',
      basis: 'Getting to Yes (objective criteria: fair standards and fair procedures).',
      why: 'Only reached after "whatever\'s fair". The consequence: Tony names his own fair. The Best line keeps your word and gives fair a meaning you can both check. C is the right standard without a figure; D splits with no reason.',
      options: {
        a: 'Fair means his quote: quote plus parts. Best. Sets fair-price and quote-used; the blank-cheque flag still bars the great ending.',
        b: 'Accepts his idea of fair. Costly. Leads to the paid ending.',
        c: 'Near miss: the right standard, but no figure, so the number stays open. Fine. Sets quote-used and goes to split.',
        d: 'Near miss: a middle with no reason. Fine. Sets mid-price.',
      },
    },
    {
      tests: 'Using his own quote as the measure, not arguing about the pipe.',
      basis: 'Getting to Yes (objective criteria).',
      why: 'He is probably right about the pipe. B is a near miss: the right point (nobody agreed) as a put-down. D is the right instinct with no standard. C is the plain instinct, and Tony likes it.',
      options: {
        a: 'Points to "extras by agreement". Best. Sets quote-used.',
        b: 'Near miss, the skill done badly: the right point as a put-down. Costly. Goodwill -2.',
        c: 'Gives up the quote\'s terms. Costly, though goodwill +1: the trap is that it feels gracious. Sets paid-full and goes to the invoice.',
        d: 'Near miss: "fair" with the quote unused. Fine.',
      },
    },
    {
      tests: 'Proposing a split with a reason, plus something the other side values.',
      basis: 'Getting to Yes (options for mutual gain; objective criteria); Lax and Sebenius.',
      why: 'B is a defensible near miss (a deal, but a middle with no reason). D is the Best offer leaked upward, which Tony likes. C is the plain instinct and the one early exit.',
      options: {
        a: 'Quote plus parts, paid today, and the bathroom. Best. Goodwill +1, sets fair-price.',
        b: 'Near miss: splits from his number. Fine. Sets mid-price.',
        c: 'Refuses to pay for real work. Costly. Goodwill -2, sets dispute and ends on the dispute ending.',
        d: 'Near miss, right idea with leaky wording: the right offer, then a higher one unasked. Costly. Goodwill +1, sets mid-price.',
      },
    },
    {
      tests: 'Making the invoice match the deal.',
      basis: 'The seven elements (commitment); Getting to Yes (Question 8).',
      why: 'The deal is agreed. Two near misses: C is a harmless late ask, D says the deal back aloud but leaves the invoice unchanged. B is the plain instinct.',
      options: {
        a: 'A matching invoice, marked paid. Best. Sets written.',
        b: 'Pays on the old invoice. Costly.',
        c: 'Near miss: harmless, but the invoice is never fixed. Fine.',
        d: 'Near miss, right skill at the wrong moment: spoken, not written. Fine.',
      },
    },
  ],
};
