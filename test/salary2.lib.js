// Shared by the salary2 tests and scripts/make-salary-golden.mjs.
import { createHash } from 'node:crypto';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PROFILES = ['COL', 'HARD', 'DEF', 'ANA'];
export const VARIANTS = ['FAST', 'SLOW', 'FREEZE'];
export const SLIPS = ['none', 'subject', 'level'];
export function allWorlds() {
  const out = [];
  for (const offer of [true, false]) for (const profile of PROFILES) for (const variant of VARIANTS) for (const slip of SLIPS) out.push({ profile, variant, slip, offer });
  return out;
}
export const LESSON_IDS = ['opening', 'number', 'offer', 'hernumber', 'package', 'nobudget', 'letter'];
export const wc = (t) => String(t || '').trim().split(/\s+/).filter(Boolean).length;

// Play one unit to its end through the public API (a capstone is carried through its sittings).
// visit(run, view) is called before every move, after(result, optionId, before) after it, sitting(run) at each pause.
// bestBias (0 to 1): how often the player takes a Best option. retryBias: how often a Costly move is taken back.
export function playUnit(api, opts, { pickSeed = 1, visit, after, sitting, bestBias = 0, retryBias = 0, maxMoves = 120 } = {}) {
  let run = api.createRun(opts);
  const r = rng(pickSeed);
  const gradeOn = (s, id) => api._internal.E.gradesOn(s).find((g) => g.o.id === id).grade;
  let n = 0;
  while (!run.ended && n++ < maxMoves) {
    if (run.paused) { if (sitting) sitting(run); run = api.resume(run); }
    const v = api.view(run);
    if (visit) visit(run, v);
    const open = v.options.filter((o) => !o.tried);
    let id = open[Math.floor(r() * open.length)].id;
    if (bestBias && r() < bestBias) {
      const good = open.filter((o) => gradeOn(run.s, o.id) === 'best');
      if (good.length) id = good[Math.floor(r() * good.length)].id;
    }
    const res = api.choose(run, id);
    if (after) after(res, id, run);
    run = res.state;
    if (retryBias && api.canRetry(run) && r() < retryBias) run = api.retry(run);
  }
  return run;
}

// The 300 fixed runs behind test/golden/salary2-paths.json: every lesson and the capstone, some with retries.
export const GOLDEN_RUNS = 300;
export function goldenDigest(api) {
  const h = createHash('sha256');
  const sample = [];
  for (let i = 0; i < GOLDEN_RUNS; i++) {
    const unit = i % 4 === 3 ? 'capstone' : LESSON_IDS[i % LESSON_IDS.length];
    const opts = { seed: (i * 7919 + 17) >>> 0, unit, offer: i % 3 !== 0, first: i % 10 === 0 };
    const sittings = [];
    const run = playUnit(api, opts, { pickSeed: i + 1, bestBias: i % 4 === 0 ? 0.8 : 0, retryBias: i % 5 === 0 ? 0.5 : 0, sitting: (r) => sittings.push(api.debrief(r).result) });
    const ids = (ls) => ls.map((l) => l.lineId).join('+');
    const rows = api.moves(run).map((m) => [m.n, ids(m.her), m.you.text, m.you.approach, m.you.grade, m.first ? m.first.approach + '/' + m.first.grade : '', ids(m.reply), m.note, m.reveal || '', m.others.map((o) => o.approach + '/' + o.grade + '/' + o.line).join('+')].join('|'));
    const d = api.debrief(run);
    const line = [run.id, Object.values(run.world).join('/'), run.entry.join(' '), rows.join(';'), sittings.join('/'), d.result, d.truth || '', d.rehearse.text, run.s.v1, run.s.v2].join('#');
    h.update(line + '\n');
    if (i < 4) sample.push({ id: run.id, world: Object.values(run.world).join('/'), path: run.path, result: d.result });
  }
  return { runs: GOLDEN_RUNS, sha256: h.digest('hex'), sample };
}
