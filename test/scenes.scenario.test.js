// Scenario files: the YAML reader, the checks that turn a file into a playable lesson, the authoring prompt, and the
// list kept in the browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as scene from '../src/scenes/engine.js';
import { parseYaml, toYaml } from '../src/scenes/yaml.js';
import { readScenario, scenarioYaml, saveScenario, storedScenarios, removeScenario, scenarioText, STORE_KEY } from '../src/scenes/scenario.js';
import { AUTHOR_PROMPT, EXAMPLE_FILE, FORMAT_GUIDE } from '../src/scenes/prompt.js';
import { loadAllScenes, memory } from './scenes.lib.js';

const ALL = await loadAllScenes();

test('the YAML reader: maps, lists, list items that are maps, quotes, blocks and comments', () => {
  const y = [
    'a: 1  # a comment',
    'b: plain text, with a comma',
    'c: "quoted: with a colon"',
    "d: 'it''s single'",
    'e:',
    '  - one',
    '  - k: v',
    '    k2: v2',
    'f: |',
    '  line one',
    '  line two',
    'g: >-',
    '  folded',
    '  together',
    '',
    '  new paragraph',
    'h: [x, "y, z"]',
    'i: true',
    'j: a value that goes',
    '  on to the next line',
    'k: The price is $450: fair',
  ].join('\n');
  assert.deepEqual(parseYaml(y), {
    a: 1, b: 'plain text, with a comma', c: 'quoted: with a colon', d: "it's single",
    e: ['one', { k: 'v', k2: 'v2' }], f: 'line one\nline two\n', g: 'folded together\nnew paragraph', h: ['x', 'y, z'], i: true,
    j: 'a value that goes on to the next line', k: 'The price is $450: fair',
  });
  // A list may sit at the same indent as its key, as many writers do.
  assert.deepEqual(parseYaml('list:\n- a\n- b\nnext: 2'), { list: ['a', 'b'], next: 2 });
  assert.deepEqual(parseYaml('{"a": [1]}'), { a: [1] });
});

test('the YAML reader names the line of a mistake', () => {
  assert.throws(() => parseYaml('a: 1\n\tb: 2'), /Line 2: use spaces/);
  assert.throws(() => parseYaml('a: 1\na: 2'), /Line 2: "a" appears twice/);
  assert.throws(() => parseYaml('a: "open'), /Line 1: a "quoted" string is not closed/);
  assert.throws(() => parseYaml('a: &x 1'), /anchors/);
  assert.throws(() => parseYaml('a:\n    b: 1\n  c: 2'), /Line 3/);
});

test('every hand-written lesson goes out to a file and comes back the same', () => {
  const canon = (x) => (Array.isArray(x) ? x.map(canon) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, canon(x[k])])) : x);
  for (const l of Object.values(ALL).flat()) {
    const { lesson, errors } = readScenario(scenarioYaml(l));
    assert.deepEqual(errors, [], l.id);
    const plain = (m) => canon({ ...m, scene: m.scene || null, speaker: m.speaker || 'Maya', options: m.options.map(({ honest, ...o }) => (honest === false ? { ...o, honest } : o)) });
    assert.deepEqual(lesson.moves.map(plain), l.moves.map(plain), l.id);
    assert.deepEqual(lesson.brief, l.brief);
    for (const k of ['endings', 'meters', 'otherSide', 'start']) assert.deepEqual(canon(lesson[k]), canon(l[k]), l.id + ' ' + k);
  }
});

test('a scenario file plays through the engine, including an early ending', () => {
  const { lesson } = readScenario(EXAMPLE_FILE);
  assert.ok(lesson);
  let run = scene.start(lesson, 7, { unit: 'scene-custom-' + lesson.id });
  for (let i = 0; i < lesson.moves.length; i++) {
    run = scene.show(run);
    run = scene.choose(lesson, run, lesson.moves[i].options.find((o) => o.grade === 'best').id);
    run = scene.next(lesson, run);
  }
  assert.equal(run.step, 'done');
  assert.equal(scene.debrief(lesson, run).won, lesson.moves.length);
});

test('the checks: plain messages with the move and option, unknown keys named, warnings that do not block', () => {
  const bad = parseYaml(EXAMPLE_FILE);
  bad.moves[1].options[0].grade = 'great';
  bad.moves[1].options[2].youSay = 'typo';
  delete bad.moves[0].options[1].reply;
  bad.moves[1].lead_ins.z = 'nobody';
  bad.moves[0].options.forEach((o) => { if (o.grade === 'best') o.grade = 'fine'; });
  const { lesson, errors } = readScenario(toYaml(bad));
  assert.equal(lesson, null);
  assert.ok(errors.includes('Move 2, option a: grade should be best, fine or costly'), errors.join('\n'));
  assert.ok(errors.some((e) => /^Move 2, option c: unknown key "youSay"/.test(e)));
  assert.ok(errors.includes('Move 1, option b: reply is missing'));
  assert.ok(errors.includes('Move 2, lead_ins z: move 1 has no option "z"'));
  assert.ok(errors.includes('Move 1: needs one option with grade: best'));

  const soft = parseYaml(EXAMPLE_FILE);
  delete soft.moves[1].lead_ins.b;
  soft.title = 'A title \u2014 with a dash';
  const r = readScenario(toYaml(soft));
  assert.ok(r.lesson);
  assert.ok(r.warnings.some((w) => /no lead_ins for b/.test(w)));
  assert.ok(r.warnings.some((w) => /em dash/.test(w)));
  assert.deepEqual(readScenario('').errors, ['the file is empty']);
  assert.match(readScenario('- just\n- a list').errors[0], /key: value/);
});

test('kept in the browser: added, replaced by id, read back in order, removed', () => {
  const s = memory();
  const one = EXAMPLE_FILE;
  const two = EXAMPLE_FILE.replace('id: trip-money', 'id: second').replace(/^title: .*$/m, 'title: Second');
  assert.ok(saveScenario(one, s).lesson);
  assert.ok(saveScenario(two, s).lesson);
  assert.equal(saveScenario(one, s).replaced, true);
  assert.deepEqual(storedScenarios(s).map((l) => [l.id, l.n]), [['trip-money', 1], ['second', 2]]);
  assert.equal(scenarioText('second', s), two);
  assert.ok(!saveScenario('title: broken', s).lesson);
  assert.equal(storedScenarios(s).length, 2);
  removeScenario('trip-money', s);
  assert.deepEqual(storedScenarios(s).map((l) => l.id), ['second']);
  s.setItem(STORE_KEY, 'not json');
  assert.deepEqual(storedScenarios(s), []);
});

test('the prompt holds the format, the rules and an example that reads', () => {
  const example = AUTHOR_PROMPT.split('AN EXAMPLE')[1].split('\n').slice(1).join('\n');
  assert.deepEqual(readScenario(example).errors, []);
  for (const bit of ['INTERVIEW ME FIRST', 'honest: false', 'lead_ins', 'No em dashes']) assert.ok(AUTHOR_PROMPT.includes(bit), bit);
  assert.ok(!/\u2014/.test(AUTHOR_PROMPT));
  // The format guide itself is valid YAML.
  assert.ok(parseYaml(FORMAT_GUIDE).moves[0].options[0].you_say);
});
