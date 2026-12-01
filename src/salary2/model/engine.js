// Salary case model. Source of truth for SCRIPT.md and LINES.md (both are generated from this folder).
// Every number here is invented for the exercise. Nothing here comes from research.

export const RUNGS = [125, 130, 135, 138, 140, 142];
export const WORDS = { 125: 'one twenty-five', 130: 'one thirty', 135: 'one thirty-five', 138: 'one thirty-eight', 140: 'one forty', 142: 'one forty-two', 145: 'one forty-five', 148: 'one forty-eight', 150: 'one fifty', 160: 'one sixty' };
export const down = (f, n = 1) => RUNGS[Math.max(0, RUNGS.indexOf(f) - n)];
export const up = (f, n = 1) => RUNGS[Math.min(RUNGS.length - 1, RUNGS.indexOf(f) + n)];

export const PROFILES = ['COL', 'HARD', 'DEF', 'ANA'];
export const VARIANTS = ['FAST', 'SLOW', 'FREEZE'];
export const SLIPS = ['none', 'subject', 'level'];
export const MODES = ['offer', 'nooffer'];
const START = { COL: [4, 4], HARD: [2, 2], DEF: [3, 2], ANA: [3, 3] }; // trust (0 to 4), patience
const TABLE = { COL: [130, 135, 138, 140, 142], HARD: [130, 130, 135, 135, 138], DEF: [130, 135, 135, 138, 140], ANA: [130, 135, 135, 140, 142] };
export const CAP = { FAST: 18, SLOW: 16.5 };          // Finance: first-year extra cost of base, A$ thousands
export const ALLOW = 2600, LEADVAL = 3000, OFFICE_DAY = 1000;
// Maya's recognition pot. People and Culture cap it by base: the higher the base, the smaller the payment.
export const oneoffAmt = (now) => (now <= 138 ? 3000 : now === 140 ? 1500 : 0);

export const LINES = {};
export function L(id, text, prof = 'ALL', who = 'Maya') {
  if (LINES[id]) throw new Error('duplicate line ' + id);
  LINES[id] = { id, who, prof, text };
}
export const TURNS = {};
export const ORDER = [];
// A turn only registers itself. The coach text of a move comes from the option's own pick, other and reveal fields (see below).
export function turn(t) { TURNS[t.id] = t; ORDER.push(t.id); }

export function newState(profile, variant, slip, mode) {
  const [trust, pat] = START[profile];
  return {
    profile, variant, slip, mode, turn: 'T1', pfirst: false,
    ask: 0, band: false, cap: 0, high: false, scope: false, market: false, level: false, rBand: false, rChris: false, sponsorPt: false, reset: false, split: false, walked: false, saidno: false, inlieu: false, uL: false, uW: false,
    trust, tcap: 4, pat, offer: mode === 'offer' ? 'none' : 'na', evid: false, lie: '', stayleak: false, hardknow: false,
    kPockets: false, kWho: false, kLadder: false, kChris: false, kTime: false, kOpen: false, kBind: false, kCut: false, vendor: false,
    wall: false, pinned: false, under: 1, moves: 0, stept: 142, m2done: false,
    wantstep: false, step: 'none', shape: '', bd: false, allow: false, gift: false, nolead: false,
    obj: 0, rnd: 0, uA: false, uB: false, uC: false, uD: false, uE: false, sayback: false, commit: '', dates: false, interim: false, late: false, fakedl: false, emailed: false,
    hb: 138, hd: 4, hext: false, halive: true, hburn: false, hdodge: false, hnomoney: false, hacc: false, hmon: false, renee: false,
    chased: false, letter: null, pkg: null, read: false, fixed: false, released: false, askedLast: false, trimDone: false, hasFull: false,
    flead: false, just: false, breach: false, end: '', v1: 0, v2: 0, base2: 0,
    wallSaid: false, objShut: false, xBest: false,
    // The figure Maya gave at the start of the second meeting (0 until then). Text only: her last line before the list closes
    // says when the base she writes up differs from it. Nothing in the model reads it, so it is not in key().
    f9: 0,
    // The setup facts the player has already been shown in this sitting (see setupText). null switches the tracking off.
    shown: [],
  };
}
// Maya has been told about the outside offer, and has not since been told it is gone.
export const told = (s) => (s.offer === 'told' || s.offer === 'threat') && !s.saidno;
// A run is capped when you named a figure that would do and have not reset the ask since.
export const capped = (s) => s.cap > 0 && !s.reset;
// Two different reasons for the Lead level: the band argument and Chris's open position. HARD needs both. Saying one twice counts once.
export function addReason(s, k) { if (k === 'band') s.rBand = true; else s.rChris = true; s.level = s.profile === 'HARD' ? (s.rBand && s.rChris) : (s.rBand || s.rChris); }
// Within this much over two years (A$2,000 a year), staying and leaving are too close to call.
export const TOL = 4000;
export const clone = (s) => ({ ...s, pkg: s.pkg ? { ...s.pkg } : null, letter: s.letter ? { ...s.letter } : null });
export const tr = (s, d) => { s.trust = Math.max(0, Math.min(s.tcap, s.trust + d)); };
export const points = (s) => (s.scope ? 1 : 0) + (s.market ? 1 : 0) + (s.level ? 1 : 0) + (s.sponsorPt ? 1 : 0);
export const retention = (s) => (s.offer === 'told' || s.offer === 'threat') && s.evid && !['late', 'found', 'dead'].includes(s.lie);
export const objNeed = (s) => Math.max(0, ({ COL: 1, ANA: 1, DEF: 2, HARD: 2 })[s.profile] - (s.wall ? 1 : 0));

// The most Maya will put forward as base now.
export function sponsor(s) {
  let f = TABLE[s.profile][points(s)];
  if (f > 135 && !(retention(s) || s.level)) f = 135;
  if (f > 140 && !s.level) f = 140;
  if (s.profile === 'ANA' && f > 135 && !s.market) f = 135;
  if (s.profile === 'HARD' && f > 135 && !retention(s)) f = 135;
  if (s.mode === 'nooffer' && f > 135) f = 135; // with no competing offer there is no market money this financial year: base now stays inside what Tom signs alone
  if (s.trust <= 1) f = down(f);
  if (s.high) f = down(f);
  if (s.stayleak) f = down(f);
  if (s.m2done && s.variant !== 'FREEZE' && s.obj < objNeed(s)) f = down(f); // an objection left unanswered costs a rung
  if (s.lie === 'late' || s.lie === 'dead') f = Math.min(f, 135);
  if (s.lie === 'found') f = Math.min(f, 130);
  if (s.cap) f = Math.min(f, s.cap);
  if (s.nolead) f = Math.min(f, 140);
  return f;
}
export const fig = (s) => Math.max(130, Math.min(sponsor(s), down(sponsor(s), s.under)));
export const leadOK = (s) => s.level && !s.nolead && !['late', 'found', 'dead'].includes(s.lie) && !(s.profile === 'HARD' && s.m2done && s.obj < objNeed(s));

// What Maya takes upstairs at the end of Meeting 2.
export function settle(s) {
  s.m2done = true;
  const sp = sponsor(s), lead = leadOK(s);
  let now = fig(s), oneoff = false, stepFirm = false;
  if (s.variant === 'FREEZE') { s.pkg = { now: 125, step: s.step, stept: 140, lead: s.flead && !s.nolead, bd: false, allow: s.allow, oneoff: false, inlieu: false }; return; }
  if (capped(s)) { /* a figure you said would do: flat at her figure, whatever was proposed later */ }
  else if (s.shape === 'meso' && lead && s.wantstep) {
    if (sp >= 142 && s.variant === 'FAST' && s.profile === 'ANA') { now = 142; stepFirm = true; }
    else if (sp >= 138 && giftOK(s)) { now = 138; oneoff = true; stepFirm = true; }
    else { stepFirm = true; }
  } else if (s.wantstep && lead && s.shape !== 'flat') { stepFirm = true; }
  if (s.gift && now <= 140 && giftOK(s)) oneoff = true;
  if (capped(s)) { stepFirm = false; oneoff = false; }
  const step = stepFirm ? 'firm' : s.step; // a step no higher than base now is dropped in process(), after any trim
  s.pkg = { now, step, stept: s.stept, lead, bd: s.bd, allow: s.allow, oneoff, inlieu: s.inlieu && !capped(s) };
}
// Her own recognition money. Shut if trust is low, if HARD was told base matters most, in a freeze,
// if you told her you are not going anywhere or not looking (a no then costs her nothing), after a reset of a number you let slip,
// and after you offered to split the difference (she has stopped looking for more).
export const giftOK = (s) => s.trust >= 2 && !(s.profile === 'HARD' && s.hardknow) && s.variant !== 'FREEZE' && !s.stayleak && !s.reset && !s.split;

// What Tom, People and Culture and Finance do with it. Returns the letter.
export function process(s) {
  const p = { ...s.pkg };
  const l = { ...p, trimmed: '', struckBd: false, struckOne: false, subj: false, lvlslip: false, aug: false, tomOnly: false, lieu: false };
  if (s.variant === 'FREEZE') { l.lvlslip = s.slip === 'level' && l.lead; l.tomOnly = true; return l; }
  if (s.fakedl) { l.now = Math.min(l.now, 135); l.step = l.step === 'firm' ? 'none' : l.step; l.oneoff = false; }
  if (l.now > 135 && !s.market) { l.now = down(l.now); l.trimmed = 'bench'; }
  const cost = () => 0.75 * (l.now - 125) + 0.25 * ((l.step === 'firm' ? l.stept : l.now) - 125);
  while (cost() > CAP[s.variant]) { l.now = down(l.now); l.trimmed = 'cap'; }
  // You told Maya the other offer was gone (T15.d). Finance asks whether it is still live, hears no, and takes a rung off.
  if (s.saidno && l.now > 135 && !l.trimmed) { l.now = down(l.now); l.trimmed = 'gone'; }
  if (l.step === 'firm' && l.stept <= l.now) l.step = 'none';
  const finance = l.now > 135 || l.step === 'firm';
  l.tomOnly = !finance;
  if (finance && l.bd) { l.bd = false; l.struckBd = true; }
  l.lieu = !!l.inlieu && !l.bd; // the three months as a one-off from Tom's budget, when the backdating itself is not paid
  if (l.oneoff && l.now > 140) { l.oneoff = false; l.struckOne = true; }
  l.subj = s.slip === 'subject' && l.step === 'firm';
  l.lvlslip = s.slip === 'level' && l.lead;
  if (l.now > 135 && l.step !== 'firm') l.aug = true;
  return l;
}
// Used by the enumerator when the hidden drafting slip is fixed after a letter already exists.
export function applySlip(s) {
  const l = s.letter; if (!l || l.interim) return;
  l.subj = s.slip === 'subject' && l.step === 'firm';
  l.lvlslip = s.slip === 'level' && l.lead;
}
// Tom's part only, for the interim letter in a late run.
export function interimLetter(s) {
  const p = s.pkg;
  return { now: Math.min(p.now, 135), step: p.step === 'firm' ? 'pending' : p.step, stept: p.stept, lead: p.lead, bd: p.bd, allow: p.allow, oneoff: false, inlieu: false, lieu: false, trimmed: '', struckBd: false, struckOne: false, subj: false, lvlslip: false, aug: false, tomOnly: true, interim: true };
}

// First-year value to you (1 December 2026 to 30 November 2027), and year-two value. Dollars.
export function letterValue(l, fixed) {
  if (!l) return { v1: 125000, v2: 125000, base2: 125 };
  const firm = l.step === 'firm' && !(l.subj && !fixed);
  const lead = l.lead && !(l.lvlslip && !fixed);
  const final = firm ? l.stept : l.now;
  const bd = l.bd ? (l.now >= 135 ? 2500 : l.now >= 130 ? 1250 : 0) : 0;
  const extra = (l.allow ? ALLOW : 0) + (lead ? LEADVAL : 0);
  const once = l.oneoff ? oneoffAmt(l.now) : (l.lieu ? Math.min(2500, oneoffAmt(l.now)) : 0); // one cap for any one-off
  const v1 = 750 * l.now + 250 * final + bd + once + extra;
  const v2 = 1000 * final + extra;
  return { v1, v2, base2: final };
}
export const haldenValue = (s) => { const v = 1000 * s.hb - OFFICE_DAY * (s.hd - 2); return { v1: v, v2: v, base2: s.hb }; };
// The stay-or-go test and the outcome grade both use value over the first two years, so a one-off cannot outrank base.
export const walkaway2 = (s) => { if (s.mode === 'offer' && s.halive) { const h = haldenValue(s); return h.v1 + h.v2; } return 250000; };

export function finish(s, kind, val) {
  s.end = kind; s.turn = 'END';
  s.v1 = val.v1; s.v2 = val.v2; s.base2 = val.base2;
}
export const twoYear = (s) => s.v1 + s.v2;

// Routing between scenes.
// If the first meeting ends before you named a figure (problem-first route cut short), the figure reaches her in writing that night:
// the brief's target, one forty-five and Lead, with no lift to Thursday's figure or to the September step.
export function afterM1(s) { if (!s.ask) { s.ask = 145; s.stept = 142; } s.pfirst = false; m2Start(s); }
export function m2Start(s) {
  s.pat = START[s.profile][1] - Math.max(0, 2 - s.trust);
  if (s.pat < 1) s.pat = 1;
  if (!s.pinned) s.late = true;
  if (!told(s)) s.late = true; // nobody upstairs knows of a date, so nobody hurries (and always in no-offer mode)
  // An objection already answered on Tuesday counts the same as one answered on Thursday: she holds back one rung less.
  if (s.wall && s.under > 0 && s.variant !== 'FREEZE') { s.under -= 1; s.moves += 1; }
  if (s.lie === 'live') { s.turn = s.mode === 'offer' ? 'L2' : 'L2N'; return; }
  s.turn = s.variant === 'FREEZE' ? 'F1' : 'T9';
}
export function afterM2(s) {
  if (!s.pkg) settle(s);
  if (s.mode === 'offer' && !s.renee && s.halive && !s.released) { s.turn = 'T17'; return; }
  afterRenee(s);
}
export function afterRenee(s) {
  s.renee = true;
  if (!s.m2done) { m2Start(s); return; }
  if (s.mode === 'offer' && s.hb === 140 && told(s) && !s.released && s.variant !== 'FREEZE') { s.turn = 'T19'; return; }
  preLetter(s);
}
export const isLate = (s) => s.variant === 'SLOW' || s.late;
export function preLetter(s) {
  if (s.released) { // alternative already given up: whatever the letter says is what you get
    const l = process(s); s.letter = l; finish(s, 'unprot', letterValue(l, false)); return;
  }
  const l = process(s);
  if (s.variant === 'FREEZE' || l.tomOnly) { s.letter = l; s.hasFull = true; s.chased = true; s.turn = 'T22'; return; }
  s.turn = 'T20';
}
export function afterChase(s) {
  const l = process(s);
  if (isLate(s)) {
    if (s.mode === 'offer' && !s.hext && s.halive && !s.hacc) { // deadline falls before Finance answers
      s.letter = s.interim ? interimLetter(s) : null; s.read = !!s.interim; s.fixed = true; s.hasFull = false; s.turn = 'T23'; return;
    }
  }
  s.letter = l; s.hasFull = true;
  s.turn = l.trimmed && !s.trimDone ? 'T21' : 'T22';
}
export const hasSlip = (s) => s.letter && (s.letter.subj || s.letter.lvlslip);
export function afterStay(s, kind) {
  finish(s, kind, letterValue(s.letter, s.fixed || !hasSlip(s)));
  if (kind === 'stay') s.turn = 'T25';
}

// One step of play. Returns { state, replies, verdict }.
// A figure that starts the text, or follows the end of a sentence, takes a capital.
export function fill(s, text) {
  const words = { ASK: WORDS[s.ask || 145], F: WORDS[fig(s)], ST: WORDS[s.stept] };
  return text.replace(/\{(ASK|F|ST)\}/g, (m, k, at) => {
    const w = words[k];
    const starts = at === 0 || /[.?!]["']?\s+$/.test(text.slice(0, at));
    return starts ? w[0].toUpperCase() + w.slice(1) : w;
  });
}
export const M1 = ['T1', 'T1n', 'T1b', 'T1f', 'T2', 'R', 'T3', 'T4', 'T5', 'T5N', 'T6', 'L1', 'T7', 'T7N', 'T8'];
export const M2 = ['T9', 'T10', 'T10b', 'F3', 'T11', 'T12', 'T13', 'T14', 'T15', 'T16', 'T16b', 'F1', 'F2', 'L2', 'L2N'];
// The three chapters: the two meetings, and everything after them. A capstone sitting is one chapter.
export const chapterOf = (turnId) => (M1.includes(turnId) ? 'm1' : M2.includes(turnId) ? 'm2' : 'close');
export function options(s) { return TURNS[s.turn].opts.filter((o) => !o.show || o.show(s)); }
export function verdictOf(o, s) { return typeof o.verdict === 'function' ? o.verdict(s) : o.verdict; }
// True when the option is a decision and not a line said aloud (the screen tags it). A function when it depends on the state.
export const isThought = (o, s) => (typeof o.thought === 'function' ? !!o.thought(s) : !!o.thought);

// ---------- Grades and coach text (CONTENT-STANDARD sections 4 and 5, REBUILD-SPEC 1.3) ----------
// The model keeps its five verdicts. The player sees three grades, and a "Not honest" flag on a breach.
export const GRADE_OF = { strong: 'best', recovery: 'best', defensible: 'fine', mistake: 'costly', breach: 'costly' };
export const WORTH = { best: 1, fine: 0.5, costly: 0 };
// One entry per option on screen, in model order. Best is "the strongest move available": on a screen with no strong
// or recovery option, every defensible option is Best. So every screen has at least one Best.
export function gradesOn(s) {
  const opts = options(s);
  const verds = opts.map((o) => verdictOf(o, s));
  const promote = !verds.some((v) => v === 'strong' || v === 'recovery');
  return opts.map((o, i) => ({ o, verdict: verds[i], grade: promote && verds[i] === 'defensible' ? 'best' : GRADE_OF[verds[i]], notHonest: verds[i] === 'breach' }));
}
export function gradeOf(o, s) { const g = gradesOn(s).find((x) => x.o === o); return g ? g.grade : null; }
// The approach name of an option (a name from approaches.mjs). A function when the name depends on the state.
export function approachOf(o, s) { return typeof o.approach === 'function' ? o.approach(s) : (o.approach || null); }
// A note field is a string, a function of the state, or one entry per grade: { best, fine, costly }.
function noteOf(field, s, grade) {
  let x = field;
  if (x && typeof x === 'object') x = x[grade];
  if (typeof x === 'function') x = x(s);
  return typeof x === 'string' && x ? fill(s, x) : null;
}
// The coach note for the option you chose, in the state before the move. Null when the option has none for that grade.
export function pickText(o, s, grade) {
  for (const a of o.pickAlts || []) if (a.test(s, grade)) return fill(s, typeof a.text === 'function' ? a.text(s) : a.text);
  return noteOf(o.pick, s, grade);
}
// The one line shown beside an option you did not choose.
export function otherText(o, s, grade) { return noteOf(o.other, s, grade); }
// A hidden fact told at this move. pre is the state before the move, post the state after it.
export function revealText(o, pre, post) { const x = o.reveal ? o.reveal(pre, post) : null; return x ? fill(post, x) : null; }
// The line shown above the options: any fact a grade on this screen rests on that her lines do not state.
// A turn's setup returns a string, or a list whose items are strings or [fact id, text]. A string is split into sentences,
// and each sentence is one fact, known by its own words. A fact is shown once in a sitting: a fact already shown is left
// off the next screens until its words (or its id) change. s.shown holds what has been shown; step() keeps it up to date.
const SENT = /(?<=[.?!])\s+/;
export function setupFacts(s) {
  const t = TURNS[s.turn]; const x = t && t.setup ? t.setup(s) : null;
  if (!x) return [];
  const out = [];
  for (const it of Array.isArray(x) ? x : [x]) {
    if (!it) continue;
    if (Array.isArray(it)) { if (it[1]) out.push({ k: it[0], t: fill(s, it[1]) }); continue; }
    for (const p of fill(s, it).split(SENT)) if (p.trim()) out.push({ k: p.trim(), t: p.trim() });
  }
  return out;
}
// Every fact of this screen, shown before or not: what the grades rest on (the build checks length and wording on this).
export function setupFull(s) { const f = setupFacts(s); return f.length ? f.map((x) => x.t).join(' ') : null; }
export function setupText(s) {
  const f = setupFacts(s).filter((x) => !s.shown || !s.shown.includes(x.k));
  return f.length ? f.map((x) => x.t).join(' ') : null;
}
// A lesson starts after a history the player did not see: nothing has been shown yet.
export function fresh(s) { const c = clone(s); c.shown = []; return c; }
export function step(s0, o) {
  const s = clone(s0);
  const verdict = verdictOf(o, s0);
  const was = s0.turn;
  let replies = o.eff(s) || [];
  if (verdict === 'breach') s.breach = true;
  if (s.turn !== 'END' && s.pat <= 0) {
    if (M1.includes(was) && M1.includes(s.turn)) { replies = [...replies, 'M.PATIENCE.ALL']; s.pat = 1; afterM1(s); }
    else if (M2.includes(was) && M2.includes(s.turn) && !['F1', 'F2', 'F3', 'L2', 'L2N'].includes(was)) { replies = [...replies, 'M.PATIENCE.ALL']; s.pat = 1; afterM2(s); }
    else s.pat = 1;
  }
  if (s0.shown) {
    // A new sitting (another meeting, another day) starts with nothing shown.
    if (s.turn !== 'END' && chapterOf(s.turn) !== chapterOf(was)) s.shown = [];
    else { const add = setupFacts(s0).map((x) => x.k).filter((k) => !s0.shown.includes(k)); if (add.length) s.shown = s0.shown.concat(add); }
  }
  return { state: s, replies, verdict };
}
const b = (x) => (x ? 1 : 0);
// A compact key holding only what can still change the future from this turn. Used to merge equivalent states.
export function key(s) {
  const t = s.turn;
  if (t === 'T25') return ['T25', s.v1, s.v2].join(',');
  if (t === 'T24') return ['T24', b(s.just), s.hb, s.hd, s.letter && s.hasFull ? letterValue(s.letter, s.fixed || !hasSlip(s)).v1 : 0].join(',');
  const hal = s.renee ? [s.hb, s.hd, b(s.hext), b(s.halive), b(s.hacc), b(s.hmon)] : [s.hb, s.hd, b(s.hext), b(s.halive), b(s.hburn), b(s.hdodge), b(s.hnomoney), b(s.hacc), b(s.hmon)];
  const told = b(s.offer === 'told' || s.offer === 'threat');
  const hk = b(s.hardknow && s.profile === 'HARD');
  if (s.pkg) { // settled: only the package and what happens to it matter
    const l = s.letter;
    const lk = l ? [l.now, l.step, l.stept, b(l.lead), b(l.bd), b(l.allow), b(l.oneoff), b(l.lieu), l.trimmed, b(l.struckBd), b(l.struckOne), b(l.subj), b(l.lvlslip), b(l.interim)].join('.') : '-';
    // split is here because her own money is shut after you offered to split the difference (giftOK), and T21 asks for it.
    const lies = [s.commit, b(s.saidno), b(s.lie === 'denied'), b(s.stayleak), b(s.reset), b(s.split)];
    if (M2.includes(t)) { const p = s.pkg; return [t, s.trust, s.pat, p.now, p.step, p.stept, b(p.lead), b(p.bd), b(p.allow), b(p.oneoff), b(p.inlieu), b(s.market), b(s.dates), b(s.interim), b(s.fakedl), b(s.released), b(s.late), hk, told].concat(lies, hal).join(','); }
    const early = ['T17', 'T18', 'T18x', 'T19', 'T20', 'T21'].includes(t);
    const tru = early ? s.trust : (s.trust <= 1 ? 1 : 2);
    let pk = [];
    if (!s.hasFull) { const f = process(s); pk = [f.now, f.step, f.stept, b(f.lead), b(f.bd), b(f.allow), b(f.oneoff), b(f.lieu), f.trimmed, b(f.struckBd), b(f.struckOne), b(f.tomOnly), Math.min(s.pkg.now, 135), b(s.pkg.bd)]; }
    const ear = early ? [b(s.dates), b(s.interim), hk, b(s.late)] : [];
    return [t, tru, b(s.released), b(s.chased), b(s.read), b(s.fixed), b(s.askedLast), b(s.trimDone), b(s.hasFull), told, s.variant === 'FREEZE' ? 0 : b(isLate(s))].concat(lies, hal, pk, ear, [lk]).join(',');
  }
  const ret = b(retention(s)), noOffer = b(s.mode === 'offer' && (s.offer === 'hidden' || s.offer === 'none') && s.lie !== 'denied');
  const core = [t, s.trust, b(s.scope) + b(s.sponsorPt), b(s.market), b(s.level), s.profile === 'HARD' ? b(s.rBand) + 2 * b(s.rChris) : 0, s.pat, s.cap, b(s.reset), b(s.split), b(s.high), b(s.stayleak), b(s.high && !s.walked), b(s.wall), s.under, s.stept, hk, b(s.late), ['late', 'found', 'live', 'dead'].includes(s.lie) ? s.lie : ''];
  if (M1.includes(t)) return core.concat([s.tcap, s.offer, b(s.evid), s.lie, b(s.scope), b(s.sponsorPt), b(s.kWho), b(s.kChris), b(s.pinned), b(s.pfirst), b(s.band), b(s.kPockets), b(s.wallSaid)]).join(',');
  const need = objNeed(s);
  const tail = t === 'T14'
    ? [b(s.obj >= need), 0, 0, b(s.uB), b(s.uC), b(s.uL), 0, b(s.inlieu), b(s.kCut), b(s.rChris), b(s.xBest)]
    : [s.obj, s.profile === 'HARD' ? s.moves : 0, b(s.uA), b(s.uB), b(s.uC), b(s.uL), b(s.uW), b(s.inlieu), b(s.kCut), b(s.rChris), b(s.objShut)];
  return core.concat([ret, noOffer, told, b(s.wantstep), s.step, s.shape, b(s.bd), b(s.allow), b(s.gift), b(s.nolead), b(s.flead)], tail).join(',');
}

// Presuppositions of counterpart lines: what must be true for the line to make sense when it is spoken.
// a = state before the move (or the state itself for an intro line), b = state after it. The enumerator checks every use.
export const PRE = {
  'M1.HELPS.OPEN': (a, b) => b.cap > 0,
  'M1.HELPS.HARD': (a, b) => b.cap > 0,
  'M1.BASE.HARD.B': (a) => a.pfirst && !a.ask,
  'M1.HIGH.ANA.B': (a) => a.market,
  'M1.FLINCH.ANA.B': (a) => a.market,
  'M2.LEAD.ANA': (a) => a.market && fig(a) <= 135,
  'M2.LEAD.OPEN': (a) => fig(a) <= 135,
  'M2.LEAD.GUARD': (a) => fig(a) <= 135,
  'M2.LEAD.ANA.B': (a) => a.market && fig(a) > 135,
  'M2.LEAD.OPEN.B': (a) => fig(a) > 135,
  'M2.LEAD.GUARD.B': (a) => fig(a) > 135,
  // Above what Tom signs alone, or once a reason for the level is made, the level has been in front of Tom: she cannot say nobody asked.
  'M2.WHOLE.OPEN': (a) => !(a.level || fig(a) > 135),
  'M2.WHOLE.GUARD': (a) => !(a.level || fig(a) > 135),
  'M2.WHOLE.OPEN.B': (a) => a.level || fig(a) > 135,
  'M2.WHOLE.GUARD.B': (a) => a.level || fig(a) > 135,
  'M3.LETTERFIX.STEP': (a) => !!a.letter && a.letter.subj && a.chased,
  'M3.LETTERFIX.LEVEL': (a) => !!a.letter && !a.letter.subj && a.letter.lvlslip && a.chased,
  'M3.REISSUED.ALL': (a, b) => b.fixed && b.read,
  'R.MONEY.NO': (a, b) => b.hmon && b.hb === 138,
  'M1.LEAVE.SHUT': (a) => a.mode === 'nooffer',
  'M1.LEAVE.SHUT.C': (a) => a.mode === 'offer' && !told(a),
  'M1.LEAVE.SHUT.B': (a) => told(a),
  'M2.HELEN.ALL': (a) => a.variant !== 'SLOW',
  'M2.HELEN.SLOW': (a) => a.variant === 'SLOW',
  'M2.PICK.B.COL.SHUT': (a, b) => b.shape === 'meso' && !giftOK(b),
  'M3.COUNTER.WARM.L': (a) => !!a.letter && a.hasFull,
  'M3.COUNTER.COOL.L': (a) => !!a.letter && a.hasFull,
  'M3.COUNTER.WARM.F': (a) => a.variant === 'FREEZE',
  'M3.COUNTER.COOL.F': (a) => a.variant === 'FREEZE',
  'M3.COUNTER.WARM': (a) => !(a.letter && a.hasFull),
  'M3.COUNTER.COOL': (a) => !(a.letter && a.hasFull),
  'M1.SHOW.ALL': (a) => a.mode === 'offer',
  'M1.RESET2.ALL': (a) => a.cap > 0,
  'M2.RESET.ALL': (a) => a.cap > 0,
  'M2.CAPPED.ALL': (a) => capped(a),
  'M2.CAPPED.TRADE': (a) => capped(a) && a.level,
  'M2.CAPPED.TRADE.NOLEVEL': (a) => capped(a) && !a.level,
  'M2.CAPPED.TRADE.B': (a) => capped(a) && a.level && a.wantstep,
  'M2.CAPPED.TRADE.NOLEVEL.B': (a) => capped(a) && !a.level && a.wantstep,
  'M1.IFNO.STAY': (a) => a.stayleak,
  'M3.THEN.STAY.SLIP': (a) => !!a.letter && (a.letter.subj || a.letter.lvlslip) && !a.fixed,
  'M2.TRADE.NOLEVEL': (a) => !capped(a) && !a.level && !a.wantstep,
  'M2.TRADE.NOLEVEL.B': (a) => !capped(a) && !a.level && a.wantstep,
  'M1.LEAVE.OPEN': (a) => a.mode === 'nooffer',
  'M1.LEAVE.OPEN.C': (a) => a.mode === 'offer' && !told(a),
  'M1.LEAVE.OPEN.B': (a) => told(a),
  'M2.UNDER.ALL': (a) => told(a) && a.evid && fig(a) < 138,
  'M1.WWIT.WARM': (a) => told(a),
  'M1.WWIT.PLAIN': (a) => !told(a),
  'M3.LETTERLATE.STEP': (a) => !!a.letter && a.letter.subj,
  'M3.LETTERLATE.LEVEL': (a) => !!a.letter && !a.letter.subj && a.letter.lvlslip,
  'M2.FOUND.ALL': (a) => a.mode === 'offer',
  'M2.FOUNDN.ALL': (a) => a.mode === 'nooffer',
  'M2.TOMSTEP.145': (a) => a.ask === 148 && a.profile !== 'HARD',
  'M2.TOMSTEP.142': (a) => a.ask === 145,
  'M2.OBJ.HARD.2': (a) => !a.uL,
  'M2.LEVELYES.ALL': (a, b) => b.level,
  'M2.LEADYES.HARD': (a, b) => b.rBand && b.rChris,
  'M2.LEVELHALF.HARD': (a, b) => !b.level,
  'M2.LEADHALF.HARD': (a, b) => !b.level,
  'M2.PICK.A.ANA': (a, b) => b.shape === 'meso',
  'M2.PICK.B.COL': (a, b) => b.shape === 'meso' && giftOK(b),
  'M2.PICK.B.DEF': (a, b) => b.shape === 'meso',
  'M2.PICK.B.ANA': (a, b) => b.shape === 'meso',
  'M2.PICK.NOOFFER': (a) => a.mode === 'nooffer',
  'M2.WHEN.FAST': (a) => told(a) && !a.late,
  'M2.WHEN.SLOW': (a) => told(a),
  'M2.WHEN.LATE': (a) => told(a),
  'M2.WHEN.NORUSH': (a) => !told(a),
  'M2.INLIEU.YES': (a) => a.kCut && a.bd,
  'M2.NOCLOCK.ALL': (a, b) => b.saidno,
  'M3.AUCTION.ALL': (a) => told(a),
  'M3.TELLOK.ALL': (a) => told(a),
  'M3.TRIM.GONE': (a) => a.saidno,
  'M3.CAUGHT.SAIDNO': (a) => a.saidno,
  'M3.CAUGHT.DENIED': (a) => a.lie === 'denied',
  'M3.RECOVER.STAY': (a) => a.commit === 'over',
  'R.EXT.YES': (a, b) => b.hext,
  'R.MONEY.PART': (a, b) => b.hb === 140 && b.hmon,
};
