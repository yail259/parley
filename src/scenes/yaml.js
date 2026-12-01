// A small YAML reader for scenario files. It reads the part of YAML that scenario files use: nested mappings and
// lists by indentation, "- key: value" list items, plain, 'single' and "double" quoted strings, | and > blocks,
// [a, b] lists, true/false/null, numbers and # comments. A file that starts with { is read as JSON.
// Anything else (anchors, tags, several documents) is an error with a line number, never a guess.

export class YamlError extends Error {
  constructor(message, line) {
    super(line ? 'Line ' + line + ': ' + message : message);
    this.line = line || null;
  }
}

// One line of the file: its number, its indent and its text with the comment taken off.
function lines(src) {
  return String(src).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n').map((raw, i) => {
    const no = i + 1;
    const lead = /^[ \t]*/.exec(raw)[0];
    if (lead.includes('\t') && raw.trim()) throw new YamlError('use spaces to indent, not tabs', no);
    return { no, raw, indent: lead.length, text: stripComment(raw.slice(lead.length)).trimEnd() };
  });
}

// "# ..." is a comment at the start of a line, or after a space, outside quotes.
function stripComment(s) {
  let q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (q === '"' && c === '\\') i++;
      else if (c === q) q = null;
    } else if (c === '"' || c === "'") {
      if (i === 0 || /[\s:\-[,{]/.test(s[i - 1])) q = c;
    } else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i);
  }
  return s;
}

const blank = (l) => !l.text;

// Where "key: value" splits: the first ": " (or a ":" at the end) outside quotes.
function splitKey(text) {
  let i = 0;
  if (text[0] === '"' || text[0] === "'") {
    const end = closeQuote(text, 0);
    if (end < 0) return null;
    i = end + 1;
    const rest = text.slice(i);
    const m = /^\s*:(\s|$)/.exec(rest);
    if (!m) return null;
    return { key: scalar(text.slice(0, end + 1)), rest: rest.slice(m[0].length).trim() };
  }
  for (; i < text.length; i++) {
    if (text[i] === ':' && (i === text.length - 1 || text[i + 1] === ' ')) {
      const key = text.slice(0, i).trim();
      if (!key || /^[[{]/.test(key)) return null;
      return { key, rest: text.slice(i + 1).trim() };
    }
  }
  return null;
}

function closeQuote(s, start) {
  const q = s[start];
  for (let i = start + 1; i < s.length; i++) {
    if (q === '"' && s[i] === '\\') { i++; continue; }
    if (s[i] === q) {
      if (q === "'" && s[i + 1] === "'") { i++; continue; }
      return i;
    }
  }
  return -1;
}

const ESC = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\', '/': '/', 0: '\0', b: '\b', f: '\f', ' ': ' ' };

// One value written on one line (or joined from several).
function scalar(s, no) {
  s = s.trim();
  if (s === '') return null;
  if (s[0] === '"') {
    const end = closeQuote(s, 0);
    if (end < 0) throw new YamlError('a "quoted" string is not closed', no);
    if (s.slice(end + 1).trim()) throw new YamlError('text after the closing quote', no);
    return s.slice(1, end).replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)/g, (m, e) => {
      if (e[0] === 'u' || e[0] === 'x') return String.fromCharCode(parseInt(e.slice(1), 16));
      if (Object.hasOwn(ESC, e)) return ESC[e];
      throw new YamlError('unknown escape \\' + e, no);
    });
  }
  if (s[0] === "'") {
    const end = closeQuote(s, 0);
    if (end < 0) throw new YamlError("a 'quoted' string is not closed", no);
    if (s.slice(end + 1).trim()) throw new YamlError('text after the closing quote', no);
    return s.slice(1, end).replace(/''/g, "'");
  }
  if (s[0] === '[') return flowList(s, no);
  if (s === '{}') return {};
  if (s[0] === '{') throw new YamlError('{ } maps are not supported here: write one key per line', no);
  if (s[0] === '&' || s[0] === '*' || s[0] === '!') throw new YamlError('anchors, aliases and tags are not supported', no);
  if (s === '|' || s === '>') throw new YamlError('a block (| or >) needs its text on the lines below', no);
  if (/^(true|True|TRUE)$/.test(s)) return true;
  if (/^(false|False|FALSE)$/.test(s)) return false;
  if (/^(null|Null|NULL|~)$/.test(s)) return null;
  if (/^[-+]?\d+(\.\d+)?$/.test(s)) return Number(s);
  return s;
}

function flowList(s, no) {
  if (!s.endsWith(']')) throw new YamlError('a [ list ] must close on the same line', no);
  const inner = s.slice(1, -1).trim();
  if (!inner) return [];
  const out = [];
  let i = 0;
  while (i < inner.length) {
    while (inner[i] === ' ') i++;
    let j;
    if (inner[i] === '"' || inner[i] === "'") {
      j = closeQuote(inner, i);
      if (j < 0) throw new YamlError('a quoted string in the list is not closed', no);
      j++;
    } else {
      j = inner.indexOf(',', i);
      if (j < 0) j = inner.length;
    }
    const item = inner.slice(i, j).trim();
    if (/^[[{]/.test(item)) throw new YamlError('lists inside [ ] lists are not supported', no);
    out.push(scalar(item, no));
    i = j;
    while (inner[i] === ' ') i++;
    if (i < inner.length) {
      if (inner[i] !== ',') throw new YamlError('expected a comma in the [ list ]', no);
      i++;
    }
  }
  return out;
}

class Reader {
  constructor(src) { this.ls = lines(src); this.i = 0; }
  skip() { while (this.i < this.ls.length && blank(this.ls[this.i])) this.i++; }
  peek() { this.skip(); return this.i < this.ls.length ? this.ls[this.i] : null; }

  // A block that starts at the next line with an indent above `parent`.
  block(parent) {
    const l = this.peek();
    if (!l || l.indent <= parent) return null;
    return this.node(l.indent);
  }

  node(indent) {
    const l = this.peek();
    if (l.text === '-' || l.text.startsWith('- ')) return this.list(indent);
    if (splitKey(l.text)) return this.map(indent);
    // A single value on its own line(s).
    return this.plain(indent, '', l.no);
  }

  list(indent) {
    const out = [];
    for (;;) {
      const l = this.peek();
      if (!l || l.indent < indent) break;
      if (l.indent > indent) throw new YamlError('this line is indented further than the list item above it', l.no);
      if (!(l.text === '-' || l.text.startsWith('- '))) break;
      const rest = l.text.slice(1).trimStart();
      if (!rest) { this.i++; out.push(this.block(indent)); continue; }
      const col = indent + (l.text.length - rest.length);
      if (splitKey(rest)) {
        // "- key: value" starts a map whose keys line up with "key".
        this.ls[this.i] = { ...l, indent: col, text: rest };
        out.push(this.map(col));
      } else {
        this.i++;
        out.push(this.value(rest, indent, l.no));
      }
    }
    return out;
  }

  map(indent) {
    const out = {};
    for (;;) {
      const l = this.peek();
      if (!l || l.indent < indent) break;
      if (l.indent > indent) throw new YamlError('this line is indented further than the line above it', l.no);
      if (l.text === '-' || l.text.startsWith('- ')) throw new YamlError('a list item where a "key: value" line was expected', l.no);
      const kv = splitKey(l.text);
      if (!kv) throw new YamlError('expected "key: value"', l.no);
      const key = String(kv.key);
      if (Object.hasOwn(out, key)) throw new YamlError('"' + key + '" appears twice', l.no);
      this.i++;
      if (kv.rest === '') {
        // The value is the block below. A list may sit at the same indent as its key.
        const n = this.peek();
        if (n && n.indent === indent && (n.text === '-' || n.text.startsWith('- '))) out[key] = this.list(indent);
        else out[key] = this.block(indent);
      } else {
        out[key] = this.value(kv.rest, indent, l.no);
      }
    }
    return out;
  }

  // A value that began on a line already read: a block scalar, or a value that may go on over more lines.
  value(rest, indent, no) {
    const m = /^([|>])([-+]?)$/.exec(rest);
    if (m) return this.blockText(indent, m[1], m[2], no);
    return this.plain(indent, rest, no);
  }

  // A plain or quoted value. Lines below it that are indented further carry on the same value, joined with spaces.
  plain(indent, first, no) {
    const parts = first ? [first] : [];
    if (!first) { const l = this.peek(); parts.push(l.text); this.i++; }
    const open = (s) => (s[0] === '"' || s[0] === "'") && closeQuote(s, 0) < 0;
    for (;;) {
      const j = this.i;
      if (j >= this.ls.length) break;
      const l = this.ls[j];
      if (blank(l)) {
        // A blank line inside a value that goes on is a line break.
        let k = j; while (k < this.ls.length && blank(this.ls[k])) k++;
        if (k < this.ls.length && this.ls[k].indent > indent && (open(parts.join(' ')) || !looksLikeEntry(this.ls[k].text))) { parts.push('\n'); this.i = k; continue; }
        break;
      }
      if (l.indent <= indent) break;
      const joined = parts.join(' ');
      if (!open(joined) && looksLikeEntry(l.text)) throw new YamlError('this line is indented as if it belongs to the value above. Check the indent, or put the value in quotes', l.no);
      parts.push(l.text.trim());
      this.i++;
    }
    const text = parts.join(' ').replace(/ ?\n ?/g, '\n');
    return scalar(text, no);
  }

  blockText(indent, style, chomp, no) {
    const body = [];
    let at = null;
    while (this.i < this.ls.length) {
      const l = this.ls[this.i];
      if (!l.raw.trim()) { body.push(''); this.i++; continue; }
      if (l.indent <= indent) break;
      if (at === null) at = l.indent;
      if (l.indent < at) throw new YamlError('a line in this block is indented less than its first line', l.no);
      body.push(l.raw.slice(at).trimEnd());
      this.i++;
    }
    if (at === null) throw new YamlError('a block (| or >) needs its text on the lines below', no);
    while (body.length && body[body.length - 1] === '') body.pop();
    let text;
    if (style === '|') text = body.join('\n');
    else {
      // > folds lines into one, and keeps a blank line as a paragraph break.
      text = '';
      for (let k = 0; k < body.length; k++) {
        const b = body[k];
        if (b === '') text += '\n';
        else text += (text && !text.endsWith('\n') ? ' ' : '') + b;
      }
    }
    return chomp === '-' ? text : text + '\n';
  }
}

const looksLikeEntry = (t) => t === '-' || t.startsWith('- ') || !!splitKey(t);

export function parseYaml(src) {
  const s = String(src || '');
  if (/^\s*\{/.test(s)) {
    try { return JSON.parse(s); } catch (e) { throw new YamlError('the file starts with { but is not valid JSON: ' + e.message); }
  }
  const r = new Reader(s);
  for (const l of r.ls) if (/^(---|\.\.\.)\s*$/.test(l.text) && l.indent === 0) l.text = '';
  const first = r.peek();
  if (!first) throw new YamlError('the file is empty');
  if (first.indent !== 0) throw new YamlError('the first line should not be indented', first.no);
  const out = r.node(0);
  const left = r.peek();
  if (left) throw new YamlError('could not read this line. Check its indent', left.no);
  return out;
}

// ---------- writing ----------
// Writes the plain data of a scenario (maps, lists, strings, numbers, booleans) as YAML that parseYaml reads back.
const SAFE = /^[A-Za-z][A-Za-z0-9 _.,'?!()$%/-]*$/;
function str(s) {
  if (SAFE.test(s) && !/:\s|\s#|\s$/.test(s) && !/^(true|false|null|yes|no|on|off)$/i.test(s)) return s;
  return JSON.stringify(s);
}
export function toYaml(v, indent = 0) {
  const pad = ' '.repeat(indent);
  if (Array.isArray(v)) {
    if (!v.length) return pad + '[]\n';
    return v.map((x) => {
      if (x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).length) {
        const body = toYaml(x, indent + 2);
        return pad + '- ' + body.slice(indent + 2);
      }
      return pad + '- ' + inline(x) + '\n';
    }).join('');
  }
  if (v && typeof v === 'object') {
    return Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => {
      const key = SAFE.test(k) ? k : JSON.stringify(k);
      if (x && typeof x === 'object' && (Array.isArray(x) ? x.length : Object.keys(x).length)) {
        const childIndent = Array.isArray(x) ? indent + 2 : indent + 2;
        return pad + key + ':\n' + toYaml(x, childIndent);
      }
      if (typeof x === 'string' && x.includes('\n')) {
        return pad + key + ': |-\n' + x.split('\n').map((ln) => (ln ? pad + '  ' + ln : '')).join('\n') + '\n';
      }
      return pad + key + ': ' + inline(x) + '\n';
    }).join('');
  }
  return pad + inline(v) + '\n';
}
function inline(x) {
  if (x === null || x === undefined) return 'null';
  if (typeof x === 'string') return str(x);
  if (Array.isArray(x)) return '[]';
  if (typeof x === 'object') return '{}';
  return String(x);
}
