// Writes two generated files:
//   src/salary2/model/remain.js      the progress table: most moves that can still follow from each turn (BUILD-SPEC 2.5)
//   test/golden/salary2-paths.json   a digest of 300 fixed runs, so a change in behaviour cannot pass unnoticed
// Run: node scripts/make-salary-golden.mjs            (both)
//      node scripts/make-salary-golden.mjs --remain-only
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
const load = (rel) => import(pathToFileURL(path.join(app, rel)).href);

// ---------- progress table, straight from the model (index.js needs this file before it can load) ----------
const E = await load('src/salary2/model/engine.js');
await load('src/salary2/model/m1.js');
await load('src/salary2/model/m2.js');
await load('src/salary2/model/m3.js');
const { rng } = await load('test/salary2.lib.js');
const M1 = ['T1', 'T1n', 'T1b', 'T1f', 'T2', 'R', 'T3', 'T4', 'T5', 'T5N', 'T6', 'L1', 'T7', 'T7N', 'T8'];
const M2 = ['T9', 'T10', 'T10b', 'F3', 'T11', 'T12', 'T13', 'T14', 'T15', 'T16', 'T16b', 'F1', 'F2', 'L2', 'L2N'];
const chapterOf = (t) => (M1.includes(t) ? 'm1' : M2.includes(t) ? 'm2' : 'close');

// On the problem-first route the first meeting visits some turns in a different order, so those turns get their own rows.
const keyOf = (s) => s.turn + (s.pfirst ? '*' : '');
const bare = (k) => k.replace('*', '');
const RUNS = 60000;
const r = rng(20261128);
const pick = (a) => a[Math.floor(r() * a.length)];
const full = {}, chapter = {};
const edges = { full: new Set(), chapter: new Set() };
for (let i = 0; i < RUNS; i++) {
  let s = E.newState(pick(E.PROFILES), pick(E.VARIANTS), pick(E.SLIPS), pick(E.MODES));
  const bias = i % 3 === 0 ? 0.7 : 0; // a third of the runs lean towards strong moves, which make the longest paths
  const turns = [];
  while (s.turn !== 'END' && turns.length < 200) {
    const opts = E.options(s);
    let o = pick(opts);
    if (bias && r() < bias) { const good = opts.filter((x) => ['strong', 'recovery'].includes(E.verdictOf(x, s))); if (good.length) o = pick(good); }
    turns.push(keyOf(s));
    s = E.step(s, o).state;
  }
  const n = turns.length;
  let end = n; // index where the current chapter ends, walking backwards
  for (let k = n - 1; k >= 0; k--) {
    const t = turns[k];
    if (k < n - 1 && chapterOf(bare(turns[k + 1])) !== chapterOf(bare(t))) end = k + 1;
    full[t] = Math.max(full[t] || 0, n - k);
    chapter[t] = Math.max(chapter[t] || 0, end - k);
    if (k < n - 1 && turns[k + 1] !== t) {
      edges.full.add(t + '>' + turns[k + 1]);
      if (chapterOf(bare(turns[k + 1])) === chapterOf(bare(t))) edges.chapter.add(t + '>' + turns[k + 1]);
    }
  }
}
// The bar must never go back: along every edge seen, the turn before allows at least one move more than the turn after.
for (const [table, set] of [[full, edges.full], [chapter, edges.chapter]]) {
  let changed = true, rounds = 0;
  while (changed) {
    changed = false;
    if (++rounds > 200) { console.error('the turn graph has a cycle: the progress table cannot be built'); process.exit(1); }
    for (const e of set) { const [a, b] = e.split('>'); if (table[a] < table[b] + 1) { table[a] = table[b] + 1; changed = true; } }
  }
}
const missing = E.ORDER.filter((t) => !full[t] && !full[t + '*']);
if (missing.length) { console.error('turns never reached in ' + RUNS + ' runs: ' + missing.join(', ')); process.exit(1); }
// ---------- the same table for each lesson, by exhaustive search inside the lesson in every world it lists ----------
const { LESSONS } = await load('src/salary2/model/lessons.js');
const lessons = {};
for (const L of LESSONS) {
  const table = {}, set = new Set();
  const over = (s) => s.turn === 'END' || !L.turns.includes(s.turn);
  const walk = (s, depth) => {
    if (depth > 12) { console.error('lesson ' + L.id + ' has a path longer than 12 moves'); process.exit(1); }
    if (over(s)) return 0;
    let most = 0;
    for (const o of E.options(s)) {
      const nx = E.step(s, o).state;
      most = Math.max(most, 1 + walk(nx, depth + 1));
      if (!over(nx) && keyOf(nx) !== keyOf(s)) set.add(keyOf(s) + '>' + keyOf(nx));
    }
    table[keyOf(s)] = Math.max(table[keyOf(s)] || 0, most);
    return most;
  };
  for (const pr of L.profiles) for (const v of L.variants) for (const sl of L.slips) {
    let s = E.newState(pr, v, sl, L.mode);
    for (const id of L.entry(pr, v)) s = E.step(s, E.options(s).find((o) => o.id === id)).state;
    walk(s, 0);
  }
  let changed = true, rounds = 0;
  while (changed) {
    changed = false;
    if (++rounds > 200) { console.error('lesson ' + L.id + ': the turn graph has a cycle'); process.exit(1); }
    for (const e of set) { const [a, b] = e.split('>'); if (table[a] < table[b] + 1) { table[a] = table[b] + 1; changed = true; } }
  }
  lessons[L.id] = table;
}
const fmt = (t) => '{ ' + Object.keys(t).sort().map((id) => `'${id}': ${t[id]}`).join(', ') + ' }';
fs.writeFileSync(path.join(app, 'src', 'salary2', 'model', 'remain.js'),
  '// Generated by scripts/make-salary-golden.mjs from ' + RUNS + ' seeded runs of the model. Do not edit by hand.\n'
  + "// A key is a turn id, with '*' added while the problem-first route of the first meeting is still open.\n"
  + '// Most moves that can still follow from each turn: to the end of the run (full), or to the end of the meeting or chapter (chapter).\n'
  + '// lessons: the same inside each lesson, by exhaustive search in every world the lesson lists.\n'
  + 'export const REMAIN = {\n  full: ' + fmt(full) + ',\n  chapter: ' + fmt(chapter) + ',\n  lessons: {\n'
  + Object.keys(lessons).map((id) => '    ' + id + ': ' + fmt(lessons[id]) + ',\n').join('') + '  },\n};\n');
console.log('remain.js written: longest run ' + full.T1 + ' moves, longest first meeting ' + chapter.T1 + ' moves');

// ---------- golden digest, through the public API ----------
if (!process.argv.includes('--remain-only')) {
  const api = await load('src/salary2/index.js');
  const { goldenDigest } = await load('test/salary2.lib.js');
  const g = goldenDigest(api);
  fs.mkdirSync(path.join(app, 'test', 'golden'), { recursive: true });
  fs.writeFileSync(path.join(app, 'test', 'golden', 'salary2-paths.json'), JSON.stringify(g, null, 2) + '\n');
  console.log('golden written: ' + g.runs + ' runs, sha256 ' + g.sha256.slice(0, 16));
}
