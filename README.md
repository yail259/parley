# Parley

Practise hard conversations before you have them. Play it at https://parley.yaoke.pro

You read the other person's line, say your own reply out loud, then pick the closest of four options. A coach tells you how it landed and why, using ideas from Getting to Yes and other published negotiation methods. Lessons cover pay reviews, rent and housemates, family plans, money between friends, and everyday services.

Lessons branch. What you say changes what the other person says next, moves meters such as Goodwill, and decides which of several endings you reach. Each lesson has three levels:
- **Learn:** the coach speaks after every move.
- **Practice:** no take-backs, and feedback only at the end.
- **Pressure:** Practice with 20 seconds a move.

Each topic ends with a harder final talk. The Practice page has four short drills built from the lessons (quick fire, spot the slip, fix the line, play the other side), a review queue that brings back moves you missed, and a level for each of seven skills.

There is also an optional AI coach for friends: a Cloudflare Worker in `worker/` that grades replies said in your own words (the Live level). It needs a friend code and is off unless the site is built with `VITE_COACH_URL`. See `worker/README.md`.

Parley is a free static site. There is no account, no server and no AI at runtime. Your progress stays in your browser.

Built with Claude. The author is not a negotiation expert, and the people and numbers in the lessons are made up. Treat it as practice, not professional advice.

## Run it

Needs Node 22 or later.

```
npm install
npm run dev      # local server
npm run check    # tests, then a production build into dist/
```

## Write your own scenario

Open "Your scenarios" in the app. It has a prompt you can give any AI to write a scenario with you, and an example file. Scenarios are YAML files (`parley: 1`), checked when you upload them and kept only in your browser.

## Layout

- `src/scenes/<topic>/lessonN.js`: the lessons, written by hand.
- `src/scenes/engine.js`: plays a lesson (pick, retry, coach notes, debrief), as a line or a tree, at one of three levels.
- `content/TREES.md`: how to write a branching lesson. `src/scenes/treecheck.js` checks one.
- `src/app/practice.js`, `src/app/skills.js`: the drills, the review queue and the skill levels.
- `src/scenes/scenario.js`, `yaml.js`, `prompt.js`: custom scenario files.
- `src/app/`: screens, styles and copy (Solid and Vite).
- `design/<topic>/lessonN.mjs`: why each option is graded the way it is.
- `content/salary/APPROACHES.md`: every approach name, the principle behind it and its published source.
- `src/salary2/`: an older, generated salary case, kept but hidden from the home screen.
- `test/`: `npm test`.

Other scripts:

- `npm run scenes`: lints the lessons (lengths, grades, no dashes) and writes readable copies to `content/<topic>/scenes/`.
- `npm run design`: checks every option against `APPROACHES.md` and writes `content/design/COVERAGE.md`.
- `npm run sync-salary` and `npm run golden` rebuild the older salary case from source files that are not in this repo.

## Licence

MIT. See `LICENSE`. The fonts in `public/fonts` are under the SIL Open Font License, with their licence files beside them.
