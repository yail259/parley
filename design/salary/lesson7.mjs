// Design notes for Pay and work, lesson 7: The letter. Internal. Moves are in file order (sign, pen, find, nag, fix, halden).
export default {
  lesson: 'Closing, as a branching scene. METHOD.md stage 6: figure, level and date on paper; keep the alternative until the letter is read and signed. The brief shows the note and the letter side by side so the learner can find the changed line themselves. Skimming opens a recovery branch (pen); querying the wrong line opens another (nag). Signing the wrong wording at any point skips to the Halden move, and letting Halden go before signing skips it altogether, so the ending shows both. Signing unread is the one early end. All practitioner advice.',
  moves: [
    {
      tests: 'Reading before signing when someone you trust is in a hurry.',
      basis: 'METHOD.md stage 6.',
      why: 'Her deadline is real (payroll at one), so the right move has to fit inside it. C is the near miss of doing the skill badly; D is the over-careful error: a day you do not have.',
      options: {
        a: 'Ten minutes, well before one. Wins the read without costing her deadline. Sets read-first.',
        b: 'Signs on her say-so. Costly: HR wrote it, not Maya. Ends the scene on the unread ending.',
        c: 'Near miss: reading done badly. Checks three lines of four. Fine. Sets skimmed (which bars the great ending) and opens the pen branch.',
        d: 'Near miss: careful, but tomorrow misses payroll and the other offer ends. Fine, our call: right instinct, wrong size.',
      },
    },
    {
      tests: 'Catching your own skim before signing.',
      basis: 'METHOD.md stage 6 (compare the result with what was agreed).',
      why: 'Only reached after skimming. B is a real closing skill aimed at the wrong page: you check Maya, not the letter. D pleases Maya and costs you the alternative.',
      options: {
        a: 'Counts the lines against the note. Best. Back to find.',
        b: 'Near miss: say the deal back is right at a table, but here the letter is what you sign. Fine, our call. The mismatch shows anyway in the lead-in.',
        c: 'Hands the check to Maya, who handed it to HR. Costly. Sets signed-reviewed and goes straight to Halden.',
        d: 'Near miss with a hidden cost: goodwill +1, but Halden goes before anything is signed. Costly. Sets halden-gone, which skips the Halden move and decides the ending.',
      },
    },
    {
      tests: 'Finding the line that differs from your note and saying so plainly.',
      basis: 'METHOD.md stage 6 (compare the result with what was agreed); Malhotra rule 6.',
      why: 'The answer is on the brief: "reviewed in June" against "A$147,000 from 1 June". Two near misses: a careful query on a line that is fine, and seeing the line but apologising it away.',
      options: {
        a: 'Names the line and both wordings. Wins her agreement that it is wrong. Goodwill +1, sets found.',
        b: 'Near miss: careful reading, wrong line. Fine. Sets missed and opens the nag branch.',
        c: 'Reads the difference and waves it through. Costly: a review can end in nothing. Sets signed-reviewed.',
        d: 'Near miss: sees it, then offers her the easy answer. Fine: the lead-in has you say it matters, so it reaches fix, but without the goodwill. Sets soft-raise.',
      },
    },
    {
      tests: 'A last chance to find the line, under "so you are happy?".',
      basis: 'METHOD.md stage 6; the seven elements (commitment).',
      why: 'Only reached after querying the wrong line. Two real skills are near misses here: signing what you have read (you read the wrong line closely) and a condition that checks Maya instead of the letter.',
      options: {
        a: 'Finds the line just in time. Best. Sets found, but earns no goodwill, so the great ending stays out of reach.',
        b: 'Near miss: the right skill on a letter you misread. Costly. Sets signed-reviewed.',
        c: 'Near miss: a condition, but on the wrong thing. Costly, our call. Sets signed-reviewed.',
        d: 'Lets Maya be the last reader. Costly. Sets signed-reviewed.',
      },
    },
    {
      tests: 'Getting the document fixed before signing, without doubting the person.',
      basis: 'METHOD.md stage 6; Getting to Yes (commitment in writing).',
      why: 'Her offer to fix it next week is sincere. Best has to keep the relationship and still decline. B is the trap: Maya is grateful. D (an email) is a real second-best.',
      options: {
        a: 'Trusts her, names why the letter matters, asks for the fix before signing. Wins a corrected letter. Goodwill +1, sets fixed.',
        b: 'Near miss with a hidden cost: goodwill +1, but you sign the wrong wording on a promise. Costly. Sets signed-reviewed.',
        c: 'Threatens to walk over one fixable line. Costly: out of proportion. Goodwill -2; Maya fixes it anyway (sets fixed and threat, which bars the great ending).',
        d: 'Near miss: an email is written and dated, but you still sign "reviewed". Fine. Sets signed-reviewed and email.',
      },
    },
    {
      tests: 'Letting the alternative go only once the signed copy is back.',
      basis: 'METHOD.md stage 6 (keep the alternative until the letter is read and signed); Getting to Yes (the alternative as the measure).',
      why: 'Order is the whole skill. If you signed "reviewed", keeping Halden open is what turns a bad ending into a second look. B pleases Maya and is the costly near miss.',
      options: {
        a: 'Keeps Halden until the countersigned copy is back, then calls the same day. Best. Sets kept-alt.',
        b: 'Near miss with a hidden cost: goodwill +1, but Halden goes before HR has countersigned. Costly. Sets halden-gone.',
        c: 'Shops an agreed deal. Costly: it spends Maya\'s trust on a long shot. Goodwill -2, sets kept-alt and shopped.',
        d: 'Near miss: keeps the option, but keeps Halden waiting for nothing once signed. Fine. Sets kept-alt and waiting, which bars the great ending.',
      },
    },
  ],
};
