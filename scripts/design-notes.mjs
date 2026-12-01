// Internal design notes. Not shipped to the browser.
// For every lesson in src/scenes/<topic>/lessonN.js there is a design file design/<topic>/lessonN.mjs that says,
// for each move and each option, why it is set up this way. This script joins the two with the source table in
// content/salary/APPROACHES.md (approach name -> principle id and published source) and writes
// content/<topic>/scenes/lessonN-design.md. It exits non-zero if any option has no reasoning or no source row.
//   node scripts/design-notes.mjs           write the pages and check
//   node scripts/design-notes.mjs --list    print a compact list of every option (for writing design files)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.join(here, '..');
// content/ sits inside the app in the public repo, and beside it in the working folder
const root = fs.existsSync(path.join(app, 'content')) ? app : path.join(app, '..');
const scenes = path.join(app, 'src', 'scenes');
const designDir = path.join(app, 'design');
const list = process.argv.includes('--list');

// The source table: | name | kind | meaning | principle | source |
const table = new Map();
for (const line of fs.readFileSync(path.join(root, 'content', 'salary', 'APPROACHES.md'), 'utf8').split('\n')) {
  const c = line.split('|').map((x) => x.trim());
  if (c.length >= 7 && (c[2] === 'skill' || c[2] === 'instinct')) table.set(c[1], { kind: c[2], meaning: c[3], principle: c[4], source: c[5] });
}

const load = async (p) => (await import(pathToFileURL(p).href + '?t=' + fs.statSync(p).mtimeMs)).default;
let bad = 0;
const fail = (m) => { bad++; console.log('PROBLEM ' + m); };
// The graph: source -> principle -> approach -> option -> move -> lesson -> topic.
const nodes = new Map();
const edges = [];
const node = (id, type, label, extra = {}) => { if (!nodes.has(id)) nodes.set(id, { id, type, label, ...extra }); return id; };
const edge = (from, to, rel) => edges.push({ from, to, rel });
const stats = { options: 0, ours: 0, byPrinciple: new Map(), byApproach: new Map(), longest: [], lessons: [] };
const wc = (s) => String(s).trim().split(/\s+/).length;

for (const topic of fs.readdirSync(scenes).filter((d) => fs.statSync(path.join(scenes, d)).isDirectory()).sort()) {
  for (const f of fs.readdirSync(path.join(scenes, topic)).filter((x) => /^lesson\d+\.js$/.test(x)).sort()) {
    const L = await load(path.join(scenes, topic, f));
    const tag = `${topic}/${f}`;
    if (list) {
      console.log(`## ${tag}: ${L.title}`);
      L.moves.forEach((m, i) => { console.log(` m${i + 1} wins: ${m.wins}`); for (const o of m.options) console.log(`  ${o.id} ${o.grade}${o.honest === false ? '!' : ''} [${o.approach}]${table.has(o.approach) ? '' : ' NO-ROW'} ${o.say.split(' ').slice(0, 7).join(' ')}`); });
      continue;
    }
    const dp = path.join(designDir, topic, f.replace('.js', '.mjs'));
    if (!fs.existsSync(dp)) { fail(`${tag}: no design file`); continue; }
    const D = await load(dp);
    let out = `# Design notes: ${L.title} (${topic}, lesson ${L.n})\n\nInternal. Not shown in the app. Sources come from \`content/salary/APPROACHES.md\` and \`content/salary/research/METHOD.md\`.\n\n**Why this lesson:** ${D.lesson}\n\n`;
    if (!D.lesson) fail(`${tag}: no lesson note`);
    const lid = node(`lesson:${topic}/${L.n}`, 'lesson', L.title, { topic, why: D.lesson });
    edge(node(`topic:${topic}`, 'topic', topic), lid, 'has lesson');
    const bestPrinciples = [];
    L.moves.forEach((m, i) => {
      const dm = (D.moves || [])[i] || {};
      if (!dm.tests || !dm.why) fail(`${tag} m${i + 1}: move needs tests and why`);
      const mid = node(`move:${topic}/${L.n}/${i + 1}`, 'move', m.wins, { tests: dm.tests, why: dm.why, basis: dm.basis || '' });
      edge(lid, mid, 'has move');
      const lens = m.options.map((o) => wc(o.say));
      const bi = m.options.findIndex((o) => o.grade === 'best');
      if (lens[bi] === Math.max(...lens) && lens.filter((x) => x === lens[bi]).length === 1) stats.longest.push(`${tag} move ${i + 1} (${lens.join(', ')})`);
      for (const o of m.options) {
        const row = table.get(o.approach) || {};
        const why = (dm.options || {})[o.id] || '';
        const oid = node(`option:${topic}/${L.n}/${i + 1}/${o.id}`, 'option', o.say, { grade: o.grade, honest: o.honest !== false, why, ours: /our call/i.test(why) });
        edge(mid, oid, 'offers');
        const aid = node(`approach:${o.approach}`, 'approach', o.approach, { kind: row.kind || o.kind, meaning: row.meaning || '' });
        edge(oid, aid, 'is an instance of');
        if (row.principle) {
          for (const p of row.principle.split(/[,;]\s*|\s+and\s+/).map((x) => x.trim()).filter(Boolean)) {
            const pid = node(`principle:${p}`, 'principle', p);
            if (!edges.some((e) => e.from === aid && e.to === pid)) edge(aid, pid, 'applies');
            const c = stats.byPrinciple.get(p) || { best: 0, fine: 0, costly: 0 };
            c[o.grade]++; stats.byPrinciple.set(p, c);
            if (o.grade === 'best') bestPrinciples.push(p);
            for (const src of String(row.source).split(';').map((x) => x.trim()).filter(Boolean)) {
              const sid = node(`source:${src}`, 'source', src);
              if (!edges.some((e) => e.from === pid && e.to === sid)) edge(pid, sid, 'comes from');
            }
          }
        }
        const a = stats.byApproach.get(o.approach) || { n: 0, grades: {} };
        a.n++; a.grades[o.grade] = (a.grades[o.grade] || 0) + 1; stats.byApproach.set(o.approach, a);
        stats.options++; if (/our call/i.test(why)) stats.ours++;
      }
    });
    stats.lessons.push({ tag, title: L.title, bestPrinciples });
    L.moves.forEach((m, i) => {
      const dm = (D.moves || [])[i] || {};
      out += `## Move ${i + 1}: ${m.wins}\n\n- **Tests:** ${dm.tests || ''}\n- **Why set up this way:** ${dm.why || ''}\n`;
      if (dm.basis) out += `- **Basis:** ${dm.basis}\n`;
      out += `\n| | Says | Grade | Approach | Principle | Source | Why this grade here |\n|---|---|---|---|---|---|---|\n`;
      for (const o of m.options) {
        const row = table.get(o.approach);
        const why = (dm.options || {})[o.id];
        if (!row) fail(`${tag} m${i + 1}${o.id}: approach "${o.approach}" has no row in APPROACHES.md`);
        if (!why) fail(`${tag} m${i + 1}${o.id}: no reasoning`);
        out += `| ${o.id.toUpperCase()} | ${o.say} | ${o.grade}${o.honest === false ? ' (not honest)' : ''} | ${o.kind}: ${o.approach} | ${row ? row.principle : '?'} | ${row ? row.source : '?'} | ${why || ''} |\n`;
      }
      out += '\n';
    });
    const dest = path.join(root, 'content', topic, 'scenes');
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(path.join(dest, f.replace('.js', '-design.md')), out);
  }
}
if (!list) {
  const out = path.join(root, 'content', 'design');
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'graph.json'), JSON.stringify({ nodes: [...nodes.values()], edges }, null, 1));
  const used = new Set(stats.byApproach.keys());
  const unused = [...table.entries()].filter(([n]) => !used.has(n));
  let r = `# Coverage report\n\nGenerated by \`scripts/design-notes.mjs\` from the lesson files, the design files and \`content/salary/APPROACHES.md\`. Internal.\n\n`;
  r += `- ${stats.lessons.length} lessons, ${stats.options} options, ${nodes.size} graph nodes, ${edges.length} edges (\`graph.json\`).\n`;
  r += `- ${stats.ours} options are graded on our own call, not directly on a source (marked "our call" in the design files).\n`;
  r += `- ${used.size} of ${table.size} approach names are used; ${unused.filter(([, v]) => v.kind === 'skill').length} skills and ${unused.filter(([, v]) => v.kind === 'instinct').length} instincts are never used.\n\n`;
  r += `## Principles: how often each is the Best answer\n\n| Principle | Best | Fine | Costly |\n|---|---|---|---|\n`;
  for (const [p, c] of [...stats.byPrinciple.entries()].sort((a, b) => b[1].best - a[1].best)) r += `| ${p} | ${c.best} | ${c.fine} | ${c.costly} |\n`;
  r += `\n## Best answers by lesson (principle ids)\n\n`;
  for (const l of stats.lessons) r += `- ${l.tag} ${l.title}: ${l.bestPrinciples.join(', ')}\n`;
  r += `\n## Moves where Best is the single longest option (a tell)\n\n` + (stats.longest.length ? stats.longest.map((x) => `- ${x}`).join('\n') : 'None.') + '\n';
  r += `\n## Approaches used four or more times\n\n`;
  for (const [n, a] of [...stats.byApproach.entries()].filter(([, a]) => a.n >= 4).sort((x, y) => y[1].n - x[1].n)) r += `- ${n}: ${a.n} (${Object.entries(a.grades).map(([g, k]) => `${k} ${g}`).join(', ')})\n`;
  r += `\n## Skills never used in any lesson\n\n` + unused.filter(([, v]) => v.kind === 'skill').map(([n, v]) => `- ${n} (${v.principle})`).join('\n') + '\n';
  r += `\n## Instincts never used in any lesson\n\n` + unused.filter(([, v]) => v.kind === 'instinct').map(([n]) => n).join('; ') + '\n';
  fs.writeFileSync(path.join(out, 'COVERAGE.md'), r);
  console.log(bad ? `${bad} problems` : 'design notes: every option has a source and a reason');
}
process.exit(bad ? 1 : 0);
