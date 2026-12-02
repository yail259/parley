// Scenario files: a lesson written as YAML, uploaded by the player and kept only in their own browser.
//
//   readScenario(text) -> { lesson, errors, warnings }   errors is empty when the file can be played
//   toScenario(lesson) -> plain data                      a hand-written lesson in the file's shape (toYaml writes it out)
//   storedScenarios(), saveScenario(text), removeScenario(id), CUSTOM_TOPIC
//
// The file uses plain names (they_say, you_say, coach). The engine's names (maya, say, note) stay inside the app.
import { parseYaml, toYaml, YamlError } from './yaml.js';
import { isTree } from './engine.js';
import { treeLint } from './treecheck.js';

export const FORMAT = 1;
export const CUSTOM_TOPIC = 'custom';
export const STORE_KEY = 'parley-scenarios';
export const MAX_BYTES = 200000;
export const MAX_SCENARIOS = 30;
const MAX_TEXT = 700;

const ROOT_KEYS = ['parley', 'id', 'title', 'skill', 'card', 'minutes', 'people', 'brief', 'moves', 'debrief', 'start', 'meters', 'endings', 'other_side', 'boss'];
const MOVE_KEYS = ['id', 'speaker', 'scene', 'lead_ins', 'they_say', 'win', 'checklist', 'options', 'next'];
const OPTION_KEYS = ['id', 'grade', 'kind', 'approach', 'you_say', 'reply', 'coach', 'compare', 'missed', 'honest', 'ends', 'to', 'effects', 'sets'];
// A branching file: moves have an id, options say where they lead (to), what they change (effects) and what they mark (sets).
const branching = (data) => Array.isArray(data.endings) || Array.isArray(data.meters) || (Array.isArray(data.moves) && data.moves.some((m) => isMap(m) && (m.next !== undefined || (Array.isArray(m.options) && m.options.some((o) => isMap(o) && (o.to !== undefined || o.effects !== undefined || o.sets !== undefined))))));
const LEAD_KEYS = ['narration', 'they_say'];
const DEBRIEF_KEYS = ['all_won', 'takeaway'];
const GRADES = ['best', 'fine', 'costly'];
const KINDS = ['skill', 'instinct'];
const LETTERS = 'abcdefgh';

const isMap = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const slug = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);

export function readScenario(text) {
  const errors = [];
  const warnings = [];
  const err = (where, msg) => errors.push(where ? where + ': ' + msg : msg);
  const warn = (where, msg) => warnings.push(where ? where + ': ' + msg : msg);

  if (String(text || '').length > MAX_BYTES) return { lesson: null, errors: ['The file is too big. A scenario should be well under 200 KB.'], warnings };
  let data;
  try { data = parseYaml(text); } catch (e) { return { lesson: null, errors: [e instanceof YamlError ? e.message : 'Could not read the file: ' + e.message], warnings }; }
  if (!isMap(data)) return { lesson: null, errors: ['The file should be a set of "key: value" lines, starting with "parley: 1".'], warnings };

  const extra = (where, obj, allowed) => {
    for (const k of Object.keys(obj)) if (!allowed.includes(k)) err(where, 'unknown key "' + k + '". Allowed: ' + allowed.join(', '));
  };
  // A required piece of text. Numbers are read as text, since a line like "100" is fine to say.
  const words = (where, obj, key, { need = true, max = MAX_TEXT } = {}) => {
    let v = obj[key];
    if (v === undefined || v === null || v === '') { if (need) err(where, key + ' is missing'); return undefined; }
    if (typeof v === 'number' || typeof v === 'boolean') v = String(v);
    if (typeof v !== 'string') { err(where, key + ' should be text'); return undefined; }
    v = v.trim();
    if (v.length > max) err(where, key + ' is too long (' + v.length + ' characters, at most ' + max + ')');
    if (/—/.test(v)) warn(where, key + ' has an em dash. Plain sentences read better aloud');
    return v;
  };

  extra('', data, ROOT_KEYS);
  if (data.parley !== undefined && data.parley !== FORMAT) err('parley', 'this app reads format 1. Write "parley: 1"');
  if (data.parley === undefined) warn('', 'the first line should be "parley: 1"');

  const title = words('', data, 'title', { max: 80 });
  const skill = words('', data, 'skill', { max: 200 });
  const card = words('', data, 'card', { need: false, max: 200 });
  const id = slug(data.id !== undefined ? String(data.id) : title) || 'scenario';
  if (data.id !== undefined && slug(String(data.id)) !== String(data.id)) warn('id', 'used "' + id + '" (lower case letters, numbers and dashes)');

  let minutes = data.minutes;
  if (minutes !== undefined && !(Number.isInteger(minutes) && minutes >= 1 && minutes <= 60)) { err('minutes', 'should be a whole number from 1 to 60'); minutes = undefined; }

  const roles = {};
  if (data.people !== undefined && data.people !== null) {
    if (!isMap(data.people)) err('people', 'should list each person as "Name: who they are"');
    else for (const [name, who] of Object.entries(data.people)) {
      if (typeof who !== 'string' || !who.trim()) err('people', name + ' needs a short description, like "the landlord"');
      else roles[name] = who.trim();
    }
  }

  let brief = [];
  if (typeof data.brief === 'string') brief = data.brief.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
  else if (Array.isArray(data.brief)) brief = data.brief.map((p, i) => (typeof p === 'string' ? p.trim() : (err('brief', 'paragraph ' + (i + 1) + ' should be text'), ''))).filter(Boolean);
  else err('', 'brief is missing: a few short paragraphs on who you are, what you want and who you are talking to');
  if (data.brief !== undefined && !brief.length) err('', 'brief is empty');
  if (brief.join(' ').length > 2500) err('brief', 'is too long. Keep it to a few short paragraphs');

  const firstPerson = Object.keys(roles)[0] || 'Them';
  const tree = isMap(data) && branching(data);
  const moves = [];
  if (!Array.isArray(data.moves) || !data.moves.length) err('', 'moves is missing: a list of moves, each with they_say and options');
  else if (data.moves.length > 10) err('moves', 'at most 10 moves');
  else data.moves.forEach((m, mi) => {
    const where = 'Move ' + (mi + 1);
    if (!isMap(m)) { err(where, 'should be a set of "key: value" lines'); return; }
    extra(where, m, MOVE_KEYS);
    const speaker = m.speaker === undefined ? firstPerson : words(where, m, 'speaker', { max: 40 });
    if (speaker && Object.keys(roles).length && !Object.hasOwn(roles, speaker)) warn(where, 'speaker "' + speaker + '" is not listed under people');
    const move = {
      ...(m.id !== undefined ? { id: String(m.id) } : {}),
      wins: words(where, m, 'win', { max: 120 }),
      tick: words(where, m, 'checklist', { max: 120 }),
      scene: words(where, m, 'scene', { need: false }) || null,
      speaker: speaker || firstPerson,
      // they_say may be left out when every lead-in carries the line.
      maya: words(where, m, 'they_say', { need: !isMap(m.lead_ins) }) || '',
      options: [],
    };
    if (!Array.isArray(m.options)) err(where, 'options is missing: a list of 2 to 4 things you could say');
    else if (m.options.length < 2 || m.options.length > 4) err(where, 'needs 2 to 4 options, not ' + m.options.length);
    else m.options.forEach((o, oi) => {
      const ow = where + ', option ' + (o && o.id !== undefined ? o.id : LETTERS[oi]);
      if (!isMap(o)) { err(ow, 'should be a set of "key: value" lines'); return; }
      extra(ow, o, OPTION_KEYS);
      const oid = o.id === undefined ? LETTERS[oi] : String(o.id);
      if (!/^[a-z0-9_-]{1,12}$/.test(oid)) err(ow, 'id should be short and lower case, like a, b, c, d');
      if (move.options.some((x) => x.id === oid)) err(ow, 'two options share the id "' + oid + '"');
      if (!GRADES.includes(o.grade)) err(ow, 'grade should be best, fine or costly');
      if (!KINDS.includes(o.kind)) err(ow, 'kind should be skill (a learned move) or instinct (what people do without training)');
      if (o.honest !== undefined && typeof o.honest !== 'boolean') err(ow, 'honest should be true or false (leave it out unless the line is not true)');
      const opt = {
        id: oid, kind: o.kind, approach: words(ow, o, 'approach', { max: 60 }), grade: o.grade,
        say: words(ow, o, 'you_say', { max: 300 }), reply: words(ow, o, 'reply', { max: 300 }),
        note: words(ow, o, 'coach', { max: 400 }), other: words(ow, o, 'compare', { max: 160 }),
      };
      const cross = words(ow, o, 'missed', { need: false, max: 120 });
      if (cross) opt.cross = cross;
      else if (o.grade && o.grade !== 'best') warn(ow, 'add missed: a few words on what this choice cost, for the debrief');
      if (o.honest === false) opt.honest = false;
      const ends = words(ow, o, 'ends', { need: false, max: 300 });
      if (ends) opt.ends = ends;
      if (o.to !== undefined) opt.to = String(o.to);
      if (o.effects !== undefined) { if (isMap(o.effects)) opt.fx = { ...o.effects }; else err(ow, 'effects should list each meter and a whole number, like "trust: 1"'); }
      if (o.sets !== undefined) { if (Array.isArray(o.sets)) opt.set = o.sets.map(String); else err(ow, 'sets should be a list of flags'); }
      move.options.push(opt);
    });
    const bests = move.options.filter((o) => o.grade === 'best').length;
    if (move.options.length && !bests) err(where, 'needs one option with grade: best');
    if (bests > 2) warn(where, bests + ' options are graded best. One is clearer');

    if (m.lead_ins !== undefined && m.lead_ins !== null) {
      if (mi === 0) err(where, 'the first move has no lead_ins (nothing came before it)');
      else if (!isMap(m.lead_ins)) err(where, 'lead_ins should map each option id of the move before to a line');
      else {
        const prev = moves[mi - 1];
        move.leadIns = {};
        for (const [k, v] of Object.entries(m.lead_ins)) {
          const lw = where + ', lead_ins ' + k;
          if (!tree && prev && !prev.options.some((o) => o.id === k)) err(lw, 'move ' + mi + ' has no option "' + k + '"');
          if (typeof v === 'string') move.leadIns[k] = v.trim();
          else if (isMap(v)) {
            extra(lw, v, LEAD_KEYS);
            const lead = {};
            const g = words(lw, v, 'narration', { need: false });
            const s = words(lw, v, 'they_say', { need: false });
            if (g) lead.grey = g;
            if (s) lead.say = s;
            if (!g && !s) err(lw, 'needs narration, they_say, or both');
            move.leadIns[k] = lead;
          } else err(lw, 'should be a line, or narration and they_say');
        }
      }
    }
    if (m.next !== undefined) {
      if (Array.isArray(m.next)) move.next = m.next.map((n) => (isMap(n) ? { ...(n.when !== undefined ? { when: n.when } : {}), to: String(n.to) } : n));
      else err(where, 'next should be a list of { when, to }');
    }
    if (!tree && mi > 0 && moves[mi - 1]) {
      const missing = moves[mi - 1].options.filter((o) => !(move.leadIns && move.leadIns[o.id]) && !o.ends).map((o) => o.id);
      if (missing.length) warn(where, 'no lead_ins for ' + missing.join(', ') + '. They will hear only they_say after those picks');
    }
    moves.push(move);
  });
  if (!tree && moves.length && moves[moves.length - 1].options.some((o) => o.ends)) warn('Move ' + moves.length, 'ends on the last move is not needed: the scene ends there anyway');

  const debrief = {};
  if (data.debrief !== undefined && data.debrief !== null) {
    if (!isMap(data.debrief)) err('debrief', 'should have all_won and takeaway');
    else {
      extra('debrief', data.debrief, DEBRIEF_KEYS);
      const a = words('debrief', data.debrief, 'all_won', { need: false, max: 400 });
      const t = words('debrief', data.debrief, 'takeaway', { need: false, max: 300 });
      if (a) debrief.allWon = a;
      if (t) debrief.takeaway = t;
    }
  } else warn('', 'add a debrief with all_won and takeaway');

  const extras = {};
  if (tree) {
    if (data.start !== undefined) extras.start = String(data.start);
    if (data.meters !== undefined) extras.meters = Array.isArray(data.meters) ? data.meters.map((x) => (isMap(x) ? { id: String(x.id), label: String(x.label || x.id), start: Number(x.start) || 0 } : x)) : data.meters;
    if (data.endings !== undefined) extras.endings = Array.isArray(data.endings) ? data.endings.map((x) => (isMap(x) ? { id: String(x.id), tone: x.tone, title: String(x.title || ''), text: String(x.text || ''), ...(x.when !== undefined ? { when: x.when } : {}) } : x)) : data.endings;
    if (data.other_side !== undefined) extras.otherSide = data.other_side;
    if (data.boss === true) extras.boss = true;
  }
  if (errors.length) return { lesson: null, errors, warnings };
  const lesson = {
    id, n: 1, title, skill, card: card || skill, roles, brief, custom: true,
    minutes: minutes || Math.max(2, Math.round(moves.length * 0.8)),
    moves, debrief, ...extras,
  };
  if (tree) {
    // The tree checks. A tell in the lengths of the options is a warning here: the file still plays.
    treeLint(lesson, (msg) => (/length gives it away|the longest may be|at least one ending must be/.test(msg) ? warn('', msg) : err('', msg)));
    if (errors.length) return { lesson: null, errors, warnings };
  }
  return { lesson, errors, warnings };
}

// A lesson in the file's shape, for writing out as YAML.
export function toScenario(lesson) {
  const lead = (v) => (typeof v === 'string' ? v : { narration: v.grey, they_say: v.say });
  return {
    parley: FORMAT,
    id: lesson.id, title: lesson.title, skill: lesson.skill,
    ...(lesson.card && lesson.card !== lesson.skill ? { card: lesson.card } : {}),
    minutes: lesson.minutes,
    people: lesson.roles && Object.keys(lesson.roles).length ? lesson.roles : undefined,
    brief: lesson.brief,
    ...(lesson.start ? { start: lesson.start } : {}),
    ...(lesson.boss ? { boss: true } : {}),
    ...(lesson.meters ? { meters: lesson.meters } : {}),
    moves: lesson.moves.map((m) => ({
      ...(m.id ? { id: m.id } : {}),
      speaker: m.speaker || 'Maya',
      ...(m.scene ? { scene: m.scene } : {}),
      ...(m.leadIns ? { lead_ins: Object.fromEntries(Object.entries(m.leadIns).map(([k, v]) => [k, lead(v)])) } : {}),
      they_say: m.maya,
      win: m.wins,
      checklist: m.tick,
      options: m.options.map((o) => ({
        id: o.id, grade: o.grade, kind: o.kind, approach: o.approach,
        you_say: o.say, reply: o.reply, coach: o.note, compare: o.other,
        ...(o.cross ? { missed: o.cross } : {}),
        ...(o.honest === false ? { honest: false } : {}),
        ...(o.ends ? { ends: o.ends } : {}),
        ...(o.to ? { to: o.to } : {}),
        ...(o.fx ? { effects: o.fx } : {}),
        ...(o.set ? { sets: o.set } : {}),
      })),
      ...(m.next ? { next: m.next } : {}),
    })),
    ...(lesson.endings ? { endings: lesson.endings } : {}),
    ...(lesson.otherSide ? { other_side: lesson.otherSide } : {}),
    debrief: { all_won: lesson.debrief && lesson.debrief.allWon, takeaway: lesson.debrief && lesson.debrief.takeaway },
  };
}
export const scenarioYaml = (lesson) => toYaml(toScenario(lesson));

// ---------- kept in this browser ----------
// Only the file's text is kept, under its own key, so a scenario never leaves the device and a newer app reads it again.
function storage() { try { return globalThis.localStorage || null; } catch { return null; } }

export function storedTexts(s = storage()) {
  if (!s) return [];
  try {
    const raw = JSON.parse(s.getItem(STORE_KEY) || '[]');
    return Array.isArray(raw) ? raw.filter((x) => x && typeof x.text === 'string' && typeof x.id === 'string') : [];
  } catch { return []; }
}

// Every stored scenario that still reads, numbered in the order added.
export function storedScenarios(s = storage()) {
  const out = [];
  for (const item of storedTexts(s)) {
    const { lesson } = readScenario(item.text);
    if (lesson && lesson.id === item.id) out.push({ ...lesson, n: out.length + 1 });
  }
  return out;
}

// Adds a scenario, or replaces the one with the same id. Returns what readScenario returned.
export function saveScenario(text, s = storage()) {
  const res = readScenario(text);
  if (!res.lesson) return res;
  if (!s) return { ...res, lesson: null, errors: ['This browser is not letting the site save anything, so the scenario cannot be kept.'] };
  const list = storedTexts(s);
  const at = list.findIndex((x) => x.id === res.lesson.id);
  if (at < 0 && list.length >= MAX_SCENARIOS) return { ...res, lesson: null, errors: ['You have ' + MAX_SCENARIOS + ' scenarios. Remove one first.'] };
  const item = { id: res.lesson.id, text: String(text) };
  if (at >= 0) list[at] = item; else list.push(item);
  try { s.setItem(STORE_KEY, JSON.stringify(list)); } catch { return { ...res, lesson: null, errors: ['The browser is out of space for this site.'] }; }
  return { ...res, replaced: at >= 0 };
}

export function removeScenario(id, s = storage()) {
  if (!s) return;
  s.setItem(STORE_KEY, JSON.stringify(storedTexts(s).filter((x) => x.id !== id)));
}

// "Reset everything" means everything: an uploaded scenario can be the most personal thing saved here.
export function clearScenarios(s = storage()) {
  if (!s) return;
  try { s.removeItem(STORE_KEY); } catch { /* storage is off: nothing was kept */ }
}

export const scenarioText = (id, s = storage()) => (storedTexts(s).find((x) => x.id === id) || {}).text || null;
