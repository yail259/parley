// Tests of the data-driven engine: the scenario format, the reducer's events,
// message and line ids, and the line enumerator used by the audio pipeline.

import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { scenarios } from '../src/scenarios/index.js';
import { availableMoves, choicesFor, createRun, reduce, reviewReply } from '../src/engine/reducer.js';
import { allCounterpartLines, walk } from '../src/engine/lines.js';
import { lineId, textId } from '../src/engine/ids.js';
import * as conversation from '../src/conversation.js';
import { readGolden } from './golden.js';

const VERDICTS = ['strong', 'defensible', 'mistake', 'breach'];
const byId = id => scenarios.find(scenario => scenario.id === id);
const choose = (scenario, run, id) => reduce(scenario, run, { type:'choose', id });
const play = (scenario, run, ...ids) => ids.reduce((current, id) => {
  assert.ok(choicesFor(scenario, current).some(choice => choice.id === id), 'Unavailable move: ' + id);
  return choose(scenario, current, id).run;
}, run);
const prepared = (scenario, setup) => {
  let run = createRun(scenario, setup);
  while (run.phase !== 'live') run = choose(scenario, run, choicesFor(scenario, run).find(choice => choice.advances).id).run;
  return run;
};
const types = events => events.map(event => event.type);
function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}

test('format: every move has a stable string id that is unique within its scenario', () => {
  for (const scenario of scenarios) {
    const ids = [...scenario.prep.plan, ...scenario.prep.compare, ...scenario.moves].map(move => move.id);
    assert.equal(new Set(ids).size, ids.length, scenario.id + ' has a duplicate move id');
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/, `${scenario.id}: "${id}" is not a stable name`);
  }
});

test('format: verdict, title, reason and trade-off are stored on every move', () => {
  const complete = (fields, where) => {
    assert.ok(VERDICTS.includes(fields.verdict), where + ' has no verdict');
    assert.ok(fields.title, where + ' has no title');
    assert.ok(fields.reason, where + ' has no reason');
    assert.ok(fields.reply, where + ' has no reply');
    assert.equal(fields.tradeoff?.length, 2, where + ' has no trade-off');
    assert.ok(fields.tradeoff.every(text => typeof text === 'string' && text), where + ' has an empty trade-off');
    if (fields.verdict === 'strong') assert.equal(fields.repair, undefined, where + ' is strong but suggests a repair');
  };
  for (const scenario of scenarios) {
    for (const move of scenario.moves) {
      const where = `${scenario.id}/${move.id}`;
      assert.ok(move.say, where + ' has no line');
      if (!move.outcomes) { complete(move, where); continue; }
      assert.equal(move.outcomes.at(-1).when, undefined, where + ' needs a final outcome without a rule');
      move.outcomes.forEach((outcome, index) => complete({ ...move, ...outcome }, `${where} outcome ${index}`));
    }
    for (const step of ['plan', 'compare']) {
      const options = scenario.prep[step];
      assert.equal(options.filter(option => option.advances).length, 1, `${scenario.id}/${step} needs one advancing option`);
      for (const option of options) {
        const where = `${scenario.id}/${option.id}`;
        assert.ok(VERDICTS.includes(option.verdict) && option.say && option.reply, where + ' is incomplete');
        assert.equal(option.tradeoff.length, 2, where + ' has no trade-off');
        assert.equal(option.verdict === 'strong', option.advances, where + ': only the advancing option is strong');
      }
    }
  }
});

test('format: the engine has no scenario-specific branches', () => {
  const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'engine');
  const names = scenarios.map(scenario => scenario.id).join('|');
  for (const file of readdirSync(dir)) {
    const source = readFileSync(path.join(dir, file), 'utf8');
    assert.doesNotMatch(source, /scenario\.id\s*[!=]==/, file + ' compares a scenario id');
    assert.doesNotMatch(source, new RegExp(`['"](${names})['"]`), file + ' names a scenario');
    assert.doesNotMatch(source, /from '\.\.\/scenarios/, file + ' imports scenario content');
  }
});

test('reducer: a live move emits player, counterpart paragraphs, coach, in that order', () => {
  const salary = byId('review');
  const run = prepared(salary, { style:'hard', variant:0 });
  const step = choose(salary, run, 'anchor');
  assert.deepEqual(types(step.events), ['playerSpoke', 'counterpartSpoke', 'counterpartSpoke', 'coachAssessed']);

  const [spoke, first, second, assessed] = step.events;
  const added = step.run.messages.slice(run.messages.length);
  assert.equal(spoke.moveId, 'anchor');
  assert.equal(spoke.text, added[0].body);
  assert.equal(spoke.messageId, added[0].id);
  assert.deepEqual([first.text, second.text], added[1].body);
  assert.deepEqual([first.paragraph, second.paragraph], [0, 1]);
  assert.equal(first.speaker, 'Maya');
  assert.equal(first.style, 'hard');
  assert.equal(first.lineId, lineId('Maya', 'hard', first.text));
  assert.equal(first.textId, textId('Maya', first.text));
  assert.equal(first.messageId, added[1].id);
  assert.deepEqual(added[1].lines.map(line => line.lineId), [first.lineId, second.lineId]);
  assert.equal(assessed.verdict, 'strong');
  assert.equal(assessed.title, 'Supported first offer');
  assert.equal(assessed.reason, added[1].feedback.text);
  assert.ok(assessed.strength && assessed.weakness);
});

test('reducer: the last move emits ended after the coach, with the recap', () => {
  const salary = byId('review');
  const run = play(salary, prepared(salary, { style:'collaborative', variant:0 }), 'attack', 'bluff');
  const step = choose(salary, run, 'vague');
  assert.deepEqual(types(step.events), ['playerSpoke', 'counterpartSpoke', 'coachAssessed', 'ended']);
  const ended = step.events.at(-1);
  assert.equal(ended.result.kind, 'Weak agreement');
  assert.deepEqual(ended.recap, { mistakes:2, breaches:1 });
  assert.equal(step.run.phase, 'done');
  assert.equal(step.run.result, ended.result);
});

test('reducer: a second speaker is named on its own paragraphs', () => {
  const salary = byId('review');
  const run = play(salary, prepared(salary, { style:'collaborative', variant:2 }), 'process', 'package', 'extend');
  const step = choose(salary, run, 'friday');
  const spoken = step.events.filter(event => event.type === 'counterpartSpoke');
  assert.deepEqual(spoken.map(event => event.speaker), ['Outside employer', 'Maya']);
  assert.deepEqual(spoken.map(event => event.style), ['', 'collaborative']);
  assert.match(spoken[0].text, /until Monday at 5 pm/);
  assert.equal(types(step.events).at(-1), 'coachAssessed');
});

test('reducer: preparation emits the coach verdict, then the next question or the opening line', () => {
  const supplier = byId('supplier');
  let run = createRun(supplier);
  const wrong = choose(supplier, run, 'wait-until-tomorrow');
  assert.deepEqual(types(wrong.events), ['playerSpoke', 'coachAssessed']);
  assert.equal(wrong.events[1].verdict, 'mistake');
  assert.equal(wrong.run.phase, 'identify');

  const right = choose(supplier, wrong.run, 'book-second-printer');
  assert.deepEqual(types(right.events), ['playerSpoke', 'coachAssessed', 'coachSpoke']);
  assert.deepEqual(right.events[2].paragraphs, [supplier.prep.check]);

  const live = choose(supplier, right.run, 'only-with-friday-in-writing');
  assert.deepEqual(types(live.events), ['playerSpoke', 'coachAssessed', 'counterpartSpoke']);
  assert.equal(live.events[2].speaker, 'Taylor');
  assert.equal(live.events[2].text, supplier.opening({}));
});

test('reducer: it is pure, and an unavailable action changes nothing', () => {
  for (const scenario of scenarios) {
    const run = deepFreeze(prepared(scenario));
    const id = choicesFor(scenario, run)[0].id;
    const once = choose(scenario, run, id);
    const twice = choose(scenario, run, id);
    assert.deepEqual(once, twice);
    assert.notEqual(once.run, run);
    const refused = choose(scenario, run, 'no-such-move');
    assert.equal(refused.run, run);
    assert.deepEqual(refused.events, []);
    assert.equal(reduce(scenario, run, { type:'startPractice' }).run, run);
    assert.equal(reduce(scenario, run, { type:'leavePractice' }).run, run);
    assert.equal(reviewReply(scenario, run, 'no-such-move'), null);
  }
  assert.throws(() => reduce(scenarios[0], createRun(scenarios[0]), { type:'dance' }), /Unknown action/);
});

test('reducer: every message has an id that is never reused, through replay and practice', () => {
  for (const scenario of scenarios) {
    for (const setup of scenario.setups?.() ?? [{}]) {
      for (const pick of [options => options[0], options => options.at(-1)]) {
        let run = createRun(scenario, setup);
        const everSeen = new Map();
        const check = () => {
          const ids = run.messages.map(message => message.id);
          assert.equal(new Set(ids).size, ids.length, scenario.id + ': duplicate message id in a transcript');
          for (const message of run.messages) {
            assert.match(message.id, /^m\d+$/);
            const known = everSeen.get(message.id);
            if (known) assert.equal(known, JSON.stringify(message.body ?? message.result ?? message.reflection), 'message id reused for other content');
            else everSeen.set(message.id, JSON.stringify(message.body ?? message.result ?? message.reflection));
          }
        };
        const finish = () => {
          for (let guard = 0; run.phase !== 'done'; guard++) {
            assert.ok(guard < 60, 'run did not finish');
            run = reviewReply(scenario, run, pick(choicesFor(scenario, run)).id).next;
            check();
          }
        };
        finish();
        run = reduce(scenario, run, { type:'startPractice' }).run; check();
        run = reduce(scenario, run, { type:'answerPractice', text:'One' }).run; check();
        run = reduce(scenario, run, { type:'leavePractice' }).run; check();
        run = reduce(scenario, run, { type:'startPractice' }).run; check();
        run = reduce(scenario, run, { type:'answerPractice', text:'One' }).run;
        run = reduce(scenario, run, { type:'answerPractice', text:'Two' }).run; check();
        run = reduce(scenario, run, { type:'replay' }).run; check();
        finish();
      }
    }
  }
});

test('reducer: replay speaks the opening line again and keeps the preparation transcript', () => {
  const salary = byId('review');
  const done = play(salary, prepared(salary, { style:'analytical', variant:2 }), 'anchor', 'vague');
  const again = reduce(salary, done, { type:'replay' });
  assert.deepEqual(types(again.events), ['counterpartSpoke']);
  assert.equal(again.events[0].style, 'analytical');
  assert.equal(again.run.state.variant, 0);
  assert.equal(again.run.world, again.run.state);
  assert.equal(again.run.phase, 'live');
  assert.equal(again.run.messages.at(-1).id, again.events[0].messageId);
  assert.ok(Number(again.run.messages.at(-1).id.slice(1)) > Number(done.messages.at(-1).id.slice(1)));
  for (const scenario of scenarios.filter(item => !item.worldView)) assert.equal(createRun(scenario).world, null);
});

test('reducer: the events of the UI path match the transcript it shows', () => {
  for (const scenario of scenarios) {
    walk(scenario, () => {});
    let run = prepared(scenario);
    while (run.phase !== 'done') {
      const before = run.messages.length;
      const review = reviewReply(scenario, run, choicesFor(scenario, run)[0].id);
      const spoken = review.events.filter(event => event.type === 'counterpartSpoke').map(event => event.text);
      const shown = review.next.messages.slice(before).filter(message => message.speaker === 'partner')
        .flatMap(message => Array.isArray(message.body) ? message.body : [message.body]);
      assert.deepEqual(spoken, shown);
      run = review.next;
    }
  }
});

test('lines: the enumerator finds the same 103 paragraphs as the exhaustive explorer', () => {
  const lines = allCounterpartLines(scenarios);
  const golden = readGolden().lines;
  const key = line => line.speaker + ' | ' + line.text;
  const texts = new Map(lines.map(line => [line.textId, line]));
  assert.equal(texts.size, 103);
  assert.deepEqual([...texts.values()].map(key).sort(), golden.map(key).sort());
  assert.deepEqual(conversation.allCounterpartLines(), lines);
});

test('lines: every line id is unique, reproducible and tied to speaker, style and text', () => {
  const lines = allCounterpartLines(scenarios);
  assert.equal(new Set(lines.map(line => line.lineId)).size, lines.length);
  for (const line of lines) {
    assert.equal(line.lineId, lineId(line.speaker, line.style, line.text));
    assert.equal(line.textId, textId(line.speaker, line.text));
    assert.match(line.lineId, /^ln_[0-9a-f]{14}$/);
    assert.ok(line.uses > 0 && line.speaker && line.text && line.scenarioId);
  }
  const styles = new Set(lines.filter(line => line.scenarioId === 'review' && line.speaker === 'Maya').map(line => line.style));
  assert.deepEqual([...styles].sort(), ['analytical', 'collaborative', 'defensive', 'hard']);
  assert.ok(lines.filter(line => line.scenarioId !== 'review' || line.speaker !== 'Maya').every(line => line.style === ''));
  assert.notEqual(lineId('Maya', 'hard', 'Hello.'), lineId('Maya', 'collaborative', 'Hello.'));
  assert.notEqual(lineId('Maya', '', 'Hello.'), lineId('Alex', '', 'Hello.'));
  assert.equal(lineId('Maya', 'hard', 'Hello.'), 'ln_' + lineId('Maya', 'hard', 'Hello.').slice(3));
});

test('lines: availableMoves and choicesFor agree in every state', () => {
  for (const scenario of scenarios) {
    const run = prepared(scenario);
    assert.deepEqual(availableMoves(scenario, run).map(move => move.id), choicesFor(scenario, run).map(choice => choice.id));
    assert.deepEqual(choicesFor(scenario, { ...run, phase:'done' }), []);
    assert.deepEqual(choicesFor(scenario, { ...run, phase:'practice' }), []);
  }
});
