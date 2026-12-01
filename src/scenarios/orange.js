import { defensible, ending, mistake, prepStep, roundBased, strong } from './authoring.js';

/** @type {import('../engine/types.js').Scenario} */
const orangeCase = {
  id:'orange', number:'03', icon:'orange', color:'amber', title:'The last orange', place:'Shared kitchen',
  person:'Sam', role:'Fellow cook', initials:'S',
  focus:'Mutual gain · Sequencing',
  blurb:'Two dishes, one orange. A fair-looking split might leave both of you short.',
  source:'Adapted from the orange example in Getting to Yes. The sequencing complication is original.',
  brief:'You need the zest of one whole orange for a cake. Sam reaches for the last orange at the same time. You both have ten minutes.',
  fallback:'There’s lemon zest in the freezer. It will work in the cake but change the flavour.',

  prep:{
    intro:'You need orange zest for a cake. Sam reaches for the last orange. You have ten minutes and there’s lemon zest in the freezer. What can you do if you can’t agree on the orange?',
    plan:prepStep('Fallback for this brief', [
      { id:'ask-for-whole-orange',
        say:'Ask Sam to let me use the whole orange.',
        reply:'You can ask during the negotiation. It depends on Sam agreeing, so it can’t be your fallback. What can you make without the orange?',
        tradeoff:['Keeps open the possibility of using orange zest.', 'Sam has to agree before you can use it.'] },
      { id:'split-in-half',
        say:'Split the orange in half.',
        reply:'A split is a possible agreement. Think about what you’d do even if Sam took the whole fruit.',
        tradeoff:['Offers an even division.', 'It still depends on agreement and may yield too little zest.'] },
      { id:'bake-with-lemon', advances:true,
        say:'Bake with the lemon zest from the freezer.',
        reply:'That’s your BATNA. The cake still gets made, with a different flavour. You don’t need Sam’s help to do it.',
        tradeoff:['Finishes the cake with what you already have.', 'Lemon changes the flavour.'] }
    ]),
    check:'Sam offers you half the orange. Your recipe calls for the zest of a whole one. What should you check before accepting?',
    compare:prepStep('Compare the terms', [
      { id:'compare-with-lemon', advances:true,
        say:'Compare the flavour from half the zest with the available lemon, and ask what Sam needs from the orange.',
        reply:'Good. You know what you can bake without a deal, and there may be a way to preserve the orange flavour if you find out what Sam uses.',
        tradeoff:['Compares the substitute and looks for ways to share the fruit.', 'You need to find out what Sam actually uses.'] },
      { id:'take-the-half',
        say:'Take the half. Some orange is always better than lemon.',
        reply:'Half the zest might make a good cake. That depends on flavour and quantity. You can compare it with the lemon you already have.',
        tradeoff:['Quick to agree and keeps some orange flavour.', 'Half the zest may be worse than the lemon you already have.'] },
      { id:'reject-the-half',
        say:'Reject the half because I asked for the whole orange.',
        reply:'The whole orange is how you first framed it. The part your recipe uses and the value of the lemon matter more to the decision.',
        tradeoff:['Protects the amount you originally asked for.', 'It skips checking what both dishes actually require.'] }
    ]),
    baseline:'The lemon is guaranteed. Compare each orange proposal on how much usable zest you’ll get and how quickly.'
  },

  drill:{
    situation:'You and a colleague each need the same room for an hour. You need natural light to photograph a product. They need somewhere quiet to record an interview. They have asked to book it “after lunch.”',
    prompt:'What does this have in common with the orange? Write a reply that tests whether both of you can get what you need.',
    development:'They tell you the interviewee is only free at one, but a quiet booth is available. What would you propose now?',
    close:'I’d ask whether the booth suits the recording so we could both work at one.',
    pattern:'Both cases look like a fight over one resource. Asking about each use can reveal a sequence that preserves what both people care about.',
    example:'I need the natural light there from one to two. What time can your interviewee record, and is quiet the important part of the room? Would two to three work for you?',
    checklist:['Did you make your own constraint specific?', 'Did you ask before assuming their schedule could move?']
  },

  initialState:() => ({}),

  ...roundBased([
    {
      label:'Ask before dividing',
      line:() => 'I need that orange for my recipe. Can I take it?',
      moves:[
        { id:'ask-use',
          say:'Why do you need it? I only need the zest for my cake.',
          reply:'Just the juice. It’s going into the dressing.',
          verdict:strong, title:'Interests',
          reason:'Sharing your own use made it easier for Sam to name theirs. The same fruit can serve both purposes.',
          tradeoff:['Reveals that each dish uses a different part.', 'You still need a practical order of use.'],
          effect:{ juice:true } },
        { id:'claim-first',
          say:'I was here first. Can you use something else?',
          reply:'I could use vinegar. I’d rather stick with my recipe if we can.',
          verdict:defensible, title:'Positions',
          reason:'Priority might settle who gets the fruit. You still don’t know which parts each recipe needs.',
          repair:'Ask which part they need before relying on who got there first.',
          tradeoff:['Makes your claim and asks about a substitute.', 'Priority alone leaves the two uses unexplored.'] },
        { id:'go-halves',
          say:'Let’s go halves. That seems fair.',
          reply:'Maybe. I’ll have to see what my recipe looks like with half.',
          verdict:mistake, title:'Options for mutual gain',
          reason:'Equal shares are easy to defend. Whether they work depends on how the orange will be used.',
          repair:'Ask what each person uses before committing to halves.',
          tradeoff:['Splits the fruit quickly.', 'Both recipes may get less of the part they actually use.'] }
      ]
    },
    {
      label:'Work out the order',
      line:s => s.juice ? 'I can juice it now and give you the rinds. Will that work?' : 'Before we cut it, I only need the juice. Does that change anything for you?',
      moves:[
        { id:'zest-first',
          say:'Can I zest the whole fruit first? It’s easier to hold uncut, and then you can juice all of it.',
          reply:'If you can do it in a couple of minutes, yes. I can finish the rest of the dressing.',
          verdict:strong, title:'Options for mutual gain',
          reason:'You protected your access to the peel and gave Sam a practical way to use the time.',
          tradeoff:['Makes it easy to take all the zest while keeping the juice.', 'Sam needs to wait briefly.'],
          effect:{ plan:'zest' } },
        { id:'juice-first',
          say:'Go ahead and juice it. I’ll scrape the rinds afterwards.',
          reply:'Okay. I’ll keep the rinds. They tend to get pretty crushed in this press.',
          verdict:defensible, title:'Options for mutual gain',
          reason:'You found a way to share the fruit. The order makes your part slower and harder.',
          repair:'Check how easily you can zest the rinds after pressing.',
          tradeoff:['Lets both cooks use part of the fruit.', 'Crushed rinds are harder to zest.'],
          effect:{ plan:'juice' } },
        { id:'cut-in-half',
          say:'Let’s just cut it in half and each keep one piece.',
          reply:'I can make a smaller dressing. Do you still get enough zest?',
          verdict:mistake, title:'Options for mutual gain',
          reason:'The equal split sacrifices some of each resource even though you need different parts.',
          repair:'Separate the peel and juice, then agree on the handoff order.',
          tradeoff:['Avoids further discussion.', 'Both cooks give up useful orange even though their needs can coexist.'],
          effect:{ plan:'half' } }
      ]
    },
    {
      label:'Make the handoff',
      line:s => ({
        zest:'The grater is on the bench. How soon can I have the orange back?',
        juice:'I’m about to press it. Is there anything you need me to do first?',
        half:'I’m holding the knife. Are you sure about halves?'
      }[s.plan]),
      moves:[
        { id:'timed-handoff',
          say:'Give me two minutes to zest the whole orange, then I’ll bring it straight over for juicing.',
          reply:'Deal. I’ll get the other ingredients ready.',
          verdict:strong, title:'Commitment',
          reason:'You specified who does what and when. Sam can plan around a short, predictable delay.',
          tradeoff:['Specifies who does what and how long the handoff takes.', 'Depends on finishing the zest in the promised time.'],
          effect:{ decision:'sequence' } },
        { id:'follow-plan',
          say:'Go ahead with what we agreed. I’ll work with whatever I get.',
          reply:'Okay. I’ll follow that plan.',
          title:'Commitment',
          reason:'Following through is easy when the plan already protects both uses. Otherwise the loss becomes harder to reverse.',
          effect:{ decision:'keep' },
          outcomes:[
            { when:s => s.plan === 'zest', verdict:strong,
              tradeoff:['Honours the workable plan to zest first.', 'The handoff time is still implicit.'] },
            { verdict:mistake, repair:'Pause before the knife or press goes in and propose zesting first.',
              tradeoff:['Keeps the conversation short.', 'Commits to loss of usable zest that you can still avoid.'] }
          ] },
        { id:'use-lemon',
          say:'Take the orange. I’ll use the lemon zest from the freezer.',
          reply:'Thanks. I’ll use the juice for the dressing.',
          verdict:defensible, title:'BATNA',
          reason:'The freezer is a real alternative. It changes your cake’s flavour and is unnecessary if you can arrange the handoff.',
          repair:'Try a timed handoff if keeping the orange flavour matters.',
          tradeoff:['Uses a reliable substitute and frees Sam to start.', 'The cake loses the orange flavour.'],
          effect:{ decision:'leave' } }
      ]
    }
  ], s => {
    if (s.decision === 'sequence' || (s.decision === 'keep' && s.plan === 'zest')) return ending('Agreement', 'One orange, two recipes', 'You get the whole peel and Sam gets all the juice. Zesting first makes the handoff easy for both of you.', 'Look for goods, timing or responsibilities that each party values differently in the salary and supplier cases.');
    if (s.decision === 'leave') return ending('Fallback used', 'You baked with lemon', 'Your cake gets a different citrus flavour. Sam gets the orange for the dressing.', 'Try agreeing on the order of use before turning to the freezer.');
    return ending('Weak agreement',
      s.plan === 'half' ? 'Two halves, two shortfalls' : 'A messy second step',
      s.plan === 'half' ? 'Both recipes get less orange than they need. The two uses could have coexisted on the same fruit.' : 'Sam gets all the juice. You spend extra time grating slippery, crushed rinds and wind up short on usable zest.',
      'Think through the sequence before the first irreversible action.');
  })
};

export { orangeCase };
