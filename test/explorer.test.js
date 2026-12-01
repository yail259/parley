// Safety net. Walks every reachable state of every scenario and checks:
//   1. the transcript, verdicts, trade-offs and endings are text-identical to the
//      golden record made from the original source, and
//   2. the invariants every later phase must keep.
//
// If a content or behaviour change is intended, regenerate the golden record with
// scripts/make-golden.js and say so.

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { explore, loadApi, statesThatCannotFinish, statesWithoutStrongOption, VERDICTS } from './explorer.js';
import { firstDifference, readGolden, views } from './golden.js';

// NEGOTIATION_SRC points the same checks at another copy of the source, for example the original zip.
const srcDir = process.env.NEGOTIATION_SRC ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const api = await loadApi(srcDir);
const record = explore(api);
const view = views(record);
const golden = readGolden();

test('explorer: every state of every scenario can be walked without a crash, a dead end or duplicate option ids', () => {
  assert.deepEqual(record.problems, []);
  assert.equal(view.summary.setups, 16, '4 single cases plus 4 salary styles x 3 timetables');
});

test('golden: transcripts, verdicts, trade-offs and endings match the original source', () => {
  assert.deepEqual(Object.keys(view.digests), Object.keys(golden.digests));
  const changed = Object.keys(golden.digests).filter(key => golden.digests[key] !== view.digests[key]);
  if (changed.length) {
    const expected = golden.record();
    const details = changed.slice(0, 3).map(key => key + ' ' + firstDifference(expected[key], record.scenarios[key]));
    assert.fail(`${changed.length} setup(s) differ from the golden record. First differences:\n` + details.join('\n'));
  }
  assert.deepEqual(view.endings, golden.endings);
  const { source, statesWithoutStrongOption:weak, ...counts } = golden.summary;
  assert.deepEqual(view.summary, counts);
});

test('golden: there are exactly 103 distinct counterpart paragraphs, each with a speaker', () => {
  assert.equal(view.lines.length, 103);
  assert.deepEqual(view.lines, golden.lines);
  assert.ok(view.lines.every(line => line.speaker && line.text));
});

test('invariant: no dead ends, and an ending is reachable from every state', () => {
  for (const [key, setup] of Object.entries(record.scenarios)) {
    for (const [id, state] of Object.entries(setup.states)) {
      if (state.phase === 'done') assert.ok(state.result?.title && state.result.kind, `${key}: ending without a result`);
      else assert.ok(state.options.length > 0, `${key}: state ${id} has no options`);
    }
  }
  assert.deepEqual(statesThatCannotFinish(record), []);
});

test('invariant: every option has a verdict and a trade-off', () => {
  for (const [key, setup] of Object.entries(record.scenarios)) {
    for (const transition of setup.transitions) {
      assert.equal(transition.assessment.options.length, setup.states[transition.from].options.length);
      for (const option of transition.assessment.options) {
        const where = `${key}: "${option.say}"`;
        assert.ok(VERDICTS.includes(option.verdict), where + ' has no verdict');
        assert.ok(option.reason, where + ' has no reason');
        assert.ok(option.strength && option.weakness, where + ' has no trade-off');
      }
    }
  }
});

test('invariant: every state offers at least one top-rated option', () => {
  for (const setup of Object.values(record.scenarios)) {
    for (const transition of setup.transitions) {
      assert.ok(transition.assessment.options.some(option => option.strongest));
    }
  }
  assert.deepEqual(statesWithoutStrongOption(record), [], 'a state whose best option is rated below "strong"');
});

test('invariant: replay lands on the start of a known conversation', () => {
  const keys = Object.keys(record.scenarios);
  for (const [key, setup] of Object.entries(record.scenarios)) {
    const [id, style, variant] = key.split('/');
    for (const replay of setup.replays) {
      const target = style ? `${id}/${style}/${replay.variant}` : key;
      assert.ok(keys.includes(target));
      if (style) assert.equal(replay.variant, (Number(variant) + 1) % 3);
      assert.ok(record.scenarios[target].states[replay.landing], `${key}: replay lands outside ${target}`);
    }
  }
});
