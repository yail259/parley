// Builds src/app/content/worksheet.js from content/salary/WORKSHEET.md, so the reviewed prompts are kept word for word.
// Run: node scripts/make-worksheet.mjs
// The few sentences that describe features this build does not have are removed or reworded below (EDITS), and nothing else.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// content/ sits inside the app in the public repo, and beside it in the working folder
const SRC = [resolve(here, '../content/salary/WORKSHEET.md'), resolve(here, '../../content/salary/WORKSHEET.md')].find(existsSync);
const OUT = resolve(here, '../src/app/content/worksheet.js');

// [exact text in the sheet, what the page says instead]. Each must match exactly once, or the build stops.
const EDITS = [
  [' You will see your words beside a model line afterwards.', ''],
  [' On the site, the drill shows you what your manager says, waits for you to say or type your reply, and only then shows the model line.', ''],
  ['After each run of the case, the site adds up to three lines to this card, chosen from the moves you got wrong.', 'After each lesson, the debrief offers one line you can add to this card.'],
  ['("No outside offer" on the brief page)', '("Play without an outside offer" in Settings)'],
];

let md = readFileSync(SRC, 'utf8').replace(/\r\n/g, '\n');
for (const [from, to] of EDITS) {
  const n = md.split(from).length - 1;
  if (n !== 1) throw new Error('Expected one match, found ' + n + ': ' + from);
  md = md.replace(from, to);
}
if (/[–—]/.test(md)) throw new Error('The worksheet has a dash that must not reach the screen.');

const slug = (s) => s.toLowerCase().replace(/\[[^\]]*\]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).slice(0, 6).join('-');
const BLANK = /_{4,}/;
const plainText = (s) => s.replace(/\*\*/g, '').replace(/\*/g, '').replace(/★/g, '').replace(/_{4,}/g, '').replace(/☐/g, '').replace(/\s+/g, ' ').trim();

const used = new Set();
function fieldId(base) {
  let id = base;
  let k = 2;
  while (used.has(id)) id = base + '.' + k++;
  used.add(id);
  return id;
}

// Bold and italic runs inside a piece of text.
function styled(text) {
  const out = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let at = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > at) out.push({ s: text.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ s: m[1], b: 1 });
    else out.push({ s: m[2], i: 1 });
    at = re.lastIndex;
  }
  if (at < text.length) out.push({ s: text.slice(at) });
  return out.filter((p) => p.s !== '');
}

// A run of text that may hold blanks and tick boxes. `base` names the fields, `label` describes them to a screen reader.
function inline(raw, base, label) {
  const text = raw.replace(/★\s*/g, '').trim();
  const out = [];
  if (text === '') {
    out.push({ f: fieldId(base), w: 'text', label });
    return out;
  }
  // tick boxes: "☐ one ☐ two"
  if (text.includes('☐')) {
    const [lead, ...ticks] = text.split('☐');
    if (lead.trim()) out.push(...styled(lead.trim() + ' '));
    for (const t of ticks) {
      const words = t.trim();
      out.push({ k: fieldId(base + '.' + slug(words)), label: words });
    }
    return out;
  }
  const bits = text.split(/_{4,}/);
  const only = bits.every((b) => /^["\s.]*$/.test(b));
  bits.forEach((b, i) => {
    if (b && !(only && /^["\s.]*$/.test(b))) out.push(...styled(b));
    if (i < bits.length - 1) {
      const before = plainText(bits.slice(0, i + 1).join(' ')).split(/[.:?]\s/).pop().replace(/[:.]$/, '').trim();
      out.push({ f: fieldId(base), w: only && bits.length === 2 ? 'text' : 'line', label: [label, before].filter(Boolean).join(': ') || label });
    }
  });
  return out;
}

function parseItems(lines, base) {
  const items = [];
  let i = 0;
  const cellsOf = (l) => l.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map((c) => c.trim());
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim() || /^---+$/.test(l.trim())) { i++; continue; }
    if (l.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(cellsOf(lines[i++]));
      const head = rows[0].map((c) => plainText(c));
      const body = rows.slice(2);
      const hasHead = head.some(Boolean);
      const tb = base + '.t' + (items.filter((x) => x.t === 'table').length + 1);
      let lastLabel = '';
      items.push({
        t: 'table', head: hasHead ? head : null,
        rows: body.map((cells) => {
          const first = plainText(cells[0]);
          if (first) lastLabel = first;
          const rowKey = slug(first || lastLabel + ' more') || 'row';
          return cells.map((c, ci) => {
            if (ci === 0 && c === '') return [];
            const needs = c === '' || BLANK.test(c) || c.includes('☐');
            const col = hasHead && head[ci] ? head[ci] : '';
            return needs ? inline(c, tb + '.' + rowKey + '.' + (slug(col) || 'c' + ci), [first || lastLabel, col].filter(Boolean).join(', ')) : styled(c);
          });
        }),
      });
      continue;
    }
    if (l.startsWith('>')) {
      const q = [];
      while (i < lines.length && lines[i].startsWith('>')) {
        const t = lines[i++].replace(/^>\s?/, '');
        const n = items.filter((x) => x.t === 'quote').length + 1;
        q.push(t.trim() === '' ? [] : inline(t, base + '.say' + n, 'Your own words'));
      }
      items.push({ t: 'quote', lines: q });
      continue;
    }
    if (/^(-|\d+\.)\s/.test(l)) {
      const ordered = /^\d/.test(l);
      const list = [];
      const ln = items.filter((x) => x.t === 'list').length + 1;
      while (i < lines.length && /^(-|\d+\.)\s/.test(lines[i])) {
        const t = lines[i++].replace(/^(-|\d+\.)\s/, '');
        const key = slug(plainText(t)) || String(list.length + 1);
        const prev = items[items.length - 1];
        const about = prev && prev.t === 'p' ? plainText(prev.c.map((p) => p.s || '').join('')).split('. ')[0] : '';
        list.push(inline(t === '______' ? '' : t, base + '.l' + ln + '.' + key, [about, ordered ? String(list.length + 1) : ''].filter(Boolean).join(', ')));
      }
      items.push({ t: 'list', ordered, items: list });
      continue;
    }
    if (/^_{20,}$/.test(l.trim())) {
      const prev = items[items.length - 1];
      const about = prev && prev.t === 'p' ? plainText(prev.c.map((p) => p.s || '').join('')) : '';
      items.push({ t: 'p', c: inline('', base + '.answer', about.split('. ')[0]) });
      i++;
      continue;
    }
    const hint = /^\*Under the box:\*/.test(l) || /^\*Worked example:\*/.test(l);
    items.push({ t: hint ? 'hint' : 'p', c: inline(l, base + '.p' + (items.length + 1), '') });
    i++;
  }
  return items;
}

const lines = md.split('\n');
const p1At = lines.findIndex((l) => l.startsWith('# Part 1.'));
const p2At = lines.findIndex((l) => l.startsWith('# Part 2.'));
const introLines = lines.slice(0, p1At).filter((l) => !l.startsWith('# ') && !l.startsWith('Status:'));

// Part 1: questions that open with "**1. ★ The problem.**"
function part1() {
  const body = lines.slice(p1At + 1, p2At);
  const starts = [];
  body.forEach((l, i) => { if (/^\*\*\d+\.\s/.test(l)) starts.push(i); });
  const intro = parseItems(body.slice(0, starts[0]), 'p1.intro');
  const blocks = starts.map((at, k) => {
    const end = k + 1 < starts.length ? starts[k + 1] : body.length;
    const m = /^\*\*(\d+)\.\s(★\s)?([^*]+?)\*\*\s*(.*)$/.exec(body[at]);
    const id = 'q' + m[1];
    let chunk = body.slice(at + 1, end);
    let outro = [];
    if (k === starts.length - 1) {
      const tail = chunk.findIndex((l) => l.startsWith('What prep does not tell you'));
      if (tail >= 0) { outro = chunk.slice(tail); chunk = chunk.slice(0, tail); }
    }
    const first = m[4] ? [m[4]] : [];
    return { id, n: m[1], star: !!m[2] || chunk.some((l) => l.includes('★')), title: m[3].replace(/\.$/, ''), items: parseItems(first.concat(chunk), 'p1.' + id), outro: parseItems(outro, 'p1.' + id + '.out') };
  });
  const outro = blocks[blocks.length - 1].outro;
  for (const b of blocks) delete b.outro;
  return { id: 'p1', title: 'Prep for the practice case', intro, blocks, outro };
}

function part2() {
  const body = lines.slice(p2At + 1);
  const starts = [];
  body.forEach((l, i) => { if (l.startsWith('## ')) starts.push(i); });
  const intro = parseItems(body.slice(0, starts[0]), 'p2.intro');
  const blocks = starts.map((at, k) => {
    const end = k + 1 < starts.length ? starts[k + 1] : body.length;
    const m = /^## ([A-Z])\.\s(★\s)?(.+)$/.exec(body[at]);
    return { id: m[1], n: m[1], star: !!m[2], title: m[3], items: parseItems(body.slice(at + 1, end), 'p2.' + m[1]) };
  });
  return { id: 'p2', title: 'My real negotiation', intro, blocks };
}

const data = { intro: parseItems(introLines, 'intro'), parts: [part2(), part1()] };

// The pocket card: each of the nine lines gets a place for your own version, with your own figures in it.
const R = data.parts[0].blocks.find((b) => b.id === 'R');
const nine = R.items.find((x) => x.t === 'list');
nine.own = nine.items.map((it, i) => ({ f: fieldId('p2.R.mine.' + (i + 1)), w: 'text', label: 'Line ' + (i + 1) + ', in my words' }));

const count = (o) => (Array.isArray(o) ? o.reduce((a, x) => a + count(x), 0) : o && typeof o === 'object' ? ((o.f || o.k) ? 1 : 0) + Object.values(o).reduce((a, x) => a + count(x), 0) : 0);
const text = '// Generated by scripts/make-worksheet.mjs from content/salary/WORKSHEET.md. Do not edit by hand.\n'
  + '// Text parts are { s, b?, i? }. A blank to fill is { f: fieldId, w: \'line\' | \'text\', label }. A tick box is { k: fieldId, label }.\n'
  + 'export const WORKSHEET = ' + JSON.stringify(data) + ';\n';
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, text);
console.log('worksheet.js written: ' + data.parts.map((p) => p.id + ' ' + p.blocks.length + ' blocks').join(', ') + ', ' + count(data) + ' fields, ' + used.size + ' ids');
