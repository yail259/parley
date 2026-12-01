import { defensible, ending, mistake, prepStep, roundBased, strong } from './authoring.js';

/** @type {import('../engine/types.js').Scenario} */
const windowCase = {
  id:'window', number:'02', icon:'window', color:'green', title:'The open window', place:'Library reading room',
  person:'Alex', role:'Fellow reader', initials:'A',
  focus:'Interests · Listening',
  blurb:'A fellow reader keeps reopening the window. You keep closing it. Find out what each of you needs.',
  source:'Adapted from the library-window example in Getting to Yes.',
  brief:'You’re reading in a library. The window beside your desk sends a cold draught across your hands. Alex has opened it twice.',
  fallback:'You can move to the lobby, where it’s warmer but noisier. A librarian can also help find another seat.',

  prep:{
    intro:'Alex keeps opening the window beside you. The cold air blows right across your hands. The lobby is warm but noisier, and there’s a librarian at the desk. What can you do if Alex and you can’t agree?',
    plan:prepStep('Fallback for this brief', [
      { id:'move-to-lobby', advances:true,
        say:'Move my work to the warmer lobby.',
        reply:'That’s a fallback you control. You get warmth and give up some quiet. That trade-off is your BATNA for this exercise.',
        tradeoff:['You can move now without waiting for anyone.', 'The lobby is noisier.'] },
      { id:'open-halfway',
        say:'Open this window halfway.',
        reply:'That’s a possible deal with Alex. It still requires agreement about this window. What could you do on your own?',
        tradeoff:['May reduce the draught while keeping some fresh air.', 'It requires Alex’s agreement and may leave you cold.'] },
      { id:'rely-on-librarian',
        say:'Assume the librarian will make Alex shut it.',
        reply:'You can ask for help. You can’t count on the librarian ruling in your favour. Which available seat can you use without that decision?',
        tradeoff:['The librarian may know another way to help.', 'Their decision is unknown, so you cannot count on it.'] }
    ]),
    check:'You’d like warm hands and enough quiet to concentrate. Alex suggests leaving this window partly open. How will you know if that’s better than the lobby?',
    compare:prepStep('Compare the terms', [
      { id:'fair-if-both-give',
        say:'If both of us give up something, it’s a fair trade.',
        reply:'A fair-looking split can still leave you cold. Compare the consequences for your hands and concentration.',
        tradeoff:['Splits the inconvenience visibly.', 'How much each person gives up tells you little about the actual draught.'] },
      { id:'try-and-compare', advances:true,
        say:'Try it briefly and compare the draught and noise with the lobby.',
        reply:'Right. A quick test tells you whether the proposal improves on your fallback. You can still move if the draught is too distracting.',
        tradeoff:['Lets you compare actual working conditions.', 'Takes a short trial before you can decide.'] },
      { id:'keep-seat-at-any-cost',
        say:'Any agreement that lets me keep my seat is better.',
        reply:'Staying is valuable when you can work comfortably. Your fallback gives you a way to test whether that seat is worth keeping.',
        tradeoff:['Keeps your seat and the room quiet.', 'It ignores whether the draught makes the seat usable.'] }
    ]),
    baseline:'Compare warmth and quiet with the lobby. Test any proposed setup before committing.'
  },

  drill:{
    situation:'Your flatmate wants the kitchen light off while they watch a film. You need to read labels and chop vegetables safely. They say the light is spoiling the film.',
    prompt:'What does this have in common with the library window? Write one reply that would help the two of you find a setup that works.',
    development:'Your flatmate says the overhead light reflects off the TV, and the counter lamp doesn’t reach the screen. What arrangement would you try, and how would you check it works?',
    close:'I’d try the counter lamp and check I can see the knife safely while you check the screen.',
    pattern:'Both disputes start with an on-or-off demand. Finding where the light or air causes a problem can suggest a different source or location.',
    example:'I need enough light to see the knife and labels. Is it the glare on the TV or the brightness in the room? Could we try the light over the counter on its own?',
    checklist:['Did you check the reason behind their request?', 'Did you propose something both people can try?']
  },

  initialState:() => ({}),

  ...roundBased([
    {
      label:'Break the loop',
      line:() => 'Could you leave it open this time? I just opened it again.',
      moves:[
        { id:'insist-closed',
          say:'I’ve closed it twice. Please leave it shut.',
          reply:'And I’ve opened it twice. I’m staying here for another hour too.',
          verdict:mistake, title:'Positions',
          reason:'You both repeated your preferred action. The reasons behind the dispute are still unknown.',
          repair:'Ask what Alex gets from an open window, then explain what the draught is doing.',
          tradeoff:['Makes your preferred setting clear.', 'Repeating a demand uncovers neither person’s need.'] },
        { id:'half-open',
          say:'Can we meet in the middle and leave it half open?',
          reply:'I guess we could try. Is that going to be enough for you?',
          verdict:defensible, title:'Options for mutual gain',
          reason:'A midpoint is easy to suggest. You haven’t checked what the smaller opening would actually do.',
          repair:'Try the opening briefly and check whether it meets both needs.',
          tradeoff:['Offers a simple trial.', 'Half open may still make the room uncomfortable.'] },
        { id:'ask-need',
          say:'The draught is hitting my hands here. What do you need from the window being open?',
          reply:'The air feels stale in here. I don’t mind where the fresh air comes in.',
          verdict:strong, title:'Interests',
          reason:'You made your own need clear and discovered that Alex has flexibility about the source of the air.',
          tradeoff:['Explains the draught and finds out what Alex needs.', 'Finding the need is one step. You still need to test a setup.'],
          effect:{ air:true } }
      ]
    },
    {
      label:'Find a different setup',
      line:s => s.air ? 'As long as the room gets some fresh air, I’m happy. What else could work?' : 'I’d still like it open. What’s bothering you about it?',
      moves:[
        { id:'corridor-window',
          say:'Can we close this one and ask about opening the corridor window across the room?',
          reply:'If the librarian says that’s okay, I’m happy to try it.',
          verdict:strong, title:'Options for mutual gain',
          reason:'Changing the location of the opening may get Alex fresh air while shielding you from the draught.',
          tradeoff:['May meet both needs without giving up either seat.', 'You need the librarian’s approval and a quick check.'],
          effect:{ proposal:'corridor' } },
        { id:'swap-desks',
          say:'Could we leave this open and switch desks? Is the airflow what you’re after?',
          reply:'Fresh air is what I’m after. I can try swapping, though let’s check where the air actually hits.',
          verdict:defensible, title:'Interests',
          reason:'You discovered the other person’s goal and proposed a test. Whether a swap helps depends on how the air moves.',
          repair:'Check both desks for a draught before keeping the swap.',
          tradeoff:['Uses existing seats and air flow.', 'Changing seats may move the draught onto Alex or leave both cold.'],
          effect:{ proposal:'swap', air:true } },
        { id:'alternate',
          say:'Let’s alternate. Ten minutes open, then ten minutes closed.',
          reply:'I can do that. We’ll have to keep getting up to change it, though.',
          verdict:defensible, title:'Options for mutual gain',
          reason:'Time-sharing spreads the inconvenience. It leaves both of you without what you need for part of the hour.',
          repair:'Compare both needs after one cycle and look for a less disruptive setup.',
          tradeoff:['Gives each person some time with their preference.', 'Interrupts both readers and leaves each uncomfortable part of the time.'],
          effect:{ proposal:'alternate' } }
      ]
    },
    {
      label:'Check the result',
      line:s => ({
        corridor:'The librarian says we can open the corridor window. Shall we leave it like that?',
        swap:'We’ve switched, but the draught still hits both desks. Do you want to keep this setup?',
        alternate:'We’ve tried one cycle. My end got stuffy while it was closed. How’s your desk?'
      }[s.proposal]),
      moves:[
        { id:'test-setup',
          say:'Let’s give the corridor window two minutes with this one shut. We can both check how it feels.',
          reply:'That works. The air’s better here and I can see your papers have stopped moving.',
          verdict:strong, title:'Objective criteria',
          reason:'A quick shared test checks whether the proposed arrangement actually serves both interests.',
          tradeoff:['Tests a specific arrangement against both needs.', 'Takes a short trial.'],
          effect:{ decision:'test' } },
        { id:'keep-setup',
          say:'Let’s stick with the setup we just tried.',
          title:'Commitment',
          reason:'An agreement is only as good as the conditions it produces. Checking those conditions takes little time here.',
          repair:'Check the airflow together or try the corridor window.',
          tradeoff:['Keeps an arrangement in place with little effort.', 'Without checking both conditions, you may preserve the problem.'],
          effect:{ decision:'keep' },
          outcomes:[
            { when:s => s.proposal === 'corridor', verdict:defensible, reply:'Sure. Let’s see how it feels once air starts moving.' },
            { verdict:mistake, reply:'Okay. Sounds like we’ll both be putting up with some of it.' }
          ] },
        { id:'leave-for-lobby',
          say:'I’ll take my work to the lobby and leave you the window.',
          reply:'Thanks. I’ll leave this one open, then.',
          verdict:defensible, title:'BATNA',
          reason:'Moving achieves warmth at the cost of quiet. A workable shared solution is still available in this room.',
          repair:'Compare a quick test with the cost of losing the quiet seat.',
          tradeoff:['Gets you out of the cold immediately.', 'The lobby costs you quiet and may be avoidable.'],
          effect:{ decision:'leave' } }
      ]
    }
  ], s => {
    if (s.decision === 'test') return ending('Agreement', 'Fresh air, warmer hands', 'The corridor window ventilates the room and the air no longer blows directly across your desk. You’ve both checked the result.', 'Replay with a midpoint opening and see how quickly you can recover by asking about the underlying need.');
    if (s.decision === 'leave') return ending('Fallback used', 'You moved to the lobby', 'You’re warmer and working in a noisier room. Alex gets the window.', 'Try changing where the air enters before giving up your seat.');
    if (s.proposal === 'corridor') return ending('Provisional agreement', 'A promising trial', 'You agreed to open the corridor window. It could meet both needs, and a short check would confirm whether it does.', 'Ask both people to check the arrangement before treating the issue as solved.');
    return ending('Weak agreement', 'The discomfort is still there', 'You agreed to a procedure. Your discomfort and Alex’s desire for fresh air still conflict under that setup.', 'Ask what the open window achieves, then look for another way to achieve it.');
  })
};

export { windowCase };
