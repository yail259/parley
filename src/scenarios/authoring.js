// Small helpers for writing scenarios. They only shape data. The engine never
// imports this file: it sees the finished scenario objects.

/** @typedef {import('../engine/types.js').Move} Move */
/** @typedef {import('../engine/types.js').PrepMove} PrepMove */
/** @typedef {import('../engine/types.js').Ending} Ending */

const strong = 'strong';
const defensible = 'defensible';
const mistake = 'mistake';
const breach = 'breach';

/** @returns {Ending} */
const ending = (kind, title, text, tryNext) => ({ kind, title, text, tryNext });

/**
 * One preparation step. The advancing option is rated strong and has no feedback
 * heading. Every other option gets the step heading and, unless it says otherwise,
 * the verdict "mistake".
 * @param {string} title
 * @param {Partial<PrepMove>[]} options
 * @returns {PrepMove[]}
 */
function prepStep(title, options) {
  return options.map(option => option.advances
    ? { ...option, advances:true, verdict:strong }
    : { ...option, advances:false, verdict:option.verdict ?? mistake, title });
}

/**
 * Turns a round-based script into the flat move list the engine plays.
 *
 * Each round has the counterpart's `line` (said when the round starts) and its
 * moves. A move's `reply` is the counterpart's direct answer. The helper adds the
 * next round's line after it, or the ending after the last round.
 *
 * @param {{label:string, line:(state:object)=>string, moves:Move[]}[]} rounds
 * @param {(state:object)=>Ending} end
 */
function roundBased(rounds, end) {
  const last = rounds.length - 1;
  const answer = (reply, round) => reply === undefined ? undefined : (state, next) => {
    const own = typeof reply === 'function' ? reply(state, next) : reply;
    return round === last ? own : [own, rounds[round + 1].line(next)];
  };
  // A move that stays in its round only speaks its own reply.
  const finish = (fields, round, stay) => {
    const done = { ...fields };
    if (!stay && fields.reply !== undefined) done.reply = answer(fields.reply, round);
    return done;
  };
  const moves = rounds.flatMap((entry, round) => entry.moves.map(move => {
    const flat = { ...finish(move, round, move.stay), round };
    if (move.outcomes) flat.outcomes = move.outcomes.map(outcome => finish(outcome, round, move.stay));
    if (round === last && !move.stay) flat.ending = end;
    return flat;
  }));
  return {
    turns:rounds.map(entry => ({ label:entry.label })),
    opening:state => rounds[0].line(state),
    moves
  };
}

export { breach, defensible, ending, mistake, prepStep, roundBased, strong };
