# Writing a branching lesson

Every hand-written lesson is a **scene tree**: what you pick changes what the other person says next and how the scene ends. The exemplar is `src/scenes/salary/lesson1.js`. Read it before writing anything. `src/scenes/engine.js` (top comment) is the reference for every field.

## Why trees, and what "depth" means here

Players got bored because every move had the same shape: one calm, skill-labelled Best line among obvious strawmen ("vent", "cave early"). After two lessons you could pass by spotting the reasonable one without thinking. A tree lesson fixes that in three ways:

1. **Near-miss distractors.** Wrong answers must be things a prepared, sensible person might really say. At least **two of the three** non-Best options on every move must be near misses:
   - **Right skill, wrong moment.** For example asking who decides before you know there is money, or disclosing an offer honestly on the day you planned not to.
   - **Right idea, leaky wording.** For example the Best first sentence plus a second sentence that gives away your deadline, your floor or your alternative.
   - **A defensible option with a hidden cost.** Something the other person *likes* (goodwill goes up) but that gives away value, such as "I could take on more work".
   - **The skill done badly.** For example questioning a limit as an accusation.
   At most one option per move may be a plain instinct such as venting, caving or taking their word.
2. **Consequences.** Picks change meters and flags, and those change where the scene goes and which ending you reach. A weak pick should come back later: in a lead-in, in a branch, or in the ending.
3. **No tells.**
   - The Best line may be the longest option on at most half the moves (the linter checks this).
   - In every move, the longest option may be at most twice the shortest (also checked).
   - The Best line must not always be the one with a question mark. Mix statements and questions across grades.
   - Skill-kind options must not always be Best: use real skills as Fine or Costly near misses.

## Shape

- 4 to 7 moves on the main path. Every path must be at most 9 moves. Aim for 6 to 9 moves in the file. The linter walks every path (up to 250,000), so rejoin branches rather than letting them fan out.
- At least **two real branches**: moves that only some players see, reached by `to` on an option or by `next` on a move (by state). A branch should feel different: a side problem caused by your earlier pick, a recovery chance, or a harder version of the next ask.
- Branches rejoin (as in the exemplar, where `hernum` rejoins at `budget`), so the file does not explode.
- 4 to 6 **endings**, evaluated in order (the first whose `when` matches wins). The last ending has no `when` (it is the fallback). At least one `great` and one `bad`. Use the tones `great`, `good`, `mixed` and `bad`. The `great` ending should be hard: in the exemplar, 7 of 817 paths reach it. Every ending must be reachable (the linter walks every path).
- One or two **meters** (for example `goodwill`, `trust`, `leverage`), with `fx` deltas of -2 to +2 on options. Meters are shown to the player as a running count, so give each a plain label ("Goodwill", "Trust").
- **Flags** (`set: ['found-money']`) record facts that endings and `next` test (`has`, `lacks`). Name them in kebab-case.
- An option may end the scene early with `ends: '<ending id>'` (a walk-out, a settled-low). Use this sparingly: at most one per lesson.
- `otherSide`: two or three questions for the "Play the other side" drill. Each names a `move` (its id) and has an `ask` (what does X need, or fear, or whose question is this) and exactly three options, one with `right: true`, each with a `why` (at most 25 words). These teach the counterpart's interests.

## Lead-ins

- A move may be reached from several places. A lead-in key is `'<from move id>.<option id>'`, or just `'<option id>'` when only one move leads in.
- Give a lead-in for every way into a move where it reads better. Where none fits, the common line `maya` is said alone, so `maya` must make sense by itself.
- A lead-in is a string (her first words), or `{ grey, say }` where `grey` is a short stage line in the second person ("You say sorry for snapping.") and `say` is her words.

## Fields the linter enforces (`npm run scenes`)

- Every move has an `id`. Every option has `id` (a to d), `kind` (`skill` or `instinct`), `approach`, `grade` (`best`, `fine` or `costly`, with one or two Best per move), `honest`, `say` (at most 20 words), `reply`, `note` (at most 25 words), `other` (at most 12 words), and `cross` (on anything that is not Best: a few words on what the pick cost, for the debrief).
- `approach` must be a name in `content/salary/APPROACHES.md` (checked by `node scripts/design-notes.mjs`). **Do not edit APPROACHES.md**: other people are editing lessons at the same time. If you truly need a new name, use the closest existing one and say so in your report.
- No em or en dashes anywhere. Use plain sentences that read well aloud. Australian spelling, as in the existing lessons.
- Ending `title` at most 10 words, `text` at most 45 words.
- The brief stays at most 120 words.

## Design file

Every lesson has `design/<topic>/lessonN.mjs`. It has one entry per move **in file order**, each with `tests`, `basis`, `why`, and a reason for every option id. Say which options are near misses and why, what each `fx` and `set` does, and mark grades that are our own judgement with "our call". `node scripts/design-notes.mjs` must print "every option has a source and a reason".

## Boss lessons

A topic's last lesson may be a boss: add `boss: true`. A boss mixes every skill of the topic in one longer conversation (6 to 9 moves on a path) against a harder counterpart: someone who stalls, pushes back twice, or changes their story. It has its own brief and does not assume a perfect run of the earlier lessons. The home screen keeps it locked until the topic's other lessons are done.

## Checks before you finish

```
npm run scenes                      # your files must say ok
node scripts/design-notes.mjs       # every option has a source and a reason
```
