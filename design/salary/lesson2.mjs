// Design notes for Pay and work, lesson 2: Your number. Internal. Rewritten as a branching scene, 1 December 2026.
// Moves are in file order (ask, doubt, jump, repair, floor, title, line).
export default {
  lesson: 'How to state a figure, as a branching scene: METHOD.md stage 3 (standard first, then the figure, one checkable reason, above target) and sections 3.3 to 3.5. Asking too high opens a side branch (doubt); snapping at Maya opens a repair branch; keeping the minimum private and asking what is hard opens the title branch, which is where the great ending is won or lost. Goodwill tracks Maya as carrier; credibility tracks whether the number survives a check. First-offer pull is a meta-analytic finding; "one reason, then stop" rests on mixed single studies.',
  moves: [
    {
      tests: 'Naming a figure with one reason she can check, above the target.',
      basis: 'METHOD.md stage 3 and 3.5; Getting to Yes Question 7.',
      why: 'Two near misses: C is the Best line plus a leak of the target (right idea, leaky wording); B is a fair number with no reason (allowed by the books, but no room). D opens the doubt branch.',
      options: {
        a: 'Range, then the middle of it. Above the 145 target, and she can check it. Credibility +1, sets anchored-ad.',
        b: 'Opens on the target with no reason. Fine: yours came first, but there is no room and nothing to check. Sets at-target.',
        c: 'Near miss: the Best sentence, then "one forty-five would make me happy" (METHOD 3.3, never reveal where you would settle). Costly, sets leaked-target, which bars the great ending.',
        d: 'Above the ad in your own draft, so it fails the neutral-third-party test (METHOD 3.5). Costly: credibility -1 and leads to the doubt branch.',
      },
    },
    {
      tests: 'Recovering when your own number has been caught without a reason.',
      basis: 'METHOD.md 3.5 (a figure must survive a neutral third party); Getting to Yes (objective criteria).',
      why: 'Only reached after asking too high. A recovery chance. B and C are near misses: backing a number with the wrong standard, and holding a number that has none.',
      options: {
        a: 'Drops 155 for the middle of the ad. Best: still above target. Credibility +1, sets anchored-ad.',
        b: 'Near miss: a reason, but a colleague\'s pay she cannot use, and below the ad (METHOD 3.4). Costly. Goodwill -1, sets unbacked.',
        c: 'Near miss, our call: holding is a skill (METHOD 3.2), but only for a standard-backed figure. Costly. Credibility -1, sets unbacked.',
        d: 'Folds to the target at the first question, with no reason. Costly, our call: it lands on 145 but gives away the room. Sets at-target.',
      },
    },
    {
      tests: 'Answering "nobody gets a jump that size" without folding, offering a concession, or going silent.',
      basis: 'METHOD.md 3.2 and the table in stage 6 (she measures from current pay; move the measure to the job).',
      why: 'She passes on Tom\'s objection. B is a defensible option with a hidden cost: Maya likes two steps, but it offers a wait nobody asked for. D opens the repair branch.',
      options: {
        a: 'Moves the measure from old pay to the job the ad prices. Credibility +1, sets job-frame (needed for the great ending).',
        b: 'Near miss: a concession before any counter (METHOD stage 4, every move buys something). Costly, though goodwill +1. Sets offered-steps, which bars the great ending.',
        c: 'Near miss: holding is right in general (METHOD 3.2). Fine here, our call: she asked for something to tell Tom and got nothing.',
        d: 'Treats Tom\'s objection as her accusation. Costly, our call. Goodwill -1 and leads to the repair branch.',
      },
    },
    {
      tests: 'Repairing with the ally after snapping, without "if" or "but", and getting back to the problem.',
      basis: 'Getting to Yes (separate the people from the problem); Getting Past No step 1 (via summary).',
      why: 'Only reached after snapping. C and D are near misses: an apology that shrinks the ask, and a break that calms things but leaves the objection standing.',
      options: {
        a: 'Plain sorry, then the job-not-raise answer. Best. Goodwill +1, sets job-frame.',
        b: 'Argues with how it landed. Costly. Goodwill -1.',
        c: 'Near miss: mends the relationship (goodwill +1) but apologises for the ask itself (P24). Fine, sets soft, which bars the great ending.',
        d: 'Near miss: taking a break is a real skill, at the wrong scale here. Fine, our call: one sorry was enough, and Tom\'s objection waits.',
      },
    },
    {
      tests: 'Keeping the walk-away private when a friendly person asks for it "between us".',
      basis: 'METHOD.md 3.3 (never build the ask from the walk-away); Program on Negotiation checklist.',
      why: 'The brief gives a true floor (140). B is the leaky near miss: the Best first sentence with a give tacked on. D is true and safe but learns nothing. Only A opens the title branch.',
      options: {
        a: 'Declines, then asks what is hard for Tom. Sets knows-title and leads to the title branch.',
        b: 'Near miss: declines, then says a few thousand does not matter. Costly, sets soft.',
        c: 'States the real floor. Costly: it becomes the figure Tom is asked for. Sets floor-out, which decides the ending.',
        d: 'Near miss: true and gives nothing away. Fine: ends the exchange without learning what is in his way.',
      },
    },
    {
      tests: 'Keeping the item the money depends on when the ally kindly offers to drop it.',
      basis: 'METHOD.md stage 4 (no concession for nothing); Getting to Yes (interests: the title carries the pay band).',
      why: 'A kind offer that would cost you. B is the trap: Maya likes it. C is a skill used to dodge her question. D gets the right answer with the wrong manner. Sets up lesson 4, where the Senior ceiling is the limit.',
      options: {
        a: 'Keeps the title and says why: the money follows the job. Credibility +1, sets kept-title.',
        b: 'Near miss with a hidden cost: goodwill +1, but drops the title that lifts the pay ceiling. Costly, sets dropped-title, which decides the ending.',
        c: 'Near miss: asking who decides is a skill, but it goes round Maya and leaves her question open. Fine, our call.',
        d: 'Right answer, dismissive manner (P22). Costly, our call: goodwill -1, though it sets kept-title.',
      },
    },
    {
      tests: 'Writing the ask as one line with one checkable reason.',
      basis: 'METHOD.md 3.4 (one checkable reason, then stop); METHOD.md 3.6 (disclose the alternative late, as information).',
      why: 'Same content as move one, compressed for the decider. B and D are near misses: true extra reasons, and the right line with the offer pinned to it a day early.',
      options: {
        a: 'The job, the figure, one reason, an attachment. Sets clean-line, needed for the good and great endings.',
        b: 'Near miss: the same ask with three more true reasons. Fine: each one is another thing to argue with (mixed single studies).',
        c: 'No figure at all. Costly: Tom writes his own. Credibility -1.',
        d: 'Near miss: the right line, plus the offer the brief keeps back today (METHOD 3.6). Costly. Goodwill -1, sets offer-out.',
      },
    },
  ],
};
