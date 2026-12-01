// Text and colour rules for the new app (BUILD-SPEC 7): no em or en dashes in anything a player can read,
// no colour literal outside tokens.css, no Listen button, no lives or hearts, and a worksheet that matches its source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORKSHEET } from '../src/app/content/worksheet.js';
import { text } from '../src/app/content/loopcopy.js';
import { copy } from '../src/app/copy.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
function walk(dir, skip = () => false, out = []) {
  for (const name of readdirSync(join(root, dir))) {
    const p = dir + '/' + name;
    if (skip(p)) continue;
    if (statSync(join(root, p)).isDirectory()) walk(p, skip, out);
    else out.push(p);
  }
  return out;
}
const DASH = /[–—]/;

test('no em or en dash anywhere in the app, the engine wrapper or index.html', () => {
  const files = [...walk('src/app'), ...walk('src/salary2', (p) => p === 'src/salary2/model'), 'index.html'];
  assert.ok(files.length > 30);
  for (const f of files) {
    const lines = read(f).split('\n');
    lines.forEach((l, i) => assert.ok(!DASH.test(l), f + ':' + (i + 1) + ' has a dash: ' + l.trim().slice(0, 80)));
  }
});

test('no colour literal outside tokens.css', () => {
  const files = walk('src/app/css').filter((f) => f.endsWith('.css') && !f.endsWith('tokens.css'));
  assert.ok(files.some((f) => f.endsWith('loop.css')));
  for (const f of files) {
    const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const re of [/#[0-9a-fA-F]{3,8}\b/, /\brgba?\(/, /\bhsla?\(/]) {
      const m = re.exec(css);
      assert.equal(m, null, f + ' has a colour literal: ' + (m && css.slice(m.index, m.index + 30)));
    }
  }
});

test('no Listen button, no lives, no hearts, no guilt', () => {
  const files = ['src/app/copy.js', 'src/app/content/loopcopy.js', 'src/app/ui/Habit.jsx', ...['Home', 'Brief', 'Room', 'Debrief', 'Moves', 'Methods', 'Worksheet', 'Settings'].map((n) => 'src/app/screens/' + n + '.jsx')];
  for (const f of files) {
    const s = read(f);
    assert.ok(!/\bListen\b/.test(s), f + ' says Listen');
    assert.ok(!/\b(lives|hearts?)\b/i.test(s), f + ' mentions lives or hearts');
    assert.ok(!/\b(don't lose|you('ll| will) lose|losing your streak|streak freeze|hurry|last chance|running out)\b/i.test(s), f + ' has pressure copy');
  }
});

// Every display string in the two copy objects.
function strings(o, out = []) {
  if (typeof o === 'string') out.push(o);
  else if (typeof o === 'function') out.push(String(o(2, 3)));
  else if (o && typeof o === 'object') Object.values(o).forEach((v) => strings(v, out));
  return out;
}

test('fixed copy carries no model jargon', () => {
  const all = [...strings(text), ...strings(copy)];
  assert.ok(all.length > 150);
  for (const s of all) {
    assert.ok(!DASH.test(s), s);
    assert.ok(!/\b(COL|DEF|ANA|FAST|SLOW|FREEZE|HARD)\b/.test(s), s);
    assert.ok(!/\brungs?\b|\bpockets?\b|\btrust (score|level)\b|\bpatience\b/i.test(s.replace(/pocket card/gi, '')), s);
  }
});

test('habit copy is plain: singular and plural, and going past the goal is said as it is', () => {
  assert.equal(text.habit.streak(1), '1 day streak');
  assert.equal(text.habit.streak(4), '4 day streak');
  assert.equal(text.habit.best(5), 'Best: 5 days');
  assert.equal(text.habit.today(0, 1), 'Today: 0 of 1 session');
  assert.equal(text.habit.today(1, 2), 'Today: 1 of 2 sessions');
  assert.equal(text.habit.today(3, 1), 'Today: 3 sessions. Goal met.');
});

const parts = (node, out = []) => {
  if (Array.isArray(node)) node.forEach((x) => parts(x, out));
  else if (node && typeof node === 'object') {
    if ('s' in node || node.f || node.k) out.push(node);
    else Object.values(node).forEach((x) => parts(x, out));
  }
  return out;
};

test('the worksheet: method order, starred blocks, stable unique field ids', () => {
  const p2 = WORKSHEET.parts.find((p) => p.id === 'p2');
  const p1 = WORKSHEET.parts.find((p) => p.id === 'p1');
  assert.equal(p2.blocks.map((b) => b.id).join(''), 'ABCDEFGHIJKLMNOPQRS');
  assert.equal(p2.blocks.filter((b) => b.star).map((b) => b.id).join(''), 'BDEFR');
  // the method's order: the problem and needs, options, standards, the alternative, and the numbers last
  assert.match(p2.blocks.find((b) => b.id === 'B').title, /problem/i);
  assert.match(p2.blocks.find((b) => b.id === 'C').title, /Options/);
  assert.match(p2.blocks.find((b) => b.id === 'D').title, /Standards/);
  assert.match(p2.blocks.find((b) => b.id === 'E').title, /alternative/);
  assert.match(p2.blocks.find((b) => b.id === 'F').title, /numbers, last/);
  assert.equal(p1.blocks.length, 12);
  assert.equal(p1.blocks.filter((b) => b.star).map((b) => b.n).join(','), '1,8,12');
  const all = parts(WORKSHEET);
  const ids = all.filter((p) => p.f || p.k).map((p) => p.f || p.k);
  assert.ok(ids.length > 150);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^(p1|p2)\.[A-Za-z0-9]+(\.[a-z0-9-]+)+$/);
  for (const id of ['p2.B.t1.the-problem-in-one-sentence-my.mine', 'p2.B.say1', 'p2.F.t1.my-pay-now.mine', 'p2.R.mine.1', 'p2.R.mine.9', 'p1.q1.answer']) assert.ok(ids.includes(id), id);
  for (const p of all.filter((x) => x.f)) assert.ok(['line', 'text'].includes(p.w) && typeof p.label === 'string', p.f);
  for (const p of all.filter((x) => 's' in x)) {
    assert.ok(!DASH.test(p.s), p.s);
    assert.ok(!/_{3,}|\*\*|☐/.test(p.s), 'markup left in: ' + p.s);
  }
});

test('the worksheet text is the reviewed sheet, word for word', () => {
  const src = [resolve(root, 'content/salary/WORKSHEET.md'), resolve(root, '../content/salary/WORKSHEET.md')].find(existsSync) || 'none';
  if (!existsSync(src)) { console.log('  (content/salary/WORKSHEET.md is not here: comparison skipped)'); return; }
  const norm = (s) => s.replace(/[*_>|#☐★`]/g, ' ').replace(/\s+/g, ' ');
  const md = norm(readFileSync(src, 'utf8'));
  const texts = parts(WORKSHEET).filter((p) => 's' in p).map((p) => norm(p.s).trim()).filter((s) => s.length > 24);
  assert.ok(texts.length > 300);
  const edited = ['the debrief offers one line you can add to this card', 'in Settings'];
  const missing = texts.filter((s) => !md.includes(s) && !edited.some((e) => s.includes(e)));
  assert.deepEqual(missing.slice(0, 3), []);
  // sentences that describe features this build does not have are not on the page
  const page = texts.join(' ');
  for (const gone of ['beside a model line', 'the site adds up to three lines', 'the drill shows you', 'on the brief page']) assert.ok(!page.includes(gone), gone);
  assert.ok(page.includes('If you have 30 minutes') || parts(WORKSHEET).some((p) => p.s === 'If you have 30 minutes,'));
});
