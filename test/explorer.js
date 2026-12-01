// Exhaustive explorer. Walks every reachable state of every scenario through the
// same public functions the UI calls (reviewReply, applyChoice, replayNegotiation and
// the practice functions) and returns a canonical, content-only record.
//
// It is written against the public API only, so the same explorer can run on the
// original source and on any later engine. Ids never appear in the record: options
// are identified by their text, so the record survives id changes.
//
// Records are collected per TRANSITION (every option of every distinct state), not
// per distinct state, so lines that only appear on an edge into an already-seen
// state are still captured.

import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const VARIANTS = [0, 1, 2];
const VERDICTS = ['strong', 'defensible', 'mistake', 'breach'];

async function loadApi(srcDir) {
  const load = file => import(pathToFileURL(path.join(srcDir, file)).href);
  const [{ cases }, conversation, salary] = await Promise.all([load('cases.js'), load('conversation.js'), load('salary.js')]);
  return { cases, ...conversation, profiles:salary.profiles, clockLabel:salary.clockLabel, fallbackLabel:salary.fallbackLabel };
}

const short = value => createHash('sha1').update(JSON.stringify(value)).digest('hex').slice(0, 12);
const paragraphs = body => body === undefined ? undefined : Array.isArray(body) ? [...body] : [body];
// Canonical form: undefined dropped and object keys sorted, so the record depends on
// content only and never on the order in which an engine happens to build objects.
function clean(value) {
  if (Array.isArray(value)) return value.map(item => item === undefined ? null : clean(item));
  if (value && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort()) if (value[key] !== undefined) sorted[key] = clean(value[key]);
    return sorted;
  }
  return value;
}

function explore(api) {
  const problems = [];
  const scenarios = {};
  for (const scenario of api.cases) {
    const hasStyles = Boolean(api.createRun(scenario).world);
    const setups = hasStyles
      ? api.profiles.flatMap(profile => VARIANTS.map(variant => ({ style:profile.id, variant })))
      : [{}];
    for (const setup of setups) {
      const key = hasStyles ? `${scenario.id}/${setup.style}/${setup.variant}` : scenario.id;
      scenarios[key] = exploreSetup(api, scenario, setup, key, problems);
    }
  }
  return { scenarios, problems };
}

function exploreSetup(api, scenario, setup, label, problems) {
  const speakerOf = message => message.speaker === 'partner' ? message.name ?? scenario.person : undefined;

  function assessmentOf(assessment) {
    if (!assessment) return undefined;
    const selected = assessment.options.find(option => option.id === assessment.selected);
    return {
      selected:selected?.say,
      options:assessment.options.map(option => ({
        say:option.say, recipient:option.recipient, verdict:option.verdict, title:option.title, reason:option.reason,
        repair:option.repair, strength:option.strength, weakness:option.weakness, strongest:option.strongest
      }))
    };
  }

  function messageOf(message) {
    const feedback = message.feedback && {
      verdict:message.feedback.verdict, title:message.feedback.title, text:message.feedback.text, repair:message.feedback.repair
    };
    const result = message.result && {
      kind:message.result.kind, title:message.result.title, text:message.result.text, tryNext:message.result.tryNext
    };
    const reflection = message.reflection && {
      pattern:message.reflection.pattern, example:message.reflection.example, close:message.reflection.close,
      checklist:[...message.reflection.checklist]
    };
    return clean({
      speaker:message.speaker, name:speakerOf(message), recipient:message.recipient, body:paragraphs(message.body),
      feedback, feedbackReviewed:message.feedbackReviewed, result, recap:message.recap, reflection,
      assessment:assessmentOf(message.assessment)
    });
  }

  function recapOf(run) {
    const counts = { mistakes:0, breaches:0 };
    for (const message of run.messages) {
      if (message.speaker !== 'partner') continue;
      if (message.feedback?.verdict === 'mistake') counts.mistakes++;
      if (message.feedback?.verdict === 'breach') counts.breaches++;
    }
    return counts;
  }

  // Everything that can change what happens next, expressed without ids.
  function describe(run) {
    const options = api.choicesFor(scenario, run);
    const live = run.phase === 'live';
    return clean({
      phase:run.phase, round:run.round, state:run.world ?? run.state, practised:run.practised,
      options:options.map(option => ({ say:option.say, recipient:option.recipient })),
      counts:recapOf(run),
      clock:live && run.world ? api.clockLabel(run.world.hour) : undefined,
      fallback:live && run.world ? api.fallbackLabel(run.world) : undefined,
      result:run.result ?? undefined
    });
  }

  const states = {};
  const transitions = [];
  const replays = [];
  const queue = [];
  let practice;

  function visit(run) {
    const description = describe(run);
    const id = short(description);
    if (!states[id]) {
      states[id] = description;
      queue.push({ id, run });
    }
    return id;
  }

  const first = api.createRun(scenario, setup.style, setup.variant);
  const start = visit(first);
  const opening = first.messages.map(messageOf);

  while (queue.length) {
    const { id, run } = queue.shift();
    const options = api.choicesFor(scenario, run);

    if (run.phase === 'done') {
      if (options.length) problems.push(`${label}: finished run still offers options`);
      // Replay: the kept prefix must be the run's own opening messages.
      const replayed = api.replayNegotiation(scenario, run);
      const firstReply = run.messages.findIndex(message => message.speaker === 'partner');
      const prefix = replayed.messages.slice(0, -1).map(messageOf);
      const expected = run.messages.slice(0, firstReply).map(messageOf);
      if (JSON.stringify(prefix) !== JSON.stringify(expected)) problems.push(`${label}: replay changed the preparation transcript`);
      replays.push({
        from:id, kept:prefix.length, line:messageOf(replayed.messages.at(-1)),
        variant:replayed.world?.variant, landing:short(describeFresh(replayed))
      });
      // Practice is offered after every ending. Record its full transcript once.
      const started = api.startPractice(scenario, run);
      if (started.phase !== 'practice') problems.push(`${label}: practice did not start after an ending`);
      else if (!practice) practice = recordPractice(run, started);
      continue;
    }

    if (!options.length) problems.push(`${label}: dead end in state ${id}`);
    const ids = options.map(option => option.id);
    if (new Set(ids).size !== ids.length) problems.push(`${label}: duplicate option ids in state ${id}`);

    for (const option of options) {
      const base = run.messages.length;
      const applied = api.applyChoice(scenario, run, option.id);
      const review = api.reviewReply(scenario, run, option.id);
      if (!review) { problems.push(`${label}: reviewReply refused an offered option`); continue; }
      const to = visit(review.next);
      if (short(describe(applied)) !== to) problems.push(`${label}: reviewReply and applyChoice disagree after "${option.say}"`);
      transitions.push({
        from:id, option:option.say, recipient:option.recipient, to,
        assessment:assessmentOf(review.assessment),
        shown:review.next.messages.slice(base).map(messageOf),
        applied:applied.messages.slice(base).map(messageOf)
      });
    }
  }

  // A replayed run keeps old messages but must behave like a fresh live run.
  function describeFresh(run) {
    const description = describe(run);
    return description;
  }

  function recordPractice(done, started) {
    const base = done.messages.length;
    const steps = [{ step:'start', phase:started.phase, messages:started.messages.slice(base).map(messageOf) }];
    const left = api.leavePractice(started);
    if (left.phase !== 'done' || left.messages.length !== base) problems.push(`${label}: leaving practice did not restore the outcome`);
    if (api.reviewPractice(scenario, started, '   ') !== started) problems.push(`${label}: blank practice answer was accepted`);
    const second = api.reviewPractice(scenario, started, 'First answer');
    steps.push({ step:'first answer', phase:second.phase, messages:second.messages.slice(started.messages.length).map(messageOf) });
    const third = api.reviewPractice(scenario, second, 'Second answer');
    steps.push({ step:'second answer', phase:third.phase, practised:third.practised, messages:third.messages.slice(second.messages.length).map(messageOf) });
    if (api.startPractice(scenario, third) !== third) problems.push(`${label}: practice can be started twice`);
    return steps;
  }

  return { start, opening, states, transitions, replays, practice };
}

// ---- Derived views -------------------------------------------------------------

// Every counterpart paragraph, with its speaker, from every transition and replay.
function counterpartLines(record) {
  const lines = new Map();
  const add = (scenario, message) => {
    if (message.speaker !== 'partner') return;
    for (const text of message.body ?? []) {
      const key = message.name + '\u001f' + text;
      const entry = lines.get(key) ?? { speaker:message.name, text, scenarios:new Set() };
      entry.scenarios.add(scenario.split('/')[0]);
      lines.set(key, entry);
    }
  };
  for (const [key, setup] of Object.entries(record.scenarios)) {
    for (const transition of setup.transitions) {
      for (const message of [...transition.shown, ...transition.applied]) add(key, message);
    }
    for (const replay of setup.replays) add(key, replay.line);
  }
  return [...lines.values()]
    .map(line => ({ speaker:line.speaker, text:line.text, scenarios:[...line.scenarios].sort() }))
    .sort((a, b) => a.scenarios[0].localeCompare(b.scenarios[0]) || a.speaker.localeCompare(b.speaker) || a.text.localeCompare(b.text));
}

function endings(record) {
  const found = {};
  for (const [key, setup] of Object.entries(record.scenarios)) {
    const titles = new Map();
    for (const state of Object.values(setup.states)) {
      if (state.phase === 'done') titles.set(state.result.kind + ' | ' + state.result.title, state.result);
    }
    found[key] = [...titles.keys()].sort();
  }
  return found;
}

// States where the best available option is rated below "strong".
function statesWithoutStrongOption(record) {
  const found = [];
  for (const [key, setup] of Object.entries(record.scenarios)) {
    const best = {};
    for (const transition of setup.transitions) {
      const rank = Math.min(...transition.assessment.options.map(option => VERDICTS.indexOf(option.verdict)));
      best[transition.from] = VERDICTS[rank];
    }
    for (const [state, verdict] of Object.entries(best)) {
      if (verdict !== 'strong') {
        found.push({ scenario:key, state, best:verdict, options:setup.states[state].options.map(option => option.say) });
      }
    }
  }
  return found;
}

// States from which no ending can be reached.
function statesThatCannotFinish(record) {
  const stuck = [];
  for (const [key, setup] of Object.entries(record.scenarios)) {
    const back = {};
    for (const { from, to } of setup.transitions) (back[to] ??= []).push(from);
    const ok = new Set(Object.keys(setup.states).filter(id => setup.states[id].phase === 'done'));
    const queue = [...ok];
    while (queue.length) {
      for (const from of back[queue.pop()] ?? []) {
        if (!ok.has(from)) { ok.add(from); queue.push(from); }
      }
    }
    for (const id of Object.keys(setup.states)) if (!ok.has(id)) stuck.push(`${key}: ${id}`);
  }
  return stuck;
}

function summary(record) {
  const setups = Object.values(record.scenarios);
  return {
    setups:setups.length,
    states:setups.reduce((sum, setup) => sum + Object.keys(setup.states).length, 0),
    transitions:setups.reduce((sum, setup) => sum + setup.transitions.length, 0),
    endings:setups.reduce((sum, setup) => sum + Object.values(setup.states).filter(state => state.phase === 'done').length, 0),
    counterpartParagraphs:counterpartLines(record).length
  };
}

export { counterpartLines, endings, explore, loadApi, statesThatCannotFinish, statesWithoutStrongOption, summary, VERDICTS };
