// Writes test/golden from a source folder.
//
//   node scripts/make-golden.js <path to a src folder> [label]
//
// The golden files in the repository were made from the ORIGINAL source
// (the-negotiation-room-source.zip), before the engine refactor. Only regenerate
// them when a content or behaviour change is intended, and say so in the commit.

import path from 'node:path';
import { explore, loadApi } from '../test/explorer.js';
import { writeGolden } from '../test/golden.js';

const [srcDir, label] = process.argv.slice(2);
if (!srcDir) {
  console.error('Usage: node scripts/make-golden.js <path to a src folder> [label]');
  process.exit(1);
}
const record = explore(await loadApi(path.resolve(srcDir)));
if (record.problems.length) {
  console.error(record.problems.join('\n'));
  process.exit(1);
}
const view = writeGolden(record, label ?? path.resolve(srcDir));
console.log(view.summary);
