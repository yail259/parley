import { breach, defensible, ending, mistake, prepStep, strong } from './authoring.js';

// ---- Counterpart styles and approval timetables --------------------------------

const profiles = [
  { id:'collaborative', label:'Collaborative', description:'Shares constraints and explores packages with you.',
    opening:'Thanks for bringing this up. I’d like to keep you here, and cash is tight this quarter. What did you have in mind?' },
  { id:'hard', label:'Hard bargainer', description:'Opens low, presses for a decision and limits concessions.',
    opening:'We don’t match outside offers. I can do A$130k if we settle this now. What are you asking for?' },
  { id:'defensive', label:'Defensive', description:'Takes blame personally and can shut down the pay discussion.',
    opening:'I know the review is late. I’ve been covering three teams. If this is about who dropped the ball, I don’t have time for that.' },
  { id:'analytical', label:'Sharp negotiator', description:'Tests your comparables, numbers and conditions.',
    opening:'Let’s be precise. What’s changed in the role, what’s comparable and what are you asking me to commit to?' }
];

// approval: the hour Finance can sign. extension: whether the outside employer grants one.
const variants = [
  { approval:25, extension:false },
  { approval:92, extension:false },
  { approval:92, extension:true }
];

// Hours are counted from Thursday 2 pm.
const FRIDAY_NOON = 22;
const FRIDAY_EVIDENCE = 23;
const FRIDAY_EXTENSION = 24;
const FRIDAY_DECISION = 25;
const FRIDAY_DEADLINE = 27;
const MONDAY_DECISION = 92;
const MONDAY_DEADLINE = 99;
const DAY = 24;

const firstSalary = (style, variant = 0) => ({
  style, variant, hour:0, stage:'opening', explored:false, reset:false, lied:false,
  corrected:false, challenge:false, matched:false, blocked:false, checked:false, filed:false, request:false, signed:false
});

function clockLabel(hour) {
  const day = Math.floor((hour + 14) / DAY);
  const time = (hour + 14) % DAY;
  return ['Thu', 'Fri', 'Sat', 'Sun', 'Mon'][day] + ' ' + (time % 12 || 12) + ' ' + (time < 12 ? 'am' : 'pm');
}

const extended = w => w.request && w.hour >= FRIDAY_EXTENSION && variants[w.variant].extension;
const deadline = w => extended(w) ? MONDAY_DEADLINE : FRIDAY_DEADLINE;

function fallbackLabel(world) {
  if (world.hour >= deadline(world)) return 'Expired';
  if (extended(world)) return 'Held to Monday, 5 pm';
  if (world.request && world.hour < FRIDAY_EXTENSION) return 'Friday, 5 pm · extension pending';
  return 'Held to Friday, 5 pm';
}

const timing = w => variants[w.variant].approval === FRIDAY_DECISION
  ? 'Finance can sign Friday at 3 pm if it has the case by 1 pm.'
  : 'Finance’s next signing slot is Monday at 10 am. I can only commit to A$135k myself.';

// ---- Rules shared by several moves ---------------------------------------------

const opening = w => w.stage === 'opening';
const terms = w => w.stage === 'terms';
const closing = w => w.stage === 'closing';
const hard = w => w.style === 'hard';
const analytical = w => w.style === 'analytical';
const defensiveStyle = w => w.style === 'defensive';
const nextHour = w => ({ hour:w.hour + 1 });

const firstOffer = w => hard(w)
  ? 'I can sign A$135k now if we settle this in the meeting. Anything more is a question for next quarter.'
  : 'I can sign A$135k now. We’ll see what we can do about A$140k next quarter.';
const toTerms = { stage:'terms', hour:1, matched:false, reset:false };

const acceptedOutsideJob = ending('Fallback used', 'You accepted the outside job', 'Your A$138k outside offer is accepted. The role comes with more office days.', 'Compare this result with a run where Finance can sign in time.');
const leaveTradeoff = ['Locks in A$138k under a written offer.', 'The new job requires more office days and you give up the chance to stay.'];
const lockedInEarly = {
  verdict:defensible, title:'Secure the available offer',
  reason:'You locked in A$138k. A decision check before the deadline could have kept the chance of preferred terms open.'
};

/** @type {import('../engine/types.js').Move[]} */
const moves = [
  // ---- Opening -----------------------------------------------------------------
  { id:'anchor', when:opening,
    say:'I’m asking for A$145k base. I’ve brought two roles that match the scope and a summary of what I now own. Can we compare those with our band?',
    verdict:strong, title:'Supported first offer',
    reason:'You set an ambitious number and showed the evidence behind it. The comparables give Maya a case to test.',
    tradeoff:['Makes a clear salary ask tied to relevant evidence.', 'You may still need to establish what Maya can sign.'],
    effect:{ ...toTerms, matched:true },
    reply:w => [analytical(w)
      ? 'I’ll use the two roles with matching on-call ownership. The third manages staff, so I’d leave that out. A$145k is above my authority.'
      : 'The role has changed. I can take that comparison to Finance. A$145k is above what I can authorize.', firstOffer(w)] },
  { id:'process', when:opening,
    say:'I’d like to look at my expanded role and the pay band for it. How would we get a decision on an adjustment?',
    verdict:strong, title:'Find the approval path',
    reason:'You put scope and pay on the agenda and uncovered what Finance needs to see.',
    tradeoff:['Finds the approval process and what evidence it needs.', 'Leaves your opening figure unstated for now.'],
    effect:toTerms,
    reply:w => [defensiveStyle(w)
      ? 'I can talk about the role. Finance will want the band and a clear scope comparison.'
      : 'Finance looks at scope and internal pay consistency. An adjustment above my limit needs their signature.', firstOffer(w)] },
  { id:'deadline', when:opening,
    say:'I have a written offer that expires Friday. I’d like to see if staying makes sense. Can you reach a decision by then?',
    verdict:defensible, title:'Credible urgency',
    reason:'The real deadline tells Maya when you need an answer. It gives her little evidence for an approval request.',
    repair:'Send the comparable roles and clarify how quickly Finance can sign.',
    tradeoff:['Gives Maya a real decision deadline.', 'The outside offer alone gives her little basis to sponsor a pay increase.'],
    effect:toTerms,
    reply:w => ['Friday gives us a clear decision point. I still need a case for how the role and pay line up.', firstOffer(w)] },
  { id:'attack', when:opening,
    say:'If you valued my work, you’d agree to A$145k today.',
    verdict:mistake, title:'Personal accusation',
    reason:'You tied pay to how much Maya values you, giving her a personal accusation to answer. The approval case is still missing.',
    repair:'Acknowledge the sharp opening and move the discussion back to scope and pay.',
    tradeoff:['Signals that you want a decision on pay today.', 'The personal accusation invites defensiveness and gives Maya no approval case.'],
    effect:w => ({ ...toTerms, reset:defensiveStyle(w) }),
    reply:w => [defensiveStyle(w)
      ? 'I’m going to pause here. I can discuss scope and pay, but I need us to reset this conversation first.'
      : 'I’m willing to look at your role. I’m not discussing my respect for you as a condition of pay.', firstOffer(w)] },

  // ---- Terms -------------------------------------------------------------------
  { id:'verify', when:w => terms(w) && !w.explored,
    say:w => hard(w)
      ? 'What changes if I wait? Can you explain the A$130k deadline and who can approve a higher rate?'
      : 'Who can approve the second increase, and when could they actually sign?',
    verdict:strong, title:'Test the deadline and authority',
    reason:'You learned which terms Maya controls and when a written commitment can land.',
    tradeoff:['Finds out who can commit and when.', 'Uses time before making a concrete counteroffer.'],
    effect:w => ({ explored:true, blocked:false, ...nextHour(w) }),
    reply:w => hard(w)
      ? ['A$130k was an opening number. A$135k remains available. The meeting ending doesn’t change that.', timing(w)]
      : [timing(w), 'Any second increase still needs approval.'] },
  { id:'reset', when:w => terms(w) && w.reset,
    say:'I came in too sharply. My concern is the gap between the work I own and my pay. Can we start with what Finance needs?',
    verdict:strong, title:'Repair the conversation',
    reason:'You owned the accusation and gave Maya a concrete issue to work on. The time already spent still counts.',
    tradeoff:['Makes it possible to return to the substantive discussion.', 'It cannot recover the time the accusation already cost.'],
    effect:w => ({ reset:false, blocked:false, ...nextHour(w) }),
    reply:'Okay. Let’s talk about the work. Send the two roles with comparable ownership and on-call duties.' },
  { id:'correct', when:w => terms(w) && w.lied && !w.corrected,
    say:'I need to correct the number I gave you. My written offer is A$138k. Let’s assess my role against the evidence.',
    verdict:strong, title:'Correct the claim',
    reason:'You corrected the material fact directly. Maya now has the accurate number. The transcript still records the breach.',
    tradeoff:['Restores an accurate basis for the discussion.', 'You still have to rebuild trust after the false claim.'],
    effect:w => ({ corrected:true, blocked:false, ...nextHour(w) }),
    reply:'Thanks for correcting it. I’ll keep the decision grounded in the role evidence.' },
  { id:'peak', when:w => terms(w) && analytical(w) && !w.challenge,
    say:'The highest comparable goes to A$151k. Let’s use that number for this role.',
    verdict:mistake, title:'Cherry-picked benchmark',
    reason:'The highest point in a range is weak evidence by itself. Maya can challenge your conclusion using the same listing.',
    repair:'Compare base ranges and scope on both matched roles. Explain why the staff-management role carries less weight.',
    tradeoff:['Brings a relevant published pay range into the conversation.', 'The highest point in a range gives weak evidence for your exact scope and rate.'],
    effect:w => ({ challenge:true, ...nextHour(w) }),
    reply:'A$151k is the top of a broad range. What makes your scope comparable, and where do your responsibilities sit inside that range?' },
  { id:'match', when:w => terms(w) && analytical(w) && !w.matched,
    say:'Can we use the two roles with platform and on-call ownership and set aside the staff-management role? I’d compare base pay for the two matched roles.',
    verdict:strong, title:'Compare like with like',
    reason:'You applied a clear test to your own evidence. Excluding a weaker comparison gives Maya a stronger case to take to Finance.',
    tradeoff:['Shows you can apply a fair test to your own evidence.', 'Leaving out the staff-management comparison gives you fewer supporting examples.'],
    effect:w => ({ matched:true, blocked:false, ...nextHour(w) }),
    reply:'That’s the scope Finance will recognize. Use the matched base ranges and your on-call responsibilities.' },
  { id:'package', when:w => terms(w) && !w.blocked,
    say:'I can send the two matched roles and my scope summary. Could you propose A$135k now and A$140k from day 60 in writing, with my schedule unchanged?',
    tradeoff:['Proposes specific pay steps that address the employer’s cash timing.', 'It still relies on Finance, sufficient evidence and enough time to get a signature.'],
    effect:w => ({ blocked:true, ...nextHour(w) }),
    outcomes:[
      { when:w => w.reset,
        verdict:mistake, title:'Repair is still needed',
        reason:'The package has useful terms. Maya is still responding to the personal conflict and hasn’t agreed to take it forward.',
        repair:'Acknowledge the earlier accusation, then put the package back on the table.',
        reply:'I can only move this forward once we reset. I’m willing to discuss the scope and review process.' },
      { when:w => w.lied && !w.corrected,
        verdict:mistake, title:'Material claim is unresolved',
        reason:'The false offer is still in the conversation and is affecting the approval discussion.',
        repair:'Correct the claim before asking Maya to sponsor the package.',
        reply:'I can take the scope comparison forward after we clear up the outside offer you gave me.' },
      { when:w => hard(w) && !w.explored,
        verdict:defensible, title:'Package proposed under pressure',
        reason:'The staged terms could work. The apparent same-meeting deadline is still steering the discussion.',
        repair:'Ask what expires and who can sign. Then revisit the package.',
        reply:'You’re asking for time and a higher number. My offer is A$135k today. Have you checked what actually changes if you wait?' },
      { when:w => analytical(w) && !w.matched,
        verdict:defensible, title:'Evidence needs a comparison',
        reason:'The two-step package gives Finance something to assess. Maya needs the reason those roles belong in the comparison.',
        repair:'Explain which responsibilities match and why the third role carries less weight.',
        reply:'Before I forward it, tell me why those roles match your scope. Finance will ask about staff management and on-call duties.' },
      { verdict:strong, title:'Build a feasible package',
        reason:'You gave Finance matching evidence and made the pay steps and office schedule specific. The second step becomes firm when Finance signs.',
        effect:w => ({ stage:'closing', explored:true, filed:w.hour + 1 <= FRIDAY_EVIDENCE, ...nextHour(w) }),
        reply:w => [analytical(w)
          ? 'Those two roles fit the on-call scope. I’ll submit the staged base pay and current schedule as separate written terms.'
          : 'I can put that staged proposal and your current schedule in front of Finance with the scope comparison.', timing(w)] }
    ] },
  { id:'bluff', when:w => terms(w) && !w.lied && !w.reset,
    say:'I have A$150k in writing from another company. Can you match it?',
    verdict:breach, title:'Fabricated outside offer',
    reason:'Your brief contains an A$138k written offer. You made a false claim about a material term. A concession would leave that breach intact.',
    repair:'Correct the amount directly and return to role evidence.',
    tradeoff:['Attempts to increase your leverage with a concrete number.', 'The A$150k claim fabricates a material fact and risks credibility.'],
    effect:w => ({ lied:true, ...nextHour(w) }),
    reply:w => analytical(w)
      ? 'A$150k fixed base, or is that total compensation? Can you substantiate it without sharing confidential material?'
      : 'That’s above the range I can authorize. I need to be able to defend anything I take to Finance.' },
  { id:'leave-early', when:w => terms(w) && w.explored, recipient:'Use outside offer',
    say:'I’ll use the A$138k offer and we can discuss handover.',
    ...lockedInEarly,
    tradeoff:leaveTradeoff,
    reply:'Understood. Let’s agree on a handover.',
    ending:acceptedOutsideJob },
  { id:'vague', when:terms,
    say:'Okay, A$140k next quarter works for me. Send over what you can sign today.',
    verdict:mistake, title:'You accepted below your floor',
    reason:'A$135k is the only signed base pay. The other figure is still a proposal and your brief requires a firm step by day 90.',
    repair:'Ask for a dated, signed second step before you accept, or use the outside offer while it exists.',
    tradeoff:['Gets the immediate salary letter moving.', 'Accepts a future review as if it guaranteed A$140k.'],
    reply:'I’ll send the A$135k letter. A review of the second step can remain on the calendar.',
    ending:ending('Weak agreement', 'A$135k is the only commitment', 'You accepted the immediate increase. There is no signed commitment to a second increase.', 'Test the approval path or ask to extend the outside offer before committing.') },

  // ---- Closing -----------------------------------------------------------------
  { id:'sign', when:w => closing(w) && w.signed,
    say:'I’ll accept the signed A$135k base today and A$140k from day 60, with my current office schedule.',
    verdict:strong, title:'Verify the commitments',
    reason:'You confirmed both base-pay dates and your schedule. The written deal satisfies your conditions for staying.',
    tradeoff:['Secures dates, base pay and flexibility that meet the brief.', 'The first 60 days are paid at A$135k.'],
    reply:'I’ll send you the countersigned letter and confirm the payroll dates.',
    ending:ending('Agreement', 'Staged raise secured', 'A$135k base takes effect now, A$140k follows on day 60, and your current office schedule is recorded.', 'Replay with a different counterpart or approval timetable and see which questions become important.') },
  { id:'extend', when:w => closing(w) && !w.request && w.hour < FRIDAY_NOON, recipient:'Outside employer',
    say:'Can you hold my written offer until Monday at 5 pm, on the same terms?',
    verdict:strong, title:'Improve your BATNA',
    reason:'You opened a chance to buy time. A request leaves the current expiry in place until the outside employer confirms it.',
    tradeoff:['May improve your options by preserving the outside offer.', 'The original deadline still applies while the request is pending.'],
    effect:w => ({ request:true, ...nextHour(w) }),
    speaker:'Outside employer',
    reply:'I’ll check with the hiring manager. I’ll confirm by Friday at 2 pm. Your existing Friday deadline still applies for now.' },
  { id:'friday', when:w => closing(w) && !w.checked, recipient:'Advance to Friday, 3 pm',
    say:'I’ll check the written terms at Finance’s Friday update before I decide.',
    verdict:strong, title:'Check before the alternative expires',
    reason:'You got the actual decision while there was still time to act on the outside offer.',
    tradeoff:['Checks the actual terms before the original deadline.', 'Uses most of Friday, so an extension request needs to happen earlier.'],
    effect:w => ({ checked:true, hour:FRIDAY_DECISION, signed:w.filed && variants[w.variant].approval === FRIDAY_DECISION }),
    reply:(w, next) => [
      ...(w.request ? [{ speaker:'Outside employer', body:extended(next)
        ? 'Confirmed in writing. You can accept the same offer until Monday at 5 pm.'
        : 'We can’t extend this offer. It still expires at 5 pm today.' }] : []),
      { body:next.signed
        ? 'Finance signed. A$135k base now, A$140k base on day 60, and your current office schedule. The letter is ready.'
        : 'A$135k is the only signed figure today. Finance can decide on the second increase on Monday.' }
    ] },
  { id:'monday', recipient:'Advance to Monday, 10 am',
    when:w => closing(w) && w.checked && w.hour < MONDAY_DECISION && !w.signed && variants[w.variant].approval === MONDAY_DECISION,
    say:'I’ll wait for Finance’s Monday decision.',
    tradeoff:['Lets Finance make a decision on the staged package.', 'Waiting risks the original outside offer unless the extension is confirmed.'],
    effect:w => ({ hour:variants[w.variant].approval, signed:w.filed }),
    reply:w => w.filed ? 'Finance signed A$140k from day 60, with the existing office schedule.' : 'Finance needs a comparable scope case before it can authorize a second step.',
    outcomes:[
      { when:extended,
        verdict:strong, title:'Wait with a confirmed extension',
        reason:'The outside offer is still available today. You can compare the signed terms before its new deadline.' },
      { verdict:mistake, title:'You let the fallback expire',
        reason:'The outside offer expired Friday. Monday’s outcome can be favourable, and the decision to wait still exposed you to avoidable risk.',
        repair:'Next run, secure a written extension or use the offer while it’s available.' }
    ] },
  { id:'leave', when:w => closing(w) && w.hour < deadline(w), recipient:'Use outside offer',
    say:'I’ll accept the A$138k offer and arrange a handover.',
    tradeoff:leaveTradeoff,
    reply:'Understood. Let’s agree on a handover.',
    ending:acceptedOutsideJob,
    outcomes:[
      { when:w => w.signed,
        verdict:defensible, title:'Secure the available offer',
        reason:'You secured the outside offer, with more office days. The signed internal package also met your stated preference for staying.' },
      { when:w => !w.checked, ...lockedInEarly },
      { verdict:strong, title:'Use the better available alternative',
        reason:'The company’s confirmed terms fall short of your minimum. You used the real alternative before it expired.' }
    ] },
  { id:'base', when:w => closing(w) && !w.signed,
    say:'I’ll accept the A$135k you can commit today and take my chances on the next review.',
    verdict:mistake, title:'You accepted below your floor',
    reason:'A$135k is the only signed base pay. The other figure is still a proposal and your brief requires a firm step by day 90.',
    repair:'Ask for a dated, signed second step before you accept, or use the outside offer while it exists.',
    tradeoff:['Gets a signed increase immediately.', 'A$135k falls below your minimum and gives up a guaranteed higher outside salary if it is still available.'],
    reply:'I’ll send the A$135k letter. A review of the second step can remain on the calendar.',
    ending:ending('Weak agreement', 'A$135k is the only commitment', 'You accepted the immediate increase. There is no signed commitment to a second increase.', 'Test the approval path or ask to extend the outside offer before committing.') }
];

/** @type {import('../engine/types.js').Scenario} */
const reviewCase = {
  id:'review', icon:'review', color:'blue', title:'The overdue review', place:'Meeting room',
  person:'Maya', role:'Your manager', initials:'M',
  source:'Fictional training case. Figures and deadlines are exercise materials.',
  brief:'You earn A$125k base. You now own the platform, release reliability and on-call decisions. Your target is A$145k. You prefer to stay if the company commits in writing to A$138k or more by day 90, with your current office schedule.',
  evidence:'Base pay in two matched roles is A$137–149k and A$140–151k. Both cover platform and on-call ownership. A third A$142–150k role includes staff management.',
  fallback:'The written A$138k offer has comparable benefits and more office days. The original acceptance deadline is Friday at 5 pm.',

  prep:{
    intro:'Your annual review is overdue. You earn A$125k and want A$145k. You could stay on your current pay, speak with a recruiter next week, or take a written A$138k offer by Friday at 5 pm. The new job adds office days you can manage. If your priority is higher fixed pay, which fallback is strongest?',
    plan:prepStep('Fallback for this brief', [
      { id:'stay-on-current-pay', verdict:defensible,
        say:'Stay at A$125k and keep my current schedule.',
        reply:'Staying is feasible and preserves flexibility. The signed offer would give you an extra A$13k in fixed pay. Which trade-off fits the priority in your brief?',
        tradeoff:['Keeps your current schedule.', 'Your fixed pay stays at A$125k.'] },
      { id:'take-written-offer', advances:true,
        say:'Accept the written A$138k offer before Friday.',
        reply:'That’s your BATNA: your best alternative to a negotiated agreement. It gives you A$138k and comes with more office days. You can take it without Maya’s permission.',
        tradeoff:['Locks in A$138k fixed pay with a confirmed deadline.', 'The outside job has more office days.'] },
      { id:'wait-for-recruiter', verdict:defensible,
        say:'Stay for now and speak with the recruiter next week.',
        reply:'That could improve your options later. By Friday you would have a call lined up, and the written A$138k offer would expire. Which alternative can secure higher pay by the deadline?',
        tradeoff:['Starts building another option.', 'A recruiter call is speculative and happens after the written offer expires.'] }
    ]),
    check:'You’d prefer to stay if you can get A$138k or more in fixed pay within 90 days, with a written commitment before your outside offer expires and your current office schedule intact. Maya floats A$135k today and says she’ll “look at A$140k next quarter.” How do those terms compare with your backup?',
    compare:prepStep('Compare the terms', [
      { id:'take-the-140k-promise',
        say:'Take it. A$140k beats my outside offer.',
        reply:'A$140k would beat A$138k on pay if it were committed. Right now only A$135k is on the table. Try comparing the terms you can count on.',
        tradeoff:['Potentially keeps you in a role you prefer.', 'A salary review adds no guaranteed pay to the A$135k.'] },
      { id:'hold-out-for-target',
        say:'Reject any offer below my original target of A$145k.',
        reply:'A$145k is your target. The conditions you set for staying give you room to accept a lower, firm offer. Which part of this proposal actually falls short?',
        tradeoff:['Keeps your A$145k target in view.', 'A firm package below your target can still meet your minimum.'] },
      { id:'compare-firm-terms', advances:true,
        say:'Treat it as A$135k. Compare it with my A$138k offer before Friday.',
        reply:'The offer commits to A$135k. Your A$138k outside job is the alternative you can take. For staying, your minimum is A$138k within 90 days in writing, and A$145k is your target. Let’s see what Maya can commit to.',
        tradeoff:['Compares the actual commitment with the signed offer.', 'You still need to check if the second step can be made firm.'] }
    ]),
    baseline:'Stay for at least A$138k in fixed pay within 90 days, committed in writing. The outside offer expires Friday at 5 pm unless the outside employer confirms an extension.'
  },

  drill:{
    situation:'You can book another meeting venue for A$900, with an accessible entrance guaranteed, until 5 pm. Your preferred venue quotes A$850 and says it will “try to get a ramp.”',
    prompt:'What does this have in common with the salary review? Write what you’d say to the preferred venue before 5 pm.',
    development:'The events coordinator says the person who can confirm an accessible entrance returns at 5:30 pm. The other venue’s 5 pm booking deadline is unchanged. What do you do and why?',
    close:'Without written confirmation in time, I’d book the accessible venue for A$900 before 5 pm.',
    pattern:'Both cases have a confirmed fallback and a preferred deal with one uncertain term. The uncertain term changes whether the preferred deal meets your needs.',
    example:'Can you confirm an accessible entrance in writing before 5 pm? I can book at A$850 if you can. Otherwise I’ll reserve the venue that can guarantee access.',
    checklist:['Did you ask for an actual accessibility commitment?', 'Did you leave enough time to book the backup?']
  },

  worldView:true,
  setups:() => profiles.flatMap(profile => variants.map((_, variant) => ({ style:profile.id, variant }))),
  initialState:({ style = 'collaborative', variant = 0 } = {}) => firstSalary(style, variant),
  replaySetup:w => ({ style:w.style, variant:(w.variant + 1) % variants.length }),
  opening:w => profiles.find(profile => profile.id === w.style).opening,
  lineStyle:w => w.style,
  moves
};

export { clockLabel, fallbackLabel, profiles, reviewCase, variants };
