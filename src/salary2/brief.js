// The brief (BUILD-SPEC 4.2): interests before positions. The problem first, your numbers last.
// Static content from CASE.md 1.1, in both modes. What has been learned in play is merged in by briefOf().

const OPTION_LIST = [
  { id: 'base', label: 'Base pay now' },
  { id: 'step', label: 'A later step, on a written date' },
  { id: 'lead', label: 'The Lead level' },
  { id: 'backpay', label: 'Back-pay for the late review' },
  { id: 'allowance', label: 'The on-call allowance' },
  { id: 'oneoff', label: 'A one-off payment' },
  { id: 'review', label: 'A written review' },
];

export function briefOf(offer, got, live) {
  const { learned, unknown } = got;
  const view = learned.find((x) => x.id === 'view');
  return {
    offer, live: !!live,
    problem: {
      heading: 'The problem to solve', descriptor: 'What both of you have to fix.',
      text: "Since March you have done the Lead's job on a Senior's title and pay, and your August review never happened. Maya needs a case she can carry to her director. You need level and pay that match the job, in writing.",
      story: [
        'You are a Senior Platform Engineer at Corrimal, a Sydney logistics software company of about 300 people. You have been there four years.',
        'In March the Lead Platform Engineer, Chris, left and was not replaced. Since then you have owned the platform, signed off every release and run the on-call roster. You are on call one week in four, and nobody on the roster is paid an on-call allowance. Your title and pay did not change.',
        'Corrimal reviews pay in August. Your August review did not happen. Everyone else on the team had a review letter in September. Yours was missed when the teams were restructured. Maya, your manager, has covered three teams since then.',
        'You have put half an hour in her diary for Tuesday 24 November. The invite says role and pay.',
      ],
      people: {
        heading: 'Who is who',
        items: [
          { name: 'Maya', role: 'Your manager.' },
          { name: 'Tom', role: "Head of Engineering. Maya's boss." },
          { name: 'Dev', role: 'People and Culture. He writes the letters.' },
          { name: 'Helen', role: 'Finance.' },
          ...(offer ? [{ name: 'Renee', role: 'Talent partner at Halden, the other company.' }] : []),
        ],
      },
      alternative: offer
        ? 'On Monday you received a written offer from Halden, another Sydney company. They want an answer by 5 pm on Friday 4 December. You would rather stay, but not at any price.'
        : 'You have no other offer. If the answer is no, you stay where you are and decide what to do next.',
      agreed: view ? { label: 'Agreed so far', text: view.text, from: view.from } : null,
    },
    needs: {
      heading: 'What you need', descriptor: 'In order. Why each one matters to you.',
      items: [
        { title: 'Base pay', why: 'It repeats every year, and super and later rises build on it.' },
        { title: 'The Lead level', why: 'It moves you to a higher band.' },
        { title: 'Certainty', why: offer ? 'A letter you have read, before the other offer runs out.' : 'A letter you have read.' },
        { title: 'One-offs and extras', why: 'Back-pay for the late review, a payment, the on-call allowance. Welcome, but smaller.' },
      ],
    },
    maya: {
      heading: "What you know about Maya's side", descriptor: 'Fills in as you ask.',
      empty: 'Nothing yet. You find this out by asking.',
      learnedLabel: 'Learned', unknownLabel: 'Still unknown',
      learned: learned.filter((x) => x.section === 'interests'),
      unknown: unknown.filter((x) => x.section === 'interests'),
      always: 'The brief does not say what Maya can approve, who else has to agree, how long it takes, or whether there is money this year.',
    },
    options: {
      heading: 'Options on the table', descriptor: 'More than one number can move.',
      items: OPTION_LIST.map((o) => ({ ...o, learned: learned.filter((x) => x.section === 'options' && x.under === o.id) })),
      unknown: unknown.filter((x) => x.section === 'options'),
    },
    standards: {
      heading: 'Standards you can point to', descriptor: 'Things a fair outsider could check.',
      items: [
        { label: 'The closest match', text: 'A job ad for a role that owns releases and runs the on-call roster. Base plus super, like yours.' },
        { label: 'A partial match', text: 'A job ad for a role that owns a platform and is on call. Base plus super, like yours.' },
        { label: 'Your own record', text: 'A list of what you have owned since March: the platform, every release sign-off, the on-call roster.' },
      ],
      note: 'You chose these. Expect Maya to check them.',
      leaveOut: { label: 'The third ad', text: 'It manages four staff. You manage none. Leave it out.' },
      learned: learned.filter((x) => x.section === 'standards'),
    },
    numbers: {
      heading: 'Your numbers', descriptor: 'Last, on purpose. Never say your floor aloud.',
      note: 'Before tax, with super on top of base.',
      rows: offer ? [
        { label: 'Where you are', figure: 'A$125,000 base', from: 'Current pay.' },
        { label: 'Your alternative', figure: 'A$136,000 a year', from: "Halden's A$138,000 base, four days a week in the office, less A$1,000 a year for each of the two extra office days (travel and time, your own estimate)." },
        { label: 'Your floor for staying', figure: 'A$136,000 a year in writing', from: "Averaged over the first two years (A$272,000 in all), before Halden's deadline. Two years are counted so that a one-off cannot outrank base and a written step counts." },
        { label: 'Your target', figure: 'The Lead level, and base at A$145,000 by a written date', from: 'A$145,000 sits inside the advertised range of both matching roles.' },
        { label: 'What the Lead level is worth to you', figure: 'A$3,000 a year', from: 'Your own estimate of what the higher band is worth. Not cash.' },
      ] : [
        { label: 'Where you are', figure: 'A$125,000 base', from: 'Current pay.' },
        { label: 'Your floor', figure: 'A$125,000', from: 'Your floor is what you have now: A$125,000.' },
        { label: 'Your target', figure: 'The Lead level, and base at A$145,000 by a written date', from: 'A$145,000 sits inside the advertised range of both matching roles.' },
        { label: 'What the Lead level is worth to you', figure: 'A$3,000 a year', from: 'Your own estimate of what the higher band is worth. Not cash.' },
      ],
      adsHeading: 'The three ads',
      ads: [
        { label: 'The closest match', range: 'A$144,000 to A$152,000, base plus super. Its midpoint is A$148,000.' },
        { label: 'A partial match', range: 'A$140,000 to A$150,000, base plus super.' },
        { label: 'The third ad, which manages four staff', range: 'A$145,000 to A$160,000.' },
      ],
    },
    learned, unknown,
  };
}

