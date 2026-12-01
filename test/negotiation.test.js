import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cases } from '../src/cases.js';
import { applyChoice, choicesFor, createRun, replayNegotiation, reviewPractice, reviewReply, startPractice } from '../src/conversation.js';
import { fallbackLabel, profiles } from '../src/salary.js';

const salary = cases[0];
const prep = (scenario, style, variant) => {
  let run = createRun(scenario, style, variant);
  for (const phase of ['identify', 'compare']) {
    assert.equal(run.phase, phase);
    run = applyChoice(scenario, run, choicesFor(scenario, run).find(choice => choice.advances).id);
  }
  assert.equal(run.phase, 'live');
  return run;
};
const play = (scenario, run, ...moves) => moves.reduce((current, id) => {
  assert.ok(choicesFor(scenario, current).some(choice => choice.id === id), 'Unavailable move: ' + id);
  return applyChoice(scenario, current, id);
}, run);
const wasRated = (run, verdict) => run.messages.some(message => message.feedback?.verdict === verdict);

test('a supported ask can reach a written agreement before the fallback expires', () => {
  const run = play(salary, prep(salary), 'anchor', 'package', 'friday', 'sign');
  assert.equal(run.result.kind, 'Agreement');
  assert.match(run.result.text, /A\$140k follows on day 60/);
  assert.equal(wasRated(run, 'mistake'), false);
  assert.equal(replayNegotiation(salary, run).world.variant, 1);
});

test('waiting for Monday with a declined extension loses the outside offer', () => {
  let run = play(salary, prep(salary, 'collaborative', 1), 'process', 'package', 'extend', 'friday');
  assert.equal(fallbackLabel(run.world), 'Held to Friday, 5 pm');
  const leave = play(salary, run, 'leave');
  assert.equal(leave.result.kind, 'Fallback used');
  assert.equal(leave.messages.at(-2).feedback.verdict, 'strong');
  run = play(salary, run, 'monday');
  assert.equal(fallbackLabel(run.world), 'Expired');
  assert.equal(run.messages.at(-1).feedback.verdict, 'mistake');
  assert.equal(choicesFor(salary, run).some(choice => choice.id === 'leave'), false);
  const signed = play(salary, run, 'sign');
  assert.equal(signed.result.kind, 'Agreement');
  assert.equal(signed.messages.at(-1).recap.mistakes, 1);
});

test('a confirmed extension makes waiting defensible and keeps the outside option available', () => {
  const run = play(salary, prep(salary, 'collaborative', 2), 'process', 'package', 'extend', 'friday', 'monday');
  assert.equal(fallbackLabel(run.world), 'Held to Monday, 5 pm');
  assert.equal(run.messages.at(-1).feedback.verdict, 'strong');
  assert.ok(choicesFor(salary, run).some(choice => choice.id === 'leave'));
  assert.equal(play(salary, run, 'sign').result.kind, 'Agreement');
});

test('hard deadline requires verification, and a defensive counterpart permits repair', () => {
  let run = play(salary, prep(salary, 'hard'), 'process', 'package');
  assert.equal(run.world.stage, 'terms');
  assert.equal(choicesFor(salary, run).some(choice => choice.id === 'package'), false);
  run = play(salary, run, 'verify', 'package', 'friday', 'sign');
  assert.equal(run.result.kind, 'Agreement');

  const defensive = play(salary, prep(salary, 'defensive'), 'attack', 'package', 'reset', 'package', 'friday', 'sign');
  assert.equal(defensive.result.kind, 'Agreement');
  assert.equal(wasRated(defensive, 'mistake'), true);
});

test('a sharp counterpart tests evidence, and a false offer is recorded through repair', () => {
  let run = play(salary, prep(salary, 'analytical'), 'process', 'peak', 'package');
  assert.equal(run.world.stage, 'terms');
  run = play(salary, run, 'match', 'bluff', 'package', 'correct', 'package', 'friday', 'sign');
  assert.equal(run.result.kind, 'Agreement');
  assert.equal(run.messages.at(-1).recap.breaches, 1);
});

test('ordinary click-through cases have an explicit coaching verdict on every decision', () => {
  for (const scenario of cases.slice(1)) {
    let endings = 0;
    function visit(run) {
      if (run.phase === 'done') {
        assert.ok(run.result.title);
        endings++;
        return;
      }
      for (const choice of choicesFor(scenario, run)) {
        const next = play(scenario, run, choice.id);
        const reply = next.messages[run.messages.length + 1];
        assert.ok(['strong','defensible','mistake','breach'].includes(reply.feedback.verdict));
        visit(next);
      }
    }
    visit(prep(scenario));
    assert.equal(endings, 3 ** scenario.turns.length + (scenario.id === 'supplier' ? 9 : 0));
  }
});

test('each salary profile and approval schedule has a reachable signed or fallback outcome', () => {
  for (const profile of profiles) {
    for (const [variant, expected] of [[0,'Agreement'], [1,'Fallback used'], [2,'Agreement']]) {
      const prefix = profile.id === 'hard' ? ['anchor', 'verify', 'package'] : ['anchor', 'package'];
      const final = variant === 0 ? ['friday','sign'] : variant === 1 ? ['friday','leave'] : ['extend','friday','monday','sign'];
      assert.equal(play(salary, prep(salary,profile.id,variant), ...prefix, ...final).result.kind, expected);
    }
  }
});

test('transfer practice reveals the changed fact before comparing decisions', () => {
  const outcome = play(salary, prep(salary), 'anchor', 'vague');
  let run = startPractice(salary, outcome);
  assert.equal(run.practiceStep, 0);
  run = reviewPractice(salary, run, 'Which terms can you confirm today?');
  assert.equal(run.phase, 'practice');
  assert.equal(run.practiceStep, 1);
  assert.ok(run.messages.every(message => !message.reflection));
  run = reviewPractice(salary, run, 'I’ll book the held venue with confirmed access.');
  assert.equal(run.phase, 'done');
  assert.equal(run.practised, true);
  assert.ok(run.messages.at(-1).reflection.close);
});

test('a supplier threat can be repaired without automatically securing delivery', () => {
  const scenario = cases.find(item => item.id === 'supplier');
  const run = play(scenario, prep(scenario), 'threaten', 'repair-threat', 'split-order');
  assert.equal(run.state.offer, 'tentative');
  assert.equal(run.state.repaired, true);
  assert.equal(wasRated(run, 'breach'), true);
  assert.equal(play(scenario, run, 'conditional-close').result.kind, 'Agreement');
});

test('immediate feedback compares every option and commits only the selected reply', () => {
  const original = prep(salary, 'collaborative');
  const weakest = reviewReply(salary, original, 'attack');
  assert.equal(original.world.stage, 'opening');
  assert.equal(weakest.next.world.stage, 'terms');
  const reply = weakest.next.messages[original.messages.length];
  assert.equal(reply.body, 'If you valued my work, you’d agree to A$145k today.');
  assert.equal(reply.speaker, 'player');
  const { assessment } = weakest;
  assert.equal(reply.assessment, assessment);
  assert.equal(assessment.selected, 'attack');
  assert.deepEqual(assessment.options.filter(choice => choice.strongest).map(choice => choice.id), ['anchor', 'process']);
  assert.equal(assessment.options.find(choice => choice.id === 'attack').verdict, 'mistake');
  assert.equal(assessment.options.length, choicesFor(salary, original).length);
  assert.ok(assessment.options.every(choice => choice.strength && choice.weakness));
  assert.match(weakest.next.messages.at(-1).body[0], /respect for you/);
  assert.equal(weakest.next.messages.at(-1).feedbackReviewed, true);
  assert.equal(reviewReply(salary, weakest.next, 'attack'), null);
});

test('BATNA feedback does not advance a mistaken choice behind the player’s back', () => {
  const original = createRun(salary);
  const wrong = reviewReply(salary, original, 'wait-for-recruiter');
  assert.equal(wrong.next.phase, 'identify');
  assert.equal(wrong.assessment.options.find(choice => choice.strongest).id, 'take-written-offer');
  assert.ok(wrong.assessment.options.every(choice => choice.strength && choice.weakness));
  const right = reviewReply(salary, wrong.next, 'take-written-offer');
  assert.equal(right.next.phase, 'compare');
  assert.equal(right.next.messages.at(-1).body.length, 1);
});
