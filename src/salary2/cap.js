// The four-option cap (BUILD-SPEC 2.4). A turn may offer up to six options for a state (content/salary/check/enum.mjs,
// POOL_MAX). The screen shows four: every strong option stays, a lie keeps its honest twin beside it, and Costly options
// are dropped first, so a second play of a screen does not show the same four again.
import { shuffle } from './rng.js';

export const MAX_OPTIONS = 4;
const good = (v) => v === 'strong' || v === 'recovery';

// options: any array. verdicts: the verdict of each, same order. twinIds: for each option, the id of its honest twin (or undefined).
// ids: the id of each option. rand: a seeded stream. Returns the kept options, shuffled.
export function capOptions(options, verdicts, twinIds, rand, ids = options.map((o) => o.id)) {
  let keep = options.map((_, i) => i);
  while (keep.length > MAX_OPTIONS) {
    const anyGood = keep.some((i) => good(verdicts[i]));
    const twinsNeeded = new Set(keep.filter((i) => verdicts[i] === 'breach').map((i) => twinIds[i]));
    const isProtected = (i) => good(verdicts[i]) || twinsNeeded.has(ids[i]) || (!anyGood && verdicts[i] === 'defensible');
    const pools = [
      keep.filter((i) => !isProtected(i) && (verdicts[i] === 'mistake' || verdicts[i] === 'breach')),
      keep.filter((i) => !isProtected(i) && verdicts[i] === 'defensible'),
      keep.filter((i) => verdicts[i] === 'strong').length > 1 ? keep.filter((i) => verdicts[i] === 'strong') : [],
    ];
    const pool = pools.find((p) => p.length);
    if (!pool) break; // nothing can go without breaking a rule: show them all rather than hide a strong line
    const out = pool[Math.floor(rand() * pool.length)];
    keep = keep.filter((i) => i !== out);
  }
  return shuffle(keep.map((i) => options[i]), rand);
}
