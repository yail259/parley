// Enumerates every counterpart paragraph a player can ever hear. The audio build
// uses this list, and a test checks it against the exhaustive explorer.
//
// The walk collects lines per TRANSITION: every move from every distinct state is
// played, even when it leads to a state that was already seen. A line that only
// appears on such an edge would otherwise be missed.

import { availableMoves, createRun, reduce } from './reducer.js';

/** @typedef {import('./types.js').Scenario} Scenario */

// What decides the future of a run. The transcript does not change which lines can follow.
const fingerprint = run => JSON.stringify([run.phase, run.round, run.state, run.tried]);

/**
 * Calls `visit(events, setup)` once for every transition of a scenario, in every setup.
 * @param {Scenario} scenario
 * @param {(events:import('./types.js').EngineEvent[], setup:object)=>void} visit
 * @returns {{states:number, transitions:number}}
 */
function walk(scenario, visit) {
  let states = 0;
  let transitions = 0;
  for (const setup of scenario.setups?.() ?? [{}]) {
    const seen = new Set();
    const queue = [];
    const enter = run => {
      const key = fingerprint(run);
      if (seen.has(key)) return;
      seen.add(key);
      queue.push(run);
    };
    enter(createRun(scenario, setup));
    while (queue.length) {
      const run = queue.pop();
      states++;
      if (run.phase === 'done') {
        // Replay speaks the opening line again, possibly in another setup.
        visit(reduce(scenario, run, { type:'replay' }).events, setup);
        transitions++;
        continue;
      }
      for (const move of availableMoves(scenario, run)) {
        const step = reduce(scenario, run, { type:'choose', id:move.id });
        visit(step.events, setup);
        transitions++;
        enter(step.run);
      }
    }
  }
  return { states, transitions };
}

/**
 * Every distinct counterpart paragraph, keyed by lineId (speaker + style + text).
 * `textId` groups the same words across styles. `uses` counts transitions.
 * @param {Scenario[]} scenarios
 * @returns {{lineId:string, textId:string, scenarioId:string, speaker:string, style:string, text:string, uses:number}[]}
 */
function allCounterpartLines(scenarios) {
  const lines = new Map();
  for (const scenario of scenarios) {
    walk(scenario, events => {
      for (const event of events) {
        if (event.type !== 'counterpartSpoke') continue;
        const key = scenario.id + ' ' + event.lineId;
        const line = lines.get(key) ?? {
          lineId:event.lineId, textId:event.textId, scenarioId:scenario.id,
          speaker:event.speaker, style:event.style, text:event.text, uses:0
        };
        line.uses++;
        lines.set(key, line);
      }
    });
  }
  return [...lines.values()];
}

export { allCounterpartLines, walk };
