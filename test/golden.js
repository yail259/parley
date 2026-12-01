// Reads and writes the golden record produced by the explorer.
// The full record is large (about 60 MB of JSON), so it is stored gzipped next to
// small readable files: a digest per scenario setup, the list of counterpart
// paragraphs, the endings and a summary.

import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { counterpartLines, endings, statesWithoutStrongOption, summary } from './explorer.js';

const goldenDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'golden');
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const pretty = value => JSON.stringify(value, null, 2) + '\n';

function views(record) {
  return {
    summary:summary(record),
    digests:Object.fromEntries(Object.entries(record.scenarios).map(([key, setup]) => [key, digest(setup)])),
    lines:counterpartLines(record),
    endings:endings(record),
    weakStates:statesWithoutStrongOption(record)
  };
}

function writeGolden(record, source) {
  const view = views(record);
  mkdirSync(goldenDir, { recursive:true });
  writeFileSync(path.join(goldenDir, 'record.json.gz'), gzipSync(JSON.stringify(record.scenarios), { level:9 }));
  writeFileSync(path.join(goldenDir, 'summary.json'), pretty({ source, ...view.summary, statesWithoutStrongOption:view.weakStates.length }));
  writeFileSync(path.join(goldenDir, 'digests.json'), pretty(view.digests));
  writeFileSync(path.join(goldenDir, 'counterpart-lines.json'), pretty(view.lines));
  writeFileSync(path.join(goldenDir, 'endings.json'), pretty(view.endings));
  return view;
}

const readJson = name => JSON.parse(readFileSync(path.join(goldenDir, name), 'utf8'));

function readGolden() {
  return {
    summary:readJson('summary.json'), digests:readJson('digests.json'),
    lines:readJson('counterpart-lines.json'), endings:readJson('endings.json'),
    record:() => JSON.parse(gunzipSync(readFileSync(path.join(goldenDir, 'record.json.gz'))).toString('utf8'))
  };
}

// Describes the first place where a setup differs from the golden record.
function firstDifference(expected, actual, trail = '') {
  if (JSON.stringify(expected) === JSON.stringify(actual)) return null;
  const isObject = value => value !== null && typeof value === 'object';
  if (!isObject(expected) || !isObject(actual)) {
    return `${trail || '(root)'}\n  golden: ${JSON.stringify(expected)}\n  now:    ${JSON.stringify(actual)}`;
  }
  const keys = [...new Set([...Object.keys(expected), ...Object.keys(actual)])];
  for (const key of keys) {
    const found = firstDifference(expected[key], actual[key], trail + '/' + key);
    if (found) return found;
  }
  return null;
}

export { firstDifference, readGolden, views, writeGolden };
