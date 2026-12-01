import { defensible, ending, mistake, prepStep, roundBased, strong } from './authoring.js';

const agreed = s => s.value === 15300;

/** @type {import('../engine/types.js').Scenario} */
const claimCase = {
  id:'claim', number:'04', icon:'claim', color:'peach', title:'The write-off', place:'Insurance call',
  person:'Jordan', role:'Claims adjuster', initials:'J',
  focus:'Objective criteria · Evidence',
  blurb:'The insurer has offered A$12,400 for your car. What would count as a comparable replacement?',
  source:'Adapted from the book’s damaged-car insurance dialogue. The policy, evidence and figures here are fictional.',
  brief:'Your parked car was written off. In this case your policy pays local market value for a comparable car. The first offer is A$12,400. You found three same-trim local listings priced A$15,400–A$16,000.',
  fallback:'You can request an independent valuation for A$350 and wait two weeks. For this exercise, the listings and review risk make A$15,000 a reasonable minimum for settling today.',

  prep:{
    intro:'Your car was written off. The insurer offers A$12,400 under a market-value policy. You found similar cars listed for A$15,400–A$16,000. You can request an independent valuation for A$350 and wait about two weeks. What’s your fallback if talks stall?',
    plan:prepStep('Fallback for this brief', [
      { id:'counter-at-16000',
        say:'Counter at A$16,000.',
        reply:'A$16,000 is a proposal. The insurer can say no. What next step would remain available after that?',
        tradeoff:['Sets a target and signals that the first number is too low.', 'The insurer can reject the counteroffer.'] },
      { id:'request-valuation', advances:true,
        say:'Request the independent valuation and allow two weeks.',
        reply:'That’s your BATNA here. You can request it for A$350. The process is available but the amount it supports is uncertain.',
        tradeoff:['Gives you access to a second valuation without a deal.', 'Costs A$350 and takes about two weeks, with an uncertain result.'] },
      { id:'buy-and-assume',
        say:'Buy one of the listings and assume the insurer will reimburse it.',
        reply:'Buying the car won’t commit the insurer to its price. Which available process can actually give you a second valuation?',
        tradeoff:['Would get you into a replacement car sooner.', 'It creates a purchase cost without a guarantee of reimbursement.'] }
    ]),
    check:'In this exercise, A$15,000 is your minimum for settling today, given the fee and the chance that a review comes back lower. The insurer offers A$14,200 to close the claim immediately. What would you do?',
    compare:prepStep('Compare the terms', [
      { id:'accept-better-than-first',
        say:'Accept, since it’s better than their first offer.',
        reply:'Their first offer tells you how much they’ve moved. What matters now is how A$14,200 compares with your threshold and the review option.',
        tradeoff:['Gives you a quick, certain settlement.', 'It is below your A$15,000 threshold.'] },
      { id:'treat-floor-as-guaranteed',
        say:'Treat A$15,000 as the guaranteed result of independent review.',
        reply:'A$15,000 is your threshold for settling now. The review could come in higher or lower, and you still pay the fee.',
        tradeoff:['Keeps the review option in view.', 'The valuation can come back higher or lower, and the fee still applies.'] },
      { id:'keep-open-and-review', advances:true,
        say:'Keep the claim open and request the valuation if they hold at A$14,200.',
        reply:'That fits your threshold. You’re choosing a stronger chance at a fair valuation, with A$350, a wait and some uncertainty attached.',
        tradeoff:['Protects your threshold and keeps independent review open.', 'Review brings a cost, a wait and an uncertain valuation.'] }
    ]),
    baseline:'Settle today at A$15,000 or more. Otherwise, compare the offer with an independent review that costs A$350 and takes about two weeks.'
  },

  drill:{
    situation:'A repairer quotes A$1,100 for a job. You have an A$750 quote that appears to cover the same work. The repairer says the jobs are different.',
    prompt:'What does this have in common with the car valuation? Write what you’d say to work out whether the two quotes are comparable.',
    development:'The repairer shows you that the A$750 quote excludes a A$220 replacement part included in the higher quote. How would you compare them now?',
    close:'Add the part to bring the lower quote to A$970, then check whether labour, warranty and scope also match.',
    pattern:'Both cases involve competing numbers that may use different assumptions. Agree on what counts as comparable and apply the same checks to both offers.',
    example:'Can we put the parts, labour and warranty from both quotes side by side? If my quote leaves something out, let’s price that difference separately.',
    checklist:['Did you name what makes the comparison fair?', 'Would you accept the same standard if it supported the higher price?']
  },

  initialState:() => ({}),

  ...roundBased([
    {
      label:'Question the starting point',
      line:() => 'We can offer A$12,400. That’s the market value in our system.',
      moves:[
        { id:'ask-method',
          say:'Can you send the vehicles and adjustments behind that number so I can compare them with mine?',
          reply:'Yes. We used a base-trim listing and made a mileage adjustment. I’ll send the table.',
          verdict:strong, title:'Objective criteria',
          reason:'Asking for the calculation gave you something specific to test.',
          tradeoff:['Exposes the insurer’s comparables and adjustments.', 'You still need to propose a defensible comparison.'],
          effect:{ table:true } },
        { id:'demand-16000',
          say:'I need A$16,000. Your first offer is far too low.',
          reply:'I can record a counteroffer. What evidence would justify that amount?',
          verdict:defensible, title:'Positions',
          reason:'A counteroffer signals the gap. The adjuster still needs a reason to revise the valuation.',
          repair:'Support the counteroffer with comparable vehicles and agreed adjustments.',
          tradeoff:['Makes the size of the gap clear.', 'Gives the adjuster little basis to change the valuation.'] },
        { id:'offer-14000',
          say:'I can take A$14,000 today if you move a little.',
          reply:'I might have discretion there. Are you saying A$14,000 reflects the car’s value?',
          verdict:mistake, title:'BATNA',
          reason:'You offered below your own settling threshold before examining the evidence.',
          repair:'Ask for the valuation method before offering a number below your own threshold.',
          tradeoff:['Offers a fast settlement.', 'Concedes below your floor before checking the evidence.'] }
      ]
    },
    {
      label:'Agree on the comparison',
      line:s => s.table ? 'You’re right to check the trim. What replacements did you find?' : 'If you want us to review it, what evidence can you send?',
      moves:[
        { id:'highest-listing',
          say:'The highest listing is A$16,000. That should be the payout.',
          reply:'That’s an asking price. Why would we use only the highest example?',
          verdict:mistake, title:'Objective criteria',
          reason:'The listing is relevant. Cherry-picking the top price weakens the case for using a shared standard.',
          repair:'Use the full sample of comparable listings and adjust them using the same rules.',
          tradeoff:['Provides a relevant same-trim reference.', 'A single high asking price leaves the valuation open to challenge.'] },
        { id:'all-three-listings',
          say:'I’ll send all three same-trim listings. Can we use the same mileage adjustment method on each and account for asking versus sale prices?',
          reply:'Yes. That comparison gives A$15,300. I can approve that on this call.',
          verdict:strong, title:'Objective criteria',
          reason:'You picked relevant comparables and agreed how to account for differences. The same method could have moved the valuation either way.',
          tradeoff:['Applies the same mileage and sale-price assumptions to the whole set.', 'The adjusted answer could be higher or lower.'],
          effect:{ value:15300 } },
        { id:'split-difference',
          say:'Can we simply go halfway between your number and A$16,000?',
          reply:'That’s A$14,200. I can approve that as a settlement figure.',
          verdict:mistake, title:'Options for mutual gain',
          reason:'The midpoint reflects two opening numbers. It remains below your settling threshold and says little about replacement value.',
          repair:'Check the offer against replacement evidence and the A$15,000 floor.',
          tradeoff:['Offers a quick number the adjuster can authorize.', 'The midpoint is arbitrary and below your minimum.'],
          effect:{ value:14200 } }
      ]
    },
    {
      label:'Settle or review',
      line:s => s.value === 15300 ? 'I can send A$15,300 in writing with the valuation basis. Shall I close the claim?' : s.value === 14200 ? 'I can issue A$14,200 today. Shall I close the claim?' : 'Without an agreed comparison I can approve A$13,600. Shall I close the claim?',
      moves:[
        { id:'accept-in-writing',
          say:'Send the amount and valuation in writing. On receipt, I’ll accept the offer.',
          reply:'I’ll send the settlement details for your approval.',
          title:'Commitment',
          tradeoff:['Gets a firm payout quickly if the valuation meets your needs.', 'Accepting closes off the review route.'],
          effect:{ decision:'accept' },
          outcomes:[
            { when:agreed, verdict:strong,
              reason:'You confirmed the key terms and settled above your minimum.' },
            { verdict:mistake,
              reason:'You chose speed and certainty, but the amount fell below the minimum you set for today.',
              repair:'Consider independent review or hold the offer open to check the figures.' }
          ] },
        { id:'independent-review',
          say:'Keep the claim open. I’ll pay for the independent valuation and send it through.',
          reply:'I’ll note the file for independent review and send the submission instructions.',
          title:'BATNA',
          effect:{ decision:'review' },
          outcomes:[
            { when:agreed, verdict:defensible,
              reason:'Review keeps a route open, but adds A$350 and two weeks after you already received a supported offer above your threshold.',
              repair:'Compare the likely gain with the valuation fee and wait.',
              tradeoff:['Keeps the door open to a higher valuation.', 'Adds a fee and delay to an offer that already meets your threshold.'] },
            { verdict:strong,
              reason:'You’re using an available review process. The extra cost and wait are the price of testing an offer below your threshold.',
              tradeoff:['Keeps you from closing below your threshold.', 'Costs A$350, takes time and could come back lower.'] }
          ] },
        { id:'hold-48-hours',
          say:'Send the full comparison table and leave the offer open for 48 hours so I can check it.',
          reply:'I can hold it open for 48 hours and send the material today.',
          verdict:strong, title:'Objective criteria',
          reason:'You preserved the offer and created time to inspect the maths. The claim remains open.',
          tradeoff:['Preserves the offer while you check its basis.', 'Delays payment and gives you only 48 hours.'],
          effect:{ decision:'pause' } }
      ]
    }
  ], s => {
    const amount = (s.value ?? 13600).toLocaleString('en-AU');
    if (s.decision === 'review') return ending('Fallback used', 'Valuation review requested', 'You spend A$350 and wait an estimated two weeks. The independent valuation may support a higher amount, a lower amount, or the current offer.', 'Compare the likely net gain after the fee and wait with the amount available today.');
    if (s.decision === 'pause') return ending('Unresolved', 'You have 48 hours', 'The A$' + amount + ' offer remains open while you check the valuation. You can decide once you’ve reviewed the evidence.', 'Use the time to check adjustments and compare the offer with the cost and plausible upside of review.');
    return s.value === 15300
      ? ending('Agreement', 'A$15,300 settlement', 'The insurer revised the offer using agreed comparables. You settled above your A$15,000 threshold with a written valuation.', 'Replay and try splitting the difference to see how an arbitrary starting point affects the outcome.')
      : ending('Weak agreement', 'A$' + amount + ' settlement', 'You got a quick payment below the minimum you set. Closing the claim ends the review option in this exercise.', 'Ask for the comparable vehicles and agree how mileage, trim and asking prices will be adjusted.');
  })
};

export { claimCase };
