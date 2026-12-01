// The engine. One pure reducer for every scenario:
//
//   reduce(scenario, run, action) -> { run, events }
//
// It never looks at a scenario id. Everything case-specific (moves, availability
// rules, effects, replies, verdicts, trade-offs, endings) is data on the scenario.
// See types.js for the format.

import { lineId, textId } from './ids.js';

/** @typedef {import('./types.js').Scenario} Scenario */
/** @typedef {import('./types.js').Run} Run */
/** @typedef {import('./types.js').Action} Action */
/** @typedef {import('./types.js').EngineEvent} EngineEvent */
/** @typedef {import('./types.js').Move} Move */

const PREP_STEPS = { identify:'plan', compare:'compare' };
const verdictRank = { strong:3, defensible:2, mistake:1, breach:0 };

const resolve = (value, ...args) => typeof value === 'function' ? value(...args) : value;
const paragraphsOf = body => Array.isArray(body) ? body : [body];
const unchanged = run => ({ run, events:[] });

// ---- Messages ------------------------------------------------------------------

const coach = (body, feedback) => ({ speaker:'coach', body, feedback });
const player = (body, recipient) => ({ speaker:'player', body, recipient });

function partner(scenario, state, body, feedback, name) {
  const speakerName = name ?? scenario.person;
  const style = name ? '' : scenario.lineStyle?.(state) ?? '';
  const lines = paragraphsOf(body).map(text => ({
    lineId:lineId(speakerName, style, text), textId:textId(speakerName, text), speaker:speakerName, style, text
  }));
  return { speaker:'partner', body, feedback, name, speakerName, lines };
}

// Gives new messages their ids and adds them to the run.
function append(run, drafts, updates = {}) {
  const added = drafts.map((draft, index) => ({ id:'m' + (run.seq + index), ...draft }));
  return { added, run:{ ...run, ...updates, messages:[...(updates.messages ?? run.messages), ...added], seq:run.seq + added.length } };
}

function eventsFor(added, assessed) {
  const events = [];
  for (const message of added) {
    if (message.speaker === 'player') {
      events.push({ type:'playerSpoke', messageId:message.id, text:message.body, recipient:message.recipient, moveId:assessed?.moveId });
    } else if (message.speaker === 'partner') {
      message.lines.forEach((line, paragraph) => events.push({ type:'counterpartSpoke', messageId:message.id, paragraph, ...line }));
      if (assessed && message.feedback) events.push({ type:'coachAssessed', messageId:message.id, ...assessed });
    } else if (message.result) {
      events.push({ type:'ended', messageId:message.id, result:message.result, recap:message.recap });
    } else if (assessed && message.assessed) {
      events.push({ type:'coachAssessed', messageId:message.id, ...assessed });
      const rest = paragraphsOf(message.body).slice(1);
      if (rest.length) events.push({ type:'coachSpoke', messageId:message.id, paragraphs:rest });
    } else if (message.body !== undefined) {
      events.push({ type:'coachSpoke', messageId:message.id, paragraphs:paragraphsOf(message.body) });
    }
  }
  return events;
}

// The `assessed` marker only steers event order. It is not part of a message.
const strip = message => {
  if (!('assessed' in message)) return message;
  const { assessed, ...rest } = message;
  return rest;
};

function commit(run, drafts, updates, assessed) {
  const result = append(run, drafts, updates);
  const events = eventsFor(result.added, assessed);
  return { run:{ ...result.run, messages:result.run.messages.map(strip) }, events };
}

// ---- Runs and options ----------------------------------------------------------

/**
 * @param {Scenario} scenario
 * @param {import('./types.js').Setup} [setup]
 * @returns {Run}
 */
function createRun(scenario, setup = {}) {
  const state = scenario.initialState(setup);
  const run = {
    phase:'identify', round:0, state, tried:[], result:null, practised:false,
    world:scenario.worldView ? state : null, messages:[], seq:0
  };
  return append(run, [coach(scenario.prep.intro)]).run;
}

const withState = (scenario, state) => ({ state, world:scenario.worldView ? state : null });

/** The move objects on offer right now, in display order. */
function availableMoves(scenario, run) {
  if (run.phase === 'identify' || run.phase === 'compare') {
    return scenario.prep[PREP_STEPS[run.phase]].filter(move => !run.tried.includes(move.id));
  }
  if (run.phase !== 'live') return [];
  return scenario.moves.filter(move =>
    (move.round === undefined || move.round === run.round) && (!move.when || move.when(run.state, run.round)));
}

/** What the UI shows as reply options. */
function choicesFor(scenario, run) {
  return availableMoves(scenario, run).map(move => ({
    id:move.id, say:resolve(move.say, run.state), recipient:move.recipient, advances:move.advances
  }));
}

// A move with its first matching outcome merged in.
function settle(move, state) {
  const outcome = move.outcomes?.find(candidate => !candidate.when || candidate.when(state));
  return outcome ? { ...move, ...outcome } : move;
}

function utterances(reply, speaker) {
  if (Array.isArray(reply) && reply.every(item => item && typeof item === 'object')) return reply;
  return [{ speaker, body:reply }];
}

function countReview(messages) {
  const counts = { mistakes:0, breaches:0 };
  for (const message of messages) {
    if (message.speaker !== 'partner') continue;
    if (message.feedback?.verdict === 'mistake') counts.mistakes++;
    if (message.feedback?.verdict === 'breach') counts.breaches++;
  }
  return counts;
}

// ---- Actions -------------------------------------------------------------------

function choosePrep(scenario, run, move) {
  const [strength, weakness] = move.tradeoff;
  const assessed = { moveId:move.id, verdict:move.verdict, title:move.title, reason:move.reply, repair:undefined, strength, weakness };
  const say = player(move.say, move.recipient);
  if (!move.advances) {
    const answer = { ...coach(move.reply, { verdict:move.verdict, title:move.title }), assessed:true };
    return commit(run, [say, answer], { tried:[...run.tried, move.id] }, assessed);
  }
  if (run.phase === 'identify') {
    const answer = { ...coach([move.reply, scenario.prep.check]), assessed:true };
    return commit(run, [say, answer], { phase:'compare', tried:[] }, assessed);
  }
  const answer = { ...coach(move.reply), assessed:true };
  return commit(run, [say, answer, partner(scenario, run.state, scenario.opening(run.state))], { phase:'live', tried:[] }, assessed);
}

function chooseLive(scenario, run, move) {
  const state = run.state;
  const settled = settle(move, state);
  const next = { ...state, ...resolve(settled.effect, state) };
  const [strength, weakness] = settled.tradeoff;
  const feedback = { verdict:settled.verdict, title:settled.title, text:resolve(settled.reason, state), repair:settled.repair };
  const assessed = { moveId:move.id, verdict:feedback.verdict, title:feedback.title, reason:feedback.text, repair:feedback.repair, strength, weakness };

  const spoken = utterances(resolve(settled.reply, state, next), settled.speaker);
  const drafts = [
    player(resolve(move.say, state), move.recipient),
    ...spoken.map((utterance, index) =>
      partner(scenario, next, utterance.body, index === spoken.length - 1 ? feedback : undefined, utterance.speaker))
  ];
  const result = resolve(settled.ending, next, state) ?? null;
  if (result) drafts.push({ speaker:'coach', result, recap:countReview([...run.messages, ...drafts]) });

  return commit(run, drafts, {
    ...withState(scenario, next), round:settled.stay ? run.round : run.round + 1,
    phase:result ? 'done' : 'live', result
  }, assessed);
}

function choose(scenario, run, id) {
  const move = availableMoves(scenario, run).find(candidate => candidate.id === id);
  if (!move) return unchanged(run);
  return run.phase === 'live' ? chooseLive(scenario, run, move) : choosePrep(scenario, run, move);
}

// Starts the conversation again, keeping the preparation transcript.
function replay(scenario, run) {
  const firstReply = run.messages.findIndex(message => message.speaker === 'partner');
  const state = scenario.initialState(scenario.replaySetup?.(run.state) ?? {});
  const fresh = {
    phase:'live', round:0, ...withState(scenario, state), tried:[], result:null, practised:false,
    messages:run.messages.slice(0, firstReply), seq:run.seq
  };
  return commit(fresh, [partner(scenario, state, scenario.opening(state))]);
}

function startPractice(scenario, run) {
  if (run.phase !== 'done' || run.practised) return unchanged(run);
  const { situation, prompt } = scenario.drill;
  return commit(run, [coach([situation, prompt])], { phase:'practice', practiceStep:0, practiceStart:run.messages.length });
}

function leavePractice(run) {
  if (run.phase !== 'practice') return unchanged(run);
  return { run:{ ...run, phase:'done', messages:run.messages.slice(0, run.practiceStart) }, events:[] };
}

function answerPractice(scenario, run, text) {
  const answer = text.trim();
  if (run.phase !== 'practice' || !answer) return unchanged(run);
  if (!run.practiceStep) return commit(run, [player(answer), coach(scenario.drill.development)], { practiceStep:1 });
  return commit(run, [player(answer), { speaker:'coach', reflection:scenario.drill }], { phase:'done', practised:true });
}

/**
 * The single entry point. Pure: the same inputs always give the same outputs.
 * An action that does not apply returns the same run and no events.
 * @param {Scenario} scenario
 * @param {Run} run
 * @param {Action} action
 * @returns {{run:Run, events:EngineEvent[]}}
 */
function reduce(scenario, run, action) {
  switch (action.type) {
    case 'choose': return choose(scenario, run, action.id);
    case 'replay': return replay(scenario, run);
    case 'startPractice': return startPractice(scenario, run);
    case 'leavePractice': return leavePractice(run);
    case 'answerPractice': return answerPractice(scenario, run, action.text);
    default: throw new Error('Unknown action: ' + action.type);
  }
}

// ---- Review of a reply ---------------------------------------------------------

/**
 * Rates every option on offer and returns the run that follows the chosen one.
 * The chosen reply carries the comparison, and feedback already shown in the
 * comparison is marked so the transcript does not repeat it.
 * Returns null when the option is not on offer.
 */
function reviewReply(scenario, run, id) {
  const moves = availableMoves(scenario, run);
  if (!moves.some(move => move.id === id)) return null;
  const inPreparation = run.phase === 'identify' || run.phase === 'compare';
  const messageStart = run.messages.length;

  const candidates = moves.map(move => {
    const outcome = choose(scenario, run, move.id);
    return { move, ...outcome, judged:outcome.events.find(event => event.type === 'coachAssessed') };
  });
  const strongest = Math.max(...candidates.map(candidate => verdictRank[candidate.judged.verdict]));
  const assessment = {
    selected:id,
    options:candidates.map(({ run:next, judged }) => {
      const said = next.messages[messageStart];
      return {
        id:judged.moveId, say:said.body, recipient:said.recipient, verdict:judged.verdict, title:judged.title,
        reason:judged.reason, repair:judged.repair, strength:judged.strength, weakness:judged.weakness,
        strongest:verdictRank[judged.verdict] === strongest
      };
    })
  };

  const selected = candidates.find(candidate => candidate.move.id === id);
  const reply = { ...selected.run.messages[messageStart], assessment };
  const remaining = selected.run.messages.slice(messageStart + 1).flatMap(message => {
    if (inPreparation && message.speaker === 'coach') {
      return Array.isArray(message.body) ? [{ ...message, body:message.body.slice(1) }] : [];
    }
    return [message.feedback ? { ...message, feedbackReviewed:true } : message];
  });
  return {
    assessment, events:selected.events,
    next:{ ...selected.run, messages:[...run.messages, reply, ...remaining] }
  };
}

export { availableMoves, choicesFor, createRun, reduce, reviewReply };
