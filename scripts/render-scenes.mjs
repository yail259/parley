// Renders every hand-written lesson of every topic (src/scenes/<topic>/lessonN.js) as two pages, and checks each
// against the writing rules.
// Run: npm run scenes                         (or: node scripts/render-scenes.mjs)
//      npm run scenes -- --out some/folder     writes under that folder instead (some/folder/<topic>/scenes/...)
// Writes: content/<topic>/scenes/lessonN.md        the full page: every option with its approach, grade, reply and notes
//         content/<topic>/scenes/lessonN-blind.md  the brief and the moves with their options only: no grades, approaches,
//                                                  replies or notes. Each move opens the way it does after the Best move before.
// Exits non-zero when any lesson breaks a rule. The pages are written either way, so a broken lesson can still be read.
// The same approach name on two moves in a row is not a fault: only two options on ONE screen may not share a name.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isTree } from '../src/scenes/engine.js';
import { treeLint } from '../src/scenes/treecheck.js';
export { TONES, TREE_LIMITS } from '../src/scenes/treecheck.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const app = path.resolve(here, '..');
export const SCENES_ROOT = path.join(app, 'src', 'scenes');
// content/ sits inside the app in the public repo, and beside it in the working folder
export const CONTENT_ROOT = fs.existsSync(path.join(app, 'content')) ? path.join(app, 'content') : path.resolve(app, '..', 'content');
export const outDir = (topic, root = CONTENT_ROOT) => path.join(root, topic, 'scenes');

export const LIMITS = { brief: 120, say: 20, note: 25, other: 12, options: 4, best: [1, 2] };
const GRADES = ['best', 'fine', 'costly'];
const KINDS = ['skill', 'instinct'];

export const words = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;
const DASH = new RegExp('[' + String.fromCharCode(8211, 8212) + ']');   // an en dash or an em dash, written so this file holds neither
const text = (x) => typeof x === 'string' && x.trim() !== '';
const letter = (id) => String(id).toUpperCase();
const speakerOf = (move) => move.speaker || 'Maya';

// Every string in the lesson, with where it is, for the dash rule.
function strings(node, at, out = []) {
  if (typeof node === 'string') out.push([at, node]);
  else if (Array.isArray(node)) node.forEach((x, i) => strings(x, at + '[' + i + ']', out));
  else if (node && typeof node === 'object') for (const [k, v] of Object.entries(node)) strings(v, at ? at + '.' + k : k, out);
  return out;
}

// The rules. Returns a list of plain sentences, empty when the lesson is clean.
export function lint(lesson) {
  const errs = [];
  const bad = (msg) => errs.push(msg);
  if (!lesson || typeof lesson !== 'object') return ['the file has no default export'];
  for (const k of ['id', 'title', 'card', 'skill']) if (!text(lesson[k])) bad(k + ' is missing');
  if (!Number.isInteger(lesson.n) || lesson.n < 1) bad('n must be a whole number from 1');
  if (!Number.isFinite(lesson.minutes) || lesson.minutes <= 0) bad('minutes is missing');
  if (!Array.isArray(lesson.brief) || !lesson.brief.length || !lesson.brief.every(text)) bad('brief must be a list of paragraphs');
  else if (words(lesson.brief.join(' ')) > LIMITS.brief) bad('brief is ' + words(lesson.brief.join(' ')) + ' words (at most ' + LIMITS.brief + ')');
  if (!lesson.debrief || !text(lesson.debrief.allWon) || !text(lesson.debrief.takeaway)) bad('debrief needs allWon and takeaway');
  if (lesson.roles !== undefined && (!lesson.roles || typeof lesson.roles !== 'object' || Array.isArray(lesson.roles) || !Object.values(lesson.roles).every(text))) bad('roles must be a map of name to role, like { Dan: "a buyer" }');
  for (const [at, s] of strings(lesson, '')) if (DASH.test(s)) bad(at + ' has an em or en dash: "' + s.slice(0, 60) + '"');
  if (!Array.isArray(lesson.moves) || !lesson.moves.length) { bad('there are no moves'); return errs; }
  const tree = isTree(lesson);

  lesson.moves.forEach((move, i) => {
    const m = 'move ' + (i + 1);
    if (!move || typeof move !== 'object') { bad(m + ' is not a move'); return; }
    if (!text(move.wins)) bad(m + ': wins is missing');
    if (!text(move.tick)) bad(m + ': tick is missing');
    if (move.speaker !== undefined && !text(move.speaker)) bad(m + ': speaker must be a name');
    if (typeof move.maya !== 'string') bad(m + ': maya must be a string (it may be empty when every lead-in is a full line)');
    const opts = Array.isArray(move.options) ? move.options : [];
    if (opts.length < 2) bad(m + ': needs at least two options');
    if (opts.length > LIMITS.options) bad(m + ': has ' + opts.length + ' options (at most ' + LIMITS.options + ')');
    const ids = opts.map((o) => o && o.id);
    if (new Set(ids).size !== ids.length) bad(m + ': option ids are not unique');
    const best = opts.filter((o) => o && o.grade === 'best').length;
    if (best < LIMITS.best[0] || best > LIMITS.best[1]) bad(m + ': has ' + best + ' Best options (one or two)');
    // Two options on one screen may not share an approach name. The same name on another move is fine.
    const names = opts.map((o) => o && o.approach);
    for (const name of new Set(names)) if (names.filter((x) => x === name).length > 1) bad(m + ': the approach "' + name + '" is used twice');
    for (const o of opts) {
      if (!o || typeof o !== 'object') { bad(m + ': an option is not an object'); continue; }
      const w = m + ' option ' + o.id;
      if (!text(o.id)) bad(m + ': an option has no id');
      if (!KINDS.includes(o.kind)) bad(w + ': kind must be skill or instinct');
      if (!GRADES.includes(o.grade)) bad(w + ': grade must be best, fine or costly');
      if (!text(o.approach)) bad(w + ': approach is missing');
      if (o.honest !== undefined && typeof o.honest !== 'boolean') bad(w + ': honest must be true or false');
      for (const k of ['say', 'reply', 'note', 'other']) if (!text(o[k])) bad(w + ': ' + k + ' is missing');
      if (words(o.say) > LIMITS.say) bad(w + ': say is ' + words(o.say) + ' words (at most ' + LIMITS.say + ')');
      if (words(o.note) > LIMITS.note) bad(w + ': note is ' + words(o.note) + ' words (at most ' + LIMITS.note + ')');
      if (words(o.other) > LIMITS.other) bad(w + ': other is ' + words(o.other) + ' words (at most ' + LIMITS.other + ')');
      if (o.grade !== 'best' && !text(o.cross)) bad(w + ': cross is missing (every option that is not Best needs one)');
    }
    // The options of one move are read side by side: no length tell. The longest may be at most twice the shortest.
    const lens = opts.map((o) => words(o && o.say)).filter((n) => n > 0);
    if (tree && lens.length && Math.max(...lens) > 2 * Math.min(...lens)) bad(m + ': the options run from ' + Math.min(...lens) + ' to ' + Math.max(...lens) + ' words (the longest may be at most twice the shortest)');
    // Lead-ins: from move 2 on, one for every option of the move before, and none for anything else.
    // A tree checks its lead-ins against the moves that really lead in (treeLint, below).
    const leads = move.leadIns && typeof move.leadIns === 'object' ? move.leadIns : null;
    if (tree) return;
    if (i === 0) {
      if (leads && Object.keys(leads).length) bad(m + ': the first move cannot have lead-ins');
      if (!text(move.maya)) bad(m + ': the first move needs a line to answer');
    } else {
      const prev = (Array.isArray(lesson.moves[i - 1].options) ? lesson.moves[i - 1].options : []).map((o) => o && o.id);
      if (!leads) bad(m + ': leadIns is missing');
      for (const k of Object.keys(leads || {})) {
        if (!prev.includes(k)) bad(m + ': the lead-in "' + k + '" matches no option of move ' + i);
        const v = leads[k];
        const ok = text(v) || (v && typeof v === 'object' && text(v.grey) && text(v.say));
        if (!ok) bad(m + ': the lead-in "' + k + '" must be a line, or { grey, say }');
        if (!text(move.maya) && !ok) bad(m + ': after "' + k + '" there is nothing to answer');
      }
      for (const id of prev) if (leads && !(id in leads)) bad(m + ': option ' + id + ' of move ' + i + ' has no lead-in');
    }
  });
  if (tree) treeLint(lesson, bad);
  return errs;
}

// ---------- rendering ----------
const q = (t) => '"' + t + '"';
const cell = (t) => String(t).replaceAll('|', '\\|');
const bestOf = (move) => (move.options || []).find((o) => o.grade === 'best') || null;
const leadText = (v) => (typeof v === 'string' ? q(v) : '*' + v.grey + '* ' + q(v.say));
const gradeCell = (o) => o.grade + (o.honest === false ? ' (not honest)' : '');
// The lead-ins in the order the lesson file gives them.
const leadOrder = (lesson, i) => Object.keys(lesson.moves[i].leadIns || {});

export function renderFull(lesson) {
  const out = ['# Lesson ' + lesson.n + ': ' + lesson.title, '', '**The skill: ' + lesson.skill + '**', '', ...lesson.brief.flatMap((p) => [p, ''])];
  lesson.moves.forEach((move, i) => {
    const who = speakerOf(move);
    out.push('## Move ' + (i + 1) + (move.id ? ' (' + move.id + ')' : ''), '', '*Wins: ' + move.wins + '.*', '');
    if (move.scene) out.push('*' + move.scene + '*', '');
    if (i === 0 || !move.leadIns) out.push('**' + who + ':** ' + q(move.maya), '');
    else {
      out.push('**' + who + '** (first words depend on what you kept at the previous move)', '');
      for (const k of leadOrder(lesson, i)) out.push('- after ' + letter(k) + ': ' + leadText(move.leadIns[k]));
      out.push('', 'then: ' + q(move.maya), '');
    }
    out.push('| | You say | Approach | Grade |', '|---|---|---|---|');
    for (const o of move.options) out.push('| ' + letter(o.id) + ' | ' + cell(o.say) + ' | ' + o.kind + ': ' + cell(o.approach) + ' | ' + gradeCell(o) + ' |');
    out.push('', '**' + who + ' answers**', '');
    for (const o of move.options) out.push('- ' + letter(o.id) + ': ' + q(o.reply));
    if (isTree(lesson)) {
      out.push('', '**Where each pick leads**', '');
      for (const o of move.options) {
        const fx = Object.entries(o.fx || {}).map(([k, v]) => k + (v > 0 ? ' +' : ' ') + v).join(', ');
        const to = o.ends ? 'ends: ' + o.ends : o.to ? 'to ' + o.to : move.next ? 'by state: ' + move.next.map((n) => n.to).join(' / ') : 'the next move';
        out.push('- ' + letter(o.id) + ': ' + to + (fx ? ' (' + fx + ')' : '') + (o.set && o.set.length ? ' sets ' + o.set.join(', ') : ''));
      }
    }
    out.push('', '**Coach, if this was your pick**', '');
    for (const o of move.options) out.push('- ' + letter(o.id) + ': ' + o.note);
    out.push('', '**Coach, on the other options**', '');
    for (const o of move.options) out.push('- ' + letter(o.id) + ': ' + o.other);
    const crosses = move.options.filter((o) => o.grade !== 'best').map((o) => letter(o.id) + ' ' + q(o.cross || ''));
    out.push('', '**Debrief:** tick ' + q(move.tick) + '; crosses: ' + crosses.join('; '), '');
  });
  if (Array.isArray(lesson.endings)) {
    out.push('## Endings', '');
    if (lesson.meters) out.push('Meters: ' + lesson.meters.map((m) => m.id + ' (' + m.label + ', starts ' + (m.start || 0) + ')').join(', '), '');
    for (const e of lesson.endings) out.push('- **' + e.title + '** (' + e.id + ', ' + e.tone + (e.when ? ', when ' + JSON.stringify(e.when) : ', otherwise') + '): ' + e.text);
    out.push('');
  }
  out.push('## Debrief', '', 'On a perfect run: ' + lesson.debrief.allWon, '', 'Take with you: ' + lesson.debrief.takeaway, '');
  return out.join('\n');
}

export function renderBlind(lesson) {
  const out = ['# Lesson ' + lesson.n + ': ' + lesson.title + ' (blind copy: no grades)', '', 'BRIEF', 'The skill: ' + lesson.skill, ...lesson.brief, ''];
  lesson.moves.forEach((move, i) => {
    const who = speakerOf(move);
    const prevBest = i > 0 ? bestOf(lesson.moves[i - 1]) : null;
    const lead = prevBest && move.leadIns ? move.leadIns[prevBest.id] : null;
    const grey = lead && typeof lead === 'object' ? lead.grey : '';
    const say = typeof lead === 'string' ? lead : lead && typeof lead === 'object' ? lead.say : '';
    // A scene line stands before the name. A grey line that follows from the Best move before stands inside the quote, before the words.
    const line = i === 0 || !move.leadIns ? move.maya : (grey ? '(' + grey + ') ' : '') + say + ' ' + move.maya;
    out.push('MOVE ' + (i + 1) + '. ' + (move.scene ? '(' + move.scene + ') ' : '') + who + ': ' + q(line));
    for (const o of move.options) out.push(letter(o.id) + '. ' + o.say);
    out.push('');
  });
  return out.join('\n') + '\n';
}

// ---------- the files ----------
// Every folder under src/scenes that holds at least one lessonN.js is a topic.
export function topicDirs(root = SCENES_ROOT) {
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory() && sceneFiles(path.join(root, d.name)).length > 0).map((d) => d.name).sort();
}
export function sceneFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).map((f) => /^lesson(\d+)\.js$/.exec(f)).filter(Boolean).map((m) => ({ file: m[0], n: Number(m[1]) })).sort((a, b) => a.n - b.n);
}
export async function loadScene(file, dir) {
  const mod = await import(pathToFileURL(path.join(dir, file)).href);
  return mod.default;
}

async function main() {
  const at = process.argv.indexOf('--out');
  const root = at > 0 && process.argv[at + 1] ? path.resolve(process.argv[at + 1]) : CONTENT_ROOT;
  const topics = topicDirs();
  if (!topics.length) { console.error('no lesson files under ' + SCENES_ROOT); process.exit(1); }
  let failed = 0, count = 0;
  for (const topic of topics) {
    const dir = path.join(SCENES_ROOT, topic);
    const out = outDir(topic, root);
    fs.mkdirSync(out, { recursive: true });
    const seen = new Set();
    for (const { file, n } of sceneFiles(dir)) {
      const name = topic + '/' + file;
      let lesson;
      try { lesson = await loadScene(file, dir); } catch (e) { console.error(name + ': cannot be loaded: ' + e.message); failed += 1; continue; }
      const errs = lint(lesson);
      if (lesson && lesson.n !== n) errs.push('n is ' + lesson.n + ' but the file is lesson' + n + '.js');
      if (lesson && seen.has(lesson.id)) errs.push('the id "' + lesson.id + '" is used by another lesson of this topic');
      if (lesson) seen.add(lesson.id);
      try {
        fs.writeFileSync(path.join(out, 'lesson' + n + '.md'), renderFull(lesson));
        fs.writeFileSync(path.join(out, 'lesson' + n + '-blind.md'), renderBlind(lesson));
        count += 1;
      } catch (e) { errs.push('could not be rendered: ' + e.message); }
      if (errs.length) { failed += 1; console.error(name + ': ' + errs.length + ' problem' + (errs.length === 1 ? '' : 's')); for (const e of errs) console.error('  - ' + e); }
      else console.log(name + ': ok (' + lesson.moves.length + ' moves, brief ' + words(lesson.brief.join(' ')) + ' words)');
    }
  }
  console.log(count + ' lessons in ' + topics.length + ' topics. Pages written under ' + root);
  if (failed) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
