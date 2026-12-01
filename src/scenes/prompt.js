// The prompt a player pastes into any AI chat to write a scenario file with it, and the example file.
// The example is the friends lesson "The $400 from the trip" as a straight line (example.js), written out by the same
// code that reads files, so it is always valid. Branching is described as an optional extra.
import example from './example.js';
import { scenarioYaml } from './scenario.js';

export const EXAMPLE_FILE = scenarioYaml(example);
const SHORT_EXAMPLE = scenarioYaml({ ...example, moves: example.moves.slice(0, 2) });

export const FORMAT_GUIDE = `parley: 1                      # always 1
title: The rent rise           # short, like a lesson title
skill: Answer a rent rise with a reason she can check.   # what this scenario practises, one line
minutes: 4                     # optional
people:                        # everyone who speaks, and who they are to you
  Priya: the property manager
brief:                         # 3 to 5 short paragraphs, second person ("You are...")
  - First paragraph.
  - Second paragraph.
moves:                         # 4 to 6 moves, in order
  - speaker: Priya             # a name from people
    scene: optional grey line that sets the scene before they speak
    lead_ins:                  # from move 2 on: one entry per option id of the move before
      a: Short words that follow from option a.
      b:
        narration: One sentence on how you recovered after option b ("You say...").
        they_say: Their words that follow from it.
    they_say: What they say at this move.
    win: what the best reply wins here, lower case
    checklist: The same thing as a short heading
    options:                   # 4 options (2 to 4 allowed)
      - id: a                  # a, b, c, d
        grade: best            # best, fine or costly. One best per move
        kind: skill            # skill: a learned move. instinct: what untrained people do
        approach: point to a standard   # 2 to 5 words naming the move
        you_say: What you say out loud, under 20 words.
        reply: How they answer this option.
        coach: Two short sentences. What happened, and why it worked or cost you.
        compare: Under 10 words on how it differs from the others.
        missed: a few lower case words on what it cost (leave out for best)
        honest: false          # only on an option that is a lie or a bluff
        ends: Optional. Picking this ends the talk here. Say where it leaves you.
debrief:
  all_won: What you leave with if every move went well.
  takeaway: the whole scenario in one line, lower case.`;

export const AUTHOR_PROMPT = `You are helping me write a practice scenario for Parley, a negotiation trainer. Parley plays a scenario as a short conversation. The other person says a line, I say out loud what I would say, then I pick the closest of four options. A coach grades it Best, Fine or Costly and tells me why, and I can take one move back.

STEP 1. INTERVIEW ME FIRST
Ask me these, two or three at a time, and wait for my answers:
- What is the situation, and who am I talking to? Their name, their role, and how they tend to react under pressure.
- What do I want? My ideal result, and what I would settle for.
- What happens if this goes nowhere? What is my real alternative? (No invented offers.)
- What will they say or push back with? What do they care about, and what limits them?
- What am I most afraid of saying wrong, or of them saying?
- Is it in person, by video, by phone or by message, and how long?
Do not write the file until I have answered. If something important is missing, ask.

STEP 2. WRITE THE FILE
Write the scenario as one YAML file in the format below. Reply with the YAML only, in one code block, so I can save it as a .yaml file and upload it.

THE FORMAT
${FORMAT_GUIDE}

THE RULES
The story
- 4 to 6 moves. Each move is one thing they say and one reply from me.
- Write it the way it would really go, from what I told you. Their pushback is the pushback I expect, in their voice.
- The brief gives me every fact I need to answer well: my numbers, my alternative, what I know about them. No option may depend on a fact the brief left out.

The options
- 4 options a move: one best, one or two fine, one or two costly.
- At least two options are what an untrained person really says (kind: instinct): venting, apologising, naming my lowest number, accepting too fast, threatening, over-explaining, leaving it in their hands. Make them tempting, not silly.
- Best is what a skilled negotiator would do here, in the spirit of Getting to Yes: ask what they need, point to a standard they can check, offer options, give ground only in exchange for something, keep my alternative real, end with a next step and a date.
- Best is not always the question, and not the longest line. Keep all four options about the same length so best does not stand out.
- A lie or a bluff gets honest: false and grade costly, and its coach line starts "Not true:".
- you_say is something a person says out loud: under 20 words, contractions, no jargon.

Their side
- Every option gets its own believable reply, one or two short sentences.
- lead_ins: from move 2 on, one entry for every option id of the move before. It carries their reply into this move's they_say. After a costly option, use narration for one sentence on how I recovered, then they_say. After the best option a few words are enough.
- ends: only for an option that truly ends the talk (I accepted and the topic is closed, or they walked). Say where it leaves me. Once or twice at most.

The coach
- coach: two short sentences. What happened, and why it worked or what it cost. Plain words. No hedging, no "consider", no lists.
- compare: under 10 words. missed: a few lower case words, on every option that is not best.
- win is lower case ("she agrees what you carry"). checklist is the same idea as a heading ("She agrees what you carry").

Style
- Short plain sentences. No em dashes. Money as people say it in speech ("one forty", "four fifty"), and as digits in the brief ("$140,000").
- Leave out any name or detail I ask you to leave out.

Before you reply, check: every move has exactly one best; every lead_ins key is an option id of the move before; every option that is not best has missed; quote any line that contains a colon followed by a space ("like: this"); no em dashes.

OPTIONAL: BRANCHING
If I ask for a scenario that branches, the same file can say where each reply leads and how it can end:
- Give every move an id (id: budget). An option may say to: <move id> to jump there, or ends: <ending id> to end the talk.
- meters: a list of { id, label, start }, like goodwill. An option's effects change them (effects: { goodwill: 1 }).
- sets: flags a reply marks (sets: [found-money]). A move's next: [{ when: { has: [found-money] }, to: close }] picks where to go by state.
- endings: 4 to 6 of { id, tone (great, good, mixed or bad), title, text, when }. The first whose when matches is how it ends; the last has no when.
- A lead_ins key may name the move it came from as well: budget.a.

If Parley shows errors when I upload the file, I will paste them back to you. Fix only what they name and send the whole file again.

AN EXAMPLE (two moves of a scenario about getting money back from a friend)
${SHORT_EXAMPLE}`;
