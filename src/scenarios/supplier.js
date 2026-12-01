import { breach, defensible, ending, mistake, prepStep, roundBased, strong } from './authoring.js';

const split = s => s.offer === 'split';

/** @type {import('../engine/types.js').Scenario} */
const supplierCase = {
  id:'supplier', number:'05', icon:'supplier', color:'purple', title:'The Friday deadline', place:'Supplier call',
  person:'Taylor', role:'Print supplier', initials:'T',
  focus:'Pressure · Alternatives',
  blurb:'Your supplier demands a rush fee. You have a backup deadline and two different delivery needs.',
  source:'Original scenario inspired by the book’s treatment of pressure tactics and BATNA.',
  brief:'Your event needs 200 printed packs by Friday and another 800 by Wednesday. Your incumbent supplier has quoted A$3,000 plus a A$900 rush fee for the order, with ten minutes to decide.',
  fallback:'A second printer can deliver 200 by Friday and 800 by Wednesday for A$3,350, guaranteed in writing if you confirm by noon. You’d switch for any incumbent offer that costs more or lacks a Friday commitment.',

  prep:{
    intro:'You need 200 packs by Friday and 800 by Wednesday. Your usual printer quotes A$3,900. A backup can guarantee both deliveries for A$3,350 until noon. A third printer quotes A$3,100 and can only guarantee Wednesday. The Friday packs are essential. Which fallback serves you best?',
    plan:prepStep('Fallback for this brief', [
      { id:'book-second-printer', advances:true,
        say:'Book the second printer before noon.',
        reply:'That’s your BATNA. You can get both deliveries for A$3,350 in writing, provided you book before noon.',
        tradeoff:['Covers both deadlines at a known price.', 'You have to book by noon.'] },
      { id:'book-cheapest-printer',
        say:'Book the A$3,100 printer and hope for Friday.',
        reply:'The lower quote saves A$250, and Wednesday is firm. You still need 200 packs on Friday. Which alternative protects the deadline as well as the price?',
        tradeoff:['Would cost A$250 less.', 'The printer cannot guarantee the essential Friday delivery.'] },
      { id:'wait-until-tomorrow',
        say:'Wait until tomorrow and see if their price falls.',
        reply:'Waiting would cost you the guaranteed backup at noon. Which deadline can you act on today?',
        tradeoff:['Keeps your search open.', 'The confirmed backup expires at noon.'] }
    ]),
    check:'Your current printer floats A$3,250, with Wednesday in writing and Friday “best effort.” Is this better than your fallback?',
    compare:prepStep('Compare the terms', [
      { id:'saving-is-enough',
        say:'Yes. Saving A$100 is enough to make the switch unnecessary.',
        reply:'The A$100 saving is real. The Friday packs might not arrive. Compare the price and delivery promises together.',
        tradeoff:['Saves A$100 if both jobs arrive on time.', 'Friday is best effort and matters more than the saving.'] },
      { id:'only-with-friday-in-writing', advances:true,
        say:'Only if they guarantee Friday in writing before the backup expires.',
        reply:'Right. The price beats your backup, but the delivery terms don’t yet. Protect the noon deadline while you test whether they can commit.',
        tradeoff:['Uses the firm backup as a benchmark for price and delivery.', 'You must get written terms before the backup expires.'] },
      { id:'always-take-backup',
        say:'No. Always take the backup once you’ve identified it.',
        reply:'The backup sets a benchmark. Your current printer could beat it by offering the same commitments for less.',
        tradeoff:['Protects the delivery dates immediately if you book the backup.', 'It gives up the chance of better terms from your usual printer.'] }
    ]),
    baseline:'A$3,350 or less with both delivery dates firm in writing. The guaranteed backup expires at noon.'
  },

  drill:{
    situation:'A courier charges extra to deliver all 20 boxes by 9 am. Only four need to arrive then. A second courier can guarantee four at 9 am and the rest at noon for A$160 if booked by 4 pm.',
    prompt:'What does this have in common with the print order? Write a reply to the first courier that could improve the deal and keep your backup available.',
    development:'The first courier offers A$145 but can only guarantee noon for all boxes. The A$160 backup still has its 4 pm cutoff. What do you do?',
    close:'Take the backup by 4 pm unless the first courier commits to four boxes by 9 am before then.',
    pattern:'Both quotes price urgency across a whole order. Splitting out the urgent part can reduce cost while preserving the deadline that matters.',
    example:'Could you guarantee four boxes by 9 am and the other sixteen by noon? I can confirm if you can put both delivery times in writing by 4 pm and quote A$160 or less.',
    checklist:['Did you specify what each delivery needs to contain?', 'Did you protect the deadline for using the backup?']
  },

  initialState:() => ({}),

  ...roundBased([
    {
      label:'Respond under pressure',
      line:() => 'We need confirmation in ten minutes. The total is A$3,900 if all packs go through the rush queue.',
      moves:[
        { id:'test-deadline',
          say:'I can decide quickly. What happens in ten minutes, and what part of the job actually needs the rush queue?',
          reply:'Our production planner locks the morning queue then. Finishing is the bottleneck. We can squeeze in about 250 packs.',
          verdict:strong, title:'Name the pressure',
          reason:'You tested the deadline without accusing Taylor. You learned the real production constraint.',
          tradeoff:['Gets information about the real deadline and capacity.', 'You still need to specify what goes into the rush slot.'],
          effect:{ capacity:true } },
        { id:'threaten',
          say:'If you’re going to pressure us, I’ll tell everyone to drop you as a supplier.',
          reply:'I can keep discussing the schedule. I can’t change our capacity.',
          verdict:breach, title:'People and problem',
          reason:'The threat puts the working relationship under strain and gives you little information about cost or capacity.',
          repair:'Withdraw the threat. Ask what changes in ten minutes and check what is actually in the rush queue.',
          tradeoff:['Makes your frustration and urgency unmistakable.', 'Threatens unrelated reputational harm and gives you little operational information.'],
          effect:{ strained:true } },
        { id:'ask-discount',
          say:'Can you reduce the fee to A$500? We’re a repeat customer.',
          reply:'I can ask, but it would still be based on rushing all 1,000 packs.',
          verdict:defensible, title:'Positions',
          reason:'You asked for a concession before testing whether you need the service that’s driving the charge.',
          repair:'Check how many packs need the rush service before bargaining over the fee.',
          tradeoff:['Opens a conversation about price.', 'Leaves all 1,000 packs in the rush queue.'] }
      ]
    },
    {
      label:'Change the order',
      line:s => s.capacity ? 'We can fit 250 in the rush slot. Does your event really need the full thousand on Friday?' : 'I can check our options quickly. What do you actually need by Friday?',
      moves:[
        // Offered first, and only after an unrepaired threat. It does not use up the round.
        { id:'repair-threat', stay:true,
          when:s => Boolean(s.strained) && !s.repaired,
          say:'I shouldn’t have threatened your reputation. Can we reset? What changes in ten minutes, and how many packs fit the rush slot?',
          reply:'Okay. The planner locks the queue in ten minutes. There’s room for about 250 packs, and I’ll need the planner to confirm your slot.',
          verdict:strong, title:'Repair under pressure',
          reason:'You took responsibility for the threat and learned what the deadline controls. The Friday slot still needs confirmation.',
          tradeoff:['Reopens discussion and reveals the actual production deadline.', 'The planner still has to confirm Friday delivery.'],
          effect:{ repaired:true, capacity:true } },
        { id:'waive-fee',
          say:'Could you just waive the fee and still guarantee the whole order by Friday?',
          reply:'No. The quantity is too large for our available finishing time.',
          verdict:mistake, title:'Options for mutual gain',
          reason:'Waiving the charge would leave the underlying capacity problem intact.',
          repair:'Separate the 200 urgent packs from the 800 that can arrive Wednesday.',
          tradeoff:['Makes your desire for a lower fee clear.', 'Asking to waive the fee cannot fix the capacity limit.'],
          effect:{ offer:'full' } },
        { id:'split-order',
          say:'We need 200 Friday and 800 Wednesday. Could you rush only the first 200 and quote both deliveries as a package?',
          verdict:strong, title:'Options for mutual gain',
          tradeoff:['Matches the rush slot to the packs you actually need.', 'You still need firm dates in writing.'],
          outcomes:[
            { when:s => Boolean(s.strained),
              reply:'We can do that for A$3,250. I can guarantee Wednesday. I’ll need our planner to confirm Friday.',
              reason:'The split makes the job feasible. The Friday promise is still missing, so compare the actual commitment with your fallback.',
              effect:{ offer:'tentative' } },
            { reply:'Yes. We can commit to both dates in writing for A$3,250 total.',
              reason:'You removed rush work that had little value to you and reduced the load on the supplier.',
              effect:{ offer:'split' } }
          ] },
        { id:'all-by-friday',
          say:'We can pay A$3,300 if you get all 1,000 here by Friday.',
          reply:'I can try, but I still can’t guarantee Friday for a thousand. Wednesday is safe.',
          verdict:mistake, title:'BATNA',
          reason:'The price is within your limit. Missing the required Friday delivery makes it worse than your backup.',
          repair:'Offer a staged order and ask for a firm Friday commitment.',
          tradeoff:['Puts a concrete budget on the table.', 'Asks for a deadline on 1,000 packs that the supplier cannot guarantee.'],
          effect:{ offer:'tentative' } }
      ]
    },
    {
      label:'Verify delivery',
      line:s => ({
        split:'A$3,250 total. Two hundred on Friday and eight hundred on Wednesday. Both dates will be on the order.',
        tentative:'We can confirm Wednesday in writing. Friday is still best effort for now.',
        full:'I still can’t promise all 1,000 packs by Friday. The A$3,900 quote remains open for the rush attempt.'
      }[s.offer]),
      moves:[
        { id:'confirm-order',
          say:'I’ll confirm on those terms. Please send the order and the delivery schedule.',
          reply:'I’ll send the order with the commitments we’ve discussed.',
          title:'Commitment',
          effect:{ decision:'accept' },
          outcomes:[
            { when:split, verdict:strong,
              reason:'The price and deadlines both beat the available backup.',
              tradeoff:['Closes on a better price with both dates committed.', 'You still need to check both dates on the order.'] },
            { verdict:mistake,
              reason:'You took on a Friday risk that your guaranteed backup would have covered.',
              repair:'Confirm the Friday delivery or book the printer that guarantees it.',
              tradeoff:['Moves quickly on a quote.', 'Leaves the essential Friday batch without a guarantee.'] }
          ] },
        { id:'use-backup',
          say:'Thanks. I’ll place this order with the other printer before noon.',
          reply:'Understood. Let’s revisit regular orders after the event.',
          title:'BATNA',
          tradeoff:['Secures the two batches with firm dates.', 'You might pay more if the incumbent can guarantee the same delivery.'],
          effect:{ decision:'leave' },
          outcomes:[
            { when:split, verdict:defensible,
              reason:'The backup is reliable, and costs A$100 more for the same committed deliveries.',
              repair:'Compare the guaranteed packages before committing.' },
            { verdict:strong,
              reason:'You chose the available printer that guarantees the deliveries you need.' }
          ] },
        { id:'conditional-close',
          say:'Can your planner confirm 200 on Friday and 800 on Wednesday for A$3,350 or less, in writing, before noon? I’ll use the other printer if we can’t lock that in.',
          reply:s => s.offer === 'split' ? 'Yes. I’ll send the existing A$3,250 order now.' : s.offer === 'tentative' ? 'The planner confirms the 200 slot. I can send both dates at A$3,250 now.' : 'I can’t get a revised quote before noon. Confirm your backup while you still can.',
          verdict:strong, title:'BATNA',
          reason:'You made your price, delivery and timing requirements clear, while protecting the time needed to use the alternative.',
          tradeoff:['Tests a specific commitment while protecting your fallback.', 'Requires time to contact the backup before noon if the supplier declines.'],
          effect:{ decision:'conditional' } }
      ]
    }
  ], s => {
    if ((s.decision === 'accept' && s.offer === 'split') || (s.decision === 'conditional' && s.offer !== 'full')) return ending('Agreement', 'Both deliveries secured', 'You pay A$3,250. The supplier commits in writing to 200 packs on Friday and 800 on Wednesday.', 'Replay with the waiver request and see when it makes sense to switch to the backup.');
    if (s.decision === 'leave' || s.decision === 'conditional') return ending('Fallback used', 'You booked the backup printer', 'The two deliveries are guaranteed in writing for A$3,350. You exercised the backup before its deadline.', s.offer === 'split' ? 'Compare the backup with the incumbent’s written A$3,250 package before switching.' : 'Try splitting the order earlier to see whether the incumbent can meet your requirements.');
    return ending('Weak agreement', 'Friday is still at risk', 'You placed the order without a firm Friday commitment. Your fallback would have guaranteed the two delivery dates.', 'Translate “rush” into dated quantities and compare only what each supplier will commit to.');
  })
};

export { supplierCase };
